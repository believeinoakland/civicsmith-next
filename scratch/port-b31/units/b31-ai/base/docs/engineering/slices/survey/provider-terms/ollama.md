# Ollama (cloud plans; local server)

Kinds of account covered: individual cloud account (Pay as you go, Pro, Max); Team; Enterprise; API use of any of these; and the local server, which runs open models on the user's own hardware without an account.

## A. Governing documents

- Ollama Terms of Service, <https://ollama.com/terms>, last updated August 2026, read 22 December 2026.
- Ollama Privacy Policy, <https://ollama.com/privacy>, last updated March 2026, read 22 December 2026.
- Ollama pricing, <https://ollama.com/pricing>, no effective date shown, read 22 December 2026.
- Ollama licence (MIT), <https://github.com/ollama/ollama/blob/main/LICENSE>, no date shown (main branch), read 22 December 2026.
- Docs, Authentication, <https://docs.ollama.com/api/authentication>, no date shown, read 22 December 2026.
- Docs, Creating an API key, <https://docs.ollama.com/cloud/api>, no date shown, read 22 December 2026.
- Docs, Cloud, <https://docs.ollama.com/cloud>, no date shown, read 22 December 2026.
- Docs, Cloud FAQ, <https://docs.ollama.com/cloud/faq>, no date shown, read 22 December 2026.
- Docs, Usage, <https://docs.ollama.com/cloud/usage>, no date shown, read 22 December 2026.
- Docs, Teams, <https://docs.ollama.com/teams>, no date shown, read 22 December 2026.
- Docs, Team API keys, <https://docs.ollama.com/teams/api-keys>, no date shown, read 22 December 2026.
- Docs, Members and roles, <https://docs.ollama.com/teams/members>, no date shown, read 22 December 2026.
- Docs, Local FAQ, <https://docs.ollama.com/faq>, no date shown, read 22 December 2026.
- Docs index, <https://docs.ollama.com/llms.txt>, no date shown, read 22 December 2026.

> "These Terms of Service (“Terms”) govern your access to and use of the services provided by Ollama Inc. (“Ollama,” “we,” “us,” or “our”), including our website, software, APIs, and related services (the “Service”). By accessing or using the Service, you agree to be bound by these Terms and our Privacy Policy, which is incorporated into these Terms by reference."
> — Ollama Terms of Service, §1, <https://ollama.com/terms>, last updated August 2026, read 22 December 2026.

Covers all accounts, and names the software among the services.

> "Permission is hereby granted, free of charge, to any person obtaining a copy of this software and associated documentation files (the "Software"), to deal in the Software without restriction, including without limitation the rights to use, copy, modify, merge, publish, distribute, sublicense, and/or sell copies of the Software"
> — Ollama licence (MIT), <https://github.com/ollama/ollama/blob/main/LICENSE>, no date shown (main branch), read 22 December 2026.

Covers the source of the local server. Each model that is downloaded has its own licence, which is not addressed in these documents.

## B. Credential

**Local server**

> "The local API at `http://localhost:11434` does not require authentication."
> — Docs, Authentication, <https://docs.ollama.com/api/authentication>, no date shown, read 22 December 2026.

**Cloud, individual**

> "API keys do not expire. Revoke a key in [API keys settings](https://ollama.com/settings/keys)."
> — Docs, Authentication, <https://docs.ollama.com/api/authentication>, no date shown, read 22 December 2026.

> "Keep API keys out of browser code and source control."
> — Docs, Creating an API key, <https://docs.ollama.com/cloud/api>, no date shown, read 22 December 2026.

> "Sign in to run cloud models from the app, CLI, or local API without creating an API key."
> — Docs, Cloud, <https://docs.ollama.com/cloud>, no date shown, read 22 December 2026.

> "Your **Ollama Public Key** identifies a local Ollama installation to ollama.com. It is used when you sign in locally to run cloud models, push models, or pull private models."
> — Docs, Cloud FAQ, <https://docs.ollama.com/cloud/faq>, no date shown, read 22 December 2026.

> "You are responsible for maintaining the confidentiality of your account credentials and for all activities that occur under your account."
> — Ollama Terms of Service, §3, <https://ollama.com/terms>, last updated August 2026, read 22 December 2026.

Covers the API key, the device key made by a sign-in, their life and storage. Whether the key shows the plan: not addressed in the Authentication page or Creating an API key page.

**Team and Enterprise**

> "| **You** | Your tools and scripts | We revoke the key |"
> — Docs, Team API keys, <https://docs.ollama.com/teams/api-keys>, no date shown, read 22 December 2026.

> "| **Team** | Your team's services and applications | The key works until an admin revokes it |"
> — Docs, Team API keys, <https://docs.ollama.com/teams/api-keys>, no date shown, read 22 December 2026.

These rows are from a table headed "Owner", "Use for", "When you leave the team".

> "We recommend regularly rotating API keys as a best security practice."
> — Docs, Team API keys, <https://docs.ollama.com/teams/api-keys>, no date shown, read 22 December 2026.

Covers personal and team-owned keys, and rotation.

**Team and Enterprise**

> “Create API keys from your team account to use the team’s shared balance. […] Team admins and members can create either type. On Enterprise plans, only admins can create team-owned keys.”

— Docs, Team API keys, https://docs.ollama.com/teams/api-keys, undated page, read 22 December 2026.

**Team and Enterprise**

> “In the Ollama app or CLI, sign in and select your team account. The Device keys tab lists connected installations and their owners. Admins can revoke a device key to remove that installation’s access.”

— Docs, Team API keys, https://docs.ollama.com/teams/api-keys, undated page, read 22 December 2026.
## C. Use through other software

**Local server**

> "Ollama runs an HTTP server and can be exposed using a proxy server such as Nginx."
> — Docs, Local FAQ, <https://docs.ollama.com/faq>, no date shown, read 22 December 2026.

> "Ollama binds 127.0.0.1 port 11434 by default. Change the bind address with the `OLLAMA_HOST` environment variable."
> — Docs, Local FAQ, <https://docs.ollama.com/faq>, no date shown, read 22 December 2026.

Covers use by other programs and over a network.

**Cloud, all plans**

> "Create an API key to call cloud models directly through `https://ollama.com/api`. A local Ollama installation is not required."
> — Docs, Creating an API key, <https://docs.ollama.com/cloud/api>, no date shown, read 22 December 2026.

> "If you have Ollama installed, you can [sign in and use a cloud model](https://docs.ollama.com/cloud/models.md) through your local server without creating or sending an API key. Ollama handles authentication and runs inference in the cloud."
> — Docs, Creating an API key, <https://docs.ollama.com/cloud/api>, no date shown, read 22 December 2026.

> "Use automated means to access our services without permission"
> — Ollama Terms of Service, §4, <https://ollama.com/terms>, last updated August 2026, read 22 December 2026.

> "Use our services to develop competing products"
> — Ollama Terms of Service, §4, <https://ollama.com/terms>, last updated August 2026, read 22 December 2026.

The last two are items in a list opened by "You may not:". The documentation index lists setup guides for outside agents and editors, among them n8n, VS Code and JetBrains; those guides were not opened. A rule on use from a server as distinct from the user's own machine: not addressed in the Terms of Service.

**Local server (Local FAQ)**

> "Ollama can be accessed using a range of tunneling apps."
> — Docs, Local FAQ, <https://docs.ollama.com/faq>, undated page, read 22 December 2026.

> "Ollama allows cross-origin requests from `127.0.0.1` and `0.0.0.0` by default. Additional origins can be configured with `OLLAMA_ORIGINS`."
> — Docs, Local FAQ, <https://docs.ollama.com/faq>, undated page, read 22 December 2026.

Covers reaching the local server from outside the machine, and from other web origins.

**cloud, all plans**

> “Direct cloud inference at https://ollama.com/api and https://ollama.com/v1 requires an API key. No Ollama installation or local server is required.”

— Docs, Authentication, https://docs.ollama.com/api/authentication, undated page, read 22 December 2026.

**local server**

> “The Ollama Docker container can be configured with GPU acceleration in Linux or Windows (with WSL2).”

— Docs, Local FAQ, https://docs.ollama.com/faq, undated page, read 22 December 2026.
## D. Who may use it

**Cloud, individual**

> "You must be at least 18 years old to use our services."
> — Ollama Terms of Service, §2, <https://ollama.com/terms>, last updated August 2026, read 22 December 2026.

> "No. Ollama is one account per person."
> — Ollama pricing, <https://ollama.com/pricing>, no effective date shown, read 22 December 2026.

> "Create multiple accounts to circumvent restrictions"
> — Ollama Terms of Service, §4, <https://ollama.com/terms>, last updated August 2026, read 22 December 2026.

The last is an item in the list opened by "You may not:".

**Team and Enterprise**

> "The Team plan is for teams that want shared usage, billing, and administration across the whole team."
> — Ollama pricing, <https://ollama.com/pricing>, no effective date shown, read 22 December 2026.

> "Team starts at $500 per month with unlimited users and $1,000 of usage credits included each month, shared across the team."
> — Ollama pricing, <https://ollama.com/pricing>, no effective date shown, read 22 December 2026.

> "Anyone with the link can join. Share it only with your teammates."
> — Docs, Members and roles, <https://docs.ollama.com/teams/members>, no date shown, read 22 December 2026.

> "Ollama creates a separate team account for you when you join. You can switch between your team and personal accounts with the same login."
> — Ollama pricing, <https://ollama.com/pricing>, no effective date shown, read 22 December 2026.

Covers several people in one team. End users of an application, volunteers, and members of a group: not addressed in the Terms of Service or the pricing page.

**Local server**

> "to any person obtaining a copy of this software"
> — Ollama licence (MIT), <https://github.com/ollama/ollama/blob/main/LICENSE>, no date shown (main branch), read 22 December 2026.

Covers anyone, for the source code.

## E. Serving others

**Cloud, all plans**

> "| **Team** | Your team's services and applications | The key works until an admin revokes it |"
> — Docs, Team API keys, <https://docs.ollama.com/teams/api-keys>, no date shown, read 22 December 2026.

> "You may not assign these Terms without our consent."
> — Ollama Terms of Service, §17, <https://ollama.com/terms>, last updated August 2026, read 22 December 2026.

Covers keys for a team's applications, and assignment. Resale, proxying, acting on behalf of others and offering the service to third parties: not addressed in the Terms of Service in other words than those quoted in C.

**Local server**

> "the rights to use, copy, modify, merge, publish, distribute, sublicense, and/or sell copies of the Software, and to permit persons to whom the Software is furnished to do so"
> — Ollama licence (MIT), <https://github.com/ollama/ollama/blob/main/LICENSE>, no date shown (main branch), read 22 December 2026.

Covers redistribution of the software.

## F. Automation

**Cloud, all plans**

> "Use automated means to access our services without permission"
> — Ollama Terms of Service, §4, <https://ollama.com/terms>, last updated August 2026, read 22 December 2026.

> "For running multiple agents simultaneously."
> — Ollama pricing, <https://ollama.com/pricing>, no effective date shown, read 22 December 2026.

> "Concurrency limits ensure dedicated capacity for workflows that need multiple requests running simultaneously. Pay as you go and Pro include 3 concurrent requests, and Max and Team 10."
> — Ollama pricing, <https://ollama.com/pricing>, no effective date shown, read 22 December 2026.

> "An **API key** authenticates a program that calls `https://ollama.com/api` directly."
> — Docs, Cloud FAQ, <https://docs.ollama.com/cloud/faq>, no date shown, read 22 December 2026.

The first is an item in the list opened by "You may not:"; the second describes the Max plan. They cover automated access, agents and concurrent requests.

**Local server**

> "Running models on your own hardware is always unlimited."
> — Ollama pricing, <https://ollama.com/pricing>, no effective date shown, read 22 December 2026.

Covers volume on the user's own hardware.

**Local server (Local FAQ)**

> "Ollama supports two levels of concurrent processing. If your system has sufficient available memory (system memory when using CPU inference, or VRAM for GPU inference) then multiple models can be loaded at the same time."
> — Docs, Local FAQ, <https://docs.ollama.com/faq>, undated page, read 22 December 2026.

## G. Output and subject matter

**All accounts under the Terms of Service**

> "You retain ownership of content you create using our services."
> — Ollama Terms of Service, §7, <https://ollama.com/terms>, last updated August 2026, read 22 December 2026.

> "We claim no ownership over your inputs or outputs."
> — Ollama Terms of Service, §7, <https://ollama.com/terms>, last updated August 2026, read 22 December 2026.

Covers ownership of output.

> "You agree to use our services only for lawful purposes. You may not:"
> — Ollama Terms of Service, §4, <https://ollama.com/terms>, last updated August 2026, read 22 December 2026.

> "Violate any applicable laws or regulations"
> — Ollama Terms of Service, §4, <https://ollama.com/terms>, last updated August 2026, read 22 December 2026.

> "Infringe on the intellectual property or rights of others"
> — Ollama Terms of Service, §4, <https://ollama.com/terms>, last updated August 2026, read 22 December 2026.

> "Transmit harmful, offensive, or illegal content"
> — Ollama Terms of Service, §4, <https://ollama.com/terms>, last updated August 2026, read 22 December 2026.

Covers lawful use, the rights of others, and harmful or offensive content.

> "You should not rely on AI outputs for critical decisions without independent verification"
> — Ollama Terms of Service, §5, <https://ollama.com/terms>, last updated August 2026, read 22 December 2026.

> "You are solely responsible for reviewing and verifying outputs before use"
> — Ollama Terms of Service, §5, <https://ollama.com/terms>, last updated August 2026, read 22 December 2026.

Covers decisions based on output.

Naming or evaluating real people, public officials, public records, journalism, research, public-interest work, political or advocacy work, lobbying, legal matters, surveillance and biometrics: not addressed in the Terms of Service.

**all accounts under the Terms of Service**

> “Our services may integrate with or link to third-party services. We are not responsible for third-party services, and your use of them may be subject to their terms and policies.”

— Ollama Terms of Service, https://ollama.com/terms, last updated August 2026, read 22 December 2026.
## H. Data

**Local server**

> "We do not collect, store, transmit, or have access to your prompts, responses, model interactions, or other content you process locally. Your data stays on your machine."
> — Ollama Privacy Policy, <https://ollama.com/privacy>, last updated March 2026, read 22 December 2026.

> "Ollama can run in local only mode by disabling Ollama's cloud features."
> — Docs, Local FAQ, <https://docs.ollama.com/faq>, no date shown, read 22 December 2026.

Covers local use.

**Cloud, all plans**

> "We do not use your inputs or outputs to train AI models."
> — Ollama Terms of Service, §5, <https://ollama.com/terms>, last updated August 2026, read 22 December 2026.

> "When using cloud-hosted models, we process this content transiently to provide the Service and this content is not stored beyond the time required to fulfill the request."
> — Ollama Privacy Policy, <https://ollama.com/privacy>, last updated March 2026, read 22 December 2026.

> "Ollama operates with a zero data retention (ZDR) policy."
> — Docs, Cloud FAQ, <https://docs.ollama.com/cloud/faq>, no date shown, read 22 December 2026.

> "We may collect limited device and usage metadata (such as app version and request counts) that does not include your prompt or response content."
> — Ollama Privacy Policy, <https://ollama.com/privacy>, last updated March 2026, read 22 December 2026.

> "Ollama hosts models and compute resources primarily in the United States. To serve global demand, we may route to Europe for additional capacity."
> — Ollama pricing, <https://ollama.com/pricing>, no effective date shown, read 22 December 2026.

> "Ollama collaborates with NVIDIA Cloud Providers (NCPs) to host open models."
> — Ollama pricing, <https://ollama.com/pricing>, no effective date shown, read 22 December 2026.

> "When Ollama partners with providers, we require no logging, no training, and zero data retention policies in place."
> — Ollama pricing, <https://ollama.com/pricing>, no effective date shown, read 22 December 2026.

> "These Terms are governed by the laws of the State of California, without regard to conflict of law principles."
> — Ollama Terms of Service, §15, <https://ollama.com/terms>, last updated August 2026, read 22 December 2026.

Covers training, retention, metadata, location, hosting partners and governing law. The Terms of Service also send disputes to arbitration.

**Team**

> "| View usage for the whole team | Yes | No |"
> — Docs, Members and roles, <https://docs.ollama.com/teams/members>, no date shown, read 22 December 2026.

Covers what an admin ("Yes") and a member ("No") can see of team usage.

**Local server and cloud (Local FAQ)**

> "Ollama runs locally. We don't see your prompts or data when you run locally. When using cloud-hosted models, we process your prompts and responses to provide the service but do not store or log that content and never train on it. We collect basic account info and limited usage metadata to provide the service that does not include prompt or response content. We don't sell your data. You can delete your account anytime."
> — Docs, Local FAQ, <https://docs.ollama.com/faq>, undated page, read 22 December 2026.

**cloud, all plans**

> “We may process or share information on the following bases: Consent: We may process your data if you have given us specific consent to use your personal information in a specific purpose. To provide you the Service: Third parties who help us operate (e.g., Stripe for payments, cloud infrastructure providers, model inference providers). […] Legal requirements: When required by law, a legal process, or to protect our rights. Vital interests: We may disclose your information where we believe it is necessary to investigate, prevent, or act regarding potential violations of our policies, suspected fraud, situations involving potential threats to the safety of any person and illegal activities, or as evidence in litigation in which we are involved.”

— Ollama Privacy Policy, https://ollama.com/privacy, last updated March 2026, read 22 December 2026.
## I. Registration or approval

> "To access certain features, you may need to create an account."
> — Ollama Terms of Service, §3, <https://ollama.com/terms>, last updated August 2026, read 22 December 2026.

> "Both connection methods require an Ollama account."
> — Docs, Cloud, <https://docs.ollama.com/cloud>, no date shown, read 22 December 2026.

> "Use automated means to access our services without permission"
> — Ollama Terms of Service, §4, <https://ollama.com/terms>, last updated August 2026, read 22 December 2026.

Covers an account for cloud use, and permission for automated access; how such permission is given is not addressed in the Terms of Service. A client id for outside software: not addressed in the Authentication page.

## J. Enforcement

**All accounts under the Terms of Service**

> "We may suspend or terminate your access if you violate these Terms, engage in fraudulent or illegal activity, or for any other reason with notice. Upon termination, your right to use our services ceases immediately."
> — Ollama Terms of Service, §10, <https://ollama.com/terms>, last updated August 2026, read 22 December 2026.

> "We may modify these Terms at any time. We will provide notice of material changes by updating the “Last updated” date and, for significant changes, by providing additional notice (such as email or in-app notification)."
> — Ollama Terms of Service, §16, <https://ollama.com/terms>, last updated August 2026, read 22 December 2026.

Covers suspension, termination and notice of changes.

## K. Openings

> "Running models on your own hardware is always unlimited."
> — Ollama pricing, <https://ollama.com/pricing>, no effective date shown, read 22 December 2026.

> "Permission is hereby granted, free of charge"
> — Ollama licence (MIT), <https://github.com/ollama/ollama/blob/main/LICENSE>, no date shown (main branch), read 22 December 2026.

> "No commitment. Cancel anytime."
> — Ollama pricing, <https://ollama.com/pricing>, no effective date shown, read 22 December 2026.

> "$60 of usage credits per month"
> — Ollama pricing, <https://ollama.com/pricing>, no effective date shown, read 22 December 2026.

Covers local use without a fee, open-source software, the pay-as-you-go plan, and credits included in the Pro plan. A free cloud tier and nonprofit, open-source, research or partner programmes: not addressed in the pricing page.

## L. Documents not read, and why

- Read in part: Local FAQ (all but the last answers on concurrency). The other pages listed in A were read whole or nearly so.
- Integration guides for each outside agent and editor (docs.ollama.com/integrations/…): not opened.
- Documentation on usage rates, model lifecycle and the API reference: not opened, except the pages listed in A.
- Licences of the individual models in the library: not opened.
- An Enterprise agreement: no public document was found on the pages read.
