# AI-01 · Grounded RAG Q&A with Inline Claim Verification

- **Category**: Knowledge & Grounded Reasoning
- **Live Preview**: `https://app-theme.toniclab.ai/#/ai-scenarios/ai-01`
- **Review Target ID**: `app-theme-1-ai-01`
- **Required Components**: `app-theme-1-paper`, `app-theme-1-claim`, `app-theme-1-dc`, `app-theme-1-stp`

## Problem
Users cannot distinguish hallucinated prose from source-backed facts inside plain LLM chat bubbles.

## Summary
Editorial paper response where every factual sentence carries clickable verified or rephrased claim underlines wired directly to source evidence excerpts.

## UX Anatomy
- Warm Editorial Paper card (.app-theme-1-paper) for synthesized serif prose
- Inline .app-theme-1-claim spans (solid mint = direct quote, dashed saffron = rephrased)
- Split-pane evidence list highlighting matching source chunk on click
- Classification shield badge on every retrieved source

## Signal Color Semantics
- **mint**: Directly verified against source passage
- **saffron**: Rephrased synthesis or partial inference needing glance
- **coral**: Contradicts or missing source evidence
- **paper**: Long-form synthesized reading zone

## Human-in-the-Loop (HITL) & Trust Guardrails
- Never render uncited assertions as solid mint.
- Preserve source classification ceiling (Public/Internal/Confidential) in footer.

## Responsive Behavior
Side-by-side answer + evidence on desktop collapses into stacked paper sheet above collapsible evidence drawer at <=760px.

## Reference HTML Pattern
```html
<article class="app-theme-1-paper"><p>Local DGX throughput meets <span class="app-theme-1-claim">98.4% SLA<sup>1</sup></span>; <span class="app-theme-1-claim is-rephrased">Q2 burst budget stays under HK$14k<sup>2</sup></span>.</p></article>
```

## JSON Contract Example
```json
{
  "answerId": "ans-401",
  "claims": [
    {
      "id": 1,
      "status": "verified",
      "sourceId": "doc-12",
      "excerpt": "..."
    }
  ]
}
```
