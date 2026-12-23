# The engines that search the web, their settings, and the assistant's contract by items 382 and 383: report

23 December 2026, branch `claude/s-search`. All three parts are done, but for one row in `fleet/keyholder` without which Brave can't be set up (below). `slice/assistant` and `fleet/agent` still have no code, so no search runs end to end yet. No live call was made.

## First: Cloudflare's log of searches
**The logging of what is sent and returned can't be turned off for one `websearch()` call.** The method takes a gateway, the words, an engine, a number of results and a key's alias, and nothing on logging (Cloudflare's page and its published types agree). **It can be turned off on the gateway the search passes** (`collect_logs: false`). A search paid by credit is still logged then: "The log entry includes metadata and billing details, but not the request and response bodies" (`developers.cloudflare.com/ai-gateway/observability/logging/`). So searches get a gateway of their own, set as `SEARCH_GATEWAY` says. *Two limits:* our code can't read the setting back, so whoever installs a copy must set it; and nobody has yet looked at such a log to confirm it.

## The engines' home
A new package, `slice/web-search` (canon `rygkds`, fold `csjz60qxa`, `fold-web-search.json`). By `SURVEY.md`'s five reasons it is the fifth, **size**: the assistant is at the limit without it, and `intake/fetch`, the other candidate, is at it. The other four don't apply. It also keeps every engine's name out of the assistant. *Against:* one more contract.

## What was done
1. **Contracts.** `slice/assistant` asks `slice/web-search` for each search; its slot for engines and its three settings ops are gone. `72p2gr`: `replyRuns` starts a run for options within a member's act of recording a reply. By item 383, which reached `main` while this was under way, the log keeps that a search was made and never its words. The notes and the older reports are corrected by `ARCH7-SEARCH.md` 1 to 5.
2. **Engines, with code.** Exa through the team's Cloudflare account, always by name. Brave through the keyholder: this package names a connection and never sees the key. Refusals: `search_no_credit`, `engine_unready`, `search_refused`, `search_unreached`, each with when to ask again where known and the other engines that are ready. A 400 is asked once more. `ownBrowserSearch` gives the Google address for a member's own browser.
3. **Settings, with code.** `searchSettings`, `setTeamSearch` (an administrator), `chooseSearch` (a member), and `beginSearchKey`, `finishSearchKey`, `removeSearchKey` (an administrator). Each engine carries what it keeps of a search, with its own words, for the screen.

## Tests
33 cases in `slice/web-search`, all new and passing; 26 of them run in workerd. None kept or dropped: the old code searched no web engine. Both services are stand-ins written from their pages and the trial. `slice/assistant` and `fleet/agent` have type tests only: 6 checks dropped with the items they were of (cases in `slice/web-search` now show four of them), 6 added. All three packages type-check, and Biome is clean on them.

## Contract changes (no other package uses any of these items)
| Item | Why |
|---|---|
| assistant: `WebEngine`, `WebEngines`, `EngineReached`, `WebResult`, `EngineId`, `SearchRefused`, `EngineUnready`, `SearchAbsent`, `EngineUnknown`, `SearchSettings`, `searchSettings`, `setTeamSearch`, `chooseSearch` gone; `AssistantStart.search` is a handle | they are `slice/web-search`'s |
| assistant: `searchWeb` codes; `SearchCame` gains `no_credit`; `SearchedBy.engine` of an AI's is text | item 382 (7) |
| assistant: `WebSearched.words` and `.look`; `RunOwn.wordsLeft` and `left` in `expungeFromAssistant` gone; `ASSISTANT_LIMITS.search` in words | item 383: no words in the log, so none to expunge there, and every search has its look |
| assistant: `replyRuns`, new, typed by `slice/plans`' `ReplyRuns` (a new dependency) | `72p2gr` |
| agent: words of `Adapter.search` | an AI whose provider bars visiting what its search finds is listed as having none |

## Notices
- **Taken, assistant:** `n61kng3gh`, `nmj39amjx`; already met: `n2nwh86ja`, `nbqr0zz59`, `nm81bke4j`, `ns7q2yn5n`, `ntzj7yz7n`, `nyj8nqce6`, `nz4rs2ywh`, `n425ac35b`.
- **Taken, agent:** `nwg8hv7th`; `nt3ptc8vd` (nothing to change).
- **Left to `claude/s-ai-accounts3`:** `n7zs5pg99`, `n4y4t14gh`. Closing the others is for the merge.

## Owed by others (in `OWED.md`)
- **`fleet/keyholder`:** a row for Brave. Until then the settings show it as `not_set_up`. The row: `id` `brave-search`; `ways` `["entered"]`; credential header `x-subscription-token`, no prefix; one route, `web-search`, `POST https://api.search.brave.com/res/v1/web/search`; answer headers `content-type`, `x-ratelimit-reset`; `signIn` `null`. Its contract and `rkzt3a` speak of AI accounts alone, so their words need a line.
- **`slice/ai-accounts`:** a use the account's owner switches on for runs that a reply starts.
- **The installation:** the gateway above, and its name given to `startWebSearch`.
- **`slice/looks`, and it blocks every search of the assistant's:** a look that a run searched the open web, whose subject has no words (its notice `n9aedn38v`, on `arfq6z`), with no two such looks at one subject.

## Decisions, each with its tradeoff
- *A search is at most 20 words and 200 characters, and no question.* The trial's longest keywords were under half of either. *Against:* an AI that writes a sentence is refused and tries again. That the words don't repeat the member's is told to the AI, not checked.
- *An engine with no credit is still asked each time,* since credit is added without our hearing of it. *Against:* a wasted request.
- *Any 400 is asked once more,* not only the one the trial met, since no page documents its wording. *Against:* a request truly malformed is sent twice.
- *Brave's spelling correction is off,* so that what is searched is what is recorded. *Against:* a misspelled name finds less.
- *Only the administrator who began giving a key can finish it.* *Against:* a colleague must begin again. No password is asked, unlike for an AI account; that may be wanted.
- *A removed key leaves the choice of its engine standing,* and searches say it isn't set up. *Against:* they fail until somebody chooses.
- *A search's words go with what the run was asked,* not at the run's end as its results do, so that a member can still put the search on the record. *Against:* the team's account holds them up to a day.
- *An engine is waited for 30 seconds.* Chosen, not measured.

## Not verified
- What `websearch()` does on a refusal: the trial's 402 and 400 are as `SEARCH-382.md` reports them. If the binding throws instead of answering, no credit would read as "not reached".
- Brave's code for a wrong key is on its page; which status it comes with isn't, so the code decides.
- "Queries never shared or trained on" (Brave) is from the survey of 22 December; the other quotations were read again on 23 December.

## Questions
None for Bob: `qy34gepym` is answered (item 383).
