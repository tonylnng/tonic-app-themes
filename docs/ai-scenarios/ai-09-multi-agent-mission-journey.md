# AI-09 · Multi-Agent Mission Control & Journey Tracker

- **Category**: Multi-Agent Orchestration
- **Live Preview**: `https://app-theme.toniclab.ai/#/ai-scenarios/ai-09`
- **Review Target ID**: `app-theme-1-ai-09`
- **Required Components**: `app-theme-1-journey`, `app-theme-1-stn`, `app-theme-1-glyph`

## Problem
Users watching multi-step AI tasks run for 30+ seconds see only a blank spinner and don't know which specialist agent is acting.

## Summary
Station-by-station progress metro line (`Research -> Build -> Critic -> Verify`) paired with agent glyphs, critic loop badge, and chronological beat feed.

## UX Anatomy
- Horizontal station stepper (.app-theme-1-journey) with active pulsing sky dot
- Agent color-coded glyph pinned to each station
- Critic loop counter chip (e.g. Rev 2)
- Clickable station beat log revealing details

## Signal Color Semantics
- **mint**: Completed station
- **sky**: Active working station
- **saffron**: Waiting on human gate
- **coral**: Stopped / failed station

## Human-in-the-Loop (HITL) & Trust Guardrails
- Expose live Stop / Pause mission button at top right.
- Show exact reason and retry count whenever Critic sends work back.

## Responsive Behavior
Journey line scrolls horizontally cleanly with minimum 108px station width on mobile.

## Reference HTML Pattern
```html
<div class="app-theme-1-journey"><div class="app-theme-1-stn is-done"><span class="app-theme-1-stn-dot">1</span><b>Research</b></div></div>
```

## JSON Contract Example
```json
{
  "missionId": "m-44",
  "activeStation": 2,
  "criticLoops": 1
}
```
