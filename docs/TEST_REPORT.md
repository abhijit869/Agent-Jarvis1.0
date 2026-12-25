# Test Report

**Environment:** Ubuntu 24.04 (`linux-x64`), .NET `10.0.403`, Node `v24.22.2`, Python `3.14.2`, headless, no GPU/mic/speakers, no external API keys.
**Note:** Linux cross-compilation (`-p:EnableWindowsTargeting=true`) verifies C# syntax, types, nullability (`WarningsAsErrors`), and project references — it does **not** prove Windows runtime compatibility.

## Executed Checks

| Check | Result | Notes |
|---|---|---|
| `dotnet build` all 12 `.csproj` files (`-c Release -p:EnableWindowsTargeting=true --no-restore`) | **Pass (0 Warnings, 0 Errors)** | All 7 `src/` projects and all 5 `tests/` projects compiled cleanly after `OwnerConfig`, `DisciplineKeeper`/`Host`/`Control` wiring, `ConfigTests`, and `Hud.cs`/`Calling.cs` warning fixes |
| `./run.sh --build-only` (Linux) + `tests/Jarvis.Tests` rebuild | **Pass (0 Warnings, 0 Errors)** | Built `dist/app` (`Jarvis.Shell`, `Jarvis.Service`, `Jarvis.Cli`, `Jarvis.Control`), `dist/v2` (`Jarvis.Spatial`), and `tests/Jarvis.Tests` after `gemini-live-1` default update and `jarvis-cli` help update |
| `./test.sh --no-restore` (Linux) | **Expected Non-Zero (`1`)** | Correctly surfaces `NETSDK1100` and exits `1` instead of silently returning `0` |
| `tests/extension-read.mjs` / `tests/phone-offline.mjs` (no browser) | **Expected Exit (`2`)** | Cleanly reports missing Chrome/Chromium/Edge and `CHROME` env var hint |
| Static XML/JSON/Python/Shell/JS audits | **Pass** | `.csproj` references, `sw.js`, `manifest.webmanifest`, `extension/manifest.json`, `build.yml`, `package.ps1`, duplicate `using` check, namespace check, `*.exe` check |
| `node tests/cloud-smoke.mjs` | **Pass (9/9)** | Static assets, `sw.js` cache list, CSP/security headers, `JARVIS` branding, `401`/`403`/`400`/`404`/`409`, AES-GCM AAD & wrong-key rejection, `>256 KiB` limit, `tests/phone.mjs` E2E, inbox dedup/delete, `200`-item `429` backpressure, `DELETE /v1/everything`, extension manifest & `read.js` mock-DOM (**simulated local SQLite, not real Cloudflare**) |

## Acceptance Matrix (AT-01 – AT-19)

| ID | Area | Status on Current Host | Reason / Evidence |
|---|---|---|---|
| AT-01 | Startup | Not Executed (Windows required) | Builds (`Jarvis.Spatial`, `Jarvis.Service`) |
| AT-02 | Hands-free voice | Not Executed (Windows/mic required) | Builds (`Jarvis.Service`) |
| AT-03 | Transparency | Not Executed (Windows D3D11/DComp required) | Builds (`Jarvis.Shell`, `Jarvis.Spatial`) |
| AT-04 | Visual intelligence | Not Executed (Windows/network required) | Builds (`Explain.cs`, `Knowledge.cs`) |
| AT-05 | Voice EN/HI/Hinglish | Not Executed (mic/speakers/models required) | Builds (`Jarvis.VoiceLab`); phonemes/wake updated |
| AT-06 | Routing & budget | Compiled (`ConfigTests`, `PublicTests`) | Runtime execution requires Windows TFM host |
| AT-07 | Control & cursor | Not Executed (Windows UIA required) | Builds (`Jarvis.Hands`, `Jarvis.Practice`, `Jarvis.Live`) |
| AT-08 | Memory CRUD | Compiled (`CoreTests`) | SQLite execution requires Windows TFM host |
| AT-09 | Sponsorship extraction | Compiled (`ConnectorTests`, `ServiceTests`) | No live Gmail credentials |
| AT-10 | Discipline 15:10 | Compiled (`ConfigTests`, `CoreTests`) | Custom `routine.focus` wired & unit-test compiled |
| AT-11 | Optical core | Not Executed (Windows GPU required) | Builds (`Fx.hlsl`, `Aperture.hlsl`, `Hud.cs`) |
| AT-12 | Sound & motion | Not Executed (Windows XAudio2 required) | Builds (`Synth.cs`, `assets/sounds/*`) |
| AT-13 | Cloud & mobile | **Simulated Pass (8/8)** | Local `cloud/serve.mjs` + `tests/phone.mjs`; no live Cloudflare host |
| AT-14 | Integrations | Not Executed (OAuth/tokens required) | `vidIQ` unsupported; YouTube Studio limited |
| AT-15 | Security & approvals | Compiled (`ServiceTests`, `CoreTests`, `PhoneTests`) | Live cloud role/auth/tamper checks **passed** |
| AT-16 | Recovery | Compiled (`ServiceTests`, `LiveVoiceTests`) | Requires runtime execution |
| AT-17 | Performance | Not Measured | Linux dev host is not comparable to Windows RTX 5060 Ti target |
| AT-18 | Soak / stability | Not Executed | `tests/soak.ps1` requires Windows pipe & running binaries |
| AT-19 | Packaging | Not Executed | `scripts/package.ps1` requires Windows `csc.exe` & `win-x64` publish |
