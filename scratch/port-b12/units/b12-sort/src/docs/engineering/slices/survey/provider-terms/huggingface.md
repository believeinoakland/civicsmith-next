# Hugging Face (PRO, Team, Enterprise, Inference Providers)

Kinds of account covered: free account and PRO (individual); Team; Enterprise; and API use through Inference Providers, which any of these accounts may make with a Hugging Face token.

## A. Governing documents

- Hugging Face Terms of Service, <https://huggingface.co/terms-of-service>, effective September 15, 2022, read 22 December 2026.
- Hugging Face Content Policy, <https://huggingface.co/content-policy>, effective April 10, 2025, read 22 December 2026.
- Hugging Face Code of Conduct, <https://huggingface.co/code-of-conduct>, effective June 10, 2025, read 22 December 2026.
- Hugging Face DMCA Policy, <https://huggingface.co/dmca-policy>, effective December 16, 2026, read 22 December 2026.
- Docs, Hub security, <https://huggingface.co/docs/hub/security>, undated page, read 22 December 2026.
- Hugging Face Privacy Policy, <https://huggingface.co/privacy>, effective March 28, 2023, read 22 December 2026.
- Hugging Face pricing, <https://huggingface.co/pricing>, no effective date shown, read 22 December 2026.
- Docs, Inference Providers, <https://huggingface.co/docs/inference-providers/index>, no date shown, read 22 December 2026.
- Docs, Inference Providers pricing and billing, <https://huggingface.co/docs/inference-providers/pricing>, no date shown, read 22 December 2026.
- Docs, Inference Providers security, <https://huggingface.co/docs/inference-providers/security>, no date shown, read 22 December 2026.
- Docs, Inference Providers integrations, <https://huggingface.co/docs/inference-providers/integrations/index>, no date shown, read 22 December 2026.
- Docs, User access tokens, <https://huggingface.co/docs/hub/security-tokens>, no date shown, read 22 December 2026.
- Docs, Sign in with HF (OAuth), <https://huggingface.co/docs/hub/oauth>, no date shown, read 22 December 2026.
- Docs, Hub rate limits, <https://huggingface.co/docs/hub/rate-limits>, no date shown, read 22 December 2026.
- Docs, Billing, <https://huggingface.co/docs/hub/billing>, no date shown, read 22 December 2026.
- Docs, Academia Hub, <https://huggingface.co/docs/hub/academia-hub>, no date shown, read 22 December 2026.
- Docs, Spaces GPU upgrades, <https://huggingface.co/docs/hub/spaces-gpus>, no date shown, read 22 December 2026.
- Docs, Storage limits, <https://huggingface.co/docs/hub/storage-limits>, no date shown, read 22 December 2026.

> "Whenever you want to use or purchase the Services that we provide at https://huggingface.co and related sites (the "Website"), these Terms of Service, together with our Supplemental Terms, notices and policies available at https://huggingface.co, and/or any other binding document that we provide and/or that you sign (the “Terms” or the “Agreement”) will apply to you."
> — Hugging Face Terms of Service, <https://huggingface.co/terms-of-service>, effective September 15, 2022, read 22 December 2026.

> "(i) the applicable Order Form if any; (ii) the applicable Scope of Work if any; (iii) any other binding document signed between us; (iv) the Supplemental Terms; (v) these Terms of Service; (vi) all other documents or policies incorporated by reference in the Agreement."
> — Hugging Face Terms of Service, Order of Precedence, <https://huggingface.co/terms-of-service>, effective September 15, 2022, read 22 December 2026.

Covers all accounts, and the order in which documents rank.

> "For more information on how your data is handled, please refer to the Data Security Policies of each provider."
> — Docs, Inference Providers security, <https://huggingface.co/docs/inference-providers/security>, no date shown, read 22 December 2026.

Covers Inference Providers: outside companies run the models and have policies of their own.

## B. Credential

**All accounts**

> "User Access Tokens are the preferred way to authenticate an application or notebook to Hugging Face services."
> — Docs, User access tokens, <https://huggingface.co/docs/hub/security-tokens>, no date shown, read 22 December 2026.

> "`fine-grained`: tokens with this role can be used to provide fine-grained access to specific resources, such as a specific model or models in a specific organization."
> — Docs, User access tokens, <https://huggingface.co/docs/hub/security-tokens>, no date shown, read 22 December 2026.

> "Access tokens that haven't been used for a year expire automatically, to limit the risk of forgotten tokens. Each use of a token resets this one-year countdown."
> — Docs, User access tokens, <https://huggingface.co/docs/hub/security-tokens>, no date shown, read 22 December 2026.

> "We also recommend using only fine-grained tokens for production usage. The impact, if leaked, will be reduced, and they can be shared among your organization without impacting your account."
> — Docs, User access tokens, <https://huggingface.co/docs/hub/security-tokens>, no date shown, read 22 December 2026.

> "Try not to leak your token! Though you can always rotate it, anyone will be able to read or write your private repos in the meantime"
> — Docs, User access tokens, <https://huggingface.co/docs/hub/security-tokens>, no date shown, read 22 December 2026.

> "You may not disclose your password to any third party, and you are solely responsible for any action taken with your Account."
> — Hugging Face Terms of Service, Your Account, <https://huggingface.co/terms-of-service>, effective September 15, 2022, read 22 December 2026.

Covers the token, its life, renewal by the user, sharing inside an organization, and the password. Whether the token shows the kind of account: not addressed in the User access tokens page.

> "Device code flow lets users authorize an app on one device (e.g. a CLI) by entering a short code on another device (e.g. a phone or browser)."
> — Docs, Sign in with HF (OAuth), <https://huggingface.co/docs/hub/oauth>, no date shown, read 22 December 2026.

Covers a token made by a sign-in.

**Team and Enterprise**

> "Token Exchange allows organizations to programmatically issue access tokens for their members without requiring interactive user consent."
> — Docs, Sign in with HF (OAuth), <https://huggingface.co/docs/hub/oauth>, no date shown, read 22 December 2026.

> "Centralized token control and approvals"
> — Hugging Face pricing, <https://huggingface.co/pricing>, no effective date shown, read 22 December 2026.

Covers an organization's control of tokens.

**all accounts**

> “We recommend you create one access token per app or usage. For instance, you could have a separate token for: A local machine. A Colab notebook. An awesome custom inference server. This way, you can invalidate one token without impacting your other usages.”

— Docs, User access tokens, https://huggingface.co/docs/hub/security-tokens, undated page, read 22 December 2026.

**all accounts**

> “For example, if your production application needs read access to a gated model, a member of your organization can request access to the model and then create a fine-grained token with read access to that model. This token can then be used in your production application without giving it access to all your private models.”

— Docs, User access tokens, https://huggingface.co/docs/hub/security-tokens, undated page, read 22 December 2026.
## C. Use through other software

**All accounts, Inference Providers**

> "Bring your own HF token and run state-of-the-art open models across dozens of providers, without changing your workflow."
> — Docs, Inference Providers integrations, <https://huggingface.co/docs/inference-providers/integrations/index>, no date shown, read 22 December 2026.

> "Using a coding agent? Point it at Inference Providers to run [the latest open models available](https://huggingface.co/models?inference_provider=all) with a single Hugging Face token."
> — Docs, Inference Providers, <https://huggingface.co/docs/inference-providers/index>, no date shown, read 22 December 2026.

> "**Production-Ready Performance**: Built for enterprise workloads with the reliability your applications demand."
> — Docs, Inference Providers, <https://huggingface.co/docs/inference-providers/index>, no date shown, read 22 December 2026.

> "`inference-api`: Make inference requests to [Inference Providers](https://huggingface.co/docs/inference-providers/index) on behalf of the user."
> — Docs, Sign in with HF (OAuth), <https://huggingface.co/docs/hub/oauth>, no date shown, read 22 December 2026.

> "This will allow users to sign in to your website or app using their HF account"
> — Docs, Sign in with HF (OAuth), <https://huggingface.co/docs/hub/oauth>, no date shown, read 22 December 2026.

Covers outside agents, the customer's own applications in production, and apps that act for a signed-in user.

> "Using unauthorized bot APIs or remote management tools."
> — Hugging Face Content Policy, <https://huggingface.co/content-policy>, effective April 10, 2025, read 22 December 2026.

> "Using tools like Cloudflare Tunnel, TOR, proxies, VNC, Chrome Remote Server, etc., to bypass restrictions."
> — Hugging Face Content Policy, <https://huggingface.co/content-policy>, effective April 10, 2025, read 22 December 2026.

These are items under "Abuse or interference with Hugging Face services, including:" in the Restricted Content list of the Content Policy.

**all accounts, Inference Providers**

> “"Inference Providers" refers to hosted services available on https://huggingface.co that let you, individuals, companies or organizations, run inference via application programming interface on machine learning models publicly or privately hosted on Hugging Face's model hub.”

— Hugging Face Terms of Service, https://huggingface.co/terms-of-service, effective September 15, 2022, read 22 December 2026.

**all accounts, Inference Providers**

> “This section demonstrates how to perform chat completions using DeepSeek V4.1 Flash, showcasing the different ways you can integrate Inference Providers into your applications.”

— Docs, Inference Providers, https://huggingface.co/docs/inference-providers/index, undated page, read 22 December 2026.

**all accounts, Inference Providers**

> “This endpoint can also be requested through direct HTTP access, making it suitable for integration with various HTTP clients and applications that need to interact with the chat completion service directly.”

— Docs, Inference Providers, https://huggingface.co/docs/inference-providers/index, undated page, read 22 December 2026.

**all accounts**

> “You can use the HF OAuth / OpenID connect flow to create a “Sign in with HF” flow in any website or App.”

— Docs, Sign in with HF (OAuth), https://huggingface.co/docs/hub/oauth, undated page, read 22 December 2026.
## D. Who may use it

**All accounts**

> "In order to create an Account for yourself or for your Organization on our Website, you must be a natural person of at least age 13, or a legal entity duly registered."
> — Hugging Face Terms of Service, Your Account, <https://huggingface.co/terms-of-service>, effective September 15, 2022, read 22 December 2026.

> ""Organization" refers to a workspace representing a legal entity and/or several Users. A User can be part of multiple organizations."
> — Hugging Face Terms of Service, Definitions, <https://huggingface.co/terms-of-service>, effective September 15, 2022, read 22 December 2026.

> "for any other action or omission that results from your use of the Services (including our Content or other user's Content), or the use by a person or an entity that you have authorized under your Account."
> — Hugging Face Terms of Service, Your Content, <https://huggingface.co/terms-of-service>, effective September 15, 2022, read 22 December 2026.

Covers age, legal entities, a group of several users as one organization, and persons authorized under an account; the last is the end of a sentence that makes the user solely responsible.

**Team and Enterprise**

> "For Team or Enterprise organizations, credits are shared among all members."
> — Docs, Inference Providers pricing and billing, <https://huggingface.co/docs/inference-providers/pricing>, no date shown, read 22 December 2026.

> "Each user still uses their own User Access Token but the requests are billed to your organization."
> — Docs, Inference Providers pricing and billing, <https://huggingface.co/docs/inference-providers/pricing>, no date shown, read 22 December 2026.

> "Upon renewal, the number of seats in your subscription will be updated to match the number of members of your organization."
> — Docs, Billing, <https://huggingface.co/docs/hub/billing>, no date shown, read 22 December 2026.

Covers several people in one organization, each with a token.

End users of an application: the OAuth and Inference Providers passages quoted in C speak to them. Volunteers: not addressed in the Terms of Service or the documentation pages listed in A.

**all accounts, opened for an organization**

> “If you decide to create an Account for your Organization, you represent that you have the authority to act on behalf of your Organization and bind your Organization to these Terms.”

— Hugging Face Terms of Service, https://huggingface.co/terms-of-service, effective September 15, 2022, read 22 December 2026.

**all accounts**

> “In this regard, you agree to indemnify, defend and hold harmless us and Related Parties from all claims, liability, and expenses, including attorney's fees, arising out or in connection with your use of (or inability to use) the Services, including but not limited to your violation of these Terms, applicable law or regulation, any Content or data posted or used by you, or any other party's use of any Service with your credentials,”

— Hugging Face Terms of Service, https://huggingface.co/terms-of-service, effective September 15, 2022, read 22 December 2026.
## E. Serving others

> "This is particularly useful for building internal tools, automation pipelines, and enterprise integrations that need to access Hugging Face resources on behalf of organization members."
> — Docs, Sign in with HF (OAuth), <https://huggingface.co/docs/hub/oauth>, no date shown, read 22 December 2026.

> "on behalf of the user."
> — Docs, Sign in with HF (OAuth), <https://huggingface.co/docs/hub/oauth>, no date shown, read 22 December 2026.

> "You may not alter, reproduce, republish, license any of our proprietary materials, unless we expressly give you a written permission to do so."
> — Hugging Face Terms of Service, Intellectual Property, <https://huggingface.co/terms-of-service>, effective September 15, 2022, read 22 December 2026.

> "Reference to "purchases" and/or "sales" mean a limited right to access and use a Service (not a transfer or any ownership right, title, or interest) in accordance with these Terms."
> — Hugging Face Terms of Service, Definitions, <https://huggingface.co/terms-of-service>, effective September 15, 2022, read 22 December 2026.

Covers acting for members and for signed-in users, and the provider's own materials. Resale and proxying of Inference Providers, and offering it to third parties: not addressed in the Terms of Service or the Inference Providers pages listed in A in other words than those quoted here and in C.

**organizations with Token Exchange**

> “Build internal platforms: Create dashboards or portals that access Hugging Face resources on behalf of your team members, without requiring each user to manually authenticate. […] Your backend service authenticates with this OAuth app using client credentials. Your service requests an access token for a specific organization member (identified by email). Hugging Face verifies the user is a member of your organization and issues a scoped token.”

— Docs, Sign in with HF (OAuth), https://huggingface.co/docs/hub/oauth, undated page, read 22 December 2026.
## F. Automation

> "If you only need access from a CI/CD workflow (GitHub Actions, GitLab CI, CircleCI, …), you can avoid storing an access token as a CI secret entirely."
> — Docs, User access tokens, <https://huggingface.co/docs/hub/security-tokens>, no date shown, read 22 December 2026.

> "To protect our platform's integrity and ensure availability to as many AI community members as possible, we enforce rate limits on all requests made to the Hugging Face Hub."
> — Docs, Hub rate limits, <https://huggingface.co/docs/hub/rate-limits>, no date shown, read 22 December 2026.

> "Using unauthorized bot APIs or remote management tools."
> — Hugging Face Content Policy, <https://huggingface.co/content-policy>, effective April 10, 2025, read 22 December 2026.

> "Spam (e.g., advertising products/services, excessive bulk activity, or disrupting user experience)."
> — Hugging Face Content Policy, <https://huggingface.co/content-policy>, effective April 10, 2025, read 22 December 2026.

Covers pipelines, rate limits, and automated activity on the platform, for all accounts. A limit on unattended inference requests: not addressed in the Terms of Service or the Inference Providers pages listed in A.

**all accounts**

> “If you, your organization, or your application need higher rate limits, we encourage you to upgrade your account to PRO, Team, or Enterprise.”

— Docs, Hub rate limits, https://huggingface.co/docs/hub/rate-limits, undated page, read 22 December 2026.
## G. Output and subject matter

All kinds of account.

> "You own the Content you create! We will not sell your Content, nor will we use it in any other way as permitted under these Terms."
> — Hugging Face Terms of Service, Your Content, <https://huggingface.co/terms-of-service>, effective September 15, 2022, read 22 December 2026.

> ""Content" refers to any material posted, displayed, or accessed on our Website or Hub, including but not limited to code, data, text, graphics, images, applications, or software you, we, or any third party provide or make available."
> — Hugging Face Terms of Service, Definitions, <https://huggingface.co/terms-of-service>, effective September 15, 2022, read 22 December 2026.

Covers ownership of content and what the word means.

> "Your Content must not be misleading or unlawful, and must not violate any of these Terms, applicable law and regulation, or infringe or misappropriate any rights of any person or entity."
> — Hugging Face Terms of Service, Your Content, <https://huggingface.co/terms-of-service>, effective September 15, 2022, read 22 December 2026.

> "Unlawful, defamatory, fraudulent, or intentionally deceptive Content (e.g., disinformation, phishing, scams, inauthentic behavior)."
> — Hugging Face Content Policy, <https://huggingface.co/content-policy>, effective April 10, 2025, read 22 December 2026.

> "Content that violates the privacy of a third party, including but not limited to publishing others' private information, such as a physical or email address, without their explicit permission."
> — Hugging Face Content Policy, <https://huggingface.co/content-policy>, effective April 10, 2025, read 22 December 2026.

> "Content involving harassment, bullying, or demeaning behavior."
> — Hugging Face Content Policy, <https://huggingface.co/content-policy>, effective April 10, 2025, read 22 December 2026.

> "Content that performs illegal or unlicensed professional practices (medical, legal, financial, etc.)."
> — Hugging Face Content Policy, <https://huggingface.co/content-policy>, effective April 10, 2025, read 22 December 2026.

The last four are items in the Restricted Content list. They cover statements about people, privacy, harassment and legal practice.

> "Trolling, insulting or derogatory comments, and personal or political attacks;"
> — Hugging Face Code of Conduct, <https://huggingface.co/code-of-conduct>, effective June 10, 2025, read 22 December 2026.

This is an item in the Code of Conduct's examples of behaviour that is not acceptable in the community; it covers political attacks.

> "While the categories of Restricted Content above provide a clear framework, we may also moderate other types of Content in response to evolving challenges posed by advancements in Machine Learning."
> — Hugging Face Content Policy, <https://huggingface.co/content-policy>, effective April 10, 2025, read 22 December 2026.

Covers content outside the listed categories.

Public officials, public records, journalism, research as a subject, public-interest work, lobbying, decisions that affect people, surveillance and biometrics: not addressed in the Terms of Service or Content Policy. Models served through Inference Providers carry licences of their own, which are not quoted here.

## H. Data

**All accounts, Inference Providers**

> "Hugging Face does not store any user data for training purposes. We do not store the request body or response when routing requests through Hugging Face. Logs are kept for debugging purposes for up to 30 days, but no user data or tokens are stored."
> — Docs, Inference Providers security, <https://huggingface.co/docs/inference-providers/security>, no date shown, read 22 December 2026.

> "External providers are responsible for their own security measures, so please refer to their respective security policies for more details."
> — Docs, Inference Providers security, <https://huggingface.co/docs/inference-providers/security>, no date shown, read 22 December 2026.

Covers training, retention, and outside companies that run the models. The Inference Providers page also says that routing is powered by an outside routing service, which it names.

**All accounts**

> "The Company and its servers are located in the United States."
> — Hugging Face Privacy Policy, §6, <https://huggingface.co/privacy>, effective March 28, 2023, read 22 December 2026.

> "We retain your Information for as long as necessary to deliver the Services, to comply with any applicable legal requirements, to maintain security and prevent incidents and, in general, to pursue our legitimate interests."
> — Hugging Face Privacy Policy, <https://huggingface.co/privacy>, effective March 28, 2023, read 22 December 2026.

> "In addition and subject to our Privacy Policy, we may aggregate, anonymize, or otherwise learn from data relating to your use of the Services, and use the foregoing to improve those Services."
> — Hugging Face Terms of Service, Intellectual Property, <https://huggingface.co/terms-of-service>, effective September 15, 2022, read 22 December 2026.

> "If you decide to set your Repository private, we will use reasonable and appropriate measures designed to keep your Content confidential, and protected from any unauthorized access or disclosure. However, we may access or share your private information pursuant to the terms set forth in our Privacy Policy."
> — Hugging Face Terms of Service, Your Content, <https://huggingface.co/terms-of-service>, effective September 15, 2022, read 22 December 2026.

> "The following list respects the format Subprocessor | Description of Subprocessing | Location of Subprocessing."
> — Hugging Face Privacy Policy, <https://huggingface.co/privacy>, effective March 28, 2023, read 22 December 2026.

> "These Terms and all matters regarding their interpretation and/or enforcement are governed by the Law of the State of New York, excluding its choice of law rules."
> — Hugging Face Terms of Service, Governing law, <https://huggingface.co/terms-of-service>, effective September 15, 2022, read 22 December 2026.

Covers location, retention, use of usage data, private content, a published sub-processor list and governing law.

**Team and Enterprise**

> "Data location control with Storage Regions"
> — Hugging Face pricing, <https://huggingface.co/pricing>, no effective date shown, read 22 December 2026.

> "Team & Enterprise organization administrators can also set a spending limit and disable a set of Inference Providers from the organization's settings."
> — Docs, Inference Providers pricing and billing, <https://huggingface.co/docs/inference-providers/pricing>, no date shown, read 22 December 2026.

Covers storage location and which outside companies an organization's requests may reach. A zero-retention offer as such: not addressed in the pages listed in A.

**All accounts: sharing, access and sub-processors (Privacy Policy, read in full)**

> "The Company also reserves the right to access this information with your consent, or without your consent only for the purposes of pursuing legitimate interests such as maintaining security on its Services or complying with any legal or regulatory obligations."
> — Hugging Face Privacy Policy, <https://huggingface.co/privacy>, effective March 28, 2023, read 22 December 2026.

> "The Company will not sell, rent or lease your Personal Information except as provided for by this Policy."
> — Hugging Face Privacy Policy, <https://huggingface.co/privacy>, effective March 28, 2023, read 22 December 2026.

> "The Company may occasionally hire other companies to provide limited services on its behalf, such as providing customer support, hosting websites, processing transactions, or performing statistical analysis of its Services. Those companies will be permitted to obtain only the Personal Information they need to deliver the relevant service. They will be required to maintain the confidentiality of the information and are prohibited from using it for any other purpose."
> — Hugging Face Privacy Policy, <https://huggingface.co/privacy>, effective March 28, 2023, read 22 December 2026.

> "We also reserve the right to disclose your information without your consent to comply with any applicable law, regulation, legal process or governmental requests."
> — Hugging Face Privacy Policy, <https://huggingface.co/privacy>, effective March 28, 2023, read 22 December 2026.

> "performing research and analysis aimed at improving the Services, or other products and technologies of the Company; automatically updating the Services; diagnosing or fixing problems with the Services,"
> — Hugging Face Privacy Policy, <https://huggingface.co/privacy>, effective March 28, 2023, read 22 December 2026.

An item in the list of purposes for which the Company may use information from users.

> "Personal Information collected by the Services may be stored and processed in the United States or any other country in which the Company or its affiliates, subsidiaries or agents maintain facilities. By using the Services, you consent to any such transfer of information outside of your country."
> — Hugging Face Privacy Policy, <https://huggingface.co/privacy>, effective March 28, 2023, read 22 December 2026.

> "Discourse | Forum | United States AWS SES | Emails | United States Amazon Web Services, Inc. | Hosting/Infrastructure | United States Metronome | Billing | United States Stripe | Payment | United States MongoDB Atlas | Hosting/Infrastructure | United States Google Cloud Platform | Hosting/Infrastructure | United States/EMEA GitHub | Hosting code | United States OVHCloud | Hosting/Infrastructure | France Slack Technologies | Communication | United States Hugging Face SAS | All of the above | France"
> — Hugging Face Privacy Policy, <https://huggingface.co/privacy>, effective March 28, 2023, read 22 December 2026.

The list of third-party service providers.

**Enterprise: data processing agreement**

> "Hugging Face can also offer Business Associate Addendums or GDPR data processing agreements through an Enterprise Plan."
> — Docs, Hub security, <https://huggingface.co/docs/hub/security>, undated page, read 22 December 2026.

**all accounts**

> “The Company may share User Information and Personal information collected by the Services with businesses that are legally part of the same group as the Company, or that become part of that group in the event of a change of control, merger, acquisition or sale (“Affiliates”).”

— Hugging Face Privacy Policy, https://huggingface.co/privacy, effective March 28, 2023, read 22 December 2026.

**all accounts**

> “In the event of any fraud, security threats or incidents, we reserve the right to disclose your information without your consent for the purposes of ensuring and maintaining security on our Website and for all of our Users, and detecting, preventing, investigating or otherwise addressing fraud or security issues. Similarly, we reserve the right to disclose your information without your consent for the purpose of protecting against harm to the rights, property or safety of the Company, our Users, yourself or the public.”

— Hugging Face Privacy Policy, https://huggingface.co/privacy, effective March 28, 2023, read 22 December 2026.

**all accounts**

> “The Company may use Anonymous Information (as defined below) or disclose it to third party service providers, to provide and improve the Services and other products or technologies of the Company. The Company may disclose Anonymous Information (with or without compensation) to third parties, including advertisers and partners, for purposes including, but not limited to, targeting advertisements. "Anonymous Information" means information which does not enable identification of an individual User, such as aggregated information about use of the Services.”

— Hugging Face Privacy Policy, https://huggingface.co/privacy, effective March 28, 2023, read 22 December 2026.
## I. Registration or approval

> "You can create your application in your [settings](https://huggingface.co/settings/applications/new):"
> — Docs, Sign in with HF (OAuth), <https://huggingface.co/docs/hub/oauth>, no date shown, read 22 December 2026.

> "Public apps authenticate using only the client ID (e.g. in device code or authorization code flows with PKCE)."
> — Docs, Sign in with HF (OAuth), <https://huggingface.co/docs/hub/oauth>, no date shown, read 22 December 2026.

> "Hugging Face supports CIMD aka [Client ID Metadata Documents](https://datatracker.ietf.org/doc/draft-ietf-oauth-client-id-metadata-document/), which allows you to create an oauth app for your website in an automated manner:"
> — Docs, Sign in with HF (OAuth), <https://huggingface.co/docs/hub/oauth>, no date shown, read 22 December 2026.

Covers a client id for apps that sign users in; the user makes the registration in account settings. A token made by the user needs no client id in the User access tokens page.

> "Please contact us if you need any extra scopes."
> — Docs, Sign in with HF (OAuth), <https://huggingface.co/docs/hub/oauth>, no date shown, read 22 December 2026.

Covers permissions beyond those listed. Approval of an app or a use: not addressed in the pages listed in A.

**all accounts**

> “You can create or use OAuth apps without a client secret. This is useful for native apps, CLIs, or other contexts where keeping a secret is impractical. At app creation: When creating a new OAuth app, you can choose to create it without a secret.”

— Docs, Sign in with HF (OAuth), https://huggingface.co/docs/hub/oauth, undated page, read 22 December 2026.

**Team and Enterprise**

> “Organizations on a Team or Enterprise plan can require admin approval before an OAuth app accesses their resources. Until your app is approved, its tokens have no member rights in that organization, and the userinfo and whoami responses list oauth-app-policy in securityRestrictions. Users can request access from the consent screen.”

— Docs, Sign in with HF (OAuth), https://huggingface.co/docs/hub/oauth, undated page, read 22 December 2026.

**Team and Enterprise**

> “When you create a fine-grained token scoped to an organization that requires administrator approval, the token enters a Pending state automatically. This includes tokens scoped to the organization’s repositories or Resource Groups. It cannot access that organization’s resources until an administrator approves it.”

— Docs, User access tokens, https://huggingface.co/docs/hub/security-tokens, undated page, read 22 December 2026.

**organizations with Token Exchange**

> “To use Token Exchange, you need an organization-bound OAuth application with the token-exchange privilege. Contact Hugging Face support to set up an eligible OAuth app for your organization.”

— Docs, Sign in with HF (OAuth), https://huggingface.co/docs/hub/oauth, undated page, read 22 December 2026.
## J. Enforcement

All kinds of account.

> "We may do the same, and we reserve the right to suspend or terminate your access to the Services anytime with or without cause, and at our own discretion, with or without notice."
> — Hugging Face Terms of Service, Termination, <https://huggingface.co/terms-of-service>, effective September 15, 2022, read 22 December 2026.

> "We may remove your Content at any time, at our sole discretion, if we have a concern about your Content."
> — Hugging Face Terms of Service, Your Content, <https://huggingface.co/terms-of-service>, effective September 15, 2022, read 22 December 2026.

> "If you disagree with a moderation decision to disable your Content or suspend or terminate your account, you can send us your complaint at safety@huggingface.co."
> — Hugging Face Content Policy, <https://huggingface.co/content-policy>, effective April 10, 2025, read 22 December 2026.

> "We prioritize collaborative solutions for both ML Artifacts and Community Content that involve the owner of the Repository whenever possible"
> — Hugging Face Content Policy, <https://huggingface.co/content-policy>, effective April 10, 2025, read 22 December 2026.

> "We may change or update the Terms from time to time. Changes will be effective 10 days following posting on the Website."
> — Hugging Face Terms of Service, <https://huggingface.co/terms-of-service>, effective September 15, 2022, read 22 December 2026.

Covers suspension, removal, the route to contest, and changes.

**Code of Conduct**

> "Instances of abusive, harassing, or otherwise unacceptable behavior or content defined in our Content Policy may be reported to the Hugging Face team at safety@huggingface.co or through the dedicated channels. All complaints will be reviewed and investigated promptly and fairly."
> — Hugging Face Code of Conduct, <https://huggingface.co/code-of-conduct>, effective June 10, 2025, read 22 December 2026.

## K. Openings

> "| Free Users | None | - | yes (credits purchase required) |"
> — Docs, Inference Providers pricing and billing, <https://huggingface.co/docs/inference-providers/pricing>, no date shown, read 22 December 2026.

> "| PRO Users | $2.00 | All Hugging Face compute services | yes |"
> — Docs, Inference Providers pricing and billing, <https://huggingface.co/docs/inference-providers/pricing>, no date shown, read 22 December 2026.

> "| Team or Enterprise Organizations | $2.00 per seat | All Hugging Face compute services | yes |"
> — Docs, Inference Providers pricing and billing, <https://huggingface.co/docs/inference-providers/pricing>, no date shown, read 22 December 2026.

These rows are from a table headed "Account Type", "Monthly Credits", "Can be spent on", "Extra usage (pay-as-you-go)".

> "We love helping out those with an innovative Space so please feel free to apply for a community GPU grant and see if yours makes the cut!"
> — Docs, Spaces GPU upgrades, <https://huggingface.co/docs/hub/spaces-gpus>, no date shown, read 22 December 2026.

> "Building something cool as a side project? We also offer community GPU grants."
> — Hugging Face pricing, <https://huggingface.co/pricing>, no effective date shown, read 22 December 2026.

> "Grants for research teams and non-profits"
> — Docs, Storage limits, <https://huggingface.co/docs/hub/storage-limits>, no date shown, read 22 December 2026.

> "In some cases, storage grants may be available for high-impact open-source work where a paid plan genuinely cannot cover the need. These are evaluated on a case-by-case basis and require demonstrated community impact (downloads, citations, community adoption, etc.)."
> — Docs, Storage limits, <https://huggingface.co/docs/hub/storage-limits>, no date shown, read 22 December 2026.

> "We require a minimum of 250 annual seats to enter the program. For smaller groups, we recommend starting with a [Team plan.](https://huggingface.co/docs/hub/enterprise)"
> — Docs, Academia Hub, <https://huggingface.co/docs/hub/academia-hub>, no date shown, read 22 December 2026.

Covers credits included in plans, hardware grants, storage grants under a heading that names non-profits, and a university programme.

> "While several of our compute services have a free tier, users and organizations can pay to access more powerful hardware accelerators."
> — Docs, Billing, <https://huggingface.co/docs/hub/billing>, undated page, read 22 December 2026.

> "If you have a PRO, Team, or Enterprise subscription, the credits included with your subscription are credited every month and count towards the same services. They are applied automatically before any pay-as-you-go usage is billed."
> — Docs, Billing, <https://huggingface.co/docs/hub/billing>, undated page, read 22 December 2026.

> "Yes. Purchased and granted credits have an expiry date, and any unused amount is removed from your balance when they expire."
> — Docs, Billing, <https://huggingface.co/docs/hub/billing>, undated page, read 22 December 2026.

Covers the free tier of compute services, and the use and expiry of included credits.

**academic and research institutions**

> “We recommend that academic and research institutions upgrade to Team, Enterprise, or Academia Hub for guaranteed storage limits.”

— Docs, Storage limits, https://huggingface.co/docs/hub/storage-limits, undated page, read 22 December 2026.
## L. Documents not read, and why

- Read in full in this pass: Privacy Policy, Code of Conduct, Hub security page.
- Read in part: DMCA Policy (guide to a takedown notice), Billing (all but the last answers), OAuth, Rate limits, Spaces GPU upgrades and Storage limits pages (beginnings and word search).
- Supplemental Terms, linked from the Terms of Service at https://cdn-media.huggingface.co/landing/assets/Supplemental+Terms.pdf: cdn-media.huggingface.co is blocked by our network settings.
- Terms and data policies of each outside company behind Inference Providers: not opened; they belong to other providers.
- Data Processing Addendum: no public copy found; the Hub security page says it is offered through an Enterprise plan.
- Setup guides for each outside agent: not opened.
