export type JiraUser = {
  accountId: string;
  displayName: string;
};

export type JiraStatus = {
  name: string;
  category?: string;
};

export type ReadyForgeIssue = {
  key: string;
  summary: string;
  description: string | null;
  issueType: string | null;
  status: JiraStatus | null;
  priority: string | null;
  assignee: JiraUser | null;
  reporter: JiraUser | null;
  labels: string[];
  components: string[];
};

export type GetIssueRequest = {
  issueKey: string;
};
