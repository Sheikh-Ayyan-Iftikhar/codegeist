import type { AnalysisResult } from "../../shared/types/analysis";
import type { PostReadinessCommentRequest, PostReadinessCommentResponse } from "../../shared/types/actions";
import type { ReadyForgeIssue } from "../../shared/types/issue";

export async function postReadinessCommentHandler(
  req: { payload?: unknown },
  deps: {
    normalizeIssueKeyFn: (value: unknown) => string | null;
    fetchIssueFn: (issueKey: string) => Promise<ReadyForgeIssue>;
    analyzeFn: (issue: ReadyForgeIssue) => AnalysisResult;
    formatFn: (analysis: AnalysisResult) => unknown;
    requestJiraFn: (issueKey: string, body: unknown) => Promise<{ ok: boolean; status: number; json: () => Promise<unknown> }>;
  }
): Promise<PostReadinessCommentResponse> {
  const payload = (req.payload ?? {}) as Partial<PostReadinessCommentRequest>;
  const issueKey = deps.normalizeIssueKeyFn(payload.issueKey);
  if (!issueKey) {
    throw new Error("Missing or invalid issue key.");
  }
  if (payload.confirm !== true) {
    throw new Error("Explicit confirmation is required before posting a Jira comment.");
  }

  const issue = await deps.fetchIssueFn(issueKey);
  const analysis = deps.analyzeFn(issue);
  const body = deps.formatFn(analysis);
  const response = await deps.requestJiraFn(issueKey, body);

  if (!response.ok) {
    const status = response.status;
    let detail = "";
    try {
      const errBody = await response.json();
      const messages = (errBody as { errorMessages?: unknown })?.errorMessages;
      if (Array.isArray(messages) && messages.length > 0) {
        detail = ` ${messages.filter((m) => typeof m === "string").join(" ")}`;
      }
    } catch {
      // ignore
    }
    if (status === 401 || status === 403) {
      throw new Error(`Permission denied for Jira comment action (${status}).${detail}`);
    }
    if (status === 404) {
      throw new Error(`Issue not found for comment action (${status}).${detail}`);
    }
    if (status === 409) {
      throw new Error(`Jira comment conflict (${status}).${detail}`);
    }
    if (status === 429) {
      throw new Error(`Jira rate limit reached (${status}). Please try again later.`);
    }
    throw new Error(`Jira comment request failed (${status}).${detail}`);
  }

  const data = (await response.json()) as { id?: string };
  return {
    ok: true,
    action: "postReadinessComment",
    issueKey,
    commentId: typeof data?.id === "string" ? data.id : undefined,
    message: "Readiness report comment posted to Jira.",
    analysis: { readiness: analysis.readiness, summary: analysis.summary }
  };
}
