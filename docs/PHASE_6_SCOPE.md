# ReadyForge — Phase 6 Scope (Deployment & Live Jira Verification)

**Status:** Planning only. **No deployment/implementation authorized.**  
**Date:** 2026-12-14  
**Baseline:** Phase 1-2 complete; Phase 3 deferred; Phase 4 implementation complete (dev v3.0.0 deployed earlier); Phase 5 formally closed (final audit PASS, local validation 38/38). Phase 6 = planning only.

## 1) Objective
Plan a safe, owner-authorized path to (a) audit/separate the current uncommitted Phase 4+5 working tree, (b) commit/push only with explicit approval, (c) deploy/upgrade the current ReadyForge build to the Forge development environment, and (d) perform controlled live Jira verification on KAN-2 without unintended mutations.

## 2) In-scope planning
- Git working-tree audit and Phase 4/5 change separation.
- Safe commit strategy (no secrets, no force push, no unrelated files).
- Pre-deployment checks (tests/typecheck/build/forge lint/forge build/manifest review).
- Forge deployment prerequisites (CLI/auth/node/app identity/site).
- Jira installation/upgrade requirements for existing dev install.
- Permission verification, especially `write:jira-work` (broader than comment-only).
- Live Jira verification plan on KAN-2 (`getHealth`, `getIssue`, `analyzeIssue`, Copy report, Post readiness comment).
- Rollback and recovery strategy.
- Final deployment verification and closure criteria.

## 3) Out of scope
- Any source code/manifest/permission/feature changes.
- Deploy/install/upgrade/commit/push actions now.
- Live Jira mutations now.
- Phase 3 AI/LLM, P4-A2-A5, dashboard redesign, new Jira actions.
- Production deployment.

## 4) Current working-tree reality (audit input)
**Modified (tracked):** `README.md`, `manifest.yml`, `src/backend/index.ts`, `src/frontend/App.tsx`  
**Untracked (relevant):** `src/backend/actions/` (`reportFormatter.ts`, `postReadinessComment.ts`), `src/shared/types/actions.ts`, `tests/unit/reportFormatter.test.mjs`, `tests/unit/postReadinessComment.test.mjs`, Phase 3/4/5 docs.  
**Ignored/generated:** `static/readyforge/*` (gitignored).  
**Important overlap:** `src/frontend/App.tsx` and `src/backend/index.ts` contain both Phase 4 and Phase 5 changes. `manifest.yml` change is Phase 4 scope addition only (`write:jira-work`).

## 5) Proposed action inventory (planning)

| ID | Action | Prereq | Risks | Verification | Owner authorization |
|---|---|---|---|---|---|
| P6-A1 | Git working-tree audit & classify Phase 4/5/ignored files | Read-only repo access | Misclassification of mixed files | `git status`, `git diff --name-only`, file-by-file review; record overlap | Required before any commit |
| P6-A2 | Choose commit strategy (single combined commit vs split by file-hunk) | P6-A1 | History noise or accidental omission; mixed files cannot be cleanly split | Commit plan reviewed; file list approved | **Explicitly required** |
| P6-A3 | Pre-deployment local validation | Clean understanding of tree | False confidence; env mismatch (Node/Forge CLI) | 38 tests, typecheck, build, forge lint, forge build | Required before deploy |
| P6-A4 | Confirm Forge CLI auth/app/site target | P6-A3, Forge login | Wrong site/app/environment | `forge whoami` (if authorized), confirm app ID/site/env | **Explicitly required** |
| P6-A5 | Build frontend | P6-A3 | stale bundle | `npm run build`, confirm `static/readyforge` generated | Required before deploy |
| P6-A6 | Deploy to development | P6-A4/P6-A5, owner approval | major version/scope prompts; deploy wrong version | `forge deploy -e development` result; version noted | **Explicitly required** |
| P6-A7 | Install/upgrade dev installation (scope confirmation) | P6-A6 | grants broader `write:jira-work` | `forge install --upgrade -e development -s sheikh-ayyan.atlassian.net -p Jira --confirm-scopes` | **Explicitly required** |
| P6-A8 | Live Jira verification on KAN-2 (read-only first) | P6-A7 | UI/runtime mismatch | Panel loads, getHealth/getIssue/analyzeIssue/copy work | **Explicitly required** |
| P6-A9 | Live Jira write verification (Post readiness comment) on KAN-2 | P6-A8, explicit confirmation at click-time | creates Jira comment (mutation) | Comment appears once; comment ID matches; no duplicate accidental post | **Explicitly required per action** |
| P6-A10 | Commit (and optional push) after verification | Owner decision | commits wrong files/secrets; push risk | `git diff --staged`, secret scan, remote review | **Explicitly required** (push separately) |

## 6) Go/No-go criteria for execution (future)
- Owner approves action plan and commit strategy.
- Owner approves development deploy/install-upgrade.
- Owner approves KAN-2 for live verification and explicitly confirms before any comment post.
- No manifest/scope/feature changes.

## 7) Deliverables
- `PHASE_6_SCOPE.md`
- `PHASE_6_ARCHITECTURE_PLAN.md`
- `PHASE_6_IMPLEMENTATION_PLAN.md`
- `PHASE_6_TEST_PLAN.md`
- `PHASE_6_RISK_ASSESSMENT.md`
