# Architecture & Product Decisions

## D-001 — Keep existing C# / .NET 10 Windows stack (do not rewrite in Tauri/Rust)
- **Date:** 2026-12-25
- **Decision:** Keep and harden the existing 12-project `.NET 10` architecture (`Jarvis.Core`, `Jarvis.Hands`, `Jarvis.Service`, `Jarvis.Cli`, `Jarvis.Control`, `Jarvis.Shell`, `Jarvis.Spatial`, `Jarvis.Setup`, plus `cloud/` and `extension/`) rather than introducing a parallel Tauri/Rust or Python/FastAPI rewrite.
- **Reason:** All core modules (Cortex, Memory, Vision, Control, Avie/Media, Voice, Discipline, Predict, Nexus, Cloud, Research, Guardian) already exist and compile cleanly with 0 errors. Section 04 explicitly directs preserving existing working functionality.

## D-002 — Product identity renamed from ITACHI to JARVIS
- **Date:** 2026-12-25
- **Decision:** Rename all code, projects, executables, pipe/env vars, storage names, HKDF context (`jarvis/v1/`), extension schema key (`jarvis: 1`), wake-word spellings, and docs to `JARVIS` (`2e2ad16`).
- **Exception:** Keep `techgptoffical/ITACHI` URLs (and `cd ITACHI` right below `git clone`) so links remain valid, and preserve the factual `Itachi Uchiha` disclaimer in `NOTICE.md` and the historical Devanagari quote in `Sight.cs` / `SightTests.cs`.

## D-003 — Central `OwnerConfig` with strict overnight shutdown gating
- **Date:** 2026-12-25
- **Decision:** Add `OwnerConfig` alongside `Routine` (preserving `Routine`'s constructor signature for backward compatibility) covering timezone, personal/prep/start/focus/end times, upload cadence, INR 0 spending limit, autonomy/discipline/resource profiles, execution profile, and `ShutdownAfterOvernight`.
- **Safety:** `ShutdownAfterOvernight` evaluates to `true` **only** when `execution.profile == Overnight` AND `overnight.shutdown == true`. No shutdown command is ever executed on a Linux/cloud development host.

## D-004 — Zero-additional-cost default (`INR 0`) without breaking existing unit tests
- **Date:** 2026-12-25
- **Decision:** Default `spending.limit.inr` to `0`, keep `mind.cloud` opt-in (`false` by default), keep `cloud.day` daily request limit (`200`), and leave `CloudMind.Available` compatible with existing `PublicTests.cs` expectations. Paid-by-use providers require explicit owner key + opt-in.

## D-005 — Prefer GA `gemini-live-1` over legacy `gemini-4-live`
- **Date:** 2026-12-25
- **Source:** Official Google AI documentation (`ai.google.dev` search on 2026-12-25).
- **Decision:** Set `Conversation.cs` default order to `gemini-live-1` (primary GA production `BidiGenerateContent` model) with `gemini-4-live` (legacy compatibility fallback), and update `LiveVoiceTests.cs` to assert `models/gemini-live-1`.
- **Notes:** Both models share the Gemini API Free Tier (data may be used to improve Google products on free tier) and support `BidiGenerateContent` function calling; paid rate card is ~$3/1M audio input tokens and ~$12/1M audio output tokens. Live account access still requires a real Gemini key on target hardware.

## D-006 — Reference repositories (`opensky`, `Roamies`)
- **Date:** 2026-12-25
- **Status:** Not re-fetched in this session (outside the task scope to modify/copy external repos). Existing attribution in `docs/THIRD_PARTY_LICENSES.md` notes both were read for general ideas only with no code copied.

## D-007 — Original Aperture optical core & optional Sharingan notice
- **Date:** 2026-12-25
- **Decision:** Retain both the MIT-licensed original Aperture/12-line gold pattern (`eye=original`) and the existing themed option documented in `NOTICE.md` and `docs/DESIGN_SYSTEM.md`. No copyrighted movie/anime audio or imagery is bundled.
