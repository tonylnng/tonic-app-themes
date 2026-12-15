# AI-13 · Inline Editorial Rewrite & EN/ZH Translator

- **Category**: Embedded Copilot & Productivity
- **Live Preview**: `https://app-theme.toniclab.ai/#/ai-scenarios/ai-13`
- **Review Target ID**: `app-theme-1-ai-13`
- **Required Components**: `app-theme-1-paper`, `app-theme-1-diff`, `app-theme-1-btn`

## Problem
Blindly overwriting a user's draft destroys original phrasing and makes subtle translation inaccuracies hard to spot.

## Summary
Context-menu AI editing inside forms and HTML editors offering Tone Shorten, Executive Polish, and EN <-> Traditional Chinese translation with inline <ins>/<del> diffs.

## UX Anatomy
- Action pills (Shorten / Formalize / EN -> 繁體中文)
- Warm Paper diff preview showing exact <del> and <ins> spans
- Accept / Reject / Retry buttons

## Signal Color Semantics
- **mint**: Inserted/proposed text (<ins>)
- **coral**: Removed text (<del>)
- **sky**: AI transform processing
- **paper**: Editorial diff reading card

## Human-in-the-Loop (HITL) & Trust Guardrails
- Never replace user text without explicit Accept.
- Support one-click Undo immediately after acceptance.

## Responsive Behavior
Action pills stack into a compact horizontal scroll row on phones.

## Reference HTML Pattern
```html
<div class="app-theme-1-paper app-theme-1-diff"><del>Old rough sentence.</del> <ins>Clear bilingual executive copy · 清晰的雙語摘要。</ins></div>
```

## JSON Contract Example
```json
{
  "mode": "translate_zh_tc",
  "status": "pending_accept"
}
```
