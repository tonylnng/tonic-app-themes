# AI-11 · Visual Agent Routine Composer

- **Category**: Multi-Agent Orchestration
- **Live Preview**: `https://app-theme.toniclab.ai/#/ai-scenarios/ai-11`
- **Review Target ID**: `app-theme-1-ai-11`
- **Required Components**: `app-theme-1-node`, `app-theme-1-alert`, `app-theme-1-btn`

## Problem
Non-engineering leads struggle to understand or safely adjust multi-step agent routines buried in JSON/YAML configs.

## Summary
Lightweight node-flow builder allowing teams to insert, reorder, and validate AI routine stops (Triggers, Agents, Approval Gates) without writing YAML.

## UX Anatomy
- Connected workflow nodes with agent glyphs and port connectors
- Inline '+ Insert Approval Gate' or toggle stop switch
- Policy check banner verifying classification safety
- Dry-run simulate button

## Signal Color Semantics
- **mint**: Valid connected flow
- **saffron**: Human approval gate stop
- **coral**: Unconnected branch or policy violation
- **sky**: Selected node in inspector

## Human-in-the-Loop (HITL) & Trust Guardrails
- Prevent publishing routines that lack an approval gate before external writes.
- Highlight disconnected dead-ends immediately.

## Responsive Behavior
Horizontal routine canvas converts to clean vertical linked stop cards on mobile.

## Reference HTML Pattern
```html
<div class="app-theme-1-row"><span class="app-theme-1-stp is-live">Trigger</span> -> <span class="app-theme-1-stp is-warn">Approval Gate</span> -> <span class="app-theme-1-stp is-ok">Publish</span></div>
```

## JSON Contract Example
```json
{
  "routineId": "rt-weekly",
  "nodes": [
    "trigger",
    "summarize",
    "approval",
    "publish"
  ],
  "valid": true
}
```
