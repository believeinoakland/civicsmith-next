# Z.ai (GLM plans, ZCode, API)

Accounts covered: individual subscription (GLM Coding Plan Lite, Pro, Max); team subscription (GLM Coding Team Plan); API account (Business Services); chat interface (Consumer Services). No separate enterprise contract is published; it is referred to in the Terms as a "separate written agreement".

## A. Documents that govern it
- All accounts: Z.ai Terms of Use, last update December 5, 2026, https://docs.z.ai/legal-agreement/terms-of-use
- API account: Additional Terms for API Services, in the same document.
- All accounts: Privacy Policy, with Data Processing Addendum for API Services, last update December 5, 2026, https://docs.z.ai/legal-agreement/privacy-policy
- Individual and team plans: Subscriptions, Fees, and Payment, no date shown, https://docs.z.ai/legal-agreement/subscription-terms
- Individual plan: Usage Policy, FAQ, Overview, Tool Integration, Credits Pack Terms of Service, no dates shown, https://docs.z.ai/devpack/
- Team plan: Team Plan Benefits, no date shown, https://docs.z.ai/devpack/teamplan
- All keys: API Key Management Guide, published October 16, 2026.
- ZCode: product page and any program licence not read (see L).

Order of precedence for the API:
> “These Additional Terms apply whenever you access or use API Services, regardless of whether you are a natural person, a sole proprietor, or an organization. In case of conflict between the Terms and the Additional Terms with respect to API Services, the Additional Terms prevail.”
> — Z.ai Terms of Use (with Additional Terms for API Services), https://docs.z.ai/legal-agreement/terms-of-use; last update December 5, 2026; read 22 December 2026.


## B. Credential
**Individual, team and API**
> “For Standard and Coding Plan keys created from October 16 onward, the key type determines how calls are billed. Across supported endpoints, Standard keys use standard API billing, while Coding Plan keys use the corresponding plan. Changing the endpoint does not change the key's billing type.”
> — Z.ai API Key Management Guide, https://docs.z.ai/devpack/notice/api-key-management; published October 16, 2026; read 22 December 2026.

Covers whether a key is tied to the kind of account.

**Team**
> “The Team Plan Key is the dedicated access credential for the Team Plan. After each team member receives a seat assignment invitation, joins the team, and enters the Team Plan page in the console, they can obtain their own Key.”
> — GLM Coding Team Plan Benefits, https://docs.z.ai/devpack/teamplan; no effective date shown; read 22 December 2026.

Covers how a team member gets a key.

**API**
> “The simplest authentication method, directly using your API Key:”
> — Z.ai HTTP API Calls, https://docs.z.ai/guides/develop/http/introduction; no effective date shown; read 22 December 2026.

> “Use JWT Token for authentication, suitable for scenarios requiring higher security:”
> — Z.ai HTTP API Calls, https://docs.z.ai/guides/develop/http/introduction; no effective date shown; read 22 December 2026.

Covers the two forms of API authentication.

**All accounts: where it may be kept and who may hold it**
> “Please keep your created key(s) securely, prevent any form of leakage, do not share or publicly disclose your key(s) with others, and do not expose your key(s) in browser or other client-side code. You will be solely responsible for any fees incurred and losses caused by sharing or leaking your key(s).”
> — Z.ai Terms of Use (with Additional Terms for API Services), https://docs.z.ai/legal-agreement/terms-of-use; last update December 5, 2026; read 22 December 2026.


**Third-party credentials stored with Managed Agents**
> “You may store credentials for third-party services, such as OAuth tokens and API keys, with us solely for use by the agents you configure. We will keep those credentials confidential, control access to them, and will not use them to train models.”
> — Z.ai Terms of Use (with Additional Terms for API Services), https://docs.z.ai/legal-agreement/terms-of-use; last update December 5, 2026; read 22 December 2026.


Key lifetime and renewal: not addressed in: Terms of Use, API Key Management Guide, HTTP API Calls, Team Plan Benefits. ZCode sign-in: not read.

## C. Use through other software
**Individual plan**
Allows:
> “The plan can be applied to agent tools such as ZCode, Claude Code, Codex, OpenCode, AutoClaw, and OpenClaw, covering both coding and office scenarios:”
> — GLM Coding Plan Overview, https://docs.z.ai/devpack/overview; no effective date shown; read 22 December 2026.

> “The GLM Coding Plan is limited to use within the following officially supported tools and product environments; users may not use their subscription benefits for tools or scenarios outside of this scope.”
> — GLM Coding Plan Tool Integration, https://docs.z.ai/devpack/tool/others; no effective date shown; read 22 December 2026.

> “The general-purpose agent tools listed below are also supported and will continue to be served on a best-effort basis. Under high inference load, some requests may face temporary rate limits.”
> — GLM Coding Plan Tool Integration, https://docs.z.ai/devpack/tool/others; no effective date shown; read 22 December 2026.

Limits:
> “You understand and agree that the usage quota under GLM Coding Plan is only used within officially supported tools. If the system detects usage through unauthorized or unsupported tools (such as SDK-based access or other third-party integrations), some subscription benefits may be restricted to ensure fairness and service stability.”
> — Z.ai Subscriptions, Fees, and Payment, https://docs.z.ai/legal-agreement/subscription-terms; no effective date shown; read 22 December 2026.

> “You shall not use the GLM Coding Plan quota for general-purpose API access or any scenarios outside such tools, including but not limited to directly invoking model APIs from your own applications, bots, websites, SaaS products or other systems, unless you have entered into a separate written agreement with Z.ai.”
> — Z.ai Subscriptions, Fees, and Payment, https://docs.z.ai/legal-agreement/subscription-terms; no effective date shown; read 22 December 2026.

These cover named third-party tools, SDK access, and the subscriber's own applications.

**Team plan**
> “To protect subscriber rights, ensure system fairness, and maintain service stability, GLM Coding Plan must be used in officially supported tools and products, and must comply with the Subscriptions, Fees, and Payment and related usage rules.”
> — GLM Coding Team Plan Benefits, https://docs.z.ai/devpack/teamplan; no effective date shown; read 22 December 2026.


**API account**
Allows:
> “a) We grant you a non-exclusive right to access and use the API Services during the valid term, which includes the right to use Z.ai’s API to integrate the Services into your applications or to develop downstream systems, applications or functions to your end users (“End Users”).”
> — Z.ai Terms of Use (with Additional Terms for API Services), https://docs.z.ai/legal-agreement/terms-of-use; last update December 5, 2026; read 22 December 2026.

Limits:
> “Any access to or use of our software and services through unauthorized third-party software, plugins, add-ons, or systems, or any development/publication/distribution of such tools;”
> — Z.ai Terms of Use (with Additional Terms for API Services), https://docs.z.ai/legal-agreement/terms-of-use; last update December 5, 2026; read 22 December 2026.


**The provider's own program run or driven by other software; a program on a server and not the user's own machine**
The plan rule on websites, bots, SaaS products and other systems is quoted above. Goose is listed as "AI Agent tool, supporting local execution and automated engineering tasks" and OpenClaw as an assistant "that runs on local devices":
> “AI Agent tool, supporting local execution and automated engineering tasks.”
> — GLM Coding Plan Tool Integration, https://docs.z.ai/devpack/tool/others; no effective date shown; read 22 December 2026.

> “An open-source AI assistant that runs on local devices, supports multi-platform use.”
> — GLM Coding Plan Tool Integration, https://docs.z.ai/devpack/tool/others; no effective date shown; read 22 December 2026.

ZCode driven by other software: not read (see L).

## D. Who may use it
**Individual**
> “The GLM Coding Plan subscription is tied to a single account and is licensed only to the individual natural person associated with such account.”
> — Z.ai Subscriptions, Fees, and Payment, https://docs.z.ai/legal-agreement/subscription-terms; no effective date shown; read 22 December 2026.

> “You shall not share your account or subscription, or allow any other person (including but not limited to your colleagues, friends, customers or any organization) to use your GLM Coding Plan quota, whether by sharing credentials, renting, lending, transferring, sublicensing or by any other means.”
> — Z.ai Subscriptions, Fees, and Payment, https://docs.z.ai/legal-agreement/subscription-terms; no effective date shown; read 22 December 2026.


**Team**
> “Members and seats follow a 1:1 relationship; multiple members cannot share the same seat”
> — GLM Coding Team Plan Benefits, https://docs.z.ai/devpack/teamplan; no effective date shown; read 22 December 2026.

> “A minimum of 2 seats is required, with no upper limit on the number of seats”
> — GLM Coding Team Plan Benefits, https://docs.z.ai/devpack/teamplan; no effective date shown; read 22 December 2026.

> “Administrators can reassign seats during the validity period of the plan benefits”
> — GLM Coding Team Plan Benefits, https://docs.z.ai/devpack/teamplan; no effective date shown; read 22 December 2026.


**API**
> “b) You are solely responsible for the systems, applications, or functions developed by using API Services. You must assume the corresponding legal responsibilities and obligations and establish agreements with your End Users regarding their rights and obligations. It is also your duty to regulate and manage the usage behavior of End Users.”
> — Z.ai Terms of Use (with Additional Terms for API Services), https://docs.z.ai/legal-agreement/terms-of-use; last update December 5, 2026; read 22 December 2026.

Covers end users of an application.

**All accounts**
> “They govern your access to and use of Z.ai's products and services, including the Z.ai chat interface and API services (collectively, the "Services"), for your own purposes, internal organizational use, or for the benefit of end users.”
> — Z.ai Terms of Use (with Additional Terms for API Services), https://docs.z.ai/legal-agreement/terms-of-use; last update December 5, 2026; read 22 December 2026.


Volunteers or members of a group: not addressed by those words in: Terms of Use, Subscriptions Fees and Payment, Usage Policy, Team Plan Benefits.

## E. Serving others
**Individual and team plans**
> “Unless otherwise agreed in writing, you may not resell, sub-resell, repackage, aggregate, proxy or otherwise provide the GLM Coding Plan to any third party, whether on a paid or free basis, nor may you use the GLM Coding Plan to provide model capabilities as a service to third parties.”
> — Z.ai Subscriptions, Fees, and Payment, https://docs.z.ai/legal-agreement/subscription-terms; no effective date shown; read 22 December 2026.


**API**
> “a) We grant you a non-exclusive right to access and use the API Services during the valid term, which includes the right to use Z.ai’s API to integrate the Services into your applications or to develop downstream systems, applications or functions to your end users (“End Users”).”
> — Z.ai Terms of Use (with Additional Terms for API Services), https://docs.z.ai/legal-agreement/terms-of-use; last update December 5, 2026; read 22 December 2026.

> “Any exploitation of our intellectual property through use, lease, lending, copying, modification, linking, reposting, compilation, publication, or establishment of mirror sites;”
> — Z.ai Terms of Use (with Additional Terms for API Services), https://docs.z.ai/legal-agreement/terms-of-use; last update December 5, 2026; read 22 December 2026.


**All accounts**
> “If you use our Services to provide services to any third party, you assume full responsibility for all associated rights, obligations, and liabilities. We shall not be liable for any losses resulting from such use.”
> — Z.ai Terms of Use (with Additional Terms for API Services), https://docs.z.ai/legal-agreement/terms-of-use; last update December 5, 2026; read 22 December 2026.

> “You may not resell, export, or transfer Z.ai products, or any products developed using Z.ai, to specific individuals or countries subject to regulatory restrictions.”
> — Z.ai Terms of Use (with Additional Terms for API Services), https://docs.z.ai/legal-agreement/terms-of-use; last update December 5, 2026; read 22 December 2026.

> “You cannot transfer, assign, sublicense, or subcontract your rights or obligations under these Terms to anyone else without our prior written consent.”
> — Z.ai Terms of Use (with Additional Terms for API Services), https://docs.z.ai/legal-agreement/terms-of-use; last update December 5, 2026; read 22 December 2026.


## F. Automation
**Individual plan**
Allows:
> “Autonomously run complex workflows end to end, from instruction to delivery — cutting repetitive work and freeing up time for what matters.”
> — GLM Coding Plan Overview, https://docs.z.ai/devpack/overview; no effective date shown; read 22 December 2026.

> “Automatically fix lint issues, resolve merge conflicts, and generate release notes—allowing developers to stay focused on core logic.”
> — GLM Coding Plan Overview, https://docs.z.ai/devpack/overview; no effective date shown; read 22 December 2026.

Limits:
> “If Z.ai reasonably suspects that you are engaging in account sharing, bulk or automated usage on behalf of others, resale of access, or any other conduct that may harm the platform’s fair-use order or the legitimate rights and interests of third parties, Z.ai is entitled to take measures including, without limitation, restricting certain features, reducing or limiting your usage quota, suspending or terminating the service, reclaiming any remaining quota, and pursuing further liability in accordance with this Agreement and applicable laws.”
> — Z.ai Subscriptions, Fees, and Payment, https://docs.z.ai/legal-agreement/subscription-terms; no effective date shown; read 22 December 2026.


**Team plan**
> “Improper behavior such as multiple people sharing the same seat, use in unsupported tools, or abnormally high-frequency calls may trigger platform risk control rules, resulting in corresponding restrictions on subscription benefits. In serious cases, it may affect normal account usage.”
> — GLM Coding Team Plan Benefits, https://docs.z.ai/devpack/teamplan; no effective date shown; read 22 December 2026.


**All accounts**
Allows:
> “Managed Agents is a service that lets you configure agents and have us run them on your behalf. When you use Managed Agents, you authorize us to create sessions, call models and tools, run scheduled tasks, and generate outputs within the scope you configure.”
> — Z.ai Terms of Use (with Additional Terms for API Services), https://docs.z.ai/legal-agreement/terms-of-use; last update December 5, 2026; read 22 December 2026.

Limits:
> “High-impact actions, such as sending messages, deleting data, publishing content externally, or making payments, require express authorization for the specific action from you or an administrator with the necessary permissions.”
> — Z.ai Terms of Use (with Additional Terms for API Services), https://docs.z.ai/legal-agreement/terms-of-use; last update December 5, 2026; read 22 December 2026.

> “b) The use of deep linking, page scraping, social bots, spiders, or other automated means to access this service or third-party services through this service, for the purpose of accessing, obtaining, or monitoring any unauthorized data, content, or servers/accounts, is strictly forbidden.”
> — Z.ai Terms of Use (with Additional Terms for API Services), https://docs.z.ai/legal-agreement/terms-of-use; last update December 5, 2026; read 22 December 2026.


## G. Output and subject matter (all accounts unless marked)
**Naming real people, personal information, profiles**
> “i) Without proper authorization, you may not provide to Z.ai or collect, process, disclose, infer, or generate the personal information of others through Z.ai. You are strictly prohibited from using the Service in any manner that may infringe upon the personal information protection rights and privacy of any third party, including but not limited to the unauthorized collection, storage, or dissemination of any individual’s personal data, home address, phone number, email address, identification details (such as national identification number, social security number, passport number), or credit card information.”
> — Z.ai Terms of Use (with Additional Terms for API Services), https://docs.z.ai/legal-agreement/terms-of-use; last update December 5, 2026; read 22 December 2026.

> “h) Using the Z.ai service in any manner that violates the rights of any third party, including but not limited to fraud, scams, spamming (SMS/email), or engaging in disrespectful, aggressive, hateful, abusive, insulting, or defamatory conduct toward any third party.”
> — Z.ai Terms of Use (with Additional Terms for API Services), https://docs.z.ai/legal-agreement/terms-of-use; last update December 5, 2026; read 22 December 2026.


**False information; AI labelling**
> “e) Using the Service to create, publish or disseminate false information that may mislead or harm the public or any individual.”
> — Z.ai Terms of Use (with Additional Terms for API Services), https://docs.z.ai/legal-agreement/terms-of-use; last update December 5, 2026; read 22 December 2026.

> “d) You shall adopt technical measures to add identifiers and maintain logs in compliance with applicable laws. AI-generated Outputs shall be prominently marked at reasonable locations to indicate that it is generated by AI.”
> — Z.ai Terms of Use (with Additional Terms for API Services), https://docs.z.ai/legal-agreement/terms-of-use; last update December 5, 2026; read 22 December 2026.


**Journalism, legal matters, professional fields**
> “b) You may not use Z.ai for any services that require subject qualification or professional review, or as a substitute for professional services, including but not limited to professional fields such as medical care, legal services, news reporting, education, and investment and financial management.”
> — Z.ai Terms of Use (with Additional Terms for API Services), https://docs.z.ai/legal-agreement/terms-of-use; last update December 5, 2026; read 22 December 2026.


**Political work**
> “c) You may not use the Services to generate content intended for or related to political campaigns.”
> — Z.ai Terms of Use (with Additional Terms for API Services), https://docs.z.ai/legal-agreement/terms-of-use; last update December 5, 2026; read 22 December 2026.


**Decisions that affect people**
> “a) You shall not use Z.ai to conduct any decision-making activities, including but not limited to high-risk automated decision-making in areas that may materially affect the safety, rights and interests, or well‑being of individuals and society, such as health, education, credit, and critical infrastructure management.”
> — Z.ai Terms of Use (with Additional Terms for API Services), https://docs.z.ai/legal-agreement/terms-of-use; last update December 5, 2026; read 22 December 2026.

API account:
> “Any use of the Z.ai for any services requiring specific qualifications, including but not limited to healthcare, finance, investments, insurance, credit, education, employment, housing, legal affairs, medical decisions, or other significant decisions;”
> — Z.ai Terms of Use (with Additional Terms for API Services), https://docs.z.ai/legal-agreement/terms-of-use; last update December 5, 2026; read 22 December 2026.

> “Any employment of the Z.ai for decision-making activities;”
> — Z.ai Terms of Use (with Additional Terms for API Services), https://docs.z.ai/legal-agreement/terms-of-use; last update December 5, 2026; read 22 December 2026.


**Use in the United States**
> “If you use our service in the United States, you, together with your affiliates, employees, service providers, end users and any third parties under your direction or control, shall not use the Services to:”
> — Z.ai Terms of Use (with Additional Terms for API Services), https://docs.z.ai/legal-agreement/terms-of-use; last update December 5, 2026; read 22 December 2026.

The list that follows names ITAR and EAR data, HIPAA health information, GLBA nonpublic personal information, and personal information of children under 13 in violation of COPPA.

**Ownership of output**
> “As between you and us, and to the fullest extent permitted by applicable law, you retain all rights, title, and interest in the Prompts you submit and the Outputs generated specifically at your request and provided to you as a response to your submitted Prompts.”
> — Z.ai Terms of Use (with Additional Terms for API Services), https://docs.z.ai/legal-agreement/terms-of-use; last update December 5, 2026; read 22 December 2026.


Public officials, public records, research or public-interest work, lobbying, surveillance and biometrics by those words, and exemptions for any of them: not addressed in: Terms of Use with Additional Terms, Subscriptions Fees and Payment, Usage Policy.

## H. Data
**Consumer services: training and opt-out**
> “When you use Consumer Services as a Consumer User, we may use some of your inputs, responses generated for you, files you ask us to read or process, and information about how you use Consumer Services to improve product features and train and refine our models. Before using this data for these purposes, we apply de-identification measures to reduce the risk of identifying individuals.”
> — Z.ai Privacy Policy (with Data Processing Addendum for API Services), https://docs.z.ai/legal-agreement/privacy-policy; last update December 5, 2026; read 22 December 2026.

> “You can opt out of this use at any time through your Z.ai settings or by emailing user_feedback@z.ai. Opting out does not affect your ability to use Consumer Services.”
> — Z.ai Privacy Policy (with Data Processing Addendum for API Services), https://docs.z.ai/legal-agreement/privacy-policy; last update December 5, 2026; read 22 December 2026.


**Team plan**
> “Data is not used for model training by default: Code, prompts, conversations, and related content are excluded from model training by default, helping protect your organization’s core R&D assets.”
> — GLM Coding Team Plan Benefits, https://docs.z.ai/devpack/teamplan; no effective date shown; read 22 December 2026.


**API**
> “For Business Users using API Services, we will only use User Content submitted through API Services as necessary to provide the API Services, comply with applicable law, enforce our policies, prevent abuse, operate, maintain and improve the Services. We will not train models on such User Content, except as necessary to prevent abuse, maintain the safety and security of the Services, improve our safety mechanisms, or address feedback and troubleshooting requests you submit.”
> — Z.ai Terms of Use (with Additional Terms for API Services), https://docs.z.ai/legal-agreement/terms-of-use; last update December 5, 2026; read 22 December 2026.

> “b) Unless you have entered into a separate written agreement with us that provides otherwise, we may retain such Inputs and Outputs solely as necessary to provide the API Services, to detect, prevent, and address abuse, fraud, security incidents, and violations of our policies, to comply with applicable law or a valid legal process, or to address feedback or troubleshooting requests you submit. Retained content is kept only to the minimum extent necessary for the purpose that justified its retention and is not used to train models except as provided in these Additional Terms. If you have entered into a separate written agreement with us that sets out different storage or retention terms (including zero data retention), that agreement prevails over this Section 2.”
> — Z.ai Terms of Use (with Additional Terms for API Services), https://docs.z.ai/legal-agreement/terms-of-use; last update December 5, 2026; read 22 December 2026.

These cover API training, retention, and a zero data retention arrangement by separate agreement.

**Individual Coding Plan**
The Terms define the category this way; the plan pages do not state a training rule for the individual plan:
> “"Business Services" means the API Services and any features made available to organizations under a business, team, or enterprise plan.”
> — Z.ai Terms of Use (with Additional Terms for API Services), https://docs.z.ai/legal-agreement/terms-of-use; last update December 5, 2026; read 22 December 2026.


**Who can read it (organizations)**
> “Organization administrators may view and manage agents and related data across all projects in their organization.”
> — Z.ai Terms of Use (with Additional Terms for API Services), https://docs.z.ai/legal-agreement/terms-of-use; last update December 5, 2026; read 22 December 2026.


**Location and governing law**
> “We generally provide the Services from Singapore, and our group companies and their designated service providers are typically located in Singapore. As a result, your personal data is generally processed in Singapore.”
> — Z.ai Privacy Policy (with Data Processing Addendum for API Services), https://docs.z.ai/legal-agreement/privacy-policy; last update December 5, 2026; read 22 December 2026.

> “These Terms, along with any disputes, claims, or legal actions arising from or relating to their subject matter, interpretation, enforcement, or formation—including those based on tort or other non-contractual grounds—shall be governed by the laws of Singapore.”
> — Z.ai Terms of Use (with Additional Terms for API Services), https://docs.z.ai/legal-agreement/terms-of-use; last update December 5, 2026; read 22 December 2026.


**Sub-processors**
> “Vendors and Service Providers: third party vendors and service providers who provide data processing services to us as necessary to provide you with our Services, or assist us in delivering our products, services, websites and platforms as well as improving and optimising the same, or who otherwise process personal data for purposes described in this Privacy Policy.”
> — Z.ai Privacy Policy (with Data Processing Addendum for API Services), https://docs.z.ai/legal-agreement/privacy-policy; last update December 5, 2026; read 22 December 2026.


## I. Registration or approval
Technical registration (client id): not addressed in: Terms of Use, Subscriptions Fees and Payment, API Key Management Guide, HTTP API Calls, Tool Integration.
Approval by separate written agreement, plans used outside supported tools:
> “You shall not use the GLM Coding Plan quota for general-purpose API access or any scenarios outside such tools, including but not limited to directly invoking model APIs from your own applications, bots, websites, SaaS products or other systems, unless you have entered into a separate written agreement with Z.ai.”
> — Z.ai Subscriptions, Fees, and Payment, https://docs.z.ai/legal-agreement/subscription-terms; no effective date shown; read 22 December 2026.

Consent to use the provider's name:
> “Without our prior written consent, you shall not at any time, in any manner or through any means (whether directly or indirectly, expressly or impliedly, including but not limited to any marketing, advertising, promotion, marketing or other purposes): use, refer to, publish, copy, display (publicly or non-publicly), mention, register or apply to register: (i) any trademarks (whether registered or not), trade names, names, logos or identifiers owned or authorized for use by us or our affiliates, or enable third parties to identify us or any of our affiliates through specific descriptions; or (ii) any names, trademarks, logos, words, terms, symbols or any combinations thereof in any language that are similar to the foregoing.”
> — Z.ai Terms of Use (with Additional Terms for API Services), https://docs.z.ai/legal-agreement/terms-of-use; last update December 5, 2026; read 22 December 2026.

Authorization for commercial use of websites published through the service:
> “You may not use a website generated, published, or hosted through this feature for commercial purposes unless we separately and expressly authorize you to do so. Purchasing a plan does not, by itself, grant that authorization.”
> — Z.ai Terms of Use (with Additional Terms for API Services), https://docs.z.ai/legal-agreement/terms-of-use; last update December 5, 2026; read 22 December 2026.


## J. Enforcement
**All accounts**
> “We have the right to restrict, suspend or terminate your access to or use of the Z.ai or certain Services (or any features within the Services) if in our sole and absolute opinion, you are in breach of the Terms.”
> — Z.ai Terms of Use (with Additional Terms for API Services), https://docs.z.ai/legal-agreement/terms-of-use; last update December 5, 2026; read 22 December 2026.

> “a) Violation of the service agreement – If you breach the terms of these Terms, we may terminate your access in accordance with its enforcement policies. You will be notified upon termination. If you attempt to re-register under your own or any third party’s name after termination, we reserve the right to terminate your access again.”
> — Z.ai Terms of Use (with Additional Terms for API Services), https://docs.z.ai/legal-agreement/terms-of-use; last update December 5, 2026; read 22 December 2026.

> “a) We have the right to review your registration information and service usage. If we identify or suspect any issues, we may issue inquiries or require corrective action. If you fail to provide a reasonable response within a reasonable timeframe, we may take measures such as restricting, blocking, or deleting your registration information or service access.”
> — Z.ai Terms of Use (with Additional Terms for API Services), https://docs.z.ai/legal-agreement/terms-of-use; last update December 5, 2026; read 22 December 2026.

**Individual plan**
> “Violation handling: Violations of the Usage Rules may trigger risk control measures, including rate limiting, account freezing, or other restrictions. Accounts with more than three violations may be banned. If your account is flagged by the risk control system, you can view the risk notice on the Plan Overview page in the console and submit an appeal.”
> — GLM Coding Plan Usage Policy, https://docs.z.ai/devpack/usage-policy; no effective date shown; read 22 December 2026.

> “Violation of this agreement may result in the suspension or termination of services, and paid fees will not be refunded.”
> — Z.ai Subscriptions, Fees, and Payment, https://docs.z.ai/legal-agreement/subscription-terms; no effective date shown; read 22 December 2026.

**Notice of changes**
> “We might give you reasonable advance notice of changes to these Terms or the Services that materially affect your rights or obligations.”
> — Z.ai Terms of Use (with Additional Terms for API Services), https://docs.z.ai/legal-agreement/terms-of-use; last update December 5, 2026; read 22 December 2026.

> “Any changes take effect as soon as they are posted on our website.”
> — Z.ai Terms of Use (with Additional Terms for API Services), https://docs.z.ai/legal-agreement/terms-of-use; last update December 5, 2026; read 22 December 2026.


## K. Openings
**Referral credits usable for plans and API calls**
> “A: Credits can be used on Z.ai platform to offset various purchases, including subscriptions like GLM Coding Plan, resource packs, feature extensions, and API calls.”
> — GLM Coding Plan FAQ, https://docs.z.ai/devpack/faq; no effective date shown; read 22 December 2026.

> “For each successfully invited valid friend, the Inviter receives a Credits equivalent to 10% of the friend's first order Actual Payment Amount (defined below).”
> — Invite Friends, Get Credits rules, https://docs.z.ai/devpack/credit-campaign-rules; last update March 15, 2026; read 22 December 2026.

> “Only newly registered users of the Platform, or existing registered users who have never had any paid subscription history.”
> — Invite Friends, Get Credits rules, https://docs.z.ai/devpack/credit-campaign-rules; last update March 15, 2026; read 22 December 2026.

**Plan-included API credits**
> “Users subscribed to the Coding Plan can only make calls via the plan’s quota in supported tools. API calls outside the plan are not available.”
> — GLM Coding Plan FAQ, https://docs.z.ai/devpack/faq; no effective date shown; read 22 December 2026.

Nonprofit, open-source, research and partner programmes: not addressed in: the documentation index at docs.z.ai and the documents listed in A.

## L. Documents not read, and why
- ZCode product site (zcode.z.ai): blocked by this session's network settings (proxy refused the host).
- ZCode program licence or terms: no copy found on a reachable host.
- z.ai plan and console pages (z.ai/subscribe, z.ai/manage-apikey): not read; sign-in pages.
- Read in full: Terms of Use with Additional Terms, Subscriptions Fees and Payment, Usage Policy, Team Plan Benefits, FAQ, API Key Management Guide, Overview, Tool Integration, Credits Pack Terms. Searched by keyword, not read end to end: Privacy Policy with Data Processing Addendum, referral rules, HTTP API Calls.
