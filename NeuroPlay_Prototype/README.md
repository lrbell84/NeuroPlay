# NeuroPlay Prototype (Frontend‑only)

**Owner/Creator:** Lydia R. Bell

NeuroPlay is a privacy‑first, interactive UI framework that adapts to user **emotion**, **arousal**, and **engagement** in real time — entirely in the browser. This prototype demonstrates Free, Pro, and Full tiers.

## Features
- Lexicon + heuristics sentiment (emojis, CAPS, punctuation, negation)
- Cadence analysis (keystroke intervals) blended into arousal
- Engagement scoring (mouse, focus/blur, idle, visibility)
- Adaptive theming + accessibility (high contrast, reduced motion)
- Mutation history (Pro/Full), session import/export
- Reaction bubbles + live meters
- Version gating: Free, Pro, Full

## Run locally
1. Unzip the package.
2. Open `index.html` in any modern browser (no server required).

## Structure
- `src/core/` — memory (Trace), sensing (Sense), engagement (Pulse), theming (Theme)
- `src/ui/` — widgets + app orchestrator; `neuroUI.css` styling
- `src/data/lexicon.json` — minimal valence/arousal lexicon
- `assets/` — logo + creator photo

## Notes
- No tracking, analytics, or external calls. All data stays on‑device via `localStorage`.
- You can toggle **Privacy Mode** to disable history and clear memory.

## Versions
- **Free**: sentiment + theme only
- **Pro**: adds memory + engagement
- **Full**: enables mutation history UI + sessions + prompts

MIT licensed. Enjoy!
