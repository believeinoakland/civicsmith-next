# Mistral (Le Chat and Vibe plans; Vibe CLI; API)

Kinds of account covered: Free, Pro and Max (individual); Team; Enterprise; Mistral AI Studio and API. The documents read use the name Vibe for the chat, work and coding product and speak of "Chat (legacy)" inside it. One Mistral plan covers Vibe, Studio and the API.

## A. Governing documents

- Terms of Service for consumers outside of the European Economic Area, <https://legal.mistral.ai/terms/row-consumer-terms>, effective October 12, 2026, read 22 December 2026.
- EEA Consumer Terms of Service, <https://legal.mistral.ai/terms/eu-consumers-terms-of-service>, effective October 8, 2026, read 22 December 2026.
- Commercial Terms of Service, <https://legal.mistral.ai/terms/commercial-terms-of-service>, effective September 25, 2026, read 22 December 2026.
- Additional Product Terms, <https://legal.mistral.ai/terms/additional-terms>, effective September 25, 2026, read 22 December 2026.
- Usage Policy, <https://legal.mistral.ai/terms/usage-policy>, effective June 11, 2026, read 22 December 2026.
- Privacy Policy, <https://legal.mistral.ai/terms/privacy-policy>, effective September 3, 2026, read 22 December 2026.
- Data Processing Addendum, <https://legal.mistral.ai/terms/data-processing-addendum>, effective July 27, 2026, read 22 December 2026.
- Mistral pricing, <https://mistral.ai/pricing/>, no effective date shown, read 22 December 2026.
- Docs, API keys, <https://docs.mistral.ai/admin/identity-access/api-keys>, no date shown, read 22 December 2026.
- Docs, API key expiration policy, <https://docs.mistral.ai/admin/identity-access/api-key-policy>, no date shown, read 22 December 2026.
- Docs, Service accounts, <https://docs.mistral.ai/admin/identity-access/service-accounts>, no date shown, read 22 December 2026.
- Docs, Subscription, <https://docs.mistral.ai/admin/billing-usage/subscriptions>, no date shown, read 22 December 2026.
- Docs, Zero data retention, <https://docs.mistral.ai/admin/monitor-comply/zero-data-retention>, no date shown, read 22 December 2026.
- Docs, Vibe CLI API keys and profiles, <https://docs.mistral.ai/vibe/code/cli/api-keys-profiles>, no date shown, read 22 December 2026.
- Docs, Work with the Vibe CLI, <https://docs.mistral.ai/vibe/code/cli/work-with-cli>, no date shown, read 22 December 2026.
- Docs, Use Vibe in other IDEs, <https://docs.mistral.ai/vibe/code/use-vibe-in-other-ides>, no date shown, read 22 December 2026.
- Mistral Vibe README, <https://github.com/mistralai/mistral-vibe/blob/main/README.md>, no date shown (main branch), read 22 December 2026.
- Mistral Vibe licence (Apache 2.0), <https://github.com/mistralai/mistral-vibe/blob/main/LICENSE>, no date shown (main branch), read 22 December 2026.
- Mistral Vibe, Programmatic mode, <https://github.com/mistralai/mistral-vibe/blob/main/docs/programmatic-mode.md>, no date shown (main branch), read 22 December 2026.

**Individual**

> "These Terms of Service (these “Terms”) govern your personal use as a consumer outside of the EEA of Vibe and the other websites, products, software, services, and technologies we offer, but excluding Mistral AI Studio and access to any of our APIs, which are limited to business customers (the “Mistral AI Products”)."
> — Terms of Service for consumers outside of the European Economic Area, <https://legal.mistral.ai/terms/row-consumer-terms>, effective October 12, 2026, read 22 December 2026.

> "If you are accessing the Mistral AI Products for business purposes such as to integrate the Mistral AI Products with your own products or services that are distributed to third-party end users, please review our Commercial Terms of Service."
> — Terms of Service for consumers outside of the European Economic Area, <https://legal.mistral.ai/terms/row-consumer-terms>, effective October 12, 2026, read 22 December 2026.

**Team, Enterprise and API**

> "govern the use of Mistral AI Studio, Vibe, and the other websites, products, software, services, and technologies we offer (collectively, the “Mistral AI Products”) by the organization, company, or other entity that you represent (“Customer”)."
> — Commercial Terms of Service, <https://legal.mistral.ai/terms/commercial-terms-of-service>, effective September 25, 2026, read 22 December 2026.

**All**

> "Mistral plans are global: the same plan applies across Vibe, Studio, and API usage."
> — Docs, Subscription, <https://docs.mistral.ai/admin/billing-usage/subscriptions>, no date shown, read 22 December 2026.

> "Licensed under the [Apache License, Version 2.0](https://github.com/mistralai/mistral-vibe/blob/main/LICENSE)."
> — Mistral Vibe README, <https://github.com/mistralai/mistral-vibe/blob/main/README.md>, no date shown (main branch), read 22 December 2026.

Covers which terms apply to a consumer and to a customer, the plan's reach, and the licence of the CLI.

## B. Credential

**All, through the Vibe CLI**

> "The Vibe CLI signs in with your Mistral account in the browser by default. You need a **Mistral API key** only for non-Mistral providers, automation, troubleshooting, or a custom key."
> — Docs, Vibe CLI API keys and profiles, <https://docs.mistral.ai/vibe/code/cli/api-keys-profiles>, no date shown, read 22 December 2026.

> "The setup wizard saves your key to your OS keyring for future sessions. If no keyring is available, it saves the key to `~/.vibe/.env`, readable only by you."
> — Docs, Vibe CLI API keys and profiles, <https://docs.mistral.ai/vibe/code/cli/api-keys-profiles>, no date shown, read 22 December 2026.

> "Run `/whoami` to check your signed-in account, active Organization and Workspace, plan, API key scope, and the credential source in use (shell, `.env`, or keyring)."
> — Docs, Vibe CLI API keys and profiles, <https://docs.mistral.ai/vibe/code/cli/api-keys-profiles>, no date shown, read 22 December 2026.

> "The same key works in Free mode, with a paid plan, or with pay-as-you-go enabled."
> — Docs, Vibe CLI API keys and profiles, <https://docs.mistral.ai/vibe/code/cli/api-keys-profiles>, no date shown, read 22 December 2026.

> "Never paste API keys into prompts, logs, screenshots, or support tickets."
> — Docs, Vibe CLI API keys and profiles, <https://docs.mistral.ai/vibe/code/cli/api-keys-profiles>, no date shown, read 22 December 2026.

Covers both credentials, storage, and how the plan is shown by a command and not by the key.

**Team, Enterprise and API**

> "The full key is shown only once. After you close the dialog, you cannot retrieve it. Store it in a password manager or secrets vault. Do not share it or commit it to version control."
> — Docs, API keys, <https://docs.mistral.ai/admin/identity-access/api-keys>, no date shown, read 22 December 2026.

> "If no policy applies, choose any future date or leave the key non-expiring."
> — Docs, API keys, <https://docs.mistral.ai/admin/identity-access/api-keys>, no date shown, read 22 December 2026.

> "API key expiration policies are **off by default**. An Organization Admin must enable a policy before key creation is restricted."
> — Docs, API key expiration policy, <https://docs.mistral.ai/admin/identity-access/api-key-policy>, no date shown, read 22 December 2026.

> "A service account is a workspace-scoped non-human identity that a workload, such as a workflow worker, uses to authenticate to the Mistral platform. It is a principal in its own right: it has a name, roles, and its own credentials, and it is not tied to any person."
> — Docs, Service accounts, <https://docs.mistral.ai/admin/identity-access/service-accounts>, no date shown, read 22 December 2026.

> "buy, sell, or transfer API keys or any type of Mistral AI account from, to, or with a third party; or"
> — Commercial Terms of Service, §2.2(h), <https://legal.mistral.ai/terms/commercial-terms-of-service>, effective September 25, 2026, read 22 December 2026.

The last line is an item in a list opened by "Customer will not, and will not permit any other person (including any End User) to:". Covers key creation, life, storage, credentials for workloads, and transfer.

**Individual**

> "You may not make your account credentials available to third parties, share individual login credentials between multiple users on an account, or resell or lease access to your account."
> — Terms of Service for consumers outside of the European Economic Area, §1, <https://legal.mistral.ai/terms/row-consumer-terms>, effective October 12, 2026, read 22 December 2026.

Covers who may hold an individual's credentials.

## C. Use through other software

**All**

> "Usage made through non-Mistral products, such as third-party coding tools and harnesses, counts toward the API monthly usage."
> — Docs, Subscription, <https://docs.mistral.ai/admin/billing-usage/subscriptions>, no date shown, read 22 December 2026.

> "The API allowance covers API usage, such as calls from your own applications and third-party tools. Pro, Max, and Team plans include both. Free mode includes only the Vibe allowance."
> — Docs, Vibe CLI API keys and profiles, <https://docs.mistral.ai/vibe/code/cli/api-keys-profiles>, no date shown, read 22 December 2026.

> "Vibe implements the Agent Client Protocol (ACP) and is published in the ACP registry. This means you can run Vibe in ACP-compatible clients outside the CLI, the VS Code extension, and Vibe Code Web."
> — Docs, Use Vibe in other IDEs, <https://docs.mistral.ai/vibe/code/use-vibe-in-other-ides>, no date shown, read 22 December 2026.

> "Programmatic mode is built for **scripting, CI jobs, and any non-interactive use**."
> — Docs, Work with the Vibe CLI, <https://docs.mistral.ai/vibe/code/cli/work-with-cli>, no date shown, read 22 December 2026.

> "(or with a device code in remote, SSH, container, and headless sessions)"
> — Docs, Use Vibe in other IDEs, <https://docs.mistral.ai/vibe/code/use-vibe-in-other-ides>, no date shown, read 22 December 2026.

Covers third-party tools on a plan, the CLI inside other clients, the CLI run by scripts, and sign-in on remote machines.

**Individual**

> "Integrate or combine the Mistral AI Products with any products you may offer or make available to third-parties including any other software, hardware, or other technology, nor grant any third party access to the Mistral AI Products without our prior written authorization or except as provided under these Terms."
> — Terms of Service for consumers outside of the European Economic Area, §3(g), <https://legal.mistral.ai/terms/row-consumer-terms>, effective October 12, 2026, read 22 December 2026.

> "Use any method to extract any content from the Mistral AI Products other than as permitted through the Mistral AI Products; or"
> — Terms of Service for consumers outside of the European Economic Area, §3(f), <https://legal.mistral.ai/terms/row-consumer-terms>, effective October 12, 2026, read 22 December 2026.

**Team, Enterprise and API**

> "integrate or combine Vibe with your own products you offer to third-parties including any other software, hardware, or other technology, nor grant any third party access to the Mistral AI Products without our prior written authorization or except as provided under these Terms."
> — Commercial Terms of Service, §2.2(i), <https://legal.mistral.ai/terms/commercial-terms-of-service>, effective September 25, 2026, read 22 December 2026.

These three are items in lists of what the user "will not" do; they cover combination with products offered to third parties, and extraction.

> "Use a service account for **machine-to-machine** authentication, such as a workflow worker running in your cluster. Use a [personal API key](/admin/identity-access/api-keys) for interactive use, scripts, and development."
> — Docs, Service accounts, <https://docs.mistral.ai/admin/identity-access/service-accounts>, no date shown, read 22 December 2026.

Covers use from a server.

## D. Who may use it

**Individual**

> "Your account is intended for your individual use only and you may not share your account with any other person. The creation or use of multiple Mistral AI accounts by a single individual is strictly prohibited, including to bypass rate limits or any other restrictions."
> — Terms of Service for consumers outside of the European Economic Area, §1, <https://legal.mistral.ai/terms/row-consumer-terms>, effective October 12, 2026, read 22 December 2026.

> "You must be at least thirteen (13) years old to use the Mistral AI Products."
> — Terms of Service for consumers outside of the European Economic Area, §1, <https://legal.mistral.ai/terms/row-consumer-terms>, effective October 12, 2026, read 22 December 2026.

**Team, Enterprise and API**

> "Subject to applicable limitations (e.g., a maximum number of seat licenses), Customer may create End User Accounts under its Customer Account to enable End Users to receive direct access to the Mistral AI Products."
> — Additional Product Terms, <https://legal.mistral.ai/terms/additional-terms>, effective September 25, 2026, read 22 December 2026.

> "End User Accounts may not be shared, sold, licensed, or otherwise made available outside of Customer’s entity or organization."
> — Additional Product Terms, <https://legal.mistral.ai/terms/additional-terms>, effective September 25, 2026, read 22 December 2026.

> "“End User” means anyone who accesses the Mistral AI Products through or under a Customer Account, in connection with Customer Infrastructure, or in connection with a Customer Offering."
> — Commercial Terms of Service, §1.4, <https://legal.mistral.ai/terms/commercial-terms-of-service>, effective September 25, 2026, read 22 December 2026.

Covers one person, several people in one organization, and end users of an application. The words "volunteer" and "member of a group": not addressed in the Commercial Terms of Service or Additional Product Terms.

## E. Serving others

**Team, Enterprise and API**

> "“Customer Offering” means Customer’s own products and services that it makes available to third parties which involve use of the Mistral AI Products."
> — Commercial Terms of Service, §1.4, <https://legal.mistral.ai/terms/commercial-terms-of-service>, effective September 25, 2026, read 22 December 2026.

> "Mistral AI grants Customer a limited, non-exclusive, non-transferrable (except as provided in Section 14.2 (Assignment)), non-sublicensable (except to its End Users) license to access and use the Mistral AI Products."
> — Commercial Terms of Service, §2.1, <https://legal.mistral.ai/terms/commercial-terms-of-service>, effective September 25, 2026, read 22 December 2026.

> "For clarity, Customer is solely responsible for (i) actions of any End User, and (ii) obtaining appropriate consents or permissions from End Users required for Customer’s compliance with these Terms."
> — Commercial Terms of Service, §1.4, <https://legal.mistral.ai/terms/commercial-terms-of-service>, effective September 25, 2026, read 22 December 2026.

> "Customer will maintain and enforce restrictions substantially equivalent to those included in this Section 2.2 (Use Restrictions) with its End Users."
> — Commercial Terms of Service, §2.2, <https://legal.mistral.ai/terms/commercial-terms-of-service>, effective September 25, 2026, read 22 December 2026.

Covers services to third parties; the limits on Vibe and on granting access are quoted in C, and transfer of keys in B.

**Individual**

> "We grant you a non-exclusive right to access and use the Mistral AI Products solely in your personal capacity in compliance with these Terms"
> — Terms of Service for consumers outside of the European Economic Area, §3, <https://legal.mistral.ai/terms/row-consumer-terms>, effective October 12, 2026, read 22 December 2026.

Covers personal capacity; the limits on third-party access are quoted in B and C.

## F. Automation

> "You need a **Mistral API key** only for non-Mistral providers, automation, troubleshooting, or a custom key."
> — Docs, Vibe CLI API keys and profiles, <https://docs.mistral.ai/vibe/code/cli/api-keys-profiles>, no date shown, read 22 December 2026.

> "You can run Vibe non-interactively by piping input or using the `--prompt` flag. This is useful for scripting."
> — Mistral Vibe, Programmatic mode, <https://github.com/mistralai/mistral-vibe/blob/main/docs/programmatic-mode.md>, no date shown (main branch), read 22 December 2026.

> "CI runs, programmatic mode (`vibe -p`), and one-off `VIBE_AUTH_MECHANISM=api_key` runs still use `MISTRAL_API_KEY`."
> — Docs, Vibe CLI API keys and profiles, <https://docs.mistral.ai/vibe/code/cli/api-keys-profiles>, no date shown, read 22 December 2026.

> "Schedule prompts, agents, or workflows to run automatically at set times."
> — Mistral pricing, <https://mistral.ai/pricing/>, no effective date shown, read 22 December 2026.

> "The default scope is `Shared connectors only`. Use it for automation."
> — Docs, API keys, <https://docs.mistral.ai/admin/identity-access/api-keys>, no date shown, read 22 December 2026.

Covers scripts, pipelines, schedules and the credential used for them, for all plans. A sentence that limits automated or unattended use: not found in the two terms of service quoted or the Usage Policy; rate limits are quoted below.

> "Your use of the Mistral AI Products may be subject to rate limits, depending on your subscription plan."
> — Terms of Service for consumers outside of the European Economic Area, §3, <https://legal.mistral.ai/terms/row-consumer-terms>, effective October 12, 2026, read 22 December 2026.

Covers limits by plan.

## G. Output and subject matter

All kinds of account.

> "This Usage Policy does not apply to Mistral AI Products deployed on a customer’s infrastructure, on the infrastructure of our partners, or to our open-source AI models and products."
> — Usage Policy, <https://legal.mistral.ai/terms/usage-policy>, effective June 11, 2026, read 22 December 2026.

Covers the policy's reach.

> "To the extent permitted by applicable law, Customer (i) retains all ownership rights in Customer Data and (ii) owns all Output."
> — Commercial Terms of Service, §3.1, <https://legal.mistral.ai/terms/commercial-terms-of-service>, effective September 25, 2026, read 22 December 2026.

> "As between you and Mistral AI, you own all rights to your Outputs, but please be aware that they may sometimes be inaccurate."
> — Terms of Service for consumers outside of the European Economic Area, <https://legal.mistral.ai/terms/row-consumer-terms>, effective October 12, 2026, read 22 December 2026.

Covers ownership of output.

> "Be neutral: we believe technology should be as neutral as possible."
> — Usage Policy, <https://legal.mistral.ai/terms/usage-policy>, effective June 11, 2026, read 22 December 2026.

> "Empower people: we believe in minimizing the risk of abuse while trusting that you should be empowered to define and use available and robust controls adapted to you and your priorities."
> — Usage Policy, <https://legal.mistral.ai/terms/usage-policy>, effective June 11, 2026, read 22 December 2026.

> "Privacy. Generating content that invades or violates the privacy of others is prohibited. This includes, for instance, using someone else’s likeness or voice to generate outputs or impersonate them, without their prior consent."
> — Usage Policy, <https://legal.mistral.ai/terms/usage-policy>, effective June 11, 2026, read 22 December 2026.

> "You shall not use our Mistral AI Products to promote hate, discrimination, or harassment"
> — Usage Policy, <https://legal.mistral.ai/terms/usage-policy>, effective June 11, 2026, read 22 December 2026.

> "Harassing language towards any target, or"
> — Usage Policy, <https://legal.mistral.ai/terms/usage-policy>, effective June 11, 2026, read 22 December 2026.

Covers real people.

> "Misinformation. You shall not use the Mistral AI Products to generate content that is deliberately misleading, false, or intended to deceive others. This includes, for instance:"
> — Usage Policy, <https://legal.mistral.ai/terms/usage-policy>, effective June 11, 2026, read 22 December 2026.

> "Spreading false information about current events, health, science, or that undermines the integrity of a civic or political process,"
> — Usage Policy, <https://legal.mistral.ai/terms/usage-policy>, effective June 11, 2026, read 22 December 2026.

Covers civic and political processes.

> "Professional advice. You shall not use our Mistral AI Products to provide professional advice without proper qualification. This includes, for instance:"
> — Usage Policy, <https://legal.mistral.ai/terms/usage-policy>, effective June 11, 2026, read 22 December 2026.

> "Providing legal counsel, interpretations of the law, or recommendations on legal actions;"
> — Usage Policy, <https://legal.mistral.ai/terms/usage-policy>, effective June 11, 2026, read 22 December 2026.

> "Customer should not rely on Output generated by Mistral AI Products as the sole source of truth or as a substitute for professional advice (e.g., legal, tax, or medical)."
> — Commercial Terms of Service, §3.5, <https://legal.mistral.ai/terms/commercial-terms-of-service>, effective September 25, 2026, read 22 December 2026.

Covers legal matters.

> "Customer may not represent or imply that the Output was generated by a human when it was generated by the Mistral AI Products."
> — Commercial Terms of Service, §3.2, <https://legal.mistral.ai/terms/commercial-terms-of-service>, effective September 25, 2026, read 22 December 2026.

Covers disclosure of AI output.

> "You may not use Third-Party Content displayed using our web-search feature to (i) copy, store, archive, cache, or create a database of the Outputs, (ii) redistribute, resell, or sublicense the Third-Party Content"
> — Terms of Service for consumers outside of the European Economic Area, §4, <https://legal.mistral.ai/terms/row-consumer-terms>, effective October 12, 2026, read 22 December 2026.

Covers material shown by web search.

Public officials, public records, journalism, research, public-interest work, advocacy and lobbying, decisions that affect people, surveillance and biometrics: not addressed in the Usage Policy.

## H. Data

**Individual**

> "We do not use Your Data to train our artificial intelligence models except (a) when you have not opted-out of training or (b) when you provide Feedback to us."
> — Terms of Service for consumers outside of the European Economic Area, §4, <https://legal.mistral.ai/terms/row-consumer-terms>, effective October 12, 2026, read 22 December 2026.

> "We’ve introduced a user control which allows you to object to the use of your input and output data for model training directly from your account."
> — Privacy Policy, §8, <https://legal.mistral.ai/terms/privacy-policy>, effective September 3, 2026, read 22 December 2026.

> "We reserve the right to monitor your use of Mistral AI Products through automated means."
> — Terms of Service for consumers outside of the European Economic Area, §3, <https://legal.mistral.ai/terms/row-consumer-terms>, effective October 12, 2026, read 22 December 2026.

Covers training, opt-out and automated monitoring.

**Team, Enterprise and API**

> "Mistral AI will not use Customer Data or Outputs to train its artificial intelligence models except (a) when you (i) opted-in to training on a Mistral AI Product set to opt-out by default or (ii) have not opted-out of training on a Mistral AI Product set to opt-in by default, (b) when Customer or an End User provides Feedback to Mistral AI, (c) as otherwise may be provided in an Order Form or (d) when Customer uses Labs or Preview Models."
> — Commercial Terms of Service, §4.2, <https://legal.mistral.ai/terms/commercial-terms-of-service>, effective September 25, 2026, read 22 December 2026.

> "**ZDR is available on pay-as-you-go for supported stateless API calls.**"
> — Docs, Zero data retention, <https://docs.mistral.ai/admin/monitor-comply/zero-data-retention>, no date shown, read 22 December 2026.

> "Include enough detail about your legitimate reason for requesting ZDR. **We review each request and may approve or deny it.**"
> — Docs, Zero data retention, <https://docs.mistral.ai/admin/monitor-comply/zero-data-retention>, no date shown, read 22 December 2026.

> "If ZDR is enabled for your Organization on pay-as-you-go, Vibe CLI API calls follow the ZDR rules of the **underlying API endpoint**."
> — Docs, Zero data retention, <https://docs.mistral.ai/admin/monitor-comply/zero-data-retention>, no date shown, read 22 December 2026.

> "Mistral AI will maintain an up-to-date list of its Subprocessors on Mistral AI’s website, including in the Trust Center,"
> — Data Processing Addendum, <https://legal.mistral.ai/terms/data-processing-addendum>, effective July 27, 2026, read 22 December 2026.

Covers training, zero retention and sub-processors. The documents read do not say in one place which products are set to opt-in and which to opt-out by default; the help article on opting out was not read.

**All**

> "We prioritize selecting providers within the European Union that strictly adhere to the GDPR. However, in exceptional cases, we may opt for non-EU providers that meet our high standards of data security and Personal Data protection."
> — Privacy Policy, §7, <https://legal.mistral.ai/terms/privacy-policy>, effective September 3, 2026, read 22 December 2026.

> "CALIFORNIA LAW WILL GOVERN ALL DISPUTES ARISING OUT OF OR RELATING TO THIS AGREEMENT, REGARDLESS OF ANY CONFLICT OF LAWS RULES."
> — Commercial Terms of Service, §14.10, <https://legal.mistral.ai/terms/commercial-terms-of-service>, effective September 25, 2026, read 22 December 2026.

Covers location, and governing law for customers in the Americas; the same sentence stands in the consumer terms outside the EEA, which also contain an agreement to arbitrate. Other regions have Singapore or French law.

## I. Registration or approval

> "nor grant any third party access to the Mistral AI Products without our prior written authorization or except as provided under these Terms."
> — Commercial Terms of Service, §2.2(i), <https://legal.mistral.ai/terms/commercial-terms-of-service>, effective September 25, 2026, read 22 December 2026.

> "Any access to or use of Mistral AI Products on infrastructure that Customer owns or controls (e.g., Customer’s private servers or private cloud) (“Customer Infrastructure”) must be expressly authorized by Mistral AI in an Order Form"
> — Commercial Terms of Service, §1.1, <https://legal.mistral.ai/terms/commercial-terms-of-service>, effective September 25, 2026, read 22 December 2026.

> "**We review each request and may approve or deny it.**"
> — Docs, Zero data retention, <https://docs.mistral.ai/admin/monitor-comply/zero-data-retention>, no date shown, read 22 December 2026.

Covers written authorization, self-hosted products, and zero retention. A client id for outside software: not addressed in the documentation pages listed in A.

## J. Enforcement

**Individual**

> "We reserve the right to immediately suspend or terminate your Mistral AI account and/or your access to all or part of the Mistral AI Products if: (a) you breach these Terms or our policies (including our Usage Policy), (b) you fail to pay any fees when due, (c) to comply with applicable law, or (d) your continued use of the Mistral AI Products could cause risk or harm to Mistral AI, our users, or anyone else. If you believe we have suspended or terminated your account in error, you can file an appeal with us by contacting us via support@mistral.ai."
> — Terms of Service for consumers outside of the European Economic Area, §7, <https://legal.mistral.ai/terms/row-consumer-terms>, effective October 12, 2026, read 22 December 2026.

**Team, Enterprise and API**

> "Mistral AI reserves the right to immediately suspend or terminate Customer’s Mistral AI account or Customer’s access to all or part of the Mistral AI Products (including any End User) if: (a) Customer breaches these Terms or Mistral AI’s policies (including Mistral AI’s Usage Policy), (b) Customer fails to pay any Fees when due, (c) necessary to comply with applicable law, or (d) in Mistral AI’s business judgment, Customer’s continued use of the Mistral AI Products would cause serious risk of harm to Mistral AI or anyone else. Customer may appeal any suspension or termination in connection with Customer’s Customer Account or an End User Account by contacting Mistral AI at support@mistral.ai."
> — Commercial Terms of Service, §11.3, <https://legal.mistral.ai/terms/commercial-terms-of-service>, effective September 25, 2026, read 22 December 2026.

> "Material updates to the Terms become effective thirty (30) days after notice is provided to Customer."
> — Commercial Terms of Service, §13.3, <https://legal.mistral.ai/terms/commercial-terms-of-service>, effective September 25, 2026, read 22 December 2026.

**All**

> "Violations of this Usage Policy may result in temporary suspension or permanent termination of your account in accordance with our Terms of Service, and, where appropriate, reporting to relevant authorities."
> — Usage Policy, <https://legal.mistral.ai/terms/usage-policy>, effective June 11, 2026, read 22 December 2026.

Covers suspension, termination, appeal and notice of changes.

## K. Openings

> "Yes, Mistral’s Free plan provides limited access to Vibe, including our latest models, chat, search, creation, and Vibe for code for agentic coding in your terminal. On the Free plan, you also get access to Mistral Studio."
> — Mistral pricing, <https://mistral.ai/pricing/>, no effective date shown, read 22 December 2026.

> "Pro, Max, and Team plans include both Vibe usage and API usage, as two separate monthly allowances. Free mode includes only Vibe usage."
> — Docs, Subscription, <https://docs.mistral.ai/admin/billing-usage/subscriptions>, no date shown, read 22 December 2026.

> "Yes, you can self-host our models anywhere. Open-weight models (e.g., Mistral 7B) are Apache 2.0 licensed for research/individual use; while commercial deployments require a Mistral license with separate terms for derivatives and production use."
> — Mistral pricing, <https://mistral.ai/pricing/>, no effective date shown, read 22 December 2026.

> "Mistral Vibe is an open-source coding agent for your terminal."
> — Mistral Vibe README, <https://github.com/mistralai/mistral-vibe/blob/main/README.md>, no date shown (main branch), read 22 December 2026.

Covers the free plan, API usage included in plans, open weights and the open-source CLI. The pricing page's menu names "Mistral Discovery: Frontier AI in the hands of scientists"; its page was not read. Nonprofit and open-source programmes: not addressed in the pricing page.

## L. Documents not read, and why

- Read in part: EEA consumer terms (compared with the other consumer terms on accounts, combination and training only), Additional Product Terms, Data Processing Addendum, Privacy Policy, Work with the Vibe CLI and Programmatic mode (word search).
- Mistral help centre (help.mistral.ai), including the articles on training opt-out, zero retention and student discounts: the host is not allowed by this session's network settings.
- Mistral Discovery and startup programme pages: the addresses tried returned HTTP 404.
- Partner-served deployment terms, connector terms, licence notice, cookie policy: not opened.
- Trust Center sub-processor list: not opened.
