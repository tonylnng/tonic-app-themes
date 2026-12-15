# AI-19 · Model Gateway Routing, Cost & VRAM Control

- **Category**: Ops, Telemetry & Continuous Learning
- **Live Preview**: `https://app-theme.toniclab.ai/#/ai-scenarios/ai-19`
- **Review Target ID**: `app-theme-1-ai-19`
- **Required Components**: `app-theme-1-tanks`, `app-theme-1-stp`, `app-theme-1-switch`, `app-theme-1-dc`

## Problem
Multi-model deployments (Node A/B vLLM + cloud fallback) fail unpredictably when operators cannot see VRAM headroom and route caps.

## Summary
Live provider health, route failover switch, and vertical VRAM/token budget capacity tanks modeled directly on AIPC System Infrastructure.

## UX Anatomy
- Vertical Capacity Tanks (.app-theme-1-tank) with dashed red threshold line
- Model Route matrix showing classification ceiling, latency, and primary/fallback state
- Interactive failover toggle simulating node degradation

## Signal Color Semantics
- **mint**: Local node healthy & under cap
- **saffron**: Cloud fallback active or >75% budget
- **coral**: Node down or budget cap exceeded
- **sky**: Primary active route

## Human-in-the-Loop (HITL) & Trust Guardrails
- Block automatic failover from local to cloud for Confidential routes.
- Show live cost/1M tokens beside every cloud model.

## Responsive Behavior
Capacity tanks wrap neatly in flex layout; route table converts to mobile cards.

## Reference HTML Pattern
```html
<div class="app-theme-1-tank"><div class="app-theme-1-tank-box"><i style="height:64%;background:var(--yes)"></i></div></div>
```

## JSON Contract Example
```json
{
  "nodes": [
    {
      "name": "Node A · vLLM",
      "vramPct": 64,
      "status": "ok"
    }
  ]
}
```
