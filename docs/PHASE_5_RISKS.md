# ReadyForge — Phase 5 Risks

**Status:** Planning approved (documentation only). **No implementation authorized.**  
**Date:** 2026-12-14 (owner approval recorded)

## Owner approval (recorded)
Phase 5 UX & Reliability Hardening approved. P5-F1 Option A, P5-F2, P5-F4, P5-F5, P5-F6, P5-F7 approved. P5-F3 auto-run excluded. No new Jira actions/permissions; P4-A2–A5 and Phase 3 AI/LLM deferred.

## 1) Risks

| Risk | Impact | Mitigation |
|---|---|---|
| UI clutter in small panel | worse UX | keep compact sections; no redesign; collapsible/compact rule details |
| "Post again" guard confuses users | blocked legitimate repost | explicit "Post again" confirmation with clear messaging |
| Scope creep into P4-A2-A5 | permission/workflow risk | keep out of scope; no new Jira mutations |
| Frontend refactor breaks existing flow | regression | minimal changes, smoke test, existing tests |
| False confidence from readability changes | trust issue | keep deterministic rule output authoritative |
| Error mapping hides useful detail | harder debugging | show safe user message; keep details in logs (no secrets) |

## 2) Security/permission risks
- No new manifest permissions.
- Existing `write:jira-work` remains broader than comment-only (known/accepted). Do not expand.
- No AI/external egress.
- No new Jira mutations.

## 3) Dependencies
- Separate explicit Phase 5 implementation authorization.
- Existing Forge dev environment for manual smoke.
- KAN-2 available as controlled test target (no comment posted unless explicitly authorized/confirmed).

## 4) Out-of-scope risks to avoid
- Do not pull in AI/LLM (Phase 3 deferred).
- Do not add field/transition/assignment actions (P4-A2-A5 deferred).
- Do not redesign UI.
- Do not auto-run analysis (P5-F3 excluded).
