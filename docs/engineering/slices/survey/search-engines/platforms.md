# Search options other than stand-alone search APIs (22 December 2026)

**Superseded in part, 22 December 2026.** Verdicts here that count a limit on *storing* results against an engine no longer stand: Civicsmith keeps no results. So do those that read such a limit as covering the address of a page Civicsmith visits itself; no words read say that. Microsoft's "links for crawling or scraping" limit is about AI summaries, not search results. The quotations stand. The verdicts are in `../../SEARCH-ENGINES.md`.

**How to read the evidence.** [R] = I read the page itself on 22 December 2026. [S] = blocked by the session's network settings or refusing me, so known only from a web search: a lead, not a reading. "My reading" marks inference. US list prices; AI tokens are extra unless stated. Second pass, same day: Ceramic, Cloudflare's terms, SerpApi, DataForSEO, Serper, Bright Data and the court papers are now read. **That pass overturned the first verdict on Cloudflare with Ceramic.**

## 0. Verdicts against requirements.md

Pass / FAIL / Partly / ? (not established). Numbers are the requirement numbers. "AI's own" = OpenAI, Anthropic or xAI searching for its own model.

| Requirement | Cloudflare + Ceramic | Cloudflare + Linkup or Exa | Microsoft Web IQ | AI's own search | SerpApi / DataForSEO | Google page fetched by program (today's default) |
|---|---|---|---|---|---|---|
| 2 terms permit programs (SHOULD) | Pass | Pass | Pass | Pass | Vendor yes, Google no | **FAIL** |
| 5 refuses recognizably (MUST for us; SHOULD of the engine) | Pass: error codes | Pass for the gateway | Pass: error codes | Pass | Partly: must detect Google's false pages | **FAIL**: reported to serve normal-looking pages with wrong sites |
| 7 verbatim address, separate field (MUST) | Pass | Pass | Pass | Pass | Pass | Pass, once parsed |
| 8 address, title, words (MUST) | Pass | Pass | Pass | Partly: page text encrypted or absent | Pass | Pass |
| 10 results to any company's AI (SHOULD, very strong) | Pass to use; not to train | ? [S] terms | Pass | n/a: same company | No bar found | Not permitted at all |
| 11 stored for a run's life (SHOULD, strong) | **FAIL** (7(p)) | ? [S] doubtful | Partly: one workflow, then delete | No bar found | No bar found | n/a |
| 12 record that a search was made, kept (SHOULD, very strong) | Partly: yes without tying the words to results | ? | Partly: same | Pass | Pass | Pass |
| 13 publish what was searched and found (SHOULD) | **FAIL** for result addresses | ? | **FAIL** | No bar found | No bar found | n/a |
| Capture a result as evidence (the purpose) | **FAIL without written consent** (my reading) | ? | **FAIL without written consent** (my reading) | No bar found; xAI terms unread | No bar found | n/a |
| 16 words alone sent (MUST) | Pass | Pass | Pass | Partly: whole conversation goes to that AI | Pass | Pass |
| 17 logging stated (SHOULD) | Contradictory | Linkup and Exa: other half | Stated, no fixed period | Stated, ~30 days | SerpApi 31 days; DataForSEO 365 | Google's own policy |
| 22, 25 no key, bill or setup (default) | Partly: no key, but card and credits | Same | **FAIL**: Azure account and approval | Pass if the AI is already connected | **FAIL**: key | Pass |
| 27 small cost (SHOULD) | Pass | Pass at small volume | Pass | Pass | Pass | Pass |
| 30 callable from Cloudflare (MUST) | Pass | Pass | Pass by documentation | Pass | Pass by documentation | **Untried** |
| 33 local records and PDFs (SHOULD) | ? trial | ? trial | ? trial | ? trial | Likely, Google's index; trial | Likely if served honestly |
| 36, 39 other countries, languages | **FAIL**: English pages, Latin letters only | Other half | Pass by claim | ? | Pass | Pass |
| 37 site: and phrases (OPEN) | site:, OR, "phrase" | ? | site: | Domain lists | Google's own | Google's own |

**No option passes every row.** The clearest route that keeps addresses is the search built into the AI a member already uses, which item 373 already allows. A default for everyone still needs either written consent from an engine or a ruling from Bob.

## 1. Comparison

| Option | Whose index | Open to a new small US group? | Per 1,000 | 500 / 5,000 / 50,000 a month | Raw list of addresses? | Unattended | Store / capture results | Another company's AI | Query logs | Verdict |
|---|---|---|---|---|---|---|---|---|---|---|
| **Cloudflare Web Search API** (open beta, 2 Oct 2026) [R] | Ceramic.ai (default), Exa or Linkup | Yes, in the team's own Cloudflare account | $0.25 Ceramic, $5 Linkup, $7 Exa | Ceramic $0.13 / $1.25 / $12.50; Linkup $2.50 / $25 / $250; Exa $3.50 / $35 / $350 (+5% on credits) | Yes, max 10 | Ceramic: display must be "incident to the end user's real-time query" | **Ceramic: no**, bar a citation's address and title | Yes | Contradictory: see 2D | **Best plumbing; Ceramic's terms defeat evidence capture** |
| **Microsoft Web IQ** (Bing successor) [R] | Bing's | Paid Azure subscription, and "subject to Microsoft's review and approval" | $7 | $3.50 / $35 / $350 | Yes, max 50, with site: and dates | Sample pattern exists | **No**: no storing results, no using links "for crawling or scraping" | Yes, any model | Logged; zero logging only via account team | Best-documented big index; terms defeat evidence capture |
| Grounding with Bing [R] | Bing's | Paid Azure | $14 | $7 / $70 / $700 | No, citations only | n/a | Same bar on links | Tied to Azure models | Outside data-protection terms | Superseded by Web IQ |
| Google Custom Search JSON API [R] | Google | **No, closed**; ends 1 Jan 2027 | $5 existing only | n/a | Yes | n/a | n/a | n/a | n/a | Dead |
| Google Web Search Service API [R] | Google | **No, partners** | Not published | n/a | Yes, max 10 | Per contract | Per contract | Per contract | n/a | Not available |
| Google Agent Search (Vertex) [R] | Google, chosen sites only | Yes | $4 (website search) after 10,000 free/month | $0 / $0 / $160 | Yes | Not checked | Not checked | Not checked | n/a | Site search, not web search |
| Gemini Grounding with Google Search [R] | Google | Yes | $14 after 5,000 free/month | $0 / $0 / $630 + tokens | No, answer + citations | **No**: shown to "the end user who submitted the prompt" | **No** | **No** (my reading) | 30 days | Unfit |
| OpenAI web search [R] | Not stated by OpenAI; Microsoft says Web IQ powers ChatGPT | Yes | $10 | $5 / $50 / $500 + tokens | Yes, `sources` field | No bar found | Output belongs to customer; no search-specific bar found | Only bar found: competing models | Up to 30 days | Usable when that AI is already chosen |
| Anthropic web search [R] | Third party, unnamed in docs; Brave per [S] | Yes | $10 | $5 / $50 / $500 + tokens | Yes, url + title; text encrypted | No bar found | Same | Only bar found: competing models | 30 days [S]; provider has own terms | Same |
| xAI web search [R] | Not stated | Yes | $5 | $2.50 / $25 / $250 + tokens | Yes, all URLs encountered | Terms not read | Terms not read | Terms not read | 30 days; ZDR switch in the console | Cheapest of the AI-provider tools with a published price |
| Mistral web search | Brave shown as source in docs [R] | Yes | $30 [S], not on the page I read | $15 / $150 / $1,500 + tokens | References | No bar found | No bar found | Not checked | Not checked | Expensive |
| Perplexity tool in its models [R] | Perplexity | Yes | $2.50, fast $1 | $1.25 / $12.50 / $125 + tokens | See other half | Terms not read (site refused) | Not read | Not read | Not read | Its Search API is the better route; other half |
| SerpApi [R] | Google's page, scraped | Yes | $25-$7.25 by plan | $25 / $75 / $725 | Yes | No bar found | No bar found | No bar found | 31 days; none only from $3,750 a month | Works; against Google's rules; litigation |
| DataForSEO [R] | Google's page, scraped | Yes, $50 minimum deposit [S] | $1.20 queued, $4 live, with its false-page check; half without | queued $0.60 / $6 / $60; live $2 / $20 / $200 | Yes | No bar found | No bar found | No bar found | **365 days** | As above |
| Serper [R, price S] | Google's page, scraped | Yes, 2,500 free once | ~$1 [S] | ~$0.50 / $5 / $50; first pack $50 | Yes | No bar found | No bar found | No bar found | "as long as you have an account" for most personal data | As above |
| Bright Data [R, price only] | Google's page, scraped | Yes, 5,000 free/month | $1.50 | $0 / $0 / $67.50 | Yes | Terms not read | not read | not read | not read | As above |
| SearchApi.io | Google's page, scraped | Yes | $4-$2 [S, third party] | $40 / $40 / ~$250 | Yes | not read | not read | not read | not read | As above |
| SearXNG self-hosted | Others' pages, scraped | Yes, free | $0 + server | $0 | Yes | Moves the breach to the team | n/a | n/a | Own server; engines see its address | Rejected |
| Member's own browser | Google | Yes, free | $0 | $0 | Member hands them over | **No**, member only | See 2G | See 2G | Google logs the member | Sound fallback for (a) only |

## 2A. Google

**Claim 1, service closed and ending 1 January 2027: VERIFIED** [R] https://developers.google.com/custom-search/v1/overview
> "The Custom Search JSON API is closed to new customers. Vertex AI Search is a favorable alternative for searching up to 50 domains. Alternatively, if your use case necessitates full web search, contact us to express your interest in and get more information about our full web search solution. Existing Custom Search JSON API customers have until January 1, 2027 to transition"

Existing customers: 100 free a day, then $5 per 1,000, up to 10,000 a day. A Google blog post of 20 January 2026 limits new Programmable Search Engines to 50 domains; old "entire web" engines run until 1 January 2027 [S] https://programmablesearchengine.googleblog.com/

**Claim 2, programs barred from Google's results page: VERIFIED, by three texts together** [R]
- Terms of Service, "Effective July 30, 2026", https://policies.google.com/terms . Users must not abuse services by "using automated means to access content from any of our services in violation of the machine-readable instructions on our web pages (for example, robots.txt files that disallow crawling, training, or other activities)". Also listed: "bypassing our systems or protective measures" and "providing services that encourage others to violate these terms". The last bears on shipping this as a product default.
- https://www.google.com/robots.txt , under `User-agent: *`: `Disallow: /search`
- Spam policies, https://developers.google.com/search/docs/essentials/spam-policies : "Machine-generated traffic (also called automated traffic) refers to the practice of sending automated queries to Google. This includes scraping results for rank-checking purposes or other types of automated access to Google Search conducted without express permission... Such activities violate our spam policies and the Google Terms of Service."

**Web Search Service API** [R] https://developers.google.com/web-search-service (updated 5 Nov 2026): "allows programmatic partners to develop websites and applications that retrieve and display Google Search results." No price, sign-up or reference pages public. Its Acceptable Use Policy says use "is subject to" an "applicable services agreement between Company and Google" and "Company may not request more than 10 search results per request." Trade press calls it partner-only [S].

**Agent Search (formerly Vertex AI Search)** [R] https://cloud.google.com/generative-ai-app-builder/pricing : website search needs the Enterprise edition, $4.00 per 1,000, first 10,000 queries a month free (50,000: 40,000 x $4/1,000 = $160). Google itself says up to 50 domains. Possible complement for a fixed list of local government sites; not a web search. Storage and AI terms not checked.

**Grounding with Google Search (Gemini API)**. Additional Terms "Effective March 23, 2026" [R] https://ai.google.dev/gemini-api/terms . The three questions:
- *Outside the answer?* No. "will only display the Grounded Results with the associated Search Suggestion(s) to the end user who submitted the prompt."
- *Harvest addresses?* No, and Civicsmith's exact use is named: "it is a violation of these terms to use Grounding with Google Search to extract or collect one or more of these components for another purpose (for example, using programmatic or automated means to collect Links, using Links to build an index, or using Links to identify destination pages for crawling or scraping)."
- *Stored?* Only narrowly: text up to two years for display tuning or that user's own chat history; an end user may keep results individually but not "accessed or collected by automated or programmatic means or to be used to create a database."
- *Another AI?* No in effect (my reading): "will not... cache, frame, syndicate, resell, analyze, train on, or otherwise learn from Grounded Results"; the only resubmission allowed is "in a subsequent prompt that you submit to Google"; and must not "intersperse any other content with" them.
- *Logs:* "Google will store prompts, contextual information that you may provide, and output for thirty (30) days". On Google Cloud (Service Terms last modified 20 Dec 2026, https://cloud.google.com/terms/service-terms) the same bars apply but logs are "not associated with any Customer or its End Users for up to three (3) days".
- *Price:* Gemini 3 and newer, paid tier: 5,000 free searches a month, then $14 per 1,000; default cap 1,500 a day. 50,000: (50,000 - 5,000) x $14/1,000 = $630 (the cap permits about 45,000 a month). One request can run several billed searches. The older Agent Search page still shows $35 per 1,000.

**Google now gives automated visitors wrong pages.** DataForSEO [R] https://dataforseo.com/pricing/google-serp/google-organic-serp-api : "Google sometimes serves poisoned SERPs to automated requests: the page looks normal, but unrelated sites replace the organic results." It has checked every task by default since 21 December. SerpApi's 18 December post says rank-tracking firms report the same since September 2026, and that Google has not commented. Both sell scraping, but they had to change products over it. **For today's default this means a search could fail silently and hand a member false results.** Also, since 16 December signed-out desktop users get only three pages of results; SerpApi says Google confirmed this to Android Authority (https://serpapi.com/blog/google-serp-results-now-limited-to-3-pages-without-sign-in/).

**The US remedies case (US v. Google, D.D.C. 20-cv-3010)**
- **Final Judgment, ECF 1462, 5 December 2025** [R] https://www.justice.gov/atr/media/1421546/dl . Section V: Google must license ranked results by API to "any Qualified Competitor", for five years from signing, on terms "no worse than those offered to any other user".
- Section IX.V: a Qualified Competitor meets data-security standards, accepts audits, and makes "a sufficient showing... of a plan to invest and compete in or with" the search or search-ads markets, re-certified yearly. **A civic team or Civicsmith would not qualify** (my reading).
- V.B.10 closes the back door: only "queries that originate in the United States, from human end users of the Qualified Competitor. Queries from a syndicator of the Qualified Competitor and synthetic queries are not eligible". So a certified rival could not lawfully resell it to Civicsmith under the judgment, and an AI's own queries look excluded (my reading). V.B.4 caps use at 40% of a rival's US queries in year one, falling after. V.B.7 lets Google keep its restrictions on "scraping, indexing, or crawling the syndicated results".
- **Licence template, October draft** [R] https://www.justice.gov/atr/media/1474431/dl (ECF 1567-4), Exhibit C 2.3: AI products may cache results only if "not stored beyond the duration necessary to complete such response".
- **State today** [R], docket https://www.courtlistener.com/docket/18552824/united-states-of-america-v-google-llc/ : "Status Conference held on 12/21/2026. Joint Proposed Schedule of further proceedings from the parties due by 12/23/2026." On 22 December the judge let DuckDuckGo file a brief; Google may answer by 8 January 2027. The docket shows **no order** approving the licence or extending it to AI firms. The report that he said so in court still rests on one outlet [S] (technology.org).
- Google's appeal is confirmed [R] (blog.google); briefing and argument dates are [S].
- Conclusion: not a route for Civicsmith, now or later, as the judgment is written.

## 2B. Microsoft, DuckDuckGo, Startpage

**Bing Search APIs: retired 11 August 2025** [R] https://learn.microsoft.com/en-us/lifecycle/announcements/bing-search-api-retirement : "Any existing instances of Bing Search APIs will be decommissioned completely, and the product will no longer be available to be used or new customer signup."

**Microsoft Web IQ: a real successor that returns raw results** [R]
- https://learn.microsoft.com/en-us/web-iq/overview (23 Nov 2026), pricing page (18 Dec 2026): Web Search and News $7 per 1,000, Auto $8, Browse $1. No free allowance found. 500 = $3.50; 5,000 = $35; 50,000 = $350.
- Index: "built on the same web index Microsoft uses for its own AI products". "Web IQ powers leading frontier AI assistants, including Microsoft Copilot and ChatGPT" (vendor claim).
- Access: "requires a paid Azure subscription. Azure credits don't work". Product Terms: "Access to and use of Web IQ is subject to Microsoft's review and approval."
- Features: `url` is "the source URL of the webpage"; up to 50 results; `site:` and `-site:`; includeSites/excludeSites up to 250; date range (by *discovery* date, not publication); latitude/longitude; region; language (vendor: 100+). `filetype` not documented. No service level commitment.
- Terms of Use, undated, https://www.microsoft.com/en-us/webiq/webiq-legal
  - 3.2.15: will not "Copy, store, cache, archive, or create a database of Content, except as expressly permitted". "Content" includes titles and URLs.
  - Exhibit A(4): may keep AI summaries with their source links in "internal work product", but the links are "solely stored for display with the LLM Summaries and not used for any other purpose"; no "indexing links, using links for crawling or scraping".
  - 2.5: only "display Content... on the same user interface as content from an LLM". A bare list of results for a member is therefore doubtful (my reading).
  - 200-character limit on quoted text from one source; links must sit near the text.
  - Other companies' AI is fine: "Web IQ is model-agnostic".
  - Scheduled use is contemplated: the FAQ describes repeated briefings, saving only the generated briefing.
- Privacy: FAQ: "API requests are logged for operational purposes"; "There is no separate Web IQ-specific retention commitment". Terms 4.2 list "an End User's IP address, requests, time of submissions and the results returned". Zero Query Logging exists but "contact your Microsoft account team"; it still keeps application ID, trace ID and timing.
- **My reading: fetching a result's address and preserving the page as evidence is a use the terms forbid.** Written permission would be needed.

**Grounding with Bing** [R] $14 per 1,000 (500 = $7; 5,000 = $70; 50,000 = $700). "Developers and end users don't have access to raw content returned". Terms (November 2025) bar "indexing links... using links for crawling or scraping". "Bing Search Services Data and Bing Services Output are not Customer Data". Classic agents retire 31 March 2027. Replaced by Web IQ for new projects.

**DuckDuckGo** [R] terms of 7 January 2025 and Acceptable Use Policy: no web-results API found; users may not "Frame, inline link, or similarly display any portion of the services within another service". **Startpage**: terms not read; no program route found. Reject both.

## 2C. Resellers of results pages

They scrape Google, which Google's terms forbid (2A). They sell the risk-shifting, not a licence.
- **Google v. SerpApi (N.D. Cal.)** [R, SerpApi's own account, 18 December: https://serpapi.com/blog/google-v-serpapi-google-drops-its-lawsuit/ ; S for the press]: sued 19 December 2025; dismissed 20 July and 9 November 2026; amended again 10 December; **Google dropped the case on 17 December 2026, without prejudice**, so it may refile. SerpApi says the claim over results holding no copyrighted content was dismissed for good; I have not seen the order. Google said it is "keeping our legal options open as other similar cases continue to move forward". https://seroundtable.com/google-drops-lawsuit-against-serpapi-42792.html , https://mediapost.com/publications/article/420206/google-withdraws-lawsuit-against-data-scraper-serp.html
- **Reddit v. SerpApi, Perplexity and others (S.D.N.Y. 25-cv-8736)** [S]: on 31 July 2026 Judge Engelmayer mostly refused to dismiss; the claim about getting round Google's SearchGuard survives. https://www.loeb.com/en/insights/publications/2026/08/reddit-v-serpapi-llc
- So two courts point different ways. Neither ruling decided that scraping satisfies Google's *contract* terms (my reading).
- SerpApi [R] https://serpapi.com/pricing.md and https://serpapi.com/legal (27 August 2026): 250 free a month; $25 for 1,000, $75 for 5,000, $150 for 15,000, $275 for 30,000, $725 for 100,000, so 50,000 needs the $725 plan. **Correction:** its "U.S. Legal Shield" ("up to $2 million", covering collection, not "how that data is ultimately used") starts at the $150 plan; Free, Starter and Developer have none.
- DataForSEO [R]: queued about 45 minutes at most by target, live about 6 seconds. Each search operator such as site: multiplies the base price by 5. Bright Data [R]: 5,000 free, then $1.50; 45,000 x $1.50/1,000 = $67.50.
- Features: Google's own operators (site:, filetype:, dates, location) pass through; the reason people buy them. Not tested.
- Subpoena exposure: a second company holds the queries. SerpApi: "Search data is retained for 31 days after the search is completed, after which it expires and is deleted automatically"; its no-storage mode starts at $3,750 a month. DataForSEO: "we store Your DataForSEO API tasks data for You for 365 days." Serper: "most personal data as long as you have an account".

## 2D. Search inside AI providers' APIs

Common points: the model writes the queries, so exact member queries are not guaranteed; tokens for page text are charged on top; useful for job (b), awkward for (a), costly for (c).

- **OpenAI** [R] https://developers.openai.com/api/docs/guides/tools-web-search , pricing page. $10 per 1,000 + tokens. "To view all URLs retrieved during a web search, use the sources field... the complete list of URLs the model consulted". Up to 100 allowed or blocked domains; user location; cache-only mode. Display rule: citations must be "prominent, clickable links". Services Agreement effective 1 Jan 2026: bars using output to develop competing models and to "extract data from the Services other than as permitted"; no search-specific storage limit found. Logs: abuse logs "retained for up to 30 days, unless longer retention is required by law"; zero retention needs approval. Index not named; the sub-processor list (15 Dec 2026) shows no line labelled search.
- **Anthropic** [R] https://platform.claude.com/docs/en/agents-and-tools/tool-use/web-search-tool . $10 per 1,000 + tokens; failed searches free. Returns `url`, title and page age; page text comes as `encrypted_content`, readable only by its own models. Allowed or blocked domains, not both; location. "When displaying API outputs directly to end users, citations must be included to the original source." Commercial Terms effective 17 June 2025: customer "owns its Outputs"; bars building a competing product or training competing models; no search-specific storage limit found. Index: Google Cloud's page says "a third-party search provider... governed by the third-party's own terms of service and privacy policy"; Brave per a March 2025 disclosure and 2026 trackers [S]. Retention 30 days, flagged content up to 2 years ([S] for the first, [R] for the second); zero retention by sales agreement, and the newest tool version is excluded unless dynamic filtering is turned off.
- **Google Gemini**: see 2A. The only one of these whose terms expressly forbid Civicsmith's use.
- **xAI** [R] https://docs.x.ai/developers/pricing . $5 per 1,000 + tokens. "a comprehensive list of URLs for all sources the agent encountered... always returned by default". Only 5 allowed or 5 excluded domains. "all API requests and responses are stored on our servers (encrypted at rest) for 30 days"; zero retention is a switch in Team Settings (may not be offered to all). Enterprise terms not read (blocked host). Index not stated.
- **Mistral** [R] docs show results with `"source": "brave"`; a premium version adds news agencies. $30 per 1,000 and $50 premium come from search results only; the API price page I read lists no search price, and a third party reports the same gap. Commercial terms effective 25 Sept 2026: no search-specific clause found.
- **Perplexity** [R for price] tool $2.50 per 1,000, fast $1, on top of tokens. Its stand-alone Search API ($5, fast $1) needs no model. API terms page refused me (403): not read.

**Cloudflare**
- **Web Search API** [R] https://developers.cloudflare.com/web-search/ ; launch post 2 October 2026, https://blog.cloudflare.com/introducing-web-search-api/ . Called from a Worker as `env.AI.websearch()`; no engine account or key.
  - **Setup by an administrator:** (1) a non-prepaid credit or debit card on the Cloudflare account ("PayPal, Apple Pay, and Google Pay are not supported"); (2) buy credits, 5% fee; (3) use the ready-made `default` gateway, with authentication on; (4) an AI binding in the Worker. No minimum purchase is stated. The listed prerequisites do not include a paid Workers plan and AI Gateway serves Workers Free, but no page says outright that web search works on Free.
  - **When credits run out:** searches fail with HTTP 402 and "Insufficient unified billing balance"; optional automatic top-up. "In rare instances, your credit balance may go negative" and the card is charged. 200 credit-paid requests a minute per account.
  - Returns "a URL, title, and optional description, image, favicon, and last-modified date"; at most 10 results, 1,024-character query.
  - **Whose terms bind the team? Both.** Developer Platform terms, 14 December 2026, https://www.cloudflare.com/service-specific-terms-developer-platform/ : search services "constitute Third-Party Products... whether or not you have entered into an agreement with the third-party provider. Your use of the AI Platform is subject to the applicable license and provider terms identified in the... developer documents". Cloudflare's page names Ceramic's public terms. A suspected breach "may result in immediate suspension".
  - Beta: "intended for testing purposes only" and may be withdrawn at any time (Self-Serve Agreement, a new version of which takes effect 15 January 2027).
  - **Logs in the team's own account:** on by default. Accounts whose first gateway dates from 24 September 2026 or later keep them seven days; older ones until deleted. The query and results can be kept out (`cf-aig-collect-log-payload: false`, or logging off). Credit-paid searches always leave "metadata and billing details, but not the request and response bodies". **A team must turn this off; it is not off by itself.** The documented payload control is a request header; I saw no `websearch()` example using it, so test it.
  - **Zero data retention is only about the engine**, not Cloudflare: "Third-party providers retain Customer Content under their own terms."
- **Ceramic.ai** [R]: terms "Last Modified: December 15, 2026" https://ceramic.ai/terms-of-service ; privacy policy 16 January 2026; docs https://docs.ceramic.ai
  - Who: Ceramic, Inc., Delaware; co-founded by Anna Patterson, formerly Google; $12M seed led by NEA (self-reported). Search launched in the second quarter of 2026, so about six to nine months old.
  - Index: "its own 40B+ page web index through direct publisher partnerships and legal crawling, not scraping" (vendor claim). No freshness figure found. PDFs are not mentioned anywhere I read.
  - Search: matches exact words, no synonyms. Best-practices page: `site:`, `OR` and quoted phrases work, though a phrase with no match silently falls back to single words. No slashes (so no `site:city.gov/clerk`), no numbers with commas, no non-Latin letters, 50 words at most. No date or filetype filter. "currently supports English web pages". (Corrects my first pass, which called site: undocumented.)
  - **Storing, 7(p):** may not "retain, cache, store, or export Output beyond what is reasonably necessary to display such Output to your authorized end users in the ordinary and real-time course of use". 7(n): nor "collect, aggregate, store, or compile Output... for the purpose of creating or contributing to any database, dataset, index, or corpus".
  - **Address versus snippet:** "you may retain the URL and title of a search result as a citation in an answer, report or other content", only if used there. Not kept: "descriptions, snippets, scores, rankings, result order or **the association between queries and results**". Citations may not be "pooled, indexed or made searchable across answers", and go "only to your authorized end users... **not through public links** or pages accessible to search engines".
  - **On leaving:** delete all Output except citations "already delivered to your end users".
  - Showing others: "authorized end users within your own application", where "incident to the end user's real-time query". That appears to rule out unattended searches and sharing results across members (my reading).
  - Another company's AI: allowed in practice; its docs give OpenAI and Anthropic integrations. Barred: training any model.
  - **My reading against Civicsmith:** the run log, the shared evidence record holding the address, and a published case each collide with these words. One could argue that once a page is opened and captured its address comes from the page, not from Ceramic; nothing in the terms says so. Written consent (an "Order Form") is the route.
  - **Privacy, contradictory:** Cloudflare's table says zero data retention "Yes". Ceramic's terms: "Zero data retention commitments apply **only under a separate addendum or Order Form** that expressly provides for them"; its docs say "contact us". Whether Cloudflare holds such an addendum for its customers is not stated. The policy otherwise lists "Content of your queries" and gives no period.
  - Training: its FAQ says "never uses your query data or results to train models"; its terms allow "anonymized or aggregated" input to improve ranking. Discloses to comply with "court order, law, or legal process"; no promise to notify in the policy lines I read.
  - Also 7(h): **no publishing of performance or benchmark results without consent.** An internal trial is allowed.
- **Linkup and Exa through Cloudflare:** same plumbing, their own terms, which the other worker has only as [S] and which look restrictive. Unsettled.
- AI Search [R]: searches content you index, not the web. Workers AI: models only. Browser Run (Browser Rendering): a browser, not an index; "always identified as bot traffic by Cloudflare"; pointing it at Google is the barred practice.

## 2E. Self-hosted

- **SearXNG** [R: source files; S: reports]: its Google engine sets `use_official_api: False`, i.e. it reads the public results page, so the bar in 2A applies to whoever runs it. Its docs include a page on answering CAPTCHAs from the server's address. Reports say Google often blocks it, servers worse than homes. Pointed only at licensed APIs it would be lawful but adds nothing.
- **YaCy** [R README]: free, own peer-to-peer index; no terms problem. A 2025 paper says it is "nowhere near the quality of centralized search engines" [S]. Reject for general search; needs a long-running server.
- **Common Crawl** [R] https://commoncrawl.org/faq , terms of 7 March 2024: free page archive with lookup by address (URL indexes); no full-text search described. Useful for old copies, not search.

## 2F. Public-record search as a complement

| Source | Adds | Free | Programs allowed |
|---|---|---|---|
| GovInfo [R] https://github.com/usgpo/api | Federal documents, full search service, preview MCP server | Yes, api.data.gov key | Yes; README says 36,000 requests an hour, general api.data.gov default is 1,000 [S] |
| Search.gov [S] | Federal agency sites' search | Yes | Keys are tied to a site set up in its Admin Center; apparently agencies only |
| CourtListener / RECAP [S] | Court opinions, federal dockets | Free 5/minute, 50/hour, 125/day since May 2026; paid membership raises it | Yes |
| Legistar Web API [R: help page; S: limits] | Council agendas, items, votes, attachments: the best local fit | Yes | Yes where the city opens it; 1,000 rows a call; some need a token |
| DocumentCloud [S] | Documents journalists published | Yes, public search without key | 10 requests a second; terms bar systematic reprinting |
| Internet Archive [S] | Old page copies | Yes | Yes, throttled; terms not read |
| GDELT DOC 2.0 [S] | News, about last 3 months, 65 languages | Yes, with citation and link | Yes, about 1 request per 5 seconds |

These cover much of a scheduled sweep without sending the team's questions to a commercial engine (my reading). Coverage of small towns is patchy.

## 2G. The member's own browser

**Yes, the terms bite differently, though Google nowhere grants this in words.** The clause (quoted in 2A) bars "using *automated means* to access content"; the spam policy bars "sending *automated queries*"; Google Help lists as automated traffic "Searches sent from" robots and computer programs (https://support.google.com/websearch/answer/86640).
- Member types or presses the button, Google's page opens in their own browser: an ordinary search. Not automated (my reading).
- Member copies or drags addresses into Civicsmith: nothing automated touches Google. **Cleanest.**
- An extension reads the page the member already opened: no automated query, but a program does read Google's content; "automated means to access content" could be argued. Grey.
- Civicsmith opens searches, pages through or repeats them: automated. Barred.
- No help for (b) or (c). Privacy: Google sees the member's address, and account if signed in, rather than the team's server.

## 3. Quality evidence

- Independent: Artificial Analysis Search Index (launched 18 Aug 2026) and AIMultiple (updated 10 Nov 2026) [S], both measuring AI answers, not local-government recall. Launch scores reported as 74-80 for the leaders; sources disagree on order. I found no entry for Ceramic, Web IQ or Linkup, and no independent comparison with Google's results.
- Vendor claims: Web IQ's own November 2026 tests put it first on speed and satisfaction against Perplexity, Parallel, Brave and Exa (https://learn.microsoft.com/en-us/web-iq/concepts/benchmarks). Ceramic gives size and speed, no quality comparison that I found.
- **Nothing published answers Civicsmith's question**: does it find small-town minutes, PDFs and staff reports? **Trial needed:** 30-50 real queries, blind, each engine against a person's Google search; count records found, PDFs found, dead or wrong addresses. Also test: Google from a Cloudflare address, checking for false pages; whether payload logging can be turned off for `websearch()`. Ceramic allows internal testing but not publishing the result.

## 4. What I could not verify

- Still blocked or refusing: searchapi.io, startpage.com, digital.gov (search.gov's documentation now lives there), wiki.free.law (CourtListener's API limits and terms now live there, so **its 5/50/125 limits remain [S]**), documentcloud.org (403), perplexity.ai's terms (403), xAI's enterprise terms, technology.org. archive.org's terms page needs a script to load.
- Bright Data's terms and retention; Serper's pack price.
- Whether Cloudflare holds a zero-retention addendum with Ceramic. One question to Cloudflare or Ceramic would settle it.
- Whether Ceramic or Microsoft would consent in writing to capturing results as evidence.
- Whether web search works on Workers Free, and the smallest credit purchase.
- Linkup's and Exa's current terms.
- Which index OpenAI and xAI use; Anthropic's current provider from its own page; Mistral's search price from its own page.
- What the judge said on 21 December about AI firms: only the docket's one-line entry is confirmed.
- How any of these companies answers a subpoena. Short or zero retention limits what exists to hand over; it does not stop an order for future records.
