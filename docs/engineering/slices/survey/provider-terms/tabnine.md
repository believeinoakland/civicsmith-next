# Tabnine

Form: `FORM.md`, evidence only. Day read: 22 December 2026. Quotations are verbatim from the text of each page; line breaks and page markup are removed. The mark […] stands for text left out: between the opening words of a list and the item quoted, or between two passages of one document.

The terms of use and privacy policy addresses on www.tabnine.com lead to PDF documents on be.tricentis.com; both were read in full on 22 December 2026. The pricing address leads to a contact form with no plan or price on it.

**Kinds of account in the documents read:** Tabnine Enterprise (SaaS) and Tabnine Enterprise (private installation) are the plans the documentation describes; its service-account page also names a Business tier. The Terms of Use speak of subscription plans "of which some may be free of charge" and name no plan. Credentials: user sign-in, personal access token, service account key.

## A. Governing documents

| Document | URL | Date shown | How read |
|---|---|---|---|
| Terms of Use, with its Multi-Model Addendum | https://be.tricentis.com/media-assets/pdf/legal-tabnine-terms-of-use.pdf (reached from https://www.tabnine.com/terms-of-use/) | last update July 25, 2024 | full |
| Privacy Policy | https://be.tricentis.com/media-assets/pdf/legal-tabnine-privacy-policy.pdf (reached from https://www.tabnine.com/privacy-policy/) | last update September 12, 2024; a line at its end reads "This page was updated on January 1st, 2023." | full |
| Docs: Tabnine Subscription Plans | https://docs.tabnine.com/main/welcome/readme/tabnine-subscription-plans.md | no date shown | full |
| Docs: Enterprise (SaaS) | https://docs.tabnine.com/main/welcome/readme/tabnine-subscription-plans/enterprise-saas.md | no date shown | full |
| Docs: Enterprise (private installation) | https://docs.tabnine.com/main/welcome/readme/tabnine-subscription-plans/enterprise-private-installation.md | no date shown | full |
| Docs: Privacy | https://docs.tabnine.com/main/welcome/readme/privacy.md | no date shown | full |
| Docs: Security | https://docs.tabnine.com/main/welcome/readme/security.md | no date shown | full |
| Docs: Personal Access Tokens | https://docs.tabnine.com/main/administering-tabnine/managing-your-team/settings/access-tokens.md | no date shown | full |
| Docs: Service Accounts and Token Limits | https://docs.tabnine.com/main/administering-tabnine/managing-your-team/user-management/service-accounts-and-token-limits.md | no date shown | full |
| Docs: Tabnine APIs | https://docs.tabnine.com/main/administering-tabnine/managing-your-team/tabnine-apis.md | no date shown | part (searched by keyword and the sections quoted) |
| Docs: Scripts and CI | https://docs.tabnine.com/main/getting-started/tabnine-plugin-for-opencode/scripts-and-ci.md | no date shown | full |
| Docs: Sign-in and Models | https://docs.tabnine.com/main/getting-started/tabnine-plugin-for-opencode/sign-in-and-models.md | no date shown | part (searched by keyword and the sections quoted) |
| Docs: Telemetry (Tabnine CLI) | https://docs.tabnine.com/main/getting-started/tabnine-cli/features/telemetry.md | no date shown | part (searched by keyword and the sections quoted) |
| Docs: Tabnine CLI GHA Trust Guidance | https://docs.tabnine.com/main/getting-started/tabnine-cli/git-integrations/github-actions/tabnine-cli-gha-trust-guidance.md | no date shown | part (searched by keyword and the sections quoted) |

- The legal index of the parent company (https://www.tricentis.com/legal-information/contracts, undated page, read 22 December 2026) lists general terms, product terms, a data processing addendum and a sub-processor list. The word Tabnine does not appear in that index or in its General Terms of Use, AI terms, Limited Use Terms, Data Processing Addendum, sub-processor list, product licensing page or website terms (each searched for the word).

- **Applies to:** every account

  > By downloading and installing product offered by Tabnine, including the Tabnine product, and/or by clicking on the "I Agree" or such similar button provided by Tabnine prior to accessing any of Tabnine′s (i) services and/or (ii) website and/or (iii) any application which runs on your device and suggests Suggested Codes (as defined below), and/or (iv) additional components to code development environment provided by Tabnine (collectively, the "Services) you agree that you have read, understood, accept and agree to be bound by these Terms. […] Please note that the term "you" also includes the company or other entity/organization that is our customer and on whose behalf (as applicable) you are accepting these Terms.

  Terms of Use, https://be.tricentis.com/media-assets/pdf/legal-tabnine-terms-of-use.pdf, last update July 25, 2024; read 22 December 2026. Covers: who is bound; organizations.

- **Applies to:** use of third-party models

  > By electing to use third-party models, including through API or model-switching functionality offered by Tabnine, you agree to be bound by the terms of this addendum. […] Third-Party Terms and Conditions apply to Customer's use of Third-Party Models and may include provisions related to software license terms, intellectual property rights, privacy rights, data security, and other material provisions related to Customer's interaction with the Third-Party Supplier and Third-Party Models.

  Terms of Use, https://be.tricentis.com/media-assets/pdf/legal-tabnine-terms-of-use.pdf, last update July 25, 2024; read 22 December 2026. Covers: the added terms for other providers' models.

## B. Credential

- **Applies to:** every account

  > Tabnine supports Personal Access Tokens (PATs) for non-interactive authentication for APIs, scripts and integrations that call Tabnine services.

  Docs: Personal Access Tokens, https://docs.tabnine.com/main/administering-tabnine/managing-your-team/settings/access-tokens.md, no date shown; read 22 December 2026. Covers: personal token.

- **Applies to:** every account

  > Personal Access Token generation is not admin-only. Any user with a Tabnine account can create PATs by navigating to `[TABNINE_URL]/app/settings/access-tokens`.

  Docs: Personal Access Tokens, https://docs.tabnine.com/main/administering-tabnine/managing-your-team/settings/access-tokens.md, no date shown; read 22 December 2026. Covers: who may make one.

- **Applies to:** every account

  > Next, type in the name or purpose of the token, then select an expiration date option from the dropdown menu.

  Docs: Personal Access Tokens, https://docs.tabnine.com/main/administering-tabnine/managing-your-team/settings/access-tokens.md, no date shown; read 22 December 2026. Covers: lifetime.

- **Applies to:** every account

  > ***Copy the token value*** and store it securely. Tabnine will not display it again.

  Docs: Personal Access Tokens, https://docs.tabnine.com/main/administering-tabnine/managing-your-team/settings/access-tokens.md, no date shown; read 22 December 2026. Covers: keeping the token.

- **Applies to:** service account

  > * **Org-scoped:** Each key is tied to a specific organization and account and cannot be used across orgs. * **Rotatable:** Admins can rotate keys at any time without deleting the Service Account * **Revocable:** Keys can be revoked immediately if compromised. * **Audited:** All key lifecycle events (creation, rotation, and revocation) are captured in the audit log.

  Docs: Service Accounts and Token Limits, https://docs.tabnine.com/main/administering-tabnine/managing-your-team/user-management/service-accounts-and-token-limits.md, no date shown; read 22 December 2026. Covers: properties of a service account key.

- **Applies to:** every account

  > All requests from client to server are protected by JWT with an expiration period of 1 hour.

  Docs: Security, https://docs.tabnine.com/main/welcome/readme/security.md, no date shown; read 22 December 2026. Covers: life of the token between client and server.

- **Applies to:** every account

  > Credentials are stored in opencode's native `auth.json` under the provider id `tabnine`

  Docs: Sign-in and Models, https://docs.tabnine.com/main/getting-started/tabnine-plugin-for-opencode/sign-in-and-models.md, no date shown; read 22 December 2026. Covers: where a sign-in is stored; the program is the Tabnine Plugin for OpenCode.

- **Applies to:** every account

  > You stay signed in until your session or PAT is revoked.

  Docs: Sign-in and Models, https://docs.tabnine.com/main/getting-started/tabnine-plugin-for-opencode/sign-in-and-models.md, no date shown; read 22 December 2026. Covers: life of a sign-in.

- Whether a token shows the plan: not addressed in: Personal Access Tokens, Service Accounts and Token Limits.

- **Applies to:** every account

  > You shall not share your Account or Login Information, nor let anyone else access your Account or do anything else that might jeopardize the security of your Account.

  Terms of Use, https://be.tricentis.com/media-assets/pdf/legal-tabnine-terms-of-use.pdf, last update July 25, 2024; read 22 December 2026. Covers: who may hold the sign-in.

- **Applies to:** every account

  > You are solely responsible for maintaining the confidentiality of the Login Information, and you will be responsible for all uses of your Login Information, including purchases, whether or not authorized by you;

  Terms of Use, https://be.tricentis.com/media-assets/pdf/legal-tabnine-terms-of-use.pdf, last update July 25, 2024; read 22 December 2026. Covers: care of the sign-in.

**every account**

> “In the event you become aware of or reasonably suspect any breach of security, including, without limitation, any loss, theft, or unauthorized disclosure of your Login Information or unauthorized access to your Account, you must immediately notify Tabnine and modify your Login Information; […] You are responsible for anything that happens through your Account, whether or not such actions were taken by you, including, for the avoidance of doubt, actions taken by third parties.”

— Terms of Use, https://be.tricentis.com/media-assets/pdf/legal-tabnine-terms-of-use.pdf, last update July 25, 2024, read 22 December 2026.
## C. Use through other software

- **Applies to:** every account

  > Use the same pattern for any internal Tabnine API endpoint (admin automation, reporting, or integration scripts).

  Docs: Personal Access Tokens, https://docs.tabnine.com/main/administering-tabnine/managing-your-team/settings/access-tokens.md, no date shown; read 22 December 2026. Covers: scripts and integrations calling the service.

- **Applies to:** every account

  > Run `tabnine` non-interactively in scripts, pipelines, and CI jobs.

  Docs: Scripts and CI, https://docs.tabnine.com/main/getting-started/tabnine-plugin-for-opencode/scripts-and-ci.md, no date shown; read 22 December 2026. Covers: the provider's program driven by other software and on servers.

- **Applies to:** every account

  > Create a Tabnine Personal Access Token (PAT), store it in your CI secret store, then expose it as the `TABNINE_TOKEN` environment variable.

  Docs: Scripts and CI, https://docs.tabnine.com/main/getting-started/tabnine-plugin-for-opencode/scripts-and-ci.md, no date shown; read 22 December 2026. Covers: a token on a CI server.

- **Applies to:** every account

  > Everything your organization governs in interactive sessions also governs `run` mode: agent guidelines, tool approvals, MCP governance, code-attribution checks, and quota and license limits all still apply.

  Docs: Scripts and CI, https://docs.tabnine.com/main/getting-started/tabnine-plugin-for-opencode/scripts-and-ci.md, no date shown; read 22 December 2026. Covers: the organization's rules in such runs.

- **Applies to:** every account

  > you agree that you shall not: […] Attempt to use the Services on or through any service that is not authorized by Tabnine. Any such use is at your own risk and may subject you to additional or different terms. Tabnine takes no responsibility for your use of the Services through any service that is not authorized by it;

  Terms of Use, https://be.tricentis.com/media-assets/pdf/legal-tabnine-terms-of-use.pdf, last update July 25, 2024; read 22 December 2026. Covers: use on or through another service; an item in a list of what the user "shall not" do.

**every account**

> “Authenticate with a Personal Access Token in the `Authorization: Bearer <token>` header. Any user can create a Personal Access Token. […] When you create a Personal Access Token, you choose what it can access and at what level. The token carries only the permissions you grant it — give it the minimum it needs.”

— Docs: Tabnine APIs, https://docs.tabnine.com/main/administering-tabnine/managing-your-team/tabnine-apis.md, undated page, read 22 December 2026.

**every account**

> “`ACCESS_TOKEN_NOT_PERMITTED` | The endpoint is administrative and cannot be called with a Personal Access Token.”

— Docs: Tabnine APIs, https://docs.tabnine.com/main/administering-tabnine/managing-your-team/tabnine-apis.md, undated page, read 22 December 2026.

**every account**

> “Use the API for automation and [Analytics (Usage Reports)](https://docs.tabnine.com/main/administering-tabnine/managing-your-team/reporting.md) for dashboard views.”

— Docs: Tabnine APIs, https://docs.tabnine.com/main/administering-tabnine/managing-your-team/tabnine-apis.md, undated page, read 22 December 2026.

**every account**

> “You can sign in from the command line or from inside a running TUI session. Both routes lead to the same two Tabnine login methods. […] The browser flow times out after 5 minutes with the message "Tabnine authentication timed out after 5 minutes. Please try again, or set TABNINE\_TOKEN for non-interactive auth." […] If a browser isn't convenient, paste a Tabnine personal access token (PAT) instead.”

— Docs: Sign-in and Models, https://docs.tabnine.com/main/getting-started/tabnine-plugin-for-opencode/sign-in-and-models.md, undated page, read 22 December 2026.

**Enterprise (private installation)**

> “You can deploy and host the Tabnine Enterprise Server in your data center or a supported cloud provider.”

— Docs: Enterprise (private installation), https://docs.tabnine.com/main/welcome/readme/tabnine-subscription-plans/enterprise-private-installation.md, undated page, read 22 December 2026.

**use of third-party models**

> “If you do not agree, do not access, install, or use the model-switching API or functionality of the software and do not use or attempt to use third-party models with Tabnine. […] Subject to the terms and conditions of this Addendum, Customer may also use the Products in conjunction with Third-Party Models as defined below. Use of the Products with a Third-Party Model is subject to the terms and conditions of this Addendum and the terms and conditions published by the owner of the Third-Party Model at the time of use.”

— Terms of Use, https://be.tricentis.com/media-assets/pdf/legal-tabnine-terms-of-use.pdf, last update July 25, 2024, read 22 December 2026.

**parent company's customers; Tabnine not named**

> “You may use Tricentis AI Solutions with your own third-party software, models, or services, which are governed by terms between you and those third parties. You are responsible for ensuring you have the necessary rights to use such technology, that it is appropriate for your intended use, and for its use.”

— AI terms of the parent company (Tabnine is not named in them), https://www.tricentis.com/legal-information/ai-terms, effective January 14, 2026, read 22 December 2026.
## D. Who may use it

- **Applies to:** every account

  > Regular licensed user accounts are intended for human developer activity. To prevent account abuse, token sharing, and the use of personal accounts for large-scale automation, Tabnine applies a monthly fair-use limit of 1 billion tokens to each regular user.

  Docs: Service Accounts and Token Limits, https://docs.tabnine.com/main/administering-tabnine/managing-your-team/user-management/service-accounts-and-token-limits.md, no date shown; read 22 December 2026. Covers: who a user account is for; token sharing; monthly limit.

- **Applies to:** every account

  > **Regular Users** are human developers who interact with Tabnine through an IDE (VS Code, JetBrains, Eclipse, etc.).

  Docs: Service Accounts and Token Limits, https://docs.tabnine.com/main/administering-tabnine/managing-your-team/user-management/service-accounts-and-token-limits.md, no date shown; read 22 December 2026. Covers: definition of a regular user.

- **Applies to:** Enterprise (SaaS)

  > Tabnine Enterprise (SaaS) accounts can only be set up together with the Tabnine team.

  Docs: Enterprise (SaaS), https://docs.tabnine.com/main/welcome/readme/tabnine-subscription-plans/enterprise-saas.md, no date shown; read 22 December 2026. Covers: how an account is opened.

- End users of an application, volunteers or members of a group: not addressed in: Terms of Use, Privacy Policy, Subscription Plans, Enterprise (SaaS), Service Accounts and Token Limits.

- **Applies to:** every account

  > Subject to your agreement and compliance with these Terms, Tabnine grants you a personal, non-exclusive, non-transferable, non-sublicensable, revocable, limited scope license to use the Services for your own internal purposes.

  Terms of Use, https://be.tricentis.com/media-assets/pdf/legal-tabnine-terms-of-use.pdf, last update July 25, 2024; read 22 December 2026. Covers: the licence and whose purposes it serves.

- **Applies to:** every account

  > you agree that you shall not: […] Create false personas, multiple identities, multiple user Accounts, set up an Account on behalf of someone other than yourself, use bots or other automated software programs to defraud or which otherwise violate these Terms and/or the terms of service of any third-party applications or social networks through which the Services is accessed;

  Terms of Use, https://be.tricentis.com/media-assets/pdf/legal-tabnine-terms-of-use.pdf, last update July 25, 2024; read 22 December 2026. Covers: several accounts and accounts for another person; an item in a list of what the user "shall not" do.

- **Applies to:** every account

  > you agree that you shall not: […] Access or use an Account which has been rented, leased, sold, traded, gifted, bequeathed, or otherwise transferred from the Account creator without Tabnine′s prior written consent;

  Terms of Use, https://be.tricentis.com/media-assets/pdf/legal-tabnine-terms-of-use.pdf, last update July 25, 2024; read 22 December 2026. Covers: transferred accounts; an item in the same list.

- **Applies to:** every account

  > You declare that by acceptance of these Terms and/or by using the Services you are of legal age to form a binding contract with Tabnine or under the strict and continuous supervision of a parent or any other qualified legal guardian, and in any case, at least 18 years of age.

  Terms of Use, https://be.tricentis.com/media-assets/pdf/legal-tabnine-terms-of-use.pdf, last update July 25, 2024; read 22 December 2026. Covers: age.

- **Applies to:** every account

  > If you wish to add a Team Member to the Platform, we will collect the email you submit, and will contact them for the provision of the Services to them. You represent that you have all the necessary rights to provide such Team Member’s information to us, and in case required, applicable consents to enable us to contact such Team Member for the provision of the Service to them.

  Privacy Policy, https://be.tricentis.com/media-assets/pdf/legal-tabnine-privacy-policy.pdf, last update September 12, 2024; read 22 December 2026. Covers: adding a member of a team.

**parent company's customers; Tabnine not named**

> “If you accept these terms personally and not on behalf of any entity, you may not use the Offerings for or on behalf of any entity.”

— General Terms of Use of the parent company (Tabnine is not named in it), https://www.tricentis.com/legal-information/general-terms-of-use, effective March 4, 2026, read 22 December 2026.

**parent company's customers; Tabnine not named**

> “For Cloud Products specified in an Order and provided under the Agreement, Tricentis grants to you a worldwide, limited, non-exclusive, non-transferable, non-sublicensable license to access and use the Cloud Product and Documentation during the Term solely for your internal business purposes subject to the terms of the Agreement, including payment of fees.”

— General Terms of Use of the parent company (Tabnine is not named in it), https://www.tricentis.com/legal-information/general-terms-of-use, effective March 4, 2026, read 22 December 2026.
## E. Serving others

- **Applies to:** every account

  > you agree that you shall not: […] Copy, rent, lease, sell, transfer, assign, sublicense, disassemble, reverse engineer or decompile (except if expressly authorized by Tabnine or by applicable statutory law), modify or alter any part of the Services;

  Terms of Use, https://be.tricentis.com/media-assets/pdf/legal-tabnine-terms-of-use.pdf, last update July 25, 2024; read 22 December 2026. Covers: rental, sale and transfer; an item in a list of what the user "shall not" do.

- **Applies to:** every account

  > You shall not, nor shall you cause any other party to modify, decompile, disassemble, reverse engineer, copy, transfer, create derivative works from, rent, sub-license, distribute, reproduce framed, republish, scrape, download, display, transmit, post, lease or sell in any form or by any means, in whole or in part, use for any purpose other than for using the Services pursuant to these Terms or otherwise exploit any of the Services′ Materials without Tabnine′s explicit, prior written consent.

  Terms of Use, https://be.tricentis.com/media-assets/pdf/legal-tabnine-terms-of-use.pdf, last update July 25, 2024; read 22 December 2026. Covers: the provider's materials.

- Proxying, and acting on behalf of others: not addressed in: Terms of Use, Privacy Policy, Subscription Plans, Enterprise (SaaS), Enterprise (private installation), Personal Access Tokens, Service Accounts and Token Limits.

**parent company's customers; Tabnine not named**

> ““Users“ means your and your Affiliates’ employees, contractors and service providers that are authorized to use the Offerings. […] You and your Users must not: […] (3) sell, resell, rent, lease, license, sublicense, assign, distribute or transfer any Offerings to a third party except as authorized by Tricentis under a written agreement; (4) permit anyone other than Users to access and use any Offerings; […] (5) incorporate any Offerings into a product or service that you provide to a third party except as authorized by Tricentis under a written agreement;”

— General Terms of Use of the parent company (Tabnine is not named in it), https://www.tricentis.com/legal-information/general-terms-of-use, effective March 4, 2026, read 22 December 2026.
## F. Automation

- **Applies to:** service account

  > Use a Service Account when you want Tabnine to power automated workflows such as: * CI/CD pipeline code reviews or test generation * Automated code refactoring or migration scripts * Background agent tasks that run outside of an IDE session * Any programmatic integration where a human is not directly interacting with Tabnine

  Docs: Service Accounts and Token Limits, https://docs.tabnine.com/main/administering-tabnine/managing-your-team/user-management/service-accounts-and-token-limits.md, no date shown; read 22 December 2026. Covers: uses of a service account.

- **Applies to:** every account

  > For automated workflows, use a Service Account rather than a regular user account. Service Accounts are dedicated non-human accounts designed for CI/CD, pull-request automation, bots, and other agent-based workflows. They have their own licenses and capacity tiers, allowing organizations to select the appropriate level of usage without consuming or blocking an individual developer’s account.

  Docs: Service Accounts and Token Limits, https://docs.tabnine.com/main/administering-tabnine/managing-your-team/user-management/service-accounts-and-token-limits.md, no date shown; read 22 December 2026. Covers: automation under a user account and a service account.

- **Applies to:** Business, Enterprise

  > | **Business** | 5 billion tokens/month per Service Account | | **Enterprise** | 50 billion tokens/month per Service Account |

  Docs: Service Accounts and Token Limits, https://docs.tabnine.com/main/administering-tabnine/managing-your-team/user-management/service-accounts-and-token-limits.md, no date shown; read 22 December 2026. Covers: limits by tier.

- **Applies to:** every account

  > When there's no UI, opencode automatically **rejects** any permission prompt. So if your organization sets a tool class, such as running commands or editing files, to ask-first, that tool can't complete in a script or CI run. This includes service accounts.

  Docs: Scripts and CI, https://docs.tabnine.com/main/getting-started/tabnine-plugin-for-opencode/scripts-and-ci.md, no date shown; read 22 December 2026. Covers: permissions in unattended runs.

- **Applies to:** every account

  > you agree that you shall not: […] Develop and distribute "auto" software programs, "macro" software programs or other "cheat utility" software programs or applications;

  Terms of Use, https://be.tricentis.com/media-assets/pdf/legal-tabnine-terms-of-use.pdf, last update July 25, 2024; read 22 December 2026. Covers: programs named "auto" and "macro"; an item in a list of what the user "shall not" do.

- **Applies to:** every account

  > you agree that you shall not: […] Interfere with the ability of others to enjoy using the Services, including disruption, overburden or aid the disruption or overburdening of the Services′ servers, or take actions that interfere with or materially increase the cost to provide the Services for the enjoyment of all its users.

  Terms of Use, https://be.tricentis.com/media-assets/pdf/legal-tabnine-terms-of-use.pdf, last update July 25, 2024; read 22 December 2026. Covers: load; an item in the same list.

**service account**

> “* **Service Accounts** are programmatic, non-human entities designed to run Tabnine in CI/CD pipelines, automated workflows, and background jobs. Each Service Account is a distinct billable entity with its own identity, API key, and token budget.”

— Docs: Service Accounts and Token Limits, https://docs.tabnine.com/main/administering-tabnine/managing-your-team/user-management/service-accounts-and-token-limits.md, undated page, read 22 December 2026.

**every account**

> “**YOLO mode** lets the Tabnine CLI auto-approve every tool call (file writes, shell commands, MCP calls) with no review. Grant it only to tokens used in trusted, automated workflows. It is honored by the CLI rather than enforced by the API, and the organization-wide **Restrict YOLO mode** setting always takes precedence — if an admin has turned YOLO off for the organization, a token granted YOLO still cannot use it.”

— Docs: Tabnine APIs, https://docs.tabnine.com/main/administering-tabnine/managing-your-team/tabnine-apis.md, undated page, read 22 December 2026.
## G. Use of the output and subject matter

- **Applies to:** every account

  > You also agree to comply with all applicable laws affecting the transmission of content or the privacy of persons. […] You agree that your use of the Services shall be lawful and that you will comply with the usage rules.

  Terms of Use, https://be.tricentis.com/media-assets/pdf/legal-tabnine-terms-of-use.pdf, last update July 25, 2024; read 22 December 2026. Covers: lawful use and the privacy of persons.

- **Applies to:** every account

  > you agree that you shall not: […] Libel, ridicule, defame, mock, stalk, intimidate, threaten, harass, or abuse anyone, hatefully, racially, ethnically or in any other manner;

  Terms of Use, https://be.tricentis.com/media-assets/pdf/legal-tabnine-terms-of-use.pdf, last update July 25, 2024; read 22 December 2026. Covers: words about other people; an item in a list of what the user "shall not" do.

- **Applies to:** every account

  > you agree that you shall not: […] Violate the contractual, personal, intellectual property or other rights of any party including by using, uploading, transmitting, distributing, or otherwise making available any information or material made available through the Services in any manner that infringes any copyright, trademark, patent, trade secret, or other right of any party (including rights of privacy or publicity);

  Terms of Use, https://be.tricentis.com/media-assets/pdf/legal-tabnine-terms-of-use.pdf, last update July 25, 2024; read 22 December 2026. Covers: rights of others, privacy and publicity among them; an item in the same list.

- **Applies to:** every account

  > for the avoidance of any doubt, by using the Services Tabnine is not granted with any rights in and to any code and/or other intellectual property developed by you while using the Services in accordance with the provisions hereof and any code suggestions accepted by you while using the Services in accordance with these Terms of Use and incorporated by you into any code you generate shall be deemed as part of the code generated by you for all purposes and Tabnine hereby grants you a non-exclusive, perpetual and royalty-free license to use, within the code generated by you, any such code suggestions.

  Terms of Use, https://be.tricentis.com/media-assets/pdf/legal-tabnine-terms-of-use.pdf, last update July 25, 2024; read 22 December 2026. Covers: rights in the code written with the service.

- Public officials, public records, journalism, research or public-interest work, political or advocacy work, legal matters, decisions that affect people, surveillance or profiles, biometrics: not addressed in: Terms of Use, Privacy Policy, Docs: Privacy, Docs: Security, Enterprise (SaaS), Service Accounts and Token Limits.

**every account**

> “You may not use any Third-Party Materials for which you have not obtained appropriate approval to use. Tabnine cannot grant permission to use third-party content.”

— Terms of Use, https://be.tricentis.com/media-assets/pdf/legal-tabnine-terms-of-use.pdf, last update July 25, 2024, read 22 December 2026.
## H. Data

- **Applies to:** every account

  > Tabnine has a *no-train-no-retain* policy. This is in place regardless which model is being used.

  Docs: Privacy, https://docs.tabnine.com/main/welcome/readme/privacy.md, no date shown; read 22 December 2026. Covers: training and retention.

- **Applies to:** every account

  > **Tabnine doesn’t retain any user code beyond the immediate time frame** required for inferencing the model.

  Docs: Privacy, https://docs.tabnine.com/main/welcome/readme/privacy.md, no date shown; read 22 December 2026. Covers: retention of code.

- **Applies to:** Enterprise (SaaS)

  > * Tabnine doesn't train on your code (unless you specifically opt for a private custom model for your team).

  Docs: Enterprise (SaaS), https://docs.tabnine.com/main/welcome/readme/tabnine-subscription-plans/enterprise-saas.md, no date shown; read 22 December 2026. Covers: training, with its exception.

- **Applies to:** Enterprise (private installation)

  > In an air-gapped deployment, metrics can be sent to a Prometheus server and logs can be sent to your log aggregator. In a self-hosted deployment, the Tabnine cluster sends operational metrics and logs to Tabnine’s servers to allow improved support when required. **No code or PII data is ever sent to Tabnine’s servers**.

  Docs: Privacy, https://docs.tabnine.com/main/welcome/readme/privacy.md, no date shown; read 22 December 2026. Covers: what leaves a self-hosted installation.

- **Applies to:** every account

  > The Tabnine cluster sends operational metrics and logs (every 1 second) to Tabnine’s servers. Metrics and logs data are retained for a week.

  Docs: Privacy, https://docs.tabnine.com/main/welcome/readme/privacy.md, no date shown; read 22 December 2026. Covers: retention of metrics.

- **Applies to:** Enterprise (SaaS)

  > The Tabnine SaaS platform utilizes Amazon Web Services (AWS) and Google Cloud Platform (GCP) to host our cloud-based capabilities. AWS’s main datacenter is located in North Virginia on the East Coast, GCP’s main datacenter is located in Council Bluffs, Iowa, North America, and Heroku’s main datacenter is located in Virginia, United States.

  Docs: Security, https://docs.tabnine.com/main/welcome/readme/security.md, no date shown; read 22 December 2026. Covers: location.

- A list of sub-processors by name: not addressed in: Terms of Use, Privacy Policy, Docs: Privacy, Docs: Security.

- **Applies to:** every account

  > It is further clarified that any code developed by you while using the Services hereunder, is used by Tabnine ONLY for the purpose of improving the Service provided specifically and solely to you (and not for any other purpose, including improving the Services provided to other Tabnine users).

  Terms of Use, https://be.tricentis.com/media-assets/pdf/legal-tabnine-terms-of-use.pdf, last update July 25, 2024; read 22 December 2026. Covers: use of the user's code.

- **Applies to:** tailor made service

  > no such Tailor Made Services will be provided unless explicitly asked by you, (b) as part of the Tailor Made Services, you will be required to grant Tabnine with access to your code, such code shall be used by Tabnine solely in order to adjust and upgrade the standard Services to provide you, and you only, with the Tailor Made Services. No other users shall be granted with any access to the Tailor Made Services provided to you, (c) following Tabnine′s adjustment and upgrade of the Services, any code provided by you to Tabnine shall not be stored and/or used by Tabnine

  Terms of Use, https://be.tricentis.com/media-assets/pdf/legal-tabnine-terms-of-use.pdf, last update July 25, 2024; read 22 December 2026. Covers: code given for a custom model.

- **Applies to:** every account

  > Generally, Tabnine does not retain information longer than necessary to provide its Services and for its reasonable business and lawful needs.

  Privacy Policy, https://be.tricentis.com/media-assets/pdf/legal-tabnine-privacy-policy.pdf, last update September 12, 2024; read 22 December 2026. Covers: retention of personal information.

- **Applies to:** every account

  > We may as well share your Personal Information with our affiliates, subsidiaries (such as Tabnine inc.) or any third party service providers and individuals to facilitate our Services or any portion thereof, such as marketing, data management or maintenance services. […] The above mentioned third parties may be located in countries other than your own, and we may send them information we receive.

  Privacy Policy, https://be.tricentis.com/media-assets/pdf/legal-tabnine-privacy-policy.pdf, last update September 12, 2024; read 22 December 2026. Covers: service providers and their location.

- **Applies to:** every account

  > If you utilize the Services on your own behalf and for your own purposes, Tabnine is considered the "Data Controller"of your Personal Information and will process such Personal Information for the provision of the Website and Services to you. […] If you utilize the Services on behalf of an organization you are associated with, as such organization is considered Tabnine’s Business Partner, Tabnine is considered the "Data Processor"of your Personal Information and processes the Personal Information on behalf of its Business Partner (who is the "Data Controller"of such Personal Information).

  Privacy Policy, https://be.tricentis.com/media-assets/pdf/legal-tabnine-privacy-policy.pdf, last update September 12, 2024; read 22 December 2026. Covers: role of the provider by kind of user.

- **Applies to:** every account

  > By using or visiting the Services, you agree that the laws of the State of Israel, without regard to principles of conflict of laws and regardless of your location, will govern these Terms and any dispute of any sort that might arise between you and Tabnine. Any claim or dispute between you and Tabnine that arises in whole or in part from your use of the Services shall be decided exclusively by a court of competent jurisdiction located in Tel-Aviv, Israel

  Terms of Use, https://be.tricentis.com/media-assets/pdf/legal-tabnine-terms-of-use.pdf, last update July 25, 2024; read 22 December 2026. Covers: governing law and courts.

**every account, Tabnine models**

> “**When using Tabnine models, your code remains private. Tabnine NEVER retains or shares any of your code with third parties.**”

— Docs: Privacy, https://docs.tabnine.com/main/welcome/readme/privacy.md, undated page, read 22 December 2026.

**every account**

> “We reasonably attempt to ensure that we never intentionally disclose any of your Personal Information, to any third party without having received your permission, except as provided for herein and in this Privacy Policy or otherwise as permitted or required under law. In order to perform our contractual and other legal responsibilities or purposes, we may, from time to time, need to share your Personal Information with third parties.”

— Privacy Policy, https://be.tricentis.com/media-assets/pdf/legal-tabnine-privacy-policy.pdf, last update September 12, 2024, read 22 December 2026.

**every account**

> “You can be rest assured that we do not sell your Personal Information.”

— Privacy Policy, https://be.tricentis.com/media-assets/pdf/legal-tabnine-privacy-policy.pdf, last update September 12, 2024, read 22 December 2026.
## I. Registration or approval

- **Applies to:** Enterprise (SaaS)

  > Tabnine Enterprise (SaaS) accounts can only be set up together with the Tabnine team.

  Docs: Enterprise (SaaS), https://docs.tabnine.com/main/welcome/readme/tabnine-subscription-plans/enterprise-saas.md, no date shown; read 22 December 2026. Covers: opening an account.

- **Applies to:** service account

  > After purchasing the required Service Account license, an administrator can create and manage the account from the User Management page.

  Docs: Service Accounts and Token Limits, https://docs.tabnine.com/main/administering-tabnine/managing-your-team/user-management/service-accounts-and-token-limits.md, no date shown; read 22 December 2026. Covers: a licence is needed for a service account.

- Registration of a client id: not addressed in: Terms of Use, Personal Access Tokens, Scripts and CI, Sign-in and Models (part).

## J. Enforcement

- **Applies to:** every account

  > When a regular user reaches the monthly fair-use limit, Tabnine blocks additional model interactions for that user until the limit resets.

  Docs: Service Accounts and Token Limits, https://docs.tabnine.com/main/administering-tabnine/managing-your-team/user-management/service-accounts-and-token-limits.md, no date shown; read 22 December 2026. Covers: the limit and its effect.

- **Applies to:** every account

  > If you violate the Terms, Tabnine reserves the right to issue you a warning regarding the violation or to immediately terminate or suspend all or part of the Accounts you have created for using the Services. You agree that Tabnine does not need to provide you notice before terminating or suspending your Account(s), but it may provide such notice in its sole discretion.

  Terms of Use, https://be.tricentis.com/media-assets/pdf/legal-tabnine-terms-of-use.pdf, last update July 25, 2024; read 22 December 2026. Covers: warning, suspension and termination, and notice.

- **Applies to:** every account

  > Tabnine may refuse access to the Services or may terminate your Account without notice for any reason, including, but not limited to, a suspected violation of these Terms, illegal or improper use of your Account, or illegal or improper use of the Services, products, or Tabnine′s intellectual property as determined by Tabnine in its sole discretion.

  Terms of Use, https://be.tricentis.com/media-assets/pdf/legal-tabnine-terms-of-use.pdf, last update July 25, 2024; read 22 December 2026. Covers: termination without notice.

- **Applies to:** every account

  > Tabnine reserves the right to amend these Terms at any time and without notice, and it is your responsibility to review these Terms regularly for any changes.

  Terms of Use, https://be.tricentis.com/media-assets/pdf/legal-tabnine-terms-of-use.pdf, last update July 25, 2024; read 22 December 2026. Covers: changes to the terms.

## K. Openings

- **Applies to:** every account

  > Tabnine may offer its users access to certain Services through various subscription plans, of which some may be free of charge and some premium plans may be offered at different rates as shall be detailed on the Services from time to time.

  Terms of Use, https://be.tricentis.com/media-assets/pdf/legal-tabnine-terms-of-use.pdf, last update July 25, 2024; read 22 December 2026. Covers: plans that may be free.

- **Applies to:** free plan

  > Kindly note that except for an evaluation period, our free of charge subscription plan is not intended for commercial or business use. We therefore kindly ask you to use the paid subscription plan for a continuous commercial or business use of Tabnine.

  Terms of Use, https://be.tricentis.com/media-assets/pdf/legal-tabnine-terms-of-use.pdf, last update July 25, 2024; read 22 December 2026. Covers: use of the free plan.

- Credits, nonprofit, open-source or research programme: not addressed in: Terms of Use, Subscription Plans, Enterprise (SaaS), Enterprise (private installation).

## L. Documents not read, and why

- Trust Center (trust.tabnine.com), to which https://www.tabnine.com/code-privacy also leads: blocked by our network settings.
- Pricing: https://www.tabnine.com/pricing/ leads to a contact form at www.tricentis.com; no plan page was found there.
- Tabnine Cookie Policy: not opened. Other documentation pages in the index: not opened. The four documentation pages marked "part" in A: not read in full; they are instructions for programs, not terms of an account.
- The agreement a customer signs for Enterprise, to which the Multi-Model Addendum refers as "the Agreement": no public copy found from the addresses above.
