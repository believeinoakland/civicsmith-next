# Amp

Form: `FORM.md`, evidence only. Day read: 22 December 2026. Quotations are verbatim from the text of each page; line breaks and page markup are removed. The mark […] stands for text left out between the opening words of a list and the item quoted.

**Kinds of account in the documents read:** Hobby (free, pay-as-you-go credits); Individual (Megawatt, Gigawatt); Teams workspace; Enterprise (order form). No separate API-only account is described in the documents read; access tokens belong to a user or a workspace service account.

## A. Governing documents

| Document | URL | Date shown | How read |
|---|---|---|---|
| Amp License Terms | https://ampcode.com/terms | last updated December 18, 2026 | full |
| Acceptable Use Policy | https://ampcode.com/terms/aup | last updated September 10, 2026 | full |
| Data Processing Addendum | https://ampcode.com/terms/dpa | last updated December 21, 2026 | full |
| Privacy Policy | https://ampcode.com/privacy-policy | last updated December 1, 2026 | full |
| Security Reference | https://ampcode.com/security | update entry of October 22, 2026 | full, except the end of the bug bounty terms |
| Subprocessors | https://ampcode.com/security/subprocessors | no date shown | full |
| Pricing | https://ampcode.com/pricing | no date shown | full |
| Docs: Pricing | https://ampcode.com/docs/markdown/pricing | last modified 2026-11-17 | full |
| News: Amp Free Is Ad-Free | https://ampcode.com/news/amp-free-is-ad-free | March 30, 2026, updated 2026-05-23 | full |
| Amp for Students & Teachers | https://ampcode.com/edu | no date shown | full |
| Docs: SDK | https://ampcode.com/docs/markdown/sdk | last modified 2026-09-18 | part (first sections) |
| Docs: Execute Mode | https://ampcode.com/docs/markdown/cli/execute-mode | last modified 2026-11-25 | full |
| Docs: Workspaces | https://ampcode.com/docs/markdown/collaborate/workspaces | no date shown | part (searched by keyword and the sections quoted) |
| Docs: Minimal Data Retention | https://ampcode.com/docs/markdown/enterprise/minimal-data-retention | last modified 2026-11-03 | full |

- **Applies to:** every account

  > You agree to use the Services in accordance with our Acceptable Use Policy, which is incorporated into and forms part of this Agreement. If You use the Services under an Enterprise Order Form, references to “You” and “Your” in these Terms include the Customer, the Customer is bound by this Agreement with respect to its workspace, and the Customer is responsible for its Users’ compliance with this Agreement.

  Amp License Terms, https://ampcode.com/terms, last updated December 18, 2026; read 22 December 2026. Covers: the documents that form the agreement, and Enterprise.

- **Applies to:** Hobby, Individual, Teams, Enterprise

  > On Enterprise, yes: we can sign an MSA, a DPA, and custom terms. Contact us to start. Hobby, Individual, and Teams use our standard Terms of Service.

  Pricing, https://ampcode.com/pricing, no date shown; read 22 December 2026. Covers: which terms go with which plan.

- **Applies to:** every account

  > If You use Amp in conjunction with another product, you must also follow that product’s AUP.

  Acceptable Use Policy, https://ampcode.com/terms/aup, last updated September 10, 2026; read 22 December 2026. Covers: other products' policies.

- **Applies to:** every account
  > This DPA applies automatically, without signature, when Customer accepts the Agreement, and governs Amp’s Processing of Customer Personal Data. If Customer and Amp have signed a separate data processing agreement covering the Services, that agreement applies instead of this DPA.

  Data Processing Addendum, https://ampcode.com/terms/dpa, last updated December 21, 2026; read 22 December 2026. Covers: how the data addendum applies.

## B. Credential

- **Applies to:** every account

  > Once installed, add your access token to the environment. You can access your access token in [Security Settings](https://ampcode.com/settings/security#access-token).

  Docs: SDK, https://ampcode.com/docs/markdown/sdk, last modified 2026-09-18; read 22 December 2026. Covers: the token and where it is found.

- **Applies to:** every account

  > Use an access token from Settings, which starts with `sgamp_`. The CLI rejects the short-lived session token that `amp login` stores, because it expires within an hour and cannot be refreshed from an environment variable.

  Docs: Execute Mode, https://ampcode.com/docs/markdown/cli/execute-mode, last modified 2026-11-25; read 22 December 2026. Covers: two kinds of credential and the life of the sign-in token.

- **Applies to:** Teams, Enterprise

  > Scoped access tokens (`amp_pat_`) are automatically restricted to the service account's workspace, carry only the scopes you select, and can be created or revoked independently of the full-access key.

  Docs: Workspaces, https://ampcode.com/docs/markdown/collaborate/workspaces, no date shown; read 22 December 2026. Covers: a service account's scoped token.

- **Applies to:** Teams, Enterprise

  > Amp shows the key only once.

  Docs: Workspaces, https://ampcode.com/docs/markdown/collaborate/workspaces, no date shown; read 22 December 2026. Covers: a service account's full-access key.

- Lifetime of the `sgamp_` token, and whether a token shows the plan: not addressed in: Execute Mode, SDK (part), Workspaces (part).

**Teams, Enterprise**

> “Anyone who can prompt a service account's threads, or who holds its full-access key or access tokens, can use everything the account is connected to. **Only add credentials you are comfortable giving to all members of your workspace.**”

— Docs: Workspaces, https://ampcode.com/docs/markdown/collaborate/workspaces, last modified 2026-12-21, read 22 December 2026.

**every account**

> “If an Amp access token is publicly leaked, you can revoke it by calling POST /api/revoke with the leaked token in the Authorization: Bearer header: […] The endpoint invalidates the token and generates a new one.”

— Security Reference, https://ampcode.com/security, update entry of October 22, 2026, read 22 December 2026.
## C. Use through other software

- **Applies to:** every account

  > The Amp SDK allows you to programmatically use the Amp agent in your TypeScript or Python programs.

  Docs: SDK, https://ampcode.com/docs/markdown/sdk, last modified 2026-09-18; read 22 December 2026. Covers: Amp driven by other programs.

- **Applies to:** free account; free credits

  > Free usage must be used through Amp. Free credits, free tier usage, and Amp Free usage may only be used through Amp products and services. You may not use free usage as raw inference or as a generic model backend outside the Amp product experience.

  Acceptable Use Policy, https://ampcode.com/terms/aup, last updated September 10, 2026; read 22 December 2026. Covers: where free usage may be used.

- **Applies to:** every account

  > For non-interactive environments, such as scripts and CI/CD pipelines, set your [access token](/settings/security#access-token) in an environment variable:

  Docs: Execute Mode, https://ampcode.com/docs/markdown/cli/execute-mode, last modified 2026-11-25; read 22 December 2026. Covers: Amp run by scripts and on servers.

- **Applies to:** Teams, Enterprise

  > To run a pipeline as the workspace instead of as yourself, use the API key of a [service account](/docs/collaborate/workspaces#service-accounts).

  Docs: Execute Mode, https://ampcode.com/docs/markdown/cli/execute-mode, last modified 2026-11-25; read 22 December 2026. Covers: a pipeline under a service account.

- **Applies to:** Hobby, Individual, Teams
  > On Hobby, Individual, and Teams, tokens from your own subscriptions (such as ChatGPT) and your own API keys have no Amp fees or limits, and self-hosted orbs are free and unlimited.

  Docs: Pricing, https://ampcode.com/docs/markdown/pricing, last modified 2026-11-17; read 22 December 2026. Covers: use of the user's own subscriptions and keys inside Amp.

- **Applies to:** accounts with a linked subscription
  > When Amp uses a personal ChatGPT or Grok subscription, the model provider’s consumer account terms and data controls apply. These controls are separate from Amp’s training setting, and Amp cannot change them for you.

  Security Reference, https://ampcode.com/security, update entry of October 22, 2026; read 22 December 2026. Covers: whose terms apply to a linked personal subscription.

**Teams, Enterprise**

> “For integrations that only need narrow access, such as starting or reading threads over the HTTP API or cloning Amp-hosted Git repositories, choose **Create Access Token…** in the account's **⋮** menu instead of a full-access key.”

— Docs: Workspaces, https://ampcode.com/docs/markdown/collaborate/workspaces, last modified 2026-12-21, read 22 December 2026.

**every account**

> “**Programmatic Settings**: Configure working directories, settings, and tools without user prompts — ideal for automation”

— Docs: SDK, https://ampcode.com/docs/markdown/sdk, last modified 2026-09-18, read 22 December 2026.

**Enterprise; Hobby, Individual, Teams**

> “Self-hosted orbs, which run on your own infrastructure, are free on Hobby, Individual, and Teams and don't use orb minutes. Enterprise pays for Amp-hosted and self-hosted orbs by the minute at custom rates.”

— Pricing, https://ampcode.com/pricing, undated page, read 22 December 2026.

**every account**

> “Amp doesn’t offer self-hosted deployments, but it can use your own API keys for certain model providers.”

— Security Reference, https://ampcode.com/security, update entry of October 22, 2026, read 22 December 2026.

**every account, user's own provider account or key**

> “Yes, and we encourage it. Connect a ChatGPT, Claude, or Grok subscription, or bring your own API keys (BYOK) from OpenAI, Anthropic, xAI, Google, Amazon Bedrock, Microsoft Foundry, OpenRouter, and more. On Hobby, Individual, and Teams, Amp adds no fees or limits to that usage; your provider's charges and limits still apply.”

— Pricing, https://ampcode.com/pricing, undated page, read 22 December 2026.
## D. Who may use it

- **Applies to:** every account

  > One account per human. Each person or legal entity may maintain no more than one free account (which is an account with usage of free credits, free tier usage, or Amp Free usage). Each account may be used by at most one human.

  Acceptable Use Policy, https://ampcode.com/terms/aup, last updated September 10, 2026; read 22 December 2026. Covers: one person for each account.

- **Applies to:** Individual

  > Individual Subscriptions (such as “Megawatt,” “Gigawatt,” or similar designations), which provide access to the Services for a single User on a monthly billing cycle and include a monthly allotment of agent usage and Orb hours (“Included Usage”), with available features and modes varying by tier; (ii) Pay-as-you-go, which provides access to all product features at usage-based API pricing without a recurring subscription fee; and (iii) Enterprise Subscriptions, which provide access to the Services for multiple Users within a workspace under an Order Form entered into between Amp and the customer entity named in that Order Form (the “Customer,” and such Order Form, an “Enterprise Order Form”) and may include usage-based pricing, Platform Fees, bring-your-own-key inference, enterprise SSO and directory sync, Zero Data Retention and Minimal Data Retention as described in Section 2(b), enterprise controls, analytics, and dedicated support.

  Amp License Terms, https://ampcode.com/terms, last updated December 18, 2026; read 22 December 2026. Covers: who an individual subscription covers.

- **Applies to:** Enterprise

  > Enterprise Subscriptions, which provide access to the Services for multiple Users within a workspace under an Order Form entered into between Amp and the customer entity named in that Order Form (the “Customer,” and such Order Form, an “Enterprise Order Form”) and may include usage-based pricing, Platform Fees, bring-your-own-key inference, enterprise SSO and directory sync, Zero Data Retention and Minimal Data Retention as described in Section 2(b), enterprise controls, analytics, and dedicated support.

  Amp License Terms, https://ampcode.com/terms, last updated December 18, 2026; read 22 December 2026. Covers: several users.

- **Applies to:** Individual

  > You may not directly resell resource quotas from Your Subscription, and each individual may hold a maximum of two active Subscriptions.

  Amp License Terms, https://ampcode.com/terms, last updated December 18, 2026; read 22 December 2026. Covers: number of subscriptions.

- **Applies to:** every account

  > Only humans may create accounts. You must be a human to create an account. Accounts registered by bots or by other automated methods are not allowed.

  Acceptable Use Policy, https://ampcode.com/terms/aup, last updated September 10, 2026; read 22 December 2026. Covers: who may open an account.

- Volunteers, members of a group, or end users of an application: not addressed in: Amp License Terms, Acceptable Use Policy, Pricing.

**Teams, Enterprise**

> “Workspace plugins, skills, agents, secrets, MCP servers, and model provider keys load for every member without each person setting them up. […] Enterprise workspace admins can also forbid personal model provider keys.”

— Docs: Workspaces, https://ampcode.com/docs/markdown/collaborate/workspaces, last modified 2026-12-21, read 22 December 2026.
## E. Serving others

- **Applies to:** every account

  > Amp grants you a limited, revocable, non-exclusive, non-transferable, non-sublicensable license to access and use Amp (alternatively, the “Services”) as a User (“User”).

  Amp License Terms, https://ampcode.com/terms, last updated December 18, 2026; read 22 December 2026. Covers: the extent of the licence.

- **Applies to:** Individual

  > You may not directly resell resource quotas from Your Subscription, and each individual may hold a maximum of two active Subscriptions.

  Amp License Terms, https://ampcode.com/terms, last updated December 18, 2026; read 22 December 2026. Covers: resale.

- **Applies to:** every account

  > You may not transfer, sell, gift, or trade Credits to any third party.

  Amp License Terms, https://ampcode.com/terms, last updated December 18, 2026; read 22 December 2026. Covers: credits.

- Acting on behalf of others, or offering an application built on Amp to third parties: not addressed in: Amp License Terms, Acceptable Use Policy.

## F. Automation

- **Applies to:** every account

  > You may not use Amp to engage in automatic or excessive bulk activity or coordinated inauthentic activity, including but not limited to spamming, fake accounts (including, but not limited to, creating multiple free accounts as an individual), or rank abuse.

  Acceptable Use Policy, https://ampcode.com/terms/aup, last updated September 10, 2026; read 22 December 2026. Covers: bulk and automatic activity.

- **Applies to:** every plan

  > Automations Agents wake on schedules, webhooks, CI, Linear, and Slack.

  Pricing, https://ampcode.com/pricing, no date shown; read 22 December 2026. Covers: unattended runs; listed under "Included in Every Plan".

- **Applies to:** Teams, Enterprise

  > A service account is a workspace-owned account that is not tied to a single user. Use one for work that belongs to the team, such as reviewing every pull request or running Amp in CI. Its usage is billed to the workspace.

  Docs: Workspaces, https://ampcode.com/docs/markdown/collaborate/workspaces, no date shown; read 22 December 2026. Covers: an account for automated work.

- **Applies to:** Teams, Enterprise

  > To create a service account, you need an Enterprise workspace or at least one current member on Megawatt or Gigawatt.

  Docs: Workspaces, https://ampcode.com/docs/markdown/collaborate/workspaces, no date shown; read 22 December 2026. Covers: which plans may have a service account.

**every account**

> “It exits with status 1 when the run fails, such as when Amp cannot be reached, the agent stops on an error after its automatic retries, a tool call needs approval, or the process receives SIGINT or SIGTERM.”

— Docs: Execute Mode, https://ampcode.com/docs/markdown/cli/execute-mode, last modified 2026-11-25, read 22 December 2026.
## G. Use of the output and subject matter

- **Applies to:** every account

  > We do not allow our products and services to be used in connection with, including to generate, any of the following: Abusive or fraudulent content Child sexual exploitation or abuse content Illegal content Sexually explicit content Violent, hateful, or threatening content Automated determination of legally protected issues or legal rights, including housing decisions, asylum or immigration decisions, financial eligibility, or medical advice or results

  Acceptable Use Policy, https://ampcode.com/terms/aup, last updated September 10, 2026; read 22 December 2026. Covers: kinds of content, and automated determinations about people.

- **Applies to:** every account

  > “Sensitive Data” means: (i) special categories of data enumerated in European Union Regulation 2016/679, Article 9(1) or any successor legislation; (ii) protected health information as defined in HIPAA; (iii) payment cardholder information or financial account information, including bank account numbers or other personally identifiable financial information; (iv) social security numbers, driver’s license numbers, or other government identification numbers; (v) private encryption keys, passwords, or other credentials; (vi) other information subject to regulation or protection under specific laws such as the Children’s Online Privacy Protection Act or Gramm-Leach-Bliley Act (“GLBA”) or related rules or regulations; or (vii) any data similar to the above protected under applicable laws.

  Amp License Terms, https://ampcode.com/terms, last updated December 18, 2026; read 22 December 2026. Covers: data the user agrees not to store; Article 9(1) is the special-categories article of the GDPR.

- **Applies to:** every account

  > YOU ARE SOLELY RESPONSIBLE FOR REVIEWING, TESTING, AND VALIDATING ALL OUTPUTS BEFORE ANY USE IN PRODUCTION OR OTHER ENVIRONMENTS.

  Amp License Terms, https://ampcode.com/terms, last updated December 18, 2026; read 22 December 2026. Covers: review of the output.

- **Applies to:** every account

  > As between the Parties, You retain all right, title, and interest in and to User Content, including any Outputs adopted by You.

  Amp License Terms, https://ampcode.com/terms, last updated December 18, 2026; read 22 December 2026. Covers: who owns the output.

- Public officials, public records, journalism, research or public-interest work, political or advocacy work and lobbying, surveillance or profiles: not addressed in: Amp License Terms, Acceptable Use Policy.

- **Applies to:** every account
  > Customer will not submit Sensitive Data (as defined in the Agreement) to the Services.

  Data Processing Addendum, https://ampcode.com/terms/dpa, last updated December 21, 2026; read 22 December 2026. Covers: sensitive data in what the customer sends.

- **Applies to:** every account
  > Personal information that appears in code or repositories you submit is processed only to provide the Services to you and is never shared with advertising partners.

  Privacy Policy, https://ampcode.com/privacy-policy, last updated December 1, 2026; read 22 December 2026. Covers: personal information in submitted content.

**every account**

> “You acknowledge and agree that, (i) the Services are not designed to store Sensitive Data (as defined below), and (ii) you will not use the Services to store Sensitive Data.”

— Amp License Terms, https://ampcode.com/terms, last updated December 18, 2026, read 22 December 2026.
## H. Data

- **Applies to:** every account

  > Amp does not use User Content to train AI models unless You have expressly opted in to such use through the Services. If Your use is pursuant to an Enterprise Subscription, Amp will not use, and will not permit any third party acting on Amp’s behalf to use, User Content to train AI models, and training cannot be enabled for Enterprise workspaces.

  Amp License Terms, https://ampcode.com/terms, last updated December 18, 2026; read 22 December 2026. Covers: training.

- **Applies to:** every account

  > All users and workspaces, not just Enterprise, are covered by our zero and minimal data retention policy.

  Pricing, https://ampcode.com/pricing, no date shown; read 22 December 2026. Covers: retention by model providers.

- **Applies to:** every account

  > Under MDR, model providers retain ordinary prompts and responses only as long as needed to return a response. The following exceptions apply: - Providers may retain safety and abuse monitoring data, including classifier results, trust and safety scores, and content flagged as potentially violating their usage policies. Each provider retains this data according to its abuse prevention and safety policies. - Certain models or features may require longer retention. A provider may retain data for up to 30 days when specified in its current documentation. - Providers may store computational artifacts derived from prompts, such as key/value tensors or cached tokens, for a limited period. In this case, the provider does not persist the original prompt text after generating the response. - Providers may retain data when required by law, a court order, or a regulatory requirement.

  Docs: Minimal Data Retention, https://ampcode.com/docs/markdown/enterprise/minimal-data-retention, last modified 2026-11-03; read 22 December 2026. Covers: what minimal retention means and its exceptions.

- **Applies to:** Enterprise

  > Where the Services provide a workspace setting that restricts model selection to Zero Data Retention eligible models, Zero Data Retention applies across the workspace only if the Customer enables that setting.

  Amp License Terms, https://ampcode.com/terms, last updated December 18, 2026; read 22 December 2026. Covers: zero retention.

- **Applies to:** every account

  > Data such as threads, user information and telemetry on Amp Server is stored in a multi-tenant Google Cloud Platform project, where all service accounts are exclusive to this project.

  Security Reference, https://ampcode.com/security, update entry of October 22, 2026; read 22 December 2026. Covers: location.

- **Applies to:** Teams, Enterprise

  > Users can mark a thread as private to prevent it from being shared with other workspace members. Private threads are still visible to workspace admins for workspace management purposes; all workspace admin access to private threads is audit-logged.

  Security Reference, https://ampcode.com/security, update entry of October 22, 2026; read 22 December 2026. Covers: who can read a thread.

- **Applies to:** every account

  > Amp will give notice of any intended addition or replacement of a Subprocessor at least 10 business days before the new Subprocessor begins Processing Customer Personal Data, by updating the list at ampcode.com/security/subprocessors and emailing workspace owners and administrators, as well as owners of individual accounts that have been active within the preceding 30 days.

  Data Processing Addendum, https://ampcode.com/terms/dpa, last updated December 21, 2026; read 22 December 2026. Covers: notice of new sub-processors; the Subprocessors page names each one and its location.

- **Applies to:** every account

  > After the Agreement ends, or when Customer deletes its account or workspace or asks Amp in writing to delete Customer Personal Data, Amp will delete Customer Personal Data within 30 days, unless applicable law requires further storage.

  Data Processing Addendum, https://ampcode.com/terms/dpa, last updated December 21, 2026; read 22 December 2026. Covers: deletion.

- **Applies to:** every account

  > The Agreement will be interpreted according to the laws of the state of California.

  Amp License Terms, https://ampcode.com/terms, last updated December 18, 2026; read 22 December 2026. Covers: governing law.

- **Applies to:** every account
  > Customer authorizes Amp and its Subprocessors to Process Customer Personal Data in the United States and in any other country where they operate.

  Data Processing Addendum, https://ampcode.com/terms/dpa, last updated December 21, 2026; read 22 December 2026. Covers: location of processing.

- **Applies to:** every account
  > Neither Amp nor our subprocessors train models on your data, unless you have explicitly opted into training. If you’re on an Amp workspace, turning training on requires the approval of the Workspace Admin. On an Amp Enterprise workspace plan (paid or trial) training can never be enabled.

  Security Reference, https://ampcode.com/security, update entry of October 22, 2026; read 22 December 2026. Covers: training, and the opt-in.

- **Applies to:** every account
  > that those providers may retain data for limited safety, abuse-prevention, and legal purposes as described in the Agreement and Amp’s data retention documentation.

  Data Processing Addendum, https://ampcode.com/terms/dpa, last updated December 21, 2026; read 22 December 2026. Covers: retention by model providers.

- **Applies to:** every account
  > When a thread is explicitly deleted, all data for that thread is removed within 30 days of thread deletion.

  Security Reference, https://ampcode.com/security, update entry of October 22, 2026; read 22 December 2026. Covers: deletion of threads.

- **Applies to:** Enterprise
  > Threads in Enterprise workspaces: Threads created within an Enterprise workspace are owned by the enterprise that owns the workspace, not the individual user who created the thread. If a user leaves that workspace or deletes their account, their threads (and thread author attribution data, including user names and emails) remain in the workspace.

  Security Reference, https://ampcode.com/security, update entry of October 22, 2026; read 22 December 2026. Covers: threads after a member leaves.

- **Applies to:** every account
  > AI model providers (Amazon Web Services (Bedrock), Anthropic, Baseten, Google Cloud, Meta, OpenAI, SpaceXAI, TypeSafe) and providers connected by you or your Organization | Prompts, conversation history, relevant code, files, attachments, tool results, and account or request identifiers; audio and conversation context for calls and dictation; instructions and reference images for image generation and editing | To process your requests and return AI results

  Privacy Policy, https://ampcode.com/privacy-policy, last updated December 1, 2026; read 22 December 2026. Covers: what goes to model providers.

- **Applies to:** every account
  > We do share limited personal information with Google, Meta, LinkedIn, X and Reddit through advertising pixels on our website and by reporting conversion events to them from our servers, so we can measure our ads and show Amp ads to you on other sites. Under California law this is “sharing” for cross-context behavioral advertising.

  Privacy Policy, https://ampcode.com/privacy-policy, last updated December 1, 2026; read 22 December 2026. Covers: advertising partners.

- **Applies to:** every account
  > We do not send content you submit to the Services, such as code, prompts or thread content, or anything you type into forms other than the sales inquiry itself

  Privacy Policy, https://ampcode.com/privacy-policy, last updated December 1, 2026; read 22 December 2026. Covers: what is not sent to advertising partners.

- **Applies to:** every account
  > Customer may object to a new Subprocessor on reasonable data protection grounds by writing to privacy@ampcode.com within the notice period.

  Data Processing Addendum, https://ampcode.com/terms/dpa, last updated December 21, 2026; read 22 December 2026. Covers: objection to a new sub-processor.

**every account**

> “Notwithstanding the foregoing, Amp may retain and store User Content for the sole purpose of providing the Services to You. You acknowledge that the Services utilize third-party LLM providers to process User Content, and that such providers may retain or access User Content to the extent required by their applicable usage, safety, or abuse prevention policies.”

— Amp License Terms, https://ampcode.com/terms, last updated December 18, 2026, read 22 December 2026.

**user's own provider account or key**

> “Model inference through a Customer-managed provider account, API key, or endpoint, or through a Customer-provided subscription, is governed by Customer’s agreement with that provider. That provider is not Amp’s Subprocessor for that inference.”

— Data Processing Addendum, https://ampcode.com/terms/dpa, last updated December 21, 2026, read 22 December 2026.

**every account**

> “Amp will Process Customer Personal Data only on Customer’s documented instructions, unless applicable law requires otherwise, in which case Amp will inform Customer of that legal requirement before Processing unless the law prohibits it.”

— Data Processing Addendum, https://ampcode.com/terms/dpa, last updated December 21, 2026, read 22 December 2026.

**every account**

> “To the extent U.S. State Privacy Laws apply, Amp acts as Customer’s service provider or processor and will not: (a) sell or share Customer Personal Data; (b) retain, use, or disclose Customer Personal Data for any purpose other than the business purposes specified in the Agreement, which are providing, maintaining, securing, and supporting the Services, or as otherwise permitted by U.S. State Privacy Laws; (c) retain, use, or disclose Customer Personal Data outside the direct business relationship between Amp and Customer;”

— Data Processing Addendum, https://ampcode.com/terms/dpa, last updated December 21, 2026, read 22 December 2026.

**every account**

> “This notice period does not apply to a new model, feature, or integration from an existing Subprocessor, or to a model, feature, or integration from a new Subprocessor that Customer or its Users choose to use and that the Services identify as offered by that Subprocessor. That choice is Customer’s specific authorization of that Subprocessor for that use.”

— Data Processing Addendum, https://ampcode.com/terms/dpa, last updated December 21, 2026, read 22 December 2026.

**every account**

> “MDR only covers data handled by third-party model providers during inference (the process of generating a model response). It does not control how Amp stores thread data. See [Thread Data](/security#thread-data) for Amp's thread storage and deletion rules. If you use a customer-managed model provider connection, such as your own API key, the data retention terms of your provider account apply instead.”

— Docs: Minimal Data Retention, https://ampcode.com/docs/markdown/enterprise/minimal-data-retention, last modified 2026-11-03, read 22 December 2026.

**every account**

> “Anthropic's Claude models hosted on Anthropic's US-based servers are currently used for the majority of LLM inference.”

— Security Reference, https://ampcode.com/security, update entry of October 22, 2026, read 22 December 2026.

**every account**

> “Amp automatically detects and redacts secrets before they can enter threads or be transmitted to external services.”

— Security Reference, https://ampcode.com/security, update entry of October 22, 2026, read 22 December 2026.

**accounts that join a workspace**

> “when joining a workspace with the same account as an individual user has used to create personal threads, the user understands and acknowledges that existing personal threads will be visible in the workspace to all workspace members unless: (a) the user makes those threads “private”, or (b) the user signs up to the workspace with a separate account under a separate email.”

— Security Reference, https://ampcode.com/security, update entry of October 22, 2026, read 22 December 2026.

**every account**

> “We do not sell or share content you submit to the Services, account login credentials or payment information.”

— Privacy Policy, https://ampcode.com/privacy-policy, last updated December 1, 2026, read 22 December 2026.

**Enterprise**

> “An Enterprise workspace can ask the Amp team to delete its threads automatically once they reach a set age, such as 30 days. Amp checks every hour and permanently deletes workspace threads older than that age.”

— Docs: Workspaces, https://ampcode.com/docs/markdown/collaborate/workspaces, last modified 2026-12-21, read 22 December 2026.
## I. Registration or approval

- **Applies to:** Teams, Enterprise

  > Workspace admins control access tokens with **Allow Personal Access Tokens** in **Workspace Settings → Security** (allowed for all users and service accounts by default, or restricted to service accounts only or disabled).

  Docs: Workspaces, https://ampcode.com/docs/markdown/collaborate/workspaces, no date shown; read 22 December 2026. Covers: approval inside the customer's workspace.

- Registration of a client id, or approval by Amp for a route: not addressed in: Amp License Terms, SDK (part), Execute Mode.

## J. Enforcement

- **Applies to:** every account

  > Amp may terminate this Agreement or suspend Your access to the Services immediately upon notice if: (i) You breach any provision of this Agreement (including the Acceptable Use Policy); (ii) You fail to pay any amounts when due; (iii) Amp is required to do so by law; or (iv) Amp reasonably determines that Your use of the Services poses a security risk or may cause harm to other users, Amp, or third parties.

  Amp License Terms, https://ampcode.com/terms, last updated December 18, 2026; read 22 December 2026. Covers: suspension and termination, and notice.

- **Applies to:** every account

  > Violations of this Policy may result in temporary or permanent bans from the Service in Amp Frontier Corporation’s sole discretion.

  Acceptable Use Policy, https://ampcode.com/terms/aup, last updated September 10, 2026; read 22 December 2026. Covers: bans.

- **Applies to:** every account

  > Any remaining Credits will be forfeited immediately upon closure of Your account, whether by You or by Amp, and cannot be recovered.

  Amp License Terms, https://ampcode.com/terms, last updated December 18, 2026; read 22 December 2026. Covers: credits when an account closes.

## K. Openings

- **Applies to:** Hobby

  > Hobby has no monthly fee, and you can use your own model subscription or key and buy Amp credits as needed.

  Pricing, https://ampcode.com/pricing, no date shown; read 22 December 2026. Covers: the free tier.

- **Applies to:** Hobby, Individual, Teams

  > Self-hosted orbs, which run on your own infrastructure, are free on Hobby, Individual, and Teams and don't use orb minutes.

  Pricing, https://ampcode.com/pricing, no date shown; read 22 December 2026. Covers: free use on the user's own computers.

- **Applies to:** Individual

  > Students and teachers get 50% off Amp Megawatt.

  Amp for Students & Teachers, https://ampcode.com/edu, no date shown; read 22 December 2026. Covers: education discount.

- **Applies to:** Individual

  > The education discount only applies to the $20/month Megawatt plan. If you started a subscription before you got the education discount, the discount will apply at your next renewal. No retroactive refunds. We can change or discontinue this discount and the qualification criteria at any time.

  Amp for Students & Teachers, https://ampcode.com/edu, no date shown; read 22 December 2026. Covers: conditions of the discount.

- Nonprofit, open-source or research programme: not addressed in: Pricing, Docs: Pricing, Amp License Terms.

- **Applies to:** Amp Free
  > What about the $10 daily free usage of Amp? For now, most who have it will keep getting it, without ads.

  News: Amp Free Is Ad-Free, https://ampcode.com/news/amp-free-is-ad-free, March 30, 2026, updated 2026-05-23; read 22 December 2026. Covers: the free daily allowance called Amp Free.

- **Applies to:** Amp Free
  > We’re pausing or reducing further Amp Free’s daily allowance for more users and restricting use of free credits by older client releases.

  News: Amp Free Is Ad-Free, https://ampcode.com/news/amp-free-is-ad-free, March 30, 2026, updated 2026-05-23; read 22 December 2026. Covers: later change to the free allowance.

- **Applies to:** Hobby
  > Hobby | Free | Nothing included. Buy credits to use Amp-served models at list price.

  Docs: Pricing, https://ampcode.com/docs/markdown/pricing, last modified 2026-11-17; read 22 December 2026. Covers: the free tier.

## L. Documents not read, and why

- Enterprise MSA and order form: no public copy found. Security Trust Portal (https://trust.ampcode.com): blocked by our network settings. Docs: SDK and Docs: Workspaces: read in part. Model providers' own terms: outside this form.
