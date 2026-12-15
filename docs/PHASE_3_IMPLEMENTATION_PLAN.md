# ReadyForge — Phase 3 Implementation Plan (AI/LLM Integration)

**Status:** Planning finalized (documentation only). **No implementation authorized.**  
**Date:** 2026-12-13 (owner decisions recorded)

## 1) Delivery goal
Deliver an additive AI suggestions capability (P3-C1/C2/C3/C6) that uses Phase 2 deterministic analysis as input and never alters deterministic readiness outcomes.

## 2) Approved decisions
- D1-A: Policy-approved LLM provider with adapter architecture.
- D2-A: Minimal manifest external egress and Forge environment configuration.
- D3-B: Minimal additive AI suggestions panel. No redesign.
- D4-A: Include P3-C1, P3-C2, P3-C3 and P3-C6.
- D5-A: Conservative operational limits.

## 3) Mandatory conditions (must hold in implementation)
1. Never expose API keys or secrets in source code, GitHub or logs.
2. Jira issue data may only be sent to the explicitly approved provider.
3. Preserve deterministic Core Engine analysis.
4. AI suggestions must remain advisory and must not silently change readiness results.
5. Handle provider failures, timeouts and rate limits safely.
6. Preserve Phase 1 and Phase 2 functionality.
7. Keep Phase 4 Jira Actions and Phase 5 redesign out of scope.

## 4) Preconditions before implementation starts
- [ ] Separate explicit implementation authorization.
- [ ] Named policy-approved provider/model endpoint confirmed.
- [ ] Approved egress domain confirmed.
- [ ] Forge env var names and secret provisioning process confirmed.
- [ ] Minimum issue-data field list confirmed.
- [ ] Manifest/config change approval confirmed for concrete provider domain.

## 5) Implementation sequence (authorized later)

### P3-T1 — Contracts/types
- Add `src/shared/types/ai.ts`.
- Define `AiSuggestionResponse`, status, suggestion fields (C1 explanation, C2 suggestions, C3 AC draft, C6 confidence/warnings/error).

### P3-T2 — Config/guard
- Add config reader (Forge env vars): provider/model/enabled/timeout/max tokens/key presence.
- Missing config/key => `ai.status="disabled"` (safe, no crash).

### P3-T3 — Prompt builder
- Build bounded prompt from minimum necessary issue fields + AnalysisResult.
- Instructions: advisory only, JSON only, no invented facts, no readiness mutation.

### P3-T4 — Provider adapter
- Provider interface + one policy-approved provider adapter.
- Use fetch where possible (no unnecessary deps).
- Enforce timeout/abort and safe error mapping.

### P3-T5 — Response validation (P3-C6)
- Parse JSON safely.
- Validate/allowlist schema; normalize optional fields.
- Invalid output => `ai.status="invalid_output"`, analysis preserved.

### P3-T6 — Service orchestration
- Orchestrate: key check -> prompt -> provider -> validate -> fallback.
- Always return deterministic `analysis`.
- Map timeout/rate limit/errors safely.

### P3-T7 — Resolver integration (additive)
- Add `generateIssueSuggestions` resolver in `src/backend/index.ts`.
- Reuse `normalizeIssueKey`, `fetchIssue`, `analyzeReadyForgeIssue`.
- No changes to existing resolver contracts.

### P3-T8 — Minimal additive UI (D3-B)
- Add small "AI suggestions (advisory)" section in existing panel.
- Manual trigger button; loading/disabled/error/ready states.
- Render explanation/suggestions/AC draft/confidence; no redesign.

### P3-T9 — Tests & hardening
- Unit tests: config, prompt, schema, provider adapter (mocked), service fallback.
- Integration-style tests: resolver/additive behavior with mocked fetch/provider.
- Regression: all Phase 1/2 tests remain green.

### P3-T10 — Docs & rollout notes
- Update README/setup (env vars, egress, limitations, data-handling note).
- Record approved provider/domain/config names (no secrets).

## 6) File impact map (proposed)

| File | Change type | Purpose |
|---|---|---|
| `src/shared/types/ai.ts` | new | AI contracts |
| `src/backend/ai/config.ts` | new | env/config guard |
| `src/backend/ai/prompt.ts` | new | prompt builder |
| `src/backend/ai/schema.ts` | new | schema validation |
| `src/backend/ai/provider.ts` | new | provider interface |
| `src/backend/ai/providers/<approved>.ts` | new | approved provider adapter |
| `src/backend/ai/service.ts` | new | orchestration/fallback |
| `src/backend/index.ts` | modify (additive) | new resolver only |
| `src/frontend/App.tsx` | modify (minimal additive) | AI suggestions panel section |
| `manifest.yml` | modify if approved | minimal external egress only |
| `.env.example` | modify if approved | placeholder names only |
| `tests/unit/*` | new | coverage/regression |

## 7) Acceptance criteria (final)
- Deterministic `analyzeIssue` behavior/readiness unchanged.
- New resolver returns `analysis` in all supported outcomes (ok/disabled/error/timeout/invalid_output/rate_limited).
- P3-C1 explanation present on success and grounded in rule results.
- P3-C2 suggestions present when applicable; advisory only.
- P3-C3 AC draft present when relevant (especially R-005 failures); copy-only.
- P3-C6 invalid model output rejected safely.
- No secrets in code/git/logs/UI.
- Jira data sent only to explicitly approved provider domain.
- Manual trigger only; conservative limits enforced.
- Phase 1/2 tests + typecheck + build + forge lint/build pass.

## 8) Definition of done
- All preconditions resolved and implementation separately authorized.
- Approved scope implemented (D1–D5).
- Tests/quality gates pass.
- No out-of-scope changes.
