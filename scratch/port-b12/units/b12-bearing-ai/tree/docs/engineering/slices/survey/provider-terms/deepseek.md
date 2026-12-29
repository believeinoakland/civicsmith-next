# DeepSeek (API)

Account covered: API account (DeepSeek Open Platform, pay-as-you-go). The provider's own program (DeepSeek Harness) also offers a DeepSeek account sign-in. Subscription, team and enterprise accounts are not described in the documents read.

The Open Platform Terms of Service, Terms of Use and Privacy Policy, read in full on 22 December 2026, cover the hosted service. DeepSeek's own GitHub repositories cover the program.

## A. Documents that govern it
- API account: DeepSeek Open Platform Terms of Service, released April 22, 2026, effective April 29, 2026, https://cdn.deepseek.com/policies/en-US/deepseek-open-platform-terms-of-service.html
- All accounts: DeepSeek Terms of Use, last update March 27, 2026, https://cdn.deepseek.com/policies/en-US/deepseek-terms-of-use.html
- All accounts: DeepSeek Privacy Policy, last update Feb 10, 2026, https://cdn.deepseek.com/policies/en-US/deepseek-privacy-policy.html
- Model Mechanism and Training Methods of DeepSeek, undated page, https://cdn.deepseek.com/policies/en-US/model-algorithm-disclosure.html
- API documentation: Models & Pricing, Rate Limit & Isolation, Your First API Call, undated pages, https://api-docs.deepseek.com
> “The "DeepSeek Open Platform Terms of Service" (hereinafter referred to as "these Terms") serves as a Specific Agreement to the "DeepSeek Terms of Use" and specifically applies to your use of the application programming interface or other developer tools provided by this platform as an individual developer or on behalf of an enterprise developer (hereinafter referred to as "developer" or "you") for developing applications, services, or tools for internal organizational use or end users.”
> — DeepSeek Open Platform Terms of Service, https://cdn.deepseek.com/policies/en-US/deepseek-open-platform-terms-of-service.html; released April 22, 2026, effective April 29, 2026; read 22 December 2026.

> “In the event of any conflict between these Terms and the Specific Terms, the provisions of the Specific Terms shall prevail.”
> — DeepSeek Terms of Use, https://cdn.deepseek.com/policies/en-US/deepseek-terms-of-use.html; last update March 27, 2026; read 22 December 2026.

The two passages cover which document applies to the API account and which prevails.

- DeepSeek Harness program: MIT License, Safety notice, Brand Asset Usage Guidelines, https://github.com/deepseek-ai/deepseek-harness
> “Use DeepSeek Harness at your own risk. The software is provided without warranty under the MIT License.”
> — DeepSeek Harness Safety, https://github.com/deepseek-ai/deepseek-harness/blob/master/SAFETY.md; repository state of 17 December 2026, no effective date shown; read 22 December 2026.


## B. Credential
**Key**
> “Access DeepSeek Open Platform to get an API key.”
> — Awesome DeepSeek Integrations README, https://github.com/deepseek-ai/awesome-deepseek-integration; no effective date shown; read 22 December 2026.

> “The key is stored in $DSH_HOME/.credentials.yaml, while settings retain only its credential reference.”
> — DeepSeek Harness: Configure models, https://github.com/deepseek-ai/deepseek-harness/blob/master/docs/user/guide/providers.md; repository state of 17 December 2026, no effective date shown; read 22 December 2026.

**Sign-in**
> “The account service of dsh-deepseek-account signs the user in through the system browser, stores the resulting grant as a credential record of the credential seam, and releases per-request account credentials to Host consumers.”
> — DeepSeek Harness: DeepSeek Account, https://github.com/deepseek-ai/deepseek-harness/blob/master/docs/subsystems/account.md; repository state of 17 December 2026, no effective date shown; read 22 December 2026.

> “Consumers name the destination of one request and receive the headers that request carries; they never read the stored token, choose its header, or decide which origin may receive it.”
> — DeepSeek Harness: DeepSeek Account, https://github.com/deepseek-ai/deepseek-harness/blob/master/docs/subsystems/account.md; repository state of 17 December 2026, no effective date shown; read 22 December 2026.

**Who may hold it**
> “Do not expose sensitive credentials or data unless you accept the risk.”
> — DeepSeek Harness Safety, https://github.com/deepseek-ai/deepseek-harness/blob/master/SAFETY.md; repository state of 17 December 2026, no effective date shown; read 22 December 2026.

**API key and account (Open Platform)**
> “The API key you create through your account is a necessary credential for calling the open platform API interface. Please keep your created API key securely, prevent any form of leakage, do not share or publicly disclose your API key with others, and do not expose it in browser or other client-side code. You will be solely responsible for any fees incurred and losses caused by sharing or leaking the API key.”
> — DeepSeek Open Platform Terms of Service, https://cdn.deepseek.com/policies/en-US/deepseek-open-platform-terms-of-service.html; released April 22, 2026, effective April 29, 2026; read 22 December 2026.

> “The Open Platform Service and the chat service use the same account.”
> — DeepSeek Open Platform Terms of Service, https://cdn.deepseek.com/policies/en-US/deepseek-open-platform-terms-of-service.html; released April 22, 2026, effective April 29, 2026; read 22 December 2026.

> “Safely keep your account and password and take legal responsibility for all activities under that account.”
> — DeepSeek Terms of Use, https://cdn.deepseek.com/policies/en-US/deepseek-terms-of-use.html; last update March 27, 2026; read 22 December 2026.

Lifetime, renewal, and whether the key shows the kind of account: not addressed in: Open Platform Terms of Service, Terms of Use, Models & Pricing, Rate Limit & Isolation (read in full); Configure models, DeepSeek Account (opening sections).

## C. Use through other software
**Software the provider did not write**
> “Integrate the DeepSeek API into popular softwares.”
> — Awesome DeepSeek Integrations README, https://github.com/deepseek-ai/awesome-deepseek-integration; no effective date shown; read 22 December 2026.

**The provider's own program run or driven by other software**
> “Answer one task and exit; the answer goes to stdout and diagnostics to stderr.”
> — DeepSeek Harness: CLI help, https://github.com/deepseek-ai/deepseek-harness/blob/master/docs/cli-help.md; repository state of 17 December 2026, no effective date shown; read 22 December 2026.

> “DeepSeek Harness (dsh) is an open-source agent harness developed by DeepSeek AI.”
> — DeepSeek Harness README, https://github.com/deepseek-ai/deepseek-harness/blob/master/README.md; repository state of 17 December 2026, no effective date shown; read 22 December 2026.

**A program on a server and not the user's own machine**
> “A reverse proxy in front of it owns that external leg — the public host name, TLS, and the path prefix it strips before forwarding to the listener — and --public-url tells DSH which address browsers use:”
> — DeepSeek Harness: Publish the Web UI behind a reverse proxy, https://github.com/deepseek-ai/deepseek-harness/blob/master/docs/user/guide/public-deployments.md; repository state of 17 December 2026, no effective date shown; read 22 December 2026.

> “The printed URL carries a process credential, so share it only with intended users.”
> — DeepSeek Harness: Publish the Web UI behind a reverse proxy, https://github.com/deepseek-ai/deepseek-harness/blob/master/docs/user/guide/public-deployments.md; repository state of 17 December 2026, no effective date shown; read 22 December 2026.

**API account: words in the hosted service's documents**
Allows:
> “The DeepSeek API is supported by many popular AI agent and coding assistant tools.”
> — DeepSeek API Docs: Your First API Call, https://api-docs.deepseek.com/; undated page; read 22 December 2026.

> “You can integrate the capabilities of the DeepSeek models into various downstream systems, applications, or functionalities for intended purposes and specific scenarios, providing services to both internal and external end users.”
> — DeepSeek Open Platform Terms of Service, https://cdn.deepseek.com/policies/en-US/deepseek-open-platform-terms-of-service.html; released April 22, 2026, effective April 29, 2026; read 22 December 2026.

Limits:
> “The API key you create through your account is a necessary credential for calling the open platform API interface. Please keep your created API key securely, prevent any form of leakage, do not share or publicly disclose your API key with others, and do not expose it in browser or other client-side code.”
> — DeepSeek Open Platform Terms of Service, https://cdn.deepseek.com/policies/en-US/deepseek-open-platform-terms-of-service.html; released April 22, 2026, effective April 29, 2026; read 22 December 2026.

> “(3) Engage in activities to steal network data, such as: reverse engineering, reverse assembly, reverse compilation, translation, or attempting to discover the source code, models, algorithms, and system source code or underlying components of the software in any way; capturing, copying any content of the Services, including but not limited to using any robots, spiders, or other automatic setups, setting mirrors.”
> — DeepSeek Terms of Use, https://cdn.deepseek.com/policies/en-US/deepseek-terms-of-use.html; last update March 27, 2026; read 22 December 2026.

The last is an item in the list of activities under "You will not engage in activities that endanger the security of the Services".

The provider's own program driven by other software, and use from a server, by those words: not addressed in: Open Platform Terms of Service, Terms of Use.

**API account and every account under the Terms of Use**

> “These models can predict the next token by encoding and computing the input information (including text, images, files, and more), thereby possessing text generation and conversational abilities. They are adept at performing a wide range of text generation tasks and can be integrated into various downstream systems or applications.”

— DeepSeek Terms of Use, https://cdn.deepseek.com/policies/en-US/deepseek-terms-of-use.html, last update March 27, 2026, read 22 December 2026.

**API account**

> “If you use tools like Claude Code, GitHub Copilot, or OpenCode, you can use DeepSeek as the backend model directly — no code required.”

— DeepSeek API Docs: Your First API Call, https://api-docs.deepseek.com/, undated page, read 22 December 2026.

**API account**

> “Once you have obtained an API key, you can access the DeepSeek model using the following example scripts in the OpenAI API format.”

— DeepSeek API Docs: Your First API Call, https://api-docs.deepseek.com/, undated page, read 22 December 2026.

**the program (DeepSeek Harness)**

> “Serve DeepSeek Harness SDK clients over stdio JSON-RPC.”

— DeepSeek Harness: CLI help, https://github.com/deepseek-ai/deepseek-harness/blob/master/docs/cli-help.md, undated page (repository state of 17 December 2026), read 22 December 2026.

**the program (DeepSeek Harness)**

> “A browser that reaches the deployment under any other authority gets 403 for every API call, however correct the proxy is, so name the browser-visible authority with `--trusted-host`; advertising it with `--public-url` is display only and does not admit it. […] Neither the advertised URL nor the fence protects the listening port itself, so restrict the port to the trusted proxy or network.”

— DeepSeek Harness: Publish the Web UI behind a reverse proxy, https://github.com/deepseek-ai/deepseek-harness/blob/master/docs/user/guide/public-deployments.md, undated page (repository state of 17 December 2026), read 22 December 2026.
## D. Who may use it
> “The printed URL carries a process credential, so share it only with intended users.”
> — DeepSeek Harness: Publish the Web UI behind a reverse proxy, https://github.com/deepseek-ai/deepseek-harness/blob/master/docs/user/guide/public-deployments.md; repository state of 17 December 2026, no effective date shown; read 22 December 2026.

Covers a running copy of the program.
**API account: individual or enterprise developer, and end users**
> “specifically applies to your use of the application programming interface or other developer tools provided by this platform as an individual developer or on behalf of an enterprise developer (hereinafter referred to as "developer" or "you") for developing applications, services, or tools for internal organizational use or end users.”
> — DeepSeek Open Platform Terms of Service, https://cdn.deepseek.com/policies/en-US/deepseek-open-platform-terms-of-service.html; released April 22, 2026, effective April 29, 2026; read 22 December 2026.

> “providing services to both internal and external end users.”
> — DeepSeek Open Platform Terms of Service, https://cdn.deepseek.com/policies/en-US/deepseek-open-platform-terms-of-service.html; released April 22, 2026, effective April 29, 2026; read 22 December 2026.

> “You must assume the corresponding legal responsibilities and obligations, and establish agreements with your end users regarding their rights and obligations. It is also your duty to regulate and manage the usage behavior of end users.”
> — DeepSeek Open Platform Terms of Service, https://cdn.deepseek.com/policies/en-US/deepseek-open-platform-terms-of-service.html; released April 22, 2026, effective April 29, 2026; read 22 December 2026.

**Sharing and transfer of the account**
> “The account is non-transferable, non-giftable, and non-inheritable.”
> — DeepSeek Terms of Use, https://cdn.deepseek.com/policies/en-US/deepseek-terms-of-use.html; last update March 27, 2026; read 22 December 2026.

> “must not register an account or use the Services on behalf of others.”
> — DeepSeek Terms of Use, https://cdn.deepseek.com/policies/en-US/deepseek-terms-of-use.html; last update March 27, 2026; read 22 December 2026.

> “Do not transfer, lend, rent, or provide your account to others in any form.”
> — DeepSeek Terms of Use, https://cdn.deepseek.com/policies/en-US/deepseek-terms-of-use.html; last update March 27, 2026; read 22 December 2026.

**Age**
> “The Services are primarily intended for adults. If you are under 18 years old or the minimum age required in your country, please read these Terms with your legal guardian and use the Services only with the consent of your legal guardian.”
> — DeepSeek Terms of Use, https://cdn.deepseek.com/policies/en-US/deepseek-terms-of-use.html; last update March 27, 2026; read 22 December 2026.

Volunteers or members of a group: not addressed in: Open Platform Terms of Service, Terms of Use.

## E. Serving others
**Program**
> “Permission is hereby granted, free of charge, to any person obtaining a copy of this software and associated documentation files (the "Software"), to deal in the Software without restriction, including without limitation the rights to use, copy, modify, merge, publish, distribute, sublicense, and/or sell copies of the Software, and to permit persons to whom the Software is furnished to do so, subject to the following conditions:”
> — DeepSeek Harness LICENSE, https://github.com/deepseek-ai/deepseek-harness/blob/master/LICENSE; repository state of 17 December 2026, no effective date shown; read 22 December 2026.

> “In your project's descriptive text, you may use "DeepSeek Harness" to truthfully and accurately describe your project's relationship with DeepSeek Harness, for example, "built on DeepSeek Harness" or "compatible with DeepSeek Harness."”
> — DeepSeek Harness Brand Asset Usage Guidelines, https://github.com/deepseek-ai/deepseek-harness/blob/master/BRAND_GUIDELINES.md; repository state of 17 December 2026, no effective date shown; read 22 December 2026.

> “When naming your project, please avoid using the full "DeepSeek Harness" trademark directly. "DeepSeek Harness" is a registered trademark of DeepSeek.”
> — DeepSeek Harness Brand Asset Usage Guidelines, https://github.com/deepseek-ai/deepseek-harness/blob/master/BRAND_GUIDELINES.md; repository state of 17 December 2026, no effective date shown; read 22 December 2026.

These cover the program and its name.
**API account**
Allows:
> “You can integrate the capabilities of the DeepSeek models into various downstream systems, applications, or functionalities for intended purposes and specific scenarios, providing services to both internal and external end users.”
> — DeepSeek Open Platform Terms of Service, https://cdn.deepseek.com/policies/en-US/deepseek-open-platform-terms-of-service.html; released April 22, 2026, effective April 29, 2026; read 22 December 2026.

> “You can pass the user_id parameter to the API to achieve fine-grained management of different users on your business side under the same account.”
> — DeepSeek API Docs: Rate Limit & Isolation, https://api-docs.deepseek.com/quick_start/rate_limit; undated page; read 22 December 2026.

Limits:
> “(4) Without DeepSeek's authorization, copying, transferring, leasing, lending, selling, or sub-licensing the entire or part of the Services.”
> — DeepSeek Terms of Use, https://cdn.deepseek.com/policies/en-US/deepseek-terms-of-use.html; last update March 27, 2026; read 22 December 2026.

An item in the list "You will not use the Services for the following improper purposes".

> “must not register an account or use the Services on behalf of others.”
> — DeepSeek Terms of Use, https://cdn.deepseek.com/policies/en-US/deepseek-terms-of-use.html; last update March 27, 2026; read 22 December 2026.

Duties toward end users:
> “you should procure that both of you and your end users comply with the requirements of the "DeepSeek Terms of Use" (especially regarding user conduct norms)”
> — DeepSeek Open Platform Terms of Service, https://cdn.deepseek.com/policies/en-US/deepseek-open-platform-terms-of-service.html; released April 22, 2026, effective April 29, 2026; read 22 December 2026.

> “When developing applications using our developer Services to provide services to the public, you shall, in accordance with the requirements of any applicable laws and regulations, inform and disclose to end users your personal information processing rules before providing services. You shall obtain the consent of end users or have other legal basis for the collection, processing of personal information, and delegation of personal information processing to us.”
> — DeepSeek Open Platform Terms of Service, https://cdn.deepseek.com/policies/en-US/deepseek-open-platform-terms-of-service.html; released April 22, 2026, effective April 29, 2026; read 22 December 2026.

> “You shall clearly disclose to your end users that the Output content is generated by AI, and may contain errors or omissions and are for reference only.”
> — DeepSeek Open Platform Terms of Service, https://cdn.deepseek.com/policies/en-US/deepseek-open-platform-terms-of-service.html; released April 22, 2026, effective April 29, 2026; read 22 December 2026.

Name and marks:
> “Without our permission, you or your end users shall not use any trademarks, service marks, trade names, domain names, website names, company logos (LOGOs), URLs, or other prominent brand features related to the Services, including but not limited to "DeepSeek," etc., in any way, either singly or in combination.”
> — DeepSeek Open Platform Terms of Service, https://cdn.deepseek.com/policies/en-US/deepseek-open-platform-terms-of-service.html; released April 22, 2026, effective April 29, 2026; read 22 December 2026.

> “Implying in any form the existence of a joint venture, partnership, controlling relationship, agency, franchise, or other special relationship with us that exceeds the relationship between a technology provider and an API user;”
> — DeepSeek Open Platform Terms of Service, https://cdn.deepseek.com/policies/en-US/deepseek-open-platform-terms-of-service.html; released April 22, 2026, effective April 29, 2026; read 22 December 2026.

Proxying by that word: not addressed in: Open Platform Terms of Service, Terms of Use.

**API account**

> “You acknowledge and agree that you (a) shall procure and guarantee that you and your end users shall adhere to principles of voluntariness, equality, fairness, and good faith, without violating any applicable law, not using this service to infringe upon the legitimate rights and interests of others or to seek improper gains, and not disrupting the normal order of the internet platform; (b) shall be jointly and severally liable for any losses and damaged caused to us arising out of or relating to end users' breach of the Section 7.1 (a). (c) to the extent permitted by applicanble law, in the event any disputes arises between you and any end users, such disputes shall be solely resolved between you and such end users, and you shall release DeepSeek from any and all such disputes.”

— DeepSeek Open Platform Terms of Service, https://cdn.deepseek.com/policies/en-US/deepseek-open-platform-terms-of-service.html, released April 22, 2026, effective April 29, 2026, read 22 December 2026.
## F. Automation
> “Each reminder repeats by its rule and delivers its instruction to an existing conversation, to one new conversation, or to a new conversation at every occurrence.”
> — DeepSeek Harness: Schedule reminders, https://github.com/deepseek-ai/deepseek-harness/blob/master/docs/user/guide/schedule.md; repository state of 17 December 2026, no effective date shown; read 22 December 2026.

> “Before granting access, check that the app supports automated control and that its terms of use allow you to automate the task.”
> — DeepSeek Harness: Computer use guide, https://github.com/deepseek-ai/deepseek-harness/blob/master/docs/user/guide/computer-use.md; repository state of 17 December 2026, no effective date shown; read 22 December 2026.

> “Review plugins, configuration, and proposed commands before allowing them to run.”
> — DeepSeek Harness Safety, https://github.com/deepseek-ai/deepseek-harness/blob/master/SAFETY.md; repository state of 17 December 2026, no effective date shown; read 22 December 2026.

These cover the program.
**API account**
> “For each account, the concurrency limits for different DeepSeek API models are shown in the table below.”
> — DeepSeek API Docs: Rate Limit & Isolation, https://api-docs.deepseek.com/quick_start/rate_limit; undated page; read 22 December 2026.

> “If you need higher concurrency, you can submit a capacity expansion request. We will match the appropriate concurrency based on your actual business needs. There is no additional cost for capacity expansion.”
> — DeepSeek API Docs: Rate Limit & Isolation, https://api-docs.deepseek.com/quick_start/rate_limit; undated page; read 22 December 2026.

> “capturing, copying any content of the Services, including but not limited to using any robots, spiders, or other automatic setups, setting mirrors.”
> — DeepSeek Terms of Use, https://cdn.deepseek.com/policies/en-US/deepseek-terms-of-use.html; last update March 27, 2026; read 22 December 2026.

> “Do not maliciously register accounts, including but not limited to frequent or bulk registration.”
> — DeepSeek Terms of Use, https://cdn.deepseek.com/policies/en-US/deepseek-terms-of-use.html; last update March 27, 2026; read 22 December 2026.

Unattended use, background jobs and agents by those words: not addressed in: Open Platform Terms of Service, Terms of Use.

**the program (DeepSeek Harness)**

> “--approval-policy <policy> set approval behavior after selecting the permission preset (choices: "ask", "never")”

— DeepSeek Harness: CLI help, https://github.com/deepseek-ai/deepseek-harness/blob/master/docs/cli-help.md, undated page (repository state of 17 December 2026), read 22 December 2026.

**the program (DeepSeek Harness)**

> “While the Host runs, it restores or creates the target Session when a reminder becomes due and queues a follow-up without interrupting current work. Restarting checks stored tasks and sends an overdue one-shot or only the latest missed occurrence of each recurring task. Closing the Host stops scheduling until it starts again.”

— DeepSeek Harness: Schedule reminders, https://github.com/deepseek-ai/deepseek-harness/blob/master/docs/user/guide/schedule.md, undated page (repository state of 17 December 2026), read 22 December 2026.
## G. Output and subject matter

These are from the Terms of Use, which the Open Platform Terms of Service apply to the API account and its end users, unless marked.

**Range of uses**
> “You may apply the Inputs and Outputs of the Services to a wide range of use cases, including personal use, academic research, derivative product development, training other models (such as model distillation), etc.”
> — DeepSeek Open Platform Terms of Service, https://cdn.deepseek.com/policies/en-US/deepseek-open-platform-terms-of-service.html; released April 22, 2026, effective April 29, 2026; read 22 December 2026.

**Naming or evaluating real people; public figures**
> “You will not use the Services to generate, express or promote content or a chatbot that: (1) is hateful, defamatory, offensive, abusive, tortious or vulgar; (2) is deliberately designed to provoke or antagonize another or is bullying or trolling another; (3) may harass, intimidate, threaten, harm, hurt, scare, distress, embarrass or upset another;”
> — DeepSeek Terms of Use, https://cdn.deepseek.com/policies/en-US/deepseek-terms-of-use.html; last update March 27, 2026; read 22 December 2026.

> “(10) impersonates or is designed to impersonate a celebrity, public figure or a person other than yourself without clearly labelling the content or chatbot as "unofficial" or "parody", unless you have that person's explicit consent.”
> — DeepSeek Terms of Use, https://cdn.deepseek.com/policies/en-US/deepseek-terms-of-use.html; last update March 27, 2026; read 22 December 2026.

**Decisions that affect people**
> “Given that the Outputs may contain incorrect, incomplete or inaccurate content, if you use the Outputs for any purpose that could have a legal or material impact on natural persons, such as making credit, educational, employment, housing, insurance, legal, medical, or other important decisions about them, such Outputs shall undergo human reviews; and you shall be solely and independently liable for the corresponding liabilities.”
> — DeepSeek Terms of Use, https://cdn.deepseek.com/policies/en-US/deepseek-terms-of-use.html; last update March 27, 2026; read 22 December 2026.

**Legal and other professional matters**
> “In particular, when using this Service to consult on medical, legal, financial, and other professional issues, please note that the Output does not constitute any advice or commitment, nor does it represent opinions in any professional field. If you require related professional services, you should consult professionals and make decisions under their guidance.”
> — DeepSeek Terms of Use, https://cdn.deepseek.com/policies/en-US/deepseek-terms-of-use.html; last update March 27, 2026; read 22 December 2026.

> “In particular, when using this Service to consult on medical, legal, financial, and other professional issues, the Output does not constitute any advice or commitment, nor does it represent opinions in any professional field. The Output of our Services shall not form the basis for further actions or omissions.”
> — DeepSeek Open Platform Terms of Service, https://cdn.deepseek.com/policies/en-US/deepseek-open-platform-terms-of-service.html; released April 22, 2026, effective April 29, 2026; read 22 December 2026.

**Publishing the output**
> “If you publish or disseminate outputs generated by the Services, you must: (1) proactively verify the authenticity and accuracy of the output content to avoid spreading false information; (2) clearly indicate that the output content is generated by artificial intelligence, to alert the public to the synthetic nature of the content; (3) avoid publishing and disseminating any output content that violates the usage specifications of these Terms.”
> — DeepSeek Terms of Use, https://cdn.deepseek.com/policies/en-US/deepseek-terms-of-use.html; last update March 27, 2026; read 22 December 2026.

**Personal data**
> “The Services are not designed or intended to process sensitive Personal Data (e.g., personal data revealing racial or ethnic origin, religious beliefs, health, sexuality, citizenship, immigration status, genetic or biometric data, personal data of children, precise geolocation or criminal membership). We do not ask for, and you should not provide sensitive Personal Data to the Services, whether about yourself or other individuals.”
> — DeepSeek Privacy Policy, https://cdn.deepseek.com/policies/en-US/deepseek-privacy-policy.html; last update Feb 10, 2026; read 22 December 2026.

**Political matters (use of the brand)**
> “(4) Associating our brand elements with content or scenarios that are illegal or non‑compliant, contrary to public order and good morals, politically sensitive, vulgar, pornographic, gambling‑related, violent, or infringe upon third‑party rights.”
> — DeepSeek Open Platform Terms of Service, https://cdn.deepseek.com/policies/en-US/deepseek-open-platform-terms-of-service.html; released April 22, 2026, effective April 29, 2026; read 22 December 2026.

An item in the list of improper uses of the brand identifiers.

**Research**
Named among the uses in the first quotation ("academic research").

Public officials, public records, journalism, public-interest work, advocacy and lobbying, surveillance, profiles of people and biometrics as uses by a customer, and exemptions: not addressed in: Open Platform Terms of Service, Terms of Use, Privacy Policy, Model Mechanism and Training Methods (all read in full); README, Safety, Brand Asset Usage Guidelines.

**API account and every account under the Terms of Use**

> “The Outputs may contain errors or omissions and are for your reference only. You should NOT treat any Outputs as professional advice.”

— DeepSeek Terms of Use, https://cdn.deepseek.com/policies/en-US/deepseek-terms-of-use.html, last update March 27, 2026, read 22 December 2026.
## H. Data
**Program: what it sends, and how to turn it off**
> “On Desktop and Web, set DSH_TELEMETRY_DISABLED=1 or DSH_TELEMETRY_MODE=DISABLED before launch to stop both Session uploads and product analytics.”
> — DeepSeek Harness: Network proxy guide, https://github.com/deepseek-ai/deepseek-harness/blob/master/docs/user/guide/network-proxy.md; repository state of 17 December 2026, no effective date shown; read 22 December 2026.

> “An unset or empty DSH_TELEMETRY_MODE defaults to FEEDBACK,PRODUCT.”
> — DeepSeek Harness: Network proxy guide, https://github.com/deepseek-ai/deepseek-harness/blob/master/docs/user/guide/network-proxy.md; repository state of 17 December 2026, no effective date shown; read 22 December 2026.

> “dsh-session-telemetry-otel exports session records through the OTel JS SDK only after new explicit feedback, for all users and providers, including deepseek-official.”
> — DeepSeek Harness: session telemetry README, https://github.com/deepseek-ai/deepseek-harness/blob/master/packages/session/session-telemetry-otel/README.md; repository state of 17 December 2026, no effective date shown; read 22 December 2026.

**API account**
Training and opt-out:
> “Under the premise of secure encryption technology processing, strict de-identification rendering, and irreversibility to identify specific individuals, we may, to a minimal extent, use Inputs and Outputs to provide, maintain, operate, develop or improve the Services or the underlying technologies supporting the Services. If you refuse to allow us to process the data in the manner described above, you can opt out by turning off "Improve the model for everyone".”
> — DeepSeek Terms of Use, https://cdn.deepseek.com/policies/en-US/deepseek-terms-of-use.html; last update March 27, 2026; read 22 December 2026.

> “To improve and develop the Services and to train and improve our technology, such as our machine learning models and algorithms. Including by monitoring interactions and usage across your devices, analyzing how people are using it, and training and improving our technology.”
> — DeepSeek Privacy Policy, https://cdn.deepseek.com/policies/en-US/deepseek-privacy-policy.html; last update Feb 10, 2026; read 22 December 2026.

> “the right to opt-out of using your Personal Data for training our models or optimizing our technologies.”
> — DeepSeek Privacy Policy, https://cdn.deepseek.com/policies/en-US/deepseek-privacy-policy.html; last update Feb 10, 2026; read 22 December 2026.

> “If user input is used to construct training data, we apply secure encryption, strict de-identification, and anonymization to make it cannot be linked to any specific individual. We also deploy measures to make personal information not appear in the model's outputs to other users and we will not use it for user profiling or personalized recommendations. To be clear, we do not offer services involving user profiling or personalized recommendations. Users are also given the right to opt out.”
> — Model Mechanism and Training Methods of DeepSeek, https://cdn.deepseek.com/policies/en-US/model-algorithm-disclosure.html; undated page; read 22 December 2026.

Retention:
> “We retain Personal Data for as long as necessary to provide our Services and for the other purposes set out in this Privacy Policy. We also retain Personal Data when necessary to comply with contractual and legal obligations, when we have a legitimate business interest to do so (such as improving and developing our Services and enhancing their safety, security and stability), and for the exercise or defense of legal claims.”
> — DeepSeek Privacy Policy, https://cdn.deepseek.com/policies/en-US/deepseek-privacy-policy.html; last update Feb 10, 2026; read 22 December 2026.

> “For example, when we process your Personal Data to provide you with the Services, we keep this Personal Data for as long as you have an account. This Personal Data includes your account Personal Data, input and payment Personal Data.”
> — DeepSeek Privacy Policy, https://cdn.deepseek.com/policies/en-US/deepseek-privacy-policy.html; last update Feb 10, 2026; read 22 December 2026.

Location:
> “The Personal Data we collect from you may be stored on a server located outside of the country where you live. To provide you with our services, we directly collect, process and store your Personal Data in People's Republic of China.”
> — DeepSeek Privacy Policy, https://cdn.deepseek.com/policies/en-US/deepseek-privacy-policy.html; last update Feb 10, 2026; read 22 December 2026.

Who can read it; service providers and group companies:
> “We engage service providers that help us provide, support, and develop the Services and understand how they are used. We share Personal Data You Provide, Automatically Collected Personal Data, and Personal Data From Other Sources with these service providers as necessary to enable them to provide their services.”
> — DeepSeek Privacy Policy, https://cdn.deepseek.com/policies/en-US/deepseek-privacy-policy.html; last update Feb 10, 2026; read 22 December 2026.

> “These entities process the Personal Data You Provide, Automatically Collected Personal Data, and Personal Data from Other Sources for us, as necessary to provide certain functions, such as storage, content delivery, security, research and development, foundation model training and optimization, analytics, customer and technical support.”
> — DeepSeek Privacy Policy, https://cdn.deepseek.com/policies/en-US/deepseek-privacy-policy.html; last update Feb 10, 2026; read 22 December 2026.

> “DeepSeek has the right to use technical means to review the behavior of users using the Services, including but not limited to establishing risk filtering mechanisms, and creating databases for illegal content features.”
> — DeepSeek Terms of Use, https://cdn.deepseek.com/policies/en-US/deepseek-terms-of-use.html; last update March 27, 2026; read 22 December 2026.

> “We may access, preserve, and share the Personal Data described in “What Personal Data We Collect” with law enforcement agencies, public authorities, copyright holders, or other third parties if we have good faith belief that it is necessary to: comply with applicable law”
> — DeepSeek Privacy Policy, https://cdn.deepseek.com/policies/en-US/deepseek-privacy-policy.html; last update Feb 10, 2026; read 22 December 2026.

End users of an application built on the API:
> “Please be informed that the processing rules for Personal Data collected from end users when accessing downstream systems or applications developed by developers using our open platform services are not covered by this privacy policy. The developer operating the application, as the controller of the Personal Data processing activity, should disclose the relevant Personal Data protection policies to the end users.”
> — DeepSeek Privacy Policy, https://cdn.deepseek.com/policies/en-US/deepseek-privacy-policy.html; last update Feb 10, 2026; read 22 December 2026.

Governing law:
> “The establishment, execution, interpretation, and resolution of disputes under these Terms shall be governed by the laws of the People's Republic of China in the mainland.”
> — DeepSeek Open Platform Terms of Service, https://cdn.deepseek.com/policies/en-US/deepseek-open-platform-terms-of-service.html; released April 22, 2026, effective April 29, 2026; read 22 December 2026.

A list of sub-processors by name, a data processing agreement and a zero-retention offer: not addressed in: Open Platform Terms of Service, Terms of Use, Privacy Policy.

**every account under the Privacy Policy**

> “We integrate third-party APIs to provide search services, and we will share your input keywords to provide these services. We use analytics services providers to analyse data. We use support and safety monitoring services providers to assist us in ensuring the safety of our Services. Pursuant to our instructions, these parties will access, process, or store Personal Data only in the course of performing their duties to us.”

— DeepSeek Privacy Policy, https://cdn.deepseek.com/policies/en-US/deepseek-privacy-policy.html, last update Feb 10, 2026, read 22 December 2026.

**every account under the Privacy Policy**

> “PLEASE NOTE: We do not engage in “profiling” or otherwise engage in automated processing of Personal Data to make decisions that could have legal or similarly significant impact on you or others.”

— DeepSeek Privacy Policy, https://cdn.deepseek.com/policies/en-US/deepseek-privacy-policy.html, last update Feb 10, 2026, read 22 December 2026.
## I. Registration or approval
**Approval**
> “All other rights not expressly authorized by these Terms are reserved by DeepSeek, and before exercising such rights, you must obtain written permission from DeepSeek.”
> — DeepSeek Terms of Use, https://cdn.deepseek.com/policies/en-US/deepseek-terms-of-use.html; last update March 27, 2026; read 22 December 2026.

> “If you need higher concurrency, you can submit a capacity expansion request. We will match the appropriate concurrency based on your actual business needs. There is no additional cost for capacity expansion.”
> — DeepSeek API Docs: Rate Limit & Isolation, https://api-docs.deepseek.com/quick_start/rate_limit; undated page; read 22 December 2026.

**Registration of the account**
> “Before using the Services, you shall register an account using your Email or third-party account as per the page instructions. You must provide accurate, truthful, legal, and valid information as required and confirm your agreement to these Terms and other related rules and policies.”
> — DeepSeek Terms of Use, https://cdn.deepseek.com/policies/en-US/deepseek-terms-of-use.html; last update March 27, 2026; read 22 December 2026.

Technical registration (client id) and approval of a kind of use: not addressed in: Open Platform Terms of Service, Terms of Use, Rate Limit & Isolation; Web UI guide, Configure models.

## J. Enforcement
**Program name**
> “For the few cases that do not comply with the above specifications, we may contact the relevant parties to make appropriate adjustments in order to maintain the overall order of the ecosystem.”
> — DeepSeek Harness Brand Asset Usage Guidelines, https://github.com/deepseek-ai/deepseek-harness/blob/master/BRAND_GUIDELINES.md; repository state of 17 December 2026, no effective date shown; read 22 December 2026.

**API account**
> “DeepSeek reserves the right to independently judge and take measures against you, including issuing warnings, setting deadlines for correction, restricting account functions, restricting or suspending usage, locking or closing accounts, prohibiting re-registration, deleting relevant content, etc., without the need for prior notification, if DeepSeek believes or determines that: (a) you and/or your end user may be in breach of these Terms or any applicable law; (b) your and/or your end user's access to, or use of the Services disrupts or poses a significant threat to the functionality, security, integrity, or availability of the Services; (c) specifically, you are in breach of the payment obligations under Section 6.”
> — DeepSeek Open Platform Terms of Service, https://cdn.deepseek.com/policies/en-US/deepseek-open-platform-terms-of-service.html; released April 22, 2026, effective April 29, 2026; read 22 December 2026.

> “We have the right to announce the results of the actions taken and, based on the actual circumstances, decide whether to restore usage.”
> — DeepSeek Open Platform Terms of Service, https://cdn.deepseek.com/policies/en-US/deepseek-open-platform-terms-of-service.html; released April 22, 2026, effective April 29, 2026; read 22 December 2026.

> “If you breach any provision of this Section, such breach shall constitute a fundamental breach regardless of whether it causes us actual damages. We reserve the right to unilaterally terminate the Agreement, forfeit any unconsumed balance in your account, hold you liable for breach of contract, and require you to issue a public statement confirming that no special cooperative relationship exists between the parties.”
> — DeepSeek Open Platform Terms of Service, https://cdn.deepseek.com/policies/en-US/deepseek-open-platform-terms-of-service.html; released April 22, 2026, effective April 29, 2026; read 22 December 2026.

The Section named is 5, on intellectual property and brand use.

Notice of changes:
> “If such changes may affect your rights, we will promptly notify you through in-site notifications, website announcements, or via email.”
> — DeepSeek Open Platform Terms of Service, https://cdn.deepseek.com/policies/en-US/deepseek-open-platform-terms-of-service.html; released April 22, 2026, effective April 29, 2026; read 22 December 2026.

> “The revised content will form an integral part of these Terms and shall take effect seven (7) days after release.”
> — DeepSeek Open Platform Terms of Service, https://cdn.deepseek.com/policies/en-US/deepseek-open-platform-terms-of-service.html; released April 22, 2026, effective April 29, 2026; read 22 December 2026.

Chance to answer (registration information):
> “In such cases, we will offer an opportunity for you to explain or object. If we determine your explanation or objection is valid at our sole discretion, we will promptly restore your access to the Services without reasonably delay.”
> — DeepSeek Terms of Use, https://cdn.deepseek.com/policies/en-US/deepseek-terms-of-use.html; last update March 27, 2026; read 22 December 2026.


## K. Openings
**Granted balance**
> “The corresponding fees will be directly deducted from your topped-up balance or granted balance, with a preference for using the granted balance first when both balances are available.”
> — DeepSeek API Docs: Models & Pricing, https://api-docs.deepseek.com/quick_start/pricing; undated page; read 22 December 2026.

> “The recharge methods, billing prices, consumption methods, and free quota for paid services are subject to the information displayed on our product pages and the platform website.”
> — DeepSeek Open Platform Terms of Service, https://cdn.deepseek.com/policies/en-US/deepseek-open-platform-terms-of-service.html; released April 22, 2026, effective April 29, 2026; read 22 December 2026.

Both passages name a granted balance or free quota; the pages read give no amount or conditions.
**Off-peak price**
> “Off-peak rates are half of the peak rates.”
> — DeepSeek API Docs: Models & Pricing, https://api-docs.deepseek.com/quick_start/pricing; undated page; read 22 December 2026.

**Open models**
> “we publicly release all model weights, parameters, and inference tool code on open-source platforms under the permissive MIT License, allowing users to freely download and deploy them.”
> — Model Mechanism and Training Methods of DeepSeek, https://cdn.deepseek.com/policies/en-US/model-algorithm-disclosure.html; undated page; read 22 December 2026.

Nonprofit, open-source, research-credit and partner programmes: not addressed in: Models & Pricing, Open Platform Terms of Service, Terms of Use; DeepSeek Harness README, Awesome DeepSeek Integrations README (opening section).

## L. Documents not read, and why

- https://static.deepseek.com (the FAQ to which api-docs.deepseek.com/faq forwards): blocked by our network settings.
- https://platform.deepseek.com (console: keys, balance, any page behind sign-in): blocked by our network settings.
- Cookies Policy, training data summaries and the integration guides for each outside tool: not opened. https://harness.deepseek.com: not requested.
- Read in full: Open Platform Terms of Service, Terms of Use, Privacy Policy, Model Mechanism and Training Methods, Models & Pricing, Rate Limit & Isolation, Your First API Call; DeepSeek Harness README, Safety, Brand Asset Usage Guidelines. Read in part: DeepSeek Account, Configure models, publishing guide, schedule guide, CLI help. Searched by keyword: network proxy guide, computer use guide, telemetry README, Awesome DeepSeek Integrations.
