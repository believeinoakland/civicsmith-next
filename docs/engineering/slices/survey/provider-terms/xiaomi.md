# Xiaomi MiMo

Accounts covered: subscription (Token Plan); API account (pay-as-you-go). Team, business and enterprise accounts are not described in the documents read.

The MiMo Platform terms, privacy policy and plan pages could not be reached (see L). This form rests on Xiaomi MiMo's own GitHub repositories.

## A. Documents that govern it
- MiMo Terms of Service, named by the provider: not read (see L).
> “Use of Xiaomi MiMo-hosted services is subject to the MiMo Terms of Service.”
> — MiMo Code README, https://github.com/XiaomiMiMo/MiMo-Code/blob/main/README.md; no effective date shown; read 22 December 2026.

The link under that sentence is https://platform.xiaomimimo.com/docs/terms/user-agreement; the program's first-launch dialog also links https://privacy.mi.com/XiaomiMiMoPlatform.
- MiMo Code program: MIT License and Use Restrictions.
> “Source code is licensed under the MIT License. Use of MiMoCode is also subject to the Use Restrictions.”
> — MiMo Code README, https://github.com/XiaomiMiMo/MiMo-Code/blob/main/README.md; no effective date shown; read 22 December 2026.


## B. Credential
**Subscription and API account: key, obtained by hand or by sign-in**
> “Both Pay-as-you-go API and Token Plan are supported with Claude Code. You need to obtain the corresponding credentials before configuration.”
> — Awesome MiMo Agent: Claude Code guide, https://github.com/XiaomiMiMo/awesome-mimo-agent/blob/main/docs/claude_code.md; no effective date shown; read 22 December 2026.

> “| Pay-as-you-go | Billed by actual usage, suitable for light use | Go to API Keys and create an API Key |”
> — Awesome MiMo Agent: LobeHub guide, https://github.com/XiaomiMiMo/awesome-mimo-agent/blob/main/docs/lobehub.md; no effective date shown; read 22 December 2026.

> “| Token Plan | Fixed subscription with quota-based access | After subscribing, go to Subscription Management to get your dedicated Base URL and API Key |”
> — Awesome MiMo Agent: LobeHub guide, https://github.com/XiaomiMiMo/awesome-mimo-agent/blob/main/docs/lobehub.md; no effective date shown; read 22 December 2026.

> “Xiaomi MiMo Platform — OAuth device flow (recommended). Pay-as-you-go API keys are stored under provider xiaomi; Token Plan keys are stored under their cluster's provider (xiaomi-token-plan-cn, xiaomi-token-plan-ams, xiaomi-token-plan-sgp), so both kinds of credential can be signed in at once. mimo providers whoami lists each signed-in entry, and the TUI /logout clears all of them.”
> — MiMoCode Models and Providers, https://github.com/XiaomiMiMo/MiMo-Code/blob/main/packages/cli/src/skill/builtin/.bundle/mimocode-docs/reference/providers.md; no effective date shown; read 22 December 2026.

**Whether it shows the kind of account**
> “Platform login (browser authorize / pasted code) returns {sk, uid, url}, where url is either the billing gateway (API key) or a token-plan cluster.”
> — MiMo Code: Xiaomi Credential Provider Split, https://github.com/XiaomiMiMo/MiMo-Code/blob/main/docs/compose/spec/xiaomi-auth-provider-split.md; updated 2026-10-29; read 22 December 2026.

Covers how the program tells a plan credential from a pay-as-you-go credential, by its address.
Lifetime, renewal and who may hold the key: not addressed in: MiMo Code README, Models and Providers, Awesome MiMo Agent guides read. Terms of Service: not read.

## C. Use through other software
**Software the provider did not write**
> “Beyond MiMoCode, Xiaomi MiMo models also work in other agents and coding tools like Cursor, Cline, and Zed.”
> — MiMo Code README, https://github.com/XiaomiMiMo/MiMo-Code/blob/main/README.md; no effective date shown; read 22 December 2026.

> “A curated list of guides for integrating Xiaomi MiMo models into popular AI agent and coding-assistant tools.”
> — Awesome MiMo Agent README, https://github.com/XiaomiMiMo/awesome-mimo-agent/blob/main/README.md; no effective date shown; read 22 December 2026.

**The provider's own program run or driven by other software**
> “mimo run is a headless mode intended for automation, such as CI pipelines and scripts, and is not recommended for everyday personal use; use the interactive TUI instead.”
> — MiMo Code Security, https://github.com/XiaomiMiMo/MiMo-Code/blob/main/SECURITY.md; no effective date shown; read 22 December 2026.

**A program on a server and not the user's own machine**
> “If the TUI lags when run directly over SSH, render it locally and run only the MiMoCode server on the remote host.”
> — MiMo Code README, https://github.com/XiaomiMiMo/MiMo-Code/blob/main/README.md; no effective date shown; read 22 December 2026.

> “If you self-host LobeHub and want the server to provide MiMo credentials globally, refer to the LobeHub self-hosting documentation for the correct environment variable configuration.”
> — Awesome MiMo Agent: LobeHub guide, https://github.com/XiaomiMiMo/awesome-mimo-agent/blob/main/docs/lobehub.md; no effective date shown; read 22 December 2026.

> “Do not expose server mode to an untrusted network without authentication and appropriate transport security, such as an HTTPS reverse proxy.”
> — MiMo Code Security, https://github.com/XiaomiMiMo/MiMo-Code/blob/main/SECURITY.md; no effective date shown; read 22 December 2026.

Plan rules on tools: not read (Terms of Service, plan pages).

## D. Who may use it
> “You are solely responsible for your use of Xiaomi MiMoCode and any outputs, actions, or consequences arising therefrom, and you agree not to use Xiaomi MiMoCode or any derivatives thereof:”
> — Xiaomi MiMoCode Use Restrictions, https://github.com/XiaomiMiMo/MiMo-Code/blob/main/USE_RESTRICTIONS.md; no effective date shown; read 22 December 2026.

One person only, sharing, organizations, end users, volunteers or members of a group: not addressed in: Use Restrictions, MiMo Code README, Security. Terms of Service: not read.

## E. Serving others
**Program**
> “Permission is hereby granted, free of charge, to any person obtaining a copy of this software and associated documentation files (the "Software"), to deal in the Software without restriction, including without limitation the rights to use, copy, modify, merge, publish, distribute, sublicense, and/or sell copies of the Software, and to permit persons to whom the Software is furnished to do so, subject to the following conditions:”
> — MiMo Code LICENSE, https://github.com/XiaomiMiMo/MiMo-Code/blob/main/LICENSE; no effective date shown; read 22 December 2026.

Covers the program, not the hosted service.
**Hosted service**
Resale, proxying, acting for others: not read (Terms of Service).

## F. Automation
Allows:
> “mimo run is a headless mode intended for automation, such as CI pipelines and scripts, and is not recommended for everyday personal use; use the interactive TUI instead.”
> — MiMo Code Security, https://github.com/XiaomiMiMo/MiMo-Code/blob/main/SECURITY.md; no effective date shown; read 22 December 2026.

Limits:
> “To use Xiaomi MiMoCode in a manner that autonomously executes high-risk actions without appropriate human oversight or authorization.”
> — Xiaomi MiMoCode Use Restrictions, https://github.com/XiaomiMiMo/MiMo-Code/blob/main/USE_RESTRICTIONS.md; no effective date shown; read 22 December 2026.

> “To access, collect, process, disclose, or disseminate personal data or other protected information without appropriate authorization or lawful basis; or to access, interact with, scrape, or automate any third-party platform or service in violation of any applicable laws, policies, or authorization requirements;”
> — Xiaomi MiMoCode Use Restrictions, https://github.com/XiaomiMiMo/MiMo-Code/blob/main/USE_RESTRICTIONS.md; no effective date shown; read 22 December 2026.

The two limits are items in the list of uses the user agrees not to make of the program.

## G. Output and subject matter (MiMo Code program; items in the Use Restrictions list)
> “You are solely responsible for your use of Xiaomi MiMoCode and any outputs, actions, or consequences arising therefrom, and you agree not to use Xiaomi MiMoCode or any derivatives thereof:”
> — Xiaomi MiMoCode Use Restrictions, https://github.com/XiaomiMiMo/MiMo-Code/blob/main/USE_RESTRICTIONS.md; no effective date shown; read 22 December 2026.

**Naming or evaluating real people**
> “To exploit, harm, harass, defame, unlawfully discriminate against, or otherwise adversely affect any individual or group, including minors or vulnerable persons;”
> — Xiaomi MiMoCode Use Restrictions, https://github.com/XiaomiMiMo/MiMo-Code/blob/main/USE_RESTRICTIONS.md; no effective date shown; read 22 December 2026.

> “To infringe upon the intellectual property rights, privacy rights, publicity rights, or other lawful rights or interests of any third party;”
> — Xiaomi MiMoCode Use Restrictions, https://github.com/XiaomiMiMo/MiMo-Code/blob/main/USE_RESTRICTIONS.md; no effective date shown; read 22 December 2026.

**Personal data, surveillance**
> “To access, collect, process, disclose, or disseminate personal data or other protected information without appropriate authorization or lawful basis; or to access, interact with, scrape, or automate any third-party platform or service in violation of any applicable laws, policies, or authorization requirements;”
> — Xiaomi MiMoCode Use Restrictions, https://github.com/XiaomiMiMo/MiMo-Code/blob/main/USE_RESTRICTIONS.md; no effective date shown; read 22 December 2026.

**Military and unlawful use**
> “For any military purpose or application;”
> — Xiaomi MiMoCode Use Restrictions, https://github.com/XiaomiMiMo/MiMo-Code/blob/main/USE_RESTRICTIONS.md; no effective date shown; read 22 December 2026.

> “For any unlawful, fraudulent, or malicious purpose, or in any manner that violates any applicable laws or regulations;”
> — Xiaomi MiMoCode Use Restrictions, https://github.com/XiaomiMiMo/MiMo-Code/blob/main/USE_RESTRICTIONS.md; no effective date shown; read 22 December 2026.

Public officials, public records, journalism, research or public-interest work, political work, lobbying, legal matters, decisions that affect people by those words, biometrics, and exemptions: not addressed in: Use Restrictions. Terms of Service: not read.

## H. Data
> “| LLM provider data handling | Data sent to your configured LLM provider is governed by their policies |”
> — MiMo Code Security, https://github.com/XiaomiMiMo/MiMo-Code/blob/main/SECURITY.md; no effective date shown; read 22 December 2026.

Training, retention, who can read it, location, governing law, sub-processors, opt-out and zero-retention offer for the hosted service: not read (Terms of Service, Privacy Policy). Regions of the Token Plan service named in the program documentation:
> “Pay-as-you-go API keys are stored under provider xiaomi; Token Plan keys are stored under their cluster's provider (xiaomi-token-plan-cn, xiaomi-token-plan-ams, xiaomi-token-plan-sgp), so both kinds of credential can be signed in at once. mimo providers whoami lists each signed-in entry, and the TUI /logout clears all of them.”
> — MiMoCode Models and Providers, https://github.com/XiaomiMiMo/MiMo-Code/blob/main/packages/cli/src/skill/builtin/.bundle/mimocode-docs/reference/providers.md; no effective date shown; read 22 December 2026.


## I. Registration or approval
Technical registration (client id) and approval: not addressed in: MiMo Code README, Models and Providers, Awesome MiMo Agent README. Terms of Service: not read.

## J. Enforcement
Not read (Terms of Service). Not addressed in: Use Restrictions, Security.

## K. Openings
> “| MiMo Auto | Free limited-time anonymous channel, zero config needed |”
> — Awesome MiMo Agent: MiMo Code guide, https://github.com/XiaomiMiMo/awesome-mimo-agent/blob/main/docs/mimo_code.md; no effective date shown; read 22 December 2026.

This is the description of a setup option named "MiMo Auto" in the integration guide; the MiMo Code README's list of setup options, read the same day, does not name it.
Credits, nonprofit, open-source, research and partner programmes: not addressed in: MiMo Code README, Awesome MiMo Agent README. Plan pages: not read.

## L. Documents not read, and why
- MiMo Platform (https://platform.xiaomimimo.com): user agreement, plan pages, API documentation: blocked by this session's network settings.
- https://privacy.mi.com/XiaomiMiMoPlatform, https://mimo.mi.com, https://mimo.xiaomi.com: not requested, after the platform host was refused.
- Read in full: Use Restrictions, Awesome MiMo Agent README and LobeHub guide. Read in part: MiMo Code README, Security, Models and Providers, Credential Provider Split, MiMo Code guide. Searched by keyword: the other guides.
