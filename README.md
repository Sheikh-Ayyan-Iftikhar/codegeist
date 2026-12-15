# ReadyForge

ReadyForge is an Atlassian Forge Jira issue panel that helps teams evaluate whether a Jira issue is ready for development. It reads issue data, runs a deterministic rule-based readiness analysis (R-001–R-009), and lets users copy a readiness report or post it as a Jira comment.

## What it does

- **Issue view (Phase 1):** Shows the current Jira issue details in a Jira issue panel (summary, status, type, priority, assignee, reporter, labels, components, description).
- **Deterministic readiness analysis (Phase 2):** Runs local rule-based checks and returns a readiness label (`READY`, `NEEDS ATTENTION`, `NOT READY`, `UNKNOWN`) with rule-by-rule results. No AI/LLM is used.
- **Copy readiness report (Phase 4):** Copies a formatted readiness report to the clipboard (UI-only action).
- **Post readiness report as Jira comment (Phase 4):** Posts the readiness report to the current Jira issue as an ADF comment after explicit user confirmation.

## Deterministic analysis (no AI/LLM)

ReadyForge readiness analysis is deterministic and runs locally in the Forge backend using the Core Engine rules (R-001–R-009). It does **not** currently use AI, LLMs, or external model services.

## Required Jira permissions

Configured in `manifest.yml`:

- `read:jira-work` — read Jira issue data for the panel and analysis.
- `write:jira-work` — required by Forge for posting Jira issue comments (`POST /rest/api/3/issue/{issueIdOrKey}/comment`).

**Permission note:** `write:jira-work` is broader than comment-only access (it can include issue create/edit/delete/worklog capabilities by scope). ReadyForge currently uses it only for the explicit, user-confirmed "Post readiness comment" action. No other Jira write actions are implemented.

## Install / configure (development)

Prerequisites:
- Node.js (Forge CLI currently supports Node 22.x/24.x)
- Forge CLI (`@forge/cli`) and Atlassian site access

Typical setup:

```bash
cd readyforge
npm install
npm run build
forge deploy -e development
forge install --upgrade -e development -s <your-site>.atlassian.net -p Jira --confirm-scopes --non-interactive
```

The app manifest ID is already configured in `manifest.yml`. Use your own Jira site during install.

## How to use

1. Open a Jira issue (e.g. in the ReadyForge development site).
2. Open the **ReadyForge** issue panel.
3. Click **Run analysis**.
4. Review the readiness label and rule results.
5. Click **Copy readiness report** to copy the report.
6. Click **Post readiness comment** to post the report to Jira. This requires explicit confirmation before posting.

## Limitations / known behavior

- Readiness analysis is advisory and deterministic (rule-based).
- Copy/Post actions are disabled until analysis has been run.
- Posting a comment is a Jira write action and requires explicit confirmation.
- After a successful post, ReadyForge shows a session repost guard and requires explicit "Post again" confirmation to avoid accidental duplicates.
- P4-A2–A5 (labels/components/assignment/transitions) are deferred.
- Phase 3 AI/LLM features are deferred.
- The panel is designed for Jira issue context (`extension.issue.key`).

## Testing and build commands

From `readyforge/`:

```bash
# Unit tests
node --experimental-strip-types --test tests/unit/jiraIssue.test.mjs tests/unit/analysis.normalize.test.mjs tests/unit/analysis.rules.test.mjs tests/unit/analysis.engine.test.mjs tests/unit/reportFormatter.test.mjs tests/unit/postReadinessComment.test.mjs

# Type check
npm run typecheck

# Frontend build
npm run build

# Forge validation
forge lint
forge build --no-verify
```

## Repository notes

- Frontend: `src/frontend/`
- Backend resolvers: `src/backend/`
- Deterministic analysis engine: `src/backend/analysis/`
- Shared types: `src/shared/types/`
- Phase docs: `docs/`
