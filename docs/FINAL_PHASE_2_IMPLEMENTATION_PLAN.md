# ReadyForge — Final Phase 2 Implementation Plan

**Status:** Phase 2 planning finalized (documentation only). **Implementation NOT authorized.**  
**Date:** 2026-12-13 (final owner approvals recorded)  
**Inputs:** `FINAL_DECISION_REGISTER.md` (finalized), verified repo state.

## A. Scope and objectives

### Objective
After separate explicit implementation authorization, implement a deterministic, rule-based Core Engine that analyzes a Jira issue and returns a structured, explainable `AnalysisResult`, exposed through a minimal additive `analyzeIssue` Forge resolver.

### In scope (Phase 2) — D6/D8 approved
- Core Engine (pure TypeScript domain logic).
- Deterministic rules R-001–R-009 (finalized).
- Input normalization + safe missing/invalid handling.
- Readiness aggregation (D1) + D7 failure handling.
- Minimal additive `analyzeIssue` resolver integration.
- Unit/integration/regression tests during implementation.

### Explicit exclusions
- Existing Dashboard unchanged/outside scope (D8).
- Phase 3 AI/LLM, Phase 4 Jira actions, Phase 5 UI redesign.
- KAN-1/KAN-3 visibility work, manifest/permission/dependency changes, unrelated refactors.

## B. Core Engine

### Module layout (implementation phase only)
```text
src/shared/types/analysis.ts        (D5 approved)
src/backend/analysis/normalize.ts
src/backend/analysis/rules.ts
src/backend/analysis/engine.ts
src/backend/analysis/index.ts
src/backend/index.ts                 (existing; additive analyzeIssue only)
```

### Responsibilities
- **normalize.ts**: normalize `ReadyForgeIssue`/unknown -> `NormalizedIssue`; compute `summaryTrimmed`, `descriptionTrimmed`, `descriptionWordCount`, `hasAcceptanceCriteriaSignal`, `missingData`.
- **rules.ts**: declarative R-001..R-009 definitions (pure, deterministic).
- **engine.ts**: fixed-order execution, per-rule try/catch (D7), aggregation, readiness.
- **analysis/index.ts**: public `analyzeIssue(issue)` / `analyzeReadyForgeIssue(issue)`.
- **backend/index.ts**: resolver wiring only; no rule logic.

### Input normalization (deterministic)
- `key`: trim; missing/invalid => INVALID_INPUT (readiness UNKNOWN).
- `summary`: trim string or `""`.
- `description`: trim string or null.
- `issueType/priority/status.name`: trim or null.
- `assignee/reporter`: object or null.
- `labels/components`: string[] of trimmed non-empty values; else [].
- `descriptionWordCount`: whitespace-token count of trimmed description (0 if missing).
- `hasAcceptanceCriteriaSignal`: R-005 safeguarded heuristic.

### Rule execution lifecycle
1. Normalize/validate input.
2. Evaluate R-001..R-009 in fixed order.
3. Per rule: try evaluate -> RuleResult; catch => record `RuleExecutionError` (ruleId/name/code/message), continue.
4. Aggregate results + errors.
5. Compute readiness (D1+D7). Return `AnalysisResult`.

### Readiness aggregation (D1 + D7)
- Any rule execution error => **UNKNOWN** (still return successful results + errors). (D7 unchanged)
- Else any failed critical => **NOT READY**.
- Else any failed warning => **NEEDS ATTENTION**.
- Else => **READY** (info failures do not affect readiness).

## C. Rule system (finalized)

| ID | Severity | Impact | Pass | Fail | Missing/invalid | Notes |
|---|---:|---|---|---|---|---|
| R-001 Summary present | critical | can block | trimmed summary non-empty | missing/null/blank | fail | approved |
| R-002 Generic-only summary | warning | can degrade | not generic-only | normalized summary exactly `bug|issue|task|update` (case-insensitive; trim/collapse whitespace/strip surrounding punctuation) | skip when blank (R-001) | no 10-char threshold; approved |
| R-003 Description present | critical | can block | trimmed description exists | null/empty/whitespace | fail | approved |
| R-004 Description minimum detail | info | no impact | missing OR wordCount >= 15 | present but < 15 words | skip when missing | approved |
| R-005 Acceptance criteria detected | warning | can degrade | explicit AC label/heading OR >=2 GWT tokens (`given,when,then`) | no safeguarded signal / missing description | fail (`signal:none`) | safeguarded heuristic; approved |
| R-006 Issue type present | info | no impact | non-empty | null/empty | fail | approved |
| R-007 Priority present | info | no impact | non-empty | null/empty | fail | approved |
| R-008 Assignee present | info | no impact | present | null/missing | fail | approved (D3) |
| R-009 Context signals present | info | no impact | labels or components has entry | both empty | fail (empty arrays) | approved |

## D. analyzeIssue integration (D6)

### Existing behavior (verified, unchanged)
- `getHealth` returns `{ok:true,resolver:"readyforge"}`.
- `getIssue` validates key, fetches Jira issue, maps with `mapIssueResponse`, throws explicit errors.

### Additive integration
- Add `analyzeIssue` resolver in `src/backend/index.ts`.
- Input: `{ issueKey }` (same style as getIssue).
- Validate key with existing `normalizeIssueKey`.
- Reuse existing fetch+map logic (extract internal helper with no behavior change if needed).
- Call `analyzeReadyForgeIssue(mappedIssue)`.
- Return `AnalysisResult`.

### Proposed response structure
```ts
type AnalysisResult = {
  issueKey: string;
  readiness: "READY" | "NEEDS ATTENTION" | "NOT READY" | "UNKNOWN";
  summary: { total: number; passed: number; failed: number; critical: number; warning: number; info: number };
  results: Array<{ ruleId: string; name: string; severity: "critical"|"warning"|"info"; passed: boolean; message: string; evidence?: string; suggestion?: string }>;
  errors: Array<{ ruleId?: string; code: "INVALID_INPUT"|"RULE_EXECUTION_ERROR"|"INTERNAL_ERROR"; message: string }>;
  meta: { engineVersion: "phase2-v1"; analyzedAt: string; source: "jira-issue" };
}
```

### Error propagation
- Jira fetch/validation errors: preserve existing explicit resolver error behavior (consistent with getIssue).
- Rule execution errors: captured in result, readiness UNKNOWN (D7). No throw.

## E. Testing strategy
See `PHASE_2_TESTING_PLAN.md` (finalized). Covers normalization, R-001..R-009, aggregation, D7, resolver integration, regression, build/typecheck/lint.

## F. Ordered implementation tasks (after separate implementation authorization)
1. Add `src/shared/types/analysis.ts` (D5).
2. Implement normalizer + AC heuristic + tests.
3. Implement R-001–R-009 rules + tests.
4. Implement engine/index + D7 aggregation + tests.
5. Add additive `analyzeIssue` resolver (no behavior change to existing resolvers) + integration tests.
6. Run regression/quality gates (existing tests, build, typecheck, lint, forge build).

## G. Risks and assumptions
- **Risks:** R-005 heuristic false negatives/positives (mitigated by safeguards/warning); R-002 generic list narrow by design; fetch-helper refactor could drift behavior if careless; forge lint env timeout.
- **Assumptions (controlled):** D7 applies to rule execution exceptions (not Jira fetch errors); Jira fetch failures keep existing resolver-error behavior.

## H. Final planning validation
- D1–D8 finalized.
- R-001–R-009 finalized.
- No unresolved owner approvals.
- Dashboard outside Phase 2 scope.
- D7 unchanged.
- **Implementation still not authorized.**
