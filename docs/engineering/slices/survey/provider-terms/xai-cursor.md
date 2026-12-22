# xAI (SuperGrok, X Premium+, Grok Build, API; Cursor plans and SDK)

Kinds of account covered: SuperGrok and X Premium+ (individual); xAI API account; Grok Build (program); Cursor individual, Cursor Teams and Enterprise, Cursor SDK; Grok API Service taken through a Cursor account. The terms for SuperGrok, X Premium+ and the xAI API are on sites that could not be read (see L); for those accounts only the Grok Build repository and the Python SDK speak here. The Cursor documents name the operator of the Grok API as an affiliate, quoted in A.

## A. Governing documents

- Cursor Terms of Service, <https://cursor.com/terms-of-service>, last updated September 3, 2026, read 22 December 2026.
- Cursor Master Services Agreement, <https://cursor.com/terms/msa>, last updated October 12, 2026, read 22 December 2026.
- Cursor Acceptable Use Policy, <https://cursor.com/acceptable-use-policy>, no effective date found in the text, read 22 December 2026.
- Grok API Service Terms, <https://cursor.com/terms/grok-api>, last updated October 22, 2026, read 22 December 2026.
- Grok Bot Terms, <https://cursor.com/terms/grok-bot>, last updated October 31, 2026, read 22 December 2026.
- Cursor Data Processing Addendum, <https://cursor.com/terms/dpa>, last updated November 5, 2025, read 22 December 2026.
- Cursor Pricing Policy, <https://cursor.com/terms/pricing>, last updated Aug 21, 2026, read 22 December 2026.
- Cursor Privacy Policy, <https://cursor.com/privacy>, last updated November 6, 2026, read 22 December 2026.
- Cursor Data Use overview, <https://cursor.com/data-use>, last updated September 3, 2026, read 22 December 2026.
- Cursor legal index, <https://cursor.com/en-US/legal>, no date shown, read 22 December 2026.
- Grok 4.7 page, <https://cursor.com/grok>, no date shown, read 22 December 2026.
- Cursor CLI page, <https://cursor.com/cli>, no date shown, read 22 December 2026.
- Cursor for Teams page, <https://cursor.com/en-US/business/teams>, no date shown, read 22 December 2026.
- Cursor Students page, <https://cursor.com/en-US/students>, no date shown, read 22 December 2026.
- Cursor Community page, <https://cursor.com/community>, no date shown, read 22 December 2026.
- Cursor SDK README, @cursor/sdk 1.6.1, <https://registry.npmjs.org/@cursor/sdk>, published 18 December 2026, read 22 December 2026.
- Cursor SDK licence, @cursor/sdk 1.6.1, <https://registry.npmjs.org/@cursor/sdk/-/sdk-1.6.1.tgz>, published 18 December 2026, read 22 December 2026.
- Grok Build README, <https://github.com/xai-org/grok-build/blob/main/README.md>, no date shown (main branch), read 22 December 2026.
- Grok Build licence (Apache 2.0), <https://github.com/xai-org/grok-build/blob/main/LICENSE>, no date shown (main branch), read 22 December 2026.
- Grok Build user guide, Authentication, <https://github.com/xai-org/grok-build/blob/main/crates/codegen/xai-grok-pager/docs/user-guide/02-authentication.md>, no date shown (main branch), read 22 December 2026.
- Grok Build user guide, Headless mode, <https://github.com/xai-org/grok-build/blob/main/crates/codegen/xai-grok-pager/docs/user-guide/14-headless-mode.md>, no date shown (main branch), read 22 December 2026.
- Grok Build user guide, Agent mode, <https://github.com/xai-org/grok-build/blob/main/crates/codegen/xai-grok-pager/docs/user-guide/15-agent-mode.md>, no date shown (main branch), read 22 December 2026.
- xAI Python SDK README, <https://github.com/xai-org/xai-sdk-python/blob/main/README.md>, no date shown (main branch), read 22 December 2026.

> ""SpaceXSI Provider" means SpaceX Super Intelligence LLC, an Affiliate service provider engaged by Anysphere to operate the Grok API Service."
> — Grok API Service Terms, §1.6, <https://cursor.com/terms/grok-api>, last updated October 22, 2026, read 22 December 2026.

> "SpaceXSI Subscription Terms"
> — Cursor legal index, <https://cursor.com/en-US/legal>, no date shown, read 22 December 2026.

Covers the tie between Cursor's supplier (Anysphere, Inc.) and the Grok API operator; the "SpaceXSI Subscription Terms" entry in Cursor's legal index links to x.ai/legal, which was not read.

**Cursor individual**

> "If you are using the Service as part of your work for a company or organization that has a Master Services Agreement (“MSA”) with Anysphere, your use of the Service is governed by that MSA."
> — Cursor Terms of Service, <https://cursor.com/terms-of-service>, last updated September 3, 2026, read 22 December 2026.

**Cursor team and enterprise**

> "This MSA, together with any applicable Order Form, the Anysphere Data Processing Addendum ("DPA"), which is incorporated into this Agreement by reference, and the Acceptable Use Policy, are collectively referred to as the "Agreement.""
> — Cursor Master Services Agreement, <https://cursor.com/terms/msa>, last updated October 12, 2026, read 22 December 2026.

**Grok API Service through a Cursor account**

> "The SpaceXSI Enterprise Customer Agreement (including its DPA), any prior SpaceXSI Enterprise Terms of Service, and any SpaceXSI purchase terms do not apply to Customer’s use of the Grok API Service accessed pursuant to these Grok API Terms."
> — Grok API Service Terms, §2.5, <https://cursor.com/terms/grok-api>, last updated October 22, 2026, read 22 December 2026.

**Grok Build and the SDK**

> "First-party code in this repository is licensed under the **Apache License, Version 2.0**"
> — Grok Build README, <https://github.com/xai-org/grok-build/blob/main/README.md>, no date shown (main branch), read 22 December 2026.

> "Use is subject to Cursor's [Terms of Service](https://cursor.com/terms-of-service)."
> — Cursor SDK licence, @cursor/sdk 1.6.1, <https://registry.npmjs.org/@cursor/sdk/-/sdk-1.6.1.tgz>, published 18 December 2026, read 22 December 2026.

Covers the program licences.

## B. Credential

**SuperGrok and X Premium+, through Grok Build**

> "On first launch, Grok opens your browser to authenticate with grok.com:"
> — Grok Build user guide, Authentication, <https://github.com/xai-org/grok-build/blob/main/crates/codegen/xai-grok-pager/docs/user-guide/02-authentication.md>, no date shown (main branch), read 22 December 2026.

> "Grok stores credentials in `~/.grok/auth.json` and reuses them across sessions. Grok refreshes access tokens automatically in the background. When a token can't be refreshed, Grok prompts you to sign in again. Credentials without a server-provided expiry fall back to a 30-day lifetime."
> — Grok Build user guide, Authentication, <https://github.com/xai-org/grok-build/blob/main/crates/codegen/xai-grok-pager/docs/user-guide/02-authentication.md>, no date shown (main branch), read 22 December 2026.

> "Anyone with filesystem access to those paths can use the credentials, so:"
> — Grok Build user guide, Authentication, <https://github.com/xai-org/grok-build/blob/main/crates/codegen/xai-grok-pager/docs/user-guide/02-authentication.md>, no date shown (main branch), read 22 December 2026.

> "Do not copy `auth.json` or `mcp_credentials.json` into shared directories, tickets, or chat."
> — Grok Build user guide, Authentication, <https://github.com/xai-org/grok-build/blob/main/crates/codegen/xai-grok-pager/docs/user-guide/02-authentication.md>, no date shown (main branch), read 22 December 2026.

> "On multi-user hosts, keep `$HOME` / `$GROK_HOME` private to your account."
> — Grok Build user guide, Authentication, <https://github.com/xai-org/grok-build/blob/main/crates/codegen/xai-grok-pager/docs/user-guide/02-authentication.md>, no date shown (main branch), read 22 December 2026.

Covers the sign-in token, its renewal, its life and where it is kept. Which plans may sign in: not addressed in the Grok Build pages listed in A.

**xAI API account**

> "For CI/CD, automation, or environments without browser access, use an API key from [console.x.ai](https://console.x.ai):"
> — Grok Build user guide, Authentication, <https://github.com/xai-org/grok-build/blob/main/crates/codegen/xai-grok-pager/docs/user-guide/02-authentication.md>, no date shown (main branch), read 22 December 2026.

> "Grok uses the API key as a fallback when no session token is active. If you have already signed in interactively, the stored session token takes precedence."
> — Grok Build user guide, Authentication, <https://github.com/xai-org/grok-build/blob/main/crates/codegen/xai-grok-pager/docs/user-guide/02-authentication.md>, no date shown (main branch), read 22 December 2026.

> "This ensures secure handling of your API key without hardcoding it into your codebase."
> — xAI Python SDK README, <https://github.com/xai-org/xai-sdk-python/blob/main/README.md>, no date shown (main branch), read 22 December 2026.

Covers the API key; the example in the authentication guide begins `xai-`, which differs in form from the sign-in token. Key life and renewal: not addressed in the pages listed in A.

**Cursor individual**

> "You are solely responsible for maintaining the confidentiality of your account and password, and you accept responsibility for all activities that occur under your account."
> — Cursor Terms of Service, §3, <https://cursor.com/terms-of-service>, last updated September 3, 2026, read 22 December 2026.

> "apiKey: process.env.CURSOR_API_KEY,"
> — Cursor SDK README, @cursor/sdk 1.6.1, <https://registry.npmjs.org/@cursor/sdk>, published 18 December 2026, read 22 December 2026.

> "No-repo agents must be enabled for your account or team, and repository-scoped API keys cannot create them."
> — Cursor SDK README, @cursor/sdk 1.6.1, <https://registry.npmjs.org/@cursor/sdk>, published 18 December 2026, read 22 December 2026.

Covers the account password, and that the SDK takes an API key read from the environment.

**Cursor team and enterprise**

> "Customer is responsible for its and its Authorized Users use of the Service and Suggestions, including without limitation ensuring any Authorized User's login is not shared by multiple people, maintaining the security of account login credentials, and notifying Anysphere immediately upon becoming aware of any unauthorized use of, or access to, the Service."
> — Cursor Master Services Agreement, <https://cursor.com/terms/msa>, last updated October 12, 2026, read 22 December 2026.

Covers one login for each person.

## C. Use through other software

**Grok Build (with a sign-in or an API key)**

> "Agent mode runs Grok as a long-lived server that clients talk to over [ACP](https://agentclientprotocol.com) (JSON-RPC). Use it from IDEs, SDKs, eval harnesses, and custom apps."
> — Grok Build user guide, Agent mode, <https://github.com/xai-org/grok-build/blob/main/crates/codegen/xai-grok-pager/docs/user-guide/15-agent-mode.md>, no date shown (main branch), read 22 December 2026.

> "Typical clients: IDE extensions (Zed, Neovim, Emacs), custom tools, and ACP SDKs."
> — Grok Build user guide, Agent mode, <https://github.com/xai-org/grok-build/blob/main/crates/codegen/xai-grok-pager/docs/user-guide/15-agent-mode.md>, no date shown (main branch), read 22 December 2026.

> "Headless mode runs Grok non-interactively from the command line. It accepts a single prompt, executes it with full tool access, and returns the result. Use it to automate tasks, script workflows, build integrations, and parse output programmatically."
> — Grok Build user guide, Headless mode, <https://github.com/xai-org/grok-build/blob/main/crates/codegen/xai-grok-pager/docs/user-guide/14-headless-mode.md>, no date shown (main branch), read 22 December 2026.

> "Grok's headless mode can be wrapped as an OpenAI-compatible chat completion API:"
> — Grok Build user guide, Headless mode, <https://github.com/xai-org/grok-build/blob/main/crates/codegen/xai-grok-pager/docs/user-guide/14-headless-mode.md>, no date shown (main branch), read 22 December 2026.

> "This is a server you run yourself — Grok's hosted cloud sandboxes do not run `grok agent serve`."
> — Grok Build user guide, Agent mode, <https://github.com/xai-org/grok-build/blob/main/crates/codegen/xai-grok-pager/docs/user-guide/15-agent-mode.md>, no date shown (main branch), read 22 December 2026.

> "For headless environments (SSH sessions, Docker containers, remote VMs) where no browser is available locally:"
> — Grok Build user guide, Authentication, <https://github.com/xai-org/grok-build/blob/main/crates/codegen/xai-grok-pager/docs/user-guide/02-authentication.md>, no date shown (main branch), read 22 December 2026.

> "For containers or CI, mount `~/.grok` read-only:"
> — Grok Build user guide, Headless mode, <https://github.com/xai-org/grok-build/blob/main/crates/codegen/xai-grok-pager/docs/user-guide/14-headless-mode.md>, no date shown (main branch), read 22 December 2026.

Covers the provider's own program driven by other software, and run on a server or in a container.

**Cursor, all plans**

> "Accessing the Service through automated or non-human means, whether through a bot, script, or otherwise"
> — Cursor Acceptable Use Policy, <https://cursor.com/acceptable-use-policy>, no effective date found in the text, read 22 December 2026.

This line stands in the policy's list of uses under "Comply with the law. For example, don't use our Service or Suggestions to promote or engage in illegal, harmful, or abusive activities, including:".

> "Write powerful scripts and automations"
> — Cursor CLI page, <https://cursor.com/cli>, no date shown, read 22 December 2026.

> "Use Cursor CLI in scripts and automation workflows."
> — Cursor CLI page, <https://cursor.com/cli>, no date shown, read 22 December 2026.

> "Integrate Cursor CLI with GitHub Actions for automated CI/CD workflows."
> — Cursor CLI page, <https://cursor.com/cli>, no date shown, read 22 December 2026.

> "Invoke agents directly from CI/CD pipelines, create automations for end-to-end workflows, and embed agents into your products."
> — Cursor for Teams page, <https://cursor.com/en-US/business/teams>, no date shown, read 22 December 2026.

> "You can also build your own agents on top of Grok 4.7 with our SDK docs."
> — Grok 4.7 page, <https://cursor.com/grok>, no date shown, read 22 December 2026.

> "TypeScript SDK for Cursor agents."
> — Cursor SDK README, @cursor/sdk 1.6.1, <https://registry.npmjs.org/@cursor/sdk>, published 18 December 2026, read 22 December 2026.

Covers scripts, pipelines, the SDK, and a line in the policy about automated access.

> "Even if you use your API key, your requests will still go through our backend!"
> — Cursor Data Use overview, <https://cursor.com/data-use>, last updated September 3, 2026, read 22 December 2026.

Covers a user's own model key used inside Cursor.

**Grok API Service through a Cursor account**

> ""Bundled Product" means a product or service Customer develops, using the SpaceXSI application programming interfaces (“API”), that integrates the Grok API Service with Customer’s own products or services."
> — Grok API Service Terms, §1.2, <https://cursor.com/terms/grok-api>, last updated October 22, 2026, read 22 December 2026.

Covers use inside the customer's own software; the condition on it is quoted in E.

## D. Who may use it

**SuperGrok, X Premium+, xAI API account:** not read (see L).

**Cursor individual**

> "(a) you are at least 18 years old or the age of majority in your jurisdiction, whichever is higher;"
> — Cursor Terms of Service, §2, <https://cursor.com/terms-of-service>, last updated September 3, 2026, read 22 December 2026.

> "(iii) rent, lease, lend, or sell the Service;"
> — Cursor Terms of Service, §1.5, <https://cursor.com/terms-of-service>, last updated September 3, 2026, read 22 December 2026.

> "If you allow others to use the Service under your account, you are responsible for ensuring they know and follow this AUP."
> — Cursor Acceptable Use Policy, <https://cursor.com/acceptable-use-policy>, no effective date found in the text, read 22 December 2026.

Covers age, lending (in the list of things "you may not" do), and others under one account.

**Cursor team and enterprise**

> ""Authorized Users" means Customer's and its Affiliates' employees, consultants, contractors, and agents who have been authorized by Customer to access and use the Service under the rights granted to Customer pursuant to this Agreement, and for whom access to the Service has been purchased hereunder."
> — Cursor Master Services Agreement, <https://cursor.com/terms/msa>, last updated October 12, 2026, read 22 December 2026.

> "For Enterprise customers with an Order Form, reassignment of licensed seats to new users within the enterprise organization, as applicable, is permitted and will not incur additional fees"
> — Cursor Pricing Policy, §4.2, <https://cursor.com/terms/pricing>, last updated Aug 21, 2026, read 22 December 2026.

Covers several people in one organization. The words "volunteer" and "member" of a group: not addressed in the Master Services Agreement or Terms of Service.

**Grok API Service through a Cursor account**

> ""End Users" means third parties to whom Customer makes available a Bundled Product."
> — Grok API Service Terms, §1.3, <https://cursor.com/terms/grok-api>, last updated October 22, 2026, read 22 December 2026.

Covers end users of an application.

## E. Serving others

**Cursor, all plans**

> "Modifying, copying, translating, leasing, selling, reselling, distributing, distilling, manipulating, using bots to access, reverse engineer, decompile, disassemble or otherwise seek to obtain the source code of our Service, including our systems, models, or algorithms (except to the extent this restriction is prohibited by applicable law)"
> — Cursor Acceptable Use Policy, <https://cursor.com/acceptable-use-policy>, no effective date found in the text, read 22 December 2026.

> "Scraping, harvesting or reselling any Input or Suggestion, or distilling model data or Suggestion"
> — Cursor Acceptable Use Policy, <https://cursor.com/acceptable-use-policy>, no effective date found in the text, read 22 December 2026.

> "Taking unauthorized actions on behalf of others"
> — Cursor Acceptable Use Policy, <https://cursor.com/acceptable-use-policy>, no effective date found in the text, read 22 December 2026.

> "providing services that appear to be from you, when they are in fact from Anysphere, or providing services that appear to originate from Anysphere, when they do not"
> — Cursor Acceptable Use Policy, <https://cursor.com/acceptable-use-policy>, no effective date found in the text, read 22 December 2026.

> "create automations for end-to-end workflows, and embed agents into your products."
> — Cursor for Teams page, <https://cursor.com/en-US/business/teams>, no date shown, read 22 December 2026.

Covers resale, acting for others, and agents inside a customer's products.

**Grok API Service through a Cursor account**

> "If Bundled Products are expressly enabled by Anysphere for Customer's account, Customer may make the Grok API Service available to End Users as part of a Bundled Product. Bundled Products may include integrations developed by Customer for use by additional downstream End Users; provided however that Customer may provide End Users with access to the Grok API Service only as part of the Bundled Product."
> — Grok API Service Terms, §4.2, <https://cursor.com/terms/grok-api>, last updated October 22, 2026, read 22 December 2026.

> "Customer remains responsible for each End User’s acts and omissions and will ensure each End User is bound by acceptable-use and other terms at least as protective of Anysphere as the Agreement and these Grok API Terms."
> — Grok API Service Terms, §4.2, <https://cursor.com/terms/grok-api>, last updated October 22, 2026, read 22 December 2026.

Covers making the service available to third parties.

## F. Automation

**Grok Build**

> "For scripts, CI, evals, and agent servers, start with always-approve so tools run without interactive permission prompts. Deny rules and hooks still apply."
> — Grok Build user guide, Agent mode, <https://github.com/xai-org/grok-build/blob/main/crates/codegen/xai-grok-pager/docs/user-guide/15-agent-mode.md>, no date shown (main branch), read 22 December 2026.

**Cursor, all plans**

> "Accessing the Service through automated or non-human means, whether through a bot, script, or otherwise"
> — Cursor Acceptable Use Policy, <https://cursor.com/acceptable-use-policy>, no effective date found in the text, read 22 December 2026.

> "Cloud agents keep working when your laptop is closed, and can test, verify, and validate their work."
> — Cursor for Teams page, <https://cursor.com/en-US/business/teams>, no date shown, read 22 December 2026.

> "YOU ARE SOLELY RESPONSIBLE FOR ANY IMPACT RESULTING FROM USE OF THIS FEATURE, INCLUDING ENSURING APPROPRIATE SAFEGUARDS, TESTING, AND MONITORING ARE IN PLACE."
> — Cursor Terms of Service, §1.7, <https://cursor.com/terms-of-service>, last updated September 3, 2026, read 22 December 2026.

Covers scripts, background agents and automatic execution; the first line is the one placed in context under C.

**Grok Bot**

> "Customer is solely responsible for ensuring those Agentic Actions are authorized, lawful, and comply with all applicable laws and third party terms, configuring appropriate permissions, approval requirements, and spending limits, and monitoring recurring or unattended activities."
> — Grok Bot Terms, §2.2, <https://cursor.com/terms/grok-bot>, last updated October 31, 2026, read 22 December 2026.

> "Customer will use appropriate human review before permitting Agentic Actions, including those involving external communications, financial transactions, data deletion, permission changes, production systems, legal commitments, or material effects on third parties."
> — Grok Bot Terms, §2.3, <https://cursor.com/terms/grok-bot>, last updated October 31, 2026, read 22 December 2026.

Covers recurring and unattended actions by that product.

## G. Output and subject matter

**SuperGrok, X Premium+, xAI API account:** not read (see L).

**Cursor, all plans, and the Grok API Service through a Cursor account**

> "You retain all of your right, title, and interest that you have in Inputs, and Anysphere hereby assigns to you all of our right, title, and interest if any in and to any Suggestions."
> — Cursor Terms of Service, §5.3, <https://cursor.com/terms-of-service>, last updated September 3, 2026, read 22 December 2026.

Covers ownership of output.

> "You are free to use our Service so long as you use it to be a good human, act safely and responsibly, comply with the law, not harm people, and respect our guardrails:"
> — Cursor Acceptable Use Policy, <https://cursor.com/acceptable-use-policy>, no effective date found in the text, read 22 December 2026.

> "Using the Service in a way that infringes, misappropriates or violates a person’s privacy or their right to publicity, including by:"
> — Cursor Acceptable Use Policy, <https://cursor.com/acceptable-use-policy>, no effective date found in the text, read 22 December 2026.

> "Deceptively impersonating a real person"
> — Cursor Acceptable Use Policy, <https://cursor.com/acceptable-use-policy>, no effective date found in the text, read 22 December 2026.

> "Depicting a person in a defamatory manner or portraying them in a false light"
> — Cursor Acceptable Use Policy, <https://cursor.com/acceptable-use-policy>, no effective date found in the text, read 22 December 2026.

> "Engaging in espionage, hacking, defrauding, defaming, scamming, or spamming"
> — Cursor Acceptable Use Policy, <https://cursor.com/acceptable-use-policy>, no effective date found in the text, read 22 December 2026.

> "Engaging in stalking, doxing, or phishing"
> — Cursor Acceptable Use Policy, <https://cursor.com/acceptable-use-policy>, no effective date found in the text, read 22 December 2026.

> "Engaging in falsifying, forging, fabricating, or materially misrepresenting documents, records, identities, credentials, signatures, endorsements, evidence, or other information"
> — Cursor Acceptable Use Policy, <https://cursor.com/acceptable-use-policy>, no effective date found in the text, read 22 December 2026.

Covers real people, privacy, defamation, profiles by stalking or doxing, and records.

> "Making high-stakes automated decisions that affect a person's safety, legal or material rights, or well-being (such as making financial credit, educational, employment, housing, insurance, legal, medical, or other important decisions about or for them)"
> — Cursor Acceptable Use Policy, <https://cursor.com/acceptable-use-policy>, no effective date found in the text, read 22 December 2026.

Covers legal matters and decisions that affect people.

> "Misleading others or not being transparent regarding your use of AI"
> — Cursor Acceptable Use Policy, <https://cursor.com/acceptable-use-policy>, no effective date found in the text, read 22 December 2026.

Covers disclosure of AI use.

> "When you access a third-party AI model through the Service, the applicable Model Provider's acceptable use policy also applies."
> — Cursor Acceptable Use Policy, <https://cursor.com/acceptable-use-policy>, no effective date found in the text, read 22 December 2026.

Covers added rules for other suppliers' models.

> "Customer is solely responsible for obtaining any rights, releases, or consents required for its use of such content, including with respect to publicity, likeness, and personality rights."
> — Grok API Service Terms, §5.3, <https://cursor.com/terms/grok-api>, last updated October 22, 2026, read 22 December 2026.

> "Customer may only call people who have agreed to hear from it"
> — Grok Bot Terms, §2.7, <https://cursor.com/terms/grok-bot>, last updated October 31, 2026, read 22 December 2026.

Covers likeness in Grok API output, and telephone calls by Grok Bot.

Public officials, public records in the sense of government records, journalism, research, public-interest work, political or advocacy work, lobbying, and biometrics as a use: not addressed in the Cursor Acceptable Use Policy, Terms of Service, Master Services Agreement or Grok API Service Terms.

## H. Data

**Grok Build with a sign-in**

> "On team accounts, only a team admin can change coding-data sharing. Team admins can also enable or disable Zero Data Retention (ZDR) for their team."
> — Grok Build user guide, Authentication, <https://github.com/xai-org/grok-build/blob/main/crates/codegen/xai-grok-pager/docs/user-guide/02-authentication.md>, no date shown (main branch), read 22 December 2026.

> "When ZDR is on, coding-data sharing cannot be changed at all"
> — Grok Build user guide, Authentication, <https://github.com/xai-org/grok-build/blob/main/crates/codegen/xai-grok-pager/docs/user-guide/02-authentication.md>, no date shown (main branch), read 22 December 2026.

Covers a data-sharing setting and a zero-retention setting; the policy behind them was not read.

**Cursor individual**

> "ANYSPHERE WILL NOT USE CONTENT TO TRAIN, OR ALLOW ANY THIRD PARTY TO TRAIN, ANY AI MODELS, UNLESS YOU’VE EXPLICITLY AGREED TO THE USE OF CONTENT FOR TRAINING."
> — Cursor Terms of Service, §1.3, <https://cursor.com/terms-of-service>, last updated September 3, 2026, read 22 December 2026.

> "If you enable “Privacy Mode” in Cursor’s settings: Customer Data will not be used for training by Cursor. Cursor maintains zero data retention (ZDR) agreements with all providers, and AI model providers will not store or train on your data. However, please note that subject to their policies, model providers (including Cursor) may run risk classifiers to detect violations of terms and usage policies, and if your prompts or conversations trigger abuse detectors your data may be stored for investigation and deleted in accordance with their retention policies."
> — Cursor Data Use overview, <https://cursor.com/data-use>, last updated September 3, 2026, read 22 December 2026.

> "If you choose to turn off “Privacy Mode”: we may use and store codebase data, prompts, editor actions, code snippets, and other code data and actions to improve our AI features and train our models."
> — Cursor Data Use overview, <https://cursor.com/data-use>, last updated September 3, 2026, read 22 December 2026.

> "Anysphere retains your personal data only for as long as necessary to operate the Service effectively and to support legitimate business needs such as legal compliance, safety, dispute resolution, and enforcement of our agreements."
> — Cursor Privacy Policy, §4, <https://cursor.com/privacy>, last updated November 6, 2026, read 22 December 2026.

> "Anysphere processes your personal data for the purposes described in this Privacy Policy on servers located in various jurisdictions, including in the United States."
> — Cursor Privacy Policy, <https://cursor.com/privacy>, last updated November 6, 2026, read 22 December 2026.

> "Unless prohibited by your country’s applicable law, the laws of the State of Texas, excluding its choice of law provisions, will govern these Terms and any dispute that arises between you and Anysphere"
> — Cursor Terms of Service, §16.1, <https://cursor.com/terms-of-service>, last updated September 3, 2026, read 22 December 2026.

Covers training, the Privacy Mode setting, retention, location and law.

**Cursor team and enterprise**

> "ANYSPHERE WILL NOT USE CUSTOMER DATA OR SUGGESTIONS TO TRAIN, OR ALLOW ANY THIRD PARTY TO TRAIN, ANY AI MODELS, UNLESS CUSTOMER EXPLICITLY AGREES TO SUCH USE."
> — Cursor Master Services Agreement, <https://cursor.com/terms/msa>, last updated October 12, 2026, read 22 December 2026.

> "If you're part of a business or enterprise account, administrators may access and manage your use of the Service."
> — Cursor Privacy Policy, <https://cursor.com/privacy>, last updated November 6, 2026, read 22 December 2026.

> "Vendor’s list of authorized subprocessors is maintained and updated at https://trust.cursor.com/subprocessors."
> — Cursor Data Processing Addendum, <https://cursor.com/terms/dpa>, last updated November 5, 2025, read 22 December 2026.

> "Customer Data shall be deleted thirty-one (31) days following termination, provided that Anysphere may retain information solely as necessary to comply with its legal obligations."
> — Cursor Master Services Agreement, <https://cursor.com/terms/msa>, last updated October 12, 2026, read 22 December 2026.

Covers training, administrators' access, sub-processors and deletion at the end.

**Grok API Service through a Cursor account**

> "Anysphere will not use Customer Data or SpaceXSI Output to train, or allow SpaceXSI Provider or another third party to train, any AI Model, subject to any disclosures to Customer and Customer-controlled user settings."
> — Grok API Service Terms, §6.3, <https://cursor.com/terms/grok-api>, last updated October 22, 2026, read 22 December 2026.

> "Unless Customer enables ZDR, Customer Data and SpaceXSI Output will be deleted no later than thirty (30) days after the applicable session or interaction, except where longer retention is required by law or reasonably necessary for security, abuse prevention, or investigation of a suspected violation."
> — Grok API Service Terms, §6.5, <https://cursor.com/terms/grok-api>, last updated October 22, 2026, read 22 December 2026.

> "If Customer enables ZDR, Customer Data and SpaceXSI Output will be deleted upon the earlier of: (i) delivery of the response; or (ii) one (1) hour after completion of the applicable inference request."
> — Grok API Service Terms, §6.5, <https://cursor.com/terms/grok-api>, last updated October 22, 2026, read 22 December 2026.

> "Customer must not intentionally submit, and will use reasonable efforts to prevent Authorized Users and End Users from submitting, any Personal Data to the Grok API Service except through a ZDR-Enabled API."
> — Grok API Service Terms, §6.4, <https://cursor.com/terms/grok-api>, last updated October 22, 2026, read 22 December 2026.

> "SpaceXSI Provider may create and use, for any lawful purpose, de-identified or aggregated data derived from Customer’s use of the Grok API Service that is anonymized using industry-standard techniques, cannot be re-identified, and neither contains nor reveals any Customer Data or Confidential Information"
> — Grok API Service Terms, §6.3, <https://cursor.com/terms/grok-api>, last updated October 22, 2026, read 22 December 2026.

> "Subprocessors engaged by SpaceXSI Provider in connection with the Grok API Service are listed at https://x.ai/legal/subprocessor-list."
> — Grok API Service Terms, §3.1, <https://cursor.com/terms/grok-api>, last updated October 22, 2026, read 22 December 2026.

> "shall be governed by, and construed in accordance with, the laws of the State of Texas without regard to conflict-of-laws principles."
> — Grok API Service Terms, §8.2, <https://cursor.com/terms/grok-api>, last updated October 22, 2026, read 22 December 2026.

Covers training, retention, zero retention, personal data, derived data, sub-processors and law.

## I. Registration or approval

> "If, and only if, Bundled Products are expressly authorized for Customer's account, Customer may use the Grok API Service to develop Bundled Products and make them available to End Users"
> — Grok API Service Terms, §7.1, <https://cursor.com/terms/grok-api>, last updated October 22, 2026, read 22 December 2026.

> "These Grok API Terms become effective when accepted by an administrator user of Customer's account through the administrative dashboard ("Acceptance Date"), and are incorporated into and form part of the Agreement."
> — Grok API Service Terms, §2.2, <https://cursor.com/terms/grok-api>, last updated October 22, 2026, read 22 December 2026.

Covers approval for products offered to end users, and acceptance by an administrator.

> "Register a public client in your IdP"
> — Grok Build user guide, Authentication, <https://github.com/xai-org/grok-build/blob/main/crates/codegen/xai-grok-pager/docs/user-guide/02-authentication.md>, no date shown (main branch), read 22 December 2026.

Covers a client id in the customer's own identity provider, for enterprise single sign-on to Grok Build. A client id issued by the provider for outside software: not addressed in the Grok Build pages, the Cursor SDK README or the Cursor terms.

## J. Enforcement

**Cursor individual**

> "Violating our policies could result in action against your account, up to suspension or termination."
> — Cursor Acceptable Use Policy, <https://cursor.com/acceptable-use-policy>, no effective date found in the text, read 22 December 2026.

> "We reserve the right to modify, suspend, or discontinue the Services or your access to the Services, in whole or in part, at any time without notice to you. Although we will strive to provide you with reasonable advance notice if we stop offering a Service, there may be urgent situations, such as preventing abuse or addressing security issues or responding to legal requirements, where providing advance notice is not feasible."
> — Cursor Terms of Service, §9, <https://cursor.com/terms-of-service>, last updated September 3, 2026, read 22 December 2026.

> "If you believe we have suspended or terminated your account in error, you can file an appeal with us by contacting hi@cursor.com."
> — Cursor Terms of Service, §9, <https://cursor.com/terms-of-service>, last updated September 3, 2026, read 22 December 2026.

**Cursor team and enterprise**

> "being capable of cure, remains uncured 30 days after the non-breaching Party provides the breaching Party with written notice of such breach"
> — Cursor Master Services Agreement, <https://cursor.com/terms/msa>, last updated October 12, 2026, read 22 December 2026.

> "if any Authorized User violates this Agreement or otherwise acts in a manner that jeopardizes the security of the Service, Anysphere may suspend or terminate the relevant Authorized User account."
> — Cursor Master Services Agreement, <https://cursor.com/terms/msa>, last updated October 12, 2026, read 22 December 2026.

**Grok API Service through a Cursor account**

> "Anysphere may suspend or restrict Customer's access to the Grok API Service, in whole or in part, if:"
> — Grok API Service Terms, §4.3, <https://cursor.com/terms/grok-api>, last updated October 22, 2026, read 22 December 2026.

> "Anysphere will use commercially reasonable efforts to provide Customer with prior notice and a reasonable opportunity to cure (not less than two (2) business days), except where immediate suspension is reasonably necessary to prevent harm"
> — Grok API Service Terms, §4.3, <https://cursor.com/terms/grok-api>, last updated October 22, 2026, read 22 December 2026.

Covers suspension, termination, notice, cure and appeal.

## K. Openings

> "Anyone can get started with Cursor for free. To upgrade your access, look out for promotions at our on-campus and online events starting this fall."
> — Cursor Students page, <https://cursor.com/en-US/students>, no date shown, read 22 December 2026.

> "We sometimes provide Cursor credits for hackathons that meet our criteria. Please submit your request here and we'll get back to you in the next few weeks."
> — Cursor Community page, <https://cursor.com/community>, no date shown, read 22 December 2026.

> "Cursor subscription plans for individuals and teams include significant usage of the model."
> — Grok 4.7 page, <https://cursor.com/grok>, no date shown, read 22 December 2026.

Covers a free start, event credits, and model use included in plans. Nonprofit, open-source and research programmes: not addressed in the Cursor pages listed in A. For SuperGrok, X Premium+ and the xAI API: not read.

## L. Documents not read, and why

- Read in part: Grok Bot Terms (§1 and §2), Cursor Data Processing Addendum, Privacy Policy, Pricing Policy, Teams and Community pages, Headless mode and Agent mode chapters, SDK README and Python SDK README (beginnings and word search).
- x.ai legal pages (consumer terms of service, enterprise terms of service, acceptable use policy, privacy policy, legal index, sub-processor list, security): the site refused automated reading (HTTP 403, "Sorry, you have been blocked"). No further attempt was made.
- docs.x.ai and cursor.com/docs (Grok Build, API, Cursor SDK, Cursor models and prices): both redirect to docs.grok.com, which this session's network settings do not allow.
- cursor.com/pricing (plan pages): redirects to grok.com, which this session's network settings do not allow.
- x.com terms (X Premium+): the host is not allowed by this session's network settings.
- trust.cursor.com sub-processor list: not opened.
- github.com/xai-org/grok-build, the remaining user guide chapters: not opened.
