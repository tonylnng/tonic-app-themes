# Overlays & Feedback (`app-theme-1`)

- **Review Target**: `app-theme-1-el-overlays-and-feedback`
- **Live Demo**: `https://app-theme.toniclab.ai/#/elements`

## Classes
- `.app-theme-1-alert` (`is-ok`, `is-warn`, `is-bad`, `is-live`)
- `.app-theme-1-scrim`, `.app-theme-1-modal`, `.app-theme-1-modal-impact`
- `.app-theme-1-drawer` (`.app-theme-1-drawer-head`, `-body`, `-foot`)
- `.app-theme-1-cmd`, `.app-theme-1-toasts`, `.app-theme-1-dirty-bar`

## Rules
- Destructive confirmations must display blast-radius items in `.app-theme-1-modal-impact`.
- Prefer non-blocking Undo toasts (`.app-theme-1-toast`) for reversible actions like archiving or moving Kanban cards.
