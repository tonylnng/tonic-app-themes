# AI-16 · Smart Scheduler & Conflict Resolution Copilot

- **Category**: Embedded Copilot & Productivity
- **Live Preview**: `https://app-theme.toniclab.ai/#/ai-scenarios/ai-16`
- **Review Target ID**: `app-theme-1-ai-16`
- **Required Components**: `app-theme-1-alert`, `app-theme-1-panel`, `app-theme-1-btn`

## Problem
Automated calendar assistants that silently move meetings break team commitments and miss local public holidays.

## Summary
Detects calendar/holiday/resource collisions and compares ranked AI-proposed time slots with explicit trade-off summaries before rescheduling.

## UX Anatomy
- Collision alert card showing overlapping tasks/holidays
- 2-3 ranked alternative slots with impact deltas
- One-click Apply Slot with instant Undo toast

## Signal Color Semantics
- **mint**: Conflict-free optimal slot
- **saffron**: Minor trade-off (e.g. near-capacity day)
- **coral**: Hard holiday or double-booking conflict
- **sky**: Previewed new slot position

## Human-in-the-Loop (HITL) & Trust Guardrails
- Respect local holiday calendars (e.g. Hong Kong public holidays) automatically.
- Never move a booked event without operator click.

## Responsive Behavior
Proposal cards stack vertically on mobile with clear time badges.

## Reference HTML Pattern
```html
<div class="app-theme-1-alert is-bad"><strong>Conflict:</strong> Overlaps DGX Maintenance &amp; Public Holiday.</div>
```

## JSON Contract Example
```json
{
  "conflict": true,
  "proposals": [
    {
      "slot": "Thu 10:00",
      "score": 0.96,
      "tradeoff": "None"
    }
  ]
}
```
