---
name: tonic-signal-theme
description: Standardize any TonicLab web or responsive application using app-theme-1 (Opus 5.5 Signal design system) from tonylnng/tonic-app-themes.
---

# Tonic Signal Theme (`app-theme-1`) Skill

Use this skill whenever building or restyling a TonicLab web application, dashboard, admin console, or AI workspace interface.

## 1. Visual Rules
- Follow **"Colour carries meaning, never decoration"**:
  - Mint (`--yes`): safe, verified, completed, local network.
  - Saffron (`--unsure`): needs human decision, warning, cloud egress, uncertain claim.
  - Coral (`--no`): blocked, destructive delete, validation error, policy violation.
  - Sky (`--live`): running now, focus ring, active tab indicator.
  - Routine primary CTAs use `--brand` (default Signal Monochrome `--ink` on `--bg`).
- Always place long-form reading, RAG briefings, or document previews inside `.app-theme-1-paper` (`#f7f4ec`, `--serif`).
- Never emit purple-on-dark glows, background grid meshes, gradient headline fills, or bare "Are you sure?" delete prompts without blast-radius impact details.

## 2. CSS & Shell Integration
1. Load `themes/app-theme-1/css/app-theme-1-all.css` and `themes/app-theme-1/icons/app-theme-1-icons.svg`.
2. Set attributes on `<html>`:
   - `data-theme="dark"` (or `"light"`)
   - `data-shell="dock"` (focused workspace) or `data-shell="sidebar"` (multi-module enterprise app)
   - `data-density="comfortable"` (or `"compact"`)
3. Use `.app-theme-1-*` classes consistently across all UI elements (`app-theme-1-btn`, `app-theme-1-panel`, `app-theme-1-table-wrap`, `app-theme-1-drawer`, `app-theme-1-modal`, `app-theme-1-paper`).
4. Ensure responsive mobile adaptation (`<=1100px` tablet, `<=760px` mobile with `.is-mobile-cards` on data tables).

## 3. Reference Files
- Full tokens: `tokens/signal.tokens.json`
- Machine registry: `manifest.json`
- AI UX scenarios (`AI-01`..`AI-20`): `docs/ai-scenarios/INDEX.md`
- Live interactive showcase: `https://app-theme.toniclab.ai`
