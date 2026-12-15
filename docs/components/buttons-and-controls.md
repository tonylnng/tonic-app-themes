# Buttons & Controls (`app-theme-1`)

- **Review Target**: `app-theme-1-el-buttons-and-controls`
- **Live Demo**: `https://app-theme.toniclab.ai/#/elements`

## Classes
- `.app-theme-1-btn` (`is-primary`, `is-yes`, `is-warn`, `is-danger`, `is-danger-soft`, `is-ghost`, `is-sm`, `is-lg`)
- `.app-theme-1-ibtn` (circular icon action button, `.is-sm`)
- `.app-theme-1-split` (primary action + dropdown caret)
- `.app-theme-1-chip` (`[aria-pressed="true"]` / `.is-active`)
- `.app-theme-1-seg` + `.app-theme-1-seg-btn`

## Usage Rules
- Only one `.is-primary` button per toolbar/form footer.
- Use `.is-danger` exclusively inside confirmed destructive actions; use `.is-danger-soft` on initial Delete triggers.

```html
<div class="app-theme-1-row">
  <button class="app-theme-1-btn is-primary">Save Vendor</button>
  <button class="app-theme-1-btn">Export CSV</button>
  <button class="app-theme-1-btn is-danger-soft">Delete</button>
</div>
```
