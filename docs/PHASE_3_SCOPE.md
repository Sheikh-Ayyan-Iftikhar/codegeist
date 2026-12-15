# ReadyForge — Phase 3 Scope (AI/LLM Integration)

**Status:** Planning finalized (documentation only). **No implementation authorized.**  
**Date:** 2026-12-13 (owner decisions recorded)  
**Inputs:** Phase 1/2 completed code + `FINAL_PHASE_2_IMPLEMENTATION_PLAN.md` + verified repo state.

## 1) Phase 3 objective
Add **advisory AI/LLM capabilities** that enhance ReadyForge's deterministic Phase 2 analysis without replacing or weakening rule-based readiness decisions.

## 2) Confirmed baseline (must be preserved)
- Phase 1: Jira issue panel (Custom UI), real issue context via Forge Bridge, real Jira issue fetch via resolver (`getIssue`) using `@forge/api` asUser.
- Phase 2: deterministic Core Engine (`analyzeIssue()`), R-001–R-009, label-based readiness (D1), D7 failure handling, additive `analyzeIssue` resolver.
- Manifest: `jira:issuePanel` + resolver function, scope `read:jira-work` only, runtime `nodejs22.x`.
- Dashboard unchanged; no Phase 4 Jira actions; no Phase 5 UI redesign.

## 3) Problem Phase 3 should solve
Phase 2 tells users **what** is missing (deterministic findings). Phase 3 should help users understand **how to fix it** with safe, explainable AI suggestions grounded in the actual issue content and rule results.

## 4) Finalized v1 capability selection (owner-approved)

| ID | Capability (exact) | Value (exact) | Depends on | Priority |
|---|---|---|---|---|
| P3-C1 | AI readiness explanation | Converts rule results into plain-language explanation of why issue is READY/NEEDS ATTENTION/NOT READY. | AnalysisResult | High |
| P3-C2 | Missing-field improvement suggestions | Generates suggested summary/description/AC text for failed rules (R-001-R-005 especially). | AnalysisResult + issue | High |
| P3-C3 | Acceptance-criteria draft (advisory) | Drafts AC bullets/GWT when R-005 fails; user copies manually (no Jira write). | Issue description/summary | High |
| P3-C6 | Structured JSON AI output | Machine-validated AI response (suggestions/evidence/confidence) for safe UI rendering. | Provider integration | High (enabler) |

**Excluded from v1 (deferred):** P3-C4 Ambiguity/risk hints, P3-C5 Prompt-safe "rewrite for clarity" (may be considered later; not approved for Phase 3 v1).

## 5) Owner decisions (approved 2026-12-13)

| Decision | Approved option | Final decision |
|---|---|---|
| D1 | Option A | Policy-approved LLM provider with adapter architecture. Jira issue data may only be sent to the explicitly approved provider. |
| D2 | Option A | Minimal manifest external egress and Forge environment configuration (for the approved provider only). |
| D3 | Option B | Minimal additive AI suggestions panel. No redesign. |
| D4 | Option A | Include P3-C1, P3-C2, P3-C3 and P3-C6. |
| D5 | Option A | Conservative operational limits. |

## 6) Mandatory conditions (owner-stated)
1. Never expose API keys or secrets in source code, GitHub or logs.
2. Jira issue data may only be sent to the explicitly approved provider.
3. Preserve deterministic Core Engine analysis.
4. AI suggestions must remain advisory and must not silently change readiness results.
5. Handle provider failures, timeouts and rate limits safely.
6. Preserve Phase 1 and Phase 2 functionality.
7. Keep Phase 4 Jira Actions and Phase 5 redesign out of scope.

## 7) In-scope (Phase 3 v1, after implementation authorization)
- Backend-only LLM provider integration (Forge resolver/function side) behind a new additive resolver (e.g. `generateIssueSuggestions`).
- Provider-agnostic adapter + one policy-approved provider implementation.
- AI input contract built from existing `ReadyForgeIssue` + `AnalysisResult` (minimum necessary fields).
- Strict prompt template + structured JSON output schema validation (P3-C6).
- Feature/config guard (AI disabled when key/config missing).
- Safe fallback: deterministic Phase 2 result always available; AI failure never breaks base analysis.
- Minimal additive AI suggestions panel in existing Jira issue panel (D3-B), clearly labeled advisory; no redesign.
- Audit/log-safe error handling (no secrets, no raw prompt leakage).
- Minimal manifest external egress and Forge env vars for approved provider only (D2-A), with explicit approval at implementation time for concrete domain/var names.

## 8) Explicit exclusions
- No replacement of deterministic readiness/rules with LLM.
- No auto-writing to Jira (no comments, transitions, field updates) — Phase 4.
- No Dashboard changes.
- No Phase 5 UI redesign.
- No autonomous agent actions.
- No training/fine-tuning on customer data.
- No storage of API keys in code/repo.
- No broad permission expansion beyond what is required and approved.
- No P3-C4/P3-C5 in v1.

## 9) Remaining unresolved decisions (must be resolved before implementation)
- **Provider identity (named):** "Policy-approved LLM provider" is approved as a class (D1-A), but the concrete provider/vendor/model endpoint has not been named in planning docs. Owner must explicitly name the approved provider before egress domain/config are finalized.
- **Approved egress domain:** concrete domain allowlist value depends on named provider.
- **Env var names/values:** concrete names approved in principle (Forge env vars) but final list/values to be confirmed during implementation prep (no secrets in docs/repo).
- **Data-minimization confirmation:** confirm exact issue fields sent (recommended minimum: key, summary, description, issueType, status name, priority, analysis result/rule failures).

## 10) Go/No-go gate for implementation
Implementation may start only after: (1) separate explicit implementation authorization, (2) provider name/domain explicitly confirmed, (3) manifest egress/env var concrete values approved, (4) data-minimization field list confirmed. No implementation authorized by this document.
