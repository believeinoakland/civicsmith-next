# Tencent (CodeBuddy)

Accounts covered: individual (CodeBuddy Code with an API key or browser login); enterprise (CodeBuddy Code Premium, Dedicated edition, Self-hosted edition). A team plan distinct from enterprise, and a general model API account, are not described in the documents read.

The terms of service, privacy policy and plan pages could not be reached (see L). This form rests on the documentation and licence that Tencent ships inside its own published program package, version 2.191.3 of 15 December 2026.

## A. Documents that govern it
- Terms of Service and Privacy Policy, named by the documentation: not read (see L).
> “For full details, please review our Terms of Service and Privacy Policy.”
> — CodeBuddy Code docs: Security (in Tencent npm package, dist/web-ui/docs/en/cli/security.md), https://registry.npmjs.org/@tencent-ai/codebuddy-code/-/codebuddy-code-2.191.3.tgz; package 2.191.3 published 15 December 2026, no effective date shown; read 22 December 2026.

The links under that sentence are https://cloud.tencent.com/document/product/301/106125 and https://privacy.qq.com/document/preview/284d799a07164d09bfc7cedd0ec3e089.
- Program licence: LICENSE.txt in the package, copyright 2023 Tencent Cloud.
> “Permission is hereby granted, free of charge, to any person obtaining a copy of this software and associated documentation files (the "Software"), to deal in the Software without restriction, including without limitation the rights to use, copy, modify, merge, publish, distribute, sublicense, and/or sell copies of the Software, and to permit persons to whom the Software is furnished to do so, subject to the following conditions:”
> — CodeBuddy Code LICENSE.txt (in Tencent npm package), https://registry.npmjs.org/@tencent-ai/codebuddy-code/-/codebuddy-code-2.191.3.tgz; package 2.191.3 published 15 December 2026, no effective date shown; read 22 December 2026.

- Product documentation in the package (Identity and Access Management, Security, Headless Mode, SDK and others), no dates shown.

## B. Credential
**Individual: key or browser login**
> “Static API Key, suitable for most scenarios.”
> — CodeBuddy Code docs: Identity and Access Management (in Tencent npm package, dist/web-ui/docs/en/cli/iam.md), https://registry.npmjs.org/@tencent-ai/codebuddy-code/-/codebuddy-code-2.191.3.tgz; package 2.191.3 published 15 December 2026, no effective date shown; read 22 December 2026.

> “Use ↑↓ keys to select the login method, press Enter to confirm, and the browser will automatically open to complete authentication.”
> — CodeBuddy Code docs: Quickstart (in Tencent npm package, dist/web-ui/docs/en/cli/quickstart.md), https://registry.npmjs.org/@tencent-ai/codebuddy-code/-/codebuddy-code-2.191.3.tgz; package 2.191.3 published 15 December 2026, no effective date shown; read 22 December 2026.

**Enterprise: OAuth token**
> “Suitable for enterprise/team integration, obtaining tokens via OAuth 2.0.”
> — CodeBuddy Code docs: Identity and Access Management (in Tencent npm package, dist/web-ui/docs/en/cli/iam.md), https://registry.npmjs.org/@tencent-ai/codebuddy-code/-/codebuddy-code-2.191.3.tgz; package 2.191.3 published 15 December 2026, no effective date shown; read 22 December 2026.

> “Prerequisite: Enterprise users need to purchase CodeBuddy Code Premium before using OAuth authentication.”
> — CodeBuddy Code docs: Identity and Access Management (in Tencent npm package, dist/web-ui/docs/en/cli/iam.md), https://registry.npmjs.org/@tencent-ai/codebuddy-code/-/codebuddy-code-2.191.3.tgz; package 2.191.3 published 15 December 2026, no effective date shown; read 22 December 2026.

**How long it lasts, who renews it**
> “Tokens obtained by apiKeyHelper are cached for 5 minutes by default.”
> — CodeBuddy Code docs: Identity and Access Management (in Tencent npm package, dist/web-ui/docs/en/cli/iam.md), https://registry.npmjs.org/@tencent-ai/codebuddy-code/-/codebuddy-code-2.191.3.tgz; package 2.191.3 published 15 December 2026, no effective date shown; read 22 December 2026.

**Where it is kept**
> “CodeBuddy Code securely manages your authentication credentials:”
> — CodeBuddy Code docs: Identity and Access Management (in Tencent npm package, dist/web-ui/docs/en/cli/iam.md), https://registry.npmjs.org/@tencent-ai/codebuddy-code/-/codebuddy-code-2.191.3.tgz; package 2.191.3 published 15 December 2026, no effective date shown; read 22 December 2026.

The table under that sentence lists the encrypted macOS Keychain, the Linux system keyring and Windows Credential Manager.
Who may hold it, and whether the key shows the kind of account: not addressed in: Identity and Access Management, Quickstart, Security.

## C. Use through other software
**The provider's own program run or driven by other software**
> “CodeBuddy Agent SDK allows you to programmatically control CodeBuddy Code Agent in your applications. It supports TypeScript/JavaScript and Python, enabling scenarios such as automated task execution, custom permission control, and building AI-powered development tools.”
> — CodeBuddy Code docs: SDK (in Tencent npm package, dist/web-ui/docs/en/cli/sdk.md), https://registry.npmjs.org/@tencent-ai/codebuddy-code/-/codebuddy-code-2.191.3.tgz; package 2.191.3 published 15 December 2026, no effective date shown; read 22 December 2026.

> “Headless mode allows you to run CodeBuddy Code programmatically through command-line scripts and automation tools without any interactive UI.”
> — CodeBuddy Code docs: Headless Mode (in Tencent npm package, dist/web-ui/docs/en/cli/headless.md), https://registry.npmjs.org/@tencent-ai/codebuddy-code/-/codebuddy-code-2.191.3.tgz; package 2.191.3 published 15 December 2026, no effective date shown; read 22 December 2026.

**A program on a server and not the user's own machine**
> “Currently only introducing the Client Credentials authorization method, suitable for server-side applications and CI/CD scenarios.”
> — CodeBuddy Code docs: Identity and Access Management (in Tencent npm package, dist/web-ui/docs/en/cli/iam.md), https://registry.npmjs.org/@tencent-ai/codebuddy-code/-/codebuddy-code-2.191.3.tgz; package 2.191.3 published 15 December 2026, no effective date shown; read 22 December 2026.

> “Daemon mode runs CodeBuddy Code as a background resident service, independent of any terminal window.”
> — CodeBuddy Code docs: Daemon Mode and Background Sessions (in Tencent npm package, dist/web-ui/docs/en/cli/daemon.md), https://registry.npmjs.org/@tencent-ai/codebuddy-code/-/codebuddy-code-2.191.3.tgz; package 2.191.3 published 15 December 2026, no effective date shown; read 22 December 2026.

**Software the provider did not write, using a CodeBuddy account**
> “Integrate with Existing Systems: Seamlessly integrate AI capabilities into CI/CD, IDE plugins, or other development tools”
> — CodeBuddy Code docs: SDK (in Tencent npm package, dist/web-ui/docs/en/cli/sdk.md), https://registry.npmjs.org/@tencent-ai/codebuddy-code/-/codebuddy-code-2.191.3.tgz; package 2.191.3 published 15 December 2026, no effective date shown; read 22 December 2026.

Words limiting use through other software: not addressed in: Identity and Access Management, Headless Mode, SDK. Terms of Service: not read.

## D. Who may use it
> “Learn how to configure user authentication, authorization, and access control for CodeBuddy Code in your organization.”
> — CodeBuddy Code docs: Identity and Access Management (in Tencent npm package, dist/web-ui/docs/en/cli/iam.md), https://registry.npmjs.org/@tencent-ai/codebuddy-code/-/codebuddy-code-2.191.3.tgz; package 2.191.3 published 15 December 2026, no effective date shown; read 22 December 2026.

> “Make sure you only share the access link with trusted individuals.”
> — CodeBuddy Code docs: Remote Control (in Tencent npm package, dist/web-ui/docs/en/cli/remote-control.md), https://registry.npmjs.org/@tencent-ai/codebuddy-code/-/codebuddy-code-2.191.3.tgz; package 2.191.3 published 15 December 2026, no effective date shown; read 22 December 2026.

The first covers use in an organization; the second covers the remote-control link to a running program.
One person only, sharing of an account, end users of an application, volunteers or members of a group: not addressed in: Identity and Access Management, Security, SDK. Terms of Service: not read.

## E. Serving others
**Program**
> “Permission is hereby granted, free of charge, to any person obtaining a copy of this software and associated documentation files (the "Software"), to deal in the Software without restriction, including without limitation the rights to use, copy, modify, merge, publish, distribute, sublicense, and/or sell copies of the Software, and to permit persons to whom the Software is furnished to do so, subject to the following conditions:”
> — CodeBuddy Code LICENSE.txt (in Tencent npm package), https://registry.npmjs.org/@tencent-ai/codebuddy-code/-/codebuddy-code-2.191.3.tgz; package 2.191.3 published 15 December 2026, no effective date shown; read 22 December 2026.

Covers the program, not the hosted service.
**Hosted service**
Resale, proxying, acting for others, making the service available to third parties: not read (Terms of Service).

## F. Automation
> “Headless mode also supports scheduled task capabilities. In script, SDK, or server-side integration scenarios, you can use tools such as CronCreate, CronList, and CronDelete to create, view, and cancel scheduled tasks.”
> — CodeBuddy Code docs: Headless Mode (in Tencent npm package, dist/web-ui/docs/en/cli/headless.md), https://registry.npmjs.org/@tencent-ai/codebuddy-code/-/codebuddy-code-2.191.3.tgz; package 2.191.3 published 15 December 2026, no effective date shown; read 22 December 2026.

> “CodeBuddy Code supports deep integration with GitLab CI/CD, enabling you to leverage AI assistance for code review, automated implementation, and intelligent optimization tasks within your CI/CD pipelines.”
> — CodeBuddy Code docs: GitLab CI/CD Integration (in Tencent npm package, dist/web-ui/docs/en/cli/gitlab-ci-cd.md), https://registry.npmjs.org/@tencent-ai/codebuddy-code/-/codebuddy-code-2.191.3.tgz; package 2.191.3 published 15 December 2026, no effective date shown; read 22 December 2026.

> “Recurring tasks automatically expire and are deleted after 3 days, with one final trigger before expiration.”
> — CodeBuddy Code docs: Scheduled Tasks (in Tencent npm package, dist/web-ui/docs/en/cli/scheduled-tasks.md), https://registry.npmjs.org/@tencent-ai/codebuddy-code/-/codebuddy-code-2.191.3.tgz; package 2.191.3 published 15 December 2026, no effective date shown; read 22 December 2026.

> “Use this only in trusted environments and for explicit task scenarios.”
> — CodeBuddy Code docs: Headless Mode (in Tencent npm package, dist/web-ui/docs/en/cli/headless.md), https://registry.npmjs.org/@tencent-ai/codebuddy-code/-/codebuddy-code-2.191.3.tgz; package 2.191.3 published 15 December 2026, no effective date shown; read 22 December 2026.

The last sentence covers the option that skips permission prompts.

## G. Output and subject matter
> “CodeBuddy Code only has the permissions you grant it. You are responsible for reviewing the security of suggested code and commands before approval.”
> — CodeBuddy Code docs: Security (in Tencent npm package, dist/web-ui/docs/en/cli/security.md), https://registry.npmjs.org/@tencent-ai/codebuddy-code/-/codebuddy-code-2.191.3.tgz; package 2.191.3 published 15 December 2026, no effective date shown; read 22 December 2026.

Naming or evaluating real people, public officials, public records, journalism, research, political work, lobbying, legal matters, decisions that affect people, surveillance, biometrics: not read (Terms of Service). Not addressed in: Security, Identity and Access Management, SDK, Headless Mode.

## H. Data
**Feedback**
> “用户反馈仅用于产品改进，不用于模型训练”
> — CodeBuddy Code README (in Tencent npm package), https://registry.npmjs.org/@tencent-ai/codebuddy-code/-/codebuddy-code-2.191.3.tgz; package 2.191.3 published 15 December 2026, no effective date shown; read 22 December 2026.

Translation mine: "User feedback is used only for product improvement, not for model training."
> “反馈数据保存 30 天，隐私有保障”
> — CodeBuddy Code README (in Tencent npm package), https://registry.npmjs.org/@tencent-ai/codebuddy-code/-/codebuddy-code-2.191.3.tgz; package 2.191.3 published 15 December 2026, no effective date shown; read 22 December 2026.

Translation mine: "Feedback data is kept for 30 days; privacy is safeguarded."
**Session data**
> “Limited retention periods for sensitive information”
> — CodeBuddy Code docs: Security (in Tencent npm package, dist/web-ui/docs/en/cli/security.md), https://registry.npmjs.org/@tencent-ai/codebuddy-code/-/codebuddy-code-2.191.3.tgz; package 2.191.3 published 15 December 2026, no effective date shown; read 22 December 2026.

> “Restricted access to user session data”
> — CodeBuddy Code docs: Security (in Tencent npm package, dist/web-ui/docs/en/cli/security.md), https://registry.npmjs.org/@tencent-ai/codebuddy-code/-/codebuddy-code-2.191.3.tgz; package 2.191.3 published 15 December 2026, no effective date shown; read 22 December 2026.

**Data on the user's own machine**
> “| cleanupPeriodDays | Local data retention period (default: 30 days).”
> — CodeBuddy Code docs: Settings (in Tencent npm package, dist/web-ui/docs/en/cli/settings.md), https://registry.npmjs.org/@tencent-ai/codebuddy-code/-/codebuddy-code-2.191.3.tgz; package 2.191.3 published 15 December 2026, no effective date shown; read 22 December 2026.

Training on content, location, governing law, sub-processors, opt-out and zero-retention offer: not read (Terms of Service, Privacy Policy).

## I. Registration or approval
**Enterprise route: client id needed**
> “Create an enterprise application”
> — CodeBuddy Code docs: Identity and Access Management (in Tencent npm package, dist/web-ui/docs/en/cli/iam.md), https://registry.npmjs.org/@tencent-ai/codebuddy-code/-/codebuddy-code-2.191.3.tgz; package 2.191.3 published 15 December 2026, no effective date shown; read 22 December 2026.

> “Get Client ID and Client Secret”
> — CodeBuddy Code docs: Identity and Access Management (in Tencent npm package, dist/web-ui/docs/en/cli/iam.md), https://registry.npmjs.org/@tencent-ai/codebuddy-code/-/codebuddy-code-2.191.3.tgz; package 2.191.3 published 15 December 2026, no effective date shown; read 22 December 2026.

**Individual route**
> “| Use Cases | Personal development and the product's own models.”
> — CodeBuddy Code docs: Identity and Access Management (in Tencent npm package, dist/web-ui/docs/en/cli/iam.md), https://registry.npmjs.org/@tencent-ai/codebuddy-code/-/codebuddy-code-2.191.3.tgz; package 2.191.3 published 15 December 2026, no effective date shown; read 22 December 2026.

This is the stated use of the individual API key; no client id is named for it.
Approval: not addressed in: Identity and Access Management. Terms of Service: not read.

## J. Enforcement
Not read (Terms of Service). Not addressed in: Security, Identity and Access Management, Settings.

## K. Openings
Free tiers, credits, nonprofit, open-source, research and partner programmes: not addressed in: README, Quickstart, Identity and Access Management. Plan and pricing pages: not read.

## L. Documents not read, and why
- https://www.codebuddy.ai (documentation, terms, pricing): connection failed twice (reset by the remote side; proxy error 502).
- https://www.codebuddy.cn, https://cloud.tencent.com (Terms of Service, purchase guide), https://privacy.qq.com (Privacy Policy): blocked by this session's network settings.
- https://copilot.tencent.com and https://cnb.cool: not read.
- Read in the package: README, LICENSE.txt in full; Security (first half), Identity and Access Management (authentication and credential parts), Headless Mode (first part). Searched by keyword: SDK, Scheduled Tasks, GitLab CI/CD, Remote Control, Daemon, Quickstart, Settings.
