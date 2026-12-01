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

## Login — completed 2026-12-01 ~16:04 CST

- `kiro-cli whoami` → **"Logged in with Builder ID"**, email
  **376751383@qq.com**. Device code `ZJZC-HPVT` (URL
  `https://view.awsapps.com/start/#/device?user_code=ZJZC-HPVT`),
  confirmed in the browser at ~16:04. Login log:
  `~/workspace/hackathons/kiroween-2026/kiro-login.log`.
- Path that worked: **email sign-in with the QQ mailbox** — the Google
  route failed with `ERR-837 - Account issue` (that Google account's
  Builder ID is blocked on AWS's side), and the QQ-email route hit one
  transient AWS server error ("It's not you, it's us") before succeeding
  on retry.
- Note: the VM restarted at ~15:50 on 2026-12-01 (uptime 8 min, /tmp
  wiped); an earlier device code `JQFZ-QPPV` died with that restart.
  Do not log out; do not re-run login unless `whoami` shows logged out.

## Logged-in Kiro agent review — completed 2026-12-01 ~16:05–16:17 CST

- **Session**: `kiro-cli chat --no-interactive --trust-workspace
  --trust-all-tools` run from the project directory, prompted to audit
  the implementation against `.kiro/specs/costume-conjurer/` (all
  requirements), re-run the local test suite, and fix real defects
  directly. Full transcript:
  `~/workspace/hackathons/kiroween-2026/kiro-review.log`.
- **Verdict: REVIEW PASS — 1 open issue.** Full findings:
  `review-report.md` in this directory.
- **What the agent verified**: all 17 acceptance criteria pass
  (Requirements 1–6); 24 archetypes confirmed (6 per vibe: spooky,
  cute, funny, elegant); seed determinism via `mulberry32` (no
  `Math.random` in generator code, only in a comment); URL hash
  round-trip; `$0 DIY` filtering; companion suggestions; PNG export at
  1080×1350; zero external dependencies (no CDN, no fetch/XHR).
- **Tests re-run by the agent: 12/12 PASS** (`node --test`). I
  independently re-ran the suite afterwards: 12 pass, 0 fail — the
  prior 12/12 claim is confirmed, not just repeated.
- **Fixes the agent made itself** (verified with `git diff`):
  - `index.html` — added `disabled` to the "Save as image" button
    (Requirement 3.3 was genuinely broken: the button was always
    clickable but silently did nothing before any plan existed).
  - `app.js` — `render()` now sets `savePngBtn.disabled = false` so
    the button enables on the first generated plan.
  - `.kiro/steering/tech.md` and
    `.kiro/specs/costume-conjurer/tasks.md` — `node --test tests/`
    fails under Node 24.22.1 (treats the directory as a file argument);
    corrected to `node --test` (auto-discovers `tests/*.test.js`).
- **Open issue OI-1 (left unfixed deliberately)**: elegant vibe +
  `$0 DIY` budget yields an empty pieces list in ~86% of seeds — none
  of the six elegant archetypes has ≥2 free DIY pieces. Vacuously
  spec-compliant (an empty list contains no non-household items) but a
  UX defect: the card shows no pieces. Fixing it needs a creative data
  decision (add free-tier DIY pieces to elegant archetypes, or show a
  "no $0 DIY options in this vibe" message). The agent recorded the
  suggested fix in `review-report.md` §4 instead of guessing.
- **Throttle note**: near the end the Kiro service returned HTTP 429
  (`CREDIT_CONSUMPTION_RATE_EXCEEDED`, retry after 300 s). The agent
  backed off, retried, delivered its final verdict, and exited cleanly.
  The review work itself was complete before the throttle.

## What this means for the "built with Kiro" claim

- The original implementation was **hand-written following the spec** in
  `.kiro/specs/` — no Kiro agent generated it.
- A **logged-in Kiro agent has now genuinely reviewed the code against
  the spec, verified the tests, and fixed two real defects** (Req 3.3
  button, test invocation) plus recorded one open issue.
- Accurate Devpost wording: the project was **built spec-first and
  reviewed / refined with Kiro in a logged-in agent session** (2026-12-01).
  Do not claim Kiro generated the code from scratch; do not claim the
  review found zero issues — OI-1 is open and recorded.

## Notes

- No Kiro credits were spent before login (no logged-in session ran).
  The review session above ran on the free Builder ID tier.
- No code in this repo is copied from elsewhere: all costume content,
  copy and styling are original; the only third-party material is the
  MIT license text and system emoji.
