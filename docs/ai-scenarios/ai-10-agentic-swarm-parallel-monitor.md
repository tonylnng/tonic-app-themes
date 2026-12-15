# AI-10 · Agentic Swarm / Parallel Delegation Monitor

- **Category**: Multi-Agent Orchestration
- **Live Preview**: `https://app-theme.toniclab.ai/#/ai-scenarios/ai-10`
- **Review Target ID**: `app-theme-1-ai-10`
- **Required Components**: `app-theme-1-glyph`, `app-theme-1-bar`, `app-theme-1-stp`, `app-theme-1-btn`

## Problem
Parallel subagents run out of budget or stall silently without a single pane tracking concurrency and synthesis readiness.

## Summary
Coordinated fan-out/fan-in dashboard tracking concurrent worker agents, per-worker token budgets, live states, and final synthesis readiness.

## UX Anatomy
- Worker lane cards with unique --a-* agent colors and live status pill
- Per-worker token/time budget meter
- Fan-in synthesis readiness banner
- Individual worker Pause / Kill / Inspect controls

## Signal Color Semantics
- **mint**: Worker finished & verified
- **sky**: Worker running concurrently
- **saffron**: Waiting for message or >80% token budget
- **coral**: Errored or killed worker

## Human-in-the-Loop (HITL) & Trust Guardrails
- Cap live worker count visually and highlight stalled lanes >60s.
- Confirm before killing a running worker with unsaved artifacts.

## Responsive Behavior
Multi-column worker grid becomes single vertical stack under 760px.

## Reference HTML Pattern
```html
<div class="app-theme-1-panel"><span class="app-theme-1-glyph" style="--agent-c:var(--a-res)">R</span> <strong>Research-1</strong> <span class="app-theme-1-stp is-live"><i></i>Working</span></div>
```

## JSON Contract Example
```json
{
  "swarmId": "sw-10",
  "workers": [
    {
      "role": "research-1",
      "state": "working",
      "budgetPct": 42
    }
  ]
}
```
