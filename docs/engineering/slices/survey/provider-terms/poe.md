# Poe

Kinds of account covered: free account and paid subscription (individual); shared subscription (family, friend or team); API use with a subscription's points; and server bots offered on Poe through its APIs. No enterprise plan was found in the documents read.

## A. Governing documents

- Poe Terms of Service, <https://poe.com/pages/tos>, last updated Nov 16, 2026, read 22 December 2026.
- Poe and Joiner Acceptable Use Policy, <https://poe.com/pages/usage-guidelines>, effective Nov 16, 2026, read 22 December 2026.
- Poe Subscription Plans, <https://poe.com/subscription_plans>, undated page, read 22 December 2026.
- Terms of Sale, <https://poe.com/pages/terms-of-sale>, last updated Mar 19, 2026, read 22 December 2026.
- Poe Privacy Policy, <https://poe.com/pages/privacy>, last updated Dec 10, 2026, read 22 December 2026.
- Poe Privacy Center, <https://poe.com/pages/privacy-center>, dated Apr 30, 2026, read 22 December 2026.
- Poe API Terms, <https://poe.com/api_terms>, last updated October 3, 2023, read 22 December 2026.
- Earnings Terms of Service (Creator Monetization), <https://poe.com/pages/earnings-tos>, dated Aug 21, 2026, read 22 December 2026.
- Poe Creator Platform documentation: External Application Guide, Frequently Asked Questions, Retiring Server Bots, API Overview, <https://creator.poe.com/docs>, undated pages, read 22 December 2026.
- Poe Code README, <https://github.com/poe-platform/poe-code/blob/main/README.md>, no date shown (main branch), read 22 December 2026.
- fastapi_poe README, <https://github.com/poe-platform/fastapi_poe/blob/main/README.md>, no date shown (main branch), read 22 December 2026.

> "The Quora Platform Terms of Service also apply to your use of Poe. If there is a conflict between the Quora Platform Terms of Service and the Poe Terms of Service, the Poe Terms of Service will apply."
> — Poe Terms of Service, <https://poe.com/pages/tos>, last updated Nov 16, 2026, read 22 December 2026.

> "Your access to and use of Poe is also subject to the Poe Privacy Policy, Poe and Joiner Acceptable Use Policy, and other policies we make applicable to particular Poe features. If you make a purchase on Poe, the Terms of Sale also apply."
> — Poe Terms of Service, <https://poe.com/pages/tos>, last updated Nov 16, 2026, read 22 December 2026.

**API use**

> "These Poe API Terms (“API Terms”) set forth the terms and conditions of your use of the Poe APIs (“Earnings Program”). By using the Poe APIs, you consent to these API Terms."
> — Poe API Terms, <https://poe.com/api_terms>, last updated October 3, 2023, read 22 December 2026.

> "In the event of a conflict between the API Terms and the Poe Terms of Service, these API Terms shall control."
> — Poe API Terms, <https://poe.com/api_terms>, last updated October 3, 2023, read 22 December 2026.

> "Your creation and use of bots, games or experiences powered by AI Models and developers is subject to their policies."
> — Poe and Joiner Acceptable Use Policy, §7, <https://poe.com/pages/usage-guidelines>, effective Nov 16, 2026, read 22 December 2026.

Covers which documents apply and which prevails; the policies of each model supplier apply as well.

**Paid services**

> "In the event of any conflict between the Terms of Service and these Terms of Sale, these Terms of Sale will govern with respect to your use of a Purchase or Subscription."
> — Terms of Sale, <https://poe.com/pages/terms-of-sale>, last updated Mar 19, 2026, read 22 December 2026.

**API use**

> “As used in these Terms, “API” means any application programming interface made available by Poe and any related data provided through the API.”

— Poe API Terms, https://poe.com/api_terms, last updated October 3, 2023, read 22 December 2026.
## B. Credential

**Free account, subscription and shared subscription**

> "You are responsible for maintaining the confidentiality and security of your account credentials and for activity occurring through your account. You may not share your password or permit another person to access your account in violation of these Terms."
> — Poe Terms of Service, §3.2, <https://poe.com/pages/tos>, last updated Nov 16, 2026, read 22 December 2026.

> "You can log into your Poe account using third party applications"
> — Poe Privacy Policy, <https://poe.com/pages/privacy>, last updated Dec 10, 2026, read 22 December 2026.

Covers account credentials.

**API use**

> "Poe Code uses your [Poe API key](https://poe.com/api) for authentication. On first run, you'll be prompted to log in via your browser (OAuth)."
> — Poe Code README, <https://github.com/poe-platform/poe-code/blob/main/README.md>, no date shown (main branch), read 22 December 2026.

> "Credentials are stored locally in `~/.poe-code/`. Use `poe-code auth status` to check your login state."
> — Poe Code README, <https://github.com/poe-platform/poe-code/blob/main/README.md>, no date shown (main branch), read 22 December 2026.

> "will maintain the confidentiality of any developer credentials or API keys we issue to you."
> — Poe API Terms, §3, <https://poe.com/api_terms>, last updated October 3, 2023, read 22 December 2026.

> "You will use any developer credentials we assign to you solely with Your Bot and the applicable APIs (and will not permit or enable any other bot to use them)"
> — Poe API Terms, §3, <https://poe.com/api_terms>, last updated October 3, 2023, read 22 December 2026.

Covers the API key, a browser sign-in, storage on the user's machine and confidentiality. The key's life, renewal, and whether it shows the kind of account: not addressed in the documents listed in A.

**Server bots**

> "the access key is configured in the bot settings page."
> — fastapi_poe README, <https://github.com/poe-platform/fastapi_poe/blob/main/README.md>, no date shown (main branch), read 22 December 2026.

Covers a separate key by which a bot's server checks that a request came from Poe.

**API use (documentation)**

> "All Poe API keys are associated with a user account. As a creator, you can use your own API key, meaning points will be charged to your own Poe account, or you can ask users of your product to provide their Poe API key, meaning points will be charged to their Poe account, or use Sign in with Poe to obtain a key on their behalf via OAuth."
> — Poe Creator Platform: External Application Guide, <https://creator.poe.com/docs/external-applications/external-application-guide>, undated page, read 22 December 2026.

> "Your API key provides access to your Poe account and point balance. Never share it publicly, commit it to version control, or expose it in client-side code."
> — Poe API: Overview, <https://creator.poe.com/api-reference/overview>, undated page, read 22 December 2026.

> "Store in environment variables, not in code Use different keys for development and production Rotate keys periodically Revoke compromised keys immediately from poe.com/api/keys"
> — Poe API: Overview, <https://creator.poe.com/api-reference/overview>, undated page, read 22 December 2026.

**Subscription**

> "You will maintain adequate security measures for your account and may not share your Quora account password with someone else to allow them to access the Purchase or Subscription."
> — Terms of Sale, <https://poe.com/pages/terms-of-sale>, last updated Mar 19, 2026, read 22 December 2026.

Covers whose account a key belongs to, where it may be kept, rotation by the user, and the password.

## C. Use through other software

**Subscription, by API key**

> "with your Poe subscription—**no need to handle multiple providers/accounts.** Poe Code routes everything through the [Poe API](https://poe.com/api) ."
> — Poe Code README, <https://github.com/poe-platform/poe-code/blob/main/README.md>, no date shown (main branch), read 22 December 2026.

> "Configure an agent once and use its normal CLI or desktop app, or spawn one-off prompts through Poe."
> — Poe Code README, <https://github.com/poe-platform/poe-code/blob/main/README.md>, no date shown (main branch), read 22 December 2026.

> "Utilities are especially useful for scripting and CI/CD."
> — Poe Code README, <https://github.com/poe-platform/poe-code/blob/main/README.md>, no date shown (main branch), read 22 December 2026.

The first quotation is the end of a sentence that begins "Power your favorite coding agents". It covers outside agents used on a subscription, and scripts.

**All accounts**

> "use Poe in an automated manner except as expressly permitted by us, including by exceeding rate limits or using unauthorized bots, scripts, scraping, web harvesting, or data extraction;"
> — Poe Terms of Service, §3.5, <https://poe.com/pages/tos>, last updated Nov 16, 2026, read 22 December 2026.

This is an item in a list opened by "You agree not to use Poe … to:".

**API use**

> "we grant you a limited, non-exclusive non-transferable, non-sublicensable, revocable license to access the APIs and Documentation solely as needed to develop, integrate, and operate Your Bot on the Poe platform. We reserve all rights not expressly granted and you may only access APIs and Documentation as stated herein."
> — Poe API Terms, §4, <https://poe.com/api_terms>, last updated October 3, 2023, read 22 December 2026.

> "use the Bot Query API and any data received through it solely in connection with Your Bot on Poe."
> — Poe API Terms, §4, <https://poe.com/api_terms>, last updated October 3, 2023, read 22 December 2026.

> "(a) use the APIs other than permitted by these Terms, the Documentation or our policies,"
> — Poe API Terms, §4, <https://poe.com/api_terms>, last updated October 3, 2023, read 22 December 2026.

The last is an item in a list opened by "You will not (nor permit or enable others to):". These cover what the APIs may be used for.

**Server bots**

> "If you connect a bot, game or experience using Poe APIs or participate in a creator monetization program, separate terms may also apply."
> — Poe Terms of Service, §4.2, <https://poe.com/pages/tos>, last updated Nov 16, 2026, read 22 December 2026.

> "Use the publicly accessible url to integrate your bot with [Poe](https://poe.com/create_bot?server=1)"
> — fastapi_poe README, <https://github.com/poe-platform/fastapi_poe/blob/main/README.md>, no date shown (main branch), read 22 December 2026.

Covers a bot that runs on its maker's own server.

**API use (documentation)**

> "External applications exist outside the Poe client UI. They connect to Poe via a Poe user's API key, and use the Poe API to query Poe bots and models on behalf of that user, spending the user's points in the process."
> — Poe Creator Platform: External Application Guide, <https://creator.poe.com/docs/external-applications/external-application-guide>, undated page, read 22 December 2026.

> "Examples of possible external applications: Browser toolbars Shell scripts Alternative chat interfaces Specialized client applications like IDEs"
> — Poe Creator Platform: External Application Guide, <https://creator.poe.com/docs/external-applications/external-application-guide>, undated page, read 22 December 2026.

> "To call paid models (models with a points cost greater than 0) via the API, the API key owner must have an active Poe subscription or add-on points. Free users do not have access to paid models through the API."
> — Poe Creator Platform: External Application Guide, <https://creator.poe.com/docs/external-applications/external-application-guide>, undated page, read 22 December 2026.

Covers outside software that calls Poe with a user's key.

**Server bots**

> "You can no longer create new bots of these types. Your existing bots will keep working until January 10, 2027. After that, they’ll be removed from Poe."
> — Poe Creator Platform: Retiring Server Bots, API Bots, Script Bots, and Canvas Apps, <https://creator.poe.com/docs/resources/server-api-script-bots-and-canvas-apps-retirement>, undated page, read 22 December 2026.

> "You can still create prompt bots and call supported models through the Poe API."
> — Poe Creator Platform: Retiring Server Bots, API Bots, Script Bots, and Canvas Apps, <https://creator.poe.com/docs/resources/server-api-script-bots-and-canvas-apps-retirement>, undated page, read 22 December 2026.

Covers the retirement of server bots, API bots, script bots and canvas apps.

**API use**

> “3. Do you have an API that I can query without having to make a bot or use the Poe UI? See External Application Guide.”

— Poe Creator Platform: Frequently Asked Questions, https://creator.poe.com/docs/resources/frequently-asked-questions, undated page, read 22 December 2026.

**API use**

> “You can access them through the Poe API, build your own applications, and create and share bots with millions of users.”

— Poe Creator Platform documentation: welcome page, https://creator.poe.com/docs, undated page, read 22 December 2026.

**API use**

> “In creating Your Bot for Poe, you must adhere to our Developer Documentation and any other documentation we make available (“Documentation”). 2. Policies You must adhere to our policies, including our Usage Guidelines, and any applicable law or regulation at all times.”

— Poe API Terms, https://poe.com/api_terms, last updated October 3, 2023, read 22 December 2026.

**API use**

> “This API makes the API key owner's entire point balance available to any bot that is queried, so you may want to be careful about calling bots that are not your own or are not marked as official.”

— Poe Creator Platform: External Application Guide, https://creator.poe.com/docs/external-applications/external-application-guide, undated page, read 22 December 2026.
## D. Who may use it

**All accounts**

> "Use of Poe by anyone under 13 years of age is prohibited. You represent that you are at least the age of majority in the jurisdiction where you live or, if you are not, your parent or legal guardian must consent to these Terms"
> — Poe Terms of Service, §2, <https://poe.com/pages/tos>, last updated Nov 16, 2026, read 22 December 2026.

> "we grant you a personal, limited, revocable, non-exclusive, non-transferable, and non-sublicensable right to access and use Poe"
> — Poe Terms of Service, §3.1, <https://poe.com/pages/tos>, last updated Nov 16, 2026, read 22 December 2026.

> "In these Terms, "you" refers both to you as an individual and to any entity you represent."
> — Poe Terms of Service, <https://poe.com/pages/tos>, last updated Nov 16, 2026, read 22 December 2026.

**Shared subscription**

> "Some subscriptions may be eligible to support a shared family, friend, or team account (a "shared subscription"). The shared subscription will enable a subscriber to invite a limited number of registered Poe account holders (each a “group member”) to use the subscriber’s points. These Terms apply to each group member’s use of Poe."
> — Poe Terms of Service, §3.4, <https://poe.com/pages/tos>, last updated Nov 16, 2026, read 22 December 2026.

> "Each group member’s point usage is unlimited (i.e. once a group member is added they can individually use up to 100% of the subscriber’s points)."
> — Terms of Sale, §1, <https://poe.com/pages/terms-of-sale>, last updated Mar 19, 2026, read 22 December 2026.

> "Group members must be registered Poe account holders"
> — Terms of Sale, §1, <https://poe.com/pages/terms-of-sale>, last updated Mar 19, 2026, read 22 December 2026.

Covers age, entities, a personal right, and sharing in a group whose members each have an account. The word "volunteer": not addressed in the Terms of Service or Terms of Sale.

**Shared subscription (Terms of Sale, read in full)**

> "A shared subscription enables subscribers to invite a limited number of group members to use their points, subject to Quora’s Terms of Service. Each group member’s point usage is unlimited (i.e. once a group member is added they can individually use up to 100% of the subscriber’s points). Group members must be registered Poe account holders and won’t be eligible to purchase additional points through the subscriber’s account if the subscriber’s points run out. Only the subscriber will be able to purchase additional points. The subscriber will have access to group members’ aggregate usage behavior and may remove a group member at any time."
> — Terms of Sale, <https://poe.com/pages/terms-of-sale>, last updated Mar 19, 2026, read 22 December 2026.

**External applications: end users**

> "As a creator, you can use your own API key, meaning points will be charged to your own Poe account, or you can ask users of your product to provide their Poe API key, meaning points will be charged to their Poe account, or use Sign in with Poe to obtain a key on their behalf via OAuth."
> — Poe Creator Platform: External Application Guide, <https://creator.poe.com/docs/external-applications/external-application-guide>, undated page, read 22 December 2026.

**all accounts**

> “If you are accepting these Terms on behalf of someone else or an entity, you confirm that you have the legal authority to bind that person or entity to these Terms.”

— Poe Terms of Service, https://poe.com/pages/tos, last updated Nov 16, 2026, read 22 December 2026.
## E. Serving others

**All accounts**

> "You may not transfer, sell, purchase, barter, or trade your subscription or attempt or offer to do so."
> — Terms of Sale, §1, <https://poe.com/pages/terms-of-sale>, last updated Mar 19, 2026, read 22 December 2026.

> "Except as permitted by the Terms of Service and Participating Creators, you may not sell, rent, sub-license, or lend Purchases or Subscriptions."
> — Terms of Sale, §1, <https://poe.com/pages/terms-of-sale>, last updated Mar 19, 2026, read 22 December 2026.

> "use Poe or content made available through Poe to develop a product, application or service that competes with Poe or an underlying technology, except as expressly permitted by us;"
> — Poe Terms of Service, §3.5, <https://poe.com/pages/tos>, last updated Nov 16, 2026, read 22 December 2026.

> "Making Your Creations available for others to use and interact with; and"
> — Poe Terms of Service, §4.5, <https://poe.com/pages/tos>, last updated Nov 16, 2026, read 22 December 2026.

The third is an item in the list opened by "You agree not to use Poe … to:"; the fourth is one of the purposes for which the user licenses creations to Poe.

**API use**

> "modify, create derivative works, copy, reproduce, redistribute, rent, lease, sell, syndicate or otherwise provide access to the APIs;"
> — Poe API Terms, §4, <https://poe.com/api_terms>, last updated October 3, 2023, read 22 December 2026.

> "We may use Your Content and Your Bots to provide and improve Poe, including:"
> — Poe API Terms, §4, <https://poe.com/api_terms>, last updated October 3, 2023, read 22 December 2026.

> "Making available Your Bots for others to use and interact with within Poe"
> — Poe API Terms, §4, <https://poe.com/api_terms>, last updated October 3, 2023, read 22 December 2026.

The first is an item in the list opened by "You will not (nor permit or enable others to):". These cover resale, access for others, and bots offered to other people inside Poe.

**External applications**

> "As a creator, you can use your own API key, meaning points will be charged to your own Poe account, or you can ask users of your product to provide their Poe API key, meaning points will be charged to their Poe account, or use Sign in with Poe to obtain a key on their behalf via OAuth."
> — Poe Creator Platform: External Application Guide, <https://creator.poe.com/docs/external-applications/external-application-guide>, undated page, read 22 December 2026.

> "Yes, you are welcome to monetize your bot through alternative means which include, but are not limited to, placing ads in your content or asking users to visit your website to make donations or payments."
> — Poe Creator Platform: Frequently Asked Questions, <https://creator.poe.com/docs/resources/frequently-asked-questions>, undated page, read 22 December 2026.

The answer to the question “Can I monetize my external application or bot through alternative means not supported by the platform?”

**Subscription**

> "Subscriptions and Purchases have no monetary value (for example, they are not a cash account or equivalent) and are purchases of only a limited, non-exclusive, revocable, non-assignable, and non-transferable right to access and use the Quora Platform in accordance with these Terms of Service."
> — Terms of Sale, <https://poe.com/pages/terms-of-sale>, last updated Mar 19, 2026, read 22 December 2026.

**all accounts**

> “You agree not to use Poe, including any bot, game, experience, Joiner feature, or communication feature, to: violate the rights of another person or entity or any applicable law; violate these Terms, the Poe and Joiner Acceptable Use Policy, or any other policy or third-party provider terms applicable to your use of a particular feature;”

— Poe Terms of Service, https://poe.com/pages/tos, last updated Nov 16, 2026, read 22 December 2026.
## F. Automation

**All accounts**

> "use Poe in an automated manner except as expressly permitted by us, including by exceeding rate limits or using unauthorized bots, scripts, scraping, web harvesting, or data extraction;"
> — Poe Terms of Service, §3.5, <https://poe.com/pages/tos>, last updated Nov 16, 2026, read 22 December 2026.

> "manipulate a game, ranking, matchmaking process, result, or other interactive feature through cheating, collusion, unauthorized automation, exploitation of bugs, or other conduct prohibited by the Poe and Joiner Acceptable Use Policy."
> — Poe Terms of Service, §3.5, <https://poe.com/pages/tos>, last updated Nov 16, 2026, read 22 December 2026.

**Subscription, by API key**

> "Utilities are especially useful for scripting and CI/CD."
> — Poe Code README, <https://github.com/poe-platform/poe-code/blob/main/README.md>, no date shown (main branch), read 22 December 2026.

**API use**

> "exceed any API rate, call, or other usage limits we set in our sole discretion (including as set forth in the Documentation) or that we believe constitutes excessive or abusive usage."
> — Poe API Terms, §4, <https://poe.com/api_terms>, last updated October 3, 2023, read 22 December 2026.

> "Requests are rate-limited to 500 requests per minute per user."
> — Poe Creator Platform: External Application Guide, <https://creator.poe.com/docs/external-applications/external-application-guide>, undated page, read 22 December 2026.

> "Browser toolbars Shell scripts Alternative chat interfaces Specialized client applications like IDEs"
> — Poe Creator Platform: External Application Guide, <https://creator.poe.com/docs/external-applications/external-application-guide>, undated page, read 22 December 2026.

Covers automated use, scripts and rate limits. The documents listed in A do not state in one place which automated uses are "expressly permitted"; the External Application Guide lists the examples quoted here.

**all accounts**

> “Do not hack, probe, reverse engineer, disable, damage, overload, disrupt, or circumvent security, access controls, rate limits, technical restrictions, or other protective measures for Poe, Joiner, an AI Model, a bot, game or experience, or another user’s account or device, except to the extent such restriction is prohibited by applicable law.”

— Poe and Joiner Acceptable Use Policy, https://poe.com/pages/usage-guidelines, effective Nov 16, 2026, read 22 December 2026.

**all accounts**

> “Do not cheat, collude to manipulate outcomes, exploit bugs, manipulate ratings or matchmaking, use keyword stuffing or excessive usage that compromises the quality and relevance of content, or use unauthorized automation or other methods to gain an unfair advantage.”

— Poe and Joiner Acceptable Use Policy, https://poe.com/pages/usage-guidelines, effective Nov 16, 2026, read 22 December 2026.
## G. Output and subject matter

**All accounts**

> "As between you and Quora, you retain ownership of Your Content and Your Creations, subject to the rights and licenses granted in these Terms and any rights of third parties in underlying materials, tools, models, or outputs."
> — Poe Terms of Service, §4.3, <https://poe.com/pages/tos>, last updated Nov 16, 2026, read 22 December 2026.

Covers ownership of output.

> "You may use Poe for a variety of purposes, including learning, writing, translation, programming, entertainment, communication, and play."
> — Poe Terms of Service, §1, <https://poe.com/pages/tos>, last updated Nov 16, 2026, read 22 December 2026.

Covers purposes.

> "Do not harass, bully, threaten, intimidate, stalk, or abuse another person, or encourage others to do so."
> — Poe and Joiner Acceptable Use Policy, §1, <https://poe.com/pages/usage-guidelines>, effective Nov 16, 2026, read 22 December 2026.

> "Do not share, solicit, or expose another person’s private or sensitive information without authorization, including contact information, precise location, financial information, account credentials, or other information that could facilitate harassment, fraud, or physical harm."
> — Poe and Joiner Acceptable Use Policy, §3, <https://poe.com/pages/usage-guidelines>, effective Nov 16, 2026, read 22 December 2026.

> "Do not dox another person or threaten to disclose private information."
> — Poe and Joiner Acceptable Use Policy, §3, <https://poe.com/pages/usage-guidelines>, effective Nov 16, 2026, read 22 December 2026.

> "Do not impersonate another person or organization, falsely claim an affiliation or status, or use deceptive account information in a way that is likely to mislead or harm others."
> — Poe and Joiner Acceptable Use Policy, §3, <https://poe.com/pages/usage-guidelines>, effective Nov 16, 2026, read 22 December 2026.

> "Do not post or share content that infringes or misappropriates another person’s intellectual-property, privacy, publicity, or other legal rights."
> — Poe and Joiner Acceptable Use Policy, §7, <https://poe.com/pages/usage-guidelines>, effective Nov 16, 2026, read 22 December 2026.

Covers real people, private information and impersonation.

> "Do not use Poe for phishing, scams, fraud, spam, unsolicited commercial or political promotions or advertisements, or deceptive solicitations."
> — Poe and Joiner Acceptable Use Policy, §5, <https://poe.com/pages/usage-guidelines>, effective Nov 16, 2026, read 22 December 2026.

Covers political promotion that is unsolicited.

> "Do not use bots, games or experiences on Poe to make or assist with decisions that could lead to illegal discrimination, such as determinations about eligibility for housing, financial loans, or employment."
> — Poe and Joiner Acceptable Use Policy, §7, <https://poe.com/pages/usage-guidelines>, effective Nov 16, 2026, read 22 December 2026.

> "AI Models may have additional usage policies, such as restrictions on generating adult content or use of such models to provide professional medical, legal or financial advice to others."
> — Poe and Joiner Acceptable Use Policy, §7, <https://poe.com/pages/usage-guidelines>, effective Nov 16, 2026, read 22 December 2026.

Covers decisions that affect people and legal advice.

> "misrepresent AI-generated content as human-generated where doing so would be deceptive, or impersonate another person or entity in a misleading or harmful manner; or"
> — Poe Terms of Service, §3.5, <https://poe.com/pages/tos>, last updated Nov 16, 2026, read 22 December 2026.

> "AI-generated content may be inaccurate, incomplete, misleading, or out of date, and you should independently verify information or advice before relying on it;"
> — Poe Terms of Service, §3.3, <https://poe.com/pages/tos>, last updated Nov 16, 2026, read 22 December 2026.

Covers disclosure of AI output and its accuracy.

Public officials, public records, journalism, research, public-interest work, advocacy apart from the line on political promotions, lobbying, surveillance and biometrics: not addressed in the Terms of Service or Acceptable Use Policy.

**all accounts**

> “Do not misrepresent AI-generated content as human generated content, impersonate a human, conceal the automated nature of the interaction, or otherwise use Poe in a manner that deceives a user into believing they are communicating with a natural person.”

— Poe and Joiner Acceptable Use Policy, https://poe.com/pages/usage-guidelines, effective Nov 16, 2026, read 22 December 2026.

**all accounts**

> “You are responsible for Your Creations, including their content, code, functionality, instructions, game mechanics, communications features, data practices, and compliance with these Terms, our policies, applicable third-party terms, and applicable law. You represent that you have all rights and permissions necessary to make Your Creations available through Poe.”

— Poe Terms of Service, https://poe.com/pages/tos, last updated Nov 16, 2026, read 22 December 2026.
## H. Data

**All accounts**

> "Our third party AI model providers and third party developers may receive details about your interactions with bots and apps on Poe (including the contents of your chats and photos or documents you upload) to provide and generally improve their services, which they may process in their legitimate business interests, or based on the settings in your Poe account."
> — Poe Privacy Policy, <https://poe.com/pages/privacy>, last updated Dec 10, 2026, read 22 December 2026.

> "Developers that create bots and apps on Poe using APIs may view and store your chats on their servers to train their models."
> — Poe Privacy Policy, <https://poe.com/pages/privacy>, last updated Dec 10, 2026, read 22 December 2026.

> "Providing prompts and other inputs to third-party AI Models to generate responses and in some cases to enable LLM training;"
> — Poe Terms of Service, §4.5, <https://poe.com/pages/tos>, last updated Nov 16, 2026, read 22 December 2026.

> "In most cases, no. Only third-party developer bots and apps are permitted to use your chats to train their models. You can check the bot’s or app’s privacy shield icon to find out what type of bot or app it is."
> — Poe Privacy Center, <https://poe.com/pages/privacy-center>, dated Apr 30, 2026, read 22 December 2026.

> "Your interactions with the bot or app will not be used by AI model providers for training purposes."
> — Poe Privacy Center, <https://poe.com/pages/privacy-center>, dated Apr 30, 2026, read 22 December 2026.

> "Your interactions with the bot or app may be used for training purposes."
> — Poe Privacy Center, <https://poe.com/pages/privacy-center>, dated Apr 30, 2026, read 22 December 2026.

The last two describe a fully shaded and a half shaded privacy shield, in that order. These cover training.

> "The personal data associated with your Poe account (e.g. name and email) is not sent to our AI model providers"
> — Poe Privacy Center, <https://poe.com/pages/privacy-center>, dated Apr 30, 2026, read 22 December 2026.

> "Your chats and personal data associated with your account are deleted from Poe’s systems and will not be used for any other purpose."
> — Poe Privacy Center, <https://poe.com/pages/privacy-center>, dated Apr 30, 2026, read 22 December 2026.

> "Each provider sets their own retention schedule"
> — Poe Privacy Center, <https://poe.com/pages/privacy-center>, dated Apr 30, 2026, read 22 December 2026.

> "Poe may use automated systems, human review, or both to detect, investigate, prevent, and address spam, abuse, fraud, security threats, safety issues, violations of these Terms or our policies, and unlawful activity."
> — Poe Terms of Service, §4.6, <https://poe.com/pages/tos>, last updated Nov 16, 2026, read 22 December 2026.

> "Poe is controlled and operated from the United States."
> — Poe Terms of Service, §10.2, <https://poe.com/pages/tos>, last updated Nov 16, 2026, read 22 December 2026.

> "These Terms are governed by California law, excluding and without regard to its conflict-of-laws rules."
> — Poe Terms of Service, §9.11, <https://poe.com/pages/tos>, last updated Nov 16, 2026, read 22 December 2026.

Covers identity, deletion on request, retention by suppliers, human review, location and governing law; section 9 of the Terms of Service adds arbitration for users in the United States and Canada, with an opt-out within thirty days.

**Shared subscription**

> "By joining a shared subscription, you agree that the subscription holder may receive information about your aggregate point usage in that group account."
> — Poe Terms of Service, §3.4, <https://poe.com/pages/tos>, last updated Nov 16, 2026, read 22 December 2026.

Covers what the subscriber sees.

**Server bots**

> "We will not (i) use any content provided by Your Bot to train a large language model, or (ii) provide any content provided by Your Bot to a third-party service unless we have a contractual agreement in place with such service restricting their use of such content."
> — Poe API Terms, §4, <https://poe.com/api_terms>, last updated October 3, 2023, read 22 December 2026.

Covers content that a maker's bot supplies. A zero-retention offer and a sub-processor list: not addressed in the documents listed in A.

**API and bots (documentation)**

> "No, we will not use the responses from your bot to train LLMs, nor will we provide your bot's responses to any third party unless we have an agreement in place to prevent the use of responses for this purpose."
> — Poe Creator Platform: Frequently Asked Questions, <https://creator.poe.com/docs/resources/frequently-asked-questions>, undated page, read 22 December 2026.

**all accounts**

> “By submitting, posting, displaying, transmitting, creating, or making available Your Content or Your Creations on or through Poe, you grant Quora and its affiliates a worldwide, non-exclusive, royalty-free, fully paid-up, transferable, sublicensable license to host, store, use, reproduce, process, adapt, modify, create derivative works from, publish, transmit, display, distribute, translate, communicate, and otherwise make available Your Content and Your Creations as reasonably necessary to operate, provide, secure, moderate, improve, develop, and promote Poe and to exercise our rights and obligations under these Terms and the Poe Privacy Policy.”

— Poe Terms of Service, https://poe.com/pages/tos, last updated Nov 16, 2026, read 22 December 2026.

**all accounts**

> “We may preserve or disclose Your Content, Your Creations, and related information where required by law or where we reasonably believe preservation or disclosure is necessary to comply with legal process; enforce these Terms or our policies; respond to claims; detect or address fraud, security, or technical issues; or protect the rights, property, or safety of Poe, our users, or others.”

— Poe Terms of Service, https://poe.com/pages/tos, last updated Nov 16, 2026, read 22 December 2026.

**all accounts**

> “Official Poe bots and user-created prompt bots using Open AI, Anthropic, Google, and Meta’s AI models do not train on your chats and cannot access your chats for anything other than to produce the requested LLM response Third-party developer bots and apps can use your chats to train their AI models – even then, they don’t have access to the personal data associated with your Poe account unless you interact with other users in a group chat.”

— Poe Privacy Center, https://poe.com/pages/privacy-center, dated Apr 30, 2026, read 22 December 2026.

**all accounts**

> “Your interactions with bots and apps are only visible to you and the model provider, unless you share them, interact with other users in group chats, use Poe’s memory feature, or interact with half shield bots or apps (see below), in which case the developers who created those bots or apps may be able to see them. Your interactions with bots and apps are aggregated or anonymized before they are shared with AI model providers or developers, unless you interact with other users in group chats, in which case AI model providers and developers may receive limited personally identifiable information to help the model distinguish between users.”

— Poe Privacy Center, https://poe.com/pages/privacy-center, dated Apr 30, 2026, read 22 December 2026.

**all accounts**

> “If you use Poe’s Memory feature, Poe will remember helpful details from your interactions with bots or apps powered by model providers and share that Memory with other model providers you interact with on Poe. Although we take steps to help keep your identity private, any personal data you include in your chats with the bots or apps is shared with the AI model providers and may be shared with developers (remember, please use caution and avoid sharing sensitive information, such as your credit card number, with the bots and apps).”

— Poe Privacy Center, https://poe.com/pages/privacy-center, dated Apr 30, 2026, read 22 December 2026.

**API use**

> “To the extent any user data you receive through the APIs contains personal data, you will: (a) comply with all applicable data protection laws and only use such personal data in accordance with the Poe Privacy Policy, (b) promptly delete the personal data when requested by a user (or by us on behalf of a user or their authorized agent) or as required by law,(c) implement strong technical and organizational security measures to protect such personal data from unauthorized use, access, or disclosure, (d) notify us within 48 hours in the event of a data breach that involves Poe user personal data and take appropriate steps to mitigate, and (e) not sell user personal data. You and Poe will operate as independent data controllers.”

— Poe API Terms, https://poe.com/api_terms, last updated October 3, 2023, read 22 December 2026.
## I. Registration or approval

> "use Poe in an automated manner except as expressly permitted by us"
> — Poe Terms of Service, §3.5, <https://poe.com/pages/tos>, last updated Nov 16, 2026, read 22 December 2026.

> "We reserve the right to review Your Bot and use of our APIs to ensure quality, improve the APIs and verify your compliance with these Terms. You agree to respond promptly to our requests to verify and audit your compliance with these Terms."
> — Poe API Terms, §6, <https://poe.com/api_terms>, last updated October 3, 2023, read 22 December 2026.

> "You may not represent that Quora sponsors, endorses, certifies, or guarantees Your Creation unless Quora has expressly authorized you to do so."
> — Poe Terms of Service, §4.2, <https://poe.com/pages/tos>, last updated Nov 16, 2026, read 22 December 2026.

Covers permission for automated use, review of bots, and statements of endorsement. A client id for outside software: not addressed in the documents listed in A.

**API use (documentation)**

> "External applications can appear on Poe’s leaderboard by setting two optional headers when making API requests."
> — Poe Creator Platform: External Application Guide, <https://creator.poe.com/docs/external-applications/external-application-guide>, undated page, read 22 December 2026.

> "Please contact us if you would like a higher limit or want to request any other changes to support your external application."
> — Poe Creator Platform: External Application Guide, <https://creator.poe.com/docs/external-applications/external-application-guide>, undated page, read 22 December 2026.

Covers optional headers that name an outside application, and requests for a higher limit.

## J. Enforcement

**All accounts**

> "We may suspend, restrict, or terminate your access to Poe, a particular feature, Your Content, or Your Creations at any time if we determine that you violated these Terms or an applicable policy or third-party requirement; we must do so to comply with law; your use creates risk or harm to Quora, Poe, our users, or others; your account has been inactive for an extended period as described in our then-current account practices; or for another reason in our discretion. Where appropriate, we may provide notice before termination."
> — Poe Terms of Service, §6, <https://poe.com/pages/tos>, last updated Nov 16, 2026, read 22 December 2026.

> "We may take action at our discretion, including warnings, content removal, feature restrictions, bot, or game removal, temporary suspension, or permanent termination."
> — Poe and Joiner Acceptable Use Policy, §9, <https://poe.com/pages/usage-guidelines>, effective Nov 16, 2026, read 22 December 2026.

**API use and server bots**

> "We may remove Your Bot from Poe or suspend access to the APIs at any time for any reason."
> — Poe API Terms, §6, <https://poe.com/api_terms>, last updated October 3, 2023, read 22 December 2026.

> "You or we may terminate these Terms at any time by providing the other party with 30 days prior written notice of termination."
> — Poe API Terms, §8, <https://poe.com/api_terms>, last updated October 3, 2023, read 22 December 2026.

> "We may also terminate these Terms or suspend access to the APIs immediately if you breach these Terms or our policies."
> — Poe API Terms, §8, <https://poe.com/api_terms>, last updated October 3, 2023, read 22 December 2026.

> "We may change these Terms from time to time, with or without prior notice to you."
> — Poe API Terms, §11, <https://poe.com/api_terms>, last updated October 3, 2023, read 22 December 2026.

Covers suspension, removal, termination, notice and changes.

**Subscription**

> "Quora may terminate your Subscription for non-payment of Subscription fees or violating these Subscriber Terms or Terms of Service, including the Acceptable Use Policy. If Quora terminates your Subscription, your cancellation will be effective immediately, and you will not be able to access Subscription Content."
> — Terms of Sale, <https://poe.com/pages/terms-of-sale>, last updated Mar 19, 2026, read 22 December 2026.

> "if we amend material terms to these Terms of Sale, we will notify you via the email address provided by you in your account to give you an opportunity to review any material changes to these terms before they go into effect."
> — Terms of Sale, <https://poe.com/pages/terms-of-sale>, last updated Mar 19, 2026, read 22 December 2026.

**Creator Monetization Program**

> "Quora may terminate your participation in the Creator Monetization Program (a) if you violate these Monetization Terms or the Terms of Service, including any of our policies, (b) if we, in our sole discretion, determine that there is fraudulent activity or any inauthentic engagement or coordinated activity with Your Bot related to your earnings under the Creator Monetization Program, (c) if you or Your Bot become involved in a situation which could create legal or reputational harm to us, Poe, our partners or our users, or (d) without cause for any reason. Quora will use reasonable efforts to notify you if any of these circumstances should occur."
> — Earnings Terms of Service, <https://poe.com/pages/earnings-tos>, last updated Aug 21, 2026, read 22 December 2026.

## K. Openings

> "beyond what is offered for the free version of the Poe service."
> — Terms of Sale, §1, <https://poe.com/pages/terms-of-sale>, last updated Mar 19, 2026, read 22 December 2026.

> "From time to time, Quora may offer free trial Subscriptions for a specified period (“Free Trials”)."
> — Terms of Sale, <https://poe.com/pages/terms-of-sale>, last updated Mar 19, 2026, read 22 December 2026.

> "The Poe Creator Monetization Program is a program where bot creators can earn revenue from Poe."
> — Earnings Terms of Service (Creator Monetization), <https://poe.com/pages/earnings-tos>, dated Aug 21, 2026, read 22 December 2026.

> "Power your favorite coding agents […] with your Poe subscription"
> — Poe Code README, <https://github.com/poe-platform/poe-code/blob/main/README.md>, no date shown (main branch), read 22 December 2026.

Covers a free version, trials, payment to makers of bots, and API use included in a subscription's points. Nonprofit, open-source and research programmes: not addressed in the documents listed in A.

**Included in a subscription**

> "Poe: a subscription to Poe provides you certain benefits, including increased messaging capacity, unlocking longer context lengths, and access to additional models beyond what is offered for the free version of the Poe service. Subscribers receive compute points or “points” on a periodic basis (depending on their subscription type). Those points may then be used to communicate with bots on Poe."
> — Terms of Sale, <https://poe.com/pages/terms-of-sale>, last updated Mar 19, 2026, read 22 December 2026.

> "Free users do not have access to paid models through the API."
> — Poe Creator Platform: External Application Guide, <https://creator.poe.com/docs/external-applications/external-application-guide>, undated page, read 22 December 2026.

**Free trials**

> "If we offer you a Free Trial, specific terms will be provided at signup or any promotional materials. Unless you cancel your Subscription prior to its end, we will begin charging your payment method after the Free Trial for the applicable monthly or annual recurring Subscription fees selected by you as described in Section 2.1 above."
> — Terms of Sale, <https://poe.com/pages/terms-of-sale>, last updated Mar 19, 2026, read 22 December 2026.

> "Limit one Free Trial per person."
> — Terms of Sale, <https://poe.com/pages/terms-of-sale>, last updated Mar 19, 2026, read 22 December 2026.

**Creator Monetization Program: conditions**

> "Be the age of legal majority in your country of residence and reside in one of the countries eligible to participate in the Creator Monetization Program. Currently the Creator Monetization Program is open to residents of the countries listed here."
> — Earnings Terms of Service, <https://poe.com/pages/earnings-tos>, last updated Aug 21, 2026, read 22 December 2026.

> "If your bots earn money, they’ll keep earning until January 10, 2027. Earnings end when the bots are removed."
> — Poe Creator Platform: Retiring Server Bots, API Bots, Script Bots, and Canvas Apps, <https://creator.poe.com/docs/resources/server-api-script-bots-and-canvas-apps-retirement>, undated page, read 22 December 2026.

**Plans page**

> "10 thousand points/day $49.99/year ($4.17/month) Get started 660 thousand points/month $199.99/year ($16.67/month) Get started 1.65 million points/month $499.99/year ($41.67/month) Get started 3.3 million points/month $999.99/year ($83.33/month) Get started 8.25 million points/month $2,499.99/year ($208.33/month)"
> — Poe Subscription Plans, <https://poe.com/subscription_plans>, undated page, read 22 December 2026.

Covers the points and the yearly prices of each plan.

## L. Documents not read, and why

- Read in full in this pass: Terms of Sale, Earnings Terms of Service, External Application Guide, Frequently Asked Questions, Retiring Server Bots, API Overview, Subscription Plans. Read in part: the two READMEs (beginnings and word search).
- Poe API reference pages other than the overview, and the guides for server bots (being retired): not opened.
- Quora Platform Terms of Service and Quora Privacy Policy (https://www.quora.com/about/tos, https://www.quora.com/about/privacy): the site refuses automated reading (HTTP 403); reading stopped there.
- poe.com/api (API keys and plans): opened; the text received held only the footer.
- Poe help centre (https://help.poe.com): the site refuses automated reading (HTTP 403); reading stopped there.
- Policies of each model supplier: not opened; they belong to other providers.
