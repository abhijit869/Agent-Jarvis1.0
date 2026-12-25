# Roadmap

Status labels follow Section 26: **Not Started**, **In Development**, **Prototype**, **Implemented**, **Functionally Verified**, **Blocked**, **Requires Authorization**.

| Phase | Scope | Modules | Status | Notes |
|---|---|---|---|---|
| Phase 0 — Audit & Baseline | Repo rename to JARVIS, architecture & spec audit, central `OwnerConfig`, docs | `docs/*`, `Planner.cs` | Functionally Verified (Linux static/build) | 12/12 `.NET 10` projects compile cleanly; Windows runtime not available here |
| Phase 1 — Useful Foundation | Events, SQLite memory, routing, Guardian ledger, `OwnerConfig`, CLI/MCP | `Jarvis.Core`, `Jarvis.Service`, `Jarvis.Cli` | Implemented | Unit tests compile; execution requires Windows host |
| Phase 2 — Desktop Experience | Direct3D11/Direct2D1 overlays, V1 thin line (`Aperture`), V2 cockpit (`Oculus`/`Fx.hlsl`), sound/motion | `Jarvis.Shell`, `Jarvis.Spatial`, `assets/*` | Implemented | Builds with 0 warnings/0 errors; live transparency/DPI check requires Windows 11 |
| Phase 3 — Voice | Gemini Live adapter, Sherpa-ONNX wake word & denoising, Whisper, Kokoro TTS, Hinglish phonemes | `Jarvis.Service/Voice/*`, `Jarvis.VoiceLab` | Implemented | Live model IDs require official verification; audio samples require Windows mic/speakers & models |
| Phase 4 — Computer Use | UIA/OCR/pointer engine, software cursor, safety boundaries, `Jarvis.Hands` | `Jarvis.Hands`, `Jarvis.Spatial/Acts.cs` | Implemented | Functional checks require Windows desktop & `Jarvis.Practice` |
| Phase 5 — Creator Ecosystem | Gmail, Calendar, Drive, Sheets, YouTube, GitHub, chat import & Chrome extension | `Jarvis.Service/Connect/*`, `Chats.cs`, `extension/*` | Requires Authorization (connectors) / Prototype (extension) | vidIQ unsupported; YouTube Studio private analytics limited; `extension/read.js` passes mock-DOM check |
| Phase 6 — Proactive Management | Daily routine (`13:00`/`14:50`/`15:00`/`15:10`/`21:00`), `Predictor`, `Briefer`, `DisciplineKeeper` | `Planner.cs`, `Awareness.cs`, `Briefing.cs` | Implemented | `OwnerConfig` defaults & custom prep/focus wired and unit-tested (source compiled) |
| Phase 7 — Cloud & Mobile | Cloudflare Worker (`worker.js`), D1 schema, Node SQLite dev server, E2E encrypted PWA | `cloud/*`, `Phone.cs`, `tests/phone.mjs` | Functionally Verified (local Node simulation) | 8/8 local API/crypto/static checks passed; real Cloudflare deployment requires owner account |
| Phase 8 — Advanced Intelligence | Workflow learning, visual explainer, research, multi-step tool loop, optical modes | `Workflows.cs`, `Explain.cs`, `Research.cs`, `Brain.cs` | Implemented | Requires real model/API keys for live verification |
| Phase 9 — Hardening | Installer (`Jarvis.Setup`), CI workflow, soak script, security/perf audits | `Jarvis.Setup`, `scripts/package.ps1`, `.github/workflows/build.yml` | Blocked (Windows host required) | Packaging uses Windows `csc.exe` and self-contained `win-x64` publish |

## Immediate Next Actions (on Windows 11 Target)

1. Run `./test.sh` and `tests/Jarvis.Live` / `tests/Jarvis.Practice` on Windows 11 with a mic/speakers.
2. Verify current Gemini Live model identifier and Google API quotas from official documentation before enabling `voice.model`.
3. Capture real screenshots over Chrome/Explorer/editor and record EN/HI/Hinglish voice samples for owner approval.
4. Run `scripts/package.ps1` and verify clean install/uninstall of `JARVIS-Setup-0.9.0.exe`.
5. Optionally update upstream `techgptoffical/ITACHI` URLs once releases are published on `abhijit869/Agent-Jarvis1.0`.
