# Cognition (Devin, Devin Desktop formerly Windsurf)

Form: `FORM.md`, evidence only. Day read: 22 December 2026. Quotations are verbatim from the text of each page; line breaks and page markup are removed. The mark […] stands for text left out between the opening words of a list and the item quoted.

**Kinds of account in the documents read:** Free; Pro and Max (individual); Teams; Enterprise (order form); API access by personal access token or service user key within those accounts.

## A. Governing documents

| Document | URL | Date shown | How read |
|---|---|---|---|
| Platform Terms of Service | https://cognition.com/legal/platform-terms-of-service | last updated November 16, 2026 | full |
| Enterprise Terms of Service (Master Services Agreement) | https://cognition.com/legal/enterprise-terms-of-service | last updated June 8, 2026 | full |
| Acceptable Use Policy | https://cognition.com/legal/acceptable-use-policy | last updated June 30, 2026 | full |
| Privacy Policy | https://cognition.com/legal/privacy-policy | last updated October 26, 2026 | part (searched by keyword and the sections quoted) |
| App Developer Terms | https://cognition.com/legal/app-terms | last updated November 13, 2026 | part (sections 1 to 3) |
| Docs: Authentication | https://docs.devin.ai/api-reference/authentication.md | no date shown | full |
| Docs: Personal Access Tokens | https://docs.devin.ai/api-reference/personal-access-tokens.md | no date shown | full |
| Docs: Devin Auth (CLI) | https://docs.devin.ai/cli/enterprise/devin-auth.md | no date shown | part (searched by keyword and the sections quoted) |
| Docs: CLI Commands & Flags | https://docs.devin.ai/cli/reference/commands.md | no date shown | part (searched by keyword and the sections quoted) |
| Docs: Plans and Usage | https://docs.devin.ai/desktop/accounts/usage.md | no date shown | full |
| Docs: Billing | https://docs.devin.ai/admin/billing.md | no date shown | full |
| Docs index | https://docs.devin.ai/llms.txt | no date shown | part (searched by keyword and the sections quoted) |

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

- Volunteers or members of a group: not addressed in: Platform Terms of Service, Enterprise Terms of Service, Acceptable Use Policy.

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

## I. Registration or approval

- **Applies to:** Enterprise

  > | **Disabled** (default) | Members cannot create or use PATs | | **Approval required** | Members submit a PAT request; an enterprise admin must approve it before the token can be created |

  Docs: Personal Access Tokens, https://docs.devin.ai/api-reference/personal-access-tokens.md, no date shown; read 22 December 2026. Covers: approval inside the customer's enterprise.

- **Applies to:** app developers

  > We have no obligation to publish your App or include it in the Devin Marketplace or other public listings, and we do not guarantee any particular placement, visibility, ranking, or level of promotion for your App, including in the Devin Marketplace, other public listings, or in conversational suggestions by Devin.

  App Developer Terms, https://cognition.com/legal/app-terms, last updated November 13, 2026; read 22 December 2026. Covers: publication of an app.

- Registration of a client id to use the API or the CLI: not addressed in: Authentication, Personal Access Tokens.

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

## K. Openings

- **Applies to:** Free, Pro, Max, Teams, Enterprise

  > Devin is available as **Free**, **Pro**, **Max**, **Teams**, and **Enterprise** plans.

  Docs: Plans and Usage, https://docs.devin.ai/desktop/accounts/usage.md, no date shown; read 22 December 2026. Covers: a free plan exists.

- **Applies to:** paid plans

  > Free trials of paid plans are not currently offered, and support cannot apply one to your account.

  Docs: Plans and Usage, https://docs.devin.ai/desktop/accounts/usage.md, no date shown; read 22 December 2026. Covers: trials.

- Nonprofit, open-source, research or education programme: not addressed in: Plans and Usage, Billing, Platform Terms of Service.

## L. Documents not read, and why

- Trust Center (trust.cognition.ai), windsurf.com and cognition.ai pages: refused by this session's network settings, not by the provider. Data Processing Addendum: the address tried on cognition.com answered 404. Pricing page (https://devin.ai/pricing), Privacy Choices page, EU Privacy Notice, Website Terms of Use, Self-serve plans page: not opened. App Developer Terms, sections 4 onward: not read.

