# Signal Design Principles (`app-theme-1`)

Originating in `tonylnng/aipc-digital-workspace` (Opus 5.5), **Signal** standardizes every TonicLab application around clarity under operational load.

## 1. Colour Carries Meaning, Never Decoration
- **Surface Ladders (`--bg` -> `--bg2` -> `--s1` -> `--s2` -> `--s3` -> `--s4`)** establish depth through subtle tonal elevation and hairlines (`--line`, `--line2`, `--line3`), never heavy shadows or neon borders.
- **Semantic Signal Hues**:
  - `--yes` (Mint): Verified, safe, approved, on-network.
  - `--unsure` (Saffron): Needs human confirmation, warning, cloud egress, rephrased claim.
  - `--no` (Coral): Blocked, validation error, policy violation, permanent deletion.
  - `--live` (Sky): Active execution, current focus ring, selected tab underline.
- **Monochrome Primary Actions**: Routine CTAs (`Save`, `Create`, `Apply`) use `--brand` (`--ink` on `--bg`) so semantic alerts immediately stand out when attention is actually needed.

## 2. Three Surfaces: Operational Dark, Alabaster Light & Invariant Warm Paper
- **Dark Mode (Default)** minimizes glare during extended operations and telemetry review.
- **Warm Alabaster Light (`[data-theme="light"]`)** uses `#f2f0ea` and crisp white cards (`#ffffff`) for bright office daylight.
- **Invariant Warm Editorial Paper (`--paper: #f7f4ec`)** stays identical across Dark and Light modes whenever rendering long-form memos, AI answers, contracts, or printable documents in `--serif`.

## 3. Responsible CRUD & Human-in-the-Loop (HITL)
- **Unsaved-Changes Guard**: Closing a dirty form drawer prompts before discarding edits.
- **Blast-Radius Delete Warning**: Every delete dialog computes downstream dependencies inside `.app-theme-1-modal-impact`, prioritizes **Safe Archive (with Undo toast)**, and requires typing the entity code to unlock permanent deletion.
- **No Silent AI Mutation**: AI suggestions show confidence/provenance and diff controls (`<ins>` / `<del>`) or explicit approval decks before mutating records.

## 4. Accessibility & Responsive Standards
- Contrast >= 4.5:1 on body text across Dark, Light, and Warm Paper.
- Visible `:focus-visible` `2px solid var(--live)` focus rings.
- Breakpoints: `1100px` (tablet collapse) and `760px` (mobile bottom dock + `.is-mobile-cards` table transform).
- CJK Typography ready (`PingFang TC`, `Noto Sans TC`, `Microsoft JhengHei`, `Songti TC`, `Noto Serif TC`) with tabular numerals (`--mono`).
