# Meta (Muse Code plans; Meta Model API and Llama API)

Kinds of account covered: Muse Code subscription (individual, bought with a Meta Account); Meta Model API account, pay as you go, held through a Meta Account or a Managed Account (business and enterprise); the Llama 4 model weights under licence. The older Llama API address (llama.developer.meta.com) now sends the reader to dev.meta.ai, and its terms address to the Meta Model API Terms of Service; for the older service only the Python client README speaks here.

## A. Governing documents

- Meta Model API Terms of Service, <https://dev.meta.ai/legal/terms-of-service>, last updated December 2, 2026, read in full 22 December 2026.
- Meta Model API Acceptable Use Policy, <https://dev.meta.ai/legal/acceptable-use-policy>, last updated December 16, 2026, read in full 22 December 2026.
- Meta Model API Model Designation and Geographic Use Policy, <https://dev.meta.ai/legal/geographic-use-policy>, last updated December 17, 2026, read in full 22 December 2026.
- Meta Model API Data Commitments, <https://dev.meta.ai/legal/commitments>, undated page, read in full 22 December 2026.
- Meta Model API Sub-processor List, <https://dev.meta.ai/legal/subprocessors>, last updated 12/01/2026, read in full 22 December 2026.
- Meta Subscription Terms of Service, <https://www.facebook.com/legal/meta_subs_terms>, undated page, read in full 22 December 2026.
- Meta Global Processor Terms, General Terms and United States Terms, <https://www.facebook.com/legal/terms/Meta-Global-Processor-Terms> and <https://www.facebook.com/legal/terms/Meta-Global-Processor-Terms/USA>, last updated March 20, 2026, read in full 22 December 2026.
- Data Security Terms, <https://www.facebook.com/legal/terms/data_security_terms>, effective April 25, 2023, read in full 22 December 2026.
- Community Payments Terms, <https://www.facebook.com/payments_terms>, effective December 7, 2026, read in full 22 December 2026.
- Meta Privacy Policy, <https://www.facebook.com/privacy/policy/>, effective July 23, 2026, read as received 22 December 2026 (parts that open on a click were not in the text).
- Meta AIs Terms of Service, <https://www.facebook.com/legal/ai-terms>, effective May 13, 2026, read in full 22 December 2026.
- Meta Terms of Service, <https://www.facebook.com/terms.php>, effective January 1, 2025, read in full 22 December 2026.
- Meta Commercial Terms, <https://www.facebook.com/legal/commercial_terms>, effective March 6, 2024, read in full 22 December 2026.
- Meta AI developer help, answers on zero data retention, sharing an API key, managed accounts, warnings and enforcement, Contributor mode, countries, and Llama, <https://dev.meta.ai/help>, undated pages, read in full 22 December 2026.
- Muse Code docs, Subscriptions, <https://dev.meta.ai/docs/muse-code/subscriptions>, no date shown, read 22 December 2026.
- Muse Code docs, Authentication and billing, <https://dev.meta.ai/docs/muse-code/auth>, no date shown, read 22 December 2026.
- Muse Code docs, Overview, <https://dev.meta.ai/docs/muse-code>, no date shown, read 22 December 2026.
- Muse Code docs, Extending and automating, <https://dev.meta.ai/docs/muse-code/extending>, no date shown, read 22 December 2026.
- Meta Model API docs, Authentication, <https://dev.meta.ai/docs/authentication>, no date shown, read 22 December 2026.
- Meta Model API docs, Pricing and rate limits, <https://dev.meta.ai/docs/pricing-rate-limits>, no date shown, read 22 December 2026.
- Meta Model API docs, Coding agents, <https://dev.meta.ai/docs/coding-agents>, no date shown, read 22 December 2026.
- Meta Model API docs, Agent frameworks, <https://dev.meta.ai/docs/agent-frameworks>, no date shown, read 22 December 2026.
- Meta AI developer help index, <https://dev.meta.ai/help>, no date shown, read 22 December 2026.
- Muse Code SDK README, <https://github.com/meta-models/muse-code-sdk/blob/main/README.md>, no date shown (main branch), read 22 December 2026.
- Muse Code Developer Docs 1.5, front page, <https://meta-models.github.io/muse-code-sdk/1.5/>, version 1.5, read as the file in the project's gh-pages branch, read 22 December 2026.
- Muse Code Developer Docs 1.5, Quickstart, <https://meta-models.github.io/muse-code-sdk/1.5/guides/quickstart/>, version 1.5, read as the file in the project's gh-pages branch, read 22 December 2026.
- Muse Code Developer Docs 1.5, Editors over ACP, <https://meta-models.github.io/muse-code-sdk/1.5/guides/editors-acp/>, version 1.5, read as the file in the project's gh-pages branch, read 22 December 2026.
- Llama API Python client README, <https://github.com/meta-llama/llama-api-python/blob/main/README.md>, no date shown (main branch), read 22 December 2026.
- Llama 4 Community License Agreement, <https://github.com/meta-llama/llama-models/blob/main/models/llama4/LICENSE>, effective April 5, 2025, read 22 December 2026.
- Llama 4 Acceptable Use Policy, <https://github.com/meta-llama/llama-models/blob/main/models/llama4/USE_POLICY.md>, no effective date shown, read 22 December 2026.

**Muse Code subscription**

> "Your subscription is subject to the Meta Subscription Terms of Service(opens in new tab), and your use of Muse Code and the Meta Model API is governed by the Meta Model API Terms of Service and the Meta Model API Acceptable Use Policy."
> — Muse Code docs, Subscriptions, <https://dev.meta.ai/docs/muse-code/subscriptions>, no date shown, read 22 December 2026.

> "These Terms govern your access to and use of the Services and, to the extent of any conflict, prevail with respect to that access and use."
> — Meta Model API Terms of Service, §3.2, <https://dev.meta.ai/legal/terms-of-service>, last updated December 2, 2026, read 22 December 2026.

> "If your Meta Subscription includes access to an application programming interface (“API”), your access and use of the API are also governed by the Meta Model API Terms of Service and the Meta Model API Acceptable Use Policy."
> — Meta Subscription Terms of Service, <https://www.facebook.com/legal/meta_subs_terms>, undated page, read 22 December 2026.

Covers which terms govern API access that comes with a subscription.

> "These Terms supplement the Instagram Terms of Use, Meta Terms of Service and Community Standards, Community Payment Terms, Meta Commercial Terms, Meta AIs Terms of Service, Supplemental Meta Platforms Technologies Terms of Service, Supplemental Meta Platforms Technologies Privacy Policy, WhatsApp Terms of Service, WhatsApp Privacy Policy, Meta Privacy Policy, and all other incorporated terms and policies (collectively “Terms of Service”)."
> — Meta Subscription Terms of Service, <https://www.facebook.com/legal/meta_subs_terms>, undated page, read 22 December 2026.

Covers the other Meta terms that apply to a subscription.

**API account**

> "These Terms incorporate by reference the Supplemental Managed Accounts Terms, Meta Global Processor Terms (“MGPT”), Data Security Terms, and any other applicable written terms and policies provided by Meta that apply to your use of the Services, which, in each case, may be updated by Meta from time to time"
> — Meta Model API Terms of Service, §2, <https://dev.meta.ai/legal/terms-of-service>, last updated December 2, 2026, read 22 December 2026.

> "Your Managed Account is governed by the Supplemental Managed Accounts Terms and associated Privacy Disclosure. These Terms shall govern your use of the Services through your Meta Account, and with regard to the Services, shall supersede any other terms governing your Meta Account."
> — Meta Model API Terms of Service, <https://dev.meta.ai/legal/terms-of-service>, last updated December 2, 2026, read 22 December 2026.

Covers which terms govern each kind of login.

**Llama 4 weights**

> "However, your access to and use of any Meta Model through the Meta Model API (including any Outputs therefrom) is governed by these Terms, and no such separate license applies"
> — Meta Model API Terms of Service, §1, <https://dev.meta.ai/legal/terms-of-service>, last updated December 2, 2026, read 22 December 2026.

> "Conversely, these Terms do not apply to, limit, or terminate any rights you have to use Meta Models outside the Services (e.g., on a self-hosted basis) pursuant to a separate license."
> — Meta Model API Terms of Service, §1, <https://dev.meta.ai/legal/terms-of-service>, last updated December 2, 2026, read 22 December 2026.

Covers which document governs a hosted model and which governs downloaded weights.

## B. Credential

**Muse Code subscription**

> "The subscription applies to the Muse Code API key that is automatically connected in the Muse Code CLI onboarding process. This credential is for use with Muse Code only. Any additional API keys you create under your Meta Model API account will be billed through pay-as-you-go."
> — Muse Code docs, Subscriptions, <https://dev.meta.ai/docs/muse-code/subscriptions>, no date shown, read 22 December 2026.

> "That key or credential is for use only with the coding harness under your Coding Harness Subscription, is subject to the restrictions on Meta Model API keys in Section 3.1, and may not be used to access the Services outside the coding harness or to circumvent your subscription's usage limits or billing."
> — Meta Model API Terms of Service, §3.2, <https://dev.meta.ai/legal/terms-of-service>, last updated December 2, 2026, read 22 December 2026.

> "On first run it prompts you to choose how to authenticate: a browser sign-in or an API key. For scripts and CI, use an API key."
> — Muse Code docs, Authentication and billing, <https://dev.meta.ai/docs/muse-code/auth>, no date shown, read 22 December 2026.

> "Muse Code stores the credential for you and resumes where you stopped."
> — Muse Code docs, Authentication and billing, <https://dev.meta.ai/docs/muse-code/auth>, no date shown, read 22 December 2026.

> "An API key always takes priority over a browser sign-in. Muse Code uses META_API_KEY if set, then a stored key, and only then a stored browser session."
> — Muse Code docs, Authentication and billing, <https://dev.meta.ai/docs/muse-code/auth>, no date shown, read 22 December 2026.

Covers the two credentials and where the subscription's own credential may be used. How long a sign-in lasts: not addressed in the Authentication and billing page.

**API account**

> "API keys start with LLM_, followed by a numeric ID and the secret, separated by underscores:"
> — Meta Model API docs, Authentication, <https://dev.meta.ai/docs/authentication>, no date shown, read 22 December 2026.

> "You may not share, sell, or transfer your Meta Model API key with any third party without our prior written permission. Upon termination of your Account or right to use the Services, you must immediately delete all Meta Model API keys provided to you."
> — Meta Model API Terms of Service, §3.1, <https://dev.meta.ai/legal/terms-of-service>, last updated December 2, 2026, read 22 December 2026.

> "Use unique keys per application: create a separate key for each app or developer so you can revoke one without breaking the rest."
> — Meta Model API docs, Authentication, <https://dev.meta.ai/docs/authentication>, no date shown, read 22 December 2026.

> "Keep keys out of client code: mobile and browser code is visible to users. Proxy requests through a server you control."
> — Meta Model API docs, Authentication, <https://dev.meta.ai/docs/authentication>, no date shown, read 22 December 2026.

> "To rotate a key, create a new one, move your applications to it, and then delete the old key."
> — Meta Model API docs, Authentication, <https://dev.meta.ai/docs/authentication>, no date shown, read 22 December 2026.

> "Meta Managed Account (MMA) users, who sign up through Business & Enterprise on the Model API sign-in screen, must authenticate with an API key: MMA accounts can't use the browser sign-in flow."
> — Muse Code docs, Authentication and billing, <https://dev.meta.ai/docs/muse-code/auth>, no date shown, read 22 December 2026.

Covers the key's form, who may hold it, where it may be kept, and rotation by the user. A fixed key life: not addressed in the Authentication page.

**Llama 4 weights:** no credential is addressed in the licence.

> "No. API keys are scoped to your team and must not be shared with anyone outside of it, including contractors, partner organizations, or other teams within your company. Anyone outside your team who needs access should use their own Model API account and API keys."
> — Meta AI developer help, Can I share my API key?, <https://dev.meta.ai/help/api-keys/sharing-api-keys>, undated page, read 22 December 2026.

Covers who may hold an API key.

**API account**

> “Never commit keys to version control: load them from environment variables or a secrets manager, and add credential files to .gitignore. - Use environment variables or a key manager: centralize secrets so rotation stays simple and keys stay out of source files.”

— Meta Model API docs, Authentication, https://dev.meta.ai/docs/authentication, undated page, read 22 December 2026.

**Muse Code subscription; Meta's general terms**

> “You may not proxy, request, or collect Product usernames or passwords, or misappropriate access tokens.”

— Meta Terms of Service, https://www.facebook.com/terms.php, effective January 1, 2025, read 22 December 2026.
## C. Use through other software

**Muse Code subscription**

> "It works only through the Muse Code CLI while signed in with your Meta Model API account."
> — Muse Code docs, Subscriptions, <https://dev.meta.ai/docs/muse-code/subscriptions>, no date shown, read 22 December 2026.

> "Beyond the CLI, you can drive a Muse Code session from your own program over a stable, versioned session protocol."
> — Muse Code docs, Overview, <https://dev.meta.ai/docs/muse-code>, no date shown, read 22 December 2026.

> "If you are building an editor, a desktop app, an automation or an agent that drives Muse Code, start with Integrate."
> — Muse Code Developer Docs 1.5, front page, <https://meta-models.github.io/muse-code-sdk/1.5/>, version 1.5, read as the file in the project's gh-pages branch, read 22 December 2026.

> "A configured provider: run muse once and log in, or point your program’s HOME at a profile that already has credentials."
> — Muse Code Developer Docs 1.5, Quickstart, <https://meta-models.github.io/muse-code-sdk/1.5/guides/quickstart/>, version 1.5, read as the file in the project's gh-pages branch, read 22 December 2026.

> "Any editor that speaks ACP version 1 can run Muse Code with the same command and arguments."
> — Muse Code Developer Docs 1.5, Editors over ACP, <https://meta-models.github.io/muse-code-sdk/1.5/guides/editors-acp/>, version 1.5, read as the file in the project's gh-pages branch, read 22 December 2026.

> "or modify any Downloadable Materials, including any modification enabling any Downloadable Materials to operate with any model or service not provided by Meta; or"
> — Meta Model API Terms of Service, §10.1(xiv), <https://dev.meta.ai/legal/terms-of-service>, last updated December 2, 2026, read 22 December 2026.

Covers other software driving the provider's own program, direct use of the subscription credential outside it, and changes to the program. The SDK documents quoted do not separate a subscription sign-in from an API key.

> "That key or credential is for use only with the coding harness under your Coding Harness Subscription, is subject to the restrictions on Meta Model API keys in Section 3.1, and may not be used to access the Services outside the coding harness or to circumvent your subscription's usage limits or billing."
> — Meta Model API Terms of Service, <https://dev.meta.ai/legal/terms-of-service>, last updated December 2, 2026, read 22 December 2026.

Covers use of the subscription credential outside the provider's program; also quoted in B.

> "You may not access or collect data from our Products using automated means (without our prior permission) or attempt to access data you do not have permission to access, regardless of whether such automated access or collection is undertaken while logged-in to a Facebook account."
> — Meta Terms of Service, <https://www.facebook.com/terms.php>, effective January 1, 2025, read 22 December 2026.

Covers automated access to Meta Products in general; the Meta Terms of Service are among the terms that the Meta Subscription Terms of Service supplement.

**API account**

> "Meta Model API works with the coding agents you already use."
> — Meta Model API docs, Coding agents, <https://dev.meta.ai/docs/coding-agents>, no date shown, read 22 December 2026.

> "you define the prompt, the tools, and the control flow, and drive the model loop from your own code."
> — Meta Model API docs, Agent frameworks, <https://dev.meta.ai/docs/agent-frameworks>, no date shown, read 22 December 2026.

> "A pipeline has no browser, so provide META_API_KEY in the environment (from your CI secret store):"
> — Muse Code docs, Authentication and billing, <https://dev.meta.ai/docs/muse-code/auth>, no date shown, read 22 December 2026.

Covers third-party agents, the customer's own code, and use of the program in a pipeline with an API key.

> "Use the Services to autonomously interact with systems or services in a manner that violates the terms of service or acceptable use policies of those systems or services"
> — Meta Model API Acceptable Use Policy, <https://dev.meta.ai/legal/acceptable-use-policy>, last updated December 16, 2026, read 22 December 2026.

Covers agents acting on other services; an item in the list on AI agents and automated systems.

**All accounts under the Model API terms**

> “Meta may make certain Meta Materials available for you to install on your device or systems (“Downloadable Materials”). Subject to the terms, conditions and restrictions in these Terms, Meta grants you a limited, royalty-free, non-exclusive, personal, non-transferable, non-sublicensable (except as otherwise set forth in these Terms), revocable license during the Term to install and use those Downloadable Materials, in each case solely as contemplated by these Terms and the applicable documentation accompanying those Downloadable Materials.”

— Meta Model API Terms of Service, §1, https://dev.meta.ai/legal/terms-of-service, last updated December 2, 2026, read 22 December 2026.

**All accounts under the Model API terms**

> “You agree that you will not do any of the following in connection with use of the Services, unless applicable laws or regulations prohibit these restrictions (and then only after advance notice to Meta) or unless expressly permitted by Meta: […] (xiv) copy or create any derivative works of any Downloadable Materials, sell, lease, publicly display, publicly perform, redistribute, sublicense, or otherwise make available any Downloadable Materials to any third party, or modify any Downloadable Materials, including any modification enabling any Downloadable Materials to operate with any model or service not provided by Meta;”

— Meta Model API Terms of Service, §10.1(xiv), https://dev.meta.ai/legal/terms-of-service, last updated December 2, 2026, read 22 December 2026.

**All accounts under the Model API terms**

> “You agree that you will not do any of the following in connection with use of the Services, unless applicable laws or regulations prohibit these restrictions (and then only after advance notice to Meta) or unless expressly permitted by Meta: […] (xv) use or redistribute the Services or any portion thereof in any manner that would cause the Services (or any portion thereof) or Meta to become subject to the terms of any open source license or other restrictions.”

— Meta Model API Terms of Service, §10.1(xv), https://dev.meta.ai/legal/terms-of-service, last updated December 2, 2026, read 22 December 2026.

**All accounts under the Model API terms**

> “Meta may deliver manual or automatic updates, patches, or new versions to any installed Services, and your continued use of the Services is conditioned on your acceptance and application of such updates.”

— Meta Model API Terms of Service, §11, https://dev.meta.ai/legal/terms-of-service, last updated December 2, 2026, read 22 December 2026.
## D. Who may use it

**All accounts under the Model API terms**

> "You and your End Users must be at least 18 years of age to use the Services and Integrated Products, and you will not create Integrated Products targeted at individuals under the age of 18."
> — Meta Model API Terms of Service, §10.1, <https://dev.meta.ai/legal/terms-of-service>, last updated December 2, 2026, read 22 December 2026.

> "If you use the Services on behalf of a company or other entity, then “you” includes you and that entity, and you represent that you have the authority to bind any employer, entity, or person to these Terms."
> — Meta Model API Terms of Service, <https://dev.meta.ai/legal/terms-of-service>, last updated December 2, 2026, read 22 December 2026.

> "The Services are intended for your commercial use, except where Meta expressly makes the Services available for personal or consumer use, including through a consumer subscription."
> — Meta Model API Terms of Service, §1, <https://dev.meta.ai/legal/terms-of-service>, last updated December 2, 2026, read 22 December 2026.

**Muse Code subscription**

> "You must be 18 or the age of majority in your country to subscribe."
> — Muse Code docs, Subscriptions, <https://dev.meta.ai/docs/muse-code/subscriptions>, no date shown, read 22 December 2026.

> "If you are using Meta Subscriptions on behalf of a third party (including, but not limited to, as an agent or representative of a user), you represent and warrant that you have the authority as agent of such party to use these features (including Benefits and WhatsApp Benefits) on their behalf, agree to these Terms, and hereby bind this party to these Terms."
> — Meta Subscription Terms of Service, <https://www.facebook.com/legal/meta_subs_terms>, undated page, read 22 December 2026.

Covers use for another person or body.

> "Meta Subscription paid benefits are not currently intended for use by government or political entities, including politicians. Failure to comply may result in subscription revocation"
> — Meta Subscription Terms of Service, <https://www.facebook.com/legal/meta_subs_terms>, undated page, read 22 December 2026.

Covers government and political entities.

> "Not share your password, give access to your Facebook account to others, or transfer your account to anyone else (without our permission)."
> — Meta Terms of Service, <https://www.facebook.com/terms.php>, effective January 1, 2025, read 22 December 2026.

Covers sharing of a Facebook account; an item under "you must".

**API account**

> "Rate limits apply per team, not per API key: requests, tokens, and streams from every key in a team count toward the same limits."
> — Meta Model API docs, Pricing and rate limits, <https://dev.meta.ai/docs/pricing-rate-limits>, no date shown, read 22 December 2026.

> "develop other software applications, tools or products, and integrations that allow end users of your products or services (“End Users”) to interface with the Services"
> — Meta Model API Terms of Service, §1, <https://dev.meta.ai/legal/terms-of-service>, last updated December 2, 2026, read 22 December 2026.

Covers age, entities, teams and end users. Volunteers or members of a group: not addressed in the Meta Model API Terms of Service, the Meta Model API Acceptable Use Policy, the Meta Subscription Terms of Service, the Meta Terms of Service or the Meta Commercial Terms.

> "A managed account is the way a business or enterprise accesses Meta Model API. […] Choose it instead of an individual account when your business wants shared, work-email–based access."
> — Meta AI developer help, How do I sign up or log in with a managed account?, <https://dev.meta.ai/help/accounts-and-login/managed-account>, undated page, read 22 December 2026.

Covers shared access for a business.

> "You may not access the Services from, and you may not make Integrated Products available to or knowingly permit access by End Users located in, any of the following territories ("Restricted Territories"):"
> — Meta Model API Model Designation and Geographic Use Policy, <https://dev.meta.ai/legal/geographic-use-policy>, last updated December 17, 2026, read 22 December 2026.

Covers places; a list of territories follows.

**All accounts under the Model API terms**

> “Your use of the Services, Outputs, and Integrated Products, including all labeling, disclosure, provenance-preservation, and AI-system classification obligations, is subject to the Model API AUP (defined below), and you are responsible for your End Users’ compliance with these Terms, and any obligations under these Terms that apply to you shall also apply to your End Users.”

— Meta Model API Terms of Service, §1, https://dev.meta.ai/legal/terms-of-service, last updated December 2, 2026, read 22 December 2026.
## E. Serving others

**All accounts under the Model API terms**

> "access or use the Services on behalf of any third party, or grant access to the Services (including any related Meta Model API key) to any third party other than allowing End Users to interface with the Meta Materials through use of your Integrated Products. For the avoidance of doubt, you may not resell, or otherwise provide access to the Services (including the Meta Models or any Meta Model API key) to any third party on a standalone basis, or through any model aggregator, API gateway, proxy, or similar offering, in each case except as expressly authorized by Meta in writing;"
> — Meta Model API Terms of Service, §10.1(i), <https://dev.meta.ai/legal/terms-of-service>, last updated December 2, 2026, read 22 December 2026.

This is the first item in a list opened by "You agree that you will not do any of the following".

> "you must require your End Users to comply with applicable laws, regulations, and these Terms, and you will not knowingly enable them to violate any of the foregoing"
> — Meta Model API Terms of Service, §1, <https://dev.meta.ai/legal/terms-of-service>, last updated December 2, 2026, read 22 December 2026.

> "In addition, you must provide and adhere to a privacy policy for all of your Integrated Products that clearly and accurately describes to End Users what user information you collect and how you use and share that information"
> — Meta Model API Terms of Service, §6.2, <https://dev.meta.ai/legal/terms-of-service>, last updated December 2, 2026, read 22 December 2026.

Covers acting for others, products for end users, resale and proxying; the privacy-policy sentence stands in the section on Contributor Services.

> "You may incorporate Outputs, but not the Downloadable Materials themselves, within Integrated Products in accordance with the terms and restrictions of these Terms."
> — Meta Model API Terms of Service, <https://dev.meta.ai/legal/terms-of-service>, last updated December 2, 2026, read 22 December 2026.

Covers output inside a customer's product.

> "use or facilitate the use of the Services (including by taking Actions), or the Outputs of the Services, to train, fine-tune, distill, or otherwise improve or create any artificial intelligence or machine learning model or other product or service that competes with Meta’s models or services, or systematically collect Outputs or other data to build training datasets for use in developing competing models or services, without Meta's prior written authorization. […] For the avoidance of doubt, using Services or Outputs solely for evaluation, benchmarking, or quality assessment of your own systems does not constitute a prohibited use under this Section;"
> — Meta Model API Terms of Service, <https://dev.meta.ai/legal/terms-of-service>, last updated December 2, 2026, read 22 December 2026.

Covers use of output to build competing models, and evaluation.

**Llama 4 weights**

> "You are granted a non-exclusive, worldwide, non-transferable and royalty-free limited license under Meta’s intellectual property or other rights owned by Meta embodied in the Llama Materials to use, reproduce, distribute, copy, create derivative works of, and make modifications to the Llama Materials."
> — Llama 4 Community License Agreement, §1.a, <https://github.com/meta-llama/llama-models/blob/main/models/llama4/LICENSE>, effective April 5, 2025, read 22 December 2026.

> "If you distribute or make available the Llama Materials (or any derivative works thereof), or a product or service (including another AI model) that contains any of them, you shall (A) provide a copy of this Agreement with any such Llama Materials; and (B) prominently display “Built with Llama” on a related website, user interface, blogpost, about page, or product documentation."
> — Llama 4 Community License Agreement, §1.b.i, <https://github.com/meta-llama/llama-models/blob/main/models/llama4/LICENSE>, effective April 5, 2025, read 22 December 2026.

Covers redistribution and services built on the weights.

## F. Automation

**Muse Code subscription**

> "Run Muse Code without a terminal UI. muse exec takes one prompt, runs it to completion, and exits, so you can drive the agent from a script, a job, or a CI pipeline:"
> — Muse Code docs, Extending and automating, <https://dev.meta.ai/docs/muse-code/extending>, no date shown, read 22 December 2026.

> "For scripts and CI, use an API key."
> — Muse Code docs, Authentication and billing, <https://dev.meta.ai/docs/muse-code/auth>, no date shown, read 22 December 2026.

> "Headless runs (muse exec) use the same saved setting."
> — Muse Code docs, Subscriptions, <https://dev.meta.ai/docs/muse-code/subscriptions>, no date shown, read 22 December 2026.

Covers headless runs; the third line is from the subscription page's section on Contributor mode.

**All accounts under the Model API terms**

> "Use the Services to operate AI agents (including models, harnesses, or other components thereof) or automated systems, or otherwise take Actions in ways that evade human oversight or accountability, including to:"
> — Meta Model API Acceptable Use Policy, <https://dev.meta.ai/legal/acceptable-use-policy>, last updated December 16, 2026, read 22 December 2026.

> "Circumvent, disable, or evade human review, monitoring, or other oversight controls applicable to the Services"
> — Meta Model API Acceptable Use Policy, <https://dev.meta.ai/legal/acceptable-use-policy>, last updated December 16, 2026, read 22 December 2026.

> "Take consequential or irreversible actions through connected accounts, tools, or services, including entering binding legal commitments or executing destructive operations in production environments, without appropriate authorization, human oversight, review, and confirmation mechanisms"
> — Meta Model API Acceptable Use Policy, <https://dev.meta.ai/legal/acceptable-use-policy>, last updated December 16, 2026, read 22 December 2026.

> "consume computational resources in a manner that is excessive relative to your authorized use, that degrades the Services for others, or that is inconsistent with legitimate end-user application use;"
> — Meta Model API Terms of Service, §10.1(xiii), <https://dev.meta.ai/legal/terms-of-service>, last updated December 2, 2026, read 22 December 2026.

> "Creating background responses (background: true) is limited to 600 submissions per minute, per team, in addition to the limits above."
> — Meta Model API docs, Pricing and rate limits, <https://dev.meta.ai/docs/pricing-rate-limits>, no date shown, read 22 December 2026.

Covers agents, unattended actions, volume, and background jobs.

> "Conceal an agent's actions, objectives, or automated nature where disclosure is required, or split tasks across sessions, accounts, or agents to evade detection or safeguards"
> — Meta Model API Acceptable Use Policy, <https://dev.meta.ai/legal/acceptable-use-policy>, last updated December 16, 2026, read 22 December 2026.

Covers disclosure that an agent is automated.

**Muse Code subscription; API account**

> “A non-interactive run has no one to answer an approval prompt, so choose a posture in advance: - --disable-approval: skip approval prompts, but keep the sandbox on to contain what runs. - --yolo: disable approval and the sandbox for a fully unattended run. It also trusts the workspace, so use it only on trusted code in a disposable, isolated container.”

— Muse Code docs, Extending and automating, https://dev.meta.ai/docs/muse-code/extending, undated page, read 22 December 2026.

**API account**

> “permissionMode: bypassPermissions runs unattended without prompting for approval. Only safe inside a sandbox — see Production patterns. […] Sandbox unattended agents. Removing the approval step (permissionMode: "bypassPermissions" for the Claude SDK, approvalPolicy: "never" for Codex) lets the agent act on its own. Run it inside an OS sandbox with a dedicated per-run working directory and a scrubbed, allowlisted environment.”

— Meta Model API docs, Agent frameworks, https://dev.meta.ai/docs/agent-frameworks, undated page, read 22 December 2026.
## G. Output and subject matter

**All accounts under the Model API terms** (the policy's list opens "You agree you will not use, or allow others to use, any Services, including any Outputs or Actions, or any Integrated Products … to:")

> "To the extent permitted by applicable law, and as between the parties, you own all rights, title, and interests in and to your Inputs and Outputs, each as defined below (collectively, “Content”), and Meta does not claim any ownership of your Content."
> — Meta Model API Terms of Service, §4.1, <https://dev.meta.ai/legal/terms-of-service>, last updated December 2, 2026, read 22 December 2026.

Covers ownership of output.

> "Collect, process, disclose, generate, or infer private or sensitive information about individuals, including information about individuals’ identity, health, biometric, or demographic information, unless you have obtained the right to do so in accordance with applicable law"
> — Meta Model API Acceptable Use Policy, <https://dev.meta.ai/legal/acceptable-use-policy>, last updated December 16, 2026, read 22 December 2026.

> "Evaluate or classify individuals based on social behavior or personal traits in a manner that leads to detrimental or unfavorable treatment, either in a context unrelated to the original data or that is unjustified or disproportionate"
> — Meta Model API Acceptable Use Policy, <https://dev.meta.ai/legal/acceptable-use-policy>, last updated December 16, 2026, read 22 December 2026.

> "Generating, promoting, or furthering defamatory content, including the creation of defamatory statements, images, or other content"
> — Meta Model API Acceptable Use Policy, <https://dev.meta.ai/legal/acceptable-use-policy>, last updated December 16, 2026, read 22 December 2026.

> "Engage in, promote, incite, or facilitate the harassment, abuse, threatening or bullying of individuals or groups of individuals"
> — Meta Model API Acceptable Use Policy, <https://dev.meta.ai/legal/acceptable-use-policy>, last updated December 16, 2026, read 22 December 2026.

> "Impersonating another individual without consent, authorization, or legal right"
> — Meta Model API Acceptable Use Policy, <https://dev.meta.ai/legal/acceptable-use-policy>, last updated December 16, 2026, read 22 December 2026.

Covers information about, evaluation of, and statements on real people.

> "Generating, promoting, or furthering fraud or the creation or promotion of disinformation"
> — Meta Model API Acceptable Use Policy, <https://dev.meta.ai/legal/acceptable-use-policy>, last updated December 16, 2026, read 22 December 2026.

> "Representing that Outputs are human-generated"
> — Meta Model API Acceptable Use Policy, <https://dev.meta.ai/legal/acceptable-use-policy>, last updated December 16, 2026, read 22 December 2026.

> "Generating or facilitating false online engagement, including fake reviews and other means of fake online engagement"
> — Meta Model API Acceptable Use Policy, <https://dev.meta.ai/legal/acceptable-use-policy>, last updated December 16, 2026, read 22 December 2026.

> "Infringe or facilitate the infringement of obligations under applicable law intended to protect fundamental rights, including but not limited to those relating to non-discrimination, privacy, intellectual property, data protection, freedom of expression, due process and access to justice"
> — Meta Model API Acceptable Use Policy, <https://dev.meta.ai/legal/acceptable-use-policy>, last updated December 16, 2026, read 22 December 2026.

Covers disinformation, disclosure, online engagement and fundamental rights.

> "Engage in the unauthorized or unlicensed practice of any profession including, but not limited to, financial, insurance, legal, medical/health, tax, or other professional practices"
> — Meta Model API Acceptable Use Policy, <https://dev.meta.ai/legal/acceptable-use-policy>, last updated December 16, 2026, read 22 December 2026.

> "Rely on Outputs to make decisions affecting an individual’s fundamental rights, health, or safety without a qualified person reviewing the Outputs"
> — Meta Model API Acceptable Use Policy, <https://dev.meta.ai/legal/acceptable-use-policy>, last updated December 16, 2026, read 22 December 2026.

Covers legal practice and decisions that affect people.

> "Conduct or facilitate mass or indiscriminate surveillance of people, places, groups, or events for law enforcement or national security purposes"
> — Meta Model API Acceptable Use Policy, <https://dev.meta.ai/legal/acceptable-use-policy>, last updated December 16, 2026, read 22 December 2026.

> "Track or re-identify a specific individual across images, video frames, sessions, locations, or devices on the basis of appearance, clothing, gait, or other visual characteristics, without a lawful basis and consent where required by applicable law"
> — Meta Model API Acceptable Use Policy, <https://dev.meta.ai/legal/acceptable-use-policy>, last updated December 16, 2026, read 22 December 2026.

> "Identify or track a specific individual based on biometric data, including facial recognition, without a lawful basis and consent where required by applicable law"
> — Meta Model API Acceptable Use Policy, <https://dev.meta.ai/legal/acceptable-use-policy>, last updated December 16, 2026, read 22 December 2026.

> "Categorize people based on their biometric data to deduce or infer their race, political opinions, trade union membership, religious or philosophical beliefs, sex life or sexual orientation"
> — Meta Model API Acceptable Use Policy, <https://dev.meta.ai/legal/acceptable-use-policy>, last updated December 16, 2026, read 22 December 2026.

Covers surveillance and biometrics.

> "Meta may, in its sole discretion, grant exceptions to this Acceptable Use Policy for legitimate cybersecurity research, educational purposes, governmental use cases, or other circumstances where Meta determines that adequate safeguards are in place to mitigate the potential harms addressed by this policy. To inquire about obtaining an exception, contact aup_exceptions@meta.com."
> — Meta Model API Acceptable Use Policy, <https://dev.meta.ai/legal/acceptable-use-policy>, last updated December 16, 2026, read 22 December 2026.

Covers exemptions.

> "where applicable law requires labeling, disclosure, provenance marking, or classification of AI-generated or AI-assisted content or systems, you are responsible for meeting those requirements with respect to your Actions, Outputs and Integrated Products, including any Outputs provided to End Users through such Integrated Products."
> — Meta Model API Terms of Service, <https://dev.meta.ai/legal/terms-of-service>, last updated December 2, 2026, read 22 December 2026.

Covers labelling of AI-generated content.

Public officials, public records, journalism, public-interest work, political or advocacy work and lobbying: not addressed in the Meta Model API Acceptable Use Policy or Terms of Service, except that the policy names "political opinions" in the item on biometric data quoted above.

**Muse Code subscription: Meta's general terms**

> "You may not access, use, or allow others to access or use AIs in any manner that would: […] Solicit professional advice (including but not limited to medical, psychological, financial, or legal advice) or content to be used for the purpose of engaging in other regulated activities (including but not limited to political campaigning or lobbying)."
> — Meta AIs Terms of Service, <https://www.facebook.com/legal/ai-terms>, effective May 13, 2026, read 22 December 2026.

Covers Meta's generative AI features offered "through any Meta Product". These terms are among those that the Meta Subscription Terms of Service supplement; for Muse Code and the Meta Model API, the Subscriptions page names the Meta Model API Terms of Service and Acceptable Use Policy (see A).

> "Evaluate or classify individuals based on social behavior or personal traits that leads to detrimental or unfavorable treatment, either in a context unrelated to the original data or that is unjustified or disproportionate"
> — Meta AIs Terms of Service, <https://www.facebook.com/legal/ai-terms>, effective May 13, 2026, read 22 December 2026.

Covers evaluation of people, in the same list.

> "Meta Subscription paid benefits are not currently intended for use by government or political entities, including politicians. Failure to comply may result in subscription revocation"
> — Meta Subscription Terms of Service, <https://www.facebook.com/legal/meta_subs_terms>, undated page, read 22 December 2026.

Covers political entities and politicians as subscribers; also quoted in D.

**Llama 4 weights** (the policy's list opens "You agree you will not use, or allow others to use, Llama 4 to:")

> "Collect, process, disclose, generate, or infer private or sensitive information about individuals, including information about individuals’ identity, health, or demographic information, unless you have obtained the right to do so in accordance with applicable law"
> — Llama 4 Acceptable Use Policy, 1.5, <https://github.com/meta-llama/llama-models/blob/main/models/llama4/USE_POLICY.md>, no effective date shown, read 22 December 2026.

> "Representing that the use of Llama 4 or outputs are human generated"
> — Llama 4 Acceptable Use Policy, 4.5, <https://github.com/meta-llama/llama-models/blob/main/models/llama4/USE_POLICY.md>, no effective date shown, read 22 December 2026.

Covers the same subjects for the weights; the policy also lists harassment, defamation, impersonation, disinformation and unlicensed professional practice. Public officials, journalism, political work and lobbying: not addressed in the Llama 4 Acceptable Use Policy.

**All accounts under the Model API terms**

> “You represent, warrant, and agree that (i) your use of the Services will comply with all applicable laws, including any applicable laws relating to privacy or data protection (including, without limitation, the Illinois Biometric Information Privacy Act, 740 ILCS 14 and the Texas Capture or Use of Biometric Identifier Act, Tex. Bus. & Com. Code § 503); and (ii) you have all necessary rights, licenses and permissions (including all necessary intellectual property rights required under applicable data protection laws) for you to submit and use Inputs to and with the Services for your own use and for Meta’s use as described in these Terms.”

— Meta Model API Terms of Service, §16.2, https://dev.meta.ai/legal/terms-of-service, last updated December 2, 2026, read 22 December 2026.

**All accounts under the Model API terms**

> “You agree you will not use, or allow others to use, any Services, including any Outputs or Actions, or any Integrated Products (each as defined in the Meta Model API Terms of Service) to: […] Distribute or make available Outputs (including through any Integrated Products) without preserving watermarks, labels, metadata, or other provenance signals that Meta has applied to such Outputs”

— Meta Model API Acceptable Use Policy, https://dev.meta.ai/legal/acceptable-use-policy, last updated December 16, 2026, read 22 December 2026.

**All accounts under the Model API terms**

> “You agree you will not use, or allow others to use, any Services, including any Outputs or Actions, or any Integrated Products (each as defined in the Meta Model API Terms of Service) to: […] Fail to appropriately disclose to End Users any known material risks or limitations of your Integrated Products or other AI systems, where such disclosure is required by applicable law or necessary to prevent reasonably foreseeable harm”

— Meta Model API Acceptable Use Policy, https://dev.meta.ai/legal/acceptable-use-policy, last updated December 16, 2026, read 22 December 2026.

**Muse Code subscription; Meta's general terms**

> “YOU SHOULD NOT RELY UPON OUTPUTS FOR ANY PURPOSE OR USE OUTPUTS TO INFORM PROFESSIONAL ADVICE OR DECISIONS RELATED TO MEDICINE, FINANCE, LAW, OR PHARMACEUTICALS. IF YOU PLAN TO USE OUTPUTS FOR ANY REASON, IT IS YOUR SOLE RESPONSIBILITY TO VERIFY OUTPUTS.”

— Meta AIs Terms of Service, https://www.facebook.com/legal/ai-terms, effective May 13, 2026, read 22 December 2026.

**Muse Code subscription; Meta's general terms (business or commercial use)**

> “In addition, you may not send to us, or use Meta Products to collect from people, information that: (i) you know or reasonably should know is from or about children under the age of 13; or (ii) includes health, financial, biometrics, or other categories of similarly sensitive information (including any information defined as sensitive under applicable law); except in cases where (a) the terms for that Meta Product specifically allow it or (b) you are sending financial information for the express purpose of effecting a financial transaction either with us or as enabled by a Meta Product.”

— Meta Commercial Terms, https://www.facebook.com/legal/commercial_terms, effective March 6, 2024, read 22 December 2026.
## H. Data

**Muse Code subscription**

> "Muse Code subscriptions default to Contributor mode. In Contributor mode, you get more usage from your plan in exchange for letting Meta use your content to train future Meta models. Contributor mode is a setting in Muse Code, and you can turn it off at any time, at which point your future content is not used to train Meta models (unless you turn it back on in your settings)."
> — Muse Code docs, Subscriptions, <https://dev.meta.ai/docs/muse-code/subscriptions>, no date shown, read 22 December 2026.

> "Such change to your Account setting would apply prospectively only; it would not apply to Content previously submitted to the Contributor Services, and Meta’s rights with respect to that Content under Section 6 will survive the change."
> — Meta Model API Terms of Service, §3.3, <https://dev.meta.ai/legal/terms-of-service>, last updated December 2, 2026, read 22 December 2026.

> "You must not submit sensitive, confidential, or personal information to the Contributor Services."
> — Meta Model API Terms of Service, §6.2, <https://dev.meta.ai/legal/terms-of-service>, last updated December 2, 2026, read 22 December 2026.

> "Meta may use Content for evaluation, safety, abuse, quality, and policy review without first applying those steps"
> — Meta Model API Terms of Service, §6.1, <https://dev.meta.ai/legal/terms-of-service>, last updated December 2, 2026, read 22 December 2026.

> "On a computer with no settings file, a headless run has Contributor mode off. If the settings file exists but the setting has never been saved, a headless run can have Contributor mode on."
> — Muse Code docs, Subscriptions, <https://dev.meta.ai/docs/muse-code/subscriptions>, no date shown, read 22 December 2026.

Covers training by default, the opt-out, and what may be sent in that mode.

> "If you access the Services through a Coding Harness Subscription, you are considered to be using the Contributor Services by default regardless of which Meta Model you select. If you want to access the Standard Services through a Coding Harness Subscription, you must change the applicable setting in your Account."
> — Meta Model API Model Designation and Geographic Use Policy, <https://dev.meta.ai/legal/geographic-use-policy>, last updated December 17, 2026, read 22 December 2026.

Covers the default and the setting.

> "Before using Content from Contributor Services to train artificial intelligence models, Meta takes steps designed to disassociate that Content from your Accounts and your Meta Model API key; however, (a) Meta may use Content for evaluation, safety, abuse, quality, and policy review without first applying those steps;"
> — Meta Model API Terms of Service, <https://dev.meta.ai/legal/terms-of-service>, last updated December 2, 2026, read 22 December 2026.

Covers steps taken before training, and uses without those steps.

> "Content previously submitted to the Standard Services becomes Content submitted to the Contributor Services if it is included in any request to the Contributor Services, whether directly or as context or background for your prompts or instructions."
> — Meta Model API Terms of Service, <https://dev.meta.ai/legal/terms-of-service>, last updated December 2, 2026, read 22 December 2026.

Covers earlier content re-used in Contributor mode.

**API account**

> "In Standard mode, you pay standard prices and your content is not used to train Meta models. Every model on this page is available in Standard mode, and on Model API it's the only mode."
> — Meta Model API docs, Pricing and rate limits, <https://dev.meta.ai/docs/pricing-rate-limits>, no date shown, read 22 December 2026.

> "Meta will collect, use, process, and share such data as a “Service Provider” or “Processor” (each as defined in the MGPT) to you in relation to your use of the Services, and will not use Content submitted in a request to the Standard Services to train Meta Models. You agree to comply with the MGPT when Meta acts as your Service Provider or Processor. You authorize Meta to engage subprocessors included in the list located here, as may be updated by Meta from time to time."
> — Meta Model API Terms of Service, §5.1, <https://dev.meta.ai/legal/terms-of-service>, last updated December 2, 2026, read 22 December 2026.

> "Yes. Zero Data Retention (ZDR) is available for qualified Meta Model API teams. When ZDR is enabled, your prompts and the model's responses are processed in real time and aren't stored by Meta after the response is returned, except where retention is required to comply with the law or to address misuse."
> — Meta AI developer help, Does Model API support Zero Data Retention (ZDR)?, <https://dev.meta.ai/help/policies-and-privacy/zero-data-retention>, undated page, read 22 December 2026.

Covers the zero-retention offer.

> "ZDR isn't part of standard usage and can't be turned on from the web UI. Meta enables it for a team after reviewing the request."
> — Meta AI developer help, Does Model API support Zero Data Retention (ZDR)?, <https://dev.meta.ai/help/policies-and-privacy/zero-data-retention>, undated page, read 22 December 2026.

Covers how it is obtained.

> "If a request is flagged for an Acceptable Use Policy violation, Meta may retain the associated inputs and outputs for up to 2 years for abuse detection, integrity and content-safety enforcement, and to meet legal obligations."
> — Meta AI developer help, Does Model API support Zero Data Retention (ZDR)?, <https://dev.meta.ai/help/policies-and-privacy/zero-data-retention>, undated page, read 22 December 2026.

Covers retention under ZDR.

> "If you use Muse Code, ZDR applies to the model requests it sends with an API key from your ZDR team. […] Muse Code can also send data to Meta separately from its model requests, through web search, telemetry and feedback reports."
> — Meta AI developer help, Does Model API support Zero Data Retention (ZDR)?, <https://dev.meta.ai/help/policies-and-privacy/zero-data-retention>, undated page, read 22 December 2026.

Covers Muse Code used with an API key.

> "Zero data retention (ZDR) is priced at parity with Standard mode."
> — Meta Model API docs, Pricing and rate limits, <https://dev.meta.ai/docs/pricing-rate-limits>, no date shown, read 22 December 2026.

Covers the price of zero retention for Muse Voice Transcribe. The Terms of Service passage above covers training and sub-processors.

> "Meta engages the following entities for processing activities under the Meta Model API Terms."
> — Meta Model API Sub-processor List, <https://dev.meta.ai/legal/subprocessors>, last updated 12/01/2026, read 22 December 2026.

Covers sub-processors. The table gives the place of processing for each: "Worldwide" for two, and for the others the United States, Indonesia, Malaysia, Australia and Finland.

> "Meta shall Process Applicable Personal Data for and at the direction of Company and for the purposes specified in the Applicable Terms (including this MGPT), or as necessary to comply with or otherwise permitted by Applicable Law."
> — Meta Global Processor Terms, General Terms, <https://www.facebook.com/legal/terms/Meta-Global-Processor-Terms>, last updated March 20, 2026, read 22 December 2026.

Covers Meta as processor.

> "Not share with, make available to or instruct Meta to Process any Applicable Personal Data, that Company knows or reasonably should know: (i) is from or about children under the age of thirteen (13) or other age of online minority in the applicable jurisdiction; (ii) includes health related data, financial data, other categories of sensitive data (including any information defined or treated as sensitive, special category or similar terms under any Applicable Law);"
> — Meta Global Processor Terms, General Terms, <https://www.facebook.com/legal/terms/Meta-Global-Processor-Terms>, last updated March 20, 2026, read 22 December 2026.

Covers data the customer represents it will not send.

> "If Company does not provide such notification within the thirty (30) period, Meta shall delete existing copies of Applicable Personal Data in its possession in accordance with its data retention policies, except as required by Applicable Law or permitted by Company under the Applicable Terms to retain copies of such Applicable Personal Data."
> — Meta Global Processor Terms, General Terms, <https://www.facebook.com/legal/terms/Meta-Global-Processor-Terms>, last updated March 20, 2026, read 22 December 2026.

Covers deletion after the terms end.

> "Not Sell, license, or Share USA Company Data."
> — Meta Global Processor Terms, United States Terms, <https://www.facebook.com/legal/terms/Meta-Global-Processor-Terms/USA>, last updated March 20, 2026, read 22 December 2026.

Covers sale and sharing, for personal data under United States law.

> "Meta will retain your Content as described in the Terms and Privacy Policy. You can view and delete your Content through your Account."
> — Meta Model API Data Commitments, <https://dev.meta.ai/legal/commitments>, undated page, read 22 December 2026.

Covers retention and deletion by the user.

**All accounts under the Model API terms**

> "Meta will retain your Content and Usage Data as needed: (i) to provide the Services under these Terms; (ii) to the extent necessary for compliance with applicable laws; (iii) in connection with the exercise of Meta’s rights to use your Content and Usage Data under these Terms; (iv) when our systems flag data for a potential policy violation; and (v) for security, safety, abuse, and policy review and improvements."
> — Meta Model API Terms of Service, §4.4, <https://dev.meta.ai/legal/terms-of-service>, last updated December 2, 2026, read 22 December 2026.

> "monitor, including through automated or manual (human) review, your use of the Services to assess compliance with these Terms and applicable laws;"
> — Meta Model API Terms of Service, §10.3, <https://dev.meta.ai/legal/terms-of-service>, last updated December 2, 2026, read 22 December 2026.

> "and that the laws of the State of California will govern these Terms and any such Claim, without regard to conflict of law provisions."
> — Meta Model API Terms of Service, Exhibit A, <https://dev.meta.ai/legal/terms-of-service>, last updated December 2, 2026, read 22 December 2026.

> "You agree to arbitrate Claims between you and Meta Platforms, Inc."
> — Meta Model API Terms of Service, Exhibit A §1.a, <https://dev.meta.ai/legal/terms-of-service>, last updated December 2, 2026, read 22 December 2026.

> "You instruct Meta to retain and process Content as necessary to detect, prevent, and respond to violations of our Model API AUP (defined below) or these Terms and to develop, evaluate, and improve systems for the safety and the security of Meta products and services."
> — Meta Model API Terms of Service, <https://dev.meta.ai/legal/terms-of-service>, last updated December 2, 2026, read 22 December 2026.

Covers retention for safety.

> "All Claims between us, whether subject to arbitration or not, will be governed by California law, excluding California’s conflict of laws rules, except to the extent that California law is contrary to or preempted by federal law."
> — Meta Model API Terms of Service, <https://dev.meta.ai/legal/terms-of-service>, last updated December 2, 2026, read 22 December 2026.

Covers governing law for users in the United States.

> "If you do not wish to be bound by this provision (including its waiver of class and representative claims), you must notify us as set forth below within 30 days of the first acceptance date of any version of these Terms containing an arbitration provision."
> — Meta Model API Terms of Service, <https://dev.meta.ai/legal/terms-of-service>, last updated December 2, 2026, read 22 December 2026.

Covers opting out of arbitration.

> "We share information we collect globally, both internally across our offices and data centers and externally with our partners, third parties and service providers. Because Meta is global, with users, partners, vendors and employees around the world, transfers are necessary:"
> — Meta Privacy Policy, <https://www.facebook.com/privacy/policy/>, effective July 23, 2026, read 22 December 2026.

Covers location of account information; the Terms of Service send the user to the Privacy Policy for account, contact and website interaction information. Storage location of Content: not addressed in the Meta Model API Terms of Service, the Data Commitments or the Data Security Terms.

**Llama 4 weights**

> "This Agreement will be governed and construed under the laws of the State of California without regard to choice of law principles"
> — Llama 4 Community License Agreement, §7, <https://github.com/meta-llama/llama-models/blob/main/models/llama4/LICENSE>, effective April 5, 2025, read 22 December 2026.

Covers governing law.

**Muse Code subscription; Meta's general terms**

> “Do not share information that you don’t want the AIs to use and retain, such as information about sensitive topics. In some cases, Meta will review your interactions with AIs, including the content of your conversations with or messages to AIs, and this review may be automated or manual (human).”

— Meta AIs Terms of Service, https://www.facebook.com/legal/ai-terms, effective May 13, 2026, read 22 December 2026.

**Muse Code subscription**

> “Meta does not receive, determine, or route traffic based on location of your End Users, and the Contributor Services do not offer a mechanism to exclude specific traffic from training. If your End Users are located in a jurisdiction that is excluded from eligibility for Contributor Services under the Meta Model API Model Designation and Geographic Use Policy, or if you otherwise require that Content not be used for training, you must use the Standard Services for that traffic.”

— Meta Model API Terms of Service, §6.2, https://dev.meta.ai/legal/terms-of-service, last updated December 2, 2026, read 22 December 2026.

**API account**

> “Meta shall not disclose Applicable Personal Data, except: (i) for and at the direction of Company for the purposes specified in the Applicable Terms (including this MGPT); (ii) as permitted by these General Terms or the Jurisdiction-Specific Terms; or (iii) as necessary to comply with or as otherwise permitted by Applicable Law.”

— Meta Global Processor Terms, General Terms, https://www.facebook.com/legal/terms/Meta-Global-Processor-Terms, last updated March 20, 2026, read 22 December 2026.

**API account**

> “Company agrees that Meta may de-identify and anonymize Applicable Personal Data received from Company under the Applicable Terms and Process such data as permitted by Applicable Law.”

— Meta Global Processor Terms, General Terms, https://www.facebook.com/legal/terms/Meta-Global-Processor-Terms, last updated March 20, 2026, read 22 December 2026.

**API account**

> “Not retain, use, or disclose such USA Company Data outside of the direct business relationship with Company or for any purpose other than for the specific Business Purposes described in the Applicable Terms, including retaining, using, or disclosing such USA Company Data for a Commercial Purpose other than performing the Business Purposes described in the Applicable Terms, unless otherwise permitted by Applicable Law. Except to perform a Business Purpose or as otherwise permitted by Applicable Law, not combine USA Company Data received pursuant to the Applicable Terms with Personal Data received from or on behalf of another person or source.”

— Meta Global Processor Terms, United States Terms, https://www.facebook.com/legal/terms/Meta-Global-Processor-Terms/USA, last updated March 20, 2026, read 22 December 2026.

**API account, zero data retention**

> “Account and team data: Administrative details such as account emails and team information are retained. - Operational metadata: Details such as model name, latency, and app ID are retained for billing, analytics, and operations. - Support feedback: Anything you send through the support or contact form is retained for support and investigation. - Third-party integrations: Calling function tools or remote MCP servers doesn't turn off ZDR, but ZDR covers only Meta's handling of your content. Data sent to a third-party service follows that service's own terms and data handling practices.”

— Meta AI developer help, Does Model API support Zero Data Retention (ZDR)?, https://dev.meta.ai/help/policies-and-privacy/zero-data-retention, undated page, read 22 December 2026.

**All accounts under the Model API terms**

> “Your Content and Customer Data are stored subject to strict access controls and are only associated with your Account for the purposes described above.”

— Meta Model API Data Commitments, https://dev.meta.ai/legal/commitments, undated page, read 22 December 2026.

**Muse Code subscription; Meta's general terms**

> “Meta may access, preserve, use and share any information it collects about you where it has a good faith belief it is required or permitted by law to do so.”

— Meta Terms of Service, https://www.facebook.com/terms.php, effective January 1, 2025, read 22 December 2026.
## I. Registration or approval

> "clientInfo.name must be a machine identifier: lowercase letters, digits and _ only ([a-z0-9_]+), at most 64 characters. The host refuses any other name at initialize."
> — Muse Code Developer Docs 1.5, Quickstart, <https://meta-models.github.io/muse-code-sdk/1.5/guides/quickstart/>, version 1.5, read as the file in the project's gh-pages branch, read 22 December 2026.

Covers a name that an outside program gives when it connects to Muse Code; registration of that name with Meta is not addressed in the Quickstart.

> "If Meta requires a safety identifier on the team your API key belongs to, every Muse Code request fails with HTTP 400 and the message "This request requires an end-user identifier.""
> — Muse Code docs, Authentication and billing, <https://dev.meta.ai/docs/muse-code/auth>, no date shown, read 22 December 2026.

Covers an identifier for each end user that Meta may require of a team.

> "in each case except as expressly authorized by Meta in writing;"
> — Meta Model API Terms of Service, §10.1(i), <https://dev.meta.ai/legal/terms-of-service>, last updated December 2, 2026, read 22 December 2026.

> "you must request a license from Meta, which Meta may grant to you in its sole discretion"
> — Llama 4 Community License Agreement, §2, <https://github.com/meta-llama/llama-models/blob/main/models/llama4/LICENSE>, effective April 5, 2025, read 22 December 2026.

Covers written approval for the acts quoted in E, and a licence for users of the weights above 700 million monthly active users.

> "You may request applicable Meta Model documentation by contacting Meta at modeldocumentation@meta.com or through alternative means that Meta may make available."
> — Meta Model API Terms of Service, <https://dev.meta.ai/legal/terms-of-service>, last updated December 2, 2026, read 22 December 2026.

Covers documentation on request.

**All accounts under the Model API terms**

> “You agree you will not use, or allow others to use, any Services, including any Outputs or Actions, or any Integrated Products (each as defined in the Meta Model API Terms of Service) to: […] Deploy or use the Services, Outputs, or any Integrated Products without completing any regulatory classification, registration, or authorization required of AI systems under applicable law”

— Meta Model API Acceptable Use Policy, https://dev.meta.ai/legal/acceptable-use-policy, last updated December 16, 2026, read 22 December 2026.
## J. Enforcement

**All accounts under the Model API terms**

> "Meta may immediately terminate these Terms at any time, for any reason, by: (i) deleting or removing access to your Account; (ii) removing your access to the Services; or (iii) giving notice to you, such as by email and/or placing a notice in your Account. Meta may suspend your access to the Services: (A) to prevent a security risk or other credible risk of harm or liability to us, the Services, or any third party; (B) if required by law; or (C) for repeated violations or a material violation of these Terms."
> — Meta Model API Terms of Service, §15.3, <https://dev.meta.ai/legal/terms-of-service>, last updated December 2, 2026, read 22 December 2026.

> "Meta may, at its sole discretion, add, change, or remove functionality, features, or other aspects of the Services (including the availability of certain Meta Materials accessible through the Services), and throttle, limit, suspend, or terminate your access to the Services at any time without notice to you"
> — Meta Model API Terms of Service, §11, <https://dev.meta.ai/legal/terms-of-service>, last updated December 2, 2026, read 22 December 2026.

> "you may not create a new Account to bypass the termination or prohibition."
> — Meta Model API Terms of Service, §3.1, <https://dev.meta.ai/legal/terms-of-service>, last updated December 2, 2026, read 22 December 2026.

> "Warnings require you to share the measures you are taking to prevent future violations. Enforcement actions may include suspension of your API key or blocking of API access. Failure to respond to a warning, or continued violations, may result in escalating enforcement."
> — Meta AI developer help, Why did I receive a warning or enforcement action on my account?, <https://dev.meta.ai/help/policies-and-privacy/account-warnings>, undated page, read 22 December 2026.

Covers warnings and what follows them.

> "If you believe the warning or enforcement action was issued in error, contact support."
> — Meta AI developer help, Why did I receive a warning or enforcement action on my account?, <https://dev.meta.ai/help/policies-and-privacy/account-warnings>, undated page, read 22 December 2026.

Covers appeal.

> "If we make changes that are material, we will use reasonable efforts to attempt to notify you, such as by email and/or by placing a prominent notice in your Managed Account."
> — Meta Model API Terms of Service, <https://dev.meta.ai/legal/terms-of-service>, last updated December 2, 2026, read 22 December 2026.

Covers notice of changes to the terms.

**Muse Code subscription**

> "When your subscription is revoked, you lose access immediately instead of at the end of your billing cycle."
> — Muse Code docs, Subscriptions, <https://dev.meta.ai/docs/muse-code/subscriptions>, no date shown, read 22 December 2026.

> "Policy violation: your account violates the Model API terms, Meta's Community Standards(opens in new tab) or Meta Subscription Terms of Service(opens in new tab)."
> — Muse Code docs, Subscriptions, <https://dev.meta.ai/docs/muse-code/subscriptions>, no date shown, read 22 December 2026.

> "Access to Benefits may be disabled or canceled at any time and for any reason, including if your account violates any of the Terms of Service (as defined above)."
> — Meta Subscription Terms of Service, <https://www.facebook.com/legal/meta_subs_terms>, undated page, read 22 December 2026.

Covers cancellation by Meta.

> "In the event of cancellation by Meta, cancellation may be effective immediately, and may include the removal of all Benefits; if such cancellation is initiated by Meta due to your violation of these Terms, you will not receive a refund."
> — Meta Subscription Terms of Service, <https://www.facebook.com/legal/meta_subs_terms>, undated page, read 22 December 2026.

Covers effect and refund.

> "In the event Meta discontinues, materially modifies, or cancels your Meta Subscription, Meta will notify you of the discontinuation, material modification, or cancellation."
> — Meta Subscription Terms of Service, <https://www.facebook.com/legal/meta_subs_terms>, undated page, read 22 December 2026.

Covers notice.

**Llama 4 weights**

> "Meta may terminate this Agreement if you are in breach of any term or condition of this Agreement."
> — Llama 4 Community License Agreement, §6, <https://github.com/meta-llama/llama-models/blob/main/models/llama4/LICENSE>, effective April 5, 2025, read 22 December 2026.

Covers termination, suspension, revocation and notice.

## K. Openings

> "Meta may provide you with promotional credits in your Accounts that can only be used with the Services."
> — Meta Model API Terms of Service, §13.3, <https://dev.meta.ai/legal/terms-of-service>, last updated December 2, 2026, read 22 December 2026.

> "Code execution: no charge for running code until 11:59pm UTC on January 15, 2027, during a pilot."
> — Meta Model API docs, Pricing and rate limits, <https://dev.meta.ai/docs/pricing-rate-limits>, no date shown, read 22 December 2026.

> "Released under the **MIT License**"
> — Muse Code SDK README, <https://github.com/meta-models/muse-code-sdk/blob/main/README.md>, no date shown (main branch), read 22 December 2026.

> "non-exclusive, worldwide, non-transferable and royalty-free limited license"
> — Llama 4 Community License Agreement, §1.a, <https://github.com/meta-llama/llama-models/blob/main/models/llama4/LICENSE>, effective April 5, 2025, read 22 December 2026.

Covers promotional credits, a free pilot, an open-source SDK and weights without a fee. A free tier and nonprofit, open-source, research or partner programmes: not addressed in the Pricing and rate limits page, the Subscriptions page, the Meta Model API Terms of Service or the Meta Subscription Terms of Service.

## L. Documents not read, and why

- Supplemental Managed Accounts Terms and the Managed Accounts privacy disclosure (forwork.meta.com): blocked by our network settings.
- Community Standards (transparency.meta.com), named by the Subscriptions page: blocked by our network settings.
- Supplemental Meta Platforms Technologies Terms of Service and Privacy Policy (www.meta.com), which the Meta Subscription Terms of Service say apply to a Meta account: blocked by our network settings.
- developer.meta.com: it sends the reader to developers.meta.com, which is blocked by our network settings.
- www.llama.com and llama.developer.meta.com: both opened, and both send the reader to dev.meta.ai. No separate Llama API terms or data commitments were served.
- ai.meta.com front page: opened; it holds no terms. The Muse Code product page and plan announcement there: not opened.
- Meta Global Processor Terms for Europe, for Latin America, Africa, the Middle East, Turkey and Canada, and for Asia-Pacific, and the Global Data Transfer Addendum: not opened.
- An amendment to Exhibit C of the Meta Model API Terms of Service, for access through one third party's cloud platform: opened, not read for this form.
- Meta Privacy Policy: headings that open on a click were not in the text received.
- The Meta Subscription Terms of Service, Meta Global Processor Terms, Data Security Terms and Meta Privacy Policy pages were each opened twice in a browser, because the first opening saved no text.
- Remaining answers in the dev.meta.ai help index: not opened, apart from those listed in A.
- Read in part: Coding agents, Agent frameworks, Extending and automating, and the SDK documentation pages (beginnings and word search).
- Licences of open-weight models other than Llama 4: not opened.

- Supplemental Managed Accounts Terms (<https://forwork.meta.com/gb/legal/mma-terms-of-service/>) and the Managed Accounts privacy disclosure (<https://forwork.meta.com/legal/privacy-disclosure/>): forwork.meta.com now answers, and sends the reader to <https://www.meta.com/legal/meta-for-work/terms-of-service> and <https://www.meta.com/legal/meta-for-work/privacy-disclosure>. The host www.meta.com is blocked by our network settings. No text of either was read, and no quotation is added. The remaining entries of section L are unchanged.
