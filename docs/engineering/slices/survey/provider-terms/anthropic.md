# Anthropic

Services covered: Claude plans, Claude Code, Agent SDK, API. Read on 22 December 2026. Every quotation is the provider's own text; "[…]" marks words left out between two quoted passages of the same document. The line after each quotation names the source and what it covers.

Kinds of account: individual subscription (Free, Pro, Max, Ultra); team or business subscription (Team); enterprise (Enterprise); API account (Claude Console / Claude Platform).

## A. Which documents govern it

- Consumer Terms of Service. https://www.anthropic.com/legal/consumer-terms — effective October 8, 2025. Read in full.
- Commercial Terms of Service. https://www.anthropic.com/legal/commercial-terms — effective June 17, 2025. Read in full.
- Usage Policy. https://www.anthropic.com/legal/aup — effective December 8, 2026. Read in full.
- Service Specific Terms. https://www.anthropic.com/legal/service-specific-terms — effective August 31, 2026. Read in full.
- Data Processing Addendum. https://www.anthropic.com/legal/data-processing-addendum — effective February 24, 2025. Read in part.
- Supplemental Credits Terms. https://www.anthropic.com/legal/credit-terms — effective March 4, 2024. Read in full.
- Privacy Policy. https://www.anthropic.com/legal/privacy — effective December 10, 2026. Read in part.
- Claude Code: Legal and compliance. https://code.claude.com/docs/en/legal-and-compliance — undated page. Read in full.
- Claude Code LICENSE.md. https://raw.githubusercontent.com/anthropics/claude-code/main/LICENSE.md — undated. Read in full.
- Claude Code: Authentication. https://code.claude.com/docs/en/authentication — undated page. Read in part.
- Claude Code: running programmatically. https://code.claude.com/docs/en/headless — undated page. Read in part.
- Claude Code: Data usage. https://code.claude.com/docs/en/data-usage — undated page. Read in part.
- Agent SDK overview. https://code.claude.com/docs/en/agent-sdk/overview — undated page. Read in full.
- Use the Claude Agent SDK with your Claude plan. https://support.claude.com/en/articles/15036540 — October 30, 2026. Read in full.
- Log in to your Claude account. https://support.claude.com/en/articles/13189465 — "Updated this week". Read in full.
- Use your Claude Platform account in a third-party app. https://support.claude.com/en/articles/18467148 — "Updated this week". Read in full.
- Monthly API credits for Max, Ultra, and Team plans. https://support.claude.com/en/articles/17154008 — "Updated this week". Read in full.
- API key best practices. https://support.claude.com/en/articles/9767949 — "Updated this week". Read in full.
- API and data retention. https://platform.claude.com/docs/en/manage-claude/api-and-data-retention — undated page. Read in part.
- Using Agents According to Our Usage Policy. https://support.claude.com/en/articles/12005017 — no date captured. Read in full.
- Exceptions to our Usage Policy. https://support.claude.com/en/articles/9528712 — March 16, 2026. Read in full.
- I'm planning to launch a product using the Claude API. https://support.claude.com/en/articles/8241216 — no date captured. Read in full.
- Safeguards warnings and appeals. https://support.claude.com/en/articles/8241253 — no date captured. Read in full.
- Claude for Nonprofits. https://claude.com/solutions/nonprofits — undated page. Read in part.
- Pricing. https://claude.com/pricing — undated page. Read in part.
- Claude for Open Source. https://claude.com/contact-sales/claude-for-oss — undated page. Read in full.
- Claude for Open Source programme terms. https://www.anthropic.com/claude-for-oss-terms — no date captured. Read in part.
- External Researcher Access Program. https://support.claude.com/en/articles/9125743 — no date captured. Read in full.

> "Commercial Terms of Service - for Team, Enterprise, and Claude API users […] Consumer Terms of Service - for Free, Pro, Max, and Ultra users"

— Claude Code: Legal and compliance, https://code.claude.com/docs/en/legal-and-compliance, undated page, read 22 December 2026. Which contract applies to Claude Code, by kind of account.

> "Our Commercial Terms of Service govern your use of any Anthropic API key, the Anthropic Console, or any other Anthropic offerings that reference the Commercial Terms of Service. For clarity, this does not include Claude.ai or Claude Pro use for individuals or entities."

— Consumer Terms of Service, https://www.anthropic.com/legal/consumer-terms, effective October 8, 2025, read 22 December 2026. Individual subscription and API account.

> "Use of the Claude Agent SDK is governed by Anthropic's Commercial Terms of Service, including when you use it to power products and services that you make available to your own customers and end users, except to the extent a specific component or dependency is covered by a different license as indicated in that component's LICENSE file."

— Agent SDK overview, https://code.claude.com/docs/en/agent-sdk/overview, undated page, read 22 December 2026. Agent SDK.

> "Use is subject to Anthropic's Commercial Terms of Service."

— Claude Code LICENSE.md, https://raw.githubusercontent.com/anthropics/claude-code/main/LICENSE.md, undated, read 22 December 2026. Claude Code repository licence.

> "These Terms (including the Usage Policy, Supported Regions Policy, Service Specific Terms, DPA, Model Pricing Page and other documents or terms that are incorporated by reference by these Terms) constitute the parties’ entire understanding as to the Services’ provision and use."

— Commercial Terms of Service, https://www.anthropic.com/legal/commercial-terms, effective June 17, 2025, read 22 December 2026. Team, enterprise and API accounts: incorporated documents.


## B. Credential

### Subscriptions (individual, Team, Enterprise)

> "Claude Code authenticates with Anthropic's servers using OAuth tokens or API keys. These authentication methods serve different purposes: […] **OAuth authentication** is intended exclusively for purchasers of Claude Free, Pro, Max, Ultra, Team, and Enterprise subscription plans and is designed to support ordinary use of Claude Code and other native Anthropic applications."

— Claude Code: Legal and compliance, https://code.claude.com/docs/en/legal-and-compliance, undated page, read 22 December 2026. The two credentials and what each is for.

> "On macOS, credentials are stored in the encrypted macOS Keychain. […] On Linux, credentials are stored in `~/.claude/.credentials.json` with file mode `0600`."

— Claude Code: Authentication, https://code.claude.com/docs/en/authentication, undated page, read 22 December 2026. Where Claude Code keeps the sign-in.

> "your earlier sign-in expired and Claude Code can't refresh it. Log in again at the prompt."

— Claude Code: Authentication, https://code.claude.com/docs/en/authentication, undated page, read 22 December 2026. Expiry of a sign-in.

> "For CI pipelines, scripts, or other environments where interactive browser login isn't available, generate a one-year OAuth token with `claude setup-token`"

— Claude Code: Authentication, https://code.claude.com/docs/en/authentication, undated page, read 22 December 2026. Long-lived subscription token: how it is made and how long it lasts.

> "It does not save the token anywhere; copy it and set it as the `CLAUDE_CODE_OAUTH_TOKEN` environment variable wherever you want to authenticate"

— Claude Code: Authentication, https://code.claude.com/docs/en/authentication, undated page, read 22 December 2026. Long-lived subscription token: where it is kept.

> "This token authenticates with your Claude subscription and requires a Pro, Max, Ultra, Team, or Enterprise plan."

— Claude Code: Authentication, https://code.claude.com/docs/en/authentication, undated page, read 22 December 2026. Long-lived subscription token: which plans.

> "Moreover, developers may not collect, store, or intermediate Claude.ai credentials or session tokens — sign-in to a Claude account must complete through Anthropic's own flow."

— Claude Code: Legal and compliance, https://code.claude.com/docs/en/legal-and-compliance, undated page, read 22 December 2026. Who may hold subscription credentials.

> "You may not share your Account login information, Anthropic API key, or Account credentials with anyone else."

— Consumer Terms of Service, https://www.anthropic.com/legal/consumer-terms, effective October 8, 2025, read 22 December 2026. Individual subscription.


Whether the subscription token itself shows the kind of plan: not found in the parts of the Authentication page that were read.

### API account

> "**Claude Code** role: users can only create Claude Code API keys […] **Developer** role: users can create any kind of API key"

— Claude Code: Authentication, https://code.claude.com/docs/en/authentication, undated page, read 22 December 2026. Console roles that make keys.

> "Claude Code keeps the OAuth token from that sign-in and stores it as an Anthropic profile. It creates no API key"

— Claude Code: Authentication, https://code.claude.com/docs/en/authentication, undated page, read 22 December 2026. Console sign-in without a key.

> "Just as you wouldn't share your personal password, don't share your API key. If someone needs access to the Claude API, they should obtain their own key."

— API key best practices, https://support.claude.com/en/articles/9767949, "Updated this week", read 22 December 2026. Who may hold an API key.

> "Consider that when you upload your API key to third-party tools or platforms (such as an web-based IDE, Cloud Provider, or CI/CD platform), you are giving the developer of that tool access to your Claude Console account. […] When using a third-party provider, always add your API key as an encrypted secret. Never include it directly in your code or configuration files."

— API key best practices, https://support.claude.com/en/articles/9767949, "Updated this week", read 22 December 2026. Giving a key to other software.

> "Regularly rotate your API keys on a consistent schedule (for example, every 90 days) by creating new ones and deactivating old ones."

— API key best practices, https://support.claude.com/en/articles/9767949, "Updated this week", read 22 December 2026. Renewal by the account holder.

> "This does not restrict how customers provision and manage their own API keys or third-party inference provider credentials — for example, configuring an API key in a development environment, secrets manager, or machine image for use by the customer's own authorized users — provided the resulting usage is billed to the key owner under their agreement with Anthropic (or the applicable provider) and is not resold or intermediated as described above."

— Claude Code: Legal and compliance, https://code.claude.com/docs/en/legal-and-compliance, undated page, read 22 December 2026. Where a customer may keep its own keys.


## C. Use through other software

### Through software the provider did not write

> "Except when you are accessing our Services via an Anthropic API Key or where we otherwise explicitly permit it, to access the Services through automated or non-human means, whether through a bot, script, or otherwise."

— Consumer Terms of Service, https://www.anthropic.com/legal/consumer-terms, effective October 8, 2025, read 22 December 2026. Individual subscription; item in the list introduced by "You may not access or use, or help another person to access or use, our Services in the following ways:".

> "The preferred way to access Anthropic services using third-party software, tools, or services (“third-party tools”), including open-source projects, is through API key authentication through Claude Console or a supported cloud provider, or through linked billing in apps that offer it. Anthropic may at its discretion allow paid subscribers who have enabled usage credits to use certain third-party tools to access Anthropic services included in paid subscription plans, but reserves the right to draw use of such third-party tools from usage credits rather than subscription limits."

— Log in to your Claude account, https://support.claude.com/en/articles/13189465, "Updated this week", read 22 December 2026. Subscriptions used in third-party tools.

> "Use of third-party tools that misrepresent their identity to Anthropic’s servers, attempt to route third-party traffic against subscription limits, or otherwise violate applicable terms or policies is prohibited and such use may be enforced against."

— Log in to your Claude account, https://support.claude.com/en/articles/13189465, "Updated this week", read 22 December 2026. Subscriptions used in third-party tools.

> "We’ve paused the previously-announced changes to Claude Agent SDK usage. For now, nothing has changed: Claude Agent SDK, claude -p, and third-party app usage still draw from your subscription limits."

— Use the Claude Agent SDK with your Claude plan, https://support.claude.com/en/articles/15036540, October 30, 2026, read 22 December 2026. Subscriptions; entry dated June 15, 2026.

> "Anthropic does not permit third-party developers to offer Claude.ai login into their own applications, or to route requests through Free, Pro, Max, or Ultra plan credentials on behalf of their users."

— Claude Code: Legal and compliance, https://code.claude.com/docs/en/legal-and-compliance, undated page, read 22 December 2026. Developers of other software.

> "Unless previously approved, Anthropic does not allow third party developers to offer claude.ai login or rate limits for their products, including agents built on the Claude Agent SDK."

— Agent SDK overview, https://code.claude.com/docs/en/agent-sdk/overview, undated page, read 22 December 2026. Developers using the Agent SDK.

> "Yes, in apps that offer it. Signing in confirms who you are and doesn't let the app use your Claude plan."

— Log in to your Claude account, https://support.claude.com/en/articles/13189465, "Updated this week", read 22 December 2026. Answer to "Can I use my Claude account to sign in to other apps?".

> "Subject to these Terms, Anthropic gives Customer permission to use the Services, including to power products and services Customer makes available to its own customers and end users (“Users”)."

— Commercial Terms of Service, https://www.anthropic.com/legal/commercial-terms, effective June 17, 2025, read 22 December 2026. API account.

> "With linked billing, you approve a connection instead. The app never receives your API key or your Claude password. Anthropic bills your organization directly for Claude usage in that app. […] Claude subscription plans (Pro, Max, Ultra, Team, and Enterprise) can't be linked"

— Use your Claude Platform account in a third-party app, https://support.claude.com/en/articles/18467148, "Updated this week", read 22 December 2026. API account: linked billing, described on the page as beta.


### Through the provider's own program run or driven by other software

> "Embed Claude Code's agent in your own Python or TypeScript application, in a process you operate"

— Agent SDK overview, https://code.claude.com/docs/en/agent-sdk/overview, undated page, read 22 December 2026. Agent SDK; the row's description of its use.

> "To drive the same agent loop from a language other than Python or TypeScript, run the CLI as a subprocess with the `-p` flag and `--output-format json`."

— Agent SDK overview, https://code.claude.com/docs/en/agent-sdk/overview, undated page, read 22 December 2026. Claude Code run by other software.

> "when you’re signed in with your Claude plan, the Claude Agent SDK and claude -p still draw from your subscription limits."

— Use the Claude Agent SDK with your Claude plan, https://support.claude.com/en/articles/15036540, October 30, 2026, read 22 December 2026. Subscriptions with the Agent SDK and non-interactive mode.

> "Advertised usage limits for Pro, Max, and Ultra plans assume ordinary, individual usage of Claude Code and the Agent SDK."

— Claude Code: Legal and compliance, https://code.claude.com/docs/en/legal-and-compliance, undated page, read 22 December 2026. Individual subscription.

> "Nor does it prevent an end user from signing in to the unmodified Claude Code binary with their own Claude subscription, including where a platform hosts Claude Code as described under *Can customers offer Claude Code in their products?* above."

— Claude Code: Legal and compliance, https://code.claude.com/docs/en/legal-and-compliance, undated page, read 22 December 2026. End user's own subscription in the unmodified program.

> "Claude Code must be installed and run as published by Anthropic, and customers may not remove, disable, or restrict any authentication method built into it (including methods that permit signing in with a Claude account or the user's own API key)."

— Claude Code: Legal and compliance, https://code.claude.com/docs/en/legal-and-compliance, undated page, read 22 December 2026. Condition for running Claude Code in another product.


### Through a program on a server

> "Unless we've mutually agreed otherwise, preinstalling or running Claude Code in your products or services (e.g. in hosted sandboxes or other agent infrastructure) requires agreeing to our Commercial Terms of Service and complying with the conditions below: […] **Customers may not pay for, resell, or intermediate Claude usage on their end users' behalf.** Each end user must authenticate with their own Anthropic API key, Claude subscription plan credentials, or 3P inference provider credential […] That usage is billed directly to the end user under their own agreement with Anthropic or, for third-party inference providers, with the applicable provider."

— Claude Code: Legal and compliance, https://code.claude.com/docs/en/legal-and-compliance, undated page, read 22 December 2026. Claude Code in a hosted product.

> "For CI pipelines, scripts, or other environments where interactive browser login isn't available, generate a one-year OAuth token"

— Claude Code: Authentication, https://code.claude.com/docs/en/authentication, undated page, read 22 December 2026. Subscription token on a machine without a browser.

> "When you deploy your application to a cloud environment, you can use their secret management solution to securely pass the API key to your application via an environment variable without inadvertently sharing your API key."

— API key best practices, https://support.claude.com/en/articles/9767949, "Updated this week", read 22 December 2026. API account.


## D. Who may use it

> "You also may not make your Account available to anyone else. You are responsible for all activity occurring under your Account"

— Consumer Terms of Service, https://www.anthropic.com/legal/consumer-terms, effective October 8, 2025, read 22 December 2026. Individual subscription.

> "Subscription plans can only be used by subscribers, and the usage included in these plans is designed to support ordinary use of native Anthropic applications, including the Claude web, desktop, and mobile applications and Claude Code."

— Log in to your Claude account, https://support.claude.com/en/articles/13189465, "Updated this week", read 22 December 2026. All subscription plans.

> "These Commercial Terms of Service (“Terms”) are an agreement between Anthropic and you or the organization, company, or other entity that you represent (“Customer”). […] Services under these Terms are not for consumer use."

— Commercial Terms of Service, https://www.anthropic.com/legal/commercial-terms, effective June 17, 2025, read 22 December 2026. Team, enterprise and API accounts.

> "Customer is responsible for all activity under its account."

— Commercial Terms of Service, https://www.anthropic.com/legal/commercial-terms, effective June 17, 2025, read 22 December 2026. Team, enterprise and API accounts.

> "Customer must inform its Users that (i) they are accessing an administered service offering that enables Customer’s access to and control over data submitted to the Services by Customer and its Users, and (ii) use of the Services is subject to Anthropic’s policies, including the Privacy Policy and Usage Policy."

— Service Specific Terms, https://www.anthropic.com/legal/service-specific-terms, effective August 31, 2026, read 22 December 2026. Team and Enterprise plans.

> "For teams of 2 to 150"

— Pricing, https://claude.com/pricing, undated page, read 22 December 2026. Team plan size.

> "Everyone with an API key in the linked organization draws from the same balance."

— Monthly API credits for Max, Ultra, and Team plans, https://support.claude.com/en/articles/17154008, "Updated this week", read 22 December 2026. API account linked to a plan.


Volunteers or members of a group: not addressed by those words in: Consumer Terms of Service; Commercial Terms of Service; Usage Policy; Service Specific Terms; Claude Code: Legal and compliance.

## E. Serving others

> "To develop any products or services that compete with our Services, including to develop or train any artificial intelligence or machine learning algorithms or models or resell the Services."

— Consumer Terms of Service, https://www.anthropic.com/legal/consumer-terms, effective October 8, 2025, read 22 December 2026. Individual subscription; item in the "You may not access or use" list.

> "Subject to these Terms, Anthropic gives Customer permission to use the Services, including to power products and services Customer makes available to its own customers and end users (“Users”)."

— Commercial Terms of Service, https://www.anthropic.com/legal/commercial-terms, effective June 17, 2025, read 22 December 2026. Team, enterprise and API accounts.

> "access the Services to build a competing product or service, including to train competing AI models or resell the Services except as expressly approved by Anthropic"

— Commercial Terms of Service, https://www.anthropic.com/legal/commercial-terms, effective June 17, 2025, read 22 December 2026. Team, enterprise and API accounts; item (a) of what Customer may not attempt.

> "Resell, proxy, or otherwise provide access to Claude through unauthorized means, including services that route requests through consumer subscriptions or misrepresent the product or client being used"

— Usage Policy, https://www.anthropic.com/legal/aup, effective December 8, 2026, read 22 December 2026. All accounts; item under "Do Not Abuse Our Platform".

> "**Customers may not pay for, resell, or intermediate Claude usage on their end users' behalf.**"

— Claude Code: Legal and compliance, https://code.claude.com/docs/en/legal-and-compliance, undated page, read 22 December 2026. Claude Code in other products.

> "If you’re building a product, application, or tool for others, use API key authentication through Claude Console or a supported cloud provider. You can also offer linked billing, which lets your customers link their own Claude Console organization to your app and pay Anthropic directly, without sharing an API key."

— Log in to your Claude account, https://support.claude.com/en/articles/13189465, "Updated this week", read 22 December 2026. Developers serving others.


## F. Automation

> "Except when you are accessing our Services via an Anthropic API Key or where we otherwise explicitly permit it, to access the Services through automated or non-human means, whether through a bot, script, or otherwise."

— Consumer Terms of Service, https://www.anthropic.com/legal/consumer-terms, effective October 8, 2025, read 22 December 2026. Individual subscription; item in the "You may not access or use" list.

> "For CI pipelines, scripts, or other environments where interactive browser login isn't available, generate a one-year OAuth token"

— Claude Code: Authentication, https://code.claude.com/docs/en/authentication, undated page, read 22 December 2026. Subscriptions in Claude Code.

> "In this mode, Claude Code doesn't use your claude.ai login, your Console login, or the `CLAUDE_CODE_OAUTH_TOKEN` variable."

— Claude Code: running programmatically, https://code.claude.com/docs/en/headless, undated page, read 22 December 2026. Claude Code "bare mode", which the page says needs an API key for the Anthropic API.

> "API credits cover claude -p and the Claude Agent SDK when you run them yourself with an API key from your linked Claude Console organization, because that usage is billed as Agent SDK usage."

— Monthly API credits for Max, Ultra, and Team plans, https://support.claude.com/en/articles/17154008, "Updated this week", read 22 December 2026. API account linked to a plan.

> "Agentic use cases must comply with the Usage Policy. Users are responsible for ensuring that agents they build or deploy, including actions those agents take through tools, browsers, or connected systems, comply with this Usage Policy."

— Usage Policy, https://www.anthropic.com/legal/aup, effective December 8, 2026, read 22 December 2026. All accounts.

> "Utilize automation in account creation or to engage in spammy behavior"

— Usage Policy, https://www.anthropic.com/legal/aup, effective December 8, 2026, read 22 December 2026. All accounts; item under "Do Not Abuse Our Platform".

> "You are responsible for all Inputs you submit to our Services and all Actions."

— Consumer Terms of Service, https://www.anthropic.com/legal/consumer-terms, effective October 8, 2025, read 22 December 2026. Individual subscription.


## G. Use of the output and subject matter

### Real people, privacy, profiles, surveillance

> "Compile, aggregate, or enrich personal data from multiple sources to build profiles of individuals for sale, licensing, or disclosure to third parties without those individuals' awareness and agreement, in furtherance of use prohibited under this Usage Policy"

— Usage Policy, https://www.anthropic.com/legal/aup, effective December 8, 2026, read 22 December 2026. All accounts; item under "Do Not Compromise Privacy or Identity Rights".

> "Misuse, collect, solicit, or gain access without permission to private information such as non-public contact details, health data, biometric or neural data (including facial recognition), or confidential or proprietary data"

— Usage Policy, https://www.anthropic.com/legal/aup, effective December 8, 2026, read 22 December 2026. All accounts; item under the same heading.

> "Target or track a person or their property without that person’s consent by monitoring their physical location, biometrics, movements, online activities, communications, or associations, whether in real time, on an ongoing basis, or through analysis of previously collected data."

— Usage Policy, https://www.anthropic.com/legal/aup, effective December 8, 2026, read 22 December 2026. All accounts; item under "Do Not Use for Surveillance, Censorship, or Prohibited Law Enforcement or Criminal Justice Purposes".

> "Identify, unmask, or locate people from anonymous or pseudonymous activity, or compile dossiers or aggregate personal information on individuals, in order to harass, intimidate, surveil, or cause harm to the target (e.g., doxxing)"

— Usage Policy, https://www.anthropic.com/legal/aup, effective December 8, 2026, read 22 December 2026. All accounts; item under the same heading.

> "Utilize models to assign scores or ratings to individuals based on an assessment of their trustworthiness or social behavior without notification or their consent"

— Usage Policy, https://www.anthropic.com/legal/aup, effective December 8, 2026, read 22 December 2026. All accounts; item under the same heading.

> "Create or disseminate deceptive or misleading information about a group, entity, or person, or about events, laws, regulations, procedures, or the standards of an institution or governing body"

— Usage Policy, https://www.anthropic.com/legal/aup, effective December 8, 2026, read 22 December 2026. All accounts; item under "Do Not Create or Spread Disinformation".

> "Collect, compile, or analyze personal information to create profiles based on individuals’ protected attributes, sensitive characteristics, or personal circumstances"

— Using Agents According to Our Usage Policy, https://support.claude.com/en/articles/12005017, no date captured, read 22 December 2026. Agents; item under "Do Not Use Agents for Surveillance or Unauthorized Data Collection".


### Journalism, research and other exemptions

> "This section does not prohibit analysis or tracking that individuals have agreed to, such as for fraud detection or anti-money laundering screening on a financial account, or consumer apps where a user has opted in. It also does not prohibit aggregated or anonymized analysis, content moderation, authorized security research, legal research and analysis by law enforcement agencies or courts, or journalism, provided these activities are not used for the purposes prohibited above."

— Usage Policy, https://www.anthropic.com/legal/aup, effective December 8, 2026, read 22 December 2026. All accounts: exemption within the surveillance section.

> "This does not prohibit clearly disclosed parody, satire, or fiction."

— Usage Policy, https://www.anthropic.com/legal/aup, effective December 8, 2026, read 22 December 2026. All accounts: exemption within the impersonation item.

> "Anthropic may enter into contracts with government customers that tailor use restrictions to that customer’s public mission and legal authorities if, in Anthropic’s judgment, the contractual use restrictions and applicable safeguards are adequate to mitigate the potential harms addressed by this Usage Policy."

— Exceptions to our Usage Policy, https://support.claude.com/en/articles/9528712, March 16, 2026, read 22 December 2026. Government customers.


### Public officials, political or advocacy work and lobbying

> "Generate automated calls or messages to voters or public officials at scale that conceal their artificial origin"

— Usage Policy, https://www.anthropic.com/legal/aup, effective December 8, 2026, read 22 December 2026. All accounts; item under "Do Not Undermine Democratic Processes".

> "Create content, or operate accounts or systems, that falsely appear to come from or on behalf of a real candidate, official, election authority, campaign, or news outlet, including fabricated statements, endorsements, or synthetic media not disclosed as synthetic"

— Usage Policy, https://www.anthropic.com/legal/aup, effective December 8, 2026, read 22 December 2026. All accounts; item under the same heading.

> "Generate or disseminate false or misleading information in political and electoral contexts, including about candidates, parties, policies, voting procedures, or election security"

— Usage Policy, https://www.anthropic.com/legal/aup, effective December 8, 2026, read 22 December 2026. All accounts; item under the same heading.

> "Misrepresent or intentionally conceal the sponsorship of content or messaging intended to influence public opinion, officials, or other decision-makers"

— Usage Policy, https://www.anthropic.com/legal/aup, effective December 8, 2026, read 22 December 2026. All accounts; item under "Do Not Engage in Deceptive Campaigns or Artificial Activity".


### Legal matters; decisions that affect people

> "When our products are used for these high-risk use cases, we require that a qualified person remain accountable for what is delivered or decided, and that the impacted individual knows AI was involved in the advice or decision."

— Usage Policy, https://www.anthropic.com/legal/aup, effective December 8, 2026, read 22 December 2026. All accounts: high-risk uses.

> "Legal — advising an individual on their legal rights, obligations, or liability, or on what to do in a specific legal matter, or preparing legal documents for them to sign or file."

— Usage Policy, https://www.anthropic.com/legal/aup, effective December 8, 2026, read 22 December 2026. All accounts: one of the listed high-risk areas.

> "Public benefits and services — determining eligibility for, or the amount of, government benefits, assistance, or essential services, including suspension and termination."

— Usage Policy, https://www.anthropic.com/legal/aup, effective December 8, 2026, read 22 December 2026. All accounts: one of the listed high-risk areas. Medical, finance, credit, insurance, housing, employment, education and credentials, healthcare access, and legal status and adjudication are also listed.

> "General information or educational content, including explaining what a law says, how a condition or treatment works, or how investing works, without applying it to the individual's circumstances. […] Internal drafting, research, summarization, or analysis that is not the ultimate High-risk AI Recommendation delivered. […] Business operations that do not advise or decide about a specific individual."

— Usage Policy, https://www.anthropic.com/legal/aup, effective December 8, 2026, read 22 December 2026. All accounts: examples to which the high-risk requirements do not apply.

> "Make or suggest decisions in law enforcement or criminal justice processes, including decisions to investigate, charge, arrest or detain, prosecute, sentence, or grant or revoke early or conditional release"

— Usage Policy, https://www.anthropic.com/legal/aup, effective December 8, 2026, read 22 December 2026. All accounts; item under the surveillance and law-enforcement heading.

> "It is Customer’s responsibility to evaluate whether Outputs are appropriate for Customer’s use case, including where human review is appropriate, before using or sharing Outputs. Customer acknowledges, and must notify its Users, that factual assertions in Outputs should not be relied upon without independently checking their accuracy"

— Commercial Terms of Service, https://www.anthropic.com/legal/commercial-terms, effective June 17, 2025, read 22 December 2026. Team, enterprise and API accounts.

> "You should not rely on any Outputs or Actions without independently confirming their accuracy."

— Consumer Terms of Service, https://www.anthropic.com/legal/consumer-terms, effective October 8, 2025, read 22 December 2026. Individual subscription.


### Biometrics

> "Utilize models as part of any biometric categorization system for categorizing people based on their biometric data to infer their race, political opinions, trade union membership, religious or philosophical beliefs, sex life or sexual orientation"

— Usage Policy, https://www.anthropic.com/legal/aup, effective December 8, 2026, read 22 December 2026. All accounts; item under the surveillance heading.

> "Use facial recognition or biometric identification software or websites"

— Using Agents According to Our Usage Policy, https://support.claude.com/en/articles/12005017, no date captured, read 22 December 2026. Agents; item under "Do Not Use Agents for Surveillance or Unauthorized Data Collection".


### Disclosure of AI use

> "All consumer-facing chatbots or AI agents that communicate directly with external users must disclose to users that they are interacting with AI rather than a human. This disclosure must be provided at a minimum at the beginning of each chat session or in the product interface. The disclosure does not need to identify Anthropic, Claude, or the model used."

— Usage Policy, https://www.anthropic.com/legal/aup, effective December 8, 2026, read 22 December 2026. All accounts.

> "Plagiarize or submit AI-assisted work without proper permission or attribution"

— Usage Policy, https://www.anthropic.com/legal/aup, effective December 8, 2026, read 22 December 2026. All accounts; item under "Do Not Engage in Fraudulent, Abusive, or Predatory Practices".


Public records, and lobbying or advocacy by those words: not addressed in: Usage Policy; Consumer Terms of Service; Commercial Terms of Service; Service Specific Terms; Using Agents According to Our Usage Policy.

## H. Data

### Individual subscription

> "We may use Materials to provide, maintain, and improve the Services and to develop other products and services, including training our models, unless you opt out of training through your account settings. Even if you opt out, we will use Materials for model training when: (1) you provide Feedback to us regarding any Materials, or (2) your Materials are flagged for safety review to improve our ability to detect harmful content, enforce our policies, or advance our safety research."

— Consumer Terms of Service, https://www.anthropic.com/legal/consumer-terms, effective October 8, 2025, read 22 December 2026. Training and opt-out.

> "Users who allow data use for model improvement: 5-year retention period to support model development and safety improvements […] Users who don't allow data use for model improvement: 30-day retention period"

— Claude Code: Data usage, https://code.claude.com/docs/en/data-usage, undated page, read 22 December 2026. Claude Code retention.

> "when you access our Services, your personal data is transferred to our servers in the US, or to other countries outside the European Economic Area (“EEA”) and the UK"

— Privacy Policy, https://www.anthropic.com/legal/privacy, effective December 10, 2026, read 22 December 2026. Location.

> "Our Terms will be governed by, and construed and interpreted in accordance with, the laws of the State of California without giving effect to conflict of law principles."

— Consumer Terms of Service, https://www.anthropic.com/legal/consumer-terms, effective October 8, 2025, read 22 December 2026. Governing law.


### Team, enterprise and API accounts

> "Anthropic may not train models on Customer Content from Services."

— Commercial Terms of Service, https://www.anthropic.com/legal/commercial-terms, effective June 17, 2025, read 22 December 2026. Training.

> "If Customer enables Development Partner Mode, Anthropic may use the data that Customer submits to the Services (e.g., Customer Content) in connection with Anthropic’s products and services, including to train models."

— Service Specific Terms, https://www.anthropic.com/legal/service-specific-terms, effective August 31, 2026, read 22 December 2026. Training: opt-in.

> "Standard: 30-day retention period […] available to qualified accounts for Claude Code on Claude for Enterprise. ZDR is not included in the standard Enterprise plan; it is enabled on a per-organization basis by your account team after confirming eligibility"

— Claude Code: Data usage, https://code.claude.com/docs/en/data-usage, undated page, read 22 December 2026. Claude Code retention and zero-retention offer.

> "Conversation content (your prompts and Claude’s outputs) is not retained by default. The exception is [Covered Models](https://platform.claude.com/docs/en/manage-claude/api-and-data-retention#model-specific-data-retention-requirements), which require 30-day retention unless your organization qualifies to use them with zero data retention."

— API and data retention, https://platform.claude.com/docs/en/manage-claude/api-and-data-retention, undated page, read 22 December 2026. API account.

> "Under a Legacy ZDR arrangement, Anthropic does not store customer prompts or responses at rest after the API response is returned, except where needed to comply with law or combat misuse. […] Contact the [Anthropic sales team](https://claude.com/contact-sales)."

— API and data retention, https://platform.claude.com/docs/en/manage-claude/api-and-data-retention, undated page, read 22 December 2026. API account: zero-retention offer.

> "Customer agrees that Anthropic may retain and perform safety reviews on Inputs, Outputs, and other data regarding Customer’s use of the Covered Models. For clarity, this supersedes any modified retention commitments (e.g., ZDR) provided by Anthropic that may otherwise apply to Customer’s use of the Services."

— Service Specific Terms, https://www.anthropic.com/legal/service-specific-terms, effective August 31, 2026, read 22 December 2026. Models designated "Covered Models".

> "Customer grants Anthropic general authorization to engage the Subprocessors listed in Schedule 4, and any additional Subprocessors in accordance with Section C.3. below."

— Data Processing Addendum, https://www.anthropic.com/legal/data-processing-addendum, effective February 24, 2025, read 22 December 2026. Sub-processors.

> "Within thirty (30) days of the date of termination or expiration of the Agreement, Anthropic will:"

— Data Processing Addendum, https://www.anthropic.com/legal/data-processing-addendum, effective February 24, 2025, read 22 December 2026. Return and deletion of customer data; the items that follow are return on request and deletion, with stated exceptions.

> "“Governing Laws” means (i) for Customers in the EEA, Switzerland, or UK, the Laws of Ireland; and (ii) for all other Customers, the laws of the State of California."

— Commercial Terms of Service, https://www.anthropic.com/legal/commercial-terms, effective June 17, 2025, read 22 December 2026. Governing law.

> "they are accessing an administered service offering that enables Customer’s access to and control over data submitted to the Services by Customer and its Users"

— Service Specific Terms, https://www.anthropic.com/legal/service-specific-terms, effective August 31, 2026, read 22 December 2026. Team and Enterprise: who in the organization can read content.

> "Settings in your organization, such as IP allowlists, encryption keys, and data retention (including zero data retention), don't apply to these requests."

— Use your Claude Platform account in a third-party app, https://support.claude.com/en/articles/18467148, "Updated this week", read 22 December 2026. Linked billing.


## I. Registration or approval

> "Unless previously approved, Anthropic does not allow third party developers to offer claude.ai login or rate limits for their products, including agents built on the Claude Agent SDK."

— Agent SDK overview, https://code.claude.com/docs/en/agent-sdk/overview, undated page, read 22 December 2026. Approval for offering subscription sign-in.

> "You can access the Claude model family immediately via API by simply creating a Claude Console account – you do not need to contact us first."

— External Researcher Access Program, https://support.claude.com/en/articles/9125743, no date captured, read 22 December 2026. API account.

> "For questions about permitted authentication methods for your use case, please contact sales"

— Claude Code: Legal and compliance, https://code.claude.com/docs/en/legal-and-compliance, undated page, read 22 December 2026. Contact named for authentication questions.

> "Customer must cooperate with reasonable requests for information from Anthropic to support compliance with its Usage Policy, including to verify Customer’s identity and use of the Services."

— Commercial Terms of Service, https://www.anthropic.com/legal/commercial-terms, effective June 17, 2025, read 22 December 2026. Team, enterprise and API accounts.

> "For certain dual-use or high-risk use cases covered by real-time safeguards in select domains, we may offer programs where you can apply to be granted access to our products and services with adjusted safeguards, such as our Cyber Verification Program and Life Sciences Verification Program, subject to program-specific eligibility criteria."

— Usage Policy, https://www.anthropic.com/legal/aup, effective December 8, 2026, read 22 December 2026. Programmes with an application.


A client id for a third-party application: not addressed in: Consumer Terms of Service; Commercial Terms of Service; Claude Code: Legal and compliance; Agent SDK overview; Log in to your Claude account.

## J. Enforcement

> "We may suspend or terminate your access to the Services (including any Subscriptions) at any time without notice to you if we believe that you have breached these Terms, or if we must do so in order to comply with law. […] In addition, if you have a Subscription, we may terminate the Subscription at any time for any other reason. If we exercise this right and you purchased the subscription via our website, we will refund you, on a pro rata basis, the fees you paid for the remaining portion of your Subscription after termination."

— Consumer Terms of Service, https://www.anthropic.com/legal/consumer-terms, effective October 8, 2025, read 22 December 2026. Individual subscription.

> "Each party may terminate these Terms at any time for convenience with Notice, except Anthropic must provide 30 days prior Notice."

— Commercial Terms of Service, https://www.anthropic.com/legal/commercial-terms, effective June 17, 2025, read 22 December 2026. Team, enterprise and API accounts.

> "Anthropic will use reasonable efforts to provide written notice of any Service Suspension to Customer, and resume providing access to the Services, as soon as reasonably possible after the event giving rise to the Service Suspension is cured, where curable."

— Commercial Terms of Service, https://www.anthropic.com/legal/commercial-terms, effective June 17, 2025, read 22 December 2026. Team, enterprise and API accounts: suspension.

> "Anthropic may update these Terms at any time, to be effective 30 days after the updates are posted by Anthropic or Customer otherwise receives Notice"

— Commercial Terms of Service, https://www.anthropic.com/legal/commercial-terms, effective June 17, 2025, read 22 December 2026. Team, enterprise and API accounts: changes to terms.

> "If we suspect that you may have violated our Usage Policy, we may warn you or throttle, limit, suspend, or terminate your access to our products and services."

— Usage Policy, https://www.anthropic.com/legal/aup, effective December 8, 2026, read 22 December 2026. All accounts.

> "Anthropic reserves the right to take measures to enforce these restrictions and may do so without prior notice."

— Claude Code: Legal and compliance, https://code.claude.com/docs/en/legal-and-compliance, undated page, read 22 December 2026. Authentication and credential rules.

> "If you feel your account has been wrongly suspended or terminated, please go to claude.ai, log in with your banned account, and fill out the appeal form linked below."

— Safeguards warnings and appeals, https://support.claude.com/en/articles/8241253, no date captured, read 22 December 2026. Appeal.

> "For API customers, these warnings are linked to ongoing thresholds of violative behavior across their entire API account."

— Safeguards warnings and appeals, https://support.claude.com/en/articles/8241253, no date captured, read 22 December 2026. API account: warnings.


## K. Openings

> "Nonprofit pricing is open to registered 501(c)(3) organizations and their international equivalents, as well as K-12 public and private schools."

— Claude for Nonprofits, https://claude.com/solutions/nonprofits, undated page, read 22 December 2026. Nonprofit programme: eligibility.

> "Organizations with up to 150 seats can get started now by verifying nonprofit status with Goodstack."

— Claude for Nonprofits, https://claude.com/solutions/nonprofits, undated page, read 22 December 2026. Nonprofit programme: verification. The page lists "Nonprofit standard" at "$8/user" and "Nonprofit access" at "$3/user" for nonprofits based in low- or middle-income countries.

> "Max, Ultra, and Team plans include monthly credits for the Claude Platform. Use them to build Claude into your own apps and agents with the Claude API. […] Free, Pro, and Enterprise plans aren't eligible."

— Monthly API credits for Max, Ultra, and Team plans, https://support.claude.com/en/articles/17154008, "Updated this week", read 22 December 2026. Plan-included API credits. The page's table lists Max $100, Ultra $200, Team Standard $20 per seat, Team Premium $100 per seat, and discounted Team plans (Nonprofit, Scientists) $20 and $100 per seat.

> "On Team plans, credits for all seats are pooled into one monthly balance, capped at $500."

— Monthly API credits for Max, Ultra, and Team plans, https://support.claude.com/en/articles/17154008, "Updated this week", read 22 December 2026. Plan-included API credits: cap.

> "Interactive Claude Code in the terminal, IDE, desktop, or web […] Claude usage in third-party apps that’s billed through linked billing"

— Monthly API credits for Max, Ultra, and Team plans, https://support.claude.com/en/articles/17154008, "Updated this week", read 22 December 2026. Plan-included API credits: items under "The credits don’t apply to:".

> "Customer may not transfer or sell Credits, whether paid for or provided as part of a promotion, to any other person or entity, and Credits may only be used by the holder of the Anthropic account to which the Credits are associated."

— Supplemental Credits Terms, https://www.anthropic.com/legal/credit-terms, effective March 4, 2024, read 22 December 2026. All credits.

> "The Claude for Open Source Program is our way of saying thank you for all your hard work, with 6 months of free Claude Ultra. […] Don't quite fit? If you maintain something the ecosystem quietly depends on, apply anyway and tell us about it."

— Claude for Open Source, https://claude.com/contact-sales/claude-for-oss, undated page, read 22 December 2026. Open-source programme.

> "Be a natural person (not a corporation, partnership, or other entity) […] The subscription is for the individual use of the approved Applicant only."

— Claude for Open Source programme terms, https://www.anthropic.com/claude-for-oss-terms, no date captured, read 22 December 2026. Open-source programme: limits.

> "This program provides free API credits for our standard model suite to researchers working on AI safety and alignment topics we consider high priority. […] While we're unable to extend free API credits to other fields of research at this time, we want to emphasize that this doesn't prevent you from accessing our API for your research purposes."

— External Researcher Access Program, https://support.claude.com/en/articles/9125743, no date captured, read 22 December 2026. Research programme.


## L. Documents not read, and why

- Privacy Center articles on training, retention, commercial retention and zero data retention (privacy.claude.com): host not reachable from this session's network settings.
- Trust Center and sub-processor list (trust.anthropic.com): host not reachable from this session's network settings.
- Getting started with Claude for Nonprofits (academy.claude.com): host not reachable from this session's network settings.
- "Offer linked billing in your platform": the address tried returned 404 on 22 December 2026; the article's correct address was not located.
- "Using Claude for legal work", Software Directory Policy, guidelines for products serving minors, Non-User Privacy Policy, Trademark Guidelines, startup programme and scientist programme pages: linked or listed, not read.
- Documents marked "Read in part" in section A were searched for the questions of this form and not read from end to end; nothing in this file rests on their silence.
