import type { AnalysisResult } from "./analysis";

export type PostReadinessCommentRequest = {
  issueKey: string;
  confirm: boolean;
};

export type PostReadinessCommentResponse = {
  ok: boolean;
  action: "postReadinessComment";
  issueKey: string;
  commentId?: string;
  message: string;
  analysis?: Pick<AnalysisResult, "readiness" | "summary">;
};
