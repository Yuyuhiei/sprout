# Sprout

A phone-first gym tracker for an upper / lower / rest split: today's checklist, per-set weights and reps, rest timer, streaks, history calendar and monthly body measurements. An animated mascot demonstrates every movement.

The whole app is one static file, `index.html`. Any static host serves it as is (Vercel needs no build step).

## Changing it

Edit the pieces in `src/`, then run `python3 build.py` to regenerate `index.html`, and commit both.

| File | What it holds |
|------|---------------|
| `src/app.html` | Page shell, styles and all app logic |
| `src/engine.js` | The mascot rig and every exercise animation |
| `src/guide.js` | Step-by-step guidance for each movement |
| `src/paint.html`, `src/paint.css` | Mascot gradients and colour classes |

Data is stored in the browser (`localStorage`, key `sprout-v1`). Settings has Copy backup and Restore.
