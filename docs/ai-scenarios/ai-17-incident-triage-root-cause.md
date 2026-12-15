# AI-17 · Incident Triage & Root-Cause Copilot

- **Category**: Ops, Telemetry & Continuous Learning
- **Live Preview**: `https://app-theme.toniclab.ai/#/ai-scenarios/ai-17`
- **Review Target ID**: `app-theme-1-ai-17`
- **Required Components**: `app-theme-1-stp`, `app-theme-1-bar`, `app-theme-1-check`, `app-theme-1-mono`

## Problem
On-call operators waste minutes correlating raw container logs across services during live outages.

## Summary
Clusters noisy Prometheus/Caddy alerts into ranked root-cause hypotheses with safe read-only diagnostic commands and step-by-step mitigation checklist.

## UX Anatomy
- Correlated alert summary header with severity pill
- Ranked hypothesis cards with confidence % and supporting metric evidence
- Copyable read-only CLI check command + mitigation checklist

## Signal Color Semantics
- **coral**: Active critical outage
- **saffron**: Degraded warning / secondary hypothesis
- **mint**: Verified healthy check / resolved item
- **sky**: Leading diagnostic hypothesis

## Human-in-the-Loop (HITL) & Trust Guardrails
- Provide read-only diagnostic commands first; never auto-restart stateful services without confirmation.
- Require explicit checklist tick-off before marking incident resolved.

## Responsive Behavior
Command snippet scrolls horizontally inside monospace code box without overflowing screen.

## Reference HTML Pattern
```html
<div class="app-theme-1-panel"><span class="app-theme-1-stp is-bad"><i></i>502 Upstream Timeout</span> <code class="app-theme-1-mono">docker logs --tail 50 app-theme-1-api</code></div>
```

## JSON Contract Example
```json
{
  "incident": "INC-204",
  "topHypothesis": {
    "cause": "TLS cert expired",
    "confidence": 0.91
  }
}
```
