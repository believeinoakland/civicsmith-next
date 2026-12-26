WAITS TO LAND: for claude/w12-project-stances on main, and for the notice nqhsfn0j5 on slice/web-search. The code is written, checked and pushed (claude/six-run-web); no pull request is open.

`six-run-web`: slice/run-web with its code, in app/plane and edge/words. Page: /home/user/six-run-web/docs/engineering/slices/port/owed/six-run-web.md

**Done.** contract.ts is the paper, bound to src/ with nothing left declared; the paper left splits/contracts/. Tables of states and of facts: the head of src/state.ts; as data once in STANDS and MAY (src/shown.ts), CAME and LOOK_OF (src/searches.ts). app/plane: startRunWeb, its package and readings, placesProposed at both levels. edge/words: 3 refusals, 8 facts, how a search came out; four codes of slice/web-search are now said through this package's op (test/read.ts). origin/main was merged in once, first.

**Checked.** `pnpm check` passed for slice/run-web (16 cases), app/plane, edge/words and slice/restore (answered from the cache). The first run of run-web and app/plane together failed in 4 cases, each by "Durable Object storage operation exceeded timeout", with the machine's load at 30; nothing was changed for it, and both passed when run again. slice/restore's list needed nothing: its world starts nothing this package rests on.

**Before landing**
1. nqhsfn0j5 (raised by me): slice/web-search has no item saying which engines stand ready. So `WebSearched.others` is empty for an AI's own search that was refused or failed, which the contract promises not to be. Once `enginesReady(search)` or its like stands, give it in `ownSearches` (src/searches.ts, `others: []`) where the search was refused or failed, and assert it in the case on searchBy. I did not touch slice/web-search, since the task names it not.
2. A blind check has not been made.

**Contract changes against the paper** (no package uses it yet; Must act: none)
- `ExpungingWith` gains `by`: a tombstone names the member, and kernel/store asks who.
- `WebUnreadable` is new in `readWebPage`: a PDF file or a picture was reached, and no code said so.
- Comments: `WebUnreached` also covers a page that came after the run ended; `AddressStands` says how an address made from the member's own (composed) or a confidential document's (in_confidence) reads; `ExpungingWith` says the hold is asked of the whole store.

**Changed outside the four packages named**
- tools/world/src/intake-fetch.ts: `mandatesOf`, so a test can say what a run directs. Unset, it answers null as before.
- Merging main left two keys written twice in edge/words (`moved`, `refusal.fact.act`); I kept w12's wording of each, and listed `moved` in test/read.ts. The lander of w12 meets the same two.

**Where I did otherwise than the page**
- The tests start over tools/world and tools/world-stances, not by hand over world-sources and world-capture: `thingsSeen` needs the whole question family, and nothing there rests on this package, so there is no circle.

**Notices taken:** none was open on slice/run-web. nc8yv90eh and nny38n1pz are met in part and stay for slice/assistant.

**Technical decisions, with their tradeoffs** (whole list on the page)
- Whether a source may be named is asked for the public. A document whose source only the team may know counts as confidential.
- A page is asked of its publisher alone, never of an archive. A page that is down isn't read.
- Pages are html, text, json and xml, 5 MB at most. Anything else is captured to be read.
- An AI's own answered search whose results are kept from us reads as "found". One that found nothing reads so too.
- A search asked for with no run under way throws, since the gate lets none through and the contract has no code for it.
- Looks name the class "assistant" as who looked, since `ownSearches` is told no caller.
- What a run sent is held by digest; tries are counted on the answer, so an expunging gives none back.

**For slice/assistant's writer:** hand on `by` and a whole-store hold answer; judge the ground first, since a refusal here throws; call showMembers, showDocument, sentByRun, tryAddress and ownSearches outside any open transaction.

**Questions for Bob:** none.
