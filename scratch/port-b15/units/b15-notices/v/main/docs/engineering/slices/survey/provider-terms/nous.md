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

- API Docs, undated page, https://portal.nousresearch.com/api-docs
- The provider's main site links the same terms: https://nousresearch.com/terms and https://nousresearch.com/privacy forward to the Portal documents listed here.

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

**API key (API Docs)**
> “The standard method of authenticating with the API is via API keys. Register an account on https://portal.nousresearch.com. Add API credits or activate a subscription, then generate an API key. Set the API key as a bearer token in the Authorization header in your requests.”
> — Nous Research Inference API: API Docs, https://portal.nousresearch.com/api-docs; undated page; read 22 December 2026.

**Payment without an account**
> “The API supports payment via the x402 protocol using Solana USDC. This enables: More anonymous usage: No account registration or API key required. Pay-per-request: No need to pre-purchase credits; pay only for what you use.”
> — Nous Research Inference API: API Docs, https://portal.nousresearch.com/api-docs; undated page; read 22 December 2026.

**every account (Hermes Agent sign-in)**

> “In the sign-in's last days the reported deadline is that one-year limit. Against a Portal that does not report it, Hermes assumes the older rule: 30 days from the moment you approved the sign-in, however often the token refreshes. Either way, during the last seven days `hermes auth status nous` prints the deadline, and a running gateway posts a warning once a day to each home channel of the agent that is about to lose its sign-in. Send `/login` to the bot in a direct message, or run `hermes auth add nous --type oauth` on the host, to approve a new sign-in.”

— Hermes Agent docs: Nous Portal, https://github.com/NousResearch/hermes-agent/blob/main/apps/docs/content/en/integrations/nous-portal.md, undated page, read 22 December 2026.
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

**API**
> “You can use this URL with OpenAI-compatible clients and libraries.”
> — Nous Research Inference API: API Docs, https://portal.nousresearch.com/api-docs; undated page; read 22 December 2026.

**every account (Hermes Agent sign-in)**

> “OAuth needs a browser, but the loopback callback runs on the machine where Hermes is running. For remote hosts, see OAuth over SSH / Remote Hosts — the same patterns work for the Portal as for any other OAuth-based provider (`ssh -L` port forwarding).”

— Hermes Agent docs: Nous Portal, https://github.com/NousResearch/hermes-agent/blob/main/apps/docs/content/en/integrations/nous-portal.md, undated page, read 22 December 2026.

**subscription, through the Subscription Proxy**

> “The proxy attaches the right credentials (refreshing them automatically) so the app never needs a static API key.”

— Hermes Agent docs: Subscription Proxy, https://github.com/NousResearch/hermes-agent/blob/main/apps/docs/content/en/user-guide/features/subscription-proxy.md, undated page, read 22 December 2026.

**subscription, through the Subscription Proxy**

> “By default the proxy binds `127.0.0.1` (localhost only). […] To let other machines on your network use it: ```bash hermes proxy start --host 0.0.0.0 --port 8645 ``` ⚠ **Be aware:** anyone on your network who has the proxy token can now use your Portal subscription, and the token travels in plain HTTP. A wildcard bind skips the `Host` check (any name may reach it), so it refuses every request a web page makes (any `Origin`, or a `Sec-Fetch-Site` other than `none`): browsers cannot use a wildcard-bound proxy. Use a firewall, VPN, or reverse proxy with proper auth if you expose this beyond your trusted network.”

— Hermes Agent docs: Subscription Proxy, https://github.com/NousResearch/hermes-agent/blob/main/apps/docs/content/en/user-guide/features/subscription-proxy.md, undated page, read 22 December 2026.

**every account**

> “You and your Users may use the Nous Research Services and any part or element thereof only in the scope, with the means and for purposes as identified in these Terms and applicable law.”

— Nous Portal Terms of Service, https://portal.nousresearch.com/terms, last update November 10, 2026, read 22 December 2026.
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

**every account**

> “If you have designated Users and granted them Authorization, such Users will be deemed to be authorized to act on behalf of you when using your Account. […] If Nous Research is not certain if a User has been granted Authorization, Nous Research may, in its sole discretion, prevent such User from accessing the Nous Research Services. You are finally responsible and liable for all activity that occurs on or through your Account, whether or not Nous Research suspected that the activity occurred by a User without Authorization.”

— Nous Portal Terms of Service, https://portal.nousresearch.com/terms, last update November 10, 2026, read 22 December 2026.

**every account**

> “Client:a natural or legal person who has accepted these Terms with Nous Research.”

— Nous Portal Terms of Service, https://portal.nousresearch.com/terms, last update November 10, 2026, read 22 December 2026.

**every account**

> “You must be 13 years or older to use the Nous Research Services. If you are between the ages of 13 and 18, you may use the Nous Research Services only with the appropriate permission and under their direct supervision of a parent or legal guardian who is the owner of the Account (as defined below), and that parent or legal guardian is responsible for their and your compliance with these Terms of Service.”

— Nous Portal Terms of Service, https://portal.nousresearch.com/terms, last update November 10, 2026, read 22 December 2026.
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

**API rate limits**
> “API KEY RATE LIMITS Ultra: 1,600 RPM, 16,000,000 TPM Free: 50 RPM, 500,000 TPM Super: 800 RPM, 8,000,000 TPM Plus: 400 RPM, 4,000,000 TPM Default paid users: 180 RPM, 720,000 TPM”
> — Nous Research Inference API: API Docs, https://portal.nousresearch.com/api-docs; undated page; read 22 December 2026.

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

**every account**

> “Content:any data and information available through Nous Research Services or contained within the structure of the System, articles, documents, brochures, presentations, pictures, images, audiovisual works, other informational materials and any comments. […] 12.2 Content Owned by Nous Research. Subject to these Terms and the payment of the applicable service Fee, Nous Research grants you and your Users a non-exclusive, non-transferable, non-sub-licensable license to download a single copy of any part of the Content solely for your personal, non-commercial use if you retain all copyright and proprietary notices that are contained in such part of the Content. […] You shall not copy, distribute or publish any Content or any information obtained or derived therefrom except as permitted on or through the Nous Research Services or as otherwise permitted by applicable law.”

— Nous Portal Terms of Service, https://portal.nousresearch.com/terms, last update November 10, 2026, read 22 December 2026.

**every account**

> “and (ii) Your Data, Nous Research's or any Nous Research Licensee's use of Your Data pursuant to these Terms, and Nous Research's or any Nous Research Licensee's exercise of the license rights set forth in Section 12.3(a), do not and will not: (a) infringe, violate, or misappropriate any third-party right, including any copyright, trademark, patent, trade secret, moral right, privacy right, right of publicity, or any other intellectual property or proprietary right; (b) violate any applicable law or regulation anywhere in the world;”

— Nous Portal Terms of Service, https://portal.nousresearch.com/terms, last update November 10, 2026, read 22 December 2026.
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

**every account**

> “You acknowledge and agree that, as between you and Nous Research, any data, content, inputs, prompts, outputs, results, or other materials submitted to, generated by, or processed through the Nous Research Services, including usage data, metadata or similar (collectively, “Service Data”) may be used by Nous Research and its affiliates, licensees, successors, and assigns to provide, improve, develop, and train the Nous Research Services and related technologies, including artificial intelligence and machine learning models, and to develop and commercialize new products, services, and offerings. Nous Research may make available to third parties aggregated, anonymized, de-identified, or derivative data and models developed in connection with the foregoing, without restriction and without compensation to you.”

— Nous Portal Terms of Service, https://portal.nousresearch.com/terms, last update November 10, 2026, read 22 December 2026.

**every account**

> “Unless specifically permitted, your use of the Nous Research Services does not grant Nous Research the license to use, reproduce, adapt, modify, publish or distribute Your Data created by you or stored in your Account for Nous Research's commercial marketing purposes in a manner that specifically identifies you.”

— Nous Portal Terms of Service, https://portal.nousresearch.com/terms, last update November 10, 2026, read 22 December 2026.

**every account**

> “Those safeguards will include, but will not be limited to, measures for preventing access, use, modification or disclosure of Your Data by Nous Research personnel except (a) to provide the Nous Research Services and prevent or address service or technical problems, (b) as compelled by law in accordance with Section 7.4 (Compelled Disclosure) below, or (c) as you expressly permit in writing, including pursuant to these Terms.”

— Nous Portal Terms of Service, https://portal.nousresearch.com/terms, last update November 10, 2026, read 22 December 2026.

**every account**

> “Nous Research may disclose your confidential information to the extent compelled by law to do so. In such an instance, Nous Research will use commercially reasonable efforts to provide you with prior notice of the compelled disclosure (to the extent legally permitted) and you shall provide reasonable assistance, at your cost, if you wish to contest the disclosure.”

— Nous Portal Terms of Service, https://portal.nousresearch.com/terms, last update November 10, 2026, read 22 December 2026.

**every account**

> “Additionally, we may disclose personal information and Service-related data, including prompts, inputs, outputs, usage data, telemetry, trace data, and related interaction information, but excluding Google user data, with affiliates, business partners, research collaborators, infrastructure providers, analytics providers, model providers, and other third parties for purposes consistent with this Privacy Policy, including to provide, operate, improve, develop, analyze, train, fine-tune, evaluate, secure, and support the Services and related technologies.”

— Nous Portal Privacy Policy, https://portal.nousresearch.com/privacy, last updated November 10, 2026, read 22 December 2026.

**every account**

> “Privacy Mode does not prevent us from collecting, storing, or using operational metadata where needed to provide, route, secure, operate, debug, bill for, or otherwise maintain the Services. Privacy Mode governs Nous’s own storage and use of inference payloads. It does not change how third-party services process information you send to them under that service’s own terms, including through a Third-Party Sign-In Service or a subscription or a connected account provided by such a service, and it does not prevent us from keeping records of actions taken on your connected accounts at your direction where needed to provide, secure and support those features.”

— Nous Portal Privacy Policy, https://portal.nousresearch.com/privacy, last updated November 10, 2026, read 22 December 2026.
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

**API without registration**
> “More anonymous usage: No account registration or API key required.”
> — Nous Research Inference API: API Docs, https://portal.nousresearch.com/api-docs; undated page; read 22 December 2026.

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

**every account**

> “in the event Nous Research believes in its sole discretion Your Data violates applicable laws, rules or regulations or these Terms, Nous Research may (but has no obligation), to remove Your Data at any time with or without notice.”

— Nous Portal Terms of Service, https://portal.nousresearch.com/terms, last update November 10, 2026, read 22 December 2026.

**every account**

> “If Nous Research has reasonable grounds to believe that your or your Users' use of the Nous Research Services, including the Account, may harm any third persons, Nous Research has the right to take adequate measures under its control to prevent, stop and eliminate the harm, where possible, in order to protect those third persons.”

— Nous Portal Terms of Service, https://portal.nousresearch.com/terms, last update November 10, 2026, read 22 December 2026.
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

**Free tier of the API**
> “Free: 50 RPM, 500,000 TPM”
> — Nous Research Inference API: API Docs, https://portal.nousresearch.com/api-docs; undated page; read 22 December 2026.

An item in the list of rate limits by plan.

## L. Documents not read, and why

- Acceptable-use page address tried (portal.nousresearch.com/acceptable-use), subscription page (/manage-subscription) and referral page (/referrals): the site returned an automated-access checkpoint (HTTP 429); reading stopped there.
- https://hermes-agent.nousresearch.com, and https://hermesagent.com (business, cloud and mobile pages, linked from nousresearch.com): blocked by our network settings. The Hermes Agent documentation was read from the provider's own GitHub repository.
- "Guidelines" that the Terms refer to: no separate document found.
- Read in full: Terms of Service, Privacy Policy, overview page, Help page, API Docs, nousresearch.com home page, Subscription Proxy, Run Hermes Agent with Nous Portal, most of Nous Portal integration page (to Troubleshooting).
