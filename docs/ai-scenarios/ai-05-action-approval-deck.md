# AI-05 · Action Approval Deck ("Needs You" Triage)

- **Category**: Human-in-the-Loop & Governance
- **Live Preview**: `https://app-theme.toniclab.ai/#/ai-scenarios/ai-05`
- **Review Target ID**: `app-theme-1-ai-05`
- **Required Components**: `app-theme-1-orb`, `app-theme-1-drawer`, `app-theme-1-paper`, `app-theme-1-bar`

## Problem
High-volume AI proposals get rubber-stamped when buried inside noisy notification lists without clear impact context.

## Summary
Focused card-stack triage drawer for reviewing pending AI-proposed emails, calendar changes, and PO approvals with keyboard shortcuts and blast-radius preview.

## UX Anatomy
- Top-bar pulsing Orb counter (.app-theme-1-orb)
- Progress bar segments (mint done, saffron current)
- Card showing proposed action, certainty meter, Warm Paper preview, and Approve/Edit/Skip actions

## Signal Color Semantics
- **mint**: Approved and executed
- **saffron**: Needs human decision now
- **coral**: Rejected or high-blast-radius flag
- **paper**: Outbound draft text preview

## Human-in-the-Loop (HITL) & Trust Guardrails
- Always display recipient/system blast radius before Approve.
- Support Edit-before-Approve without losing draft context.

## Responsive Behavior
470px slide-over drawer expands to 100vw full-height sheet on mobile.

## Reference HTML Pattern
```html
<div class="app-theme-1-panel"><span class="app-theme-1-stp is-warn"><i></i>Needs Decision</span><div class="app-theme-1-row"><button class="app-theme-1-btn is-yes">Approve</button><button class="app-theme-1-btn">Skip</button></div></div>
```

## JSON Contract Example
```json
{
  "queueCount": 3,
  "item": {
    "id": "apr-81",
    "certainty": 0.87,
    "action": "send_po"
  }
}
```
