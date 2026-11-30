# Kiro usage record — Costume Conjurer (honest log)

## What was actually done with Kiro CLI

- **Installed**: Kiro CLI **3.7.1** (build 2026-11-28, hash
  `84f7ef4623ccbf01cc171fcfb9e165c85c1ad570`) from the official release zip.
  Verified: `kiro-cli --version` → `kiro-cli 3.7.1`;
  `kiro-cli diagnostic` runs clean (Ubuntu 24.04, glibc 2.39).
- **Spec-driven structure**: the project was organised around Kiro's spec
  workflow — `.kiro/specs/costume-conjurer/{requirements.md, design.md,
  tasks.md}`, steering docs in `.kiro/steering/`, and a test-on-save hook
  in `.kiro/hooks/test-on-save.json`. The `.kiro/` directory is committed
  at the repo root, as the Kiroween rules require.
- **CLI-verified**: the toolchain itself (binary, help, diagnostic) was
  exercised from the terminal.

## What did NOT happen (yet) — read before submitting

- `kiro-cli whoami` → **"Not logged in"**, and `kiro-cli chat
  --no-interactive` refuses with *"Not logged in. Set the KIRO_API_KEY
  environment variable or run `kiro-cli login` first."*
- Login needs a **Builder ID (free)** confirmed in a browser via the OAuth
  device flow. A device-code login was started on 2026-11-30:
  code `LQRD-CBTQ`, URL
  `https://view.awsapps.com/start/#/device?user_code=LQRD-CBTQ`
  (that code has since expired; run `kiro-cli login --license free
  --use-device-flow` again for a fresh one).
- **Therefore no Kiro agent (chat) session has generated or edited code in
  this repo yet.** The implementation was written by hand following the
  spec in `.kiro/specs/`. Do NOT claim otherwise in the Devpost write-up.
- **Required before submission**: complete the Builder ID login, then run a
  logged-in Kiro agent session (e.g. `kiro-cli chat --trust-workspace`)
  against the spec to review / refactor / extend the code, and record that
  session in this file. Only then is the "built with Kiro" claim accurate.

## Notes

- No Kiro credits were spent (no logged-in session ran).
- No code in this repo is copied from elsewhere: all costume content,
  copy and styling are original; the only third-party material is the
  MIT license text and system emoji.
