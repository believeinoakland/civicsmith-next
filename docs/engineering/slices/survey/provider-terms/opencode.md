# OpenCode (program, Go plans, Zen / Console models)

Form: `FORM.md`, evidence only. Day read: 22 December 2026. Quotations are verbatim from the text of each page; line breaks and page markup are removed. The mark […] stands for text left out between the opening words of a list and the item quoted.

**Kinds of account in the documents read:** the open-source program run by the user; Go and Go Plus (individual subscriptions); Go Teams (per member); pay-as-you-go Console models (the address https://opencode.ai/docs/zen now leads to the page "Console models"); invoiced customers under a Customer Agreement.

## A. Governing documents

| Document | URL | Date shown | How read |
|---|---|---|---|
| Terms of Use | https://opencode.ai/legal/terms-of-service | effective November 25, 2026 | full |
| Refund Policy | https://opencode.ai/legal/refund-policy | effective November 25, 2026 | full |
| Privacy Policy | https://opencode.ai/legal/privacy-policy | effective December 1, 2026 | part (general sections, connected services, provider sign-in, retention; state-by-state rights sections not read in full) |
| Docs: Go | https://opencode.ai/docs/console/go/ | no date shown | full |
| Docs: Console models (reached from /docs/zen) | https://opencode.ai/docs/console/models/ | no date shown | part (price tables not read) |
| Docs: Console API | https://opencode.ai/docs/console/api/ | no date shown | full |
| Docs: Harnesses | https://opencode.ai/docs/console/harnesses/ | no date shown | full |
| Docs: Members | https://opencode.ai/docs/console/members/ | no date shown | full |
| Docs: CLI | https://opencode.ai/docs/cli | no date shown | part (searched by keyword and the sections quoted) |
| opencode repository LICENSE (MIT) | https://raw.githubusercontent.com/anomalyco/opencode/dev/LICENSE | no date shown | full |
| Docs: Enterprise | https://opencode.ai/docs/enterprise | no date shown | part (searched by keyword and the sections quoted) |

- **Applies to:** program

  > For clarity, our open source software that is not provided to you on a hosted basis is subject to the open source license and terms set forth on the applicable repository where you access such open source software, and such license and terms will exclusively govern your use of such open source software.

  Terms of Use, https://opencode.ai/legal/terms-of-service, effective November 25, 2026; read 22 December 2026. Covers: the program has its own licence; the Terms cover the hosted services.

- **Applies to:** every paid account

  > Our Terms of Use and Customer Agreement also apply.

  Refund Policy, https://opencode.ai/legal/refund-policy, effective November 25, 2026; read 22 December 2026. Covers: a Customer Agreement also exists.

- **Applies to:** program

  > Permission is hereby granted, free of charge, to any person obtaining a copy of this software and associated documentation files (the "Software"), to deal in the Software without restriction, including without limitation the rights to use, copy, modify, merge, publish, distribute, sublicense, and/or sell copies of the Software, and to permit persons to whom the Software is furnished to do so, subject to the following conditions: The above copyright notice and this permission notice shall be included in all copies or substantial portions of the Software.

  opencode repository LICENSE (MIT), https://raw.githubusercontent.com/anomalyco/opencode/dev/LICENSE, no date shown; read 22 December 2026. Covers: the program licence.

## B. Credential

- **Applies to:** Go, Console models

  > Both workspace members and service accounts can have API keys. Send a key as a bearer token.

  Docs: Console API, https://opencode.ai/docs/console/api/, no date shown; read 22 December 2026. Covers: what the user gets.

- **Applies to:** Go, Console models

  > Personal API key Service account key Created by Any member, for themselves Owners and admins Created in API keys in the account menu API › Service accounts Acts as The member who created it The service account Usage counted to The member’s budget The service account’s budget Best for Your own scripts and harnesses CI, shared machines, and integrations Each key works in one workspace, chosen when it is created.

  Docs: Console API, https://opencode.ai/docs/console/api/, no date shown; read 22 December 2026. Covers: the two kinds of key and what each is for.

- **Applies to:** Go, Console models

  > The full key is shown only once, right after you create it. Afterward Console shows only its prefix. Under Expiration, choose Never, 1, 7, 30, or 90 days, or Custom (1 to 365 days). Owners and admins can restrict these choices for new keys in Settings › Security › Maximum key lifetime.

  Docs: Console API, https://opencode.ai/docs/console/api/, no date shown; read 22 December 2026. Covers: how long a key lasts.

- **Applies to:** Go, Console models

  > A personal key acts as you. Your role, budgets, and model rules apply to it.

  Docs: Console API, https://opencode.ai/docs/console/api/, no date shown; read 22 December 2026. Covers: whose identity the key carries.

- **Applies to:** Go, Console models

  > Pay-as-you-go and Go are served from different base URLs. Use the one that matches your plan.

  Docs: Harnesses, https://opencode.ai/docs/console/harnesses/, no date shown; read 22 December 2026. Covers: the plan shows in the address; both use the prefix oc_sk_.

- **Applies to:** every account

  > You represent, warrant, and agree that you will not provide or contribute anything, including any Content (as that term is defined below), to the Services, or otherwise use or interact with the Services, in a manner that: […] attempts, in any manner, to obtain the password, account, or other security information from any other user;

  Terms of Use, https://opencode.ai/legal/terms-of-service, effective November 25, 2026; read 22 December 2026. Covers: other people's credentials.

- **Applies to:** sign-in to another provider from the program

  > Where it's stored. Your sign-in tokens and account details are stored locally on your device, in OpenCode's local data folder. They are not sent to Anomaly.

  Privacy Policy, https://opencode.ai/legal/privacy-policy, effective December 1, 2026; read 22 December 2026. Covers: where the program keeps tokens of other providers.

- **Applies to:** sign-in to another provider from the program

  > Because your tokens are stored on your device, keep your device and your account on it secure. Anyone with access to your device's files may be able to use your connected accounts.

  Privacy Policy, https://opencode.ai/legal/privacy-policy, effective December 1, 2026; read 22 December 2026. Covers: care of those tokens.

## C. Use through other software

- **Applies to:** Go, Go Plus, Go Teams

  > OpenCode Go is designed for OpenCode and other coding agents that produce similar types of requests. Traffic is monitored for abuse that degrades the experience for other users. Your client should: Send typical coding agent traffic Identify itself with its own user agent, such as my-coding-agent/1.0, rather than a generic SDK or HTTP-library name. Send a stable session ID in x-opencode-session for each conversation so we can optimize routing and prompt caching.

  Docs: Go, https://opencode.ai/docs/console/go/, no date shown; read 22 December 2026. Covers: use of a Go key in other programs and what the program should send.

- **Applies to:** Go, Go Plus, Go Teams

  > Decision and embedding requests don’t need x-opencode-session, so any client, such as a RAG library, a memory provider or a script, can call them with your Go key.

  Docs: Go, https://opencode.ai/docs/console/go/, no date shown; read 22 December 2026. Covers: other clients for two kinds of request.

- **Applies to:** Go, Go Plus, Go Teams

  > Besides OpenCode, the following clients have been validated to work properly with OpenCode Go, although we do not guarantee that they will continue to work in the future.

  Docs: Go, https://opencode.ai/docs/console/go/, no date shown; read 22 December 2026. Covers: named other programs.

- **Applies to:** Console models

  > Sign in and add credits to use them with OpenCode, or create an API key for another coding agent.

  Docs: Console models (reached from /docs/zen), https://opencode.ai/docs/console/models/, no date shown; read 22 December 2026. Covers: other programs with pay-as-you-go.

- **Applies to:** free models

  > Free-tier chat models are only available from within OpenCode. Other harnesses receive HTTP 403 for those models, even with a Console API key. Use paid models or a Go subscription.

  Docs: Harnesses, https://opencode.ai/docs/console/harnesses/, no date shown; read 22 December 2026. Covers: free models in other programs.

- **Applies to:** Go, Console models

  > For shared machines or CI, owners and admins can create a service account key instead, so usage isn’t tied to one person.

  Docs: Harnesses, https://opencode.ai/docs/console/harnesses/, no date shown; read 22 December 2026. Covers: a program on a shared machine or in CI.

- **Applies to:** program

  > Use opencode run to submit a prompt without opening the interactive interface. It is designed for scripts, CI jobs, and other workflows that need model output directly in the terminal.

  Docs: CLI, https://opencode.ai/docs/cli, no date shown; read 22 December 2026. Covers: OpenCode's own program driven by other software.

- **Applies to:** every account

  > You represent, warrant, and agree that you will not provide or contribute anything, including any Content (as that term is defined below), to the Services, or otherwise use or interact with the Services, in a manner that: […] automatically or programmatically extracts data or Output (defined below);

  Terms of Use, https://opencode.ai/legal/terms-of-service, effective November 25, 2026; read 22 December 2026. Covers: listed among the restrictions on use.

## D. Who may use it

- **Applies to:** Go, Go Plus, Go Teams

  > Go and Go Plus cover the member who subscribes and the workspace’s API keys. Other members you invite use free models or the workspace balance.

  Docs: Go, https://opencode.ai/docs/console/go/, no date shown; read 22 December 2026. Covers: who a Go plan covers.

- **Applies to:** Go Teams

  > Go Teams covers every member of the workspace at $20 per member per month, starting from one member.

  Docs: Go, https://opencode.ai/docs/console/go/, no date shown; read 22 December 2026. Covers: who Go Teams covers.

- **Applies to:** Go Teams

  > Service accounts are not covered by Go Teams.

  Docs: Go, https://opencode.ai/docs/console/go/, no date shown; read 22 December 2026. Covers: service accounts on Go Teams.

- **Applies to:** Go, Go Plus, Go Teams

  > On Go and Go Plus, that is the subscriber’s personal API key or a service account key. On Go Teams, it is any member’s personal API key.

  Docs: Go, https://opencode.ai/docs/console/go/, no date shown; read 22 December 2026. Covers: which keys work with each plan.

- **Applies to:** every account

  > You represent, warrant, and agree that you will not provide or contribute anything, including any Content (as that term is defined below), to the Services, or otherwise use or interact with the Services, in a manner that: […] creates, maintains, or uses accounts in bulk, or creates, maintains, or uses multiple accounts to circumvent usage limits, access restrictions, billing obligations, promotions, suspensions, or any other restriction or policy applicable to the Services;

  Terms of Use, https://opencode.ai/legal/terms-of-service, effective November 25, 2026; read 22 December 2026. Covers: several accounts.

- **Applies to:** every account

  > You represent and warrant that you are an individual of legal age to form a binding contract (or if not, you've received your parent's or guardian's permission to use the Services and have gotten your parent or guardian to agree to these Terms on your behalf).

  Terms of Use, https://opencode.ai/legal/terms-of-service, effective November 25, 2026; read 22 December 2026. Covers: age.

- **Applies to:** Console models

  > Share Console models with your team from a workspace. Owners and admins can invite members, choose which models are enabled in API › Models, set budgets, and connect their own providers.

  Docs: Console models (reached from /docs/zen), https://opencode.ai/docs/console/models/, no date shown; read 22 December 2026. Covers: several people in one workspace.

- Volunteers or members of a group: not addressed in: Terms of Use, Go, Console models, Members.

## E. Serving others

- **Applies to:** every account

  > You will only use the Services for your own internal use, and not on behalf of or for the benefit of any third party, and only in a manner that complies with all laws that apply to you.

  Terms of Use, https://opencode.ai/legal/terms-of-service, effective November 25, 2026; read 22 December 2026. Covers: use for others.

- **Applies to:** every account

  > You represent, warrant, and agree that you will not provide or contribute anything, including any Content (as that term is defined below), to the Services, or otherwise use or interact with the Services, in a manner that: […] resells, sublicenses, or otherwise makes the Services, or any account, API key, credentials, or Credits, available to any third party, except as expressly approved by OpenCode in writing.

  Terms of Use, https://opencode.ai/legal/terms-of-service, effective November 25, 2026; read 22 December 2026. Covers: resale and making the service, a key or credits available to others.

- **Applies to:** every account

  > Credits may not be sold, transferred, or shared, and any attempt to do so is a violation of these Terms.

  Terms of Use, https://opencode.ai/legal/terms-of-service, effective November 25, 2026; read 22 December 2026. Covers: credits.

- **Applies to:** Go

  > You can buy 1, 3, 6, or 12 months of Go for someone else as a one-off gift from the Go subscription page or Billing › Gifts.

  Docs: Go, https://opencode.ai/docs/console/go/, no date shown; read 22 December 2026. Covers: gift subscriptions.

## F. Automation

- **Applies to:** every account

  > You represent, warrant, and agree that you will not provide or contribute anything, including any Content (as that term is defined below), to the Services, or otherwise use or interact with the Services, in a manner that: […] runs Maillist, Listserv, any form of auto-responder or "spam" on the Services, or any processes that run or are activated while you are not logged into the Services, or that otherwise interfere with the proper working of the Services (including by placing an unreasonable load on the Services' infrastructure);

  Terms of Use, https://opencode.ai/legal/terms-of-service, effective November 25, 2026; read 22 December 2026. Covers: processes that run while the user is not logged in; listed among the restrictions on use.

- **Applies to:** Go, Console models

  > A service account is a non-human member of the workspace with its own API keys, usage, and budget. Use one for automation, so usage isn’t tied to a person.

  Docs: Console API, https://opencode.ai/docs/console/api/, no date shown; read 22 December 2026. Covers: an account made for automation.

- **Applies to:** Go, Go Plus, Go Teams

  > Traffic is monitored for abuse that degrades the experience for other users.

  Docs: Go, https://opencode.ai/docs/console/go/, no date shown; read 22 December 2026. Covers: monitoring of Go traffic.

- **Applies to:** every account

  > We may set and adjust limits on your use of the Services, including limits on account balances, purchase amounts, spending, and request rates, based on factors such as your account history. These limits are not guaranteed minimums and may change at any time.

  Terms of Use, https://opencode.ai/legal/terms-of-service, effective November 25, 2026; read 22 December 2026. Covers: limits.

## G. Use of the output and subject matter

- **Applies to:** every account

  > You represent, warrant, and agree that you will not provide or contribute anything, including any Content (as that term is defined below), to the Services, or otherwise use or interact with the Services, in a manner that: […] is dangerous, harmful, fraudulent, deceptive, threatening, harassing, defamatory, obscene, or otherwise objectionable;

  Terms of Use, https://opencode.ai/legal/terms-of-service, effective November 25, 2026; read 22 December 2026. Covers: manner of use, listed among the restrictions.

- **Applies to:** every account

  > You represent, warrant, and agree that you will not provide or contribute anything, including any Content (as that term is defined below), to the Services, or otherwise use or interact with the Services, in a manner that: […] violates any law or regulation, including, without limitation, any applicable export control laws, privacy laws or any other purpose not reasonably intended by OpenCode;

  Terms of Use, https://opencode.ai/legal/terms-of-service, effective November 25, 2026; read 22 December 2026. Covers: law, privacy law and intended purpose.

- **Applies to:** every account

  > You represent, warrant, and agree that you will not provide or contribute anything, including any Content (as that term is defined below), to the Services, or otherwise use or interact with the Services, in a manner that: […] Represent that the Output was human-generated when it was not;

  Terms of Use, https://opencode.ai/legal/terms-of-service, effective November 25, 2026; read 22 December 2026. Covers: labelling of the output.

- **Applies to:** every account

  > You represent, warrant, and agree that you will not provide or contribute anything, including any Content (as that term is defined below), to the Services, or otherwise use or interact with the Services, in a manner that: […] uses Output to develop artificial intelligence models that compete with the Services or any Third Party Models;

  Terms of Use, https://opencode.ai/legal/terms-of-service, effective November 25, 2026; read 22 December 2026. Covers: competing models.

- **Applies to:** every account

  > As between you and us, and to the extent permitted by applicable law, you (a) retain your ownership rights in Input and (b) own the Output.

  Terms of Use, https://opencode.ai/legal/terms-of-service, effective November 25, 2026; read 22 December 2026. Covers: who owns the output.

- Naming or evaluating real people, public officials, public records, journalism, research or public-interest work, political or advocacy work and lobbying, legal matters, decisions that affect people, surveillance or profiles, biometrics: not addressed in: Terms of Use, Go, Console models.

## H. Data

- **Applies to:** every account

  > We use Content to provide our Services, comply with applicable law, enforce our terms and policies, and keep our Services safe. In addition, if you are using the Services through an unpaid account, we may use Content to further develop and improve our Services, except Content obtained or derived from a Connected Service (as defined in our Privacy Policy), which we never use for that purpose.

  Terms of Use, https://opencode.ai/legal/terms-of-service, effective November 25, 2026; read 22 December 2026. Covers: use of content; the unpaid account differs from the paid one.

- **Applies to:** every account

  > If you use OpenCode with Third Party Models, then your Content will be subject to the data retention policies of the providers of such Third Party Models. Although we will not retain your Content, we cannot and do not control the retention practices of Third Party Model providers. You should review the terms and conditions applicable to any Third Party Model for more information about the data use and retention policies applicable to such Third Party Models.

  Terms of Use, https://opencode.ai/legal/terms-of-service, effective November 25, 2026; read 22 December 2026. Covers: retention by model providers.

- **Applies to:** every account

  > Prompts are passed through to the upstream model provider to provide the services and are not stored, except by hosted agents, which keep sessions until 30 days without activity and email records until the inbox is disconnected (see Integrations with Third-Party Services).

  Privacy Policy, https://opencode.ai/legal/privacy-policy, effective December 1, 2026; read 22 December 2026. Covers: storage of prompts.

- **Applies to:** Console models

  > All our models are hosted in the US and EU. Our providers follow a zero-retention policy and do not use your data for model training, with the following exceptions:

  Docs: Console models (reached from /docs/zen), https://opencode.ai/docs/console/models/, no date shown; read 22 December 2026. Covers: location, retention and training; the page lists exceptions by model.

- **Applies to:** Console models

  > OpenAI APIs: Requests are retained for 30 days in accordance with OpenAI’s Data Policies. Anthropic APIs: Requests are retained for 30 days in accordance with Anthropic’s Data Policies.

  Docs: Console models (reached from /docs/zen), https://opencode.ai/docs/console/models/, no date shown; read 22 December 2026. Covers: two of the exceptions.

- **Applies to:** Go, Go Plus, Go Teams

  > By default, paid endpoints that train on request data are blocked, and allowed regions are Europe & United States.

  Docs: Go, https://opencode.ai/docs/console/go/, no date shown; read 22 December 2026. Covers: the default privacy setting on Go; the page also gives retention by model.

- **Applies to:** every account

  > These Terms are governed by and will be construed under the Federal Arbitration Act, applicable federal law, and the laws of the State of Delaware, without regard to the conflicts of laws provisions thereof.

  Terms of Use, https://opencode.ai/legal/terms-of-service, effective November 25, 2026; read 22 December 2026. Covers: governing law.

- **Applies to:** every account

  > We retain Personal Data about you for as long as necessary to provide you with our Services or to perform our business or commercial purposes for collecting your Personal Data.

  Privacy Policy, https://opencode.ai/legal/privacy-policy, effective December 1, 2026; read 22 December 2026. Covers: retention of personal data.

- Named sub-processor list: not addressed in: Terms of Use, Console models; categories of service provider are given in the Privacy Policy.

## I. Registration or approval

- **Applies to:** other programs with Go

  > Identify itself with its own user agent, such as my-coding-agent/1.0, rather than a generic SDK or HTTP-library name.

  Docs: Go, https://opencode.ai/docs/console/go/, no date shown; read 22 December 2026. Covers: how a program names itself; listed under "Your client should".

- **Applies to:** every account

  > You represent, warrant, and agree that you will not provide or contribute anything, including any Content (as that term is defined below), to the Services, or otherwise use or interact with the Services, in a manner that: […] resells, sublicenses, or otherwise makes the Services, or any account, API key, credentials, or Credits, available to any third party, except as expressly approved by OpenCode in writing.

  Terms of Use, https://opencode.ai/legal/terms-of-service, effective November 25, 2026; read 22 December 2026. Covers: written approval for resale or making the service, a key or credits available to a third party.

- Registration of a client id for other programs: not addressed in: Go, Console API, Harnesses.

## J. Enforcement

- **Applies to:** every account

  > OpenCode is also free to terminate (or suspend access to) your use of the Services for any reason in our discretion, including your breach of these Terms. OpenCode has the sole right to decide whether you are in violation of any of the restrictions set forth in these Terms. If we suspend or terminate your access because you violated these Terms or engaged in fraudulent or abusive activity, we may cancel any remaining Credit balance, and you will not be entitled to a refund, except where required by applicable law. If we terminate your access for any other reason, we will refund any unused Credit balance.

  Terms of Use, https://opencode.ai/legal/terms-of-service, effective November 25, 2026; read 22 December 2026. Covers: suspension, termination and credits; notice is not stated in this passage.

- **Applies to:** every account

  > We reserve the right to change the Terms at any time, but if we do, we will place a notice on our site located at opencode.ai, send you an email, and/or notify you by some other means.

  Terms of Use, https://opencode.ai/legal/terms-of-service, effective November 25, 2026; read 22 December 2026. Covers: changes to the terms.

## K. Openings

- **Applies to:** free models

  > DeepSeek V4.1 Flash 1214 Free is free on OpenCode for a limited time. Its provider follows a zero-retention policy and does not use your data for model training.

  Docs: Console models (reached from /docs/zen), https://opencode.ai/docs/console/models/, no date shown; read 22 December 2026. Covers: one of the free models listed.

- **Applies to:** Go

  > OpenCode Go gives you reliable access to popular open coding models, with three plans: Plan Price Included usage Go $10/month Lower-cost access to the models below Go Plus $40/month Higher usage limits across the models below Go Teams $20/member/month Every member gets their own limits, $5/month higher than Go on every model Go and Go Plus also come in 3-, 6-, and 12-month terms, up to 10% cheaper per month.

  Docs: Go, https://opencode.ai/docs/console/go/, no date shown; read 22 December 2026. Covers: price of the plans.

- **Applies to:** program

  > MIT License Copyright (c) 2025 opencode Permission is hereby granted, free of charge, to any person obtaining a copy of this software and associated documentation files (the "Software"), to deal in the Software without restriction, including without limitation the rights to use, copy, modify, merge, publish, distribute, sublicense, and/or sell copies of the Software, and to permit persons to whom the Software is furnished to do so, subject to the following conditions: The above copyright notice and this permission notice shall be included in all copies or substantial portions of the Software.

  opencode repository LICENSE (MIT), https://raw.githubusercontent.com/anomalyco/opencode/dev/LICENSE, no date shown; read 22 December 2026. Covers: the program itself.

- Nonprofit, research, education or open-source sponsorship programme: not addressed in: Go, Console models, Terms of Use, Refund Policy.

## L. Documents not read, and why

- Customer Agreement (named in the Refund Policy): not among the documents listed at https://opencode.ai/legal. Docs for Workspace basics, SSO, SCIM, Budgets, Billing and the separate harness pages: not opened. Model providers' own terms: outside this form.

