# ASGARD // ODINFORCE TRIBUNAL — Context War

An **Asgard // Odinforce Tribunal** forge-steel Command Desk (`#050810` Midnight Storm Obsidian + `#F59E0B` / `#FDE047` Molten Odinforce Gold + `#38BDF8` Bifrost Electric Cyan) and 3-stage authority-resolution engine built with Next.js (App Router, TypeScript, Tailwind CSS) and Framer Motion (`framer-motion`).

Context War evaluates a 30-record document packet containing final policies, unapproved drafts, official corrigenda, informal rumors, and unrelated noise—returning a deterministic eligibility verdict (`eligible | ineligible | insufficient_info`) backed by the **strict minimal proof set** (`1–5` document IDs).

## Full-Bleed Background Video & Starting Loader

- **`VideoBackground.tsx`**: Renders a permanently-muted looping YouTube highlight (`xgC2iSTqoOU`, `youtube-nocookie.com`) directly behind all `z-10` content with 16:9 cover scaling, a dark storm vignette overlay, and `OdinforceCanvas` strictly as a fallback. Fine-tune the looped segment in 1 line via `ODINFORCE_START_SEC` / `ODINFORCE_END_SEC` at the top of `src/components/VideoBackground.tsx`.
- **`OdinforceLoader.tsx`**: Displays a sleek ~1.8s obsidian-and-gold starting loader on initial load (`sessionStorage`-gated across route changes) with **ENTER WITH SOUND** (starts the aesthetic Web Audio Nordic drone & verdict chimes in `src/lib/odinAudio.ts`), **Skip**, and auto-dismiss.
- Use the Navbar **SOUND: OFF / ON** button anytime to fade the ambient soundscape in/out smoothly while keeping the YouTube video permanently muted.

## Multi-Page App Routes

- **`/` (Tribunal Gate)**: Forge-steel hero, infinite Incursion Ticker, and click-only 3D flipping 3-stage engine plates.
- **`/analyze` (Verdict Chamber)**: Above-the-fold **30-Cell Reality Collapse Matrix**, **Verdict Seal Pedestal** with circular SVG Score Ring (`0 -> 100`), live `ReasoningTerminal` decree logs, preset selector pills, and custom JSON modal.
- **`/dossier` (Iron Archive)**: Filterable (`All 30`, `Proofs Locked`, `Pruned / Superseded`) interactive click-only 3D flipping forge-steel plates showing full text and authority rationale.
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

- **Deployed Commit Hash**: `c1b6783812ebc5cdcd1a5ba851651bdd293d3289`
