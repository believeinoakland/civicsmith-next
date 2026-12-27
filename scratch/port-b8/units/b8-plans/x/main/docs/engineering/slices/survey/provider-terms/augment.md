# Augment

Form: `FORM.md`, evidence only. Day read: 22 December 2026. Quotations are verbatim from the text of each page; line breaks and page markup are removed. The mark […] stands for text left out between the opening words of a list and the item quoted.

This form rests on the three terms of service in the provider's legal index, its privacy policy, SLA, pricing page and product documentation, and on the CLI licence and public repository pages.

**Kinds of account in the documents read:** Standard and Business (flat monthly price, up to 50 seats); Enterprise (custom). The terms of service come in three versions, Community, Professional and Enterprise; the documents read do not say in words which plan each version governs, apart from the lines quoted in A.

## A. Governing documents

| Document | URL | Date shown | How read |
|---|---|---|---|
| auggie repository LICENSE.md: Custom Proprietary License for Augment CLI | https://raw.githubusercontent.com/augmentcode/auggie/main/LICENSE.md | copyright 2025; no effective date shown | full |
| auggie repository README | https://raw.githubusercontent.com/augmentcode/auggie/main/README.md | no date shown | full |
| augment-agent repository README (GitHub Action) | https://raw.githubusercontent.com/augmentcode/augment-agent/main/README.md | no date shown | full |
| augment-agent repository LICENSE (MIT) | https://raw.githubusercontent.com/augmentcode/augment-agent/main/LICENSE | copyright 2025 | full |
| review-pr repository README (GitHub Action) | https://raw.githubusercontent.com/augmentcode/review-pr/main/README.md | no date shown | part (first 70 lines) |
| Legal index | https://www.augmentcode.com/legal | undated page | full |
| Community Terms of Service v1.9 | https://www.augmentcode.com/legal/community-terms-of-service | last updated January 14, 2026 | full |
| Professional Terms of Service v1.9 | https://www.augmentcode.com/legal/professional-terms-of-service | last updated August 28, 2025 | full |
| Enterprise Terms of Service v1.9 | https://www.augmentcode.com/legal/enterprise-terms-of-service | last updated August 28, 2025 | full |
| Privacy Policy v1.2 | https://www.augmentcode.com/legal/privacy-policy | last updated August 28, 2025 | full |
| SLA and Support Policy | https://www.augmentcode.com/legal/sla-and-support-policy | last updated August 14, 2025 | full |
| Pricing page | https://www.augmentcode.com/pricing | undated page | full |
| Docs: Credit Based Pricing & Product Usage Policy | https://docs.augmentcode.com/models/credits-policy.md | undated page | full |
| Docs: Token-Based Pricing | https://docs.augmentcode.com/models/token-based-pricing.md | undated page | full |
| Docs: Login and authentication (Auggie 1.x) | https://docs.augmentcode.com/cli/setup-auggie/authentication.md | undated page | full |
| Docs: Using Auggie with Automation (Auggie 1.x) | https://docs.augmentcode.com/cli/automation/overview.md | undated page | full |
| Docs: Service Accounts (Auggie 1.x) | https://docs.augmentcode.com/cli/automation/service-accounts.md | undated page | full |
| Docs: ACP Mode (Auggie 1.x) | https://docs.augmentcode.com/cli/acp/agent.md | undated page | full |
| Docs: ACP Clients (Auggie 1.x) | https://docs.augmentcode.com/cli/acp/clients.md | undated page | full |
| Docs: Auggie SDK (Auggie 1.x) | https://docs.augmentcode.com/cli/sdk.md | undated page | full |
| Docs: Using Teams | https://docs.augmentcode.com/teams/teams-admin-guide.md | undated page | full |
| Docs: Bring Your Own Key | https://docs.augmentcode.com/models/byok.md | undated page | full |
| Security & Privacy page | https://www.augmentcode.com/security | undated page | full |

- **Applies to:** every account

  > See Augment’s policies at [augmentcode.com/legal](https://augmentcode.com/legal) and product docs for latest details.

  auggie repository README, https://raw.githubusercontent.com/augmentcode/auggie/main/README.md, no date shown; read 22 December 2026. Covers: where the policies are.

- The address https://www.augmentcode.com/terms-of-service/fair-use answered 404.

- **Applies to:** Standard, Business, Enterprise

  > No. All paid plans exclude any AI training on your data as part of our Commercial Terms of Service.

  Pricing page, https://www.augmentcode.com/pricing, undated page; read 22 December 2026. Covers: the page names Commercial Terms of Service for paid plans; the legal index lists no document of that name.

- **Applies to:** every account under the Community terms

  > By accessing or using the Solution, or accepting this Agreement by checking an acceptance box (or similar) or executing an Order, Customer agrees that: (1) it has read, and it understands and agrees to be bound by this Agreement; (2) it is not barred from using the Solution under the laws of the United States or any other applicable jurisdiction; and (3) it has the authority to enter into this Agreement personally, or if Customer is accessing or using the Solution on behalf of an entity, it has authority to enter into this Agreement on behalf of such entity.

  Community Terms of Service v1.9, https://www.augmentcode.com/legal/community-terms-of-service, last updated January 14, 2026; read 22 December 2026. Covers: how the agreement is made, by a person or for an entity; the Professional and Enterprise terms have the same sentence.

- **Applies to:** accounts with an order form for credits

  > This CBP Policy is incorporated by reference into the applicable Order Form and the Agreement governing your use of the Services (collectively, the "Agreement").

  Docs: Credit Based Pricing & Product Usage Policy, https://docs.augmentcode.com/models/credits-policy.md, undated page; read 22 December 2026. Covers: the usage policy as part of the agreement.

## B. Credential

- **Applies to:** personal account

  > There are 2 ways to get the credentials: - Run `auggie tokens print` - Copy the JSON after `TOKEN=` - Copy the credentials stored in your Augment cache directory, defaulting to `~/.augment/session.json`

  augment-agent repository README (GitHub Action), https://raw.githubusercontent.com/augmentcode/augment-agent/main/README.md, no date shown; read 22 December 2026. Covers: making the credential and where the program stores it.

- **Applies to:** personal account

  > These tokens are OAuth tokens tied to your personal Augment account and provide access to your Augment services. They are not tied to a team or enterprise.

  augment-agent repository README (GitHub Action), https://raw.githubusercontent.com/augmentcode/augment-agent/main/README.md, no date shown; read 22 December 2026. Covers: whose token it is.

- **Applies to:** personal account

  > Treat them as sensitive credentials: > > - Never commit them to version control > - Only store them in secure locations (like GitHub secrets) > - Don't share them in plain text or expose them in logs > - If a token is compromised, immediately revoke it using `auggie tokens revoke`

  augment-agent repository README (GitHub Action), https://raw.githubusercontent.com/augmentcode/augment-agent/main/README.md, no date shown; read 22 December 2026. Covers: keeping, sharing and revoking the token.

- Lifetime and renewal of the user sign-in token: not addressed in: Community, Professional and Enterprise Terms of Service, Docs: Login and authentication, auggie README, augment-agent README, CLI licence.

- **Applies to:** every account under each of the three terms

  > Company will provide to Customer the access codes and authentication keys necessary to enable Customer and its Authorized Users to access the Solution. The unique usernames and passwords cannot be shared or used by more than one individual Authorized User and Customer is responsible for all activities that occur under Authorized User accounts.

  Community Terms of Service v1.9, https://www.augmentcode.com/legal/community-terms-of-service, last updated January 14, 2026; read 22 December 2026. Covers: who may hold the credential; the same words stand in the Professional and Enterprise terms.

- **Applies to:** every account under each of the three terms

  > Customer is responsible for maintaining the secrecy of any passwords or codes that provide access to the Solution as the Confidential Information of Company, and the Parties hereby acknowledge and agree that the Solution and underlying technology, the Usage Data and the Documentation are the Confidential Information of Company notwithstanding any failure to designate such materials as "Confidential."

  Community Terms of Service v1.9, https://www.augmentcode.com/legal/community-terms-of-service, last updated January 14, 2026; read 22 December 2026. Covers: secrecy of passwords and codes; the same words stand in the other two terms.

- **Applies to:** user sign-in

  > Augment authentication tokens are secrets and should be protected with the same level of security you'd use for any sensitive credential. Tokens are tied to the user who logged in, not to your team or enterprise account, so each user has a unique augment token.

  Docs: Login and authentication (Auggie 1.x), https://docs.augmentcode.com/cli/setup-auggie/authentication.md, undated page; read 22 December 2026. Covers: whose token it is and how to protect it.

- **Applies to:** user sign-in

  > You can revoke all the tokens for the current logged in user by running the following command. Using `auggie auth logout` will only remove the local token from your machine.

  Docs: Login and authentication (Auggie 1.x), https://docs.augmentcode.com/cli/setup-auggie/authentication.md, undated page; read 22 December 2026. Covers: revoking and removing the token.

- **Applies to:** team and Enterprise plans

  > Service accounts are available on team and Enterprise plans and can only be managed by a tenant administrator.

  Docs: Service Accounts (Auggie 1.x), https://docs.augmentcode.com/cli/automation/service-accounts.md, undated page; read 22 December 2026. Covers: which accounts have a service account token.

- **Applies to:** team and Enterprise plans

  > API tokens for service accounts don't have an expiration date and need to be manually deleted if they are no longer needed.

  Docs: Service Accounts (Auggie 1.x), https://docs.augmentcode.com/cli/automation/service-accounts.md, undated page; read 22 December 2026. Covers: lifetime of a service account token.

**Auggie CLI**

> “For automation, you will need to provide authentication details each time you run Auggie. After you have logged in above, you can print your current session JSON by running the following command. ```sh theme={null} auggie token print ``` ## Using your session details After you have your session details, you can pass them to Auggie through a number of methods depending on your use case and environment.”

— Docs: Login and authentication (Auggie 1.x), https://docs.augmentcode.com/cli/setup-auggie/authentication.md, undated page, read 22 December 2026.

**Auggie SDK**

> “For automation or non-interactive environments, get your session JSON: […] Then set the `AUGMENT_SESSION_AUTH` environment variable to the session JSON: […] The session JSON includes both your access token and tenant URL, so no separate URL variable is needed.”

— Docs: Auggie SDK (Auggie 1.x), https://docs.augmentcode.com/cli/sdk.md, undated page, read 22 December 2026.

**team and Enterprise plans**

> “In order to use a service account API token with Auggie CLI, you need to edit the `session.json` file stored under `~/.augment`. If you've downloaded a `session.json` file after creating the API token, you can simply replace the existing `session.json` file with the new one.”

— Docs: Service Accounts (Auggie 1.x), https://docs.augmentcode.com/cli/automation/service-accounts.md, undated page, read 22 December 2026.
## C. Use through other software

- **Applies to:** subscription

  > Subject to maintaining an active subscription with Augment Computing, Inc. ("Augment"), you are granted a limited, non-exclusive, revocable license to use the Augment CLI (augment.mjs) solely to access Augment’s subscription-based services ("Augment Services").

  auggie repository LICENSE.md: Custom Proprietary License for Augment CLI, https://raw.githubusercontent.com/augmentcode/auggie/main/LICENSE.md, copyright 2025; no effective date shown; read 22 December 2026. Covers: the extent of the CLI licence.

- **Applies to:** subscription

  > - **Exclusive Use:** The CLI may not be embed or integrate the into commercially sold or distributed software or services without explicit permission. Internal scripting and automation are permitted.

  auggie repository LICENSE.md: Custom Proprietary License for Augment CLI, https://raw.githubusercontent.com/augmentcode/auggie/main/LICENSE.md, copyright 2025; no effective date shown; read 22 December 2026. Covers: the CLI inside other software, and scripting.

- **Applies to:** subscription

  > Use `auggie --print "your instruction"` to run once and print to stdout (great for CI)

  auggie repository README, https://raw.githubusercontent.com/augmentcode/auggie/main/README.md, no date shown; read 22 December 2026. Covers: the CLI driven by other software.

- **Applies to:** personal account

  > **Secret**: Click "New repository secret" - Name: `AUGMENT_SESSION_AUTH` - Value: The json value from step 1

  augment-agent repository README (GitHub Action), https://raw.githubusercontent.com/augmentcode/augment-agent/main/README.md, no date shown; read 22 December 2026. Covers: the credential on a CI server.

- **Applies to:** every account under each of the three terms

  > Customer may choose, at its sole discretion, to have the Solution interoperate, integrate, or otherwise work in conjunction with third-party software, applications, or services, as well as other software components not directly provided by Company, in order to facilitate the processing of Customer Code or otherwise in operation of the Solution (collectively "Third-Party Components"). If Customer uses any Third-Party Components in connection with the Solution, Customer represents and warrants that such use is subject to the terms and conditions of the applicable agreements between Customer and the providers of such Third-Party Components, and that Customer has obtained, and will maintain throughout the term of this Agreement, all necessary rights, licenses, and permissions to use and integrate the Third-Party Components with the Solution.

  Community Terms of Service v1.9, https://www.augmentcode.com/legal/community-terms-of-service, last updated January 14, 2026; read 22 December 2026. Covers: third-party software used with the service; the same clause stands in the other two terms.

- **Applies to:** every account under each of the three terms

  > Customer shall not, and shall not permit its Authorized Users or any other third party to: […] (e) use the Solution, including associated APIs, in a manner inconsistent with Customer's legitimate software engineering and code-related applications purposes;

  Community Terms of Service v1.9, https://www.augmentcode.com/legal/community-terms-of-service, last updated January 14, 2026; read 22 December 2026. Covers: purpose for which the service and its APIs may be used; the same words stand in the other two terms.

- **Applies to:** Auggie CLI

  > ACP mode uses JSON-RPC over standard input and output to communicate between the agent and the client.

  Docs: ACP Mode (Auggie 1.x), https://docs.augmentcode.com/cli/acp/agent.md, undated page; read 22 December 2026. Covers: the provider's program driven by another program.

- **Applies to:** Auggie CLI

  > Auggie is a fully ACP compatible agent enabling you to bring the power of Augment to editors like Zed, Neovim, or Emacs.

  Docs: ACP Clients (Auggie 1.x), https://docs.augmentcode.com/cli/acp/clients.md, undated page; read 22 December 2026. Covers: other editors.

- **Applies to:** Auggie CLI

  > Auggie runs as a subprocess, so it can be used in any shell script. It can be used just like any command-line tool that follows the Unix philosophy.

  Docs: Using Auggie with Automation (Auggie 1.x), https://docs.augmentcode.com/cli/automation/overview.md, undated page; read 22 December 2026. Covers: the provider's program run by scripts.

- **Applies to:** Auggie CLI

  > directly from npm anywhere you can run Node 20 or later including VMs, serverless functions, and containers.

  Docs: Using Auggie with Automation (Auggie 1.x), https://docs.augmentcode.com/cli/automation/overview.md, undated page; read 22 December 2026. Covers: running on servers.

- **Applies to:** Auggie SDK

  > For production deployments and CI/CD, consider using [Service Accounts](https://docs.augmentcode.com/cli/automation/service-accounts.md) when they are available for your plan.

  Docs: Auggie SDK (Auggie 1.x), https://docs.augmentcode.com/cli/sdk.md, undated page; read 22 December 2026. Covers: the software development kit on a server.

- **Applies to:** Auggie SDK

  > * **AI SDK Provider** - Use Augment as a language model provider with [Vercel's AI SDK](https://sdk.vercel.ai/docs) * Compatible with `generateText`, `streamText`, and other AI SDK functions * Full support for tool calling (function calling) * Works with API credentials only (no local Auggie installation needed)

  Docs: Auggie SDK (Auggie 1.x), https://docs.augmentcode.com/cli/sdk.md, undated page; read 22 December 2026. Covers: direct use with credentials and without the CLI.

**Auggie CLI**

> “Before you can use Auggie, you will need to login to create an authentication session that can be used by Auggie in both interactive and automation modes.”

— Docs: Login and authentication (Auggie 1.x), https://docs.augmentcode.com/cli/setup-auggie/authentication.md, undated page, read 22 December 2026.

**Auggie CLI**

> “You can login by running the following command and following the prompts. Use `--headless` on machines without a browser.”

— Docs: Login and authentication (Auggie 1.x), https://docs.augmentcode.com/cli/setup-auggie/authentication.md, undated page, read 22 December 2026.

**Cosmos**

> “[Self-Hosted Environments](https://docs.augmentcode.com/cosmos/environments/daemons.md): You can run your agents on your own virtual or physical infrastructure with self-hosted daemons.”

— Docs: index of the documentation, https://docs.augmentcode.com/llms.txt, undated page, read 22 December 2026.

**Cosmos**

> “Everything you can do in the Cosmos UI can also be done from the terminal. The auggie cloud command group is the CLI surface for the Cosmos control plane, so your Experts, environments, and sessions can be managed programmatically.”

— Docs: index of the documentation, https://docs.augmentcode.com/llms.txt, undated page, read 22 December 2026.

**Auggie SDK**

> “Build custom integrations and agents using the Auggie SDK.”

— Docs: index of the documentation, https://docs.augmentcode.com/llms.txt, undated page, read 22 December 2026.

**eligible organizations, own provider key**

> “Augment supports **Bring Your Own Key (BYOK)** for eligible organizations. A tenant administrator can connect a model provider directly or route supported models through an LLM gateway. The connection is configured once for the organization and applies to the models you assign to it.”

— Docs: Bring Your Own Key, https://docs.augmentcode.com/models/byok.md, undated page, read 22 December 2026.
## D. Who may use it

- **Applies to:** subscription

  > Use of the CLI requires an active subscription. If your subscription ends, your right to use the CLI automatically terminates.

  auggie repository LICENSE.md: Custom Proprietary License for Augment CLI, https://raw.githubusercontent.com/augmentcode/auggie/main/LICENSE.md, copyright 2025; no effective date shown; read 22 December 2026. Covers: who may use the CLI.

- End users of an application, volunteers or members of a group: not addressed in: Community, Professional and Enterprise Terms of Service, pricing page, Docs: Using Teams, CLI licence, auggie README.

- **Applies to:** every account under each of the three terms

  > Subject to the terms and conditions of this Agreement and any applicable Order, Company will provide Customer, and employees, agents and independent contractors engaged by Customer who are authorized to access the Solution ("Authorized Users") on Customer's behalf, with access to the Solution during the Term. Customer's access is a non-exclusive, non-transferable, limited use of the Solution solely for Customer's internal business purposes, subject to Customer's payment of all Fees set forth in an Order and in accordance with this Agreement.

  Community Terms of Service v1.9, https://www.augmentcode.com/legal/community-terms-of-service, last updated January 14, 2026; read 22 December 2026. Covers: who may use an account and for what purpose; the same words stand in the other two terms.

- **Applies to:** Standard, Business

  > A seat is any team member with access to your Augment workspace. Standard and Business each include up to 50 seats at one flat monthly price, with no per-seat charge.

  Pricing page, https://www.augmentcode.com/pricing, undated page; read 22 December 2026. Covers: several people in one account.

- **Applies to:** Business

  > If multiple people from your organization use Augment Code through our [Business plan](https://augmentcode.com/pricing), Teams gathers accounts together for better collaboration.

  Docs: Using Teams, https://docs.augmentcode.com/teams/teams-admin-guide.md, undated page; read 22 December 2026. Covers: several people in one organization.

- **Applies to:** every account

  > The Service is not intended for use by anyone under 18 years of age.

  Privacy Policy v1.2, https://www.augmentcode.com/legal/privacy-policy, last updated August 28, 2025; read 22 December 2026. Covers: age.

## E. Serving others

- **Applies to:** subscription

  > - **Redistribution:** Redistribution of the CLI, in part or in whole, is prohibited without prior written permission from Augment.

  auggie repository LICENSE.md: Custom Proprietary License for Augment CLI, https://raw.githubusercontent.com/augmentcode/auggie/main/LICENSE.md, copyright 2025; no effective date shown; read 22 December 2026. Covers: redistribution of the CLI.

- **Applies to:** subscription

  > - **Commercial Use:** Commercial use of the CLI requires a separate licensing agreement.

  auggie repository LICENSE.md: Custom Proprietary License for Augment CLI, https://raw.githubusercontent.com/augmentcode/auggie/main/LICENSE.md, copyright 2025; no effective date shown; read 22 December 2026. Covers: commercial use of the CLI.

- **Applies to:** GitHub Action program

  > MIT License Copyright (c) 2025 Augment Code Permission is hereby granted, free of charge, to any person obtaining a copy of this software and associated documentation files (the "Software"), to deal in the Software without restriction, including without limitation the rights to use, copy, modify, merge, publish, distribute, sublicense, and/or sell copies of the Software, and to permit persons to whom the Software is furnished to do so, subject to the following conditions: The above copyright notice and this permission notice shall be included in all copies or substantial portions of the Software.

  augment-agent repository LICENSE (MIT), https://raw.githubusercontent.com/augmentcode/augment-agent/main/LICENSE, copyright 2025; read 22 December 2026. Covers: the Action's own code.

- Acting on behalf of others: not addressed in: Community, Professional and Enterprise Terms of Service, CLI licence, auggie README.

- **Applies to:** every account under each of the three terms

  > Customer shall not, and shall not permit its Authorized Users or any other third party to: […] (c) sublicense, distribute, sell, lend, rent, lease, transfer, or grant any rights in or to all or any portion of the Solution or provide access to the Solution to third parties on a service bureau basis or otherwise; (d) use the Solution other than as provided herein, including using the Solution or Output to develop, provide, enhance or inform any product or service that is competitive with the Solution;

  Community Terms of Service v1.9, https://www.augmentcode.com/legal/community-terms-of-service, last updated January 14, 2026; read 22 December 2026. Covers: resale, access by third parties, competing products; the same words stand in the other two terms.

- **Applies to:** accounts with credits

  > Credits are non‑transferable and may not be sold, assigned, or shared outside the Customer's account.

  Docs: Credit Based Pricing & Product Usage Policy, https://docs.augmentcode.com/models/credits-policy.md, undated page; read 22 December 2026. Covers: credits.

## F. Automation

- **Applies to:** subscription

  > Internal scripting and automation are permitted.

  auggie repository LICENSE.md: Custom Proprietary License for Augment CLI, https://raw.githubusercontent.com/augmentcode/auggie/main/LICENSE.md, copyright 2025; no effective date shown; read 22 December 2026. Covers: automation; the whole sentence before it is quoted in C.

- **Applies to:** personal account

  > - **Issue Triage** - Automatically analyze and triage GitHub issues with priority and categorization recommendations

  augment-agent repository README (GitHub Action), https://raw.githubusercontent.com/augmentcode/augment-agent/main/README.md, no date shown; read 22 December 2026. Covers: an example of unattended use.

- **Applies to:** Auggie CLI

  > From using Auggie in your local development workflows to automatically running Auggie in your CI/CD pipelines, Auggie can help you build better software faster.

  Docs: Using Auggie with Automation (Auggie 1.x), https://docs.augmentcode.com/cli/automation/overview.md, undated page; read 22 December 2026. Covers: automatic runs.

- **Applies to:** Enterprise

  > Non-interactive mode is an additional feature that may be disabled if it is not included in your agreement (enterprise).

  Docs: Using Auggie with Automation (Auggie 1.x), https://docs.augmentcode.com/cli/automation/overview.md, undated page; read 22 December 2026. Covers: limit on non-interactive use.

- **Applies to:** team and Enterprise plans

  > Service Accounts provide non-human identities for automation use cases to make API requests to the Augment backend through Auggie CLI.

  Docs: Service Accounts (Auggie 1.x), https://docs.augmentcode.com/cli/automation/service-accounts.md, undated page; read 22 December 2026. Covers: an identity for automation.

- **Applies to:** Standard, Business

  > 50 concurrent sessions

  Pricing page, https://www.augmentcode.com/pricing, undated page; read 22 December 2026. Covers: limit on concurrent Cosmos sessions; listed in the plan table.

**Auggie CLI**

> “Auggie was designed to not just be a powerful agent to write code, but to automate all the tasks that are needed to build software at scale.”

— Docs: Using Auggie with Automation (Auggie 1.x), https://docs.augmentcode.com/cli/automation/overview.md, undated page, read 22 December 2026.

**Enterprise platform subscriptions**

> “All Augment Enterprise Platform Tiers include: * access to all IDE & automation features available in the platform”

— Docs: Credit Based Pricing & Product Usage Policy, https://docs.augmentcode.com/models/credits-policy.md, undated page, read 22 December 2026.
## G. Use of the output and subject matter

- Naming or evaluating real people, public officials, public records, journalism, research or public-interest work, political or advocacy work and lobbying, legal matters, decisions that affect people, surveillance or profiles of people, biometrics: not addressed in: Community, Professional and Enterprise Terms of Service, Privacy Policy, CLI licence, auggie README, augment-agent README.

- **Applies to:** every account under each of the three terms

  > Customer shall not, and shall not permit its Authorized Users or any other third party to: […] (f) upload any Customer Code, OSS Code or any other materials to the Solution or use the Solution in any manner, including User Commands, that violates, or is designed to violate, any third party intellectual property, proprietary, privacy or contractual rights, or applicable laws;

  Community Terms of Service v1.9, https://www.augmentcode.com/legal/community-terms-of-service, last updated January 14, 2026; read 22 December 2026. Covers: others' rights, privacy and law; the other two terms have the same words without “OSS Code”.

- **Applies to:** every account under each of the three terms

  > As between the Parties, and to the extent permitted by applicable laws, Customer owns all right, title and interest in and to your Customer Code and the Output, and is responsible for its use of such.

  Community Terms of Service v1.9, https://www.augmentcode.com/legal/community-terms-of-service, last updated January 14, 2026; read 22 December 2026. Covers: who owns the output; the same words stand in the other two terms.

- **Applies to:** every account under each of the three terms

  > CUSTOMER, AND NOT COMPANY, SHALL BE SOLELY RESPONSIBLE FOR CUSTOMER'S USE OF THE SOLUTION, INCLUDING ANY USE OF, OR ERRORS IN, THE OUTPUT OR OTHER RESULTS OF THE SOLUTION AND DECISIONS MADE OR ACTIONS TAKEN BASED ON THE SOLUTION.

  Community Terms of Service v1.9, https://www.augmentcode.com/legal/community-terms-of-service, last updated January 14, 2026; read 22 December 2026. Covers: responsibility for the output and for decisions; the same words stand in the other two terms.

**every account under each of the three terms**

> “Customer represents and warrants to Company that (a) it has all necessary rights, consents, and permissions to provide the Customer Code to Company for use in connection with the Solution, and to grant the rights and licenses granted to Company under this Agreement; and (b) Company's use thereof in accordance with this Agreement, does not and will not infringe or misappropriate any third party Intellectual Property Rights or violate any applicable laws.”

— Community Terms of Service v1.9, https://www.augmentcode.com/legal/community-terms-of-service, last updated January 14, 2026, read 22 December 2026.

**every account under each of the three terms**

> “Each Party shall comply with all applicable data protection and privacy laws and regulations in connection with its collection, use, and disclosure of personal data under this Agreement, including without limitation the European Union General Data Protection Regulation (GDPR), the California Consumer Privacy Act (CCPA), and any other applicable data protection and privacy laws or regulations.”

— Community Terms of Service v1.9, https://www.augmentcode.com/legal/community-terms-of-service, last updated January 14, 2026, read 22 December 2026.
## H. Data

- **Applies to:** Community terms

  > However, as a condition of your access to the Solution, you grant us the right to use your Customer Code, Output, and Usage Data to train the artificial intelligence models used in connection with the Solution for product improvements and research purposes, including those of Company and our third-party model providers, including those of potential providers ("Models"), and you represent and warrant that you have the authority to grant such rights, provided any use of such data by any third-party providers will be subject to terms at least as protective as those found in this Agreement. For clarity, your Customer Code and Output is never shared with any other third party for any other use.

  Community Terms of Service v1.9, https://www.augmentcode.com/legal/community-terms-of-service, last updated January 14, 2026; read 22 December 2026. Covers: training under the Community terms.

- **Applies to:** Community terms

  > As mentioned herein, a condition of your use of the Solution is that you acknowledge and agree that Augment may use, share, license, or sell anonymized versions of your Customer Code, Usage Data, and Output (collectively "Training Data") for developing, training, and improving machine-learning or artificial-intelligence models by us or third parties. As technically feasible and deemed appropriate, we take steps to remove direct identifiers and minimize the risk of re-identification.

  Community Terms of Service v1.9, https://www.augmentcode.com/legal/community-terms-of-service, last updated January 14, 2026; read 22 December 2026. Covers: use, licence and sale of anonymized data for training.

- **Applies to:** Community terms

  > Company may review or access your Customer Code and Output, including to review Customer Feedback (as defined in Section 2), to provide support, or to improve the Solution.

  Community Terms of Service v1.9, https://www.augmentcode.com/legal/community-terms-of-service, last updated January 14, 2026; read 22 December 2026. Covers: who can read the content.

- **Applies to:** Professional terms; Enterprise terms

  > and promise that your Customer Code or Output is never used to train any artificial intelligence models ("Models"). Additionally, if Customer Code or Output is shared as context to any third party Model providers in delivering the Solution to you, such use is subject to terms at least as protective as those found in this Agreement, and your Customer Code and Output is never shared with any other third party.

  Professional Terms of Service v1.9, https://www.augmentcode.com/legal/professional-terms-of-service, last updated August 28, 2025; read 22 December 2026. Covers: training under the Professional terms; the same words stand in the Enterprise terms.

- **Applies to:** Professional terms; Enterprise terms

  > Company may not review or access your Customer Code and Output, except in connection with reviewing Customer Feedback, or, with Customer's express permission, to provide support.

  Professional Terms of Service v1.9, https://www.augmentcode.com/legal/professional-terms-of-service, last updated August 28, 2025; read 22 December 2026. Covers: who can read the content; the same words stand in the Enterprise terms.

- **Applies to:** every account under each of the three terms

  > For clarity, no Customer Code or Output is included in, or transferred via, Usage Data.

  Community Terms of Service v1.9, https://www.augmentcode.com/legal/community-terms-of-service, last updated January 14, 2026; read 22 December 2026. Covers: usage data.

- **Applies to:** every account

  > We retain your personal data only for as long as necessary to provide our Service, comply with our legal obligations, resolve disputes, or enforce our agreements. Retention periods vary depending on the nature of the data and why we collect it. After the applicable retention period, we securely delete or anonymize your data. For more details on our retention practices, please contact us.

  Privacy Policy v1.2, https://www.augmentcode.com/legal/privacy-policy, last updated August 28, 2025; read 22 December 2026. Covers: retention; no periods are stated.

- **Applies to:** every account

  > We are headquartered in the United States and, under the default Service settings, your personal information and other information sent to the Service shall be stored and processed in the United States.

  Privacy Policy v1.2, https://www.augmentcode.com/legal/privacy-policy, last updated August 28, 2025; read 22 December 2026. Covers: location.

- **Applies to:** every account

  > For more details about our subprocessors or Data Processing Agreement (DPAs), please contact us.

  Privacy Policy v1.2, https://www.augmentcode.com/legal/privacy-policy, last updated August 28, 2025; read 22 December 2026. Covers: sub-processors; no list is on the page.

- **Applies to:** every account under each of the three terms

  > Company uses third party hosting providers, other service providers and affiliates to support the general provision of the Solution to all of its customers, i.e.: ISPs, third party ticketing services, etc. Company reserves the right to engage and substitute such providers as appropriate, provided that Company: (a) remains responsible to Customer for the provision of the Solution and (b) is liable for the actions and omissions.

  Community Terms of Service v1.9, https://www.augmentcode.com/legal/community-terms-of-service, last updated January 14, 2026; read 22 December 2026. Covers: providers used and responsibility for them; the other two terms have the same clause.

- **Applies to:** every account under each of the three terms

  > This Agreement and all matters arising out of or relating to this Agreement is governed by the laws of the State of California, excluding its conflict of law provisions

  Community Terms of Service v1.9, https://www.augmentcode.com/legal/community-terms-of-service, last updated January 14, 2026; read 22 December 2026. Covers: governing law; the same words stand in the other two terms.

- Zero-retention offer, and an opt-out from training under the Community terms: not addressed in: Community, Professional and Enterprise Terms of Service, Privacy Policy, pricing page, Security & Privacy page.

**eligible organizations, own provider key**

> “Credentials are stored securely and encrypted at rest. Saved secrets are shown only as masked previews and are not returned to the browser.”

— Docs: Bring Your Own Key, https://docs.augmentcode.com/models/byok.md, undated page, read 22 December 2026.

**eligible organizations, own provider key**

> “Optionally choose **Global**, **Europe (EU)**, or **United States (US)** to match your OpenAI project region. An organization-wide EU-only inference policy takes precedence over this selection.”

— Docs: Bring Your Own Key, https://docs.augmentcode.com/models/byok.md, undated page, read 22 December 2026.

**every account under each of the three terms**

> “Company will treat your Customer Code and Output as Customer's Confidential Information (in accordance with Section 5) and shall use industry standard methods to protect your Customer Code and Output from unauthorized use, access, or disclosure.”

— Community Terms of Service v1.9, https://www.augmentcode.com/legal/community-terms-of-service, last updated January 14, 2026, read 22 December 2026.

**every account**

> “We may use service providers that operate in other countries and if we transfer your personal information outside of the United States, we shall only do so under appropriate data transfer mechanisms, such as the Standard Contractual Clauses ("SCC"), or take other measures to provide an adequate level of protection.”

— Privacy Policy v1.2, https://www.augmentcode.com/legal/privacy-policy, last updated August 28, 2025, read 22 December 2026.

**every account**

> “We may use this aggregated, de-identified and/or anonymized data and share it with third parties for our lawful business purposes, including to analyze and improve the Service and promote our business.”

— Privacy Policy v1.2, https://www.augmentcode.com/legal/privacy-policy, last updated August 28, 2025, read 22 December 2026.
## I. Registration or approval

- **Applies to:** subscription

  > - **Exclusive Use:** The CLI may not be embed or integrate the into commercially sold or distributed software or services without explicit permission.

  auggie repository LICENSE.md: Custom Proprietary License for Augment CLI, https://raw.githubusercontent.com/augmentcode/auggie/main/LICENSE.md, copyright 2025; no effective date shown; read 22 December 2026. Covers: permission is named for embedding the CLI in commercially sold or distributed software or services; the whole sentence is quoted in C.

- Registration of a client id: not addressed in: Community, Professional and Enterprise Terms of Service, Docs: Login and authentication, ACP Mode, Auggie SDK, CLI licence, auggie README, augment-agent README.

## J. Enforcement

- **Applies to:** subscription

  > If your subscription ends, your right to use the CLI automatically terminates.

  auggie repository LICENSE.md: Custom Proprietary License for Augment CLI, https://raw.githubusercontent.com/augmentcode/auggie/main/LICENSE.md, copyright 2025; no effective date shown; read 22 December 2026. Covers: end of the CLI licence.

- **Applies to:** every account under each of the three terms

  > Company reserves the right to suspend access to the Solution to any Authorized User for whom it has reasonable belief is in violation of any of the rights or restrictions contained in this Section 1.6. Company shall work with Customer in good faith to investigate and resolve the suspected violation and use commercially reasonable efforts to (i) notify Customer ahead of such suspension, except in emergency situations, and (ii) restore access promptly following such investigation and remediation of the violation.

  Community Terms of Service v1.9, https://www.augmentcode.com/legal/community-terms-of-service, last updated January 14, 2026; read 22 December 2026. Covers: suspension and notice; the same words stand in the other two terms.

- **Applies to:** Community terms

  > Company reserves the right to terminate this Agreement at any time upon notice to Customer provided that if Company terminates during the Term without cause and Customer has paid prepaid Fees under an Order, Customer shall be entitled to a refund of any prepaid Fees reduced pro rata to reflect the shortened term.

  Community Terms of Service v1.9, https://www.augmentcode.com/legal/community-terms-of-service, last updated January 14, 2026; read 22 December 2026. Covers: termination without cause and refund; the sentence is not in the other two terms.

- **Applies to:** every account under each of the three terms

  > Either Party may terminate this Agreement immediately upon notice to the other Party if the other Party materially breaches this Agreement, and such breach remains uncured thirty (30) days after receipt of written notice of such breach.

  Community Terms of Service v1.9, https://www.augmentcode.com/legal/community-terms-of-service, last updated January 14, 2026; read 22 December 2026. Covers: termination for breach; the same words stand in the other two terms.

- **Applies to:** every account under each of the three terms

  > If Customer is delinquent in the payment of any undisputed amounts due to Company, Company may suspend its provision of the Solution upon thirty (30) days' advance written notice to Customer.

  Community Terms of Service v1.9, https://www.augmentcode.com/legal/community-terms-of-service, last updated January 14, 2026; read 22 December 2026. Covers: suspension for non-payment; the same words stand in the other two terms.

- **Applies to:** every account under each of the three terms

  > Company may update this Agreement from time to time in its discretion. When changes are made, Company will make a new copy of this Agreement available with the Solution. If Company makes any material changes and Customer has provided an email address to Company, Company will also send an email with an updated copy of this Agreement to Customer at such email address.

  Community Terms of Service v1.9, https://www.augmentcode.com/legal/community-terms-of-service, last updated January 14, 2026; read 22 December 2026. Covers: changes to the terms; the same words stand in the other two terms.

- **Applies to:** Professional terms; Enterprise terms

  > For clarity, the then-current Agreement will govern through the expiration of the then-current Term, and the updated Agreement will be effective upon the commencement of a subsequent Renewal Term.

  Professional Terms of Service v1.9, https://www.augmentcode.com/legal/professional-terms-of-service, last updated August 28, 2025; read 22 December 2026. Covers: when a change takes effect; the same words stand in the Enterprise terms.

## K. Openings

- Free plan, nonprofit, open-source, education or research programme: not addressed in: pricing page, legal index, Docs: Token-Based Pricing, Community, Professional and Enterprise Terms of Service. The Community terms use the words “OSS Code” without defining them.

- **Applies to:** Standard

  > One flat price for your whole team, up to 50 seats with $20 of usage included every month.

  Pricing page, https://www.augmentcode.com/pricing, undated page; read 22 December 2026. Covers: usage included in the plan.

- **Applies to:** Standard, Business

  > Your included usage and any top-ups are pooled across your whole team, up to 50 seats on the Standard and Business plans, with no per-seat charge.

  Pricing page, https://www.augmentcode.com/pricing, undated page; read 22 December 2026. Covers: sharing of the included usage.

- **Applies to:** every account under each of the three terms

  > Company may offer Customer a trial period of the Solution ("Trial"), and/or new "beta" features or tools which Customer may choose to use prior to any potential general commercial release in the Solution ("Beta Use").

  Community Terms of Service v1.9, https://www.augmentcode.com/legal/community-terms-of-service, last updated January 14, 2026; read 22 December 2026. Covers: trials.

## L. Documents not read, and why

- Trust Center (trust.augmentcode.com): blocked by our network settings. Cookie Policy and other documentation pages in the index: not opened. https://www.augmentcode.com/terms-of-service/fair-use: 404. The review-pr README after line 70, the describe-pr repository and the 1.x preview guide: not read.
