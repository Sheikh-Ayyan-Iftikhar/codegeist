# ReadyForge — Phase 3 Risks and Dependencies

**Status:** Planning finalized (documentation only). **No implementation authorized.**  
**Date:** 2026-12-13 (owner decisions recorded)

## 1) Key dependencies

| Dependency | Type | Status | Notes |
|---|---|---|---|
| Phase 2 deterministic engine | technical | **Confirmed** | `analyzeIssue()` + `AnalysisResult` must remain source of truth. |
| Provider/data policy (D1-A) | product/security | **Approved (class-level)** | Policy-approved LLM provider with adapter architecture; Jira issue data only to explicitly approved provider. **Concrete provider name still required.** |
| External egress + Forge env config (D2-A) | config/ops | **Approved (principle)** | Minimal manifest external egress + Forge env configuration. Concrete domain/env var values pending named provider. |
| UX scope (D3-B) | product | **Approved** | Minimal additive AI suggestions panel; no redesign. |
| Capability set (D4-A) | product | **Approved** | P3-C1, P3-C2, P3-C3, P3-C6. |
| Operational limits (D5-A) | ops/product | **Approved** | Conservative limits (timeout/tokens/manual trigger/rate-limit handling). |
| Forge manifest egress implementation | config | **Pending implementation authorization** | No manifest change made now. |
| Forge secret provisioning | ops/security | **Pending implementation prep** | No secrets in repo/git/logs. |

## 2) Remaining unresolved decisions (must be resolved before implementation)
1. **Named approved provider/vendor/model endpoint** (D1 approved as policy class only).
2. **Concrete egress domain allowlist** for the named provider.
3. **Concrete Forge env var names/secret provisioning steps** (values never stored in repo).
4. **Exact minimum issue-data payload fields** to send (recommended: key, summary, description, issue type, status name, priority, analysis findings/summary).
5. **Rate-limit behavior detail** for provider 429 (recommended: map to `rate_limited` status, no retry storm).

## 3) Technical risks

| Risk | Impact | Mitigation (approved/planned) |
|---|---|---|
| LLM hallucinates facts | Misleading suggestions | Advisory-only; prompt constrained to issue+analysis; P3-C6 schema validation; no readiness mutation. |
| AI overrides deterministic trust | Product regression | Phase 2 readiness authoritative; AI shown separately. |
| Provider timeout/failure/429 | Poor UX/cost | D5-A conservative timeout/abort; safe status mapping (`timeout/error/rate_limited`); base analysis preserved. |
| Invalid/non-JSON output | Runtime errors | P3-C6 strict parse/allowlist validation + fallback. |
| Secret leakage | Security incident | D2-A Forge env vars only; no secrets in code/git/logs/frontend. |
| Sensitive issue data egress | Compliance risk | D1-A only explicitly approved provider; minimum necessary data; no logging raw content. |
| Manifest/egress misconfig | Feature blocked | minimal allowlist; forge lint/build/deploy checks when authorized. |
| Scope creep into Phase 4/5 | Delivery risk | D3-B minimal additive only; no Jira writes; no redesign. |

## 4) Security considerations (mandatory)
- Never expose API keys or secrets in source code, GitHub or logs.
- Use Forge environment variables for secrets.
- Send minimum necessary issue data only to explicitly approved provider.
- Do not log full prompts/responses by default.
- Validate/allowlist model output before rendering.
- Keep scope minimal (`read:jira-work` remains unless separately approved).

## 5) Operational considerations
- Manual trigger only (one AI call per user action).
- Timeout 10s default (8–12s range), output token cap 600–900, bounded input.
- Map 429 to `rate_limited`; no retry storm.
- Provider outage must not break `analyzeIssue`.

## 6) Go/No-go gate for Phase 3 implementation
Implementation may start only after: separate explicit implementation authorization + named provider/domain confirmed + env var/secret process confirmed + minimum payload confirmed. Manifest/config/code changes remain unauthorized until then.
