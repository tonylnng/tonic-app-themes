# AI-07 · Low-Confidence Escalation & Human Handoff

- **Category**: Human-in-the-Loop & Governance
- **Live Preview**: `https://app-theme.toniclab.ai/#/ai-scenarios/ai-07`
- **Review Target ID**: `app-theme-1-ai-07`
- **Required Components**: `app-theme-1-bar`, `app-theme-1-alert`, `app-theme-1-btn`

## Problem
Agents forced to answer with low confidence hallucinate plausible-sounding wrong actions.

## Summary
Automatically pauses AI automation when confidence drops below policy threshold, bundling partial context into a human specialist handoff ticket.

## UX Anatomy
- Confidence score gauge vs policy threshold marker
- Automatic Saffron escalation alert banner
- Pre-filled escalation context card (attempted steps, ambiguity reason, specialist routing)
- One-click Hand Off to Human Queue

## Signal Color Semantics
- **mint**: Above confidence threshold (>=80%)
- **saffron**: Below threshold — escalate to specialist
- **coral**: Repeated validation failure
- **sky**: Active evaluation check

## Human-in-the-Loop (HITL) & Trust Guardrails
- Never auto-execute state-mutating tools below policy threshold.
- Preserve full diagnostic bundle so human reviewer never starts from scratch.

## Responsive Behavior
Single-column escalation summary card works identically on mobile and desktop.

## Reference HTML Pattern
```html
<div class="app-theme-1-alert is-warn"><strong>Low Confidence (62% &lt; 80%):</strong> Escalated to Finance Approver with full extraction payload.</div>
```

## JSON Contract Example
```json
{
  "confidence": 0.62,
  "threshold": 0.8,
  "handoffQueue": "finance-l2"
}
```
