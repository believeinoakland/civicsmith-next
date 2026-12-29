# StepFun

Accounts covered: individual or business subscription (Step Plan); API account (pay-as-you-go); programme participants (Startup Program, Builder Program). A separate team plan or enterprise contract is not described in the documents read.

## A. Documents that govern it
- StepFun Terms of Service, effective August 7, 2026, https://platform.stepfun.ai/docs/en/agreement/userservice
- Privacy Policy, effective August 7, 2026, https://platform.stepfun.ai/docs/en/agreement/userprivacy
- Data Processing Agreement, effective November 28, 2025, https://platform.stepfun.ai/docs/en/agreement/dataprocess
- Step Plan Paid Service Agreement, effective 16/03/2026, https://platform.stepfun.ai/docs/en/step-plan/paid-service-agreement
- Step Plan Overview, Quick Start, Tool Integration Overview, no dates shown.
- Step Code program: MIT, https://github.com/stepfun-ai/step-code

Order of precedence for the plan:
> “This Agreement constitutes an integral part of the StepFun Open Platform’s Terms of Services and Privacy Policy. In the event of any inconsistency between this Agreement and the aforementioned documents, the provisions of this Agreement shall prevail with respect to matters related to the Services.”
> — Step Plan Paid Service Agreement, https://platform.stepfun.ai/docs/en/step-plan/paid-service-agreement; effective 16/03/2026; read 22 December 2026.

Program licence:
> “The default license for Step Code first-party code is MIT, with the project attribution recorded in NOTICE.”
> — Step Code LICENSE-STATUS, https://github.com/stepfun-ai/step-code/blob/main/LICENSE-STATUS.md; no effective date shown; read 22 December 2026.

Order of precedence for personal data:
> “This Data Processing Agreement ("DPA") is incorporated into and forms part of the Terms of Service or other agreement between Customer and StepFun that references this DPA and governs Customer's use of the Services (the "Agreement").”
> — StepFun Data Processing Agreement, https://platform.stepfun.ai/docs/en/agreement/dataprocess; effective November 28, 2025; read 22 December 2026.

> “If there is any conflict between this DPA and the Agreement, this DPA controls.”
> — StepFun Data Processing Agreement, https://platform.stepfun.ai/docs/en/agreement/dataprocess; effective November 28, 2025; read 22 December 2026.

## B. Credential
**Subscription: both**
> “After subscribing, you connect with a valid Step API Key and receive a unified model usage allowance every month.”
> — Step Plan Overview, https://platform.stepfun.ai/docs/en/step-plan/overview; no effective date shown; read 22 December 2026.

> “Step Code signs in with a Step Plan account. This section also prepares the account and API Key that third-party tools need.”
> — Step Plan Quick Start, https://platform.stepfun.ai/docs/en/step-plan/quick-start; no effective date shown; read 22 December 2026.

**How long it lasts, who renews it (Step Code sign-in)**
> “| Step Plan (CN, platform.stepfun.com) | Browser OAuth; credentials refresh automatically | Usage included with Mini / Plus / Pro / Max plans |”
> — Step Code README, https://github.com/stepfun-ai/step-code; no effective date shown; read 22 December 2026.

**Where it is kept**
> “Stored credentials live in ~/.stepcode/auth.json with mode 0600; /logout clears the Step credential.”
> — Step Code README, https://github.com/stepfun-ai/step-code; no effective date shown; read 22 December 2026.

> “It is recommended that you create a new API Key in the console and keep it safe. Do not write it directly into your code repository.”
> — Step Plan Quick Start, https://platform.stepfun.ai/docs/en/step-plan/quick-start; no effective date shown; read 22 December 2026.

**Whether it shows the kind of account**
> “The Step Plan channel consumes subscription Credits. The standard API channel has a separate quota. Requests sent to the standard API address enter the standard API channel; whether they succeed depends on that channel's permissions and account status. A successful call does not mean Step Plan Credits were consumed.”
> — Step Plan Overview, https://platform.stepfun.ai/docs/en/step-plan/overview; no effective date shown; read 22 December 2026.

Covers how the address, and not the key, separates plan use from pay-as-you-go use.
**Who may hold it**
> “You must safeguard your account credentials, passwords, API keys, and other authentication information.”
> — Step Plan Paid Service Agreement, https://platform.stepfun.ai/docs/en/step-plan/paid-service-agreement; effective 16/03/2026; read 22 December 2026.

> “Please do not share your account login information with anyone else. You understand that your account for our Services is limited solely to you.”
> — StepFun Terms of Service, https://platform.stepfun.ai/docs/en/agreement/userservice; effective August 7, 2026; read 22 December 2026.

**subscription (Step Plan)**

> “You and/or third parties shall bear sole responsibility for any consequences arising from the unavailability of the Services, financial losses, data breaches, operational errors, resource abuse, or other issues caused by your failure to safeguard your account, key exposure, device theft, or third-party applications/plugins/tools you install or integrate.”

— Step Plan Paid Service Agreement, https://platform.stepfun.ai/docs/en/step-plan/paid-service-agreement, effective 16/03/2026, read 22 December 2026.
## C. Use through other software
**Subscription**
Allows:
> “Available across platforms: no platform restrictions. One subscription covers mainstream coding and agent toolchains.”
> — Step Plan Overview, https://platform.stepfun.ai/docs/en/step-plan/overview; no effective date shown; read 22 December 2026.

> “Step Plan subscriptions work with Step Code and third-party tools.”
> — Step Plan Tool Integration Overview, https://platform.stepfun.ai/docs/en/step-plan/tool-integrations; no effective date shown; read 22 December 2026.

Limits:
> “The paid services you subscribe to may only be used with access methods, operating environments, applications, tools, and plugins that we support or explicitly state as compatible (as specified on the platform pages). Without our explicit permission, you may not access, invoke, or use the subscribed paid services through unofficial, unauthorized, or unspecified tools, plugins, interfaces, or other methods.”
> — Step Plan Paid Service Agreement, https://platform.stepfun.ai/docs/en/step-plan/paid-service-agreement; effective 16/03/2026; read 22 December 2026.

**The provider's own program run or driven by other software**
> “For API-key access, set STEP_API_KEY=<your_step_api_key> or enter the key in /login; headless runs can also pass --api-key <your_step_api_key>.”
> — Step Code README, https://github.com/stepfun-ai/step-code; no effective date shown; read 22 December 2026.

> “| Headless | step -p "..." | Scripts, CI, batch jobs |”
> — Step Code README, https://github.com/stepfun-ai/step-code; no effective date shown; read 22 December 2026.

**A program on a server and not the user's own machine**
> “In an SSH, server, or container terminal, run step login --no-browser to get an authorization link, then complete sign-in in a browser on this or another device. The command still requires an interactive terminal and does not depend on a local callback port.”
> — Step Code FAQ, https://platform.stepfun.ai/docs/en/step-code/reference/faq; no effective date shown; read 22 December 2026.

**API account**
> “Eligible users can access and integrate our large-model application solutions via API calls to implement relevant AI applications.”
> — StepFun Terms of Service, https://platform.stepfun.ai/docs/en/agreement/userservice; effective August 7, 2026; read 22 December 2026.

**subscription (Step Plan)**

> “Step Plan quota can be used with Step Code and third-party AI coding tools.”

— Step Plan Quick Start, https://platform.stepfun.ai/docs/en/step-plan/quick-start, undated page, read 22 December 2026.

**subscription (Step Plan)**

> “Recommended order for third-party tools: confirm the Step Plan subscription, create an API Key, then configure the tool.”

— Step Plan Quick Start, https://platform.stepfun.ai/docs/en/step-plan/quick-start, undated page, read 22 December 2026.

**subscription (Step Plan)**

> “You understand and acknowledge that to use the corresponding services within your subscription plan, you may be required to independently complete necessary operations such as installing, integrating, and configuring applications/plugins/tools, and to ensure the continuous availability of third-party applications/plugins/tools.”

— Step Plan Paid Service Agreement, https://platform.stepfun.ai/docs/en/step-plan/paid-service-agreement, effective 16/03/2026, read 22 December 2026.
## D. Who may use it
**Subscription**
> “Subscribed paid services are strictly for the personal use of the account that activated and subscribed to such services.”
> — Step Plan Paid Service Agreement, https://platform.stepfun.ai/docs/en/step-plan/paid-service-agreement; effective 16/03/2026; read 22 December 2026.

> “If you accept this Agreement, activate, subscribe to, or use this Services as an enterprise user or in any other capacity representing an enterprise or institution, you hereby declare and warrant that you have obtained lawful, sufficient, and continuously valid authorization from such enterprise or institution, and are duly authorized to accept this Agreement on its behalf and perform operations related to subscribing to and using this Services.”
> — Step Plan Paid Service Agreement, https://platform.stepfun.ai/docs/en/step-plan/paid-service-agreement; effective 16/03/2026; read 22 December 2026.

> “If your account has already been enabled by your team, you can go directly to the next step.”
> — Step Plan Quick Start, https://platform.stepfun.ai/docs/en/step-plan/quick-start; no effective date shown; read 22 December 2026.

**API account**
> “StepFun platform is primarily designed for enterprise clients and individual developers.”
> — StepFun Terms of Service, https://platform.stepfun.ai/docs/en/agreement/userservice; effective August 7, 2026; read 22 December 2026.

> “Subject to these Terms, we grant the Customer permission to use the Services, including to support the products and services that the Customer provides to its own customers and end users ("Users").”
> — StepFun Terms of Service, https://platform.stepfun.ai/docs/en/agreement/userservice; effective August 7, 2026; read 22 December 2026.

Volunteers or members of a group: not addressed in: Terms of Service, Step Plan Paid Service Agreement, Step Plan Overview.

**Age (Privacy Policy)**
> “our Services are not directed towards, and we do not knowingly collect, sell, or share any information about individuals under the age of 18.”
> — StepFun Privacy Policy, https://platform.stepfun.ai/docs/en/agreement/userprivacy; effective August 7, 2026; read 22 December 2026.

## E. Serving others
**API account**
> “Subject to these Terms, we grant the Customer permission to use the Services, including to support the products and services that the Customer provides to its own customers and end users ("Users").”
> — StepFun Terms of Service, https://platform.stepfun.ai/docs/en/agreement/userservice; effective August 7, 2026; read 22 December 2026.

> “The Customer is responsible for the operation of its own websites, applications, software, platforms, and any related products, services, or content, as well as for fulfilling all corresponding compliance obligations.”
> — StepFun Terms of Service, https://platform.stepfun.ai/docs/en/agreement/userservice; effective August 7, 2026; read 22 December 2026.

**Subscription**
> “Unless expressly permitted by us, you may not sell, transfer, lend, lease, sublicense, reauthorize, or otherwise provide all or part of the subscribed paid services to any third party for use in any form. Otherwise, we reserve the right to take measures such as restricting, suspending, or terminating the service.”
> — Step Plan Paid Service Agreement, https://platform.stepfun.ai/docs/en/step-plan/paid-service-agreement; effective 16/03/2026; read 22 December 2026.

> “You may not circumvent the aforementioned restrictions through scripts, proxies, token rotation, bulk registration, reverse engineering of interfaces, abnormal concurrency, queue bypassing, or other improper means.”
> — Step Plan Paid Service Agreement, https://platform.stepfun.ai/docs/en/step-plan/paid-service-agreement; effective 16/03/2026; read 22 December 2026.

**Customers and their end users (Privacy Policy, Data Processing Agreement)**
> “when the End Users' use an application that is powered by StepFun on the back end — the commercial customer serves as the data controller. The commercial customer is responsible for providing its own privacy policy to explain how it handles your personal data.”
> — StepFun Privacy Policy, https://platform.stepfun.ai/docs/en/agreement/userprivacy; effective August 7, 2026; read 22 December 2026.

> “Customer represents, warrants, and covenants that it has and will maintain throughout the term all necessary rights, consents, and authorizations to provide Customer Data to StepFun and to authorize StepFun to use, disclose, retain, and otherwise process Customer Data as contemplated by this DPA, the Agreement, and any other processing instructions provided to StepFun.”
> — StepFun Data Processing Agreement, https://platform.stepfun.ai/docs/en/agreement/dataprocess; effective November 28, 2025; read 22 December 2026.

## F. Automation
**Subscription**
Allows:
> “step-3.5-flash-2603: a version optimized for high-frequency agent scenarios”
> — Step Plan Overview, https://platform.stepfun.ai/docs/en/step-plan/overview; no effective date shown; read 22 December 2026.

> “Step Code is StepFun's terminal coding agent: it reads and edits files in a project, runs commands, keeps long-running tasks going, and extends through MCP servers, Agent Skills, subagents, and plugins.”
> — Step Plan Quick Start, https://platform.stepfun.ai/docs/en/step-plan/quick-start; no effective date shown; read 22 December 2026.

> “| Headless | step -p "..." | Scripts, CI, batch jobs |”
> — Step Code README, https://github.com/stepfun-ai/step-code; no effective date shown; read 22 December 2026.

Limits:
> “You acknowledge and agree that your subscribed paid services may impose one or more technical restrictions, including but not limited to: usage quotas within a specified period; limits on the number of messages, requests, tokens, computational resources, or calls per minute, hour, five hours, day, week, or month; limits on total billing amounts; restrictions on concurrent tasks, concurrent Agents, or concurrent tool calls; constraints on context length, input size, output length, attachment size, or file quantity; and additional limitations for specific models, features, integration methods, or regions.”
> — Step Plan Paid Service Agreement, https://platform.stepfun.ai/docs/en/step-plan/paid-service-agreement; effective 16/03/2026; read 22 December 2026.

**API account**
Limits:
> “crawling, scraping, or otherwise harvesting data or information from our Services other than as permitted under these Terms.”
> — StepFun Terms of Service, https://platform.stepfun.ai/docs/en/agreement/userservice; effective August 7, 2026; read 22 December 2026.

**subscription (Step Plan), through the Step Code program**

> “you can delegate long\-running tasks to `/goal` and let Step Code drive them forward autonomously”

— Step Code README, https://github.com/stepfun-ai/step-code, undated page, read 22 December 2026.

**subscription (Step Plan), through the Step Code program**

> “New interactive sessions without a configured permission mode default to Approve for Me, so routine calls do not request approval. Choose Ask when you want confirmation before file changes and commands. Operations matched by dangerous-command rules are handled separately, but the rules are not a security sandbox covering every risk.”

— Step Code FAQ, https://platform.stepfun.ai/docs/en/step-code/reference/faq, undated page, read 22 December 2026.
## G. Output and subject matter (Terms of Service; the plan agreement applies the same Terms)
> “When using the Services, you shall comply with the relevant provisions of the StepFun Open Platform’s Terms of Services.”
> — Step Plan Paid Service Agreement, https://platform.stepfun.ai/docs/en/step-plan/paid-service-agreement; effective 16/03/2026; read 22 December 2026.

**Naming or evaluating real people; personal information**
> “collecting, processing, disclosing, inferring or generating personal information without complying with applicable legal requirements;”
> — StepFun Terms of Service, https://platform.stepfun.ai/docs/en/agreement/userservice; effective August 7, 2026; read 22 December 2026.

> “impersonating another individual or organization without consent or legal right;”
> — StepFun Terms of Service, https://platform.stepfun.ai/docs/en/agreement/userservice; effective August 7, 2026; read 22 December 2026.

**Surveillance and biometrics**
> “facilitating spyware, communications surveillance, or unauthorized monitoring of individuals.”
> — StepFun Terms of Service, https://platform.stepfun.ai/docs/en/agreement/userservice; effective August 7, 2026; read 22 December 2026.

> “input photographs, video/audio recordings, or any content of others taken without their consent for the processing of an individual's biometric identifiers, biometric information, or for any other purpose;”
> — StepFun Terms of Service, https://platform.stepfun.ai/docs/en/agreement/userservice; effective August 7, 2026; read 22 December 2026.

**Political work**
> “creating political campaigns or interfere in elections, such as generating campaign materials personalized to or targeted at specific demographics;”
> — StepFun Terms of Service, https://platform.stepfun.ai/docs/en/agreement/userservice; effective August 7, 2026; read 22 December 2026.

**Legal matters**
> “providing tailored legal, medical/health, or financial advice without review by a qualified professional and disclosure of the use of AI assistance and its potential limitations;”
> — StepFun Terms of Service, https://platform.stepfun.ai/docs/en/agreement/userservice; effective August 7, 2026; read 22 December 2026.

**Decisions that affect people**
> “making high-stakes automated decisions in domains that affect an individual's safety, rights or well-being (e.g., law enforcement, migration, management of critical infrastructure, safety components of products, essential services, credit, employment, housing, education, social scoring, or insurance);”
> — StepFun Terms of Service, https://platform.stepfun.ai/docs/en/agreement/userservice; effective August 7, 2026; read 22 December 2026.

**Deceptive information**
> “representing that the Output was human-generated when it was not.”
> — StepFun Terms of Service, https://platform.stepfun.ai/docs/en/agreement/userservice; effective August 7, 2026; read 22 December 2026.

**Use of output**
> “(ii) As between you and us, and to the extent permitted by applicable law, you own the Output.”
> — StepFun Terms of Service, https://platform.stepfun.ai/docs/en/agreement/userservice; effective August 7, 2026; read 22 December 2026.

> “(ii) You must evaluate Output for accuracy and appropriateness for your use case, including using human review as appropriate, before using or sharing Output from the Services.”
> — StepFun Terms of Service, https://platform.stepfun.ai/docs/en/agreement/userservice; effective August 7, 2026; read 22 December 2026.

Public officials, public records, journalism, research or public-interest work, lobbying, and exemptions: not addressed in: Terms of Service, Step Plan Paid Service Agreement.

**all accounts**

> “You should not rely on Output from our Services as a sole source of truth or factual information, or as a substitute for professional advice.”

— StepFun Terms of Service, https://platform.stepfun.ai/docs/en/agreement/userservice, effective August 7, 2026, read 22 December 2026.
## H. Data
**Licence and training**
> “When you use the Services in accordance with these Terms, you grant us, to the fullest extent permitted under the applicable law, a nonexclusive, worldwide, royalty-free, fully paid up, transferable, sublicensable, perpetual, irrevocable license to copy, display, upload, perform, distribute, transmit, make available, store, access, modify, exploit, commercialize and otherwise use all Output, Prompts and associated API call logs ("Usage Data") elicited by you for any purpose in any form, medium or technology now known or later developed, including but not limited to (i) facilitating other users' ability to elicit Output, and (ii) promoting the Services.”
> — StepFun Terms of Service, https://platform.stepfun.ai/docs/en/agreement/userservice; effective August 7, 2026; read 22 December 2026.

> “(iv) We may also use Content to provide, maintain, develop and improve our Services, comply with applicable laws, enforce our Terms, and ensure the security of our Services.”
> — StepFun Terms of Service, https://platform.stepfun.ai/docs/en/agreement/userservice; effective August 7, 2026; read 22 December 2026.

**Programmes**
> “You acknowledge that, in certain programs, including where expressly described in the applicable program terms or notifications, StepFun may use Usage Data, including personal data contained in Prompts and Outputs, to train, fine-tune, and improve its artificial intelligence models and systems.”
> — StepFun Terms of Service, https://platform.stepfun.ai/docs/en/agreement/userservice; effective August 7, 2026; read 22 December 2026.

**Opt-out**
> “If you do not consent to the use of your Usage Data for AI training purposes, you should not participate in that program or should contact us to discuss alternative arrangements.”
> — StepFun Terms of Service, https://platform.stepfun.ai/docs/en/agreement/userservice; effective August 7, 2026; read 22 December 2026.

**Personal data of a customer's own users**
> “Unless required by law, StepFun will process Customer Personal Data only to provide or maintain the Services and in compliance with Customer's documented instructions, including those set out in the Agreement and this DPA.”
> — StepFun Data Processing Agreement, https://platform.stepfun.ai/docs/en/agreement/dataprocess; effective November 28, 2025; read 22 December 2026.

**Who can read it**
> “(iii) While we're not required to do so, we may access, review, screen, edit, modify and delete your Content at any time and for any reason, including providing and developing the Services or if we think the Content violates these Terms or any applicable laws.”
> — StepFun Terms of Service, https://platform.stepfun.ai/docs/en/agreement/userservice; effective August 7, 2026; read 22 December 2026.

**Retention and deletion**
> “Within 30 days of termination or expiration of the Agreement, StepFun will: 1. if requested by Customer within that period, return a copy of all Customer Data in its control or possession, or provide self-service functionality allowing Customer to do the same 2. delete all copies of Customer Data, including Customer Personal Data, processed by StepFun or any subprocessors, except to the extent:”
> — StepFun Data Processing Agreement, https://platform.stepfun.ai/docs/en/agreement/dataprocess; effective November 28, 2025; read 22 December 2026.

> “We adhere to retention policies for the personal information we collect to ensure that it is not retained longer than necessary for the intended purpose, for example:”
> — StepFun Privacy Policy, https://platform.stepfun.ai/docs/en/agreement/userprivacy; effective August 7, 2026; read 22 December 2026.

**Location**
> “Our servers are located in the United States. Meanwhile, due to the international nature of our business, your personal information may also be accessed by our affiliates or be transferred to third-party service providers and business partners, in connection with the purposes set out in this Policy.”
> — StepFun Privacy Policy, https://platform.stepfun.ai/docs/en/agreement/userprivacy; effective August 7, 2026; read 22 December 2026.

**Governing law**
API account:
> “The validity, interpretation, alteration, execution and dispute settlement of these Terms shall be governed by the laws of Hong Kong.”
> — StepFun Terms of Service, https://platform.stepfun.ai/docs/en/agreement/userservice; effective August 7, 2026; read 22 December 2026.

Subscription:
> “The validity, interpretation, alteration, execution and dispute settlement of these Terms shall be governed by the laws of Singapore.”
> — Step Plan Paid Service Agreement, https://platform.stepfun.ai/docs/en/step-plan/paid-service-agreement; effective 16/03/2026; read 22 December 2026.

**Sub-processors**
> “Customer grants StepFun general authorization to engage subprocessors.”
> — StepFun Data Processing Agreement, https://platform.stepfun.ai/docs/en/agreement/dataprocess; effective November 28, 2025; read 22 December 2026.

**Privacy Policy and Data Processing Agreement, read in full**
> “To evaluate and improve our models, products, and services, where permitted by applicable law.”
> — StepFun Privacy Policy, https://platform.stepfun.ai/docs/en/agreement/userprivacy; effective August 7, 2026; read 22 December 2026.

> “When a commercial customer participates in our StepFun Startup Program or other early access program-based project and accesses our internal models through an API Key, it may share API-related data with us, including Prompts, Outputs, API call logs, and other information submitted through or generated by the API. We may use and retain such data to evaluate and improve our models, products, and services, including for issue analysis, training, and fine-tuning where permitted by applicable law and program terms. For these purposes, we act as a controller of such data.”
> — StepFun Privacy Policy, https://platform.stepfun.ai/docs/en/agreement/userprivacy; effective August 7, 2026; read 22 December 2026.

> “Please do not include any sensitive, confidential, proprietary, or other information that the commercial customer is not authorized to share.”
> — StepFun Privacy Policy, https://platform.stepfun.ai/docs/en/agreement/userprivacy; effective August 7, 2026; read 22 December 2026.

> “* IP addresses are retained for 3 years.”
> — StepFun Privacy Policy, https://platform.stepfun.ai/docs/en/agreement/userprivacy; effective August 7, 2026; read 22 December 2026.

> “**Service providers and business partners**. Third-party service providers who provide us with technology services (such as server deployment and database storage services) and business support (such as SMS sending services) may need to process your data. These third parties will process your personal information on our behalf under relevant contracts.”
> — StepFun Privacy Policy, https://platform.stepfun.ai/docs/en/agreement/userprivacy; effective August 7, 2026; read 22 December 2026.

> “delete all copies of Customer Data, including Customer Personal Data, processed by StepFun or any subprocessors, except to the extent: * applicable law or regulatory requirements require storage * retention is necessary to resolve a dispute between the parties * retention is necessary to combat harmful use of the Services”
> — StepFun Data Processing Agreement, https://platform.stepfun.ai/docs/en/agreement/dataprocess; effective November 28, 2025; read 22 December 2026.

> “retain, use, or disclose Customer Personal Data outside the direct business relationship and for any purpose other than the business purposes specified in Schedule 1 Part B and the Agreement, except as otherwise permitted by law”
> — StepFun Data Processing Agreement, https://platform.stepfun.ai/docs/en/agreement/dataprocess; effective November 28, 2025; read 22 December 2026.

Zero-retention offer: not addressed in: Terms of Service, Privacy Policy, Data Processing Agreement (all read in full). A list of sub-processors by name: not addressed in: Privacy Policy, Data Processing Agreement.

**subscription (Step Plan), through the Step Code program**

> “Model calls send task-related content, and tools or plugins may access external services. Read-only tools do not modify files, but their results can enter model context. Confirm providers, data-handling requirements, and access scope before working on sensitive projects.”

— Step Code FAQ, https://platform.stepfun.ai/docs/en/step-code/reference/faq, undated page, read 22 December 2026.

**API account**

> “However, our Privacy Policy does not apply to personal information that we process on behalf of a Customer in relation to the Customer’s own users or clients. In such cases, the Customer remains responsible for complying with all applicable data protection and privacy obligations. The processing of such data will be governed by the Data Processing Agreement, which is incorporated into these Terms.”

— StepFun Terms of Service, https://platform.stepfun.ai/docs/en/agreement/userservice, effective August 7, 2026, read 22 December 2026.

**all accounts**

> “We enforce strict data usage and access policies to ensure that only authorized personnel can access your personal information, and we conduct regular security audits on data and technology as appropriate.”

— StepFun Privacy Policy, https://platform.stepfun.ai/docs/en/agreement/userprivacy, effective August 7, 2026, read 22 December 2026.

**all accounts**

> “We disclose Information if we are legally required to do so, or if we have a good faith belief that such use is reasonably necessary to comply with a legal obligation, process or request; enforce our Terms of Services and other terms, policies, and standards, including investigation of any potential violation thereof; detect, prevent or otherwise address security, fraud or technical issues; or protect the rights, property or safety of us, our users, a third party or the public as required or permitted by applicable laws (including exchanging information with other companies and organizations for the purposes of fraud protection).”

— StepFun Privacy Policy, https://platform.stepfun.ai/docs/en/agreement/userprivacy, effective August 7, 2026, read 22 December 2026.
## I. Registration or approval
Technical registration (client id): not addressed in: Terms of Service, Step Plan Paid Service Agreement, Quick Start, Tool Integration Overview.
Trial approval:
> “Certain Services may also be available as trial services, and eligibility for such trials will be determined by StepFun based on the information provided in the Customer's application.”
> — StepFun Terms of Service, https://platform.stepfun.ai/docs/en/agreement/userservice; effective August 7, 2026; read 22 December 2026.

> “If you are an enterprise developer, in addition to the above information, you also need to provide your company name and company size.”
> — StepFun Privacy Policy, https://platform.stepfun.ai/docs/en/agreement/userprivacy; effective August 7, 2026; read 22 December 2026.


## J. Enforcement
**API account**
> “Subject to the requirements of applicable law, we may limit, suspend, or terminate your use of any of the Services at any time without notice and for any reason. If you believe we have suspended or terminated your account in error, you can file an appeal with us by the details specified in Section 10.”
> — StepFun Terms of Service, https://platform.stepfun.ai/docs/en/agreement/userservice; effective August 7, 2026; read 22 December 2026.

**Subscription**
> “We may suspend, interrupt, restrict, or terminate all or part of your subscription services under any of the following circumstances: If you breach this Agreement, Service Rules, other platform agreements, or applicable laws and regulations; If your use of the Services could trigger security, risk control, anti-fraud, or anti-abuse mechanisms;”
> — Step Plan Paid Service Agreement, https://platform.stepfun.ai/docs/en/step-plan/paid-service-agreement; effective 16/03/2026; read 22 December 2026.

**Notice of changes**
> “We will notify users of such adjustments through announcements, notices, or other reasonable means. Where such adjustments may have a significant adverse impact on pricing, core functionality, or quotas, they shall generally take effect from the subsequent billing cycle, except where immediate adjustment is required by laws, regulations, regulatory requirements, or security measures.”
> — Step Plan Paid Service Agreement, https://platform.stepfun.ai/docs/en/step-plan/paid-service-agreement; effective 16/03/2026; read 22 December 2026.

**Privacy Policy: notice of changes**
> “If there are any substantial changes to this Policy, depending on the nature of such changes, we will notify you in advance through pop-ups, push notifications, and other appropriate means.”
> — StepFun Privacy Policy, https://platform.stepfun.ai/docs/en/agreement/userprivacy; effective August 7, 2026; read 22 December 2026.

## K. Openings
**Trial credits**
> “The Platform may from time to time provide limited-time Trial Credits to new users for service testing and evaluation.”
> — StepFun Terms of Service, https://platform.stepfun.ai/docs/en/agreement/userservice; effective August 7, 2026; read 22 December 2026.

**Builder Program**
> “Create an agent, workflow, tool, integration, or demo using StepFun models. For this campaign, projects built with the newest Step model will be prioritized for Step Plans and official features.”
> — StepFun Builder Program, https://platform.stepfun.ai/builder-program; no effective date shown; read 22 December 2026.

> “First 10 Qualified Submissions 1 month Plan Flash Pro Step Plan”
> — StepFun Builder Program, https://platform.stepfun.ai/builder-program; no effective date shown; read 22 December 2026.

> “Yes. Individuals and teams are both welcome.”
> — StepFun Builder Program, https://platform.stepfun.ai/builder-program; no effective date shown; read 22 December 2026.

> “No. Open-source repos are welcome but not required.”
> — StepFun Builder Program, https://platform.stepfun.ai/builder-program; no effective date shown; read 22 December 2026.

**Data condition of early access through the programmes**
> “By participating in any Early Access Services, you acknowledge that (a) the models and systems made available may not be fully tested and may contain errors or inaccuracies; (b) Usage Data (as defined in Section 4.1(ii)) generated through Early Access Services may be used extensively for model evaluation, issue analysis, and model training or fine-tuning; and (c) you will provide feedback and cooperate with StepFun to improve the Services..”
> — StepFun Terms of Service, https://platform.stepfun.ai/docs/en/agreement/userservice; effective August 7, 2026; read 22 December 2026.

Plan-included API credits:
> “Usage within Step Plan draws on the subscription's own Credit allowance and does not deduct from your account balance.”
> — Step Plan Overview, https://platform.stepfun.ai/docs/en/step-plan/overview; no effective date shown; read 22 December 2026.

Nonprofit programmes: not addressed in: Terms of Service, Builder Program page, documentation index.

## L. Documents not read, and why
- StepFun Startup Program terms: named in the Terms; no page for it was found in the documentation index.
- mainland China platform terms (platform.stepfun.com): not read.
- Read in full: Terms of Service, Privacy Policy, Data Processing Agreement, Step Plan Paid Service Agreement, Step Plan Overview, Quick Start, Tool Integration Overview, Builder Program, Transparency. Searched by keyword: Step Code FAQ, Step Code README.
