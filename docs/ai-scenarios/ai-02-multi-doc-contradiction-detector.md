# AI-02 · Multi-Doc Comparison & Contradiction Detector

- **Category**: Knowledge & Grounded Reasoning
- **Live Preview**: `https://app-theme.toniclab.ai/#/ai-scenarios/ai-02`
- **Review Target ID**: `app-theme-1-ai-02`
- **Required Components**: `app-theme-1-table`, `app-theme-1-stp`, `app-theme-1-diff`

## Problem
Reviewers miss subtle discrepancies buried across 50-page procurement agreements or updated SOP revisions.

## Summary
Cross-checks two or more policy, vendor, or spec documents and surfaces exact clause deltas and conflicting terms.

## UX Anatomy
- Side-by-side clause alignment table
- Semantic contradiction badges (--no coral for conflicts, --unsure saffron for ambiguity)
- Inline <ins>/<del> delta highlights
- One-click export conflict summary

## Signal Color Semantics
- **mint**: Clauses aligned across documents
- **saffron**: Ambiguous wording delta
- **coral**: Direct numeric or legal contradiction
- **sky**: Active inspected clause

## Human-in-the-Loop (HITL) & Trust Guardrails
- Require human sign-off before accepting AI-proposed reconciliation wording.
- Always display exact page/section numbers from both documents.

## Responsive Behavior
Two-column clause table stacks into paired comparison cards under 760px.

## Reference HTML Pattern
```html
<div class="app-theme-1-diff"><del>Net 30 days</del> <ins>Net 45 days (PO Rev B)</ins></div>
```

## JSON Contract Example
```json
{
  "docA": "MSA-v2",
  "docB": "SOW-09",
  "conflicts": [
    {
      "clause": "SLA Penalty",
      "severity": "conflict"
    }
  ]
}
```
