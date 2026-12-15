# ReadyForge Deployment & Judge Access (Codegeist 2026)

## Status
- Production deployed: **Yes** (Forge production, major version 2)
- Production installed on Jira: **Yes** (`sheikh-ayyan.atlassian.net`, Up-to-date)
- Development installed on Jira: **Yes** (separate environment)
- Judge installation link: **Generated** (Forge distribution, Sharing with anyone)

## Production deployment
- App: `readyforge-app` (`ari:cloud:ecosystem::app/07fe5eec-9d9d-4215-8ecb-15108efa14ae`)
- Environment: `production`
- Major version: `2`
- Deployment timestamp (CLI): `2026-12-15T10:48:26.605Z` (deploy list) / `2026-12-15T10:48:46.351Z` (version list)
- Validation baseline before deploy: 38/38 unit tests passed, typecheck passed, frontend build passed, `forge lint` passed (no issues), `forge build --no-verify` passed
- Note: initial `forge deploy -e production` timed out during pre-deploy lint; deploy was completed with `forge deploy -e production --no-verify` after validation had already passed.

## Production installation
- Site: `https://sheikh-ayyan.atlassian.net`
- Product: Jira
- Environment: production
- Installation status: Up-to-date (version 2)
- Requested/accepted scopes (manifest): `read:jira-work`, `write:jira-work`

## Judge installation link
Use this link to install ReadyForge on a Jira site (Jira admin required):

`https://developer.atlassian.com/console/install/07fe5eec-9d9d-4215-8ecb-15108efa14ae?signature=AYABeHeqKh7n5Hltds066i5OzsEAAAADAAd3Mta21zAEthcm46YXdzOmttczp1cy13ZXN0LTI6NzA5NTg3ODM1MjQzOmtleS83MDVlZDY3MC1mNTdjLTQxYjUtOWY5Yi1lM2YyZGNjMTQ2ZTcAuAECAQB4CxqLTo9l4lqXuFjNim1xJM%2Bp%2F3TVP9xHS2BrU5DRRucBd6TX7j%2BfeNuKzSA%2BT4dY4QAAAH4wfAYJKoZIhvcNAQcGoG8wbQIBADBoBgkqhkiG9w0BBwEwHgYJYIZIAWUDBAEuMBEEDCK6pC0FDeOegsM0ZQIBEIA7nLK6X%2B8HYv4HTwaG33QAn8rLg0bqGkWUStHagcReDbha1gUYr7gIf8F8wlj2KFS2X14kSpBi0eiIfi8AB2F3cy1rbXMAS2Fybjphd3M6a21zOmV1LXdlc3QtMTo3MDk1ODc4MzUyNDM6a2V5LzQ2MzBjZTZiLTAwYzMtNGRlMi04NzdiLTYyN2UyMDYwZTVjYwC4AQICAHi9bVMAkme4qVQX1fQHo6ePw3H40A7cGfz7yrmSfBWMXgHXEubTzoCVjm25sxVbjJ7jAAAAfjB8BgkqhkiG9w0BBwagbzBtAgEAMGgGCSqGSIb3DQEHATAeBglghkgBZQMEAS4wEQQMEuoTyJ1JqkQoAc1RAgEQgDtXdW3wA1E3TL%2FmvXVhofkH1m%2BnjimvTmqbY1PbKvoqMsAY3%2BeT4cQWVQ0OkfCquwBGRU8g8r%2FDMSEXjgAHYXdzLWttcwBLYXJuOmF3czprbXM6dXMtZWFzdC0xOjcwOTU4NzgzNTI0MzprZXkvNmMxMjBiYTAtNGNkNS00OTg1LWI4MmUtNDBhMDQ5NTJjYzU3ALgBAgIAeDYASx0XCjkny4iLV6vz%2BKtEGSGT6kdt0QRpkn6D%2FlVEAeC1xRqLcn88V44JIfUuNq4AAAB%2BMHwGCSqGSIb3DQEHBqBvMG0CAQAwaAYJKoZIhvcNAQcBMB4GCWCGSAFlAwQBLjARBAzp%2BqUB4QtfZ5n6iLYCARCAO0LCRrY8RZ%2FEBmzz3xe%2FJpoC%2BMf%2FpLbgknCs46dKN4259hH9om00WkBo9wyn04KjNrSir4sNCEKk4Yh8AgAAAAAMAAAQAAAAAAAAAAAAAAAAAP4aG1%2FnZmkiAf%2FoTzlHVVX%2F%2F%2F%2FAAAAAQAAAAAAAAAAAAAAAQAAADLsYP%2FeCuHiklaXs9qMZo2Pdp4udMVgLYuT2rlksl%2Be5KbQKcyRu%2FKaPRaAKcaNdmTUEDq5QfzyOHKJOw%2FTaUsJ%2FnE%3D&product=jira`

### Distribution settings (Developer Console)
- Distribution status: **Sharing with anyone** (installation link enabled)
- Install target: **Jira**
- Marketplace listing: **Not listed** (not published)
- App details set for sharing: Company/Department = "ReadyForge (Codegeist 2026)", Support contact = GitHub issues URL, Privacy policy = GitHub repo URL (minimal placeholder; replace with a proper policy if distribution continues beyond Codegeist).

## Judge setup instructions
1. Open the installation link above while signed in as a Jira site admin.
2. Select the target Jira site and review permissions.
3. Confirm installation (accept only the listed scopes: `read:jira-work`, `write:jira-work`).
4. Open any Jira issue on that site.
5. Open the **ReadyForge** issue panel.
6. Click **Run analysis**.
7. Review readiness label and rule results (R-001–R-009).
8. Click **Copy readiness report** (clipboard).
9. (Optional) Click **Post readiness comment** and confirm to post the report to Jira.

## Production live verification (2026-12-15)
Verified on `sheikh-ayyan.atlassian.net`, issue `KAN-2` (production install):
- Issue panel loaded in Jira issue view.
- Resolver status: **Resolver available** (`getHealth` path healthy).
- Issue data loaded (`getIssue`) for KAN-2.
- Readiness analysis ran (`analyzeIssue`) and displayed rule results R-001–R-009.
- Result observed: READY, 8/9 passed, 1 failed (R-009 info: missing labels/components).
- Copy readiness report: **Worked** (UI showed "Readiness report copied.").
- Post readiness comment: **Not re-posted** in this verification (button visible/enabled after analysis; comment posting was previously manually verified by owner).

## Limitations / disclosures
- Deterministic rule-based analysis only; **no AI/LLM** functionality.
- R-009 is informational.
- `write:jira-work` is broader than comment-only scope; ReadyForge uses it only for the explicit, confirmed "Post readiness comment" action.
- The app must be installed on an appropriate Jira site by a Jira admin.
- Distribution is via Forge installation link (not Marketplace). Link validity depends on Atlassian console distribution settings/signature.