# ReadyForge — Phase 6 Test Plan (Deployment & Live Jira Verification)

**Status:** Planning only. No live Jira mutation authorized now.

## 1) Pre-deployment automated checks (required)

| Check | Command | Expected | Auth required |
|---|---|---|---|
| Unit tests | `node --experimental-strip-types --test tests/unit/jiraIssue.test.mjs tests/unit/analysis.normalize.test.mjs tests/unit/analysis.rules.test.mjs tests/unit/analysis.engine.test.mjs tests/unit/reportFormatter.test.mjs tests/unit/postReadinessComment.test.mjs` | 38 pass, 0 fail | Yes (to execute) |
| Typecheck | `npm run typecheck` | PASS | Yes |
| Frontend build | `npm run build` | PASS | Yes |
| Forge lint | `forge lint` | No errors/issues blocking; record warnings | Yes |
| Forge build | `forge build --no-verify` | PASS | Yes |

## 2) Deployment verification (dev)
- Confirm target: app `07fe5eec-9d9d-4215-8ecb-15108efa14ae`, env `development`, site `sheikh-ayyan.atlassian.net`.
- Confirm deploy completes and version recorded.
- Confirm install/upgrade completes and accepted scopes include `write:jira-work` (and existing read scope remains).
- **Owner authorization required** for deploy/install/upgrade.

## 3) Live Jira verification matrix (KAN-2)

### Read-only (no Jira mutation)
| ID | Case | Steps | Expected | Auth |
|---|---|---|---|---|
| L1 | Panel loads | Open KAN-2 ReadyForge panel | Panel renders issue details; no blank/error | Yes |
| L2 | getHealth/getIssue path | Observe resolver status + issue fields | Resolver available; KAN-2 data shown | Yes |
| L3 | analyzeIssue | Click Run analysis | Deterministic result renders; rule details visible; readiness summary shown | Yes |
| L4 | Copy report | Click Copy readiness report after analysis | Report copied; no Jira mutation | Yes |
| L5 | Disabled-before-analysis | Reload panel state before run | Copy/Post visible but disabled; "Run analysis first" shown | Yes |

### Controlled mutation (explicit owner confirmation required)
| ID | Case | Steps | Expected | Auth |
|---|---|---|---|---|
| L6 | Post readiness comment | Run analysis -> Post readiness comment -> explicit confirm | One comment posted to KAN-2; UI shows comment ID; comment visible in Jira | **Explicit per action** |
| L7 | Repost guard | Attempt second post in same session | "Post again" confirmation required before second mutation | **Explicit if second post approved** |

## 4) Negative/safety checks
- Cancel confirmation does not post comment.
- In-flight posting prevents duplicate click submission.
- 401/403/404/409/429 errors render safe messages (if encountered).
- No labels/components/assignee/transition actions exist.

## 5) Evidence to capture
- Command outputs (tests/typecheck/build/lint/forge build/deploy/install).
- Screenshot/notes for KAN-2 panel states (before analysis, after analysis, after copy).
- Comment ID and Jira comment visibility for L6 (only if authorized).
- Final pass/fail table.

## 6) Exit criteria
- All pre-deploy checks pass.
- Dev deploy/install upgrade succeeds (if authorized).
- L1-L5 pass on KAN-2.
- L6 passes only if explicitly authorized; otherwise marked "not executed (no authorization)".
- No unintended Jira mutations.
