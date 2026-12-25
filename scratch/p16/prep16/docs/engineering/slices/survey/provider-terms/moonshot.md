# Moonshot (Kimi plans, Kimi Code, API)

Accounts covered: individual subscription (Kimi membership, which includes Kimi Code); business subscription (Kimi Business); enterprise arrangement (API enterprise service, by contract); API account (Kimi Open Platform). Several pages are in Chinese only; the original is quoted, followed by a literal translation marked "translation mine".

## A. Documents that govern it
- Kimi User Service Agreement, Kimi Paid Service Agreement, Kimi Privacy Policy, Extra Usage Agreement (www.kimi.com/user/agreement/…): not read (see L). They are named here by the provider:
> “Kimi Business 的授权、协议、合规、安全等问题，请以 Kimi 官方协议及页面公示为准。你可以先阅读 Kimi 用户服务协议 和 Kimi 付费服务协议 ，了解账号使用、付费服务、权益范围、风险提示和责任限制等说明。”
> — Kimi Help Center: Kimi Business 常见问题, https://www.kimi.com/help/kimi-business/kimi-business-faq; no effective date shown; read 22 December 2026.

Translation mine: "For questions on Kimi Business authorization, agreements, compliance and security, Kimi's official agreements and the notices on its pages prevail. You can first read the Kimi User Service Agreement and the Kimi Paid Service Agreement to learn about account use, paid services, scope of benefits, risk notices and limits of liability."
- API account, international edition (platform.kimi.ai): Terms of Service for Kimi OpenPlatform, last updated July 30, 2026; Kimi OpenPlatform Privacy Policy, last updated November 25, 2026; pages on zero data retention, organizations, recharge and rate limits, billing, and product comparison, undated.
- API account, mainland China edition (platform.kimi.com): not read (see L).
- Individual, Kimi Code: Community Guidelines, Overview, Membership Benefits, FAQ, Error Reference, CLI reference, no dates shown, https://www.kimi.com/code/docs/en/
- Business and API: Kimi Help Center pages, no dates shown, https://www.kimi.com/help
- Kimi Code program: MIT License, https://github.com/MoonshotAI/kimi-code

**API account: what the terms are made of**
> “The Terms of Service ("the terms") constitute a legal agreement between Moonshot AI PTE. LTD. ("we" or "Moonshot AI") and you ("Customer") that governs the use of our APIs and other Services ("the Services") by businesses and developers.”
> — Terms of Service for Kimi OpenPlatform (international edition), https://platform.kimi.ai/docs/agreement/modeluse; last updated July 30, 2026; read 22 December 2026.

> “The terms also reference and incorporate the "Kimi OpenPlatform Privacy Policy" and any additional guidelines or policies that we may provide in writing, and any ordering document signed by both you and us for the purchase of the Services (referred to as an "Order Form"). Together, these documents form the "Agreement."”
> — Terms of Service for Kimi OpenPlatform (international edition), https://platform.kimi.ai/docs/agreement/modeluse; last updated July 30, 2026; read 22 December 2026.

**Which services and people the privacy policy covers**
> “NOVASCENT PRIVATE LIMITED operates Kimi’s services offered through our website (kimi.ai), applications, and browser extensions (“the Services”). This Privacy Policy explains how we collect, use, disclose, and otherwise process your personal information received in connection with the Services. The relevant provisions of this Policy also apply to the Kimi Open Platform products to the extent we process personal information as a controller for limited purposes. Notwithstanding the foregoing, this Privacy Policy does not apply to the extent we process information on behalf of enterprise customers of our products and services, including those under Kimi Business and Kimi Open Platform.”
> — Kimi OpenPlatform Privacy Policy (international edition), https://platform.kimi.ai/docs/agreement/userprivacy; last updated November 25, 2026; read 22 December 2026.

> “This Privacy Policy applies to users located outside the mainland of the People’s Republic of China. Users located within the mainland of the People’s Republic of China should visit kimi.com and review the applicable privacy policy.”
> — Kimi OpenPlatform Privacy Policy (international edition), https://platform.kimi.ai/docs/agreement/userprivacy; last updated November 25, 2026; read 22 December 2026.

## B. Credential
**Individual subscription: both a sign-in and a key**
> “After installing, open the app and sign in with your Kimi account as prompted—no API Key management needed.”
> — Kimi Code Overview, https://www.kimi.com/code/docs/en/; no effective date shown; read 22 December 2026.

> “Kimi members can create and manage API Keys in the Kimi Code Console (up to 5 keys; each is shown only once upon creation—please keep it safe).”
> — Kimi Code Overview, https://www.kimi.com/code/docs/en/; no effective date shown; read 22 December 2026.

**How the sign-in is made, where it is kept, who renews it**
> “Log in to Kimi Code OAuth via the RFC 8628 device-code flow, without entering the TUI.”
> — Kimi Code CLI: kimi Command, https://www.kimi.com/code/docs/en/kimi-code-cli/reference/kimi-command.html; no effective date shown; read 22 December 2026.

> “credentials/ : OAuth credential directory, with permissions 0o700 (directory) / 0o600 (files), readable and writable only by the current user.”
> — Kimi Code CLI: Data locations, https://www.kimi.com/code/docs/en/kimi-code-cli/configuration/data-locations.html; no effective date shown; read 22 December 2026.

> “After running /login , the built-in authentication toolchain automatically writes and refreshes credentials, so no manual configuration is needed in config.toml for this.”
> — Kimi Code CLI: Providers and models, https://www.kimi.com/code/docs/en/kimi-code-cli/configuration/providers.html; no effective date shown; read 22 December 2026.

> “All logged-in devices and API Keys share the same quota; devices inactive for over 30 days are automatically unbound and can be restored by running /login again.”
> — Kimi Code Membership Benefits, https://www.kimi.com/code/docs/en/kimi-code/membership.html; no effective date shown; read 22 December 2026.

**Whether it shows the kind of account**
> “Kimi Code membership benefits and the Kimi Platform have different Base URLs. Please ensure your Base URL and API Key are matched correctly.”
> — Kimi Code FAQ, https://www.kimi.com/code/docs/en/kimi-code/faq.html; no effective date shown; read 22 December 2026.

> “不互通。Kimi API 开放平台、Kimi Code 和 Kimi 会员是相互独立的产品，付费方式、余额/权益和 API Key 均不通用：”
> — Kimi Help Center: API 调用常见问题, https://www.kimi.com/help/kimi-api/api-troubleshooting; no effective date shown; read 22 December 2026.

Translation mine: "Not interchangeable. The Kimi API Open Platform, Kimi Code and Kimi membership are mutually independent products; payment methods, balances/benefits and API keys are not shared:"
**API account**
> “访问 platform.kimi.com 注册开发者账号并完成实名认证。 在控制台创建 API Key。”
> — Kimi Help Center: Kimi API 介绍, https://www.kimi.com/help/kimi-api/api-overview; no effective date shown; read 22 December 2026.

Translation mine: "Visit platform.kimi.com to register a developer account and complete real-name verification. Create an API key in the console."
**API account (international edition): how it is made, how long it lasts**
> “Visit the Kimi API Platform, sign in, then go to API Keys to create and copy an API Key.”
> — Kimi API Platform: Quickstart, https://platform.kimi.ai/docs/get-your-api-key; undated page; read 22 December 2026.

> “Expiration can be configured only when creating a v2 key. Choose 3 hours, 1 day, 7 days, 30 days, a custom expiration, or never;”
> — Kimi API Platform: Manage Your Organization in the Console, https://platform.kimi.ai/docs/guide/org-best-practice; undated page; read 22 December 2026.

> “v1 keys remain usable but do not support these capabilities and cannot be upgraded in place, so create a v2 key to replace them when needed.”
> — Kimi API Platform: Manage Your Organization in the Console, https://platform.kimi.ai/docs/guide/org-best-practice; undated page; read 22 December 2026.

**API account: where it may be kept and who may hold it**
> “Keep your API Key secure. Do not share it with others or hard-code it directly in your application. We recommend storing it in an environment variable:”
> — Kimi API Platform: Quickstart, https://platform.kimi.ai/docs/get-your-api-key; undated page; read 22 December 2026.

> “Each member creates their own API key in each project they participate in:”
> — Kimi API Platform: Manage Your Organization in the Console, https://platform.kimi.ai/docs/guide/org-best-practice; undated page; read 22 December 2026.

This sentence is part of an example of a research group with several members.

> “buy, sell, or transfer API keys from, to or with a third party.”
> — Terms of Service for Kimi OpenPlatform (international edition), https://platform.kimi.ai/docs/agreement/modeluse; last updated July 30, 2026; read 22 December 2026.

This is an item in a list of things the customer will not do, and will not permit end users to do.

**individual subscription (Kimi Code)**

> “After obtaining an API Key, configure the corresponding Base URL and API Key in the environment variables of the respective tool to start using it.”

— Kimi Code Overview, https://www.kimi.com/code/docs/en/, undated page, read 22 December 2026.

**individual subscription and API account, through the Kimi Code CLI**

> “Credential priority: api_key or api_key_env (mutually exclusive alternatives — set exactly one) > [providers.<name>.env] sub-table key (only when neither is present) > if all are absent, startup fails with an error. Except for the explicitly declared api_key_env, the CLI does not fall back to shell environment variables for credentials.”

— Kimi Code CLI: Providers and models, https://www.kimi.com/code/docs/en/kimi-code-cli/configuration/providers.html, undated page, read 22 December 2026.

**API account**

> “IP whitelists are an organization-level security setting on Kimi Open Platform, available to organizations that have completed personal or enterprise verification. Access policies apply only to v2 inference API keys; v1 keys do not support IP whitelists.”

— Kimi API Platform: Manage Your Organization in the Console, https://platform.kimi.ai/docs/guide/org-best-practice, undated page, read 22 December 2026.
## C. Use through other software
**Individual subscription (Kimi Code)**
Allows:
> “Subscribers can also obtain an API Key to integrate Kimi Code's model capabilities into third-party development tools and platforms.”
> — Kimi Code Overview, https://www.kimi.com/code/docs/en/; no effective date shown; read 22 December 2026.

> “We're compatible with mainstream coding tools and agent frameworks (Kimi CLI, VS Code, Claude Code, OpenCode, OpenClaw, etc.), so you can call Kimi Code's AI capabilities from the tools you already use.”
> — Kimi Code Community Guidelines, https://www.kimi.com/code/docs/en/kimi-code/community-guidelines.html; no effective date shown; read 22 December 2026.

> “No. Switching between devices (e.g., work laptop, personal machine) or different coding tools (Kimi CLI, VS Code, Claude Code) is a completely normal usage pattern.”
> — Kimi Code Community Guidelines, https://www.kimi.com/code/docs/en/kimi-code/community-guidelines.html; no effective date shown; read 22 December 2026.

Limits:
> “Kimi Code subscriptions are for interactive use only.”
> — Kimi Code Community Guidelines, https://www.kimi.com/code/docs/en/kimi-code/community-guidelines.html; no effective date shown; read 22 December 2026.

> “Note : Please maintain the tool's real identity identifier when using. Tampering with the client identifier (User-Agent) is considered a violation and may result in suspension of membership benefits.”
> — Kimi Code Overview, https://www.kimi.com/code/docs/en/; no effective date shown; read 22 December 2026.

> “Kimi Code membership benefits are designed specifically for programming scenarios. If you need to call large model capabilities in your own product, or require team collaboration and usage management, please visit the Kimi Platform .”
> — Kimi Code Overview, https://www.kimi.com/code/docs/en/; no effective date shown; read 22 December 2026.


**The provider's own program run or driven by other software**
Allows:
> “Use -p or --prompt to run a single task without opening the interactive terminal UI. Kimi prints the result to standard output and exits automatically, making it well suited for shell scripts, Git hooks, and CI pipelines.”
> — Kimi Code CLI: kimi Command, https://www.kimi.com/code/docs/en/kimi-code-cli/reference/kimi-command.html; no effective date shown; read 22 December 2026.

> “Other editors such as JetBrains and Zed can connect via CLI's ACP protocol.”
> — Kimi Code Overview, https://www.kimi.com/code/docs/en/; no effective date shown; read 22 December 2026.

Limits:
> “Using it for non-interactive purposes — such as scripted batch execution or data annotation pipelines — goes beyond normal use.”
> — Kimi Code Community Guidelines, https://www.kimi.com/code/docs/en/kimi-code/community-guidelines.html; no effective date shown; read 22 December 2026.


**A program running on a server and not the user's own machine**
> “A remote environment lets the Agent read and write files and run Shell commands on another machine or in a container, while Kimi Code CLI, model requests, credentials, and session state stay on your machine.”
> — Kimi Code: Remote environments, https://www.kimi.com/code/docs/en/kimi-code-cli/guides/remote-environment.html; no effective date shown; read 22 December 2026.

> “The #token= fragment is the access credential — don't share it.”
> — Kimi Code: Using Kimi Code in the browser, https://www.kimi.com/code/docs/en/kimi-code-cli/guides/web.html; no effective date shown; read 22 December 2026.


**API account**
> “Kimi API 开放平台为开发者提供强大的大语言模型能力接入，帮助你快速将 AI 能力集成到自己的产品和服务中。”
> — Kimi Help Center: Kimi API 介绍, https://www.kimi.com/help/kimi-api/api-overview; no effective date shown; read 22 December 2026.

Translation mine: "The Kimi API Open Platform gives developers access to powerful large language model capabilities, helping you quickly integrate AI capabilities into your own products and services."

**Business subscription**
> “Kimi Code 可调用”
> — Kimi Help Center: Kimi Business 企业版介绍, https://www.kimi.com/help/kimi-business/kimi-business; no effective date shown; read 22 December 2026.

Translation mine: "Kimi Code can be called." (listed among the business edition's benefits)

**API account: terms (international edition)**
Allows:
> “We provide you with a non-exclusive license to access and utilize the Services for the duration of the term. This license allows you to use Moonshot AI's application programming interfaces ("APIs") to integrate the Services into your own applications, products, or Services (each referred to as a "Customer Application") and to offer those Customer Applications to End Users.”
> — Terms of Service for Kimi OpenPlatform (international edition), https://platform.kimi.ai/docs/agreement/modeluse; last updated July 30, 2026; read 22 December 2026.

Limits:
> “Use any method to extract data from the Services other than as permitted through the APIs; or buy, sell, or transfer API keys from, to or with a third party.”
> — Terms of Service for Kimi OpenPlatform (international edition), https://platform.kimi.ai/docs/agreement/modeluse; last updated July 30, 2026; read 22 December 2026.

This is an item in a list of things the customer will not do, and will not permit end users to do.

> “the Kimi Code API is independent from the API service on this platform, and the two are not interchangeable.”
> — Kimi API Platform: Compare with Other Kimi Products, https://platform.kimi.ai/docs/guide/product-plans; undated page; read 22 December 2026.

**individual subscription (Kimi Code)**

> “Kimi Code allows members to use their benefits in both the official client and third-party platforms, covering different development scenarios.”

— Kimi Code Overview, https://www.kimi.com/code/docs/en/, undated page, read 22 December 2026.

**individual subscription (Kimi Code)**

> “When integrating Kimi Code into third-party development tools, you need to manually configure an API Key to complete authentication.”

— Kimi Code Overview, https://www.kimi.com/code/docs/en/, undated page, read 22 December 2026.

**individual subscription (Kimi Code)**

> “Don't spoof or alter client identity information We rely on this information to maintain service quality and security. Impersonating or masking your client identity can make your requests behave unpredictably from the platform's perspective.”

— Kimi Code Community Guidelines, https://www.kimi.com/code/docs/en/kimi-code/community-guidelines.html, undated page, read 22 December 2026.

**individual subscription and API account, through the Kimi Code CLI**

> “Bind host; omit for 127.0.0.1 (this machine only), pass a bare --host for 0.0.0.0 (all interfaces) […] --dangerous-bypass-auth disables authentication entirely. Anyone who can reach the port gets full access to your sessions, filesystem, and shell. Only use it on a trusted network or behind your own authenticating reverse proxy, and stop the server with Ctrl+C when you are done.”

— Kimi Code CLI: kimi Command, https://www.kimi.com/code/docs/en/kimi-code-cli/reference/kimi-command.html, undated page, read 22 December 2026.

**individual subscription and API account, through the Kimi Code CLI**

> “Set a parallel credential: when binding a LAN address, also set the KIMI_CODE_PASSWORD environment variable; the server then rate-limits authentication failures automatically.”

— Kimi Code: Using Kimi Code in the browser, https://www.kimi.com/code/docs/en/kimi-code-cli/guides/web.html, undated page, read 22 December 2026.

**individual subscription and API account, through the Kimi Code CLI**

> “Besides SSH, you can declare a Docker-compatible container or a custom launcher command.”

— Kimi Code: Remote environments, https://www.kimi.com/code/docs/en/kimi-code-cli/guides/remote-environment.html, undated page, read 22 December 2026.

**individual subscription and API account, through the Kimi Code CLI**

> “For connecting to Moonshot AI's OpenAI-compatible interface, including the Kimi Code managed service and Kimi Platform API keys. Default base_url: https://api.moonshot.ai/v1 Credential key names: KIMI_API_KEY, KIMI_BASE_URL”

— Kimi Code CLI: Providers and models, https://www.kimi.com/code/docs/en/kimi-code-cli/configuration/providers.html, undated page, read 22 December 2026.

**individual subscription and API account, through the Kimi Code CLI**

> “The same operations are also available in non-interactive environments via the shell command: kimi provider.”

— Kimi Code CLI: Providers and models, https://www.kimi.com/code/docs/en/kimi-code-cli/configuration/providers.html, undated page, read 22 December 2026.
## D. Who may use it
**Individual subscription**
> “Kimi Code subscriptions are for personal interactive use only.”
> — Kimi Code Community Guidelines, https://www.kimi.com/code/docs/en/kimi-code/community-guidelines.html; no effective date shown; read 22 December 2026.

> “Your account is a direct connection between you and Kimi Code. Transferring it to others also puts your own data and usage history at risk.”
> — Kimi Code Community Guidelines, https://www.kimi.com/code/docs/en/kimi-code/community-guidelines.html; no effective date shown; read 22 December 2026.

> “Accessing Kimi through a forward proxy (like a VPN or company network) is fine. Sharing your account with others through a reverse proxy is a violation.”
> — Kimi Code Community Guidelines, https://www.kimi.com/code/docs/en/kimi-code/community-guidelines.html; no effective date shown; read 22 December 2026.

**Business subscription**
> “「席位」可以理解为企业版的使用名额。一个席位对应一个企业成员账号使用企业版权益，通常与企业组织下的成员账号绑定，管理员可在企业成员范围内分配和管理席位。”
> — Kimi Help Center: Kimi Business 常见问题, https://www.kimi.com/help/kimi-business/kimi-business-faq; no effective date shown; read 22 December 2026.

Translation mine: "A 'seat' can be understood as one place to use the business edition. One seat corresponds to one business member account using the business benefits; it is normally bound to a member account under the business organization, and the administrator can allocate and manage seats among the business's members."
> “每人最多可加入 10 个企业组织。”
> — Kimi Help Center: Kimi Business 企业版介绍, https://www.kimi.com/help/kimi-business/kimi-business; no effective date shown; read 22 December 2026.

Translation mine: "Each person can join at most 10 business organizations."
**API account**
> “独立开发者 ：快速构建 AI 驱动的个人项目或工具。”
> — Kimi Help Center: Kimi API 介绍, https://www.kimi.com/help/kimi-api/api-overview; no effective date shown; read 22 December 2026.

Translation mine: "Independent developers: quickly build AI-driven personal projects or tools."
**API account: terms (international edition)**
> “To use the Services as an individual, you must be at least 18 years old or the minimum age required by your country to consent to such use. If the account is used for enterprise, you must ensure that you have authorization from the business.”
> — Terms of Service for Kimi OpenPlatform (international edition), https://platform.kimi.ai/docs/agreement/modeluse; last updated July 30, 2026; read 22 December 2026.

> “You must not share your account credentials or make your account accessible to others,including not transferring, lending, leasing, or providing it to anyone for use in any form without authorization.”
> — Terms of Service for Kimi OpenPlatform (international edition), https://platform.kimi.ai/docs/agreement/modeluse; last updated July 30, 2026; read 22 December 2026.

> “Only enterprise-verified organizations can invite members.”
> — Kimi API Platform: Manage Your Organization in the Console, https://platform.kimi.ai/docs/guide/org-best-practice; undated page; read 22 December 2026.

> “Any person who logs into the Platform using the User Account and password and performs operations is deemed to have been fully authorized by the User (the “Authorized Person”).”
> — Terms of Service for Kimi OpenPlatform (international edition), https://platform.kimi.ai/docs/agreement/modeluse; last updated July 30, 2026; read 22 December 2026.

Covers accounts of enterprise users.

Volunteers or members of a group: not addressed by those words in: Terms of Service for Kimi OpenPlatform, Kimi OpenPlatform Privacy Policy, Manage Your Organization in the Console, Community Guidelines, Kimi Business pages, Kimi API introduction.

**API account**

> “Do not share API keys. Each project member should create their own API key within the project so that your organization can manage project resources effectively. When a member is removed from a project, all API keys created by that member are invalidated.”

— Kimi API Platform: Manage Your Organization in the Console, https://platform.kimi.ai/docs/guide/org-best-practice, undated page, read 22 December 2026.

**API account**

> “Project members can create API keys within a project to use its resources. | Role | Permissions | | - | - | | Project Administrator | Can manage project budgets and rate limits, invite project members, and create API keys |”

— Kimi API Platform: Manage Your Organization in the Console, https://platform.kimi.ai/docs/guide/org-best-practice, undated page, read 22 December 2026.
## E. Serving others
**Individual subscription**
Allows:
> “Using Kimi Code to support your own work is completely fine.”
> — Kimi Code Community Guidelines, https://www.kimi.com/code/docs/en/kimi-code/community-guidelines.html; no effective date shown; read 22 December 2026.

Limits:
> “Don't resell your account or API access”
> — Kimi Code Community Guidelines, https://www.kimi.com/code/docs/en/kimi-code/community-guidelines.html; no effective date shown; read 22 December 2026.

> “Repackaging it as a product to sell to others bypasses our pricing and service structure — and isn't fair to users who play by the rules.”
> — Kimi Code Community Guidelines, https://www.kimi.com/code/docs/en/kimi-code/community-guidelines.html; no effective date shown; read 22 December 2026.

**API account**
> “Best For Terminal/IDE Agent programming, multi-file engineering tasks Product integration, enterprise-level calls, multimodal application development”
> — Kimi Code Overview, https://www.kimi.com/code/docs/en/; no effective date shown; read 22 December 2026.

Covers the stated purpose of the Kimi Platform in the provider's comparison table. 
**API account: terms (international edition)**
Allows:
> “This license allows you to use Moonshot AI's application programming interfaces ("APIs") to integrate the Services into your own applications, products, or Services (each referred to as a "Customer Application") and to offer those Customer Applications to End Users.”
> — Terms of Service for Kimi OpenPlatform (international edition), https://platform.kimi.ai/docs/agreement/modeluse; last updated July 30, 2026; read 22 December 2026.

Limits:
> “Copying, transferring, renting, lending, selling, or providing sub-licensing or re-licensing of the Services in whole or in part without authorization.”
> — Terms of Service for Kimi OpenPlatform (international edition), https://platform.kimi.ai/docs/agreement/modeluse; last updated July 30, 2026; read 22 December 2026.

> “For developing, serving, or creating applications, products, Services, or models that have potential competitive possibilities with the Services without authorization.”
> — Terms of Service for Kimi OpenPlatform (international edition), https://platform.kimi.ai/docs/agreement/modeluse; last updated July 30, 2026; read 22 December 2026.

The last two are items in a list of things the customer will not do, and will not permit end users to do.

> “You are fully responsible for all activities under your account, including the activities of any End User or anyone else.”
> — Terms of Service for Kimi OpenPlatform (international edition), https://platform.kimi.ai/docs/agreement/modeluse; last updated July 30, 2026; read 22 December 2026.


## F. Automation
**Individual subscription**
Allows:
> “-p runs without interactive approval prompts. Regular file operations and shell commands are allowed automatically, while deny rules in your configuration file still apply.”
> — Kimi Code CLI: kimi Command, https://www.kimi.com/code/docs/en/kimi-code-cli/reference/kimi-command.html; no effective date shown; read 22 December 2026.

> “定时任务 / 小组件任务 各 6 个 各 10 个 各 15 个 各 20 个 各 25 个”
> — Kimi Help Center: 会员订阅服务权益介绍, https://www.kimi.com/help/membership/membership-overview; no effective date shown; read 22 December 2026.

Translation mine: "Scheduled tasks / widget tasks: 6 each, 10 each, 15 each, 20 each, 25 each" (a table row for the Go, Plus, Pro, Max and Ultra tiers)
Limits:
> “Don't use Kimi Code for non-interactive automation Kimi Code subscriptions are for personal interactive use only. Using it for non-interactive purposes — such as scripted batch execution or data annotation pipelines — goes beyond normal use.”
> — Kimi Code Community Guidelines, https://www.kimi.com/code/docs/en/kimi-code/community-guidelines.html; no effective date shown; read 22 December 2026.

**API account**
> “托管智能体 ：通过 Kimi Hosted Agents 构建可定时运行、具备沙箱环境与记忆库的长程任务智能体（如金融晨报、深度研究、PPT 助手）。”
> — Kimi Help Center: Kimi API 介绍, https://www.kimi.com/help/kimi-api/api-overview; no effective date shown; read 22 December 2026.

Translation mine: "Hosted agents: through Kimi Hosted Agents, build long-running task agents that can run on a schedule, with a sandbox environment and memory store (such as a financial morning report, deep research, a PPT assistant)."

**API account: terms (international edition)**
> “When a product handles both production traffic and automated testing, you can create separate production and testing projects and use each project's API keys for the corresponding calls.”
> — Kimi API Platform: Manage Your Organization in the Console, https://platform.kimi.ai/docs/guide/org-best-practice; undated page; read 22 December 2026.

> “When the system detects abnormal activity on an account, a risk-control rate-limiting policy is triggered. Once triggered, the restriction cannot be lifted.”
> — Kimi API Platform: Recharge and Rate Limiting, https://platform.kimi.ai/docs/pricing/limits; undated page; read 22 December 2026.

Automated or unattended use, background jobs and agents as such: not addressed in: Terms of Service for Kimi OpenPlatform.

**individual subscription and API account, through the Kimi Code CLI**

> “When your script or CI job needs to parse output fields programmatically, pass --output-format stream-json. Each line on stdout is a standalone JSON object emitted in order, covering assistant replies, tool calls, tool results, and the trailing session hint;”

— Kimi Code CLI: kimi Command, https://www.kimi.com/code/docs/en/kimi-code-cli/reference/kimi-command.html, undated page, read 22 December 2026.

**individual subscription and API account, through the Kimi Code CLI**

> “Start in Never Ask mode: everything runs and is decided automatically; only plans in Plan mode wait for your review”

— Kimi Code CLI: kimi Command, https://www.kimi.com/code/docs/en/kimi-code-cli/reference/kimi-command.html, undated page, read 22 December 2026.
## G. Output and subject matter
**API account: content filter**
> “平台无法提供具体命中的安全策略规则。你可以尝试缩小请求范围、移除可能引起误判的内容后重试。”
> — Kimi Help Center: API 调用常见问题, https://www.kimi.com/help/kimi-api/api-troubleshooting; no effective date shown; read 22 December 2026.

Translation mine: "The platform cannot provide the specific safety rule that was hit. You can try narrowing the request, removing content that may cause a misjudgment, and retrying."
Naming or evaluating real people, public officials, public records, journalism, research, political work, lobbying, legal matters, decisions that affect people, surveillance, biometrics: not addressed in: Community Guidelines, Kimi Code Overview, Membership Benefits, and the Help Center pages listed in A. The user agreements of the Kimi membership and Kimi Code: not read (see L). The API terms are quoted next.

**API account: terms (international edition)**
The next quotations are items in lists of uses the customer will not make, and will not permit end users to make.
Reputation and privacy of others
> “To spam, bully, harass, defame, sexualize children, or promote violence, hatred or the suffering of others.”
> — Terms of Service for Kimi OpenPlatform (international edition), https://platform.kimi.ai/docs/agreement/modeluse; last updated July 30, 2026; read 22 December 2026.

> “For compromising the privacy of others.”
> — Terms of Service for Kimi OpenPlatform (international edition), https://platform.kimi.ai/docs/agreement/modeluse; last updated July 30, 2026; read 22 December 2026.

> “For fraudulent, deceptive, or misleading activities.”
> — Terms of Service for Kimi OpenPlatform (international edition), https://platform.kimi.ai/docs/agreement/modeluse; last updated July 30, 2026; read 22 December 2026.

Evaluating people; profiles
> “Evaluate or classify individuals based on their social behavior or personal traits leading to detrimental or unfavorable treatment.”
> — Terms of Service for Kimi OpenPlatform (international edition), https://platform.kimi.ai/docs/agreement/modeluse; last updated July 30, 2026; read 22 December 2026.

> “Assess or predict the risk of an individual committing a criminal offense based solely on their personal traits or on profiling.”
> — Terms of Service for Kimi OpenPlatform (international edition), https://platform.kimi.ai/docs/agreement/modeluse; last updated July 30, 2026; read 22 December 2026.

> “Infer an individual's emotions in the workplace and educational settings, except when necessary for medical or safety reasons.”
> — Terms of Service for Kimi OpenPlatform (international edition), https://platform.kimi.ai/docs/agreement/modeluse; last updated July 30, 2026; read 22 December 2026.

Biometrics
> “Conduct real-time remote biometric identification in public spaces for law enforcement purposes.”
> — Terms of Service for Kimi OpenPlatform (international edition), https://platform.kimi.ai/docs/agreement/modeluse; last updated July 30, 2026; read 22 December 2026.

> “Create or expand facial recognition databases without consent.”
> — Terms of Service for Kimi OpenPlatform (international edition), https://platform.kimi.ai/docs/agreement/modeluse; last updated July 30, 2026; read 22 December 2026.

Personal data
> “If you use the Services to process personal data, you are required to provide legally adequate privacy notices and obtain all necessary consents for the processing of personal data by the Services, and process personal data in compliance with all applicable laws.”
> — Terms of Service for Kimi OpenPlatform (international edition), https://platform.kimi.ai/docs/agreement/modeluse; last updated July 30, 2026; read 22 December 2026.

Decisions that affect people; legal matters; accuracy
> “(1) Do not regard the output as the sole source of fact or absolutely factual information. You need to assess the accuracy of the content.(2) The output should not be a substitute for professional advice in fields such as medical, legal, financial, and educational. (3) You must not use any output relating to a person for any purpose that could have a legal or material impact on that person, such as making credit, educational, employment, housing, insurance, legal, medical, or other important decisions about them.”
> — Terms of Service for Kimi OpenPlatform (international edition), https://platform.kimi.ai/docs/agreement/modeluse; last updated July 30, 2026; read 22 December 2026.

Ownership of content
> “You are solely responsible for content and we do not claim ownership of it.”
> — Terms of Service for Kimi OpenPlatform (international edition), https://platform.kimi.ai/docs/agreement/modeluse; last updated July 30, 2026; read 22 December 2026.

Public officials, public records, journalism, research or public-interest work, political or advocacy work, lobbying, and exemptions for any of these: not addressed in: Terms of Service for Kimi OpenPlatform, Kimi OpenPlatform Privacy Policy.

**API account**

> “You shall be responsible for and shall defend, indemnify, and hold harmless Moonshot AI and its affiliates, personnel, and agents from and against any third-party claims, damages, liabilities, costs, and expenses (including reasonable attorneys' fees) arising out of or relating to: (1) your or your End Users' use of the Services in violation of this Agreement or applicable law; (2) your Inputs or Customer Content, including where you do not have sufficient rights, consents, or permissions to provide such Inputs or Customer Content, or where such Inputs or Customer Content infringe or violate the rights of any third party; or”

— Terms of Service for Kimi OpenPlatform (international edition), https://platform.kimi.ai/docs/agreement/modeluse, last updated July 30, 2026, read 22 December 2026.
## H. Data
**Individual subscription: training and opt-out**
> “在经安全加密技术处理、严格去标识化且无法重新识别特定个人的前提下，平台可能会将用户的输入数据、指令及生成回复用于模型训练，以优化模型效果和产品体验。”
> — Kimi Help Center: 数据使用与共享说明, https://www.kimi.com/help/others/data-usage; no effective date shown; read 22 December 2026.

Translation mine: "On the condition of secure encryption, strict de-identification and no possibility of re-identifying a specific person, the platform may use users' input data, instructions and generated replies for model training, to improve model results and product experience."
> “如果你不希望对话数据用于训练，可以通过 [email protected] 联系客服并提出要求；我们将在验证您的身份后 1-5 个工作日内完成退出登记，停止将您的内容用于模型训练。”
> — Kimi Help Center: 数据使用与共享说明, https://www.kimi.com/help/others/data-usage; no effective date shown; read 22 December 2026.

Translation mine: "If you do not want conversation data used for training, you can contact customer service at [address] and make the request; after verifying your identity we will complete the opt-out registration within 1–5 working days and stop using your content for model training."
> “[…] 登记完成后，你的历史对话数据和后续新增数据都将不再被纳入模型训练数据集。”
> — Kimi Help Center: 数据使用与共享说明, https://www.kimi.com/help/others/data-usage; no effective date shown; read 22 December 2026.

Translation mine: "After registration is complete, neither your past conversation data nor later new data will be included in the model training data set."
**Location**
> “你的数据存储在位于中国境内、符合安全标准的服务器环境中。”
> — Kimi Help Center: 数据使用与共享说明, https://www.kimi.com/help/others/data-usage; no effective date shown; read 22 December 2026.

Translation mine: "Your data is stored in a server environment located within China that meets security standards."
**Sharing**
> “未经你的同意、法律要求或为实现产品功能所必需，我们不会向任何第三方（包括关联公司、合作伙伴、广告商等）共享、出售或提供你的个人对话数据，也不会将其用于与服务提供无关的目的。”
> — Kimi Help Center: 数据使用与共享说明, https://www.kimi.com/help/others/data-usage; no effective date shown; read 22 December 2026.

Translation mine: "Without your consent, a legal requirement, or necessity for product functions, we will not share, sell or provide your personal conversation data to any third party (including affiliates, partners, advertisers), nor use it for purposes unrelated to providing the service."
**Business subscription**
> “数据隐私保护 ：企业数据不用于模型训练，保障商业信息安全”
> — Kimi Help Center: Kimi Business 企业版介绍, https://www.kimi.com/help/kimi-business/kimi-business; no effective date shown; read 22 December 2026.

Translation mine: "Data privacy protection: business data is not used for model training, safeguarding commercial information."
**API account: training (international edition)**
> “We may use Content to provide, maintain, develop, support, and improve the Services, comply with applicable law, enforce our terms and policies, and keep the Services safe and secure. Customer who requires restrictions on the use of Customer Content for training or improving Moonshot AI models may contact Moonshot AI to discuss available enterprise arrangements or separate written agreements. Unless otherwise expressly agreed in writing, Customer Content may be used for the foregoing purposes.”
> — Terms of Service for Kimi OpenPlatform (international edition), https://platform.kimi.ai/docs/agreement/modeluse; last updated July 30, 2026; read 22 December 2026.

> “By default, the Kimi Open Platform does not use enterprise customer data to train models. ZDR further extends this protection by eliminating content retention.”
> — Kimi API Platform: What is Zero Data Retention (ZDR)?, https://platform.kimi.ai/docs/guide/zero-data-retention; undated page; read 22 December 2026.

**API account: retention and zero-retention offer**
> “Zero Data Retention (ZDR) is a data protection mode available to enterprise customers on the Kimi Open Platform. When ZDR is enabled, your request content is processed only while the response is being generated and is deleted as soon as the response is returned. We do not retain this content, except where required by applicable laws and regulations.”
> — Kimi API Platform: What is Zero Data Retention (ZDR)?, https://platform.kimi.ai/docs/guide/zero-data-retention; undated page; read 22 December 2026.

> “ZDR is available on request to enterprise customers. If your business handles sensitive data or operates in an industry with data-retention requirements, contact our sales team to request an evaluation.”
> — Kimi API Platform: What is Zero Data Retention (ZDR)?, https://platform.kimi.ai/docs/guide/zero-data-retention; undated page; read 22 December 2026.

> “After your service is terminated, we will delete your content and data in accordance with the requirements of applicable laws and regulations.”
> — Terms of Service for Kimi OpenPlatform (international edition), https://platform.kimi.ai/docs/agreement/modeluse; last updated July 30, 2026; read 22 December 2026.

**API account: who can read it**
> “Customer Content shall be deemed Customer's Confidential Information.”
> — Terms of Service for Kimi OpenPlatform (international edition), https://platform.kimi.ai/docs/agreement/modeluse; last updated July 30, 2026; read 22 December 2026.

> “Recipient shall not disclose Confidential Information to any third party except to its employees, contractors, affiliates, and professional advisors who have a need to know such information and who are bound by confidentiality obligations at least as protective as those set forth herein.”
> — Terms of Service for Kimi OpenPlatform (international edition), https://platform.kimi.ai/docs/agreement/modeluse; last updated July 30, 2026; read 22 December 2026.

**API account: governing law**
> “The establishment, effectiveness, interpretation, revision, supplementation, termination, enforcement, and dispute resolution of these terms shall all be governed by the laws of Singapore.”
> — Terms of Service for Kimi OpenPlatform (international edition), https://platform.kimi.ai/docs/agreement/modeluse; last updated July 30, 2026; read 22 December 2026.

**Kimi services outside mainland China: training and opt-out**
> “User Content: This includes prompts, audio, images, videos, files, and any content you input or generate while using our products and services. We process this information to provide and improve the Services, including training and optimizing our artificial intelligence (“AI”) models. The legal basis for this processing may be our legitimate interests or your consent, depending on your jurisdiction.”
> — Kimi OpenPlatform Privacy Policy (international edition), https://platform.kimi.ai/docs/agreement/userprivacy; last updated November 25, 2026; read 22 December 2026.

> “If you do not want your content to be used for model training, you may contact us through the contact details set out in the “Contact Us” section below and make a request to opt out of model training.”
> — Kimi OpenPlatform Privacy Policy (international edition), https://platform.kimi.ai/docs/agreement/userprivacy; last updated November 25, 2026; read 22 December 2026.

**Kimi services outside mainland China: retention, location, sharing**
> “We retain your personal information only for as long as necessary to fulfill the purposes outlined in this Privacy Policy”
> — Kimi OpenPlatform Privacy Policy (international edition), https://platform.kimi.ai/docs/agreement/userprivacy; last updated November 25, 2026; read 22 December 2026.

> “Your information may be transferred to and stored on servers located outside of your country of residence. Where international data transfers occur, we take appropriate safeguards to protect your personal information in accordance with applicable data protection laws.”
> — Kimi OpenPlatform Privacy Policy (international edition), https://platform.kimi.ai/docs/agreement/userprivacy; last updated November 25, 2026; read 22 December 2026.

> “We engage trusted third-party service providers to support the operation, maintenance, and improvement of our Services. These providers may process your personal information on our behalf, strictly under our instructions and only for the purposes outlined in this Privacy Policy. They are contractually obligated to implement appropriate security measures and are prohibited from using your information for their own purposes.”
> — Kimi OpenPlatform Privacy Policy (international edition), https://platform.kimi.ai/docs/agreement/userprivacy; last updated November 25, 2026; read 22 December 2026.

A list of named sub-processors: not addressed in: Kimi OpenPlatform Privacy Policy, Terms of Service for Kimi OpenPlatform.

**API account**

> “Batch Job service: The Batch API does not support ZDR for batch jobs. 2. Directly uploaded images and videos: ZDR cannot be guaranteed for images or videos submitted directly through the File Upload API. 3. Kimi Hosted Agents: ZDR cannot be guaranteed for data processed with Kimi Hosted Agents. […] Third-party services: Data processed by third-party models, connectors, or plugins is not covered by this ZDR policy.”

— Kimi API Platform: What is Zero Data Retention (ZDR)?, https://platform.kimi.ai/docs/guide/zero-data-retention, undated page, read 22 December 2026.

**API account**

> “Recipient may disclose Confidential Information to the extent required by applicable law, regulation, or court order, provided that, where legally permitted, Recipient gives reasonable prior notice to the Discloser and reasonably cooperates with efforts to limit the disclosure.”

— Terms of Service for Kimi OpenPlatform (international edition), https://platform.kimi.ai/docs/agreement/modeluse, last updated July 30, 2026, read 22 December 2026.

**all accounts**

> “We may disclose personal information to public authorities or other third parties if we believe, in good faith, that such disclosure is reasonably necessary to: Comply with legal obligations or lawful requests by public authorities, courts, or regulators (based on applicable legal standards, including international ones); Protect the rights, safety, or property of us, our users, or the public;”

— Kimi OpenPlatform Privacy Policy (international edition), https://platform.kimi.ai/docs/agreement/userprivacy, last updated November 25, 2026, read 22 December 2026.
## I. Registration or approval
Technical registration (client id): not addressed in: Kimi Code Overview, Providers and models, kimi Command, Help Center API pages.
**API account: identity verification**
> “与企业名称相同的银行账号 统一社会信用代码”
> — Kimi Help Center: 账号与认证, https://www.kimi.com/help/kimi-api/api-account-and-auth; no effective date shown; read 22 December 2026.

Translation mine: "A bank account in the same name as the business; the unified social credit code" (items to prepare for business verification)
> “速率限制 标准 可申请更高配额 商务合作 — 支持签署合同”
> — Kimi Help Center: 账号与认证, https://www.kimi.com/help/kimi-api/api-account-and-auth; no effective date shown; read 22 December 2026.

Translation mine: "Rate limit: standard / may apply for a higher quota. Business cooperation: — / contract signing supported" (table comparing individual and business verification)

**API account (international edition)**
> “For higher limits, please submit the rate limit increase form”
> — Kimi API Platform: Account and Billing, https://platform.kimi.ai/docs/guide/account-and-payments; undated page; read 22 December 2026.

The answer is about raising API rate limits; the form is a contact-sales form.

> “ZDR is available on request to enterprise customers. If your business handles sensitive data or operates in an industry with data-retention requirements, contact our sales team to request an evaluation.”
> — Kimi API Platform: What is Zero Data Retention (ZDR)?, https://platform.kimi.ai/docs/guide/zero-data-retention; undated page; read 22 December 2026.

> “Customer who requires restrictions on the use of Customer Content for training or improving Moonshot AI models may contact Moonshot AI to discuss available enterprise arrangements or separate written agreements.”
> — Terms of Service for Kimi OpenPlatform (international edition), https://platform.kimi.ai/docs/agreement/modeluse; last updated July 30, 2026; read 22 December 2026.

Technical registration (client id): not addressed in: Terms of Service for Kimi OpenPlatform, Quickstart, Manage Your Organization in the Console.

## J. Enforcement
**Individual subscription**
> “If your usage doesn't align with the guidelines above, we'll review the situation first and take appropriate action—such as limiting concurrent access —based on the severity.”
> — Kimi Code Community Guidelines, https://www.kimi.com/code/docs/en/kimi-code/community-guidelines.html; no effective date shown; read 22 December 2026.

> “If your account has been mistakenly suspended, please contact our support email at [email protected] .”
> — Kimi Code Community Guidelines, https://www.kimi.com/code/docs/en/kimi-code/community-guidelines.html; no effective date shown; read 22 December 2026.

> “如违反法律法规、用户协议或平台规则，平台可采取以下措施： 屏蔽相关内容 冻结、关闭或转移账号 中止或回收部分/全部权益（包括付费权益） 拒绝、暂停或停止提供服务”
> — Kimi Help Center: 账号封禁与申诉, https://www.kimi.com/help/others/account-ban; no effective date shown; read 22 December 2026.

Translation mine: "On violation of laws and regulations, the user agreement or platform rules, the platform may take these measures: block the content concerned; freeze, close or transfer the account; suspend or take back some or all benefits (including paid benefits); refuse, suspend or stop providing the service."
**API account**
> “平台将在 1-3 个工作日内审核并回复。”
> — Kimi Help Center: 账号与认证, https://www.kimi.com/help/kimi-api/api-account-and-auth; no effective date shown; read 22 December 2026.

Translation mine: "The platform will review and reply within 1–3 working days." (on an appeal against an API account ban)

**API account: terms (international edition)**
> “You acknowledge and agree that in the event of your violation of this agreement or applicable laws and regulations, we have the right to independently determine, including making a comprehensive judgment based on your personal information, behavioral data, and other interactive relationships. Without prior notice, we may take measures against you, including but not limited to warning, asking for rectification, restricting account functions, suspending use, freezing and confiscating the recharged amount, closing accounts, prohibiting re-registration, and deleting content. We have the right to announce the results of such actions and may decide whether to restore the use based on the actual circumstances.”
> — Terms of Service for Kimi OpenPlatform (international edition), https://platform.kimi.ai/docs/agreement/modeluse; last updated July 30, 2026; read 22 December 2026.

> “If you violate applicable laws and regulations, breaches these terms, or infringes upon the legitimate rights and interests of the public, us, or any third party, we may terminate the Services depending on the circumstances.”
> — Terms of Service for Kimi OpenPlatform (international edition), https://platform.kimi.ai/docs/agreement/modeluse; last updated July 30, 2026; read 22 December 2026.

> “For operational reasons, we reserve the right to decide on service settings and scope, and to suspend or discontinue the Services based on specific situations.”
> — Terms of Service for Kimi OpenPlatform (international edition), https://platform.kimi.ai/docs/agreement/modeluse; last updated July 30, 2026; read 22 December 2026.

Notice of changes:
> “We may update the Agreement from time to time as required. When we do, we will publish an updated version and effective date on the page, or by providing any other notice required by applicable law.”
> — Terms of Service for Kimi OpenPlatform (international edition), https://platform.kimi.ai/docs/agreement/modeluse; last updated July 30, 2026; read 22 December 2026.

Appeal:
> “For feedback, appeal or complaint(especially copyright complaint) ,please contact us at api-service@moonshot.ai.”
> — Terms of Service for Kimi OpenPlatform (international edition), https://platform.kimi.ai/docs/agreement/modeluse; last updated July 30, 2026; read 22 December 2026.

## K. Openings
**API voucher**
> “Kimi 开放平台为符合条件的国内用户提供 15 元代金券 ，便于在正式接入前测试模型能力。”
> — Kimi Help Center: 免费测试权益, https://www.kimi.com/help/kimi-api/api-free-trial; no effective date shown; read 22 December 2026.

Translation mine: "The Kimi Open Platform gives eligible domestic users a 15-yuan voucher, to test model capabilities before formal integration."
> “[…] 完成首次充值后 可领取 15 元代金券（注册或仅完成认证不会自动发放）。”
> — Kimi Help Center: 免费测试权益, https://www.kimi.com/help/kimi-api/api-free-trial; no effective date shown; read 22 December 2026.

Translation mine: "The 15-yuan voucher can be claimed after the first top-up (it is not issued automatically on registration or on verification alone)."
**Plan-included API credits**
> “Kimi 会员（订阅制）的权益不会转换为开放平台余额，开放平台充值余额也不能用于购买 Kimi 会员或 Kimi Code Plan。”
> — Kimi Help Center: API 调用常见问题, https://www.kimi.com/help/kimi-api/api-troubleshooting; no effective date shown; read 22 December 2026.

Translation mine: "Kimi membership (subscription) benefits are not converted into Open Platform balance, and Open Platform balance cannot be used to buy Kimi membership or a Kimi Code Plan."
**Partnership**
> “For enterprise integrations, commercial services, or other platform-related inquiries, visit the Kimi Platform to explore partnership options.”
> — Kimi Code Community Guidelines, https://www.kimi.com/code/docs/en/kimi-code/community-guidelines.html; no effective date shown; read 22 December 2026.

> “Kimi Code welcomes every builder who believes code can change the world — whether you're an indie developer, an open source contributor, or someone just getting started turning their first idea into a product.”
> — Kimi Code Community Guidelines, https://www.kimi.com/code/docs/en/kimi-code/community-guidelines.html; no effective date shown; read 22 December 2026.

Nonprofit, open-source and research programmes: not addressed in: Community Guidelines, Membership Benefits, Help Center API and Business pages.

**API voucher (international edition)**
> “To prevent abuse, a minimum recharge of $1 is required to start using the API; when your cumulative recharge reaches $5, you receive a $5 voucher.”
> — Kimi API Platform: Recharge and Rate Limiting, https://platform.kimi.ai/docs/pricing/limits; undated page; read 22 December 2026.

> “We may offer you promotions through means such as gifting recharge amounts, issuing vouchers, or providing trial Services. We reserve the right to decide whether to continue offering or to discontinue these Services. When using these Services, you should be aware of this characteristic to avoid any inconvenience caused by the discontinuation of such Services.”
> — Terms of Service for Kimi OpenPlatform (international edition), https://platform.kimi.ai/docs/agreement/modeluse; last updated July 30, 2026; read 22 December 2026.

**Free membership tier**
> “Free $0 […] Agent 任务并行 1 个任务 2 个任务 2 个任务 4 个任务 4 个任务”
> — Kimi membership pricing page (www.kimi.com, shown in Chinese with US dollar prices), https://www.kimi.com/membership/pricing; undated page; read 22 December 2026.

Translation mine: "Free $0 […] Agent tasks in parallel: 1 task, 2 tasks, 2 tasks, 4 tasks, 4 tasks"

The second part is a table row for the Free, Plus, Pro, Max and Ultra tiers.

Nonprofit, open-source and research programmes: not addressed in: Terms of Service for Kimi OpenPlatform, Account and Billing, Recharge and Rate Limiting, Compare with Other Kimi Products, membership pricing page.

## L. Documents not read, and why
- Kimi User Service Agreement, Kimi Paid Service Agreement, Extra Usage Agreement, and the privacy policy for users within mainland China (www.kimi.com/user/agreement/…): the user agreement and privacy pages were opened in a browser and stay empty, because their text is fetched from kimi-img.moonshot.cn: blocked by our network settings. The paid service and extra usage agreements sit in the same place and were not opened.
- Mainland China edition of the API platform (platform.kimi.com): blocked by our network settings.
- www.kimi.ai (international Kimi site, contact-sales and membership pages): blocked by our network settings.
- Read in full: Terms of Service for Kimi OpenPlatform; Kimi OpenPlatform Privacy Policy with its United States disclosures; What is Zero Data Retention; Recharge and Rate Limiting; Account and Billing; Compare with Other Kimi Products; membership pricing page; Kimi Code Overview, Membership Benefits, Community Guidelines, FAQ, and the Help Center pages on account and verification, free trial, business cooperation, Kimi API introduction, Kimi Business (two pages), data use, account bans, membership. Read in part: Quickstart; Manage Your Organization in the Console. Searched by keyword: Error Reference, kimi Command, Data locations, Providers, browser, Remote environments, API troubleshooting.
