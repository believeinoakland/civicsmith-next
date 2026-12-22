# Search engines for Civicsmith: what is available, and what fits

22 December 2026, for Bob. Prices and terms were read that day unless marked *reported*, which means known only from a search summary. No engine has been tried. Readings of contracts are the session's, not a lawyer's.

**What you need to do:** answer the question on `e0k0v5` in the viewer, and say whether you want the trial at the end.

## The short answer

1. **No engine does everything.** The free ones that need no key bar programs. Most that allow programs bar keeping results.
2. **Civicsmith's need is narrower than your ruling assumed.** Only the assistant is designed to search the web, inside work a member starts. Sweeps read named pages. So an engine is needed only where the member's AI has no search of its own.
3. **Recommended:** the AI's own search where it has one; otherwise a search service the team sets up; and Google in the member's own browser, where the member does the searching. Civicsmith doesn't fetch Google's results page by program.
4. **Which service to suggest should wait for a trial.** On paper it is Brave or Mojeek, with Kagi for a team that puts privacy first.

## What Civicsmith needs from an engine

- The real address of each result, word for word.
- Leave for a program to search, and to hand the results to whichever AI the member uses.
- Leave to keep the results while a piece of work runs, and to keep for good the fact that a search was made: when, with which engine, and with what outcome.
- An honest refusal when it won't answer.
- Few or no records of who searched for what, because records can be subpoenaed.
- Little to set up, at a cost that is small beside the $5 to $25 a month a team's copy is estimated to cost.

Civicsmith doesn't need to keep lists of results. The evidence is the page itself, which Civicsmith fetches from its publisher.

## The engines that could serve

Cost is per month at 1,700 searches, a guess for a middling team; nothing measured says how many searches a team makes.

| Service | Whose index | Cost | Keeping results | Passing them to an AI | What it logs | Quality tests |
|---|---|---|---|---|---|---|
| **Brave** | Its own | $3.50 (first $5 free each month; card) | Barred beyond "transient storage" | Sold for it; no clause names it | Up to 90 days | 77.9%, third of six *(reported)* |
| **Mojeek Business** | Its own | £5.10 (card) | **Allowed "indefinitely"** | **Allowed in words** | Up to 90 days; can be switched off | Little evidence, and weak |
| **Kagi** | Many sources combined | $20.40 | Barred beyond "transient caching" | **Allowed in words** | **7 days, not tied to the account**; some errors 90 days | Only its own claim |
| **Tavily** | Not one of its own alone; some searches go to outside providers | $5.60 (first 1,000 free, no card) | Not barred | Covered | No period stated; takes a "perpetual, and irrevocable license" over searches | 70.6%, last of six *(reported)* |
| **OpenAI's or Anthropic's own search** | Not stated by OpenAI; an unnamed third party for Anthropic | $17, plus the AI's own charge | No bar found | Serves its own AI only | About 30 days | None found |

The quality figures are AIMultiple's test of November 2026, on 120 general questions; the ranges overlap. **No test we found covers local government pages, agendas, city PDFs or local news.** That is the largest gap in this research.

Brave has the clearest search words: `site:`, `filetype:pdf` and language all work. We found no PDF setting at Tavily, and couldn't confirm one at Mojeek.

## The engines that don't fit, and why

- **Google's results page, fetched by a program.** Google's terms (30 July 2026) bar it, and also bar "providing services that encourage others to violate these terms". Two companies that sell scraped Google results say Google now sometimes gives programs normal-looking pages that list the wrong sites. They have an interest in saying so, but if it is true a search could fail without anyone noticing.
- **Google's service for developers.** Closed to new customers; ends 1 January 2027. The court's order in the search case licenses rival search engines, not groups like ours.
- **Google's search inside Gemini.** Its terms bar collecting the links for fetching, and showing results to anyone but the person who asked.
- **Cloudflare's web search** (new in October, in the team's own account, from $0.25 per 1,000). It looked like the best fit until its engine's terms were read. Ceramic's, changed on 15 December, limit results to real-time display and bar keeping "the association between queries and results". Its other two engines are Linkup and Exa, below. Worth asking Ceramic for consent: nothing else is as easy to set up.
- **Microsoft Web IQ** ($7 per 1,000). Bars using its links for crawling or scraping, and needs Microsoft's approval.
- **Exa and Linkup.** Exa bars copying what its service returns and trains on searches. Linkup limits what may be done with pages reached through it.
- **Companies that resell Google's results** (SerpApi, DataForSEO, Serper). They work, and bring Google's reach. But they scrape Google against its rules, and keep searches from 31 days (SerpApi) to 365 (DataForSEO). Google dropped its suit against SerpApi on 17 December, and may bring it again.
- **Search programs a team would run itself** (SearXNG). They scrape Google and others, so the breach becomes the team's.
- **DuckDuckGo and Startpage.** We found no way in for programs.

## Two useful additions, whichever you choose

- **Google's search of a chosen list of sites** (up to 50, such as the city's, the county's and its agendas). Free to 10,000 searches a month, then $4 per 1,000, on a Google Cloud account. Its terms on keeping results haven't been read.
- **Public-record collections** that allow programs: Legistar, GovInfo, CourtListener and DocumentCloud. All are free, within limits.

## What we would still have to accept

- **A team whose AI has no search must set up a service**: an account, a card and a key. Until then its assistant can't search by itself; it gives the member the words, and the member searches in their own browser.
- **Brave's and Kagi's words make no exception for a single address.** Once Civicsmith fetches a page, the address in its record comes from that fetch. We think that is outside what those clauses are for, but the words don't say so. One e-mail to each would settle it.
- **Every service keeps something.** Civicsmith sends the search words alone. The team's key still ties them to the team, except at Kagi, which says it doesn't store them against the account.

## The trial

Take 40 public documents that we know exist: Oakland and Alameda County agendas, contracts, budgets, audits, court filings and local news. Write for each the search a member would plausibly make, and count how often each service finds it in the first ten results. It needs no judgment about quality, and no comparison with Google. We keep the scores, not the results.

It needs accounts you would open with Brave, Mojeek, Kagi and Tavily, and with OpenAI, which you need for the AI trials anyway. The searches themselves should cost under $5 in all, before any minimum payment a service asks for.

## Where the evidence is

The requirements, every quotation with its address, and what could not be read are in `survey/search-engines/`: `requirements.md`, `apis.md` and `platforms.md`.
