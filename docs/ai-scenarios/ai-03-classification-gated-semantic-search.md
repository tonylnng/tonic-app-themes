# AI-03 · Classification-Gated Semantic Search

- **Category**: Knowledge & Grounded Reasoning
- **Live Preview**: `https://app-theme.toniclab.ai/#/ai-scenarios/ai-03`
- **Review Target ID**: `app-theme-1-ai-03`
- **Required Components**: `app-theme-1-input`, `app-theme-1-chip`, `app-theme-1-dc`, `app-theme-1-btn`

## Problem
Naive enterprise search either leaks restricted snippets or silently hides results without telling users why knowledge appears missing.

## Summary
Enterprise vector/hybrid search that masks or locks Confidential hits above the user's clearance with an inline Request Access action.

## UX Anatomy
- Search bar + classification filter chips (Public/Internal/Confidential)
- Result cards with .app-theme-1-dc clearance pills and vector match meter
- Locked result card obscuring body while showing safe metadata + Request Access button

## Signal Color Semantics
- **mint**: Accessible match within clearance
- **saffron**: Pending access approval
- **coral**: Clearance restricted / policy block
- **sky**: Matched query score bar

## Human-in-the-Loop (HITL) & Trust Guardrails
- Never leak confidential snippet text in DOM/API for unauthorized viewers.
- Log every access request into audit history with business justification.

## Responsive Behavior
Filter chips wrap smoothly above single-column search results on mobile.

## Reference HTML Pattern
```html
<div class="app-theme-1-panel"><span class="app-theme-1-dc is-confidential">Confidential</span> <button class="app-theme-1-btn is-sm is-warn">Request Access</button></div>
```

## JSON Contract Example
```json
{
  "query": "rack power",
  "hits": [
    {
      "id": "doc-9",
      "classification": "confidential",
      "locked": true
    }
  ]
}
```
