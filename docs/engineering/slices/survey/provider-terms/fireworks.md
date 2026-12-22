# Fireworks

Form: `FORM.md`, evidence only. Day read: 22 December 2026. Quotations are verbatim from the text of each page; line breaks and page markup are removed. The mark […] stands for text left out between the opening words of a list and the item quoted.

The host fireworks.ai, which holds the terms and policies, could not be reached from this session. This form rests on the product documentation alone; no contract was read.

**Kinds of account in the documents read:** Fireworks Platform account (API; prepaid credits, or Enterprise by contract); Nexus Pro (one person), Nexus Team (seats), Nexus Enterprise; Fire Pass (a pass held by an individual, closed to new subscriptions).

## A. Governing documents

| Document | URL | Date shown | How read |
|---|---|---|---|
| Docs: Fire Pass | https://docs.fireworks.ai/firepass.md | no date shown | full |
| Docs: Nexus Plans and Accounts | https://docs.fireworks.ai/nexus/plans.md | no date shown | full |
| Docs: Nexus Data Security & Privacy | https://docs.fireworks.ai/nexus/data-security.md | no date shown | full |
| Docs: Nexus Service Accounts | https://docs.fireworks.ai/nexus/service-accounts.md | no date shown | full |
| Docs: Platform Service accounts | https://docs.fireworks.ai/accounts/service-accounts.md | no date shown | full |
| Docs: Workload identity federation | https://docs.fireworks.ai/accounts/workload-identity-federation.md | no date shown | part (searched by keyword and the sections quoted) |
| API reference: Create API Key | https://docs.fireworks.ai/api-reference/create-api-key.md | no date shown | part (searched by keyword and the sections quoted) |
| Docs: Serverless inference quickstart | https://docs.fireworks.ai/getting-started/quickstart.md | no date shown | part (searched by keyword and the sections quoted) |
| Docs: Managing users | https://docs.fireworks.ai/accounts/users.md | no date shown | part (searched by keyword and the sections quoted) |
| Docs: Zero Data Retention | https://docs.fireworks.ai/guides/security_compliance/data_handling.md | no date shown | full |
| Docs: Data Retention Controls | https://docs.fireworks.ai/accounts/data-retention.md | no date shown | part (searched by keyword and the sections quoted) |
| Docs: Data security | https://docs.fireworks.ai/guides/security_compliance/data_security.md | no date shown | part (searched by keyword and the sections quoted) |
| Docs: US-only Serverless | https://docs.fireworks.ai/serverless/us-only-serverless.md | no date shown | part (searched by keyword and the sections quoted) |
| Docs: Account quotas | https://docs.fireworks.ai/guides/quotas_usage/account-quotas.md | no date shown | part (searched by keyword and the sections quoted) |
| Docs: Free Serverless Training | https://docs.fireworks.ai/fine-tuning/training-api/free-training.md | no date shown | part (searched by keyword and the sections quoted) |
| Docs: Batch API | https://docs.fireworks.ai/guides/batch-inference.md | no date shown | part (first section) |

- Contracts named in the documentation and not read: Fireworks Terms of Service (https://fireworks.ai/terms-of-service); Nexus Terms of Service (https://fireworks.ai/terms-of-service-nexus); Nexus Data Processing Addendum (https://fireworks.ai/data-processing-addendum-nexus). Effective dates: not read.

- **Applies to:** Nexus; Platform

  > Nexus and the Fireworks platform use separate accounts, sign-ins, and billing.

  Docs: Nexus Plans and Accounts, https://docs.fireworks.ai/nexus/plans.md, no date shown; read 22 December 2026. Covers: the two kinds of account.

## B. Credential

- **Applies to:** Fire Pass; Platform

  > A dedicated `fpk_...` key that works only with Fire Pass routes

  Docs: Fire Pass, https://docs.fireworks.ai/firepass.md, no date shown; read 22 December 2026. Covers: the Fire Pass key has its own prefix.

- **Applies to:** Platform

  > Use a standard Fireworks key (`fw_...`) for models and features outside Fire Pass.

  Docs: Fire Pass, https://docs.fireworks.ai/firepass.md, no date shown; read 22 December 2026. Covers: the standard key.

- **Applies to:** Nexus; Platform

  > A platform API key does not carry a Nexus plan, and a Nexus key does not work for platform features such as deployments or fine-tuning.

  Docs: Nexus Plans and Accounts, https://docs.fireworks.ai/nexus/plans.md, no date shown; read 22 December 2026. Covers: keys are bound to their kind of account; both use the prefix fw_ in the documents read.

- **Applies to:** Platform

  > Before you begin, create an API key in the [Fireworks dashboard](https://app.fireworks.ai/settings/users/api-keys). Click **Create API key** and store it in a safe location.

  Docs: Serverless inference quickstart, https://docs.fireworks.ai/getting-started/quickstart.md, no date shown; read 22 December 2026. Covers: making and keeping a key.

- **Applies to:** Platform

  > Timestamp indicating when the API key will expire.

  API reference: Create API Key, https://docs.fireworks.ai/api-reference/create-api-key.md, no date shown; read 22 December 2026. Covers: a key can carry an expiry (`expireTime`).

- **Applies to:** Nexus

  > `nexus login` saves your Nexus key in the OS keychain, or in an encrypted file when no keychain is available.

  Docs: Nexus Data Security & Privacy, https://docs.fireworks.ai/nexus/data-security.md, no date shown; read 22 December 2026. Covers: where the program keeps the key.

- **Applies to:** Platform

  > New bindings issue keys valid for up to 5 minutes.

  Docs: Workload identity federation, https://docs.fireworks.ai/accounts/workload-identity-federation.md, no date shown; read 22 December 2026. Covers: short-lived keys for servers.

- **Applies to:** Fire Pass

  > Do not share your Fire Pass key or commit it to version control.

  Docs: Fire Pass, https://docs.fireworks.ai/firepass.md, no date shown; read 22 December 2026. Covers: who may hold it.

## C. Use through other software

- **Applies to:** Fire Pass

  > Access through compatible OpenAI- or Anthropic-style clients

  Docs: Fire Pass, https://docs.fireworks.ai/firepass.md, no date shown; read 22 December 2026. Covers: other programs with a Fire Pass; listed under what is included.

- **Applies to:** Fire Pass

  > If your tool supports custom API endpoints, you can configure it manually using these details:

  Docs: Fire Pass, https://docs.fireworks.ai/firepass.md, no date shown; read 22 December 2026. Covers: manual configuration of other tools.

- **Applies to:** Fire Pass

  > Fire Pass keys cannot use `auto` or Nexus Auto.

  Docs: Fire Pass, https://docs.fireworks.ai/firepass.md, no date shown; read 22 December 2026. Covers: routes a Fire Pass key cannot use.

- **Applies to:** Nexus

  > Use one for an [LLM gateway](https://docs.fireworks.ai/nexus/llm-gateways.md), a CI pipeline, or a backend service, so the key keeps working when people leave and audit logs show which calls were automated.

  Docs: Nexus Service Accounts, https://docs.fireworks.ai/nexus/service-accounts.md, no date shown; read 22 December 2026. Covers: a gateway, pipeline or backend service.

- **Applies to:** Platform

  > Service accounts in Fireworks allow applications, scripts, and automated systems to authenticate and perform actions securely—without relying on human credentials. They are ideal for CI/CD pipelines, backend services, and automated workflows.

  Docs: Platform Service accounts, https://docs.fireworks.ai/accounts/service-accounts.md, no date shown; read 22 December 2026. Covers: programs on a server.

## D. Who may use it

- **Applies to:** Nexus

  > <td>**Best for**</td> <td>One person</td> <td>A team that shares billing</td> <td>Companies that need admin controls</td>

  Docs: Nexus Plans and Accounts, https://docs.fireworks.ai/nexus/plans.md, no date shown; read 22 December 2026. Covers: Pro, Team and Enterprise in that order.

- **Applies to:** Nexus

  > <td>**Seats**</td> <td>1</td> <td>Up to 200. Admins buy seats and invite members</td> <td>Unlimited</td>

  Docs: Nexus Plans and Accounts, https://docs.fireworks.ai/nexus/plans.md, no date shown; read 22 December 2026. Covers: seats for Pro, Team and Enterprise in that order.

- **Applies to:** Fire Pass

  > Fire Pass gives eligible users access to selected open-weight model routers for personal, non-production agentic coding.

  Docs: Fire Pass, https://docs.fireworks.ai/firepass.md, no date shown; read 22 December 2026. Covers: personal use.

- **Applies to:** Platform

  > | **Inference user** | Can view all resources and run inference, but cannot create or modify resources. |

  Docs: Managing users, https://docs.fireworks.ai/accounts/users.md, no date shown; read 22 December 2026. Covers: one of the roles for several people in one account.

- End users of an application, volunteers or members of a group: not addressed in: Fire Pass, Nexus Plans and Accounts, Service accounts. The Terms of Service were not read (see L).

## E. Serving others

- Not addressed in: Fire Pass, Nexus Plans and Accounts, Nexus Service Accounts, Platform Service accounts. The Terms of Service were not read (see L).

## F. Automation

- **Applies to:** Fire Pass

  > * **Allowed**: Personal development, experimentation, and coding with supported agentic harnesses and compatible clients * **Prohibited**: Production workloads and any use that violates the [Fireworks Terms of Service](https://fireworks.ai/terms-of-service)

  Docs: Fire Pass, https://docs.fireworks.ai/firepass.md, no date shown; read 22 December 2026. Covers: allowed and prohibited uses of the pass.

- **Applies to:** Nexus

  > Any member can create a service account and its keys. You don't need to be an admin.

  Docs: Nexus Service Accounts, https://docs.fireworks.ai/nexus/service-accounts.md, no date shown; read 22 December 2026. Covers: accounts for automated systems.

- **Applies to:** Platform

  > | No payment method or no credits | 10 RPM | | Payment method and active credits | 6,000 RPM (maximum) |

  Docs: Account quotas, https://docs.fireworks.ai/guides/quotas_usage/account-quotas.md, no date shown; read 22 December 2026. Covers: request limits.

- **Applies to:** Platform

  > **Batch is paused.** We're moving to a more secure way of running Batch jobs. New Batch jobs are no longer accepted, dataset uploads return an error, and all Batch input datasets and job outputs stored on Fireworks will be permanently deleted.

  Docs: Batch API, https://docs.fireworks.ai/guides/batch-inference.md, no date shown; read 22 December 2026. Covers: the batch service.

## G. Use of the output and subject matter

- Not addressed in: Fire Pass, Nexus Plans and Accounts, Nexus Data Security & Privacy (apart from health information, quoted below). The Terms of Service were not read (see L).

- **Applies to:** Nexus

  > Don't submit protected health information (PHI) unless Fireworks has agreed in writing.

  Docs: Nexus Data Security & Privacy, https://docs.fireworks.ai/nexus/data-security.md, no date shown; read 22 December 2026. Covers: health information.

## H. Data

- **Applies to:** Platform

  > Fireworks does not log or store prompt or generation data for open models, without explicit user opt-in. Zero Data Retention does not apply to certain services that require data storage, including Batch API and Responses API.

  Docs: Zero Data Retention, https://docs.fireworks.ai/guides/security_compliance/data_handling.md, no date shown; read 22 December 2026. Covers: retention on the Platform and its exceptions.

- **Applies to:** Platform

  > 1. We don't keep your prompts or the model's outputs after a request completes; the one exception is a prompt cache that only your account uses, deleted within 24 hours. 2. No one at Fireworks reviews your content. 3. We don't use your inference content to train a general-purpose foundational model. To optimize inference speed, we adapt a speculator on traffic under a setting you control.

  Docs: Data Retention Controls, https://docs.fireworks.ai/accounts/data-retention.md, no date shown; read 22 December 2026. Covers: retention, review by staff, training.

- **Applies to:** Nexus

  > Nexus is Zero Data Retention (ZDR) on every account and every plan: Pro, Team, and Enterprise. Fireworks never uses your content to train or improve any model.

  Docs: Nexus Data Security & Privacy, https://docs.fireworks.ai/nexus/data-security.md, no date shown; read 22 December 2026. Covers: retention and training on Nexus.

- **Applies to:** Nexus

  > By default, Fireworks doesn't store your content after returning a response. The only exceptions are: * **Features you turn on.** Features like Responses API storage are off by default. Fireworks keeps content only as long as the feature needs it. * **Support requests.** For a specific case, you must identify the requests and authorize retention in writing. Fireworks deletes that content when the case closes and no later than 30 days after retaining it. * **Legal requirements.** Fireworks keeps content only as required by law.

  Docs: Nexus Data Security & Privacy, https://docs.fireworks.ai/nexus/data-security.md, no date shown; read 22 December 2026. Covers: exceptions on Nexus.

- **Applies to:** Nexus

  > Fireworks may send data to its [registered subprocessors](https://trust.fireworks.ai/subprocessors) to serve a request. Fireworks gives at least 10 days' notice before adding a new subprocessor, in Nexus or by email if you sign up for notifications.

  Docs: Nexus Data Security & Privacy, https://docs.fireworks.ai/nexus/data-security.md, no date shown; read 22 December 2026. Covers: sub-processors and notice.

- **Applies to:** Platform

  > US-only Serverless serves inference exclusively from the US, making it a good fit for compliance needs.

  Docs: US-only Serverless, https://docs.fireworks.ai/serverless/us-only-serverless.md, no date shown; read 22 December 2026. Covers: location.

- Governing law: not addressed in: Zero Data Retention, Nexus Data Security & Privacy. The Terms of Service and privacy policy were not read (see L).

## I. Registration or approval

- **Applies to:** Fire Pass

  > Fire Pass is experimental and is not currently open to new subscriptions. > Existing users and promo recipients can continue to manage their pass.

  Docs: Fire Pass, https://docs.fireworks.ai/firepass.md, no date shown; read 22 December 2026. Covers: whether the pass can be taken now.

- Registration of a client id, or approval of a program: not addressed in: Fire Pass, Nexus Service Accounts, Platform Service accounts.

## J. Enforcement

- **Applies to:** Fire Pass

  > Violations of these terms may result in pass revocation.

  Docs: Fire Pass, https://docs.fireworks.ai/firepass.md, no date shown; read 22 December 2026. Covers: revocation of the pass; notice is not stated there.

- **Applies to:** Platform

  > Per-minute request volume above this cap is rejected (for example HTTP 429), regardless of your spending tier.

  Docs: Account quotas, https://docs.fireworks.ai/guides/quotas_usage/account-quotas.md, no date shown; read 22 December 2026. Covers: the request cap.

- Suspension or termination of an account: not addressed in: Fire Pass, Nexus Plans and Accounts, Account quotas (part). The Terms of Service were not read (see L).

## K. Openings

- **Applies to:** Platform

  > Use Serverless Training for free, including the RL sampler. One free run per model at a time, and switch to the paid tier when you need more.

  Docs: Free Serverless Training, https://docs.fireworks.ai/fine-tuning/training-api/free-training.md, no date shown; read 22 December 2026. Covers: free training.

- **Applies to:** Nexus Pro

  > * **Your friend:** Gets a free week of Nexus Pro when they claim your invitation.

  Docs: Nexus Plans and Accounts, https://docs.fireworks.ai/nexus/plans.md, no date shown; read 22 December 2026. Covers: referral offer.

- **Applies to:** Platform

  > Fireworks operates on a pre-paid credits billing system.

  Docs: Account quotas, https://docs.fireworks.ai/guides/quotas_usage/account-quotas.md, no date shown; read 22 December 2026. Covers: billing.

- Nonprofit, open-source or research programme, and free inference credits: not addressed in: Nexus Plans and Accounts, Account quotas (part), Serverless inference quickstart (searched).

## L. Documents not read, and why

- Terms of Service, Nexus Terms of Service, Nexus Data Processing Addendum, privacy policy, acceptable use policy and pricing page, all on fireworks.ai: refused by this session's network settings, not by the provider. Trust Center (trust.fireworks.ai) and other documentation pages in the index: not opened.

