export type ReadinessLabel = "READY" | "NEEDS ATTENTION" | "NOT READY" | "UNKNOWN";

export type RuleSeverity = "critical" | "warning" | "info";

export type AnalysisErrorCode = "INVALID_INPUT" | "RULE_EXECUTION_ERROR" | "INTERNAL_ERROR";

export type RuleResult = {
  ruleId: string;
  name: string;
  severity: RuleSeverity;
  passed: boolean;
  message: string;
  evidence?: string;
  suggestion?: string;
};

export type RuleExecutionError = {
  ruleId?: string;
  code: AnalysisErrorCode;
  message: string;
};

export type AnalysisSummary = {
  total: number;
  passed: number;
  failed: number;
  critical: number;
  warning: number;
  info: number;
};

export type AnalysisResult = {
  issueKey: string;
  readiness: ReadinessLabel;
  summary: AnalysisSummary;
  results: RuleResult[];
  errors: RuleExecutionError[];
  meta: {
    engineVersion: "phase2-v1";
    analyzedAt: string;
    source: "jira-issue";
  };
};
