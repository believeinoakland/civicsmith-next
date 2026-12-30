# MiniMax

Accounts covered: individual subscription (M Plan: Go, Explore, Build, Scale; earlier Token Plan); API account (pay-as-you-go). A team or business subscription and an enterprise contract are not described in the documents read.

## A. Documents that govern it
- MiniMax Open Platform Terms of Service, effective December 20, 2026, https://platform.minimax.io/protocol/terms-of-service
- MiniMax API Privacy Policy, updated December 2, 2026, https://platform.minimax.io/protocol/privacy-policy
- M Plan pages (Introduction, Quickstart, FAQ, Usage, MiniMax Code, MiniMax CLI, Other tools, Token Plan updates, Monthly offer), no dates shown, https://platform.minimax.io/docs/m-plan/intro
- FAQ: About APIs, no date shown, https://platform.minimax.io/docs/faq/about-apis
- MiniMax Code program: MIT License, https://github.com/MiniMax-AI/MiniMax-Code

How the plan pages bind:
> “The terms, rules, instructions, and standards (collectively, "Service Rules") governing specific services, including service content, service levels, technical specifications, operational documentation, pricing, privacy policy, data privacy and security agreements, service usage rules, and copyright policies, shall be governed by the effective content displayed on the MINIMAX Open Platform Website or other related pages at the time.”
> — MiniMax Open Platform Terms of Service, https://platform.minimax.io/protocol/terms-of-service; effective December 20, 2026; read 22 December 2026.


## B. Credential
**Individual subscription: both a key and a sign-in**
> “No. After subscribing to M Plan, sign in to MiniMax Code to get your subscription benefits. No separate subscription or M Plan API key is needed. For other AI tools, use your M Plan API key or sign in with MiniMax where supported.”
> — M Plan FAQ, https://platform.minimax.io/docs/m-plan/faq; no effective date shown; read 22 December 2026.

> “After subscribing to M Plan, find your M Plan API key in Plan Details. Keep it secure; do not share it or commit it to a code repository.”
> — M Plan FAQ, https://platform.minimax.io/docs/m-plan/faq; no effective date shown; read 22 December 2026.

**Whether it shows the kind of account**
> “M Plan API keys are separate from standard pay-as-you-go API Keys and cannot be used interchangeably.”
> — M Plan FAQ, https://platform.minimax.io/docs/m-plan/faq; no effective date shown; read 22 December 2026.

> “M Plan API keys (sk-cp-...) and pay-as-you-go API Keys (sk-api-...) are billed separately, and the wizard asks which type you are using.”
> — MiniMax CLI page, https://platform.minimax.io/docs/m-plan/minimax-cli; no effective date shown; read 22 December 2026.

**Where it may be kept**
> “Keep your M Plan API key secure. Do not share it with others or commit it to a code repository. Use an environment variable or configuration file to store it.”
> — M Plan Quickstart, https://platform.minimax.io/docs/m-plan/quickstart; no effective date shown; read 22 December 2026.

> “Sign in yourself in the terminal; do not send your M Plan API key to the agent.”
> — MiniMax CLI page, https://platform.minimax.io/docs/m-plan/minimax-cli; no effective date shown; read 22 December 2026.

**API account**
> “Your API Key is an essential credential for all API calls. Do not share your API Key with others, or expose it in the browser or other client-side code. In order to protect the security of your account, we may also automatically disable any API Key that has leaked publicly.”
> — MiniMax FAQ: About APIs, https://platform.minimax.io/docs/faq/about-apis; no effective date shown; read 22 December 2026.

**All accounts: identity check**
> “To ensure the security of the Account and related business activities, you must complete real-name authentication in compliance with national regulations and MINIMAX Open Platform procedures. You agree to authorize us to verify the information or documents you submit through third-party services.”
> — MiniMax Open Platform Terms of Service, https://platform.minimax.io/protocol/terms-of-service; effective December 20, 2026; read 22 December 2026.


Key lifetime and renewal: not addressed in: Terms of Service, M Plan FAQ, Quickstart, About APIs.

**Pay-as-you-go key and subscription key**
> “Your API Key is an essential credential for all API calls. Do not share your API Key with others, or expose it in the browser or other client-side code. In order to protect the security of your account, we may also automatically disable any API Key that has leaked publicly.”
> — MiniMax FAQ: About APIs, https://platform.minimax.io/docs/faq/about-apis; undated page; read 22 December 2026.

## C. Use through other software
**Individual subscription**
Allows:
> “Any AI tool that supports the OpenAI-compatible or Anthropic-compatible protocol, such as Claude Code, Codex, Cursor, OpenCode, Hermes Agent, and OpenClaw.”
> — M Plan FAQ, https://platform.minimax.io/docs/m-plan/faq; no effective date shown; read 22 December 2026.

> “If your tool has no dedicated guide but accepts a custom Base URL and API Key, use the values below.”
> — M Plan Other tools, https://platform.minimax.io/docs/m-plan/other-tools; no effective date shown; read 22 December 2026.

> “Yes. You can use the same subscription in all supported tools, but usage is shared.”
> — M Plan FAQ, https://platform.minimax.io/docs/m-plan/faq; no effective date shown; read 22 December 2026.

Limits:
> “M Plan is designed for individual, interactive developer use, with higher tiers offering higher usage limits. Pay-as-you-go is recommended for production use.”
> — M Plan FAQ, https://platform.minimax.io/docs/m-plan/faq; no effective date shown; read 22 December 2026.

> “Use pay-as-you-go billing: For resources outside your plan or for production workloads, use a regular pay-as-you-go API Key.”
> — M Plan Usage, https://platform.minimax.io/docs/m-plan/usage-rules; no effective date shown; read 22 December 2026.


**The provider's own program run or driven by other software**
> “Use it with a MiniMax account / Token Plan or bring your own API key across OpenAI, Anthropic, and Google Gemini protocols—from an interactive terminal, CI pipelines, Node.js and Python applications, or Agent Client Protocol (ACP) editors.”
> — MiniMax Code README, https://github.com/MiniMax-AI/MiniMax-Code; v0.8.5, no effective date; read 22 December 2026.

> “With an M Plan subscription, you can use MiniMax text, image, video, speech, vision, and web search capabilities directly in your terminal or let AI agents such as Claude Code and OpenClaw call them for you, with no code required.”
> — MiniMax CLI page, https://platform.minimax.io/docs/m-plan/minimax-cli; no effective date shown; read 22 December 2026.


**A program on a server and not the user's own machine**
The CI pipelines sentence above names one such setting. The M Plan guides also set up the plan key in a hosted service:
> “Open Dify Cloud, sign in, and go to Settings → Workspace → Model Provider.”
> — M Plan Other tools, https://platform.minimax.io/docs/m-plan/other-tools; no effective date shown; read 22 December 2026.

> “Click Add API Key, enter your M Plan API key, set API Base to https://api.minimax.io/anthropic, and leave Group ID blank.”
> — M Plan Other tools, https://platform.minimax.io/docs/m-plan/other-tools; no effective date shown; read 22 December 2026.


**API account**
Allows:
> “You are solely responsible for your applications and content, ensuring that they comply with this Agreement (including the service rules). We reserve the right to review all applications to ensure your compliance with this Agreement. You acknowledge and agree that you are responsible for all use of the service by end-users, access by end-users to applications and your content, and activities under your account, and you must ensure that each end-user complies with applicable terms under this Agreement.”
> — MiniMax Open Platform Terms of Service, https://platform.minimax.io/protocol/terms-of-service; effective December 20, 2026; read 22 December 2026.

Limits:
> “Access services in a manner that circumvents fees or otherwise evades usage restrictions.”
> — MiniMax Open Platform Terms of Service, https://platform.minimax.io/protocol/terms-of-service; effective December 20, 2026; read 22 December 2026.

**M Plan**
> “Whether you use MiniMax Code or other AI tools connected with your M Plan API key, it all counts toward the same M Plan usage limits.”
> — M Plan: Usage, https://platform.minimax.io/docs/m-plan/usage-rules; undated page; read 22 December 2026.

**individual subscription**

> “Open WebUI is a self-hosted, open-source AI chat platform with offline support, RAG, and multi-model runners.”

— M Plan: Other tools, https://platform.minimax.io/docs/m-plan/other-tools, undated page, read 22 December 2026.

**individual subscription**

> “In the OpenAI row, click ➕ Add Connection, fill: URL: https://api.minimax.io/v1 Auth (Bearer mode): your M Plan API key (prefix sk-cp-…)”

— M Plan: Other tools, https://platform.minimax.io/docs/m-plan/other-tools, undated page, read 22 December 2026.

**individual subscription**

> “nanobot is an ultra-lightweight open-source personal AI agent CLI from HKUDS, with chat channels, memory, and MCP support.”

— M Plan: Other tools, https://platform.minimax.io/docs/m-plan/other-tools, undated page, read 22 December 2026.

**individual subscription; API account**

> “| **TypeScript SDK** | @minimax-ai/code-sdk | Embed `mcode` in Node.js services, CI bots, or orchestrators with zero runtime dependencies. |”

— MiniMax Code README, https://github.com/MiniMax-AI/MiniMax-Code, v0.8.5, undated page, read 22 December 2026.

**individual subscription; API account**

> “| **Python SDK** | minimax-code-sdk | Drive multi-turn async (`MCode`) or blocking (`SyncMCode`) threads from Python 3.10+ workflows. | […] | **ACP Server** | `mcode acp` / @minimax-ai/code-acp | Connect editors and clients supporting Agent Client Protocol (Zed, JetBrains, Neovim, and others). |”

— MiniMax Code README, https://github.com/MiniMax-AI/MiniMax-Code, v0.8.5, undated page, read 22 December 2026.
## D. Who may use it
**Individual subscription**
> “M Plan is MiniMax’s subscription for individuals.”
> — M Plan Introduction, https://platform.minimax.io/docs/m-plan/intro; no effective date shown; read 22 December 2026.

**All accounts**
> “To protect your rights, the Account should be used solely by you. If, for operational needs or other reasons, you authorize employees or other individuals to manage the Account, you must implement proper permission controls and ensure that, in the event of personnel changes, the Account is securely transferred and protected (e.g., by changing the password, updating login methods, and enabling account protection).”
> — MiniMax Open Platform Terms of Service, https://platform.minimax.io/protocol/terms-of-service; effective December 20, 2026; read 22 December 2026.

> “If your affiliated companies use the products and services provided under these terms, such affiliated companies shall be considered as clients of ours and must comply with these terms.”
> — MiniMax Open Platform Terms of Service, https://platform.minimax.io/protocol/terms-of-service; effective December 20, 2026; read 22 December 2026.

**End users of an application**
> “You acknowledge and agree that you are responsible for all use of the service by end-users, access by end-users to applications and your content, and activities under your account, and you must ensure that each end-user complies with applicable terms under this Agreement.”
> — MiniMax Open Platform Terms of Service, https://platform.minimax.io/protocol/terms-of-service; effective December 20, 2026; read 22 December 2026.

> “This Agreement does not confer any benefits on any third party. End-users are not third-party beneficiaries of this Agreement.”
> — MiniMax Open Platform Terms of Service, https://platform.minimax.io/protocol/terms-of-service; effective December 20, 2026; read 22 December 2026.

Volunteers or members of a group: not addressed in: Terms of Service, M Plan Introduction, M Plan FAQ.

**Age (Privacy Policy)**
> “No one under age 16 may provide any personal information to the Services.”
> — MiniMax API Privacy Policy, https://platform.minimax.io/protocol/privacy-policy; effective December 2, 2026; read 22 December 2026.

## E. Serving others
**All accounts**
Allows:
> “You agree to use our Service exclusively for your own products or projects.”
> — MiniMax Open Platform Terms of Service, https://platform.minimax.io/protocol/terms-of-service; effective December 20, 2026; read 22 December 2026.

> “You are solely responsible for the operation of your own websites, applications, software, platforms, and any related content.”
> — MiniMax Open Platform Terms of Service, https://platform.minimax.io/protocol/terms-of-service; effective December 20, 2026; read 22 December 2026.

Limits:
> “Independently sublicense, resell, or distribute any or all services outside of any integrated applications; or”
> — MiniMax Open Platform Terms of Service, https://platform.minimax.io/protocol/terms-of-service; effective December 20, 2026; read 22 December 2026.

> “Except with express permission from us, you may not copy, imitate, modify, translate, adapt, lease, sell, sublicense, distribute over the internet, publish, or transfer any part of our products and services, any access keys, technical documents, API lists, system usage, applications, developer tools, or other technical tools provided for service delivery.”
> — MiniMax Open Platform Terms of Service, https://platform.minimax.io/protocol/terms-of-service; effective December 20, 2026; read 22 December 2026.

> “Engaging in business activities such as "DNS resolution," "security services," "domain proxy," "reverse proxy," or other services that lead to frequent attacks on your system (including, but not limited to, DDoS attacks) without timely correction or failure to mitigate impacts as required by us, thereby affecting our platform or others.”
> — MiniMax Open Platform Terms of Service, https://platform.minimax.io/protocol/terms-of-service; effective December 20, 2026; read 22 December 2026.

**Partners and resellers**
> “Become a reseller, integrate MiniMax into your platform, or partner with us.”
> — MiniMax: Contact our sales team, https://platform.minimax.io/activity/contact-us-en; undated page; read 22 December 2026.

> “License our models for self-hosting, hosted services, or redistribution.”
> — MiniMax: Contact our sales team, https://platform.minimax.io/activity/contact-us-en; undated page; read 22 December 2026.

Kinds of enquiry listed on the sales contact page.

## F. Automation
**Individual subscription**
Allows:
> “| Headless CLI | mcode exec [prompt] | CI pipelines, shell automation, structured --output-schema runs, and batch evaluations. |”
> — MiniMax Code README, https://github.com/MiniMax-AI/MiniMax-Code; v0.8.5, no effective date; read 22 December 2026.

> “Task complexity: Multi-step agent tasks send many requests in a row and call tools, so they use more of your quota than a single question and answer.”
> — M Plan FAQ, https://platform.minimax.io/docs/m-plan/faq; no effective date shown; read 22 December 2026.

Limits:
> “M Plan is designed for individual, interactive developer use, with higher tiers offering higher usage limits.”
> — M Plan FAQ, https://platform.minimax.io/docs/m-plan/faq; no effective date shown; read 22 December 2026.

> “MiniMax may adjust request limits based on account usage and demand, including during peak hours, to keep the service available to all users.”
> — M Plan FAQ, https://platform.minimax.io/docs/m-plan/faq; no effective date shown; read 22 December 2026.

**API account**
Unattended or background use: not addressed in: Terms of Service.

**individual subscription; API account**

> “**Spaces & delegated Assignments**: Organizes parallel workstreams into Spaces, dispatches long-running implementation tasks in the background, and verifies deliverables with read-only helper subagents (`explore` and `verifier`).”

— MiniMax Code README, https://github.com/MiniMax-AI/MiniMax-Code, v0.8.5, undated page, read 22 December 2026.
## G. Output and subject matter (all accounts)
**Naming or evaluating real people**
> “Creating or disseminating false information that may mislead or harm the public or any person.”
> — MiniMax Open Platform Terms of Service, https://platform.minimax.io/protocol/terms-of-service; effective December 20, 2026; read 22 December 2026.

> “Insulting or slandering others, infringing upon the lawful rights and interests of others.”
> — MiniMax Open Platform Terms of Service, https://platform.minimax.io/protocol/terms-of-service; effective December 20, 2026; read 22 December 2026.

**Personal data of others**
> “If Client Data includes personal information, you guarantee that you have obtained the consent of data subjects and have the right to transmit their personal information to us for data processing.”
> — MiniMax Open Platform Terms of Service, https://platform.minimax.io/protocol/terms-of-service; effective December 20, 2026; read 22 December 2026.

**Political and national matters**
> “Opposing the basic social principles required by applicable law.”
> — MiniMax Open Platform Terms of Service, https://platform.minimax.io/protocol/terms-of-service; effective December 20, 2026; read 22 December 2026.

> “Endangering national security, leaking state secrets, subverting state power, or undermining national unity of any country or jurisdiction.”
> — MiniMax Open Platform Terms of Service, https://platform.minimax.io/protocol/terms-of-service; effective December 20, 2026; read 22 December 2026.

> “Harming national interests of any country or jurisdiction.”
> — MiniMax Open Platform Terms of Service, https://platform.minimax.io/protocol/terms-of-service; effective December 20, 2026; read 22 December 2026.

**Legal matters and other professional advice**
> “AI Output is provided for informational purposes only and does not constitute legal, medical, financial, or other professional advice, and is not a substitute for advice from a qualified professional.”
> — MiniMax Open Platform Terms of Service, https://platform.minimax.io/protocol/terms-of-service; effective December 20, 2026; read 22 December 2026.

**Decisions that affect people**
> “You are solely responsible for all use of any AI Output by you and your end users, including reviewing, evaluating, and verifying such AI Output before using it or relying on it, and before making any decisions or taking any actions that may affect you, your end users, or any third parties.”
> — MiniMax Open Platform Terms of Service, https://platform.minimax.io/protocol/terms-of-service; effective December 20, 2026; read 22 December 2026.

**AI labelling**
> “You are required to adopt technical measures to add non-intrusive identifiers, maintain log information according to applicable laws and regulations, and place a prominent mark in reasonable positions or areas within generated or edited content to inform the public of the use of deep synthesis technology.”
> — MiniMax Open Platform Terms of Service, https://platform.minimax.io/protocol/terms-of-service; effective December 20, 2026; read 22 December 2026.

**Service region United States**
> “If you select the United States as the service region, you and any affiliates, employees, service providers, or any third parties under your control may not:”
> — MiniMax Open Platform Terms of Service, https://platform.minimax.io/protocol/terms-of-service; effective December 20, 2026; read 22 December 2026.

The list that follows names ITAR content and HIPAA data.
**Research exemption (privacy policy, on personal data)**
> “In the following situations, we may not seek your consent in advance to acquire relevant information:”
> — MiniMax API Privacy Policy, https://platform.minimax.io/protocol/privacy-policy; updated December 2, 2026; read 22 December 2026.

> “when it is necessary for academic research and the results of academic research or description are provided to the outside world after the Personal Information contained in the results is de-identified; or”
> — MiniMax API Privacy Policy, https://platform.minimax.io/protocol/privacy-policy; updated December 2, 2026; read 22 December 2026.

The second is an item in the list the first one opens; it covers the provider's own collection of personal information.

Public officials, public records, journalism, lobbying, campaigns, surveillance and biometrics by those words: not addressed in: Terms of Service, M Plan FAQ.

## H. Data
**Training and improvement**
> “As between you and us, and to the extent permitted by applicable laws, you retain your ownership rights in Client input and generated content. We may use the input and generated content to provide, maintain, develop, and improve our Services, comply with applicable law, enforce our terms and policies, and keep our Services safe.”
> — MiniMax Open Platform Terms of Service, https://platform.minimax.io/protocol/terms-of-service; effective December 20, 2026; read 22 December 2026.

> “We may access and process Client Data to (a) provide the MiniMax Open Platform Service to Client, (b) perform routine maintenance, troubleshooting, and technical support activities, and (c) comply with applicable laws and regulations.”
> — MiniMax Open Platform Terms of Service, https://platform.minimax.io/protocol/terms-of-service; effective December 20, 2026; read 22 December 2026.

> “Please note that we do not use your input personal data to infer characteristics about an individual, nor use personal data for training to profile or target consumers.”
> — MiniMax API Privacy Policy, https://platform.minimax.io/protocol/privacy-policy; updated December 2, 2026; read 22 December 2026.

> “Our use or disclosure of Confidential Information for the purpose of improving algorithms or enhancing services does not constitute a breach of confidentiality obligations.”
> — MiniMax Open Platform Terms of Service, https://platform.minimax.io/protocol/terms-of-service; effective December 20, 2026; read 22 December 2026.

**Retention**
> “We may retain and use your personal data for as long as it is necessary or permitted by law or to fulfil the purpose for which it was collected.”
> — MiniMax API Privacy Policy, https://platform.minimax.io/protocol/privacy-policy; updated December 2, 2026; read 22 December 2026.

**Location**
> “Your personal data described in this Policy are stored in the data center located in the United States and processed by us or third-party vendors in accordance with the requirements of relevant laws and regulations, including the GDPR.”
> — MiniMax API Privacy Policy, https://platform.minimax.io/protocol/privacy-policy; updated December 2, 2026; read 22 December 2026.

**Governing law**
> “The formation, effectiveness, performance, interpretation, and resolution of disputes under this Agreement shall be governed by the laws and regulations of Singapore (excluding conflict of law principles).”
> — MiniMax Open Platform Terms of Service, https://platform.minimax.io/protocol/terms-of-service; effective December 20, 2026; read 22 December 2026.

**Who receives it**
> “Share with third-party partners, contractors, service providers, and other third parties to support our business, such as payment services; login authentication services; statistical analysis and advertising; information network security and anti-fraud, etc.”
> — MiniMax API Privacy Policy, https://platform.minimax.io/protocol/privacy-policy; updated December 2, 2026; read 22 December 2026.

**Privacy Policy, read in full**
> “After collecting your Personal Information, we may perform automated data processing on your Personal Information. In this case, we will de-identify and/or anonymize the data in accordance with common national technical standards to form a user database. On the premise of not infringing on your personal privacy and complying with the Personal Information protection policy, we have the right to mine, analyze and utilize the database commercially.”
> — MiniMax API Privacy Policy, https://platform.minimax.io/protocol/privacy-policy; effective December 2, 2026; read 22 December 2026.

> “(ii) Why and how we use your information: Aggregating, anonymizing, and de-identifying personal information. Analyzing the use and effectiveness of our Services. Improving and adding features to our Services. Developing our business and marketing strategies.”
> — MiniMax API Privacy Policy, https://platform.minimax.io/protocol/privacy-policy; effective December 2, 2026; read 22 December 2026.

> “We determine the storage duration of Personal Information based on the following criteria: To provide you with our products and/or services and maintain relevant business records in response to any inquiry or complaint you may have; To ensure the safety and quality of the services we provide to you; Your agreement to a longer storage duration; As required by the statute of limitations; and Other agreements or provisions of laws and regulations regarding the storage duration.”
> — MiniMax API Privacy Policy, https://platform.minimax.io/protocol/privacy-policy; effective December 2, 2026; read 22 December 2026.

> “We will share your personal data with other entities in our group based on our legitimate interests (i) as part of our regular reporting activities on company performance, (ii) in the context of a business reorganisation or group restructuring exercise, (iii) for system maintenance support and hosting of data, and (iv) in order to perform our contract with you. We may share your personal data with a Group company at a regulator's instruction or to otherwise comply with the law.”
> — MiniMax API Privacy Policy, https://platform.minimax.io/protocol/privacy-policy; effective December 2, 2026; read 22 December 2026.

> “In the past 12 months, we have not sold Personal Information of California residents within the meaning of “sold” in the CCPA.”
> — MiniMax API Privacy Policy, https://platform.minimax.io/protocol/privacy-policy; effective December 2, 2026; read 22 December 2026.

> “We store your data cross-border in Cloud's US data center in a manner certified under the EU-US Privacy Framework.”
> — MiniMax API Privacy Policy, https://platform.minimax.io/protocol/privacy-policy; effective December 2, 2026; read 22 December 2026.

> “Services Input & Output: We process your Input (which may include text, voice, or other content) and Output and any other information you provide in connection with your use of the Service, including any Personal Information contained therein.”
> — MiniMax API Privacy Policy, https://platform.minimax.io/protocol/privacy-policy; effective December 2, 2026; read 22 December 2026.

Training opt-out and zero-retention offer: not addressed in: Terms of Service, Privacy Policy (both read in full). A list of sub-processors by name: not addressed in: Privacy Policy.

## I. Registration or approval
Technical registration (client id): not addressed in: Terms of Service, M Plan pages, About APIs.
Consent to name the provider:
> “Without prior written approval from us, you may not use our trademarks, service marks, trade or service names, or logos (collectively, "Service Provider Marks") or disclose that we are your service provider.”
> — MiniMax Open Platform Terms of Service, https://platform.minimax.io/protocol/terms-of-service; effective December 20, 2026; read 22 December 2026.

Local filings by the user:
> “You must also fulfill filing, modification, and deregistration requirements according to applicable local laws, if any.”
> — MiniMax Open Platform Terms of Service, https://platform.minimax.io/protocol/terms-of-service; effective December 20, 2026; read 22 December 2026.

**Higher limits and enterprise terms by request**
> “Get enterprise pricing, volume discounts, and help with contracts.”
> — MiniMax: Contact our sales team, https://platform.minimax.io/activity/contact-us-en; undated page; read 22 December 2026.

> “Request higher rate limits, concurrency, or dedicated capacity.”
> — MiniMax: Contact our sales team, https://platform.minimax.io/activity/contact-us-en; undated page; read 22 December 2026.

## J. Enforcement
> “If you do not take these actions within 24 hours after receiving any notice of violation from us, we may suspend or disable the Application and your account until the violation is resolved.”
> — MiniMax Open Platform Terms of Service, https://platform.minimax.io/protocol/terms-of-service; effective December 20, 2026; read 22 December 2026.

> “If we determine that a violation may: (a) disrupt the MINIMAX Open Platform Service; (b) interfere with third-party use of the MINIMAX Open Platform Service; (c) compromise the network or servers used to provide the MINIMAX Open Platform Service; or (d) allow unauthorized third-party access to the MINIMAX Open Platform Service, we may immediately suspend your account, the offending Application, or end-user accounts to the minimum extent necessary to prevent or correct the violation without prior notice to you.”
> — MiniMax Open Platform Terms of Service, https://platform.minimax.io/protocol/terms-of-service; effective December 20, 2026; read 22 December 2026.

> “We may terminate this Agreement or any order, or suspend your access to the services, immediately upon written notice under the following circumstances:”
> — MiniMax Open Platform Terms of Service, https://platform.minimax.io/protocol/terms-of-service; effective December 20, 2026; read 22 December 2026.

> “If we terminate the service or this Agreement in accordance with this Agreement, any prepaid fees will be retained by us as liquidated damages.”
> — MiniMax Open Platform Terms of Service, https://platform.minimax.io/protocol/terms-of-service; effective December 20, 2026; read 22 December 2026.

> “If either party commits a material breach of this Agreement or an order, the other party may terminate this Agreement or the applicable order by giving 20 days' written notice, provided that the breach is not remedied within 20 days of such notice to the reasonable satisfaction of the non-breaching party.”
> — MiniMax Open Platform Terms of Service, https://platform.minimax.io/protocol/terms-of-service; effective December 20, 2026; read 22 December 2026.

Notice of changes:
> “These adjustments become effective immediately upon publication (unless otherwise specified) and do not require further consent from you.”
> — MiniMax Open Platform Terms of Service, https://platform.minimax.io/protocol/terms-of-service; effective December 20, 2026; read 22 December 2026.

**Privacy Policy: notice of changes**
> “For major changes, we will also notify you in more prominent ways, such as notifications on the website, pop-ups, emails, etc., so as to keep you informed of changes to this Privacy Policy.”
> — MiniMax API Privacy Policy, https://platform.minimax.io/protocol/privacy-policy; effective December 2, 2026; read 22 December 2026.

## K. Openings
**Credits**
> “Yes. Credits can be purchased separately and used without an M Plan subscription.”
> — M Plan FAQ, https://platform.minimax.io/docs/m-plan/faq; no effective date shown; read 22 December 2026.

**Promotions**
> “During the M Plan launch offer, Go, Explore, and Build subscriptions with monthly billing included 50% off the first month.”
> — M Plan Monthly offer, https://platform.minimax.io/docs/m-plan/monthly-offer; no effective date shown; read 22 December 2026.

**Tax exemption**
> “Tax Exemptions: If your organization qualifies for tax exemption, tick "I'm purchasing as a business" during checkout (if taxes apply). This will prompt fields to enter your tax ID, like an EIN in the United States or a VAT number in applicable countries.”
> — MiniMax Open Platform Terms of Service, https://platform.minimax.io/protocol/terms-of-service; effective December 20, 2026; read 22 December 2026.

**Developer Program**
The documentation index lists a "Developer Program" link; it opens a contact-sales page that returned no programme text to an automated read.
Nonprofit, open-source and research programmes and a free tier: not addressed in: the documentation index and the documents listed in A.

The page to which the documentation index gives the name "Developer Program" opens the sales contact page (https://platform.minimax.io/contact-sales), read in full; it does not describe such a programme.

## L. Documents not read, and why

- https://agent.minimax.io (MiniMax Code terms) and https://www.minimax.io (plan page): blocked by our network settings.
- Mainland China platform terms (platform.minimaxi.com): not read.
- Cookie Policy: not opened.
- Read in full: Terms of Service, Privacy Policy, M Plan Introduction, FAQ, Quickstart, Usage, MiniMax Code page, Token Plan updates, About APIs, sales contact page. Searched by keyword: MiniMax CLI, Other tools, Pricing, MiniMax Code README.
