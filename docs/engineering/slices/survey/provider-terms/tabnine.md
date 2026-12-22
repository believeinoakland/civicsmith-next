# Tabnine

Form: `FORM.md`, evidence only. Day read: 22 December 2026. Quotations are verbatim from the text of each page; line breaks and page markup are removed. The mark […] stands for text left out between the opening words of a list and the item quoted.

The terms of use, privacy policy and pricing addresses on www.tabnine.com lead to pages of tricentis.com, a host the session could not reach. This form rests on the product documentation alone; no contract was read.

**Kinds of account in the documents read:** Tabnine Enterprise (SaaS) and Tabnine Enterprise (private installation) are the plans the documentation describes; its service-account page also names a Business tier. Credentials: user sign-in, personal access token, service account key.

## A. Governing documents

| Document | URL | Date shown | How read |
|---|---|---|---|
| Docs: Tabnine Subscription Plans | https://docs.tabnine.com/main/welcome/readme/tabnine-subscription-plans.md | no date shown | full |
| Docs: Enterprise (SaaS) | https://docs.tabnine.com/main/welcome/readme/tabnine-subscription-plans/enterprise-saas.md | no date shown | full |
| Docs: Enterprise (private installation) | https://docs.tabnine.com/main/welcome/readme/tabnine-subscription-plans/enterprise-private-installation.md | no date shown | full |
| Docs: Privacy | https://docs.tabnine.com/main/welcome/readme/privacy.md | no date shown | full |
| Docs: Security | https://docs.tabnine.com/main/welcome/readme/security.md | no date shown | full |
| Docs: Personal Access Tokens | https://docs.tabnine.com/main/administering-tabnine/managing-your-team/settings/access-tokens.md | no date shown | full |
| Docs: Service Accounts and Token Limits | https://docs.tabnine.com/main/administering-tabnine/managing-your-team/user-management/service-accounts-and-token-limits.md | no date shown | full |
| Docs: Tabnine APIs | https://docs.tabnine.com/main/administering-tabnine/managing-your-team/tabnine-apis.md | no date shown | part (searched by keyword and the sections quoted) |
| Docs: Scripts and CI | https://docs.tabnine.com/main/getting-started/tabnine-plugin-for-opencode/scripts-and-ci.md | no date shown | full |
| Docs: Sign-in and Models | https://docs.tabnine.com/main/getting-started/tabnine-plugin-for-opencode/sign-in-and-models.md | no date shown | part (searched by keyword and the sections quoted) |
| Docs: Telemetry (Tabnine CLI) | https://docs.tabnine.com/main/getting-started/tabnine-cli/features/telemetry.md | no date shown | part (searched by keyword and the sections quoted) |
| Docs: Tabnine CLI GHA Trust Guidance | https://docs.tabnine.com/main/getting-started/tabnine-cli/git-integrations/github-actions/tabnine-cli-gha-trust-guidance.md | no date shown | part (searched by keyword and the sections quoted) |

- Contracts located by address and not read: Terms of Use (https://be.tricentis.com/media-assets/pdf/legal-tabnine-terms-of-use.pdf, reached from https://www.tabnine.com/terms-of-use/); Privacy Policy (https://be.tricentis.com/media-assets/pdf/legal-tabnine-privacy-policy.pdf, reached from https://www.tabnine.com/privacy-policy/); contracts page (https://www.tricentis.com/legal-information/contracts). Effective dates: not read.

## B. Credential

- **Applies to:** every account

  > Tabnine supports Personal Access Tokens (PATs) for non-interactive authentication for APIs, scripts and integrations that call Tabnine services.

  Docs: Personal Access Tokens, https://docs.tabnine.com/main/administering-tabnine/managing-your-team/settings/access-tokens.md, no date shown; read 22 December 2026. Covers: personal token.

- **Applies to:** every account

  > Personal Access Token generation is not admin-only. Any user with a Tabnine account can create PATs by navigating to `[TABNINE_URL]/app/settings/access-tokens`.

  Docs: Personal Access Tokens, https://docs.tabnine.com/main/administering-tabnine/managing-your-team/settings/access-tokens.md, no date shown; read 22 December 2026. Covers: who may make one.

- **Applies to:** every account

  > Next, type in the name or purpose of the token, then select an expiration date option from the dropdown menu.

  Docs: Personal Access Tokens, https://docs.tabnine.com/main/administering-tabnine/managing-your-team/settings/access-tokens.md, no date shown; read 22 December 2026. Covers: lifetime.

- **Applies to:** every account

  > ***Copy the token value*** and store it securely. Tabnine will not display it again.

  Docs: Personal Access Tokens, https://docs.tabnine.com/main/administering-tabnine/managing-your-team/settings/access-tokens.md, no date shown; read 22 December 2026. Covers: keeping the token.

- **Applies to:** service account

  > * **Org-scoped:** Each key is tied to a specific organization and account and cannot be used across orgs. * **Rotatable:** Admins can rotate keys at any time without deleting the Service Account * **Revocable:** Keys can be revoked immediately if compromised. * **Audited:** All key lifecycle events (creation, rotation, and revocation) are captured in the audit log.

  Docs: Service Accounts and Token Limits, https://docs.tabnine.com/main/administering-tabnine/managing-your-team/user-management/service-accounts-and-token-limits.md, no date shown; read 22 December 2026. Covers: properties of a service account key.

- **Applies to:** every account

  > All requests from client to server are protected by JWT with an expiration period of 1 hour.

  Docs: Security, https://docs.tabnine.com/main/welcome/readme/security.md, no date shown; read 22 December 2026. Covers: life of the token between client and server.

- **Applies to:** every account

  > Credentials are stored in opencode's native `auth.json` under the provider id `tabnine`

  Docs: Sign-in and Models, https://docs.tabnine.com/main/getting-started/tabnine-plugin-for-opencode/sign-in-and-models.md, no date shown; read 22 December 2026. Covers: where a sign-in is stored; the program is the Tabnine Plugin for OpenCode.

- **Applies to:** every account

  > You stay signed in until your session or PAT is revoked.

  Docs: Sign-in and Models, https://docs.tabnine.com/main/getting-started/tabnine-plugin-for-opencode/sign-in-and-models.md, no date shown; read 22 December 2026. Covers: life of a sign-in.

- Whether a token shows the plan: not addressed in: Personal Access Tokens, Service Accounts and Token Limits.

## C. Use through other software

- **Applies to:** every account

  > Use the same pattern for any internal Tabnine API endpoint (admin automation, reporting, or integration scripts).

  Docs: Personal Access Tokens, https://docs.tabnine.com/main/administering-tabnine/managing-your-team/settings/access-tokens.md, no date shown; read 22 December 2026. Covers: scripts and integrations calling the service.

- **Applies to:** every account

  > Run `tabnine` non-interactively in scripts, pipelines, and CI jobs.

  Docs: Scripts and CI, https://docs.tabnine.com/main/getting-started/tabnine-plugin-for-opencode/scripts-and-ci.md, no date shown; read 22 December 2026. Covers: the provider's program driven by other software and on servers.

- **Applies to:** every account

  > Create a Tabnine Personal Access Token (PAT), store it in your CI secret store, then expose it as the `TABNINE_TOKEN` environment variable.

  Docs: Scripts and CI, https://docs.tabnine.com/main/getting-started/tabnine-plugin-for-opencode/scripts-and-ci.md, no date shown; read 22 December 2026. Covers: a token on a CI server.

- **Applies to:** every account

  > Everything your organization governs in interactive sessions also governs `run` mode: agent guidelines, tool approvals, MCP governance, code-attribution checks, and quota and license limits all still apply.

  Docs: Scripts and CI, https://docs.tabnine.com/main/getting-started/tabnine-plugin-for-opencode/scripts-and-ci.md, no date shown; read 22 December 2026. Covers: the organization's rules in such runs.

## D. Who may use it

- **Applies to:** every account

  > Regular licensed user accounts are intended for human developer activity. To prevent account abuse, token sharing, and the use of personal accounts for large-scale automation, Tabnine applies a monthly fair-use limit of 1 billion tokens to each regular user.

  Docs: Service Accounts and Token Limits, https://docs.tabnine.com/main/administering-tabnine/managing-your-team/user-management/service-accounts-and-token-limits.md, no date shown; read 22 December 2026. Covers: who a user account is for; token sharing; monthly limit.

- **Applies to:** every account

  > **Regular Users** are human developers who interact with Tabnine through an IDE (VS Code, JetBrains, Eclipse, etc.).

  Docs: Service Accounts and Token Limits, https://docs.tabnine.com/main/administering-tabnine/managing-your-team/user-management/service-accounts-and-token-limits.md, no date shown; read 22 December 2026. Covers: definition of a regular user.

- **Applies to:** Enterprise (SaaS)

  > Tabnine Enterprise (SaaS) accounts can only be set up together with the Tabnine team.

  Docs: Enterprise (SaaS), https://docs.tabnine.com/main/welcome/readme/tabnine-subscription-plans/enterprise-saas.md, no date shown; read 22 December 2026. Covers: how an account is opened.

- End users of an application, volunteers or members of a group: not addressed in: Subscription Plans, Enterprise (SaaS), Service Accounts and Token Limits.

## E. Serving others

- Not addressed in: Subscription Plans, Enterprise (SaaS), Enterprise (private installation), Personal Access Tokens, Service Accounts and Token Limits. The Terms of Use were not read (see L).

## F. Automation

- **Applies to:** service account

  > Use a Service Account when you want Tabnine to power automated workflows such as: * CI/CD pipeline code reviews or test generation * Automated code refactoring or migration scripts * Background agent tasks that run outside of an IDE session * Any programmatic integration where a human is not directly interacting with Tabnine

  Docs: Service Accounts and Token Limits, https://docs.tabnine.com/main/administering-tabnine/managing-your-team/user-management/service-accounts-and-token-limits.md, no date shown; read 22 December 2026. Covers: uses of a service account.

- **Applies to:** every account

  > For automated workflows, use a Service Account rather than a regular user account. Service Accounts are dedicated non-human accounts designed for CI/CD, pull-request automation, bots, and other agent-based workflows. They have their own licenses and capacity tiers, allowing organizations to select the appropriate level of usage without consuming or blocking an individual developer’s account.

  Docs: Service Accounts and Token Limits, https://docs.tabnine.com/main/administering-tabnine/managing-your-team/user-management/service-accounts-and-token-limits.md, no date shown; read 22 December 2026. Covers: automation under a user account and a service account.

- **Applies to:** Business, Enterprise

  > | **Business** | 5 billion tokens/month per Service Account | | **Enterprise** | 50 billion tokens/month per Service Account |

  Docs: Service Accounts and Token Limits, https://docs.tabnine.com/main/administering-tabnine/managing-your-team/user-management/service-accounts-and-token-limits.md, no date shown; read 22 December 2026. Covers: limits by tier.

- **Applies to:** every account

  > When there's no UI, opencode automatically **rejects** any permission prompt. So if your organization sets a tool class, such as running commands or editing files, to ask-first, that tool can't complete in a script or CI run. This includes service accounts.

  Docs: Scripts and CI, https://docs.tabnine.com/main/getting-started/tabnine-plugin-for-opencode/scripts-and-ci.md, no date shown; read 22 December 2026. Covers: permissions in unattended runs.

## G. Use of the output and subject matter

- Not addressed in: Privacy, Security, Enterprise (SaaS), Service Accounts and Token Limits. The Terms of Use were not read (see L).

## H. Data

- **Applies to:** every account

  > Tabnine has a *no-train-no-retain* policy. This is in place regardless which model is being used.

  Docs: Privacy, https://docs.tabnine.com/main/welcome/readme/privacy.md, no date shown; read 22 December 2026. Covers: training and retention.

- **Applies to:** every account

  > **Tabnine doesn’t retain any user code beyond the immediate time frame** required for inferencing the model.

  Docs: Privacy, https://docs.tabnine.com/main/welcome/readme/privacy.md, no date shown; read 22 December 2026. Covers: retention of code.

- **Applies to:** Enterprise (SaaS)

  > * Tabnine doesn't train on your code (unless you specifically opt for a private custom model for your team).

  Docs: Enterprise (SaaS), https://docs.tabnine.com/main/welcome/readme/tabnine-subscription-plans/enterprise-saas.md, no date shown; read 22 December 2026. Covers: training, with its exception.

- **Applies to:** Enterprise (private installation)

  > In an air-gapped deployment, metrics can be sent to a Prometheus server and logs can be sent to your log aggregator. In a self-hosted deployment, the Tabnine cluster sends operational metrics and logs to Tabnine’s servers to allow improved support when required. **No code or PII data is ever sent to Tabnine’s servers**.

  Docs: Privacy, https://docs.tabnine.com/main/welcome/readme/privacy.md, no date shown; read 22 December 2026. Covers: what leaves a self-hosted installation.

- **Applies to:** every account

  > The Tabnine cluster sends operational metrics and logs (every 1 second) to Tabnine’s servers. Metrics and logs data are retained for a week.

  Docs: Privacy, https://docs.tabnine.com/main/welcome/readme/privacy.md, no date shown; read 22 December 2026. Covers: retention of metrics.

- **Applies to:** Enterprise (SaaS)

  > The Tabnine SaaS platform utilizes Amazon Web Services (AWS) and Google Cloud Platform (GCP) to host our cloud-based capabilities. AWS’s main datacenter is located in North Virginia on the East Coast, GCP’s main datacenter is located in Council Bluffs, Iowa, North America, and Heroku’s main datacenter is located in Virginia, United States.

  Docs: Security, https://docs.tabnine.com/main/welcome/readme/security.md, no date shown; read 22 December 2026. Covers: location.

- Governing law and sub-processor list: not addressed in: Privacy, Security. The Privacy Policy and Terms of Use were not read (see L).

## I. Registration or approval

- **Applies to:** Enterprise (SaaS)

  > Tabnine Enterprise (SaaS) accounts can only be set up together with the Tabnine team.

  Docs: Enterprise (SaaS), https://docs.tabnine.com/main/welcome/readme/tabnine-subscription-plans/enterprise-saas.md, no date shown; read 22 December 2026. Covers: opening an account.

- **Applies to:** service account

  > After purchasing the required Service Account license, an administrator can create and manage the account from the User Management page.

  Docs: Service Accounts and Token Limits, https://docs.tabnine.com/main/administering-tabnine/managing-your-team/user-management/service-accounts-and-token-limits.md, no date shown; read 22 December 2026. Covers: a licence is needed for a service account.

- Registration of a client id: not addressed in: Personal Access Tokens, Scripts and CI, Sign-in and Models (part).

## J. Enforcement

- **Applies to:** every account

  > When a regular user reaches the monthly fair-use limit, Tabnine blocks additional model interactions for that user until the limit resets.

  Docs: Service Accounts and Token Limits, https://docs.tabnine.com/main/administering-tabnine/managing-your-team/user-management/service-accounts-and-token-limits.md, no date shown; read 22 December 2026. Covers: the limit and its effect.

- Suspension or termination of an account and notice: not addressed in: Service Accounts and Token Limits, Security. The Terms of Use were not read (see L).

## K. Openings

- Free tier, credits, nonprofit, open-source or research programme: not addressed in: Subscription Plans, Enterprise (SaaS), Enterprise (private installation).

## L. Documents not read, and why

- Terms of Use, Privacy Policy, pricing and contracts pages: www.tabnine.com sends each address to tricentis.com or be.tricentis.com; those hosts were refused by this session's network settings, not by the provider. Trust Center (trust.tabnine.com) and https://www.tabnine.com/code-privacy: not opened. Other documentation pages in the index: not opened.

