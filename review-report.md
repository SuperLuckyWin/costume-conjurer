# Costume Conjurer — Review Report

**Reviewed:** December 1, 2026  
**Reviewer:** Kiro CLI  
**Scope:** spec vs implementation audit, test run, bug fixes

---

## 1. Per-Requirement Verdict Table

| Req | Acceptance Criterion | Verdict | Notes |
|-----|----------------------|---------|-------|
| 1.1 | Conjure displays name, tagline, pieces, DIY steps, makeup tip, palette, difficulty, estimated cost | ✅ PASS | All fields rendered in `render()` in app.js |
| 1.2 | Re-conjure is consistent with selected vibe, budget, effort | ✅ PASS | `filterArchetypes()` enforces all three filters |
| 1.3 | Same seed + inputs → identical plan (deterministic) | ✅ PASS | Verified by test; `mulberry32` PRNG, no `Math.random` in generator |
| 1.4 | `$0 DIY` tier lists only household/no-purchase pieces | ✅ PASS | `freePieces()` filters `diy:true && cost===0`; test covers 50 seeds for spooky vibe. **Edge note:** elegant vibe has zero archetypes with ≥2 free pieces; fallback returns an empty pieces list (vacuously correct, see open issues §4) |
| 1.5 | Duo/group party size includes companion-role suggestion | ✅ PASS | All 24 archetypes have `companion` field; `conjure()` sets `companion` for non-solo; test confirms |
| 2.1 | Generated plan encodes seed + inputs in URL hash | ✅ PASS | `history.replaceState` with `encodeHash()` called at end of `render()` |
| 2.2 | Valid seed hash on load regenerates and displays that plan | ✅ PASS | `decodeHash(location.hash)` → `setInputs()` → `render()` on startup in app.js |
| 2.3 | Missing/invalid hash → default landing state, no crash | ✅ PASS | `decodeHash` returns `null` on invalid input; `if (decoded)` guard; test "hash decode: garbage returns null" covers this |
| 3.1 | "Save as image" renders plan to canvas and triggers PNG download | ✅ PASS | `savePng()` creates 1080×1350 canvas and triggers `<a>.click()` download |
| 3.2 | PNG contains costume name, top pieces, palette legibly at 1080×1350 | ✅ PASS | Canvas renders: title, name (72px bold), tagline (36px italic), palette swatches (70×70px each), pieces list up to 6 items (32px), and optionally twist |
| 3.3 | Save button disabled before any plan is generated | ✅ PASS *(fixed)* | **Was broken:** button had no `disabled` attribute; `savePng()` silently returned if `!currentPlan`. Fixed: added `disabled` to HTML; `render()` now sets `savePngBtn.disabled = false` |
| 4.1 | Page loads with ≥6 preset costumes | ✅ PASS | `DATA.presets` has exactly 6 entries; gallery built on load |
| 4.2 | Clicking a preset loads its plan immediately | ✅ PASS | `buildGallery()` wires click + keydown → `conjurePreset()` → `render()` |
| 5.1 | Dark Halloween theme (near-black background, pumpkin orange + ghost purple), animated ghosts and flickering pumpkin | ✅ PASS | CSS: `--bg: #0d0a14`, `--orange: #ff7f11`, `--purple: #9d4edd`; `@keyframes float` on `.ghosts span`; `@keyframes flicker` on `.pumpkin` |
| 5.2 | Ambience toggle plays/stops synthesized WebAudio soundscape | ✅ PASS | `toggleAmbience()` creates two detuned sine oscillators + LFO-modulated noise buffer; no audio files; no external assets |
| 5.3 | Usable at 360px viewport with no horizontal overflow | ✅ PASS | Viewport meta `width=device-width`, all widths are `max-width`, flex containers use `flex-wrap: wrap`; `@media (max-width: 480px)` adjusts padding and buttons |
| 6.1 | Works with no network requests when served statically or from `file://` | ✅ PASS | No CDN scripts, no external URLs, no fetch/XHR calls anywhere in source |
| 6.2 | Generator passes unit tests under Node | ✅ PASS | 12/12 tests pass (see §2) |

---

## 2. Test Results

Command: `node --test` (run from project root)

```
✔ determinism: same seed + inputs => identical plan
✔ seed sensitivity: different seed can give a different archetype
✔ budget rule: $0 DIY plans contain only household pieces
✔ budget rule: low tier never exceeds $25
✔ effort rule: quick plans are difficulty <= 2
✔ twist off => no twist; twist on => twist present
✔ party: solo has no companion, duo/group do
✔ data integrity: every archetype complete and valid
✔ hash round-trip: encode then decode reproduces inputs
✔ hash decode: garbage returns null, never throws
✔ presets are deterministic per id
✔ planToText contains the essentials

tests 12 | pass 12 | fail 0
```

**Result: 12/12 PASS.** The prior claim of 12/12 is confirmed correct.

> **Note on invocation:** `node --test tests/` (as written in steering/tech.md and tasks.md) fails in Node 24.22.1 because that Node build treats `tests/` as a file argument rather than a directory to discover. `node --test` (no argument) auto-discovers `tests/*.test.js` and passes. This was fixed (see §3).

---

## 3. Changes Made

| File | Change |
|------|--------|
| `index.html` line 96 | Added `disabled` attribute to `<button id="savePngBtn">` so it starts disabled as Req 3.3 requires |
| `app.js` line 91 (new) | Added `$("savePngBtn").disabled = false;` inside `render()` so the button enables as soon as the first plan is generated |
| `.kiro/steering/tech.md` | Changed `node --test tests/` → `node --test` (adds note about auto-discovery) |
| `.kiro/specs/costume-conjurer/tasks.md` | Changed `node --test tests/` → `node --test` in task 3 |

---

## 4. Open Issues

### OI-1 — Elegant vibe + `$0 DIY` budget yields empty pieces list (UX defect, not spec violation)

**Severity:** Low UX / edge-case  
**Detail:** None of the six elegant archetypes has two or more `diy:true && cost===0` pieces, so `filterArchetypes({vibe:"elegant", budget:"free", …})` returns an empty pool. The fallback then picks any elegant archetype and applies `freePieces()`, which returns 0 or 1 items in 86% of seeds (43 of 50 tested). The requirement says "only list household pieces" — an empty list satisfies that vacuously — but the user gets a card with no pieces, which is misleading.

**Why not fixed:** Fixing it properly requires either (a) adding free-tier DIY pieces to all elegant archetypes (data change with creative implications), or (b) surfacing a "no $0 DIY options in this vibe" message. Both involve judgment calls beyond a safe mechanical fix.

**Suggested fix:** Add at least two `{diy:true, cost:0}` pieces to each elegant archetype (e.g. for `masquerade-vampire`: `{ item: "Dark formal wear you already own", cost: 0, diy: true }` and `{ item: "Hair gel for dramatic styling", cost: 0, diy: true }`) and add a UI fallback message when the pool is exhausted.

---

## 5. Additional Observations (non-blocking)

- **24 archetypes confirmed:** 6 per vibe (spooky, cute, funny, elegant). All IDs unique.
- **All required archetype fields present:** `id`, `vibe`, `name`, `tagline`, `pieces` (≥3), `steps` (≥3), `makeup`, `palette` (≥3 valid hex), `difficulty` (1–5), `companion`.
- **6 presets confirmed:** all resolve to real archetype IDs.
- **No external dependencies:** zero CDN scripts, zero network calls, zero third-party assets. Only local files loaded.
- **generator.js purity confirmed:** `Math.random` appears only in a comment on line 1; actual code uses only `Math.imul`, `Math.floor` (deterministic math), and the `mulberry32` PRNG. No `Date.now`, no DOM access.
- **Hash format matches spec:** `#s=<seed>&v=<vibe>&p=<party>&b=<budget>&e=<effort>&t=<0|1>` confirmed by inspection and round-trip test.
- **Responsive layout:** `flex-wrap: wrap` on all choice groups and action bars; `max-width` (not fixed `width`) on containers; 480px breakpoint; viewport meta set. No horizontal overflow risk at 360px.
- **WebAudio ambience:** synthesized from oscillators and buffer noise only; no audio files; no copyrighted material.

---

REVIEW PASS — 1 open issue (OI-1: elegant+free yields empty pieces, UX defect, not a spec violation)

---

## 6. Post-review fix — OI-1 closed (2026-12-01 ~16:20, by Muse following §4 suggested fix)

- **data.js**: added 2 free DIY household pieces (`diy:true, cost:0`) to each elegant archetype — masquerade-vampire ("Dark formal wear you already own", "Hair gel for a dramatic swept-back look"), midnight-witch ("Black dress or long skirt from your closet", "Eyeliner you already own, layered smoky"), dark-fae ("Twigs and leaves gathered outside"; leaf crown was already free), raven-queen ("Black clothes layered from your closet", "Mascara layered for a feathered lash look"), phantom-ball ("White shirt and black trousers you own", "Hair slicked back with gel you own"), celestial-moth ("Dark bedsheet as a wing cape", "Foil stars cut from kitchen foil"). All cost 0, so totals for other budgets are unchanged.
- **app.js** `render()`: belt-and-suspenders fallback — if `plan.pieces` is ever empty, the card shows "No $0 DIY pieces for this style yet — try another vibe or a higher budget." instead of a blank list.
- **Verification**: `node --test` → 0 failures (12/12); elegant + `$0 DIY` across 50 seeds → min pieces 2, 0 seeds below 2 (was min 0, 43/50 below 2). OI-1 closed.
