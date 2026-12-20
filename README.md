# CONTEXT WAR // Bespoke Verification Tribunal

A **Starlight Bespoke Atelier** Command Desk (`#06070A` Satin Obsidian + `#0D1017` Velvet Graphite + `#D4AF37` / `#E8C96D` Champagne Gold + `#E5E7EB` Liquid Silver) and 3-stage authority-resolution engine built with Next.js (App Router, TypeScript, Tailwind CSS) and Framer Motion (`framer-motion`).

Context War evaluates a 30-record document packet containing final policies, unapproved drafts, official corrigenda, informal rumors, and unrelated noise—returning a deterministic eligibility verdict (`eligible | ineligible | insufficient_info`) backed by the **strict minimal proof set** (`1–5` document IDs).

## Starlight Atelier Experience

- **`AtelierBackdrop.tsx`**: GPU-smooth fixed backdrop displaying `public/media/atelier-hero.jpg` (idle showroom with slow Ken Burns glide, champagne-gold light sweep, and Starlight specks) and smoothly crossfading into `public/media/atelier-drift.jpg` while `/analyze` executes or a verdict locks.
- **`CoachlineLoader.tsx`**: Minimal auto-dismiss ~1.8s hand-painted champagne-gold SVG coachline loader (`CONTEXT WAR` serif title + `0% -> 100%` progress bar, no buttons, `sessionStorage`-gated across routes).
- **`atelierAudio.ts`**: Soft, relaxing pure Web Audio API electric-piano loop (`Fmaj7 -> Em7 -> Dm7 -> Cmaj7`, 4s chords with delicate melody & subtle delay, ~`0.12` volume, 700ms fade-in / 500ms fade-out). Optional: place any royalty-free soft track at `public/media/bg-music.mp3` to loop it automatically; if absent, it seamlessly falls back to the synthesized tune. Controlled via the discreet mute icon in `Navbar.tsx`.

## Multi-Page App Routes

- **`/` (Atelier)**: Velvet-graphite hero, infinite Record Gallery ticker, and click-only 3D flipping 3-stage architecture plates.
- **`/analyze` (Verdict Chamber)**: Above-the-fold **30-Cell Reality Collapse Matrix**, **Verdict Seal Pedestal** with circular SVG Score Ring (`0 -> 100`), live `ReasoningTerminal` decree logs, preset selector pills, and custom JSON modal.
- **`/dossier` (Record Archive)**: Filterable (`All 30`, `Proofs Locked`, `Pruned / Superseded`) interactive click-only 3D flipping velvet-graphite plates showing full text and authority rationale.
- **`/api-docs` (Protocol Spec)**: Exact `POST /api/context-war` schema, scoring formula, and one-click Live API Probe with latency (ms).

## 3-Stage Reasoning Architecture

```text
30-Record Packet (D1..D30)
        │
        ▼
┌───────────────────────────────────────────────────────────────────┐
│ Stage 1: LLM Authority & Supersession Extractor (analyzer.ts)     │
│ • Structured JSON via Gemini / OpenAI                             │
│ • Ranks: official_correction (4) > final_policy (3) >             │
│          official_record (2) > draft_policy (1) > informal (0)    │
│ • Extracts active policy rules, student facts, & supersessions    │
└───────────────────────────────────────────────────────────────────┘
        │
        ▼
┌───────────────────────────────────────────────────────────────────┐
│ Stage 2: Minimal Proof Selector (analyzer.ts)                     │
│ • Drops draft_policy, informal_message, & superseded records      │
│ • Equal-authority conflict  ──▶ insufficient_info (policy+conflict)│
│ • Proven disqualifier       ──▶ ineligible (policy + 1st proof)   │
│ • Missing required record   ──▶ insufficient_info (policy+gap)    │
│ • All criteria satisfied    ──▶ eligible (policy + exact proofs)  │
└───────────────────────────────────────────────────────────────────┘
        │
        ▼
┌───────────────────────────────────────────────────────────────────┐
│ Stage 3: Deterministic Guardrail (guardrail.ts)                   │
│ • Validates decision enum                                         │
│ • Filters to valid input document IDs & deduplicates              │
│ • Enforces 1 <= evidence.length <= 5                              │
└───────────────────────────────────────────────────────────────────┘
```

## API Specification

### `POST /api/context-war`

Returns strictly `{ decision, evidence }` matching the hackathon specification.

#### Request Example

```json
{
  "case_id": "case-01-nexa-asha-demo",
  "question": "Is Asha Verma eligible for the Nexa Systems campus placement drive?",
  "documents": [
    {
      "id": "D1",
      "text": "Final Placement Policy (Approved by Dean of Placements): To be eligible for Nexa Systems, a student must have a cumulative CGPA >= 7.0 and 0 active backlogs."
    },
    {
      "id": "D2",
      "text": "Draft Placement Policy (v0.4 DRAFT - Unapproved): Proposed criteria for Nexa Systems would raise the minimum CGPA requirement to 7.5 and 0 active backlogs."
    },
    {
      "id": "D3",
      "text": "Official Registrar Grade Sheet: Asha Verma (Roll 22CS041) holds a verified cumulative CGPA of 7.20."
    },
    {
      "id": "D5",
      "text": "Official Examination Cell Backlog Ledger: Asha Verma (Roll 22CS041) has 0 active backlogs."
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

### `POST /api/analyze`

Returns the full `AnalysisResult` (`decision`, `evidence`, `classifiedRecords`, `supersededIds`, `reasoningSummary`) used by the Live Reasoning Terminal and 30-Record Dossier UI.

## Local Setup

1. **Install dependencies**:
   ```bash
   npm install
   ```
2. **Configure an LLM API key** in `.env.local`:
   ```env
   GEMINI_API_KEY=your_gemini_api_key
   # or
   OPENAI_API_KEY=your_openai_api_key
   ```
3. **Run the development server**:
   ```bash
   npm run dev
   ```
4. **Run tests & production build**:
   ```bash
   npx vitest run
   npm run build
   ```

## Verified QA Summary

- **Unit, Benchmark & Anti-Hallucination (`npx vitest run`)**: **21/21 passed** (3 files), **100.00/100** Stage 2+3 deterministic benchmark across 12 cases, `0.66 ms` local guardrail/route latency.
- **Concurrency Load Tests (`POST /api/context-war`)**:
  - Local `next start` (`400` validation bursts): `5/5` (p50 `46ms`), `10/10` (p50 `29ms`), `20/20` (p50 `35ms`, max `59ms`).
  - Live Vercel (`400` validation bursts): `5/5` (p50 `761ms`), `10/10` (p50 `908ms`), `20/20` (p50 `1598ms`, max `3424ms`).
  - Live Vercel (`200` parallel LLM inference burst): **`5/5` (100%)**, `min 1998ms | p50 3518ms | max 5084ms`.
- **Security & Perf**: Zero client secret leaks, zero XSS vectors, `GET -> 405`, `.env*` untracked, `OdinforceCanvas` capped at `DPR <= 1.5`, `2` bolts, `40` sparks, auto-pauses on hidden tab.

## Deployment Metadata

- **Deployed Commit Hash**: `7fdd8cb0e08f67031d7f3c089457fe8ec8969671`
