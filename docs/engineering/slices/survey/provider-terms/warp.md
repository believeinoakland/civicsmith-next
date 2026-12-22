# Warp

Form: `FORM.md`, evidence only. Day read: 22 December 2026. Quotations are verbatim from the text of each page; line breaks and page markup are removed. The mark […] stands for text left out: between the opening words of a list and the item quoted, or between two passages of one document.

**Kinds of account in the documents read:** Free; Build and Max (individual); Business (per seat); Enterprise; Warp Factories plans Start, Scale and Enterprise. A Warp Platform API is reached with a key made in any of these accounts; a separate API-only account is not described in the documents read.

## A. Governing documents

| Document | URL | Date shown | How read |
|---|---|---|---|
| Warp product and services license agreement | https://www.warp.dev/legal/terms-of-service | last modified December 1, 2026 | full |
| Privacy Notice | https://www.warp.dev/legal/privacy-policy | last modified August 18, 2026 | full |
| Data Processing Addendum | https://www.warp.dev/legal/data-processing-addendum | last modified August 22, 2025 | full |
| Security | https://www.warp.dev/legal/security | no date shown | full |
| Pricing and its questions | https://www.warp.dev/pricing | no date shown | full |
| Warp Agent CLI | https://www.warp.dev/agent-cli | no date shown | part (searched by keyword and the sections quoted) |
| warp repository README | https://raw.githubusercontent.com/warpdotdev/warp/master/README.md | no date shown | full |
| Subprocessors | https://www.warp.dev/legal/subprocessors | last modified October 14, 2026 | full |
| Warp Platform API authentication | https://docs.warp.dev/auth.md | undated page | full |
| Docs: Creating and managing API keys | https://docs.warp.dev/agents/cli/oz-cli/api-keys/ | undated page | full |
| Docs: Access and identity permissions | https://docs.warp.dev/platform/access-and-identity/ | undated page | full |
| Docs: Cloud agent accounts | https://docs.warp.dev/platform/agents/ | undated page | full |
| Docs: Scheduled Agents | https://docs.warp.dev/platform/triggers/scheduled-agents/ | undated page | part (opening, characteristics and common uses) |
| Docs: Bring Your Own API Key | https://docs.warp.dev/agents/inference/bring-your-own-api-key/ | undated page | part (opening, eligibility and comparison table) |
| Docs: Privacy and data control | https://docs.warp.dev/support-and-community/privacy-and-security/privacy/ | undated page | part (all but the telemetry table) |
| Docs: Zero data retention (ZDR) for factory inference | https://docs.warp.dev/factories/zero-data-retention/ | undated page | full |
| Docs: Plans and funding | https://docs.warp.dev/support-and-community/plans-and-billing/plans-and-funding/ | undated page | full |
| Docs: Pricing and billing FAQs | https://docs.warp.dev/support-and-community/plans-and-billing/pricing-faqs/ | undated page | full |
| Docs: Refer a friend and earn rewards | https://docs.warp.dev/support-and-community/community/refer-a-friend/ | undated page | full |
| Client licences (LICENSE-MIT, LICENSE-AGPL) | https://raw.githubusercontent.com/warpdotdev/warp/master/LICENSE-MIT and /LICENSE-AGPL | copyright 2020-2026; AGPL version 3, 19 November 2007 | opened; headings read |
| Open Source | https://www.warp.dev/open-source | no date shown | part (searched by keyword and the sections quoted) |

- **Applies to:** every account

  > THIS AGREEMENT APPLIES TO ANY WARP PRODUCT YOU DOWNLOAD OR ACCESS.

  Warp product and services license agreement, https://www.warp.dev/legal/terms-of-service, last modified December 1, 2026; read 22 December 2026. Covers: what the agreement covers.

- **Applies to:** program

  > Warp's UI framework (the `warpui_core` and `warpui` crates) are licensed under the [MIT license](LICENSE-MIT). The rest of the code in this repository is licensed under the [AGPL v3](LICENSE-AGPL).

  warp repository README, https://raw.githubusercontent.com/warpdotdev/warp/master/README.md, no date shown; read 22 December 2026. Covers: licence of the client program's source.

- **Applies to:** every account

  > Licensee will, and will cause its Authorized Users to, comply with the applicable acceptable use policy from each third-party large language model or artificial intelligence provider (“LLM Provider”) it uses in connection with the Services, as made available by Warp or such LLM Provider to Licensee.

  Warp product and services license agreement, https://www.warp.dev/legal/terms-of-service, last modified December 1, 2026; read 22 December 2026. Covers: model providers' policies.

- **Applies to:** customers with a data processing agreement

  > This Privacy Notice does not apply to personal information we process on behalf of customers that have entered into a data processing agreement with us. In such cases, the data processing agreement and not this Privacy Notice will govern our rights and obligations regarding personal information.

  Privacy Notice, https://www.warp.dev/legal/privacy-policy, last modified August 18, 2026; read 22 December 2026. Covers: where the notice does not apply.

## B. Credential

- **Applies to:** every account

  > Warp supports authentication with a username and password or single sign-on (SSO) through Google or GitHub.

  Security, https://www.warp.dev/legal/security, no date shown; read 22 December 2026. Covers: how a user signs in.

- **Applies to:** every account

  > Licensee shall require Authorized Users to maintain proper password security, and to keep their accounts confidential.

  Warp product and services license agreement, https://www.warp.dev/legal/terms-of-service, last modified December 1, 2026; read 22 December 2026. Covers: care of the account.

- **Applies to:** user's own provider key

  > Bring Your Own API Key (BYOK) is set up by each user: add your own OpenAI, Anthropic, or Google API key (stored on your device) and Warp routes requests to the provider with your key.

  Pricing and its questions, https://www.warp.dev/pricing, no date shown; read 22 December 2026. Covers: where a user's own provider key is kept.

- **Applies to:** Warp Platform API, Oz CLI

  > - **Personal API key** - authenticates as you, with your visibility and access controls. Use a short expiration for ad hoc requests. - **Agent API key** - authenticates as a selected cloud agent rather than as the person who created it. Use one for unattended systems, for example an integration that submits work to a factory's foreman agent.

  Warp Platform API authentication, https://docs.warp.dev/auth.md, undated page; read 22 December 2026. Covers: the kinds of key.

- **Applies to:** Warp Platform API, Oz CLI

  > In the “Expiration” dropdown, choose when it expires. The default is **90 days**; for ad hoc personal keys, change it to **1 day**. […] Copy the raw API key and store it securely. **You won’t be able to see it again after closing the dialog.**

  Docs: Creating and managing API keys, https://docs.warp.dev/agents/cli/oz-cli/api-keys/, undated page; read 22 December 2026. Covers: making a key and its life.

- **Applies to:** Warp Platform API, Oz CLI

  > One expiration choice is required: `--expires-in <DURATION>` (for example, `30d`, `12h`, or `90m`), `--expires-at <RFC3339>` (an exact timestamp), or `--no-expiration`.

  Docs: Creating and managing API keys, https://docs.warp.dev/agents/cli/oz-cli/api-keys/, undated page; read 22 December 2026. Covers: a key without an end date.

- **Applies to:** Warp Platform API, Oz CLI

  > Store keys in an environment variable or secret manager, not in source code.

  Warp Platform API authentication, https://docs.warp.dev/auth.md, undated page; read 22 December 2026. Covers: where a key may be kept.

- **Applies to:** Warp Platform API, Oz CLI

  > API keys start with the prefix `wk-`. […] Its “Scope” column identifies the user or agent the key authenticates as; it is not an editable list of endpoint permissions.

  Docs: Creating and managing API keys, https://docs.warp.dev/agents/cli/oz-cli/api-keys/, undated page; read 22 December 2026. Covers: what a key shows.

- Whether a key shows the plan of the account: not addressed in: Creating and managing API keys, Warp Platform API authentication.

**Warp Agent CLI**

> “Authenticates with a Warp API key instead of the interactive browser login. Use it on machines that can’t open a browser, such as CI runners and remote servers. […] Prefer the `WARP_API_KEY` environment variable, ideally populated from a secret manager.”

— Docs: Warp Agent CLI (text file), https://docs.warp.dev/_llms-txt/warp-agent-cli.txt, undated page, read 22 December 2026.

**Oz CLI, Factory MCP**

> “Automation that runs without a person present, such as a CI pipeline or a headless server, can’t complete the browser sign-in. For those cases, authenticate with an [agent API key](/agents/cli/oz-cli/api-keys/) instead, passed as a bearer token: […] Store API keys in your client’s secret storage, never in a repository.”

— Docs: full text (text of the page /factories/factory-mcp/), https://docs.warp.dev/llms-full.txt, undated page, read 22 December 2026.

**Warp Platform API, Oz CLI**

> “The key type determines who the run acts as, which usage balances it can draw from, and which GitHub credentials it can use.”

— Docs: Creating and managing API keys, https://docs.warp.dev/agents/cli/oz-cli/api-keys/, undated page, read 22 December 2026.
## C. Use through other software

- **Applies to:** every account

  > Licensee agrees that it (and its Authorized Users) will not without express written permission of Warp: […] (vi) use any robot, spider, scraper, data mining tool, data gathering or extraction tool, or any other automated means, to access, collect, copy or record the Services;

  Warp product and services license agreement, https://www.warp.dev/legal/terms-of-service, last modified December 1, 2026; read 22 December 2026. Covers: automated means of access; listed among what the licensee will not do without written permission.

- **Applies to:** Free, Build, Max, Business

  > Use the Warp Agent from any terminal on macOS or Linux, including over SSH.

  Pricing and its questions, https://www.warp.dev/pricing, no date shown; read 22 December 2026. Covers: the provider's own program in other terminals and over SSH.

- **Applies to:** every account

  > “Product” means, collectively, the product(s)purchased by Licensee at https://www.warp.dev/ (to the extent such product(s) are subsequently made available to Licensee by Warp) (including but not limited to Warp Applications, other downloadable apps, application programming interfaces (“APIs”) and tools), as well as any Update made available to Licensee by Warp.

  Warp product and services license agreement, https://www.warp.dev/legal/terms-of-service, last modified December 1, 2026; read 22 December 2026. Covers: the product includes application programming interfaces.

- **Applies to:** Business

  > Run Warp cloud agents on your own infrastructure, including Docker, Kubernetes, or custom internal compute environments.

  Pricing and its questions, https://www.warp.dev/pricing, no date shown; read 22 December 2026. Covers: running on the customer's servers.

- **Applies to:** Warp Platform API, Oz CLI

  > Individual users can run cloud agents via the CLI or API without being part of a team. […] Run cloud agents from CI/CD pipelines * Trigger agents programmatically via API * Use personal secrets for authentication

  Docs: Access and identity permissions, https://docs.warp.dev/platform/access-and-identity/, undated page; read 22 December 2026. Covers: use by command line or interface from other programs and pipelines.

- **Applies to:** Warp Platform API, Oz CLI

  > * **API and SDK** — Programmatic runs from your own backend, scripts, or webhooks via the [Warp Platform API](/factories/api-and-sdk/).

  Docs: Cloud agent accounts, https://docs.warp.dev/platform/agents/, undated page; read 22 December 2026. Covers: programs of the user's own.

- **Applies to:** user's own provider key

  > You can’t connect a Claude consumer subscription to the Warp Agent. For API-key access to your Anthropic account, configure BYOK; Anthropic bills API usage separately from a subscription.

  Docs: Bring Your Own API Key, https://docs.warp.dev/agents/inference/bring-your-own-api-key/, undated page; read 22 December 2026. Covers: another provider's consumer subscription in the Warp Agent.

**every account**

> “The use, copying, redistribution, or publication by Licensee of any part of the website, Product, Documentation or the Services, except as expressly authorized by this Agreement, is prohibited.”

— Warp product and services license agreement, https://www.warp.dev/legal/terms-of-service, last modified December 1, 2026, read 22 December 2026.

**every account, desktop and mobile applications**

> “In addition, to the extent that Warp makes the Services available via a compatible mobile or desktop device (“Warp Applications”), Warp grants to the Licensee and its Authorized Users, solely during the applicable term purchased, a non-exclusive, non-transferable, revocable license to use a compiled code copy of the Warp Applications on one or more mobile or desktop devices owned or leased solely by an Authorized User to exercise the rights granted in this Section, and solely in accordance with this Agreement.”

— Warp product and services license agreement, https://www.warp.dev/legal/terms-of-service, last modified December 1, 2026, read 22 December 2026.

**Warp Platform API, Oz CLI**

> “Authenticate with HTTP Bearer authentication, using a Warp API key or a supported Warp-issued user token. For scripts and agents, use an API key:”

— Warp Platform API authentication, https://docs.warp.dev/auth.md, undated page, read 22 December 2026.

**Warp Platform API**

> “The Warp Platform API lets you run and manage cloud agents from CI/CD pipelines, backend services, scripts, or custom tooling without the Warp desktop app.”

— Docs: full text (text of the page /factories/api-and-sdk/quickstart/), https://docs.warp.dev/llms-full.txt, undated page, read 22 December 2026.

**Warp Platform API**

> “The API lets scripts, CI jobs, and internal services submit work and inspect its results without the desktop app.”

— Docs: Automation Platform (text file), https://docs.warp.dev/_llms-txt/automation-platform.txt, undated page, read 22 December 2026.

**Warp Platform API**

> “The Python SDK is the recommended way to call the API from Python services and scripts.”

— Docs: full text (text of the page /factories/api-and-sdk/), https://docs.warp.dev/llms-full.txt, undated page, read 22 December 2026.

**Warp Factories**

> “[Factory endpoints](/factories/factory-api/) let your own code discover a factory and dispatch a task to it by UID, without knowing which agent handles the work. Use them when a bot, service, or script you control needs to start or check work”

— Docs: full text (text of the page /factories/connect-your-factory/), https://docs.warp.dev/llms-full.txt, undated page, read 22 December 2026.

**Oz CLI**

> “Use an API key when the environment must authenticate on its own, such as CI pipelines, headless servers, VMs, Codespaces, or containers. API keys let the CLI authenticate non-interactively.”

— Docs: Warp Agent CLI (text file), https://docs.warp.dev/_llms-txt/warp-agent-cli.txt, undated page, read 22 December 2026.

**Oz CLI**

> “Your credentials will be stored securely for future CLI use. Interactive login works on both **local** and **remote** machines, and does not require API keys.”

— Docs: Warp Agent CLI (text file), https://docs.warp.dev/_llms-txt/warp-agent-cli.txt, undated page, read 22 December 2026.

**Warp Agent CLI**

> “On a remote or browser-less machine, the CLI can’t launch a browser, but the sign-in screen still shows the verification URL and code. 1. Open the displayed URL in a browser on any device, including another machine. 2. Enter the code shown in the CLI. 3. Return to the CLI. It proceeds automatically once the sign-in is approved.”

— Docs: Warp Agent CLI (text file), https://docs.warp.dev/_llms-txt/warp-agent-cli.txt, undated page, read 22 December 2026.

**Oz CLI**

> “With unmanaged execution, **you orchestrate agent runs** by invoking `oz agent run` directly from your existing CI pipelines, Kubernetes pods, VMs, or dev boxes. The agent runs on whatever host the command is executed from; Warp tracks the session for you but does not start or stop agents. […] Unmanaged works on any platform Warp supports (Linux, macOS, Windows) with no dependency on Docker or any other sandboxing platform.”

— Docs: full text (text of the page /platform/unmanaged-execution/), https://docs.warp.dev/llms-full.txt, undated page, read 22 December 2026.

**individual users; Enterprise**

> “Agents run on Warp-hosted infrastructure Cannot use integrations (Slack, Linear, Jira, GitHub) or self-hosted agents”

— Docs: Access and identity permissions, https://docs.warp.dev/platform/access-and-identity/, undated page, read 22 December 2026.

**teams; Enterprise**

> “Self-hosting - Run agents on your own infrastructure (Enterprise only)”

— Docs: Access and identity permissions, https://docs.warp.dev/platform/access-and-identity/, undated page, read 22 December 2026.

**Enterprise**

> “Self-hosted execution is available exclusively on Warp’s **Enterprise** plan.”

— Docs: full text (text of the page /enterprise/enterprise-features/architecture-and-deployment/), https://docs.warp.dev/llms-full.txt, undated page, read 22 December 2026.

**program source**

> “This License explicitly affirms your unlimited permission to run the unmodified Program. […] You may make, run and propagate covered works that you do not convey, without conditions so long as your license otherwise remains in force.”

— LICENSE-AGPL (GNU Affero General Public License, version 3), https://raw.githubusercontent.com/warpdotdev/warp/master/LICENSE-AGPL, 19 November 2007, read 22 December 2026.

**program source, if modified**

> “if you modify the Program, your modified version must prominently offer all users interacting with it remotely through a computer network (if your version supports such interaction) an opportunity to receive the Corresponding Source of your version by providing access to the Corresponding Source from a network server at no charge, through some standard or customary means of facilitating copying of software.”

— LICENSE-AGPL (GNU Affero General Public License, version 3), https://raw.githubusercontent.com/warpdotdev/warp/master/LICENSE-AGPL, 19 November 2007, read 22 December 2026.

**user's own provider account**

> “You can also sign in with ChatGPT to use your subscription’s included Work and Codex usage in Warp. * Available for individual users and organizations with 10 or fewer employees, subject to Warp's Terms of Service; larger organizations require a Warp Business or Enterprise plan.”

— Pricing and its questions, https://www.warp.dev/pricing, undated page, read 22 December 2026.

**Enterprise**

> “Enterprise admins can also configure team-managed API keys and endpoints: shared provider keys and inference endpoints that work for the whole team, including cloud agents.”

— Pricing and its questions, https://www.warp.dev/pricing, undated page, read 22 December 2026.
## D. Who may use it

- **Applies to:** every account

  > “Authorized User” means any individual (in each case to the extent that Licensee’s license includes, and Licensee pays for, such individual) who is authorized to access the Product, Documentation or Services and exercise the rights licensed by Licensee. Each Authorized User must use a unique identity to access and use the Product unless otherwise licensed, and may access the Services only to the extent licensed by Licensee.

  Warp product and services license agreement, https://www.warp.dev/legal/terms-of-service, last modified December 1, 2026; read 22 December 2026. Covers: who may use an account; one identity for each user.

- **Applies to:** every account

  > Licensee agrees that it (and its Authorized Users) will not without express written permission of Warp: […] (viii) create, register, or use multiple accounts, identities, or devices to circumvent any contractual usage limit, Free Tier allowances, promotional credit, seat limit, or rate limit;

  Warp product and services license agreement, https://www.warp.dev/legal/terms-of-service, last modified December 1, 2026; read 22 December 2026. Covers: several accounts.

- **Applies to:** every account

  > YOU REPRESENT THAT YOU ARE AT LEAST 18YEARS OF AGE.

  Warp product and services license agreement, https://www.warp.dev/legal/terms-of-service, last modified December 1, 2026; read 22 December 2026. Covers: age.

- **Applies to:** use of own provider keys

  > Self-serve API keys, SuperGrok subscriptions, and custom inference endpoints are available to individual users and organizations with 10 or fewer employees, subject to Warp's Terms of Service; larger organizations require a Warp Business or Enterprise plan.

  Pricing and its questions, https://www.warp.dev/pricing, no date shown; read 22 December 2026. Covers: size of organization.

- Volunteers or members of a group: not addressed in: license agreement, Pricing, Plans and funding, Pricing and billing FAQs, Access and identity permissions.

- **Applies to:** teams

  > A [Warp team](/platform/teams-and-admin-controls/) groups people and resources so you can manage membership, access, and settings. Teams are available on self-serve plans, including Free, and Enterprise plans.

  Docs: Access and identity permissions, https://docs.warp.dev/platform/access-and-identity/, undated page; read 22 December 2026. Covers: what an individual and a team each have.

- **Applies to:** Free

  > The Free plan is available to developers at any company size.

  Docs: Plans and funding, https://docs.warp.dev/support-and-community/plans-and-billing/plans-and-funding/, undated page; read 22 December 2026. Covers: size of organization on the Free plan.

- **Applies to:** every account

  > Sharing an email domain does not create a paid team subscription. You can use Warp individually or [create a team](/knowledge-and-collaboration/teams/) to share resources.

  Docs: Pricing and billing FAQs, https://docs.warp.dev/support-and-community/plans-and-billing/pricing-faqs/, undated page; read 22 December 2026. Covers: sharing an email domain; teams.

**every account**

> “Subject to and in consideration of timely payment by the Licensee of the license fees hereunder, and of Licensee’s compliance with the other terms and conditions of this Agreement, Warp hereby grants to the Licensee and its Authorized Users, solely during the applicable term purchased, a royalty free, limited, personal, non-exclusive, non-transferable (except as otherwise expressly allowed by this Agreement) license to: (i) access (via the Internet address provided to Licensee by Warp), download and use the Product solely from https://www.warp.dev/, for the number of Authorized Users for which Licensee has a current Subscription, and subject to (a) Section 1.3 of this Agreement and (b) any limitations provided for on Warp’s product pricing page located at https://www.warp.dev/pricing, initially effective as of the Effective Date of this Agreement and subsequently as in effect on each renewal date; and (ii) use the Documentation, training materials or other materials supplied by Warp to enable such licensed rights.”

— Warp product and services license agreement, https://www.warp.dev/legal/terms-of-service, last modified December 1, 2026, read 22 December 2026.

**every account**

> “Licensee is responsible for the actions of its Authorized Users, of anybody accessing the Cloud Infrastructure using the credentials of any Authorized User (unless such access was due to Warp’s actions), and of any other individuals to whom Licensee has given access to the Services.”

— Warp product and services license agreement, https://www.warp.dev/legal/terms-of-service, last modified December 1, 2026, read 22 December 2026.
## E. Serving others

- **Applies to:** every account

  > Licensee agrees that it (and its Authorized Users) will not without express written permission of Warp: […] (ii) make the Services or Documentation available to, or use the Services or Documentation for the benefit of, anyone other than Licensee; (iii) assign, transfer, sell, resell, license, sublicense, distribute, rent or lease the Services or Documentation, or include any Services or Documentation in a service bureau or outsourcing offering;

  Warp product and services license agreement, https://www.warp.dev/legal/terms-of-service, last modified December 1, 2026; read 22 December 2026. Covers: others, resale and service bureau; listed among what the licensee will not do without written permission.

**every account**

> “Licensee agrees that it (and its Authorized Users) will not without express written permission of Warp: […] (iv) permit direct or indirect access to or use of the Services or Documentation in a way that circumvents any contractual usage limit; […] (x) engage in any activity that Warp determines, in its reasonable discretion, is fraudulent, abusive, or gaming of pricing, billing, promotions, or usage limits.”

— Warp product and services license agreement, https://www.warp.dev/legal/terms-of-service, last modified December 1, 2026, read 22 December 2026.
## F. Automation

- **Applies to:** Free

  > Limited cloud agents accessCloud connected, background agents that run automatically from schedules, CI, webhooks, or integration events.

  Pricing and its questions, https://www.warp.dev/pricing, no date shown; read 22 December 2026. Covers: unattended agents.

- **Applies to:** every account

  > In addition, Licensee and its Authorized Users will not […] (ii) take any action that imposes, or may impose at Warp’s reasonable discretion, an unreasonable or disproportionately large load on the Cloud Infrastructure;

  Warp product and services license agreement, https://www.warp.dev/legal/terms-of-service, last modified December 1, 2026; read 22 December 2026. Covers: load.

- **Applies to:** Warp Platform API, Oz CLI

  > **Other unattended runs** - Use an agent key for a [cloud agent](/platform/agents/) on your team when requests must act as that agent rather than as you.

  Docs: Creating and managing API keys, https://docs.warp.dev/agents/cli/oz-cli/api-keys/, undated page; read 22 December 2026. Covers: which key for unattended work.

- **Applies to:** every account

  > Warp’s Scheduled Agents let you run cloud agents automatically on a **recurring schedule**. They are designed for routine, repeatable tasks that should happen without manual intervention, such as dead code cleanup, dependency maintenance, issue triage, or periodic refactors.

  Docs: Scheduled Agents, https://docs.warp.dev/platform/triggers/scheduled-agents/, undated page; read 22 December 2026. Covers: scheduled runs.

- **Applies to:** every account

  > If auto-reload is enabled, unattended runs can trigger repeated purchases, subject to the team’s [monthly purchase limit](/support-and-community/plans-and-billing/purchasing-usage/#configuring-a-monthly-spend-limit).

  Docs: Plans and funding, https://docs.warp.dev/support-and-community/plans-and-billing/plans-and-funding/, undated page; read 22 December 2026. Covers: what unattended runs may spend.

**cloud agents**

> “Warp cloud agents can run unattended from schedules, team tools, CI, the Oz CLI, or the API. Use them when you want an agent to keep working after you leave your terminal, react to external events, or run recurring maintenance without a human starting each run.”

— Docs: full text (text of the page /guides/agent-workflows/how-to-run-unattended-agents/), https://docs.warp.dev/llms-full.txt, undated page, read 22 December 2026.

**Warp Agent CLI**

> “Starts new conversations with auto-approve enabled, so the agent runs actions without asking for approval first.”

— Docs: Warp Agent CLI (text file), https://docs.warp.dev/_llms-txt/warp-agent-cli.txt, undated page, read 22 December 2026.

**cloud agents**

> “Runs without a user context, such as unattended automations, cannot use personal secrets.”

— Docs: Automation Platform (text file), https://docs.warp.dev/_llms-txt/automation-platform.txt, undated page, read 22 December 2026.

**cloud agents**

> “* **Event-driven tasks** - Investigate an issue, review a pull request, or examine failed-build logs when an integration or API request starts work. * **Parallel work** - Divide a larger task into bounded changes, give agents separate working copies, and coordinate their results for review. * **Recurring maintenance** - Check dependencies, generate tests, or propose documentation updates on a schedule.”

— Docs: Automation Platform (text file), https://docs.warp.dev/_llms-txt/automation-platform.txt, undated page, read 22 December 2026.

**teams**

> “Agent API key runs - Draw from eligible shared team usage, not the team owner’s personal included allowance. Cloud agents do not receive a separate per-seat allowance.”

— Docs: Plans and funding, https://docs.warp.dev/support-and-community/plans-and-billing/plans-and-funding/, undated page, read 22 December 2026.
## G. Use of the output and subject matter

- **Applies to:** every account

  > In addition, Licensee and its Authorized Users will not (i) access the Services for, or upload to the Cloud Infrastructure, anything unlawful, misleading, malicious or discriminatory;

  Warp product and services license agreement, https://www.warp.dev/legal/terms-of-service, last modified December 1, 2026; read 22 December 2026. Covers: content.

- **Applies to:** every account

  > Licensee shall not, and shall ensure that its Authorized Users do not, transmit to Warp or through the Services any data subject to heightened security requirements by law, regulation or contract (for example, data subject to GLBA, FERPA, COPPA, PCI-DSS or HIPAA and their international equivalents), biometric data, or racial, ethnic, political-opinion or sexual-orientation data (“Licensee Excluded Data”).

  Warp product and services license agreement, https://www.warp.dev/legal/terms-of-service, last modified December 1, 2026; read 22 December 2026. Covers: data that may not be sent, biometric and political-opinion data among it.

- **Applies to:** every account

  > LICENSEE WILL USE DISCRETION AND INDEPENDENT JUDGMENT BEFORE RELYING ON, SHARING OR OTHERWISE USING THE RESULTS GENERATED BY THE AI TECHNOLOGY AND PROVIDED TO LICENSEE THROUGH THE SERVICES (“OUTPUT”).

  Warp product and services license agreement, https://www.warp.dev/legal/terms-of-service, last modified December 1, 2026; read 22 December 2026. Covers: reliance on the output.

- Naming or evaluating real people, public officials, public records, journalism, research or public-interest work, political campaigning or lobbying, legal matters, decisions that affect people, surveillance or profiles: not addressed in: license agreement.

**cloud agents**

> “This error is returned when: * The task prompt contains content that violates Warp’s usage policies * The environment setup commands contain patterns flagged as potentially harmful * The automated content classifier determines the task should be blocked”

— Docs: full text (text of the page /factories/api-and-sdk/troubleshooting/errors/content-policy-violation/), https://docs.warp.dev/llms-full.txt, undated page, read 22 December 2026.

**cloud agents with Computer Use**

> “* **Avoid sensitive data** - Do not pass API keys, authentication tokens, or personal information to agents using Computer Use”

— Docs: full text (text of the page /agents/capabilities/computer-use/), https://docs.warp.dev/llms-full.txt, undated page, read 22 December 2026.

**customers with a data processing agreement**

> “Licensee is responsible for the lawfulness of Personal Data processing under or in connection with the services. Licensee will (i) provide all required notices and obtain all required consents, permissions and rights necessary under applicable Data Protection Law for Warp to lawfully Process Personal Data for the purposes contemplated by the Agreement; (ii) make appropriate use of the services to ensure a level of security appropriate to the particular content of the Personal Data; (iii) comply with all Data Protection Law applicable to the collection of Personal Data and the transfer of such Personal Data to Warp; and (iv) ensure its processing instructions comply with applicable laws (including applicable Data Protection Law).”

— Data Processing Addendum, https://www.warp.dev/legal/data-processing-addendum, last modified August 22, 2025, read 22 December 2026.
## H. Data

- **Applies to:** every account

  > Licensee hereby grants to Warp a non-exclusive, transferable and sublicensable (solely as set forth herein), worldwide, royalty free license to use, reproduce, modify and perform the Licensee Data as reasonably required to operate, provide, improve (including training) the Services.

  Warp product and services license agreement, https://www.warp.dev/legal/terms-of-service, last modified December 1, 2026; read 22 December 2026. Covers: licence over the user's data, training among its purposes.

- **Applies to:** every account

  > Individual level: Any user can enable full ZDR for their own account by disabling Help Improve Warp in Settings > Privacy. Organization-wide: On the Business and Enterprise plans, admins can enforce ZDR for all members by default via the admin panel, ensuring team-wide compliance without relying on individual settings.

  Pricing and its questions, https://www.warp.dev/pricing, no date shown; read 22 December 2026. Covers: zero retention, how it is turned on.

- **Applies to:** every account

  > Zero Data Retention applies to Warp-provided inference only. If you use your own API key, SuperGrok subscription, custom endpoint, or LLM, requests are sent directly to your provider under your own account and terms.

  Pricing and its questions, https://www.warp.dev/pricing, no date shown; read 22 December 2026. Covers: limits of zero retention.

- **Applies to:** every account

  > For Warp AI, all data is sent through a proxy to US-hosted, enterprise-level APIs. A Zero Data Retention policy is available on Warp's Enterprise plan.

  Security, https://www.warp.dev/legal/security, no date shown; read 22 December 2026. Covers: the same subject on the Security page.

- **Applies to:** every account

  > AI Inputs and Outputs: if you use certain AI features, such as Active AI and Agent Mode, we may collect the prompts and inputs you submit and the outputs you receive. You can control our collection of these inputs and outputs at any time in your settings.

  Privacy Notice, https://www.warp.dev/legal/privacy-policy, last modified August 18, 2026; read 22 December 2026. Covers: collection of prompts and outputs.

- **Applies to:** every account

  > Any data supplied to Warp by users or companies is stored on Google Cloud Platform. Database locations are in the United States.

  Security, https://www.warp.dev/legal/security, no date shown; read 22 December 2026. Covers: location.

- **Applies to:** every account

  > Terminating this Agreement, canceling your account or otherwise unsubscribing does not delete Licensee Data. Licensee may delete Licensee Data: (1) at any time at https://app.warp.dev/data_management (2) by deleting Licensee’s team/workspace, or (3) by contacting Warp within thirty (30) days of termination to request a deletion.

  Warp product and services license agreement, https://www.warp.dev/legal/terms-of-service, last modified December 1, 2026; read 22 December 2026. Covers: deletion.

- **Applies to:** customers whose data the addendum covers

  > Warp will notify Licensee by email prior to the appointment of a new Subprocessor.

  Data Processing Addendum, https://www.warp.dev/legal/data-processing-addendum, last modified August 22, 2025; read 22 December 2026. Covers: new sub-processors; the addendum lists them in an annex.

- **Applies to:** every account

  > This Agreement shall be governed by and construed in accordance with the laws of the State of New York without regard to the conflict of law provisions thereof.

  Warp product and services license agreement, https://www.warp.dev/legal/terms-of-service, last modified December 1, 2026; read 22 December 2026. Covers: governing law.

- **Applies to:** every account

  > Develop new products and Service, and improve existing products and features of the Service, including by training, fine-tuning and improving the performance of models that support our AI features;

  Privacy Notice, https://www.warp.dev/legal/privacy-policy, last modified August 18, 2026; read 22 December 2026. Covers: training among the uses of personal information.

- **Applies to:** every account

  > The length of time we retain personal information will be determined based upon the following criteria: the length of time your personal information remains relevant; the length of time it is reasonable to keep records to demonstrate that we have fulfilled our duties and obligations; any limitation periods within which claims might be made; any retention periods prescribed by law or recommended by regulators, professional bodies or associations; the type of contract we have with you, and our business interest in keeping such information as stated in this Privacy Notice.

  Privacy Notice, https://www.warp.dev/legal/privacy-policy, last modified August 18, 2026; read 22 December 2026. Covers: retention.

- **Applies to:** every account

  > In the context of providing you with our Service, we may transfer your personal information to our affiliates and service providers in the United States and other jurisdictions.

  Privacy Notice, https://www.warp.dev/legal/privacy-policy, last modified August 18, 2026; read 22 December 2026. Covers: transfers.

- **Applies to:** every account

  > Warp’s ZDR agreements apply to supported models on every plan when Warp supplies the provider account. Using Warp’s provider account is called Warp-managed inference. For requests covered by these agreements, providers don’t use your prompts or responses for model training. Some models require provider retention. [Model choice](/agents/inference/model-choice/#models-requiring-provider-retention) lists those models.

  Docs: Privacy and data control, https://docs.warp.dev/support-and-community/privacy-and-security/privacy/, undated page; read 22 December 2026. Covers: what model providers may keep, and its exceptions.

- **Applies to:** every account

  > In the Warp app, **Help improve Warp** controls product analytics and eligible content collection for service improvement, including AI interactions and console content. […] Turning it off stops that analytics and content collection, subject to [organization-enforced settings](/enterprise/team-management/admin-panel/#privacy-settings).

  Docs: Privacy and data control, https://docs.warp.dev/support-and-community/privacy-and-security/privacy/, undated page; read 22 December 2026. Covers: what Warp itself collects, and the setting.

- **Applies to:** cloud agents, Factories

  > Warp stores transcripts, prompt attachments, and uploaded artifacts so you can revisit runs, even with analytics turned off.

  Docs: Zero data retention (ZDR) for factory inference, https://docs.warp.dev/factories/zero-data-retention/, undated page; read 22 December 2026. Covers: stored run history.

- **Applies to:** customers with a data processing agreement

  > Warp certifies that it will not (a) “sell” or “share” (as defined in the CCPA) the Personal Data; (b) retain, use, combine or disclose the Personal Data for any purpose other than as permitted under this DPA and in accordance with the Agreement; or (c) retain, use, or disclose the Personal Data other than in the context of the direct relationship with Licensee in accordance with the Agreement.

  Data Processing Addendum, https://www.warp.dev/legal/data-processing-addendum, last modified August 22, 2025; read 22 December 2026. Covers: limits on use of personal data.

- **Applies to:** customers with a data processing agreement

  > If Licensee objects to the appointment of such Subprocessor within ten (10) days, it may terminate the portion of the services that cannot be provided without such Subprocessor on written notice to Warp that includes Licensee’s legitimate and documented grounds for non-approval.

  Data Processing Addendum, https://www.warp.dev/legal/data-processing-addendum, last modified August 22, 2025; read 22 December 2026. Covers: objection to a new sub-processor.

- **Applies to:** every account

  > AI-enabled functionality Anthropic, PBC United States AI-enabled functionality AutoInfra, Inc. (Morph LLM) United States AI-enabled functionality Fireworks.ai, Inc. United States AI-enabled functionality OpenAI, L.L.C. United States

  Subprocessors, https://www.warp.dev/legal/subprocessors, last modified October 14, 2026; read 22 December 2026. Covers: sub-processors for AI features named on the list; the list also names hosting, billing and support suppliers.

**user's own provider key**

> “When you select a provider model with a key icon, your prompt, context, and key pass through Warp’s servers to that provider. Warp does not retain your personal API key. Caution Personal BYOK keys work for local Warp Agent runs, not cloud runs.”

— Docs: Bring Your Own API Key, https://docs.warp.dev/agents/inference/bring-your-own-api-key/, undated page, read 22 December 2026.

**every account**

> “In addition, Licensee understands that certain portions of the Services may allow other users to view, edit, share, and/or otherwise interact with Licensee Data. By providing or sharing Licensee Data on or through the Services (either publicly or to specific users), Licensee grants the right and license to each such user to view, edit, share, use and/or otherwise interact with such Licensee Data in accordance with the specific account settings and this Agreement.”

— Warp product and services license agreement, https://www.warp.dev/legal/terms-of-service, last modified December 1, 2026, read 22 December 2026.

**every account**

> “Warp shall have the right to (i) use such System and Usage Data for the purpose of analytics, to improve and enhance the Product and Services, and for other development, diagnostic and corrective purposes in connection with the Warp offerings, and (ii) disclose such data to third party entities who may assist Warp with such activities described in clause (i) solely in aggregate or other de-identified form from which neither Licensee nor any Authorized User may be identified. Without limiting the foregoing, Warp may (a) use and disclose System and Usage Data for any purpose, provided that it is aggregated or de-identified such that neither Licensee nor any Authorized User can be identified; and (b) use System and Usage Data in identifiable form as reasonably necessary to provide and secure the Services, calculate and verify fees, verify compliance with and enforce this Agreement, and detect and prevent Fraudulent Activity or Abuse.”

— Warp product and services license agreement, https://www.warp.dev/legal/terms-of-service, last modified December 1, 2026, read 22 December 2026.

**every account**

> “To the extent that Warp processes any Personal Data (as defined in the DPA referenced below) contained in Licensee Data that is subject to Data Protection Legislation (as defined in the DPA), on Licensee’s behalf, in the provision of the Product, the Data Processing Addendum (“DPA”) currently available at: https://www.warp.dev/data-processing-addendum is hereby deemed part of this Agreement and incorporated herein by reference.”

— Warp product and services license agreement, https://www.warp.dev/legal/terms-of-service, last modified December 1, 2026, read 22 December 2026.

**every account**

> “You may choose to enable or use features that require or allow us to store some content from your terminal sessions. Examples of these features are Cloud History, Block Sharing, Active AI and Agent Mode. However, you will have the option not to share terminal data with our servers. Moreover, we will provide tools for deleting and exporting that data.”

— Privacy Notice, https://www.warp.dev/legal/privacy-policy, last modified August 18, 2026, read 22 December 2026.

**every account**

> “Legal Obligations and Rights: We may disclose personal information to third parties, such as legal advisors and law enforcement: In connection with the establishment, exercise, or defense of legal claims; To comply with laws and regulations or to respond to lawful requests and legal process; To protect our rights and property and the rights and property of our agents, customers, and others, including to enforce our agreements, policies, and terms of use;”

— Privacy Notice, https://www.warp.dev/legal/privacy-policy, last modified August 18, 2026, read 22 December 2026.

**every account**

> “Advertising Partners: We may share personal information with third-party advertising partners to help us promote our Service and expand our business. Our advertising partners may include social media companies and other third-party websites and services through which we serve advertising to you and others based on your interests.”

— Privacy Notice, https://www.warp.dev/legal/privacy-policy, last modified August 18, 2026, read 22 December 2026.

**every account**

> “You own your data that is securely stored on Google Cloud Platform servers by Warp. You may delete your data at any time. Data provided to Warp is never sold to third parties.”

— Security, https://www.warp.dev/legal/security, undated page, read 22 December 2026.

**customers with a data processing agreement**

> “If there is any conflict between this DPA and the Agreement, this DPA will prevail to the extent of that conflict in connection with the Processing of Personal Data.”

— Data Processing Addendum, https://www.warp.dev/legal/data-processing-addendum, last modified August 22, 2025, read 22 December 2026.

**cloud agents**

> “Warp always retains what it needs to operate the platform: user and organization settings, agent and factory configuration, orchestration and lifecycle metadata, trigger and integration metadata, operational logs, and usage and billing.”

— Docs: Automation Platform (text file), https://docs.warp.dev/_llms-txt/automation-platform.txt, undated page, read 22 December 2026.

**personal conversations; cloud agents**

> “When **Store AI conversations in the cloud** is on, your personal Terminal conversations sync as you interact with the agent. When it’s off, those conversations are stored only on your device. […] Factory and other cloud agent runs still store their transcripts, attachments, and artifacts independently of this setting.”

— Docs: full text (text of the page /agents/local-agents/cloud-conversations/), https://docs.warp.dev/llms-full.txt, undated page, read 22 December 2026.

**Enterprise**

> “Enterprise adds enforced secret redaction, a control restricting direct API inference to the US, and customer-hosted storage. The inference control is not an all-data residency guarantee.”

— Docs: full text (text of the page /enterprise/team-management/admin-panel/), https://docs.warp.dev/llms-full.txt, undated page, read 22 December 2026.

**Enterprise**

> “Self-hosted agent data storage lets your team keep cloud agent run data — conversation transcripts, artifacts, and prompt attachments — in cloud storage you own, instead of Warp-managed storage. The Automation Platform still orchestrates every run and routes model inference. Note Self-hosted agent data storage is only available on Enterprise plans.”

— Docs: full text (text of the page /factories/self-hosting/data-storage/), https://docs.warp.dev/llms-full.txt, undated page, read 22 December 2026.

**Warp Factories, Enterprise**

> “Self-hosting execution does not establish provider ZDR or move saved run data.”

— Docs: Zero data retention (ZDR) for factory inference, https://docs.warp.dev/factories/zero-data-retention/, undated page, read 22 December 2026.
## I. Registration or approval

- **Applies to:** every account

  > Licensee agrees that it (and its Authorized Users) will not without express written permission of Warp:

  Warp product and services license agreement, https://www.warp.dev/legal/terms-of-service, last modified December 1, 2026; read 22 December 2026. Covers: written permission; the list that follows is quoted in C, D and E.

- Registration of a client id: not addressed in: license agreement, Pricing, Warp Platform API authentication, Creating and managing API keys.

- **Applies to:** Team, agent and worker keys

  > Creating team-owned agent or worker keys requires permission to manage team API keys. For an agent key, you also need permission to act as the selected agent.

  Docs: Creating and managing API keys, https://docs.warp.dev/agents/cli/oz-cli/api-keys/, undated page; read 22 December 2026. Covers: permission inside a team.

## J. Enforcement

- **Applies to:** every account

  > In addition, this Agreement, and any license granted hereby, may be suspended or terminated immediately by Warp upon its reasonable determination that (i) Licensee’s use of the Product or Services poses a threat to the secure or reliable provision of Services to other customers, or to the Cloud Infrastructure, or to the data contained therein; or (ii) Licensee breaches any of its obligations in Section 1.3 of this Agreement; or (iii) Licensee has engaged in, or Warp reasonably suspects Licensee has engaged in, Fraudulent Activity or Abuse (including attempts to circumvent Free Tier limits, usage caps, or promotional programs). Warp may implement technical or administrative measures to block or restrict access associated with an account, device, payment instrument, organization, IP address, or other identifier. Warp has no obligation to disclose the specific anti-abuse methods used.

  Warp product and services license agreement, https://www.warp.dev/legal/terms-of-service, last modified December 1, 2026; read 22 December 2026. Covers: immediate suspension or termination.

- **Applies to:** every account

  > This Agreement and any Subscription may be terminated by either party upon notice if the other party breaches any material term or condition of this Agreement and fails to remedy the breach within thirty (30) days after being given notice thereof (excluding failure to pay, which may be terminated in accordance with Section 3.2).Licensee may terminate a Subscription at any time in Licensee’s account settings, with termination effective at the end of the prepaid Subscription term.

  Warp product and services license agreement, https://www.warp.dev/legal/terms-of-service, last modified December 1, 2026; read 22 December 2026. Covers: termination for breach, and notice.

- **Applies to:** every account

  > Upon Warp’s reasonable suspicion of Licensee’s material breach of this Agreement, and with at least 7 days prior notice, Warp may inspect such records to confirm Licensee’s compliance with the terms of this Agreement and applicable Services purchased.

  Warp product and services license agreement, https://www.warp.dev/legal/terms-of-service, last modified December 1, 2026; read 22 December 2026. Covers: inspection of records.

**every account**

> “Request failed with error: ErrorStatus (403, “Your account has been blocked from using AI features”) […] This message means your account has been blocked from using AI features, typically due to a violation of our [Terms of Service](https://www.warp.dev/legal/terms-of-service) or suspected abuse (e.g. attempting to bypass credit or token limits). To resolve or clarify this, please contact our team at <appeals@warp.dev> if you believe this was an error. We’ll review your case and respond as soon as possible.”

— Docs: full text (text of the page /agents/getting-started/faqs/), https://docs.warp.dev/llms-full.txt, undated page, read 22 December 2026.
## K. Openings

- **Applies to:** every account

  > At this time, Warp does not offer discounts for students, non-profits, or open-source teams. We recommend Warp's Free plan, which includes the core terminal features plus support for bringing your own AI inference.

  Pricing and its questions, https://www.warp.dev/pricing, no date shown; read 22 December 2026. Covers: discounts and the free plan.

- **Applies to:** Build, Max, Business

  > These amounts cover usage in the Warp app, Warp Agent CLI, and Oz cloud agents.

  Pricing and its questions, https://www.warp.dev/pricing, no date shown; read 22 December 2026. Covers: included usage.

- **Applies to:** teams of ten or more engineers

  > Teams of 10+ engineers can get personalized help plus free Factories credits* to get started Schedule a 30 min call with a Factories specialist Schedule session *based on team size and pilot scope

  Open Source, https://www.warp.dev/open-source, no date shown; read 22 December 2026. Covers: credits for Factories.

- **Applies to:** every account

  > Warp does not currently offer student or non-profit discounts or program credits.

  Docs: Plans and funding, https://docs.warp.dev/support-and-community/plans-and-billing/plans-and-funding/, undated page; read 22 December 2026. Covers: discounts and credits.

- **Applies to:** Free

  > Warp-provided inference is pay-as-you-go on Free plans. […] On Free plans, you can [purchase usage](/support-and-community/plans-and-billing/purchasing-usage/#buying-usage) or [bring your own inference](/agents/inference/bring-your-own-api-key/) without subscribing.

  Docs: Plans and funding, https://docs.warp.dev/support-and-community/plans-and-billing/plans-and-funding/, undated page; read 22 December 2026. Covers: what the Free plan pays for.

- **Applies to:** open-source teams

  > Open-source teams can also build and run the client directly;

  Docs: Pricing and billing FAQs, https://docs.warp.dev/support-and-community/plans-and-billing/pricing-faqs/, undated page; read 22 December 2026. Covers: the client program.

- **Applies to:** every account

  > We give out themes, swag, and other perks as thanks for helping to grow our community.

  Docs: Refer a friend and earn rewards, https://docs.warp.dev/support-and-community/community/refer-a-friend/, undated page; read 22 December 2026. Covers: rewards for referrals: themes and goods.

## L. Documents not read, and why

- Trust Center (trust.warp.dev): blocked by our network settings.
- Product documentation (docs.warp.dev): the pages listed in A were read; the remaining pages (terminal features, factories, integrations, guides, API reference) were not opened. Warp Agent CLI and Open Source pages: read in part; they are product pages. Cookie Notice, blog, get-started page: not opened. Model providers' own terms: outside this form.
