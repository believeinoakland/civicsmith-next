# Moonshot (Kimi plans, Kimi Code, API)

Accounts covered: individual subscription (Kimi membership, which includes Kimi Code); business subscription (Kimi Business); enterprise arrangement (API enterprise service, by contract); API account (Kimi Open Platform). Several pages are in Chinese only; the original is quoted, followed by a literal translation marked "translation mine".

## A. Documents that govern it
- Kimi User Service Agreement, Kimi Paid Service Agreement, Kimi Privacy Policy, Extra Usage Agreement (www.kimi.com/user/agreement/…): not read (see L). They are named here by the provider:
> “Kimi Business 的授权、协议、合规、安全等问题，请以 Kimi 官方协议及页面公示为准。你可以先阅读 Kimi 用户服务协议 和 Kimi 付费服务协议 ，了解账号使用、付费服务、权益范围、风险提示和责任限制等说明。”
> — Kimi Help Center: Kimi Business 常见问题, https://www.kimi.com/help/kimi-business/kimi-business-faq; no effective date shown; read 22 December 2026.

Translation mine: "For questions on Kimi Business authorization, agreements, compliance and security, Kimi's official agreements and the notices on its pages prevail. You can first read the Kimi User Service Agreement and the Kimi Paid Service Agreement to learn about account use, paid services, scope of benefits, risk notices and limits of liability."
- Kimi Open Platform terms (platform.kimi.ai, platform.kimi.com): not read (see L).
- Individual, Kimi Code: Community Guidelines, Overview, Membership Benefits, FAQ, Error Reference, CLI reference, no dates shown, https://www.kimi.com/code/docs/en/
- Business and API: Kimi Help Center pages, no dates shown, https://www.kimi.com/help
- Kimi Code program: MIT License, https://github.com/MoonshotAI/kimi-code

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
Expiry of an API key: not addressed in: Overview, Help Center account and API pages; the platform documentation was not read.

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
Volunteers or members of a group: not addressed in: Community Guidelines, Kimi Business pages, Kimi API introduction.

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

Covers the stated purpose of the Kimi Platform in the provider's comparison table. The platform's terms on resale: not read.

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

## G. Output and subject matter
**API account: content filter**
> “平台无法提供具体命中的安全策略规则。你可以尝试缩小请求范围、移除可能引起误判的内容后重试。”
> — Kimi Help Center: API 调用常见问题, https://www.kimi.com/help/kimi-api/api-troubleshooting; no effective date shown; read 22 December 2026.

Translation mine: "The platform cannot provide the specific safety rule that was hit. You can try narrowing the request, removing content that may cause a misjudgment, and retrying."
Naming or evaluating real people, public officials, public records, journalism, research, political work, lobbying, legal matters, decisions that affect people, surveillance, biometrics: not addressed in: Community Guidelines, Kimi Code Overview, Membership Benefits, and the Help Center pages listed in A. The user agreements and platform terms: not read (see L).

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
API account training, retention, governing law, sub-processors and zero-retention offer: not read (platform terms and privacy policy).

## I. Registration or approval
Technical registration (client id): not addressed in: Kimi Code Overview, Providers and models, kimi Command, Help Center API pages.
**API account: identity verification**
> “与企业名称相同的银行账号 统一社会信用代码”
> — Kimi Help Center: 账号与认证, https://www.kimi.com/help/kimi-api/api-account-and-auth; no effective date shown; read 22 December 2026.

Translation mine: "A bank account in the same name as the business; the unified social credit code" (items to prepare for business verification)
> “速率限制 标准 可申请更高配额 商务合作 — 支持签署合同”
> — Kimi Help Center: 账号与认证, https://www.kimi.com/help/kimi-api/api-account-and-auth; no effective date shown; read 22 December 2026.

Translation mine: "Rate limit: standard / may apply for a higher quota. Business cooperation: — / contract signing supported" (table comparing individual and business verification)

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

## L. Documents not read, and why
- Kimi user agreement (https://www.kimi.com/user/agreement/modelUse and /en/modelUse), privacy policy, paid service agreement: the pages load but the text is drawn by scripts on a host blocked by this session's network settings (statics.moonshot.cn).
- Kimi Open Platform documentation, terms and privacy policy (platform.moonshot.ai, platform.kimi.ai): blocked by this session's network settings.
- Read in full: Kimi Code Overview, Membership Benefits, Community Guidelines, FAQ, and the Help Center pages on account and verification, free trial, business cooperation, Kimi API introduction, Kimi Business (two pages), data use, account bans, membership. Searched by keyword: Error Reference, kimi Command, Data locations, Providers, browser, Remote environments, API troubleshooting.
