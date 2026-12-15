# Tonic App Themes (`app-theme-1` · Opus 5.5 "Signal")

Standardized, framework-agnostic design system and interactive reference showcase for TonicLab web and responsive applications.

- **Live Reference Site**: [`https://app-theme.toniclab.ai`](https://app-theme.toniclab.ai)
- **Origin Reference**: [`tonylnng/aipc-digital-workspace`](https://github.com/tonylnng/aipc-digital-workspace) (`Opus5.5-Design`)
- **AI Agent Handbook**: [`AGENTS.md`](./AGENTS.md) · [`llms.txt`](./llms.txt) · [`manifest.json`](./manifest.json)

---

## Core Design Principles ("Signal")

1. **Colour carries meaning, never decoration**: Mint (`--yes`) = safe/verified/local, Saffron (`--unsure`) = needs decision/warning/cloud, Coral (`--no`) = error/blocked/destructive, Sky (`--live`) = active work/focus.
2. **Dark & Warm Alabaster Light + Invariant Warm Paper**: Operational chrome shifts smoothly between Obsidian Dark (`#0b0c0f`) and Alabaster Light (`#f2f0ea`), while long-form briefings and evidence sheets remain on Warm Paper (`#f7f4ec`, serif) for effortless reading.
3. **100% Vanilla HTML + CSS + ES Modules**: Zero framework lock-in; drop [`themes/app-theme-1/css/app-theme-1-all.css`](./themes/app-theme-1/css/app-theme-1-all.css) into any project.
4. **Two Standardized Responsive Shells**: Focus Floating Dock (`data-shell="dock"`) and Enterprise Collapsible Sidebar (`data-shell="sidebar"`), plus Comfortable/Compact density and optional `--brand` slot.
5. **Strict `app-theme-1-` Prefix**: All CSS classes, Docker resources, Caddy upstreams, and review targets are cleanly namespaced.

---

## Quick Start (Local Development & Verification)

```bash
npm run build   # Build app-theme-1-all.css, generate AI scenario docs, stage dist/
npm test        # Verify token/doc sync, app-theme-1- prefixes, and Review Comment API tests
npm run dev     # Serve interactive showcase at http://127.0.0.1:4173
```

To run the Review Comment API locally alongside the dev server:

```bash
REVIEW_PIN=devpin123 API_TLS=false DATA_DIR=/tmp/app-theme-1-data npm run start:api
```

---

## What's Inside

- **Foundations & Element Catalog**: Live token inspector, Latin + 繁體中文 typography, SVG icons, and 6 interactive UI component families with copyable HTML/CSS.
- **11 Functional Sample Pages**: Master Maintenance (with blast-radius delete warning), Header & Details PO, Kanban Board, Calendar & Gantt Scheduler, WYSIWYG HTML Editor, Notification Center, AI Agent App Designer, Parameter Settings, Auth & RBAC Matrix, Executive Dashboard & 3D Paper Report, and Knowledge Library.
- **20 Interactive AI UX Scenarios**: Complete live mini-UIs and agent blueprints covering Grounded RAG, HITL Governance, Multi-Agent Orchestration, Embedded Copilots, and Ops/Telemetry (`AI-01`–`AI-20`).
- **Built-in Review Mode (`R`)**: Pin feedback directly on any `app-theme-1-*` target on `app-theme.toniclab.ai` and export open items directly for coding agents via `/api/comments/export.md`.

---

## Deployment (`129.121.103.43` -> `app-theme.toniclab.ai`)

See [`deploy/README.md`](./deploy/README.md) for standalone (`docker-compose.yml`) and co-hosted (`docker-compose.cohost.yml`) Docker + Caddy 2 deployment instructions.
