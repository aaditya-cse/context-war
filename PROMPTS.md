# Context War — Engineering & Prompting Iterations

This document captures the concrete engineering and prompting iterations behind the Context War 3-stage reasoning pipeline.

## 1. Why Naive 1-Shot Prompting Fails

When asking an LLM in a single prompt to read 30 noisy records and output `{ decision, evidence }`, three recurring failure modes directly penalize the hackathon score:

1. **Draft & Informal Rumor Traps**:
   - Unapproved drafts (e.g., `D2: Draft Placement Policy 7.5 CGPA`) or informal messages (e.g., `D7: Email from Senior Student`) often sound authoritative or sit near the top of the context.
   - A 1-shot prompt frequently flips `eligible -> ineligible` (losing all **40** decision points) or cites the draft alongside the final policy.
2. **Over-Citing Passing Criteria on `ineligible` Cases**:
   - Under the scoring formula `40 + 120 * matching_IDs / (submitted_count + expected_count)`, citing extra IDs reduces precision.
   - For example, on a 2-ID disqualifier (`expected_count = 2`), citing the policy + disqualifier + 1 passing record (`submitted_count = 3`) drops the evidence score from **60** to `120 * 2 / (3 + 2) = 48` (**88/100** instead of **100/100**).
   - Similarly, on the 3-ID Nexa/Asha demo (`D1, D3, D5`), citing 2 extra records (`D2, D4`) drops the score to `40 + 120 * 3 / (5 + 3) = 85/100`.
3. **Invalid Output Formats**:
   - Returning `0` IDs, `>5` IDs, duplicate IDs, or hallucinated IDs results in an immediate **0/100** score.

## 2. The 3-Stage Solution (`analyzer.ts` + `guardrail.ts`)

To eliminate these failure modes, reasoning was split into LLM extraction followed by deterministic proof selection and post-validation:

- **Stage 1 (`analyzer.ts` — Structured JSON Extraction)**:
  - The LLM is constrained (`temperature: 0`, JSON mode) to classify only relevant records using a strict 5-tier authority hierarchy:
    `official_correction (4) > final_policy (3) > official_record (2) > draft_policy (1) > informal_message (0)`.
  - It explicitly marks `supersededIds` and maps each `policyRule` to `satisfiedByRecordId`, `violatedByRecordId`, `conflictRecordIds`, or `missing`.
- **Stage 2 (`selectMinimalProof` — Deterministic Minimal Proof Selection)**:
  - Discards all `draft_policy`, `informal_message`, and `isSuperseded` records before any decision is made.
  - Enforces strict minimality:
    - **Conflict (`insufficient_info`)**: cites only the active policy + conflicting equal-authority IDs.
    - **Disqualifier (`ineligible`)**: cites **strictly 2 IDs** (`policyId` + first proven `violatedByRecordId`), never passing criteria.
    - **Missing criterion (`insufficient_info`)**: cites active policy + established active records showing the gap.
    - **Eligible (`eligible`)**: cites active policy + exact proving records, deduplicated.
- **Stage 3 (`applyGuardrail` in `guardrail.ts`)**:
  - Guarantees valid `Decision` enum, filters to real input document IDs, deduplicates, and enforces `1 <= evidence.length <= 5`.

## 3. Benchmark & Score Progression

| Iteration / Scenario | Behavior | Score (`scorer.ts`) |
| --- | --- | --- |
| Over-citing demo (`D1, D3, D5` + 2 extras) | Cites draft/noise alongside proof | `85 / 100` |
| Under-citing demo (`D1, D3` only) | Misses `D5` backlog proof | `88 / 100` |
| Invalid output (duplicates / 6 IDs / 0 IDs) | Violates guardrail constraints | `0 / 100` |
| **3-Stage Pipeline (Stage 2+3 across 12 cases)** | Strict minimal proof + authority filtering | **`100.00 / 100`** |

## 4. UI & Visual Command Desk Upgrade

- **Animated Pastel Theme & CSS System (`globals.css`)**: Added `@keyframes gradientShift` cycling across `#fff1f2`, `#eef2ff`, `#ecfeff`, `#fef9c3`, and `#f3e8ff`, `.cw-card` (`16px` radius + `5px` top-border color variants), `.cw-tag` pastel pills with indigo-pink hover flip, `fadeInUp` stagger classes, `float`, `pulseGlow`, and `@media (prefers-reduced-motion: reduce)`.
- **Navigation, Hero & Footer (`page.tsx`, `HeroBanner.tsx`)**: Added a sticky frosted-white navbar with sliding gradient underlines, a bold animated gradient hero (`#4338ca -> #6d28d9 -> #be185d -> #0369a1`), and a full-width gradient footer.
- **Workspace Refactoring (`CaseControls.tsx`, `DecisionClayCard.tsx`, `RecordDossier.tsx`)**: Rebuilt all workspace grids on the `.cw-card` system while keeping `POST /api/context-war`, `POST /api/analyze`, and all 17 Vitest tests intact.

## 5. Arctic Glass UI & 3D Vault Sync

- **Arctic Glass Theme (`globals.css`, `layout.tsx`)**: Transitioned to a deep arctic-slate canvas (`#07101E -> #0B192C`) with radial cyan/ice-blue ambient glows, frosted dark-glass cards (`rgba(15, 23, 42, 0.62)`, `backdrop-filter: blur(22px)`, `1px` `sky-300/20` borders, inner top sheen), `#F8FAFC` / `#CBD5E1` high-contrast typography, and clear Emerald/Crimson/Amber decision badges.
- **Hero, Controls & Dossier (`HeroBanner.tsx`, `CaseControls.tsx`, `DecisionClayCard.tsx`, `RecordDossier.tsx`, `page.tsx`)**: Added the `"Context War — Prove. Cite. Decide."` hero with glowing scales-of-justice SVG motif and synced all workspace cards, navbar, and footer to Arctic Glass.
- **3D Evidence Vault (`EvidenceVault3D.tsx`)**: Synced the 3D scene to `#07101E` with frosted ice-blue document tiles (`#13294B`), glowing cyan/emerald/crimson/amber proof beams, and receding slate tiles for suppressed/noisy records.

## 6. Hacknovate-Style Framer Motion & Minimal Proof Pipeline

- **Removed 3D Dependencies**: Uninstalled `three`, `@react-three/fiber`, `@react-three/drei`, and `@types/three`, removed `EvidenceVault3D.tsx`, and installed `framer-motion`.
- **Sequenced Entry Intro (`IntroSequence.tsx`)**: Added a ~1.45s Arctic Glass intro with `sessionStorage` gating + Skip button, SVG `pathLength` shield/scales drawing, kinetic word-by-word reveal, and upward curtain wipe.
- **Minimal Proof Pipeline (`MinimalProofPipeline.tsx`)**: Replaced the 3D vault with a 3-stage Framer Motion visualizer (`30 Input Records -> Authority Filter -> 1-5 Minimal Proof IDs`) with animated SVG connector beams to the Decision Verdict.
- **Micro-Interactions & Accessibility**: Wrapped the app in `<MotionConfig reducedMotion="user">`, added animated score count-up (`ScoreGaugeSVG.tsx`), shimmer CTA hover sweeps (`.cw-shimmer-btn`), and `AnimatePresence` layout reordering in `RecordDossier.tsx`.

## 7. Option 3: Live Reasoning Terminal & Circuit Grid

- **Living Circuit Background (`CircuitBackground.tsx`)**: Added a fixed full-viewport Arctic PCB circuit grid with animated cyan/ice-blue (`#38BDF8` / `#0EA5E9`) edge/corner traces and flowing data pulses that brighten and accelerate when `isScanning` is true (respects `prefers-reduced-motion`).
- **Terminal Boot Intro (`BootSequence.tsx`)**: Replaced the shield intro with a ~1.3s skippable Hacknovate-style boot overlay (`sessionStorage` gated + Skip button) featuring the 4 engine boot lines and upward curtain wipe.
- **Live Thought-Trace Console (`ReasoningTerminal.tsx`)**: Replaced `MinimalProofPipeline` with a frosted Arctic Glass terminal featuring a glowing status LED (`IDLE` / `SCANNING` / `VERDICT LOCKED`), scanning progress bar, blinking cursor, and sequential `[01/04]..[04/04]` reasoning logs with clickable proof/superseded chips.
- **Verdict Banner & `layoutId` Tabs (`DecisionClayCard.tsx`, `RecordDossier.tsx`)**: Added the color-coded lock-in Verdict Banner with glowing proof ID pills and a spring-animated `layoutId="dossier-filter-pill"` sliding filter indicator in the 30-Record Dossier.

## 8. Multi-Page Architecture, 3D Flipping Cards & Verdict Visibility Fix

- **UX Visibility Fix (`/analyze`)**: Fixed the hidden-response issue where clicking Analyze updated results below the fold by placing a 3D Flipping Verdict Card (flipping 180° from `SCANNING...` laser pulse to Verdict + Proof IDs + `ScoreGaugeSVG`) and `ReasoningTerminal` prominently above the fold with smooth scroll-into-view and status toast notifications.
- **Shared State & Multi-Page App Router (`CaseContext.tsx`, `Navbar.tsx`, `template.tsx`)**: Added `sessionStorage`-persisted `CaseContext` and a `layoutId` sliding-pill Navbar linking `/` (Showcase with marquee + 3D flipping engine cards), `/analyze` (Live Analyzer), `/dossier` (30 interactive 3D flipping record cards with `AnimatePresence`), and `/api-docs` (API spec + live `/api/context-war` tester).

## 9. 3D Flip Card Flicker & Hitbox Fix

- **Stationary Perspective & Face Isolation (`globals.css`)**: Moved `perspective: 1200px` exclusively to stationary `.flip-card`, added `will-change: transform` on `.flip-inner`, applied `translateZ(1px)` to `.flip-front`/`.flip-back`, swapped `pointer-events` between hidden/visible faces, and prevented `.cw-card:hover` `translateY(-2px)` from overwriting 3D face `rotateY` transforms.
- **Zero Hover/Click/Layout Conflicts (`page.tsx`, `dossier/page.tsx`)**: Made Home `/` feature cards hover-only via `.flip-card-hover:hover .flip-inner`, kept `/analyze` Verdict card state-only, and made `/dossier` cards click-only with no Framer Motion `layout` / `popLayout` transform overrides on `.flip-card`.

## 10. Doomsday Tribunal // Incursion Engine Redesign

- **Doomsday Design System (`globals.css`, `layout.tsx`)**: Void Obsidian (`#050606`) + Doom Cloak Green (`#152416`) radial ambient washes, chamfered brushed-steel plates (`.steel-plate`, `.steel-rivets`), `.border-trace` edge sweeps, `Space Grotesk` + `Cinzel` + `JetBrains Mono` typography, and click-only 3D flip utilities.
- **Kinetic Components (`IncursionBackground.tsx`, `BlastDoorIntro.tsx`, `Navbar.tsx`)**: Counter-rotating multiversal incursion rings, skippable brushed-steel blast-door intro, and obsidian-steel sticky navbar with `CW` crest and emerald `layoutId` active indicator.
- **Verdict Chamber & Iron Archive (`/`, `/analyze`, `/dossier`, `/api-docs`)**: Added the above-the-fold **30-Cell Reality Collapse Matrix**, **Verdict Seal Pedestal** (`animate-seal-slam` + `ScoreGaugeSVG`), sequential `ReasoningTerminal` decree logs, click-only chamfered steel Iron Archive flip plates, and Live API Probe.

## 11. Doomsday × Thor Odinforce Storm Background

- **Layered Atmospheric Storm & Bifrost Ring (`IncursionBackground.tsx`)**: Added deep storm-void gradient (`#030607 -> #07110D -> #060B12`), drifting Doom Green (`#1D761C`), Odinforce Gold (`#F59E0B`), and Thor Blue (`#38BDF8`) nebula clouds, engraved counter-rotating Bifrost/Incursion rune rings, and a jagged horizon fracture silhouette.
- **Live Branching Lightning & Rising Sparks (`<canvas>`)**: Procedural branching Thor bolts, Odinforce amber arcs, and Doomsday emerald horizon arcs with occasional double-flashes, 44 parallax-reactive storm embers, and intensified storm pacing when `isScanning` is true (all gated by `prefers-reduced-motion`).
- **Translucent Brushed Steel (`globals.css`)**: Reduced `.steel-plate` opacity with `backdrop-filter: blur(14px)` so storm flashes and Bifrost runes subtly illuminate behind chamfered card edges without hurting text contrast.

## 12. Real-Time Odinforce VFX, 4-Layer Web Audio & Zero-Hallucination Audit

- **60fps Lichtenberg Lightning Canvas (`OdinforceCanvas.tsx`)**: Unified fixed full-viewport `<canvas>` with recursive midpoint-displacement branching bolts (cyan-blue idle -> molten-gold Odinforce surges), expanding micro-shockwave rings, Doom emerald mist, capped DPR (`<= 1.5`), hard-capped pools (2 bolts, 40 sparks), `visibilitychange` auto-pause, and CSS platelight variables (`--flash-glow`, `--flash-color`).
- **4-Layer Web Audio Engine (`odinAudio.ts`)**: Pure Web Audio synthesis with transient noise crack, `28Hz–55Hz` sub-bass drop, detuned ionization crackle, stereo-panned thunder roll, scan hum, and verdict anvil slam — muted by default until user opt-in via Prologue or Navbar toggle.
- **Full-Screen Live Prologue (`BlastDoorIntro.tsx`)**: Added `SKIP PROLOGUE ↓`, `ENTER WITH SOUND ⚡` (unlocks audio + Blue→Gold convergence strike + shockwave), `Enter Silently`, and pulsing `SCROLL TO ADVANCE FEED ⌄` cue.
- **Latency & Anti-Hallucination Audit (`api.test.ts`, `globals.css`)**: Lightweight `blur(6px)` panels for zero frame drops, explicit test stripping hallucinated/unknown IDs on `POST /api/context-war`, and local endpoint latency logging.

## 13. Option A — Asgard // Odinforce Tribunal Redesign

- **Odinforce Design System (`globals.css`, `layout.tsx`)**: Replaced Doom Green with Midnight Storm Obsidian (`#050810`), forged-steel plates (`#0A101D`, `blur(6px)`), Molten Odinforce Gold (`#F59E0B` / `#FDE047`), and Bifrost Electric Cyan (`#38BDF8`) while keeping semantic verdict badges (`#10B981`, `#F43F5E`, `#F59E0B`) and flicker-free click-only 3D flips.
- **Full-Bleed Video Prologue (`OdinforcePrologue.tsx`, `CaseContext.tsx`)**: Added a Hacknovate 8.0-style full-viewport prologue supporting an optional custom `/media/prologue.mp4` background with silent zero-error fallback to the live 60fps `OdinforceCanvas`, `SOUND: OFF / ON` toggle, `SKIP PROLOGUE ↓`, `ENTER WITH SOUND ⚡`, pulsing `SCROLL TO ADVANCE FEED ⌄` cue, and a footer `Replay Prologue` control.
- **Consistent 4-Page UI (`Navbar.tsx`, `AppShell.tsx`, `ScoreGaugeSVG.tsx`, `AuthorityHierarchyStrip.tsx`, `ReasoningTerminal.tsx`, `/`, `/analyze`, `/dossier`, `/api-docs`)**: Re-themed every route, card, badge, and terminal to Asgard Odinforce Gold + Bifrost Cyan without changing `POST /api/context-war`, `POST /api/analyze`, `CaseContext` persistence, or any test contracts.

## 14. Permanent Full-Bleed `100vh` Odinforce Prologue on `/`

- **Unobstructed Top-of-Page `#prologue` (`OdinforcePrologue.tsx`, `AppShell.tsx`)**: Converted the Prologue from a `sessionStorage`-gated modal into a permanent full-viewport `100vh` movie-poster section at the top of `/` that scrolls seamlessly into `#tribunal-gate` (sticky Navbar, `Prove. Cite. DECIDE.` hero, Incursion Ticker, and click-only flip plates).
- **Multi-Layer Visual Stack (`public/media/odinforce-hero.jpg`, `OdinforceCanvas.tsx`, `globals.css`)**: Supports optional `public/media/prologue.mp4` with seamless fallback to the mythic `odinforce-hero.jpg` backdrop (slow Ken Burns zoom + mouse parallax), drifting translucent storm fog, `mix-blend-screen` `OdinforceCanvas` Lichtenberg lightning overlay, and atmospheric edge/bottom obsidian vignettes.
- **Minimal HUD & Scroll Reveals (`page.tsx`)**: Kept only `SOUND: OFF / ON` (top-left), `SKIP PROLOGUE ↓` (top-right), and pulsing `SCROLL TO ADVANCE FEED ⌄` (bottom-center) with smooth Framer Motion `whileInView` reveals for `#tribunal-gate`.

## 15. Production QA, Security, Load & Anti-Hallucination Audit

- **Hardened Input Validation (`validateRequest.ts`)**: Rejects root JSON arrays (`Array.isArray(body)`) and duplicate document IDs in input packets with deterministic HTTP `400` responses.
- **Keyboard Accessibility (`src/app/analyze/page.tsx`)**: Added `Escape` key dismissal for the Custom JSON Packet modal.
- **Expanded Test Suite (`src/tests/api.test.ts`)**: Added negative/fuzz tests (empty body, array body, missing `documents`, duplicate input IDs), `>30` record packet (`35` docs), UUID/`REC_7` IDs, extra fields, `POST /api/analyze` schema check, and direct `guardrail.ts` enforcement tests — **21/21 tests passing** (`100.00/100` benchmark).
- **Concurrency & Security Audit**: Verified zero client secret leaks, zero XSS vectors (`dangerouslySetInnerHTML`/`innerHTML`/`eval`), `OdinforceCanvas` 60fps caps (`DPR <= 1.5`, 2 bolts, 40 sparks, `visibilitychange` pause), `GET -> 405`, and 100% success rate on `5/10/20` parallel validation bursts + `5/5` parallel live LLM inference burst on Vercel.

## 16. Full-Bleed Background Video, Start Loader & Synced Sound

- **Removed Separate `#prologue` Section**: Removed `OdinforcePrologue.tsx` and unused `public/media/odinforce-hero.jpg` so `/` lands directly on the sticky Navbar and `Prove. Cite. DECIDE.` chamfered steel hero card.
- **Global Looping Video Background (`VideoBackground.tsx`)**: Fixed `z-0` `pointer-events-none` privacy-enhanced YouTube embed (`xgC2iSTqoOU`, 16:9 cover math, dark storm vignette overlay) with `OdinforceCanvas` underneath as an instant fallback. Wired Navbar `SOUND: OFF / ON` toggle to YouTube IFrame API `postMessage` (`unMute` / `mute` + `setVolume` `65`).
- **Sleek Starting Loader (`OdinforceLoader.tsx`)**: `sessionStorage`-gated obsidian-and-gold ~1.8s loader (`0% -> 100%`) with `ENTER WITH SOUND` (unlocks Web Audio thunder slam + unmutes YouTube video), `Skip`, `Escape`, and automatic fade-out dismissal.

## 17. Zero-Lag Video & GPU Compositing Optimization

- **Eliminated Double-GPU Rendering (`VideoBackground.tsx`)**: Automatically unmounts `OdinforceCanvas` once the YouTube iframe fires `onLoad`, keeping the procedural canvas strictly as a fallback if the iframe is blocked or slow.
- **Hardware Acceleration & Preconnects (`VideoBackground.tsx`, `layout.tsx`)**: Applied `translate3d(-50%, -50%, 0)`, `will-change: transform`, and `contain: layout paint` on the iframe layer, plus `<link rel="preconnect">` hints for `youtube-nocookie.com` and `i.ytimg.com`.
- **Tab Visibility & Smooth Volume Ramp (`VideoBackground.tsx`)**: Pauses and mutes cleanly on `document.visibilitychange` and smoothly ramps volume `0 -> 60` in `postMessage` steps when unmuted.
- **Removed Per-Card Blur Jank (`globals.css`)**: Replaced `backdrop-filter: blur(6px)` on `.steel-plate` with lightweight translucent steel gradients (`rgba(16,25,43,0.86) -> rgba(10,16,29,0.82)`), reserving `backdrop-blur-sm` only for the sticky Navbar/toast/footer.

## 18. Highlight Segment Loop & Aesthetic Nordic Web Audio Score

- **Muted Peak-Moment Loop (`VideoBackground.tsx`)**: Added configurable `ODINFORCE_START_SEC = 45` / `ODINFORCE_END_SEC = 75` constants, permanently locked YouTube audio muted (`mute=1` + `mute` postMessage lock, removed all `unMute`/`setVolume` calls), and added a lightweight timer + `onStateChange` loop guard calling `seekTo` back to `ODINFORCE_START_SEC`.
- **Aesthetic Ambient Soundscape (`odinAudio.ts`)**: Replaced harsh thunder bursts with a warm detuned Nordic cosmic drone (D2 + A2 + D3 with slow LFO low-pass sweep + soft atmospheric rumble, `0.18` master gain, 600ms fade-in / 400ms fade-out), crystalline `playUiChime()`, gentle scan shimmer swell, and resonant verdict chord blooms (`eligible` major fifth, `ineligible` minor pulse, `insufficient_info` suspended chime).

## 19. Rolls-Royce Starlight Bespoke Atelier Redesign

- **Removed All YouTube & Odinforce Assets**: Deleted `VideoBackground.tsx`, `OdinforceCanvas.tsx`, `OdinforceLoader.tsx`, and `odinAudio.ts`; zero external video iframes or `xgC2iSTqoOU` / Odinforce references remain in `src/`.
- **Starlight Headliner & Coachline Entry (`StarlightCanvas.tsx`, `CoachlineLoader.tsx`)**: Fixed 60fps canvas with ~84 fiber-optic twinkling stars (`#FFFDF7`, `#F3E1A6`, `#DCE3F0`), occasional slow diagonal shooting star (every 6–9s), subtle Pantheon-grille vertical slats (`opacity-[0.06]`) with slow champagne-gold liquid light sweep, `DPR <= 1.5`, `visibilitychange` auto-pause, and a hand-painted champagne-gold SVG coachline entry loader (`sessionStorage`-gated, `Skip`, `Escape`).
- **Whisper-Quiet Luxury Soundscape (`atelierAudio.ts`)**: Cabin-quiet Cmaj9 velvet ambient pad (`~0.11` master gain, 800ms fade-in / 500ms fade-out), two-tone celestial `playAtelierChime()`, subtle silk scan sweep, and weighted coach-door thud + golden resonant verdict chord chime.
- **Bespoke Palette & Typography (`globals.css`, `layout.tsx`, All 4 Routes)**: Deep Satin Obsidian (`#06070A`), Velvet Graphite plates (`#0D1017`), Champagne Gold (`#D4AF37` / `#E8C96D`), Liquid Silver (`#E5E7EB` / `#9CA3AF`), British Racing Emerald (`#10B981`), Bordeaux Crimson (`#E11D48`), `Cinzel` + `Inter` + `JetBrains Mono`, and `.gold-shimmer-btn` hairline sheen on primary CTAs.

## 20. Bespoke Sedan Visuals & 3-State Car/Drift Audio Engine

- **Dual Sedan Backdrop (`AtelierBackdrop.tsx`, `public/media/`)**: Copied `atelier-hero.jpg` (poised showroom idle with slow Ken Burns glide, champagne-gold light sweep, and overhead Starlight specks) and `atelier-drift.jpg` (smoothly crossfades & zooms in when `/analyze` runs or a verdict locks, then glides back to showroom).
- **Exact 3-State Sound Engine (`atelierAudio.ts`)**:
  1. **Idle**: Whisper-quiet serene Fmaj9 velvet harmonic pad (`~0.095` master gain, zero car noise; optional `public/media/idle-theme.mp3` hook with silent Web Audio fallback).
  2. **Task Running (`startCarRunSound`)**: Ducks idle pad ~70% and plays refined luxury V12 engine purr & acceleration (`55Hz -> 135Hz` dual-oscillator rumble + bandpass turbine air whoosh).
  3. **Task Complete (`playDriftFinishSound`)**: Fades out V12, fires cinematic drift tire-scrub sweep (`2400Hz -> 900Hz` stereo-panned bandpass noise) + golden luxury finish chime, then gently restores the idle ambient pad.

## 21. Minimal Aesthetic Audio Refinement

- **Removed All Engine, Drift & Thunder SFX (`atelierAudio.ts`)**: Deleted `startCarRunSound`, `stopCarRunSound`, `playDriftFinishSound`, engine oscillators, tire-scrub noise generators, and optional MP3 hooks.
- **Two Refined Sounds Only**:
  1. Soft dreamy **Fmaj9 ambient pad** (`~0.09` master gain, slow breathing low-pass filter sweep, 600ms fade-in / 400ms fade-out).
  2. Subtle crisp tactile **`playClick()`** (~45ms delicate triangle envelope) wired to navbar links, preset pills, filter tabs, loader entry, and 3D dossier/home flip cards.

## 22. Load-Only Car Acceleration & Cockpit Click Audio

- **Zero Continuous Background Audio (`atelierAudio.ts`)**: Removed all ambient pads, drones, chords, and music loops.
- **Load-Only V12 Acceleration (`playLoaderAcceleration()`)**: ~1.6s luxury V12 ignition & smooth acceleration sweep (`48Hz -> 145Hz` + subtle turbine air whoosh) guarded to play **once** on initial load/entry, tapering cleanly to silence (safe autoplay fallback on `ENTER`).
- **Clean Minimal Loader (`CoachlineLoader.tsx`, `Navbar.tsx`)**: Removed `SOUND: ON / OFF` toggles and startup sound prompt clutter; loader shows `CONTEXT WAR`, gold coachline brushstroke, progress bar, and crisp `ENTER` button.
- **Global Cockpit Click SFX (`AppShell.tsx`)**: Added a single lightweight delegated click listener calling `playCarClick()` (~45ms weighted mechanical toggle detent — muted metallic tap + soft low thump) with zero double-triggering across all interactive controls.

## 23. Auto-Dismiss Coachline Loader & Cabin Tuning Ambience

- **Auto-Dismiss Loader Only (`CoachlineLoader.tsx`)**: Removed `ENTER`, `Skip`, and sound buttons — displays only the hand-painted gold coachline brushstroke SVG, `CONTEXT WAR` serif title, and `0% -> 100%` progress bar (~1.8s), auto-fading smoothly into `/` (keeps `sessionStorage` gate).
- **Acceleration + Cabin Tuning Ambience (`atelierAudio.ts`)**: Synced ~1.7s silky harmonic turbine/rev swell (`playLoaderAcceleration()`) with silent autoplay fallback + first-gesture unlock (`wireFirstGestureUnlock()`), ultra-soft electronic dashboard/cabin tuning ambience (~`0.08` volume, warm G2/D3 hum + subtle harmonic shimmer), and crisp ~40ms cockpit click detents (`playCarClick()`).
- **Discreet Navbar Mute Icon (`Navbar.tsx`)**: Added a compact icon-only mute toggle (`Volume2` / `VolumeX`) in the sticky header so judges can mute/unmute cleanly anytime without cluttering the loader.

## 24. Soft Relaxing Electric-Piano Background Tune

- **Removed All Car Audio (`atelierAudio.ts`, `CoachlineLoader.tsx`, `AppShell.tsx`)**: Deleted `playLoaderAcceleration`, `playCarClick`, turbine/rev/engine/drift oscillators, and delegated click triggers.
- **Relaxing Lo-Fi Rhodes-Style Loop (`atelierAudio.ts`)**: Pure Web Audio API progression (`Fmaj7 -> Em7 -> Dm7 -> Cmaj7`, 4s chords) with delicate plucked bell/piano melody notes, subtle warm feedback delay, smooth 700ms fade-in / 500ms fade-out (`~0.12` master gain), and optional `public/media/bg-music.mp3` auto-loop hook with silent fallback.
- **Discreet Mute & Autoplay Safety (`Navbar.tsx`, `AppShell.tsx`)**: Kept the auto-dismiss loader button-free, attempted gentle autoplay on load with silent first-gesture unlock, and kept only the compact mute/unmute icon in the sticky Navbar.









