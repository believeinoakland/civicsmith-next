# Xiaomi MiMo

Accounts covered: individual subscription (Token Plan Individual Edition); team subscription (Token Plan Team Edition); API account (pay-as-you-go). No separate enterprise account is described in the documents read.

The Service Agreement, Privacy Policy and plan pages, read in full on 22 December 2026, cover the hosted service. Xiaomi MiMo's own GitHub repositories cover the program. The address platform.xiaomimimo.com forwards to mimo.mi.com.

## A. Documents that govern it
- All accounts: Xiaomi MiMo Service Agreement (the "MiMo Terms of Service" the program names), updated July 7, 2026, https://mimo.mi.com/docs/quick-start/terms/user-agreement
- All accounts: Xiaomi MiMo Privacy Policy, updated June 25, 2026, https://mimo.mi.com/docs/en-US/quick-start/terms/privacy-policy
- Individual subscription: Token Plan Individual Subscription, page update November 19, 2026, https://mimo.mi.com/docs/en-US/tokenplan/Token%20Plan/subscription
- Team subscription: Token Plan Team Subscription, https://mimo.mi.com/docs/en-US/tokenplan/Token%20Plan/team
- All accounts: FAQ pages, Overview of AI Tools, Rate Limit, Refer & earn, Welcome Bonus, https://mimo.mi.com/docs
- Named as part of the agreement: Xiaomi's General Privacy Policy, updated July 31, 2026, https://privacy.mi.com/all/en_US; Xiaomi Account User Agreement: not read (see L).
> “The Xiaomi's General Privacy Policy and the Xiaomi Account User Agreement are an integral part of this Agreement and have the same legal effect as this Agreement.”
> — Xiaomi MiMo Service Agreement, https://platform.xiaomimimo.com/docs/terms/user-agreement; updated July 7, 2026 (page update September 20, 2026); read 22 December 2026.

> “The legal notices, privacy policies, platform specifications, rules, notices, announcements, operating rules, documents, and reminders of the Xiaomi MiMo are supplementary agreements to this Agreement, which are inseparable from this Agreement and have the same legal effect.”
> — Xiaomi MiMo Service Agreement, https://platform.xiaomimimo.com/docs/terms/user-agreement; updated July 7, 2026 (page update September 20, 2026); read 22 December 2026.

> “This Agreement applies to your use of the services outside the territory of the People's Republic of China (PRC). If you access the services within the territory of the PRC, you acknowledge and agree that both parties shall be governed by the relevant service terms applicable to in-PRC services and published on the Open Platform.”
> — Xiaomi MiMo Service Agreement, https://platform.xiaomimimo.com/docs/terms/user-agreement; updated July 7, 2026 (page update September 20, 2026); read 22 December 2026.

> “When using the Token Plan , you should carefully read the product description and usage restrictions on the subscription page. You acknowledge and agree that Token Plan services are non-refundable and non-cancellable upon purchase.”
> — Xiaomi MiMo Service Agreement, https://platform.xiaomimimo.com/docs/terms/user-agreement; updated July 7, 2026 (page update September 20, 2026); read 22 December 2026.

The passages cover the documents that form the agreement and where it applies.

> “Use of Xiaomi MiMo-hosted services is subject to the MiMo Terms of Service.”
> — MiMo Code README, https://github.com/XiaomiMiMo/MiMo-Code/blob/main/README.md; no effective date shown; read 22 December 2026.

The link under that sentence is https://platform.xiaomimimo.com/docs/terms/user-agreement; the program's first-launch dialog also links https://privacy.mi.com/XiaomiMiMoPlatform.
- MiMo Code program: MIT License and Use Restrictions.
> “Source code is licensed under the MIT License. Use of MiMoCode is also subject to the Use Restrictions.”
> — MiMo Code README, https://github.com/XiaomiMiMo/MiMo-Code/blob/main/README.md; no effective date shown; read 22 December 2026.


## B. Credential
**Subscription and API account: key, obtained by hand or by sign-in**
> “Both Pay-as-you-go API and Token Plan are supported with Claude Code. You need to obtain the corresponding credentials before configuration.”
> — Awesome MiMo Agent: Claude Code guide, https://github.com/XiaomiMiMo/awesome-mimo-agent/blob/main/docs/claude_code.md; no effective date shown; read 22 December 2026.

> “| Pay-as-you-go | Billed by actual usage, suitable for light use | Go to API Keys and create an API Key |”
> — Awesome MiMo Agent: LobeHub guide, https://github.com/XiaomiMiMo/awesome-mimo-agent/blob/main/docs/lobehub.md; no effective date shown; read 22 December 2026.

> “| Token Plan | Fixed subscription with quota-based access | After subscribing, go to Subscription Management to get your dedicated Base URL and API Key |”
> — Awesome MiMo Agent: LobeHub guide, https://github.com/XiaomiMiMo/awesome-mimo-agent/blob/main/docs/lobehub.md; no effective date shown; read 22 December 2026.

> “Xiaomi MiMo Platform — OAuth device flow (recommended). Pay-as-you-go API keys are stored under provider xiaomi; Token Plan keys are stored under their cluster's provider (xiaomi-token-plan-cn, xiaomi-token-plan-ams, xiaomi-token-plan-sgp), so both kinds of credential can be signed in at once. mimo providers whoami lists each signed-in entry, and the TUI /logout clears all of them.”
> — MiMoCode Models and Providers, https://github.com/XiaomiMiMo/MiMo-Code/blob/main/packages/cli/src/skill/builtin/.bundle/mimocode-docs/reference/providers.md; no effective date shown; read 22 December 2026.

**Whether it shows the kind of account**
> “Platform login (browser authorize / pasted code) returns {sk, uid, url}, where url is either the billing gateway (API key) or a token-plan cluster.”
> — MiMo Code: Xiaomi Credential Provider Split, https://github.com/XiaomiMiMo/MiMo-Code/blob/main/docs/compose/spec/xiaomi-auth-provider-split.md; updated 2026-10-29; read 22 December 2026.

Covers how the program tells a plan credential from a pay-as-you-go credential, by its address.
**Kind of account shown by the form of the key**
> “The API Key format for Token Plan is tp-xxxxx, which is only used for Token Plan subscription services; the API Key format for pay-as-you-go API calls is sk-xxxxx, used for pay-as-you-go billing. The two are independent of each other and cannot be mixed. The API Key for Token Plan is only available within the validity period of the Token Plan package you have subscribed to.”
> — MiMo FAQ: API Integration, https://mimo.mi.com/docs/en-US/quick-start/faq/api-integration; page update October 20, 2026; read 22 December 2026.

> “API Key: In the team workspace, obtain your dedicated API Key (in the format of ttp-xxxxx).”
> — Token Plan: Team Subscription, https://mimo.mi.com/docs/en-US/tokenplan/Token%20Plan/team; page update November 19, 2026; read 22 December 2026.

**How long it lasts**
> “The API Key is only valid during the validity period of the Token Plan package you have subscribed to.”
> — Token Plan: Individual Subscription, https://mimo.mi.com/docs/en-US/tokenplan/Token%20Plan/subscription; page update November 19, 2026; read 22 December 2026.

> “Once a seat is revoked, a member is removed, or the plan expires, the Team Edition API Key will no longer be valid.”
> — MiMo FAQ: Team Edition Benefits, https://mimo.mi.com/docs/en-US/quick-start/faq/token-plan/Team-Benefits; page update October 20, 2026; read 22 December 2026.

> “After the Xiaomi account is cancelled, the platform data will be cleared, and the API Key will expire synchronously.”
> — MiMo FAQ: Account and Authentication, https://mimo.mi.com/docs/en-US/quick-start/faq/account; page update June 12, 2026; read 22 December 2026.

**Reset**
> “What if the API Key is lost or leaked? can be reset on the Token Plan page.”
> — MiMo FAQ: API Integration, https://mimo.mi.com/docs/en-US/quick-start/faq/api-integration; page update October 20, 2026; read 22 December 2026.

**Who may hold it, and where it may be kept**
> “The API key you create through your Xiaomi account is the essential credential required when you use the APIs of the Xiaomi MiMo Open Platform. Please keep the API key you create properly to prevent any kind of leakage, do not share or disclose your API key with others, and do not expose it to browsers or other client code. You will be responsible for any unauthorized use or other security issues caused by the sharing or disclosure of API keys.”
> — Xiaomi MiMo Service Agreement, https://platform.xiaomimimo.com/docs/terms/user-agreement; updated July 7, 2026 (page update September 20, 2026); read 22 December 2026.

> “Please keep your API Key properly and do not disclose it to others.”
> — Token Plan: Individual Subscription, https://mimo.mi.com/docs/en-US/tokenplan/Token%20Plan/subscription; page update November 19, 2026; read 22 December 2026.

Lifetime of a pay-as-you-go key: not addressed in: Service Agreement, FAQ: API Integration, FAQ: Account and Authentication.

**API account**

> “When using the model via API, please include your API Key in the request header:api-key: $MIMO_API_KEY or Authorization: Bearer $MIMO_API_KEY.”

— MiMo FAQ: API Integration, https://mimo.mi.com/docs/en-US/quick-start/faq/api-integration, page update October 20, 2026, read 22 December 2026.

**all accounts, through the MiMo Code program**

> “Because `apiKey` is stored as plaintext, keep the file readable only by your user and never commit it.”

— MiMo Code README, https://github.com/XiaomiMiMo/MiMo-Code/blob/main/README.md, undated page, read 22 December 2026.
## C. Use through other software
**Software the provider did not write**
> “Beyond MiMoCode, Xiaomi MiMo models also work in other agents and coding tools like Cursor, Cline, and Zed.”
> — MiMo Code README, https://github.com/XiaomiMiMo/MiMo-Code/blob/main/README.md; no effective date shown; read 22 December 2026.

> “A curated list of guides for integrating Xiaomi MiMo models into popular AI agent and coding-assistant tools.”
> — Awesome MiMo Agent README, https://github.com/XiaomiMiMo/awesome-mimo-agent/blob/main/README.md; no effective date shown; read 22 December 2026.

**The provider's own program run or driven by other software**
> “mimo run is a headless mode intended for automation, such as CI pipelines and scripts, and is not recommended for everyday personal use; use the interactive TUI instead.”
> — MiMo Code Security, https://github.com/XiaomiMiMo/MiMo-Code/blob/main/SECURITY.md; no effective date shown; read 22 December 2026.

**A program on a server and not the user's own machine**
> “If the TUI lags when run directly over SSH, render it locally and run only the MiMoCode server on the remote host.”
> — MiMo Code README, https://github.com/XiaomiMiMo/MiMo-Code/blob/main/README.md; no effective date shown; read 22 December 2026.

> “If you self-host LobeHub and want the server to provide MiMo credentials globally, refer to the LobeHub self-hosting documentation for the correct environment variable configuration.”
> — Awesome MiMo Agent: LobeHub guide, https://github.com/XiaomiMiMo/awesome-mimo-agent/blob/main/docs/lobehub.md; no effective date shown; read 22 December 2026.

> “Do not expose server mode to an untrusted network without authentication and appropriate transport security, such as an HTTPS reverse proxy.”
> — MiMo Code Security, https://github.com/XiaomiMiMo/MiMo-Code/blob/main/SECURITY.md; no effective date shown; read 22 December 2026.

**Plan rules on tools**
Allows:
> “The pay-as-you-go MiMo API and Token Plan subscription packages, are both supported for use in the following mainstream AI programming tools (the tool list is continuously updated), click to view the detailed access and usage guide for the corresponding tool.”
> — Overview of AI Tools, https://mimo.mi.com/docs/en-US/integration/tools-overview; page update September 21, 2026; read 22 December 2026.

> “The Token Plan is supported for use in multiple mainstream AI programming tools, and all tools share the usage quota of the subscribed package.”
> — Token Plan: Individual Subscription, https://mimo.mi.com/docs/en-US/tokenplan/Token%20Plan/subscription; page update November 19, 2026; read 22 December 2026.

> “Find a compatible OpenAI protocol or Anthropic protocol, and support custom configuration Provider Replace or add as the Base URL for the corresponding protocol Enter API Key, select or add MiMo model”
> — Overview of AI Tools, https://mimo.mi.com/docs/en-US/integration/tools-overview; page update September 21, 2026; read 22 December 2026.

Covers tools other than those listed, under the heading "Configuration Methods for Other Tools".

Limits:
> “The quota of the Token Plan package is only available for use in programming tools (such as OpenClaw, OpenCode, etc.), and it is prohibited to use it in the form of API calls for request behaviors in obvious non-coding scenarios such as automated scripts and custom application backends.”
> — Token Plan: Individual Subscription, https://mimo.mi.com/docs/en-US/tokenplan/Token%20Plan/subscription; page update November 19, 2026; read 22 December 2026.

> “If calls beyond the permitted scope are made using the API Key corresponding to the package, such act will be deemed as a violation or abuse, and the platform reserves the right to take measures including but not limited to suspending services for the relevant subscription and blocking the API Key.”
> — Token Plan: Individual Subscription, https://mimo.mi.com/docs/en-US/tokenplan/Token%20Plan/subscription; page update November 19, 2026; read 22 December 2026.

> “The quota of the Token Plan package can only be used in programming tools (such as OpenClaw, OpenCode, etc.), and it is prohibited to use it in the form of API calls for request behaviors in obvious non-coding scenarios such as automated scripts and custom application backends.”
> — Token Plan: Team Subscription, https://mimo.mi.com/docs/en-US/tokenplan/Token%20Plan/team; page update November 19, 2026; read 22 December 2026.

> “3.2.8 Accessing the Service and relevant systems via plug-ins, cheats, or any third-party tools/services not authorized by Xiaomi. 3.2.9 Logging into or using this Service through any third-party software, plug-ins, cheats or systems not developed or authorized by Xiaomi, or creating, publishing or distributing the aforesaid tools.”
> — Xiaomi MiMo Service Agreement, https://platform.xiaomimimo.com/docs/terms/user-agreement; updated July 7, 2026 (page update September 20, 2026); read 22 December 2026.

Items in the list "you shall not perform the following acts" of the Service Agreement, for all accounts.

**all accounts, through the MiMo Code program**

> “If you need isolation, run MiMoCode in a disposable container, virtual machine, or similarly restricted environment. Review project instructions and third-party tool or MCP server configuration before allowing them to execute.”

— MiMo Code Security, https://github.com/XiaomiMiMo/MiMo-Code/blob/main/SECURITY.md, undated page, read 22 December 2026.

**all accounts, through the MiMo Code program**

> “For trusted, disposable environments (containers, sandboxes, CI) you can auto-approve everything the agent does instead of confirming each action:”

— MiMo Code README, https://github.com/XiaomiMiMo/MiMo-Code/blob/main/README.md, undated page, read 22 December 2026.

**all accounts**

> “When you use this service or request Xiaomi to provide specific services, this service may invoke third-party systems, software, or services (including Skills downloaded and installed from open-source communities or third parties, MCP interfaces, Repos, etc.). In addition to complying with the relevant rules of this agreement, you must also comply with third-party service agreements and related usage rules.”

— Xiaomi MiMo Service Agreement, https://platform.xiaomimimo.com/docs/terms/user-agreement, updated July 7, 2026, read 22 December 2026.
## D. Who may use it
> “You are solely responsible for your use of Xiaomi MiMoCode and any outputs, actions, or consequences arising therefrom, and you agree not to use Xiaomi MiMoCode or any derivatives thereof:”
> — Xiaomi MiMoCode Use Restrictions, https://github.com/XiaomiMiMo/MiMo-Code/blob/main/USE_RESTRICTIONS.md; no effective date shown; read 22 December 2026.

**Hosted service: the account**
> “Your account is limited to your own use, and it is prohibited to give, borrow, rent, transfer, sell or otherwise license others in any form without our written consent.”
> — Xiaomi MiMo Service Agreement, https://platform.xiaomimimo.com/docs/terms/user-agreement; updated July 7, 2026 (page update September 20, 2026); read 22 December 2026.

> “If you need to use relevant products or services on the Xiaomi MiMo on behalf of a specific organization, you must provide relevant certificate materials and authorization materials as required by Xiaomi.”
> — Xiaomi MiMo Service Agreement, https://platform.xiaomimimo.com/docs/terms/user-agreement; updated July 7, 2026 (page update September 20, 2026); read 22 December 2026.

> “This Service is only available for adults. You must be at least 18 years of age or have reached the age of majority in your applicable jurisdiction, whichever is higher, to access and use this Service.”
> — Xiaomi MiMo Service Agreement, https://platform.xiaomimimo.com/docs/terms/user-agreement; updated July 7, 2026 (page update September 20, 2026); read 22 December 2026.

**Individual plan**
> “Token Plan Individual Edition is an exclusive subscription solution launched for individual developers in AI programming scenarios, allowing you to use the cost-effective subscription resource package to call MiMo's flagship large language model in various mainstream AI development tools.”
> — Token Plan: Individual Subscription, https://mimo.mi.com/docs/en-US/tokenplan/Token%20Plan/subscription; page update November 19, 2026; read 22 December 2026.

**Team plan**
> “Token Plan Team Edition is an AI programming subscription solution tailored for development teams and enterprises. In addition to inheriting all the benefits of the individual edition, it provides capabilities such as member management, seat allocation, team usage statistics, and centralized billing management. The team owner purchases packages and allocates seats in a unified manner, and members can call the MiMo model in mainstream AI programming and agent tools via their exclusive API Keys.”
> — Token Plan: Team Subscription, https://mimo.mi.com/docs/en-US/tokenplan/Token%20Plan/team; page update November 19, 2026; read 22 December 2026.

> “Multiple members are not supported to share the same seat”
> — Token Plan: Team Subscription, https://mimo.mi.com/docs/en-US/tokenplan/Token%20Plan/team; page update November 19, 2026; read 22 December 2026.

> “All subscription tiers require a minimum purchase of 2 seats.”
> — Token Plan: Team Subscription, https://mimo.mi.com/docs/en-US/tokenplan/Token%20Plan/team; page update November 19, 2026; read 22 December 2026.

> “Members shall first register a Xiaomi account, and provide the account owner with their full name, Xiaomi account ID, as well as a mobile phone number or email address for receiving notifications.”
> — MiMo FAQ: Team Edition Benefits, https://mimo.mi.com/docs/en-US/quick-start/faq/token-plan/Team-Benefits; page update October 20, 2026; read 22 December 2026.

> “Yes. Individual plan and team plan can take effect at the same time, using their own API Key and quota respectively. You can also join multiple teams and use the seat rights allocated to the corresponding team; When calling, please configure the exclusive API Key in the corresponding team space.”
> — MiMo FAQ: Team Edition Benefits, https://mimo.mi.com/docs/en-US/quick-start/faq/token-plan/Team-Benefits; page update October 20, 2026; read 22 December 2026.

End users of an application, volunteers or members of a group by those words: not addressed in: Service Agreement, Token Plan Individual and Team pages, FAQ pages; Use Restrictions, MiMo Code README, Security.

**team subscription**

> “The owner is responsible for purchasing plans, inviting and managing members, assigning or revoking seats, and can view the team's overall usage, member usage and transaction information. Regular members can only view their own seats, call information and usage details.”

— MiMo FAQ: Team Edition Benefits, https://mimo.mi.com/docs/en-US/quick-start/faq/token-plan/Team-Benefits, page update October 20, 2026, read 22 December 2026.
## E. Serving others
**Program**
> “Permission is hereby granted, free of charge, to any person obtaining a copy of this software and associated documentation files (the "Software"), to deal in the Software without restriction, including without limitation the rights to use, copy, modify, merge, publish, distribute, sublicense, and/or sell copies of the Software, and to permit persons to whom the Software is furnished to do so, subject to the following conditions:”
> — MiMo Code LICENSE, https://github.com/XiaomiMiMo/MiMo-Code/blob/main/LICENSE; no effective date shown; read 22 December 2026.

Covers the program, not the hosted service.
**Hosted service**
> “Your account is limited to your own use, and it is prohibited to give, borrow, rent, transfer, sell or otherwise license others in any form without our written consent.”
> — Xiaomi MiMo Service Agreement, https://platform.xiaomimimo.com/docs/terms/user-agreement; updated July 7, 2026 (page update September 20, 2026); read 22 December 2026.

> “do not share or disclose your API key with others, and do not expose it to browsers or other client code.”
> — Xiaomi MiMo Service Agreement, https://platform.xiaomimimo.com/docs/terms/user-agreement; updated July 7, 2026 (page update September 20, 2026); read 22 December 2026.

> “Xiaomi acts as a Processor in data processing activities, and you are the Data Controller. The data you upload, store, process, download, distribute, or otherwise handle through our services constitutes your business data, over which you retain full control.”
> — Xiaomi MiMo Service Agreement, https://platform.xiaomimimo.com/docs/terms/user-agreement; updated July 7, 2026 (page update September 20, 2026); read 22 December 2026.

> “You have fulfilled the notification obligations towards data subjects as required by applicable personal information protection laws when collecting their information and have obtained authorization from the data subjects for the processing activities under the main agreement and this appendix, as well as for entrusting Xiaomi to process the information;”
> — Xiaomi MiMo Service Agreement, https://platform.xiaomimimo.com/docs/terms/user-agreement; updated July 7, 2026 (page update September 20, 2026); read 22 December 2026.

The last two cover personal data of other people that a customer sends to the service.

> “Other rights not expressly authorized are reserved by Xiaomi and you must obtain written permission from Xiaomi when exercising these rights.”
> — Xiaomi MiMo Service Agreement, https://platform.xiaomimimo.com/docs/terms/user-agreement; updated July 7, 2026 (page update September 20, 2026); read 22 December 2026.

Token Plan (both editions):
> “it is prohibited to use it in the form of API calls for request behaviors in obvious non-coding scenarios such as automated scripts and custom application backends.”
> — Token Plan: Individual Subscription, https://mimo.mi.com/docs/en-US/tokenplan/Token%20Plan/subscription; page update November 19, 2026; read 22 December 2026.

Resale of the output, proxying, and offering an application built on the pay-as-you-go API to third parties by those words: not addressed in: Service Agreement, plan and FAQ pages.

## F. Automation
Allows:
> “mimo run is a headless mode intended for automation, such as CI pipelines and scripts, and is not recommended for everyday personal use; use the interactive TUI instead.”
> — MiMo Code Security, https://github.com/XiaomiMiMo/MiMo-Code/blob/main/SECURITY.md; no effective date shown; read 22 December 2026.

Limits:
> “To use Xiaomi MiMoCode in a manner that autonomously executes high-risk actions without appropriate human oversight or authorization.”
> — Xiaomi MiMoCode Use Restrictions, https://github.com/XiaomiMiMo/MiMo-Code/blob/main/USE_RESTRICTIONS.md; no effective date shown; read 22 December 2026.

> “To access, collect, process, disclose, or disseminate personal data or other protected information without appropriate authorization or lawful basis; or to access, interact with, scrape, or automate any third-party platform or service in violation of any applicable laws, policies, or authorization requirements;”
> — Xiaomi MiMoCode Use Restrictions, https://github.com/XiaomiMiMo/MiMo-Code/blob/main/USE_RESTRICTIONS.md; no effective date shown; read 22 December 2026.

The two limits are items in the list of uses the user agrees not to make of the program.

**Token Plan**
> “The quota of the Token Plan package is only available for use in programming tools (such as OpenClaw, OpenCode, etc.), and it is prohibited to use it in the form of API calls for request behaviors in obvious non-coding scenarios such as automated scripts and custom application backends.”
> — Token Plan: Individual Subscription, https://mimo.mi.com/docs/en-US/tokenplan/Token%20Plan/subscription; page update November 19, 2026; read 22 December 2026.

**API account**
> “The platform sets a model concurrency limit for each account. When the server load is high, response delays or 429 error may occur. We recommend that you plan your request frequency reasonably and implement request retry and backoff strategies in high-concurrency scenarios to avoid triggering rate limits.”
> — MiMo API: Rate Limit, https://mimo.mi.com/docs/en-US/api/guidance/rate-limit; page update October 23, 2026; read 22 December 2026.

> “3.2.7 Use this service to publish, transmit, and disseminate advertising information and spam information in batches.”
> — Xiaomi MiMo Service Agreement, https://platform.xiaomimimo.com/docs/terms/user-agreement; updated July 7, 2026 (page update September 20, 2026); read 22 December 2026.

Unattended use and agents on the pay-as-you-go API by those words: not addressed in: Service Agreement, Rate Limit, FAQ: API Integration.

**all accounts, through the MiMo Code program**

> “Because it cannot prompt, it also resolves permission requests without asking: - Requests that would normally ask for approval are automatically rejected, but actions already allowed by your permission rules still run. - With `--dangerously-skip-permissions`, every request that is not explicitly denied is automatically approved, without the warning the TUI shows at startup.”

— MiMo Code Security, https://github.com/XiaomiMiMo/MiMo-Code/blob/main/SECURITY.md, undated page, read 22 December 2026.

**all accounts, through the MiMo Code program**

> “Workflows are deterministic JavaScript scripts that orchestrate multiple agents in a sandboxed runtime. Unlike agent conversations, workflows encode fixed phase sequences with bounded retries and automatic parallelization — fire-and-forget execution with no user interaction required.”

— MiMo Code README, https://github.com/XiaomiMiMo/MiMo-Code/blob/main/README.md, undated page, read 22 December 2026.

**all accounts, through the MiMo Code program**

> “Subagents share the current session context and can work in parallel, with lifecycle tracking, cancellation, and background execution.”

— MiMo Code README, https://github.com/XiaomiMiMo/MiMo-Code/blob/main/README.md, undated page, read 22 December 2026.
## G. Output and subject matter (MiMo Code program; items in the Use Restrictions list)
> “You are solely responsible for your use of Xiaomi MiMoCode and any outputs, actions, or consequences arising therefrom, and you agree not to use Xiaomi MiMoCode or any derivatives thereof:”
> — Xiaomi MiMoCode Use Restrictions, https://github.com/XiaomiMiMo/MiMo-Code/blob/main/USE_RESTRICTIONS.md; no effective date shown; read 22 December 2026.

**Naming or evaluating real people**
> “To exploit, harm, harass, defame, unlawfully discriminate against, or otherwise adversely affect any individual or group, including minors or vulnerable persons;”
> — Xiaomi MiMoCode Use Restrictions, https://github.com/XiaomiMiMo/MiMo-Code/blob/main/USE_RESTRICTIONS.md; no effective date shown; read 22 December 2026.

> “To infringe upon the intellectual property rights, privacy rights, publicity rights, or other lawful rights or interests of any third party;”
> — Xiaomi MiMoCode Use Restrictions, https://github.com/XiaomiMiMo/MiMo-Code/blob/main/USE_RESTRICTIONS.md; no effective date shown; read 22 December 2026.

**Personal data, surveillance**
> “To access, collect, process, disclose, or disseminate personal data or other protected information without appropriate authorization or lawful basis; or to access, interact with, scrape, or automate any third-party platform or service in violation of any applicable laws, policies, or authorization requirements;”
> — Xiaomi MiMoCode Use Restrictions, https://github.com/XiaomiMiMo/MiMo-Code/blob/main/USE_RESTRICTIONS.md; no effective date shown; read 22 December 2026.

**Military and unlawful use**
> “For any military purpose or application;”
> — Xiaomi MiMoCode Use Restrictions, https://github.com/XiaomiMiMo/MiMo-Code/blob/main/USE_RESTRICTIONS.md; no effective date shown; read 22 December 2026.

> “For any unlawful, fraudulent, or malicious purpose, or in any manner that violates any applicable laws or regulations;”
> — Xiaomi MiMoCode Use Restrictions, https://github.com/XiaomiMiMo/MiMo-Code/blob/main/USE_RESTRICTIONS.md; no effective date shown; read 22 December 2026.

**Hosted service (Service Agreement)**
> “You shall ensure that the content developed, produced, used, uploaded, commented, published, disseminated, stored, and shared using this product/services complies with relevant laws, has obtained legal authorization from relevant rights holders, and shall be responsible for its legality, accuracy, completeness, and reliability. You may not use the website or services to create the following information: Opposing the basic social principles required by applicable law. Endangering national security, leaking state secrets, subverting state power, or undermining national unity of any country or jurisdiction. Harming national interests of any country or jurisdiction. Inciting racial discrimination or hate crimes. Undermining freedom of religion or inciting discrimination based on religious beliefs. Creating or disseminating false information that may mislead or harm the public or any person. Creating or disseminating obscene, pornographic, violent, murderous, terroristic, or criminal incitement content. Insulting or slandering others, infringing upon the lawful rights and interests of others. Including any other prohibited content by applicable laws or regulations.”
> — Xiaomi MiMo Service Agreement, https://platform.xiaomimimo.com/docs/terms/user-agreement; updated July 7, 2026 (page update September 20, 2026); read 22 December 2026.

> “3.2.6 Use the Service to publish, transmit, disseminate, or store content that infringes on the intellectual property rights, confidential information, and other legal rights of others.”
> — Xiaomi MiMo Service Agreement, https://platform.xiaomimimo.com/docs/terms/user-agreement; updated July 7, 2026 (page update September 20, 2026); read 22 December 2026.

**Legal and other specialized matters**
> “3.8.2 Users should not rely on large models for advice on problems in specialized fields (e.g. medical, legal, financial, etc.).”
> — Xiaomi MiMo Service Agreement, https://platform.xiaomimimo.com/docs/terms/user-agreement; updated July 7, 2026 (page update September 20, 2026); read 22 December 2026.

**Biometrics (voice cloning)**
> “When using the voice cloning feature, we need to collect the audio file you provide and the voiceprint information contained therein, in order to generate content based on the voice tone in the audio. You must ensure that you have obtained the lawful, sufficient, and explicit consent of the information subject for the use of their personal information (if sensitive personal information is involved, separate consent must be obtained).”
> — Xiaomi MiMo Privacy Policy, https://mimo.mi.com/docs/en-US/quick-start/terms/privacy-policy; updated June 25, 2026; read 22 December 2026.

Public officials, public records, journalism, research or public-interest work, political work and lobbying, decisions that affect people, surveillance by those words, and exemptions: not addressed in: Service Agreement, Privacy Policy, Use Restrictions.

**all accounts**

> “You shall ensure that your instructions comply with all applicable personal information protection laws. You shall ensure that Xiaomi's processing of personal information under these Terms has a legal basis and complies with your agreements with the data subjects.”

— Xiaomi MiMo Service Agreement, https://platform.xiaomimimo.com/docs/terms/user-agreement, updated July 7, 2026, read 22 December 2026.

**all accounts**

> “If you obtain personal information from a third party, you warrant that such third party has fulfilled the aforementioned notification and authorization requirements; and If you transmit personal information to Xiaomi that was collected in violation of applicable personal information protection laws or without proper authorization from the data subjects, you shall provide written proof of such authorization upon Xiaomi's request.”

— Xiaomi MiMo Service Agreement, https://platform.xiaomimimo.com/docs/terms/user-agreement, updated July 7, 2026, read 22 December 2026.

**all accounts**

> “When you use the relevant services of Xiaomi MiMo, you shall not upload, publish, modify, disseminate or copy any copyrighted materials, trademarks, or proprietary information belonging to others or other content that may infringe on the legitimate rights and interests of third parties in any way without the prior written consent of the relevant right holders. You may not use the model or related services to generate, reproduce, or distribute any content that infringes the copyrights or related rights of any third party.”

— Xiaomi MiMo Service Agreement, https://platform.xiaomimimo.com/docs/terms/user-agreement, updated July 7, 2026, read 22 December 2026.

**all accounts**

> “We shall not be liable for tort liability or legal disputes between users and third parties when: (1) Users harm others or have disputes with others in the process of using the product; (2) The user infringes the intellectual property rights of others in the process of using the product.”

— Xiaomi MiMo Service Agreement, https://platform.xiaomimimo.com/docs/terms/user-agreement, updated July 7, 2026, read 22 December 2026.
## H. Data
> “| LLM provider data handling | Data sent to your configured LLM provider is governed by their policies |”
> — MiMo Code Security, https://github.com/XiaomiMiMo/MiMo-Code/blob/main/SECURITY.md; no effective date shown; read 22 December 2026.

**Hosted service**
Training:
> “Xiaomi will not use the content you provide for model training or any other purposes.”
> — Xiaomi MiMo Privacy Policy, https://mimo.mi.com/docs/en-US/quick-start/terms/privacy-policy; updated June 25, 2026; read 22 December 2026.

Retention:
> “As a general rule, we retain personal information for the period necessary for the purposes described in this Privacy Policy, or as required by applicable law. We will cease to retain and delete or anonymize personal information once the purpose of collection is fulfilled, or after we confirm your request for erasure, or after we terminate the operation of the corresponding services, except when required or permitted by applicable law, in which case, your personal information will be isolated and will not be further processed except for the attendance of legal responsibilities and other purposes permitted by applicable law.”
> — Xiaomi MiMo Privacy Policy, https://mimo.mi.com/docs/en-US/quick-start/terms/privacy-policy; updated June 25, 2026; read 22 December 2026.

> “Upon service expiration, completion of the agreed purpose, or at your request, unless prohibited by laws that Xiaomi must comply with, Xiaomi will cease processing or permanently delete the personal information within a reasonable period. When providing services outside the Chinese Mainland, Xiaomi will store the relevant data on servers located in Europe and Singapore.”
> — Xiaomi MiMo Service Agreement, https://platform.xiaomimimo.com/docs/terms/user-agreement; updated July 7, 2026 (page update September 20, 2026); read 22 December 2026.

Who can read it:
> “Xiaomi shall ensure that only authorized personnel requiring access to personal information for their duties have access thereto, and only to the necessary extent;”
> — Xiaomi MiMo Service Agreement, https://platform.xiaomimimo.com/docs/terms/user-agreement; updated July 7, 2026 (page update September 20, 2026); read 22 December 2026.

> “The platform has added content review for both user input and model output. If violations occur, the returned content will be automatically intercepted to ensure the content you receive is safe.”
> — MiMo FAQ: API Integration, https://mimo.mi.com/docs/en-US/quick-start/faq/api-integration; page update October 20, 2026; read 22 December 2026.

Location:
> “Xiaomi uses regional data hosting infrastructure located in the Netherlands and Singapore.”
> — Xiaomi MiMo Privacy Policy, https://mimo.mi.com/docs/en-US/quick-start/terms/privacy-policy; updated June 25, 2026; read 22 December 2026.

> “If you reside outside the EEA, UK, or Switzerland, Xiaomi Technologies Singapore Pte. Ltd. will act as the data controller for the processing activities for which it will determine the purposes and essential means. The personal information we collect and generate in operations will be stored in data centre located in Singapore.”
> — Xiaomi MiMo Privacy Policy, https://mimo.mi.com/docs/en-US/quick-start/terms/privacy-policy; updated June 25, 2026; read 22 December 2026.

> “If you wish to select data storage regions or restrict the provision of services in certain regions, you may contact us via the Platform. You acknowledge and agree that, selecting data storage regions shall be subject to compliance with relevant legal requirements and may incur additional service fees.”
> — Xiaomi MiMo Service Agreement, https://platform.xiaomimimo.com/docs/terms/user-agreement; updated July 7, 2026 (page update September 20, 2026); read 22 December 2026.

Others who receive data:
> “To ensure that we provide you with the products and its related services described in this Privacy Policy, we may share necessary personal information with our Xiaomi affiliates, service providers, business partners and other third parties, including: -Recharge and Refund.The order process is provided by Waffo Hong Kong Limited, or other affiliated companies. In order to provide you with recharge and refund service related to Xiaomi MiMo Open Platform, we will provide certain information to this service provider. This information includes Xiaomi account.”
> — Xiaomi MiMo Privacy Policy, https://mimo.mi.com/docs/en-US/quick-start/terms/privacy-policy; updated June 25, 2026; read 22 December 2026.

> “Online Search. In order to provide you online search, we will provide your query and IP address to Google .”
> — Xiaomi MiMo Privacy Policy, https://mimo.mi.com/docs/en-US/quick-start/terms/privacy-policy; updated June 25, 2026; read 22 December 2026.

General Privacy Policy (all Xiaomi products; the product's own notice prevails):
> “If there is any conflict, the Product Privacy Notice will prevail for that product or service; otherwise, this Policy will apply.”
> — Xiaomi's General Privacy Policy, https://privacy.mi.com/all/en_US; updated July 31, 2026; read 22 December 2026.

> “Internal purposes, such as data analysis, research, and development of statistical information related to the use of our products or services to improve our products or services. For example, machine learning or model algorithm training is performed after de-identification processing.”
> — Xiaomi's General Privacy Policy, https://privacy.mi.com/all/en_US; updated July 31, 2026; read 22 December 2026.

Governing law:
> “This Agreement is to be governed by and construed in accordance with the laws of Singapore (excluding conflict of law principles). Any dispute arising out of or in connection with this Agreement, including any question regarding its existence, validity or termination, shall be referred to and finally resolved by arbitration administered by the Singapore International Arbitration Centre ("SIAC") in accordance with the Arbitration Rules of the Singapore International Arbitration Centre ("SIAC Rules") for the time being in force, which rules are deemed to be incorporated by reference in this clause.”
> — Xiaomi MiMo Service Agreement, https://platform.xiaomimimo.com/docs/terms/user-agreement; updated July 7, 2026 (page update September 20, 2026); read 22 December 2026.

A full list of sub-processors and a zero-retention offer: not addressed in: Service Agreement, Privacy Policy. Regions of the Token Plan service named in the program documentation:
> “Pay-as-you-go API keys are stored under provider xiaomi; Token Plan keys are stored under their cluster's provider (xiaomi-token-plan-cn, xiaomi-token-plan-ams, xiaomi-token-plan-sgp), so both kinds of credential can be signed in at once. mimo providers whoami lists each signed-in entry, and the TUI /logout clears all of them.”
> — MiMoCode Models and Providers, https://github.com/XiaomiMiMo/MiMo-Code/blob/main/packages/cli/src/skill/builtin/.bundle/mimocode-docs/reference/providers.md; no effective date shown; read 22 December 2026.

**all accounts**

> “Your personal information may also be remotely accessed from the Chinese Mainland through limited and secure access channels, and solely to the extent necessary for specific purposes, such as case-specific technical troubleshooting and after-sales service requests handling.”

— Xiaomi's General Privacy Policy, https://privacy.mi.com/all/en_US, updated July 31, 2026, read 22 December 2026.

**all accounts**

> “We will prohibit any of our employees or any third party from directly accessing the content of your personal information without your consent.”

— Xiaomi's General Privacy Policy, https://privacy.mi.com/all/en_US, updated July 31, 2026, read 22 December 2026.

**all accounts**

> “As a matter of principle, we do not use your personal information provided for fully automated decision-making process, including profiling. In the event that we should use such processes, we will specifically inform you in advance of this and your rights in this respect, including consent information.”

— Xiaomi MiMo Privacy Policy, https://mimo.mi.com/docs/en-US/quick-start/terms/privacy-policy, updated June 25, 2026, read 22 December 2026.
## I. Registration or approval
**Registration**
> “If you log in to the Xiaomi MiMo Open Platform, you need to register a Xiaomi account.”
> — Xiaomi MiMo Service Agreement, https://platform.xiaomimimo.com/docs/terms/user-agreement; updated July 7, 2026 (page update September 20, 2026); read 22 December 2026.

> “If you need to use relevant products or services on the Xiaomi MiMo on behalf of a specific organization, you must provide relevant certificate materials and authorization materials as required by Xiaomi.”
> — Xiaomi MiMo Service Agreement, https://platform.xiaomimimo.com/docs/terms/user-agreement; updated July 7, 2026 (page update September 20, 2026); read 22 December 2026.

> “Domestic users need to complete personal or corporate real-name authentication before they can recharge or purchase a package. Both types of authentication can be used for purchase.”
> — MiMo FAQ: Account and Authentication, https://mimo.mi.com/docs/en-US/quick-start/faq/account; page update June 12, 2026; read 22 December 2026.

"Domestic" users are those of the Chinese mainland; the page states no such step for "overseas" users.

Technical registration (client id) and approval of a kind of use: not addressed in: Service Agreement, FAQ pages, Overview of AI Tools; MiMo Code README, Models and Providers, Awesome MiMo Agent README.

## J. Enforcement

> “If your behavior violates or may violate the above agreements, we have the right to deal with infringing information based on relevant evidence, and we have the right to refuse to provide you with relevant services or restrict your use of some functions.”
> — Xiaomi MiMo Service Agreement, https://platform.xiaomimimo.com/docs/terms/user-agreement; updated July 7, 2026 (page update September 20, 2026); read 22 December 2026.

> “Xiaomi has the right to independently take measures against you for violating this Agreement or other terms of service, such as warnings, corrections within a time limit, restriction of account functions, suspension of use, closure of accounts, prohibition of re-registration, deletion of relevant content, etc.”
> — Xiaomi MiMo Service Agreement, https://platform.xiaomimimo.com/docs/terms/user-agreement; updated July 7, 2026 (page update September 20, 2026); read 22 December 2026.

> “Xiaomi reminds users that, Xiaomi has the right to modify or interrupt the service at any time without notifying the user, and Xiaomi is not responsible to the user or any third party for exercising the right to modify or interrupt the service.”
> — Xiaomi MiMo Service Agreement, https://platform.xiaomimimo.com/docs/terms/user-agreement; updated July 7, 2026 (page update September 20, 2026); read 22 December 2026.

**Token Plan**
> “If calls beyond the permitted scope are made using the API Key corresponding to the package, such act will be deemed as a violation or abuse, and the platform reserves the right to take measures including but not limited to suspending services for the relevant subscription and blocking the API Key.”
> — Token Plan: Individual Subscription, https://mimo.mi.com/docs/en-US/tokenplan/Token%20Plan/subscription; page update November 19, 2026; read 22 December 2026.

**Review of a block**
> “It may be because the system captured certain keywords during detection, triggering the automatic protection mechanism. We highly value the experience of each user and will conduct regular manual reviews to minimize the occurrence of misjudgments. If you encounter this issue, you can provide your user ID, and we will verify it for you and assist with the unblocking as soon as possible.”
> — MiMo FAQ: Account and Authentication, https://mimo.mi.com/docs/en-US/quick-start/faq/account; page update June 12, 2026; read 22 December 2026.

**Notice of changes**
> “You acknowledge and agree that Xiaomi has the right to adjust the billing rules and free quota issuance according to operational needs, and Xiaomi will notify you of the above changes in advance through reasonable means such as site notifications, official website announcements, email or text messages.”
> — Xiaomi MiMo Service Agreement, https://platform.xiaomimimo.com/docs/terms/user-agreement; updated July 7, 2026 (page update September 20, 2026); read 22 December 2026.

> “The updated Agreement will be published on the official website or service page, so please check the latest version of the terms of the Agreement on the official website. If you do not accept the revised Agreement, please stop using the Service immediately. Your continued use of the Service will be deemed your acceptance of the modified Agreement.”
> — Xiaomi MiMo Service Agreement, https://platform.xiaomimimo.com/docs/terms/user-agreement; updated July 7, 2026 (page update September 20, 2026); read 22 December 2026.

Notice before suspension: not addressed in: Service Agreement, plan pages. Enforcement of the program's own rules: not addressed in: Use Restrictions, Security.

## K. Openings
> “| MiMo Auto | Free limited-time anonymous channel, zero config needed |”
> — Awesome MiMo Agent: MiMo Code guide, https://github.com/XiaomiMiMo/awesome-mimo-agent/blob/main/docs/mimo_code.md; no effective date shown; read 22 December 2026.

This is the description of a setup option named "MiMo Auto" in the integration guide; the MiMo Code README's list of setup options, read the same day, does not name it.
**Credits**
> “Overseas users who make their first recharge of any amount on the Xiaomi MiMo Open Platform will receive an additional $0.72 bonus, which will be credited to their account in real time.”
> — MiMo: Welcome Bonus, https://mimo.mi.com/docs/en-US/quick-start/promotions/Welcome%20Bonus; page update October 15, 2026; read 22 December 2026.

> “Validity Period: 40 days from the date of arrival in the account; please use it within the validity period.”
> — MiMo: Welcome Bonus, https://mimo.mi.com/docs/en-US/quick-start/promotions/Welcome%20Bonus; page update October 15, 2026; read 22 December 2026.

> “When the friend completes their first paid Token Plan order, the inviter earns an additional 10% of the paid amount in credits, and the friend gets 10% off on the first order.”
> — MiMo: Refer & earn, https://mimo.mi.com/docs/en-US/quick-start/promotions/refer; page update August 13, 2026; read 22 December 2026.

> “Credits can offset your Xiaomi MiMo model API call charges.”
> — MiMo: Refer & earn, https://mimo.mi.com/docs/en-US/quick-start/promotions/refer; page update August 13, 2026; read 22 December 2026.

**Plan discounts**
> “First Purchase Discount: Enjoy a 12% discount on your first purchase, with only one discount eligible per account;”
> — Token Plan: Individual Subscription, https://mimo.mi.com/docs/en-US/tokenplan/Token%20Plan/subscription; page update November 19, 2026; read 22 December 2026.

> “Off-peak discount rate: During non-peak hours (00:00–08:00 Beijing Time, equivalent to 16:00–24:00 UTC), a consumption coefficient of 0.8x applies.”
> — Token Plan: Individual Subscription, https://mimo.mi.com/docs/en-US/tokenplan/Token%20Plan/subscription; page update November 19, 2026; read 22 December 2026.

Nonprofit, open-source, research and partner programmes, and API credits included in a plan: not addressed in: Token Plan Individual and Team pages, FAQ: Promotions, Refer & earn, Welcome Bonus; MiMo Code README, Awesome MiMo Agent README.

## L. Documents not read, and why

- https://static.account.xiaomi.com (Xiaomi Account User Agreement, named as part of the Service Agreement): blocked by our network settings.
- https://trust.mi.com (Transparency page): blocked by our network settings.
- Cookie Policy: not opened.
- Service terms for use inside the Chinese mainland: not read; the Service Agreement quoted here applies outside it.
- Configuration guides for each outside tool, Batch API guide, https://mimo.xiaomi.com: not opened.
- Read in full: Service Agreement, Privacy Policy, General Privacy Policy, Token Plan Individual and Team pages, FAQ (Account, API Integration, Plans, Validity, Usage, Team, Promotions, Others), Overview of AI Tools, Rate Limit, Refer & earn, Welcome Bonus; Use Restrictions, Awesome MiMo Agent README and LobeHub guide. Read in part: MiMo Code README, Security, Models and Providers, Credential Provider Split, MiMo Code guide. Searched by keyword: the other guides.
