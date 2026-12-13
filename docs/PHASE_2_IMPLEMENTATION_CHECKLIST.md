# ReadyForge — Phase 2 Implementation Checklist

**Status:** Phase 2 planning finalized (documentation only). Use during implementation ONLY after separate explicit implementation authorization.  
**Date:** 2026-12-13

## 0. Pre-implementation gate
- [ ] Separate explicit implementation authorization received.
- [ ] Confirm D1–D8 and R-001–R-009 remain unchanged (all finalized).
- [ ] No scope expansion beyond D6/D8.

## 1. Scope guardrails
- [ ] Only Core Engine + additive `analyzeIssue` resolver + related tests/docs.
- [ ] Dashboard unchanged.
- [ ] No Phase 3/4/5, no manifest/permission/dependency changes, no unrelated refactors.

## 2. Ordered tasks
- [ ] **T1 Types (D5):** create `src/shared/types/analysis.ts` with AnalysisResult/RuleResult/RuleExecutionError/NormalizedIssue types.
- [ ] **T2 Normalizer:** create `src/backend/analysis/normalize.ts`; summary/description normalization; word count; AC heuristic per R-005 spec; tests.
- [ ] **T3 Rules:** create `src/backend/analysis/rules.ts`; implement R-001–R-009 per final specs; tests per rule.
- [ ] **T4 Engine:** create `src/backend/analysis/engine.ts` + `index.ts`; fixed order; D7 try/catch/UNKNOWN; aggregation; tests.
- [ ] **T5 Resolver:** add additive `analyzeIssue` in `src/backend/index.ts`; reuse existing key/fetch/map; no change to getHealth/getIssue; integration tests.
- [ ] **T6 Quality gates:** existing jiraIssue tests, new tests, build, typecheck, forge lint, forge build.

## 3. Rule-specific acceptance checks
- [ ] R-002: no 10-char threshold; generic-only `bug|issue|task|update` only; blank handled by R-001.
- [ ] R-004: <15 words info signal only; no readiness impact.
- [ ] R-005: AC label/heading OR >=2 GWT tokens; no generic-bullet-only pass.
- [ ] R-006/R-007/R-008/R-009: info only, no readiness impact.
- [ ] D7: rule throw => UNKNOWN + results preserved + error recorded.

## 4. Evidence to capture
- [ ] test/build/typecheck/lint/forge build outputs
- [ ] changed files list
- [ ] exact blocker errors if any

## 5. Done criteria
- [ ] R-001–R-009 implemented as approved.
- [ ] analyzeIssue additive and working.
- [ ] D7 verified.
- [ ] no regressions; no out-of-scope changes.
