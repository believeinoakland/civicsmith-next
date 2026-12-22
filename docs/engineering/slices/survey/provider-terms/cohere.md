# Cohere (API)

Account covered: API account (trial key, production key, evaluation key). Enterprise deployments (Model Vault, private deployment) are named where the documents speak of them. No individual subscription is described in the documents read.

The contracts on cohere.com could not be reached (see L). The documentation, including the Usage Policy, was read in the provider's own GitHub repository, which is the source of docs.cohere.com.

## A. Documents that govern it
- Terms of Use, SaaS Agreement, Privacy Policy (cohere.com): not read (see L).
- Usage Policy, updated 12/09/2026, published at https://docs.cohere.com/docs/usage-policy
> “Our Usage Policy applies to all Cohere products and services, including Cohere models, software, applications, application programming interfaces, SaaS services, and agentic AI platforms such as North (collectively *“Cohere Services”*).”
> — Cohere Usage Policy (published at docs.cohere.com/docs/usage-policy), https://github.com/cohere-ai/cohere-developer-experience/blob/main/fern/pages/responsible-use/responsible-use/usage-guidelines.mdx; updated 12/09/2026; read 22 December 2026.

- Cohere Labs Acceptable Use Policy, updated May 14, 2024 (open-weight models).
- Going Live, API Keys and Rate Limits, Pricing, FAQ.
> “You must acknowledge Cohere’s SaaS agreement and terms of service. Your organization must also read and recognize our model limitations, model cards, and data statement.”
> — Cohere: Going Live, https://github.com/cohere-ai/cohere-developer-experience/blob/main/fern/pages/going-to-production/going-live.mdx; updated May 23, 2024; read 22 December 2026.


## B. Credential
**Key, and whether it shows the kind of account**
> “--- title: Different Types of API Keys and Rate Limits slug: docs/rate-limits hidden: false description: This page describes Cohere API rate limits for trial, production, and evaluation keys. image: ../../assets/images/f1cc130-cohere_meta_image.jpg keywords: Cohere, large language model API createdAt: Thu Feb 29 2024 18:20:04 GMT+0000 (Coordinated Universal Time) updatedAt: Wed Jun 05 2024 20:23:51 GMT+0000 (Coordinated Universal Time) --- Cohere offers three kinds of API keys: Trial keys are free but limited in usage. Production keys are paid and much less limited in usage. Evaluation keys are free and have the same rate limits as production keys. They are granted by Cohere. To request one, contact sales@cohere.com.”
> — Cohere: Different Types of API Keys and Rate Limits, https://github.com/cohere-ai/cohere-developer-experience/blob/main/fern/pages/going-to-production/rate-limits.mdx; front matter updated Jun 5, 2024; read 22 December 2026.

**How it is made**
> “You can create a trial or production key on the API keys page.”
> — Cohere: Different Types of API Keys and Rate Limits, https://github.com/cohere-ai/cohere-developer-experience/blob/main/fern/pages/going-to-production/rate-limits.mdx; front matter updated Jun 5, 2024; read 22 December 2026.

> “To get a production key, you'll need to be the admin of your organization or ask your organization's admin to create one.”
> — Cohere FAQ, https://github.com/cohere-ai/cohere-developer-experience/blob/main/fern/pages/get-started/frequently-asked-questions.mdx; no effective date shown; read 22 December 2026.

**How long it lasts, who renews it**
> “API Key Expiration: API keys may have an expiration date. If your key has expired, it will no longer work.Check the validity period of your API key and renew it if necessary. Contact Cohere's support team if you need assistance with key renewal.”
> — Cohere FAQ, https://github.com/cohere-ai/cohere-developer-experience/blob/main/fern/pages/get-started/frequently-asked-questions.mdx; no effective date shown; read 22 December 2026.

**Where it may be kept**
> “Secrets, tokens, and credentials must be tightly controlled and regularly monitored.”
> — Cohere FAQ, https://github.com/cohere-ai/cohere-developer-experience/blob/main/fern/pages/get-started/frequently-asked-questions.mdx; no effective date shown; read 22 December 2026.


## C. Use through other software
**Software the provider did not write**
> “--- title: Integrating Embedding Models with Other Tools slug: docs/integrations subtitle: Use Cohere's Embeddings with the tools you love. hidden: false description: >- Learn how to integrate Cohere embeddings with open-source vector search engines for enhanced applications. image: ../../assets/images/72594d7-cohere_docs_preview_image_1200x630_copy.jpg keywords: Cohere integrations createdAt: 'Mon Dec 05 2022 17:57:17 GMT+0000 (Coordinated Universal Time)' updatedAt: 'Thu May 23 2024 17:11:32 GMT+0000 (Coordinated Universal Time)' --- Cohere supports integrations with a variety of powerful external platforms, which are covered in this section.”
> — Cohere: Integrations, https://github.com/cohere-ai/cohere-developer-experience/blob/main/fern/pages/integrations/integrations.mdx; updated May 23, 2024; read 22 December 2026.

> “Agentic software engineering: repo-level code changes inside harnesses like SWE-Agent and OpenCode.”
> — Cohere: North Mini Code, https://github.com/cohere-ai/cohere-developer-experience/blob/main/fern/pages/models/north/north-mini-code-1.0.mdx; created June 3, 2026; read 22 December 2026.

The second is a stated use of the North Mini Code model.
**Limits**
> “Use the Cohere Services to operate AI agents (including models, harnesses, or other components thereof) or automated systems: (1) in a manner or for a purpose that conceals an agent’s actions, objectives, or automated nature where disclosure is required or take action to evade detection or safeguards; (2) to delegate to, or coordinate with, other systems or persons to carry out actions that would be prohibited if performed directly by a person; (3) to use the Cohere Services to autonomously interact with systems or services in a manner that violates the terms of services or acceptable use policies of those systems or services; or (4) to take consequential or irreversible actions through connected accounts, tools, or services, including entering into binding legal commitments or executing destructive operations in production environments without appropriate authorization, human oversight, review, and confirmation mechanisms.”
> — Cohere Usage Policy (published at docs.cohere.com/docs/usage-policy), https://github.com/cohere-ai/cohere-developer-experience/blob/main/fern/pages/responsible-use/responsible-use/usage-guidelines.mdx; updated 12/09/2026; read 22 December 2026.

This is an item under "Misuse of AI Agents".
**A program on a server and not the user's own machine**
> “Production keys for all endpoints are rate-limited at 1,000 calls per minute, with unlimited monthly use and are intended for serving Cohere in a public-facing application and testing purposes.”
> — Cohere FAQ, https://github.com/cohere-ai/cohere-developer-experience/blob/main/fern/pages/get-started/frequently-asked-questions.mdx; no effective date shown; read 22 December 2026.


## D. Who may use it
**Several people in one organization**
> “-e, --expiry string expiry of the invite, one of NEVER|THIRTY_MINUTES|ONE_HOUR|SIX_HOURS|TWELVE_HOURS|ONE_DAY (default "ONE_HOUR") -h, --help help for create-invite-link -m, --max-users int maximum number of users that can use this invite (default 1) -o, --organization string organization name -r, --role string role to invite, one of ORG_ADMIN|USER (default "USER")”
> — Cohere CLI: Auth, https://github.com/cohere-ai/cohere-developer-experience/blob/main/fern/pages/command-line-interface/command-reference/auth.mdx; updated Jul 31, 2023; read 22 December 2026.

Covers inviting members to an organization, from the command-line reference.
**End users of an application**
> “You must ensure your Customer Application complies with the Universal Requirements of this Usage Policy and that all users of your Customer Application, including third parties who access or use the Cohere Services through your Customer Application, understand and are required to comply with substantially similar requirements.”
> — Cohere Usage Policy (published at docs.cohere.com/docs/usage-policy), https://github.com/cohere-ai/cohere-developer-experience/blob/main/fern/pages/responsible-use/responsible-use/usage-guidelines.mdx; updated 12/09/2026; read 22 December 2026.

**Businesses and individuals**
> “Absolutely! Cohere's platform empowers businesses, including startups, to leverage our technology for production and commercial purposes.”
> — Cohere FAQ, https://github.com/cohere-ai/cohere-developer-experience/blob/main/fern/pages/get-started/frequently-asked-questions.mdx; no effective date shown; read 22 December 2026.

> “Developers wanting to test different applications or build proofs of concept can use all of Cohere's models and APIs can do so with a trial key by simply signing up for a Cohere account.”
> — Cohere: How Does Pricing Work, https://github.com/cohere-ai/cohere-developer-experience/blob/main/fern/pages/going-to-production/how-does-cohere-pricing-work.mdx; updated May 30, 2024; read 22 December 2026.

Sharing of an account, volunteers or members of a group: not addressed in: Usage Policy, Going Live, API Keys and Rate Limits, FAQ. Terms of Use and SaaS Agreement: not read.

## E. Serving others
> “The Usage Policy sets out universal requirements that apply to all users of the Cohere Services, and specific additional requirements that apply to users who create, operate, or make available any applications that integrate, access, interface with, or otherwise leverage Cohere Services, including automations, agents, or other solutions developed using North or other Cohere Services, whether for internal use or redistribution (each, a *“Customer Application”*).”
> — Cohere Usage Policy (published at docs.cohere.com/docs/usage-policy), https://github.com/cohere-ai/cohere-developer-experience/blob/main/fern/pages/responsible-use/responsible-use/usage-guidelines.mdx; updated 12/09/2026; read 22 December 2026.

> “If your Customer Application is public-facing and interacts with human users (including consumers), like chatbots and interactive AI agents, you must: (1) disclose to the users that they are interacting with an AI system rather than a human; and (2) if the Customer Application interacts with minors, comply with any specific child safety regulations and implement appropriate additional safety controls such as age verification and content moderation.”
> — Cohere Usage Policy (published at docs.cohere.com/docs/usage-policy), https://github.com/cohere-ai/cohere-developer-experience/blob/main/fern/pages/responsible-use/responsible-use/usage-guidelines.mdx; updated 12/09/2026; read 22 December 2026.

Open-weight models:
> “The default license for our open weights is for non-commercial use.”
> — Cohere FAQ, https://github.com/cohere-ai/cohere-developer-experience/blob/main/fern/pages/get-started/frequently-asked-questions.mdx; no effective date shown; read 22 December 2026.

Resale and proxying: not addressed in: Usage Policy, Going Live, FAQ. SaaS Agreement and Terms of Use: not read.

## F. Automation
Allows:
> “The Usage Policy sets out universal requirements that apply to all users of the Cohere Services, and specific additional requirements that apply to users who create, operate, or make available any applications that integrate, access, interface with, or otherwise leverage Cohere Services, including automations, agents, or other solutions developed using North or other Cohere Services, whether for internal use or redistribution (each, a *“Customer Application”*).”
> — Cohere Usage Policy (published at docs.cohere.com/docs/usage-policy), https://github.com/cohere-ai/cohere-developer-experience/blob/main/fern/pages/responsible-use/responsible-use/usage-guidelines.mdx; updated 12/09/2026; read 22 December 2026.

Limits:
> “Misuse of AI Agents. Use the Cohere Services to operate AI agents (including models, harnesses, or other components thereof) or automated systems: (1) in a manner or for a purpose that conceals an agent’s actions, objectives, or automated nature where disclosure is required or take action to evade detection or safeguards; (2) to delegate to, or coordinate with, other systems or persons to carry out actions that would be prohibited if performed directly by a person; (3) to use the Cohere Services to autonomously interact with systems or services in a manner that violates the terms of services or acceptable use policies of those systems or services; or (4) to take consequential or irreversible actions through connected accounts, tools, or services, including entering into binding legal commitments or executing destructive operations in production environments without appropriate authorization, human oversight, review, and confirmation mechanisms.”
> — Cohere Usage Policy (published at docs.cohere.com/docs/usage-policy), https://github.com/cohere-ai/cohere-developer-experience/blob/main/fern/pages/responsible-use/responsible-use/usage-guidelines.mdx; updated 12/09/2026; read 22 December 2026.

> “Any activities that aim to (1) circumvent, disable or otherwise interfere with security, safety or technical features or protocols; (2) exploit a vulnerability; or (3) otherwise intentionally bypass restrictions, of the Cohere Services, including through jailbreaking, prompt injection attacks, or automation to circumvent bans or usage limitations.”
> — Cohere Usage Policy (published at docs.cohere.com/docs/usage-policy), https://github.com/cohere-ai/cohere-developer-experience/blob/main/fern/pages/responsible-use/responsible-use/usage-guidelines.mdx; updated 12/09/2026; read 22 December 2026.


## G. Output and subject matter (Usage Policy, all products, unless marked)
**Naming real people; public officials; politics and elections**
> “Misinformation. Creation or promotion of harmful misinformation and disinformation, including defamatory or libelous content, facilitating misleading or deceptive information regarding issues such as health, safety, government policies, laws, or political campaigns or politicians; or deterring people from participating in or otherwise attempting to disrupt democratic processes, including misrepresenting voting processes or qualifications and discouraging voting.”
> — Cohere Usage Policy (published at docs.cohere.com/docs/usage-policy), https://github.com/cohere-ai/cohere-developer-experience/blob/main/fern/pages/responsible-use/responsible-use/usage-guidelines.mdx; updated 12/09/2026; read 22 December 2026.

> “Use of the Cohere Services to (1) generate inauthentic content representing real persons, places, entities, events, or objects that could falsely appear as authentic or truthful (so-called “deep fakes”), including or as having been created by a human (e.g., fake reviews) in a manner that is harmful to persons, groups, or entities; (2) deploy subliminal or purposefully deceptive techniques to distort behaviour, exploit vulnerabilities such as age, socio-economic status, or disability or impair decision-making in a manner that is reasonably likely to cause significant harm.”
> — Cohere Usage Policy (published at docs.cohere.com/docs/usage-policy), https://github.com/cohere-ai/cohere-developer-experience/blob/main/fern/pages/responsible-use/responsible-use/usage-guidelines.mdx; updated 12/09/2026; read 22 December 2026.

**Surveillance, profiles of people, biometrics**
> “Compromising Privacy or Identity. Violation of a person’s privacy rights or applicable privacy regulations; unlawful access to or tracking of a person’s physical location, profiling or surveillance (including predictive systems assessing risk of a person committing a criminal offence based on personal characteristics), social scoring, real-time identification of a person or inference of emotions or protected characteristics of a person such as race or political opinions based on biometric data (including facial recognition), or untargeted scraping of facial images to create or expand a facial recognition database.”
> — Cohere Usage Policy (published at docs.cohere.com/docs/usage-policy), https://github.com/cohere-ai/cohere-developer-experience/blob/main/fern/pages/responsible-use/responsible-use/usage-guidelines.mdx; updated 12/09/2026; read 22 December 2026.

**Decisions that affect people; legal matters**
> “The Cohere Services are not intended or designed for (i) uses or Customer Applications where an error, interruption, defect, or failure of the Cohere Services could result in death, serious physical or psychological harm, or physical or environmental damage; (ii) automated decisions about individuals in domains that materially affect an individual’s rights, safety, or access to essential services and benefits (e.g. in employment, education, healthcare, migration, housing, law enforcement, legal, financial, or insurance products or services) without meaningful human review of any Output (collectively “High Risk Use”).”
> — Cohere Usage Policy (published at docs.cohere.com/docs/usage-policy), https://github.com/cohere-ai/cohere-developer-experience/blob/main/fern/pages/responsible-use/responsible-use/usage-guidelines.mdx; updated 12/09/2026; read 22 December 2026.

> “Your use of the Cohere Services for High Risk Use is prohibited if you do not comply with the foregoing.”
> — Cohere Usage Policy (published at docs.cohere.com/docs/usage-policy), https://github.com/cohere-ai/cohere-developer-experience/blob/main/fern/pages/responsible-use/responsible-use/usage-guidelines.mdx; updated 12/09/2026; read 22 December 2026.

> “Your use of the Cohere Services and your Customer Applications for High Risk Use is at your own risk, and you are solely responsible for (i) ensuring the safety of people, property, and the environment are not reduced below an acceptable level in accordance with applicable law and industry standards in the event of an error, interruption, defect, or failure of the Cohere Services; (ii) disclosing to the individual or consumer that you are using AI to produce the decision or recommendation and ensuring that any human review and disclosure are appropriate and comply with applicable law, and (iii) ensuring that any High Risk Use complies with applicable laws.”
> — Cohere Usage Policy (published at docs.cohere.com/docs/usage-policy), https://github.com/cohere-ai/cohere-developer-experience/blob/main/fern/pages/responsible-use/responsible-use/usage-guidelines.mdx; updated 12/09/2026; read 22 December 2026.

> “We do not recommend using the Command R models on their own for decisions that could have a significant impact on individuals, including those related to access to financial services, employment, and housing.”
> — Cohere: Command R and R+ Model Card (responsible use), https://github.com/cohere-ai/cohere-developer-experience/blob/main/fern/pages/responsible-use/responsible-use.mdx; updated October 31, 2024; read 22 December 2026.

**Exemption for research**
> “Cohere encourages responsible security and safety research. Limited exceptions to our Usage Policy are possible for research purposes if specifically authorized by us or permitted in accordance with our Responsible Disclosure Policy applicable to security research.”
> — Cohere Usage Policy (published at docs.cohere.com/docs/usage-policy), https://github.com/cohere-ai/cohere-developer-experience/blob/main/fern/pages/responsible-use/responsible-use/usage-guidelines.mdx; updated 12/09/2026; read 22 December 2026.

**Discourse and news (Command R model card)**
> “Astroturfing: Generated text used to provide the illusion of discourse or expression of opinion by members of the public, on social media or any other channel.”
> — Cohere: Command R and R+ Model Card (responsible use), https://github.com/cohere-ai/cohere-developer-experience/blob/main/fern/pages/responsible-use/responsible-use.mdx; updated October 31, 2024; read 22 December 2026.

> “Generation of misinformation and other harmful content: The generation of news or other articles which manipulate public opinion, or any content which aims to incite hate or mischaracterize a group of people.”
> — Cohere: Command R and R+ Model Card (responsible use), https://github.com/cohere-ai/cohere-developer-experience/blob/main/fern/pages/responsible-use/responsible-use.mdx; updated October 31, 2024; read 22 December 2026.

**Open-weight models (Cohere Labs policy)**
> “Sensitive information: collecting, disclosing, or inferring health, demographic, or other sensitive personal or private information about individuals without lawful authority or obtaining all rights and consents required by applicable laws.”
> — Cohere Labs Acceptable Use Policy, https://github.com/cohere-ai/cohere-developer-experience/blob/main/fern/pages/cohere-labs/cohere-labs-acceptable-use-policy.mdx; updated May 14, 2024; read 22 December 2026.

Public records, journalism as a use, public-interest work, advocacy and lobbying by those words: not addressed in: Usage Policy, Cohere Labs Acceptable Use Policy.

## H. Data
**API**
> “The models are hosted on Cohere infrastructure and available on our public SaaS platform (which provides an API data opt-out), which is fully managed by Cohere.”
> — Cohere: Deployment Options, https://github.com/cohere-ai/cohere-developer-experience/blob/main/fern/pages/v2/deployment-options/deployment-options-overview.mdx; no effective date shown; read 22 December 2026.

> “When you’re using Cohere models via our Platform, we segment your data using logical segmentation. When using Cohere models via a private or cloud deployment from one of our partners, your data is not shared with Cohere.”
> — Cohere FAQ, https://github.com/cohere-ai/cohere-developer-experience/blob/main/fern/pages/get-started/frequently-asked-questions.mdx; no effective date shown; read 22 December 2026.

**Zero-retention offer (Model Vault)**
> “Zero Data Retention is on by default, so prompts and responses are not retained.”
> — Cohere: Model Vault overview, https://github.com/cohere-ai/cohere-developer-experience/blob/main/fern/pages/model-vault/overview.mdx; no effective date shown; read 22 December 2026.

> “Every model in the vault runs in that region, and your prompts and responses are processed there.”
> — Cohere: Model Vault regions, https://github.com/cohere-ai/cohere-developer-experience/blob/main/fern/pages/model-vault/regions.mdx; no effective date shown; read 22 December 2026.

**Training (Model Vault Encrypted)**
> “Your prompts and responses are decrypted only inside the TEE and Cohere never has access to them, so there is no plaintext that could be used to train, fine-tune, or improve any model.”
> — Cohere: Model Vault Encrypted FAQ, https://github.com/cohere-ai/cohere-developer-experience/blob/main/fern/pages/model-vault/encrypted/faq.mdx; no effective date shown; read 22 December 2026.

Training on API content by default, retention period, governing law and sub-processors: not addressed in: Usage Policy, FAQ, Deployment Options. SaaS Agreement, Terms of Use and Privacy Policy: not read.

## I. Registration or approval
**Approval of sensitive uses**
> “You will be asked if your usage of Cohere API involves any of the sensitive use cases outlined in our usage guidelines. Following your acknowledgment of our terms, you will be able to generate and use a production key immediately. However, if you indicate your usage involves a sensitive use case, your production key may be rate limited the same as a trial key until our safety team reaches out and manually approves your use case. Reviews on sensitive use cases will take no longer than 72 business hours.”
> — Cohere: Going Live, https://github.com/cohere-ai/cohere-developer-experience/blob/main/fern/pages/going-to-production/going-live.mdx; updated May 23, 2024; read 22 December 2026.

**Evaluation keys**
> “They are granted by Cohere. To request one, contact sales@cohere.com.”
> — Cohere: Different Types of API Keys and Rate Limits, https://github.com/cohere-ai/cohere-developer-experience/blob/main/fern/pages/going-to-production/rate-limits.mdx; front matter updated Jun 5, 2024; read 22 December 2026.

Technical registration (client id): not addressed in: Going Live, API Keys and Rate Limits, FAQ.

## J. Enforcement
> “If you have violated this Usage Policy or are otherwise misusing or abusing Cohere Services, we are entitled to take steps to restrict, suspend, or terminate your access to the Cohere Services.”
> — Cohere Usage Policy (published at docs.cohere.com/docs/usage-policy), https://github.com/cohere-ai/cohere-developer-experience/blob/main/fern/pages/responsible-use/responsible-use/usage-guidelines.mdx; updated 12/09/2026; read 22 December 2026.

> “Each of these malicious use cases violates our Usage Guidelines and Terms of Use, and Cohere reserves the right to restrict API access at any time.”
> — Cohere: Command R and R+ Model Card (responsible use), https://github.com/cohere-ai/cohere-developer-experience/blob/main/fern/pages/responsible-use/responsible-use.mdx; updated October 31, 2024; read 22 December 2026.

Notice of changes:
> “We may update this Usage Policy from time to time by posting an updated version on our website.”
> — Cohere Usage Policy (published at docs.cohere.com/docs/usage-policy), https://github.com/cohere-ai/cohere-developer-experience/blob/main/fern/pages/responsible-use/responsible-use/usage-guidelines.mdx; updated 12/09/2026; read 22 December 2026.

Notice before suspension: not addressed in: Usage Policy, Going Live. SaaS Agreement and Terms of Use: not read.

## K. Openings
**Free tier**
> “Upon registration, every Cohere user receives a free, rate-limited trial key to use with our endpoints.”
> — Cohere: Going Live, https://github.com/cohere-ai/cohere-developer-experience/blob/main/fern/pages/going-to-production/going-live.mdx; updated May 23, 2024; read 22 December 2026.

> “Please contact sales@cohere.com if you intend to use those models in production.</Warning> <Note>Trial keys (and prod keys on newer Chat model variants) are limited to 1,000 API calls a month.</Note>”
> — Cohere: Different Types of API Keys and Rate Limits, https://github.com/cohere-ai/cohere-developer-experience/blob/main/fern/pages/going-to-production/rate-limits.mdx; front matter updated Jun 5, 2024; read 22 December 2026.

**Free evaluation keys**
> “Evaluation keys are free and have the same rate limits as production keys.”
> — Cohere: Different Types of API Keys and Rate Limits, https://github.com/cohere-ai/cohere-developer-experience/blob/main/fern/pages/going-to-production/rate-limits.mdx; front matter updated Jun 5, 2024; read 22 December 2026.

**Open-weight model**
> “It is the first model in Cohere's North family of code agent models, released under the Apache 2.0 license.”
> — Cohere: North Mini Code, https://github.com/cohere-ai/cohere-developer-experience/blob/main/fern/pages/models/north/north-mini-code-1.0.mdx; created June 3, 2026; read 22 December 2026.

Nonprofit, research-grant and partner programmes: not addressed in: the documentation repository pages listed in A.

## L. Documents not read, and why
- https://cohere.com (Terms of Use, SaaS Agreement, Privacy Policy, pricing, any research or startup programme page): blocked by this session's network settings.
- https://docs.cohere.com: blocked; the same documentation was read in the provider's public GitHub repository, state of 18 December 2026.
- Data statement and model cards other than Command R / R+: not read.
- Read in full: Usage Policy, Cohere Labs Acceptable Use Policy, Going Live, API Keys and Rate Limits, Pricing. Read in part: FAQ (keys, limits, legal and privacy parts), Command R model card, Model Vault overview, regions, Encrypted FAQ. Searched by keyword: Deployment Options, Integrations, North Mini Code, CLI Auth.
