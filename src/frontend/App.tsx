import { useCallback, useEffect, useRef, useState } from "react";
import { invoke, view } from "@forge/bridge";
import type { HealthResponse } from "../shared/types/health";
import type { ReadyForgeIssue } from "../shared/types/issue";

type LoadState = "loading" | "ready" | "empty" | "error";

function display(value: string | null | undefined): string {
  if (value == null) return "Not set";
  const trimmed = value.trim();
  return trimmed.length > 0 ? trimmed : "Not set";
}

function displayUser(user: { displayName: string } | null | undefined): string {
  return user?.displayName?.trim() ? user.displayName : "Unassigned/unknown";
}

function displayList(items: string[] | null | undefined): string {
  if (!items || items.length === 0) return "None";
  return items.join(", ");
}

function isValidIssueKey(value: unknown): value is string {
  if (typeof value !== "string") return false;
  return /^[A-Z][A-Z0-9_]+-\d+$/i.test(value.trim());
}

function extractIssueKey(context: unknown): string | null {
  if (!context || typeof context !== "object") return null;
  const ctx = context as { extension?: { issue?: { key?: unknown } } };
  // Jira issue panel context (Forge bridge): extension.issue.key
  const key = ctx.extension?.issue?.key;
  if (!isValidIssueKey(key)) return null;
  return key.trim().toUpperCase();
}

function toErrorMessage(err: unknown, fallback: string): string {
  if (err instanceof Error && err.message.trim().length > 0) return err.message;
  if (typeof err === "string" && err.trim().length > 0) return err;
  return fallback;
}

export default function App() {
  const [health, setHealth] = useState<HealthResponse | null>(null);
  const [healthError, setHealthError] = useState<string | null>(null);

  const [issueState, setIssueState] = useState<LoadState>("loading");
  const [issue, setIssue] = useState<ReadyForgeIssue | null>(null);
  const [issueError, setIssueError] = useState<string | null>(null);
  const [issueKey, setIssueKey] = useState<string | null>(null);
  const [isRefreshing, setIsRefreshing] = useState(false);

  // Guards against overlapping loads (manual refresh / remount) and stale updates.
  const issueRequestSeq = useRef(0);
  const activeIssueRequest = useRef(0);

  useEffect(() => {
    let cancelled = false;

    const loadHealth = async (): Promise<void> => {
      try {
        const result = await invoke<HealthResponse>("getHealth");
        if (!cancelled) {
          setHealth(result);
          setHealthError(null);
        }
      } catch (err) {
        if (!cancelled) {
          setHealthError(toErrorMessage(err, "Failed to contact the Forge resolver."));
        }
      }
    };

    void loadHealth();
    return () => {
      cancelled = true;
    };
  }, []);

  const loadIssue = useCallback(async (opts?: { forceRefresh?: boolean }) => {
    const requestId = ++issueRequestSeq.current;
    activeIssueRequest.current = requestId;
    setIsRefreshing(true);
    setIssueState("loading");
    setIssueError(null);

    try {
      const context = await view.getContext();
      if (activeIssueRequest.current !== requestId) return;

      const key = extractIssueKey(context);
      if (!key) {
        setIssueKey(null);
        setIssue(null);
        setIssueState("empty");
        return;
      }

      setIssueKey(key);
      const result = await invoke<ReadyForgeIssue>("getIssue", { issueKey: key });
      if (activeIssueRequest.current !== requestId) return;

      // Basic sanity check: resolver must return the requested issue.
      if (!result || typeof result !== "object" || result.key !== key || typeof result.summary !== "string") {
        throw new Error("Received an invalid issue payload from the resolver.");
      }

      setIssue(result);
      setIssueState("ready");
    } catch (err) {
      if (activeIssueRequest.current !== requestId) return;
      setIssueError(toErrorMessage(err, "Failed to load issue data."));
      setIssueState("error");
    } finally {
      if (activeIssueRequest.current === requestId) {
        setIsRefreshing(false);
        // opts?.forceRefresh is accepted for explicit user refresh semantics (no-op beyond the guarded reload).
        void opts;
      }
    }
  }, []);

  useEffect(() => {
    void loadIssue();
    return () => {
      // Invalidate any in-flight request so late responses are ignored.
      activeIssueRequest.current = -1;
    };
  }, [loadIssue]);

  const handleRefresh = () => {
    if (isRefreshing) return;
    void loadIssue({ forceRefresh: true });
  };

  return (
    <main className="min-h-screen bg-slate-50 p-4 text-slate-900">
      <section className="mx-auto max-w-2xl rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
        <p className="text-xs font-semibold uppercase tracking-[0.16em] text-slate-500">ReadyForge</p>
        <h1 className="mt-2 text-2xl font-semibold tracking-tight">Issue readiness workspace</h1>
        <p className="mt-2 text-sm text-slate-600">
          Viewing the current Jira issue. Readiness analysis will be added in a later phase.
        </p>

        <div className="mt-4 rounded-lg border border-slate-200 bg-slate-50 p-3">
          <p className="text-xs font-medium uppercase tracking-wide text-slate-500">Resolver status</p>
          {health ? (
            <p className="mt-1 text-sm text-emerald-700">
              Resolver responded ({health.resolver}).
            </p>
          ) : healthError ? (
            <p className="mt-1 text-sm text-rose-700">Resolver unavailable: {healthError}</p>
          ) : (
            <p className="mt-1 text-sm text-slate-600">Checking resolver...</p>
          )}
          <p className="mt-1 text-xs text-slate-500">
            Jira issue data loads separately below (not verified by this check).
          </p>
        </div>

        <div className="mt-4 rounded-lg border border-slate-200 p-4">
          <div className="flex items-baseline justify-between gap-3">
            <div className="flex items-baseline gap-3">
              <p className="text-xs font-medium uppercase tracking-wide text-slate-500">Current issue</p>
              {issueKey ? <p className="text-xs font-mono text-slate-500">{issueKey}</p> : null}
            </div>
            <button
              type="button"
              onClick={handleRefresh}
              disabled={isRefreshing}
              className="rounded-md border border-slate-300 bg-white px-2.5 py-1 text-xs font-medium text-slate-700 hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {isRefreshing ? "Refreshing..." : "Refresh"}
            </button>
          </div>

          {issueState === "loading" ? (
            <p className="mt-3 text-sm text-slate-600">Loading issue data...</p>
          ) : null}

          {issueState === "error" ? (
            <div className="mt-3 rounded-md border border-rose-200 bg-rose-50 p-3 text-sm text-rose-700">
              <p className="font-medium">Could not load issue data</p>
              <p className="mt-1 break-words">{issueError}</p>
              <button
                type="button"
                onClick={handleRefresh}
                disabled={isRefreshing}
                className="mt-2 rounded-md border border-rose-300 bg-white px-2.5 py-1 text-xs font-medium text-rose-700 hover:bg-rose-50 disabled:cursor-not-allowed disabled:opacity-60"
              >
                Retry
              </button>
            </div>
          ) : null}

          {issueState === "empty" ? (
            <div className="mt-3 text-sm text-slate-600">
              <p>No Jira issue context was found. Open this panel on a Jira issue to view its details.</p>
              <button
                type="button"
                onClick={handleRefresh}
                disabled={isRefreshing}
                className="mt-2 rounded-md border border-slate-300 bg-white px-2.5 py-1 text-xs font-medium text-slate-700 hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-60"
              >
                Check again
              </button>
            </div>
          ) : null}

          {issueState === "ready" && issue ? (
            <div className="mt-3 space-y-3">
              <div>
                <p className="text-base font-semibold text-slate-900">
                  <span className="font-mono text-slate-500">{issue.key}</span> {issue.summary}
                </p>
              </div>

              <dl className="grid grid-cols-1 gap-3 text-sm sm:grid-cols-2">
                <div>
                  <dt className="text-xs font-medium uppercase tracking-wide text-slate-500">Issue type</dt>
                  <dd className="mt-1 text-slate-800">{display(issue.issueType)}</dd>
                </div>
                <div>
                  <dt className="text-xs font-medium uppercase tracking-wide text-slate-500">Status</dt>
                  <dd className="mt-1 text-slate-800">
                    {issue.status ? (
                      <span>
                        {issue.status.name}
                        {issue.status.category ? (
                          <span className="text-slate-500"> ({issue.status.category})</span>
                        ) : null}
                      </span>
                    ) : (
                      "Not set"
                    )}
                  </dd>
                </div>
                <div>
                  <dt className="text-xs font-medium uppercase tracking-wide text-slate-500">Priority</dt>
                  <dd className="mt-1 text-slate-800">{display(issue.priority)}</dd>
                </div>
                <div>
                  <dt className="text-xs font-medium uppercase tracking-wide text-slate-500">Assignee</dt>
                  <dd className="mt-1 text-slate-800">{displayUser(issue.assignee)}</dd>
                </div>
                <div>
                  <dt className="text-xs font-medium uppercase tracking-wide text-slate-500">Reporter</dt>
                  <dd className="mt-1 text-slate-800">{displayUser(issue.reporter)}</dd>
                </div>
                <div>
                  <dt className="text-xs font-medium uppercase tracking-wide text-slate-500">Labels</dt>
                  <dd className="mt-1 text-slate-800">{displayList(issue.labels)}</dd>
                </div>
                <div className="sm:col-span-2">
                  <dt className="text-xs font-medium uppercase tracking-wide text-slate-500">Components</dt>
                  <dd className="mt-1 text-slate-800">{displayList(issue.components)}</dd>
                </div>
                <div className="sm:col-span-2">
                  <dt className="text-xs font-medium uppercase tracking-wide text-slate-500">Description</dt>
                  <dd className="mt-1 whitespace-pre-wrap break-words rounded-md bg-slate-50 p-3 text-slate-800">
                    {issue.description ? issue.description : <span className="text-slate-500">No description</span>}
                  </dd>
                </div>
              </dl>
            </div>
          ) : null}
        </div>
      </section>
    </main>
  );
}
