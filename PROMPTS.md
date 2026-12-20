# Context War — Engineering & Prompting Case Study (`PROMPTS.md`)

A concise engineering log documenting the architecture decisions, real bugs caught and fixed, visual/audio refinements, and benchmark verification for **Context War** (`POST /api/context-war`).

---

## 1. Why a 3-Stage Engine Beat 1-Shot Prompting

Early 1-shot prompting against a 30-record campus placement packet failed in two predictable ways:

1. **Draft & Rumor Traps**: Single-pass LLM prompts frequently treated later unapproved draft policies (`v0.4 DRAFT`) or student WhatsApp/email rumors as binding rules.
2. **Over-Citing Penalty (Evidence F1)**: Under the hackathon formula `40 + 120 * M / (S + E)`, citing 2 extra passing or background records on a 3-ID case drops the score from `100` to `85`, and citing a passing criterion alongside a disqualifier drops a 2-ID proof sharply.

### Solution: 3-Stage Authority + Minimal Proof + Guardrail Pipeline

1. **Stage 1 — Structured LLM Classifier (`src/engine/analyzer.ts`)**: Extracts `classifiedRecords`, `supersededIds`, and `policyRules` via strict JSON output using an explicit rank hierarchy:
   - `official_correction` (rank 4) > `final_policy` (rank 3) > `official_record` (rank 2) > `draft_policy` (rank 1) > `informal_message` (rank 0).
2. **Stage 2 — Deterministic Minimal Proof Solver (`src/engine/analyzer.ts`)**:
   - Excludes drafts, informal messages, and superseded records before evaluating eligibility.
   - `ineligible` → cites **only** the active final policy + single strongest proven disqualifier (never passing criteria).
   - `insufficient_info` → cites policy + missing gap or equal-authority contradicting records.
   - `eligible` → cites policy + exact active records satisfying each required criterion.
3. **Stage 3 — Deterministic Post-Validator (`src/engine/guardrail.ts`)**:
   - Normalizes invalid decision enums to `insufficient_info`.
   - Filters out hallucinated/unknown IDs not present in the input packet.
   - Deduplicates IDs while preserving order.
   - Enforces `1 <= evidence.length <= 5` so an invalid zero-point response is structurally impossible.

---

## 2. Real Bugs Caught & Fixed

| Bug / Failure Mode | Root Cause | Fix Applied |
| :--- | :--- | :--- |
| **Gemini 404 on `gemini-2.5-flash`** | Model deprecated for new keys | Switched default model to `gemini-3.5-flash-lite` with fallback chain (`gemini-3.5-flash-lite -> gemini-3.5-flash -> gemini-2.5-flash-lite -> gemini-2.0-flash`) |
| **Gemini 503 High-Demand Spikes** | Transient upstream load | Added retry with backoff (`400ms`) + model fallback + optional OpenAI fallback (`api.test.ts` verified) |
| **Vercel `npm install` `ERESOLVE`** | Peer conflict between `vitest`/`eslint` and `@types/node` | Added `.npmrc` with `legacy-peer-deps=true` |
| **Duplicate Input IDs** | Validator didn't reject duplicate IDs in input JSON | Hardened `validateRequest.ts` to reject root arrays and duplicate input IDs with HTTP `400` |
| **Hidden Verdict Below the Fold** | Single-page vertical stacking pushed results down | Re-architected into 4 App Router pages (`/`, `/analyze`, `/dossier`, `/api-docs`) with shared `CaseContext` and above-the-fold Verdict Pedestal + 30-Record Collapse Matrix on `/analyze` |
| **3D Flip Card Flicker Loop** | `:hover` `rotateY` collided with click state & `.cw-card:hover` | Isolated stationary `.flip-card` wrapper, added `translateZ(1px)` + `pointer-events` swap, and enforced click-only flips |
| **Heavy Video / Blur GPU Lag** | Running YouTube HD iframe + canvas + per-card `backdrop-blur` | Removed external YouTube iframe, replaced with lightweight static-to-crossfade bespoke imagery (`atelier-hero.jpg` / `atelier-drift.jpg`), removed per-card blur, and capped GPU animations with `prefers-reduced-motion` |
| **Modal Keyboard Accessibility** | Custom JSON modal lacked `Escape` dismissal | Added `keydown` `Escape` handler in `src/app/analyze/page.tsx` |

---

## 3. Visual & Audio Polish

- **Visual Coherence**: Dark satin obsidian (`#06070A`) + velvet graphite (`#0D1017`) + champagne gold (`#D4AF37`) with semantic Emerald (`#10B981`), Crimson (`#E11D48`), and Amber (`#F59E0B`) verdict indicators.
- **Clarity for Judges**: Streamlined all navigation and headlines (`Overview`, `Analyzer`, `Records (30)`, `API Docs`) around campus placement eligibility verification (`30 Records → ≤5 Proofs`), plus a 1-click Copy `curl` snippet and Live Probe on `/api-docs`.
- **Audio Refinement**: Removed the Navbar sound/mute icon and all `<audio>` / MP3 background loops completely (zero 404 requests or UI clutter). Kept only a whisper-quiet ~28ms tactile UI click (`playClick()`, damped sine tap at `~0.08`, throttled at `20ms`) triggered via one delegated listener in `AppShell.tsx`.

## 4. Latency Optimization & Caching (`POST /api/context-war`)

- **Fast Compact Path (`decideContextWarFast()` in `src/engine/analyzer.ts`)**: `POST /api/context-war` uses a compressed prompt returning strictly `{"decision":"...","evidence":[...]}` with `temperature: 0` and `maxOutputTokens: 200` (keeping full explanatory breakdowns exclusively on `POST /api/analyze`).
- **SHA-256 Repeat Cache & Hard Timeout**: Added a bounded 100-entry in-memory `Map` cache keyed by SHA-256 of `(question + sorted/normalized documents)` plus an `8000ms` `AbortController` timeout with clean guardrail fallback so Vercel never hangs on 504.

---

## 4. Benchmark & Concurrency Summary

- **12-Case Existing Benchmark (`src/tests/engine.test.ts`)**: `100.00 / 100` average (Stage 2+3 deterministic with Stage 1 fixtures).
- **10 Unseen Adversarial 30-Record Cases (`src/tests/unseen.test.ts`)**: `100.00 / 100` average — covers disqualifiers buried at `D29`/`D30`, double official correction chains (`D8 -> D16 -> D27`), late draft traps after final policies, WhatsApp rumor exceptions, missing required criteria, equal-authority contradictions, and non-`D1` IDs (`REC_01`, `DOC-14`, `DOC-22`).
- **Concurrency Load Tests (`POST /api/context-war`)**:
  - Local `next start`: `n=5` (`5/5`, p50 `46ms`), `n=10` (`10/10`, p50 `29ms`), `n=20` (`20/20`, p50 `35ms`, max `59ms`).
  - Live Vercel validation bursts: `n=5` (`5/5`, p50 `761ms`), `n=10` (`10/10`, p50 `908ms`), `n=20` (`20/20`, p50 `1598ms`).
  - Live Vercel parallel LLM burst: `n=5` (`5/5` = 100%, min `1998ms`, p50 `3518ms`, max `5084ms`).
- **Security**: Zero client secret leaks, zero `dangerouslySetInnerHTML` / `innerHTML` / `eval`, `.env*` gitignored, `GET /api/context-war` returns `405`.
