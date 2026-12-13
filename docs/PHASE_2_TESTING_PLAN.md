# ReadyForge — Phase 2 Testing Plan

**Status:** Phase 2 planning finalized (documentation only). No tests/application code modified.  
**Date:** 2026-12-13

## 1. Test objectives
- Verify deterministic outcomes for R-001–R-009.
- Verify normalization safety for missing/null/malformed inputs.
- Verify D1 readiness aggregation and D7 failure behavior.
- Verify `analyzeIssue` resolver integration is additive and preserves existing resolvers.
- Verify no regression to existing Phase 1 behavior.

## 2. Test layers

### A. Unit — normalization (`tests/unit/analysis.normalize.test.mjs`)
- trims summary/description/fields.
- null/undefined/empty description => null/missing handling.
- non-array labels/components => [].
- description word count deterministic.
- AC signal detection: label/heading match; GWT >=2 tokens; negative cases.
- invalid/missing key => INVALID_INPUT.

### B. Unit — rules (`tests/unit/analysis.rules.test.mjs`)
- **R-001** pass "Add login"; fail ""; fail "   "; fail null.
- **R-002** fail "Bug", "issue", "TASK", "update!!!", "[task]"; pass "Bug fix login", "Update payment API", "Task 123 cleanup"; blank summary skipped (no double-fail).
- **R-003** pass non-empty; fail null/""/"   ".
- **R-004** fail "<15 words" present description (info); pass >=15 words; skip when description missing.
- **R-005** pass "Acceptance Criteria: ..."; pass "Given X When Y Then Z"; fail only "Given X"; fail generic bullets/no signal; fail "should/must" only; fail missing description.
- **R-006** pass "Story"; fail null/"".
- **R-007** pass "High"; fail null/"".
- **R-008** pass assignee object; fail null.
- **R-009** pass labels non-empty; pass components non-empty; fail both empty; fail null arrays.

### C. Unit — engine/aggregation (`tests/unit/analysis.engine.test.mjs`)
- all pass => READY.
- R-001 or R-003 fail => NOT READY.
- warning-only fail (R-002/R-005) with no critical => NEEDS ATTENTION.
- info-only fails (R-004/R-006/R-007/R-008/R-009) => READY.
- mixed info+warning => NEEDS ATTENTION.
- determinism: same input => deep-equal stable output (except timestamp/meta if injected).
- D7: injected throwing rule => readiness UNKNOWN; successful results preserved; error recorded with ruleId/code.
- invalid input => UNKNOWN + INVALID_INPUT.

### D. Integration — resolver (`tests/unit/analyzeIssue.resolver.test.mjs`)
- `analyzeIssue` returns AnalysisResult for valid key/fetch.
- invalid key rejected (existing behavior).
- Jira fetch failure propagates as explicit error (consistent with getIssue).
- `getHealth`/`getIssue` unchanged (regression).
- mock `@forge/api` requestJira.

### E. Regression / quality gates
- `node --experimental-strip-types --test tests/unit/jiraIssue.test.mjs`
- all new unit tests pass.
- `npm run build`
- `npm run typecheck`
- `forge lint` (record env timeout if occurs)
- `forge build --no-verify`

## 3. D7 matrix (mandatory)

| Scenario | Expected |
|---|---|
| One rule throws, others succeed | readiness UNKNOWN; successful results preserved; error recorded |
| Rule throws after some failures/passes | readiness UNKNOWN; prior evaluated results preserved; error recorded |
| No rule throws | readiness by D1 mapping; errors [] |
| Invalid input | readiness UNKNOWN; INVALID_INPUT error |

## 4. Coverage checklist

| Rule | Pass | Fail | Missing/invalid | Readiness impact |
|---|---:|---:|---:|---:|
| R-001 | Y | Y | Y | critical => NOT READY |
| R-002 | Y | Y | Y (skip on blank) | warning => NEEDS ATTENTION |
| R-003 | Y | Y | Y | critical => NOT READY |
| R-004 | Y | Y | Y (skip missing) | info only |
| R-005 | Y | Y | Y | warning => NEEDS ATTENTION |
| R-006 | Y | Y | Y | info only |
| R-007 | Y | Y | Y | info only |
| R-008 | Y | Y | Y | info only |
| R-009 | Y | Y | Y | info only |
