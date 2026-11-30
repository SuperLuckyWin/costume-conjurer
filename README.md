# 🎃 Costume Conjurer

**Your Halloween costume, conjured in seconds.**

Pick a vibe, a budget and an effort level — get a complete, makeable
costume plan: concept, pieces with estimated cost, DIY steps, makeup tips,
colour palette and an optional cursed twist. Built for
**Kiroween 2026** (Costume Contest category: a haunting UI that's polished
and unforgettable).

## Try it

No build step, no server, no sign-up. Open `index.html` in a browser, or:

```bash
python3 -m http.server 8000
# open http://localhost:8000
```

Or run the tests:

```bash
node --test
```

## Features

- **24 original costumes** across 4 vibes (Spooky / Cute / Funny / Elegant),
  each with pieces, cost, DIY steps, makeup and a plus-one suggestion
- **Deterministic generation** — every plan has a seed; the same link always
  conjures the same costume. Share it with `#s=…` links
- **Budget & effort filters** — including a genuine **$0 DIY** tier that only
  uses household items
- **Save as image** — export your costume card as a 1080×1350 PNG (canvas)
- **Preset gallery** — 6 one-tap classics (Plague Doctor, Cereal Killer, …)
- **Spooky ambience** — synthesized WebAudio drone + wind (no audio files,
  no copyrighted material) and a flickering pumpkin + floating ghosts
- **Zero backend, zero cost, zero tracking** — static files only

## How it was built (Kiro)

- **Kiro CLI 3.7.1** — installed from the official release
  (`https://desktop-release.q.us-east-1.amazonaws.com/latest/kirocli-x86_64-linux.zip`),
  verified with `kiro-cli --version` and `kiro-cli diagnostic`
- **Spec-driven development** — requirements, design and tasks live in
  `.kiro/specs/costume-conjurer/`; steering docs in `.kiro/steering/`;
  a test-on-save hook in `.kiro/hooks/`
- See [KIRO-USAGE.md](KIRO-USAGE.md) for the honest, step-by-step record —
  including the Builder ID login that was still pending when the code was
  written, and what a logged-in Kiro agent session should do next.

## Project layout

```
index.html  styles.css  data.js  generator.js  app.js
tests/generator.test.js
.kiro/specs/costume-conjurer/   requirements.md, design.md, tasks.md
.kiro/steering/  .kiro/hooks/
demo/  screenshots + demo-video.mp4 (75s, made from real screenshots)
```

## License

MIT — see [LICENSE](LICENSE).
