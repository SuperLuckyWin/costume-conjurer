# Tech Steering — Costume Conjurer

- Stack: vanilla HTML + CSS + JS. No framework, no build step, no npm deps.
- `generator.js` must stay pure (no DOM, no `Math.random`, no `Date.now`)
  so it runs identically in the browser and under Node tests.
- Data tables in `data.js`; keep archetype fields complete (see spec).
- Browser support: any modern browser; app must also work from `file://`.
- Tests: `node --test tests/` (Node built-in test runner only).
