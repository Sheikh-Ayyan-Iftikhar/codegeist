# ReadyForge — Phase 4 Scope (Jira Actions & Management)

**Status:** Planning finalized (documentation only). **No implementation authorized.**  
**Date:** 2026-12-13 (owner decisions recorded)

## 1) Objective
Add safe, user-initiated Jira actions that complement deterministic ReadyForge readiness analysis, helping users act on analysis findings directly from the Jira issue panel.

## 2) Confirmed baseline (must be preserved)
- Phase 1: Jira issue panel (Custom UI), `getIssue` resolver, real Jira data via `api.asUser().requestJira`, scope `read:jira-work`.
- Phase 2: deterministic Core Engine (`analyzeIssue`), R-001–R-009, D1 labels, D7 fail-safe, additive `analyzeIssue` resolver.
- Phase 3: deferred; no AI/LLM features.
- Manifest: `jira:issuePanel`, one resolver function, `read:jira-work` only, nodejs22.x.
- No Jira write actions exist today.

## 3) Owner decisions (approved 2026-12-13)
1. **V1 action set:** P4-A6 (Copy Readiness Report) and P4-A1 (Post Readiness Report as Jira Comment).
2. **Single-issue Jira comment action:** approved.
3. **Proposed test target:** KAN-2, subject to confirming it is safe for test comments.
4. **Explicit confirmation:** every Jira write action must require explicit user confirmation.
5. **Deferred:** P4-A2, P4-A3, P4-A4, P4-A5 until a later phase.

## 4) Mandatory safeguards (owner-stated)
- Verify the exact minimum Forge Jira write scope before implementation.
- Do not assume or silently expand permissions.
- Never post comments without explicit user confirmation.
- Prevent accidental duplicate submissions.
- Handle permission errors and API failures safely.
- Preserve deterministic Core Engine results.
- Keep all existing Phase 1 and Phase 2 functionality unchanged.
- No AI/LLM integration.

## 5) V1 action definitions (finalized)

| ID | Action | Value | Jira API area | Permission/scope impact | Risk |
|---|---|---|---|---|---|
| P4-A6 | Copy Readiness Report (UI only) | User can copy deterministic readiness report without Jira write | None (frontend clipboard) | No manifest/scope change | Low |
| P4-A1 | Post Readiness Report as Jira Comment | Makes analysis visible to team; auditable; non-destructive to issue fields | `POST /rest/api/3/issue/{issueIdOrKey}/comment` | Requires manifest scope change (verified below) + Jira project "Add comments" permission | Medium (writes comment) |

## 6) Permission verification (read-only, from Atlassian docs)

**Source (verified):** Atlassian Jira Cloud REST v3 "Add comment" (`POST /rest/api/3/issue/{issueIdOrKey}/comment`).
- **Classic scope (RECOMMENDED by endpoint):** `write:jira-work`
- **Granular scope candidate:** `write:comment:jira` (scopes page: "Create and update issue comments") — endpoint also lists read granular scopes; exact minimal granular set must be validated with `forge lint`/runtime at implementation time.
- **Jira project permissions required:** *Browse projects* and *Add comments*; issue-level security permission if configured.
- **Connect scope:** `WRITE` (reference only; Forge uses manifest scopes).
- **Current manifest scope:** `read:jira-work` only.

**Planning recommendation (minimum, to verify at implementation):** prefer granular `write:comment:jira` if sufficient for add-comment + existing read scope; fallback to classic `write:jira-work` only if required. **Do not add both unnecessarily; do not expand beyond comment action. Owner approval required for actual manifest change.**

## 7) KAN-2 test target suitability (read-only verified 2026-12-13)
- **Proposed target:** KAN-2 (confirmed Phase 1/2 demo issue).
- **Verification (read-only, no writes):** KAN-2 accessible (`Build user authentication system`, project readyforge). **0 comments visible**. "Add a comment..." input present, not disabled. **No lock/restriction/permission-to-comment indication detected.** No existing "ReadyForge" test comments.
- **Conclusion:** KAN-2 is suitable for a controlled test comment **only** after explicit implementation authorization and explicit in-UI confirmation. No comment posted during planning.


## 8) Explicit exclusions
- No AI/LLM features (Phase 3 deferred).
- No Phase 5 UI redesign.
- No automatic/bulk actions.
- No workflow automation rules.
- No issue creation/deletion.
- No destructive field overwrites.
- No unverified permission assumptions.
- No changes to deterministic analysis rules/readiness logic.
- No P4-A2/A3/A4/A5.

## 9) Go/No-go gate for implementation
Implementation starts only after: separate explicit implementation authorization + manifest scope change explicitly approved (exact scope) + KAN-2 confirmed safe for test comments + confirmation UX included.
