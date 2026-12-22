# Nous Research

Accounts covered: free account and individual subscription (Nous Portal Plus, Super, Ultra); API account (API keys drawing on credits, same Portal account). One set of terms covers all of them, for individuals and entities. A separate team or enterprise contract is not described in the documents read.

## A. Documents that govern it
- Nous Portal Terms of Service, last update November 10, 2026, https://portal.nousresearch.com/terms
- Nous Portal Privacy Policy, last updated November 10, 2026, https://portal.nousresearch.com/privacy
- Plans on the Portal overview page, no date shown, https://portal.nousresearch.com/
- Hermes Agent documentation, no dates shown, https://github.com/NousResearch/hermes-agent (apps/docs)
- Hermes Agent program: MIT License, https://github.com/NousResearch/hermes-agent/blob/main/LICENSE

What the terms cover:
> “Platform: the Nous Portal application; the Nous Inference API; the Nous Forge application; the Nous Research chat interface available at https://hermesagent.com/ ; and the Nous Research merchandise store available at http://shop.nousresearch.com/ .”
> — Nous Portal Terms of Service, https://portal.nousresearch.com/terms; last update November 10, 2026; read 22 December 2026.


## B. Credential
**Subscription: sign-in token**
> “The refresh token at ~/.hermes/auth.json is the only credential on disk, and Hermes mints short-lived JWTs from it per request — see Token handling below.”
> — Hermes Agent docs: Nous Portal, https://github.com/NousResearch/hermes-agent/blob/main/apps/docs/content/en/integrations/nous-portal.md; no effective date shown; read 22 December 2026.

> “A device-code sign-in (hermes auth add nous --type oauth, /login from chat, the Desktop sign-in) expires after 30 days without a token refresh.”
> — Hermes Agent docs: Nous Portal, https://github.com/NousResearch/hermes-agent/blob/main/apps/docs/content/en/integrations/nous-portal.md; no effective date shown; read 22 December 2026.

> “When the Portal reports that deadline with each token (refresh_token_expires_in), every refresh moves it forward, so a gateway that keeps running stays signed in, for at most one year from the moment you approved the sign-in.”
> — Hermes Agent docs: Nous Portal, https://github.com/NousResearch/hermes-agent/blob/main/apps/docs/content/en/integrations/nous-portal.md; no effective date shown; read 22 December 2026.

Covers how the sign-in is stored, how long it lasts, and that the program renews it.
**API account: key**
> “API keys always use your credits (pay-as-you-go), not included usage”
> — Nous Portal overview and plans, https://portal.nousresearch.com/; no effective date shown; read 22 December 2026.

Covers how key use and sign-in use are billed.
**Who may hold it**
> “Login Credentials must not be used by multiple persons. If you have designated several Users, each User will be provided with separate Login Credentials. You and each of your Users are responsible for keeping confidential all Login Credentials associated with your Account.”
> — Nous Portal Terms of Service, https://portal.nousresearch.com/terms; last update November 10, 2026; read 22 December 2026.

> “configure or direct any model or agent to engage in malicious, deceptive, spam or abusive behavior, or share credentials for, or enable unauthorized access to, any Account, Connected Account or Third-Party Service; or”
> — Nous Portal Terms of Service, https://portal.nousresearch.com/terms; last update November 10, 2026; read 22 December 2026.

The last quotation is an item in the list of prohibited activities.

## C. Use through other software
**Software the provider did not write**
Allows:
> “The subscription proxy is a local HTTP server that lets external apps — OpenViking, Karakeep, Open WebUI, anything that speaks OpenAI-compatible chat completions — use your Hermes-managed provider subscription as their LLM endpoint.”
> — Hermes Agent docs: Subscription Proxy, https://github.com/NousResearch/hermes-agent/blob/main/apps/docs/content/en/user-guide/features/subscription-proxy.md; no effective date shown; read 22 December 2026.

Limits:
> “You or your Users may not, without Nous Research's prior express written consent (e-mail, fax, Skype, etc.):”
> — Nous Portal Terms of Service, https://portal.nousresearch.com/terms; last update November 10, 2026; read 22 December 2026.

> “use the Nous Research Services or any part or element thereof by means of programs that send them automatic enquiries or requests, unless such program has been made available by Nous Research;”
> — Nous Portal Terms of Service, https://portal.nousresearch.com/terms; last update November 10, 2026; read 22 December 2026.

The second quotation is an item in the list the first one opens.
**The provider's own program run or driven by other software; a program on a server**
> “The Portal subscription works for cron jobs and batch processing the same way it works for interactive chat — the OAuth refresh token is reused automatically.”
> — Hermes Agent docs: Run Hermes Agent with Nous Portal, https://github.com/NousResearch/hermes-agent/blob/main/apps/docs/content/en/guides/run-hermes-with-nous-portal.md; no effective date shown; read 22 December 2026.

> “Option B: device-code login (works from Cloud Shell, Codespaces, EC2 Instance Connect) hermes auth add nous --type oauth”
> — Hermes Agent docs: Run Hermes Agent with Nous Portal, https://github.com/NousResearch/hermes-agent/blob/main/apps/docs/content/en/guides/run-hermes-with-nous-portal.md; no effective date shown; read 22 December 2026.

> “Long-running gateway and dashboard processes also run a background keepalive that refreshes the token before it expires, so idle agents don't pay a 401 round-trip on their first request of each credential lifetime.”
> — Hermes Agent docs: Nous Portal, https://github.com/NousResearch/hermes-agent/blob/main/apps/docs/content/en/integrations/nous-portal.md; no effective date shown; read 22 December 2026.

> “Deploy in one click and Portal hosts your agent in the cloud, running around the clock.”
> — Nous Portal overview and plans, https://portal.nousresearch.com/; no effective date shown; read 22 December 2026.

> “⚠ Be aware: anyone on your network who has the proxy token can now use your Portal subscription, and the token travels in plain HTTP.”
> — Hermes Agent docs: Subscription Proxy, https://github.com/NousResearch/hermes-agent/blob/main/apps/docs/content/en/user-guide/features/subscription-proxy.md; no effective date shown; read 22 December 2026.


## D. Who may use it
> “Each Client may have only one Account. If several persons need to use an Account on your behalf, you must designate such persons as Users. Each such User shall be subject to the restrictions set forth in these Terms, and you will be responsible for each User's compliance with these Terms.”
> — Nous Portal Terms of Service, https://portal.nousresearch.com/terms; last update November 10, 2026; read 22 December 2026.

> “If you have designated several Users, each User will be provided with separate Login Credentials.”
> — Nous Portal Terms of Service, https://portal.nousresearch.com/terms; last update November 10, 2026; read 22 December 2026.

> “User: a natural person granted with the Authorization to use the Account on behalf of a Client.”
> — Nous Portal Terms of Service, https://portal.nousresearch.com/terms; last update November 10, 2026; read 22 December 2026.

> “For team setups where multiple humans share a machine, each human has their own Portal account → each home directory holds its own ~/.hermes/auth.json → no token sharing across users. This is the right boundary.”
> — Hermes Agent docs: Run Hermes Agent with Nous Portal, https://github.com/NousResearch/hermes-agent/blob/main/apps/docs/content/en/guides/run-hermes-with-nous-portal.md; no effective date shown; read 22 December 2026.

> “Everyday personal use”
> — Nous Portal overview and plans, https://portal.nousresearch.com/; no effective date shown; read 22 December 2026.

The last quotation is the Plus plan's "Best for" entry.
Volunteers or members of a group: not addressed by those words in: Terms of Service, Privacy Policy, plans on the overview page.

## E. Serving others
> “sell, resell, lease, license, sublicense, distribute, provide, disclose, divulge, exploit or otherwise grant Access or make the Nous Research Services available in whole or in part to any third persons, unless such third person is another authorized User of yours;”
> — Nous Portal Terms of Service, https://portal.nousresearch.com/terms; last update November 10, 2026; read 22 December 2026.

This is an item in the list of uses that require prior express written consent (quoted in C).
> “Subject to these Terms, and the payment of the applicable service Fee, Nous Research grants you and your Users a non-exclusive, non-transferable, non-sub-licensable license to use the Nous Research Services to:”
> — Nous Portal Terms of Service, https://portal.nousresearch.com/terms; last update November 10, 2026; read 22 December 2026.

> “use the Nous Research Services to generate content or outputs that are intended to mislead any person into believing such content was generated by a human where such attribution could cause material harm; use the Nous Research Services to develop or improve any competing artificial intelligence or machine learning product or service; use the Nous Research Services in connection with any activities that pose a risk of death or bodily harm, including autonomous weapons systems, critical infrastructure control, or medical diagnosis without qualified human oversight; or generate, distribute, or facilitate the distribution of content that exploits minors, constitutes non-consensual intimate imagery, or promotes terrorism or violent extremism;”
> — Nous Portal Terms of Service, https://portal.nousresearch.com/terms; last update November 10, 2026; read 22 December 2026.

The last quotation is an item in the list of prohibited activities.

## F. Automation
Allows:
> “The cron job runs unattended, calls the model + web search + summarization all through your Portal subscription.”
> — Hermes Agent docs: Run Hermes Agent with Nous Portal, https://github.com/NousResearch/hermes-agent/blob/main/apps/docs/content/en/guides/run-hermes-with-nous-portal.md; no effective date shown; read 22 December 2026.

> “submit inputs to, and receive AI Outputs from, models and agents made available through the Nous Research Services, and direct actions on Connected Accounts.”
> — Nous Portal Terms of Service, https://portal.nousresearch.com/terms; last update November 10, 2026; read 22 December 2026.

Limits:
> “use the Nous Research Services or any part or element thereof by means of programs that send them automatic enquiries or requests, unless such program has been made available by Nous Research;”
> — Nous Portal Terms of Service, https://portal.nousresearch.com/terms; last update November 10, 2026; read 22 December 2026.

> “configure or direct any model or agent to engage in malicious, deceptive, spam or abusive behavior, or share credentials for, or enable unauthorized access to, any Account, Connected Account or Third-Party Service; or”
> — Nous Portal Terms of Service, https://portal.nousresearch.com/terms; last update November 10, 2026; read 22 December 2026.

> “create Accounts by automated means or using false or misleading information; create, control or use multiple Accounts to obtain additional Free Trials, credits or capacity, to circumvent any Plan, usage or rate limit or any suspension, or for any other purpose Nous Research determines to be abusive; or circumvent or attempt to circumvent any usage limit, rate limit or access control of the Nous Research Services.”
> — Nous Portal Terms of Service, https://portal.nousresearch.com/terms; last update November 10, 2026; read 22 December 2026.


## G. Output and subject matter
**Content that names or harms people**
> “you, and any of your Users, do not create, transmit, display or make otherwise available any of Your Data that violates the terms of these Terms, the rights of Nous Research, other Clients or Users, persons or Organizations or is harmful (for example viruses, worms, malware and other destructive codes), offensive, threatening, abusive, harassing, tortious, defamatory, vulgar, obscene, invasive of another's privacy, hateful or otherwise unlawful; and”
> — Nous Portal Terms of Service, https://portal.nousresearch.com/terms; last update November 10, 2026; read 22 December 2026.

**Misleading content**
> “use the Nous Research Services to generate content or outputs that are intended to mislead any person into believing such content was generated by a human where such attribution could cause material harm; use the Nous Research Services to develop or improve any competing artificial intelligence or machine learning product or service; use the Nous Research Services in connection with any activities that pose a risk of death or bodily harm, including autonomous weapons systems, critical infrastructure control, or medical diagnosis without qualified human oversight; or generate, distribute, or facilitate the distribution of content that exploits minors, constitutes non-consensual intimate imagery, or promotes terrorism or violent extremism;”
> — Nous Portal Terms of Service, https://portal.nousresearch.com/terms; last update November 10, 2026; read 22 December 2026.

**Risk of harm**
> “use the Nous Research Services to generate content or outputs that are intended to mislead any person into believing such content was generated by a human where such attribution could cause material harm; use the Nous Research Services to develop or improve any competing artificial intelligence or machine learning product or service; use the Nous Research Services in connection with any activities that pose a risk of death or bodily harm, including autonomous weapons systems, critical infrastructure control, or medical diagnosis without qualified human oversight; or generate, distribute, or facilitate the distribution of content that exploits minors, constitutes non-consensual intimate imagery, or promotes terrorism or violent extremism;”
> — Nous Portal Terms of Service, https://portal.nousresearch.com/terms; last update November 10, 2026; read 22 December 2026.

**Third-party models**
> “use any Third-Party Service other than in compliance with applicable law and the applicable Third-Party Terms;”
> — Nous Portal Terms of Service, https://portal.nousresearch.com/terms; last update November 10, 2026; read 22 December 2026.

**Ownership and verification of output**
> “As between you and Nous Research, and subject to your compliance with these Terms and payment of applicable Fees, you shall own all right, title, and interest in AI Outputs generated specifically for you through your use of the Nous Research Services; provided, however, that Nous Research retains all rights in the underlying models, algorithms, training data, and technologies used to generate such AI Outputs.”
> — Nous Portal Terms of Service, https://portal.nousresearch.com/terms; last update November 10, 2026; read 22 December 2026.

> “You are solely responsible for evaluating, verifying, and determining the suitability of any AI Output for your intended use, and for ensuring that your use of AI Outputs complies with all applicable laws and regulations.”
> — Nous Portal Terms of Service, https://portal.nousresearch.com/terms; last update November 10, 2026; read 22 December 2026.

Public officials, public records, journalism, research or public-interest work, political or advocacy work, lobbying, legal matters, decisions that affect people, surveillance or profiles, biometrics, and exemptions: not addressed in: Terms of Service, Privacy Policy.

## H. Data
**Training and onward provision**
> “Nous Research may use Your Data for research, educational, analytical, and other similar purposes, including the development and improvement of artificial intelligence and machine learning models, algorithms, and related technologies.”
> — Nous Portal Terms of Service, https://portal.nousresearch.com/terms; last update November 10, 2026; read 22 December 2026.

> “In addition, you hereby grant Nous Research the right to provide, license, or otherwise make available Your Data and Service Data to third parties for any lawful purpose, including for such third parties' own use, analysis, and product development.”
> — Nous Portal Terms of Service, https://portal.nousresearch.com/terms; last update November 10, 2026; read 22 December 2026.

**Opt-out**
> “Notwithstanding anything in this Section 12.3 to the contrary, if you enable Privacy Mode, Nous Research will not store your inference payloads or use them for training, product improvement or support purposes, except as described in the Privacy Policy .”
> — Nous Portal Terms of Service, https://portal.nousresearch.com/terms; last update November 10, 2026; read 22 December 2026.

> “When Privacy Mode is enabled, we will not store your inference payloads and will not use such inference payloads for training, product improvement, or support purposes, except to the extent necessary to maintain security, integrity, and operation of the Services, comply with applicable law, or detect, prevent, or investigate fraud, abuse, or security incidents.”
> — Nous Portal Privacy Policy, https://portal.nousresearch.com/privacy; last updated November 10, 2026; read 22 December 2026.

> “Please note that Privacy Mode may apply only on a prospective basis and may not affect information that was collected, processed, incorporated into models, or otherwise used prior to the activation of Privacy Mode.”
> — Nous Portal Privacy Policy, https://portal.nousresearch.com/privacy; last updated November 10, 2026; read 22 December 2026.

**Third-party model providers**
> “As a result, prompts, inputs, outputs, and related information submitted through the Services may be shared with such providers as necessary to provide the Services. These third-party providers process such information in accordance with their own terms, privacy policies, and practices.”
> — Nous Portal Privacy Policy, https://portal.nousresearch.com/privacy; last updated November 10, 2026; read 22 December 2026.

**Retention**
> “Upon termination, Nous Research will store Your Data for a period of six months, should you wish to reopen the Account to resume the use of the Nous Research Services or to export Your Data, unless instructed otherwise by you or unless a shorter period is described in the Privacy Policy.”
> — Nous Portal Terms of Service, https://portal.nousresearch.com/terms; last update November 10, 2026; read 22 December 2026.

**Sub-processors**
> “You authorize Nous Research to engage its third-party service providers as sub-processors. Nous Research will identify its current sub-processors on request.”
> — Nous Portal Terms of Service, https://portal.nousresearch.com/terms; last update November 10, 2026; read 22 December 2026.

**Governing law**
> “These Terms of Service shall be governed by and construed in accordance with the laws of the State of California, without reference to any conflict of law principles.”
> — Nous Portal Terms of Service, https://portal.nousresearch.com/terms; last update November 10, 2026; read 22 December 2026.

Place where data is stored: not addressed in: Terms of Service, Privacy Policy.

## I. Registration or approval
Technical registration (client id): not addressed in: Terms of Service, Hermes Agent pages on Nous Portal and the Subscription Proxy.
Prior written consent:
> “You or your Users may not, without Nous Research's prior express written consent (e-mail, fax, Skype, etc.):”
> — Nous Portal Terms of Service, https://portal.nousresearch.com/terms; last update November 10, 2026; read 22 December 2026.

The three uses that follow are quoted in C, E and here:
> “use the Nous Research Services or any part or element thereof in a scope, with means or for purposes other than those for which their functionality was created;”
> — Nous Portal Terms of Service, https://portal.nousresearch.com/terms; last update November 10, 2026; read 22 December 2026.

> “You may not, without Nous Research's prior written consent, access the Nous Research Services (i) if you are a competitor of Nous Research, or (ii) to monitor the availability, performance or functionality of the Nous Research Services.”
> — Nous Portal Terms of Service, https://portal.nousresearch.com/terms; last update November 10, 2026; read 22 December 2026.


## J. Enforcement
> “Nous Research may, in its sole discretion, elect to suspend or terminate access to, or use of the Nous Research Services to anyone who violates these Terms.”
> — Nous Portal Terms of Service, https://portal.nousresearch.com/terms; last update November 10, 2026; read 22 December 2026.

> “Nous Research may set and change limits on use of the Nous Research Services and may throttle, suspend or restrict access to the Nous Research Services or any Account immediately and without prior notice where Nous Research reasonably believes that (i) the use threatens the security, integrity, availability or performance of the Nous Research Services or a Third-Party Service, (ii) an Account has been compromised, or was created or is being used in violation of Section 10, or (iii) suspension is required by law, a Third-Party Service provider, or Third-Party Terms. Nous Research will use reasonable efforts to notify you and to restore access once the cause is resolved.”
> — Nous Portal Terms of Service, https://portal.nousresearch.com/terms; last update November 10, 2026; read 22 December 2026.

> “by either party in case of breach of these Terms by the other party, if the breach has not been cured within 30 days of receipt of a notice from the non-breaching party; or”
> — Nous Portal Terms of Service, https://portal.nousresearch.com/terms; last update November 10, 2026; read 22 December 2026.

Notice of changes:
> “Such amended Terms will automatically be effective upon the earlier of (i) your continued use of the Nous Research Services, or (ii) 30 days from posting of such modified Terms on or through the Platform.”
> — Nous Portal Terms of Service, https://portal.nousresearch.com/terms; last update November 10, 2026; read 22 December 2026.


## K. Openings
**Free tier**
> “Trying Hermes on free models”
> — Nous Portal overview and plans, https://portal.nousresearch.com/; no effective date shown; read 22 December 2026.

> “Free models only”
> — Nous Portal overview and plans, https://portal.nousresearch.com/; no effective date shown; read 22 December 2026.

These are the Free plan's "Best for" and "Models" entries; its price entry reads:
> “$0, pay as you go”
> — Nous Portal overview and plans, https://portal.nousresearch.com/; no effective date shown; read 22 December 2026.

**Free trial**
> “Free Trials and promotional credits are limited to one per person or entity unless we state otherwise.”
> — Nous Portal Terms of Service, https://portal.nousresearch.com/terms; last update November 10, 2026; read 22 December 2026.

**Referral**
> “We may offer certain referral programs, details of which can be found at portal.nousresearch.com/referrals (the “Referral Program”).”
> — Nous Portal Terms of Service, https://portal.nousresearch.com/terms; last update November 10, 2026; read 22 December 2026.

**Plan-included API credits**
> “API keys always use your credits (pay-as-you-go), not included usage”
> — Nous Portal overview and plans, https://portal.nousresearch.com/; no effective date shown; read 22 December 2026.

**Community**
> “We work in close collaboration with the open-source community, pursuing bleeding-edge research and maintaining a commitment to symbiotic development.”
> — Nous Portal Help and Support, https://portal.nousresearch.com/help; no effective date shown; read 22 December 2026.

Nonprofit, open-source and research programmes offering credits: not addressed in: Terms of Service, overview page, Help and Support page.

## L. Documents not read, and why
- Acceptable-use page address tried (portal.nousresearch.com/acceptable-use), subscription page (/manage-subscription) and referral page (/referrals): the site returned an automated-access checkpoint (HTTP 429); reading stopped there.
- API documentation (portal.nousresearch.com/api-docs): page loads with no documentation text without scripts.
- nousresearch.com and hermes-agent.nousresearch.com: blocked by this session's network settings. The Hermes Agent documentation was read from the provider's own GitHub repository.
- "Guidelines" that the Terms refer to: no separate document found.
- Read in full: Terms of Service, Privacy Policy, overview page, Help page, Subscription Proxy, Run Hermes Agent with Nous Portal, most of Nous Portal integration page (to Troubleshooting).
