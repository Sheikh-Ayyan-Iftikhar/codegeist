import Resolver from "@forge/resolver";
import api, { route } from "@forge/api";
import type { HealthResponse } from "../shared/types/health";
import type { GetIssueRequest, ReadyForgeIssue } from "../shared/types/issue";
import type { AnalysisResult } from "../shared/types/analysis";
import type { PostReadinessCommentResponse } from "../shared/types/actions";
import { mapIssueResponse, normalizeIssueKey } from "./jiraIssue";
import { analyzeIssue as analyzeReadyForgeIssue } from "./analysis";
import { formatReadinessReportAdf } from "./actions/reportFormatter";
import { postReadinessCommentHandler } from "./actions/postReadinessComment";

const resolver = new Resolver();

resolver.define("getHealth", (): HealthResponse => {
  // Reports resolver availability only (not Jira connectivity).
  return {
    ok: true,
    resolver: "readyforge"
  };
});

async function fetchIssue(issueKey: string): Promise<ReadyForgeIssue> {
  const fields = [
    "summary",
    "description",
    "issuetype",
    "status",
    "priority",
    "assignee",
    "reporter",
    "labels",
    "components"
  ].join(",");

  const response = await api
    .asUser()
    .requestJira(route`/rest/api/3/issue/${issueKey}?fields=${fields}`, {
      headers: { Accept: "application/json" }
    });

  if (!response.ok) {
    const status = response.status;
    let detail = "";
    try {
      const body = await response.json();
      const messages = (body as { errorMessages?: unknown })?.errorMessages;
      if (Array.isArray(messages) && messages.length > 0) {
        detail = ` ${messages.filter((m) => typeof m === "string").join(" ")}`;
      }
    } catch {
      // Ignore parse errors; status code is still useful.
    }
    throw new Error(`Jira issue request failed (${status}).${detail}`);
  }

  const data = (await response.json()) as unknown;
  return mapIssueResponse(data, issueKey);
}

resolver.define("getIssue", async (req): Promise<ReadyForgeIssue> => {
  const payload = (req.payload ?? {}) as Partial<GetIssueRequest>;
  const issueKey = normalizeIssueKey(payload.issueKey);
  if (!issueKey) {
    throw new Error("Missing or invalid issue key.");
  }
  return fetchIssue(issueKey);
});

resolver.define("analyzeIssue", async (req): Promise<AnalysisResult> => {
  const payload = (req.payload ?? {}) as Partial<GetIssueRequest>;
  const issueKey = normalizeIssueKey(payload.issueKey);
  if (!issueKey) {
    throw new Error("Missing or invalid issue key.");
  }

  const issue = await fetchIssue(issueKey);
  return analyzeReadyForgeIssue(issue);
});

resolver.define("postReadinessComment", async (req): Promise<PostReadinessCommentResponse> => {
  return postReadinessCommentHandler(req as { payload?: unknown }, {
    normalizeIssueKeyFn: normalizeIssueKey,
    fetchIssueFn: fetchIssue,
    analyzeFn: analyzeReadyForgeIssue,
    formatFn: formatReadinessReportAdf,
    requestJiraFn: async (key: string, body: unknown) => {
      return api.asUser().requestJira(route`/rest/api/3/issue/${key}/comment`, {
        method: "POST",
        headers: {
          Accept: "application/json",
          "Content-Type": "application/json"
        },
        body: JSON.stringify({ body })
      }) as unknown as { ok: boolean; status: number; json: () => Promise<unknown> };
    }
  });
});

export const handler = resolver.getDefinitions();
