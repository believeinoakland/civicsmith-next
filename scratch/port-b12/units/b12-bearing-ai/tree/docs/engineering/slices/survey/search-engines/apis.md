# Search services sold as an API: findings, 22 December 2026 (second pass)

**Superseded in part, 22 December 2026.** Verdicts here that count a limit on *storing* results against an engine no longer stand: Civicsmith keeps no results. So do those that read such a limit as covering the address of a page Civicsmith visits itself; no words read say that. Microsoft's "links for crawling or scraping" limit is about AI summaries, not search results. The quotations stand. The verdicts are in `../../SEARCH-ENGINES.md`.

**Grades.** **[R]** the live page was read today and quotations are copied from it. **[S]** only the search tool's report of a page; check before relying. **[M]** my own reading, not a source's statement.

Nothing was tested: no accounts, no live queries. I am not a lawyer; the [M] readings of contracts need Bob's judgement or a vendor's written answer.

## 1. Verdict against requirements.md

Numbers are that file's. "Yes*" means met with a condition explained in section 3.

| Requirement | Brave | Kagi | Mojeek Business | Tavily | Parallel | You.com | Exa | Linkup |
|---|---|---|---|---|---|---|---|---|
| 7, 8 MUST: address, title, words as separate fields | Yes | Yes [S for field names] | Yes | Yes | Yes | Yes | Yes | Yes |
| 30 MUST: ordinary HTTPS call with a key | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes |
| 2 SHOULD: use by a program permitted | Yes | Yes | Yes | Yes | Yes | Yes, with an API key | Yes, but clause 4.2(j) pulls the other way | Yes |
| 3 OPEN: nobody present | Unaddressed | Unaddressed | AI agents named; schedule unaddressed | Unaddressed in the contract | Unaddressed | "Automated or non-human means" allowed with a key | Vendor sells scheduled searches | AI agents can be authorized users |
| 10 SHOULD, very strong: pass to another company's AI | Yes*; no clause names it, vendor sells it for that | **Yes, express** | **Yes, express** | Yes*, "Customer Applications" include AI tools | Yes*, unaddressed by name | Unaddressed | Unaddressed in the contract | Yes*, unaddressed by name |
| 11 SHOULD, strong: keep results for a run's life | Yes, "transient storage" | Yes, "transient caching" | Yes | Yes | Yes* | Yes | **Barred as written** | Yes* |
| 12 SHOULD, very strong: keep the fact of a search for good | Yes [M] | Yes [M] | Yes | Yes | Yes [M] | Yes | Yes [M] | Yes [M] |
| 14 OPEN: keep result lists long term, show teammates | **Barred** without custom plan | **Barred** | **Allowed** | Not barred | Restricted | Not barred | **Barred as written** | Internal needs only |
| 17 SHOULD: logging stated | Yes: 90 days | **Yes: 7 days, some errors 90** | Yes: 90 days | No period stated | No period stated | No fixed period | Not found | Not found for queries |
| 26 SHOULD: self-service | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes |
| 22 default needs no key or card | No | No | No | Limited keyless use exists | Keyless only by its MCP server | Keyless only by its MCP server | No | No |
| 29 key sent in a header | Yes | Yes | Not confirmed | Yes | Not checked | Not checked | Yes | Not checked |
| 37 OPEN: PDF filter in the query words | **Yes** | PDF option shown; in-query operators [S] | Not confirmed | None found | None found | Not checked | None found | None found |

No engine meets requirement 22, so none could be the default if that session reading stands. Mojeek alone meets every MUST and strong SHOULD on the face of its contract. Perplexity and Firecrawl are in sections 3 and 4.

## 2. The question that matters: keeping an address

*A member picks an address from the results; Civicsmith keeps it and fetches that page itself.* No contract discusses this case by name.

| Service | Keeping the address | Fetching the page ourselves |
|---|---|---|
| **Mojeek Business** | **Allowed.** "Data consists of publicly available URLs, page titles and query-dependent snippets"; "You may retain Data indefinitely" with storage rights. Startup: **barred** beyond 1 hour | **Contemplated.** You answer for copyright in "any content you retrieve from the URLs" |
| **Brave** | **Barred on the words.** No storing results "in whole or in part"; help page: "prohibited to retain any and all data received". No exception for addresses | Unaddressed; content belongs to its publisher |
| **Kagi** | **Barred on the words.** "Store, cache, or build a database of Results"; nor "a persistent copy" | Unaddressed |
| **Tavily** | **Not barred; unaddressed in the contract.** Its help article expressly allows keeping addresses [S] | Unaddressed |
| **Parallel** | **Unsettled.** Customer owns its output, but may not use it to "create databases" | Unaddressed |
| **You.com** | **Unaddressed**; outputs are assigned to you, yet "programmatically extracting data or Output" is barred | Unaddressed |
| **Exa** | **Barred on the words**: may not "copy" or "reproduce" any information obtained through the service | Unaddressed |
| **Linkup** | Address **unaddressed** | **Restricted.** Pages reached through it may be used only for text and data mining, kept only as long as that needs, and not distributed |
| **Perplexity** | Not barred | Unaddressed |

**[M] How much the bar matters for Brave and Kagi.** Once we fetch a page from its publisher, the capture's own record contains its address, from the publisher and not the engine. A single chosen address kept that way is far from the "database" those clauses target. But the words don't exempt it. Ask each: *"May our user keep the address of a result they chose, as the source of a page we then fetch ourselves?"*

## 3. Engine by engine

### Tavily: weaker than my first report said
Platform Terms, "Last updated: May 4, 2026" [R] https://www.tavily.com/terms ; Acceptable Use Policy, undated [R] https://www.tavily.com/acceptable-use-policy ; Privacy Policy, "Last updated: November 24, 2025" [R] https://www.tavily.com/privacy . The help centre is still blocked, so everything from it is [S].

- **Storing.** The terms contain no limit on keeping output, and say "the term 'Services' does not include Output", so the bar on copying the Services doesn't reach it [M]. The policy bars automated means to "scrape, extract, harvest, or index the Services (including any data or content made available through the Services)" except as permitted. Help centre: no maximum period; addresses may be kept permanently [S].
- **Showing to others.** End users of a Customer Application are provided for (3.5); the customer must hold them to equivalent terms.
- **Another company's AI.** Customer Applications "may include without limitation, AI Tools", "including third party platforms, services and/or applications" (1.2).
- **Automated use.** Data gathering is barred, but "reasonable use of Tavily APIs in accordance with this Agreement will not constitute a violation". Unattended use unaddressed.
- **Own key.** The API "is intended solely for Customer's use" and "may not be used by any third party without Tavily's prior written consent". Each team as its own customer fits; one shared Civicsmith key does not [M].
- **What it may do with queries: broad.** "a worldwide, royalty-free, fully paid, transferable, assignable, sublicensable (through multiple tiers), **perpetual, and irrevocable license**" to store, copy and process inputs, including to improve its products and to comply with "court orders, subpoenas" (9.2).
- **Training.** Clause 6.5 allows it for the generative features only. Plain search falls under the general right to improve services.
- **Who else sees queries.** "third-party search index providers (**e.g., Google**) in limited situations where our own search index is unable to retrieve the requested content".
- **Retention.** No fixed period. "Zero Data Retention for queries and results upon request" [R] https://www.tavily.com/enterprise . The account switch that stops storage is still only [S].
- **Banned input.** You warrant that queries contain no "special categories of data (as defined in the GDPR)". Those include political opinions and union membership, which civic searches may touch [M].
- **Who can sign.** The customer warrants it is "validly existing" with "full corporate power". Awkward for an unincorporated group [M]; a member could sign as an individual.
- **Output ownership:** not stated in what I read. Governing law not checked.
- **Price** [R] https://docs.tavily.com/documentation/api-credits : 1,000 credits monthly free, no card; basic search 1 credit, advanced 2; $0.008 pay-as-you-go. Limited keyless use exists.

### Brave
Search API Terms of Use, "Last updated: 1 Sep, 2026" [R] https://api-dashboard.search.brave.com/terms-of-service ; Privacy Notice, "Updated 3 November 2026" [R] https://api-dashboard.search.brave.com/documentation/resources/privacy-notice

- **Storing.** May not "store, cache, or create a database of Search Results, in whole or in part, other than transient storage required for operation of Customer Applications". On termination may not "retain ... Search Results". FAQ: "Yes, with a custom plan" [R] https://brave.com/search/api/
- **Showing to others.** Licence to "use the Search Results with the Customer Applications"; may not "redistribute, resell, or sublicense the Search Results". End users must be bound by a written agreement with similar duties.
- **Another company's AI.** No clause names it. Barred: using results to "create, evaluate, train, re-train, fine-tune, benchmark or otherwise improve" AI. The price page sells the plan as "The real-time search data your chatbots & agents need to generate answers". Answering from results looks permitted [M].
- **Automated or unattended.** Unaddressed beyond rate limits. Bars "surveillance", in a list with hacking and interception.
- **Own key.** "Customer must obtain an API Key from Provider"; not shareable except with "affiliates, contractors and agents". Fits each team having its own [M].
- **Queries.** "retained for a maximum of 90 days for the purpose of billing ... and for troubleshooting subject to Brave's legal obligations". Licence to use them only for "providing the Search Results, and otherwise performing". Site: "Queries never shared or trained on"; no fallback to another engine. Zero retention: Enterprise only.
- **Ownership.** Brave owns the results; the customer owns its queries. California law.
- **Price** [R] https://api-dashboard.search.brave.com/documentation/pricing : $5 per 1,000, "free $5 in credits every month", 50 a second. Card required; pay-per-request in USDC is an alternative, but leaves a public blockchain record. No attribution duty now ("may provide").
- **Search.** `filetype:pdf`, `ext:`, `site:`, `loc:`, `lang:` work inside the query [R] https://api-dashboard.search.brave.com/documentation/resources/search-operators

### Exa
Terms of Service PDF: **no date shown; the file was created 4 March 2025** [R] https://exa.ai/terms redirects to https://exa.ai/assets/Exa_Labs_Terms_of_Service.pdf . Privacy Policy, "Last updated: June 29, 2026" [R] https://exa.ai/privacy-policy

- **Storing and showing: barred as written.** May not "download, modify, copy, distribute, transmit, display, perform, reproduce, duplicate, publish ... any information contained on, or obtained from or through, the Services" without written permission or an express term (4.2(a)). No exception for addresses.
- **Automated.** 4.2(j) bars any "automatic device, process, software or queries" that extract information from the Services. This contradicts selling an API; clause 1.1 licenses the API "for the limited purposes set forth in the documentation". The vendor also sells "Searches on your schedule".
- **Another company's AI, and own key:** unaddressed in the terms.
- **Queries.** Exa takes a "perpetual and irrevocable license" over inputs and outputs, and may disclose them to third parties. Policy: "Query Data is used to improve our products and technology, **including by training and fine-tuning models**" and "you should not input personal information in these fields". No query retention period found.
- **Ownership of results:** no clear statement found.
- **Price** [R] https://exa.ai/pricing : Lite $4, Auto $7, Deep $12 per 1,000. Free: $10 a month, no card. Zero retention and no training: Growth, $1,000 a month or $10,000 a year; Growth also brings a different contract.

### Linkup
General Terms, "Last update: August 2025" [R] https://www.linkup.so/terms-of-use . French company.

- **Pages it leads to.** "Open Web Content" includes content "accessed by Client through Linkup Solution". It may be used "for the sole purpose of text and data mining", kept only "for as long as is necessary" for that, and the client "is not authorized to use, including to distribute" it otherwise (4.1). If a page we fetch from a Linkup address counts, **keeping it as evidence and publishing it would breach this** [M]. Plain addresses are not dealt with.
- **Answers** "shall remain the sole property of Linkup"; use is for "internal needs and/or for its end-users' internal needs".
- **Another company's AI:** unaddressed by name; "AI agents" may be Authorized Users.
- **Own key.** Personal, non-transferable licence per client; no "wrapper of the Linkup APIs".
- **Queries.** May use "Client Data, including prompts, for the purposes of providing, maintaining, developing, **training** and improving". Zero retention: Enterprise only [R] https://docs.linkup.so/pages/security-and-privacy/data-processing-privacy . Default query retention not found.
- **Price** [R] https://www.linkup.so/pricing : $5 to $6 per 1,000; "Run 4,000 queries for free". Monthly renewal of that credit is [S]. Card: not stated.

*Exa and Linkup through Cloudflare:* I did not read Cloudflare's pages. Exa says requests through a third-party gateway "use that provider's Exa account and terms", so Cloudflare's contract would be the one to read.

### Mojeek
API Terms, undated [R] https://www.mojeek.com/about/legal/api-terms.html ; Privacy Policy, "Updated 5th November 2026" [R] https://www.mojeek.com/about/privacy/

- **Storing.** "You may retain Data indefinitely only if you subscribe to a plan with storage rights." Otherwise only "to serve the same user, for up to 1 hour". FAQ: Business and Enterprise have those rights. Address, title and snippet are treated alike.
- **Showing and AI.** Data "may be used in any application, including internet search experiences and artificial intelligence applications such as retrieval-augmented generation, grounding, AI agents and assistants"; "without attribution to Mojeek". Not in a search index.
- **Automated.** Barred "unless you are an authorised Services user". Unattended use unaddressed.
- **Own key.** Unaddressed; each team registering for itself fits, and individuals may sign [M].
- **Queries.** "We use them only to return results and, unless the customer has chosen zero data retention, keep them for up to 90 days solely to fix faults. We never use them for our own purposes, including testing or training". No sub-processors. May disclose for "legal process or governmental request", subject to its data agreement. English law.
- **Ownership.** Mojeek owns the service; it grants no rights in third-party content.
- **Price** [R] https://www.mojeek.com/services/search/web-search-api/ : Startup £2, **Business £3 confirmed**, no minimum. "Contact" was a button. "A bank card is required to open an account"; a free credit of unstated size.
- **Not read:** its developer documentation is on a blocked host, so PDF filtering is unconfirmed.

### You.com
Terms, "Last updated: August 27, 2024" [R] https://you.com/terms ; Privacy Policy, "Last updated: September 22, 2026" [R] https://you.com/privacy . The terms are general; I found no separate API terms.

- **Results.** "we assign to you all of our right, title, and interest, if any, in and to Outputs". No storage clause. But "automatically or programmatically extracting data or Output" is barred.
- **Automated.** Barred "except when you are accessing our Services via a you.com API key".
- **Another company's AI, own key:** unaddressed. Developing competing AI is barred.
- **Queries: the pages conflict.** Terms: may use content to "provide, maintain, train and improve". The newer policy: "We do not use the substance of your prompts ... to train or fine-tune our own models". Retention: as long as needed, no period. It reserves the right to report prompts "to law enforcement" at its "sole discretion".
- **Zero retention:** enterprise, on request. That page says queries "do not go to Google or Bing".
- **Price** [R] https://you.com/pricing/web-search-apis : $5 per 1,000. Credit: "$10 ... when you sign up and $90 more when you verify", no card, valid 60 days. This settles the $10/$100 conflict.

### Kagi: stronger than my first report said
API Terms, "Effective Date: 2026-09-22" [R] https://kagi.com/privacy/api ; Privacy Policy, changelog entry 2026-09-22 [R] https://kagi.com/privacy

- **Storing.** May not "Store, cache, or build a database of Results beyond the transient caching needed to operate your application" or "create a persistent copy". Exceptions can be agreed in writing. Cached results must be deleted on termination.
- **Showing and AI.** Use "in your own applications and services, including sending Results to an AI model to answer your users' queries". Raw results may not be published as a dataset.
- **Automated or unattended:** unaddressed; bulk downloading barred.
- **Own key.** "Your key identifies your account"; keep it secret. Fits each team having its own [M].
- **Queries: the best found.** "We do not store API queries against your account". Logged "in a non-account-linked manner", then purged: "load balancer and VM logs: 7 days; Sentry error samples: 90 days, sampled". No selling, no profiles. No explicit sentence on Kagi training on API queries was found.
- **Subpoenas: the only vendor found publishing a warrant canary.** It reports "0 National Security letters, 0 Gag orders, 0 Warrants from any government organization". It does not mention civil subpoenas.
- **Ownership.** Results are Kagi's property. Delaware law.
- **Index.** "a meta-search API"; "Each query fans out to 12 sources". Sources include "all major search result providers worldwide", which never see who asks. Its January post says it leans on third-party results-page suppliers [S], which touches Bob's open question 4.
- **Price** [R] https://kagi.com/api/pricing : $12 per 1,000; page text $4 per 1,000. Free allowance: none seen. Prepaid balance; whether a paid membership is needed isn't stated.
- **Search.** Region, date and PDF options appear in its playground.

### Parallel
Customer Terms, "Effective date: November 10, 2026" [R] https://parallel.ai/customer-terms

- **Ownership.** "Customer retains all right, title and interest in and to" inputs and outputs. My first report missed this.
- **Storing and showing.** Output from one query is "primarily for the use of one End Customer only, and shall not be copied, cached, stored, or made available to other End Customers or other third parties". It is also "primarily for the exclusive use of the Authorized User who submitted the corresponding query". Output may not be used to "create databases". So ordinary storage by the same team isn't plainly barred; sharing among teammates is doubtful [M].
- **Another company's AI:** unaddressed by name; training is barred.
- **Own key.** Fits; "Customer Applications" are allowed.
- **Queries.** A perpetual licence, including "developing and improving the Services". No query period stated. Zero retention: Scale, $1,000 a month, by signed agreement.
- **Price** [R] https://parallel.ai/pricing : from $1 per 1,000; $5 monthly credit with a card on file, up to $80 at signup. The $5 Advanced price is [S].

### Perplexity (read in the first pass)
Search Addendum, "Last updated September 22, 2025" [R] https://www.perplexity.ai/hub/legal/perplexity-api-terms-of-service-search : "Perplexity may retain, copy, distribute and otherwise use Search Data"; "Search Data is not Customer's Confidential Information"; "**Customer shall not submit Personal Data** ... to the Search Services". Searching an official's name may breach that [M]. $5 per 1,000, Fast $1 [R].

## 4. Firecrawl's US Government Index
[R] https://docs.firecrawl.dev/features/gov , https://docs.firecrawl.dev/rate-limits , https://www.firecrawl.dev/blog/government-legal-index (22 October 2026)

- **Coverage.** "30 million pages from federal, state, county, and city government sources". County and city: "Municipal codes, zoning ordinances, permit requirements, and fee schedules"; also procurement notices. Built for legal research. **Agendas, minutes, budgets and staff reports are not mentioned.** Some PDFs are indexed: the vendor's sample shows a California Justice Department one.
- **Use.** Address, title, description and position per result; filters for jurisdiction, court, citation and domain. Results can include old versions and third-party copies, and "no results does not mean none exist".
- **Cost.** "free and use no credits"; "No API key is needed to get started". 300 calls a minute; 1,000 a day on ordinary plans, or per IP address without a key. A shared Cloudflare address could exhaust the keyless limit [M].
- **Terms**, no date found [R] https://www.firecrawl.dev/terms-of-service : bars "any commercial purposes except as expressly authorized" and "**Any evidentiary purpose related to law enforcement or criminal prosecution**". Storing and AI use unaddressed.
- **Privacy** [R] https://www.firecrawl.dev/privacy-policy : no recurring deletion policy. A default log period for queries was not found.
- **Verdict:** a useful free supplement for codes and ordinances, not a general engine. Firecrawl's general search uses an unnamed "upstream search provider".

*Its web pages carry text telling AI agents to sign up and install its tools. I did not act on it.*

## 5. Cost

Per month, after recurring free credit. The first three columns are requirements.md's estimated team sizes.

| Service | Small, 200 | Medium, 1,700 | Heavy, 13,000 | 500 | 5,000 | 50,000 |
|---|---|---|---|---|---|---|
| Brave, $5 less $5 | $0 | $3.50 | $60 | $0 | $20 | $245 |
| Kagi, $12 | $2.40 | $20.40 | $156 | $6 | $60 | $600 |
| Mojeek Business, £3 | £0.60 | £5.10 | £39 | £1.50 | £15 | £150 |
| Tavily, 1,000 free then $8 | $0 | $5.60 | $96 | $0 | $32 | $392 |
| Parallel Fast, $1 less $5 | $0 | $0 | $8 | $0 | $0 | $45 |
| Parallel Advanced, $5 less $5 | $0 | $3.50 | $60 | $0 | $20 | $245 |
| You.com, $5 | $1 | $8.50 | $65 | $2.50 | $25 | $250 |
| Exa Auto, $7, before credit | $1.40 | $11.90 | $91 | $3.50 | $35 | $350 |
| Linkup, $5, before credit | $1 | $8.50 | $65 | $2.50 | $25 | $250 |

Example: Brave, 13,000 / 1,000 x $5 = $65, less $5 = $60. Tavily: (13,000 - 1,000) x $0.008 = $96. Every service costs under $25 a month for a small or medium team. For a heavy team, every one but Parallel Fast passes $25. Taxes excluded. No nonprofit price was seen at any vendor.

## 6. Quality evidence (first pass, all [S])

No test found covers local government pages, local news or municipal PDFs. **This remains the main gap.**

| Test | Result |
|---|---|
| AIMultiple, independent, November 2026, 120 questions | Parallel Advanced 87.0%, Exa Fast 82.6%, Brave 77.9%, Perplexity 76.5%, Firecrawl 73.5%, Tavily 70.6%; the ranges overlap. https://aimultiple.com/agentic-search |
| Artificial Analysis, independent, snapshots about four months old | Perplexity 84, Parallel 83, Exa 82, Brave 75, You.com 74, Firecrawl 73, Linkup 68, Tavily 66. https://artificialanalysis.ai/agents/search-api |
| Vals, 17 November 2026, finance and legal | Parallel Fast 57.5%, best Exa 48.5%. https://www.vals.ai/benchmarks/web_search |
| Forum post, June 2026, likeness to Google | Brave 0.56, Mojeek 0.29; author calls it imperfect. https://discuss.privacyguides.net/t/prieco-quality-benchmarking/38289 |
| Kagi's own test, **vendor claim** [R] | "Ranked #1 of 7 search APIs at finding the right source". https://kagi.com/products/api |

## 7. Ranking [M]

1. **Brave.** Own index, no fallback, the clearest PDF filter, cheap, fair independent scores, stated logging. Needs one written answer on keeping an address.
2. **Kagi.** Best privacy and express AI permission. Same storage question, dearest, and partly reliant on others' results.
3. **Mojeek Business.** The only contract that plainly allows everything Civicsmith does. Third only because its quality evidence is weakest. If trials on real team queries go well, it should lead.
4. **Tavily.** Easiest start, no card, storage not barred. Marked down for the perpetual licence over queries, the banned topics, Google fallback and low scores.
5. **Parallel**, then **You.com**: usable, with unclear terms and no stated query period.
6. **Perplexity, Exa, Linkup**: terms conflict with what Civicsmith does.

**Firecrawl's Government Index** sits beside any of these as a free extra.

## 8. Others, not re-read unless marked

- **Staan** [R] https://staan.ai/faq (November 2026): has an en-US market; 10 results fixed; no spending cap, no uptime promise; European hosting; queries not used to train language models; terms shown only on registration. European focus makes it doubtful for US local government [M].
- **Yep (Ahrefs)** [S]: claims its own 100bn-page index; pages give $1, $2 and $4 per 1,000; may keep queries for future features.
- **Keenable** [S]: 100,000 free a month; logs queries, results and IP address by default.
- **TinyFish** [S]: free within limits; no terms or index information found.
- **Rejected:** Jina (Elastic-owned, index source not found), Marginalia (small index), Open Web Index (its search API had not launched), Yandex (Serbian or Dubai contracting entities).

## 9. Corrections to the first pass

| First pass | Now |
|---|---|
| Tavily "best fit on terms" | Overstated: perpetual licence over queries, banned sensitive topics, Google named as a fallback |
| Kagi's logs: no day count | 7 days, sampled errors 90; warrant canary |
| Mojeek Business price uncertain; card unknown | £3; card required |
| Parallel "restricts storing" | Narrower: the customer owns outputs; limits concern other customers, databases and resale |
| You.com terms not found; credit $10 or $100 | Terms read; $10 plus $90 on verification, 60 days |
| Exa's terms may be superseded | The same PDF is what exa.ai/terms serves today |
| Exa ZDR "billed annually" | Monthly or yearly |
| Linkup's limits on fetched pages | Missed entirely |

## 10. Still not verified

1. Tavily's help centre and Mojeek's developer documentation: hosts still blocked.
2. Brave's and Kagi's answer on keeping a chosen address.
3. Default query retention at Tavily, Exa, Linkup, Parallel and You.com: no figure found in the pages read.
4. Whether Kagi's API needs a paid membership.
5. Mojeek's data processing agreement, which governs disclosure of queries.
6. How any vendor handles a civil subpoena, beyond the clauses quoted.
7. Whether each address arrives unaltered, and results for local government. Both need a trial with accounts.
