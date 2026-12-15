# AI-12 · AI Tool & MCP Connector Permission Gate

- **Category**: Multi-Agent Orchestration
- **Live Preview**: `https://app-theme.toniclab.ai/#/ai-scenarios/ai-12`
- **Review Target ID**: `app-theme-1-ai-12`
- **Required Components**: `app-theme-1-panel`, `app-theme-1-stp`, `app-theme-1-mono`, `app-theme-1-btn`

## Problem
Agents invoking external tools or mutating GitHub/ERP records can cause irreversible damage if permissions aren't scoped and previewed.

## Summary
Pre-execution consent gate displaying exact MCP/tool scope badges (Read/Write/Egress), dry-run parameter diff, and explicit user authorization.

## UX Anatomy
- Connector card with capability badges (Read / Write / External Egress)
- Exact proposed payload / diff preview
- Scope toggle (Allow Once / Allow Session / Deny)
- Execute Action CTA

## Signal Color Semantics
- **mint**: Read-only local tool
- **saffron**: Write or external network capability requiring consent
- **coral**: Blocked or revoked connector
- **sky**: Dry-run preview mode

## Human-in-the-Loop (HITL) & Trust Guardrails
- Default external write scopes to Allow Once, never permanent silent auto-approve.
- Display exact destination host and record IDs.

## Responsive Behavior
Payload diff wraps cleanly inside horizontal-scroll monospace container on mobile.

## Reference HTML Pattern
```html
<div class="app-theme-1-panel"><strong>MCP: github.create_pr</strong> <span class="app-theme-1-stp is-warn">Write + Egress</span></div>
```

## JSON Contract Example
```json
{
  "tool": "github.create_pr",
  "scope": "write",
  "requireApproval": true
}
```
