# AI-20 · Feedback, Memory Promotion & Eval Scorecard

- **Category**: Ops, Telemetry & Continuous Learning
- **Live Preview**: `https://app-theme.toniclab.ai/#/ai-scenarios/ai-20`
- **Review Target ID**: `app-theme-1-ai-20`
- **Required Components**: `app-theme-1-seg`, `app-theme-1-stp`, `app-theme-1-table`, `app-theme-1-btn`

## Problem
AI assistants repeat the same formatting or domain mistakes unless corrections are curated into governed memory tiers and measured against regressions.

## Summary
Captures structured thumbs-up/correction feedback, promotes verified conventions across memory scopes (`Session -> Project -> Workspace -> Company`), and tracks eval pass rates.

## UX Anatomy
- Structured feedback & correction widget
- 4-tier Memory Scope selector (Session / Project / Workspace / Company)
- Eval scorecard table showing baseline vs new pass-rate delta

## Signal Color Semantics
- **mint**: Eval pass / verified memory rule
- **saffron**: Proposed rule awaiting admin promotion
- **coral**: Eval regression detected
- **sky**: Scope tier badge

## Human-in-the-Loop (HITL) & Trust Guardrails
- Require Admin approval before promoting memory to Workspace or Company level.
- Block promotion if golden eval suite shows regression.

## Responsive Behavior
Memory scope chips wrap cleanly; eval table shows pass-rate delta prominently.

## Reference HTML Pattern
```html
<div class="app-theme-1-panel"><span class="app-theme-1-stp is-ok"><i></i>Eval 96% (+4%)</span> <button class="app-theme-1-btn is-sm is-primary">Promote to Workspace</button></div>
```

## JSON Contract Example
```json
{
  "ruleId": "mem-18",
  "scope": "project",
  "evalDelta": "+4.0%"
}
```
