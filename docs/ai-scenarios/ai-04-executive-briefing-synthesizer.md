# AI-04 · Executive Briefing & Auto-Report Synthesizer

- **Category**: Knowledge & Grounded Reasoning
- **Live Preview**: `https://app-theme.toniclab.ai/#/ai-scenarios/ai-04`
- **Review Target ID**: `app-theme-1-ai-04`
- **Required Components**: `app-theme-1-sheet-wrap`, `app-theme-1-paper`, `app-theme-1-kv`, `app-theme-1-seg`

## Problem
Executives distrust black-box auto-generated summaries without visibility into source freshness, revisions, or generation lineage.

## Summary
Compiles selected telemetry and memos into a 3D-flippable Warm Paper briefing with v1/v2 version diffing and provenance back-of-sheet.

## UX Anatomy
- Source feed checkboxes + Regenerate Brief action
- 3D-flippable Warm Editorial Paper report (.app-theme-1-sheet-wrap)
- v1 / v2 / Diff toggle using <ins> and <del> spans
- Back-of-sheet provenance KV grid (model, latency, sources, timestamp)

## Signal Color Semantics
- **mint**: Additions in v2 and verified metrics
- **saffron**: Stale feed warning or rephrased figure
- **coral**: Removed claims in diff view
- **paper**: Executive reading surface

## Human-in-the-Loop (HITL) & Trust Guardrails
- Show exact source timestamps and staleness warnings before export/send.
- Keep provenance metadata inspectable via one-click Flip Sheet.

## Responsive Behavior
Controls collapse into wrap toolbar; paper sheet reduces horizontal padding at <=760px.

## Reference HTML Pattern
```html
<div class="app-theme-1-sheet-wrap"><div class="app-theme-1-sheet-inner"><article class="app-theme-1-sheet-face app-theme-1-paper">...</article></div></div>
```

## JSON Contract Example
```json
{
  "briefId": "br-2026-w50",
  "version": 2,
  "sources": [
    "telemetry",
    "finance"
  ]
}
```
