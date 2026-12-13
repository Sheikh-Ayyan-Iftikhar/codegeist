# ReadyForge — Final Phase 2 Decision Register

**Status:** Phase 2 planning finalized (documentation only).  
**Date:** 2026-12-13 (final owner approval recorded)  
**Scope:** Core Engine + `analyzeIssue` resolver integration (Phase 2). Dashboard unchanged/out of scope.  
**No implementation performed. No application source files modified.**

## Owner approval record (explicit)
Owner explicitly approved the 8 previously pending items on 2026-12-13:
1. D3 — Option A: Missing assignee is informational only and does not affect readiness.
2. D4 — Option A: Safeguarded description-text acceptance criteria detection approach. No custom Jira field detection.
3. D5 — Option A: `AnalysisResult` and related analysis types belong in `src/shared/types/analysis.ts`.
4. R-007 — Option A: Priority present rule is informational with no readiness impact.
5. R-008 — Option A: Assignee present rule is informational with no readiness impact.
6. R-009 — Option A: Labels/components context rule is informational with no readiness impact.
7. R-002 clarification — Option A: Exact normalized generic-only token matching for `bug`, `issue`, `task`, `update`. No length threshold.
8. R-005 clarification — Option A: Explicit AC label/heading OR at least two GWT word tokens. Preserve all documented safeguards and evidence signals.

## Evidence sources reviewed
- `readyforge/manifest.yml` (VERIFIED)
- `readyforge/src/backend/index.ts` (VERIFIED)
- `readyforge/src/backend/jiraIssue.ts` (VERIFIED)
- `readyforge/src/frontend/App.tsx` (VERIFIED)
- `readyforge/src/shared/types/issue.ts` (VERIFIED)
- `readyforge/tests/unit/jiraIssue.test.mjs` (VERIFIED)
- `readyforge/package.json` (VERIFIED)
- `readyforge/docs/` planning docs

## Status labels
- **CONFIRMED / OWNER-STATED** — recovered/recorded from owner decision.
- **APPROVED (OWNER-STATED)** — explicitly approved by owner.
- **MODIFIED (OWNER-STATED)** — explicitly modified and approved by owner.

## D1–D8 register (all finalized)

| Decision ID | Original requirement | Approved option | Final behaviour | Approval status |
|---|---|---|---|---|
| D1 | Readiness model: label-only vs numeric score. | Option A (label-based). | Readiness labels only: **READY**, **NEEDS ATTENTION**, **NOT READY**, **UNKNOWN**. No numeric score. | **CONFIRMED / OWNER-STATED** |
| D2 | Deterministic validation rules R-001–R-009. | R-001–R-009 finalized (see rule register). | Deterministic R-001–R-009 with fixed severities/conditions; D7 governs execution failure. | **APPROVED (OWNER-STATED)** |
| D3 | Missing assignee: readiness-affecting or informational. | Option A. | Missing assignee informational only; no readiness impact. | **APPROVED (OWNER-STATED)** |
| D4 | Acceptance criteria detection approach. | Option A. | Safeguarded description-text heuristic only. No custom Jira field detection. | **APPROVED (OWNER-STATED)** |
| D5 | AnalysisResult/type location. | Option A. | `AnalysisResult` and related analysis types in `src/shared/types/analysis.ts`. | **APPROVED (OWNER-STATED)** |
| D6 | Engine-only vs engine + resolver integration. | Option B. | Core Engine + minimal additive `analyzeIssue` resolver. Existing getHealth/getIssue unchanged. | **APPROVED (OWNER-STATED)** |
| D7 | Rule execution failure strategy. | Option A. | Any rule execution failure => readiness UNKNOWN; preserve successful results; record failed rule error. | **APPROVED (OWNER-STATED)** |
| D8 | Phase 2 scope / dashboard. | Option A. | Core Engine + analyzeIssue resolver only. Dashboard unchanged/outside scope. | **APPROVED (OWNER-STATED)** |

## D2 rule register (R-001–R-009) — finalized

| Rule ID | Original requirement | Approved option | Final behaviour | Approval status |
|---|---|---|---|---|
| R-001 | Summary present. | Critical — Approved. | Fail if summary is missing/null/blank after trim. Severity **critical**. Critical fail => NOT READY (unless D7). | **APPROVED (OWNER-STATED)** |
| R-002 | Summary quality (minimum). | Warning — Modified; clarification Option A approved. | Evaluate only when summary is non-empty after trim. Normalize: trim + lowercase + collapse whitespace + strip surrounding non-alphanumeric punctuation. Fail only when normalized value is exactly one of `bug`, `issue`, `task`, `update` (generic-only). No 10-char threshold. Severity **warning**. Blank/missing skipped (R-001 handles). | **APPROVED (OWNER-STATED)** |
| R-003 | Description present. | Critical — Approved. | Fail if description is null/empty/whitespace. Severity **critical**. | **APPROVED (OWNER-STATED)** |
| R-004 | Description minimum detail. | Informational — 15-word signal only. | If description present and word count < 15 => fail as informational signal. If description missing, do not evaluate (R-003 covers). Severity **info**. No readiness impact. | **APPROVED (OWNER-STATED)** |
| R-005 | Acceptance criteria detected. | Warning — Safeguarded heuristic; clarification Option A approved. | Pass if description contains explicit AC label/heading (`acceptance criteria`, `acceptance-criteria`, `ac:` label, `definition of done`, `dod:`) OR contains >=2 GWT word tokens (`given`,`when`,`then`, case-insensitive word boundary). Fail otherwise (including missing description). Do not pass on generic bullets/checklists/"should"/"must" alone. Record evidence (`signal:label`/`signal:gwt`/`signal:none`). Severity **warning**. | **APPROVED (OWNER-STATED)** |
| R-006 | Issue type present. | Informational — No readiness impact. | Fail if issueType null/empty after trim. Severity **info**. No readiness impact. | **APPROVED (OWNER-STATED)** |
| R-007 | Priority present. | Option A. | Fail if priority null/empty after trim. Severity **info**. No readiness impact. | **APPROVED (OWNER-STATED)** |
| R-008 | Assignee present. | Option A (with D3). | Fail if assignee is null/missing. Severity **info**. No readiness impact. | **APPROVED (OWNER-STATED)** |
| R-009 | Context signals present. | Option A. | Fail if labels empty/missing AND components empty/missing. Pass if either has >=1 non-empty value. Severity **info**. No readiness impact. | **APPROVED (OWNER-STATED)** |

## Per-rule specifications (final)

### R-001 Summary present
- **Purpose:** ensure usable title exists.
- **Input:** `summary`.
- **Pass:** trimmed summary non-empty.
- **Fail:** missing/null/blank.
- **Severity/impact:** critical; can produce NOT READY.
- **Missing/invalid:** fail.
- **Error handling:** evaluation exception => D7.
- **Tests:** non-empty pass; ""/"   "/null fail.

### R-002 Summary quality (generic-only)
- **Purpose:** catch placeholder/generic-only summaries without penalizing short but specific titles.
- **Input:** `summary`.
- **Pass:** normalized summary not generic-only.
- **Fail:** normalized summary exactly one of `bug|issue|task|update` (case-insensitive; trim/collapse whitespace/strip surrounding punctuation).
- **Severity/impact:** warning; can produce NEEDS ATTENTION.
- **Missing/invalid:** blank/missing skipped (R-001 handles).
- **Error handling:** D7.
- **Tests:** "Bug"/"TASK"/"update!!!"/"[task]" fail; "Bug fix login"/"Update payment API"/"Task 123 cleanup" pass; blank not double-failed.

### R-003 Description present
- **Purpose:** ensure description exists.
- **Input:** `description`.
- **Pass:** trimmed description non-empty.
- **Fail:** null/empty/whitespace.
- **Severity/impact:** critical; can produce NOT READY.
- **Missing/invalid:** fail.
- **Error handling:** D7.
- **Tests:** non-empty pass; null/"" fail.

### R-004 Description minimum detail
- **Purpose:** signal insufficient detail.
- **Input:** `description`.
- **Pass:** missing (handled by R-003) OR word count >= 15.
- **Fail:** present but word count < 15.
- **Severity/impact:** info; no readiness impact.
- **Missing/invalid:** skip when missing.
- **Error handling:** D7.
- **Tests:** 15+ words pass; <15 words fail; missing skipped.

### R-005 Acceptance criteria detected
- **Purpose:** detect AC signal via safeguarded heuristic.
- **Input:** `description`.
- **Pass:** explicit AC label/heading (`acceptance criteria`, `acceptance-criteria`, `ac:` label, `definition of done`, `dod:`) OR >=2 GWT word tokens (`given`,`when`,`then`).
- **Fail:** no safeguarded signal (including missing description).
- **Severity/impact:** warning; can produce NEEDS ATTENTION.
- **Missing/invalid:** missing description => fail (`signal:none`).
- **Error handling:** D7.
- **Safeguards/limits:** no custom field; no generic bullets/"should"/"must" only; heuristic may miss non-standard phrasing.
- **Tests:** AC heading pass; GWT >=2 pass; only "Given" fail; bullets-only fail; should/must-only fail; missing description fail.

### R-006 Issue type present
- **Purpose:** signal missing work type.
- **Input:** `issueType`.
- **Pass/fail:** pass non-empty; fail null/empty.
- **Severity/impact:** info; no readiness impact.
- **Missing/invalid:** fail.
- **Error handling:** D7.
- **Tests:** "Story" pass; null/"" fail.

### R-007 Priority present
- **Purpose:** signal missing priority metadata.
- **Input:** `priority`.
- **Pass/fail:** pass non-empty; fail null/empty.
- **Severity/impact:** info; no readiness impact.
- **Missing/invalid:** fail.
- **Error handling:** D7.
- **Tests:** "High" pass; null/"" fail.

### R-008 Assignee present
- **Purpose:** signal missing ownership.
- **Input:** `assignee`.
- **Pass/fail:** pass when assignee object present; fail when null/missing.
- **Severity/impact:** info; no readiness impact.
- **Missing/invalid:** fail.
- **Error handling:** D7.
- **Tests:** assignee present pass; null fail.

### R-009 Context signals present
- **Purpose:** signal missing context categorization.
- **Input:** `labels`, `components`.
- **Pass/fail:** fail when both empty/missing; pass when either has >=1 non-empty value.
- **Severity/impact:** info; no readiness impact.
- **Missing/invalid:** non-array/null treated as empty.
- **Error handling:** D7.
- **Tests:** labels=["a"] pass; components=["x"] pass; both empty fail; null arrays fail.

## Final validation
- All D1–D8 decisions are finalized.
- R-001–R-009 specifications are finalized.
- No unresolved owner approval remains.
- Dashboard remains outside Phase 2 scope.
- D7 failure handling remains unchanged.
