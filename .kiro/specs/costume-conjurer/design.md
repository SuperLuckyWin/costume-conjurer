# Design — Costume Conjurer

## Overview
A dependency-free static web app (HTML + CSS + vanilla JS). All logic lives
in `generator.js` (pure functions, no DOM access) so it can be unit-tested
under Node; `app.js` binds the DOM. Data lives in `data.js` as plain tables.
Deployment target: GitHub Pages (static hosting, $0).

## Architecture
```
index.html      — structure, loads styles.css / data.js / generator.js / app.js
styles.css      — Halloween theme, responsive layout, animations
data.js         — ARCHETYPES (per vibe), TWISTS, PRESETS, PALETTES
generator.js    — mulberry32 seeded RNG, pick(), conjure(inputs, seed),
                  encodeHash/decodeHash, estimateCost()
app.js          — DOM bindings, canvas PNG export, WebAudio ambience,
                  hash routing on load
tests/          — node:test suites importing generator.js + data.js
```

## Components
- **Controls panel**: vibe (4 radio cards), party size (3), budget (4),
  effort (3), cursed-twist toggle, Conjure + Surprise buttons.
- **Result card**: name, tagline, pieces table (item + est. cost), DIY
  steps (ordered), makeup tip, palette swatches, difficulty meter,
  companion suggestion, twist banner, action buttons (Save PNG / Copy text).
- **Gallery**: preset cards (emoji + name + vibe tag); click loads preset.
- **Ambience**: CSS floating ghosts + flickering jack-o'-lantern (pure CSS);
  WebAudio toggle synthesizes a low drone + filtered-noise wind. No audio
  files, no copyrighted material.

## Data Model
```js
Archetype = { id, vibe, name, tagline, pieces: [{item, cost, diy}],
              steps: [string], makeup: string, palette: [hex],
              difficulty: 1..5, companion: string }
Inputs    = { vibe, party, budget, effort, twist: bool }
Plan      = { archetype, twist?, totalCost, seed }
```
Budget tiers filter archetypes/pieces: `free` keeps only `diy:true` AND `$0`
pieces; `low` (≤$25), `mid` (≤$75), `sky` (no cap). Effort filters
`difficulty <= effortCap`.

## Correctness
- `mulberry32(seed)` — deterministic PRNG; same seed + inputs ⇒ same plan.
- `conjure()` is pure: no `Date.now` / `Math.random` inside; the seed is
  derived from inputs + explicit seed value only.
- URL hash format: `#s=<seed>&v=<vibe>&p=<party>&b=<budget>&e=<effort>&t=<0|1>`.

## Testing Strategy
- `tests/generator.test.js` (node:test, no deps): determinism (same seed
  ⇒ deep-equal plan), seed sensitivity, budget rule ($0 DIY ⇒ all pieces
  diy), data integrity (every archetype has all required fields, palette
  hexes valid, difficulty in range), hash round-trip.
- Manual: serve with `python3 -m http.server`, open in headless Chrome,
  screenshot desktop + 360px mobile, verify no overflow.
