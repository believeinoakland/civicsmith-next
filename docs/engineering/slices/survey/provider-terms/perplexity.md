# Perplexity

Form: `FORM.md`, evidence only. Day read: 22 December 2026. Quotations are verbatim from the text of each page; line breaks and page markup are removed. The mark […] stands for text left out: between the opening words of a list and the item quoted, or between two passages of one document.

The provider's legal pages on www.perplexity.ai answered an automated request with status 403 and a browser check; reading stopped there, as the form requires. A person then opened six of those pages and gave copies (PDF files printed from a browser on 22 December 2026); each was read in full. The documentation (docs.perplexity.ai) was read on 22 December 2026.

**Kinds of account in the documents read:** API Platform account (API key), under the API Terms of Service; consumer account (free, Pro, Max), under the Terms of Service; Perplexity account used through the Computer MCP Server (sign-in). Enterprise Pro is named in the documents; its own terms were not supplied.

## A. Governing documents

| Document | URL | Date shown | How read |
|---|---|---|---|
| Perplexity Terms of Service | https://www.perplexity.ai/hub/legal/terms-of-service | effective January 1, 2027 | full, from a copy supplied by a person on 22 December 2026 |
| Perplexity API Terms of Service | https://www.perplexity.ai/hub/legal/perplexity-api-terms-of-service | last updated January 23, 2026 | full, from a copy supplied by a person on 22 December 2026 |
| Perplexity Acceptable Use Policy | https://www.perplexity.ai/hub/legal/aup | effective January 1, 2027 | full, from a copy supplied by a person on 22 December 2026 |
| Perplexity Data Processing Addendum | https://www.perplexity.ai/hub/legal/dpa | last updated August 13, 2026 | full, from a copy supplied by a person on 22 December 2026 |
| Perplexity Privacy Notice | https://www.perplexity.ai/hub/legal/privacy-notice | last updated October 23, 2026 | full, from a copy supplied by a person on 22 December 2026 |
| Third-Party Models & Terms | https://www.perplexity.ai/hub/legal/third-party-models | last updated November 25, 2025 | full, from a copy supplied by a person on 22 December 2026 |
| Docs: Privacy & Security | https://docs.perplexity.ai/docs/resources/privacy-security | undated page | full |
| Docs: Frequently Asked Questions | https://docs.perplexity.ai/docs/resources/faq | undated page | full |
| Docs: API Key Management | https://docs.perplexity.ai/docs/admin/api-key-management | undated page | full |
| Docs: Safety Identifiers | https://docs.perplexity.ai/docs/admin/safety-identifiers | undated page | full |
| Docs: Rate Limits & Usage Tiers | https://docs.perplexity.ai/docs/admin/rate-limits-usage-tiers | undated page | part (tiers and Orchestrator and Agent API limits) |
| Docs: Projects & Billing | https://docs.perplexity.ai/docs/getting-started/projects | undated page | full |
| Docs: Perplexity Computer MCP Server | https://docs.perplexity.ai/docs/getting-started/integrations/computer-mcp-server | undated page | part (to the MCP Tasks section) |
| Docs: People Search (Agent API) | https://docs.perplexity.ai/docs/agent-api/tools/people-search | undated page | part (overview, coverage, privacy notice, settings) |
| Docs: AWS Marketplace | https://docs.perplexity.ai/docs/resources/aws-marketplace | undated page | full |
| Docs: Monitors, Overview | https://docs.perplexity.ai/docs/monitors/overview | undated page | part (overview and quickstart) |
| Docs: Perplexity web search in Hermes | https://docs.perplexity.ai/docs/getting-started/integrations/hermes | undated page | part (opening and requirements) |
| Docs: Get in Touch | https://docs.perplexity.ai/docs/resources/discussions | undated page | full |
| perplexity-py repository README | https://raw.githubusercontent.com/perplexityai/perplexity-py/main/README.md | no date shown | part (searched by keyword and the sections quoted) |
| perplexity-py repository LICENSE (Apache 2.0) | https://raw.githubusercontent.com/perplexityai/perplexity-py/main/LICENSE | January 2004 (date of the standard licence) | part (heading and last lines) |
| modelcontextprotocol repository README (API Platform MCP Server) | https://raw.githubusercontent.com/perplexityai/modelcontextprotocol/main/README.md | no date shown | part (first 90 lines) |
| modelcontextprotocol repository LICENSE (MIT) | https://raw.githubusercontent.com/perplexityai/modelcontextprotocol/main/LICENSE | copyright 2025 | full |
| api-cookbook repository README | https://raw.githubusercontent.com/perplexityai/api-cookbook/main/README.md | no date shown | full |

- **Applies to:** client library

  > Apache License Version 2.0, January 2004 http://www.apache.org/licenses/ TERMS AND CONDITIONS FOR USE, REPRODUCTION, AND DISTRIBUTION 1.

  perplexity-py repository LICENSE (Apache 2.0), https://raw.githubusercontent.com/perplexityai/perplexity-py/main/LICENSE, January 2004 (date of the standard licence); read 22 December 2026. Covers: licence of the client library.

- The supplied Terms of Service and Acceptable Use Policy show “Effective: January 1, 2027”, a date after the day of reading, and each links, by the words “Read the current Terms” and “Read the current AUP”, to another version (https://www.perplexity.ai/hub/legal/terms-of-service-prior-2026-01-23 and https://www.perplexity.ai/hub/legal/aup-prior-2025-07-08). Those two versions were not supplied. Every quotation from the two documents is from the version effective January 1, 2027.

- Documents located by address and not read: https://www.perplexity.ai/hub/legal/enterprise-terms-of-service and the others listed in L. Effective dates: not read.

- **Applies to:** API

  > Retention, use, and security practices vary by API, model, and account configuration, so this page should be read together with the [API Terms of Service](https://www.perplexity.ai/hub/legal/perplexity-api-terms-of-service), applicable product-specific terms, the [Data Processing Addendum](https://www.perplexity.ai/hub/legal/dpa), and any written agreement between you and Perplexity. […] This section is provided for convenience and does not modify the API Terms of Service, product-specific terms, the Data Processing Addendum, third-party model provider terms, or any other agreement between you and Perplexity. Where those documents differ, they control.

  Docs: Privacy & Security, https://docs.perplexity.ai/docs/resources/privacy-security, undated page; read 22 December 2026. Covers: which documents govern the API and which prevail.

- **Applies to:** models of other providers

  > **Third-party model terms apply:** Models served by third-party providers are also subject to those [providers' terms and policies](https://www.perplexity.ai/hub/legal/third-party-models). Some providers require limited retention as a condition of offering their models.

  Docs: Privacy & Security, https://docs.perplexity.ai/docs/resources/privacy-security, undated page; read 22 December 2026. Covers: model providers' terms.

- **Applies to:** Pro, Max, API

  > API credits are purchased separately from Perplexity Pro and Max subscriptions. A subscription does not include API credits and is not required to use the API.

  Docs: Projects & Billing, https://docs.perplexity.ai/docs/getting-started/projects, undated page; read 22 December 2026. Covers: the subscription and the API are separate purchases.

- **Applies to:** consumer account (free, Pro, Max)

  > These Terms do not govern use of the Company’s APIs (which are governed by the Perplexity API Terms of Service located here: https://www.perplexity.ai/hub/legal/perplexity-api-terms-of-service) or Perplexity Enterprise (which is governed by the Perplexity Enterprise Terms and Conditions located here: https://www.perplexity.ai/hub/legal/enterprise-terms-of-service). The Perplexity Acceptable Use Policy forms part of these Terms.

  Perplexity Terms of Service, opening, https://www.perplexity.ai/hub/legal/terms-of-service, effective January 1, 2027 (not yet in effect on 22 December 2026; see A); copy supplied by a person on 22 December 2026. Covers: which terms govern the consumer services, the API and Enterprise.

- **Applies to:** consumer account (free, Pro, Max)

  > If you use the Services on behalf of a company or other entity then “you” includes you and that entity, and you represent and warrant that (a) you are an authorized representative of the entity with the authority to bind the entity to these Terms, and (b) you agree to these Terms on the entity’s behalf.

  Perplexity Terms of Service, opening, https://www.perplexity.ai/hub/legal/terms-of-service, effective January 1, 2027 (not yet in effect on 22 December 2026; see A); copy supplied by a person on 22 December 2026. Covers: use on behalf of an organization.

- **Applies to:** consumer account (free, Pro, Max)

  > We may modify these Terms from time to time in which case we will update the “Effective” date at the top of these Terms. If we make changes that are material, we will use reasonable efforts to attempt to notify you, such as by e-mail and/or by placing a prominent notice on the first page of the Website. However, it is your sole responsibility to review these Terms from time to time to view any such changes. The updated Terms will be effective as of the time of posting, or such later date as may be specified in the updated Terms. Your continued access or use of the Services after the modifications have become effective will be deemed your acceptance of the modified Terms.

  Perplexity Terms of Service, §11.2, https://www.perplexity.ai/hub/legal/terms-of-service, effective January 1, 2027 (not yet in effect on 22 December 2026; see A); copy supplied by a person on 22 December 2026. Covers: changes to the terms.

- **Applies to:** API

  > Please note that this Agreement is applicable to Perplexity’s API customers only, not Perplexity’s other customers or free users. Therefore, for the purposes of this Agreement, the Services include only the Perplexity API services and not any other products or services that may be offered by Perplexity from time to time, such as Perplexity Enterprise Pro, Perplexity’s website and the Perplexity ProShop feature.

  Perplexity API Terms of Service, opening, https://www.perplexity.ai/hub/legal/perplexity-api-terms-of-service, last updated January 23, 2026; copy supplied by a person on 22 December 2026. Covers: the API terms cover the API only.

- **Applies to:** API

  > Customer has no right or license to, and shall not (nor permit others, including end users of the Customer Applications, to), directly or indirectly use the Services, Outputs or API Platform in a manner that violates Perplexity’s Acceptable Use Policy (“AUP”), available at www.perplexity.ai/hub/legal/aup (which is hereby incorporated into this Agreement by reference). For clarity and without limitation, for purposes of the foregoing sentence, the phrase “directly or indirectly use the Services” includes using the Customer Applications to the extent the Customer Applications use the Services.

  Perplexity API Terms of Service, §2.4, https://www.perplexity.ai/hub/legal/perplexity-api-terms-of-service, last updated January 23, 2026; copy supplied by a person on 22 December 2026. Covers: the usage policy is part of the API terms.

- **Applies to:** all accounts whose agreement includes the policy

  > Please note that this Policy is incorporated into the terms and conditions or other agreement that you have entered into with Perplexity (or an authorized third-party distributor) that governs your use of the Services. This Policy applies to your use of the Services, including any content or other results generated by the Services (“Output”) and tasks the Services may perform on your behalf (“Agentic Actions”). This Policy also applies when you use the Services through an integration or as a component of another product or service. You must not direct, enable or help another person to do anything that this Policy prohibits.

  Perplexity Acceptable Use Policy, opening, https://www.perplexity.ai/hub/legal/aup, effective January 1, 2027 (not yet in effect on 22 December 2026; see A); copy supplied by a person on 22 December 2026. Covers: what the usage policy covers.

- **Applies to:** API, models of other providers

  > In addition to these Terms and Conditions, Third-Party Models are subject to the terms and policies (“Third-Party Terms”), listed at perplexity.ai/hub/legal/third-party-models (“Third-Party Models & Terms List”). Customer agrees to comply with Third-Party Terms, to the extent Customer uses the corresponding Third-Party Model via the Services, Customer acknowledges that Perplexity does not control the Third-Party Providers or their Third-Party Terms, and Customer therefore agrees that, notwithstanding anything in this Agreement to the contrary; (a) Perplexity may update the Third-Party Models & Terms List as necessary to accurately reflect all relevant Third-Party Terms (including if Perplexity adds new Third-Party Models to the Services subject to new Third-Party Terms); (b) any such updates, and any updates to the Third-Party Terms themselves, shall be effective on the date Customer is notified (or otherwise becomes aware) of the update; and (c) if Customer disagrees with any Third-Party Terms, Customer’s sole recourse is to (and Customer must) cease all use of the relevant Third-Party Model via the Services.

  Perplexity API Terms of Service, §2.6, https://www.perplexity.ai/hub/legal/perplexity-api-terms-of-service, last updated January 23, 2026; copy supplied by a person on 22 December 2026. Covers: model providers’ terms.

- **Applies to:** consumer account and API

  > Please note: depending on your plan (e.g., free, pro), specific query and settings, the Services may use some, all or none of the below models. To the extent you do not have access to a model listed below or it is not used in connection with a particular query, that model’s terms do not apply to you or your particular query (as applicable).

  Third-Party Models & Terms, opening, https://www.perplexity.ai/hub/legal/third-party-models, last updated November 25, 2025; copy supplied by a person on 22 December 2026. Covers: when a model provider’s terms apply. The page’s table then names OpenAI, Microsoft, Anthropic, Google, Amazon Web Services, Meta and x-AI, with addresses of their terms and policies.

- **Applies to:** API

  > Perplexity may update this Agreement from time to time, with such updates becoming effective upon notice to the Customer (or when the Customer otherwise becomes aware of the update). Perplexity will use commercially reasonable efforts to provide the Customer with prior written notice of any update that materially and adversely affects the Customer’s rights or obligations. By continuing to access or use the Services or API Platform after receiving notice of an update to this Agreement (or otherwise becoming aware of the update), Customer agrees to be bound by the revised Agreement.

  Perplexity API Terms of Service, §11.12, https://www.perplexity.ai/hub/legal/perplexity-api-terms-of-service, last updated January 23, 2026; copy supplied by a person on 22 December 2026. Covers: changes to the API terms.

- **Applies to:** API and business customers whose agreement names the addendum

  > This Data Processing Addendum (“DPA”) forms part of and is incorporated into any terms of service or other agreement between Perplexity AI, Inc. (“Perplexity”) and a business customer (“Customer”) that expressly references it (each such agreement, as updated from time to time, an “Agreement”) […] Certain Services (including but not limited to the Embeddings API and Perplexity Search) may operate under data postures that differ from this DPA, and with respect to those Services and the treatment of data processed through them, the applicable product-specific terms shall govern and control over this DPA.

  Perplexity Data Processing Addendum, opening, https://www.perplexity.ai/hub/legal/dpa, last updated August 13, 2026; copy supplied by a person on 22 December 2026. Covers: where the data addendum applies.

## B. Credential

- **Applies to:** API

  > 1. Get your Perplexity API Key from the [API Portal](https://console.perplexity.ai)

  modelcontextprotocol repository README (API Platform MCP Server), https://raw.githubusercontent.com/perplexityai/modelcontextprotocol/main/README.md, no date shown; read 22 December 2026. Covers: the key and where it is made.

- **Applies to:** API

  > Embeddings are base64-encoded signed int8 values by default; decode one with `numpy.frombuffer(base64.b64decode(embedding), dtype=numpy.int8)` and compare with cosine similarity. ## Chat Completions The full API of this library can be found in [api.md](api.md). ```python import os from perplexity import Perplexity client = Perplexity( api_key=os.environ.get("PERPLEXITY_API_KEY"), # This is the default and can be omitted ) stream_chunk = client.chat.completions.create( messages=[ { "role": "user", "content": "Tell me about the latest developments in AI", } ], model="sonar", ) print(stream_chunk.id) ``` While you can provide an `api_key` keyword argument, we recommend using [python-dotenv](https://pypi.org/project/python-dotenv/) to add `PERPLEXITY_API_KEY="My API Key"` to your `.env` file so that your API Key is not stored in source control.

  perplexity-py repository README, https://raw.githubusercontent.com/perplexityai/perplexity-py/main/README.md, no date shown; read 22 December 2026. Covers: keeping the key.

- **Applies to:** API

  > The Agent Plugins format does not carry secrets, so set the `PERPLEXITY_API_KEY` environment variable through your client's plugin or MCP settings.

  modelcontextprotocol repository README (API Platform MCP Server), https://raw.githubusercontent.com/perplexityai/modelcontextprotocol/main/README.md, no date shown; read 22 December 2026. Covers: keeping the key in other clients.

- An expiry date for a key: not addressed in: Perplexity API Terms of Service, API Key Management, Projects & Billing. Whether the key shows the kind of account: not addressed in the same documents; keys belong to a project, and the API is bought apart from the subscriptions (see A).

- **Applies to:** API

  > **API keys are shown only once.** When you create an API key — through the console or programmatically — the full token is returned at that moment and **cannot be retrieved again**. Save it immediately to a secure location before closing the page or response.

  Docs: API Key Management, https://docs.perplexity.ai/docs/admin/api-key-management, undated page; read 22 December 2026. Covers: how a key is made and shown.

- **Applies to:** API

  > API keys should be treated as sensitive credentials. Store them securely and never expose them in client-side code or public repositories. […] Never hardcode API keys in your source code. Store them in environment variables or secure secret management systems.

  Docs: API Key Management, https://docs.perplexity.ai/docs/admin/api-key-management, undated page; read 22 December 2026. Covers: where a key may be kept.

- **Applies to:** API

  > **Never expose API keys in:** * Client-side JavaScript code * Mobile applications * Public repositories * Log files or error messages * URLs or query parameters

  Docs: API Key Management, https://docs.perplexity.ai/docs/admin/api-key-management, undated page; read 22 December 2026. Covers: places the page says a key must not be shown.

- **Applies to:** API

  > Rotate your API keys regularly (e.g., every 90 days) to minimize the impact of potential compromises.

  Docs: API Key Management, https://docs.perplexity.ai/docs/admin/api-key-management, undated page; read 22 December 2026. Covers: renewal by the user.

- **Applies to:** API

  > API keys are your credentials for accessing the Perplexity API. Each key: * **Authenticates your requests** to the Perplexity API * **Tracks usage** for attribution * **Can be revoked** for security purposes * **Should be kept secure** and never shared publicly

  Docs: Projects & Billing, https://docs.perplexity.ai/docs/getting-started/projects, undated page; read 22 December 2026. Covers: a key and its use.

- **Applies to:** Perplexity account, Computer MCP Server

  > The Computer MCP Server authenticates with your Perplexity account over OAuth 2.1 using Authorization Code with `S256` PKCE, Dynamic Client Registration, and scope `asi:query`. No API key is needed, and Perplexity API key bearer tokens are rejected.

  Docs: Perplexity Computer MCP Server, https://docs.perplexity.ai/docs/getting-started/integrations/computer-mcp-server, undated page; read 22 December 2026. Covers: sign-in token instead of a key.

- **Applies to:** API

  > “API Key” means each unique identifier or credential issued by Perplexity to Customer through the API Platform that enables Customer to use the Services. For avoidance of doubt, each API Key is Perplexity’s Confidential Information. […] “API Platform” means Perplexity’s proprietary API integration platform, intended to facilitate Customer’s connection of the Services to the Customer Applications by providing access to API Documentation, generation of API Keys, and a mechanism for the automatic payment of Fees (as defined in Section 4.1).

  Perplexity API Terms of Service, §1.2 and §1.3, https://www.perplexity.ai/hub/legal/perplexity-api-terms-of-service, last updated January 23, 2026; copy supplied by a person on 22 December 2026. Covers: the key, and that it is confidential information of the provider.

- **Applies to:** API

  > The Receiving Party agrees: (i) to protect the confidentiality of the Disclosing Party’s Confidential Information with at least the same degree of care that it utilizes with respect to its own similar confidential information but in no event less than a reasonable level of care; (ii) not to disclose or otherwise permit any other person or entity access to, in any manner, the Confidential Information, or any part thereof in any form whatsoever, except that such disclosure or access shall be permitted to employees of the Receiving Party (and, where the Receiving Party is Perplexity, subcontractors and service providers as necessary for the provision of the Services) bound by confidentiality requirements obligating them to maintain the confidentiality of the confidential information of third parties in the Receiving Party’s possession with obligations of confidentiality at least as restrictive as those in this Agreement; (iii) to notify the Disclosing Party promptly and in writing of the circumstances surrounding any suspected possession, use or knowledge of the Confidential Information or any part thereof at any location or by any person or entity other than those authorized by this Agreement; and (iv) not to use the Confidential Information for any purpose other than as explicitly set forth herein.

  Perplexity API Terms of Service, §5.2, https://www.perplexity.ai/hub/legal/perplexity-api-terms-of-service, last updated January 23, 2026; copy supplied by a person on 22 December 2026. Covers: how confidential information, which includes a key (§1.2), is to be kept and who may have it.

- **Applies to:** API

  > Authorized Users may not make their individual accounts accessible to other Customer personnel or to third parties, and Customer shall promptly notify Perplexity if Customer becomes aware of any unauthorized access to, or use of, an Authorized User’s account or any API Key. All access to, and use of, the API Platform via an Authorized User’s account shall be treated as access and use by such Authorized User, and all use of the API Keys shall be treated as use by Customer.

  Perplexity API Terms of Service, §2.2, https://www.perplexity.ai/hub/legal/perplexity-api-terms-of-service, last updated January 23, 2026; copy supplied by a person on 22 December 2026. Covers: who may hold the account, and duty to report unauthorized use of a key.

- **Applies to:** consumer account (free, Pro, Max)

  > To use certain of the Services, you need to create an account or link another account, such as your Apple or Google account (“Account”). You agree to provide us with accurate, complete and updated information for your Account. You can access, edit and update your Account through the settings page of your Account profile. You are solely responsible for any activity on your Account and for maintaining the confidentiality and security of your password. We are not liable for any acts or omissions by you in connection with your Account. You must immediately notify us through the Help Center if you know or have any reason to suspect that your Account or password has been stolen, misappropriated or otherwise compromised, or in case of any actual or suspected unauthorized use of your Account.

  Perplexity Terms of Service, §2.1, https://www.perplexity.ai/hub/legal/terms-of-service, effective January 1, 2027 (not yet in effect on 22 December 2026; see A); copy supplied by a person on 22 December 2026. Covers: the consumer account and its password.

- **Applies to:** consumer account (free, Pro, Max)

  > You are responsible for selecting a unique and complex password and keeping it confidential. You are responsible for any access to or use of your account by someone who has obtained your password, whether or not you approved of such access or use. Notify us of unauthorized use of your password or account immediately.

  Perplexity Privacy Notice, How We Protect and Retain Data, https://www.perplexity.ai/hub/legal/privacy-notice, last updated October 23, 2026; copy supplied by a person on 22 December 2026. Covers: keeping the password.

- Enterprise Pro: not read: Perplexity Enterprise Terms and Conditions and the enterprise product terms were not supplied (see L).

**API**

> “Projects help organize your keys and manage access across different teams or environments. […] You can create multiple keys within each project for different purposes or environments.”

— Docs: API Key Management, https://docs.perplexity.ai/docs/admin/api-key-management, undated page, read 22 December 2026.
## C. Use through other software

- **Applies to:** API

  > The official MCP server implementation for the Perplexity API Platform, providing AI assistants with real-time web search, reasoning, and research capabilities through the [Agent API](https://docs.perplexity.ai/docs/agent-api/quickstart), the Search API, and the [Context API](https://docs.perplexity.ai/docs/context/quickstart).

  modelcontextprotocol repository README (API Platform MCP Server), https://raw.githubusercontent.com/perplexityai/modelcontextprotocol/main/README.md, no date shown; read 22 December 2026. Covers: use through other AI assistants.

- **Applies to:** API

  > Most clients can be configured manually using the same `mcpServers` wrapper in their client config (as shown for Cursor).

  modelcontextprotocol repository README (API Platform MCP Server), https://raw.githubusercontent.com/perplexityai/modelcontextprotocol/main/README.md, no date shown; read 22 December 2026. Covers: other clients.

- **Applies to:** API

  > The Perplexity Python library provides convenient access to the Perplexity REST API from any Python 3.10+ application.

  perplexity-py repository README, https://raw.githubusercontent.com/perplexityai/perplexity-py/main/README.md, no date shown; read 22 December 2026. Covers: use from the user's own applications.

- **Applies to:** Perplexity account, Computer MCP Server

  > The Perplexity Computer MCP Server connects AI assistants to [Perplexity Computer](https://www.perplexity.ai/computer), a general-purpose AI agent that can complete virtually any task on your behalf. Through the Model Context Protocol, your MCP client can delegate complex, multi-step work to Computer and receive structured results. […] Computer usage is billed against your Perplexity account credits. If your balance is insufficient, Computer returns `insufficient_credits` with a link to manage billing.

  Docs: Perplexity Computer MCP Server, https://docs.perplexity.ai/docs/getting-started/integrations/computer-mcp-server, undated page; read 22 December 2026. Covers: a Perplexity account used through other assistants.

- **Applies to:** Perplexity account, Computer MCP Server

  > Any client that supports remote MCP servers over Streamable HTTP can connect […] Redirect URIs must be `http://localhost` or `http://127.0.0.1` callbacks, or a callback on the server's allowlist. The server rejects other redirect URIs.

  Docs: Perplexity Computer MCP Server, https://docs.perplexity.ai/docs/getting-started/integrations/computer-mcp-server, undated page; read 22 December 2026. Covers: which clients may connect.

- **Applies to:** API

  > Point an OpenAI client at `https://api.perplexity.ai/v1` with your Perplexity API key and call `client.responses.create()`.

  Docs: Frequently Asked Questions, https://docs.perplexity.ai/docs/resources/faq, undated page; read 22 December 2026. Covers: other providers' client software pointed at the API.

- Use from a server and not the user's own machine: the pages quoted in B speak of environment variables, secret managers and pipelines for keys; no sentence naming servers as allowed or not allowed was found in: Perplexity API Terms of Service, Perplexity Terms of Service, Perplexity Acceptable Use Policy, API Key Management, Projects & Billing, Frequently Asked Questions.

- **Applies to:** API

  > “Customer Applications” means each software application that Customer integrates with the Services pursuant to Section 2.1. […] Subject to the terms and conditions of this Agreement and Customer’s compliance herewith, Customer may, on a non-exclusive, non-sublicensable and non-transferable basis during the term of this Agreement, (i) internally use the API Documentation solely for purposes of enabling and maintaining the integration between the Customer Applications and the Services, (ii) use the Services and the API Keys solely to submit Input (as defined in Section 2.3 below) to the Service, receive Output (as defined in Section 2.3 below) from the Service, and display such Output, in each case, solely within the Customer Applications in accordance with the API Documentation, and (iii) access and use the API Platform solely as necessary to accomplish (i) and (ii) and manage the payment of the Fees.

  Perplexity API Terms of Service, §1.4 and §2.1, https://www.perplexity.ai/hub/legal/perplexity-api-terms-of-service, last updated January 23, 2026; copy supplied by a person on 22 December 2026. Covers: use through the customer’s own applications, and its bounds.

- **Applies to:** all accounts whose agreement includes the policy

  > This Policy also applies when you use the Services through an integration or as a component of another product or service.

  Perplexity Acceptable Use Policy, opening, https://www.perplexity.ai/hub/legal/aup, effective January 1, 2027 (not yet in effect on 22 December 2026; see A); copy supplied by a person on 22 December 2026. Covers: use through an integration or another product.

- **Applies to:** consumer account (free, Pro, Max)

  > We hereby permit you to use the Services for purposes that comply with these Terms and our Acceptable Use Policy located at https://www.perplexity.ai/hub/legal/aup. If any software, content or other materials owned or controlled by us are distributed to you as part of your use of the Services, we hereby grant you a personal, non-assignable, non-sublicensable, non-transferrable, and non-exclusive right and license to access and display such software, content and materials provided to you as part of the Services (and right to download a single copy of the App onto your applicable equipment or device), in each case for the sole purpose of enabling you to use the Services as permitted by these Terms.

  Perplexity Terms of Service, §5.1, https://www.perplexity.ai/hub/legal/terms-of-service, effective January 1, 2027 (not yet in effect on 22 December 2026; see A); copy supplied by a person on 22 December 2026. Covers: the right to use the consumer services.

- **Applies to:** consumer account (free, Pro, Max)

  > In addition to our Acceptable Use Policy located at https://www.perplexity.ai/hub/legal/aup, you may not do any of the following in connection with your use of the Services (including Agentic Actions), unless applicable laws or regulations prohibit these restrictions or you have our written permission to do so: […] use automation software (bots), scripts, hacks, modifications (mods) or any other unauthorized third-party software to modify the Services, or bypass or evade usage limits or access restrictions;

  Perplexity Terms of Service, §5.2(d), https://www.perplexity.ai/hub/legal/terms-of-service, effective January 1, 2027 (not yet in effect on 22 December 2026; see A); copy supplied by a person on 22 December 2026. Covers: other software and usage limits.

- **Applies to:** consumer account (free, Pro, Max)

  > In addition to our Acceptable Use Policy located at https://www.perplexity.ai/hub/legal/aup, you may not do any of the following in connection with your use of the Services (including Agentic Actions), unless applicable laws or regulations prohibit these restrictions or you have our written permission to do so: […] use any robot, spider, crawler, scraper, or other automatic device, process, software or query that intercepts, “mines,” scrapes, extracts, or otherwise accesses the Services to monitor, extract, copy or collect information or data from or through the Services, or engage in any manual process to do the same; […] access or use the Services in any way not expressly permitted by these Terms.

  Perplexity Terms of Service, §5.2(l) and (q), https://www.perplexity.ai/hub/legal/terms-of-service, effective January 1, 2027 (not yet in effect on 22 December 2026; see A); copy supplied by a person on 22 December 2026. Covers: automatic devices, processes and software, and ways not expressly permitted.

- Enterprise Pro: not read: Perplexity Enterprise Terms and Conditions and the enterprise product terms were not supplied (see L).

**API, through the provider's MCP server**

> “There are two ways to authenticate: * **Sign in with Perplexity (OAuth):** add the server without credentials and start sign-in from your client. In your browser, sign in to Perplexity, choose the API organization to bill, and approve the connection. See the client tabs below for where to start sign-in. * **API key:** send your key as a bearer token. Use this for clients that do not support OAuth, or for server-side setups such as the Anthropic API MCP connector.”

— Docs: Perplexity MCP Server, https://docs.perplexity.ai/docs/getting-started/integrations/mcp-server.md, undated page, read 22 December 2026.

**API, through the provider's MCP server**

> “Signing in uses your regular Perplexity account. During sign-in you choose which API organization the connection bills to. * **API usage only.** The connection can call the Perplexity API on behalf of that organization. It cannot create API keys, view balances, or manage the organization. * **Needs an API organization.** You must be an admin of an API organization that can pay for usage. If you do not have one, the sign-in page links you to create one in the console.”

— Docs: Perplexity MCP Server, https://docs.perplexity.ai/docs/getting-started/integrations/mcp-server.md, undated page, read 22 December 2026.

**API, through the provider's MCP server**

> “Using the Model Context Protocol (MCP), you can integrate real-time web search, conversational AI, and advanced reasoning into any MCP-compatible client.”

— Docs: Perplexity MCP Server, https://docs.perplexity.ai/docs/getting-started/integrations/mcp-server.md, undated page, read 22 December 2026.
## D. Who may use it

- **Applies to:** API

  > A **Project** is your organization's workspace in the Perplexity API Portal. It allows you to: * **Manage billing** and payment methods for API usage * **Create and control API keys** for accessing the Perplexity API * **Invite team members** and control their permissions (optional) […] Admins can invite team members to the organization with specific roles: **Admin** or **Member**.

  Docs: Projects & Billing, https://docs.perplexity.ai/docs/getting-started/projects, undated page; read 22 December 2026. Covers: several people in one organization.

- **Applies to:** API

  > If your application serves many end users through one API organization, send the `Perplexity-Safety-Identifier` header with each request. Use a stable ID that your application assigns to the end user who triggered the request.

  Docs: Safety Identifiers, https://docs.perplexity.ai/docs/admin/safety-identifiers, undated page; read 22 December 2026. Covers: an application with many end users.

- Volunteers or members of a group: not addressed in: Perplexity API Terms of Service, Perplexity Terms of Service, Perplexity Acceptable Use Policy, Projects & Billing, API Key Management, Safety Identifiers, Frequently Asked Questions. A sentence that names sharing one consumer account between several people: not addressed in: Perplexity Terms of Service, Perplexity Acceptable Use Policy; the passages on accounts and on use by others are quoted in B and below.

- **Applies to:** API

  > Perplexity shall enable Customer to create one or more accounts through which personnel of Customer that Customer designates may access the API Platform (“Authorized Users”). Customer shall ensure its Authorized Users comply with all obligations and restrictions applicable to Customer set forth in this Agreement, and any violation of any obligations or restrictions by any Authorized User shall be treated as a violation by Customer hereunder. […] References to “Customer” herein shall be deemed to include Customer, Customer’s Authorized Users and end users of the Customer Applications, where applicable.

  Perplexity API Terms of Service, §2.2, https://www.perplexity.ai/hub/legal/perplexity-api-terms-of-service, last updated January 23, 2026; copy supplied by a person on 22 December 2026. Covers: personnel of a customer, and end users of its applications.

- **Applies to:** API

  > Please carefully read these Terms and Conditions (“Agreement”), which form a binding contract between the organization on whose behalf you are accessing or using the Services (“Customer”) and Perplexity AI, Inc. (“Perplexity”), before using the Services. By accessing or using the Services you agree, on behalf of Customer, that Customer is bound by this Agreement.

  Perplexity API Terms of Service, opening, https://www.perplexity.ai/hub/legal/perplexity-api-terms-of-service, last updated January 23, 2026; copy supplied by a person on 22 December 2026. Covers: the API contract is with an organization.

- **Applies to:** consumer account (free, Pro, Max)

  > You must be at least 18 years old and legally an adult under the laws where you live to use the Services. If the age of adulthood where you live is higher than 18, you must meet that higher age requirement. By using the Services, you represent and warrant that you meet these requirements.

  Perplexity Terms of Service, §1.1, https://www.perplexity.ai/hub/legal/terms-of-service, effective January 1, 2027 (not yet in effect on 22 December 2026; see A); copy supplied by a person on 22 December 2026. Covers: age.

- **Applies to:** consumer account (free, Pro, Max)

  > If any software, content or other materials owned or controlled by us are distributed to you as part of your use of the Services, we hereby grant you a personal, non-assignable, non-sublicensable, non-transferrable, and non-exclusive right and license to access and display such software, content and materials provided to you as part of the Services (and right to download a single copy of the App onto your applicable equipment or device), in each case for the sole purpose of enabling you to use the Services as permitted by these Terms.

  Perplexity Terms of Service, §5.1, https://www.perplexity.ai/hub/legal/terms-of-service, effective January 1, 2027 (not yet in effect on 22 December 2026; see A); copy supplied by a person on 22 December 2026. Covers: a personal licence to the software and content supplied with the consumer services.

- **Applies to:** consumer account (free, Pro, Max)

  > In addition to our Acceptable Use Policy located at https://www.perplexity.ai/hub/legal/aup, you may not do any of the following in connection with your use of the Services (including Agentic Actions), unless applicable laws or regulations prohibit these restrictions or you have our written permission to do so: […] access or use the Services (or allow others to access or use the Services) in any manner that could disable, overburden, damage, degrade, disrupt or impair the Services or interfere with any other party’s access to or use of the Services or use any device, software or routine that causes the same; […] access or use the Services (or allow others to access or use the Services) in any manner that is fraudulent or has any unlawful or fraudulent purpose or effect;

  Perplexity Terms of Service, §5.2(e) and (f), https://www.perplexity.ai/hub/legal/terms-of-service, effective January 1, 2027 (not yet in effect on 22 December 2026; see A); copy supplied by a person on 22 December 2026. Covers: use by others whom the user allows.

- **Applies to:** all accounts whose agreement includes the policy

  > You must not access, deploy or use the Services to conduct or facilitate any activity that poses a significant threat to individuals or society (whether or not it is expressly illegal in your jurisdiction). For example, you may not access, deploy or use the Services to: […] Provide services targeted to users under the age of 13;

  Perplexity Acceptable Use Policy, §2, item 4, https://www.perplexity.ai/hub/legal/aup, effective January 1, 2027 (not yet in effect on 22 December 2026; see A); copy supplied by a person on 22 December 2026. Covers: services for children.

- Enterprise Pro: not read: Perplexity Enterprise Terms and Conditions and the enterprise product terms were not supplied (see L).

**API**

> “Use an opaque ID, such as your internal user ID. Never send personal information.”

— Docs: Safety Identifiers, https://docs.perplexity.ai/docs/admin/safety-identifiers, undated page, read 22 December 2026.
## E. Serving others

- **Applies to:** MCP server program

  > MIT License Copyright (c) 2025 perplexity Permission is hereby granted, free of charge, to any person obtaining a copy of this software and associated documentation files (the "Software"), to deal in the Software without restriction, including without limitation the rights to use, copy, modify, merge, publish, distribute, sublicense, and/or sell copies of the Software, and to permit persons to whom the Software is furnished to do so, subject to the following conditions: The above copyright notice and this permission notice shall be included in all copies or substantial portions of the Software.

  modelcontextprotocol repository LICENSE (MIT), https://raw.githubusercontent.com/perplexityai/modelcontextprotocol/main/LICENSE, copyright 2025; read 22 December 2026. Covers: the MCP server's own code.

- Proxying, by that word: not addressed in: Perplexity API Terms of Service, Perplexity Terms of Service, Perplexity Acceptable Use Policy, Safety Identifiers, Projects & Billing, Privacy & Security, Frequently Asked Questions. Passages on resale, sublicensing, end users and acting for others are quoted below.

- **Applies to:** API

  > Without this header, Perplexity and its model providers can attribute a request only to your API organization. If one of your end users violates the [Perplexity API Terms of Service](https://www.perplexity.ai/hub/legal/perplexity-api-terms-of-service) or a [model provider's terms](https://www.perplexity.ai/hub/legal/third-party-models), we may have to restrict your whole organization. With the header, we can block just that end user, and the rest of your traffic continues to work.

  Docs: Safety Identifiers, https://docs.perplexity.ai/docs/admin/safety-identifiers, undated page; read 22 December 2026. Covers: an application serving end users, and what is done on a violation.

- **Applies to:** API

  > Customer may, on a non-exclusive, non-sublicensable and non-transferable basis during the term of this Agreement, […] (ii) use the Services and the API Keys solely to submit Input (as defined in Section 2.3 below) to the Service, receive Output (as defined in Section 2.3 below) from the Service, and display such Output, in each case, solely within the Customer Applications in accordance with the API Documentation,

  Perplexity API Terms of Service, §2.1(ii), https://www.perplexity.ai/hub/legal/perplexity-api-terms-of-service, last updated January 23, 2026; copy supplied by a person on 22 December 2026. Covers: showing output inside the customer’s applications; the right cannot be sublicensed or transferred.

- **Applies to:** API

  > For clarity and without limitation, for purposes of the foregoing sentence, the phrase “directly or indirectly use the Services” includes using the Customer Applications to the extent the Customer Applications use the Services.

  Perplexity API Terms of Service, §2.4, https://www.perplexity.ai/hub/legal/perplexity-api-terms-of-service, last updated January 23, 2026; copy supplied by a person on 22 December 2026. Covers: the usage policy reaches end users through the customer’s applications.

- **Applies to:** all accounts whose agreement includes the policy

  > This means you must not access, deploy or use the Services to: […] Copy, distribute, rent, lease, lend, license, transfer, sell or make derivative works of the Services or any related materials or use any of the foregoing on a service bureau or similar basis; […] Create or make available any products or services competitive with, similar to, or that would otherwise be a substitute for the Services (or the third-party AI models used in the Services), except with Perplexity’s express prior written permission;

  Perplexity Acceptable Use Policy, §3, items 1 and 5, https://www.perplexity.ai/hub/legal/aup, effective January 1, 2027 (not yet in effect on 22 December 2026; see A); copy supplied by a person on 22 December 2026. Covers: resale, service bureau use and competing products.

- **Applies to:** all accounts whose agreement includes the policy

  > You must not access, deploy or use the Services to conduct or facilitate any activity that poses a significant threat to individuals or society (whether or not it is expressly illegal in your jurisdiction). For example, you may not access, deploy or use the Services to: […] or provide chatbot services without disclosing to end users that they are interacting with AI (unless it is obvious from the context);

  Perplexity Acceptable Use Policy, §2, item 2, https://www.perplexity.ai/hub/legal/aup, effective January 1, 2027 (not yet in effect on 22 December 2026; see A); copy supplied by a person on 22 December 2026. Covers: telling end users that they are dealing with AI.

- **Applies to:** consumer account (free, Pro, Max)

  > In addition to our Acceptable Use Policy located at https://www.perplexity.ai/hub/legal/aup, you may not do any of the following in connection with your use of the Services (including Agentic Actions), unless applicable laws or regulations prohibit these restrictions or you have our written permission to do so: […] download, modify, copy, distribute, transmit, display, perform, reproduce, duplicate, publish, license, create derivative works from, or offer for sale any information contained on, or obtained from or through, the Services, except for temporary files that are automatically cached by your web browser for display purposes, or as otherwise expressly permitted in these Terms; […] access or use the Services to develop any products or services that compete with the Services (including to develop or train any artificial intelligence or machine learning technologies or models);

  Perplexity Terms of Service, §5.2(a) and (i), https://www.perplexity.ai/hub/legal/terms-of-service, effective January 1, 2027 (not yet in effect on 22 December 2026; see A); copy supplied by a person on 22 December 2026. Covers: copying, publishing or selling what is obtained from the services, and competing products.

- **Applies to:** consumer account (free, Pro, Max)

  > The Services may carry out tasks on your behalf, including but not limited to sending messages, submitting forms, making purchases, scheduling events, booking travel, or creating, changing or deleting files (“Agentic Actions”). Agentic Actions are part of the Services. When you request an Agentic Action, you authorize the Services to act on your behalf.

  Perplexity Terms of Service, §1.3, https://www.perplexity.ai/hub/legal/terms-of-service, effective January 1, 2027 (not yet in effect on 22 December 2026; see A); copy supplied by a person on 22 December 2026. Covers: the services acting for the user.

- **Applies to:** API

  > Customer may not assign any of its rights or obligations under this Agreement without the prior written consent of Perplexity.

  Perplexity API Terms of Service, §11.4, https://www.perplexity.ai/hub/legal/perplexity-api-terms-of-service, last updated January 23, 2026; copy supplied by a person on 22 December 2026. Covers: transfer of the contract.

- Enterprise Pro: not read: Perplexity Enterprise Terms and Conditions and the enterprise product terms were not supplied (see L).

## F. Automation

- **Applies to:** API

  > Monitor API checks the web on a schedule. It saves the results for you to read through the API. […] The next runs follow the schedule while the monitor is active.

  Docs: Monitors, Overview, https://docs.perplexity.ai/docs/monitors/overview, undated page; read 22 December 2026. Covers: scheduled runs.

- **Applies to:** API

  > Set up automated rotation scripts to ensure zero downtime during the rotation process. […] Examples: "Production-Main", "Development-Testing", "CI/CD-Pipeline"

  Docs: API Key Management, https://docs.perplexity.ai/docs/admin/api-key-management, undated page; read 22 December 2026. Covers: keys for automated workflows.

- **Applies to:** API

  > Usage tiers determine your **rate limits** and access to **beta features** based on your cumulative API spending. As you spend more on API credits over time, you automatically advance to higher tiers with increased rate limits.

  Docs: Rate Limits & Usage Tiers, https://docs.perplexity.ai/docs/admin/rate-limits-usage-tiers, undated page; read 22 December 2026. Covers: limits on requests.

- API: a sentence that limits automated or unattended use, other than the rate limits and the passage on automated decisions quoted below: not addressed in: Perplexity API Terms of Service, Perplexity Acceptable Use Policy, Monitors, API Key Management, Rate Limits & Usage Tiers (part), Frequently Asked Questions. For consumer accounts see the passages quoted below.

- **Applies to:** API

  > Perplexity may impose request-, token- or bandwidth-based limits on the Services as set out in the API Documentation (“Rate Limits”), and may throttle, queue, or temporarily suspend Customer’s API calls to the Services if (i) Customer exceeds an applicable Rate Limit, (ii) Perplexity believes the traffic threatens the security, integrity or availability of the Service, or (iii) required to comply with applicable law. If necessary to protect the security, integrity or availability of the Services, Perplexity may impose temporarily lower Rate Limits than are reflected in the API Documentation.

  Perplexity API Terms of Service, §2.7, https://www.perplexity.ai/hub/legal/perplexity-api-terms-of-service, last updated January 23, 2026; copy supplied by a person on 22 December 2026. Covers: limits on calls.

- **Applies to:** consumer account (free, Pro, Max)

  > In addition to our Acceptable Use Policy located at https://www.perplexity.ai/hub/legal/aup, you may not do any of the following in connection with your use of the Services (including Agentic Actions), unless applicable laws or regulations prohibit these restrictions or you have our written permission to do so: […] use automation software (bots), scripts, hacks, modifications (mods) or any other unauthorized third-party software to modify the Services, or bypass or evade usage limits or access restrictions; […] access or use the Services (including through automation) in any manner that could disable, damage, overburden, degrade or impair the Services in any way; […] use any robot, spider, crawler, scraper, or other automatic device, process, software or query that intercepts, “mines,” scrapes, extracts, or otherwise accesses the Services to monitor, extract, copy or collect information or data from or through the Services, or engage in any manual process to do the same;

  Perplexity Terms of Service, §5.2(d), (g) and (l), https://www.perplexity.ai/hub/legal/terms-of-service, effective January 1, 2027 (not yet in effect on 22 December 2026; see A); copy supplied by a person on 22 December 2026. Covers: automated use of the consumer services.

- **Applies to:** consumer account (free, Pro, Max)

  > The Services may carry out tasks on your behalf, including but not limited to sending messages, submitting forms, making purchases, scheduling events, booking travel, or creating, changing or deleting files (“Agentic Actions”). Agentic Actions are part of the Services. When you request an Agentic Action, you authorize the Services to act on your behalf. You represent that you have the rights and authority needed to request the action and to allow access to any accounts, information, systems or payment methods involved. You are responsible for the instructions, permissions and information you provide, and for any results or consequences of Agentic Actions. […] You must provide clear instructions and use care appropriate to the task and its risks. This includes setting appropriate limits using any available controls, reviewing requests for your approval, and checking Agentic Actions and results before relying on them.

  Perplexity Terms of Service, §1.3, https://www.perplexity.ai/hub/legal/terms-of-service, effective January 1, 2027 (not yet in effect on 22 December 2026; see A); copy supplied by a person on 22 December 2026. Covers: agents: what is allowed, and the user’s duties.

- **Applies to:** consumer account (free, Pro, Max)

  > This Section applies to communications sent on your behalf by automated tools or AI agents, including the Services, as if you sent them yourself.

  Perplexity Terms of Service, §5.6, https://www.perplexity.ai/hub/legal/terms-of-service, effective January 1, 2027 (not yet in effect on 22 December 2026; see A); copy supplied by a person on 22 December 2026. Covers: messages to the provider’s support sent by automated tools or agents.

- **Applies to:** all accounts whose agreement includes the policy

  > You must not access, deploy or use the Services to conduct or facilitate any activity that poses a significant threat to individuals or society (whether or not it is expressly illegal in your jurisdiction). For example, you may not access, deploy or use the Services to: […] Make high-risk or consequential automated decisions or use Outputs to make high-risk or consequential decisions about individuals that materially impact them without human oversight.

  Perplexity Acceptable Use Policy, §2, item 5, https://www.perplexity.ai/hub/legal/aup, effective January 1, 2027 (not yet in effect on 22 December 2026; see A); copy supplied by a person on 22 December 2026. Covers: automated decisions about individuals.

- Enterprise Pro: not read: Perplexity Enterprise Terms and Conditions and the enterprise product terms were not supplied (see L).

## G. Use of the output and subject matter

- **Applies to:** API

  > The `people_search` tool enables models to find people and retrieve their professional information such as names, job titles, and companies. Use it to power workflows like lead research, recruiting pipelines, or organizational mapping.

  Docs: People Search (Agent API), https://docs.perplexity.ai/docs/agent-api/tools/people-search, undated page; read 22 December 2026. Covers: looking up named people: what the tool is for.

- **Applies to:** API

  > Use People Search only for legitimate professional research workflows. Do not use it for harassment, doxxing, stalking, or unauthorized background screening. You are responsible for complying with applicable privacy, employment, and data protection laws, including GDPR and CCPA where they apply. The API returns publicly available professional information only.

  Docs: People Search (Agent API), https://docs.perplexity.ai/docs/agent-api/tools/people-search, undated page; read 22 December 2026. Covers: looking up named people: conditions.

- Public officials, public records, journalism, surveillance by that word, and biometrics as a use of the services: not addressed in: Perplexity Terms of Service, Perplexity API Terms of Service, Perplexity Acceptable Use Policy, People Search (part), Privacy & Security, Frequently Asked Questions, Safety Identifiers. (The Privacy Notice names biometric data only as data the provider may collect.) Advocacy, other than political campaigning and lobbying: not addressed in the same documents.

- **Applies to:** consumer account (free, Pro, Max)

  > Before using or sharing Output, you must take reasonable steps to check its accuracy and suitability for your permitted purpose, using appropriate human review and reliable sources. Take particular care with factual statements about a person. You must not knowingly present materially inaccurate Output about a person as fact. If you identify a material factual error in Output you have used or shared, you must take reasonable steps to correct it and limit further harm.

  Perplexity Terms of Service, §1.2(c), https://www.perplexity.ai/hub/legal/terms-of-service, effective January 1, 2027 (not yet in effect on 22 December 2026; see A); copy supplied by a person on 22 December 2026. Covers: statements about real people, checking and correction.

- **Applies to:** consumer account (free, Pro, Max)

  > You may not misrepresent the source of any Output or the fact that it was generated by artificial intelligence.

  Perplexity Terms of Service, §1.2(b), https://www.perplexity.ai/hub/legal/terms-of-service, effective January 1, 2027 (not yet in effect on 22 December 2026; see A); copy supplied by a person on 22 December 2026. Covers: saying that output came from AI.

- **Applies to:** all accounts whose agreement includes the policy

  > You must not access, deploy or use the Services to conduct or facilitate any activity that is unlawful, fraudulent, or that violates the rights of others. For example, you may not access, deploy or use the Services to: […] Compromise the privacy of others (e.g., collecting, disclosing or otherwise processing personal data without complying with applicable legal requirements); […] Discriminate unlawfully against an individual or group, including by using protected characteristics, or other information as a substitute for those characteristics, in a way that violates applicable law.

  Perplexity Acceptable Use Policy, §1, items 2 and 5, https://www.perplexity.ai/hub/legal/aup, effective January 1, 2027 (not yet in effect on 22 December 2026; see A); copy supplied by a person on 22 December 2026. Covers: personal data and discrimination.

- **Applies to:** all accounts whose agreement includes the policy

  > You must not access, deploy or use the Services to conduct or facilitate any activity that poses a significant threat to individuals or society (whether or not it is expressly illegal in your jurisdiction). For example, you may not access, deploy or use the Services to: […] Submit, create, compile, store or distribute disinformation or manipulative content; harassing, hateful, threatening, abusive or defamatory content; pornographic, exploitative or excessively violent content; content promoting self-harm or disordered eating; unsolicited advertising or promotional materials; or unauthorized collections of personal data. […] Create content that you subsequently claim was created solely by humans, or otherwise misrepresent the provenance of information or content;

  Perplexity Acceptable Use Policy, §2, items 1 and 2, https://www.perplexity.ai/hub/legal/aup, effective January 1, 2027 (not yet in effect on 22 December 2026; see A); copy supplied by a person on 22 December 2026. Covers: defamation, collections of personal data, and provenance.

- **Applies to:** all accounts whose agreement includes the policy

  > You must not access, deploy or use the Services to conduct or facilitate any activity that poses a significant threat to individuals or society (whether or not it is expressly illegal in your jurisdiction). For example, you may not access, deploy or use the Services to: […] Facilitate or engage in real-money gambling, payday lending, political campaigning, lobbying, academic dishonesty or self-harm;

  Perplexity Acceptable Use Policy, §2, item 3, https://www.perplexity.ai/hub/legal/aup, effective January 1, 2027 (not yet in effect on 22 December 2026; see A); copy supplied by a person on 22 December 2026. Covers: political campaigning and lobbying.

- **Applies to:** all accounts whose agreement includes the policy

  > You must not access, deploy or use the Services to conduct or facilitate any activity that poses a significant threat to individuals or society (whether or not it is expressly illegal in your jurisdiction). For example, you may not access, deploy or use the Services to: […] or medical, financial, tax, legal or other services that would typically require specialized credentials or licensing without appropriate professional oversight; […] Make high-risk or consequential automated decisions or use Outputs to make high-risk or consequential decisions about individuals that materially impact them without human oversight. High-risk or consequential decisions include those regarding education, employment, medicine, healthcare, law, finances or credit, housing, insurance, essential government services or public benefits, or where errors could be dangerous (e.g., decisions related to the management of critical infrastructure or safety components of products);

  Perplexity Acceptable Use Policy, §2, items 4 and 5, https://www.perplexity.ai/hub/legal/aup, effective January 1, 2027 (not yet in effect on 22 December 2026; see A); copy supplied by a person on 22 December 2026. Covers: legal and other professional services, and decisions about individuals.

- **Applies to:** all accounts whose agreement includes the policy

  > You must not access, deploy or use the Services to conduct or facilitate any activity that poses a significant threat to individuals or society (whether or not it is expressly illegal in your jurisdiction). For example, you may not access, deploy or use the Services to: […] Engage in any activity or practice that is prohibited or considered ‘high risk’ under the European Union’s AI Act (here) or any other similar regulations governing deployment and/or use of artificial intelligence systems or services.

  Perplexity Acceptable Use Policy, §2, item 6, https://www.perplexity.ai/hub/legal/aup, effective January 1, 2027 (not yet in effect on 22 December 2026; see A); copy supplied by a person on 22 December 2026. Covers: activities named in the European Union’s AI Act and similar rules.

- **Applies to:** all accounts whose agreement includes the policy

  > Perplexity, in its sole discretion, may grant exceptions to this Policy for educational, documentary, scientific, or artistic purposes, or where harms are outweighed by substantial benefits to the public.

  Perplexity Acceptable Use Policy, §5, https://www.perplexity.ai/hub/legal/aup, effective January 1, 2027 (not yet in effect on 22 December 2026; see A); copy supplied by a person on 22 December 2026. Covers: exceptions to the policy.

- **Applies to:** consumer account (free, Pro, Max)

  > In addition to our Acceptable Use Policy located at https://www.perplexity.ai/hub/legal/aup, you may not do any of the following in connection with your use of the Services (including Agentic Actions), unless applicable laws or regulations prohibit these restrictions or you have our written permission to do so: […] submit, transmit, display, perform, post or store any content that is unlawful, defamatory, obscene, excessively violent, pornographic, invasive of privacy or publicity rights, harassing, abusive, hateful, or cruel, or otherwise use the Services in a manner that is obscene, excessively violent, harassing, hateful, cruel, abusive, pornographic, inciting, organizing, promoting or facilitating violence or criminal activities;

  Perplexity Terms of Service, §5.2(n), https://www.perplexity.ai/hub/legal/terms-of-service, effective January 1, 2027 (not yet in effect on 22 December 2026; see A); copy supplied by a person on 22 December 2026. Covers: defamatory content, privacy and publicity rights.

- **Applies to:** API

  > As between Perplexity and Customer, and to the extent permitted by applicable law, Customer (i) retains all ownership rights in Input and (ii) owns all Output. Perplexity asserts no ownership rights in any Output and, to the extent it obtains any such rights by operation of law or otherwise, hereby assigns such rights to Customer.

  Perplexity API Terms of Service, §2.3.1, https://www.perplexity.ai/hub/legal/perplexity-api-terms-of-service, last updated January 23, 2026; copy supplied by a person on 22 December 2026. Covers: who owns input and output.

- **Applies to:** API

  > CUSTOMER IS RESPONSIBLE FOR VERIFYING THE ACCURACY OF OUTPUTS, INCLUDING BY REVIEWING SOURCES CITED IN OR IN CONNECTION WITH OUTPUTS, AND SHOULD NOT RELY ON THE SERVICES OR ANY OUTPUT FOR ADVICE OF ANY KIND, INCLUDING MEDICAL, LEGAL, INVESTMENT, FINANCIAL OR OTHER PROFESSIONAL ADVICE. ANY OUTPUT IS NOT A SUBSTITUTE FOR ADVICE FROM A QUALIFIED PROFESSIONAL.

  Perplexity API Terms of Service, §8.2 (in capitals in the document), https://www.perplexity.ai/hub/legal/perplexity-api-terms-of-service, last updated January 23, 2026; copy supplied by a person on 22 December 2026. Covers: checking output, and legal advice.

- **Applies to:** consumer account (free, Pro, Max)

  > You should not rely on the Services or any Output for advice of any kind, including medical, legal, investment, financial or other professional advice. Any Output is not a substitute for advice from a qualified professional.

  Perplexity Terms of Service, §8.1(b), https://www.perplexity.ai/hub/legal/terms-of-service, effective January 1, 2027 (not yet in effect on 22 December 2026; see A); copy supplied by a person on 22 December 2026. Covers: legal and other advice.

- **Applies to:** consumer account (free, Pro, Max)

  > As between the Company and you, the Company does not claim any ownership in Your Content; provided that the Company or its affiliates and their respective licensors own and will continue to own the Services and any and all other software or technology that was used to generate any Output.

  Perplexity Terms of Service, §6.4(a), https://www.perplexity.ai/hub/legal/terms-of-service, effective January 1, 2027 (not yet in effect on 22 December 2026; see A); copy supplied by a person on 22 December 2026. Covers: ownership of the user’s content.

- **Applies to:** API

  > Customer may not use the Services to create, receive, maintain, transmit, or otherwise process any information that includes or constitutes “Protected Health Information”, as defined under the HIPAA Privacy Rule (45 C.F.R. Section 160.103), unless Customer and Perplexity have executed a Business Associate Agreement.

  Perplexity API Terms of Service, §6.2, https://www.perplexity.ai/hub/legal/perplexity-api-terms-of-service, last updated January 23, 2026; copy supplied by a person on 22 December 2026. Covers: protected health information.

- Enterprise Pro: not read: Perplexity Enterprise Terms and Conditions and the enterprise product terms were not supplied (see L).

**all accounts whose agreement includes the policy**

> “The Services may use AI models provided by third parties. When using the Services, therefore, you must comply with those parties’ acceptable usage policies.”

— Perplexity Acceptable Use Policy, https://www.perplexity.ai/hub/legal/aup, effective January 1, 2027 (not yet in effect on the day read); copy supplied by a person on 22 December 2026, read 22 December 2026.

**all accounts whose agreement includes the policy**

> “This means you must not access, deploy or use the Services to: […] 4. Remove watermarks, metadata or other indicia intended to identify outputs as artificially generated or manipulated, or circumvent abuse protections or safety filters, whether Perplexity’s or those of a third party;”

— Perplexity Acceptable Use Policy, https://www.perplexity.ai/hub/legal/aup, effective January 1, 2027 (not yet in effect on the day read); copy supplied by a person on 22 December 2026, read 22 December 2026.

**consumer account (free, Pro, Max)**

> “Your use of the Perplexity Engine, including any Outputs, may also be subject to license and use restrictions set forth in a third-party LLM license, if applicable. Any Input will be deemed “Your Content” under these Terms. b. You may not direct the Services to generate any Output in violation of any applicable intellectual property right, contractual restriction or other law. By submitting any Input through the Services, you represent that you have obtained all rights, licenses, consents, permissions, power and/or authority necessary to submit and use (and allow us to use) such Input in connection with the Services. You represent and warrant that your submission of Input in connection with your use of the Services, including to generate Output, will not breach any law or any third party’s terms and conditions associated with such Input.”

— Perplexity Terms of Service, https://www.perplexity.ai/hub/legal/terms-of-service, effective January 1, 2027 (not yet in effect on the day read); copy supplied by a person on 22 December 2026, read 22 December 2026.

**consumer account (free, Pro, Max)**

> “You must not request actions that violate these Terms, our Acceptable Use Policy, applicable law or the rights of others.”

— Perplexity Terms of Service, https://www.perplexity.ai/hub/legal/terms-of-service, effective January 1, 2027 (not yet in effect on the day read); copy supplied by a person on 22 December 2026, read 22 December 2026.

**API**

> “AI content marking and detection: Models available through the Perplexity API generally apply machine-readable watermarking or Content Credentials under Article 50 of the EU AI Act, though support varies by model.”

— Docs: Privacy & Security, https://docs.perplexity.ai/docs/resources/privacy-security, undated page, read 22 December 2026.
## H. Data

- **Applies to:** API

  > **No training by default:** Under the API Terms of Service, Perplexity does not use Customer Content to train generative AI models. Certain APIs may be subject to product-specific terms.

  Docs: Privacy & Security, https://docs.perplexity.ai/docs/resources/privacy-security, undated page; read 22 December 2026. Covers: training.

- **Applies to:** API

  > **Zero Data Retention is not default:** ZDR is available only to eligible customers through an account-level configuration under a written agreement with Perplexity. If ZDR has not been enabled for your account, do not assume that Perplexity or its model providers apply zero data retention to your requests. The exception is the [Embeddings API](https://docs.perplexity.ai/docs/embeddings/quickstart.md), which applies ZDR by default: inputs and outputs are not stored or logged.

  Docs: Privacy & Security, https://docs.perplexity.ai/docs/resources/privacy-security, undated page; read 22 December 2026. Covers: zero retention.

- **Applies to:** API

  > **Service and account data:** Perplexity collects limited usage metadata—such as request and token counts, model used, timestamps, duration, and API key—to operate and bill the service, along with account information such as name and email address.

  Docs: Privacy & Security, https://docs.perplexity.ai/docs/resources/privacy-security, undated page; read 22 December 2026. Covers: data kept about use and account.

- **Applies to:** API

  > **Personal data:** Perplexity processes personal data in accordance with its [Data Processing Addendum](https://www.perplexity.ai/hub/legal/dpa), and information about subprocessors is available on [Perplexity's Trust Center](https://trust.perplexity.ai/subprocessors).

  Docs: Privacy & Security, https://docs.perplexity.ai/docs/resources/privacy-security, undated page; read 22 December 2026. Covers: personal data and sub-processors.

- API: a retention period in days while the services are in use: not addressed in: Perplexity API Terms of Service, Perplexity Data Processing Addendum, Privacy & Security, Frequently Asked Questions; the periods the addendum gives are quoted below. API: the country where data is held: not addressed in the same documents; the addendum speaks of transfers to a “Third Country” (§11). Consumer account: a retention period in days, and a zero-retention offer: not addressed in: Perplexity Terms of Service, Perplexity Privacy Notice.

- **Applies to:** API

  > Perplexity shall not use (or authorize third parties to use) Customer Content to train, retrain, fine-tune or otherwise improve any generative artificial intelligence models. […] Customer hereby grants Perplexity the right and license to use any Customer Content as necessary to exercise its rights and perform its obligations hereunder and to comply with applicable law.

  Perplexity API Terms of Service, §2.3.3 and §2.3.4, https://www.perplexity.ai/hub/legal/perplexity-api-terms-of-service, last updated January 23, 2026; copy supplied by a person on 22 December 2026. Covers: training, and use of content.

- **Applies to:** API

  > “Usage Data” means data and information collected, generated, or derived from Customer’s use of the Services and API Platform, including but not limited to metadata, analytics, performance metrics, and other operational data that does not include Customer Content or personal information or is anonymized and/or aggregated so that it does not identify Customer or any individual user. […] Perplexity may use Usage Data for any lawful purpose (e.g., to assess the relative popularity of the Services’ features or to improve categorization algorithms) without remuneration to Customer.

  Perplexity API Terms of Service, §3.3, https://www.perplexity.ai/hub/legal/perplexity-api-terms-of-service, last updated January 23, 2026; copy supplied by a person on 22 December 2026. Covers: data about use.

- **Applies to:** API

  > Without limitation, the terms and conditions of this Agreement and any information regarding potential or actual modifications or updates to the Services or API Platform (including features, functionality and performance thereof) constitute Confidential Information of Perplexity, and Customer Content constitutes Confidential Information of Customer.

  Perplexity API Terms of Service, §5.1, https://www.perplexity.ai/hub/legal/perplexity-api-terms-of-service, last updated January 23, 2026; copy supplied by a person on 22 December 2026. Covers: confidentiality of content; §5.2, quoted in B, says who may have access.

- **Applies to:** API and business customers whose agreement names the addendum

  > For the avoidance of doubt, Personal Data will not be used for training of Perplexity’s large language models. […] If Perplexity receives (i) any legally binding request for disclosure of Personal Data by a law enforcement authority; or (ii) any notice, inquiry or investigations with respect to the Personal Data from any supervisory authority/regulator (or similar); or (iii) any complaint or request from a data subject, in each case related to Perplexity’s processing of Personal Data for or on behalf of the Customer under this DPA, then (to the extent permitted by law) Perplexity shall notify the Customer.

  Perplexity Data Processing Addendum, §5, https://www.perplexity.ai/hub/legal/dpa, last updated August 13, 2026; copy supplied by a person on 22 December 2026. Covers: personal data: training, and requests from authorities.

- **Applies to:** API and business customers whose agreement names the addendum

  > Perplexity shall delete (or, at Customer’s option, return) all Personal Data within thirty days of the end of the provision of the Services to Customer, unless retention of the Personal Data is required by law, in which case, Perplexity shall notify Customer without undue delay of such legal requirement and shall upon the expiration of such retention obligation delete (or, at Customer’s option, return) the Personal Data.

  Perplexity Data Processing Addendum, §10, https://www.perplexity.ai/hub/legal/dpa, last updated August 13, 2026; copy supplied by a person on 22 December 2026. Covers: deletion after the services end.

- **Applies to:** API and business customers whose agreement names the addendum

  > Any personal information contained within Input will be stored until the earlier of (a) the date it is deleted by Customer through the Services’ interface and (b) the date that is thirty days after Perplexity is no longer providing the Services to Customer.

  Perplexity Data Processing Addendum, Annex 1, https://www.perplexity.ai/hub/legal/dpa, last updated August 13, 2026; copy supplied by a person on 22 December 2026. Covers: how long personal information in input is stored.

- **Applies to:** API and business customers whose agreement names the addendum

  > Customer hereby grants Perplexity general written authorization to engage the subcontractors set out at https://trust.perplexity.ai/subprocessors (“Trust Center Subprocessor List”), subject to the requirements of this Section 6. […] If Perplexity appoints a new subcontractor or intends to make any changes concerning the addition or replacement of any subcontractor that is not a Model Provider (as defined below), it shall provide Customer with ten business days’ prior notice, during which Customer can object to the appointment or replacement on reasonable and documented grounds related to the confidentiality or security of Personal Data or the subcontractor’s compliance with Privacy Laws (and if Customer does not so object, Perplexity may proceed with the appointment or replacement). […] If Perplexity appoints a new subcontractor or intends to make any changes concerning the addition or replacement of any subcontractor that provides large language models or other generative artificial intelligence models (a “Model Provider”), Perplexity will notify Customer (email or in-app or in-product notification sufficient) and will update the list of “Third-Party Providers” set forth at https://www.perplexity.ai/hub/legal/third-party-models (each of which is, for clarity, a Model Provider under this DPA). If Customer objects to the appointment or replacement, Customer’s sole recourse is to cease all use of the relevant Third-Party Model via the Services

  Perplexity Data Processing Addendum, §6(a) to (c), https://www.perplexity.ai/hub/legal/dpa, last updated August 13, 2026; copy supplied by a person on 22 December 2026. Covers: sub-processors and notice of changes.

- **Applies to:** API and business customers whose agreement names the addendum

  > In processing Personal Data under the Agreement, Perplexity shall: […] require that each employee or other person processing Personal Data is subject to an appropriate duty of confidentiality with respect to such Personal Data. […] Perplexity shall, taking into account the state-of-the-art, the costs of implementation and the nature, scope, context and purpose of the processing, implement appropriate technical, physical and organizational measures in accordance with applicable Privacy Laws designed to provide a level of security appropriate to the risk, as set out at https://trust.perplexity.ai/, or otherwise agreed and documented between Customer and Perplexity from time to time, and shall continue to comply with them during the term of the Agreement.

  Perplexity Data Processing Addendum, §4(d) and §8, https://www.perplexity.ai/hub/legal/dpa, last updated August 13, 2026; copy supplied by a person on 22 December 2026. Covers: people who process personal data, and security.

- **Applies to:** API

  > This Agreement shall be governed by the laws of California. […] If the dispute or claim cannot be resolved by the parties themselves, then it shall be adjudicated exclusively by the state and federal courts located in San Francisco County, California.

  Perplexity API Terms of Service, §11.1, https://www.perplexity.ai/hub/legal/perplexity-api-terms-of-service, last updated January 23, 2026; copy supplied by a person on 22 December 2026. Covers: governing law and courts.

- **Applies to:** consumer account (free, Pro, Max)

  > Accordingly, by using the Service and uploading Your Content, you grant us a license to access, use, host, cache, store, reproduce, transmit, display, publish, distribute, and modify Your Content to operate, improve, promote and provide the Services, including to reproduce, transmit, display, publish and distribute Output based on your Input. You agree that these rights and licenses are royalty free, transferable, sub-licensable, worldwide and irrevocable (for so long as Your Content is stored with us), and include a right for us to make Your Content available to, and pass these rights along to, others with whom we have contractual relationships related to the provision of the Services, solely for the purpose of providing such Services, and to otherwise permit access to or disclose Your Content to third parties if we determine such access is necessary to comply with our legal obligations.

  Perplexity Terms of Service, §6.4(b), https://www.perplexity.ai/hub/legal/terms-of-service, effective January 1, 2027 (not yet in effect on 22 December 2026; see A); copy supplied by a person on 22 December 2026. Covers: licence over the user’s content.

- **Applies to:** consumer account (free, Pro, Max)

  > We also use data to: […] Improve or create services and products, including our AI models.

  Perplexity Privacy Notice, How We Use Data, https://www.perplexity.ai/hub/legal/privacy-notice, last updated October 23, 2026; copy supplied by a person on 22 December 2026. Covers: use of data for the provider’s AI models.

- **Applies to:** consumer account (free, Pro, Max)

  > Examples of Personal data: We process content you submit while using our services, including prompts, queries, uploads, and any other data you choose to provide. We also process data about the output our services generate, and what you create such as collections, pages, or Spaces. To the extent any of this content includes personal data, we will process it. If you engage in forums, blogs, or other similar features offered by us, we may maintain records about the content you provide. We may further process metadata associated with such content. […] Primary Purpose and Legal Basis: We have a legitimate interest in processing your content to provide you with our services. We also use this data to understand your preferences, create convenient services across sessions, and otherwise allow you to tailor your experience to your interests and needs. We process data related to your content on the basis of your consent, and in some instances, in order to perform our contract with you.

  Perplexity Privacy Notice, table, row “User Content – Input and Output”, https://www.perplexity.ai/hub/legal/privacy-notice, last updated October 23, 2026; copy supplied by a person on 22 December 2026. Covers: input and output: what is processed and why.

- **Applies to:** consumer account (free, Pro, Max)

  > We keep your personal data for only as long as necessary to fulfil the purposes in this Notice unless a longer retention period is required or permitted by law. This includes the purposes of satisfying legal, accounting, or reporting requirements. To determine the appropriate retention period for personal data, we consider the amount, nature, and sensitivity of the data. We also weigh the potential risk of harm from unauthorized use or disclosure of the data, the purposes for which we obtained the data and whether we can meet those purposes through other means, as well as applicable legal requirements.

  Perplexity Privacy Notice, How We Protect and Retain Data, https://www.perplexity.ai/hub/legal/privacy-notice, last updated October 23, 2026; copy supplied by a person on 22 December 2026. Covers: retention.

- **Applies to:** consumer account (free, Pro, Max)

  > We may share data to cooperate with law enforcement, participate in a legal process, or for legal compliance. We may share your data to establish or exercise our rights, to defend against legal claims, to investigate, prevent, or act on possible illegal activities, threats to safety of person or property, or a violation of our policies. […] We share your data with service providers. Service providers help us to run our services, conduct surveys, provide technical support, process payments, fulfill orders, and more.

  Perplexity Privacy Notice, How We Share Data, https://www.perplexity.ai/hub/legal/privacy-notice, last updated October 23, 2026; copy supplied by a person on 22 December 2026. Covers: who may receive data.

- **Applies to:** consumer account (free, Pro, Max)

  > You may ask us to delete your personal data. If required by law, we will grant such a request. Note, however, that in many cases we must keep your personal data to comply with legal obligations, resolve disputes, enforce agreements, or for other business purposes. […] Incognito increases your privacy by not saving your search activity across use sessions.

  Perplexity Privacy Notice, Your Choices, https://www.perplexity.ai/hub/legal/privacy-notice, last updated October 23, 2026; copy supplied by a person on 22 December 2026. Covers: deletion and Incognito.

- **Applies to:** consumer account (free, Pro, Max)

  > By submitting your personal data to us you agree to the transfer, storage, and processing of your data in a country other than your country of residence including, but not limited to, the United States.

  Perplexity Privacy Notice, Transmission Of Data To Other Countries, https://www.perplexity.ai/hub/legal/privacy-notice, last updated October 23, 2026; copy supplied by a person on 22 December 2026. Covers: location of data.

- **Applies to:** consumer account (free, Pro, Max)

  > This notice does not apply to data collected through Perplexity’s Enterprise and API offerings where we act as a service provider or processor with regard to the data collected through those systems.

  Perplexity Privacy Notice, opening, https://www.perplexity.ai/hub/legal/privacy-notice, last updated October 23, 2026; copy supplied by a person on 22 December 2026. Covers: accounts that the notice does not cover.

- **Applies to:** consumer account (free, Pro, Max)

  > These Terms are governed by the laws of the State of California, without regard to conflict of laws rules, and the proper venue for any disputes arising out of or relating to any of the same will be the arbitration venue set forth in Section 9, or if arbitration does not apply, then the state and federal courts located in San Francisco, California.

  Perplexity Terms of Service, §11.7, https://www.perplexity.ai/hub/legal/terms-of-service, effective January 1, 2027 (not yet in effect on 22 December 2026; see A); copy supplied by a person on 22 December 2026. Covers: governing law and venue.

- **Applies to:** consumer account (free, Pro, Max)

  > You and the Company agree to arbitration of all disputes, controversies, or claims arising from or relating in any way to the Services and any use of, access, or lack of access therefore (hereafter, “Claim”), pursuant to the procedure outlined in this Section 9. […] You have the right to opt out and not be bound by Section 9 by sending written notice of your decision to opt out to Perplexity AI, Inc., via submission of the following form online: https://perplexity.typeform.com/arb-opt-out. The notice must be sent to the Company within 30 days of your first registering to use the Services or agreeing to these Terms.

  Perplexity Terms of Service, §9.2 and §9.7, https://www.perplexity.ai/hub/legal/terms-of-service, effective January 1, 2027 (not yet in effect on 22 December 2026; see A); copy supplied by a person on 22 December 2026. Covers: arbitration and the right to opt out of it.

- An opt-out from use of content for the provider’s AI models on a consumer account: not addressed in: Perplexity Terms of Service, Perplexity Privacy Notice. The legal pages list a page “Self-Serve Data Options”, which was not supplied (see L).

- Enterprise Pro: not read: Perplexity Enterprise Terms and Conditions and the enterprise product terms were not supplied (see L).

**API**

> “Model-specific limitations: Not every model supports ZDR. Where ZDR is enabled for an Agent API account, only models whose providers support ZDR may be used; requests to unsupported models will return an error.”

— Docs: Privacy & Security, https://docs.perplexity.ai/docs/resources/privacy-security, undated page, read 22 December 2026.

**API and business customers whose agreement names the addendum**

> “In processing Personal Data under the Agreement, Perplexity shall: a. only process Personal Data on documented instructions from Customer, for the limited and specific purpose described in Annex 1, unless otherwise permitted to process such Personal Data by applicable Privacy Laws, and at all times in compliance with Privacy Laws and the terms of this DPA, providing the same level of privacy protection as is required by Privacy Laws;”

— Perplexity Data Processing Addendum, https://www.perplexity.ai/hub/legal/dpa, last updated August 13, 2026; copy supplied by a person on 22 December 2026, read 22 December 2026.

**API and business customers whose agreement names the addendum**

> “No sensitive data is intended to be processed unless an Authorized User includes it unexpectedly in Input.”

— Perplexity Data Processing Addendum, https://www.perplexity.ai/hub/legal/dpa, last updated August 13, 2026; copy supplied by a person on 22 December 2026, read 22 December 2026.

**consumer account (free, Pro, Max)**

> “To the extent we store and use deidentified personal data, we will not try to reidentify the information, except to test our deidentification methods. If we share deidentified data we will obligate the recipient not to try to reidentify the data.”

— Perplexity Privacy Notice, https://www.perplexity.ai/hub/legal/privacy-notice, last updated October 23, 2026; copy supplied by a person on 22 December 2026, read 22 December 2026.
## I. Registration or approval

- **Applies to:** API

  > Maintainers review submissions before publishing them in the docs gallery.

  api-cookbook repository README, https://raw.githubusercontent.com/perplexityai/api-cookbook/main/README.md, no date shown; read 22 December 2026. Covers: review of projects sent to the provider's gallery.

- A client id issued by the provider for API use, and approval of an application before it is used: not addressed in: Perplexity API Terms of Service, Perplexity Acceptable Use Policy, API Key Management, Projects & Billing, Frequently Asked Questions.

- **Applies to:** Perplexity account, Computer MCP Server

  > Compatible MCP clients read that metadata document to register a client and open your browser to sign in.

  Docs: Perplexity Computer MCP Server, https://docs.perplexity.ai/docs/getting-started/integrations/computer-mcp-server, undated page; read 22 December 2026. Covers: a client registers itself; no key is needed.

- **Applies to:** API

  > ZDR is available only to eligible customers through an account-level configuration under a written agreement with Perplexity.

  Docs: Privacy & Security, https://docs.perplexity.ai/docs/resources/privacy-security, undated page; read 22 December 2026. Covers: zero retention needs an agreement.

- **Applies to:** API

  > If you need higher limits than your tier allows, [request a custom limit](https://perplexity.typeform.com/to/yctmfyVT).

  Docs: Frequently Asked Questions, https://docs.perplexity.ai/docs/resources/faq, undated page; read 22 December 2026. Covers: limits above a tier.

- **Applies to:** API

  > Customer shall cooperate with requests for information from Perplexity to support compliance with its AUP, including to verify Customer’s identity and use of the Services.

  Perplexity API Terms of Service, §2.4, https://www.perplexity.ai/hub/legal/perplexity-api-terms-of-service, last updated January 23, 2026; copy supplied by a person on 22 December 2026. Covers: checks of identity and use.

- **Applies to:** all accounts whose agreement includes the policy

  > This means you must not access, deploy or use the Services to: […] Create or make available any products or services competitive with, similar to, or that would otherwise be a substitute for the Services (or the third-party AI models used in the Services), except with Perplexity’s express prior written permission;

  Perplexity Acceptable Use Policy, §3, item 5, https://www.perplexity.ai/hub/legal/aup, effective January 1, 2027 (not yet in effect on 22 December 2026; see A); copy supplied by a person on 22 December 2026. Covers: permission for competing or similar products.

- **Applies to:** all accounts whose agreement includes the policy

  > Perplexity, in its sole discretion, may grant exceptions to this Policy for educational, documentary, scientific, or artistic purposes, or where harms are outweighed by substantial benefits to the public.

  Perplexity Acceptable Use Policy, §5, https://www.perplexity.ai/hub/legal/aup, effective January 1, 2027 (not yet in effect on 22 December 2026; see A); copy supplied by a person on 22 December 2026. Covers: exceptions are granted by the provider.

- **Applies to:** consumer account (free, Pro, Max)

  > In addition to our Acceptable Use Policy located at https://www.perplexity.ai/hub/legal/aup, you may not do any of the following in connection with your use of the Services (including Agentic Actions), unless applicable laws or regulations prohibit these restrictions or you have our written permission to do so:

  Perplexity Terms of Service, §5.2, https://www.perplexity.ai/hub/legal/terms-of-service, effective January 1, 2027 (not yet in effect on 22 December 2026; see A); copy supplied by a person on 22 December 2026. Covers: written permission lifts the restrictions listed in §5.2.

- **Applies to:** API

  > Customer may not use the Services to create, receive, maintain, transmit, or otherwise process any information that includes or constitutes “Protected Health Information”, as defined under the HIPAA Privacy Rule (45 C.F.R. Section 160.103), unless Customer and Perplexity have executed a Business Associate Agreement.

  Perplexity API Terms of Service, §6.2, https://www.perplexity.ai/hub/legal/perplexity-api-terms-of-service, last updated January 23, 2026; copy supplied by a person on 22 December 2026. Covers: an agreement is needed for protected health information.

- Enterprise Pro: not read: Perplexity Enterprise Terms and Conditions and the enterprise product terms were not supplied (see L).

## J. Enforcement

- **Applies to:** API

  > If one of your end users violates the [Perplexity API Terms of Service](https://www.perplexity.ai/hub/legal/perplexity-api-terms-of-service) or a [model provider's terms](https://www.perplexity.ai/hub/legal/third-party-models), we may have to restrict your whole organization. With the header, we can block just that end user, and the rest of your traffic continues to work.

  Docs: Safety Identifiers, https://docs.perplexity.ai/docs/admin/safety-identifiers, undated page; read 22 December 2026. Covers: restriction of an organization or of one end user.

- **Applies to:** API

  > If you run out of credits, your API keys will be blocked until you add to your credit balance. Auto reload prevents this by automatically adding credits when your balance drops below a threshold.

  Docs: Projects & Billing, https://docs.perplexity.ai/docs/getting-started/projects, undated page; read 22 December 2026. Covers: credits run out.

- Notice before suspension or termination: for the API, see §10.2 and §10.3 of the API Terms of Service, quoted below.

- **Applies to:** API

  > Without limitation of its other rights hereunder or at law, if Perplexity determines that a Customer Application is unlawful, unethical, inconsistent with the technical or security requirements set forth in the API Documentation, inconsistent with the AUP, interfering with the operation or integrity of the Services, competitive with Perplexity, or likely to damage Perplexity’s reputation or otherwise bring Perplexity into dispute, Perplexity may terminate the license under Section 2.1(ii) in respect of such Customer Application and deactivate the relevant API Key(s).

  Perplexity API Terms of Service, §2.5, https://www.perplexity.ai/hub/legal/perplexity-api-terms-of-service, last updated January 23, 2026; copy supplied by a person on 22 December 2026. Covers: ending the licence for one application and turning off its keys.

- **Applies to:** API

  > Without limitation of its termination rights, Perplexity may suspend any or all Authorized User accounts and/or API Keys (i) if necessary to comply with applicable law, (ii) in order to avert or mitigate an attack on the Services or API Platform, (iii) if Customer fails to pay Fees when due, or (iv) if Customer breaches this Agreement; provided that if Perplexity intends to enact a suspension for reasons other than nonpayment, Perplexity shall use commercially reasonable efforts to notify Customer of any impending suspension.

  Perplexity API Terms of Service, §10.2, https://www.perplexity.ai/hub/legal/perplexity-api-terms-of-service, last updated January 23, 2026; copy supplied by a person on 22 December 2026. Covers: suspension and notice.

- **Applies to:** API

  > This Agreement may be terminated (i) at any time by either party, effective immediately upon written notice, if the other party breaches any of its material obligations under this Agreement and the breach, if curable, is not cured within thirty (30) days from written notice from the other party; or (ii) by Perplexity (a) upon thirty (30) days’ prior written notice (provided that such termination shall not take effect until any period for which Customer has prepaid has expired) or (b) immediately upon written notice if Perplexity reasonably believes or determines that its provision of the Services to Customer is prohibited by applicable law.

  Perplexity API Terms of Service, §10.3, https://www.perplexity.ai/hub/legal/perplexity-api-terms-of-service, last updated January 23, 2026; copy supplied by a person on 22 December 2026. Covers: termination and notice.

- **Applies to:** API

  > Customer agrees to indemnify, defend and hold harmless Perplexity, its affiliates and licensors, and its and their directors, officers, employees, or agents, successors and assigns, from and against any liabilities, damages, interest, losses, costs, expenses (including reasonable attorneys’ fees) to the extent arising out of a third-party claim related to (i) Customer’s use of the Services, API Keys or API Platform in violation of this Agreement; (ii) Customer Content; (iii) any Customer Application; and/or (iv) Customer’s gross negligence or willful misconduct.

  Perplexity API Terms of Service, §9.1, https://www.perplexity.ai/hub/legal/perplexity-api-terms-of-service, last updated January 23, 2026; copy supplied by a person on 22 December 2026. Covers: indemnity by the customer.

- **Applies to:** API

  > Customer acknowledges and agrees that unauthorized use or abuse of the Services or infringement, misappropriation or misuse of Perplexity IP may cause Perplexity irreparable damage and that money damages would not be a sufficient remedy for any breach or threatened breach of such Sections, and Customer accordingly agrees that under such circumstances Perplexity would be entitled to (i) specific performance and injunctive or other equitable relief in addition to any other rights and remedies available in law and (ii) recover its reasonable attorneys’ fees and expenses incurred in conjunction with such proceedings.

  Perplexity API Terms of Service, §11.8, https://www.perplexity.ai/hub/legal/perplexity-api-terms-of-service, last updated January 23, 2026; copy supplied by a person on 22 December 2026. Covers: injunctions and legal fees.

- **Applies to:** all accounts whose agreement includes the policy

  > Subject to the terms of your agreement with Perplexity or authorized third-party distributor (as applicable), your failure to comply with this Policy may result in suspension or termination, or both, of the Services.

  Perplexity Acceptable Use Policy, §6, https://www.perplexity.ai/hub/legal/aup, effective January 1, 2027 (not yet in effect on 22 December 2026; see A); copy supplied by a person on 22 December 2026. Covers: breach of the usage policy.

- **Applies to:** consumer account (free, Pro, Max)

  > If you breach any of the provisions of these Terms, all licenses granted by the Company will terminate automatically. Additionally, and subject to these Terms, the Company may in our sole discretion suspend, disable, or delete your Account and/or the Services (or any part of the foregoing, including your access to Support Channels). If the Company deletes your Account for any suspected breach of these Terms by you, you are prohibited from re-registering for the Services under a different name.

  Perplexity Terms of Service, §11.3, https://www.perplexity.ai/hub/legal/terms-of-service, effective January 1, 2027 (not yet in effect on 22 December 2026; see A); copy supplied by a person on 22 December 2026. Covers: suspension or deletion of a consumer account.

- **Applies to:** consumer account (free, Pro, Max)

  > You agree not to create an Account if we have previously removed your Account, or we previously banned you from any of our Services, unless we provide written consent otherwise.

  Perplexity Terms of Service, §2.1, https://www.perplexity.ai/hub/legal/terms-of-service, effective January 1, 2027 (not yet in effect on 22 December 2026; see A); copy supplied by a person on 22 December 2026. Covers: new accounts after removal.

- **Applies to:** consumer account (free, Pro, Max)

  > If you are in a location subject to the EU Digital Services Act, Perplexity will apply these Terms (including the Acceptable Use Policy) in a diligent, objective and proportionate manner.

  Perplexity Terms of Service, §5.2, last paragraph, https://www.perplexity.ai/hub/legal/terms-of-service, effective January 1, 2027 (not yet in effect on 22 December 2026; see A); copy supplied by a person on 22 December 2026. Covers: how the terms are applied in some places.

- Notice before suspension or deletion of a consumer account: not addressed in: Perplexity Terms of Service, Perplexity Acceptable Use Policy, apart from §2.5 of the terms (free trials: “may result in immediate termination”) and §11.6 (export controls), quoted next.

- **Applies to:** consumer account (free, Pro, Max)

  > Perplexity may immediately suspend or restrict access to the Services without notice if it believes, in its sole discretion, that you have violated this section.

  Perplexity Terms of Service, §11.6, https://www.perplexity.ai/hub/legal/terms-of-service, effective January 1, 2027 (not yet in effect on 22 December 2026; see A); copy supplied by a person on 22 December 2026. Covers: suspension without notice under the export section.

- Enterprise Pro: not read: Perplexity Enterprise Terms and Conditions and the enterprise product terms were not supplied (see L).

## K. Openings

- **Applies to:** API

  > Accepted projects appear in the [cookbook gallery on docs.perplexity.ai](https://docs.perplexity.ai/docs/cookbook) under Showcase.

  api-cookbook repository README, https://raw.githubusercontent.com/perplexityai/api-cookbook/main/README.md, no date shown; read 22 December 2026. Covers: a gallery for projects.

- Nonprofit, open-source or research programme: not addressed in: Perplexity Terms of Service, Perplexity API Terms of Service, Perplexity Acceptable Use Policy, Projects & Billing, Get in Touch, Frequently Asked Questions, AWS Marketplace, perplexity-py README (searched), MCP Server README (part), api-cookbook README. The consumer plan pages were not read (see L).

- **Applies to:** API

  > Some new accounts receive a one-time sign-up credit. It expires 60 days after it is added, and API usage draws from it before any credits you purchase. […] Sign-up credits alone do not unlock the [Agent API](https://docs.perplexity.ai/docs/agent-api/quickstart.md), the [Orchestrator API](https://docs.perplexity.ai/docs/orchestrator/quickstart.md), or [batch creation](https://docs.perplexity.ai/docs/agent-api/batch.md). Add API credits to your balance to access them.

  Docs: Projects & Billing, https://docs.perplexity.ai/docs/getting-started/projects, undated page; read 22 December 2026. Covers: credit for some new accounts, and what it does not open.

- **Applies to:** Pro, Max

  > A subscription does not include API credits and is not required to use the API.

  Docs: Projects & Billing, https://docs.perplexity.ai/docs/getting-started/projects, undated page; read 22 December 2026. Covers: a subscription holds no API credits.

- **Applies to:** users of the Hermes Agent program

  > [Fast Search](https://docs.perplexity.ai/docs/search/fast-search.md) is the default search in Hermes Agent and is free for Hermes Agent users.

  Docs: Perplexity web search in Hermes, https://docs.perplexity.ai/docs/getting-started/integrations/hermes, undated page; read 22 December 2026. Covers: free search in one outside program.

- **Applies to:** Enterprise Pro, API

  > This listing is for the **API Platform** (Orchestrator API, Agent API, Search API, and Embeddings). It's a separate product from **Enterprise Pro**, which doesn't include API access.

  Docs: AWS Marketplace, https://docs.perplexity.ai/docs/resources/aws-marketplace, undated page; read 22 December 2026. Covers: the enterprise subscription and the API are separate.

- **Applies to:** consumer account (free, Pro, Max)

  > Certain of our Services are free; however, if you subscribe to any of our paid Services, you agree to pay us the applicable fees and taxes; unless otherwise noted, all currency references are in U.S. Dollars. […] You may receive free trial access to the Services, including through third-party promotions. Free trials may be subject to additional terms and conditions, are non-transferrable, may only be used once per user, and have no monetary value. Violating any additional terms and conditions or these Terms may result in immediate termination of your free trial.

  Perplexity Terms of Service, §2.2 and §2.5, https://www.perplexity.ai/hub/legal/terms-of-service, effective January 1, 2027 (not yet in effect on 22 December 2026; see A); copy supplied by a person on 22 December 2026. Covers: free services and trials.

- **Applies to:** API

  > If Customer is receiving, or is given access to, Services pursuant to a free trial, notwithstanding anything to the contrary in this Agreement, during the term of such free trial Perplexity may terminate or suspend this Agreement and/or Customer’s access to the Services at any time for any reason and Perplexity’s obligations in Section 9.2 shall not apply to Customer. Upon conclusion of any free trial, Perplexity’s standard pricing will automatically take effect.

  Perplexity API Terms of Service, §10.4, https://www.perplexity.ai/hub/legal/perplexity-api-terms-of-service, last updated January 23, 2026; copy supplied by a person on 22 December 2026. Covers: free trials of the API.

- **Applies to:** consumer account (free, Pro, Max)

  > We may offer certain promotional codes, referral codes, discount codes, coupon codes or similar offers (“Promotional Codes”) that may be redeemed for discounts on benefits related to the Services or future Offerings, subject to any additional terms that the Company establishes.

  Perplexity Terms of Service, §3.2, https://www.perplexity.ai/hub/legal/terms-of-service, effective January 1, 2027 (not yet in effect on 22 December 2026; see A); copy supplied by a person on 22 December 2026. Covers: promotional codes.

## L. Documents not read, and why

Copies of six documents were supplied by a person and read in full; they are the first six rows of the table in A. The site itself refused automated reading (status 403, browser check) and was not tried again.

Linked from the supplied documents, and not supplied:

- The versions that the two documents dated January 1, 2027 link to as current: Terms of Service (https://www.perplexity.ai/hub/legal/terms-of-service-prior-2026-01-23) and Acceptable Use Policy (https://www.perplexity.ai/hub/legal/aup-prior-2025-07-08).
- Enterprise accounts: Perplexity Enterprise Terms and Conditions (https://www.perplexity.ai/hub/legal/enterprise-terms-of-service), Enterprise Agentic-Specific Terms (https://www.perplexity.ai/hub/legal/enterprise-agentic-specific-terms), Enterprise Comet-Specific Terms (https://www.perplexity.ai/hub/legal/enterprise-comet-specific-terms), Enterprise Demo Promotion Terms (https://www.perplexity.ai/hub/legal/enterprise-demo-promotion-terms).
- API: API Terms of Service - Search Service (https://www.perplexity.ai/hub/legal/perplexity-api-terms-of-service-search).
- Data: Self-Serve Data Options (https://www.perplexity.ai/hub/legal/self-serve-data-options), Responsible AI at Perplexity (https://www.perplexity.ai/hub/legal/responsible-ai), Sub-Processor Notification Subscription (https://www.perplexity.ai/hub/legal/sub-processor-notification-subscription).
- Consumer accounts: Comet Terms of Service (https://www.perplexity.ai/hub/legal/comet-terms-of-service), Perplexity Pro Perks Terms and Conditions (https://www.perplexity.ai/hub/legal/pro-perks-terms-and-conditions), Korea Billing & Consumer Information (https://www.perplexity.ai/hub/legal/korea-billing-consumer-information), refunds policy (https://www.perplexity.ai/help-center/en/articles/10354288-refunds).
- Policies: AI Content Marking & Detection (https://www.perplexity.ai/hub/legal/ai-content-marking-detection), Digital Services Act (DSA) Information (https://www.perplexity.ai/hub/legal/dsa-information), German Local Representative (https://www.perplexity.ai/hub/legal/german-local-representative).
- Terms and policies of the model providers named in Third-Party Models & Terms: not opened for this form.

Others:

- Consumer and enterprise plan pages (www.perplexity.ai): not supplied; not tried, because the site refuses automated reading.
- Trust Center with the sub-processor list (trust.perplexity.ai): blocked by our network settings.
- API console (console.perplexity.ai): an account page; not opened. Remaining documentation pages in the index (tool, SDK and integration guides, API reference): not opened.
- A search also listed copies on hub-prod.perplexity.ai; they were not opened. A third party publishes summaries of these documents; they were not used.
