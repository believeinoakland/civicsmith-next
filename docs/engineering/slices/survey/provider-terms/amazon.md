# Amazon (Kiro plans and CLI; Amazon Bedrock)

Kinds of account covered: Kiro individual (Free, Pro, Pro+, Pro Max, Power, by social login or AWS Builder ID); Kiro team and enterprise (seats and credit pools, by IAM Identity Center or an external identity provider); AWS account (Amazon Bedrock API). "Read" below means the text was opened directly; long documents (the Service Terms, the third-party model terms, the FAQs) were read in the sections on these products and searched for the rest.

## A. Governing documents

- AWS Customer Agreement, <https://aws.amazon.com/agreement/>, last updated October 29, 2026, read 22 December 2026.
- AWS Service Terms, <https://aws.amazon.com/service-terms/>, last updated December 4, 2026, read 22 December 2026.
- AWS Acceptable Use Policy, <https://aws.amazon.com/aup/>, no effective date shown, read 22 December 2026.
- AWS Responsible AI Policy, <https://aws.amazon.com/ai/responsible-ai/policy/>, no effective date shown, read 22 December 2026.
- Third-party model terms on Amazon Bedrock, <https://aws.amazon.com/legal/bedrock/third-party-models/>, separate dates for each supplier's terms, read 22 December 2026.
- Kiro License, <https://kiro.dev/license/>, no effective date shown (©2026), read 22 December 2026.
- Kiro FAQ, <https://kiro.dev/faq/>, no effective date shown, read 22 December 2026.
- Kiro pricing, <https://kiro.dev/pricing/>, no effective date shown, read 22 December 2026.
- Kiro docs, Authentication, <https://kiro.dev/docs/getting-started/authentication/>, no date recorded, read 22 December 2026.
- Kiro docs, Headless mode, <https://kiro.dev/docs/cli/headless/>, no date recorded, read 22 December 2026.
- Kiro docs, API key governance, <https://kiro.dev/docs/enterprise/governance/api-keys/>, page updated November 30, 2026, read 22 December 2026.
- Kiro docs, Data protection, <https://kiro.dev/docs/privacy-and-security/data-protection/>, no date recorded, read 22 December 2026.
- Kiro docs, ACP integrations, <https://kiro.dev/docs/acp/>, no date recorded, read 22 December 2026.
- Kiro docs, Shared Kiro Crew, <https://kiro.dev/docs/crew/shared-crews/>, no date recorded, read 22 December 2026.
- Kiro for Students, <https://kiro.dev/students/>, no effective date shown, read 22 December 2026.
- Kiro for Startups, <https://kiro.dev/startups/>, no effective date shown, read 22 December 2026.
- Amazon Bedrock FAQs, <https://aws.amazon.com/bedrock/faqs/>, no effective date shown, read 22 December 2026.
- AWS Nonprofit Credit Program, <https://aws.amazon.com/government-education/nonprofits/nonprofit-credit-program/>, no effective date shown, read 22 December 2026.
- AWS Free Tier, <https://aws.amazon.com/free/>, no effective date shown, read 22 December 2026.

> "The Kiro IDE and Kiro CLI are each licensed to you as “AWS Content” under the AWS Customer Agreement or other written agreement with us governing your use of AWS services, and the AWS Intellectual Property License."
> — Kiro License, <https://kiro.dev/license/>, no effective date shown (©2026), read 22 December 2026.

Covers the Kiro programs, all kinds of account.

> "If you purchase your Kiro subscription on a payment portal powered by Stripe, then for purposes of your use of Kiro, Amazon Web Services, Inc. is the AWS Contracting Party under the Agreement."
> — AWS Service Terms, §50.14.1, <https://aws.amazon.com/service-terms/>, last updated December 4, 2026, read 22 December 2026.

Covers Kiro individual subscriptions bought by card.

> "Third-party models are available to you on Amazon Bedrock as “Third-Party Content”. By using a third-party model, you agree to the applicable terms here."
> — AWS Service Terms, §50.12.1, <https://aws.amazon.com/service-terms/>, last updated December 4, 2026, read 22 December 2026.

Covers Bedrock: each supplier's model terms apply in addition.

## B. Credential

**Kiro individual**

> "GitHub, Google, and AWS Builder ID — choose the provider, authenticate in your browser, and authorize the Kiro app (on GitHub, the app to authorize appears as kirodotdev)."
> — Kiro docs, Authentication, <https://kiro.dev/docs/getting-started/authentication/>, no date recorded, read 22 December 2026.

> "For CI/CD pipelines and automation scripts, you can authenticate using an API key instead of interactive sign-in."
> — Kiro docs, Authentication, <https://kiro.dev/docs/getting-started/authentication/>, no date recorded, read 22 December 2026.

> "API key based authentication is only available for Kiro Pro, Pro+, Pro Max, and Power subscribers. If you are using a subscription managed by an administrator, your Kiro admin needs to enable API key authentication first."
> — Kiro docs, Authentication, <https://kiro.dev/docs/getting-started/authentication/>, no date recorded, read 22 December 2026.

> "Create a new API key and copy it. The full key value is only shown at creation time."
> — Kiro docs, Authentication, <https://kiro.dev/docs/getting-started/authentication/>, no date recorded, read 22 December 2026.

> "API keys are long-lived credentials. Store them securely and rotate them according to your organization's credential policy. If a key is compromised, revoke it immediately in the Kiro web console."
> — Kiro docs, Authentication, <https://kiro.dev/docs/getting-started/authentication/>, no date recorded, read 22 December 2026.

> "API keys are associated with your user account."
> — Kiro docs, Headless mode, <https://kiro.dev/docs/cli/headless/>, no date recorded, read 22 December 2026.

Covers both credentials, who makes them, and storage; the example key in the same page begins `ksk_`. No statement was found that the key itself shows the plan.

> "To check which authentication method is active, run kiro-cli whoami. Credits consumed using the API key are decremented from your subscription credits."
> — Kiro docs, Authentication, <https://kiro.dev/docs/getting-started/authentication/>, no date recorded, read 22 December 2026.

Covers how the active credential is identified and what it spends.

> "When a session you signed in to with AWS IAM Identity Center or AWS Builder ID expires, Kiro IDE shows Your Kiro session expired."
> — Kiro docs, Authentication, <https://kiro.dev/docs/getting-started/authentication/>, no date recorded, read 22 December 2026.

Covers expiry of a sign-in; no length was found in the page.

**Kiro team and enterprise**

> "By default, the ability to generate API keys is turned off."
> — Kiro docs, API key governance, <https://kiro.dev/docs/enterprise/governance/api-keys/>, page updated November 30, 2026, read 22 December 2026.

> "The key is the Crew's identity. The machine that runs the Crew uses it to run inference and to connect to Kiro, while your teammates never handle it and sign in with their own Kiro logins."
> — Kiro docs, Shared Kiro Crew, <https://kiro.dev/docs/crew/shared-crews/>, no date recorded, read 22 December 2026.

Covers administrator control of user keys, and the separate key for a shared Crew.

**AWS account (Bedrock)**

> "AWS log-in credentials and private keys generated by the Services are for your internal use only and you will not sell, transfer or sublicense them to any other entity or person, except that you may disclose your private key to your agents and subcontractors performing work on your behalf."
> — AWS Customer Agreement, §2.4, <https://aws.amazon.com/agreement/>, last updated October 29, 2026, read 22 December 2026.

> "You are responsible for properly configuring and using the Services and otherwise taking appropriate action to secure, protect and backup your accounts and Your Content"
> — AWS Customer Agreement, §2.3, <https://aws.amazon.com/agreement/>, last updated October 29, 2026, read 22 December 2026.

Covers who may hold AWS credentials; the page on Bedrock API keys (form, life, renewal) was not read (see L).

## C. Use through other software

**Kiro, all plans**

> "Kiro subscriptions can be used with Kiro IDE, Kiro CLI, Kiro Web, Kiro for iOS and Android apps, Kiro Crew, ACP compatible IDEs, and automation in software development (ex: reviews during CI/CD). Use through third-party automation harnesses (such as OpenClaw) that route requests outside of Kiro's native interfaces is not permitted."
> — Kiro FAQ, <https://kiro.dev/faq/>, no effective date shown, read 22 December 2026.

Covers which software a subscription may be used through, and which not.

> "Compatible editors | Third-party clients using standard ACP and supported extensions | The Kiro agent inside an existing editor workflow"
> — Kiro docs, ACP integrations, <https://kiro.dev/docs/acp/>, no date recorded, read 22 December 2026.

> "Custom integrations | Purpose-built ACP clients | A client-owned interface around negotiated Kiro agent capabilities"
> — Kiro docs, ACP integrations, <https://kiro.dev/docs/acp/>, no date recorded, read 22 December 2026.

> "Standard ACP covers the portable client-agent contract, including initialization, sessions, prompts, cancellation, updates, and permission requests. A compatible client can use Kiro without implementing Kiro-specific UI."
> — Kiro docs, ACP integrations, <https://kiro.dev/docs/acp/>, no date recorded, read 22 December 2026.

Covers other software driving the Kiro agent through the Agent Client Protocol.

> "Headless mode lets you run Kiro CLI as part of your CI/CD pipeline to automate code reviews, generate tests, or troubleshoot build failures without an interactive terminal. Authenticate with a stored login or an API key, pass a prompt, and Kiro executes it end-to-end."
> — Kiro docs, Headless mode, <https://kiro.dev/docs/cli/headless/>, no date recorded, read 22 December 2026.

> "Developers can use API keys for executing automation scripts with Kiro CLI in their local machine or remote environment like CI/CD pipelines."
> — Kiro docs, API key governance, <https://kiro.dev/docs/enterprise/governance/api-keys/>, page updated November 30, 2026, read 22 December 2026.

Covers the program run by scripts and on a machine other than the user's own.

> "You need a machine to run the Crew, such as an Amazon EC2 instance, a server, or a cloud desktop."
> — Kiro docs, Shared Kiro Crew, <https://kiro.dev/docs/crew/shared-crews/>, no date recorded, read 22 December 2026.

Covers a server route for enterprise accounts.

**AWS account (Bedrock)**

> "Neither you nor any End User will use the AWS Content or Services in any manner or for any purpose other than as expressly permitted by this Agreement."
> — AWS Customer Agreement, §6.4, <https://aws.amazon.com/agreement/>, last updated October 29, 2026, read 22 December 2026.

> "With the comprehensive capabilities of Amazon Bedrock, you can experiment with a variety of top FMs, customize them privately with your data […] and you can securely integrate and deploy generative AI capabilities into your applications using the AWS services you are already familiar with."
> — Amazon Bedrock FAQs, <https://aws.amazon.com/bedrock/faqs/>, no effective date shown, read 22 December 2026.

Covers calling models from the customer's own applications.

## D. Who may use it

**Kiro individual**

> "API keys are associated with your user account."
> — Kiro docs, Headless mode, <https://kiro.dev/docs/cli/headless/>, no date recorded, read 22 December 2026.

> "Unless explicitly permitted by the Service Terms, you will only create one account per email address."
> — AWS Customer Agreement, §2.1, <https://aws.amazon.com/agreement/>, last updated October 29, 2026, read 22 December 2026.

> "you are responsible for all activities that occur under your account, regardless of whether the activities are authorized by you or undertaken by you, your employees or a third party (including your contractors, agents or End Users)"
> — AWS Customer Agreement, §2.1, <https://aws.amazon.com/agreement/>, last updated October 29, 2026, read 22 December 2026.

Covers the tie of keys to one user, and responsibility for others who act under an account. No sentence expressly barring or allowing sharing of one individual Kiro plan was found in the documents listed in A.

**Kiro team and enterprise**

> "For team and enterprise usage, the default pricing model now uses credit pooling. Admins can purchase seats and assign 2 or more seats to a credit pool. Each seat adds 500 included credits per month to the pool and all seat holders in a pool can share credits."
> — Kiro FAQ, <https://kiro.dev/faq/>, no effective date shown, read 22 December 2026.

> "Everyone you add has the same access to the machine. The Crew's sessions run as one OS account on its machine, so each person works with the same files, repositories, tools, credentials, and settings, whoever starts the session."
> — Kiro docs, Shared Kiro Crew, <https://kiro.dev/docs/crew/shared-crews/>, no date recorded, read 22 December 2026.

> "Shared Kiro Crew requires IAM Identity Center. It works only with a credit pool."
> — Kiro docs, Shared Kiro Crew, <https://kiro.dev/docs/crew/shared-crews/>, no date recorded, read 22 December 2026.

Covers several people in one organization.

**AWS account (Bedrock)**

> "You are responsible for End Users’ use of Your Content and the Services, and for their compliance with your obligations under this Agreement. If you become aware of any violation of your obligations under this Agreement caused by an End User, you will immediately suspend access to Your Content and the Services by such End User."
> — AWS Customer Agreement, §2.5, <https://aws.amazon.com/agreement/>, last updated October 29, 2026, read 22 December 2026.

Covers end users of a customer's application. Volunteers or members of a group: not addressed in the AWS Customer Agreement, the AWS Service Terms §50, or the Kiro pages listed in A.

## E. Serving others

> "You consent to our use of Your Content to provide the Services to you and any End Users."
> — AWS Customer Agreement, §6.1, <https://aws.amazon.com/agreement/>, last updated October 29, 2026, read 22 December 2026.

> "Neither you nor any End User will, or will attempt to (a) reverse engineer, disassemble, or decompile the Services or AWS Content or apply any other process or procedure to derive the source code of any software included in the Services or AWS Content (except to the extent applicable law doesn’t allow this restriction), (b) access or use the Services or AWS Content in a way intended to avoid incurring fees or exceeding usage limits or quotas, or (c) resell the Services or AWS Content."
> — AWS Customer Agreement, §6.4, <https://aws.amazon.com/agreement/>, last updated October 29, 2026, read 22 December 2026.

> "You are responsible for providing legally adequate privacy notices to End Users of your products or services that use any AI Service and obtaining any necessary consent from such End Users for the processing of AI Content"
> — AWS Service Terms, §50.4, <https://aws.amazon.com/service-terms/>, last updated December 4, 2026, read 22 December 2026.

Covers products that use the services for end users, and resale, for all kinds of account under the AWS Customer Agreement.

> "Except where permitted by the AI Service, you may not use an AI Service to generate Content for the express purpose of training an AI model or service or developing a substantially similar AI model or service."
> — AWS Service Terms, §50.5, <https://aws.amazon.com/service-terms/>, last updated December 4, 2026, read 22 December 2026.

Covers use of output to build models or similar services.

## F. Automation

**Kiro**

> "Kiro Crew is an open source workspace for development that runs on your own machine and keeps working across sessions. It remembers your projects and preferences, turns corrections into lasting lessons, runs scheduled and long-running tasks unattended, and coordinates multiple agents in parallel."
> — Kiro FAQ, <https://kiro.dev/faq/>, no effective date shown, read 22 December 2026.

> "Set up [scheduled tasks](/docs/web/automations/) to run recurring work on a schedule. Available for Kiro Pro, Pro+, Pro Max, and Power subscribers."
> — Kiro FAQ, <https://kiro.dev/faq/>, no effective date shown, read 22 December 2026.

> "Use through third-party automation harnesses (such as OpenClaw) that route requests outside of Kiro's native interfaces is not permitted."
> — Kiro FAQ, <https://kiro.dev/faq/>, no effective date shown, read 22 December 2026.

> "Since there is no user to approve tool calls, local V3 sessions can use --trust-all-tools for session-wide approval or --trust-tools with a comma-separated list of tool IDs."
> — Kiro docs, Headless mode, <https://kiro.dev/docs/cli/headless/>, no date recorded, read 22 December 2026.

Covers unattended, scheduled and agent use of Kiro. "ex: reviews during CI/CD" in the sentence quoted in C names automation "in software development".

**AWS account (Bedrock)**

> "create managed agents that execute complex business tasks"
> — Amazon Bedrock FAQs, <https://aws.amazon.com/bedrock/faqs/>, no effective date shown, read 22 December 2026.

Covers agents. A limit on unattended use of Bedrock: not addressed in the AWS Customer Agreement or AWS Service Terms §50.12.

## G. Output and subject matter

All kinds of account.

> "The output that you generate using AI Services is Your Content. Due to the nature of machine learning, output may not be unique across customers and the Services may generate the same or similar results across customers."
> — AWS Service Terms, §50.2, <https://aws.amazon.com/service-terms/>, last updated December 4, 2026, read 22 December 2026.

Covers ownership of output.

> "You may not use, or facilitate or allow others to use, the AI/ML Services:"
> — AWS Responsible AI Policy, <https://aws.amazon.com/ai/responsible-ai/policy/>, no effective date shown, read 22 December 2026.

> "for intentional disinformation or deception;"
> — AWS Responsible AI Policy, <https://aws.amazon.com/ai/responsible-ai/policy/>, no effective date shown, read 22 December 2026.

> "to violate the privacy rights of others, including unlawful tracking, monitoring, and identification;"
> — AWS Responsible AI Policy, <https://aws.amazon.com/ai/responsible-ai/policy/>, no effective date shown, read 22 December 2026.

> "to depict a person’s voice or likeness without their consent or other appropriate rights, including unauthorized impersonation and non-consensual sexual imagery;"
> — AWS Responsible AI Policy, <https://aws.amazon.com/ai/responsible-ai/policy/>, no effective date shown, read 22 December 2026.

> "to harass, harm, or encourage the harm of individuals or specific groups;"
> — AWS Responsible AI Policy, <https://aws.amazon.com/ai/responsible-ai/policy/>, no effective date shown, read 22 December 2026.

Covers real people, tracking and likeness.

> "If you use the AI/ML Services to make consequential decisions, you must evaluate the potential risks of your use case and implement appropriate human oversight, testing, and other use case-specific safeguards to mitigate such risks. Consequential decisions include those impacting a person’s fundamental rights, health, or safety (e.g., medical diagnosis, judicial proceedings, access to critical benefits like housing or government benefits, opportunities like education, decisions to hire or terminate employees, or access to lending/credit, and providing legal, financial, or medical advice). You agree to provide information about your intended uses of the AI/ML Services and compliance with this Policy upon request."
> — AWS Responsible AI Policy, <https://aws.amazon.com/ai/responsible-ai/policy/>, no effective date shown, read 22 December 2026.

Covers legal matters and decisions that affect people.

> "You and your end users are responsible for all decisions made, advice given, actions taken, and failures to take action based on your use of AI/ML Services."
> — AWS Responsible AI Policy, <https://aws.amazon.com/ai/responsible-ai/policy/>, no effective date shown, read 22 December 2026.

> "for any illegal or fraudulent activity;"
> — AWS Acceptable Use Policy, <https://aws.amazon.com/aup/>, no effective date shown, read 22 December 2026.

> "to distribute, publish, send, or facilitate the sending of unsolicited mass email or other messages, promotions, advertising, or solicitations (or “spam”)."
> — AWS Acceptable Use Policy, <https://aws.amazon.com/aup/>, no effective date shown, read 22 December 2026.

Covers unlawful use and mass messages.

> "Amazon Rekognition may not be used for sustained surveillance of a specific person without following an independent review process that is designed to protect civil liberties or equivalent human rights"
> — AWS Service Terms, §50.8.3, <https://aws.amazon.com/service-terms/>, last updated December 4, 2026, read 22 December 2026.

Covers biometrics in a separate service, Amazon Rekognition, by law enforcement agencies.

Public officials, public records, journalism, research, public-interest work, political or advocacy work and lobbying: not addressed in the AWS Acceptable Use Policy or the AWS Responsible AI Policy. The terms of each third-party model's supplier apply as well and are not quoted here.

## H. Data

**Kiro individual**

> "We may use certain content from Kiro Free Tier and Kiro individual subscribers for service improvement. Users that have a paid Kiro subscription and access it through a social login provider (like GitHub or Google) or through AWS Builder ID are considered individual subscribers. Content that Kiro may use for service improvement includes, for example, your questions to Kiro, other inputs you provide, and the responses and code that Kiro generates. Kiro may use this content, for example, to provide better responses to common questions, fix Kiro operational issues, for de-bugging, or for model training."
> — Kiro docs, Data protection, <https://kiro.dev/docs/privacy-and-security/data-protection/>, no date recorded, read 22 December 2026.

> "You can opt out of content collection at any time using the opt-out mechanism described in our [documentation](/docs/privacy-and-security/data-protection/#opt-out-of-data-sharing)."
> — Kiro FAQ, <https://kiro.dev/faq/>, no effective date shown, read 22 December 2026.

> "If you are a Kiro Free Tier user or a Kiro individual subscriber, your content, such as prompts and responses, will be stored in the US East (N. Virginia) Region."
> — Kiro docs, Data protection, <https://kiro.dev/docs/privacy-and-security/data-protection/>, no date recorded, read 22 December 2026.

> "Accordingly, for Free Tier users we may store your inputs for up to 60 days (unless otherwise required by law) for the purposes of detecting activity that violates the Agreement and improving our ability to detect this activity."
> — Kiro docs, Data protection, <https://kiro.dev/docs/privacy-and-security/data-protection/>, no date recorded, read 22 December 2026.

Covers training, opt-out, location and retention.

**Kiro team and enterprise**

> "We do not use content from Kiro enterprise users for service improvement."
> — Kiro docs, Data protection, <https://kiro.dev/docs/privacy-and-security/data-protection/>, no date recorded, read 22 December 2026.

> "If you are a Kiro enterprise user, your content, such as prompts and responses, may be stored in the region where your profile is configured in order to provide and maintain the service (for example: prompt logging, daily activity report), but it will not be used for service improvement."
> — Kiro docs, Data protection, <https://kiro.dev/docs/privacy-and-security/data-protection/>, no date recorded, read 22 December 2026.

> "Enterprise admins can configure Kiro to collect user activity reports for the users in their organization."
> — Kiro FAQ, <https://kiro.dev/faq/>, no effective date shown, read 22 December 2026.

Covers training, location and what administrators can see.

**Kiro, all**

> "When Global routing applies, requests may be processed in supported commercial AWS Regions worldwide, including Regions outside your Kiro profile's geography. This does not change where Kiro stores your content."
> — Kiro docs, Data protection, <https://kiro.dev/docs/privacy-and-security/data-protection/>, no date recorded, read 22 December 2026.

> "Classifier-flagged traffic will be subject to potential human review performed by AWS, and we may review flagged traffic for abuse."
> — Kiro docs, Data protection, <https://kiro.dev/docs/privacy-and-security/data-protection/>, no date recorded, read 22 December 2026.

Covers processing location, and human review for certain models, which the page names together with 30-day retention.

**AWS account (Bedrock)**

> "No, AWS and the third-party model providers will not use any inputs to or outputs from Amazon Bedrock to train Amazon Nova, Amazon Titan, or any third-party models."
> — Amazon Bedrock FAQs, <https://aws.amazon.com/bedrock/faqs/>, no effective date shown, read 22 December 2026.

> "No. Users' inputs and model outputs are not shared with any model providers."
> — Amazon Bedrock FAQs, <https://aws.amazon.com/bedrock/faqs/>, no effective date shown, read 22 December 2026.

> "Any customer content processed by Amazon Bedrock is encrypted and stored at rest in the AWS Region where you are using Amazon Bedrock."
> — Amazon Bedrock FAQs, <https://aws.amazon.com/bedrock/faqs/>, no effective date shown, read 22 December 2026.

> "For certain models identified on the Bedrock abuse detection page, as part of providing the Service, Amazon Bedrock stores Service inputs and outputs for up to 30 days (unless otherwise required by law) solely to detect activity that violates our, or third-party model providers’, terms of service or use policies. If we detect a potential violation, you agree and instruct that we may review the Service inputs and outputs to determine if a violation has occurred."
> — AWS Service Terms, §50.12.2, <https://aws.amazon.com/service-terms/>, last updated December 4, 2026, read 22 December 2026.

> "We may share information, that does not include Your Content, about your use of a third-party model with the provider of that third-party model."
> — AWS Service Terms, §50.12.5, <https://aws.amazon.com/service-terms/>, last updated December 4, 2026, read 22 December 2026.

> "We will not access or use Your Content except as necessary to maintain or provide the Services, or as necessary to comply with the law or a binding order of a governmental body."
> — AWS Customer Agreement, §1.4, <https://aws.amazon.com/agreement/>, last updated October 29, 2026, read 22 December 2026.

> "The Governing Laws, without reference to conflict of law rules, govern this Agreement and any dispute of any sort that might arise between you and us."
> — AWS Customer Agreement, §11.4, <https://aws.amazon.com/agreement/>, last updated October 29, 2026, read 22 December 2026.

Covers training, sharing, location, retention and governing law; "Governing Laws" is set by a table for each AWS Contracting Party. A sub-processor list is published at <https://aws.amazon.com/compliance/sub-processors/> (last updated December 14, 2026; opened, not quoted).

## I. Registration or approval

> "A compatible client can use Kiro without implementing Kiro-specific UI."
> — Kiro docs, ACP integrations, <https://kiro.dev/docs/acp/>, no date recorded, read 22 December 2026.

> "To enable users to configure their own API keys:"
> — Kiro docs, API key governance, <https://kiro.dev/docs/enterprise/governance/api-keys/>, page updated November 30, 2026, read 22 December 2026.

> "Under Kiro settings, toggle Enable users to generate API keys to On."
> — Kiro docs, API key governance, <https://kiro.dev/docs/enterprise/governance/api-keys/>, page updated November 30, 2026, read 22 December 2026.

Covers administrator permission for keys in managed accounts. A client id or registration of outside software with Kiro: not addressed in the Kiro pages listed in A.

> "To access the Services, you must have an AWS account associated with a valid email address and a valid form of payment."
> — AWS Customer Agreement, §2.1, <https://aws.amazon.com/agreement/>, last updated October 29, 2026, read 22 December 2026.

> "You do not need an AWS account to use Kiro."
> — Kiro FAQ, <https://kiro.dev/faq/>, no effective date shown, read 22 December 2026.

> "You agree to provide information about your intended uses of the AI/ML Services and compliance with this Policy upon request."
> — AWS Responsible AI Policy, <https://aws.amazon.com/ai/responsible-ai/policy/>, no effective date shown, read 22 December 2026.

Covers what is needed to begin, and information on request.

## J. Enforcement

> "We may investigate any suspected violation of this Policy, and remove or disable access to any content or resource that violates this Policy. You agree to cooperate with us to remedy any violation."
> — AWS Acceptable Use Policy, <https://aws.amazon.com/aup/>, no effective date shown, read 22 December 2026.

> "When determining whether there has been a violation of this Policy, we may consider your ability and willingness to comply with this Policy, including the policies and processes you have in place to prevent or identify and remove any prohibited content or activity."
> — AWS Acceptable Use Policy, <https://aws.amazon.com/aup/>, no effective date shown, read 22 December 2026.

> "We may suspend your or any End User’s right to access or use any portion or all of the Services immediately upon notice to you if we reasonably determine:"
> — AWS Customer Agreement, §4.1, <https://aws.amazon.com/agreement/>, last updated October 29, 2026, read 22 December 2026.

> "you are, or any End User is, in material breach of this Agreement;"
> — AWS Customer Agreement, §4.1(b), <https://aws.amazon.com/agreement/>, last updated October 29, 2026, read 22 December 2026.

> "We may terminate this Agreement for any reason by providing you at least 30 days’ advance notice."
> — AWS Customer Agreement, §5.2(a), <https://aws.amazon.com/agreement/>, last updated October 29, 2026, read 22 December 2026.

> "Either party may terminate this Agreement for cause if the other party is in material breach of this Agreement and the material breach remains uncured for a period of 30 days from receipt of notice by the other party."
> — AWS Customer Agreement, §5.2(b)(i), <https://aws.amazon.com/agreement/>, last updated October 29, 2026, read 22 December 2026.

> "We may modify this Agreement (including any Policies) at any time by posting a revised version on the AWS Site or by otherwise notifying you in accordance with Section 11.10."
> — AWS Customer Agreement, §10, <https://aws.amazon.com/agreement/>, last updated October 29, 2026, read 22 December 2026.

> "Abuse, or failure to address abuse, of Kiro or models available via Kiro may result in suspension or termination of your access to Kiro. If you believe that your use has been inaccurately identified as in violation of our terms and policies, contact support for assistance."
> — Kiro docs, Data protection, <https://kiro.dev/docs/privacy-and-security/data-protection/>, no date recorded, read 22 December 2026.

Covers investigation, suspension, termination, notice, changes and the route to contest, for all kinds of account.

## K. Openings

> "New users can start with the perpetual Kiro Free tier, which includes 50 credits per month."
> — Kiro FAQ, <https://kiro.dev/faq/>, no effective date shown, read 22 December 2026.

> "The AWS Nonprofit Credit Program provides access to up to $5,000 USD in AWS Promotional Credit, helping to offset costs for nonprofits associated with implementing cloud-based solutions."
> — AWS Nonprofit Credit Program, <https://aws.amazon.com/government-education/nonprofits/nonprofit-credit-program/>, no effective date shown, read 22 December 2026.

> "The AWS Nonprofit Credit Program is available to nonprofits with 501(c)(1), 501(c)(3), 501(c)(8), 501(c)(9), 501(c)(11), 501(c)(12), 501(c)(14), and 501(c)(15) designations and public libraries with valid 501(c)(3) status or licensed within the Institute of Museum and Library Services database. Organizations with annual operating budgets of any size are eligible."
> — AWS Nonprofit Credit Program, <https://aws.amazon.com/government-education/nonprofits/nonprofit-credit-program/>, no effective date shown, read 22 December 2026.

> "When you create a new AWS Free Tier account, you get $100 in credits immediately. As you explore key services, you can earn up to $100 more."
> — AWS Free Tier, <https://aws.amazon.com/free/>, no effective date shown, read 22 December 2026.

> "Once verified, you will have access to 1,000 credits per month for one full year. No credit card required."
> — Kiro for Students, <https://kiro.dev/students/>, no effective date shown, read 22 December 2026.

> "You will receive up to 1-year’s worth of Kiro Pro+ credits at the tier you selected."
> — Kiro for Startups, <https://kiro.dev/startups/>, no effective date shown, read 22 December 2026.

> "Kiro Crew is an open-source development workspace that runs on your machine and keeps working across sessions, it’s free"
> — Kiro FAQ, <https://kiro.dev/faq/>, no effective date shown, read 22 December 2026.

Covers the free tier, nonprofit credit, new-account credit, students, startups and the open-source program.

## L. Documents not read, and why

- Read in part: AWS Service Terms (§1.24 and §50.1 to §50.16, with a word search of the rest), third-party model terms (opening lines only), AWS Customer Agreement (all but the later sub-sections of §11.5 and the definitions), Bedrock FAQs, Nonprofit Credit Program and Free Tier pages (word search).
- Amazon Bedrock User Guide, pages on API keys, data protection and abuse detection (docs.aws.amazon.com): the host is not allowed by this session's network settings.
- AWS Intellectual Property License: not opened.
- AWS Data Processing Addendum: not opened.
- AWS Privacy Notice: not opened.
- Kiro docs, "Kiro Excluded Models" list and the remaining Kiro documentation pages: the models page was opened and not read for this form; the others were not opened.
- Each supplier's own terms inside the third-party model terms page: opened, not quoted, because they name other providers.
