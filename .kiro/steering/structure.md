# Structure Steering — Costume Conjurer

```
costume-conjurer/
  index.html            entry page
  styles.css            all styling + animations
  data.js               archetype / twist / preset tables
  generator.js          pure generation logic (testable in Node)
  app.js                DOM bindings, canvas export, WebAudio
  tests/generator.test.js
  demo/                 screenshots + demo video + script
  .kiro/specs/costume-conjurer/   requirements.md, design.md, tasks.md
  .kiro/steering/        product.md, tech.md, structure.md
  .kiro/hooks/           automation hooks
  README.md  LICENSE  .gitignore
```

Rules:
- Never put generated files or credentials in the repo.
- `.kiro/` must be committed (Devpost rules require it at repo root).
- Keep `index.html` self-contained enough to open directly.
