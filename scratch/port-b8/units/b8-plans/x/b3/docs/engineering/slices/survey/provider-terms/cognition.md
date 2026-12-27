# Cognition (Devin, Devin Desktop formerly Windsurf)

Form: `FORM.md`, evidence only. Day read: 22 December 2026. Quotations are verbatim from the text of each page; line breaks and page markup are removed. The mark […] stands for text left out between the opening words of a list and the item quoted.

**Kinds of account in the documents read:** Free; Pro and Max (individual); Teams; Enterprise (order form); API access by personal access token or service user key within those accounts.

## A. Governing documents

| Document | URL | Date shown | How read |
|---|---|---|---|
| Platform Terms of Service | https://cognition.com/legal/platform-terms-of-service | last updated November 16, 2026 | full |
| Enterprise Terms of Service (Master Services Agreement) | https://cognition.com/legal/enterprise-terms-of-service | last updated June 8, 2026 | full |
| Acceptable Use Policy | https://cognition.com/legal/acceptable-use-policy | last updated June 30, 2026 | full |
| Privacy Policy | https://cognition.com/legal/privacy-policy | last updated October 26, 2026 | full |
| App Developer Terms | https://cognition.com/legal/app-terms | last updated November 13, 2026 | full |
| Docs: Authentication | https://docs.devin.ai/api-reference/authentication.md | no date shown | full |
| Docs: Personal Access Tokens | https://docs.devin.ai/api-reference/personal-access-tokens.md | no date shown | full |
| Docs: Devin Auth (CLI) | https://docs.devin.ai/cli/enterprise/devin-auth.md | no date shown | part (searched by keyword and the sections quoted) |
| Docs: CLI Commands & Flags | https://docs.devin.ai/cli/reference/commands.md | no date shown | part (searched by keyword and the sections quoted) |
| Docs: Plans and Usage | https://docs.devin.ai/desktop/accounts/usage.md | no date shown | full |
| Docs: Billing | https://docs.devin.ai/admin/billing.md | no date shown | full |
| Docs index | https://docs.devin.ai/llms.txt | no date shown | part (searched by keyword and the sections quoted) |
| Data Processing Addendum | https://cognition.com/legal/data-processing-statement | last updated November 12, 2026 | full |
| Cognition Security | https://cognition.com/legal/security | last updated June 11, 2026 | full |
| Service Level Agreement | https://cognition.com/legal/service-level-agreement | last updated February 25, 2026 | full |
| Devin Security Supported Regions | https://cognition.com/legal/devin-security-supported-regions | last updated October 25, 2026 | full |
| Website Terms of Use | https://cognition.com/legal/website-terms-of-use | last updated May 13, 2024 | full |
| Privacy Choices | https://cognition.com/privacy-choices | undated page | full |
| Pricing page | https://devin.ai/pricing | undated page | full |
| Devin for Startups | https://devin.ai/startups | undated page | full |
| Devin community | https://devin.ai/community | undated page | full |
| Trust Center | https://trust.cognition.ai/ | undated page | full (public page) |
| Docs: Devin Self-Serve Plans | https://docs.devin.ai/admin/billing/self-serve.md | no date shown | full |

- **Applies to:** Free, Pro, Max, Teams

  > These Terms and the Privacy Policy form a single binding agreement between you and Cognition (the “Agreement”).

  Platform Terms of Service, https://cognition.com/legal/platform-terms-of-service, last updated November 16, 2026; read 22 December 2026. Covers: the documents that form the agreement.

- **Applies to:** former Windsurf users

  > For users who have formerly enrolled for use of Devin Desktop (fka Windsurf) under Exafunction, Inc., the terms “Cognition,” “we,” “us,” or “our” refer to Exafunction, Inc, and not Cognition AI, Inc., unless otherwise assigned pursuant to the terms hereof.

  Platform Terms of Service, https://cognition.com/legal/platform-terms-of-service, last updated November 16, 2026; read 22 December 2026. Covers: who the contracting company is.

- **Applies to:** Enterprise

  > In the event of any conflict between the Terms, the Order Form, the AUP or any exhibit hereto, the documents will control in the following order: (i) the Order Form, (ii) any exhibit to these Terms or an Order Form, (iii) the AUP, and (iv) the Terms.

  Enterprise Terms of Service (Master Services Agreement), https://cognition.com/legal/enterprise-terms-of-service, last updated June 8, 2026; read 22 December 2026. Covers: order of the documents for Enterprise.

- **Applies to:** every account

  > Use of third-party models may be subject to the Acceptable Use Policies of the respective third parties (including supported countries of such providers).

  Acceptable Use Policy, https://cognition.com/legal/acceptable-use-policy, last updated June 30, 2026; read 22 December 2026. Covers: model providers' policies.

- **Applies to:** Free, Pro, Max, Teams

  > Your use of the Services is subject to Cognition's Acceptable Use Policy (“AUP”), available at cognition.ai/aup or such other URL as Cognition may designate.

  Platform Terms of Service, https://cognition.com/legal/platform-terms-of-service, last updated November 16, 2026; read 22 December 2026. Covers: the usage policy as part of the terms.

- **Applies to:** accounts under a contract that names it

  > is hereby incorporated into the Agreement. To the extent there is a conflict between the Agreement and this DPA, this DPA takes precedence unless the Agreement expressly overrides particular terms of this DPA.

  Data Processing Addendum, https://cognition.com/legal/data-processing-statement, last updated November 12, 2026; read 22 December 2026. Covers: standing of the data processing addendum.

## B. Credential

- **Applies to:** API

  > | **Service User** (non-human) | Service User API Key | For automated integrations and CI/CD pipelines | | **User** (human) | Personal Access Token (PAT) | For human programmatic access under your own identity |

  Docs: Authentication, https://docs.devin.ai/api-reference/authentication.md, no date shown; read 22 December 2026. Covers: two kinds of token.

- **Applies to:** API

  > All API credentials use the `cog_` prefix format.

  Docs: Authentication, https://docs.devin.ai/api-reference/authentication.md, no date shown; read 22 December 2026. Covers: the prefix is the same for both kinds.

- **Applies to:** API, service user

  > **Choose an expiration** — it defaults to 30 days; the other options are 7 days, 90 days, and, where your account allows it, Never 4. **Copy the API key** — the key starts with `cog_` and is shown only once, right after provisioning

  Docs: Authentication, https://docs.devin.ai/api-reference/authentication.md, no date shown; read 22 December 2026. Covers: lifetime and making of a service user key.

- **Applies to:** Teams, Enterprise

  > When PATs are enabled for an enterprise, every PAT **must have an expiration date**, capped by the policy's maximum lifetime (**365 days** by default; admins can configure a shorter cap). Non-enterprise (Teams) accounts may create non-expiring PATs.

  Docs: Personal Access Tokens, https://docs.devin.ai/api-reference/personal-access-tokens.md, no date shown; read 22 December 2026. Covers: lifetime of a personal token by kind of account.

- **Applies to:** every account with API access

  > * Treat PATs with the same care as passwords — they provide full access to your account * Store PATs in environment variables or secret managers, never in source code

  Docs: Personal Access Tokens, https://docs.devin.ai/api-reference/personal-access-tokens.md, no date shown; read 22 December 2026. Covers: where a personal token may be kept.

- **Applies to:** CLI sign-in

  > After `devin auth login`, Devin CLI stores your API token in `credentials.toml`. By default, this token is persistent and does not expire. You can copy the credentials file between your own machines to reuse the same authentication, but treat it as sensitive: anyone with this file can authenticate as you. Do not share it or commit it to source control.

  Docs: Devin Auth (CLI), https://docs.devin.ai/cli/enterprise/devin-auth.md, no date shown; read 22 December 2026. Covers: lifetime, copying and sharing of the CLI token.

- **Applies to:** every account

  > You may not provide any other user access to your account or account credentials, attempt to circumvent our security measures or otherwise interfere with the Services.

  Acceptable Use Policy, https://cognition.com/legal/acceptable-use-policy, last updated June 30, 2026; read 22 December 2026. Covers: who may hold the credential.

- **Applies to:** Free, Pro, Max, Teams

  > You are solely responsible for maintaining the confidentiality of your account and password, and you accept responsibility for all activities that occur under your account.

  Platform Terms of Service, https://cognition.com/legal/platform-terms-of-service, last updated November 16, 2026; read 22 December 2026. Covers: keeping the password.

**Enterprise, CLI sign-in**

> “Devin authentication for Devin CLI is available to **Devin Enterprise** customers. Contact your account executive if you have questions about authentication, billing, or access.”

— Docs: Devin Auth (CLI), https://docs.devin.ai/cli/enterprise/devin-auth.md, undated page, read 22 December 2026.

**CLI**

> “The ACP server reads credentials from `WINDSURF_API_KEY` if set, otherwise from the credentials stored by `devin auth login`. It can also accept credentials at runtime via the ACP `authenticate` request.”

— Docs: CLI Commands & Flags, https://docs.devin.ai/cli/reference/commands.md, undated page, read 22 December 2026.

**CLI sign-in**

> “`--force-manual-token-flow` — Skip browser-based auth and manually paste a token (useful for remote/SSH sessions)”

— Docs: CLI Commands & Flags, https://docs.devin.ai/cli/reference/commands.md, undated page, read 22 December 2026.

**API**

> “| **Lifecycle** | Tied to you. Revoked automatically if you leave the account | Not tied to any person, so it survives team changes | | **Best for** | Personal scripts, local tooling, the Devin CLI and desktop apps | CI/CD, production integrations, shared automation | […] Rule of thumb: if the integration should keep working after you leave the team or change roles, use a service user. If it should do exactly what you can do, as you, use a PAT.”

— Docs: Authentication, https://docs.devin.ai/api-reference/authentication.md, undated page, read 22 December 2026.

**API**

> “Never share API keys in publicly accessible areas such as GitHub repositories, client-side code, or logs. […] **Store keys securely**: Use environment variables or secret management systems”

— Docs: Authentication, https://docs.devin.ai/api-reference/authentication.md, undated page, read 22 December 2026.

**API, personal access token**

> “To create, rotate, or revoke PATs you need **Manage API keys** in the organization whose settings you are viewing, or **Manage account API keys** at the account level. This permission controls who can manage tokens; it does not change what a token can do.”

— Docs: Personal Access Tokens, https://docs.devin.ai/api-reference/personal-access-tokens.md, undated page, read 22 December 2026.
## C. Use through other software

- **Applies to:** every account with API access

  > PATs are also accepted by real-time endpoints such as the [ACP WebSocket API](https://docs.devin.ai/api-reference/acp.md) (`/acp/live`), so custom ACP clients, the Devin CLI, and desktop clients can authenticate with a PAT.

  Docs: Personal Access Tokens, https://docs.devin.ai/api-reference/personal-access-tokens.md, no date shown; read 22 December 2026. Covers: other clients using a personal token.

- **Applies to:** every account with API access

  > * **Personal scripts and tooling** — automate your own workflows without a shared service user * **Local development** — test API integrations using your own account * **Short-lived automation** — one-off scripts that should be attributed to you

  Docs: Personal Access Tokens, https://docs.devin.ai/api-reference/personal-access-tokens.md, no date shown; read 22 December 2026. Covers: uses named for a personal token.

- **Applies to:** CLI

  > Print response and exit (non-interactive mode). Optionally accepts an inline prompt.

  Docs: CLI Commands & Flags, https://docs.devin.ai/cli/reference/commands.md, no date shown; read 22 December 2026. Covers: the provider's program driven by other software (`--print`).

- **Applies to:** API

  > | **Service User** (non-human) | Service User API Key | For automated integrations and CI/CD pipelines |

  Docs: Authentication, https://docs.devin.ai/api-reference/authentication.md, no date shown; read 22 December 2026. Covers: a program on a server.

- **Applies to:** every account

  > Users must respect the intellectual property rights of our company and refrain from reverse-engineering or reproducing the Services or crawling, scraping or harvesting data from our services, unless otherwise permitted by applicable law.

  Acceptable Use Policy, https://cognition.com/legal/acceptable-use-policy, last updated June 30, 2026; read 22 December 2026. Covers: extraction from the service.

- **Applies to:** Free, Pro, Max, Teams

  > Certain features and functionalities within the Services may allow Customer or your Authorized Users to interface or interact with, access, or use compatible third-party services, products, software, technology, integration, content, or add-ons not licensed or provided by Licensor that Customer elects to integrate or enable for use with the Services (e.g., IDEs, IDE Plugins not provided by Licensor, GitHub, Web Search, MCP Servers, APIs, payment gateways, payment services) (collectively “Customer Integrations”).

  Platform Terms of Service, https://cognition.com/legal/platform-terms-of-service, last updated November 16, 2026; read 22 December 2026. Covers: third-party software connected to the service.

- **Applies to:** app developers

  > Your API, App, and App Responses must not: […] (i) request, collect, or store Users’ Cognition account credentials;

  App Developer Terms, https://cognition.com/legal/app-terms, last updated November 13, 2026; read 22 December 2026. Covers: apps and a user's credentials.

**Pro, Max, Teams**

> “A daily and weekly usage quota that covers Devin sessions, Devin CLI, and Devin Desktop […] Every member gets the same access to Devin cloud sessions, Devin CLI, and Devin Desktop.”

— Docs: Devin Self-Serve Plans, https://docs.devin.ai/admin/billing/self-serve.md, undated page, read 22 December 2026.

**CLI**

> “Run Devin as an Agent Client Protocol (ACP) server over stdio. This subcommand is intended to be invoked by an ACP-aware editor or IDE (such as Windsurf or Zed) as a subprocess — it speaks JSON-RPC over stdin/stdout and is not meant to be run interactively.”

— Docs: CLI Commands & Flags, https://docs.devin.ai/cli/reference/commands.md, undated page, read 22 December 2026.

**Enterprise**

> “Customer may not use the Services for any purposes beyond the scope of the access granted in this Agreement.”

— Enterprise Terms of Service (Master Services Agreement), https://cognition.com/legal/enterprise-terms-of-service, last updated June 8, 2026, read 22 December 2026.

**Free, Pro, Max, Teams**

> “Use of Customer Integrations is subject to Customer's agreement with the relevant provider and any additional terms applicable to Customer's use of the Customer Integration. […] By enabling a Customer Integration to interact with the Services, Customer permits the Services to exchange Customer Data with such Customer Integrations.”

— Platform Terms of Service, https://cognition.com/legal/platform-terms-of-service, last updated November 16, 2026, read 22 December 2026.
## D. Who may use it

- **Applies to:** Free, Pro, Max, Teams

  > Authorized User means your employees, consultants, and agents (i) who are expressly authorized by you to access and use the Services under and in accordance with the rights granted to you pursuant to this Agreement; and (ii) for whom access to the Services has been purchased.

  Platform Terms of Service, https://cognition.com/legal/platform-terms-of-service, last updated November 16, 2026; read 22 December 2026. Covers: who may use an account.

- **Applies to:** Free, Pro, Max, Teams

  > Subject to your compliance with the terms and conditions of this Agreement, Cognition hereby grants you a non-exclusive, non-sublicensable, non-transferable right to access and use the Services and Documentation for your internal business purposes only, solely for use by you and your Authorized Users during the Term.

  Platform Terms of Service, https://cognition.com/legal/platform-terms-of-service, last updated November 16, 2026; read 22 December 2026. Covers: purpose and users.

- **Applies to:** every account

  > Access to our Services is restricted to authorized users who have registered and agreed to our Terms (or the terms agreed by your organization), and users must not provide other users with access to their account or their account credentials.

  Acceptable Use Policy, https://cognition.com/legal/acceptable-use-policy, last updated June 30, 2026; read 22 December 2026. Covers: sharing.

- **Applies to:** Free, Pro, Max, Teams

  > You must be at least 13 years old to use the Services.

  Platform Terms of Service, https://cognition.com/legal/platform-terms-of-service, last updated November 16, 2026; read 22 December 2026. Covers: age, in the terms.

- **Applies to:** every account

  > Users must be at least 18 years old in order to access the Services.

  Privacy Policy, https://cognition.com/legal/privacy-policy, last updated October 26, 2026; read 22 December 2026. Covers: age, in the Privacy Policy.

- Volunteers or members of a group: not addressed in: Platform Terms of Service, Enterprise Terms of Service, Acceptable Use Policy, Pricing page, Docs: Devin Self-Serve Plans.

- **Applies to:** Pro, Max; Teams

  > The **Pro** and **Max** plans are individual plans. They cannot be shared across multiple users. If you want multiple people to use Devin under a single subscription, you need the **Teams** plan.

  Docs: Devin Self-Serve Plans, https://docs.devin.ai/admin/billing/self-serve.md, no date shown; read 22 December 2026. Covers: one person or several, by plan.

- **Applies to:** Teams

  > Teams is a flat $80/month for up to 100 members, with no per-seat price.

  Pricing page, https://devin.ai/pricing, undated page; read 22 December 2026. Covers: several people in one account.

**Enterprise**

> “Authorized User: means Customer's employees, consultants, and agents (i) who are expressly authorized by Customer to access and use the Services under and in accordance with the rights granted to Customer pursuant to this Agreement; and (ii) for whom access to the Services has been purchased.”

— Enterprise Terms of Service (Master Services Agreement), https://cognition.com/legal/enterprise-terms-of-service, last updated June 8, 2026, read 22 December 2026.

**Enterprise**

> “2.1 Rights Granted: Subject to Customer's compliance with the terms and conditions of this Agreement, Licensor hereby grants Customer a non-exclusive, non-sublicensable, non-transferable right to access and use the Services for its internal business purposes only, solely for use by Customer and its Authorized Users during the Term.”

— Enterprise Terms of Service (Master Services Agreement), https://cognition.com/legal/enterprise-terms-of-service, last updated June 8, 2026, read 22 December 2026.

**individual users in their personal capacity**

> “This Section 13 applies only to individual users signing up directly to the Service in their personal capacity.”

— Platform Terms of Service, https://cognition.com/legal/platform-terms-of-service, last updated November 16, 2026, read 22 December 2026.
## E. Serving others

- **Applies to:** Free, Pro, Max, Teams

  > You may not, at any time, directly or indirectly, and must ensure that your Authorized Users do not: […] (iv) make the Services or Documentation available to anyone other than Authorized Users (collectively, “Use Restrictions”).

  Platform Terms of Service, https://cognition.com/legal/platform-terms-of-service, last updated November 16, 2026; read 22 December 2026. Covers: third parties; listed among what the customer may not do.

- **Applies to:** Enterprise

  > Customer may not, at any time, directly or indirectly, and must ensure that Customer's Authorized Users do not: […] (iv) make the Services available to anyone other than Authorized Users;

  Enterprise Terms of Service (Master Services Agreement), https://cognition.com/legal/enterprise-terms-of-service, last updated June 8, 2026; read 22 December 2026. Covers: third parties; listed among what the customer may not do.

- **Applies to:** every account

  > Users must not reproduce, duplicate, copy, sell, or resell any portion of our Services.

  Acceptable Use Policy, https://cognition.com/legal/acceptable-use-policy, last updated June 30, 2026; read 22 December 2026. Covers: resale.

- **Applies to:** app developers

  > These Terms govern Apps that can connect to your API or to another service that exposes an API, including via an MCP server (collectively, “API”) or enable third-party experiences on our services (“Services”) for Users (defined below).

  App Developer Terms, https://cognition.com/legal/app-terms, last updated November 13, 2026; read 22 December 2026. Covers: apps offered inside the provider's marketplace.

- **Applies to:** API

  > To create sessions **on behalf of a specific user**, pass the `create_as_user_id` parameter when creating a session. The session will appear in that user's session list and count toward their usage.

  Docs: Authentication, https://docs.devin.ai/api-reference/authentication.md, no date shown; read 22 December 2026. Covers: acting for a user of the same organization.

- **Applies to:** Free, Pro, Max, Teams

  > You may not, at any time, directly or indirectly, and must ensure that your Authorized Users do not: […] (iii) use the Services to create or develop any competing products or services, including to train competing artificial intelligence models except as expressly approved by Cognition in writing;

  Platform Terms of Service, https://cognition.com/legal/platform-terms-of-service, last updated November 16, 2026; read 22 December 2026. Covers: competing products; listed among what the customer may not do.

- **Applies to:** app developers

  > you do so as an independent developer using Cognition’s Services as a platform, and not as a Cognition customer.

  App Developer Terms, https://cognition.com/legal/app-terms, last updated November 13, 2026; read 22 December 2026. Covers: standing of an app developer.

**Free, Pro, Max, Teams**

> “(i) copy, reproduce, modify, translate, or create derivative works of the Services or Documentation, in whole or in part;”

— Platform Terms of Service, https://cognition.com/legal/platform-terms-of-service, last updated November 16, 2026, read 22 December 2026.

**every account**

> “Users may not use the Services as a part of any effort to compete with us or build a competitive product.”

— Acceptable Use Policy, https://cognition.com/legal/acceptable-use-policy, last updated June 30, 2026, read 22 December 2026.
## F. Automation

- **Applies to:** every account

  > Our Services may take autonomous actions on your behalf, including writing and executing code, interacting with third-party systems, and making changes to your infrastructure. When using agentic features of the Services, the following additional requirements apply: You are responsible for all actions taken by the Services on your behalf or at your direction, including actions taken in third-party systems, and must ensure such actions comply with applicable laws and this AUP.

  Acceptable Use Policy, https://cognition.com/legal/acceptable-use-policy, last updated June 30, 2026; read 22 December 2026. Covers: agents and who answers for them.

- **Applies to:** every account

  > You must not direct or configure the Services to take irreversible actions in production environments without implementing appropriate human oversight, review, and confirmation mechanisms.

  Acceptable Use Policy, https://cognition.com/legal/acceptable-use-policy, last updated June 30, 2026; read 22 December 2026. Covers: human oversight.

- **Applies to:** every account

  > You must not use the Services to autonomously interact with systems or services in a manner that violates the terms of service or acceptable use policies of those systems or services.

  Acceptable Use Policy, https://cognition.com/legal/acceptable-use-policy, last updated June 30, 2026; read 22 December 2026. Covers: other systems' terms.

- **Applies to:** API

  > For production integrations, CI/CD pipelines, and shared automation, use [service user API keys](https://docs.devin.ai/api-reference/authentication.md#service-users-recommended-for-automation) instead.

  Docs: Personal Access Tokens, https://docs.devin.ai/api-reference/personal-access-tokens.md, no date shown; read 22 December 2026. Covers: which key for automation.

- **Applies to:** self-serve plans

  > [Automations](https://docs.devin.ai/product-guides/automations.md) and [Devin Review](https://docs.devin.ai/work-with-devin/devin-review.md) are available on self-serve plans.

  Docs: Devin Self-Serve Plans, https://docs.devin.ai/admin/billing/self-serve.md, no date shown; read 22 December 2026. Covers: automations by plan.

- **Applies to:** self-serve plans

  > If you run out of credits, Automations stop running and Devin Review switches to its diff viewer.

  Docs: Devin Self-Serve Plans, https://docs.devin.ai/admin/billing/self-serve.md, no date shown; read 22 December 2026. Covers: automations when credits end.

**CLI**

> “Non-interactive `--print` mode cannot show the workspace trust prompt, so it fails in an untrusted directory. Pass `--respect-workspace-trust false` to skip the check in scripts and CI.”

— Docs: CLI Commands & Flags, https://docs.devin.ai/cli/reference/commands.md, undated page, read 22 December 2026.

**API, service user**

> “Service users are non-human accounts designed for API integrations. They can be assigned specific permissions via RBAC and added to organizations independently of human users.”

— Docs: Authentication, https://docs.devin.ai/api-reference/authentication.md, undated page, read 22 December 2026.

**API**

> “**Use service users for automation**: Prefer service users over personal keys for production”

— Docs: Authentication, https://docs.devin.ai/api-reference/authentication.md, undated page, read 22 December 2026.

**API, personal access token**

> “Prefer service user API keys for any shared or production automation”

— Docs: Personal Access Tokens, https://docs.devin.ai/api-reference/personal-access-tokens.md, undated page, read 22 December 2026.

**every account**

> “Users must adhere to any usage limits specified in their subscription or licensing agreement.”

— Acceptable Use Policy, https://cognition.com/legal/acceptable-use-policy, last updated June 30, 2026, read 22 December 2026.
## G. Use of the output and subject matter

- **Applies to:** every account

  > Don't repurpose or distribute output from our Services to harm others – don't use the Services or share output from our Services to defraud, scam, spam, mislead, bully, harass, exploit, defame, discriminate based on protected attributes, promote violence, hatred or the suffering of others or to sexualize children.

  Acceptable Use Policy, https://cognition.com/legal/acceptable-use-policy, last updated June 30, 2026; read 22 December 2026. Covers: harm to others.

- **Applies to:** every account

  > We do not allow content or activity on our Services that: […] Is defamatory, fraudulent, or libelous, or promotes such content or activity

  Acceptable Use Policy, https://cognition.com/legal/acceptable-use-policy, last updated June 30, 2026; read 22 December 2026. Covers: content not allowed.

- **Applies to:** every account

  > We do not allow content or activity on our Services that: […] Is intentionally deceptive, false, misleading or inaccurate

  Acceptable Use Policy, https://cognition.com/legal/acceptable-use-policy, last updated June 30, 2026; read 22 December 2026. Covers: content not allowed.

- **Applies to:** every account

  > We do not allow content or activity on our Services that: […] Threatens or undermines democratic processes or institutions

  Acceptable Use Policy, https://cognition.com/legal/acceptable-use-policy, last updated June 30, 2026; read 22 December 2026. Covers: content or activity not allowed.

- **Applies to:** every account

  > Users must not use our Services to collect, store, share or otherwise process personal data without consent. Users are prohibited from generating content that violates the privacy of any person or third party, such as by posting another person's personal information without consent. Users must not use our Services to facilitate spyware, communications surveillance, or unauthorized monitoring of individuals.

  Acceptable Use Policy, https://cognition.com/legal/acceptable-use-policy, last updated June 30, 2026; read 22 December 2026. Covers: personal data, privacy, surveillance.

- **Applies to:** every account

  > Users must not use the Services as the sole basis for decisions that would materially affect an individual, including decisions that would have legal, financial, employment, housing, insurance, educational, or similarly significant effects on any person.

  Acceptable Use Policy, https://cognition.com/legal/acceptable-use-policy, last updated June 30, 2026; read 22 December 2026. Covers: decisions that affect people.

- **Applies to:** every account

  > You will not prompt the Service with, or otherwise upload data, that falls within the following categories (“Prohibited Data”): […] Contains restricted or sensitive personal data, such as biometric identifiers, government-issued identifiers (including SSN, TIN, or passport numbers), payment card data or credit card numbers, bank account numbers, or data constituting a special category under applicable privacy law.

  Acceptable Use Policy, https://cognition.com/legal/acceptable-use-policy, last updated June 30, 2026; read 22 December 2026. Covers: data that may not be uploaded.

- **Applies to:** every account

  > Notwithstanding the above, certain categories of Prohibited Data may be permissible where Cognition has entered into a separate written agreement with you expressly authorizing such use and establishing applicable safeguards.

  Acceptable Use Policy, https://cognition.com/legal/acceptable-use-policy, last updated June 30, 2026; read 22 December 2026. Covers: exemption by separate written agreement.

- **Applies to:** every account

  > We do not allow users to: […] Impersonate others or misrepresent themselves, including to represent that the output from our Services is human-generated.

  Acceptable Use Policy, https://cognition.com/legal/acceptable-use-policy, last updated June 30, 2026; read 22 December 2026. Covers: labelling of the output; listed among what users may not do.

- **Applies to:** Free, Pro, Max, Teams

  > Cognition assigns to you all right, title, and interest in Output.

  Platform Terms of Service, https://cognition.com/legal/platform-terms-of-service, last updated November 16, 2026; read 22 December 2026. Covers: who owns the output.

- **Applies to:** Enterprise

  > Customer may not, at any time, directly or indirectly, and must ensure that Customer's Authorized Users do not: […] (v) publicly publish benchmarks or performance information about the Services;

  Enterprise Terms of Service (Master Services Agreement), https://cognition.com/legal/enterprise-terms-of-service, last updated June 8, 2026; read 22 December 2026. Covers: publication about the service; listed among what the customer may not do.

- Public officials, public records, journalism, research or public-interest work, lobbying: not addressed in: Platform Terms of Service, Enterprise Terms of Service, Acceptable Use Policy.

- **Applies to:** Free, Pro, Max, Teams

  > If you use the Services to process personal data, you must obtain necessary consents for processing of personal data by the Services and process such personal data in accordance with applicable data protection laws. If processing “personal data” or “personal information” as defined under applicable data protection laws, Cognition's Data Processing Addendum posted at cognition.ai/dpa shall apply. You agree not to process any medical information or sensitive personal data such as social security numbers, birth dates, passport information, bank account, and credit card numbers in using the Services.

  Platform Terms of Service, https://cognition.com/legal/platform-terms-of-service, last updated November 16, 2026; read 22 December 2026. Covers: personal data.

- **Applies to:** Free, Pro, Max, Teams

  > It is your responsibility to evaluate whether Output is appropriate for your use case (including where human review is appropriate) before any use or sharing of any Output.

  Platform Terms of Service, https://cognition.com/legal/platform-terms-of-service, last updated November 16, 2026; read 22 December 2026. Covers: review of the output.

- **Applies to:** app developers

  > Your API, App, and App Responses must not: […] (b) interact with Users in a manner that is deceptive, false, misleading, or harassing;

  App Developer Terms, https://cognition.com/legal/app-terms, last updated November 13, 2026; read 22 December 2026. Covers: conduct of an app.

**every account**

> “You must comply with applicable laws – any use of our Services must comply with the law; it cannot infringe on anyone's intellectual property, promote or engage in illegal activity, compromise the privacy or publicity rights of others, or engage in regulated activity without complying with applicable regulations.”

— Acceptable Use Policy, https://cognition.com/legal/acceptable-use-policy, last updated June 30, 2026, read 22 December 2026.

**every account**

> “Users must respect confidentiality agreements and not disclose any sensitive information.”

— Acceptable Use Policy, https://cognition.com/legal/acceptable-use-policy, last updated June 30, 2026, read 22 December 2026.

**every account**

> “Harasses or harms others, including our employees and other users […] Knowingly create or distribute content that is materially false or misleading and likely to cause harm.”

— Acceptable Use Policy, https://cognition.com/legal/acceptable-use-policy, last updated June 30, 2026, read 22 December 2026.

**every account**

> “Use our Services to send unsolicited or unauthorized messages, advertisements, or spam, or engage in phishing or social engineering attacks.”

— Acceptable Use Policy, https://cognition.com/legal/acceptable-use-policy, last updated June 30, 2026, read 22 December 2026.

**Enterprise**

> “Customer represents and warrants that all Customer Data has been collected and disclosed to Licensor in compliance with applicable law, including with respect to any obligation to provide notice to and/or obtain consent from Authorized Users and other individuals, and that Customer has and will continue to make any necessary filings with data protection authorities, and comply with any request made under laws applicable to Customer from Authorized Users or authorities to access, rectify, delete or otherwise in relation to Customer Data.”

— Enterprise Terms of Service (Master Services Agreement), https://cognition.com/legal/enterprise-terms-of-service, last updated June 8, 2026, read 22 December 2026.

**Enterprise**

> “Customer further agrees not to share with Licensor or submit to the Services any other categories of sensitive personal data such as social security numbers, birth dates, passport information, bank account, and credit card numbers. […] Notwithstanding the above, certain categories of personal data processing may be permissible where Licensor has entered into a separate written agreement with Customer expressly authorizing such use and establishing applicable safeguards.”

— Enterprise Terms of Service (Master Services Agreement), https://cognition.com/legal/enterprise-terms-of-service, last updated June 8, 2026, read 22 December 2026.

**Free, Pro, Max, Teams**

> “You hereby represent and warrant that: (i) you have all necessary rights to grant Cognition the license set forth in this section, and to allow Cognition to exercise its rights under such license without infringement of the rights of any third party, including privacy rights; and (ii) Cognition's receipt and processing of Customer Data in accordance with this Agreement does not and will not violate any applicable laws or regulations.”

— Platform Terms of Service, https://cognition.com/legal/platform-terms-of-service, last updated November 16, 2026, read 22 December 2026.

**Free, Pro, Max, Teams**

> “Such Output is provided as a non-exhaustive aid only and is not a substitute for your own review, testing, audit, or other independent verification.”

— Platform Terms of Service, https://cognition.com/legal/platform-terms-of-service, last updated November 16, 2026, read 22 December 2026.

**accounts under the addendum**

> “Customer represents that it does not intend to submit sensitive or special category personal data through the Services.”

— Data Processing Addendum, https://cognition.com/legal/data-processing-statement, last updated November 12, 2026, read 22 December 2026.
## H. Data

- **Applies to:** Free, Pro, Max, Teams

  > 3.3.1 Use of Customer Data: Cognition may use Customer Data for model training purposes and to improve and enhance the Services. If you subscribe to a paid Service Tier, you may opt out of this use (“Opt-Out”). Following an Opt-Out election: (A) Customer Data will not be used for any other purpose, including training language models; and (B) Zero Data Retention will be enabled with our model providers. For the Teams Service Tier, only an administrator may exercise the Opt-Out.

  Platform Terms of Service, https://cognition.com/legal/platform-terms-of-service, last updated November 16, 2026; read 22 December 2026. Covers: training, opt-out on paid tiers, zero retention after opt-out.

- **Applies to:** Free, Pro, Max, Teams

  > ZDR does not preclude retention or disclosure of Customer Data (i) flagged on automated safety and abuse-detection classifiers; (ii) to perform safety, security, and AUP compliance review; or (iii) as compelled by applicable law or legal process.

  Platform Terms of Service, https://cognition.com/legal/platform-terms-of-service, last updated November 16, 2026; read 22 December 2026. Covers: exceptions to zero retention.

- **Applies to:** Enterprise

  > Licensor will not use, or permit any third party to use, any Customer Data to train any artificial intelligence model without Customer's express prior written consent.

  Enterprise Terms of Service (Master Services Agreement), https://cognition.com/legal/enterprise-terms-of-service, last updated June 8, 2026; read 22 December 2026. Covers: training for Enterprise.

- **Applies to:** every account

  > We retain your personal information as needed to provide our Service to you, comply with legal obligations, or protect ours or others interests.

  Privacy Policy, https://cognition.com/legal/privacy-policy, last updated October 26, 2026; read 22 December 2026. Covers: retention.

- **Applies to:** every account

  > To facilitate our operations, Cognition, our third-party partners, and service providers may transfer, store, and process your personal information throughout the world, including the EU, UK and the US.

  Privacy Policy, https://cognition.com/legal/privacy-policy, last updated October 26, 2026; read 22 December 2026. Covers: location.

- **Applies to:** Devin EU

  > If you use Devin EU at app.devin.eu, our EU Privacy Notice applies and Cognition AI Labs Ireland Limited is the controller of your personal information.

  Privacy Policy, https://cognition.com/legal/privacy-policy, last updated October 26, 2026; read 22 December 2026. Covers: a separate EU service.

- **Applies to:** Free, Pro, Max, Teams

  > This Agreement is governed by and construed in accordance with the internal laws of the State of New York without giving effect to any choice or conflict of law provision or rule that would require or permit the application of the laws of any jurisdiction other than those of the State of New York.

  Platform Terms of Service, https://cognition.com/legal/platform-terms-of-service, last updated November 16, 2026; read 22 December 2026. Covers: governing law.

- **Applies to:** every account

  > To customize your experience with our Services and otherwise improve our Services including, depending on the terms that apply to your use of the Services, using User Content to train, fine tune and improve the models that power our Services.

  Privacy Policy, https://cognition.com/legal/privacy-policy, last updated October 26, 2026; read 22 December 2026. Covers: training, in the table of purposes.

- **Applies to:** every account

  > administrators of any enterprise or business account may be able to access certain information associated with your account, including your User Content, and be able to control your account and such information.

  Privacy Policy, https://cognition.com/legal/privacy-policy, last updated October 26, 2026; read 22 December 2026. Covers: who can read content in an organization.

- **Applies to:** every account

  > In line with these considerations, we delete information that is no longer needed for the above purposes or when you request deletion of your information.

  Privacy Policy, https://cognition.com/legal/privacy-policy, last updated October 26, 2026; read 22 December 2026. Covers: deletion.

- **Applies to:** every account

  > We disclose, and in the past 12 months have disclosed, identifiers, commercial information, and internet or other electronic network activity information to advertising partners to promote our Services, which may be considered a “sale,” “sharing,” or “targeted advertising” under certain US state privacy laws. You can opt out on our Privacy Choices page or the “Your Privacy Choices” link on our websites.

  Privacy Policy, https://cognition.com/legal/privacy-policy, last updated October 26, 2026; read 22 December 2026. Covers: disclosure to advertising partners, and the opt-out.

- **Applies to:** accounts under the addendum

  > Licensor’s subprocessors are subject to equivalent restrictions through contractual obligations or technical configurations that prevent Customer Data from being used for model training purposes.

  Data Processing Addendum, https://cognition.com/legal/data-processing-statement, last updated November 12, 2026; read 22 December 2026. Covers: sub-processors and training.

- **Applies to:** accounts under the addendum

  > A list of Licensor’s current Subprocessors is set forth in Appendix C to this DPA. Licensor may update Appendix C from time to time by posting an updated DPA on its website and notifying Customer's designated contact via email at least fifteen (15) days prior to any new Subprocessor commencing processing of Customer Data.

  Data Processing Addendum, https://cognition.com/legal/data-processing-statement, last updated November 12, 2026; read 22 December 2026. Covers: sub-processors and notice; the appendix gives each one with its purpose and country.

- **Applies to:** accounts under the addendum

  > Customer Data under Licensor's control is permanently deleted within ninety (90) days: (a) upon Customer's request at any time; and (b) following any termination or expiration of the Agreement.

  Cognition Security, https://cognition.com/legal/security, last updated June 11, 2026; read 22 December 2026. Covers: deletion.

- **Applies to:** Teams

  > A Teams admin can turn on Disable training in Settings > General at any time. After that, your data isn't used for training and Zero Data Retention is enabled with our model providers.

  Devin for Startups, https://devin.ai/startups, undated page; read 22 December 2026. Covers: where the opt-out is made.

- **Applies to:** Enterprise

  > This Agreement is governed by and construed in accordance with the laws of the State of New York without giving effect to any choice or conflict of law provision or rule that would require or permit the application of the laws of any jurisdiction other than those of the State of New York.

  Enterprise Terms of Service (Master Services Agreement), https://cognition.com/legal/enterprise-terms-of-service, last updated June 8, 2026; read 22 December 2026. Covers: governing law for Enterprise.

**Free, Pro, Max, Teams**

> “Cognition will not disclose Customer Data except in accordance with Cognition's Privacy Policy or as expressly permitted by you or in accordance with this Agreement.”

— Platform Terms of Service, https://cognition.com/legal/platform-terms-of-service, last updated November 16, 2026, read 22 December 2026.

**Free, Pro, Max, Teams**

> “By using the Services, you hereby grant to Cognition, its affiliates, successors, and assigns a non-exclusive, worldwide, royalty-free, fully paid, sublicensable (solely for the purposes of providing the Services to you), transferable license to reproduce, distribute, modify, and otherwise use, display, and perform all acts with respect to the Customer Data as may be necessary for Cognition to provide the Services to you.”

— Platform Terms of Service, https://cognition.com/legal/platform-terms-of-service, last updated November 16, 2026, read 22 December 2026.

**accounts under the addendum**

> “For clarity, as Data Processor, Licensor will not sell or share Customer Data, nor will Licensor use, disclose, retain, or otherwise process Customer Data (i) for a purpose other than the specific purpose of providing the Services; (ii) outside of the direct business relationship between Licensor and Customer and the written instructions received from Customer; and (iii) in a manner inconsistent with applicable Data Protection Laws.”

— Data Processing Addendum, https://cognition.com/legal/data-processing-statement, last updated November 12, 2026, read 22 December 2026.

**accounts under the addendum**

> “Licensor will provide Customer prompt notice if Licensor becomes aware of a legally required request for disclosure of Customer Data to law enforcement authorities, unless prohibited by law.”

— Data Processing Addendum, https://cognition.com/legal/data-processing-statement, last updated November 12, 2026, read 22 December 2026.

**every account**

> “We may access, read, preserve, and disclose information when we believe it is reasonably necessary to comply with law, legal obligations, regulations, law enforcement, governmental, and other legal requests, court orders, or for disclosure to tax authorities”

— Privacy Policy, https://cognition.com/legal/privacy-policy, last updated October 26, 2026, read 22 December 2026.

**accounts under an organization's enterprise agreement**

> “If you use the Services through an organization that has an enterprise agreement with us, such as your employer, the personal information that the organization submits to the Services is governed by our agreement with that organization.”

— Privacy Policy, https://cognition.com/legal/privacy-policy, last updated October 26, 2026, read 22 December 2026.

**Enterprise, customer data plane**

> “For clarity, Licensor cannot access Customer Data stored on the Customer Data Plane.”

— Cognition Security, https://cognition.com/legal/security, last updated June 11, 2026, read 22 December 2026.
## I. Registration or approval

- **Applies to:** Enterprise

  > | **Disabled** (default) | Members cannot create or use PATs | | **Approval required** | Members submit a PAT request; an enterprise admin must approve it before the token can be created |

  Docs: Personal Access Tokens, https://docs.devin.ai/api-reference/personal-access-tokens.md, no date shown; read 22 December 2026. Covers: approval inside the customer's enterprise.

- **Applies to:** app developers

  > We have no obligation to publish your App or include it in the Devin Marketplace or other public listings, and we do not guarantee any particular placement, visibility, ranking, or level of promotion for your App, including in the Devin Marketplace, other public listings, or in conversational suggestions by Devin.

  App Developer Terms, https://cognition.com/legal/app-terms, last updated November 13, 2026; read 22 December 2026. Covers: publication of an app.

- Registration of a client id to use the API or the CLI: not addressed in: Authentication, Personal Access Tokens.

- **Applies to:** app developers

  > By submitting an App or by explicitly agreeing to these Terms, you agree to be bound by these Terms.

  App Developer Terms, https://cognition.com/legal/app-terms, last updated November 13, 2026; read 22 December 2026. Covers: submission of an app.

- **Applies to:** app developers

  > While we are not obligated to monitor Apps or their content, we may: (a) review or test an App for quality and compliance with these Terms and the Policies;

  App Developer Terms, https://cognition.com/legal/app-terms, last updated November 13, 2026; read 22 December 2026. Covers: review of an app.

- **Applies to:** Enterprise

  > These features are available to enterprise customers only, and availability is confirmed as part of contracting.

  Devin Security Supported Regions, https://cognition.com/legal/devin-security-supported-regions, last updated October 25, 2026; read 22 December 2026. Covers: the Devin Security features that use models restricted by region.

## J. Enforcement

- **Applies to:** every account

  > Cognition may monitor your usage to enforce our AUP so please review these policies carefully before using the Services.

  Acceptable Use Policy, https://cognition.com/legal/acceptable-use-policy, last updated June 30, 2026; read 22 December 2026. Covers: monitoring.

- **Applies to:** every account

  > If we learn that you have violated our AUP, we may take any action in response which we deem reasonable in our sole discretion, including, without limitation, suspending your access to the Services without notice or reporting such breach to the appropriate regulatory authority.

  Acceptable Use Policy, https://cognition.com/legal/acceptable-use-policy, last updated June 30, 2026; read 22 December 2026. Covers: suspension without notice, and reporting.

- **Applies to:** Free, Pro, Max, Teams

  > We may suspend or terminate your access to your subscription at any time without notice to you if we believe that you have breached these Terms, or if we must do so in order to comply with law. If we terminate your access to the subscription due to a violation of these Terms or the law, you will not be entitled to any refund. In addition, if you have a subscription, we may terminate the subscription at any time for any other reason. If we exercise this right and you purchased the subscription via our website, we will refund you, on a pro rata basis, the fees you paid for the remaining portion of your subscription after termination.

  Platform Terms of Service, https://cognition.com/legal/platform-terms-of-service, last updated November 16, 2026; read 22 December 2026. Covers: termination and refund.

- **Applies to:** Enterprise

  > Where practicable, Licensor will use reasonable efforts to provide Customer with prior notice of the suspension (email sufficing).

  Enterprise Terms of Service (Master Services Agreement), https://cognition.com/legal/enterprise-terms-of-service, last updated June 8, 2026; read 22 December 2026. Covers: notice for Enterprise.

- **Applies to:** Free, Pro, Max, Teams

  > We will provide you with at least thirty (30) days written notice (including by posting the updates on our website) before any changes that we determine, in our sole discretion, materially impact your rights or obligations, unless the changes are made to comply with applicable law in which case we will provide reasonable notice.

  Platform Terms of Service, https://cognition.com/legal/platform-terms-of-service, last updated November 16, 2026; read 22 December 2026. Covers: changes to the terms.

- **Applies to:** Free, Pro, Max, Teams

  > We reserve the right to temporarily suspend your access and any Authorized User's access to any portion or all of the Services if, in our sole discretion, we reasonably determine that: (i) there is a threat or attack on any Cognition IP; (ii) your use or any of your Authorized User's use of the Cognition IP disrupts or poses a security risk to Cognition IP or to any other Cognition customer or vendor; (iii) you or your Authorized Users are using the Cognition IP for fraudulent or illegal activities; (iv) your actions risk harm to any of our other customers or the security, availability, or integrity of the Services;

  Platform Terms of Service, https://cognition.com/legal/platform-terms-of-service, last updated November 16, 2026; read 22 December 2026. Covers: suspension, and the grounds.

- **Applies to:** app developers

  > Either party can terminate these Terms by: (a) removing all of your Apps from the Services; or (b) providing at least 30 days’ prior notice.

  App Developer Terms, https://cognition.com/legal/app-terms, last updated November 13, 2026; read 22 December 2026. Covers: ending the app terms.

- **Applies to:** app developers

  > We may suspend or terminate immediately if: (x) you materially breach the Terms; (y) we determine an App exposes us or others to risk of liability or harm; or (z) to comply with law or government requests.

  App Developer Terms, https://cognition.com/legal/app-terms, last updated November 13, 2026; read 22 December 2026. Covers: suspension of an app.

## K. Openings

- **Applies to:** Free, Pro, Max, Teams, Enterprise

  > Devin is available as **Free**, **Pro**, **Max**, **Teams**, and **Enterprise** plans.

  Docs: Plans and Usage, https://docs.devin.ai/desktop/accounts/usage.md, no date shown; read 22 December 2026. Covers: a free plan exists.

- **Applies to:** paid plans

  > Free trials of paid plans are not currently offered, and support cannot apply one to your account.

  Docs: Plans and Usage, https://docs.devin.ai/desktop/accounts/usage.md, no date shown; read 22 December 2026. Covers: trials.

- Nonprofit, open-source, research or education programme: not addressed in: Plans and Usage, Billing, Devin Self-Serve Plans, Platform Terms of Service, Pricing page, Devin for Startups, Devin community.

- **Applies to:** Free

  > The Free plan lets you try Devin with limited usage.

  Docs: Devin Self-Serve Plans, https://docs.devin.ai/admin/billing/self-serve.md, no date shown; read 22 December 2026. Covers: the free plan.

- **Applies to:** Teams

  > Each member can run up to **2 Free sessions at a time**; to start a third, wait for one to finish or pick another mode.

  Docs: Devin Self-Serve Plans, https://docs.devin.ai/admin/billing/self-serve.md, no date shown; read 22 December 2026. Covers: free cloud sessions on Teams.

- **Applies to:** anyone

  > Anyone can review a public GitHub PR at [devinreview.com](https://devinreview.com) — or by replacing `github.com` with `devinreview.com` in any PR URL — without a Devin account, and no on-demand credits are consumed.

  Docs: Devin Self-Serve Plans, https://docs.devin.ai/admin/billing/self-serve.md, no date shown; read 22 December 2026. Covers: review of public pull requests without an account.

- **Applies to:** startups

  > Early-stage VC-backed startups, or bootstrapped startups with significant market traction.

  Devin for Startups, https://devin.ai/startups, undated page; read 22 December 2026. Covers: who may join the startup programme.

- **Applies to:** startups

  > We dollar-match every dollar you reload — up to $50K in grants on your next $100K of usage.

  Devin for Startups, https://devin.ai/startups, undated page; read 22 December 2026. Covers: startup grants.

- **Applies to:** event organizers

  > Request support for hackathons, meetups, and other events.

  Devin community, https://devin.ai/community, undated page; read 22 December 2026. Covers: event support.

## L. Documents not read, and why

- EU Privacy Notice (static.devin.eu): blocked by our network settings. Documents in the Trust Center: given on request after a non-disclosure agreement, so not read. Code of Conduct (addressed to staff and vendors), Crawling Policy, the Devin Marketplace policies named in the App Developer Terms, the Enterprise billing page and other documentation pages: not opened or not read in full. windsurf.com and cognition.ai: not opened; the legal pages are on cognition.com.
