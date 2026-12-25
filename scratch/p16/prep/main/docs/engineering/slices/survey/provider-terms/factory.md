# Factory (Droid)

Form: `FORM.md`, evidence only. Day read: 22 December 2026. Quotations are verbatim from the text of each page; line breaks and page markup are removed. The mark […] stands for text left out between the opening words of a list and the item quoted.

This form rests on the provider's terms for individual plans, privacy policy, data processing agreement, security attachment, SLA, plan and programme pages and product documentation, and on two public repository pages. The addresses on factory.ai lead to factory.com.

**Kinds of account in the documents read:** Free, Pro, Plus and Max (one person); Teams (up to 10 seats); Business and Enterprise (contract terms). A Factory API key is made within an account.

## A. Governing documents

| Document | URL | Date shown | How read |
|---|---|---|---|
| factory repository README | https://raw.githubusercontent.com/Factory-AI/factory/main/README.md | no date shown | full |
| droid-action repository README | https://raw.githubusercontent.com/Factory-AI/droid-action/main/README.md | no date shown | part (searched by keyword and the sections quoted) |
| Terms and Conditions (Individual Plans) | https://factory.com/legal/terms-individual | last update July 14, 2026 | full |
| Privacy Policy | https://factory.com/privacy-policy | last update October 26, 2026 | full |
| Data Processing Agreement | https://factory.com/data-processing-agreement | last update November 2, 2026 | full |
| Security Attachment | https://factory.com/legal/security-addendum | last update September 2, 2026 | full |
| SLA | https://factory.com/sla | last update April 29, 2026 | full |
| Pricing page | https://factory.com/pricing | undated page | full, apart from four answers in its questions list that the page did not show |
| Open Source page | https://factory.com/oss | undated page | full |
| Factory for Science page | https://factory.com/science | undated page | full |
| Security page | https://factory.com/security | undated page | full |
| Docs: Individual Plans | https://docs.factory.com/pricing/individuals.md | undated page | full |
| Docs: Organization Plans | https://docs.factory.com/pricing/organizations.md | undated page | full |
| Docs: Factory API | https://docs.factory.com/api-reference.md | undated page | full |
| Docs: Identity & Access | https://docs.factory.com/enterprise/identity-and-access.md | undated page | full |
| Docs: Droid SDK | https://docs.factory.com/sdk/index.md | undated page | full |
| Docs: Serve the Droid SDK as an OpenAI-compatible API | https://docs.factory.com/sdk/openai-compatible-proxy.md | undated page | full |
| Docs: Droid Exec (Headless) | https://docs.factory.com/droid-exec/overview.md | undated page | part (first sections) |
| Docs: Run Droid Exec and the Droid SDK in CI and locked-down environments | https://docs.factory.com/droid-exec/ci-and-locked-down-environments.md | undated page | part (first sections) |
| Docs: Automations | https://docs.factory.com/automations/overview.md | undated page | full |
| Docs: Data Flows & Privacy | https://docs.factory.com/enterprise/privacy-and-data-flows.md | undated page | full |
| Docs: What leaves the machine during a Droid turn | https://docs.factory.com/enterprise/droid-session-data.md | undated page | full |

- **Applies to:** program

  > Copyright © 2025-2026 Factory AI. All rights reserved.

  factory repository README, https://raw.githubusercontent.com/Factory-AI/factory/main/README.md, no date shown; read 22 December 2026. Covers: the licence line of the repository.

- The “Terms of Service” link at the foot of the provider's pages leads to the Terms and Conditions (Individual Plans). The archived version of April 29, 2026 was compared with it: the texts differ in the address of the company, in spacing and in the list of versions.

- **Applies to:** individual plans

  > the organization that the individual accepting this Agreement represents; or an individual accepting this Agreement who plans to access or use the Service(s) in a personal capacity (rather than in connection with such person’s affiliation with an organization).

  Terms and Conditions (Individual Plans), https://factory.com/legal/terms-individual, last update July 14, 2026; read 22 December 2026. Covers: who the customer can be under these terms.

- **Applies to:** Business, Enterprise

  > Business and Enterprise use custom limits and contract terms rather than the Individual rolling Rate Limit model.

  Docs: Organization Plans, https://docs.factory.com/pricing/organizations.md, undated page; read 22 December 2026. Covers: contract for Business and Enterprise.

- **Applies to:** every account under the terms

  > This Data Processing Agreement ("DPA") supplements the Factory Terms and Conditions (the "Agreement") that you ("Customer") accepted when Customer paid the Fees to access the selected Services.

  Data Processing Agreement, https://factory.com/data-processing-agreement, last update November 2, 2026; read 22 December 2026. Covers: the data processing agreement as a supplement.

## B. Credential

- **Applies to:** API key

  > Generate a token at [https://app.factory.ai/settings/api-keys](https://app.factory.ai/settings/api-keys) and save it as `FACTORY_API_KEY` in your repository or organization secrets.

  droid-action repository README, https://raw.githubusercontent.com/Factory-AI/droid-action/main/README.md, no date shown; read 22 December 2026. Covers: making the key and where the page says to keep it.

- Whether the key shows the kind of plan, and its default lifetime: not addressed in: Docs: Factory API, Identity & Access, Terms and Conditions (Individual Plans), factory README, droid-action README (searched).

- **Applies to:** every account

  > Create API keys in the Factory App before you call the API. Keys are shown once, so copy the value immediately and store it in your secret manager or shell environment.

  Docs: Factory API, https://docs.factory.com/api-reference.md, undated page; read 22 December 2026. Covers: making and keeping the key.

- **Applies to:** every account

  > A Factory API key or user access token, sent as `Authorization: Bearer <credential>`.

  Docs: Factory API, https://docs.factory.com/api-reference.md, undated page; read 22 December 2026. Covers: two kinds of credential.

- **Applies to:** organizations

  > Set expiration dates for keys used in temporary automation to limit blast radius if a key is exposed. Organizations can also set a maximum lifetime for new keys, including service account keys.

  Docs: Identity & Access, https://docs.factory.com/enterprise/identity-and-access.md, undated page; read 22 December 2026. Covers: lifetime of keys.

- **Applies to:** individual plans

  > Customer shall also be responsible for maintaining the security of the Equipment, the Account, passwords (including but not limited to administrative and user passwords) and files, and for all uses of the Account or the Equipment with or without Customer’s knowledge or consent.

  Terms and Conditions (Individual Plans), https://factory.com/legal/terms-individual, last update July 14, 2026; read 22 December 2026. Covers: keeping credentials.

## C. Use through other software

- **Applies to:** API key

  > Everything runs inside GitHub Actions using your Factory API key, so the bot never leaves your repository and operates with the permissions you grant.

  droid-action repository README, https://raw.githubusercontent.com/Factory-AI/droid-action/main/README.md, no date shown; read 22 December 2026. Covers: the provider's agent on a CI server.

- **Applies to:** API key

  > One CI-agnostic script, [`bitbucket/droid-review.sh`](bitbucket/droid-review.sh), runs the review from Bitbucket Pipelines (Cloud), Jenkins, or Bamboo (Data Center).

  droid-action repository README, https://raw.githubusercontent.com/Factory-AI/droid-action/main/README.md, no date shown; read 22 December 2026. Covers: the agent run by other CI systems.

- **Applies to:** program

  > ## SDKs - [TypeScript SDK](https://github.com/Factory-AI/droid-sdk-typescript) - [Python SDK](https://github.com/Factory-AI/droid-sdk-python)

  factory repository README, https://raw.githubusercontent.com/Factory-AI/factory/main/README.md, no date shown; read 22 December 2026. Covers: software development kits are offered.

- **Applies to:** API key

  > **CI Steward does not run on pull requests from forks.** `workflow_run` executes in the base repository with write-scoped tokens and access to secrets, so checking out a fork's commit and running commands against it would hand the pull request author the app token, the workflow token, and your Factory API key.

  droid-action repository README, https://raw.githubusercontent.com/Factory-AI/droid-action/main/README.md, no date shown; read 22 December 2026. Covers: keeping the key from people outside the repository.

- **Applies to:** every account

  > Your app calls the SDK, the SDK drives `droid`, and `droid` runs the session on this machine, a Droid Computer, or another machine through Remote Control.

  Docs: Droid SDK, https://docs.factory.com/sdk/index.md, undated page; read 22 December 2026. Covers: the provider's program driven by the user's own program.

- **Applies to:** every account

  > Non-interactive execution mode for CI/CD pipelines and automation scripts.

  Docs: Droid Exec (Headless), https://docs.factory.com/droid-exec/overview.md, undated page; read 22 December 2026. Covers: running without a person at the screen.

- **Applies to:** every account

  > Use this loopback server only with trusted clients. They act under the server's Factory key.

  Docs: Serve the Droid SDK as an OpenAI-compatible API, https://docs.factory.com/sdk/openai-compatible-proxy.md, undated page; read 22 December 2026. Covers: a local endpoint for other programs, built from an example in the documentation.

- **Applies to:** every account

  > - A Factory API key, stored in your CI system's secret store.

  Docs: Run Droid Exec and the Droid SDK in CI and locked-down environments, https://docs.factory.com/droid-exec/ci-and-locked-down-environments.md, undated page; read 22 December 2026. Covers: the key on a CI server; listed under what is needed.

- **Applies to:** individual plans

  > Customer represents, covenants, and warrants that Customer will access and use the Services only in compliance with Factory’s standard access and security policies then in effect.

  Terms and Conditions (Individual Plans), https://factory.com/legal/terms-individual, last update July 14, 2026; read 22 December 2026. Covers: policies on access.

**individual plans**

> “This is a contract for Services and the applicable hosted software will be installed, accessed and maintained only by or for Factory.”

— Terms and Conditions (Individual Plans), https://factory.com/legal/terms-individual, last update July 14, 2026, read 22 December 2026.

**individual plans**

> “Portions of the Service may operate through a local server software provided by Factory and installed and executed within Customer's local computing environment (such software, the “Local Software” and such computing environment, the "Customer Environment"). […] When the Service is “Agent-Enabled”, as specified on the Order, Customer acknowledges and agrees that: (a) Customer will install and maintain the Local Software, which enables the Service to propose and execute local commands through a secure, authenticated connection (the “Commands”), and Factory shall not be responsible for Service limitations arising from Customer’s failure to properly install, operate or maintain the Local Software; (b) Customer is responsible for ensuring that the installation and operation of the local server within the Customer Environment does not conflict with or violate any agreement between Customer and any third party; and (c) Customer retains sole responsibility of the Customer Environment, including without limitation security of executed Commands, system integrity, and data protection.”

— Terms and Conditions (Individual Plans), https://factory.com/legal/terms-individual, last update July 14, 2026, read 22 December 2026.

**every account (written for organizations)**

> “Because Droid is a CLI, it can run on developer laptops, remote dev servers, CI runners, and hardened VMs or devcontainers.”

— Docs: Identity & Access, https://docs.factory.com/enterprise/identity-and-access.md, undated page, read 22 December 2026.

**every account**

> “Install a pinned Droid CLI and SDK without public registry access, then run headless jobs with a Factory API key and no interactive login. This page shows how to run `droid exec` and the Droid SDKs on a CI runner, or on any machine that can't reach public package registries. You install exact versions from a registry you control, keep them at those versions, authenticate with an API key, and keep the job away from the runner user's own Droid settings.”

— Docs: Run Droid Exec and the Droid SDK in CI and locked-down environments, https://docs.factory.com/droid-exec/ci-and-locked-down-environments.md, undated page, read 22 December 2026.

**every account**

> “For custom integrations, you can run Droid as a long-lived subprocess and drive the full JSON-RPC control surface over stdin/stdout”

— Docs: Droid Exec (Headless), https://docs.factory.com/droid-exec/overview.md, undated page, read 22 December 2026.

**every account**

> “Use this loopback server only with trusted clients. They act under the server's Factory key. Autonomy Off declines actions that need approval; it does not prevent tools that need none. `DROID_CWD` is a starting directory, not a filesystem sandbox. Use an isolated OS identity or container with only the files clients may read. The proxy does not reuse sessions. Closing a session does not erase its transcript; `store: false` does not control Droid storage.”

— Docs: Serve the Droid SDK as an OpenAI-compatible API, https://docs.factory.com/sdk/openai-compatible-proxy.md, undated page, read 22 December 2026.
## D. Who may use it

- **Applies to:** individual plans

  > Factory hereby grants to Customer, for the term of this Agreement, a non-exclusive, non-sublicensable, non-transferable, non-assignable, royalty free license to use, reproduce and distribute internally within Customer’s business, and for Customer’s internal use only, and only in accordance with any applicable user documentation provided by Factory (the “Documentation”), the product(s) and service(s) specified in each Order (the “Service” or “Services”).

  Terms and Conditions (Individual Plans), https://factory.com/legal/terms-individual, last update July 14, 2026; read 22 December 2026. Covers: who may use the service and for what purpose.

- **Applies to:** individual plans

  > Customer may use the administrative username and password to create standard users (each with a user password) up to the maximum number permitted in the Order.

  Terms and Conditions (Individual Plans), https://factory.com/legal/terms-individual, last update July 14, 2026; read 22 December 2026. Covers: several users in one account.

- **Applies to:** individual plans

  > Customer is responsible for the use of the Service by any person to whom Customer has given access to the Service, even if Customer did not authorize such use.

  Terms and Conditions (Individual Plans), https://factory.com/legal/terms-individual, last update July 14, 2026; read 22 December 2026. Covers: use by others.

- **Applies to:** Teams

  > Teams includes everything in Pro for your whole team, with up to 10 seats and centralized billing.

  Docs: Organization Plans, https://docs.factory.com/pricing/organizations.md, undated page; read 22 December 2026. Covers: several people in one account.

- **Applies to:** individual plans

  > AFFIRMS THAT IT IS AT LEAST 18 YEARS OF AGE (OR HAS REACHED THE AGE OF MAJORITY IN THE JURISDICTION WHERE CUSTOMER RESIDES);

  Terms and Conditions (Individual Plans), https://factory.com/legal/terms-individual, last update July 14, 2026; read 22 December 2026. Covers: age.

- End users of an application, volunteers or members of a group: not addressed in: Terms and Conditions (Individual Plans), pricing page, Docs: Individual Plans, Organization Plans.

**individual plans, accepted for an organization**

> “IF CUSTOMER IS ACCEPTING THIS AGREEMENT ON BEHALF OF AN ORGANIZATION, CUSTOMER REPRESENTS AND WARRANTS THAT IT HAS THE ORGANIZATIONAL AND LEGAL AUTHORITY NECESSARY TO ENTER INTO THIS AGREEMENT ON SUCH ORGANIZATION’S BEHALF AND TO BIND SUCH ORGANIZATION.”

— Terms and Conditions (Individual Plans), https://factory.com/legal/terms-individual, last update July 14, 2026, read 22 December 2026.

**organizations; service accounts**

> “Access controls who can use a service account: who can choose it in the **Run as** picker for an automation, who can act as it from the session composer, and who can use its computers. - **Everyone:** every member of the organization can use the account. - **Specific people and groups:** only the people you list and members of the directory groups you select can use it. Managers and the account's owners can always use it.”

— Docs: Identity & Access, https://docs.factory.com/enterprise/identity-and-access.md, undated page, read 22 December 2026.
## E. Serving others

- **Applies to:** individual plans

  > Customer will not (and will not allow any third party to), directly or indirectly: […] or copy (except for archival purposes), rent, lease, distribute, pledge, assign, or otherwise transfer or encumber rights to the Services or any underlying software; use the Services or any underlying software for timesharing or service bureau purposes or otherwise for the benefit of a third party;

  Terms and Conditions (Individual Plans), https://factory.com/legal/terms-individual, last update July 14, 2026; read 22 December 2026. Covers: resale and use for third parties.

- **Applies to:** individual plans

  > Customer may not use or display the Service in competition with Factory, to develop competing products or services, for benchmarking or competitive analysis of the Service, or otherwise to our detriment or disadvantage.

  Terms and Conditions (Individual Plans), https://factory.com/legal/terms-individual, last update July 14, 2026; read 22 December 2026. Covers: competition and benchmarking.

- **Applies to:** every account

  > Products and pipelines

  Docs: Droid SDK, https://docs.factory.com/sdk/index.md, undated page; read 22 December 2026. Covers: what the SDK is described as best for, in a table of three ways to run the program.

- Acting on behalf of others: not addressed in: Terms and Conditions (Individual Plans) beyond the words quoted above, Docs: Droid SDK.

## F. Automation

- **Applies to:** API key

  > Set `automatic_review: true` to run code reviews automatically on non-draft PRs.

  droid-action repository README, https://raw.githubusercontent.com/Factory-AI/droid-action/main/README.md, no date shown; read 22 December 2026. Covers: automatic runs.

- **Applies to:** API key

  > - To run on a schedule, invoke the action from a cron-triggered workflow with `security_scan_schedule: true`.

  droid-action repository README, https://raw.githubusercontent.com/Factory-AI/droid-action/main/README.md, no date shown; read 22 December 2026. Covers: scheduled runs.

- **Applies to:** every account

  > | **Scheduled** | A cron-style schedule comes due. | Triage queues, daily digests, maintenance sweeps. |

  Docs: Automations, https://docs.factory.com/automations/overview.md, undated page; read 22 December 2026. Covers: scheduled runs; a line of the table of triggers.

- **Applies to:** individual plans

  > Customer acknowledges that all Commands proposed by the Service require explicit Customer approval before execution.

  Terms and Conditions (Individual Plans), https://factory.com/legal/terms-individual, last update July 14, 2026; read 22 December 2026. Covers: approval of commands.

- **Applies to:** Business, Enterprise; individual plans, Teams

  > Business and Enterprise plans can create service accounts for any workload. Individual plans and the Teams plan cannot create standalone service accounts.

  Docs: Identity & Access, https://docs.factory.com/enterprise/identity-and-access.md, undated page; read 22 December 2026. Covers: an identity for automation, by plan.

- **Applies to:** Pro, Plus, Max

  > - **Rate Limits:** three rolling windows, 5-hour, 7-day, and 30-day. Each runs independently.

  Docs: Individual Plans, https://docs.factory.com/pricing/individuals.md, undated page; read 22 December 2026. Covers: usage limits.

**individual plans, where the service is “Agent-Enabled”**

> “When the Service is “Agent-Enabled”, as specified on the Order, Customer acknowledges and agrees that: (a) Customer will install and maintain the Local Software, which enables the Service to propose and execute local commands through a secure, authenticated connection (the “Commands”) […] Factory's liability shall be limited to the proper functioning of the Local Software itself, and shall not include, without limitations, the consequences of Commands executed within the Customer Environment, except to the extent caused by the gross negligence or willful misconduct of Factory. Customer acknowledges that all Commands proposed by the Service require explicit Customer approval before execution.”

— Terms and Conditions (Individual Plans), https://factory.com/legal/terms-individual, last update July 14, 2026, read 22 December 2026.

**every account**

> “Droid Exec is Factory's headless execution mode designed for automation workflows. Unlike the interactive CLI, `droid exec` runs as a one-shot command that completes a task and exits, making it ideal for CI/CD pipelines, shell scripts, and batch processing.”

— Docs: Droid Exec (Headless), https://docs.factory.com/droid-exec/overview.md, undated page, read 22 December 2026.

**every account**

> “`--skip-permissions-unsafe` skips all permission prompts, but command blocks still apply. Only use it in completely isolated environments such as Docker containers, throwaway VMs, or ephemeral CI runners that are destroyed after the job.”

— Docs: Droid Exec (Headless), https://docs.factory.com/droid-exec/overview.md, undated page, read 22 December 2026.

**every account**

> “Automations start a Droid session every time a trigger fires, so recurring engineering work runs without someone kicking it off.”

— Docs: Automations, https://docs.factory.com/automations/overview.md, undated page, read 22 December 2026.
## G. Use of the output and subject matter

- Naming or evaluating real people, public officials, public records, journalism, research or public-interest work, political or advocacy work and lobbying, legal matters, decisions that affect people, surveillance or profiles of people: not addressed in: Terms and Conditions (Individual Plans), Privacy Policy, Data Processing Agreement. The provider's legal pages list no usage policy.

- **Applies to:** individual plans

  > Customer is solely responsible for the accuracy, completeness, quality and legality of the Customer Inputs, including complying with all applicable laws, rules or regulations and having all rights and permissions required to submit Customer Inputs to the Service.

  Terms and Conditions (Individual Plans), https://factory.com/legal/terms-individual, last update July 14, 2026; read 22 December 2026. Covers: responsibility for what is submitted.

- **Applies to:** individual plans

  > Customer represents and warrants that it has all rights necessary to provide the Customer Data to Factory as contemplated hereunder, in each case without any infringement, violation or misappropriation of any third party rights (including, without limitation, intellectual property rights and rights of privacy).

  Terms and Conditions (Individual Plans), https://factory.com/legal/terms-individual, last update July 14, 2026; read 22 December 2026. Covers: rights of others, privacy included.

- **Applies to:** individual plans

  > Customer should independently review and verify all Customer Outputs as to the appropriateness for their use cases or applications.

  Terms and Conditions (Individual Plans), https://factory.com/legal/terms-individual, last update July 14, 2026; read 22 December 2026. Covers: review of the output.

- **Applies to:** individual plans

  > (i) Customer retains all right, title and interest in and to the Customer Data (as defined below) and Customer Outputs (as defined below)

  Terms and Conditions (Individual Plans), https://factory.com/legal/terms-individual, last update July 14, 2026; read 22 December 2026. Covers: who owns the output.

- **Applies to:** every account under the DPA

  > Customer shall not intentionally submit or transmit Special Category Personal Data (or sensitive personal data as defined under U.S. Privacy Laws) to the Services unless otherwise expressly agreed in writing.

  Data Processing Agreement, https://factory.com/data-processing-agreement, last update November 2, 2026; read 22 December 2026. Covers: sensitive personal data, and the exemption.

**every account**

> “We do not intentionally collect sensitive personal information (such as government IDs, health records, or biometric data) from standard accounts. […] If your organization intends to use the Services to process sensitive or regulated personal information (such as Protected Health Information), you must contact us to execute an enterprise agreement and appropriate contractual addenda (such as a Business Associate Agreement) prior to doing so.”

— Privacy Policy, https://factory.com/privacy-policy, last update October 26, 2026, read 22 December 2026.
## H. Data

- **Applies to:** individual plans

  > Customer acknowledges and agrees that Factory may (i) internally use and modify (but not disclose) Customer Data for the purposes of (A) providing the Service to Customer and (B) generating Aggregated De-Identified Data (as defined below), and (ii) freely use, retain and make available Aggregated De-Identified Data for Factory’s business purposes (including without limitation, for purposes of improving, testing, operating, promoting and marketing Factory’s products and services). “Aggregated De-Identified Data” means data submitted to, collected by, or generated by Factory in connection with Customer’s use of the Service, but only in aggregate, de-identified form which can in no way be linked specifically to Customer.

  Terms and Conditions (Individual Plans), https://factory.com/legal/terms-individual, last update July 14, 2026; read 22 December 2026. Covers: use of content by the provider.

- **Applies to:** every account under the DPA

  > Factory shall not Process Customer Personal Data for its own business purposes or on its own behalf as a Controller, including (without limitation) for marketing, machine learning or model training, product improvement, or benchmarking.

  Data Processing Agreement, https://factory.com/data-processing-agreement, last update November 2, 2026; read 22 December 2026. Covers: personal data and training.

- **Applies to:** every account

  > At Factory, we build products that protect your IP at all costs, and that means not using your code as training data.

  Security page, https://factory.com/security, undated page; read 22 December 2026. Covers: training.

- **Applies to:** every account

  > | Analyzing usage patterns, monitoring application performance, debugging issues, and improving core agent functionality and developer experience. |

  Privacy Policy, https://factory.com/privacy-policy, last update October 26, 2026; read 22 December 2026. Covers: service improvement; the description in the table of purposes.

- **Applies to:** organizations; standard accounts

  > For enterprise organizations, session retention and storage policies are configurable by workspace administrators. For standard accounts, account information is retained for the active life of your account.

  Privacy Policy, https://factory.com/privacy-policy, last update October 26, 2026; read 22 December 2026. Covers: retention.

- **Applies to:** every account

  > While cloud session sync is on, Droid syncs each session's transcript to Factory so the session is available in the cloud: messages, tool inputs and results (which can include file contents), the title, the working directory, settings, and token totals. Choosing your own model or gateway does not change this.

  Docs: Data Flows & Privacy, https://docs.factory.com/enterprise/privacy-and-data-flows.md, undated page; read 22 December 2026. Covers: what is stored.

- **Applies to:** every account

  > To keep a new session out of Factory's cloud session history, tag it `local-only` when you create it. Setting `cloudSessionSync` to `false` stops content sync only where organization policy permits it: a user setting of `false` did not stop transcripts under an organization policy of `true`.

  Docs: Data Flows & Privacy, https://docs.factory.com/enterprise/privacy-and-data-flows.md, undated page; read 22 December 2026. Covers: keeping a session out of storage.

- **Applies to:** Business

  > Zero Data Retention (ZDR)

  Pricing page, https://factory.com/pricing, undated page; read 22 December 2026. Covers: zero retention; listed under what Business includes.

- **Applies to:** organizations

  > Factory restricts access to Customer Data to Factory employees, contractors, and authorized personnel who have a legitimate need to access such data to perform their obligations under this Agreement using role-based access controls.

  Security Attachment, https://factory.com/legal/security-addendum, last update September 2, 2026; read 22 December 2026. Covers: who can read the data.

- **Applies to:** every account

  > We operate and process data primarily in the United States.

  Privacy Policy, https://factory.com/privacy-policy, last update October 26, 2026; read 22 December 2026. Covers: location.

- **Applies to:** Enterprise

  > - Data residency

  Docs: Organization Plans, https://docs.factory.com/pricing/organizations.md, undated page; read 22 December 2026. Covers: location; listed under Enterprise features.

- **Applies to:** every account under the DPA

  > Factory's current Authorized Sub-Processors (the "List") are located at https://trust.factory.ai/subprocessors. Such List may be updated by Factory from time to time. Customer agrees to receive notification of new Authorized Sub-Processors via subscribing to such notifications at https://trust.factory.ai/subprocessors. At least thirty (30) days before enabling any third party other than existing Authorized Sub-Processors to access or participate in the Processing of Customer Personal Data, Factory will add such third party to the List and Customer shall receive notification via subscription. Customer may object to such an engagement by informing Factory within ten (10) days of receipt of the aforementioned notice by Customer, provided such objection is in writing and based on reasonable grounds relating to data protection.

  Data Processing Agreement, https://factory.com/data-processing-agreement, last update November 2, 2026; read 22 December 2026. Covers: sub-processors, notice and objection.

- **Applies to:** every account under the DPA

  > Factory shall return or delete Customer's Personal Data within sixty (60) days at no additional cost to Customer

  Data Processing Agreement, https://factory.com/data-processing-agreement, last update November 2, 2026; read 22 December 2026. Covers: deletion at the end.

- **Applies to:** individual plans

  > This Agreement shall be governed by the laws of the State of California without regard to its conflict of laws provisions.

  Terms and Conditions (Individual Plans), https://factory.com/legal/terms-individual, last update July 14, 2026; read 22 December 2026. Covers: governing law.

**every account under the DPA**

> “Factory is prohibited from (i) Selling or Sharing Customer Personal Data, (ii) retaining, using, or disclosing Customer Personal Data for any purpose other than for the specific purpose documented in the Customer instructions, (iii) retaining, using, or disclosing Customer Personal Data outside of the direct business relationship between Customer and Factory, and (iv) combining Customer Personal Data with Personal Data obtained from, or on behalf of, sources other than Customer, except as expressly permitted under applicable Data Protection Law.”

— Data Processing Agreement, https://factory.com/data-processing-agreement, last update November 2, 2026, read 22 December 2026.

**every account under the DPA**

> “If compelled to disclose Customer's Personal Data to a law enforcement or government agency, Factory shall give Customer reasonable notice of the demand and cooperate to allow Customer to seek a protective order or other appropriate remedy unless Factory is legally prohibited from doing so. Factory shall not disclose Customer Personal Data to any law enforcement or government agency, unless Factory determines in good faith that such disclosure is required by applicable law, including EU, Member State law or local laws”

— Data Processing Agreement, https://factory.com/data-processing-agreement, last update November 2, 2026, read 22 December 2026.

**every account**

> “We do not proxy this traffic through third-party services or store prompts and responses as part of routing them. Prompts and responses do reach Factory cloud separately, in the session transcript, while cloud session sync is on.”

— Docs: Data Flows & Privacy, https://docs.factory.com/enterprise/privacy-and-data-flows.md, undated page, read 22 December 2026.

**every account**

> “It does **not** upload or index your codebase into a remote datastore, so Factory cloud holds no standing copy of your repository. The contents of files that Droid reads during a session are a different matter: they become part of the session transcript, which Droid syncs to Factory cloud unless cloud session sync is off or the session is tagged `local-only`.”

— Docs: Data Flows & Privacy, https://docs.factory.com/enterprise/privacy-and-data-flows.md, undated page, read 22 December 2026.

**every account**

> “Turning off sync does not delete a transcript already synced to Factory.”

— Docs: What leaves the machine during a Droid turn, https://docs.factory.com/enterprise/droid-session-data.md, undated page, read 22 December 2026.

**every account**

> “We disclose information only under the following circumstances: Third-Party Service Providers: We work with vendors that support our core operations, including cloud infrastructure and web hosting (e.g., AWS, GCP), AI and LLM providers, identity verification, error logging, and payment processing. These providers process data only as necessary to perform services on our behalf and subject to strict confidentiality terms.”

— Privacy Policy, https://factory.com/privacy-policy, last update October 26, 2026, read 22 December 2026.
## I. Registration or approval

- Registration of a client id, or approval of a program: not addressed in: Terms and Conditions (Individual Plans), Docs: Factory API, Droid SDK, factory README, droid-action README (searched).

## J. Enforcement

- **Applies to:** individual plans

  > In addition to any other remedies it may have, Factory may also terminate this Agreement upon ten (10) days’ notice if Customer materially breaches any of the terms or conditions of this Agreement, and if the breach is capable of remedy, fails to promptly remedy that breach within five (5) business days of notice.

  Terms and Conditions (Individual Plans), https://factory.com/legal/terms-individual, last update July 14, 2026; read 22 December 2026. Covers: termination for breach, and notice.

- **Applies to:** individual plans

  > Factory reserves the right to refuse registration of, or cancel passwords it deems inadequate to protect the security of the Service.

  Terms and Conditions (Individual Plans), https://factory.com/legal/terms-individual, last update July 14, 2026; read 22 December 2026. Covers: registration and passwords.

- **Applies to:** individual plans

  > full payment for invoices issued in any given month must be received by Factory thirty (30) days after the mailing date of the invoice, or the Services may be terminated.

  Terms and Conditions (Individual Plans), https://factory.com/legal/terms-individual, last update July 14, 2026; read 22 December 2026. Covers: non-payment.

- **Applies to:** individual plans

  > provided that Factory shall use commercially reasonable efforts to give Customer sixty (60) days prior notice of any major changes.

  Terms and Conditions (Individual Plans), https://factory.com/legal/terms-individual, last update July 14, 2026; read 22 December 2026. Covers: changes to supported versions.

- **Applies to:** Pro, Plus, Max

  > The current request finishes, then subsequent requests receive a Rate Limit error in the CLI or Factory App.

  Docs: Individual Plans, https://docs.factory.com/pricing/individuals.md, undated page; read 22 December 2026. Covers: reaching a usage limit.

## K. Openings

- Nonprofit programme: not addressed in: pricing page, Open Source page, Factory for Science page, Docs: Individual Plans, Organization Plans.

- **Applies to:** open source contributors

  > Factory offers free access to our AI-powered tools for open source contributors. Build smarter, ship faster—on us.

  Open Source page, https://factory.com/oss, undated page; read 22 December 2026. Covers: open-source programme; the page has an application form.

- **Applies to:** researchers and institutions

  > Factory for Science provides free access to Droid for qualified researchers and scientific institutions.

  Factory for Science page, https://factory.com/science, undated page; read 22 December 2026. Covers: research programme.

- **Applies to:** researchers and institutions

  > Graduate students, postdocs, and independent researchers can apply individually. All you need is an institutional email or evidence of active research to qualify for a free personal license.

  Factory for Science page, https://factory.com/science, undated page; read 22 December 2026. Covers: who may apply alone.

- **Applies to:** Free

  > - **Free:** bring your own inference. Sign in with ChatGPT, GitHub Copilot, OpenRouter, or Vercel AI Gateway, or connect your own API keys/custom endpoint.

  Docs: Individual Plans, https://docs.factory.com/pricing/individuals.md, undated page; read 22 December 2026. Covers: the free plan.

- **Applies to:** Pro, Plus, Max

  > - **Droid Core:** free open-weight model pool with separate Rate Limits after Standard Usage runs out.

  Docs: Individual Plans, https://docs.factory.com/pricing/individuals.md, undated page; read 22 December 2026. Covers: a free model pool on paid plans.

**researchers and institutions**

> “Apply on behalf of your lab, department, or research group. We provide team-level access with admin controls, so your PI or lab manager can onboard researchers and manage usage.”

— Factory for Science page, https://factory.com/science, undated page, read 22 December 2026.
## L. Documents not read, and why

- Trust Center and sub-processor list (trust.factory.com): blocked by our network settings. A contract for Business or Enterprise, and the “Product Terms” named in the Security Attachment: no address in the provider's legal pages. https://factory.com/legal and https://factory.com/privacy: 404. Four answers in the questions list of the pricing page: not shown by the page when opened. Earlier versions of the documents, the SDK repositories, the partner page and the other documentation pages: not opened.
