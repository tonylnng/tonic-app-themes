# AI-06 · Data Egress & Privacy Shield Monitor

- **Category**: Human-in-the-Loop & Governance
- **Live Preview**: `https://app-theme.toniclab.ai/#/ai-scenarios/ai-06`
- **Review Target ID**: `app-theme-1-ai-06`
- **Required Components**: `app-theme-1-shield`, `app-theme-1-dc`, `app-theme-1-alert`

## Problem
Users sending internal/confidential documents to AI tools rarely know whether bytes stayed on-network or crossed into external cloud providers.

## Summary
Real-time network boundary indicator switching between On-Premise vLLM and Cloud API with live PII redaction preview and egress audit ledger.

## UX Anatomy
- Top-bar Privacy Shield pill (.app-theme-1-shield)
- Local vs Cloud route selector
- Live PII redaction preview masking emails/HKID/tokens before cloud egress
- Chronological egress ledger showing Allow/Deny rows

## Signal Color Semantics
- **mint**: On local network / safe egress
- **saffron**: Cloud egress active with PII redaction
- **coral**: Blocked confidential egress attempt
- **sky**: Active route test

## Human-in-the-Loop (HITL) & Trust Guardrails
- Hard-block Confidential payloads to non-approved external hosts.
- Highlight exact redacted tokens so user verifies nothing sensitive escaped.

## Responsive Behavior
Shield pill collapses text label to icon-only on <=760px while preserving tooltip and drawer trigger.

## Reference HTML Pattern
```html
<button class="app-theme-1-shield"><svg class="app-theme-1-ico is-sm"><use href="#app-theme-1-i-shield"/></svg><span>On your network</span></button>
```

## JSON Contract Example
```json
{
  "route": "local-vllm",
  "piiRedacted": true,
  "classification": "confidential"
}
```
