# ReadyForge — Phase 3 Testing Plan (AI/LLM Integration)

**Status:** Planning finalized (documentation only). **No implementation authorized.**  
**Date:** 2026-12-13 (owner decisions recorded)

## 1) Testing goals
- Verify AI features (P3-C1/C2/C3/C6) are additive and advisory.
- Verify deterministic Phase 2 behavior is unchanged.
- Verify safe fallback on disabled/misconfigured/timeout/error/invalid output/rate limit.
- Verify no secret leakage and schema-validated outputs.

## 2) Existing baseline (must remain green)
- `tests/unit/jiraIssue.test.mjs`
- `tests/unit/analysis.normalize.test.mjs`
- `tests/unit/analysis.rules.test.mjs`
- `tests/unit/analysis.engine.test.mjs`
- `npm run typecheck`
- `npm run build`
- `forge lint` (record env flake separately)
- `forge build --no-verify`

## 3) Proposed test layers

### A. Unit — config/guard (D2/D5)
- missing API key => `disabled`.
- AI disabled flag => no provider call.
- invalid config => safe disabled/error (no crash).
- conservative limits loaded (timeout/max tokens bounded).

### B. Unit — prompt builder (D1/D4/D5)
- includes minimum necessary issue fields + AnalysisResult rule failures.
- excludes secrets/config values.
- includes advisory/JSON-only instruction.
- bounded/truncated input size.
- deterministic for same input.

### C. Unit — schema validation (P3-C6)
- valid JSON => normalized response (explanation, suggestions, acceptanceCriteria, confidence).
- malformed JSON => `invalid_output`.
- wrong types/missing required structure => `invalid_output` or sanitized per schema rule.
- unknown fields ignored/allowlisted.

### D. Unit — provider adapter (mocked fetch) (D1/D2/D5)
- success maps to provider result.
- 401/403 => safe error.
- 429 => rate_limited.
- 5xx/network error => safe error.
- timeout/abort => timeout.
- no API key in errors.

### E. Unit — service orchestration
- AI ok => `analysis` + `ai.status=ok` with C1/C2/C3 fields.
- AI disabled => deterministic analysis returned, `ai.status=disabled`.
- AI timeout/error/invalid_output/rate_limited => deterministic analysis returned, safe status.
- AI never mutates readiness/rule results.

### F. Integration-style resolver tests (mocked)
- `generateIssueSuggestions` returns combined payload.
- existing `analyzeIssue` unchanged.
- existing `getIssue`/`getHealth` unchanged.
- invalid issue key rejected consistently.

### G. Frontend tests/manual checks (D3-B, minimal)
- AI section labeled "advisory".
- manual trigger only (no auto-call loop).
- loading/disabled/error/ready states render.
- base analysis remains visible on AI failure.
- no redesign regressions.

## 4) Security-focused test cases
- assert errors/log outputs do not contain API key value.
- assert prompt omits secrets.
- assert only approved provider URL/domain used by adapter config.
- assert UI renders AI text safely (no HTML injection path).
- assert max-size/timeout guards enforced.

## 5) Manual verification (after implementation authorization)
- R-005 failing issue: C3 returns AC draft (copy-only); readiness remains deterministic.
- AI disabled (no key): base analysis works.
- provider 429/timeout: base analysis works; safe status shown.
- KAN-2 demo issue unaffected.

## 6) Quality gates
- all new unit tests pass.
- all existing Phase 2 tests pass.
- typecheck/build/forge build pass.
- forge lint pass or documented environment timeout.
- no manifest/scope changes except explicitly approved egress.

## 7) Exit criteria
- P3-C1/C2/C3/C6 acceptance criteria pass.
- D7/Phase 2 deterministic behavior unchanged.
- Fallback verified for all AI failure modes.
- No secrets leaked.
