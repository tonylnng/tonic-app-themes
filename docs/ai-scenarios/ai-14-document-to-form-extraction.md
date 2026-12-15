# AI-14 · Document-to-Form Structured Extraction

- **Category**: Embedded Copilot & Productivity
- **Live Preview**: `https://app-theme.toniclab.ai/#/ai-scenarios/ai-14`
- **Review Target ID**: `app-theme-1-ai-14`
- **Required Components**: `app-theme-1-dropzone`, `app-theme-1-fld`, `app-theme-1-stp`

## Problem
Manual data entry is slow, while blind OCR auto-save introduces silent accounting and tax errors.

## Summary
Parses dropped PDFs, receipts, or emails straight into Master or Header/Details fields with per-field confidence badges and uncertain-field highlights.

## UX Anatomy
- Upload dropzone + Simulate Drop trigger
- Target form fields marked with Extracted / Low-Confidence badges
- Source snippet tooltip next to highlighted field
- Confirm & Apply to Form action

## Signal Color Semantics
- **mint**: High-confidence extraction (>=92%)
- **saffron**: Uncertain OCR/parsing — verify before save
- **coral**: Missing required value or format mismatch
- **sky**: Newly populated field flash

## Human-in-the-Loop (HITL) & Trust Guardrails
- Flag uncertain currency/date fields in Saffron so operator inspects before posting.
- Keep form dirty state clear until user clicks Save.

## Responsive Behavior
Dropzone sits above form grid on tablet/mobile.

## Reference HTML Pattern
```html
<div class="app-theme-1-fld is-warn"><label class="app-theme-1-label">Invoice Total <span class="app-theme-1-stp is-warn">74% Verify</span></label><input class="app-theme-1-input" value="48250.00"></div>
```

## JSON Contract Example
```json
{
  "docType": "invoice",
  "fields": [
    {
      "key": "total",
      "value": 48250,
      "confidence": 0.74
    }
  ]
}
```
