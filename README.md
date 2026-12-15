# ReadyForge

ReadyForge is an Atlassian Forge Jira issue panel that helps teams evaluate whether a Jira issue is ready for development. It reads issue data, runs a deterministic rule-based readiness analysis (R-001–R-009), and lets users copy a readiness report or post it as a Jira comment.

## What it does

- **Issue view (Phase 1):** Shows the current Jira issue details in a Jira issue panel (summary, status, type, priority, assignee, reporter, labels, components, description).
- **Deterministic readiness analysis (Phase 2):** Runs local rule-based checks and returns a readiness label (`READY`, `NEEDS ATTENTION`, `NOT READY`, `UNKNOWN`) with rule-by-rule results. No AI/LLM is used.
- **Copy readiness report (Phase 4):** Copies a formatted readiness report to the clipboard (UI-only action).
- **Post readiness report as Jira comment (Phase 4):** Posts the readiness report to the current Jira issue as an ADF comment after explicit user confirmation.

## Deterministic analysis (no AI/LLM)

ReadyForge readiness analysis is deterministic and runs locally in the Forge backend using the Core Engine rules (R-001–R-009). It does **not** currently use AI, LLMs, or external model services. AI/LLM functionality is intentionally deferred.

## Required Jira permissions

Configured in `manifest.yml`:

- `read:jira-work` — read Jira issue data for the panel and analysis.
- `write:jira-work` — required by Forge for posting Jira issue comments (`POST /rest/api/3/issue/{issueIdOrKey}/comment`).

**Permission note:** `write:jira-work` is broader than comment-only access (it can include issue create/edit/delete/worklog capabilities by scope). ReadyForge currently uses it only for the explicit, user-confirmed "Post readiness comment" action. No other Jira write actions are implemented.

## Environments

- **Development:** used for iterative testing. Installed on `sheikh-ayyan.atlassian.net` (Jira).
- **Production:** deployed for Codegeist judge access. Installed on `sheikh-ayyan.atlassian.net` (Jira).

Development and production are separate Forge environments with separate deployments/installations.

## Production deployment (maintainers)

Prerequisites:
- Node.js (Forge CLI currently supports Node 22.x/24.x)
- Forge CLI (`@forge/cli`) and Atlassian site access

From `readyforge/`:

```bash
npm install
npm run build
npm run typecheck
node --experimental-strip-types --test tests/unit/jiraIssue.test.mjs tests/unit/analysis.normalize.test.mjs tests/unit/analysis.rules.test.mjs tests/unit/analysis.engine.test.mjs tests/unit/reportFormatter.test.mjs tests/unit/postReadinessComment.test.mjs
forge lint
forge deploy -e production
```

If pre-deploy lint hangs in your local environment but `forge lint` already passed separately, you can use `forge deploy -e production --no-verify` (only after validation passes).

## Production installation (maintainers)

Install/upgrade on the authorized Jira site:

```bash
forge install --upgrade -e production -s sheikh-ayyan.atlassian.net -p Jira --confirm-scopes --non-interactive
```

The manifest app ID is already configured in `manifest.yml`. Only accept the expected scopes (`read:jira-work`, `write:jira-work`).

## Judge setup (Codegeist)

### Install the app (Jira site admin required)

1. Open the ReadyForge installation link (shared with judges / from the project submission materials):
   - See the full signed link in [`docs/DEPLOYMENT_AND_JUDGE_ACCESS.md`](docs/DEPLOYMENT_AND_JUDGE_ACCESS.md) (generated from Atlassian Developer Console distribution settings; "Sharing with anyone", Jira target).
2. Sign in with an Atlassian account that is a Jira site admin.
3. Select the Jira site where you want to install ReadyForge and confirm the requested permissions.
4. Complete installation.

**Prerequisites/restrictions:**
- You must be a Jira administrator for the target site.
- The app is distributed via a Forge installation link (not Marketplace).
- The app requests `read:jira-work` and `write:jira-work` (see permission note above).
- Installation link sharing is configured as "Sharing with anyone" in the developer console; the link must remain valid.

### Use ReadyForge in Jira

1. Open any Jira issue in the site where ReadyForge is installed.
2. Open the **ReadyForge** issue panel (right-side issue panel area).
3. Review the loaded issue details and resolver status.
4. Click **Run analysis**.
5. Review the readiness label and rule results (R-001–R-009).
6. Click **Copy readiness report** to copy the report to your clipboard.
7. (Optional) Click **Post readiness comment** to post the report to Jira. This requires explicit confirmation before posting.

## How it works (user flow)

1. Open a Jira issue.
2. Open the **ReadyForge** issue panel.
3. Click **Run analysis**.
4. Review the readiness label and rule results.
5. Click **Copy readiness report** to copy the report.
6. Click **Post readiness comment** to post the report to Jira (explicit confirmation required).

## Limitations / known behavior

- Readiness analysis is advisory and deterministic (rule-based). No AI/LLM is used.
- R-009 (labels/components context) is informational.
- Copy/Post actions are disabled until analysis has been run.
- Posting a comment is a Jira write action and requires explicit confirmation.
- After a successful post, ReadyForge shows a session repost guard and requires explicit "Post again" confirmation to avoid accidental duplicates.
- P4-A2–A5 (labels/components/assignment/transitions) are deferred.
- Phase 3 AI/LLM features are deferred.
- The panel is designed for Jira issue context (`extension.issue.key`).
- The app requires installation on an appropriate Jira site and the listed permissions.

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