# Augment

Form: `FORM.md`, evidence only. Day read: 22 December 2026. Quotations are verbatim from the text of each page; line breaks and page markup are removed. The mark […] stands for text left out between the opening words of a list and the item quoted.

The hosts www.augmentcode.com and docs.augmentcode.com could not be read from this session. This form rests on the CLI licence and public repository pages of the provider; the terms of service, privacy policy, plan pages and product documentation were not read.

**Kinds of account in the documents read:** subscription to Augment's services (named in the CLI licence). Plan names and the kinds of contract were not read.

## A. Governing documents

| Document | URL | Date shown | How read |
|---|---|---|---|
| auggie repository LICENSE.md: Custom Proprietary License for Augment CLI | https://raw.githubusercontent.com/augmentcode/auggie/main/LICENSE.md | copyright 2025; no effective date shown | full |
| auggie repository README | https://raw.githubusercontent.com/augmentcode/auggie/main/README.md | no date shown | full |
| augment-agent repository README (GitHub Action) | https://raw.githubusercontent.com/augmentcode/augment-agent/main/README.md | no date shown | full |
| augment-agent repository LICENSE (MIT) | https://raw.githubusercontent.com/augmentcode/augment-agent/main/LICENSE | copyright 2025 | full |
| review-pr repository README (GitHub Action) | https://raw.githubusercontent.com/augmentcode/review-pr/main/README.md | no date shown | part (first 70 lines) |

- **Applies to:** every account

  > See Augment’s policies at [augmentcode.com/legal](https://augmentcode.com/legal) and product docs for latest details.

  auggie repository README, https://raw.githubusercontent.com/augmentcode/auggie/main/README.md, no date shown; read 22 December 2026. Covers: where the policies are.

- Documents located by address and not read: https://www.augmentcode.com/legal/community-terms-of-service, /legal/professional-terms-of-service, /legal/enterprise-terms-of-service, https://www.augmentcode.com/terms-of-service/fair-use, https://www.augmentcode.com/legal/sla-and-support-policy, https://docs.augmentcode.com/models/credits-policy, https://www.augmentcode.com/privacy-policy. Effective dates: not read.

## B. Credential

- **Applies to:** personal account

  > There are 2 ways to get the credentials: - Run `auggie tokens print` - Copy the JSON after `TOKEN=` - Copy the credentials stored in your Augment cache directory, defaulting to `~/.augment/session.json`

  augment-agent repository README (GitHub Action), https://raw.githubusercontent.com/augmentcode/augment-agent/main/README.md, no date shown; read 22 December 2026. Covers: making the credential and where the program stores it.

- **Applies to:** personal account

  > These tokens are OAuth tokens tied to your personal Augment account and provide access to your Augment services. They are not tied to a team or enterprise.

  augment-agent repository README (GitHub Action), https://raw.githubusercontent.com/augmentcode/augment-agent/main/README.md, no date shown; read 22 December 2026. Covers: whose token it is.

- **Applies to:** personal account

  > Treat them as sensitive credentials: > > - Never commit them to version control > - Only store them in secure locations (like GitHub secrets) > - Don't share them in plain text or expose them in logs > - If a token is compromised, immediately revoke it using `auggie tokens revoke`

  augment-agent repository README (GitHub Action), https://raw.githubusercontent.com/augmentcode/augment-agent/main/README.md, no date shown; read 22 December 2026. Covers: keeping, sharing and revoking the token.

- Lifetime and renewal: not addressed in: auggie README, augment-agent README, CLI licence.

## C. Use through other software

- **Applies to:** subscription

  > Subject to maintaining an active subscription with Augment Computing, Inc. ("Augment"), you are granted a limited, non-exclusive, revocable license to use the Augment CLI (augment.mjs) solely to access Augment’s subscription-based services ("Augment Services").

  auggie repository LICENSE.md: Custom Proprietary License for Augment CLI, https://raw.githubusercontent.com/augmentcode/auggie/main/LICENSE.md, copyright 2025; no effective date shown; read 22 December 2026. Covers: the extent of the CLI licence.

- **Applies to:** subscription

  > - **Exclusive Use:** The CLI may not be embed or integrate the into commercially sold or distributed software or services without explicit permission. Internal scripting and automation are permitted.

  auggie repository LICENSE.md: Custom Proprietary License for Augment CLI, https://raw.githubusercontent.com/augmentcode/auggie/main/LICENSE.md, copyright 2025; no effective date shown; read 22 December 2026. Covers: the CLI inside other software, and scripting.

- **Applies to:** subscription

  > Use `auggie --print "your instruction"` to run once and print to stdout (great for CI)

  auggie repository README, https://raw.githubusercontent.com/augmentcode/auggie/main/README.md, no date shown; read 22 December 2026. Covers: the CLI driven by other software.

- **Applies to:** personal account

  > **Secret**: Click "New repository secret" - Name: `AUGMENT_SESSION_AUTH` - Value: The json value from step 1

  augment-agent repository README (GitHub Action), https://raw.githubusercontent.com/augmentcode/augment-agent/main/README.md, no date shown; read 22 December 2026. Covers: the credential on a CI server.

## D. Who may use it

- **Applies to:** subscription

  > Use of the CLI requires an active subscription. If your subscription ends, your right to use the CLI automatically terminates.

  auggie repository LICENSE.md: Custom Proprietary License for Augment CLI, https://raw.githubusercontent.com/augmentcode/auggie/main/LICENSE.md, copyright 2025; no effective date shown; read 22 December 2026. Covers: who may use the CLI.

- One person only, sharing, several people, end users of an application, volunteers or members of a group: not addressed in: CLI licence, auggie README. The terms of service were not read (see L).

## E. Serving others

- **Applies to:** subscription

  > - **Redistribution:** Redistribution of the CLI, in part or in whole, is prohibited without prior written permission from Augment.

  auggie repository LICENSE.md: Custom Proprietary License for Augment CLI, https://raw.githubusercontent.com/augmentcode/auggie/main/LICENSE.md, copyright 2025; no effective date shown; read 22 December 2026. Covers: redistribution of the CLI.

- **Applies to:** subscription

  > - **Commercial Use:** Commercial use of the CLI requires a separate licensing agreement.

  auggie repository LICENSE.md: Custom Proprietary License for Augment CLI, https://raw.githubusercontent.com/augmentcode/auggie/main/LICENSE.md, copyright 2025; no effective date shown; read 22 December 2026. Covers: commercial use of the CLI.

- **Applies to:** GitHub Action program

  > MIT License Copyright (c) 2025 Augment Code Permission is hereby granted, free of charge, to any person obtaining a copy of this software and associated documentation files (the "Software"), to deal in the Software without restriction, including without limitation the rights to use, copy, modify, merge, publish, distribute, sublicense, and/or sell copies of the Software, and to permit persons to whom the Software is furnished to do so, subject to the following conditions: The above copyright notice and this permission notice shall be included in all copies or substantial portions of the Software.

  augment-agent repository LICENSE (MIT), https://raw.githubusercontent.com/augmentcode/augment-agent/main/LICENSE, copyright 2025; read 22 December 2026. Covers: the Action's own code.

- Making the service itself available to third parties: not addressed in: CLI licence, auggie README. The terms of service were not read (see L).

## F. Automation

- **Applies to:** subscription

  > Internal scripting and automation are permitted.

  auggie repository LICENSE.md: Custom Proprietary License for Augment CLI, https://raw.githubusercontent.com/augmentcode/auggie/main/LICENSE.md, copyright 2025; no effective date shown; read 22 December 2026. Covers: automation; the whole sentence before it is quoted in C.

- **Applies to:** personal account

  > - **Issue Triage** - Automatically analyze and triage GitHub issues with priority and categorization recommendations

  augment-agent repository README (GitHub Action), https://raw.githubusercontent.com/augmentcode/augment-agent/main/README.md, no date shown; read 22 December 2026. Covers: an example of unattended use.

## G. Use of the output and subject matter

- Not addressed in: CLI licence, auggie README, augment-agent README. The terms of service were not read (see L).

## H. Data

- Not addressed in: CLI licence, auggie README, augment-agent README. The privacy policy and terms of service were not read (see L).

## I. Registration or approval

- **Applies to:** subscription

  > - **Exclusive Use:** The CLI may not be embed or integrate the into commercially sold or distributed software or services without explicit permission.

  auggie repository LICENSE.md: Custom Proprietary License for Augment CLI, https://raw.githubusercontent.com/augmentcode/auggie/main/LICENSE.md, copyright 2025; no effective date shown; read 22 December 2026. Covers: permission is named for embedding the CLI in commercially sold or distributed software or services; the whole sentence is quoted in C.

- Registration of a client id: not addressed in: CLI licence, auggie README, augment-agent README.

## J. Enforcement

- **Applies to:** subscription

  > If your subscription ends, your right to use the CLI automatically terminates.

  auggie repository LICENSE.md: Custom Proprietary License for Augment CLI, https://raw.githubusercontent.com/augmentcode/auggie/main/LICENSE.md, copyright 2025; no effective date shown; read 22 December 2026. Covers: end of the CLI licence.

- Suspension or termination of an account and notice: not addressed in: CLI licence, auggie README. The terms of service were not read (see L).

## K. Openings

- Not addressed in: CLI licence, auggie README, augment-agent README. The pricing page was not read (see L).

## L. Documents not read, and why

- Legal index, terms of service, commercial terms, privacy policy and pricing (www.augmentcode.com) and the documentation index (docs.augmentcode.com): hosts refused by this session's network settings, not by the provider. The addresses in A are on the same hosts and were not requested. The describe-pr repository and the 1.x preview guide: not opened.

