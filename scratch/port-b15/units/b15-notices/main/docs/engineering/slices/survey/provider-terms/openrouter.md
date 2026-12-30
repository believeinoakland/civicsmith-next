# OpenRouter

Kinds of account covered: individual account and organizational account, on the Free, Standard, Business and Enterprise plans. Every account is an API account. Prepaid credits are used in place of a flat subscription; Enterprise is by contract.

## A. Governing documents

- OpenRouter Terms of Service, <https://openrouter.ai/terms>, last updated August 31, 2026, read 22 December 2026.
- OpenRouter Privacy Policy, <https://openrouter.ai/privacy>, last updated December 2, 2026, read 22 December 2026.
- OpenRouter pricing, <https://openrouter.ai/pricing>, no effective date shown, read 22 December 2026.
- Docs, API Authentication, <https://openrouter.ai/docs/api_reference/authentication>, no date shown, read 22 December 2026.
- Docs, OAuth PKCE, <https://openrouter.ai/docs/guides/overview/auth/oauth>, no date shown, read 22 December 2026.
- Docs, Security settings, <https://openrouter.ai/docs/guides/overview/auth/security-settings>, no date shown, read 22 December 2026.
- Docs, Roles and Permissions, <https://openrouter.ai/docs/guides/overview/auth/roles-and-permissions>, no date shown, read 22 December 2026.
- Docs, Capping Shared Agent Keys, <https://openrouter.ai/docs/guides/best-practices/capping-shared-agent-keys>, no date shown, read 22 December 2026.
- Docs, Limits, <https://openrouter.ai/docs/api_reference/limits>, no date shown, read 22 December 2026.
- Docs, Data Collection, <https://openrouter.ai/docs/guides/privacy/data-collection>, no date shown, read 22 December 2026.
- Docs, Provider Logging, <https://openrouter.ai/docs/guides/privacy/provider-logging>, no date shown, read 22 December 2026.
- Docs, Zero Data Retention, <https://openrouter.ai/docs/guides/features/zdr>, no date shown, read 22 December 2026.
- Docs, Bring your own subscription, <https://openrouter.ai/docs/cookbook/coding-agents/bring-your-own-subscription>, no date shown, read 22 December 2026.
- OpenRouter Data Processing Agreement, <https://openrouter.ai/data-processing-agreement>, last updated December 2, 2026, effective January 10, 2027, read 22 December 2026.
- OpenRouter for Startups Terms & Conditions, <https://openrouter.ai/startup-program-terms>, last updated August 22, 2026, read 22 December 2026.
- Stealth Program End User License Agreement, <https://openrouter.ai/terms/stealth>, updated September 14, 2026, read 22 December 2026.
- OpenRouter Business, <https://openrouter.ai/business>, undated page, read 22 December 2026.
- OpenRouter Enterprise, <https://openrouter.ai/enterprise>, undated page, read 22 December 2026.
- OpenRouter Startup Program, <https://openrouter.ai/startups>, no date shown, read 22 December 2026.

> "OpenRouter operates a large language model aggregator where users may use the Site to access third-party application programming interfaces ("APIs") to use a variety of generative artificial intelligence models listed on the Site ("Models")."
> — OpenRouter Terms of Service, §1, <https://openrouter.ai/terms>, last updated August 31, 2026, read 22 December 2026.

> "By accessing or using any Model through the Service, you agree, and will ensure that your Authorized Users and customers agree, to comply with the applicable terms for each Model ("Model Terms"), a list of which is provided here."
> — OpenRouter Terms of Service, §5, <https://openrouter.ai/terms>, last updated August 31, 2026, read 22 December 2026.

> "If you are part of and represent an organization in entering into these Terms or use the Service for commercial, for-profit purposes, please read the OpenRouter Data Processing Agreement ("DPA") relating to our processing of your Personal Data (as defined in the DPA). The DPA is incorporated by reference into, and made a part of, these Terms."
> — OpenRouter Terms of Service, §10, <https://openrouter.ai/terms>, last updated August 31, 2026, read 22 December 2026.

Covers all accounts: the provider's own terms, each model's terms in addition, and a data agreement for organizations and commercial use.

> "This Data Processing Agreement, including its Schedules (the "DPA"), forms a part of the Terms of Service or other written or electronic agreement (the "Agreement") between OpenRouter, Inc. ("OpenRouter") and the individual or entity that accepts or otherwise agrees to the Agreement."
> — OpenRouter Data Processing Agreement, <https://openrouter.ai/data-processing-agreement>, last updated December 2, 2026, effective January 10, 2027, read 22 December 2026.

> "The DPA applies to your organization through the Terms of Service. Read it, or request a signed copy."
> — OpenRouter Business, <https://openrouter.ai/business>, undated page, read 22 December 2026.

Covers how the data agreement applies. The text read states an effective date of January 10, 2027.

**all accounts**

> “As between yourself and OpenRouter, these Terms govern the parties' rights and obligations with respect to the Service. The applicable Model Terms govern your, your Authorized Users', and your customers' access to and use of the applicable Model to the extent required by the applicable Model Provider. OpenRouter does not modify, waive, or limit any Model Terms unless expressly stated in writing.”

— OpenRouter Terms of Service, https://openrouter.ai/terms, last updated August 31, 2026, read 22 December 2026.
## B. Credential

**All accounts**

> "`sk-or-v1-` followed by 64 lowercase hexadecimal characters"
> — Docs, API Authentication, <https://openrouter.ai/docs/api_reference/authentication>, no date shown, read 22 December 2026.

> "Right after you create a key, the dashboard lets you copy the full key once. Copy it then and store it somewhere safe, such as a password manager."
> — Docs, API Authentication, <https://openrouter.ai/docs/api_reference/authentication>, no date shown, read 22 December 2026.

> "[Management keys](https://openrouter.ai/docs/guides/overview/auth/management-api-keys) use the same format."
> — Docs, API Authentication, <https://openrouter.ai/docs/api_reference/authentication>, no date shown, read 22 December 2026.

> "We recommend setting a credit limit on every key. A key with no limit lets a leaked key or a runaway agent spend your entire balance, including any auto top-ups. If you need a key without a limit, keep it out of client-side code and rotate it promptly if you suspect it has been [exposed](#if-your-key-has-been-exposed)."
> — Docs, API Authentication, <https://openrouter.ai/docs/api_reference/authentication>, no date shown, read 22 December 2026.

> "You are responsible for maintaining the confidentiality and security of all API keys, tokens, passwords, and other credentials used to access the Service ("API Credentials"). You are responsible for all activity and charges under its account or API Credentials, whether or not authorized by you, except to the extent caused directly by OpenRouter's breach of these Terms."
> — OpenRouter Terms of Service, §3, <https://openrouter.ai/terms>, last updated August 31, 2026, read 22 December 2026.

> "**Never expires**: keys that stay valid until someone removes them."
> — Docs, Security settings, <https://openrouter.ai/docs/guides/overview/auth/security-settings>, no date shown, read 22 December 2026.

> "**Enforce a maximum key lifetime**: set a maximum API key lifetime in [privacy settings](https://openrouter.ai/settings/privacy)."
> — Docs, Security settings, <https://openrouter.ai/docs/guides/overview/auth/security-settings>, no date shown, read 22 December 2026.

Covers the key's form, storage, responsibility and life. A sign that the key shows the plan: not addressed in the API Authentication page.

> "Use OAuth to let your users bring their own OpenRouter API key to your app. Each user signs in to OpenRouter and authorizes your app, and your app receives an API key tied to their account. Their requests are billed to their own OpenRouter credits, so you don't pay for their inference or manage keys on their behalf."
> — Docs, OAuth PKCE, <https://openrouter.ai/docs/guides/overview/auth/oauth>, no date shown, read 22 December 2026.

Covers a key made by a sign-in inside another party's app.

**Business and Enterprise**

> "Valid for at most 15 minutes."
> — Docs, API Authentication, <https://openrouter.ai/docs/api_reference/authentication>, no date shown, read 22 December 2026.

Covers an access token exchanged from the customer's own identity provider (workload identity federation, listed on the pricing page for Business and Enterprise).

**Organizational accounts**

> "Agents, CI jobs, and other service accounts usually run on an API key that no individual person owns. In an organization, an admin creates such a key as a **workspace-owned key**"
> — Docs, Capping Shared Agent Keys, <https://openrouter.ai/docs/guides/best-practices/capping-shared-agent-keys>, no date shown, read 22 December 2026.

Covers keys that belong to an organization and not to a person.

**all accounts, key made by a sign-in in an application**

> “It is a secret that can spend the user's credits until they revoke it. Store it encrypted in a server-side database, or in the OS keychain on desktop and mobile. Never persist it in browser-side storage such as `localStorage`, `sessionStorage`, IndexedDB, or cookies readable by JavaScript: any script running on your origin can read them. Keep it out of URLs and logs.”

— Docs, OAuth PKCE, https://openrouter.ai/docs/guides/overview/auth/oauth.md, undated page, read 22 December 2026.

**all accounts**

> “You must protect your API keys and never commit them to public repositories.”

— Docs, API Authentication, https://openrouter.ai/docs/api_reference/authentication, undated page, read 22 December 2026.

**all accounts**

> “API keys on OpenRouter are more powerful than keys used directly for model APIs. They allow users to set credit limits for apps, and they can be used in OAuth flows.”

— Docs, API Authentication, https://openrouter.ai/docs/api_reference/authentication, undated page, read 22 December 2026.

**all accounts**

> “You agree to promptly notify OpenRouter of any actual or suspected compromise or unauthorized use of API Credentials. OpenRouter may suspend, revoke, or limit API Credentials or account access if OpenRouter reasonably believes doing so is necessary to protect the Service, you, OpenRouter, or any third party.”

— OpenRouter Terms of Service, https://openrouter.ai/terms, last updated August 31, 2026, read 22 December 2026.

**all accounts**

> “The IP allowlist restricts which IP addresses can use your account’s API keys for inference requests and for other API requests, both reads and writes, such as credits, activity, generations, generation feedback, analytics, file uploads, and batch submissions.”

— Docs, Security settings, https://openrouter.ai/docs/guides/overview/auth/security-settings, undated page, read 22 December 2026.
## C. Use through other software

**All accounts**

> "This allows you to use `curl` […] directly with OpenRouter."
> — Docs, API Authentication, <https://openrouter.ai/docs/api_reference/authentication>, no date shown, read 22 December 2026.

> "OpenRouter or third parties may distribute products, services, tools, or software functionality that interoperate, integrate, or connect with the Service and your account, that you may access and use in conjunction with the Service (collectively, "Non-OpenRouter Services")."
> — OpenRouter Terms of Service, §10.3, <https://openrouter.ai/terms>, last updated August 31, 2026, read 22 December 2026.

> "The flow uses [Proof Key for Code Exchange (PKCE)](https://oauth.net/2/pkce/), so users connect in one click and your app never handles their OpenRouter password."
> — Docs, OAuth PKCE, <https://openrouter.ai/docs/guides/overview/auth/oauth>, no date shown, read 22 December 2026.

> "If your app runs where a localhost callback can't be reached (an SSH session, a remote dev box, a container), omit `callback_url` entirely:"
> — Docs, OAuth PKCE, <https://openrouter.ai/docs/guides/overview/auth/oauth>, no date shown, read 22 December 2026.

Covers third-party clients, apps that connect a user's account, and remote machines.

> "develop, support or use software, devices, scripts, robots or any other means or processes (such as crawlers, browser plugins, add-ons or any other automated technology) to scrape or copy any information on the Site or the Services;"
> — OpenRouter Terms of Service, §7, <https://openrouter.ai/terms>, last updated August 31, 2026, read 22 December 2026.

This is an item in a list of things the user agrees not to do; it covers scraping the site.

> "OpenRouter uses your subscription login for that request only and never stores or logs it."
> — Docs, Bring your own subscription, <https://openrouter.ai/docs/cookbook/coding-agents/bring-your-own-subscription>, no date shown, read 22 December 2026.

Covers a documented route in which a user's plan with another supplier is used while requests pass through this service.

## D. Who may use it

**All accounts**

> "You must be at least 18 years of age to use the Service."
> — OpenRouter Terms of Service, §2, <https://openrouter.ai/terms>, last updated August 31, 2026, read 22 December 2026.

> "create a false identity, misrepresent your identity, or create multiple accounts as a single user, for purposes of bypassing or circumventing use limits on the Site or Service or for any other reason;"
> — OpenRouter Terms of Service, §7, <https://openrouter.ai/terms>, last updated August 31, 2026, read 22 December 2026.

**Individual**

> "You are solely responsible for maintaining the confidentiality of your account and password, and you accept responsibility for all activities that occur under your account."
> — OpenRouter Terms of Service, §3, <https://openrouter.ai/terms>, last updated August 31, 2026, read 22 December 2026.

**Organizational**

> "An organizational account is managed by an administrative user ("Admin User") who can invite individuals from the Admin User's organization ("Authorized Users") to the organizational account."
> — OpenRouter Terms of Service, §3, <https://openrouter.ai/terms>, last updated August 31, 2026, read 22 December 2026.

> "Authorized Users may also create separate individual accounts to access the Service."
> — OpenRouter Terms of Service, §3, <https://openrouter.ai/terms>, last updated August 31, 2026, read 22 December 2026.

> "**Plan availability:** Organization Admin, Organization Member, and Workspace Member are available on all plans."
> — Docs, Roles and Permissions, <https://openrouter.ai/docs/guides/overview/auth/roles-and-permissions>, no date shown, read 22 December 2026.

Covers one account for each person, several people in one organization, and the plans on which an organization can be made.

**End users of an application**

> "You acknowledge that the Service enables you, your Authorized Users, and your customers (to the extent you incorporate the Service into your own products and services) access to Models provided by Model Providers."
> — OpenRouter Terms of Service, §5, <https://openrouter.ai/terms>, last updated August 31, 2026, read 22 December 2026.

Covers customers of a product. Volunteers or members of a group: not addressed in the Terms of Service.

> "You understand and acknowledge that certain Model Providers do not authorize users either (i) acting on behalf of certain entities or organizations, or (ii) who are located in certain countries or regions, to access their Models"
> — OpenRouter Terms of Service, §5.7, <https://openrouter.ai/terms>, last updated August 31, 2026, read 22 December 2026.

Covers limits set by model suppliers.

**Customers of a customer (Data Processing Agreement)**

> ""End Customer" means any client or customer of Customer or an Authorized Affiliate (including a reseller and its own clients or customers) that uses the Service through Customer's products or services, or on whose behalf Customer submits Personal Data to the Service."
> — OpenRouter Data Processing Agreement, <https://openrouter.ai/data-processing-agreement>, last updated December 2, 2026, effective January 10, 2027, read 22 December 2026.

**Stealth Models (free, time-limited)**

> "(i) access or use the Stealth Models on behalf of any third party, or grant access to the Stealth Models (including any related API key) to any third party; except as expressly permitted herein;"
> — OpenRouter Stealth Program End User License Agreement, <https://openrouter.ai/terms/stealth>, updated September 14, 2026, read 22 December 2026.

**organizational account**

> “If you are using the Service on behalf of an entity, organization, or company, you represent and warrant that you have the authority to bind that organization to these Terms and you agree to be bound by these Terms on behalf of that organization.”

— OpenRouter Terms of Service, https://openrouter.ai/terms, last updated August 31, 2026, read 22 December 2026.

**organizational account**

> “Workspace Member can create and manage their own API keys in the workspace, view workspace-wide request metadata in Activity and Logs, view the active workspace member list (with emails redacted), run existing on-demand classifiers, work with files, interns, presets, and skills, and create personal (“Only me”) saved Explore charts. They cannot create or edit classifier definitions, view or edit other members’ API keys, change workspace settings, or manage workspace members.”

— Docs, Roles and Permissions, https://openrouter.ai/docs/guides/overview/auth/roles-and-permissions, undated page, read 22 December 2026.

**all accounts**

> “You understand and acknowledge that certain Model Providers do not authorize users either (i) acting on behalf of certain entities or organizations, or (ii) who are located in certain countries or regions, to access their Models, as described in their Model Terms and documentation ("Restricted Models"), and that you may not access these Restricted Models through our Service. Model Providers may add or remove Models from their Restricted Models list at any time and with or without notice to you or OpenRouter. You agree not to, and will not allow your Authorized Users or customers to, (a) use the Service to access, or to use the Service in conjunction any other third-party tools to access, Restricted Models, including without limitation by using virtual private networks and proxies; or (b) circumvent safeguards or measures implemented by OpenRouter or Model Providers designed to restrict access to Restricted Models. Any breach of this Section 5.7 is considered a material breach subject to immediate suspension and/or termination of your access to the Service by OpenRouter.”

— OpenRouter Terms of Service, https://openrouter.ai/terms, last updated August 31, 2026, read 22 December 2026.
## E. Serving others

**All accounts** (§7 is a list of things the user agrees not to do)

> "access the Site or Service for purposes of reselling API access to Models or otherwise developing a competing service;"
> — OpenRouter Terms of Service, §7, <https://openrouter.ai/terms>, last updated August 31, 2026, read 22 December 2026.

> "sell or otherwise transfer the access granted under these Terms or any Materials (as defined in 12) or any right or ability to view, access, or use any Material; or"
> — OpenRouter Terms of Service, §7, <https://openrouter.ai/terms>, last updated August 31, 2026, read 22 December 2026.

> "You will require that all of your Authorized Users and customers access and use the Service and Models only in accordance with this Agreement, any documentation provided by OpenRouter on the Site and Service, and the applicable Model Terms."
> — OpenRouter Terms of Service, §5, <https://openrouter.ai/terms>, last updated August 31, 2026, read 22 December 2026.

> "You are solely responsible for selecting the Models you use, configuring your account settings, setting permissions and restrictions for your Authorized Users and your customers, and determining whether each Model and the applicable Model Terms are appropriate for your use case, including any regulated, high-risk, sensitive, or customer-facing use."
> — OpenRouter Terms of Service, §5, <https://openrouter.ai/terms>, last updated August 31, 2026, read 22 December 2026.

Covers resale, transfer, and products offered to customers.

**Data Processing Agreement: acting for others**

> "(ii) where Customer Processes such Personal Data as a Processor on behalf of one or more Customer Controllers, OpenRouter acts as Customer's sub-processor."
> — OpenRouter Data Processing Agreement, <https://openrouter.ai/data-processing-agreement>, last updated December 2, 2026, effective January 10, 2027, read 22 December 2026.

**Startup credits**

> "Credits are not transferable, may not be sold or exchanged, and may not be applied to prior balances unless OpenRouter states otherwise in writing."
> — OpenRouter for Startups Terms & Conditions, <https://openrouter.ai/startup-program-terms>, last updated August 22, 2026, read 22 December 2026.

## F. Automation

**All accounts**

> "Put a hard spend cap on workspace-owned API keys used by agents, CI jobs, and service accounts"
> — Docs, Capping Shared Agent Keys, <https://openrouter.ai/docs/guides/best-practices/capping-shared-agent-keys>, no date shown, read 22 December 2026.

> "such as crawlers, browser plugins, add-ons or any other automated technology) to scrape or copy any information on the Site or the Services;"
> — OpenRouter Terms of Service, §7, <https://openrouter.ai/terms>, last updated August 31, 2026, read 22 December 2026.

> "Making additional accounts or API keys will not affect your rate limits, as we govern capacity globally."
> — Docs, Limits, <https://openrouter.ai/docs/api_reference/limits>, no date shown, read 22 December 2026.

Covers agents and jobs, automated copying of the site, and rate limits. A limit on unattended inference: not addressed in the Terms of Service.

## G. Output and subject matter

**All accounts**

> "Your ownership rights in the Output are set forth in the Model Terms for each Model you use."
> — OpenRouter Terms of Service, §6.1, <https://openrouter.ai/terms>, last updated August 31, 2026, read 22 December 2026.

Covers ownership of output.

> "use the Service for any illegal purpose, in violation of any local, state, national, or international law or in violation of any applicable Model Terms;"
> — OpenRouter Terms of Service, §7, <https://openrouter.ai/terms>, last updated August 31, 2026, read 22 December 2026.

> "violate, or encourage others to violate, any right of a third party, including by infringing or misappropriating any third-party intellectual property right;"
> — OpenRouter Terms of Service, §7, <https://openrouter.ai/terms>, last updated August 31, 2026, read 22 December 2026.

> "perform any fraudulent activity including impersonating any person or entity, claiming a false affiliation, accessing any other Service account without permission, or falsifying your age or date of birth;"
> — OpenRouter Terms of Service, §7, <https://openrouter.ai/terms>, last updated August 31, 2026, read 22 December 2026.

> "(c) attempting to collect personal information about another user or third party without consent;"
> — OpenRouter Terms of Service, §7, <https://openrouter.ai/terms>, last updated August 31, 2026, read 22 December 2026.

These are items in the list of things the user agrees not to do. They cover unlawful use, third-party rights, impersonation and personal information.

> "(ii) slander, defame, libel, or invade the right of privacy, publicity or other property rights of any other person;"
> — OpenRouter Terms of Service, §6.6, <https://openrouter.ai/terms>, last updated August 31, 2026, read 22 December 2026.

This is part of a promise by the user that inputs do not do these things; it covers statements about real people in inputs.

> "YOU ARE SOLELY RESPONSIBLE FOR EVALUATING OUTPUTS, IMPLEMENTING APPROPRIATE HUMAN REVIEW AND SAFEGUARDS, AND DETERMINING WHETHER ANY MODEL, MODEL TERMS, INPUT, OUTPUT, OR USE CASE IS APPROPRIATE FOR YOUR BUSINESS, LEGAL, SECURITY, PRIVACY, AND COMPLIANCE REQUIREMENTS."
> — OpenRouter Terms of Service, §16, <https://openrouter.ai/terms>, last updated August 31, 2026, read 22 December 2026.

> "SUITABLE FOR A PARTICULAR PURPOSE, INCLUDING WITHOUT LIMITATION ANY REGULATED, HIGH-RISK, SAFETY-CRITICAL, LEGAL, MEDICAL, FINANCIAL, EMPLOYMENT, OR CUSTOMER-FACING USE."
> — OpenRouter Terms of Service, §16, <https://openrouter.ai/terms>, last updated August 31, 2026, read 22 December 2026.

The second is the end of a sentence in which the provider does not warrant that output will be so suited; it covers legal and employment uses.

> "OpenRouter allows Red Teaming only for legitimate research purposes and requires users interested in Red Teaming to first submit a written request."
> — OpenRouter Terms of Service, §8, <https://openrouter.ai/terms>, last updated August 31, 2026, read 22 December 2026.

Covers research that attacks models.

Public officials, public records, journalism, public-interest work, political or advocacy work, lobbying, surveillance and biometrics: not addressed in the Terms of Service. Each model's own terms apply as well and are not quoted here.

**Personal and sensitive data (Data Processing Agreement)**

> "Customer shall not submit, and shall not permit its Authorized Users or End Customers to submit, any Prohibited Data to the Service. "Prohibited Data" means (i) protected health information as defined under the Health Insurance Portability and Accountability Act of 1996 and its implementing regulations ("PHI"), unless Customer and OpenRouter have entered into a business associate agreement that is then in effect and covers such Processing (a "BAA"); (ii) genetic data and biometric data used to identify a natural person; (iii) full credit or debit card numbers and other payment card data; and (iv) account passwords, security codes and other credentials that would permit access to an account."
> — OpenRouter Data Processing Agreement, <https://openrouter.ai/data-processing-agreement>, last updated December 2, 2026, effective January 10, 2027, read 22 December 2026.

> "Customer may submit other Sensitive Data in API Payloads only if, for each applicable request: (a) Customer has enabled ZDR-only routing under Section 2(d)(ii), has not opted into prompt and/or chat logging, has disabled Temporary Output Storage, and has not enabled any web search feature, plugin or tool for such request; and (b) Customer has provided all notices, obtained all consents and established all legal bases required under Data Protection Laws for such Processing, including the transfer of such Sensitive Data to the AI Model Providers selected by Customer, its Authorized Users or its End Customers."
> — OpenRouter Data Processing Agreement, <https://openrouter.ai/data-processing-agreement>, last updated December 2, 2026, effective January 10, 2027, read 22 December 2026.

> ""Sensitive Data" means (a) social security number, tax file number, passport number, driver's license number, or similar identifier (or any portion thereof); (b) credit or debit card number (other than the truncated (last four digits) of a credit or debit card); (c) employment, financial, credit, genetic, biometric or health information; (d) racial, ethnic, political or religious affiliation, trade union membership, information about sexual life or sexual orientation, or criminal record; (e) account passwords; or (f) other information that falls within the definition of "special categories of data," "sensitive data" or "nonpublic personal information" under applicable Data Protection Laws or personal information as defined in applicable data breach notification laws."
> — OpenRouter Data Processing Agreement, <https://openrouter.ai/data-processing-agreement>, last updated December 2, 2026, effective January 10, 2027, read 22 December 2026.

**Biometrics (Privacy Policy)**

> "If you submit image, audio or video data containing the voice or image of another person to a Model that performs biometric processing, you are responsible for ensuring that you have obtained appropriate notice and consent from that individual as required by applicable law. You should not submit another person's voice or image data to a biometric processing feature without their informed consent."
> — OpenRouter Privacy Policy, <https://openrouter.ai/privacy>, last updated December 2, 2026, read 22 December 2026.

**Stealth Models**

> "(iii) submit or upload to the Stealth Models any information or data that is subject to safeguarding and/or limitations on distribution pursuant to applicable laws and/or regulations, including information that you know or reasonably should know is from or about children under the age of 13 or other age of online minority in the applicable jurisdiction or that includes health information, financial information, or other categories of sensitive information (including any information defined as sensitive, special category, or similar terms under applicable laws and/or regulations);"
> — OpenRouter Stealth Program End User License Agreement, <https://openrouter.ai/terms/stealth>, updated September 14, 2026, read 22 December 2026.

**all accounts**

> “BY USING THE SERVICE, YOU AGREE NOT TO: […] interfere with the operation of the Service or any user's enjoyment of the Service, including by: (a) uploading or otherwise disseminating any virus, adware, spyware, worm, or other malicious code; (b) making any unsolicited offer or advertisement to another user of the Service; (c) attempting to collect personal information about another user or third party without consent;”

— OpenRouter Terms of Service, https://openrouter.ai/terms, last updated August 31, 2026, read 22 December 2026.

**all accounts**

> “By providing Inputs, you affirm, represent, and warrant that: you are the creator and owner of the Inputs, or have the necessary licenses, rights, consents, and permissions to authorize OpenRouter to use, reproduce, and distribute your Inputs as necessary to exercise the licenses granted by you in this section, in the manner contemplated by OpenRouter, the Service, and these Terms; and your Inputs, and the use of your Inputs as contemplated by these Terms, does not and will not: (i) infringe, violate, or misappropriate any third-party right, including any copyright, trademark, patent, trade secret, moral right, privacy right, right of publicity, or any other intellectual property or proprietary right; (ii) slander, defame, libel, or invade the right of privacy, publicity or other property rights of any other person; or (iii) cause OpenRouter to violate any law or regulation.”

— OpenRouter Terms of Service, https://openrouter.ai/terms, last updated August 31, 2026, read 22 December 2026.

**all accounts**

> “BY USING THE SERVICE, YOU AGREE NOT TO: […] post, upload, or distribute any Input or other content that is unlawful, or is not in compliance with the Terms of Service for the Model or Provider you are using;”

— OpenRouter Terms of Service, https://openrouter.ai/terms, last updated August 31, 2026, read 22 December 2026.

**organizational and commercial accounts**

> “Customer shall have sole responsibility for the accuracy, quality, and legality of Personal Data and the means by which Customer acquired Personal Data.”

— OpenRouter Data Processing Agreement, https://openrouter.ai/data-processing-agreement, last updated December 2, 2026, effective January 10, 2027, read 22 December 2026.
## H. Data

**All accounts**

> "OpenRouter does not use your Inputs or Outputs for model training."
> — OpenRouter Privacy Policy, <https://openrouter.ai/privacy>, last updated December 2, 2026, read 22 December 2026.

> "Some Model Providers may use your Inputs and Outputs for model training or improvement."
> — OpenRouter Privacy Policy, <https://openrouter.ai/privacy>, last updated December 2, 2026, read 22 December 2026.

> "If you opt out of training in your account settings, OpenRouter will not route to providers that train."
> — Docs, Provider Logging, <https://openrouter.ai/docs/guides/privacy/provider-logging>, no date shown, read 22 December 2026.

> "There are separate settings for paid and free models."
> — Docs, Provider Logging, <https://openrouter.ai/docs/guides/privacy/provider-logging>, no date shown, read 22 December 2026.

> "OpenRouter does not store your prompts or responses, *unless* you opt in to one or both of the following, or content is flagged as potential CSAM:"
> — Docs, Data Collection, <https://openrouter.ai/docs/guides/privacy/data-collection>, no date shown, read 22 December 2026.

> "In exchange, you receive a 1% discount on all model usage. Off by default."
> — Docs, Data Collection, <https://openrouter.ai/docs/guides/privacy/data-collection>, no date shown, read 22 December 2026.

> "Anonymous Input Categorization: OpenRouter samples a small number of prompts for categorization to power our reporting and model ranking."
> — Docs, Data Collection, <https://openrouter.ai/docs/guides/privacy/data-collection>, no date shown, read 22 December 2026.

> "Zero Data Retention (ZDR) means no routine storage of prompts or responses after processing, apart from the CSAM exception described on this page."
> — Docs, Zero Data Retention, <https://openrouter.ai/docs/guides/features/zdr>, no date shown, read 22 December 2026.

> "You can enforce ZDR globally, per model group, per guardrail, or per request."
> — Docs, Zero Data Retention, <https://openrouter.ai/docs/guides/features/zdr>, no date shown, read 22 December 2026.

> "If you haven't chosen, self-serve accounts allow Safety Retention and enterprise accounts use ZDR only."
> — Docs, Zero Data Retention, <https://openrouter.ai/docs/guides/features/zdr>, no date shown, read 22 December 2026.

> "With Model Providers. When you use our Service, we transmit your Inputs to the Model Provider(s) you select."
> — OpenRouter Privacy Policy, <https://openrouter.ai/privacy>, last updated December 2, 2026, read 22 December 2026.

> "These Terms are governed by the laws of the State of New York without regard to conflict of law principles."
> — OpenRouter Terms of Service, §18, <https://openrouter.ai/terms>, last updated August 31, 2026, read 22 December 2026.

Covers training by this service and by model suppliers, storage, the optional data-for-discount setting, zero retention, sharing and governing law. "Safety Retention" is defined on the Zero Data Retention page as storage "only to detect, investigate, and prevent abuse".

**Organizational**

> "For organizations, org admins can view all logged data; members can view their own."
> — Docs, Data Collection, <https://openrouter.ai/docs/guides/privacy/data-collection>, no date shown, read 22 December 2026.

Covers who can read logs when logging is on.

**Business and Enterprise**

> "On the Business and Enterprise plans, OpenRouter supports in-region routing in the EU and US."
> — Docs, Provider Logging, <https://openrouter.ai/docs/guides/privacy/provider-logging>, no date shown, read 22 December 2026.

Covers location.

**Privacy Policy, read in full**

> "If you have a Data Processing Agreement with us, the terms of that agreement and our separate agreements with Model Providers govern how your data is handled by each Model Provider, including any restrictions on model training."
> — OpenRouter Privacy Policy, <https://openrouter.ai/privacy>, last updated December 2, 2026, read 22 December 2026.

> "Model Providers process your Inputs to generate Outputs and may, depending on their own terms and data practices, retain and use your Inputs and Outputs for their own purposes, such as model training and improvement. We contractually require Model Providers to comply with applicable data protection laws, but the Model Provider's own terms govern their independent use of your data to the extent permitted by our agreements."
> — OpenRouter Privacy Policy, <https://openrouter.ai/privacy>, last updated December 2, 2026, read 22 December 2026.

> "However, for purposes of de-bugging, we may re-identify your user ID with any stored Inputs."
> — OpenRouter Privacy Policy, <https://openrouter.ai/privacy>, last updated December 2, 2026, read 22 December 2026.

> "With your consent, we may disclose Inputs in aggregated, de-identified form, where those Inputs are disassociated from your user ID, in connection with a contractual relationship with corporate partners."
> — OpenRouter Privacy Policy, <https://openrouter.ai/privacy>, last updated December 2, 2026, read 22 December 2026.

> "We are subject to applicable laws on the retention of information and will retain your information for as long as is reasonably necessary to comply with our business and legal obligations and to meet regulatory and compliance requirements. When the personal data we have collected is no longer required by us, we and our service providers will perform the necessary procedures for destroying, deleting, erasing or converting it into an anonymous form as permitted or required by applicable laws."
> — OpenRouter Privacy Policy, <https://openrouter.ai/privacy>, last updated December 2, 2026, read 22 December 2026.

> "Uploaded Files are retained by us until you delete them or close your account, subject to the exceptions described below."
> — OpenRouter Privacy Policy, <https://openrouter.ai/privacy>, last updated December 2, 2026, read 22 December 2026.

> "our personnel do not access the content of Uploaded Files except as necessary to investigate a suspected violation of our Terms of Service, respond to legal process, or provide support at your request."
> — OpenRouter Privacy Policy, <https://openrouter.ai/privacy>, last updated December 2, 2026, read 22 December 2026.

**Data Processing Agreement, read in full**

> "Except where required by law or as necessary to address malicious use of the Service, and only if Customer has not opted into prompt and/or chat logging, OpenRouter will delete Inputs and Outputs promptly following generation of the relevant Output."
> — OpenRouter Data Processing Agreement, <https://openrouter.ai/data-processing-agreement>, last updated December 2, 2026, effective January 10, 2027, read 22 December 2026.

> "When ZDR-only routing is enabled by Customer, OpenRouter will not route Customer API requests to AI Model Providers that are not designated as ZDR-eligible in OpenRouter's provider registry. Inclusion on such a list reflects the AI Model Provider's published or represented policy of "no retention and no training" on zero-data-retention API payloads; it does not constitute OpenRouter's guarantee of AI Model Provider compliance."
> — OpenRouter Data Processing Agreement, <https://openrouter.ai/data-processing-agreement>, last updated December 2, 2026, effective January 10, 2027, read 22 December 2026.

> ""Temporary Output Storage Period" means a period of up to forty-eight (48) hours following generation of the applicable Output, or such shorter period as OpenRouter specifies in its then-current product documentation."
> — OpenRouter Data Processing Agreement, <https://openrouter.ai/data-processing-agreement>, last updated December 2, 2026, effective January 10, 2027, read 22 December 2026.

> "OpenRouter shall notify Customer by email to the email addresses associated with Customer's account at least thirty (30) days before authorizing that new Subprocessor to Process Personal Data in connection with the applicable Service."
> — OpenRouter Data Processing Agreement, <https://openrouter.ai/data-processing-agreement>, last updated December 2, 2026, effective January 10, 2027, read 22 December 2026.

> "The current list of authorized Subprocessors (other than AI Model Providers), including their processing activities and countries of location, is available at trust.openrouter.ai. AI Model Providers available through the Service, and the locations in which they Process API Payloads, are listed in OpenRouter's provider registry at openrouter.ai/providers."
> — OpenRouter Data Processing Agreement, <https://openrouter.ai/data-processing-agreement>, last updated December 2, 2026, effective January 10, 2027, read 22 December 2026.

> "Google Cloud Platform hosting in US regions; data at rest is region-restricted."
> — OpenRouter Data Processing Agreement, <https://openrouter.ai/data-processing-agreement>, last updated December 2, 2026, effective January 10, 2027, read 22 December 2026.

> "OpenRouter shall: (i) process those API Payloads only in the United States and will not intentionally transfer or permit access to those API Payloads from outside the United States, except to the extent required by applicable law or Customer's written instructions"
> — OpenRouter Data Processing Agreement, <https://openrouter.ai/data-processing-agreement>, last updated December 2, 2026, effective January 10, 2027, read 22 December 2026.

The last passage covers requests sent through the US API.

**Stealth Models**

> "(iii) if the Stealth Model listing indicates User Content will be used for Stealth Model Training, your User Content will be logged in full and retained by the Stealth Provider for Stealth Model Training. If you do not want your User Content to be provided to Stealth Providers for Stealth Model training, then you should refrain from accessing or using the Stealth Models."
> — OpenRouter Stealth Program End User License Agreement, <https://openrouter.ai/terms/stealth>, updated September 14, 2026, read 22 December 2026.

**all accounts**

> “By making any User Content available through the Service, you hereby grant to OpenRouter a non-exclusive, transferable, worldwide, royalty-free license, with the right to sublicense, to use, host, cache, store, reproduce, transmit, publicly display, publicly perform, publish, distribute and modify (for formatting purposes only), your User Content solely in connection with operating and providing the Service and, depending on the permission you grant for certain features, to provide to other users, individuals, and/or organizations.”

— OpenRouter Terms of Service, https://openrouter.ai/terms, last updated August 31, 2026, read 22 December 2026.

**all accounts**

> “If you have opted into prompt logging in your account settings, chat logging is also automatically enabled, and you grant OpenRouter a worldwide, perpetual, irrevocable, non-exclusive, royalty-free, fully paid right and license (with the right to sublicense) to host, store, transfer, display, perform, reproduce, modify for the purpose of formatting for display, adapt, translate, and prepare derivative works of, and distribute your User Content, in whole or in part, in any media formats and through any media channels now known or hereafter developed, for purposes of providing the Services to you and for our own commercial and business purposes.”

— OpenRouter Terms of Service, https://openrouter.ai/terms, last updated August 31, 2026, read 22 December 2026.

**all accounts**

> “OpenRouter uses a hosted model for categorizing Inputs, which does not store or log any Inputs provided to it. In using the Service, you grant to OpenRouter a worldwide, perpetual, irrevocable, non-exclusive, royalty-free, fully paid right and license (with the right to sublicense) to use, host, reproduce, and prepare derivative works of, your Inputs in anonymized form, solely for tracking and sharing user metrics on the Site, such as for example, on our Rankings Page, on an ongoing basis. Unless explicitly opted in to prompt logging, we do not store your Inputs after categorizing them and do not associate the categorized Inputs with any specific user or organizational accounts.”

— OpenRouter Terms of Service, https://openrouter.ai/terms, last updated August 31, 2026, read 22 December 2026.

**all accounts**

> “Some Models may store or train on your Inputs for improving their own large language models and may allow you to opt-out of model training, as described in their Model Terms. Where possible, OpenRouter has opted out of model training with the Models it uses.”

— OpenRouter Terms of Service, https://openrouter.ai/terms, last updated August 31, 2026, read 22 December 2026.

**all accounts**

> “Certain features of the Service, such as batch or other large-volume request processing, require OpenRouter to temporarily store your User Content in order to process, route, and fulfill your request, including where the volume or size of a request cannot be processed in memory. You grant OpenRouter a worldwide, non-exclusive, royalty-free, fully paid right and license to host, store, copy, and use your User Content solely for such processing purposes. OpenRouter does not access User Content stored under this Section 6.3(b) except as necessary to operate, secure, or troubleshoot the Service, or as required by law.”

— OpenRouter Terms of Service, https://openrouter.ai/terms, last updated August 31, 2026, read 22 December 2026.

**all accounts**

> “We use Uploaded Files solely to (a) fulfill the inference request(s) you submit, including transmitting the file to the Model Provider you select; (b) operate, maintain, and secure the Service, including automated screening for prohibited content such as child sexual abuse material (CSAM) and malware; and (c) comply with our legal obligations. We do not use the content of Uploaded Files to train our own models, for analytics unrelated to operating the Service, or for marketing purposes.”

— OpenRouter Privacy Policy, https://openrouter.ai/privacy, last updated December 2, 2026, read 22 December 2026.

**all accounts**

> “When your account is deleted, all associated personal data is deleted, unless we are required to maintain it for regulatory and compliance purposes or for a legal or business necessity.”

— OpenRouter Privacy Policy, https://openrouter.ai/privacy, last updated December 2, 2026, read 22 December 2026.

**all accounts**

> “Starting October 18, 2026, Google requires Safety Retention for Google models served through Vertex. With Safety Retention, Google doesn't retain prompts by default, but it may retain prompts that its safety classifiers flag, for up to 90 days, for abuse monitoring. Google doesn't use retained prompts for training. These endpoints don't meet a strict Zero Data Retention requirement.”

— Docs, Zero Data Retention, https://openrouter.ai/docs/guides/features/zdr.md, undated page, read 22 December 2026.

**all accounts**

> “It does not apply to [plugins](https://openrouter.ai/docs/guides/features/plugins.md) and tools you choose to enable, such as [web search](https://openrouter.ai/docs/guides/features/server-tools/web-search.md). These may be operated by third-party services with their own data retention policies. Review the data policies of any plugins or tools you enable if you have strict data retention requirements.”

— Docs, Zero Data Retention, https://openrouter.ai/docs/guides/features/zdr.md, undated page, read 22 December 2026.

**organizational and commercial accounts**

> “Customer represents and warrants that it will not submit, and will not permit its Authorized Users or End Customers to submit, any Personal Data of a data subject located in the European Union, European Economic Area, the United Kingdom, or Switzerland through the US API.”

— OpenRouter Data Processing Agreement, https://openrouter.ai/data-processing-agreement, last updated December 2, 2026, effective January 10, 2027, read 22 December 2026.

**organizational and commercial accounts**

> “OpenRouter may apply automated, real-time risk classification to Inputs and Outputs prior to deletion solely (a) to detect violations of this Agreement and (b) to categorize Inputs in anonymized form as described in Section 3.2.2 of the Agreement; such classification does not result in retention of API payload content beyond the deletion timeline.”

— OpenRouter Data Processing Agreement, https://openrouter.ai/data-processing-agreement, last updated December 2, 2026, effective January 10, 2027, read 22 December 2026.

**Stealth Models**

> “By accessing or using any Stealth Model, you represent and warrant that you have obtained all rights, permissions, consents, notices, and authorizations necessary to submit User Content to the Stealth Models and to permit OpenRouter and the applicable Stealth Provider to collect, use, disclose, retain, and process such User Content for the purposes described in this EULA, including Stealth Model training and improvement, where applicable.”

— OpenRouter Stealth Program End User License Agreement, https://openrouter.ai/terms/stealth, updated September 14, 2026, read 22 December 2026.
## I. Registration or approval

> "Localhost apps are assigned a fixed title matching the host and port (e.g. `localhost:3000`) but will not appear in the OpenRouter marketplace or rankings."
> — Docs, OAuth PKCE, <https://openrouter.ai/docs/guides/overview/auth/oauth>, no date shown, read 22 December 2026.

> "To start the PKCE flow, generate a random `code_verifier`, derive a `code_challenge` from it, and send your user to OpenRouter's `/auth` URL with a `callback_url` parameter pointing back to your site:"
> — Docs, OAuth PKCE, <https://openrouter.ai/docs/guides/overview/auth/oauth>, no date shown, read 22 December 2026.

Covers the sign-in route for outside apps. The OAuth page's steps use a callback address and code challenge; a client id is not addressed on that page.

> "OpenRouter will review each request and approve or deny in writing, often within five (5) business days."
> — OpenRouter Terms of Service, §8, <https://openrouter.ai/terms>, last updated August 31, 2026, read 22 December 2026.

Covers approval for red teaming.

> "You will promptly provide any information, certifications, notices, consents, or other materials reasonably requested by OpenRouter to confirm or support your compliance with applicable Model Terms."
> — OpenRouter Terms of Service, §5.9, <https://openrouter.ai/terms>, last updated August 31, 2026, read 22 December 2026.

Covers information on request.

## J. Enforcement

**All accounts**

> "If you violate any provision of these Terms, your permission from us to use the Service will terminate automatically, and any unused Credits will not be refunded."
> — OpenRouter Terms of Service, §9, <https://openrouter.ai/terms>, last updated August 31, 2026, read 22 December 2026.

> "In addition, OpenRouter may in its sole discretion terminate your user account on the Service or suspend or terminate your access to the Service at any time for any reason or no reason, with or without notice."
> — OpenRouter Terms of Service, §9, <https://openrouter.ai/terms>, last updated August 31, 2026, read 22 December 2026.

> "Except for OpenRouter's termination of your account for violation of these Terms, any Credits remaining in your account upon termination will be refunded to you through your original payment method within thirty (30) days of termination."
> — OpenRouter Terms of Service, §9, <https://openrouter.ai/terms>, last updated August 31, 2026, read 22 December 2026.

> "OpenRouter may suspend, restrict, disable, or terminate your, any of your Authorized User's, and your customers' access to any Model if we reasonably believe that you, one of your Authorized Users, or your customer(s) has violated, or may violate, any Model Terms, or if we are required or requested to do so by the applicable Model Provider."
> — OpenRouter Terms of Service, §5, <https://openrouter.ai/terms>, last updated August 31, 2026, read 22 December 2026.

> "While we will use commercially reasonable efforts to provide advance written notice to you of any suspension, restriction, disabling, or termination of your access to any Model, we cannot guarantee that we will be able to provide advance notice in all circumstances."
> — OpenRouter Terms of Service, §5, <https://openrouter.ai/terms>, last updated August 31, 2026, read 22 December 2026.

> "For any changes to these Terms that materially modifies your rights or obligations, we will provide you thirty (30) days advance notice via email or an in-product notification."
> — OpenRouter Terms of Service, §11, <https://openrouter.ai/terms>, last updated August 31, 2026, read 22 December 2026.

Covers termination, suspension of one model, refunds, and notice.

**Startup Program and Stealth Models**

> "Suspend, revoke, or adjust credits or discounts if a participant is ineligible, violates Program Terms, or engages in suspected abuse. Where feasible, OpenRouter may notify participants, but OpenRouter is not obligated to do so before taking protective action."
> — OpenRouter for Startups Terms & Conditions, <https://openrouter.ai/startup-program-terms>, last updated August 22, 2026, read 22 December 2026.

> "OpenRouter retains the right to terminate or suspend your access to Stealth Models in the event of any breach or suspected breach of the AUP by you, or upon request by a Stealth Provider."
> — OpenRouter Stealth Program End User License Agreement, <https://openrouter.ai/terms/stealth>, updated September 14, 2026, read 22 December 2026.

**Notice of changes: Privacy Policy and Data Processing Agreement**

> "We may modify this Privacy Policy at any time, without prior notice, and changes may apply to any personal data we hold about you, as well as any new personal data collected after the Privacy Policy is modified."
> — OpenRouter Privacy Policy, <https://openrouter.ai/privacy>, last updated December 2, 2026, read 22 December 2026.

> "If an update materially and adversely affects Customer's rights or OpenRouter's obligations, OpenRouter will notify Customer by email to the email addresses associated with Customer's account at least thirty (30) days before the update takes effect."
> — OpenRouter Data Processing Agreement, <https://openrouter.ai/data-processing-agreement>, last updated December 2, 2026, effective January 10, 2027, read 22 December 2026.

**all accounts**

> “OpenRouter may, however, at any time and without prior notice, screen, remove, edit, or block any Inputs that in our sole judgment violates these Terms or is otherwise objectionable or illegal.”

— OpenRouter Terms of Service, https://openrouter.ai/terms, last updated August 31, 2026, read 22 December 2026.
## K. Openings

> "| Less than 10 | 20 | 50 |"
> — Docs, Limits, <https://openrouter.ai/docs/api_reference/limits>, no date shown, read 22 December 2026.

> "| At least 10 | 20 | 1000 |"
> — Docs, Limits, <https://openrouter.ai/docs/api_reference/limits>, no date shown, read 22 December 2026.

These two rows are from the table of free-model limits headed "Credits purchased (all time)", "Requests per minute", "Requests per day".

> "Free 25+ free models"
> — OpenRouter pricing, <https://openrouter.ai/pricing>, no effective date shown, read 22 December 2026.

> "Eligible startups can receive up to $3,000 in universal inference credits, usable across 700+ models available on OpenRouter, along with 0% processing fees for 12 months (including both platform fees and BYOK fees)."
> — OpenRouter Startup Program, <https://openrouter.ai/startups>, no date shown, read 22 December 2026.

> "Pre-series B, venture-scalable startup"
> — OpenRouter Startup Program, <https://openrouter.ai/startups>, no date shown, read 22 December 2026.

Covers the free plan and the startup programme with one of its conditions. Nonprofit, open-source and research programmes: not addressed in the pricing page or the Startup Program page.

**Startup Program: conditions**

> "Program benefits may include credits in an amount up to $5,000 USD and/or waived platform fees for a period of up to twelve (12) months."
> — OpenRouter for Startups Terms & Conditions, <https://openrouter.ai/startup-program-terms>, last updated August 22, 2026, read 22 December 2026.

> "Pre-series B, venture-scalable startup Building an AI-native product full-time, not as a side project Referral from an approved OpenRouter partner Public company website Application submitted with professional email matching company’s domain Less than $500 in lifetime OpenRouter spend First-time recipient of OpenRouter startup credits"
> — OpenRouter Startup Program, <https://openrouter.ai/startups>, undated page, read 22 December 2026.

> "Yes. If approved, most credits expire 6 months after issuance."
> — OpenRouter Startup Program, <https://openrouter.ai/startups>, undated page, read 22 December 2026.

**Stealth Models: free of charge**

> "In consideration for the provision of your User Content to each Stealth Provider, access to the Stealth Models is provided to you free of charge."
> — OpenRouter Stealth Program End User License Agreement, <https://openrouter.ai/terms/stealth>, updated September 14, 2026, read 22 December 2026.

The page "AI for Progress" (<https://openrouter.ai/for-progress>), read in full, is a library of published studies; it describes no credits, grants or discounts. Nonprofit programmes: not addressed in: Startup Program page, Startup terms, Business and Enterprise pages.

## L. Documents not read, and why

- Read in full in this pass: Privacy Policy, Data Processing Agreement, Startup Terms & Conditions, Startup Program page, Stealth Program End User License Agreement, Business page. Read in part: Enterprise page, Limits, OAuth PKCE, API Authentication, Roles and Permissions and Zero Data Retention pages (beginnings and word search).
- Trust Center (https://trust.openrouter.ai), which holds the list of subprocessors: blocked by our network settings.
- Subscription Agreement for Enterprise customers: no public copy linked from the Terms of Service or the Enterprise page.
- Model Terms of each model supplier: not opened; the list is long and names other providers.
- The remaining documentation pages, and the FAQ beyond a search for free limits, training and keys: not read for this form.
