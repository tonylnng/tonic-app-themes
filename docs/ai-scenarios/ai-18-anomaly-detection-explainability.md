# AI-18 · Anomaly Detection & Forecast Explainability

- **Category**: Ops, Telemetry & Continuous Learning
- **Live Preview**: `https://app-theme.toniclab.ai/#/ai-scenarios/ai-18`
- **Review Target ID**: `app-theme-1-ai-18`
- **Required Components**: `app-theme-1-panel`, `app-theme-1-kv`, `app-theme-1-stp`

## Problem
Forecast charts with unlabelled red dots force analysts to guess what drove a cost or latency spike.

## Summary
Pure-SVG time-series chart with baseline confidence band and clickable Coral anomaly markers opening a 'Why flagged?' attribution breakdown.

## UX Anatomy
- Pure-SVG line/area chart with confidence envelope
- Clickable anomaly nodes in Coral (--no)
- 'Why flagged?' attribution drawer showing contributing features & z-score

## Signal Color Semantics
- **mint**: Within expected baseline envelope
- **saffron**: Approaching forecast threshold
- **coral**: Statistical anomaly (>3 sigma)
- **sky**: Selected data point

## Human-in-the-Loop (HITL) & Trust Guardrails
- Allow user to mark false positive so model recalibrates baseline.
- Display baseline window and sample size clearly.

## Responsive Behavior
SVG chart scales fluidly with viewBox; attribution drawer renders below chart on mobile.

## Reference HTML Pattern
```html
<div class="app-theme-1-panel"><span class="app-theme-1-stp is-bad"><i></i>+3.8σ Token Spike</span></div>
```

## JSON Contract Example
```json
{
  "metric": "egress_tokens",
  "zScore": 3.8,
  "drivers": [
    "batch_pdf_ocr",
    "retry_loop"
  ]
}
```
