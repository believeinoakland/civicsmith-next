# Search engines for Civicsmith: what they cost, and what fits

22 December 2026, for Bob; second version, the same day. Prices and terms were read that day unless marked *reported*, which means known only from a search summary. Ceramic and Exa were tried on 23 December; and Google's own page was compared with Exa's; no other engine has been tried.

**Decided.** Bob chose Exa, through Cloudflare, on 23 December (harvest map §6 item 382). Nothing here needs you.

## The short answer

1. **Members on a Claude plan pay nothing extra for search.** It is part of the plan. ChatGPT plans, used through Codex, have it too, and we found no separate charge.
2. **A separate engine matters only for an AI with no search of its own.** The main case is Cloudflare's built-in AI, which needs no account with any AI company.
3. **For those, Cloudflare's own web search is the easiest to set up.** It runs in the account the team already has. It offers a choice of index. **Exa's found every record we looked for.** We don't recommend Ceramic's, the default, which matches exact words only. Exa costs a whole team about $1.50, $12.50 or $96 a month there.
4. **Brave might do as well for less, but hasn't been tried.** No published test covers local records.

## What it would cost a month

A *question* is one piece of research a member gives the assistant. We assume about 10 searches for each. Nothing has been measured yet, so read the team sizes as examples.

| | Small team | Middling team | Busy team |
|---|---|---|---|
| Members using the assistant | 3 | 10 | 25 |
| Questions a month, whole team | about 20 | about 170 | about 1,300 |
| Searches a month, whole team | 200 | 1,700 | 13,000 |

**Where the member's AI has its own search**

| How the member connects | Small | Middling | Busy |
|---|---|---|---|
| Claude plan (Pro, Max or a Team seat) | $0 extra | $0 extra | $0 extra |
| ChatGPT plan, through Codex | $0 extra found | $0 extra found | $0 extra found |
| Anthropic or OpenAI **API key** | $2 | $17 | $130 |
| Google API key (first 5,000 free) | $0 | $0 | $112 |
| xAI API key | $1 | $8.50 | $65 |

On a plan, searches count toward the plan's ordinary limits. Anthropic: "Usage of web search and web fetch counts toward your usage limits." The first version of this page gave only the $10 per 1,000 that Anthropic charges for API keys, and presented it as the cost of its search. That was wrong.

**Where it doesn't: the engine the team would set up**

| Engine | Small | Middling | Busy | What the team must set up |
|---|---|---|---|---|
| **Cloudflare web search, Exa's index** (recommended) | $1.50 | $12.50 | $96 | Prepaid credit in its own Cloudflare account; a card |
| Cloudflare web search, Ceramic's index | $0.05 | $0.45 | $3.40 | The same |
| Parallel, fast setting | $0 | $0 | $8 | Account, key, card |
| Brave | $0 | $3.50 | $60 | Account, key, card |
| Tavily | $0 | $5.60 | $96 | Account, key; a card only past 1,000 searches |
| Exa, directly | $0 | $2 | $81 | Account, key |
| Mojeek Business (£3 per 1,000) | $0.80 | $6.50 | $50 | Account, key, card |
| Microsoft Web IQ | $1.40 | $12 | $91 | Paid Azure account; Microsoft's approval |
| Kagi | $2.40 | $20 | $156 | Account, key, prepaid balance |
| SerpApi (Google's results, resold) | $0 | $75 | $150 | Account, key, monthly plan |

These are for the whole team, after each engine's free monthly allowance.

**Reading the results costs more than searching.** A member on an API key also pays the AI to read what each search returns. In the trial Exa sent about 18,000 characters a search. At $4 a million tokens that is roughly 2 cents a search to read. It comes to about $4, $31 and $240 a month for the three teams, less if Civicsmith passes on shorter extracts. On a plan, reading is part of the plan.

## The test each engine was put to

Civicsmith sends the search words, hands the results to the member's AI, and throws the results away when the work is done. It then visits the page that was chosen and captures it from its publisher. It keeps a note that a search was made: the words, the engine, the time and the outcome.

An engine fails only where its own words forbid that, or where there is no way in. Limits on storing results don't count, because Civicsmith stores none. Where the words are silent, that isn't held against it. One engine's words do speak of addresses: Ceramic, behind Cloudflare's search, lets the address of a *kept* result be cited to the team's own members but not on public pages. Civicsmith keeps no results, so we don't count that against it.

## The engines that fit

| Engine | Strengths | Limits |
|---|---|---|
| **Cloudflare web search** | No new account; cheapest; runs beside the built-in AI | In beta since October. English pages only *(reported)*, 10 results a search, no date or PDF setting. **Matches exact words only:** its own guide says it "does not infer meaning, intent, or synonyms". No independent benchmark includes it; one small test had it well behind Exa *(reported)* |
| **Brave** | Own index. `site:` and `filetype:pdf` work, which suits agendas and contracts | Keeps searches up to 90 days |
| **Parallel** | First of six in one independent test *(reported)*, at its $5 setting | Keeps a perpetual license over searches; states no limit on how long it keeps them |
| **Exa** | Second in that test *(reported)*; also sold through Cloudflare, at about $1.50, $12.50 and $96 | Trains its AI on searches unless paid $1,000 a month. Its privacy policy says "you should not input personal information"; that is advice, not a term of the contract, but searches about officials go against it |
| **Mojeek** | Own index; says in words that AI assistants may use it | Weakest evidence of quality; keeps searches up to 90 days, unless switched off |
| **Kagi** | Best privacy: most logs gone in 7 days, none tied to the account | Dearest |
| **Tavily** | Easy to start | Last of six in that test *(reported)*; keeps a perpetual license over searches. Bars searches containing "special categories of data", which include a person's political opinions |
| **Microsoft Web IQ** | Large index; `site:` and dates | Microsoft must approve each team; logs requests, with no stated limit |
| **SerpApi** | Google's own results | It collects them against Google's rules, and Google may sue it again. Keeps searches 31 days |

You.com also fits, at about $1, $8.50 and $65. We found no reason to prefer it.

## The engines that don't fit, and exactly why

| Engine | The words, or the fact | What that stops | What would change it |
|---|---|---|---|
| **Google's results page, opened by a program** | Its spam policy names "sending automated queries to Google" and says that "such activities violate our spam policies and the Google Terms of Service" | The assistant's own searches. A member searching Google in their own browser isn't affected | Google's permission |
| **Google's search service for developers** | "closed to new customers"; ends 1 January 2027 | A team can't sign up | Nothing. Its replacement is for approved partners |
| **Google's search inside Gemini, by API key** | Bars "using programmatic or automated means to collect Links" and "using Links to identify destination pages for crawling or scraping" | The assistant asking Civicsmith to capture a page it found that way. Its answers are fine, and a member may open the links | Use the team's engine for a Gemini key |
| **Perplexity's search service** | "Customer shall not submit Personal Data" to it | Searching for an official by name | A different contract |
| **Linkup** | Pages it leads to may be used "for the sole purpose of text and data mining", and kept only "as long as is necessary" for that | Keeping such a page as evidence | A different contract |
| **SearXNG** (a program the team runs) | It has no index. It sends automated searches to Google and others | The same as the first row: the team would be the one doing it | Nothing |
| **DuckDuckGo** | We found no service that gives programs its results | There is nothing to connect to | DuckDuckGo offering one |
| **Startpage** | We found no such service. Its terms couldn't be opened here | The same, as far as we know | Reading its terms |

## What we recommend

- An AI with its own search uses it, as you ruled. A Gemini key is the exception, for the reason above.
- Any other AI uses Cloudflare's web search by default, with Exa's index and not Ceramic's. An administrator can change it, and a member can choose their own.
- Google opens in the member's own browser whenever the member does the searching.

*Cost:* an administrator must first add credit in Cloudflare; until then an AI with no search can't search. The service is in beta, so it may change. Exa trains its AI on searches, and asks in its privacy policy that no personal information be typed into them, which searches about officials can't avoid.

## The trial

On 23 December we ran 20 searches an Oakland team would really make, each in two wordings, through Cloudflare. What counts as finding the record was written down first: usually the official document itself. Readers who weren't told which engine gave which list scored them. Exa's results:

| | Plain question | Keywords |
|---|---|---|
| Record in the first 3 results | 14 of 20 | **20 of 20** |
| Record in the first 10 | **20 of 20** | **20 of 20** |
| Useful results, out of 10 | 8.8 | 9.0 |
| Results on another city or subject | 0 | 0.1 |
| Results from official sources | 4.5 | 7.5 |

**Limits.** One region, 20 subjects, one day. The readers judged from titles, addresses and extracts, not by opening each page. Of the 20 pages Exa ranked as the record for keyword searches, we could open 4 from here to check; a fifth, on the sewer agreement, has since been taken down. The rest couldn't be checked from here. The scoring was by Claude models. The searches and scores are in `survey/search-engines/trial/`; the results themselves were not kept. Ceramic was tried too. Its terms forbid publishing test results without its consent, so they aren't here.

### Against Google

The same 20 keyword searches were then run on Google at your request, typed one at a time by a session in a visible browser. One reader scored Google's and Exa's lists together without being told which was which. Google shows 6 to 9 ordinary results on its first page; Exa's lists were cut to 9 to match.

| | Google | Exa |
|---|---|---|
| Record is the first result | 12 of 20 | **19 of 20** |
| Record in the first 3 | 16 of 20 | **20 of 20** |
| Record anywhere on the first page | 18 of 20 | **20 of 20** |
| Results that help | 77% | 92% |
| Results from official sources | 60% | 79% |

The two Google missed were the auditor's report on police overtime and the city's agreement to sell its share of the Coliseum. Its AI summary, which wasn't scored, named or linked the record on 16 of the 20, the overtime report among them. Google's page was read by eye, and it leaned toward local results as the searches went on.

**Bing** couldn't be tried: it asked for a challenge that proves a person is searching, and we stopped there.

## A useful addition

Google sells a search of up to 50 chosen sites, such as the city's, the county's and its agendas. The first 10,000 searches a month are free, then $4 per 1,000, on a Google Cloud account. We haven't read its terms on use by another company's AI.

## Where the evidence is

Every quotation with its address, and what could not be read, is in `survey/search-engines/`: `ai-search.md` for the AI providers, `apis.md` and `platforms.md` for the engines, `requirements.md` for what Civicsmith needs.
