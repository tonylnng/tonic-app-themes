# AI-15 · Natural-Language Table Query & Chart Builder

- **Category**: Embedded Copilot & Productivity
- **Live Preview**: `https://app-theme.toniclab.ai/#/ai-scenarios/ai-15`
- **Review Target ID**: `app-theme-1-ai-15`
- **Required Components**: `app-theme-1-input`, `app-theme-1-chip`, `app-theme-1-table`

## Problem
Hidden SQL/filter generation leaves users unsure whether a table is showing all records or a misparsed subset.

## Summary
Translates plain-English questions into visible, removable Signal filter chips, live sorted table rows, and an inline SVG metric summary.

## UX Anatomy
- NL prompt bar + quick preset chips
- Generated removable filter pills showing exact parsed predicates
- Live filtered data table + summary bar chart

## Signal Color Semantics
- **sky**: Active AI-parsed filter chip
- **mint**: Matched rows count badge
- **saffron**: Ambiguous term fallback warning
- **coral**: Zero-match or invalid query reset

## Human-in-the-Loop (HITL) & Trust Guardrails
- Always translate NL queries into transparent, editable UI chips — never run opaque hidden queries.
- Allow single-click Clear All Filters.

## Responsive Behavior
Query bar stacks cleanly over wrapping predicate chips and mobile cards.

## Reference HTML Pattern
```html
<div class="app-theme-1-row"><span class="app-theme-1-chip is-active">risk = high x</span><span class="app-theme-1-chip is-active">spend &gt; HK$50k x</span></div>
```

## JSON Contract Example
```json
{
  "nl": "high risk vendors over 50k",
  "filters": [
    {
      "field": "risk",
      "op": "=",
      "val": "high"
    }
  ]
}
```
