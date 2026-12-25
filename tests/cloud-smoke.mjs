// Cross-platform automated smoke test for JARVIS's cloud node, E2E encryption box, phone client, and extension reader.
// Runs on Node 22.5+ / 24 with zero external packages:  node tests/cloud-smoke.mjs
import assert from "node:assert/strict";
import { spawn } from "node:child_process";
import { createHash, randomBytes } from "node:crypto";
import { existsSync, readFileSync } from "node:fs";
import { createServer } from "node:net";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { b64, open } from "../cloud/app/box.js";
import { readPage } from "../extension/read.js";

const root = fileURLToPath(new URL("..", import.meta.url));
const sha = s => createHash("sha256").update(s).digest("hex");
const freePort = () => new Promise((res, rej) => {
  const s = createServer();
  s.listen(0, "127.0.0.1", () => { const p = s.address().port; s.close(() => res(p)); });
  s.on("error", rej);
});

const master = b64(randomBytes(32));
const box = await open(master);
const other = await open(b64(randomBytes(32)));
const pcToken = b64(randomBytes(32));
const port = await freePort();
const url = `http://127.0.0.1:${port}`;
const pcH = { authorization: "Bearer " + pcToken, "content-type": "application/json" };
const phH = { authorization: "Bearer " + box.token, "content-type": "application/json" };

const srv = spawn(process.execPath, [join(root, "cloud/serve.mjs"), String(port), sha(pcToken), sha(box.token)], {
  stdio: ["pipe", "pipe", "inherit"],
});
await new Promise((res, rej) => {
  srv.stdout.once("data", res);
  srv.once("exit", code => rej(new Error(`cloud/serve.mjs exited early with ${code}`)));
});

let passed = 0;
const ok = name => { console.log("PASS  " + name); passed++; };

try {
  // 1. Static assets, sw.js FILES list, manifests, security headers & branding
  const swSrc = readFileSync(join(root, "cloud/app/sw.js"), "utf8");
  const swFiles = JSON.parse(swSrc.match(/FILES\s*=\s*(\[[^\]]+\])/)[1]);
  for (const f of swFiles) {
    assert.ok(existsSync(join(root, "cloud/app", f === "./" ? "index.html" : f)), `Missing sw asset: ${f}`);
  }
  for (const path of ["/", "/app.css", "/app.js", "/box.js", "/anek.ttf", "/icon.svg", "/manifest.webmanifest", "/sw.js"]) {
    const r = await fetch(url + path);
    assert.equal(r.status, 200, `GET ${path}`);
    assert.ok(r.headers.get("content-security-policy"), `Missing CSP on ${path}`);
    assert.equal(r.headers.get("x-content-type-options"), "nosniff");
    assert.equal(r.headers.get("referrer-policy"), "no-referrer");
    assert.ok(r.headers.get("permissions-policy"), `Missing permissions-policy on ${path}`);
  }
  const html = await (await fetch(url + "/")).text();
  assert.ok(html.includes("<title>JARVIS</title>"));
  assert.ok(!/itachi/i.test(html));
  assert.ok(!/itachi/i.test(swSrc));
  assert.ok(swSrc.includes('"jarvis-1"'));
  const mf = await (await fetch(url + "/manifest.webmanifest")).json();
  assert.equal(mf.name, "JARVIS");
  assert.equal(mf.short_name, "JARVIS");
  assert.equal((await fetch(url + "/missing.js")).status, 404);
  ok("static assets, sw.js cache list, security headers, JARVIS branding, 404");

  // 2. Auth & empty state
  assert.equal((await fetch(url + "/v1/snapshot")).status, 401);
  assert.equal((await fetch(url + "/v1/snapshot", { headers: { authorization: "Bearer short" } })).status, 401);
  assert.equal((await fetch(url + "/v1/snapshot", { headers: { authorization: "Bearer " + other.token } })).status, 401);
  assert.equal((await fetch(url + "/v1/snapshot", { headers: pcH })).status, 404);
  ok("auth rejection (401) & empty snapshot (404)");

  // 3. Role separation
  assert.equal((await fetch(url + "/v1/snapshot", { method: "PUT", headers: phH, body: JSON.stringify({ seq: 1, box: "abc" }) })).status, 403);
  assert.equal((await fetch(url + "/v1/inbox", { headers: phH })).status, 403);
  assert.equal((await fetch(url + "/v1/inbox/test-id-1234", { method: "DELETE", headers: phH })).status, 403);
  assert.equal((await fetch(url + "/v1/everything", { method: "DELETE", headers: phH })).status, 403);
  assert.equal((await fetch(url + "/v1/inbox", { method: "POST", headers: pcH, body: JSON.stringify({ id: "test-id-1234", box: "abc" }) })).status, 403);
  ok("role separation (403 checks)");

  // 4. Snapshot ordering & validation
  const snap2 = await box.seal("snapshot:2", { lead: "Build JARVIS", at: 2 });
  assert.equal((await fetch(url + "/v1/snapshot", { method: "PUT", headers: pcH, body: JSON.stringify({ seq: 2, box: snap2 }) })).status, 200);
  const snap1 = await box.seal("snapshot:1", { lead: "Stale", at: 1 });
  assert.equal((await fetch(url + "/v1/snapshot", { method: "PUT", headers: pcH, body: JSON.stringify({ seq: 1, box: snap1 }) })).status, 409);
  assert.equal((await fetch(url + "/v1/snapshot", { method: "PUT", headers: pcH, body: JSON.stringify({ seq: "bad", box: snap1 }) })).status, 400);
  const gotSnap = await (await fetch(url + "/v1/snapshot", { headers: phH })).json();
  assert.equal(gotSnap.seq, 2);
  assert.deepEqual(await box.unseal("snapshot:2", gotSnap.box), { lead: "Build JARVIS", at: 2 });
  ok("snapshot monotonic seq (200/409/400) & decrypt");

  // 5. Crypto AAD & key tamper rejection
  await assert.rejects(() => box.unseal("snapshot:1", gotSnap.box));
  await assert.rejects(() => other.unseal("snapshot:2", gotSnap.box));
  ok("AES-GCM AAD mismatch & wrong-key rejection");

  // 6. Inbox validation, oversized body rejection, tests/phone.mjs, dedup, decrypt & delete
  assert.equal((await fetch(url + "/v1/inbox", { method: "POST", headers: phH, body: JSON.stringify({ id: "bad", box: "abc" }) })).status, 400);
  assert.equal((await fetch(url + "/v1/inbox", { method: "POST", headers: phH, body: JSON.stringify({ id: "valid-id-123", box: "not valid!" }) })).status, 400);
  assert.equal((await fetch(url + "/v1/inbox", { method: "POST", headers: phH, body: JSON.stringify({ id: "valid-id-big", box: "A".repeat(256 * 1024 + 10) }) })).status, 400);
  const item = { id: "jarvis-msg-001", kind: "task", text: "Test task" };
  const phoneProc = spawn(process.execPath, [join(root, "tests/phone.mjs"), url, master, JSON.stringify(item)]);
  let out = "", err = "";
  phoneProc.stdout.on("data", d => out += d);
  phoneProc.stderr.on("data", d => err += d);
  assert.equal(await new Promise(r => phoneProc.on("close", r)), 0);
  assert.equal(err.trim(), "200");
  assert.deepEqual(JSON.parse(out), { lead: "Build JARVIS", at: 2 });
  assert.equal((await fetch(url + "/v1/inbox", { method: "POST", headers: phH, body: JSON.stringify({ id: item.id, box: await box.seal("inbox:" + item.id, item) }) })).status, 200);
  const inbox = await (await fetch(url + "/v1/inbox", { headers: pcH })).json();
  assert.equal(inbox.items.length, 1);
  assert.deepEqual(await box.unseal("inbox:" + item.id, inbox.items[0].box), item);
  assert.equal((await fetch(url + "/v1/inbox/" + item.id, { method: "DELETE", headers: pcH })).status, 200);
  assert.equal((await (await fetch(url + "/v1/inbox", { headers: pcH })).json()).items.length, 0);
  ok("inbox validation, >256 KiB limit, phone.mjs, dedup, decrypt & delete");

  // 7. Queue backpressure (200 waiting limit -> 429)
  const sealed = await box.seal("inbox:cap", { kind: "note", text: "x" });
  for (let i = 0; i < 200; i++) {
    const id = `cap-item-${String(i).padStart(4, "0")}`;
    const r = await fetch(url + "/v1/inbox", { method: "POST", headers: phH, body: JSON.stringify({ id, box: sealed }) });
    assert.equal(r.status, 200, `insert ${i}`);
  }
  assert.equal((await fetch(url + "/v1/inbox", { method: "POST", headers: phH, body: JSON.stringify({ id: "cap-item-over", box: sealed }) })).status, 429);
  ok("inbox queue limit (200 items -> 429)");

  // 8. DELETE /v1/everything & unknown route 404
  assert.equal((await fetch(url + "/v1/everything", { method: "DELETE", headers: pcH })).status, 200);
  assert.equal((await fetch(url + "/v1/snapshot", { headers: pcH })).status, 404);
  assert.equal((await (await fetch(url + "/v1/inbox", { headers: pcH })).json()).items.length, 0);
  assert.equal((await fetch(url + "/v1/unknown", { headers: pcH })).status, 404);
  ok("DELETE /v1/everything & unknown API route 404");

  // 9. Extension page reader (mock DOM) & manifest sanity
  const extManifest = JSON.parse(readFileSync(join(root, "extension/manifest.json"), "utf8"));
  assert.equal(extManifest.name, "Save to JARVIS");
  assert.ok(!/itachi/i.test(JSON.stringify(extManifest)));
  globalThis.location = { hostname: "chatgpt.com", origin: "https://chatgpt.com", pathname: "/c/123" };
  globalThis.document = {
    title: "Test Chat",
    body: { innerText: "Fallback" },
    querySelector: () => null,
    querySelectorAll: sel => sel.includes("data-message-author-role") ? [
      { dataset: { messageAuthorRole: "user" }, innerText: "Hello", contains: () => false },
      { dataset: { messageAuthorRole: "assistant" }, innerText: "Hi there!", contains: () => false },
    ] : [],
  };
  const chat = readPage("chatgpt.com");
  assert.equal(chat.jarvis, 1);
  assert.equal(chat.source, "ChatGPT");
  assert.equal(chat.recognised, true);
  assert.deepEqual(chat.messages, [{ role: "user", text: "Hello" }, { role: "assistant", text: "Hi there!" }]);
  globalThis.document.querySelectorAll = () => [];
  const plain = readPage("blog.example");
  assert.equal(plain.jarvis, 1);
  assert.equal(plain.recognised, false);
  assert.deepEqual(plain.messages, [{ role: "page", text: "Fallback" }]);
  ok("extension manifest, JARVIS branding & read.js mock-DOM checks");

  console.log(`\nALL ${passed} CROSS-PLATFORM SMOKE CHECKS PASSED`);
} finally {
  srv.kill();
}
