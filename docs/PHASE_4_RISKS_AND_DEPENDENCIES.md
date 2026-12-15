# ReadyForge — Phase 4 Risks and Dependencies

**Status:** Planning finalized (documentation only). **No implementation authorized.**  
**Date:** 2026-12-13

## 1) Dependencies

| Dependency | Status | Notes |
|---|---|---|
| Phase 2 deterministic analysis | Confirmed | Actions use AnalysisResult as input. |
| Existing Jira read integration | Confirmed | `getIssue`/`analyzeIssue`/`requestJira` asUser. |
| Manifest write scope(s) | **Not present / not approved for change** | Current scope `read:jira-work` only. Any write action requires verified minimal scope change + owner approval. |
| Jira project permission for test user | **Assumed present, verify at runtime** | User must have Browse projects + Add comments. |
| Owner-approved action set | **Approved** | P4-A6 + P4-A1 only. |
| Test target KAN-2 | **Read-only precheck passed** | Accessible, 0 comments visible, no restriction/lock indication, no ReadyForge test comments (2026-12-13). Still post only with explicit confirmation during authorized testing. |

## 2) Risks

| Risk | Impact | Mitigation |
|---|---|---|
| Unintended Jira mutation | Data noise | user-initiated only; explicit confirmation; single-issue; no bulk ops |
| Over-scoped permissions | Security risk | least privilege; verify exact scope; owner approval |
| Permission denied at runtime | Feature failure | clear error handling; safe fallback |
| Duplicate comments | Jira noise | confirmation UI; disable while pending; no auto-retry |
| Stale analysis posted | Misleading comment | generate report from fresh analyzeIssue at action time |
| Rate limiting/conflicts | Failed action | safe errors; no auto-retry storm |

## 3) Security considerations
- Use `asUser()` for Jira actions so Jira permissions apply.
- Validate all inputs (issue key, payload size/content).
- Never expose tokens/secrets.
- Do not log sensitive payloads.
- Require explicit confirmation before write actions.
- Keep audit-friendly response (action, issue key, comment id).

## 4) Remaining decisions before implementation
1. Owner approves exact manifest scope change: **`write:comment:jira` (preferred minimal candidate)** or **`write:jira-work` (broader, endpoint-recommended classic)** only if granular insufficient.
2. Separate explicit Phase 4 implementation authorization.
3. Confirm KAN-2 remains acceptable target at implementation time (precheck already clean).

## 5) Recommendation
Use `write:comment:jira` as minimal scope candidate for P4-A1, validate with Forge lint/runtime; fallback to `write:jira-work` only if required. Keep P4-A2-A5 deferred.
