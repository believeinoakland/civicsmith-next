# Kilo

Form: `FORM.md`, evidence only. Day read: 22 December 2026. Quotations are verbatim from the text of each page; line breaks and page markup are removed. The mark […] stands for text left out between the opening words of a list and the item quoted.

**Kinds of account in the documents read:** free individual; Kilo Pass (individual subscription, also sold to organizations); Teams (per seat); Enterprise (separate agreement); Kilo Gateway API key or OAuth token.

## A. Governing documents

| Document | URL | Date shown | How read |
|---|---|---|---|
| Terms of Service | https://kilo.ai/terms | last updated November 2, 2026 | full |
| Privacy Policy | https://kilo.ai/privacy | last updated December 16, 2026 | full |
| Kilo Apps Privacy Hub | https://kilo.ai/privacy/apps | last updated May 29, 2026 | full |
| Pricing | https://kilo.ai/pricing | no date shown | full |
| Kilo Code is open | https://kilo.ai/open | no date shown | full |
| Security and Compliance | https://kilo.ai/security-and-compliance | no date shown | full |
| Kilo for Enterprise | https://kilo.ai/enterprise | no date shown | part (to the pricing section) |
| Kilo Pass affiliate program | https://kilo.ai/partners | no date shown | full |
| Agency Partner Program | https://kilo.ai/agencies | no date shown | full |
| kilocode repository LICENSE (MIT) | https://raw.githubusercontent.com/Kilo-Org/kilocode/main/LICENSE | no date shown | full |
| Docs: Using Kilo for Free | https://kilo.ai/docs/getting-started/using-kilo-for-free | no date shown | full |
| Kilo documentation, single-file edition | https://kilo.ai/docs/llms.txt | no date shown | part (searched by keyword and the sections quoted) |
| Report Abuse | https://kilo.ai/abuse | no date shown | full |

- **Applies to:** Enterprise

  > If you are accessing and using the Services as an Enterprise User, meaning an Admin User or Authorized User of an Organization that has entered into an Enterprise Agreement (defined below), the terms of the applicable Enterprise Agreement govern your use of the Services. In the event of a conflict between these Terms and the applicable Enterprise Agreement, the terms of the Enterprise Agreement will control, except that Section 5(E) (Anaconda Artifacts) applies in addition to, and is not superseded by, any Enterprise Agreement.

  Terms of Service, https://kilo.ai/terms, last updated November 2, 2026; read 22 December 2026. Covers: which document governs an enterprise user.

- **Applies to:** every account

  > There may be additional terms that govern your use of any AI Model, as agreed between you and the provider of such AI Model (the “AI Model Terms”). You acknowledge and agree that it is your responsibility to review any AI Model Terms prior to your use of such AI Model.

  Terms of Service, https://kilo.ai/terms, last updated November 2, 2026; read 22 December 2026. Covers: terms of the model providers.

- **Applies to:** program

  > Some Software may be offered under an open source license that we will make available to you upon your written request. There may be provisions in the open source license that expressly override these Terms.

  Terms of Service, https://kilo.ai/terms, last updated November 2, 2026; read 22 December 2026. Covers: programs under their own licence.

- **Applies to:** program

  > VS Code extension Open source MIT Inspect, modify, fork, and run the local client. JetBrains plugin Open source MIT Inspect, modify, fork, and run the local client. Kilo CLI Open source MIT Inspect, modify, fork, and run the terminal client. Gateway and Cloud backend Source available Repository license Published for inspection; security and abuse-protection code is excluded.

  Kilo Code is open, https://kilo.ai/open, no date shown; read 22 December 2026. Covers: licence of each component.

- **Applies to:** the Kilo Apps (mobile)
  > This notice is an addendum to, and should be read together with, the Kilo Code Privacy Policy. Where this notice and the Privacy Policy address the same topic, this notice governs your use of the Kilo Apps.

  Kilo Apps Privacy Hub, https://kilo.ai/privacy/apps, last updated May 29, 2026; read 22 December 2026. Covers: which privacy document governs the apps.

- **Applies to:** Enterprise
  > Standard MSA and enterprise contracting support

  Kilo Security and Compliance, https://kilo.ai/security-and-compliance, undated page; read 22 December 2026. Covers: contract papers named for enterprise buyers.

## B. Credential

- **Applies to:** API

  > The gateway accepts Personal Access Tokens (`kilo_pat_...`), Organization Service Account bot keys (`kilo_bot_...`), and legacy 30-day compatibility API keys (JWTs).

  Kilo documentation, single-file edition, https://kilo.ai/docs/llms.txt, no date shown; read 22 December 2026. Covers: kinds of key; the prefix differs between a personal token and an organization bot key.

- **Applies to:** individual and organization members

  > Personal access tokens (`kilo_pat_...`) are the recommended credential for personal and organization-scoped access. To create one: 1. Go to [app.kilo.ai/profile](https://app.kilo.ai/profile) and open **Personal access tokens**. 2. Click **New token**. 3. Enter a name (1–100 characters) and choose an expiration from 1 to 365 days. The default is 90 days, with 30d, 90d, 180d, and 1y presets. 4. Select a context: **Personal account** or an organization you belong to. Personal-context tokens reject the `X-KiloCode-OrganizationId` header. Organization-context tokens bill only that organization. 5. Select scopes. `kilo-gateway:inference` is selected by default. When sandbox access is enabled for the selected context, you can also grant `cloud-agent-next:sandboxes.v1.read`, `cloud-agent-next:sandboxes.v1.use`, and `cloud-agent-next:sandboxes.v1.config`. You cannot edit scopes after creation. 6. Create the token and copy it. It is shown only once. You can revoke a token individually from **Personal access tokens** without signing out. Each account can have up to 100 active personal access tokens.

  Kilo documentation, single-file edition, https://kilo.ai/docs/llms.txt, no date shown; read 22 December 2026. Covers: making, lifetime and scope of a personal token.

- **Applies to:** Teams, Enterprise

  > Bot keys are scoped to `kilo-gateway:inference` and can be revoked individually. An organization can have up to 100 active bot keys. Keys bill to the organization under the Service Account's daily and monthly spend limits, which block further paid inference requests when exceeded without suspending the Service Account. Because keys belong to the Service Account, they keep working if the admin who created them leaves the organization.

  Kilo documentation, single-file edition, https://kilo.ai/docs/llms.txt, no date shown; read 22 December 2026. Covers: organization bot keys.

- **Applies to:** sign-in through a third-party app

  > | Access token | 10 minutes (600 seconds) | | Refresh token idle lifetime | 30 days, renewed by each rotation |

  Kilo documentation, single-file edition, https://kilo.ai/docs/llms.txt, no date shown; read 22 December 2026. Covers: lifetime of OAuth tokens.

- **Applies to:** sign-in through a third-party app

  > On a refresh response, `refresh_token_expires_in` is the smaller of the 30-day idle lifetime and the time remaining until the grant family's 90-day hard maximum. Near the maximum, a rotated refresh token can therefore carry far less than 30 days.

  Kilo documentation, single-file edition, https://kilo.ai/docs/llms.txt, no date shown; read 22 December 2026. Covers: the 90-day maximum of one consent.

- **Applies to:** every account

  > You are solely responsible for maintaining the confidentiality of your Account and any means you use to access the Account, including any third-party authentication services or third-party service accounts used to access your Account, and you accept responsibility for all activities that occur under your Account.

  Terms of Service, https://kilo.ai/terms, last updated November 2, 2026; read 22 December 2026. Covers: who answers for the credential.

- **Applies to:** program on Linux

  > `KILO_ACCOUNT_BACKEND=file` applies only on Linux and only when no storage backend has been saved yet. To move an existing Linux sign-in from keyring custody to file custody for SSH or headless use, sign out in a session where the keyring is available, then sign in with `KILO_ACCOUNT_BACKEND=file`:

  Kilo documentation, single-file edition, https://kilo.ai/docs/llms.txt, no date shown; read 22 December 2026. Covers: where the program stores a sign-in.

**Kilo Gateway OAuth token**

> “- **A consent is a grant.** Withdrawing consent at `https://uts.kiloapps.io/signin/apps` ends the grant family. Refresh calls then answer `invalid_grant`, and issued access tokens stop working as the revocation reaches Kilo's services.”

— Kilo documentation, single-file edition, https://kilo.ai/docs/llms.txt, undated page, read 22 December 2026.

**organization, OAuth token**

> “The gateway re-reads membership and SSO policy on every request, so a token that was valid at issue can stop working later.”

— Kilo documentation, single-file edition, https://kilo.ai/docs/llms.txt, undated page, read 22 December 2026.

**Teams and Enterprise, organization bot key**

> “Organization bot keys (`kilo_bot_...`) are inference-only keys for shared organization workloads.”

— Kilo documentation, single-file edition, https://kilo.ai/docs/llms.txt, undated page, read 22 December 2026.

**Teams and Enterprise, Service Account key**

> “For environments that cannot use OAuth or external OIDC, org owners and admins can mint long-lived `kilo_bot_...` keys directly inside a Service Account card on `https://app.kilo.ai/organizations/<org-id>/service-accounts`: - Multiple keys can be active per Service Account for zero-downtime rotation (1–365 day expiry, individually revocable). - Service-Account-bound keys survive when the human admin who created them leaves the organization.”

— Kilo documentation, single-file edition, https://kilo.ai/docs/llms.txt, undated page, read 22 December 2026.

**all accounts, sign-in to the Kilo program**

> “By default, Kilo keeps a vault key in the operating system's credential store—macOS Keychain, Windows Credential Manager, or Linux Secret Service through `gdbus` and `secret-tool`—and stores account credentials encrypted in an owner-only vault in the account directory. When Kilo cannot use a native credential store during a new sign-in, for example on a Linux system without a Secret Service or in a container or SSH session without a usable keyring, it automatically falls back to owner-only credential files in the account directory.”

— Kilo documentation, single-file edition, https://kilo.ai/docs/llms.txt, undated page, read 22 December 2026.
## C. Use through other software

- **Applies to:** every account

  > If your app connects on behalf of a user instead of using your own API key, use OAuth 2.1. The user signs in and consents, and your app receives short-lived access tokens under the `kilo-gateway:inference` scope, with an optional read-only `kilo-gateway:profile.read` scope.

  Kilo documentation, single-file edition, https://kilo.ai/docs/llms.txt, no date shown; read 22 December 2026. Covers: another program using a user's account by OAuth.

- **Applies to:** every account

  > This guide is for an external app that acts for a user's Kilo account and calls the Kilo AI Gateway. Instead of asking the user to create and paste an API key, your app sends the user through an OAuth 2.1 authorization flow and receives short-lived access tokens. For self-service integrations, there is no client secret and no app review step.

  Kilo documentation, single-file edition, https://kilo.ai/docs/llms.txt, no date shown; read 22 December 2026. Covers: the third-party app route.

- **Applies to:** API

  > If you're using the [Kilo AI Gateway](/docs/gateway/) outside of the Kilo Code extension (for example, with the Vercel AI SDK or OpenAI SDK), you'll need an API key.

  Kilo documentation, single-file edition, https://kilo.ai/docs/llms.txt, no date shown; read 22 December 2026. Covers: a key in software other than Kilo's.

- **Applies to:** every account

  > Apps that cannot open a browser, such as CLIs and headless apps, use the [device code flow]

  Kilo documentation, single-file edition, https://kilo.ai/docs/llms.txt, no date shown; read 22 December 2026. Covers: programs without a browser.

- **Applies to:** Teams, Enterprise

  > CI/CD pipelines and cloud workloads exchange an external OIDC JWT (GitHub Actions, GitLab CI, Google Cloud, AWS, Kubernetes, or any public HTTPS OIDC issuer) for a short-lived Kilo inference token without storing static secrets.

  Kilo documentation, single-file edition, https://kilo.ai/docs/llms.txt, no date shown; read 22 December 2026. Covers: programs running on a server.

- **Applies to:** every account

  > Except and solely to the extent such a restriction is impermissible under applicable law, you may not, and may not cause or permit any third party (including any end user) to: […] (vi) use any spider, crawler, scraper or other automatic device, process or software that intercepts, mines, scrapes, extracts or otherwise accesses the Services to monitor, extract, copy or collect information or data from or through the Services;

  Terms of Service, https://kilo.ai/terms, last updated November 2, 2026; read 22 December 2026. Covers: automatic access that extracts data from the Services.

- **Applies to:** program
  > Bring your own keys. You're never locked into our infrastructure. Your models, your choice.

  Kilo Code is open, https://kilo.ai/open, undated page; read 22 December 2026. Covers: use of the program with keys from elsewhere.

**Kilo Gateway API key or OAuth token**

> “The Services include an API and associated provider endpoints offered by Kilo to enable programmatic access to the Services (“Kilo Gateway API”). The Kilo Gateway API is Software made available subject to these Terms and any additional API documentation.”

— Kilo Terms of Service, https://kilo.ai/terms, last updated November 2, 2026, read 22 December 2026.

**all accounts except where an Enterprise Agreement governs**

> “Except and solely to the extent such a restriction is impermissible under applicable law, you may not, and may not cause or permit any third party (including any end user) to: […] (xiv) otherwise use the Services except as expressly permitted herein.”

— Kilo Terms of Service, https://kilo.ai/terms, last updated November 2, 2026, read 22 December 2026.

**all accounts (the software)**

> “Unless these Terms or the accompanying license agreement expressly allows otherwise, any copying or redistribution of the Software is prohibited, including any copying or redistribution of the Software to any other server or location, or redistribution or use on a service bureau basis. If there is any conflict between these Terms and the license agreement, the license agreement takes precedence in relation to that Software. If you and Kilo have not entered into a separate license agreement with respect to your use of the Software or if no license agreement accompanies use of the Software, use of the Software will be governed by these Terms and, subject to your compliance with these Terms, Kilo grants you a non-assignable, non-transferable, non-sublicensable, revocable, non-exclusive license to use the Software for the sole purpose of enabling you to use the Services in the manner permitted by these Terms.”

— Kilo Terms of Service, https://kilo.ai/terms, last updated November 2, 2026, read 22 December 2026.

**Kilo Gateway API key**

> “The Kilo AI Gateway is OpenAI-compatible, meaning any SDK or framework that works with the OpenAI API can work with the Kilo Gateway by changing the base URL.”

— Kilo documentation, single-file edition, https://kilo.ai/docs/llms.txt, undated page, read 22 December 2026.

**Kilo Gateway API key**

> “Any HTTP client that can send JSON POST requests and set headers can use the gateway.”

— Kilo documentation, single-file edition, https://kilo.ai/docs/llms.txt, undated page, read 22 December 2026.

**Kilo Gateway OAuth token**

> “Browser single-page apps can call the discovery, token, revocation, device authorization, and JWKS endpoints, and the public AI Gateway routes, directly from the browser. Those routes return `Access-Control-Allow-Origin: *` and answer CORS preflight requests. You do not need a proxy solely to satisfy CORS.”

— Kilo documentation, single-file edition, https://kilo.ai/docs/llms.txt, undated page, read 22 December 2026.
## D. Who may use it

- **Applies to:** individual; Teams; Enterprise

  > A plan issued to an individual is issued to a single natural person. A plan issued to an Organization is licensed per seat, and each seat is assigned to a single named Authorized User and may not be shared or pooled.

  Terms of Service, https://kilo.ai/terms, last updated November 2, 2026; read 22 December 2026. Covers: one person per individual plan and per seat.

- **Applies to:** every account

  > An individual, company, organization or other entity that accesses the Services may not have more than one Account, and we reserve the right to remove or delete any Accounts created in violation of this prohibition. This does not prevent individuals who are employees or contractors of the same Organization from each holding their own Account.

  Terms of Service, https://kilo.ai/terms, last updated November 2, 2026; read 22 December 2026. Covers: one account for each person or entity.

- **Applies to:** organization, API

  > “Authorized User” means any employee or contractor authorized by you to use the Services or any end user of Your Service that accesses the Services through Your Service.

  Terms of Service, https://kilo.ai/terms, last updated November 2, 2026; read 22 December 2026. Covers: employees, contractors and end users of a customer's service.

- **Applies to:** every account

  > You must be at least the age of majority in your jurisdiction (e.g., 18 years old in the United States) or 18 years old, whichever is older.

  Terms of Service, https://kilo.ai/terms, last updated November 2, 2026; read 22 December 2026. Covers: age.

- Volunteers or members of a group: not addressed in: Terms of Service, Privacy Policy, Pricing.

**organization**

> “You acknowledge and agree that you are solely responsible for all activity that occurs on behalf of your Admin Users’ and Authorized Users’ Accounts or other means of access to the Services, and for such Admin Users’ and Authorized Users’ compliance with these Terms. You will prevent unauthorized access to, or use of, the Services and notify Kilo promptly of any such unauthorized access or use.”

— Kilo Terms of Service, https://kilo.ai/terms, last updated November 2, 2026, read 22 December 2026.
## E. Serving others

- **Applies to:** API

  > If you use the Kilo Gateway API to make the Services available through your application or other service (“Your Service”), you understand and agree that you are solely responsible for ensuring that end users of Your Service understand and comply with these Terms with respect to their use of the Services, including any usage limitations or restrictions.

  Terms of Service, https://kilo.ai/terms, last updated November 2, 2026; read 22 December 2026. Covers: making the service available in an application.

- **Applies to:** every account

  > Except and solely to the extent such a restriction is impermissible under applicable law, you may not, and may not cause or permit any third party (including any end user) to: […] (i) reproduce, distribute, publicly display, publicly perform, or create derivative works of the Services (except as expressly permitted by Section 5(E), and except that you may use our Software, including our API, to make the Services available to your end users subject to these Terms);

  Terms of Service, https://kilo.ai/terms, last updated November 2, 2026; read 22 December 2026. Covers: copying and distribution, with the exception for end users through the API.

- **Applies to:** every account

  > Kilo grants you a limited, non-exclusive, non-transferable, non-sublicensable, revocable right to access and use the Services.

  Terms of Service, https://kilo.ai/terms, last updated November 2, 2026; read 22 December 2026. Covers: the extent of the right granted.

- **Applies to:** program

  > Unless these Terms or the accompanying license agreement expressly allows otherwise, any copying or redistribution of the Software is prohibited, including any copying or redistribution of the Software to any other server or location, or redistribution or use on a service bureau basis.

  Terms of Service, https://kilo.ai/terms, last updated November 2, 2026; read 22 December 2026. Covers: redistribution of the software.

## F. Automation

- **Applies to:** Teams, Enterprise

  > Organizations can create dedicated **Service Accounts** (`bot-sa-<uuid>`) for background inference, shared agency or team integrations, and CI/CD pipelines. A Service Account is not tied to a human user and does not consume a billed seat.

  Kilo documentation, single-file edition, https://kilo.ai/docs/llms.txt, no date shown; read 22 December 2026. Covers: unattended use by an account that is not a person.

- **Applies to:** Teams, Enterprise

  > **Per-account spend caps:** Set optional daily and monthly USD limits. Caps use UTC calendar windows and are enforced even on seat-based Teams and Enterprise organizations. Exceeding a cap blocks further paid inference requests while the Service Account remains Active until you raise the cap or usage falls back within it.

  Kilo documentation, single-file edition, https://kilo.ai/docs/llms.txt, no date shown; read 22 December 2026. Covers: spending limits on such accounts.

- **Applies to:** every account

  > Free models share a request allowance. When you exhaust it, the gateway returns HTTP 429 with `error_type: "rate_limit_exceeded"` and the header `x-should-retry: false`. Avoid retrying immediately.

  Kilo documentation, single-file edition, https://kilo.ai/docs/llms.txt, no date shown; read 22 December 2026. Covers: request limits.

**all accounts, the Kilo program**

> “Autonomous mode allows Kilo Code to run in automated environments like CI/CD pipelines without requiring user interaction.”

— Kilo documentation, single-file edition, https://kilo.ai/docs/llms.txt, undated page, read 22 December 2026.

**all accounts, Cloud Agents**

> “Triggers allow you to initiate cloud agent sessions automatically, either via HTTP requests (webhooks) or on a recurring schedule. This enables integration with external services and time-based automation workflows.”

— Kilo documentation, single-file edition, https://kilo.ai/docs/llms.txt, undated page, read 22 December 2026.

**all accounts, the Kilo program**

> “This is controlled by the `doom_loop` permission, which defaults to `ask`. […] Leave this at `ask` (the default) unless you are running fully unattended automation in a controlled environment. Setting it to `deny` blocks recovery entirely; `allow` lets loops continue without interruption.”

— Kilo documentation, single-file edition, https://kilo.ai/docs/llms.txt, undated page, read 22 December 2026.

**Teams and Enterprise, OAuth token of a Service Account**

> “If your app runs org-wide background inference (for example, an agency-level **Connect to Kilo** button alongside per-user OAuth), use the standard authorization code flow with `scope=kilo-gateway:inference` only:”

— Kilo documentation, single-file edition, https://kilo.ai/docs/llms.txt, undated page, read 22 December 2026.
## G. Use of the output and subject matter

- **Applies to:** every account

  > Except and solely to the extent such a restriction is impermissible under applicable law, you may not, and may not cause or permit any third party (including any end user) to: […] (x) use or attempt to use the Services to generate any content that (a) is obscene, pornographic, indecent, or offensive; (b) violates the intellectual property or other proprietary rights of any third party; or (c) otherwise violates applicable law;

  Terms of Service, https://kilo.ai/terms, last updated November 2, 2026; read 22 December 2026. Covers: content that may not be generated.

- **Applies to:** every account

  > Except and solely to the extent such a restriction is impermissible under applicable law, you may not, and may not cause or permit any third party (including any end user) to: […] (iv) send or otherwise provide to Kilo data or information considered to be sensitive or otherwise subject to specific protections under applicable laws beyond any requirements that apply to “personal information” or “personal data” generally, such as for illustrative purposes, information that is regulated by the Health Information Portability and Accountability Act (“HIPAA”), the Payment Card Industry Data Security Standard (“PCI-DSS”), the Gramm-Leach-Bliley Act (“GLBA”), and other U.S. federal, state or foreign laws applying specific security standards;

  Terms of Service, https://kilo.ai/terms, last updated November 2, 2026; read 22 December 2026. Covers: kinds of data that may not be sent.

- **Applies to:** every account

  > Kilo hereby assigns to you all of our right, title, and interest in and to any Suggestions.

  Terms of Service, https://kilo.ai/terms, last updated November 2, 2026; read 22 December 2026. Covers: who owns the output.

- **Applies to:** every account

  > You agree that you are responsible for evaluating, and bearing all risks associated with, the use of any content, including any reliance on the accuracy, completeness, or usefulness of Suggestions.

  Terms of Service, https://kilo.ai/terms, last updated November 2, 2026; read 22 December 2026. Covers: reliance on the output.

- Naming or evaluating real people, public officials, public records, journalism, research or public-interest work, political or advocacy work and lobbying, legal matters, decisions that affect people, surveillance or profiles, biometrics: not addressed in: Terms of Service, Report Abuse.

**individual account**

> “Kilo Code does not intentionally collect sensitive or special category Personal Information, such as genetic data, health information, or religious information. Our Terms of Use explicitly prohibit users from sending sensitive information of any kind to Kilo or placing such information into our platform or other Services.”

— Kilo Privacy Policy, https://kilo.ai/privacy, last updated December 16, 2026, read 22 December 2026.
## H. Data

- **Applies to:** every account

  > When you upload, submit, or otherwise post to or transmit (“Upload”) data, text, and any other works of authorship or other works, including source code (collectively, “Customer Data”) to the Services, you grant Kilo a perpetual, irrevocable, fully-paid, royalty-free, worldwide, sublicensable, transferable right and license to use such Customer Data to provide and improve the Services and Kilo’s other products and services, including for development, diagnostic and corrective purposes, in each case in accordance with the terms of Kilo’s Data Processing Addendum, where one has been entered into.

  Terms of Service, https://kilo.ai/terms, last updated November 2, 2026; read 22 December 2026. Covers: the licence over customer data.

- **Applies to:** every account

  > You agree that any Customer Data provided to any AI Model through the Services will be used by the applicable AI Model in accordance with the applicable AI Model Terms. If you elect not to grant a license to any AI Model to use your Customer Data for training purposes, you may not be able to use certain AI Models.

  Terms of Service, https://kilo.ai/terms, last updated November 2, 2026; read 22 December 2026. Covers: use by the model provider, and training.

- **Applies to:** free models

  > Auto Free may route your requests to providers that log prompts and outputs and use them to improve their services. Do not submit personal or confidential data when using Auto Free.

  Kilo documentation, single-file edition, https://kilo.ai/docs/llms.txt, no date shown; read 22 December 2026. Covers: data sent to free models.

- **Applies to:** Teams

  > On the Teams plan, you can allow data collection, deny it, or use the extension's setting. If either the organization or the request denies data collection, the gateway honors that restriction. Some free models require data collection.

  Kilo documentation, single-file edition, https://kilo.ai/docs/llms.txt, no date shown; read 22 December 2026. Covers: the organization's control over data collection.

- **Applies to:** every account

  > You also can request account deletion by sending your request to hi@kilo.ai. If you use the Kilo App, you can request account deletion from your profile in the app. Once deletion is confirmed, your Kilo account, prompts, conversation history, and account metadata are removed from Kilo's systems. Data already shared with third-party AI providers to generate responses is governed by those providers' retention policies.

  Privacy Policy, https://kilo.ai/privacy, last updated December 16, 2026; read 22 December 2026. Covers: deletion.

- **Applies to:** every account

  > Kilo Code will retain your information for as long as your account is active or as needed to perform our contractual obligations, provide you services through the Services, to comply with legal obligations, resolve disputes, preserve legal rights, or enforce our agreements.

  Privacy Policy, https://kilo.ai/privacy, last updated December 16, 2026; read 22 December 2026. Covers: retention.

- **Applies to:** every account

  > The Services are hosted in Germany. The Personal Information we collect will be stored in Germany and in a duplicate database stored in the United States. It is processed in Germany, the United States or any location where we have offices. Some Personal Information is also stored and processed on our infrastructure providers’ global networks, which may be in locations closer to you, and in other locations where we or our service providers operate.

  Privacy Policy, https://kilo.ai/privacy, last updated December 16, 2026; read 22 December 2026. Covers: location.

- **Applies to:** organization

  > If you use Kilo Code as an employee or otherwise on behalf of a company or other entity that is a customer of Kilo Code (an “Organization”), this Privacy Policy does not apply to personal information or other data and information that we process on your Organization’s behalf (if any) as a service provider (collectively, “Customer Data”). Our use of your Organization’s Customer Data is instead governed by the separate terms of service that your Organization has agreed to with us.

  Privacy Policy, https://kilo.ai/privacy, last updated December 16, 2026; read 22 December 2026. Covers: organization data falls outside the Privacy Policy.

- **Applies to:** every account

  > These Terms are governed by the laws of the State of Delaware without regard to conflict of law principles.

  Terms of Service, https://kilo.ai/terms, last updated November 2, 2026; read 22 December 2026. Covers: governing law.

- Sub-processor list: a Data Processing Addendum is named in the Terms of Service and was not found at the address tried (https://kilo.ai/dpa answered 404).

- **Applies to:** the Kilo Apps (mobile)
  > AI providers (via OpenRouter) — Prompts and conversation content are sent to the AI provider you select per request, routed through OpenRouter. This information is used only to generate the response.

  Kilo Apps Privacy Hub, https://kilo.ai/privacy/apps, last updated May 29, 2026; read 22 December 2026. Covers: where prompts from the apps go.

- **Applies to:** the Kilo Apps (mobile)
  > No data is shared with third parties until consent is granted. Users can revoke consent at any time in Settings → Privacy & data sharing.

  Kilo Apps Privacy Hub, https://kilo.ai/privacy/apps, last updated May 29, 2026; read 22 December 2026. Covers: consent in the apps.

- **Applies to:** the Kilo Apps (mobile)
  > Once deletion is confirmed, your Kilo account, prompts, conversation history, and account metadata are removed from Kilo's systems.

  Kilo Apps Privacy Hub, https://kilo.ai/privacy/apps, last updated May 29, 2026; read 22 December 2026. Covers: deletion.

- **Applies to:** the Kilo Apps (mobile)
  > Data already shared with third-party AI providers to generate responses is governed by those providers' retention policies, including those linked from the OpenRouter model list and the providers' own privacy documentation.

  Kilo Apps Privacy Hub, https://kilo.ai/privacy/apps, last updated May 29, 2026; read 22 December 2026. Covers: data already sent to model providers.

- **Applies to:** paid plans
  > paid plans support no data retention for AI prompts and outputs

  Kilo Security and Compliance, https://kilo.ai/security-and-compliance, undated page; read 22 December 2026. Covers: retention offer on paid plans.

- **Applies to:** Enterprise
  > DPA and security review materials available for enterprise evaluations Subprocessor information available for legal and privacy review

  Kilo Security and Compliance, https://kilo.ai/security-and-compliance, undated page; read 22 December 2026. Covers: data processing addendum and sub-processor list, available on review.

- **Applies to:** Enterprise
  > Data-residency and dedicated proxy gateway options for enterprise needs

  Kilo Security and Compliance, https://kilo.ai/security-and-compliance, undated page; read 22 December 2026. Covers: location options.

**organization**

> “Owners, Admins, and Billing Managers can open **Request Logs** from the organization sidebar to inspect individual Kilo Gateway requests. The **Requests** tab lists the organization's requests from the hour before the selected start time, newest first, showing the time, user, model, provider, cost, input and output tokens, and whether the request used a user's own key (BYOK).”

— Kilo documentation, single-file edition, https://kilo.ai/docs/llms.txt, undated page, read 22 December 2026.

**organization**

> “For organization accounts, local v2 sessions can also sync to Kilo Cloud. Local session sync is enabled by default; an organization owner or admin can turn it off with **Local session sync** in organization settings. Turning it off stops new uploads for the organization but does not delete sessions that were already synced to Kilo Cloud, and hosted Cloud Agent sessions are unaffected.”

— Kilo documentation, single-file edition, https://kilo.ai/docs/llms.txt, undated page, read 22 December 2026.

**all accounts**

> “Enable **Hide Prompt-Training Models** under **Models** to remove Kilo Gateway models whose providers may use your prompts for training from model lists. Models from other providers and models without explicit prompt-training metadata remain visible. The setting is disabled by default.”

— Kilo documentation, single-file edition, https://kilo.ai/docs/llms.txt, undated page, read 22 December 2026.

**individual account**

> “We may retain limited personal information indefinitely in order to ensure transactional integrity and nonrepudiation.”

— Kilo Privacy Policy, https://kilo.ai/privacy, last updated December 16, 2026, read 22 December 2026.
## I. Registration or approval

- **Applies to:** third-party app

  > For self-service integrations, there is no client secret and no app review step. Hosted and cross-platform apps publish a Client ID Metadata Document (CIMD) at an HTTPS URL and pass that URL as `client_id`; Kilo fetches that file when a user starts the flow. Local apps and MCP harnesses that do not host a metadata document can instead use loopback-only RFC 7591 dynamic client registration at `POST https://uts.kiloapps.io/register`.

  Kilo documentation, single-file edition, https://kilo.ai/docs/llms.txt, no date shown; read 22 December 2026. Covers: a client id is needed for OAuth; how it is obtained; no review for self-service.

- **Applies to:** third-party app

  > Registration is rate-limited per network (`10/min` per IPv4 `/24` or IPv6 `/48`) with a service-side burst ceiling (`60/min` per instance).

  Kilo documentation, single-file edition, https://kilo.ai/docs/llms.txt, no date shown; read 22 December 2026. Covers: limits on registration.

- **Applies to:** Teams, Enterprise

  > Only organization Owners and Admins can approve or maintain a Service Account OAuth grant.

  Kilo documentation, single-file edition, https://kilo.ai/docs/llms.txt, no date shown; read 22 December 2026. Covers: approval inside the customer's organization.

**Kilo Gateway OAuth token**

> “- **Public clients only.** Dynamic client registration at `/register` accepts loopback-only public clients; there is no developer portal, no confidential third-party client, no `client_secret`, and no non-loopback DCR. […] - **Third-party scopes.** Third-party clients can request `kilo-gateway:inference`, `kilo-gateway:profile.read`, `openid`, and `email` (with `openid`). Other gateway and account scopes belong to Kilo's own clients and return `invalid_scope`.”

— Kilo documentation, single-file edition, https://kilo.ai/docs/llms.txt, undated page, read 22 December 2026.
## J. Enforcement

- **Applies to:** every account

  > If you violate any provision of these Terms, then your authorization to access the Services and these Terms automatically terminate. In addition, Kilo may, at its sole discretion, terminate these Terms or your Account on the Services, or suspend or terminate your access to the Services, at any time for any reason or no reason, with or without notice, and without any liability to you arising from such termination.

  Terms of Service, https://kilo.ai/terms, last updated November 2, 2026; read 22 December 2026. Covers: termination and suspension, and notice.

- **Applies to:** every account

  > If your Account has been terminated for a breach of these Terms, then you are prohibited from creating a new Account on the Services using a different name, email address or other forms of Account verification.

  Terms of Service, https://kilo.ai/terms, last updated November 2, 2026; read 22 December 2026. Covers: new accounts after a termination.

- **Applies to:** every account

  > Kilo reserves the right to modify or discontinue all or any portion of the Services at any time (including by limiting or discontinuing certain features of the Services), temporarily or permanently, without notice to you.

  Terms of Service, https://kilo.ai/terms, last updated November 2, 2026; read 22 December 2026. Covers: changes to the service.

## K. Openings

- **Applies to:** individual

  > Auto Free, BYOK, or local Use Kilo Code without a paid Kilo inference plan. $0/mo No hosted credit required Auto Free routes to free models through Kilo Gateway where available

  Pricing, https://kilo.ai/pricing, no date shown; read 22 December 2026. Covers: the free tier.

- **Applies to:** no account

  > The gateway allows unauthenticated access for free models only. [Free model rate limits](/docs/gateway/usage-and-billing#free-model-rate-limits) apply per IP address for anonymous requests.

  Kilo documentation, single-file edition, https://kilo.ai/docs/llms.txt, no date shown; read 22 December 2026. Covers: free models without an account.

- **Applies to:** every account

  > Kilo provides free models for coding tasks through the Kilo Gateway and partner providers.

  Docs: Using Kilo for Free, https://kilo.ai/docs/getting-started/using-kilo-for-free, no date shown; read 22 December 2026. Covers: free models.

- **Applies to:** subscription

  > **Pooled credits** — each service window's Kilo Pass credits are issued to the organization's pool rather than to individuals.

  Kilo documentation, single-file edition, https://kilo.ai/docs/llms.txt, no date shown; read 22 December 2026. Covers: organization Kilo Pass credits.

- Nonprofit, research or open-source sponsorship programme: not addressed in: Pricing, Terms of Service, Kilo Code is open, Security and Compliance, Kilo Pass affiliate program, Agency Partner Program.

- **Applies to:** partner programme
  > Independent consultants Bring enterprise-grade AI delivery capabilities to every engagement without adding a heavyweight toolchain.

  Kilo Agency Partner Program, https://kilo.ai/agencies, undated page; read 22 December 2026. Covers: who the agency programme names; the page describes an early design-partner cohort.

- **Applies to:** partner programme
  > Tier names, criteria, and benefits are being refined with the early design partner cohort.

  Kilo Agency Partner Program, https://kilo.ai/agencies, undated page; read 22 December 2026. Covers: state of the agency programme.

- **Applies to:** affiliate programme
  > Commission applies to new referred customers who purchase Kilo Pass through your approved partner link or code. Renewals, later plan changes, and other Kilo products are not commissionable under this program.

  Kilo Pass affiliate program, https://kilo.ai/partners, undated page; read 22 December 2026. Covers: affiliate commissions.

## L. Documents not read, and why

- Trust Center (https://trust.kilo.ai/), which holds the Data Processing Addendum and sub-processor list: blocked by our network settings.
- Enterprise Agreement: no public copy found. Model providers' own terms and the Anaconda Terms of Service named in the Terms: outside this form.
- The documentation file holds about 259,000 words; it was searched by keyword and the matching sections were read.
