# `tonylnng/tonic-app-themes` — Canonical Agent & Engineering Handbook

> **Vendor-neutral guide** for any AI coding agent (Antigravity, OpenClaw, Codex, Cursor, Copilot, Claude, Gemini, etc.) and human engineer adopting or maintaining **`app-theme-1`** — the standardized **Opus 5.5 "Signal"** design language across TonicLab web & responsive applications.
>
> **Live Reference Visualization**: `https://app-theme.toniclab.ai`  
> **Machine Index**: [`manifest.json`](./manifest.json) · [`llms.txt`](./llms.txt) · [`tokens/signal.tokens.json`](./tokens/signal.tokens.json)

---

## 1. Non-Negotiable Design & Architectural Laws

1. **Core Law — "Colour carries meaning, never decoration."**
   - **`--yes` (Mint)** = verified, safe, local network, completed, approved.
   - **`--unsure` (Saffron)** = needs human decision, warning, cloud egress, uncertain/rephrased claim.
   - **`--no` (Coral)** = blocked, destructive delete, validation error, policy violation.
   - **`--live` (Sky)** = active work in progress, live focus ring, selected tab underline.
   - Primary actions default to **Signal Monochrome** (`--brand` defaulting to `--ink` on `--bg`) so semantic alerts never compete with routine CTAs.
2. **Forbidden Anti-Patterns**
   - **Never** use purple/violet decorative glows on dark surfaces, decorative grid meshes behind content, gradient headline fills, headline biscuit pills, or over-nested cards.
   - **Never** display long-form AI prose or editable briefings on raw dark `#0b0c0f` surfaces — always render them inside the invariant **Warm Editorial Paper** surface (`.app-theme-1-paper`, `#f7f4ec`, `--serif`).
   - **Never** ship generic *"Are you sure?"* delete prompts — always enumerate blast radius (`.app-theme-1-modal-impact`) and separate non-destructive Archive (with Undo) from Permanent Delete (requiring typed code confirmation).
   - **Never** convey status or classification by color alone — pair color with icons/dots and explicit labels.
3. **Strict `app-theme-1-` Prefix**
   - Every theme & component CSS class MUST begin with `.app-theme-1-` (state modifiers like `.is-active`, `.is-open`, `.is-invalid` are chained onto `.app-theme-1-*`).
   - Every Docker service, container, image, network (`app-theme-1-net`), and volume MUST start with `app-theme-1-`.
   - Every review target (`data-review-target`) MUST start with `app-theme-1-`.
4. **Zero Framework Lock-In**
   - The core theme in `themes/app-theme-1/css/app-theme-1-all.css` and `themes/app-theme-1/icons/app-theme-1-icons.svg` is 100% pure Vanilla CSS + SVG, directly usable in Vanilla HTML, React/Vite, Next.js, Vue, or Svelte.

---

## 2. Shell Selection Matrix

Apps standardizing on `app-theme-1` must choose one of two official responsive shells via `<html data-shell="...">`:

| Shell | Attribute | Best For | Mobile Behavior (`<=760px` / `<=1100px`) |
|---|---|---|---|
| **Shell A: Focus / Floating Dock** | `data-shell="dock"` | AI workspaces, focused tools, single-purpose apps (matches `aipc-digital-workspace`) | Floating pill dock expands into full-width bottom tab bar; breadcrumbs collapse cleanly |
| **Shell B: Enterprise Sidebar** | `data-shell="sidebar"` | Multi-module ERP, admin portals, CRM/maintenance suites with 6+ modules | Collapsible 262px / 68px rail becomes a slide-over drawer at `<=1100px` |

Supported global attributes on `<html>`:
- `data-theme="dark" | "light"` (default: `dark`)
- `data-shell="dock" | "sidebar"` (default: `dock`)
- `data-density="comfortable" | "compact"` (default: `comfortable`)
- `data-brand="teal" | "amber" | "indigo"` (optional subtle primary override; omit for pure Signal monochrome)

---

## 3. Drop-In Adoption Checklist (for Other Repositories)

1. Copy `themes/app-theme-1/css/app-theme-1-all.css` (or `tokens/` + layered CSS files) and `themes/app-theme-1/icons/app-theme-1-icons.svg` into your app.
2. Add `data-theme="dark" data-shell="dock" data-density="comfortable"` on `<html>` and `class="app-theme-1-body"` on `<body>`.
3. Include the SVG sprite (inline or `<svg><use href="...#app-theme-1-i-*"/></svg>`).
4. Consult [`docs/components/`](./docs/components/) for standard CRUD, Header+Details, Kanban, Scheduler, HTML Editor, and Settings patterns, and [`docs/ai-scenarios/INDEX.md`](./docs/ai-scenarios/INDEX.md) whenever implementing AI UX (`AI-01`–`AI-20`).

---

## 4. Single Source of Truth & Sync Commands

Whenever updating tokens, components, sample pages, or AI scenarios:

```bash
npm run build   # Rebuilds app-theme-1-all.css, syncs docs/ai-scenarios/*.md, stages dist/
npm test        # Runs verify-sync.mjs + verify-prefix.mjs + Node 22 Review API test suite
npm run dev     # Starts local dev preview on http://127.0.0.1:4173
```

**Never push changes** if `node scripts/verify-sync.mjs` or `node scripts/verify-prefix.mjs` fails.

---

## 5. Closed-Loop Human Review Workflow

Human reviewers pin modification comments directly onto components at `https://app-theme.toniclab.ai` using **Review Mode (`R`)**. Any AI agent assigned to refine the theme can pull live feedback directly:

1. Fetch open comments as an agent-ready Markdown brief:
   - `GET https://app-theme.toniclab.ai/api/comments/export.md` (or JSON `GET /api/comments?status=open`)
2. Match each `targetId` (`app-theme-1-*`) and `route` to the corresponding CSS module or `web/js/` view.
3. Update both the implementation AND `tokens/` / `data/` / `docs/` so agents and humans stay in sync.
4. Run `npm run build && npm test`, verify visually, and push.

---

## 6. Deployment Summary (`app-theme.toniclab.ai`)

- **Production Host**: `tony@129.121.103.43` (`/home/tony/app-theme-1`), co-hosted using `docker-compose.cohost.yml` + front-door `shootingduel-proxy` (`/home/tony/shootingduel-app/deploy/Caddyfile.proxy`).
- **Services**:
  - `app-theme-1-web`: Caddy 2 static container serving `dist/` (`:8443` internal TLS, `:8080/healthz`).
  - `app-theme-1-api`: Zero-dependency Node 22 ESM Review Comment API (`:8444` internal TLS, `:8081/healthz`, persistent volume `app-theme-1-api-data`).
- **Access Model**: Theme reference, `llms.txt`, `manifest.json`, and `GET /api/comments*` are public; write endpoints (`POST`/`PATCH`/`DELETE`) require `X-Review-Pin` matching `REVIEW_PIN` in `.env`.
- **Redeploy Command**: `cd ~/app-theme-1 && git pull --ff-only && docker compose -f docker-compose.cohost.yml up -d --build`
- See [`deploy/README.md`](./deploy/README.md) for full deployment and update commands.
