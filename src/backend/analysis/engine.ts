import type { ReadyForgeIssue, JiraUser } from "../../shared/types/issue";
import type { AnalysisResult, RuleExecutionError, RuleResult } from "../../shared/types/analysis";

export type AcceptanceCriteriaSignal = "label" | "gwt" | "none";

export type NormalizedIssue = {
  key: string;
  summary: string;
  description: string | null;
  descriptionWordCount: number;
  hasAcceptanceCriteriaSignal: boolean;
  acceptanceCriteriaSignal: AcceptanceCriteriaSignal;
  issueType: string | null;
  statusName: string | null;
  priority: string | null;
  assignee: JiraUser | null;
  reporter: JiraUser | null;
  labels: string[];
  components: string[];
  missingData: string[];
};

export type AnalysisRule = {
  ruleId: string;
  name: string;
  severity: "critical" | "warning" | "info";
  evaluate: (issue: NormalizedIssue) => RuleResult;
};

function asTrimmedString(value: unknown): string | null {
  if (typeof value !== "string") return null;
  const trimmed = value.trim();
  return trimmed.length > 0 ? trimmed : null;
}

function asStringArray(value: unknown): string[] {
  if (!Array.isArray(value)) return [];
  return value
    .filter((item): item is string => typeof item === "string")
    .map((item) => item.trim())
    .filter((item) => item.length > 0);
}

function asUser(value: unknown): JiraUser | null {
  if (!value || typeof value !== "object") return null;
  const obj = value as { accountId?: unknown; displayName?: unknown };
  const accountId = asTrimmedString(obj.accountId);
  const displayName = asTrimmedString(obj.displayName);
  if (!accountId || !displayName) return null;
  return { accountId, displayName };
}

export function countWords(text: string): number {
  const trimmed = text.trim();
  if (!trimmed) return 0;
  return trimmed.split(/\s+/).filter(Boolean).length;
}

export function detectAcceptanceCriteriaSignal(description: string | null): AcceptanceCriteriaSignal {
  if (!description) return "none";
  const text = description.toLowerCase();

  const labelPatterns = [
    /\bacceptance\s*criteria\b/,
    /\bacceptance-criteria\b/,
    /\bdefinition\s+of\s+done\b/,
    /(^|[\s\n\r])ac\s*:/,
    /(^|[\s\n\r])dod\s*:/
  ];
  if (labelPatterns.some((pattern) => pattern.test(text))) {
    return "label";
  }

  const hasGiven = /\bgiven\b/.test(text);
  const hasWhen = /\bwhen\b/.test(text);
  const hasThen = /\bthen\b/.test(text);
  const gwtCount = [hasGiven, hasWhen, hasThen].filter(Boolean).length;
  if (gwtCount >= 2) {
    return "gwt";
  }

  return "none";
}

export function normalizeIssue(input: ReadyForgeIssue): NormalizedIssue {
  const key = asTrimmedString(input.key) ?? "";
  const summary = asTrimmedString(input.summary) ?? "";
  const description = asTrimmedString(input.description);
  const issueType = asTrimmedString(input.issueType);
  const statusName = asTrimmedString((input.status as { name?: unknown } | null | undefined)?.name);
  const priority = asTrimmedString(input.priority);
  const assignee = asUser(input.assignee);
  const reporter = asUser(input.reporter);
  const labels = asStringArray(input.labels);
  const components = asStringArray(input.components);
  const descriptionWordCount = description ? countWords(description) : 0;
  const acceptanceCriteriaSignal = detectAcceptanceCriteriaSignal(description);

  const missingData: string[] = [];
  if (!summary) missingData.push("summary");
  if (!description) missingData.push("description");
  if (!issueType) missingData.push("issueType");
  if (!statusName) missingData.push("status");
  if (!priority) missingData.push("priority");
  if (!assignee) missingData.push("assignee");
  if (!reporter) missingData.push("reporter");
  if (labels.length === 0) missingData.push("labels");
  if (components.length === 0) missingData.push("components");

  return {
    key,
    summary,
    description,
    descriptionWordCount,
    hasAcceptanceCriteriaSignal: acceptanceCriteriaSignal !== "none",
    acceptanceCriteriaSignal,
    issueType,
    statusName,
    priority,
    assignee,
    reporter,
    labels,
    components,
    missingData
  };
}

function normalizeGenericSummary(summary: string): string {
  return summary
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9\s]+/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

const GENERIC_SUMMARY_TOKENS = new Set(["bug", "issue", "task", "update"]);

const R001: AnalysisRule = {
  ruleId: "R-001",
  name: "Summary present",
  severity: "critical",
  evaluate(issue) {
    const passed = issue.summary.trim().length > 0;
    return {
      ruleId: "R-001",
      name: "Summary present",
      severity: "critical",
      passed,
      message: passed ? "Summary is present." : "Summary is missing or blank.",
      evidence: passed ? `summaryLength=${issue.summary.trim().length}` : "summary missing/blank",
      suggestion: passed ? undefined : "Add a clear, specific summary."
    };
  }
};

const R002: AnalysisRule = {
  ruleId: "R-002",
  name: "Summary quality (generic-only)",
  severity: "warning",
  evaluate(issue) {
    const raw = issue.summary.trim();
    if (!raw) {
      return {
        ruleId: "R-002",
        name: "Summary quality (generic-only)",
        severity: "warning",
        passed: true,
        message: "Skipped: summary is missing/blank (covered by R-001).",
        evidence: "skipped_blank_summary"
      };
    }
    const normalized = normalizeGenericSummary(raw);
    const isGenericOnly = GENERIC_SUMMARY_TOKENS.has(normalized);
    return {
      ruleId: "R-002",
      name: "Summary quality (generic-only)",
      severity: "warning",
      passed: !isGenericOnly,
      message: isGenericOnly
        ? "Summary is generic-only and does not describe the work."
        : "Summary is not generic-only.",
      evidence: `normalizedSummary=\"${normalized}\"`,
      suggestion: isGenericOnly ? "Replace the generic summary with a specific action/outcome." : undefined
    };
  }
};

const R003: AnalysisRule = {
  ruleId: "R-003",
  name: "Description present",
  severity: "critical",
  evaluate(issue) {
    const passed = typeof issue.description === "string" && issue.description.trim().length > 0;
    return {
      ruleId: "R-003",
      name: "Description present",
      severity: "critical",
      passed,
      message: passed ? "Description is present." : "Description is missing or empty.",
      evidence: passed ? `descriptionLength=${issue.description!.trim().length}` : "description missing/empty",
      suggestion: passed ? undefined : "Add a description with context and expected outcome."
    };
  }
};

const R004: AnalysisRule = {
  ruleId: "R-004",
  name: "Description minimum detail",
  severity: "info",
  evaluate(issue) {
    if (!issue.description || issue.description.trim().length === 0) {
      return {
        ruleId: "R-004",
        name: "Description minimum detail",
        severity: "info",
        passed: true,
        message: "Skipped: description is missing (covered by R-003).",
        evidence: "skipped_missing_description"
      };
    }
    const wordCount = issue.descriptionWordCount;
    const passed = wordCount >= 15;
    return {
      ruleId: "R-004",
      name: "Description minimum detail",
      severity: "info",
      passed,
      message: passed
        ? "Description meets the minimum detail signal (>= 15 words)."
        : "Description is short (< 15 words); consider adding more detail.",
      evidence: `wordCount=${wordCount}`,
      suggestion: passed ? undefined : "Add context, expected behavior, and any relevant details (informational signal)."
    };
  }
};

const R005: AnalysisRule = {
  ruleId: "R-005",
  name: "Acceptance criteria detected",
  severity: "warning",
  evaluate(issue) {
    const passed = issue.hasAcceptanceCriteriaSignal;
    const signal = issue.acceptanceCriteriaSignal;
    const descriptionMissing = !issue.description || issue.description.trim().length === 0;
    return {
      ruleId: "R-005",
      name: "Acceptance criteria detected",
      severity: "warning",
      passed,
      message: passed
        ? "Acceptance criteria signal detected."
        : "No safeguarded acceptance criteria signal detected.",
      evidence: descriptionMissing ? "signal:none;description missing" : `signal:${signal}`,
      suggestion: passed
        ? undefined
        : "Add an 'Acceptance Criteria' section or Given/When/Then criteria."
    };
  }
};

const R006: AnalysisRule = {
  ruleId: "R-006",
  name: "Issue type present",
  severity: "info",
  evaluate(issue) {
    const passed = typeof issue.issueType === "string" && issue.issueType.trim().length > 0;
    return {
      ruleId: "R-006",
      name: "Issue type present",
      severity: "info",
      passed,
      message: passed ? "Issue type is present." : "Issue type is missing.",
      evidence: passed ? `issueType=${issue.issueType}` : "issueType missing",
      suggestion: passed ? undefined : "Set an issue type in Jira."
    };
  }
};

const R007: AnalysisRule = {
  ruleId: "R-007",
  name: "Priority present",
  severity: "info",
  evaluate(issue) {
    const passed = typeof issue.priority === "string" && issue.priority.trim().length > 0;
    return {
      ruleId: "R-007",
      name: "Priority present",
      severity: "info",
      passed,
      message: passed ? "Priority is present." : "Priority is missing.",
      evidence: passed ? `priority=${issue.priority}` : "priority missing",
      suggestion: passed ? undefined : "Set a priority in Jira."
    };
  }
};

const R008: AnalysisRule = {
  ruleId: "R-008",
  name: "Assignee present",
  severity: "info",
  evaluate(issue) {
    const passed = issue.assignee !== null;
    return {
      ruleId: "R-008",
      name: "Assignee present",
      severity: "info",
      passed,
      message: passed ? "Assignee is present." : "Assignee is missing.",
      evidence: passed ? `assignee=${issue.assignee?.displayName ?? "present"}` : "assignee missing",
      suggestion: passed ? undefined : "Assign an owner when appropriate (informational)."
    };
  }
};

const R009: AnalysisRule = {
  ruleId: "R-009",
  name: "Context signals present",
  severity: "info",
  evaluate(issue) {
    const hasLabels = issue.labels.length > 0;
    const hasComponents = issue.components.length > 0;
    const passed = hasLabels || hasComponents;
    return {
      ruleId: "R-009",
      name: "Context signals present",
      severity: "info",
      passed,
      message: passed ? "Context signals (labels/components) are present." : "No labels or components found.",
      evidence: `labels=${issue.labels.length},components=${issue.components.length}`,
      suggestion: passed ? undefined : "Add labels or components for context (informational)."
    };
  }
};

export const RULES: AnalysisRule[] = [R001, R002, R003, R004, R005, R006, R007, R008, R009];

function emptySummary() {
  return { total: 0, passed: 0, failed: 0, critical: 0, warning: 0, info: 0 };
}

function buildResult(params: {
  issueKey: string;
  results: RuleResult[];
  errors: RuleExecutionError[];
  analyzedAt?: string;
}): AnalysisResult {
  const { issueKey, results, errors } = params;
  const summary = emptySummary();
  summary.total = results.length;

  for (const r of results) {
    if (r.passed) {
      summary.passed += 1;
    } else {
      summary.failed += 1;
      if (r.severity === "critical") summary.critical += 1;
      if (r.severity === "warning") summary.warning += 1;
      if (r.severity === "info") summary.info += 1;
    }
  }

  let readiness: AnalysisResult["readiness"];
  if (errors.length > 0) {
    readiness = "UNKNOWN"; // D7
  } else if (summary.critical > 0) {
    readiness = "NOT READY";
  } else if (summary.warning > 0) {
    readiness = "NEEDS ATTENTION";
  } else {
    readiness = "READY";
  }

  return {
    issueKey,
    readiness,
    summary,
    results,
    errors,
    meta: {
      engineVersion: "phase2-v1",
      analyzedAt: params.analyzedAt ?? new Date().toISOString(),
      source: "jira-issue"
    }
  };
}

function isValidIssue(input: unknown): input is ReadyForgeIssue {
  if (!input || typeof input !== "object") return false;
  const obj = input as Record<string, unknown>;
  return typeof obj.key === "string" && obj.key.trim().length > 0;
}

export function analyzeIssue(issue: unknown, options?: { analyzedAt?: string }): AnalysisResult {
  if (!isValidIssue(issue)) {
    return buildResult({
      issueKey: typeof (issue as any)?.key === "string" ? (issue as any).key : "",
      results: [],
      errors: [{ code: "INVALID_INPUT", message: "Invalid analysis input: issue key is required." }],
      analyzedAt: options?.analyzedAt
    });
  }

  try {
    const normalized = normalizeIssue(issue);
    const results: RuleResult[] = [];
    const errors: RuleExecutionError[] = [];

    for (const rule of RULES) {
      try {
        results.push(rule.evaluate(normalized));
      } catch (err) {
        const message = err instanceof Error ? err.message : "Rule execution failed.";
        errors.push({
          ruleId: rule.ruleId,
          code: "RULE_EXECUTION_ERROR",
          message: `Rule ${rule.ruleId} failed: ${message}`
        });
        // D7: continue evaluating remaining rules to preserve successful results
      }
    }

    return buildResult({
      issueKey: normalized.key,
      results,
      errors,
      analyzedAt: options?.analyzedAt
    });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Internal analysis error.";
    return buildResult({
      issueKey: issue.key,
      results: [],
      errors: [{ code: "INTERNAL_ERROR", message }],
      analyzedAt: options?.analyzedAt
    });
  }
}
