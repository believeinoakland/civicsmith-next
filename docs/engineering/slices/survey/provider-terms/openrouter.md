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
- OpenRouter Startup Program, <https://openrouter.ai/startups>, no date shown, read 22 December 2026.

> "OpenRouter operates a large language model aggregator where users may use the Site to access third-party application programming interfaces ("APIs") to use a variety of generative artificial intelligence models listed on the Site ("Models")."
> — OpenRouter Terms of Service, §1, <https://openrouter.ai/terms>, last updated August 31, 2026, read 22 December 2026.

> "By accessing or using any Model through the Service, you agree, and will ensure that your Authorized Users and customers agree, to comply with the applicable terms for each Model ("Model Terms"), a list of which is provided here."
> — OpenRouter Terms of Service, §5, <https://openrouter.ai/terms>, last updated August 31, 2026, read 22 December 2026.

> "If you are part of and represent an organization in entering into these Terms or use the Service for commercial, for-profit purposes, please read the OpenRouter Data Processing Agreement ("DPA") relating to our processing of your Personal Data (as defined in the DPA). The DPA is incorporated by reference into, and made a part of, these Terms."
> — OpenRouter Terms of Service, §10, <https://openrouter.ai/terms>, last updated August 31, 2026, read 22 December 2026.

Covers all accounts: the provider's own terms, each model's terms in addition, and a data agreement for organizations and commercial use.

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

## L. Documents not read, and why

- Read in part: Privacy Policy, Limits, OAuth PKCE, API Authentication, Roles and Permissions and Zero Data Retention pages (beginnings and word search).
- Data Processing Agreement: the address tried returned HTTP 404; the link was not followed further.
- Subscription Agreement for Enterprise customers and Startup Terms and Conditions: not opened.
- Stealth Program End User License Agreement: not opened.
- Model Terms of each model supplier: not opened; the list is long and names other providers.
- The remaining documentation pages, and the FAQ beyond a search for free limits, training and keys: not read for this form.
