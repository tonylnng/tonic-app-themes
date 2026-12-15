# Adoption Guide (`app-theme-1`)

Adopt `app-theme-1` in any TonicLab project in under 2 minutes with zero framework dependencies.

## Option A: Vanilla HTML / ES Modules (Recommended)
```html
<!doctype html>
<html lang="en" data-theme="dark" data-shell="dock" data-density="comfortable">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <link rel="stylesheet" href="/themes/app-theme-1/css/app-theme-1-all.css">
</head>
<body class="app-theme-1-body">
  <!-- Inject themes/app-theme-1/icons/app-theme-1-icons.svg once or reference symbols -->
  <div class="app-theme-1-shell">...</div>
</body>
</html>
```

## Option B: React / Vite / Next.js / Vue
1. Import `themes/app-theme-1/css/app-theme-1-all.css` once in your root entry (`main.tsx` / `app/layout.tsx`).
2. Set `data-theme`, `data-shell`, `data-density`, and optional `data-brand="teal"|"amber"|"indigo"` on `document.documentElement`.
3. Render semantic `.app-theme-1-*` classes directly on JSX/template elements (avoid Tailwind utility collisions with Signal tokens).

## Option C: Layered Imports or Custom Brand Slot
If your app needs only tokens + components without a shell, import layers individually:
1. `app-theme-1-tokens.css`
2. `app-theme-1-base.css`
3. `app-theme-1-components.css`
4. `app-theme-1-paper.css`

Override `--brand` and `--brand-ink` on `:root` (or use `data-brand="teal"|"amber"|"indigo"`) — never override `--yes`, `--unsure`, `--no`, or `--live`.
