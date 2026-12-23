# The engines that search the web, their settings, and the assistant's contract by items 382 and 383: report

23 December 2026, branch `claude/s-search`. All three parts are done, and Brave's row in `fleet/keyholder` was added at the landing (last section). `slice/assistant` and `fleet/agent` still have no code, so no search runs end to end yet. No live call was made.

## First: Cloudflare's log of searches
**The logging of what is sent and returned can't be turned off for one `websearch()` call.** The method takes a gateway, the words, an engine, a number of results and a key's alias, and nothing on logging (Cloudflare's page and its published types agree). **It can be turned off on the gateway the search passes** (`collect_logs: false`). A search paid by credit is still logged then: "The log entry includes metadata and billing details, but not the request and response bodies" (`developers.cloudflare.com/ai-gateway/observability/logging/`). So searches get a gateway of their own, set as `SEARCH_GATEWAY` says. *Two limits:* our code can't read the setting back, so whoever installs a copy must set it; and nobody has yet looked at such a log to confirm it.

## The engines' home
A new package, `slice/web-search` (canon `rygkds`, fold `csjz60qxa`, `fold-web-search.json`). By `SURVEY.md`'s five reasons it is the fifth, **size**: the assistant is at the limit without it, and `intake/fetch`, the other candidate, is at it. The other four don't apply. It also keeps every engine's name out of the assistant. *Against:* one more contract.

## What was done
1. **Contracts.** `slice/assistant` asks `slice/web-search` for each search; its slot for engines and its three settings ops are gone. `72p2gr`: `replyRuns` starts a run for options within a member's act of recording a reply. By item 383, which reached `main` while this was under way, the log keeps that a search was made and never its words. The notes and the older reports are corrected by `ARCH7-SEARCH.md` 1 to 5.
2. **Engines, with code.** Exa through the team's Cloudflare account, always by name. Brave through the keyholder: this package names a connection and never sees the key. Refusals: `search_no_credit`, `engine_unready`, `search_refused`, `search_unreached`, each with when to ask again where known and the other engines that are ready. The 400 an account's first request meets is asked once more. `ownBrowserSearch` gives the Google address for a member's own browser.
3. **Settings, with code.** `searchSettings`, `setTeamSearch` (an administrator), `chooseSearch` (a member), and `beginSearchKey`, `finishSearchKey`, `removeSearchKey` (an administrator). Each engine carries what it keeps of a search, with its own words, for the screen.

## Tests
45 cases in `slice/web-search`, all new and passing; 38 of them run in workerd. None kept or dropped: the old code searched no web engine. Both services are stand-ins written from their pages and the trial. `slice/assistant` and `fleet/agent` have type tests only: 6 checks dropped with the items they were of (cases in `slice/web-search` now show four of them), 6 added. All three packages type-check, and Biome is clean on them.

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
- **`fleet/keyholder`:** a row for Brave, **done at the landing**. The row: `id` `brave-search`; `ways` `["entered"]`; credential header `x-subscription-token`, no prefix; one route, `web-search`, `POST https://api.search.brave.com/res/v1/web/search`; answer headers `content-type`, `x-ratelimit-reset`; `signIn` `null`. Its contract and `rkzt3a` now name it.
- **`slice/ai-accounts`:** a use the account's owner switches on for runs that a reply starts.
- **The installation:** the gateway above, and its name given to `startWebSearch`.
- **`slice/looks`, and it blocks every search of the assistant's:** a look that a run searched the open web, whose subject has no words (its notice `n9aedn38v`, on `arfq6z`), with no two such looks at one subject.

## Decisions, each with its tradeoff
- *A search is at most 20 words and 200 characters, and no question.* The trial's longest keywords were under half of either. *Against:* an AI that writes a sentence is refused and tries again. That the words aren't the member's own sentence is checked (V8 below).
- *An engine with no credit is still asked each time,* since credit is added without our hearing of it. *Against:* a wasted request.
- *Only the 400 that says "configure AI Gateway" is asked once more.* *Against:* no page documents that wording, so if Cloudflare changes it, an account's very first search fails and the member must ask again.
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
One, on V9 (below under Fixes), raised as `q7sc8b04e` on `e0k0v5` and answered C (item 394). Otherwise none for Bob: `qy34gepym` is answered (item 383).

## Fixes, after the blind verification (`s-search-verify.md`)
14 fixed, 0 rejected, 2 handed over (V9, now with Bob; V13, folded at the landing).

- **V1, fixed.** 403 with "Insufficient balance" is told as no credit; every other 403 stays a matter of set-up.
- **V2, fixed.** Each giving of a key has a number, kept with the key in use. What an engine says is kept only if the key asked with is still the one in use.
- **V3, fixed.** A begin takes the place of an earlier one only once the keyholder has answered it.
- **V4, fixed.** One 30 seconds covers the search and what is asked of the keyholder after it. The settings wait no longer than that for it either.
- **V5, fixed.** A `Retry-After` that can't be written as an instant is read as none.
- **V6, fixed.** A removal erases here only what was begun when it was asked; a key begun since keeps its row.
- **V7, fixed.** Nothing is sent once the term is over.
- **V8, fixed.** A question mark, or a full stop of a script that ends no abbreviation with one, is refused anywhere in the words. `searchWords` now takes what the member wrote and refuses their own sentence, and the assistant's contract says that `searchWeb` gives it that. The refusal is `words_not_keywords`, which `searchWeb` already declared.
- **V9, not fixed: Bob's,** `q7sc8b04e` (below).
- **V10, fixed.** Only the refusal an account's first request meets is asked again.
- **V11, fixed.** A new standing, `set_up_refused`. Such an engine isn't offered in place of another, but can still be chosen: it may have been mended in Cloudflare without our hearing, and only asking tells.
- **V12, fixed.** Code 2044 is told as `engine_unready`.
- **V13, real, and the canon's to change.** The code stands. The change to `y830vm` is folded (`cgctqp8qm`, `docs/canon-index/population/rulings/fold-web-search-key.json`).
- **V14, fixed.** Addresses are judged by `intake/fetch`'s `readPublicAddress`, so what is kept is what could be fetched.
- **V15, fixed.** A case for each promise listed.
- **V16, fixed.** The comments are wrapped at 120.

**Contract changes**
| Item | Why | Contracts that use it |
|---|---|---|
| web-search: `searchWords` takes `asked` | V8 | none by import; `slice/assistant`'s words for `searchWeb` name it |
| web-search: `EngineStanding` gains `set_up_refused` | V11 | none |
| web-search: words of `EngineUnready`, `WordsNotKeywords`, `searchFor` | V8, V10, V11, V14 | `slice/assistant` (both codes) |
| assistant: words of `searchWeb` | V8 | none |

`slice/web-search` now depends on `intake/fetch`, for that one pure function.

**Decisions**
- *A member's own words are refused as a whole sentence of 4 words or more, or as any 6 words together.* So a short name they typed can be searched for. *Against:* a longer name typed alone must be searched with another word beside it, and a question the AI rewords passes, unless it has a question mark.
- *An engine that isn't set up can be chosen after it once said so.* *Against:* the choice may fail at the next search, which then says why.

**Question for Bob (V9), raised as `q7sc8b04e` on `e0k0v5`:** may the assistant search the web with words it took from confidential material? A run that read a confidential document or a project limited to some members may put a name from it into a search. The engine sees it; Exa keeps it for good and trains on it. `rf0e22` bars visiting an address that only a confidential document holds, for a like reason, but no entry speaks of a search's words. Code can't tell reliably where a word came from, so the choices are:
- **A.** Once a run has read confidential material, it makes no search by itself: it names the search, and the member makes it or allows it. *Cost:* slower work on just those projects. Recommended, as the nearest to what he ruled on addresses (item 374).
- **B.** It searches, but is told never to use such words. *Cost:* nothing enforces it.
- **C.** It searches freely, and the screen says so. *Cost:* a name could reach an outside company.

**Answered C** (Bob, 23 December 2026, item 394): it searches freely, and the screen says so. The contract of `searchWeb` says nothing on this yet (`OWED.md`). An AI's own search raises the same question, and the answer holds for it.

## The landing (23 December 2026)

- **Brave's row in `fleet/keyholder`,** with a case that the key goes in the engine's own header and nowhere else, and that its limits are given on. The header and the address were read again on Brave's page. No live call was made.
- **`y830vm` and `rkzt3a` folded** (`cgctqp8qm`): an administrator chooses the team's engine and gives or removes its key; the keyholder holds that key.
- **Item 368** speaks of how members are credited in a case, not of money, so nothing here touches it.
- **Still owed by others:** the look with no words (`slice/looks`), which blocks every search of the assistant's; the use for runs that a reply starts (`slice/ai-accounts`); the gateway for searches (the installation).

## Text for harvest map §6

Recorded as item 388.

**Which package asks the engines that search the web, and how** (23 December 2026; `../engineering/slices/port/s-search-port.md`; decided by the session under Bob's delegation, items 208 and 243, to carry out items 382 and 383). (a) *A package of its own, `slice/web-search`, holds the engines, their settings and what each keeps of a search; the assistant names none.* *Tradeoff:* one more contract. (b) *Searches by Exa go through a gateway of their own with its logging off, set at the installation,* since logging can't be turned off for one search. *Tradeoff:* our code can't read that setting back, and nobody has yet looked at such a log. (c) *Brave's key is held by the keyholder, as a provider's row; an administrator gives and removes it* (`y830vm`, `rkzt3a`). *Tradeoff:* the keyholder now holds a key that is no AI account's. (d) *A search is at most 20 words and 200 characters, no question, and not the member's own sentence: neither a whole one of 4 words or more, nor any 6 of its words together.* *Tradeoff:* an AI that writes a sentence is refused and tries again, a longer name typed alone needs another word beside it, and a question the AI rewords passes. (e) *Only the refusal an account's first request meets is asked again, and an engine with no credit is still asked each time.* *Tradeoff:* the first rests on Cloudflare's wording, which no page documents, and the second can waste a request. (f) *An engine that said it isn't set up can still be chosen, and a removed key leaves the choice standing.* *Tradeoff:* searches fail, saying why, until it is mended or another is chosen. (g) *Only the administrator who began giving a key can finish, and no password is asked.* *Tradeoff:* a colleague must begin again, and a session left open could be used to give a key. (h) *Brave's spelling correction is off,* so that what is searched is what the assistant gave. *Tradeoff:* a misspelled name finds less. (i) *A search's words are held for as long as what the run was asked, a day at most, so that the member can put the search on the record.* *Tradeoff:* the team's Civicsmith holds them that long. (j) *An engine is waited for 30 seconds,* chosen and not measured. Open, with Bob: whether the assistant may search with words it read in confidential material (`q7sc8b04e`). Folded as `rygkds` (`csjz60qxa`, `fold-web-search.json`), and `y830vm` and `rkzt3a` reworded (`cgctqp8qm`, `fold-web-search-key.json`).
