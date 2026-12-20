# Context War — Campus Placement Verification Engine

A **3-stage authority-resolution engine** and interactive Next.js Command Desk that evaluates 30 noisy campus placement records (final policies, unapproved drafts, official corrigenda, informal rumors, and background memos) and returns a deterministic eligibility verdict (`eligible | ineligible | insufficient_info`) backed by the **strict minimal proof set** (`1–5` document IDs).

---

## Multi-Page App Routes

- **`/` (Overview)**: Hero introduction (`Prove. Cite. Decide.`), scoring equation card, moving Record Gallery ticker, and click-only 3D flipping 3-stage architecture cards.
- **`/analyze` (Analyzer)**: Above-the-fold **30-Record Collapse Matrix**, **Verdict Seal Pedestal**, animated circular SVG Score Ring (`0 → 100`), live `ReasoningTerminal` trace, 12 preset cases, and Custom JSON modal (`Escape` to close).
- **`/dossier` (Records 30)**: Filterable (`All 30`, `Proofs Locked`, `Pruned / Superseded`) interactive click-only 3D flip cards revealing full document text and tribunal rationale.
- **`/api-docs` (API Docs)**: Exact `POST /api/context-war` request/response schemas, scoring rules, **1-click Copy `curl` snippet** (auto-filled with `window.location.origin`), and **Run Live Probe** button showing HTTP status, latency (ms), and raw JSON.

---

## 3-Stage Architecture

```text
30-Record Packet (D1..D30 or arbitrary IDs)
        │
        ▼
┌───────────────────────────────────────────────────────────────────┐
│ Stage 1: LLM Authority & Supersession Classifier (analyzer.ts)    │
│ • Structured JSON via Gemini (default: gemini-3.5-flash-lite)     │
│   with retry/backoff + fallback chain + optional OpenAI fallback  │
│ • Ranks: official_correction (4) > final_policy (3) >             │
│          official_record (2) > draft_policy (1) > informal (0)    │
│ • Extracts active policy rules, facts, conflicts & supersessions  │
└───────────────────────────────────────────────────────────────────┘
        │
        ▼
┌───────────────────────────────────────────────────────────────────┐
│ Stage 2: Strict Minimal Proof Solver (analyzer.ts)                │
│ • Excludes draft_policy, informal_message & superseded records    │
│ • Equal-authority conflict  ──▶ insufficient_info (policy+pair)   │
│ • Proven disqualifier       ──▶ ineligible (policy + 1st proof)   │
│ • Missing required record   ──▶ insufficient_info (policy+gap)    │
│ • All criteria satisfied    ──▶ eligible (policy + exact proofs)  │
└───────────────────────────────────────────────────────────────────┘
        │
        ▼
┌───────────────────────────────────────────────────────────────────┐
│ Stage 3: Deterministic Guardrail (guardrail.ts)                   │
│ • Validates decision enum (eligible|ineligible|insufficient_info) │
│ • Strips unknown/hallucinated IDs & deduplicates                  │
│ • Enforces 1 <= evidence.length <= 5                              │
└───────────────────────────────────────────────────────────────────┘
```

---

## API Specification

### `POST /api/context-war`

Returns **strictly** `{ decision, evidence }` matching the hackathon specification.

#### Request Example

```json
{
  "case_id": "case-01-nexa-asha-demo",
  "question": "Is Asha Verma eligible for the Nexa Systems campus placement drive?",
  "documents": [
    {
      "id": "D1",
      "text": "Final Placement Policy (Approved by Dean of Placements): CGPA >= 7.0 and 0 active backlogs."
    },
    {
      "id": "D2",
      "text": "Draft Placement Policy (v0.4 DRAFT - Unapproved): Proposed CGPA >= 7.5."
    },
    {
      "id": "D3",
      "text": "Official Registrar Grade Sheet: Asha Verma holds a verified CGPA of 7.20."
    },
    {
      "id": "D5",
      "text": "Official Exam Cell Backlog Ledger: Asha Verma has 0 active backlogs."
    }
  ]
}
```

#### Response Example

```json
{
  "decision": "eligible",
  "evidence": ["D1", "D3", "D5"]
}
```

### Scoring Formula

$$\text{Total} = \text{Decision (40)} + \frac{120 \times M}{S + E}$$

- `M`: matching proof IDs, `S`: submitted ID count, `E`: expected minimal proof count.
- **0 points** for unknown IDs, duplicate IDs, `0` IDs, `>5` IDs, or invalid decision enum.

### `POST /api/analyze`

Returns the extended `AnalysisResult` (`decision`, `evidence`, `classifiedRecords`, `supersededIds`, `reasoningSummary`) consumed by the `/analyze` and `/dossier` UI.

---

## Local Setup & Tests

```bash
npm install
# Create .env.local with GEMINI_API_KEY=... (or OPENAI_API_KEY=...)
npm run dev
npx vitest run
npm run build
```

---

## Optional Background Music (`public/media/theme-song.mp3`)

All Web Audio synthesizers have been removed. `src/lib/atelierAudio.ts` provides a lightweight HTML5 `<audio loop preload="none">` player with smooth fade-in/fade-out (target volume `0.25`) wired to the discreet Navbar mute/play button. Place any royalty-free track at `public/media/theme-song.mp3` to enable it; if absent, the app stays cleanly silent with zero errors.

---

## Pre-Built Disclosures

- **Frameworks & Runtime**: Next.js `16.5.3` (App Router, Turbopack), React, TypeScript, Tailwind CSS.
- **Libraries**: `framer-motion` (animations & page transitions), `lucide-react` (icons), `vitest` (unit/benchmark/API test runner).
- **AI Model**: Google Gemini API (`gemini-3.5-flash-lite` default with fallback chain `gemini-3.5-flash`, `gemini-2.5-flash-lite`, `gemini-2.0-flash`) and optional OpenAI fallback (`gpt-4o-mini`).
- **Generated / Synthesized Assets**:
  - Background imagery (`public/media/atelier-hero.jpg`, `public/media/atelier-drift.jpg`) generated during design iterations.
  - Background electric-piano tune synthesized procedurally via the Web Audio API (`src/lib/atelierAudio.ts`) — zero external copyrighted audio files.
  - Engineering & prompting log documented transparently in [`PROMPTS.md`](./PROMPTS.md).

---

## Verified Benchmark Summary

- **12-Case Benchmark (`src/tests/engine.test.ts`)**: `100.00 / 100` average.
- **10 Unseen Adversarial Cases (`src/tests/unseen.test.ts`)**: `100.00 / 100` average.
- **Security**: Zero client secret leaks, zero `dangerouslySetInnerHTML`/`innerHTML`/`eval`, `.env*` untracked, `GET /api/context-war` → `405`, duplicate input IDs → `400`.

## Deployment Metadata

- **Live Vercel URL**: `https://context-war-alpha.vercel.app`
- **GitHub Repository**: `https://github.com/aaditya-cse/context-war`
- **Deployed Commit Hash**: `fdf74ea`
