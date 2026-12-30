# Cohere (API)

Account covered: API account (trial key, production key, evaluation key). Enterprise deployments (Model Vault, private deployment) are named where the documents speak of them. No individual subscription is described in the documents read.

The contracts on cohere.com were read in full on 22 December 2026. The documentation, including the Usage Policy, was first read in the provider's own GitHub repository, which is the source of docs.cohere.com; the Usage Policy, Going Live, and API Keys and Rate Limits pages were then read on docs.cohere.com and carry the same text as the passages quoted here.

## A. Documents that govern it
- API account: Commercial SaaS Agreement, last updated November 30, 2026, https://cohere.com/saas-agreement
- All users, trial keys included: Terms of Use, last updated September 7, 2022, https://cohere.com/terms-of-use
- Privacy Policy, last updated May 1, 2026, https://cohere.com/privacy
- Paid API account: Enterprise Data Commitments, last update December 5, 2025, https://cohere.com/enterprise-data-commitments
- API account that processes personal information: Data Processing Addendum, last updated November 30, 2026, https://cohere.com/dpa
- Other contracts in the legal index: Client License Agreement (products obtained through a resale partner), last updated August 27, 2026, https://cohere.com/client-license-agreement; Channel Partner Marketplace Terms of Service (models through a third-party marketplace), last updated July 22, 2026, https://cohere.com/channel-partner-marketplace-tos
> “This Agreement sets forth the terms and conditions that govern Customer’s access to and use of the Cohere API SaaS Services.”
> — Cohere Commercial SaaS Agreement, https://cohere.com/saas-agreement; last updated November 30, 2026; read 22 December 2026.

> “Our Enterprise Data Commitments apply to enterprise data of our commercial, paying customers. For the SaaS Platform, this means customers who have a credit card on file in their account. While we make certain features available for free for trial purposes, Cohere’s AI solutions are not intended for personal, family, or household purposes. Our Terms of Use and Privacy Policy apply to data we receive from users using a trial API key to access our SaaS Platform.”
> — Cohere Enterprise Data Commitments, https://cohere.com/enterprise-data-commitments; last update December 5, 2025; read 22 December 2026.

> “For greater certainty, if there is a conflict or inconsistency between the terms and conditions of your Subscription Agreement and these Terms of Use, then the provisions of the Subscription Agreement will govern to the extent of such conflict or inconsistency.”
> — Cohere Terms of Use, https://cohere.com/terms-of-use; last updated September 7, 2022; read 22 December 2026.

> “This Agreement and all Order Forms, constitute the entire agreement between the Parties with respect to the subject matter of this Agreement and supersedes all prior or contemporaneous agreements, representations or other communications between the Parties, whether written or oral, including any purchase order submitted by Customer and Cohere’s online terms of use.”
> — Cohere Commercial SaaS Agreement, https://cohere.com/saas-agreement; last updated November 30, 2026; read 22 December 2026.

The passages cover which document applies to paid use and to a trial key, and which prevails.

- Usage Policy, updated 12/09/2026, published at https://docs.cohere.com/docs/usage-policy
> “Our Usage Policy applies to all Cohere products and services, including Cohere models, software, applications, application programming interfaces, SaaS services, and agentic AI platforms such as North (collectively *“Cohere Services”*).”
> — Cohere Usage Policy (published at docs.cohere.com/docs/usage-policy), https://github.com/cohere-ai/cohere-developer-experience/blob/main/fern/pages/responsible-use/responsible-use/usage-guidelines.mdx; updated 12/09/2026; read 22 December 2026.

- Cohere Labs Acceptable Use Policy, updated May 14, 2024 (open-weight models).
- Going Live, API Keys and Rate Limits, Pricing, FAQ.
> “You must acknowledge Cohere’s SaaS agreement and terms of service. Your organization must also read and recognize our model limitations, model cards, and data statement.”
> — Cohere: Going Live, https://github.com/cohere-ai/cohere-developer-experience/blob/main/fern/pages/going-to-production/going-live.mdx; updated May 23, 2024; read 22 December 2026.

**all users**

> “For greater certainty, your termination of these Terms of Use will not automatically terminate an active Subscription Agreement and if you continue to use any portion of the Cohere Solution after these Terms of Use have been purportedly terminated by you as described above, including any use pursuant to an active Subscription Agreement, these Terms of Use will continue to apply to the extent of such use.”

— Cohere Terms of Use, https://cohere.com/terms-of-use, last updated September 7, 2022, read 22 December 2026.

**paid API account**

> “Enterprise Users: Individuals (such as employees or contractors) who use Cohere Products on the Platform using a paid account with a credit card on file, or are accessing the Platform via their employer under a paid commercial agreement or enterprise trial agreement.”

— Cohere Privacy Policy, https://cohere.com/privacy, last updated May 1, 2026, read 22 December 2026.
## B. Credential
**Key, and whether it shows the kind of account**
> “--- title: Different Types of API Keys and Rate Limits slug: docs/rate-limits hidden: false description: This page describes Cohere API rate limits for trial, production, and evaluation keys. image: ../../assets/images/f1cc130-cohere_meta_image.jpg keywords: Cohere, large language model API createdAt: Thu Feb 29 2024 18:20:04 GMT+0000 (Coordinated Universal Time) updatedAt: Wed Jun 05 2024 20:23:51 GMT+0000 (Coordinated Universal Time) --- Cohere offers three kinds of API keys: Trial keys are free but limited in usage. Production keys are paid and much less limited in usage. Evaluation keys are free and have the same rate limits as production keys. They are granted by Cohere. To request one, contact sales@cohere.com.”
> — Cohere: Different Types of API Keys and Rate Limits, https://github.com/cohere-ai/cohere-developer-experience/blob/main/fern/pages/going-to-production/rate-limits.mdx; front matter updated Jun 5, 2024; read 22 December 2026.

**How it is made**
> “You can create a trial or production key on the API keys page.”
> — Cohere: Different Types of API Keys and Rate Limits, https://github.com/cohere-ai/cohere-developer-experience/blob/main/fern/pages/going-to-production/rate-limits.mdx; front matter updated Jun 5, 2024; read 22 December 2026.

> “To get a production key, you'll need to be the admin of your organization or ask your organization's admin to create one.”
> — Cohere FAQ, https://github.com/cohere-ai/cohere-developer-experience/blob/main/fern/pages/get-started/frequently-asked-questions.mdx; no effective date shown; read 22 December 2026.

**How long it lasts, who renews it**
> “API Key Expiration: API keys may have an expiration date. If your key has expired, it will no longer work.Check the validity period of your API key and renew it if necessary. Contact Cohere's support team if you need assistance with key renewal.”
> — Cohere FAQ, https://github.com/cohere-ai/cohere-developer-experience/blob/main/fern/pages/get-started/frequently-asked-questions.mdx; no effective date shown; read 22 December 2026.

**Where it may be kept**
> “Secrets, tokens, and credentials must be tightly controlled and regularly monitored.”
> — Cohere FAQ, https://github.com/cohere-ai/cohere-developer-experience/blob/main/fern/pages/get-started/frequently-asked-questions.mdx; no effective date shown; read 22 December 2026.


**What the contracts say about the key and the sign-in**
> “In order to use the Cohere API, Customer must first sign up to the Cohere API SaaS Services and generate one or more API keys (each, an “API Key”). Customer acknowledges that such API Keys are Cohere’s Confidential Information and will not share Customer’s API Keys with any third party without Cohere’s prior written consent. In addition, Cohere may revoke Customer’s API Keys at any time without Customer’s consent.”
> — Cohere Commercial SaaS Agreement, https://cohere.com/saas-agreement; last updated November 30, 2026; read 22 December 2026.

> “Customer is responsible for ensuring any login credentials (“Customer Credentials”) are: (A) kept secure; (B) only provided to and used by authorized End Users; and (C) not shared between more than one unique End User; and”
> — Cohere Commercial SaaS Agreement, https://cohere.com/saas-agreement; last updated November 30, 2026; read 22 December 2026.

> “If you select a User ID, you will keep your User ID secure and will not grant access to or otherwise share your User ID with any other person.”
> — Cohere Terms of Use, https://cohere.com/terms-of-use; last updated September 7, 2022; read 22 December 2026.

> “When an account is created, we automatically create an Trial API key for you.”
> — Cohere Pricing, https://cohere.com/pricing; undated page; read 22 December 2026.

> “To get a Production key, you'll need to have Owner privileges (or ask your organization Owner to complete the following steps). Navigate to the Billing and Usage page in your Cohere dashboard. Click on the Get Your Production key button and fill out the Go to Production workflow.”
> — Cohere Pricing, https://cohere.com/pricing; undated page; read 22 December 2026.

**API account**

> “Recipient hereby agrees that during the Term and at all times thereafter it will only use or reproduce the Confidential Information of Discloser to exercise its rights or perform its obligations under this Agreement and will not: (i) disclose Confidential Information of the Discloser to any Person, except to its own personnel, subcontractors or affiliates that have a “need to know” and that have entered into written confidentiality agreements or who are otherwise legally bound to hold the Confidential Information in confidence, and to such other Persons as the Discloser may approve in writing; (ii) otherwise use Confidential Information of the Discloser; or (iii) alter or remove from any Confidential Information of the Discloser any proprietary legend of the Discloser. […] Each Party will take industry standard precautions and measures to safeguard the other Party’s Confidential Information as may be reasonable in the circumstances to prevent improper use or disclosure of the Discloser’s Confidential Information, which will in any event be at least as stringent as the precautions that the Recipient takes to protect its own Confidential Information of a similar type.”

— Cohere Commercial SaaS Agreement, https://cohere.com/saas-agreement, last updated November 30, 2026, read 22 December 2026.

**API account**

> “Upon Customer’s request, Cohere will issue one or more administrator accounts to Customer that provides Customer with the capability to create and administer user accounts for the Cohere API.”

— Cohere Commercial SaaS Agreement, https://cohere.com/saas-agreement, last updated November 30, 2026, read 22 December 2026.

**API account**

> “Customer must promptly update all information to keep Customer’s billing account current, complete and accurate (such as a change in billing address, credit card number, or credit card expiration date), and Customer must promptly notify Cohere if Customer’s payment method is cancelled (e.g., for loss or theft) or if Customer becomes aware of a potential breach of security, such as the unauthorized disclosure or use of its Customer user account.”

— Cohere Commercial SaaS Agreement, https://cohere.com/saas-agreement, last updated November 30, 2026, read 22 December 2026.

**all users**

> “If you are an agent making a request on behalf of a consumer, we reserve the right to take steps to verify that you are authorized to make that request, which may include requiring you to provide us with written proof such as a notarized authentication letter or a legally sufficient power of attorney signed by the data subject pursuant to California Probate Code sections 4121 to 4130, or other written authorization acceptable to us. […] For clarity, this is not permission for any user to disclose their login credentials to an agent or any third party. Such disclosure is prohibited and is not required for an agent to make requests under this Notice.”

— Cohere Privacy Policy, https://cohere.com/privacy, last updated May 1, 2026, read 22 December 2026.
## C. Use through other software
**Software the provider did not write**
> “--- title: Integrating Embedding Models with Other Tools slug: docs/integrations subtitle: Use Cohere's Embeddings with the tools you love. hidden: false description: >- Learn how to integrate Cohere embeddings with open-source vector search engines for enhanced applications. image: ../../assets/images/72594d7-cohere_docs_preview_image_1200x630_copy.jpg keywords: Cohere integrations createdAt: 'Mon Dec 05 2022 17:57:17 GMT+0000 (Coordinated Universal Time)' updatedAt: 'Thu May 23 2024 17:11:32 GMT+0000 (Coordinated Universal Time)' --- Cohere supports integrations with a variety of powerful external platforms, which are covered in this section.”
> — Cohere: Integrations, https://github.com/cohere-ai/cohere-developer-experience/blob/main/fern/pages/integrations/integrations.mdx; updated May 23, 2024; read 22 December 2026.

> “Agentic software engineering: repo-level code changes inside harnesses like SWE-Agent and OpenCode.”
> — Cohere: North Mini Code, https://github.com/cohere-ai/cohere-developer-experience/blob/main/fern/pages/models/north/north-mini-code-1.0.mdx; created June 3, 2026; read 22 December 2026.

The second is a stated use of the North Mini Code model.
**Limits**
> “Use the Cohere Services to operate AI agents (including models, harnesses, or other components thereof) or automated systems: (1) in a manner or for a purpose that conceals an agent’s actions, objectives, or automated nature where disclosure is required or take action to evade detection or safeguards; (2) to delegate to, or coordinate with, other systems or persons to carry out actions that would be prohibited if performed directly by a person; (3) to use the Cohere Services to autonomously interact with systems or services in a manner that violates the terms of services or acceptable use policies of those systems or services; or (4) to take consequential or irreversible actions through connected accounts, tools, or services, including entering into binding legal commitments or executing destructive operations in production environments without appropriate authorization, human oversight, review, and confirmation mechanisms.”
> — Cohere Usage Policy (published at docs.cohere.com/docs/usage-policy), https://github.com/cohere-ai/cohere-developer-experience/blob/main/fern/pages/responsible-use/responsible-use/usage-guidelines.mdx; updated 12/09/2026; read 22 December 2026.

This is an item under "Misuse of AI Agents".
**A program on a server and not the user's own machine**
> “Production keys for all endpoints are rate-limited at 1,000 calls per minute, with unlimited monthly use and are intended for serving Cohere in a public-facing application and testing purposes.”
> — Cohere FAQ, https://github.com/cohere-ai/cohere-developer-experience/blob/main/fern/pages/get-started/frequently-asked-questions.mdx; no effective date shown; read 22 December 2026.


**Contract words on other software**
Allows:
> “Customer may use the Cohere API to incorporate Cohere Models and other models made available through the Cohere API into Customer Applications, and may make those Customer Applications available to End Users, including third parties such as Customer's own customers. Third parties may use such models only through the features of the Customer Application.”
> — Cohere Commercial SaaS Agreement, https://cohere.com/saas-agreement; last updated November 30, 2026; read 22 December 2026.

> “Likewise, we may allow you to access the Cohere Solution from third party systems.”
> — Cohere Terms of Use, https://cohere.com/terms-of-use; last updated September 7, 2022; read 22 December 2026.

Limits:
> “Customer will not give third parties direct access to such models, including through a pass-through API, by sharing API Keys, or through an interface whose primary purpose is to provide access to the models.”
> — Cohere Commercial SaaS Agreement, https://cohere.com/saas-agreement; last updated November 30, 2026; read 22 December 2026.

> “If Customer accesses Cohere Models or third-party models hosted by Cohere (together, the “Routed Models”) via a third-party platform or service that facilitates access to, and the routing of requests or inputs between, one or more third-party artificial intelligence models or providers, and the delivery of resulting outputs (“AI Model Routing Platform”), the following additional terms apply: (i) Applicable Terms. By accessing or using any Routed Models through an AI Model Routing Platform, Customer agrees to this Agreement.”
> — Cohere Commercial SaaS Agreement, https://cohere.com/saas-agreement; last updated November 30, 2026; read 22 December 2026.

Covers reaching the models through a third-party routing platform.

> “use any data mining, robots, or similar data gathering or extraction methods, or copy, modify, reverse engineer, reverse assemble, disassemble, or decompile the Cohere Solution or any part thereof or otherwise attempt to discover any source code;”
> — Cohere Terms of Use, https://cohere.com/terms-of-use; last updated September 7, 2022; read 22 December 2026.

An item in the Terms of Use list "you will not".

**API account**

> “All use under Section 3(a)(i) must comply with this Agreement and the Documentation, and Customer is responsible for its End Users under Section 5(a)(ii).”

— Cohere Commercial SaaS Agreement, https://cohere.com/saas-agreement, last updated November 30, 2026, read 22 December 2026.

**API account reached through an AI model routing platform**

> “Where Customer accesses Routed Models only through an AI Model Routing Platform: (1) Customer’s account with the AI Model Routing Platform takes the place of an Order Form or Subscription; (2) notwithstanding Section 7(a), Customer will pay all applicable fees and taxes to the AI Model Routing Platform; and (3) Sections 3(a)(ii) (API Keys Required to Access the Cohere API), 3(a)(iii) (API Administrator Account), and 7(b) to 7(e) (Fees and Payment) do not apply. […] Approval by an AI Model Routing Platform does not constitute authorization by Cohere of any activity restricted by this Agreement or the Usage Policy.”

— Cohere Commercial SaaS Agreement, https://cohere.com/saas-agreement, last updated November 30, 2026, read 22 December 2026.

**API account reached through an AI model routing platform**

> “(2) where Customer makes Routed Models available to End Users through a Customer Application, Customer shall implement and maintain all necessary and appropriate mechanisms to detect, filter, and mitigate attacks or adversarial testing against Cohere Models or the AI Model Routing Platform.”

— Cohere Commercial SaaS Agreement, https://cohere.com/saas-agreement, last updated November 30, 2026, read 22 December 2026.

**all users, trial key included**

> “Subject to these Terms of Use, we grant you a non-exclusive, non-transferable, non-sublicensable and revocable licence to use the Cohere Solution in accordance with these Terms of Use.”

— Cohere Terms of Use, https://cohere.com/terms-of-use, last updated September 7, 2022, read 22 December 2026.

**all users, trial key included**

> “Third party content, websites, services, or systems are not under Cohere’s control, and if you choose to access any such content, websites, or services, or to access the Cohere Solution from such systems, you do so entirely at your own risk. […] You acknowledge that you may be required to accept terms of use applicable to third party content, websites, services, or systems and agree to accept and comply with any such terms of use.”

— Cohere Terms of Use, https://cohere.com/terms-of-use, last updated September 7, 2022, read 22 December 2026.

**API account, production key**

> “Production API keys are designed for production use at scale.”

— Cohere Pricing, https://cohere.com/pricing, undated page, read 22 December 2026.
## D. Who may use it
**Several people in one organization**
> “-e, --expiry string expiry of the invite, one of NEVER|THIRTY_MINUTES|ONE_HOUR|SIX_HOURS|TWELVE_HOURS|ONE_DAY (default "ONE_HOUR") -h, --help help for create-invite-link -m, --max-users int maximum number of users that can use this invite (default 1) -o, --organization string organization name -r, --role string role to invite, one of ORG_ADMIN|USER (default "USER")”
> — Cohere CLI: Auth, https://github.com/cohere-ai/cohere-developer-experience/blob/main/fern/pages/command-line-interface/command-reference/auth.mdx; updated Jul 31, 2023; read 22 December 2026.

Covers inviting members to an organization, from the command-line reference.
**End users of an application**
> “You must ensure your Customer Application complies with the Universal Requirements of this Usage Policy and that all users of your Customer Application, including third parties who access or use the Cohere Services through your Customer Application, understand and are required to comply with substantially similar requirements.”
> — Cohere Usage Policy (published at docs.cohere.com/docs/usage-policy), https://github.com/cohere-ai/cohere-developer-experience/blob/main/fern/pages/responsible-use/responsible-use/usage-guidelines.mdx; updated 12/09/2026; read 22 December 2026.

**Businesses and individuals**
> “Absolutely! Cohere's platform empowers businesses, including startups, to leverage our technology for production and commercial purposes.”
> — Cohere FAQ, https://github.com/cohere-ai/cohere-developer-experience/blob/main/fern/pages/get-started/frequently-asked-questions.mdx; no effective date shown; read 22 December 2026.

> “Developers wanting to test different applications or build proofs of concept can use all of Cohere's models and APIs can do so with a trial key by simply signing up for a Cohere account.”
> — Cohere: How Does Pricing Work, https://github.com/cohere-ai/cohere-developer-experience/blob/main/fern/pages/going-to-production/how-does-cohere-pricing-work.mdx; updated May 30, 2024; read 22 December 2026.

**Organizations, employees, contractors, other end users**
> ““End User” means the end users of the Customer, including Customer’s employees and contractors, and any other third parties (only to the extent explicitly permitted in Section 3(a)(i), an Order Form or applicable product-specific terms).”
> — Cohere Commercial SaaS Agreement, https://cohere.com/saas-agreement; last updated November 30, 2026; read 22 December 2026.

> ““Person” means any individual, sole proprietorship, partnership, firm, entity, unincorporated association, unincorporated syndicate, unincorporated organization, trust, body corporate or governmental or regulatory authority.”
> — Cohere Commercial SaaS Agreement, https://cohere.com/saas-agreement; last updated November 30, 2026; read 22 December 2026.

> “Access to and use of any other Cohere Product (such as Compass) through the Cohere API is limited to Customer's employees and contractors for Customer's internal business purposes, unless otherwise set out in the applicable product-specific terms in Section 12 or an Order Form.”
> — Cohere Commercial SaaS Agreement, https://cohere.com/saas-agreement; last updated November 30, 2026; read 22 December 2026.

> “Every account begins as a personal account and only has access to Trial API keys. As a personal account, you will not be able to add other members until you become part of an organization.”
> — Cohere Pricing, https://cohere.com/pricing; undated page; read 22 December 2026.

> “At Cohere, an organization is a group of personal accounts that share a singular billing portal. Organizations are not automatically given Production API key access, and a member of the organization must still fill out our application form for production access.”
> — Cohere Pricing, https://cohere.com/pricing; undated page; read 22 December 2026.

**Sharing an account**
> “not register for more than one account, register for an account on behalf of an individual other than yourself without such individual’s authorization, or register for an account on behalf of any group or entity;”
> — Cohere Terms of Use, https://cohere.com/terms-of-use; last updated September 7, 2022; read 22 December 2026.

An item in the Terms of Use list opened by "You agree to:".

> “share, transfer or otherwise provide access to an account designated for you to another person;”
> — Cohere Terms of Use, https://cohere.com/terms-of-use; last updated September 7, 2022; read 22 December 2026.

An item in the Terms of Use list "you will not".

**Personal, trial and business use**
> “(vii) use the Services or Cohere Products for personal, family or household purposes.”
> — Cohere Commercial SaaS Agreement, https://cohere.com/saas-agreement; last updated November 30, 2026; read 22 December 2026.

An item in the list "Customer will not, and will not permit any other Person to".

> “You acknowledge and agree that the Cohere Solution has been designed for business use and you represent and warrant to and covenant with Cohere that you will not use the Cohere Solution for personal, family or household purposes.”
> — Cohere Terms of Use, https://cohere.com/terms-of-use; last updated September 7, 2022; read 22 December 2026.

> “API calls made from a Trial API key are free. However, trial keys are rate limited and are not permitted to be used for production or commercial purposes.”
> — Cohere Pricing, https://cohere.com/pricing; undated page; read 22 December 2026.

Volunteers or members of a group by those words: not addressed in: SaaS Agreement, Terms of Use, Usage Policy, Going Live, API Keys and Rate Limits, Pricing.

**API account**

> “Customer may obtain access to the Cohere API SaaS Services through an Order Form or through a Subscription, subject to the applicable terms of this Agreement. […] “Subscription” means a subscription for the Cohere API SaaS Services created through an online registration or subscription process made available by Cohere, without an Order Form.”

— Cohere Commercial SaaS Agreement, https://cohere.com/saas-agreement, last updated November 30, 2026, read 22 December 2026.

**API account**

> “IF CUSTOMER IS USING THE COHERE API SAAS SERVICES ON BEHALF OF ANOTHER PERSON, CUSTOMER HEREBY REPRESENTS AND WARRANTS TO COHERE THAT CUSTOMER HAS THE AUTHORITY TO BIND SUCH PERSON TO THIS AGREEMENT.”

— Cohere Commercial SaaS Agreement, https://cohere.com/saas-agreement, last updated November 30, 2026, read 22 December 2026.

**models through a third-party marketplace**

> ““End User” means Customer’s internal users or third-party external users that access or use a Customer Application, such as Customer’s own customers or other Persons to whom Customer makes available its Customer Application.”

— Cohere Channel Partner Marketplace Terms of Service, https://cohere.com/channel-partner-marketplace-tos, last updated July 22, 2026, read 22 December 2026.

**products through a resale partner**

> “Subject to Client’s compliance the terms and conditions of this CLA, Cohere hereby grants to Client, during the Term, a revocable, non-exclusive, non-sublicensable, non-transferable license to: (i) use the Cohere Products solely for its internal business purposes by its employees and contractors (“Users”) in accordance with Partner Terms […] distribute, sub-license, re-sell, permit access to, or otherwise make the Cohere Products available to any third party;”

— Cohere Client License Agreement, https://cohere.com/client-license-agreement, last updated August 27, 2026, read 22 December 2026.
## E. Serving others
> “The Usage Policy sets out universal requirements that apply to all users of the Cohere Services, and specific additional requirements that apply to users who create, operate, or make available any applications that integrate, access, interface with, or otherwise leverage Cohere Services, including automations, agents, or other solutions developed using North or other Cohere Services, whether for internal use or redistribution (each, a *“Customer Application”*).”
> — Cohere Usage Policy (published at docs.cohere.com/docs/usage-policy), https://github.com/cohere-ai/cohere-developer-experience/blob/main/fern/pages/responsible-use/responsible-use/usage-guidelines.mdx; updated 12/09/2026; read 22 December 2026.

> “If your Customer Application is public-facing and interacts with human users (including consumers), like chatbots and interactive AI agents, you must: (1) disclose to the users that they are interacting with an AI system rather than a human; and (2) if the Customer Application interacts with minors, comply with any specific child safety regulations and implement appropriate additional safety controls such as age verification and content moderation.”
> — Cohere Usage Policy (published at docs.cohere.com/docs/usage-policy), https://github.com/cohere-ai/cohere-developer-experience/blob/main/fern/pages/responsible-use/responsible-use/usage-guidelines.mdx; updated 12/09/2026; read 22 December 2026.

Open-weight models:
> “The default license for our open weights is for non-commercial use.”
> — Cohere FAQ, https://github.com/cohere-ai/cohere-developer-experience/blob/main/fern/pages/get-started/frequently-asked-questions.mdx; no effective date shown; read 22 December 2026.

**Customer Applications offered to others (contract)**
Allows:
> “Customer may use the Cohere API to incorporate Cohere Models and other models made available through the Cohere API into Customer Applications, and may make those Customer Applications available to End Users, including third parties such as Customer's own customers. Third parties may use such models only through the features of the Customer Application.”
> — Cohere Commercial SaaS Agreement, https://cohere.com/saas-agreement; last updated November 30, 2026; read 22 December 2026.

Limits:
> “Customer will not give third parties direct access to such models, including through a pass-through API, by sharing API Keys, or through an interface whose primary purpose is to provide access to the models.”
> — Cohere Commercial SaaS Agreement, https://cohere.com/saas-agreement; last updated November 30, 2026; read 22 December 2026.

> “For the avoidance of doubt, making a Customer Application available under Section 3(a)(i) is not permitted for the purpose of resale or redistribution (as restricted in Section 1(c)(iii) (Use Restrictions) or Section 5(a)(vi)) (Customer’s Responsibilities).”
> — Cohere Commercial SaaS Agreement, https://cohere.com/saas-agreement; last updated November 30, 2026; read 22 December 2026.

> “(iii) distribute, sub-license, resell, permit access to, or otherwise make the Services or Cohere Products, or any part thereof, available to any Person, except to the extent expressly permitted in this Agreement;”
> — Cohere Commercial SaaS Agreement, https://cohere.com/saas-agreement; last updated November 30, 2026; read 22 December 2026.

> “The licenses granted under this Agreement do not permit resale or redistribution, and the Cohere Products may not be made available to End Users in a manner that enables access to the Cohere Products on a mere passthrough, iframe or standalone basis, or to otherwise act as a substitute for the Cohere Products for the End Users. Cohere may request information from Customer to confirm the extent of access to or use of Cohere Products by third party End Users to confirm compliance with this Section and Section 1(c) (Use Restrictions), and Customer will comply with such requests.”
> — Cohere Commercial SaaS Agreement, https://cohere.com/saas-agreement; last updated November 30, 2026; read 22 December 2026.

> “Customer is responsible for any access to or use of the Services or Cohere Products by its End Users, as though any conduct by an End User was carried out by Customer;”
> — Cohere Commercial SaaS Agreement, https://cohere.com/saas-agreement; last updated November 30, 2026; read 22 December 2026.

**Terms of Use**
> “attempt to gain unauthorized access to the Cohere Solution, or bypass any measures we may use to prevent or restrict access to the Cohere Solution, attempt to circumvent the intended features, functionality or limitations of the Cohere Solution, or otherwise use, copy, distribute, or make available the Cohere Solution to permit timesharing, service bureau use or commercially exploit the Cohere Solution;”
> — Cohere Terms of Use, https://cohere.com/terms-of-use; last updated September 7, 2022; read 22 December 2026.

> “publish, market, advertise or in any way distribute the Content;”
> — Cohere Terms of Use, https://cohere.com/terms-of-use; last updated September 7, 2022; read 22 December 2026.

Items in the list "you will not". "Content" is defined as "any text, pictures, media, data, information and other materials or content (collectively, the “Content”) contained on or provided through the foregoing".

**Resale through the partner programme**
> “Partners refer customers to Cohere and receive an incentive, resell Cohere products directly through your sales channels with volume-based pricing, or co-sell by collaborating with Cohere on individual customer sales opportunities.”
> — Cohere Partner Program, https://cohere.com/partners; undated page; read 22 December 2026.

**API account**

> “Customer is solely responsible for Customer Applications, Customer Environments, and the Cohere Product’s integration with any Customer Application, Customer Environment or Third-Party Product used by Customer that are developed, configured, or maintained by Customer, excluding integration functionality provided and operated by Cohere as part of the Cohere Products; […] Customer is responsible for implementing appropriate measures to ensure compliance with this Agreement, and in the event Customer becomes aware of any breach of this Agreement caused by an End User, Customer will immediately notify Cohere of such breach;”

— Cohere Commercial SaaS Agreement, https://cohere.com/saas-agreement, last updated November 30, 2026, read 22 December 2026.

**all users, trial key included**

> “You are prohibited from modifying, copying, reproducing, publishing, posting, transmitting, distributing, creating derivative works from, decompiling, transferring or selling any of the Cohere Solution, the Software or other materials provided by us hereunder, or sharing or granting access in any of the foregoing to any third party for any purpose.”

— Cohere Terms of Use, https://cohere.com/terms-of-use, last updated September 7, 2022, read 22 December 2026.

**all users, trial key included**

> “authorize, permit, enable, induce or encourage any third party to do any of the above.”

— Cohere Terms of Use, https://cohere.com/terms-of-use, last updated September 7, 2022, read 22 December 2026.

**models through a third-party marketplace**

> “Customer further acknowledges and agrees that End Users are not permitted to access or use any Services or Cohere Products other than indirectly through the Customer Application, and only Development Users are permitted to have direct access to or use of the Services or Cohere Products (e.g., only Development Users may have direct access to the Channel Partner APIs).”

— Cohere Channel Partner Marketplace Terms of Service, https://cohere.com/channel-partner-marketplace-tos, last updated July 22, 2026, read 22 December 2026.
## F. Automation
Allows:
> “The Usage Policy sets out universal requirements that apply to all users of the Cohere Services, and specific additional requirements that apply to users who create, operate, or make available any applications that integrate, access, interface with, or otherwise leverage Cohere Services, including automations, agents, or other solutions developed using North or other Cohere Services, whether for internal use or redistribution (each, a *“Customer Application”*).”
> — Cohere Usage Policy (published at docs.cohere.com/docs/usage-policy), https://github.com/cohere-ai/cohere-developer-experience/blob/main/fern/pages/responsible-use/responsible-use/usage-guidelines.mdx; updated 12/09/2026; read 22 December 2026.

Limits:
> “Misuse of AI Agents. Use the Cohere Services to operate AI agents (including models, harnesses, or other components thereof) or automated systems: (1) in a manner or for a purpose that conceals an agent’s actions, objectives, or automated nature where disclosure is required or take action to evade detection or safeguards; (2) to delegate to, or coordinate with, other systems or persons to carry out actions that would be prohibited if performed directly by a person; (3) to use the Cohere Services to autonomously interact with systems or services in a manner that violates the terms of services or acceptable use policies of those systems or services; or (4) to take consequential or irreversible actions through connected accounts, tools, or services, including entering into binding legal commitments or executing destructive operations in production environments without appropriate authorization, human oversight, review, and confirmation mechanisms.”
> — Cohere Usage Policy (published at docs.cohere.com/docs/usage-policy), https://github.com/cohere-ai/cohere-developer-experience/blob/main/fern/pages/responsible-use/responsible-use/usage-guidelines.mdx; updated 12/09/2026; read 22 December 2026.

> “Any activities that aim to (1) circumvent, disable or otherwise interfere with security, safety or technical features or protocols; (2) exploit a vulnerability; or (3) otherwise intentionally bypass restrictions, of the Cohere Services, including through jailbreaking, prompt injection attacks, or automation to circumvent bans or usage limitations.”
> — Cohere Usage Policy (published at docs.cohere.com/docs/usage-policy), https://github.com/cohere-ai/cohere-developer-experience/blob/main/fern/pages/responsible-use/responsible-use/usage-guidelines.mdx; updated 12/09/2026; read 22 December 2026.


Contracts:
> ““Customer Application” means any application developed by Customer that integrates, accesses, interfaces with, or otherwise leverages Cohere Products, including automations, agents, or other solutions.”
> — Cohere Commercial SaaS Agreement, https://cohere.com/saas-agreement; last updated November 30, 2026; read 22 December 2026.

> “Unless otherwise set out in this Agreement, the number of calls Customer or Customer Application makes to the Cohere API during any given period may be limited, at Cohere’s sole discretion, based on various factors that include the manner in which Customer Application makes calls to the Cohere API and the anticipated volume of use associated with Customer Application.”
> — Cohere Commercial SaaS Agreement, https://cohere.com/saas-agreement; last updated November 30, 2026; read 22 December 2026.

> “run Maillist, Listserv, any form of auto-responder or “spam” on the Cohere Solution, or any processes that run or are activated while you are not logged into the Cohere Solution, or that otherwise interfere with the proper working of the Cohere Solution (including by placing an unreasonable load on the Cohere Solution’s infrastructure);”
> — Cohere Terms of Use, https://cohere.com/terms-of-use; last updated September 7, 2022; read 22 December 2026.

An item in the Terms of Use list "you will not".

## G. Output and subject matter (Usage Policy, all products, unless marked)
**Naming real people; public officials; politics and elections**
> “Misinformation. Creation or promotion of harmful misinformation and disinformation, including defamatory or libelous content, facilitating misleading or deceptive information regarding issues such as health, safety, government policies, laws, or political campaigns or politicians; or deterring people from participating in or otherwise attempting to disrupt democratic processes, including misrepresenting voting processes or qualifications and discouraging voting.”
> — Cohere Usage Policy (published at docs.cohere.com/docs/usage-policy), https://github.com/cohere-ai/cohere-developer-experience/blob/main/fern/pages/responsible-use/responsible-use/usage-guidelines.mdx; updated 12/09/2026; read 22 December 2026.

> “Use of the Cohere Services to (1) generate inauthentic content representing real persons, places, entities, events, or objects that could falsely appear as authentic or truthful (so-called “deep fakes”), including or as having been created by a human (e.g., fake reviews) in a manner that is harmful to persons, groups, or entities; (2) deploy subliminal or purposefully deceptive techniques to distort behaviour, exploit vulnerabilities such as age, socio-economic status, or disability or impair decision-making in a manner that is reasonably likely to cause significant harm.”
> — Cohere Usage Policy (published at docs.cohere.com/docs/usage-policy), https://github.com/cohere-ai/cohere-developer-experience/blob/main/fern/pages/responsible-use/responsible-use/usage-guidelines.mdx; updated 12/09/2026; read 22 December 2026.

**Surveillance, profiles of people, biometrics**
> “Compromising Privacy or Identity. Violation of a person’s privacy rights or applicable privacy regulations; unlawful access to or tracking of a person’s physical location, profiling or surveillance (including predictive systems assessing risk of a person committing a criminal offence based on personal characteristics), social scoring, real-time identification of a person or inference of emotions or protected characteristics of a person such as race or political opinions based on biometric data (including facial recognition), or untargeted scraping of facial images to create or expand a facial recognition database.”
> — Cohere Usage Policy (published at docs.cohere.com/docs/usage-policy), https://github.com/cohere-ai/cohere-developer-experience/blob/main/fern/pages/responsible-use/responsible-use/usage-guidelines.mdx; updated 12/09/2026; read 22 December 2026.

**Decisions that affect people; legal matters**
> “The Cohere Services are not intended or designed for (i) uses or Customer Applications where an error, interruption, defect, or failure of the Cohere Services could result in death, serious physical or psychological harm, or physical or environmental damage; (ii) automated decisions about individuals in domains that materially affect an individual’s rights, safety, or access to essential services and benefits (e.g. in employment, education, healthcare, migration, housing, law enforcement, legal, financial, or insurance products or services) without meaningful human review of any Output (collectively “High Risk Use”).”
> — Cohere Usage Policy (published at docs.cohere.com/docs/usage-policy), https://github.com/cohere-ai/cohere-developer-experience/blob/main/fern/pages/responsible-use/responsible-use/usage-guidelines.mdx; updated 12/09/2026; read 22 December 2026.

> “Your use of the Cohere Services for High Risk Use is prohibited if you do not comply with the foregoing.”
> — Cohere Usage Policy (published at docs.cohere.com/docs/usage-policy), https://github.com/cohere-ai/cohere-developer-experience/blob/main/fern/pages/responsible-use/responsible-use/usage-guidelines.mdx; updated 12/09/2026; read 22 December 2026.

> “Your use of the Cohere Services and your Customer Applications for High Risk Use is at your own risk, and you are solely responsible for (i) ensuring the safety of people, property, and the environment are not reduced below an acceptable level in accordance with applicable law and industry standards in the event of an error, interruption, defect, or failure of the Cohere Services; (ii) disclosing to the individual or consumer that you are using AI to produce the decision or recommendation and ensuring that any human review and disclosure are appropriate and comply with applicable law, and (iii) ensuring that any High Risk Use complies with applicable laws.”
> — Cohere Usage Policy (published at docs.cohere.com/docs/usage-policy), https://github.com/cohere-ai/cohere-developer-experience/blob/main/fern/pages/responsible-use/responsible-use/usage-guidelines.mdx; updated 12/09/2026; read 22 December 2026.

> “We do not recommend using the Command R models on their own for decisions that could have a significant impact on individuals, including those related to access to financial services, employment, and housing.”
> — Cohere: Command R and R+ Model Card (responsible use), https://github.com/cohere-ai/cohere-developer-experience/blob/main/fern/pages/responsible-use/responsible-use.mdx; updated October 31, 2024; read 22 December 2026.

**Exemption for research**
> “Cohere encourages responsible security and safety research. Limited exceptions to our Usage Policy are possible for research purposes if specifically authorized by us or permitted in accordance with our Responsible Disclosure Policy applicable to security research.”
> — Cohere Usage Policy (published at docs.cohere.com/docs/usage-policy), https://github.com/cohere-ai/cohere-developer-experience/blob/main/fern/pages/responsible-use/responsible-use/usage-guidelines.mdx; updated 12/09/2026; read 22 December 2026.

**Discourse and news (Command R model card)**
> “Astroturfing: Generated text used to provide the illusion of discourse or expression of opinion by members of the public, on social media or any other channel.”
> — Cohere: Command R and R+ Model Card (responsible use), https://github.com/cohere-ai/cohere-developer-experience/blob/main/fern/pages/responsible-use/responsible-use.mdx; updated October 31, 2024; read 22 December 2026.

> “Generation of misinformation and other harmful content: The generation of news or other articles which manipulate public opinion, or any content which aims to incite hate or mischaracterize a group of people.”
> — Cohere: Command R and R+ Model Card (responsible use), https://github.com/cohere-ai/cohere-developer-experience/blob/main/fern/pages/responsible-use/responsible-use.mdx; updated October 31, 2024; read 22 December 2026.

**Open-weight models (Cohere Labs policy)**
> “Sensitive information: collecting, disclosing, or inferring health, demographic, or other sensitive personal or private information about individuals without lawful authority or obtaining all rights and consents required by applicable laws.”
> — Cohere Labs Acceptable Use Policy, https://github.com/cohere-ai/cohere-developer-experience/blob/main/fern/pages/cohere-labs/cohere-labs-acceptable-use-policy.mdx; updated May 14, 2024; read 22 December 2026.

**Terms of Use (items in the list "you will not")**
> “use the Cohere Solution to generate political propaganda;”
> — Cohere Terms of Use, https://cohere.com/terms-of-use; last updated September 7, 2022; read 22 December 2026.

> “(iv) is libelous, slanderous, defamatory, bullying, harassing, abusive, threatening, vulgar, obscene, or offensive, or that contains pornography, nudity, or graphic or gratuitous violence, or that promotes violence, racism, discrimination, bigotry, hatred, or physical harm of any kind against any group or individual;”
> — Cohere Terms of Use, https://cohere.com/terms-of-use; last updated September 7, 2022; read 22 December 2026.

> “(ix) contains information about an identifiable individual, other than as required by Cohere: (A) to provide support services as further set out in the applicable Subscription Agreement; or (B) as part of its onboarding process as further set out in Section 2 (User Account);”
> — Cohere Terms of Use, https://cohere.com/terms-of-use; last updated September 7, 2022; read 22 December 2026.

The last two are among the kinds of "data, information, pictures, videos, audio or other materials or content" the item says are not to be sent, stored or published on the Cohere Solution.

> “use the Cohere Solution or Content to stalk, harass or harm another individual;”
> — Cohere Terms of Use, https://cohere.com/terms-of-use; last updated September 7, 2022; read 22 December 2026.

**SaaS Agreement**
> “(i) access or use the Services or Cohere Products, or develop any Customer Application in a manner or for a purpose that: (i) violates or is contrary to the Documentation, including the Usage Policy; (ii) infringes, violates or misappropriates any third party’s Intellectual Property Rights or rights of publicity, personality or privacy, including by processing any Customer Data that infringes, violates or misappropriates any such rights or for which Customer does not have all necessary consents and licenses; (iii) adversely affects the reputation or goodwill of Cohere or any of its trademarks, or the relationships between Cohere and its customers and licensors; or (iv) otherwise violates any applicable law;”
> — Cohere Commercial SaaS Agreement, https://cohere.com/saas-agreement; last updated November 30, 2026; read 22 December 2026.

> “Customer represents and warrants to Cohere that Customer has provided all notices and disclosures, obtained all applicable third party consents and permissions, and otherwise has all authority, in each case, as required by applicable laws to enable Cohere to exercise its rights and perform its obligations under the Agreement.”
> — Cohere Commercial SaaS Agreement, https://cohere.com/saas-agreement; last updated November 30, 2026; read 22 December 2026.

> “Subject to Section 9.1, Customer may include Sensitive Data in the Personal Information that is Processed; provided that, where Customer uses the Cohere API SaaS Services or any other Products or Services hosted by or on behalf of Cohere, Customer shall not include Protected Health Information as defined in HIPAA in Personal Information Processed through such Products or Services.”
> — Cohere Data Processing Addendum, https://cohere.com/dpa; last updated November 30, 2026; read 22 December 2026.

Covers sensitive data and health information in material sent to the hosted service.

Public records, journalism as a use, public-interest work, advocacy and lobbying by those words: not addressed in: SaaS Agreement, Terms of Use, Usage Policy, Cohere Labs Acceptable Use Policy.

**all products**

> “Illegal Activities. Any illegal activity, or other violation of applicable law, including providing instructions that assist or enable criminal activity, facilitating illegal activities or intentionally generating Outputs that may infringe, violate, or misappropriate the intellectual property rights or other rights of a third party.”

— Cohere Usage Policy, https://docs.cohere.com/docs/usage-policy, updated 12/09/2026, read 22 December 2026.

**all products**

> “(2) generate or propagate spam or carry out phishing or social engineering campaigns;”

— Cohere Usage Policy, https://docs.cohere.com/docs/usage-policy, updated 12/09/2026, read 22 December 2026.

**API account**

> “Cohere’s Usage Guidelines and customer agreements contain details about prohibited use cases, like social scoring, inciting violence or harm, and misinformation or other political manipulation.”

— Cohere: Command R and R+ Model Card (responsible use), https://github.com/cohere-ai/cohere-developer-experience/blob/main/fern/pages/responsible-use/responsible-use.mdx, updated October 31, 2024, read 22 December 2026.
## H. Data
**API**
> “The models are hosted on Cohere infrastructure and available on our public SaaS platform (which provides an API data opt-out), which is fully managed by Cohere.”
> — Cohere: Deployment Options, https://github.com/cohere-ai/cohere-developer-experience/blob/main/fern/pages/v2/deployment-options/deployment-options-overview.mdx; no effective date shown; read 22 December 2026.

> “When you’re using Cohere models via our Platform, we segment your data using logical segmentation. When using Cohere models via a private or cloud deployment from one of our partners, your data is not shared with Cohere.”
> — Cohere FAQ, https://github.com/cohere-ai/cohere-developer-experience/blob/main/fern/pages/get-started/frequently-asked-questions.mdx; no effective date shown; read 22 December 2026.

**Zero-retention offer (Model Vault)**
> “Zero Data Retention is on by default, so prompts and responses are not retained.”
> — Cohere: Model Vault overview, https://github.com/cohere-ai/cohere-developer-experience/blob/main/fern/pages/model-vault/overview.mdx; no effective date shown; read 22 December 2026.

> “Every model in the vault runs in that region, and your prompts and responses are processed there.”
> — Cohere: Model Vault regions, https://github.com/cohere-ai/cohere-developer-experience/blob/main/fern/pages/model-vault/regions.mdx; no effective date shown; read 22 December 2026.

**Training (Model Vault Encrypted)**
> “Your prompts and responses are decrypted only inside the TEE and Cohere never has access to them, so there is no plaintext that could be used to train, fine-tune, or improve any model.”
> — Cohere: Model Vault Encrypted FAQ, https://github.com/cohere-ai/cohere-developer-experience/blob/main/fern/pages/model-vault/encrypted/faq.mdx; no effective date shown; read 22 December 2026.

**Training and opt-out: paid API account**
> “CUSTOMER GRANTS TO COHERE A NONEXCLUSIVE, WORLDWIDE, ROYALTY-FREE, IRREVOCABLE, SUBLICENSABLE, AND FULLY PAID-UP RIGHT TO ACCESS, COLLECT, USE, PROCESS, STORE, DISCLOSE AND TRANSMIT CUSTOMER DATA (I) TO EXERCISE ITS RIGHTS AND PERFORM ITS OBLIGATIONS UNDER THIS AGREEMENT, INCLUDING ENSURING CUSTOMER IS COMPLYING WITH THE TERMS OF THIS AGREEMENT AND PROVIDING THE COHERE PRODUCTS AND SERVICES AND (II) TO IMPROVE AND ENHANCE THE SERVICES, COHERE PRODUCTS AND COHERE’S OTHER OFFERINGS. FOR THE AVOIDANCE OF DOUBT, AND NOTWITHSTANDING THE FOREGOING LICENSE RIGHTS, COHERE SHALL NOT TRAIN COHERE MODELS ON CUSTOMER INPUTS OR CUSTOMER OUTPUTS (I) PROCESSED VIA MODEL VAULT; (II) WHERE ZDR IS ENABLED ON THE COHERE API SAAS SERVICES FOR CUSTOMER’S ACCOUNT; (III) WHERE CUSTOMER HAS EXERCISED THE OPTION TO OPT-OUT FROM SUCH TRAINING IN ACCORDANCE WITH ANY CORRESPONDING FUNCTIONALITY AVAILABLE IN THE COHERE API SAAS SERVICES; OR (IV) ROUTED THROUGH AN AI MODEL ROUTING PLATFORM, OTHER THAN TO A TRAINING MODEL UNDER SECTION 12(F)(VIII) (TRAINING) (AND CLAUSE II ABOVE DOES NOT APPLY TO SUCH CUSTOMER DATA).”
> — Cohere Commercial SaaS Agreement, https://cohere.com/saas-agreement; last updated November 30, 2026; read 22 December 2026.

> “You can opt out from your prompts and generations being used to train Cohere models in your dashboard settings at any time.”
> — Cohere Enterprise Data Commitments, https://cohere.com/enterprise-data-commitments; last update December 5, 2025; read 22 December 2026.

> “We filter and strip common types of personal information from prompts and generations before they are made available for possible use in training for Cohere models (if you are opted in).”
> — Cohere Enterprise Data Commitments, https://cohere.com/enterprise-data-commitments; last update December 5, 2025; read 22 December 2026.

**Training: trial key**
> “For Trial Users and Researchers (i.e. users interacting with Cohere Products on research-specific platforms like Hugging Face, Cohere Labs grantee users, or users demoing Cohere Products under a free trial account), we collect content you submit to the Cohere Products, and outputs generated by the Cohere Products. We may use this input and output data to conduct research and development. This includes analyzing usage trends and using inputs/outputs to improve the performance and safety of Cohere Products.”
> — Cohere Privacy Policy, https://cohere.com/privacy; last updated May 1, 2026; read 22 December 2026.

> “This should not include personal information. Please do not submit personal information in inputs to the Cohere Products when accessing them on a research platform or as a Trial User.”
> — Cohere Privacy Policy, https://cohere.com/privacy; last updated May 1, 2026; read 22 December 2026.

> “YOU GRANT US A NONEXCLUSIVE, WORLDWIDE, ROYALTY-FREE, IRREVOCABLE, SUBLICENSABLE, AND FULLY PAID-UP RIGHT TO ACCESS, COLLECT, USE, PROCESS, STORE, DISCLOSE AND TRANSMIT ANY DATA, INFORMATION, CONTENT, RECORDS OR FILES (“CONTENT”) THAT YOU LOAD, SUBMIT, TRANSMIT TO OR ENTER INTO THE COHERE SOLUTION, OR THAT YOU OTHERWISE TRANSMIT TO COHERE IN CONNECTION WITH THESE TERMS OF USE (“CUSTOMER DATA”) TO: (I) PROVIDE THE COHERE SOLUTION; (II) EXERCISE ITS RIGHTS AND PERFORM ITS OBLIGATIONS UNDER THESE TERMS OF USE, INCLUDING ENSURING YOU ARE COMPLYING WITH THESE TERMS OF USE, THE RESPONSIBLE USE GUIDELINES AND ANY OTHER RESPONSIBLE USE GUIDELINES WE PROVIDE TO YOU OR ARE POSTED ON THE COHERE WEBSITE; AND (III) IMPROVE AND ENHANCE THE COHERE SOLUTION AND OUR OTHER OFFERINfGS AND BENCHMARK THE FOREGOING, INCLUDING BY SHARING API DATA AND FINETUNING DATA WITH THIRD PARTIES WHO MAY USE THE FINETUNING DATA AND API DATA TO PROVIDE SERVICES TO COHERE AND FOR OTHER PURPOSES PERMITTED UNDER THEIR TERMS AND CONDITIONS.”
> — Cohere Terms of Use, https://cohere.com/terms-of-use; last updated September 7, 2022; read 22 December 2026.

**Retention**
> “We automatically delete logged prompts and generations after 30 days, unless we need it to comply with a legal requirement or customer contract, or unless your usage is flagged as potentially violating our terms, including our Usage Policy (e.g. abuse or misuse of our services). Data you allow us to use for training purposes may be retained separately in accordance with our agreement with you.”
> — Cohere Enterprise Data Commitments, https://cohere.com/enterprise-data-commitments; last update December 5, 2025; read 22 December 2026.

> “Retention of inputs and outputs on the Platform is generally 30 days for Enterprise Users. For Trial Users and Researchers, the Platform is not intended to process personal information. If personal information is inadvertently included in an input, deletion can be requested by emailing privacy@cohere.com as set out below.”
> — Cohere Privacy Policy, https://cohere.com/privacy; last updated May 1, 2026; read 22 December 2026.

**Zero retention**
> “Zero data retention (ZDR) means we do not log any prompts or generations. When ZDR is enabled, we cannot monitor for misuse/abuse of our services in the same way. Because of this, we only allow ZDR for enterprise customers who can make additional commitments about their usage of the Cohere Services. ZDR does not affect usage data, which Cohere still receives. Contact support@cohere.com to make a ZDR request with a copy to your sales representative, if you have one.”
> — Cohere Enterprise Data Commitments, https://cohere.com/enterprise-data-commitments; last update December 5, 2025; read 22 December 2026.

> “ZDR means Cohere cannot monitor for misuse/abuse of the Cohere API SaaS Services in the same way, which could result in failure or inability to detect patterns of use that violate the Agreement, including the Usage Policy. Customer must respond to requests from Cohere, to assess or confirm Customer’s compliance with the terms of this Agreement within ten business days of a written request. Cohere may limit, suspend or terminate Customer’s access to ZDR for non-compliance with any of the terms in this Agreement, including the Usage Policy, without advance notice but only to the extent reasonably necessary under the circumstances.”
> — Cohere Commercial SaaS Agreement, https://cohere.com/saas-agreement; last updated November 30, 2026; read 22 December 2026.

**Who can read it**
> “If we detect possible misuse of our SaaS Platform, our safety and security teams may review user prompts, generations, and logs to enforce our customer agreements, including our Usage Policy, and secure our services from misuse.”
> — Cohere Enterprise Data Commitments, https://cohere.com/enterprise-data-commitments; last update December 5, 2025; read 22 December 2026.

> “Access to logs containing prompts and generations is limited to authorized employees and service providers bound by confidentiality and security controls that require access for engineering support, legal compliance, and safety and security monitoring. You can view a list of sub-processors by visiting Cohere’s Trust Center.”
> — Cohere Enterprise Data Commitments, https://cohere.com/enterprise-data-commitments; last update December 5, 2025; read 22 December 2026.

**Location and transfers**
> “Examples of countries we transfer personal information to include, but are not limited to, Canada, the United States, and the United Kingdom. As a result, in certain circumstances, other foreign governments, courts, law enforcement agencies, or regulatory agencies may be entitled to access the personal information collected and held by Cohere, its affiliates, partners, and service providers.”
> — Cohere Privacy Policy, https://cohere.com/privacy; last updated May 1, 2026; read 22 December 2026.

> “Our cloud infrastructure provided by GCP in the United States, for instance, is protected under the EU-US Data Privacy Framework, including its UK extension.”
> — Cohere Privacy Policy, https://cohere.com/privacy; last updated May 1, 2026; read 22 December 2026.

**Sub-processors**
> “Customer acknowledges and agrees that Cohere will use sub-processors listed in Cohere’s Trust Center (https://trustcenter.cohere.com/subprocessors), as updated in accordance with Section 6.2, to provide the Products and Services, including the Processing activities set out in Schedule 1.”
> — Cohere Data Processing Addendum, https://cohere.com/dpa; last updated November 30, 2026; read 22 December 2026.

> “Prior to appointing any new sub-processor in addition to or in lieu of those listed in Cohere’s Trust Center (https://trustcenter.cohere.com/), Cohere shall provide reasonable notice to Customer, whereupon Customer shall have twenty (20) days to object to such appointment based on reasonable privacy and security concerns by providing written notice of the objection and concern(s) to Cohere.”
> — Cohere Data Processing Addendum, https://cohere.com/dpa; last updated November 30, 2026; read 22 December 2026.

The list itself, on trustcenter.cohere.com, was not read (see L).

**Governing law**
> “This Agreement and any action related thereto will be governed by and construed in accordance with the laws of the Province of Ontario and the federal laws of Canada applicable therein, without regard to conflicts of law principles. The Parties will initiate any lawsuits in connection with this Agreement in Toronto, Ontario, Canada, and irrevocably attorn to the exclusive personal jurisdiction and venue of the courts sitting therein.”
> — Cohere Commercial SaaS Agreement, https://cohere.com/saas-agreement; last updated November 30, 2026; read 22 December 2026.

> “Except as restricted by applicable law, these Terms of Use will be governed by the laws of the Province of Ontario and the federal laws of Canada applicable therein (without giving effect to any principles of conflicts of law), and such laws apply to your access to or use of the Cohere Solution notwithstanding your physical location.”
> — Cohere Terms of Use, https://cohere.com/terms-of-use; last updated September 7, 2022; read 22 December 2026.

**API account reached through an AI model routing platform**

> “Customer represents and warrants that it has provided all notices and obtained all consents, rights and licences required under applicable law (including from its End Users) for that use, and Customer will not submit Personal Information or third-party confidential information to a Training Model unless Customer has the right to provide it for that use.”

— Cohere Commercial SaaS Agreement, https://cohere.com/saas-agreement, last updated November 30, 2026, read 22 December 2026.

**API account**

> ““Usage Data” means information and other data related to how End Users, Customer, or Customer Applications interact with the Cohere API SaaS Services or the Cohere Products, including frequency and duration of usage, specific features or functions accessed, user preferences, errors, bugs, and failures, performance of the Cohere Products or Cohere API SaaS Services but excluding Customer Inputs, Customer Outputs, and information or data that can identify or reveal the identity of an individual End User.”

— Cohere Commercial SaaS Agreement, https://cohere.com/saas-agreement, last updated November 30, 2026, read 22 December 2026.

**trial key**

> “YOU FURTHER ACKNOWLEDGE THAT ANY THIRD PARTY TERMS AND CONDITIONS MAY NOT HAVE THE SAME OR SIMILAR COMMITMENTS OR PROTECTIONS AS THOSE CONTAINED IN THESE TERMS OF USE AND ANY FINETUNING DATA OR API DATA SHARED BY COHERE WITH THIRD PARTIES WILL BE ACCESSED, USED, AND OTHERWISE HANDLED BY SUCH THIRD PARTIES IN ACCORDANCE WITH THEIR TERMS AND CONDITIONS, WHICH MAY PERMIT SUCH THIRD PARTY TO USE FINETUNING DATA OR API DATA FOR ITS OWN PURPOSES.”

— Cohere Terms of Use, https://cohere.com/terms-of-use, last updated September 7, 2022, read 22 December 2026.

**API account**

> “These trial and research environments are not intended for the processing of personal information. However, as a further safeguard, Cohere takes steps to de-identify input and output data prior to any use for research and development purposes. If you need to include personal information in inputs to Cohere Products, consider moving to an enterprise tier and entering into a commercial agreement and DPA with Cohere.”

— Cohere Privacy Policy, https://cohere.com/privacy, last updated May 1, 2026, read 22 December 2026.

**paid API account**

> “For Enterprise Users: Enterprise Users can control how we train on their data and can request a DPA if personal information will be processed in the course of using Cohere Products.”

— Cohere Privacy Policy, https://cohere.com/privacy, last updated May 1, 2026, read 22 December 2026.

**all users**

> “Legal and Compliance Obligations: We and our service providers may disclose your personal information in response to a search warrant, court order, or other legally valid inquiry or order. We may also disclose information to government authorities or other organizations for the purposes of investigating a breach of an agreement or contravention of law; detecting, suppressing, or preventing fraud; establishing, exercising, or defending legal claims; or investigating or preventing actual or suspected loss or harm to persons or property.”

— Cohere Privacy Policy, https://cohere.com/privacy, last updated May 1, 2026, read 22 December 2026.

**API account**

> “We log and monitor the use of our SaaS Platform for compliance with our customer agreements, Usage Policy, and for security risks to our services.”

— Cohere Enterprise Data Commitments, https://cohere.com/enterprise-data-commitments, last update December 5, 2025, read 22 December 2026.

**API account**

> “Deleting your account does not delete prompts or generations, which are deleted automatically after 30 days unless exceptions apply.”

— Cohere Enterprise Data Commitments, https://cohere.com/enterprise-data-commitments, last update December 5, 2025, read 22 December 2026.

**API account**

> “Contact privacy@cohere.com if you are a SaaS Platform customer and need a Data Processing Addendum.”

— Cohere Enterprise Data Commitments, https://cohere.com/enterprise-data-commitments, last update December 5, 2025, read 22 December 2026.

**private deployment, third-party cloud platform**

> “In third-party cloud AI/ML platforms and private deployment solutions, Cohere does not receive any customer inputs (prompts) or outputs (generations).”

— Cohere Enterprise Data Commitments, https://cohere.com/enterprise-data-commitments, last update December 5, 2025, read 22 December 2026.

**all users who allow training**

> “Where a user has given Cohere permission to use inputs and outputs for model training, we take steps to de-identify and strip personal information that may appear in inputs or outputs prior to use in model training.”

— Cohere Model Training Privacy Notice, https://cohere.com/model-training-privacy-notice, undated page, read 22 December 2026.

**API account**

> “Cohere shall Process Personal Information in accordance with Customer’s Instructions unless required to do otherwise by applicable law, in which case Cohere will inform Customer as set out in Section 2.3.”

— Cohere Data Processing Addendum, https://cohere.com/dpa, last updated November 30, 2026, read 22 December 2026.

**API account**

> “Cohere will limit access to Personal Information only to those authorized employees, officers, directors, advisors, consultants, representatives or agents (i) who need access for the purposes set out in this DPA; (ii) are subject to statutory or contractual confidentiality obligations; and (iii) have received commercially reasonable privacy and security training appropriate to the nature of their Processing of Personal Information and the requirements of applicable Privacy Laws.”

— Cohere Data Processing Addendum, https://cohere.com/dpa, last updated November 30, 2026, read 22 December 2026.

**API account**

> “Upon the termination or expiration of the Agreement, Cohere shall securely dispose of (or, at Customer’s written request within 30 days of termination or expiration, return) Personal Information in Cohere’s control or possession, except to the extent Cohere is required to retain Personal Information to comply with its legal and regulatory obligations or applicable law or as otherwise necessary in the context of any disputes or litigation.”

— Cohere Data Processing Addendum, https://cohere.com/dpa, last updated November 30, 2026, read 22 December 2026.

**API account (US privacy laws)**

> “not Sell or Share the Personal Information or otherwise make Personal Information available to any third party for monetary or other valuable consideration; […] not disclose Personal Information with any third party, without the written approval of the Customer; […] not retain, use or disclose Personal Information outside the direct business relationship between the parties and for purposes other than as specified in this DPA or the Agreement, unless otherwise permitted by US Privacy Laws; and”

— Cohere Data Processing Addendum, https://cohere.com/dpa, last updated November 30, 2026, read 22 December 2026.

**API account**

> “Cohere, a Canadian entity not located in a Third Country, is the entity Processing Personal Information transferred by Customers (including Personal Information originating in the EEA, UK, and Switzerland).”

— Cohere Data Processing Addendum, https://cohere.com/dpa, last updated November 30, 2026, read 22 December 2026.
## I. Registration or approval
**Approval of sensitive uses**
> “You will be asked if your usage of Cohere API involves any of the sensitive use cases outlined in our usage guidelines. Following your acknowledgment of our terms, you will be able to generate and use a production key immediately. However, if you indicate your usage involves a sensitive use case, your production key may be rate limited the same as a trial key until our safety team reaches out and manually approves your use case. Reviews on sensitive use cases will take no longer than 72 business hours.”
> — Cohere: Going Live, https://github.com/cohere-ai/cohere-developer-experience/blob/main/fern/pages/going-to-production/going-live.mdx; updated May 23, 2024; read 22 December 2026.

**Evaluation keys**
> “They are granted by Cohere. To request one, contact sales@cohere.com.”
> — Cohere: Different Types of API Keys and Rate Limits, https://github.com/cohere-ai/cohere-developer-experience/blob/main/fern/pages/going-to-production/rate-limits.mdx; front matter updated Jun 5, 2024; read 22 December 2026.

**Written consent**
> “Customer acknowledges that such API Keys are Cohere’s Confidential Information and will not share Customer’s API Keys with any third party without Cohere’s prior written consent.”
> — Cohere Commercial SaaS Agreement, https://cohere.com/saas-agreement; last updated November 30, 2026; read 22 December 2026.

**Zero retention by request**
> “Because of this, we only allow ZDR for enterprise customers who can make additional commitments about their usage of the Cohere Services.”
> — Cohere Enterprise Data Commitments, https://cohere.com/enterprise-data-commitments; last update December 5, 2025; read 22 December 2026.

Technical registration (client id): not addressed in: SaaS Agreement, Terms of Use, Going Live, API Keys and Rate Limits, FAQ.

**API account**

> “Please visit your API Keys > Dashboard, where the process should take less than three minutes and will generate a production key that you can use to serve Cohere APIs in production.”

— Cohere FAQ, https://github.com/cohere-ai/cohere-developer-experience/blob/main/fern/pages/get-started/frequently-asked-questions.mdx, undated page, read 22 December 2026.

**trial key, research users**

> “If you are conducting a research project that involves personal information, contact Cohere at safety@cohere.com before initiating your project.”

— Cohere Privacy Policy, https://cohere.com/privacy, last updated May 1, 2026, read 22 December 2026.
## J. Enforcement
> “If you have violated this Usage Policy or are otherwise misusing or abusing Cohere Services, we are entitled to take steps to restrict, suspend, or terminate your access to the Cohere Services.”
> — Cohere Usage Policy (published at docs.cohere.com/docs/usage-policy), https://github.com/cohere-ai/cohere-developer-experience/blob/main/fern/pages/responsible-use/responsible-use/usage-guidelines.mdx; updated 12/09/2026; read 22 December 2026.

> “Each of these malicious use cases violates our Usage Guidelines and Terms of Use, and Cohere reserves the right to restrict API access at any time.”
> — Cohere: Command R and R+ Model Card (responsible use), https://github.com/cohere-ai/cohere-developer-experience/blob/main/fern/pages/responsible-use/responsible-use.mdx; updated October 31, 2024; read 22 December 2026.

Notice of changes:
> “We may update this Usage Policy from time to time by posting an updated version on our website.”
> — Cohere Usage Policy (published at docs.cohere.com/docs/usage-policy), https://github.com/cohere-ai/cohere-developer-experience/blob/main/fern/pages/responsible-use/responsible-use/usage-guidelines.mdx; updated 12/09/2026; read 22 December 2026.

**SaaS Agreement**
> “Cohere may from time to time and in its discretion: (i) suspend any Person’s (including Customer’s) access to or use of the Cohere API SaaS Services: (A) for scheduled or emergency maintenance; (B) if Customer is delinquent in its payment of any Fees; (C) if Cohere believes in good faith that Customer or any End User has violated any provision of this Agreement; (D) to address any emergency safety or security concerns; or (E) if required to do so by a regulatory body or as a result of a change in applicable law;”
> — Cohere Commercial SaaS Agreement, https://cohere.com/saas-agreement; last updated November 30, 2026; read 22 December 2026.

> “Either Party may terminate this Agreement at any time upon written notice (which Customer may complete via the Website), except that Customer may not terminate the associated Order Form or Subscription under this Section during an ongoing Order Form Term or Subscription Term.”
> — Cohere Commercial SaaS Agreement, https://cohere.com/saas-agreement; last updated November 30, 2026; read 22 December 2026.

> “Either Party may terminate this Agreement, in whole or in part, if the other Party commits a material breach of this Agreement and such breach is incurable or the breaching Party fails within 30 days after receipt of notice of such breach to correct such material breach.”
> — Cohere Commercial SaaS Agreement, https://cohere.com/saas-agreement; last updated November 30, 2026; read 22 December 2026.

> “(ii) Cohere may terminate this Agreement, in whole or in part, effective immediately upon delivery of notice of termination to Customer if: (A) Customer breaches Section 1(c) (Use Restrictions) of this Agreement;”
> — Cohere Commercial SaaS Agreement, https://cohere.com/saas-agreement; last updated November 30, 2026; read 22 December 2026.

> “Customer acknowledges and agrees that Cohere may, at its sole discretion, monitor Customer’s use of the Cohere API and that Customer will not block or otherwise interfere with Cohere’s monitoring.”
> — Cohere Commercial SaaS Agreement, https://cohere.com/saas-agreement; last updated November 30, 2026; read 22 December 2026.

> “COHERE MAY UNILATERALLY AMEND THIS AGREEMENT, IN WHOLE OR IN PART (EACH, AN “AMENDMENT”), BY GIVING CUSTOMER PRIOR NOTICE OF SUCH AMENDMENT OR POSTING NOTICE OF SUCH AMENDMENT ON THE WEBSITE.”
> — Cohere Commercial SaaS Agreement, https://cohere.com/saas-agreement; last updated November 30, 2026; read 22 December 2026.

**Terms of Use**
> “At any time, Cohere may: (i) suspend or terminate your rights to access or use the Cohere Solution, or (ii) terminate these Terms of Use, in Cohere’s sole discretion, for any reason, including if Cohere in good faith believes that you have used the Cohere Solution in violation of these Terms of Use, the Responsible Use Guidelines or any other responsible use guidelines we provide to you or are posted on the Cohere Website, or have engaged in fraudulent activity.”
> — Cohere Terms of Use, https://cohere.com/terms-of-use; last updated September 7, 2022; read 22 December 2026.

> “We reserve the right to disable any User ID issued to you at any time in our sole discretion.”
> — Cohere Terms of Use, https://cohere.com/terms-of-use; last updated September 7, 2022; read 22 December 2026.

Notice before suspension: no notice is stated in the suspension clauses quoted (SaaS Agreement 1(d), Terms of Use 1 and 22).

## K. Openings
**Free tier**
> “Upon registration, every Cohere user receives a free, rate-limited trial key to use with our endpoints.”
> — Cohere: Going Live, https://github.com/cohere-ai/cohere-developer-experience/blob/main/fern/pages/going-to-production/going-live.mdx; updated May 23, 2024; read 22 December 2026.

> “Please contact sales@cohere.com if you intend to use those models in production.</Warning> <Note>Trial keys (and prod keys on newer Chat model variants) are limited to 1,000 API calls a month.</Note>”
> — Cohere: Different Types of API Keys and Rate Limits, https://github.com/cohere-ai/cohere-developer-experience/blob/main/fern/pages/going-to-production/rate-limits.mdx; front matter updated Jun 5, 2024; read 22 December 2026.

**Free evaluation keys**
> “Evaluation keys are free and have the same rate limits as production keys.”
> — Cohere: Different Types of API Keys and Rate Limits, https://github.com/cohere-ai/cohere-developer-experience/blob/main/fern/pages/going-to-production/rate-limits.mdx; front matter updated Jun 5, 2024; read 22 December 2026.

**Open-weight model**
> “It is the first model in Cohere's North family of code agent models, released under the Apache 2.0 license.”
> — Cohere: North Mini Code, https://github.com/cohere-ai/cohere-developer-experience/blob/main/fern/pages/models/north/north-mini-code-1.0.mdx; created June 3, 2026; read 22 December 2026.

**Free trial key: limit on use**
> “However, trial keys are rate limited and are not permitted to be used for production or commercial purposes.”
> — Cohere Pricing, https://cohere.com/pricing; undated page; read 22 December 2026.

**Research and civic grants**
> “Cohere Labs’ Catalyst Grants enable academic partners, civic and public impact organizations to access Cohere's models through the Cohere API.”
> — Cohere Labs Catalyst Grants, https://cohere.com/research/grants; undated page; read 22 December 2026.

> “At this time, Catalyst Grant applications are not being accepted. If you'd like to receive an email when the program is accepting new applications, please fill in the form below.”
> — Cohere Labs Catalyst Grants, https://cohere.com/research/grants; undated page; read 22 December 2026.

**Open Science Community**
> “Cohere Labs advances AI through transparent research, open-weights models, and powering a global community of 5,000+ researchers who are pushing boundaries and shaping the future of AI.”
> — Cohere Labs Open Science Community, https://cohere.com/research/open-science; undated page; read 22 December 2026.

> “Status: Open Next deadline: Applications are reviewed on a weekly basis”
> — Cohere Labs Open Science Community, https://cohere.com/research/open-science; undated page; read 22 December 2026.

**Partner programme**
> “The Cohere Partner Program is designed for established organizations ready to bring Cohere's enterprise AI solutions to market.”
> — Cohere Partner Program, https://cohere.com/partners; undated page; read 22 December 2026.

**Free credits (Model Vault)**
> “If Customer uses up any free credits provided by Cohere for Model Vault and has not added valid payment details, Cohere may pause Customer's vaults and models.”
> — Cohere Commercial SaaS Agreement, https://cohere.com/saas-agreement; last updated November 30, 2026; read 22 December 2026.

Nonprofit discount and open-source programme: not addressed in: Pricing, Catalyst Grants, Open Science Community, Partner Program, SaaS Agreement.

## L. Documents not read, and why

- https://trustcenter.cohere.com (Trust Center, sub-processor list, Responsible Disclosure Policy): blocked by our network settings.
- Client License Agreement and Channel Partner Marketplace Terms of Service: opened, first sections read; they govern products obtained through a resale partner or a third-party marketplace, not the accounts covered here.
- Data statement, Service Level Objectives and model cards other than Command R / R+: not read.
- Read in full: SaaS Agreement, Terms of Use, Privacy Policy, Enterprise Data Commitments, Data Processing Addendum, Pricing, Catalyst Grants, Partner Program, Usage Policy, Cohere Labs Acceptable Use Policy, Going Live, API Keys and Rate Limits, How Does Pricing Work. Read in part: Model Training Privacy Notice (to "Your Rights and Choices"), Open Science Community, FAQ (keys, limits, legal and privacy parts), Command R model card, Model Vault overview, regions, Encrypted FAQ. Searched by keyword: Deployment Options, Integrations, North Mini Code, CLI Auth.
