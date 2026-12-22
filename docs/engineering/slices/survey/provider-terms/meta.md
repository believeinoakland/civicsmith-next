# Meta (Muse Code plans; Meta Model API and Llama API)

Kinds of account covered: Muse Code subscription (individual, bought with a Meta Account); Meta Model API account, pay as you go, held through a Meta Account or a Managed Account (business and enterprise); the Llama 4 model weights under licence. The older Llama API site (llama.developer.meta.com) could not be read; for it only the Python client README speaks here.

## A. Governing documents

- Meta Model API Terms of Service, <https://dev.meta.ai/legal/terms-of-service>, last updated December 2, 2026, read 22 December 2026.
- Meta Model API Acceptable Use Policy, <https://dev.meta.ai/legal/acceptable-use-policy>, last updated December 16, 2026, read 22 December 2026.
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

**API account**

> "These Terms incorporate by reference the Supplemental Managed Accounts Terms, Meta Global Processor Terms (“MGPT”), Data Security Terms, and any other applicable written terms and policies provided by Meta that apply to your use of the Services, which, in each case, may be updated by Meta from time to time"
> — Meta Model API Terms of Service, §2, <https://dev.meta.ai/legal/terms-of-service>, last updated December 2, 2026, read 22 December 2026.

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

**API account**

> "Meta Model API works with the coding agents you already use."
> — Meta Model API docs, Coding agents, <https://dev.meta.ai/docs/coding-agents>, no date shown, read 22 December 2026.

> "you define the prompt, the tools, and the control flow, and drive the model loop from your own code."
> — Meta Model API docs, Agent frameworks, <https://dev.meta.ai/docs/agent-frameworks>, no date shown, read 22 December 2026.

> "A pipeline has no browser, so provide META_API_KEY in the environment (from your CI secret store):"
> — Muse Code docs, Authentication and billing, <https://dev.meta.ai/docs/muse-code/auth>, no date shown, read 22 December 2026.

Covers third-party agents, the customer's own code, and use of the program in a pipeline with an API key.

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

**API account**

> "Rate limits apply per team, not per API key: requests, tokens, and streams from every key in a team count toward the same limits."
> — Meta Model API docs, Pricing and rate limits, <https://dev.meta.ai/docs/pricing-rate-limits>, no date shown, read 22 December 2026.

> "develop other software applications, tools or products, and integrations that allow end users of your products or services (“End Users”) to interface with the Services"
> — Meta Model API Terms of Service, §1, <https://dev.meta.ai/legal/terms-of-service>, last updated December 2, 2026, read 22 December 2026.

Covers age, entities, teams and end users. Volunteers or members of a group: not addressed in the Meta Model API Terms of Service.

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

Public officials, public records, journalism, public-interest work, political or advocacy work and lobbying: not addressed in the Meta Model API Acceptable Use Policy or Terms of Service.

**Llama 4 weights** (the policy's list opens "You agree you will not use, or allow others to use, Llama 4 to:")

> "Collect, process, disclose, generate, or infer private or sensitive information about individuals, including information about individuals’ identity, health, or demographic information, unless you have obtained the right to do so in accordance with applicable law"
> — Llama 4 Acceptable Use Policy, 1.5, <https://github.com/meta-llama/llama-models/blob/main/models/llama4/USE_POLICY.md>, no effective date shown, read 22 December 2026.

> "Representing that the use of Llama 4 or outputs are human generated"
> — Llama 4 Acceptable Use Policy, 4.5, <https://github.com/meta-llama/llama-models/blob/main/models/llama4/USE_POLICY.md>, no effective date shown, read 22 December 2026.

Covers the same subjects for the weights; the policy also lists harassment, defamation, impersonation, disinformation and unlicensed professional practice. Public officials, journalism, political work and lobbying: not addressed in the Llama 4 Acceptable Use Policy.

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

**API account**

> "In Standard mode, you pay standard prices and your content is not used to train Meta models. Every model on this page is available in Standard mode, and on Model API it's the only mode."
> — Meta Model API docs, Pricing and rate limits, <https://dev.meta.ai/docs/pricing-rate-limits>, no date shown, read 22 December 2026.

> "Meta will collect, use, process, and share such data as a “Service Provider” or “Processor” (each as defined in the MGPT) to you in relation to your use of the Services, and will not use Content submitted in a request to the Standard Services to train Meta Models. You agree to comply with the MGPT when Meta acts as your Service Provider or Processor. You authorize Meta to engage subprocessors included in the list located here, as may be updated by Meta from time to time."
> — Meta Model API Terms of Service, §5.1, <https://dev.meta.ai/legal/terms-of-service>, last updated December 2, 2026, read 22 December 2026.

> "Does Model API support Zero Data Retention (ZDR)?"
> — Meta AI developer help index, <https://dev.meta.ai/help>, no date shown, read 22 December 2026.

> "Zero data retention (ZDR) is priced at parity with Standard mode."
> — Meta Model API docs, Pricing and rate limits, <https://dev.meta.ai/docs/pricing-rate-limits>, no date shown, read 22 December 2026.

Covers training, sub-processors and zero retention. The first ZDR line is a question in the help index whose answer was not in the text received; the second is about Muse Voice Transcribe.

**All accounts under the Model API terms**

> "Meta will retain your Content and Usage Data as needed: (i) to provide the Services under these Terms; (ii) to the extent necessary for compliance with applicable laws; (iii) in connection with the exercise of Meta’s rights to use your Content and Usage Data under these Terms; (iv) when our systems flag data for a potential policy violation; and (v) for security, safety, abuse, and policy review and improvements."
> — Meta Model API Terms of Service, §4.4, <https://dev.meta.ai/legal/terms-of-service>, last updated December 2, 2026, read 22 December 2026.

> "monitor, including through automated or manual (human) review, your use of the Services to assess compliance with these Terms and applicable laws;"
> — Meta Model API Terms of Service, §10.3, <https://dev.meta.ai/legal/terms-of-service>, last updated December 2, 2026, read 22 December 2026.

> "and that the laws of the State of California will govern these Terms and any such Claim, without regard to conflict of law provisions."
> — Meta Model API Terms of Service, Exhibit A, <https://dev.meta.ai/legal/terms-of-service>, last updated December 2, 2026, read 22 December 2026.

> "You agree to arbitrate Claims between you and Meta Platforms, Inc."
> — Meta Model API Terms of Service, Exhibit A §1.a, <https://dev.meta.ai/legal/terms-of-service>, last updated December 2, 2026, read 22 December 2026.

Covers retention, human review, law and arbitration (for users in the United States). Storage location: not addressed in the Terms of Service text read.

**Llama 4 weights**

> "This Agreement will be governed and construed under the laws of the State of California without regard to choice of law principles"
> — Llama 4 Community License Agreement, §7, <https://github.com/meta-llama/llama-models/blob/main/models/llama4/LICENSE>, effective April 5, 2025, read 22 December 2026.

Covers governing law.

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

## J. Enforcement

**All accounts under the Model API terms**

> "Meta may immediately terminate these Terms at any time, for any reason, by: (i) deleting or removing access to your Account; (ii) removing your access to the Services; or (iii) giving notice to you, such as by email and/or placing a notice in your Account. Meta may suspend your access to the Services: (A) to prevent a security risk or other credible risk of harm or liability to us, the Services, or any third party; (B) if required by law; or (C) for repeated violations or a material violation of these Terms."
> — Meta Model API Terms of Service, §15.3, <https://dev.meta.ai/legal/terms-of-service>, last updated December 2, 2026, read 22 December 2026.

> "Meta may, at its sole discretion, add, change, or remove functionality, features, or other aspects of the Services (including the availability of certain Meta Materials accessible through the Services), and throttle, limit, suspend, or terminate your access to the Services at any time without notice to you"
> — Meta Model API Terms of Service, §11, <https://dev.meta.ai/legal/terms-of-service>, last updated December 2, 2026, read 22 December 2026.

> "you may not create a new Account to bypass the termination or prohibition."
> — Meta Model API Terms of Service, §3.1, <https://dev.meta.ai/legal/terms-of-service>, last updated December 2, 2026, read 22 December 2026.

**Muse Code subscription**

> "When your subscription is revoked, you lose access immediately instead of at the end of your billing cycle."
> — Muse Code docs, Subscriptions, <https://dev.meta.ai/docs/muse-code/subscriptions>, no date shown, read 22 December 2026.

> "Policy violation: your account violates the Model API terms, Meta's Community Standards(opens in new tab) or Meta Subscription Terms of Service(opens in new tab)."
> — Muse Code docs, Subscriptions, <https://dev.meta.ai/docs/muse-code/subscriptions>, no date shown, read 22 December 2026.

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

Covers promotional credits, a free pilot, an open-source SDK and weights without a fee. A free tier and nonprofit, open-source, research or partner programmes: not addressed in the Pricing and rate limits page or the Subscriptions page.

## L. Documents not read, and why

- Read in part: Meta Model API Terms of Service (all sections but the later parts of the exhibits), Coding agents, Agent frameworks, Pricing and rate limits, Extending and automating, and the SDK documentation pages (beginnings and word search).
- Meta Subscription Terms of Service, Meta Global Processor Terms, Data Security Terms, Privacy Policy, Community Payment Terms and the sub-processor list (all on www.facebook.com): the host is not allowed by this session's network settings.
- Supplemental Managed Accounts Terms (forwork.meta.com): not opened.
- Meta Model API Model Designation and Geographic Use Policy: address not found; a guessed address returned HTTP 404.
- Meta AI terms, ai.meta.com, www.llama.com and developer.meta.com pages, including the Muse Code product page and plan announcement: the hosts are not allowed by this session's network settings.
- Llama API terms of service and data commitments (llama.developer.meta.com): the host is not allowed by this session's network settings.
- Answers inside the dev.meta.ai help index: the text received held the questions only.
- Licences of open-weight models other than Llama 4: not opened.
