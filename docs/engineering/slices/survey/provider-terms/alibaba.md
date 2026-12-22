# Alibaba (Qwen plans, Qwen Code, Model Studio plans and API)

Accounts covered: individual subscription (Token Plan Personal Edition; Coding Plan; Qwen account Plus or Pro); team subscription (Token Plan Team Edition); enterprise (Model Studio customers engaged through an account manager); API account (Model Studio pay-as-you-go).

## A. Documents that govern it
**Token Plan, Coding Plan and API on Model Studio (international site)**
- Alibaba Cloud International Website Product Terms of Service, last updated Dec 16, 2026 (section 4.48, Model Studio).
- Alibaba Cloud International Website Membership Agreement, last updated Sep 10, 2026.
- Alibaba Cloud International Website Privacy Policy, last updated Sep 04, 2026.
- Related agreements page, Data Retention Policy, Security certifications and privacy, no dates shown.
- Plan pages: Token Plan Personal Edition overview, Team Edition overview, FAQ, Permissions and usage policy; Coding Plan overview and FAQ, no dates shown.
> “These agreements govern your use of Model Studio. Review them before using the service.”
> — Model Studio Related agreements, https://www.alibabacloud.com/help/en/model-studio/related-agreements; no effective date shown; read 22 December 2026.

**Qwen account with subscription, and the Qwen Code program**
- Qwen Terms of Service and Qwen Privacy Policy (qwen.ai): not read (see L).
- Qwen Code: Terms of Service and Privacy Notice, no date shown. Program licence: Apache License 2.0, https://github.com/QwenLM/qwen-code/blob/main/LICENSE
> “Your authentication method determines which terms of service and privacy policies apply to your usage:”
> — Qwen Code: Terms of Service and Privacy Notice, https://github.com/QwenLM/qwen-code/blob/main/docs/users/support/tos-privacy.md; no effective date shown; read 22 December 2026.


## B. Credential
**Token Plan (individual and team): key**
> “Token Plan API key: Starts with sk-sp-, is used only for Token Plan model calls, and is displayed in full only once when generated.”
> — Token Plan Permissions and usage policy, https://www.alibabacloud.com/help/en/model-studio/token-plan-permissions-and-usage; no effective date shown; read 22 December 2026.

> “No. Personal Edition and Team Edition each generate independent API keys that cannot be used interchangeably. The system automatically identifies the corresponding plan based on the API key.”
> — Token Plan FAQ, https://www.alibabacloud.com/help/en/model-studio/token-plan-faq; no effective date shown; read 22 December 2026.

> “After an administrator assigns a seat to a member in team management, the system automatically generates an individual API Key for that member. Each seat is bound to one member and corresponds to one API Key, and cannot be shared.”
> — Token Plan Team Edition overview, https://www.alibabacloud.com/help/en/model-studio/token-plan-team-overview; no effective date shown; read 22 December 2026.

**How long a plan key lasts**
> “If your subscription expires, your API Key becomes unavailable; after you repurchase, the original API Key becomes usable again and no reconfiguration is required in your tools.”
> — Token Plan Personal Edition overview, https://www.alibabacloud.com/help/en/model-studio/token-plan-personal-overview; no effective date shown; read 22 December 2026.

**API: key, and temporary key**
> “API Keys have no expiration. If you need a time-limited API Key, you can generate a temporary API Key (up to 1800 seconds).”
> — Obtain and configure an API Key, https://www.alibabacloud.com/help/en/model-studio/get-api-key; no effective date shown; read 22 December 2026.

> “To call model services from untrusted environments such as browsers and mobile apps, use a secure backend service to generate temporary API keys.”
> — Generate a temporary API key, https://www.alibabacloud.com/help/en/model-studio/generate-temporary-api-key; no effective date shown; read 22 December 2026.

> “Do not configure or use long-lived API Keys in client-side code (such as browsers or mobile apps) or untrusted environments.”
> — Obtain and configure an API Key, https://www.alibabacloud.com/help/en/model-studio/get-api-key; no effective date shown; read 22 December 2026.

**Qwen account: sign-in**
> “How it works: select Qwen Account with Subscription and follow the browser sign-in flow to authorize Qwen Code with your Qwen account.”
> — Qwen Code docs: Authentication, https://github.com/QwenLM/qwen-code/blob/main/docs/users/configuration/auth.md; no effective date shown; read 22 December 2026.

**Who may hold a plan key**
> “Device usage: You can configure the same API Key on multiple devices you own (such as your home and office computers), but the Personal Edition is for your exclusive use. Sharing the API Key with others may be considered a violation and result in suspension.”
> — Token Plan Personal Edition overview, https://www.alibabacloud.com/help/en/model-studio/token-plan-personal-overview; no effective date shown; read 22 December 2026.


## C. Use through other software
**Token Plan, individual**
Allows:
> “Token Plan is compatible with the OpenAI and Anthropic protocols. Any tool that supports a custom Base URL and API key can connect.”
> — Token Plan FAQ, https://www.alibabacloud.com/help/en/model-studio/token-plan-faq; no effective date shown; read 22 December 2026.

> “Models are accessed through the tools' extension mechanisms (Skill, Slash Command, or Agent); calls initiated interactively within a tool are considered normal use.”
> — Token Plan Personal Edition overview, https://www.alibabacloud.com/help/en/model-studio/token-plan-personal-overview; no effective date shown; read 22 December 2026.

Limits:
> “Usage scope: This plan is intended for interactive use only within coding tools and agent tools such as Claude Code, Grok Build, Qwen Code, Qoder and OpenClaw. It must not be used for automation scripts, custom application backends, or any non-interactive batch call scenarios.”
> — Token Plan Personal Edition overview, https://www.alibabacloud.com/help/en/model-studio/token-plan-personal-overview; no effective date shown; read 22 December 2026.

**Token Plan, team**
> “Scope of use: For interactive use only within compatible AI coding and agent tools. Not permitted for automated scripts or application backends. Violations may result in subscription suspension or API Key revocation.”
> — Token Plan Team Edition overview, https://www.alibabacloud.com/help/en/model-studio/token-plan-team-overview; no effective date shown; read 22 December 2026.

**Coding Plan**
> “API calls are strictly prohibited: The plan can only be used in coding tools (such as Claude Code, Qoder, OpenClaw, and more). Using API calls for automated scripts, custom application backends, or any non-interactive batch call scenarios is prohibited.”
> — Coding Plan overview, https://www.alibabacloud.com/help/en/model-studio/coding-plan; no effective date shown; read 22 December 2026.

**The provider's own program run or driven by other software**
Allows:
> “Headless mode allows you to run Qwen Code programmatically from command line scripts and automation tools without any interactive UI. This is ideal for scripting, automation, CI/CD pipelines, and building AI-powered tools.”
> — Qwen Code docs: Headless Mode, https://github.com/QwenLM/qwen-code/blob/main/docs/users/features/headless.md; no effective date shown; read 22 December 2026.

Limits (Qwen account sign-in):
> “For non-interactive environments where you cannot complete the browser sign-in flow, such as CI or unattended containers, use an API-key-based authentication method instead.”
> — Qwen Code docs: Authentication, https://github.com/QwenLM/qwen-code/blob/main/docs/users/configuration/auth.md; no effective date shown; read 22 December 2026.

**A program on a server and not the user's own machine**
> “For CI, containers, or scripts, configure the platform with environment variables instead of the interactive /auth flow.”
> — Qwen Code docs: Authentication, https://github.com/QwenLM/qwen-code/blob/main/docs/users/configuration/auth.md; no effective date shown; read 22 December 2026.

The example under that sentence includes a Token Plan key as well as a pay-as-you-go key. The plan rules on scripts and application backends are quoted above.
**API**
> “To be specific, you and your end users may provide input to Model Studio (“ Input ”), and receive generated content from the AI models and applications based on the Input (“ Output ”).”
> — Alibaba Cloud International Website Product Terms of Service, https://www.alibabacloud.com/help/en/legal/latest/alibaba-cloud-international-website-product-terms-of-service-v-3-8-0; last updated Dec 16, 2026; read 22 December 2026.

> “(iii) you shall be responsible for the availability, security, and compliance of any plug-ins, tools, application or software components owned or added by you when using Model Studio; and”
> — Alibaba Cloud International Website Product Terms of Service, https://www.alibabacloud.com/help/en/legal/latest/alibaba-cloud-international-website-product-terms-of-service-v-3-8-0; last updated Dec 16, 2026; read 22 December 2026.


## D. Who may use it
**Token Plan, individual**
> “No. Token Plan Personal Edition is limited to a single user; sharing the same account or API key among multiple people is not allowed. For multi-user collaboration, use Token Plan Team Edition.”
> — Token Plan FAQ, https://www.alibabacloud.com/help/en/model-studio/token-plan-faq; no effective date shown; read 22 December 2026.

> “Purchase limit: Each verified identity is limited to one subscription per edition, and can hold the Personal Edition and Team Edition at the same time.”
> — Token Plan Personal Edition overview, https://www.alibabacloud.com/help/en/model-studio/token-plan-personal-overview; no effective date shown; read 22 December 2026.

**Token Plan, team**
> “Account policy: API Keys are restricted to the assigned seat holder and must not be shared or publicly disclosed.”
> — Token Plan Team Edition overview, https://www.alibabacloud.com/help/en/model-studio/token-plan-team-overview; no effective date shown; read 22 December 2026.

> “Personal Edition is for individual developers and is subscribed by plan tier. Team Edition is for teams and enterprises and is subscribed by seat, with seat management, member usage analysis, and SSO integration.”
> — Token Plan FAQ, https://www.alibabacloud.com/help/en/model-studio/token-plan-faq; no effective date shown; read 22 December 2026.

**API: several people in one organization, and end users**
> “To create an API Key with independent responsibilities for a team member or application and combine it with workspaces for fine-grained model access control, you can select a RAM user (account format username@<AccountAlias>.onaliyun.com).”
> — Obtain and configure an API Key, https://www.alibabacloud.com/help/en/model-studio/get-api-key; no effective date shown; read 22 December 2026.

> “For the purpose of this Agreement, an "End User" is any individual or business entity that accesses or uses the Member Content or uses the Services directly or indirectly through you.”
> — Alibaba Cloud International Website Membership Agreement, https://www.alibabacloud.com/help/en/legal/latest/alibaba-cloud-international-website-membership-agreement; last updated Sep 10, 2026; read 22 December 2026.

Volunteers or members of a group: not addressed by those words in: Product Terms section 4.48, Membership Agreement sections 1 to 5, Token Plan pages, Coding Plan pages.

## E. Serving others
**API and all Model Studio plans**
Allows:
> “g) be responsible for your End Users (as hereafter defined) use of the Member Content and the Services directly or indirectly through your use of the Services and ensure that such End Users act in ways that comply with the Terms.”
> — Alibaba Cloud International Website Membership Agreement, https://www.alibabacloud.com/help/en/legal/latest/alibaba-cloud-international-website-membership-agreement; last updated Sep 10, 2026; read 22 December 2026.

Limits:
> “[…] resell Model Studio or AI models provided through Model Studio, or use Model Studio, AI models provided through Model Studio (including any Output of such AI models) to train or develop products or services that compete with Alibaba Cloud and/or its affiliates’ products and services, unless expressly authorised by us.”
> — Alibaba Cloud International Website Product Terms of Service, https://www.alibabacloud.com/help/en/legal/latest/alibaba-cloud-international-website-product-terms-of-service-v-3-8-0; last updated Dec 16, 2026; read 22 December 2026.

> “k) resell or sublicense any Services;”
> — Alibaba Cloud International Website Membership Agreement, https://www.alibabacloud.com/help/en/legal/latest/alibaba-cloud-international-website-membership-agreement; last updated Sep 10, 2026; read 22 December 2026.

> “g) operate any network services, such as open proxies, open mail relays, open recursive domain name servers, and etc.;”
> — Alibaba Cloud International Website Membership Agreement, https://www.alibabacloud.com/help/en/legal/latest/alibaba-cloud-international-website-membership-agreement; last updated Sep 10, 2026; read 22 December 2026.

The last two are items in lists of things the member shall not or will not do.
**Token Plan**
> “Token Plan is for interactive use only in coding tools and agent tools (such as Claude Code, Grok Build, Qwen Code, Qoder, and OpenClaw), and must not be used for automation scripts, custom application backends, or any non-interactive batch call scenarios.”
> — Token Plan Permissions and usage policy, https://www.alibabacloud.com/help/en/model-studio/token-plan-permissions-and-usage; no effective date shown; read 22 December 2026.


## F. Automation
**Token Plan, individual and team**
> “Token Plan is for interactive use only in coding tools and agent tools (such as Claude Code, Grok Build, Qwen Code, Qoder, and OpenClaw), and must not be used for automation scripts, custom application backends, or any non-interactive batch call scenarios.”
> — Token Plan Permissions and usage policy, https://www.alibabacloud.com/help/en/model-studio/token-plan-permissions-and-usage; no effective date shown; read 22 December 2026.

> “Using the plan API Key for calls outside the allowed scope will be considered a violation or abuse, and may result in subscription suspension or API Key banning.”
> — Token Plan Personal Edition overview, https://www.alibabacloud.com/help/en/model-studio/token-plan-personal-overview; no effective date shown; read 22 December 2026.

**Coding Plan**
> “Using API calls for automated scripts, custom application backends, or any non-interactive batch call scenarios is prohibited.”
> — Coding Plan overview, https://www.alibabacloud.com/help/en/model-studio/coding-plan; no effective date shown; read 22 December 2026.

**API**
Batch and agent use of the pay-as-you-go API: the Data Retention Policy names both as features.
> “| Batch inference and Asynchronous task management API | Task input/output files must be stored until task completion and result delivery |”
> — Model Studio Data Retention Policy, https://www.alibabacloud.com/help/en/model-studio/data-retention-policy; no effective date shown; read 22 December 2026.

**All: collection by automatic means**
> “e) conduct any crawling, scraping or data-mining of any System;”
> — Alibaba Cloud International Website Membership Agreement, https://www.alibabacloud.com/help/en/legal/latest/alibaba-cloud-international-website-membership-agreement; last updated Sep 10, 2026; read 22 December 2026.

This is an item in a list of things the member will not do.

## G. Output and subject matter (Model Studio, all accounts)
**False information; labelling**
> “(ii) you shall not use Model Studio to fabricate or disseminate false information or any other content prohibited under applicable laws. You shall, if required under applicable laws, conduct labelling or marking on the Outputs in a conspicuous manner, including but not limited to adding watermarks and/or attaching statements when publishing or disseminating any Outputs;”
> — Alibaba Cloud International Website Product Terms of Service, https://www.alibabacloud.com/help/en/legal/latest/alibaba-cloud-international-website-product-terms-of-service-v-3-8-0; last updated Dec 16, 2026; read 22 December 2026.

**Naming real people**
> “i. contains information that is defamatory, libelous, unlawfully threatening or unlawfully harassing;”
> — Alibaba Cloud International Website Membership Agreement, https://www.alibabacloud.com/help/en/legal/latest/alibaba-cloud-international-website-membership-agreement; last updated Sep 10, 2026; read 22 December 2026.

> “c) impersonate any person or entity, misrepresent yourself or your affiliation with any person or entity or otherwise engage in fraudulent representations or conduct;”
> — Alibaba Cloud International Website Membership Agreement, https://www.alibabacloud.com/help/en/legal/latest/alibaba-cloud-international-website-membership-agreement; last updated Sep 10, 2026; read 22 December 2026.

**Personal data of others**
> “You represent and warrant that you have obtained the necessary consents from relevant individuals or third parties in relation to Member Content for the purposes of using Model Studio or disclosing and transferring Member Content to Alibaba Cloud.”
> — Alibaba Cloud International Website Product Terms of Service, https://www.alibabacloud.com/help/en/legal/latest/alibaba-cloud-international-website-product-terms-of-service-v-3-8-0; last updated Dec 16, 2026; read 22 December 2026.

**Legal matters; decisions**
> “(vi) all information, data or other material provided on or through Model Studio: (i) shall not constitute (nor be treated as), nor be a substitute for, any professional, medical, legal, reliable, or accurate advice or information; (ii) shall not be used as a basis for making any professional, medical, legal, business, or financial decisions; and (iii) are not intended for use in, or in association with, any regulated uses, including without limitation in any dangerous environments or in relation to any critical systems that may lead to serious bodily injury or death or cause environmental, property, or other damage.”
> — Alibaba Cloud International Website Product Terms of Service, https://www.alibabacloud.com/help/en/legal/latest/alibaba-cloud-international-website-product-terms-of-service-v-3-8-0; last updated Dec 16, 2026; read 22 December 2026.

**Public interest**
> “v. is otherwise objectionable on the grounds of public interest, public morality, public order, public security, national harmony or is prohibited by applicable laws;”
> — Alibaba Cloud International Website Membership Agreement, https://www.alibabacloud.com/help/en/legal/latest/alibaba-cloud-international-website-membership-agreement; last updated Sep 10, 2026; read 22 December 2026.

This is an item in the list of content the member shall not submit.
**Ownership of output**
> “e) Model Studio does not claim ownership of any Intellectual Property Rights in the Output. You may use the Input and Output, provided your use complies with applicable laws, the Agreement, and our rules.”
> — Alibaba Cloud International Website Product Terms of Service, https://www.alibabacloud.com/help/en/legal/latest/alibaba-cloud-international-website-product-terms-of-service-v-3-8-0; last updated Dec 16, 2026; read 22 December 2026.

Public officials, public records, journalism, research or public-interest work as a use, political work, lobbying, biometrics and profiles of people, and exemptions: not addressed in: Product Terms section 4.48, Membership Agreement sections 1 to 5, Token Plan and Coding Plan pages. Qwen Terms of Service: not read.

## H. Data
**API: training**
> “Alibaba Cloud will not use your Member Content to develop or improve the models on Model Studio, unless you separately provide your consent.”
> — Alibaba Cloud International Website Product Terms of Service, https://www.alibabacloud.com/help/en/legal/latest/alibaba-cloud-international-website-product-terms-of-service-v-3-8-0; last updated Dec 16, 2026; read 22 December 2026.

> “Alibaba Cloud strictly protects your data privacy and will never use your data for model training.”
> — Model Studio Security certifications and privacy, https://www.alibabacloud.com/help/en/model-studio/privacy-notice; no effective date shown; read 22 December 2026.

**Token Plan: training**
> “Personal Edition data usage is governed by the service agreement; Team Edition does not use conversation data for model training.”
> — Token Plan FAQ, https://www.alibabacloud.com/help/en/model-studio/token-plan-faq; no effective date shown; read 22 December 2026.

**Retention and zero-retention offer**
> “By default, user data (prompts and responses) of the model inference service is retained for no more than 30 days, and the retention period may be extended where required by law or where necessary to protect the security of the service. Stateful features (such as conversation storage and files) are retained until the customer deletes them.”
> — Model Studio Data Retention Policy, https://www.alibabacloud.com/help/en/model-studio/data-retention-policy; no effective date shown; read 22 December 2026.

> “Enterprise customers engaged through Alibaba Cloud account managers can have their requirements assessed and apply to enable this feature. Contact your account manager to apply.”
> — Model Studio Data Retention Policy, https://www.alibabacloud.com/help/en/model-studio/data-retention-policy; no effective date shown; read 22 December 2026.

> “Please note that content judged as non-compliant (intercepted) by content security review is retained by us in accordance with the Alibaba Cloud International Website Privacy Policy and applicable laws and regulations, for cooperation with law enforcement and rights-protection procedures, for up to 2 years; this retention is not considered a breach of the ZDR commitment.”
> — Model Studio Data Retention Policy, https://www.alibabacloud.com/help/en/model-studio/data-retention-policy; no effective date shown; read 22 December 2026.

**Location**
> “Region and data transfer: For Token Plan, the only available region is Singapore and the only available deployment mode is Global, which means the model inference will be performed globally. The prompts and model outputs will involve cross-border data transfer, and you are responsible for ensuring that your use of the Token Plan complies with applicable laws and regulations.”
> — Token Plan Personal Edition overview, https://www.alibabacloud.com/help/en/model-studio/token-plan-personal-overview; no effective date shown; read 22 December 2026.

> “(viii) the Member Content you provide to Alibaba Cloud will be transferred to, stored, and processed in the country where Alibaba Cloud, its affiliates, or its sub-contractors maintain facilities for Model Studio Service. This may be a jurisdiction different from your location, and as such, the Content may need to be transferred across borders.”
> — Alibaba Cloud International Website Product Terms of Service, https://www.alibabacloud.com/help/en/legal/latest/alibaba-cloud-international-website-product-terms-of-service-v-3-8-0; last updated Dec 16, 2026; read 22 December 2026.

**Who can read it**
> “We will not access or use your Member Content except as necessary to maintain or provide the Services or as necessary to comply with applicable laws or regulations.”
> — Alibaba Cloud International Website Membership Agreement, https://www.alibabacloud.com/help/en/legal/latest/alibaba-cloud-international-website-membership-agreement; last updated Sep 10, 2026; read 22 December 2026.

**Governing law**
> “13.9 This Agreement shall be governed by the laws of Singapore without regard to its conflict of law provisions.”
> — Alibaba Cloud International Website Membership Agreement, https://www.alibabacloud.com/help/en/legal/latest/alibaba-cloud-international-website-membership-agreement; last updated Sep 10, 2026; read 22 December 2026.

**Qwen Code program: usage statistics**
> “Important: Qwen Code itself does not use your prompts, code, or responses for model training.”
> — Qwen Code: Terms of Service and Privacy Notice, https://github.com/QwenLM/qwen-code/blob/main/docs/users/support/tos-privacy.md; no effective date shown; read 22 December 2026.

> “Usage statistics are enabled by default for all authentication methods. This data collection is optional and can be disabled through configuration settings.”
> — Qwen Code: Terms of Service and Privacy Notice, https://github.com/QwenLM/qwen-code/blob/main/docs/users/support/tos-privacy.md; no effective date shown; read 22 December 2026.


## I. Registration or approval
Technical registration (client id): not addressed in: Product Terms section 4.48, Token Plan pages, Coding Plan pages, Obtain and configure an API Key, Qwen Code authentication page.
**Account verification**
> “RAM users do not need to complete identity verification separately. As long as the primary account has completed identity verification and has assigned usage permissions to the RAM user, the RAM user can use Token Plan normally.”
> — Token Plan Permissions and usage policy, https://www.alibabacloud.com/help/en/model-studio/token-plan-permissions-and-usage; no effective date shown; read 22 December 2026.

**Approval**
Zero data retention is by application (quoted in H). Resale needs express authorization (quoted in E).

## J. Enforcement
> “(ii) Alibaba Cloud may, at its option and in its sole and absolute discretion: suspend, restrict, or terminate your use and/or access to any or all of Model Studio (and/or remove any content stored on Alibaba Cloud's systems associated with your use of Model Studio) if: (i) required under applicable law; (ii) your use of Model Studio is subject to any pending litigation, investigation, or government proceeding and/or Alibaba Cloud, in its sole and absolute discretion, perceives a heightened risk of legal or regulatory non-compliance associated with your activity; (iii) any of Alibaba Cloud's service providers are unable to support your use thereof; (iv) you take any action that Alibaba Cloud deems in its sole and absolute discretion as circumventing controls, or abusing promotions which Alibaba Cloud may offer from time to time; and/or (v) you breach any provision under these Product Terms (or Alibaba Cloud in its sole and absolute discretion determines that you are likely to do so);”
> — Alibaba Cloud International Website Product Terms of Service, https://www.alibabacloud.com/help/en/legal/latest/alibaba-cloud-international-website-product-terms-of-service-v-3-8-0; last updated Dec 16, 2026; read 22 December 2026.

> “8.2 Without prejudice and in addition to its rights and remedies at law or equity (including without limitation as set out in the Alibaba Cloud Payment and Tax Terms), we may suspend or terminate your using of Services, or limit or restrict your using of Services, immediately upon notice to you if, in our sole opinion:”
> — Alibaba Cloud International Website Membership Agreement, https://www.alibabacloud.com/help/en/legal/latest/alibaba-cloud-international-website-membership-agreement; last updated Sep 10, 2026; read 22 December 2026.

> “Using a Token Plan API key for calls outside the allowed scope may be considered a violation or abuse and may result in subscription suspension or API key banning.”
> — Token Plan Permissions and usage policy, https://www.alibabacloud.com/help/en/model-studio/token-plan-permissions-and-usage; no effective date shown; read 22 December 2026.

Notice of changes:
> “c) With respect to SLAs, we may modify the terms of any SLA by posting an amended and restated version on the Alibaba Cloud Platform. Alibaba Cloud will provide at least 15 days prior written notice of any adverse amendments to the SLA to you.”
> — Alibaba Cloud International Website Membership Agreement, https://www.alibabacloud.com/help/en/legal/latest/alibaba-cloud-international-website-membership-agreement; last updated Sep 10, 2026; read 22 December 2026.


## K. Openings
**Free quota (API)**
> “When you first activate Alibaba Cloud Model Studio (Singapore region) , the platform automatically grants you a free quota for various models.”
> — Free quota for new users, https://www.alibabacloud.com/help/en/model-studio/new-free-quota; no effective date shown; read 22 December 2026.

> “The free quota is valid for 90 days, starting from the date you activate Alibaba Cloud Model Studio, the model is released, or your model request is approved (whichever is later).”
> — Free quota for new users, https://www.alibabacloud.com/help/en/model-studio/new-free-quota; no effective date shown; read 22 December 2026.

> “Each model has its own independent free quota (typically 1 million tokens), which cannot be merged or transferred across models.”
> — Free quota for new users, https://www.alibabacloud.com/help/en/model-studio/new-free-quota; no effective date shown; read 22 December 2026.

**Plans**
> “The Token Plan itself does not provide a trial quota or free Tokens. Model Studio provides a separate free quota for some models; you can check the console for the list of models with available free quota.”
> — Token Plan FAQ, https://www.alibabacloud.com/help/en/model-studio/token-plan-faq; no effective date shown; read 22 December 2026.

> “No. Student vouchers apply only to the products specified on the promotion page and cannot be used to purchase Token Plan.”
> — Token Plan FAQ, https://www.alibabacloud.com/help/en/model-studio/token-plan-faq; no effective date shown; read 22 December 2026.

> “Qwen Account with Subscription is separate from the legacy free Qwen OAuth allowance, which was discontinued on 2026-04-15.”
> — Qwen Code: Terms of Service and Privacy Notice, https://github.com/QwenLM/qwen-code/blob/main/docs/users/support/tos-privacy.md; no effective date shown; read 22 December 2026.

Nonprofit, open-source and research programmes: not addressed in: the Model Studio pages listed in A.

## L. Documents not read, and why
- Qwen Terms of Service, Privacy Policy and Usage Policy (qwen.ai/termsservice, /privacypolicy, /usagepolicy): pages load but the text is drawn by scripts on a host blocked by this session's network settings (g.alicdn.com). chat.qwen.ai is blocked as well.
- Third Party Vendor Information and Terms of Service (terms.alicdn.com): blocked by this session's network settings.
- mainland China terms (aliyun.com, platform.qianwenai.com) and QwenCloud pages: not read.
- Read in full: Product Terms section 4.48, Data Retention Policy, Permissions and usage policy, Qwen Code Terms and Privacy Notice. Read in part or searched by keyword: the rest of the Product Terms, Membership Agreement (sections 2.5 to 3.2 and 5 read; the rest searched), Privacy Policy, Token Plan overviews and FAQ, Coding Plan overview and FAQ, API key pages, free quota, Qwen Code authentication and headless pages.
