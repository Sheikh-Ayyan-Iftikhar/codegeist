# ReadyForge — Phase 3 Architecture Plan (AI/LLM Integration)

**Status:** Planning finalized (documentation only). **No implementation authorized.**  
**Date:** 2026-12-13 (owner decisions recorded)

## 1) Existing architecture (confirmed)
- **UI:** React Custom UI (`src/frontend/App.tsx`) loads Jira issue context via `@forge/bridge` and invokes resolvers.
- **Resolvers:** `getHealth`, `getIssue`, `analyzeIssue` in `src/backend/index.ts`.
- **Domain logic:** `src/backend/jiraIssue.ts` (fetch/map/ADF/key validation), `src/backend/analysis/*` (normalize/rules/engine).
- **Contracts:** `src/shared/types/issue.ts`, `health.ts`, `analysis.ts`.
- **Forge constraints:** Node 22 runtime, `read:jira-work` scope only, no external egress declared.

## 2) Approved decisions affecting architecture
- **D1-A:** Policy-approved LLM provider with adapter architecture. Jira issue data may only be sent to the explicitly approved provider.
- **D2-A:** Minimal manifest external egress and Forge environment configuration.
- **D3-B:** Minimal additive AI suggestions panel. No redesign.
- **D4-A:** Include P3-C1, P3-C2, P3-C3 and P3-C6.
- **D5-A:** Conservative operational limits.

## 3) Integration principle (non-negotiable)
**Rule-based engine remains source of truth for readiness.** AI is advisory and post-analysis. AI must never change `AnalysisResult.readiness` or rule pass/fail outcomes.

## 4) Final architecture shape

```text
Jira Issue Panel (existing, additive AI section only)
  -> invoke getIssue (existing)
  -> invoke analyzeIssue (existing, deterministic)  [source of truth]
  -> user triggers "Generate suggestions" (manual)
  -> invoke generateIssueSuggestions (NEW, additive)
         -> validate key (existing normalizeIssueKey)
         -> fetchIssue (existing)
         -> analyzeIssue (existing engine) => AnalysisResult
         -> config guard (enabled/key/provider present?)
         -> build bounded prompt (issue + analysis)
         -> provider adapter call (approved provider only, timeout/abort)
         -> parse + validate JSON schema (P3-C6)
         -> return { analysis, ai }

Fallback: if AI disabled/misconfigured/timeout/error/invalid_output -> return analysis + ai.status; base analysis remains usable.
```

## 5) Proposed components (implementation phase only)

| Component | Responsibility |
|---|---|
| `src/shared/types/ai.ts` | AI request/response types, status enum, suggestion schema (C1/C2/C3 + evidence/confidence) |
| `src/backend/ai/config.ts` | Env/config guard (enabled/provider/model/timeout/max tokens); no secrets exposed |
| `src/backend/ai/prompt.ts` | Bounded prompt builder; minimum necessary issue+analysis fields; advisory-only instructions |
| `src/backend/ai/schema.ts` | Runtime JSON parsing + schema validation/allowlist normalization |
| `src/backend/ai/provider.ts` | Provider interface (`generateSuggestions(input): Promise<AiProviderResult>`) |
| `src/backend/ai/providers/<approved>.ts` | Single policy-approved provider adapter (fetch-based preferred) |
| `src/backend/ai/service.ts` | Orchestration: guard -> prompt -> provider -> validate -> safe fallback |
| `src/backend/index.ts` | Additive resolver `generateIssueSuggestions` (no existing resolver changes) |
| `src/frontend/App.tsx` | Minimal additive AI section (manual trigger, loading/disabled/error/ready states) |

## 6) Data flow and minimization
1. Client invokes new resolver with `issueKey`.
2. Resolver reuses existing key validation/fetch/analyze path.
3. Service builds prompt from **minimum necessary** fields: issue key, summary, description, issue type, status name, priority (optional), and AnalysisResult (readiness, summary counts, failed rule findings/messages/suggestions). No secrets, no tokens.
4. Provider adapter sends request only to explicitly approved provider domain.
5. Model output is JSON-only; parsed and schema-validated.
6. Combined response returns deterministic `analysis` plus advisory `ai`.

## 7) Response contract (proposed)
```ts
type AiSuggestionResponse = {
  issueKey: string;
  analysis: AnalysisResult;          // always present (Phase 2 source of truth)
  ai: {
    status: "ok" | "disabled" | "error" | "timeout" | "invalid_output" | "rate_limited";
    model?: string;
    explanation?: string;            // P3-C1
    suggestions?: {                  // P3-C2
      summary?: string;
      description?: string;
      acceptanceCriteria?: string[]; // P3-C3
    };
    confidence?: "low" | "medium" | "high"; // P3-C6
    warnings?: string[];
    error?: { code: string; message: string }; // safe message only
  };
}
```

## 8) Configuration & secrets (D2-A)
- Store API key/secret in Forge environment variables (never in repo/manifest source/frontend/logs).
- Proposed config names (final values approved at implementation prep): `AI_PROVIDER`, `AI_MODEL`, `AI_API_KEY` (secret), `AI_ENABLED`, `AI_TIMEOUT_MS`, `AI_MAX_TOKENS`.
- Manifest external egress: allowlist only the approved provider domain (minimal).
- `.env.example` may contain placeholder names only (no real values).

## 9) Security & safety controls
- No secrets in logs/errors/responses.
- Minimum necessary issue data only.
- Prompt instruction: advisory only; do not invent facts; return JSON only; do not claim readiness changed.
- Strict schema/allowlist validation; reject invalid/unknown-unsafe payloads.
- Timeout/abort; bounded input/output.
- No raw issue/prompt/response logging by default.
- Deterministic analysis always preserved.

## 10) Conservative operational limits (D5-A)
- One AI call per explicit user action (manual trigger in UI).
- Timeout: 10s default (acceptable range 8–12s), abort on timeout.
- Max output tokens: 600–900 (provider-specific equivalent).
- Input cap: truncate bounded issue/analysis payload (recommended max ~6–8k chars total prompt payload).
- No background loops, no retries storm; single attempt v1 (optional 1 safe retry only if explicitly added later).
- Safe rate-limit handling: map provider 429 to `ai.status="rate_limited"`.

## 11) Compatibility
- No changes to existing `getHealth/getIssue/analyzeIssue` contracts.
- New resolver is additive.
- UI keeps existing analysis flow; AI section additive and manual.
- Deterministic Phase 2 results remain authoritative.

## 12) Remaining unresolved implementation-prep items
- Named approved provider/vendor/model endpoint (required to finalize egress domain).
- Final env var names/secret provisioning process.
- Exact minimum-field payload confirmation.
- Forge egress manifest shape for the specific provider (to be applied only when implementation authorized).
