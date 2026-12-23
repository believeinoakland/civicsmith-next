# Search engines for Civicsmith: what they cost, and what fits

22 December 2026, for Bob; second version, the same day. Prices and terms were read that day unless marked *reported*, which means known only from a search summary. No engine has been tried.

**What you need to do:** answer the question on `e0k0v5` in the viewer, and say whether you want the trial at the end.

## The short answer

1. **Members on a Claude plan pay nothing extra for search.** It is part of the plan. ChatGPT plans, used through Codex, have it too, and we found no separate charge.
2. **A separate engine matters only for an AI with no search of its own.** The main case is Cloudflare's built-in AI, which needs no account with any AI company.
3. **For those, Cloudflare's own web search is the easiest to set up.** It runs in the account the team already has. Its default index, Ceramic's, costs from a few cents to about $3.50 a month, and may be weak. Exa's, reached the same way, costs about $1.50 to $96.
4. **How well any of them finds local records is unknown.** No published test covers it.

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
| **Cloudflare web search** (Ceramic's index) | $0.05 | $0.45 | $3.40 | Prepaid credit in its own Cloudflare account; a card |
| Parallel, fast setting | $0 | $0 | $8 | Account, key, card |
| Brave | $0 | $3.50 | $60 | Account, key, card |
| Tavily | $0 | $5.60 | $96 | Account, key; a card only past 1,000 searches |
| Exa | $0 | $2 | $81 | Account, key |
| Mojeek Business (£3 per 1,000) | $0.80 | $6.50 | $50 | Account, key, card |
| Microsoft Web IQ | $1.40 | $12 | $91 | Paid Azure account; Microsoft's approval |
| Kagi | $2.40 | $20 | $156 | Account, key, prepaid balance |
| SerpApi (Google's results, resold) | $0 | $75 | $150 | Account, key, monthly plan |

These are for the whole team, after each engine's free monthly allowance.

**Reading the results costs more than searching.** A member on an API key also pays the AI to read what each search returns. We estimate 2,000 tokens a search, which at $4 a million is under a cent: roughly $2, $14 and $100 a month for the three teams, whichever engine is used. That assumes Civicsmith trims each result to a short extract. Ceramic can send 8,000 characters for each of 10 results, up to ten times as much to read. On a plan, reading is part of the plan.

## The test each engine was put to

Civicsmith sends the search words, hands the results to the member's AI, and throws the results away when the work is done. It then visits the page that was chosen and captures it from its publisher. It keeps a note that a search was made: the words, the engine, the time and the outcome.

An engine fails only where its own words forbid that, or where there is no way in. Limits on storing results don't count, because Civicsmith stores none. Where the words are silent, that isn't held against it. One engine's words do speak of addresses: Ceramic, behind Cloudflare's search, lets the address of a *kept* result be cited to the team's own members but not on public pages. Civicsmith keeps no results, so we don't count that against it.

## The engines that fit

| Engine | Strengths | Limits |
|---|---|---|
| **Cloudflare web search** | No new account; cheapest; runs beside the built-in AI | In beta since October. English pages only *(reported)*, 10 results a search, no date or PDF setting. **Matches exact words only:** its own guide says it "does not infer meaning, intent, or synonyms". No independent benchmark includes it; one small test had it well behind Exa *(reported)* |
| **Brave** | Own index. `site:` and `filetype:pdf` work, which suits agendas and contracts | Keeps searches up to 90 days |
| **Parallel** | First of six in one independent test *(reported)*, at its $5 setting | Keeps a perpetual license over searches; states no limit on how long it keeps them |
| **Exa** | Second in that test *(reported)*; also sold through Cloudflare, at about $1.50, $12.50 and $96 | Trains its AI on searches unless paid $1,000 a month |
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
- Any other AI uses Cloudflare's web search by default. Whether that means Ceramic's index or Exa's waits for the trial. An administrator can change it, and a member can choose their own.
- Google opens in the member's own browser whenever the member does the searching.

*Cost:* an administrator must first add credit in Cloudflare; until then an AI with no search can't search. The service is in beta, so it may change. Its results are untested on local records.

## The trial

Take 40 public documents we know exist: Oakland and Alameda County agendas, contracts, budgets, audits, court filings and local news. Write the search a member would plausibly make for each, and count how often each engine finds it in its first ten results.

Cloudflare's search can be tried first, in your own Cloudflare account, with both Ceramic and Exa, for about 30 cents. The others need accounts you would open; the searches themselves should cost under $2 in all, before any minimum payment.

## A useful addition

Google sells a search of up to 50 chosen sites, such as the city's, the county's and its agendas. The first 10,000 searches a month are free, then $4 per 1,000, on a Google Cloud account. We haven't read its terms on use by another company's AI.

## Where the evidence is

Every quotation with its address, and what could not be read, is in `survey/search-engines/`: `ai-search.md` for the AI providers, `apis.md` and `platforms.md` for the engines, `requirements.md` for what Civicsmith needs.
