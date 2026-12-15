# ReadyForge — Phase 6 Risk Assessment (Deployment & Live Jira Verification)

**Status:** Planning only.

## 1) Key risks

| ID | Risk | Impact | Likelihood | Mitigation | Owner authorization |
|---|---|---|---|---|---|
| R1 | Mixed Phase 4/5 source files committed incorrectly | Broken or incomplete release/history | Medium | Use combined commit strategy; review staged diff; avoid file-splitting mixed files | Required before commit |
| R2 | Accidental secret commit | Security exposure | Low/Med | Scan for .env/tokens; verify .gitignore; review staged files | Required before commit |
| R3 | Deploy wrong working state | Runtime mismatch | Medium | Run pre-deploy validation; build; deploy only approved tree | Required before deploy |
| R4 | `write:jira-work` scope breadth misunderstood | Over-broad permission accepted | High (scope is broad) | Explicit owner acknowledgment; no new scopes; code uses comment only | **Explicit required** |
| R5 | Live comment post creates unwanted Jira mutation | Issue noise/duplicate comments | Medium | KAN-2 only; explicit confirmation; one authorized post; repost guard | **Explicit required per mutation** |
| R6 | Stale frontend/build mismatch | Panel missing features | Low/Med | `npm run build` before deploy; verify panel after deploy | Required |
| R7 | Forge CLI/env mismatch (Node version/auth/site) | Failed deploy/install | Medium | verify CLI/auth/site/app/env before action; stop on first error | Required |
| R8 | Push/commit without approval | Process violation | Low | no commit/push until explicit approval; no force push | **Explicit required** |

## 2) Rollback / recovery

| Scenario | Recovery | Risk | Authorization |
|---|---|---|---|
| Build/test failure | Fix locally (separate approved change) or stop | Low | Required for code changes |
| Deploy failure | Do not install/upgrade; inspect error; retry only with approval | Medium | Required |
| Install upgrade failure | Retry upgrade after confirming target/scope; no scope changes | Medium | Required |
| Bad runtime behavior after deploy | Fix-forward and redeploy with approval; or redeploy prior known-good version | Medium | Required |
| Unwanted test comment on KAN-2 | Manually delete comment in Jira (owner action) | Low | Owner action |
| Bad local commit (not pushed) | `git revert` or amend/reset only with explicit approval; never force push | Medium | Required |

## 3) Safety controls (must hold)
- No source/manifest/permission/feature changes in Phase 6 planning/execution unless separately approved.
- No deploy/install/upgrade/commit/push without explicit owner authorization.
- No Jira write without explicit owner confirmation at action time.
- KAN-2 is the only planned live mutation target.
- Stop on first unexpected error.

## 4) Residual risks
- `write:jira-work` remains broader than comment-only (accepted in Phase 4; still true).
- Mixed Phase 4/5 source files mean commit separation is imperfect.
- Live Jira verification depends on site/app availability and user permissions.
