# What a web search engine must meet for Civicsmith

**Superseded in part, 22 December 2026.** Verdicts here that count a limit on *storing* results against an engine no longer stand: Civicsmith keeps no results. So do those that read such a limit as covering the address of a page Civicsmith visits itself; no words read say that. Microsoft's "links for crawling or scraping" limit is about AI summaries, not search results. The quotations stand. The verdicts are in `../../SEARCH-ENGINES.md`.

Read 22 December 2026 from the canon, harvest map §6, the slice contracts and `packages/` on this checkout. No engine is evaluated here.
MUST = decided. SHOULD = follows from something decided. OPEN = nothing decides it. "Reading" marks my own inference.
"BOB" in old rulings (K-numbers) is the name of a session, not Bob; such a ruling is marked "session's".

## 1. Who searches, and when

Only one thing in Civicsmith is designed to search the open web: **the assistant, inside a run a member starts** (`searchWeb` in `packages/slice/assistant/contract.ts`: "Admitted to the assistant alone, in a run whose part has the use `web`"). No search tool is named in code; the slot is `WebSearch | null`, and with none the op answers `search_absent`.

| Use | Uses a web search engine? | Source |
|---|---|---|
| Assistant's run, member present or waiting | **Yes** | `sepgak`, `rf0e22`, `ak1b6b` (the open internet is the fourth level of search) |
| Assistant's run using the AI's own search | Yes, but not Civicsmith's engine | `e0k0v5`, item 373 |
| Member searching the web directly in Civicsmith, no AI | **Not designed.** `q9gr7k` (open use case): "finding outside sources happens only inside the assistant's run". Item 373 lets a member choose a tool "for their searches", which implies it may come | `q9gr7k`, `e0k0v5` |
| Member searching in their own browser | Outside Civicsmith; not logged | `x2ecqv` |
| Sweep (unattended) | **No, as designed.** It reads named listing pages and follows one hop; "a set of listing pages and what to bring in from them" | `zk64f4`, `vvbs2x`, `jzd4tr`, operations.md 20-21 |
| Watch, named request (unattended) | No. A known address is fetched | `c7fqcp`, `7fvqxm`, operations.md |
| Standing question ("Keep asking this") | Apparently not: its scheduled search runs with no AI, and web search is admitted to the assistant alone. Its AI reading of what is new "only reads"; whether that part may use `web` is not stated (`PART_USES` is declared without values) | `bk8xbg`, `s7qamn`, assistant.md lines 18-20 |
| A member's subscription doing unattended work | Allowed, off until that member switches it on. Whether that work may search the web is not stated | `jhjpfs` |
| Trying whether a source exists | No separate use. It is a search in a run, or a fetch of a known address; the result feeds "never looked / nothing found" | `arfq6z`, `5bp3ng` |

**Consequence.** Question `qgk9875ts` (options A and C) and item 373 speak of "unattended searches". On what is designed today there are none, or almost none. Unattended *fetching* is common; unattended *searching* is not. An unattended web search would be a new thing to decide, and could never be for a person (`008bcy`).

**Volume.** Nothing states an expected number of web searches. Runs are bounded, `web` ("searches and pages of the open web") being one bound (`weerrh`, `packages/fleet/agent/contract.ts`), but `PART_BOUNDS` holds no figures yet. Stated figures nearby: a level 1 team is about 15 to 25 members working at once and $5 to about $25 a month in all (`jcqtwv`, provisional estimates); a sweep is up to 100 fetches a run, daily at most (operations.md 20-21), which are fetches and not searches.

**My estimate, not a decision.** Searches a month = active members x web-using runs per member per week x 4.3 x searches per run. Every input is a guess.

| Team | Members | Runs/member/week | Searches/run | Per month |
|---|---|---|---|---|
| Small | 3 | 2 | 8 | 3 x 2 x 4.3 x 8 = **about 200** |
| Medium | 10 | 4 | 10 | 10 x 4 x 4.3 x 10 = **about 1,700** |
| Heavy | 25 | 8 | 15 | 25 x 8 x 4.3 x 15 = **about 13,000** |

If unattended web search were added, 10 saved searches run daily add 10 x 30 = 300 a month. Use is bursty: one run may ask several in a minute.

## 2. Requirements

### Permission and conduct
| # | Requirement | Mark | Basis |
|---|---|---|---|
| 1 | Google is the default; an administrator can change it; a member can choose their own; an AI with its own search uses that, and the member is told which engine was used. **So several engines sit behind one slot** | MUST | `e0k0v5`; Bob, item 373: "Goggle is the default search tool, however an administrator can change that default and a member can select their preference. However an AI that uses a specific search engine will ignore the Civicsmith choice." |
| 2 | The engine's terms permit use by a program | SHOULD; Bob's answer pending (`qgk9875ts`) | "We use a private service only on an account we legitimately hold" (`17yxhn`, approved by Bob). A private platform "is never collected from automatically against its terms" (`dn5xhj`; items 287-290). Whether a search engine is such a platform is the open question. *Other side:* binding terms "restrict nothing" (`n9zdvd`, Bob, 27 October 2026), but that is about AI providers |
| 3 | The terms permit use with nobody present | OPEN | Needed only if unattended web search is ever wanted (section 1) |
| 4 | A search is the member's own act: no fabricated identification, no fake account; the system or the assistant is the member's tool | MUST | `dn5xhj`, `m3nvka`; Bob, item 287: "these acts behave and present as the actions of the user, including the user agent and the regularity of http requests" |
| 5 | Refusal, block, CAPTCHA or limit: said to the member, another tool offered, never worked around | MUST | `e0k0v5`, `4bcd76`. So the engine should refuse recognizably (error code, not empty or altered results): SHOULD |
| 6 | Paced per host, no faster than a person's own pace | MUST for a results page; whether it applies to a keyed service is not stated | `padczr`, `9xhdps` |

### Results
| # | Requirement | Mark | Basis |
|---|---|---|---|
| 7 | Each result gives its destination address **word for word, as a separate field**; not a tracking redirect, a shortened link or a citation in generated prose | MUST | Bob, item 170: "requiring the address to appear verbatim in a search result or page the system fetched during the run, not one the assistant composed". `e0k0v5`: not found "where it stands only in the AI's own words". The redirect point is my reading |
| 8 | Address, title and words per result | MUST (contract) | `WebResult = { address, title, says }` |
| 9 | For an AI's own search: it hands over its result addresses, or what it names can't be captured | MUST (session's reading) | Item 373 (d) |
| 10 | Results may be passed to a third-party AI, whichever provider the team or member connected | SHOULD, very strong | Results exist to be read by the assistant (`sepgak`), which runs on many providers (`mcrxm7`, item 313). An engine whose terms bar this cannot serve the only designed use |
| 11 | Results may be stored at least for a run's life | SHOULD, strong | The contract keeps the answer "whole as what it gave"; a capture request is checked against it (`rf0e22`); runs are resumed |
| 12 | The fact of a search (when, engine, run, outcome) may be kept indefinitely | SHOULD, very strong | A run's searches are rows of the log (`arfq6z`); rows are never updated or deleted (`5d3t3q`). A term requiring the record of a search to be deleted would conflict |
| 13 | That a search was made, and with what outcome, may be **published** in a case | SHOULD | `fzgj82`, `8wzbyj` (a case states "what was searched and with what outcome") |
| 14 | Full results or snippets kept long term, or shown to teammates | OPEN | The log is "never a transcript" (`d7c9f2`) and evidence is the captured page, never the result (`sepgak`; Bob, K1880), so long storage of snippets seems unnecessary. Teammates may see a run's searches where they may see why it was made (`dwbk5b`) |
| 15 | No dependence on snippets as evidence | MUST | `sepgak`; Bob, K1880 (6 October 2026): "when it comes to actually harvesting for the record, the researcher delegates the capture to the civicsmith substrate" |

### Privacy
| # | Requirement | Mark | Basis |
|---|---|---|---|
| 16 | The engine necessarily receives the words, which "can tell what the member works on"; it should receive **words alone** (no member name, project or case) | MUST for what is sent (contract); decided by a session | `WebSearch`: "asked for words alone"; assistant.md 21 |
| 17 | What the engine logs, for how long, under whose law, who else receives it, whether it trains on it, is **stated** and can be shown | SHOULD | By analogy with the seven suggested privacy checks (`x28xse`), which formally bind AIs only. Bob, item 357 (e): "The team chooses the privacy checks that it requires... Neither Civicsmith, its developer, nor any AI... can require specific privacy checks, they can only suggest them." So privacy ranks and informs; **it doesn't exclude an engine** |
| 18 | Little kept about who searched (subpoena risk) | OPEN | Civicsmith's own side is decided: members' own searches aren't logged (`x2ecqv`), there is no central record (`e27gck`), and a court's reach may be told to members (`6skcb0`). Nothing addresses an engine's logs |
| 19 | Civicsmith's makers never see the searches | SHOULD | `e27gck`: evidence "never passes through a server Civicsmith's makers run". Weighs against one shared Civicsmith account or relay |
| 20 | Nothing confidential leaves inside the words | OPEN, a gap | The verbatim guard (`rf0e22`) covers addresses. I found no rule on search *words* composed after the assistant read confidential material |
| 21 | No search explores a person unless a member tied them to the question | MUST (our side, not the engine's) | `02pqdd`, `qgp0q3`, `008bcy`; op refuses `person_not_tied` |

### Key, cost, set-up
| # | Requirement | Mark | Basis |
|---|---|---|---|
| 22 | No key, account or bill for the default | Session's reading, for Bob to overturn | Item 373 (a): "with no account, key or bill. A service that needs a key can be one of the choices" |
| 23 | No outside vendor key is ever **required** | MUST for legal sources; SHOULD by extension | `x05tda`; K1449 (session's). Keyed services are "off by default" (`7zxj55`) |
| 24 | Who holds the key and pays | OPEN | Bob was offered each team's own key, or one service paid by Civicsmith (`FOR-BOB-contract-assistant.md`), and took neither (item 373). Precedent elsewhere is the team's own key (`7m4571`, `mwdx5d`) |
| 25 | No setup by member or administrator to reach public sources | MUST for sources; SHOULD for search | `0k1v7p`: members "may not be technical" |
| 26 | If a key is needed: self-service sign-up, one pasted key, guided; no sales contract | SHOULD | `6j100t` ("always guided") and `0k1v7p`, by analogy |
| 27 | Cost small against a level 1 copy at $5 to about $25 a month; Civicsmith already requires a card for Cloudflare | SHOULD; no ceiling is decided | `jcqtwv`, `3wfedb` |
| 28 | A spending cap, and use attributable per member | SHOULD | By analogy with AI accounts (`59mdhw`, `jghyy1`) |
| 29 | Secrets by reference: the key is held by a secrets manager or keyholder and added at the call; never in the record, logs or main program | MUST for AI tokens; SHOULD for a search key | `mwzw51`, `t0cxsk`, `p762cz`; Bob, item 361 (a): "Any act of passing a secret to a legitimate authority is by reference, not by value." So a key sent in a header is easier than one in the address |

### Technical fit
| # | Requirement | Mark | Basis |
|---|---|---|---|
| 30 | Callable over HTTPS from the team's own Cloudflare account: a Worker, or its container, which also leaves from Cloudflare's network | MUST | `e27gck`, `8ce4ar`, `xy09dq`, item 341. A results page must also answer requests from Cloudflare addresses. Item 373: "Not tried" for Google |
| 31 | No server for the team to run outside Cloudflare | SHOULD | `8ce4ar`, `0k1v7p`. Rules against a self-hosted search server elsewhere |
| 32 | Replaceable; no engine essential | SHOULD | `0htgeb`, `0cew7f`; follows from 1 |

### Coverage and quality
| # | Requirement | Mark | Basis |
|---|---|---|---|
| 33 | Finds local government sites, agendas and minutes, budgets, contracts, policies, and PDFs | SHOULD | These are the records the product captures (`found/readers-civic` `xbvcy6`, `r41vrc`). No quality bar is set anywhere |
| 34 | Finds local news | SHOULD | Named in `q9gr7k` (open): "city data, legal databases, other teams, news" |
| 35 | Court dockets and campaign finance | Lower | These have their own route, public registers (`3gq50j`, `6w0wxd`; Bob, DEC-406). The engine need only find the register |
| 36 | Any jurisdiction, not just the United States | SHOULD | `sqnf2v` ("No jurisdiction in the product's code"), `0k1v7p`. Which countries come first: OPEN |
| 37 | Operators `site:`, `filetype:`, exact phrase, date range | OPEN | Nothing mentions them. Useful, since the op takes words alone and would pass them through in the text; date filters given only as separate parameters would need a contract change |
| 38 | Freshness | OPEN | No figure. Known sources are watched directly, so the engine matters for discovery rather than for alerts (reading) |
| 39 | Languages | OPEN | Civicsmith serves teams in many languages (`76zm73`, `vzafjt`), but nothing speaks of web search in them |
| 40 | Says when it found nothing, apart from failing | SHOULD | `5bp3ng`; contract: "`null` where it does not answer" against an empty list |

## 3. What would rule an engine out by itself

1. It gives answers in prose without result addresses (`e0k0v5`, `rf0e22`; Bob, item 170). It could inform, but nothing it found could be captured.
2. Working it requires disguise, a fabricated identity, or getting around blocks (`dn5xhj`, `4bcd76`, `q9qeww`). **Reading:** this also touches services that sell another engine's results by getting past its blocks. The canon forbids Civicsmith doing so; nothing says whether buying the result counts. OPEN, for Bob.
3. It cannot be called from the team's Cloudflare account (`e27gck`, `8ce4ar`).
4. Its terms bar passing results to an AI, since the assistant is the only searcher designed (from `sepgak`; strong inference, not a ruling).
5. For **unattended** use only: a paid account of the team's. "A background process using a paid account of the team's is rejected" (`7zxj55`; from K1449, session's, about outside data sources). Whether a paid search key falls under it is not stated.
6. As the **default** only: one that needs a key, if item 373 (a), a session's reading, stands.

Not grounds for exclusion by Civicsmith: weak privacy terms alone (item 357 (e)).

## 4. Inconsistencies found
- `docs/engineering/slices/contracts/agent.md` (11), "No tool of a provider's own is ever offered, web search included", is ended for search by item 373 but still stands in the file.
- `packages/slice/assistant/contract.ts` gives `WebSearch` as words in and results out: no engine name, no member's choice, no refusal apart from `null`. `e0k0v5` needs all three.
- `rrsk3k` says a sweep "names a query"; `zk64f4` defines that query as listing pages. This is the likely origin of "unattended search".

## 5. Open points only Bob could settle
1. `qgk9875ts`: does Google stay the default although its terms bar programs?
2. Should anything search the web with nobody present? Nothing designed does.
3. If a key is needed: team's, member's or Civicsmith's, and what monthly cost is acceptable?
4. May Civicsmith use a service that resells another engine's results without that engine's permission?
5. How much should an engine's logs (subpoena risk) weigh against result quality?
6. May search words be composed from confidential material the assistant has read?
7. Should a member without an AI be able to search the web in Civicsmith (`q9gr7k`)?
8. Which countries and languages must be served first?
