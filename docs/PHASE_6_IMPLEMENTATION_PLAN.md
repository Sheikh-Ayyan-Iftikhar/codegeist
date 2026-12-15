# ReadyForge — Phase 6 Implementation/Execution Plan (Planning Only)

**Status:** Planning only. No action below is authorized to execute now.

## Execution rule
For every step: obtain explicit owner authorization, run the step, verify result, stop on failure. No batching of risky actions.

## Step-by-step plan

### P6-S1 — Working-tree audit (read-only)
- **Action:** classify modified/untracked/ignored files into Phase 4, Phase 5, mixed, docs, generated.
- **Prereqs:** repo access.
- **Risks:** misclassifying mixed files.
- **Verification:** produce file classification table from `git status`/`git diff --name-only`; confirm `App.tsx` and `backend/index.ts` are mixed.
- **Owner authorization:** required before commit/deploy.

### P6-S2 — Secret/safety scan before commit planning
- **Action:** scan for `.env`, tokens, secrets, site credentials; confirm `.gitignore` covers env/static.
- **Prereqs:** P6-S1.
- **Risks:** accidental secret commit.
- **Verification:** `git status`; inspect staged candidates; ensure no `.env` tracked/added.
- **Owner authorization:** required before staging.

### P6-S3 — Local pre-deploy validation
- **Action:** run tests/typecheck/build/forge lint/forge build.
- **Prereqs:** P6-S1.
- **Risks:** environment mismatch (Node/Forge CLI).
- **Verification:** 38/38 tests pass; typecheck/build/lint/forge build pass.
- **Owner authorization:** required before execution.

### P6-S4 — Commit strategy decision
- **Action:** choose one:
  - **A (recommended):** one combined commit for Phase 4+5 working tree after deploy verification (because App.tsx/index.ts are mixed).
  - **B:** separate commits by docs/tests/actions only (not feasible for mixed source files) — not recommended.
- **Prereqs:** P6-S1.
- **Risks:** wrong history shape.
- **Verification:** owner-selected strategy recorded.
- **Owner authorization:** **explicit required**.

### P6-S5 — Frontend build
- **Action:** `npm run build` in `readyforge/`.
- **Prereqs:** P6-S3.
- **Risks:** stale static bundle.
- **Verification:** Vite build pass; `static/readyforge` updated.
- **Owner authorization:** required before deploy.

### P6-S6 — Forge deploy (development)
- **Action:** `forge deploy -e development`.
- **Prereqs:** P6-S5, owner scope acknowledgment, Forge auth.
- **Risks:** major version upgrade prompt; wrong environment.
- **Verification:** deploy success output; version recorded.
- **Owner authorization:** **explicit required**.

### P6-S7 — Forge install/upgrade (development)
- **Action:** `forge install --upgrade -e development -s sheikh-ayyan.atlassian.net -p Jira --confirm-scopes --non-interactive` (or interactive if required).
- **Prereqs:** P6-S6.
- **Risks:** accepts broader `write:jira-work`; wrong site/product.
- **Verification:** upgrade complete; scopes accepted listed.
- **Owner authorization:** **explicit required**.

### P6-S8 — Live Jira read/copy verification (KAN-2)
- **Action:** open KAN-2 panel; verify load, getHealth/getIssue, Run analysis, rule details, Copy report.
- **Prereqs:** P6-S7.
- **Risks:** stale UI; resolver errors.
- **Verification:** screenshot/observed panel state; copy action works; no Jira mutation.
- **Owner authorization:** **explicit required**.

### P6-S9 — Live Jira write verification (KAN-2, controlled)
- **Action:** click Post readiness comment; confirm explicitly in UI; verify single comment created.
- **Prereqs:** P6-S8, owner confirmation at click time.
- **Risks:** Jira comment mutation/duplicate.
- **Verification:** comment visible on KAN-2; comment ID shown in UI; only one comment created.
- **Owner authorization:** **explicit required (per mutation)**.

### P6-S10 — Commit
- **Action:** stage approved files only; commit with clear message.
- **Prereqs:** P6-S9 pass and owner decision.
- **Risks:** committing secrets/unwanted files.
- **Verification:** `git diff --staged` review; tests pass.
- **Owner authorization:** **explicit required**.

### P6-S11 — Push (optional)
- **Action:** `git push origin main` (no force).
- **Prereqs:** P6-S10 and owner approval.
- **Risks:** pushing unintended state.
- **Verification:** remote ref updated.
- **Owner authorization:** **explicit required separately**.

## Recommended order
P6-S1 -> S2 -> S3 -> S4 -> S5 -> S6 -> S7 -> S8 -> S9 -> S10 -> S11.
