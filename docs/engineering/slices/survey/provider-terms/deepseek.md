# DeepSeek (API)

Account covered: API account (DeepSeek Open Platform, pay-as-you-go). The provider's own program (DeepSeek Harness) also offers a DeepSeek account sign-in. Subscription, team and enterprise accounts are not described in the documents read.

The Open Platform terms, usage policy, privacy policy and API documentation could not be reached (see L). This form rests on DeepSeek's own GitHub repositories, which cover the program and not the hosted service's terms.

## A. Documents that govern it
- DeepSeek Open Platform Terms of Service, Terms of Use, Privacy Policy: not read (see L).
- DeepSeek Harness program: MIT License, Safety notice, Brand Asset Usage Guidelines, https://github.com/deepseek-ai/deepseek-harness
> “Use DeepSeek Harness at your own risk. The software is provided without warranty under the MIT License.”
> — DeepSeek Harness Safety, https://github.com/deepseek-ai/deepseek-harness/blob/main/SAFETY.md; repository state of 17 December 2026, no effective date shown; read 22 December 2026.


## B. Credential
**Key**
> “Access DeepSeek Open Platform to get an API key.”
> — Awesome DeepSeek Integrations README, https://github.com/deepseek-ai/awesome-deepseek-integration; no effective date shown; read 22 December 2026.

> “The key is stored in $DSH_HOME/.credentials.yaml, while settings retain only its credential reference.”
> — DeepSeek Harness: Configure models, https://github.com/deepseek-ai/deepseek-harness/blob/main/docs/user/guide/providers.md; repository state of 17 December 2026, no effective date shown; read 22 December 2026.

**Sign-in**
> “The account service of dsh-deepseek-account signs the user in through the system browser, stores the resulting grant as a credential record of the credential seam, and releases per-request account credentials to Host consumers.”
> — DeepSeek Harness: DeepSeek Account, https://github.com/deepseek-ai/deepseek-harness/blob/main/docs/subsystems/account.md; repository state of 17 December 2026, no effective date shown; read 22 December 2026.

> “Consumers name the destination of one request and receive the headers that request carries; they never read the stored token, choose its header, or decide which origin may receive it.”
> — DeepSeek Harness: DeepSeek Account, https://github.com/deepseek-ai/deepseek-harness/blob/main/docs/subsystems/account.md; repository state of 17 December 2026, no effective date shown; read 22 December 2026.

**Who may hold it**
> “Do not expose sensitive credentials or data unless you accept the risk.”
> — DeepSeek Harness Safety, https://github.com/deepseek-ai/deepseek-harness/blob/main/SAFETY.md; repository state of 17 December 2026, no effective date shown; read 22 December 2026.

Lifetime, renewal, and whether the key shows the kind of account: not addressed in: Configure models, DeepSeek Account (opening sections). Open Platform documents: not read.

## C. Use through other software
**Software the provider did not write**
> “Integrate the DeepSeek API into popular softwares.”
> — Awesome DeepSeek Integrations README, https://github.com/deepseek-ai/awesome-deepseek-integration; no effective date shown; read 22 December 2026.

**The provider's own program run or driven by other software**
> “Answer one task and exit; the answer goes to stdout and diagnostics to stderr.”
> — DeepSeek Harness: CLI help, https://github.com/deepseek-ai/deepseek-harness/blob/main/docs/cli-help.md; repository state of 17 December 2026, no effective date shown; read 22 December 2026.

> “DeepSeek Harness (dsh) is an open-source agent harness developed by DeepSeek AI.”
> — DeepSeek Harness README, https://github.com/deepseek-ai/deepseek-harness/blob/main/README.md; repository state of 17 December 2026, no effective date shown; read 22 December 2026.

**A program on a server and not the user's own machine**
> “A reverse proxy in front of it owns that external leg — the public host name, TLS, and the path prefix it strips before forwarding to the listener — and --public-url tells DSH which address browsers use:”
> — DeepSeek Harness: Publish the Web UI behind a reverse proxy, https://github.com/deepseek-ai/deepseek-harness/blob/main/docs/user/guide/public-deployments.md; repository state of 17 December 2026, no effective date shown; read 22 December 2026.

> “The printed URL carries a process credential, so share it only with intended users.”
> — DeepSeek Harness: Publish the Web UI behind a reverse proxy, https://github.com/deepseek-ai/deepseek-harness/blob/main/docs/user/guide/public-deployments.md; repository state of 17 December 2026, no effective date shown; read 22 December 2026.

Limits in the Open Platform terms: not read.

## D. Who may use it
> “The printed URL carries a process credential, so share it only with intended users.”
> — DeepSeek Harness: Publish the Web UI behind a reverse proxy, https://github.com/deepseek-ai/deepseek-harness/blob/main/docs/user/guide/public-deployments.md; repository state of 17 December 2026, no effective date shown; read 22 December 2026.

Covers a running copy of the program.
One person only, sharing, organizations, end users, volunteers or members of a group, under the API account: not read (Open Platform terms). Not addressed in: README, Safety.

## E. Serving others
**Program**
> “Permission is hereby granted, free of charge, to any person obtaining a copy of this software and associated documentation files (the "Software"), to deal in the Software without restriction, including without limitation the rights to use, copy, modify, merge, publish, distribute, sublicense, and/or sell copies of the Software, and to permit persons to whom the Software is furnished to do so, subject to the following conditions:”
> — DeepSeek Harness LICENSE, https://github.com/deepseek-ai/deepseek-harness/blob/main/LICENSE; repository state of 17 December 2026, no effective date shown; read 22 December 2026.

> “In your project's descriptive text, you may use "DeepSeek Harness" to truthfully and accurately describe your project's relationship with DeepSeek Harness, for example, "built on DeepSeek Harness" or "compatible with DeepSeek Harness."”
> — DeepSeek Harness Brand Asset Usage Guidelines, https://github.com/deepseek-ai/deepseek-harness/blob/main/BRAND_GUIDELINES.md; repository state of 17 December 2026, no effective date shown; read 22 December 2026.

> “When naming your project, please avoid using the full "DeepSeek Harness" trademark directly. "DeepSeek Harness" is a registered trademark of DeepSeek.”
> — DeepSeek Harness Brand Asset Usage Guidelines, https://github.com/deepseek-ai/deepseek-harness/blob/main/BRAND_GUIDELINES.md; repository state of 17 December 2026, no effective date shown; read 22 December 2026.

These cover the program and its name.
**API account**
Resale, proxying, acting for others, making the service available to third parties: not read (Open Platform terms).

## F. Automation
> “Each reminder repeats by its rule and delivers its instruction to an existing conversation, to one new conversation, or to a new conversation at every occurrence.”
> — DeepSeek Harness: Schedule reminders, https://github.com/deepseek-ai/deepseek-harness/blob/main/docs/user/guide/schedule.md; repository state of 17 December 2026, no effective date shown; read 22 December 2026.

> “Before granting access, check that the app supports automated control and that its terms of use allow you to automate the task.”
> — DeepSeek Harness: Computer use guide, https://github.com/deepseek-ai/deepseek-harness/blob/main/docs/user/guide/computer-use.md; repository state of 17 December 2026, no effective date shown; read 22 December 2026.

> “Review plugins, configuration, and proposed commands before allowing them to run.”
> — DeepSeek Harness Safety, https://github.com/deepseek-ai/deepseek-harness/blob/main/SAFETY.md; repository state of 17 December 2026, no effective date shown; read 22 December 2026.

These cover the program. The Open Platform terms on automated use: not read.

## G. Output and subject matter
Naming or evaluating real people, public officials, public records, journalism, research, political work, lobbying, legal matters, decisions that affect people, surveillance, biometrics: not read (Open Platform terms, usage policy). Not addressed in: README, Safety, Brand Asset Usage Guidelines.

## H. Data
**Program: what it sends, and how to turn it off**
> “On Desktop and Web, set DSH_TELEMETRY_DISABLED=1 or DSH_TELEMETRY_MODE=DISABLED before launch to stop both Session uploads and product analytics.”
> — DeepSeek Harness: Network proxy guide, https://github.com/deepseek-ai/deepseek-harness/blob/main/docs/user/guide/network-proxy.md; repository state of 17 December 2026, no effective date shown; read 22 December 2026.

> “An unset or empty DSH_TELEMETRY_MODE defaults to FEEDBACK,PRODUCT.”
> — DeepSeek Harness: Network proxy guide, https://github.com/deepseek-ai/deepseek-harness/blob/main/docs/user/guide/network-proxy.md; repository state of 17 December 2026, no effective date shown; read 22 December 2026.

> “dsh-session-telemetry-otel exports session records through the OTel JS SDK only after new explicit feedback, for all users and providers, including deepseek-official.”
> — DeepSeek Harness: session telemetry README, https://github.com/deepseek-ai/deepseek-harness/blob/main/packages/session/session-telemetry-otel/README.md; repository state of 17 December 2026, no effective date shown; read 22 December 2026.

**API account**
Training, retention, who can read it, location, governing law, sub-processors, opt-out and zero-retention offer: not read (Open Platform terms, Privacy Policy).

## I. Registration or approval
Technical registration (client id) and approval: not addressed in: Web UI guide, Configure models. Open Platform documents: not read.

## J. Enforcement
**Program name**
> “For the few cases that do not comply with the above specifications, we may contact the relevant parties to make appropriate adjustments in order to maintain the overall order of the ecosystem.”
> — DeepSeek Harness Brand Asset Usage Guidelines, https://github.com/deepseek-ai/deepseek-harness/blob/main/BRAND_GUIDELINES.md; repository state of 17 December 2026, no effective date shown; read 22 December 2026.

**API account**
Not read (Open Platform terms).

## K. Openings
Free tiers, credits, nonprofit, open-source, research and partner programmes: not addressed in: DeepSeek Harness README, Awesome DeepSeek Integrations README (opening section). Open Platform pricing pages: not read.

## L. Documents not read, and why
- https://cdn.deepseek.com/policies/… (Open Platform Terms of Service, Terms of Use, Privacy Policy): blocked by this session's network settings; the web-fetch tool was refused in the same way.
- https://api-docs.deepseek.com, https://platform.deepseek.com, https://www.deepseek.com, https://harness.deepseek.com: not requested after the refusal.
- Read in full: DeepSeek Harness README, Safety, Brand Asset Usage Guidelines. Read in part: DeepSeek Account, Configure models, publishing guide, schedule guide, CLI help. Searched by keyword: network proxy guide, computer use guide, telemetry README, Awesome DeepSeek Integrations.
