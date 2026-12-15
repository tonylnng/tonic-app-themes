# AI-08 · Prompt / Output Audit Trail & Replay Inspector

- **Category**: Human-in-the-Loop & Governance
- **Live Preview**: `https://app-theme.toniclab.ai/#/ai-scenarios/ai-08`
- **Review Target ID**: `app-theme-1-ai-08`
- **Required Components**: `app-theme-1-stp`, `app-theme-1-mono`, `app-theme-1-glyph`, `app-theme-1-kv`

## Problem
When an AI workflow misbehaves in production, engineers lack clean forensic visibility into exact inputs and tool outputs per step.

## Summary
Chronological, filterable execution timeline inspecting system prompt hash, retrieved chunks, tool calls, latency, token cost, and deterministic replay.

## UX Anatomy
- Expandable step timeline with agent glyph badges
- Monospace JSON payload viewer for tool args/results
- Latency & token cost summary chips
- Safe Dry-Run Replay button

## Signal Color Semantics
- **mint**: Step succeeded with schema match
- **saffron**: Fallback model or retry triggered
- **coral**: Tool error or guardrail block
- **sky**: Step currently under inspection

## Human-in-the-Loop (HITL) & Trust Guardrails
- Mask secrets/API keys automatically in replay logs.
- Replay defaults to dry-run read-only mode unless explicitly armed.

## Responsive Behavior
Timeline metadata pills wrap below step title on narrow viewports.

## Reference HTML Pattern
```html
<div class="app-theme-1-panel"><span class="app-theme-1-mono">step_03 · tool:search_kb · 142ms · 410 tok</span></div>
```

## JSON Contract Example
```json
{
  "runId": "run-9912",
  "steps": [
    {
      "step": 1,
      "tool": "search_kb",
      "ms": 142,
      "status": "ok"
    }
  ]
}
```
