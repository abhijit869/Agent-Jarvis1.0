# JARVIS — Consolidated Project Specification (v2.0)

Active baseline derived from the owner's consolidated v2.0 master specification, with product identity set to **JARVIS** (`Agent-Jarvis1.0`, derived from upstream `techgptoffical/ITACHI`).

## Mission & Operating Loop

Reduce the owner's mental workload across creator operations, research, software development, conversation, screen understanding, computer use and persistent memory:

`OBSERVE -> UNDERSTAND -> PREDICT -> PLAN -> AUTHORIZE -> ACT -> VERIFY -> LEARN`

## Requirement Priority

1. Owner-controlled permissions and the configured spending limit (`INR 0` additional unless explicitly raised) constrain every feature.
2. Native real-time voice is preferred when authorized and available; local multilingual speech remains a required fallback.
3. Routine UI is restrained and unobtrusive; cinematic effects are proportional to actual work.
4. Interactive sessions retain live approval checkpoints; authorized overnight runs implement reversible candidates without claiming owner approval.
5. Blocked connectors do not block independent engineering.
6. Every claimed capability requires implementation and verification evidence.

## Target Hardware vs. Current Build Host

| Property | Owner Target (Windows 11) | Current Build Host (Observed) |
|---|---|---|
| OS | Windows 11 (x64) | Ubuntu 24.04 (`6.8.0-1073-azure`, x86_64) |
| CPU | Intel Core i3-10105F | 2 vCPU |
| GPU | NVIDIA GeForce RTX 5060 Ti (16 GB VRAM) | None |
| RAM | 16 GB DDR4 | 7.8 GiB total |
| Storage | Mixed NVMe / SSD / HDD | 32G loop volume (~15G free) |
| Display | 1920×1080 @ 100 Hz | Headless |
| Toolchains | .NET 10 SDK, Git, optional FFmpeg | .NET `10.0.403`, Node `v24.22.2`, Python `3.14.2`, `git`, `gh` |

## Central Configuration (`OwnerConfig`)

Implemented and validated in [`src/Jarvis.Core/Planning/Planner.cs`](../src/Jarvis.Core/Planning/Planner.cs), exposed via the `config` pipe request and `status.config`, and editable on the **Day** page in [`src/Jarvis.Control/Program.cs`](../src/Jarvis.Control/Program.cs):

| Setting Key | Spec Name | Default | Validation / Policy |
|---|---|---|---|
| `owner.timezone` | `OWNER_TIMEZONE` | `Asia/Kolkata` | Validated via `TimeZoneInfo.FindSystemTimeZoneById` (`timezoneValid` reported) |
| `routine.home` | `PERSONAL_TIME` start | `13:00` | Personal time runs `[home, start)` |
| `routine.prep` | `WORK_PREPARATION_TIME` | `14:50` (`start - 10m`) | Used by `Host.Think()` work-prep offer |
| `routine.start` | `WORK_START` | `15:00` | Work briefing trigger |
| `routine.focus` | `FOCUS_REVIEW_TIME` | `15:10` (`start + 10m`) | Used by `DisciplineKeeper.Consider()` |
| `routine.end` | `WORK_END` | `21:00` | Planning window end |
| `cadence.days` | `UPLOAD_CADENCE_DAYS` | `3` | Clamped to `>= 1` |
| `spending.limit.inr` | `ADDITIONAL_SPENDING_LIMIT` | `0` | Clamped to `>= 0` (INR) |
| `autonomy` | `AUTONOMY_MODE` | `balanced` | `observer`, `balanced`, `autonomous` |
| `discipline` | `DISCIPLINE_MODE` | `gentle` | `disabled`, `gentle`, `contextual`, `enforced` |
| `profile` | `RESOURCE_PROFILE` | `balanced` | `eco`, `balanced`, `performance`, etc. |
| `execution.profile` | `EXECUTION_PROFILE` | `interactive` | `interactive`, `overnight` |
| `overnight.shutdown` | `SHUTDOWN_AFTER_OVERNIGHT` | `false` | Effective **only** when `execution.profile == overnight` |

## Companion Documents

- [ARCHITECTURE.md](ARCHITECTURE.md) — module boundaries & IPC
- [DESIGN_SYSTEM.md](DESIGN_SYSTEM.md) — typography, surfaces, Aperture, motion & sound
- [INTEGRATIONS.md](INTEGRATIONS.md) — account connectors & setup
- [SECURITY.md](SECURITY.md) — Guardian permissions, credentials & untrusted-content policy
- [THIRD_PARTY_LICENSES.md](THIRD_PARTY_LICENSES.md) — dependencies & media register
- [ROADMAP.md](ROADMAP.md), [STATUS.md](STATUS.md), [DECISIONS.md](DECISIONS.md), [TEST_REPORT.md](TEST_REPORT.md), [KNOWN_ISSUES.md](KNOWN_ISSUES.md), [MORNING_REPORT.md](MORNING_REPORT.md)
