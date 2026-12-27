# br-3b-1: stopped at the token limit; a fresh worker goes on, on claude/br-3b (all pushed)
Merged in: origin/main (1026, 1033), br-1a at 258e20853, br-1b at e71825770, sm-b6-effects at ec538cd9b. canon.sh here runs `canon` in the worktree.

## Built (packages/slice/norm-answers/src; compiles with the contract; NOTHING RUN, NO TEST, read by nobody else)
- `values`, `state`, `once` (stands in for jobs 1 and 2), `tables` (all of them), `declare` (the package; no ops yet), `spelling` (pairs, merged events, corrected offices).
- `counts.ts`: the one rule for whom an answer counts, `toldOf`, `tellsWords`. No other file asks openToAll, wholeRestriction, thingsSeen or tellsOfSource, but `then.ts` (below).
- `act.ts`: the act's days for the outcome. `then.ts`: `normTold`, `normThen`, `actDay`, copied from slice/determinations' norms.ts, which 3b-3 takes out there; `isSeen` in it still asks `thingsSeen` itself: move that into counts.ts.
- `list.ts`: `listOf` (by words, citation, bodies by `linesConcerning` part_of), `standsThen` (RuleStands).
- `found.ts`: the search by units and joined, `answers_found`. `laid.ts`: slots, `pieceRead`, `passageLaid`, `lookLaid`.
- The contract is still `declare const`: bind each item to src/ as tools/template does.

## Not built, in this order
1. `unread.ts`, `removed.ts`, `noted.ts`, `outcome.ts` (AnswerGiven whole, `workOut`; overridden -> NotStated).
2. `reading.ts`, `laying.ts`, `asking.ts` with their ops in `declare.ts`, `start.ts`, `rebuild.ts`. In `lay`, TooMany counts only what counts here and stands, so it tells no count of what is hidden.
3. `statement.ts`, `consumer.ts`, `feed.ts`, `expunging.ts`.
4. `edge/words` (OutcomeKind, NotReadCode with br-1a's coming `words_unknown`, NotStated with `other_body`: "record what this office is part of", LeftOutWhy, refusals), `app/plane`.
5. `CLAUDE.md` with the canon:keys markers, then `canon package-keys packages/slice/norm-answers` (entry `twrmqr` exists: item 1010); turbo.json, test/, scripts and devDependencies as in tools/template; the tests of the task and of the paper's §8; `pnpm check` once.

## The fresh reading of cef9b7fa9 and 211bf2da9
Read whole; nothing found that had to be mended in sight, `counts.ts`'s rule or an expunging, so there is no commit of its own for it. Weighed and left: an unread document expunged before anything was laid gives no hold, so the same contract laid afterwards gives an outcome that it didn't while the unread one was there; and a re-scan of what was left (other bytes, no address) ends a hold. Both are weaknesses of "an expunging never gives an outcome": the next reader or the coordinator should say whether they stand.

## Weak points in what is built: judge each before going on
- "Had from the body itself" (`hadFrom`): a system that the place's profile names and that isn't marked `republishes`. A third party's mirror without that mark passes as the body's own, which could give a FALSE outcome. No provider says whose a system is.
- `standsThen`: each other law of a list reads `not_recorded` always, since nothing finds a held law by its words. An exception that stands in another law never holds, nor is shown not to. Never wrong, but it must be built.
- `forceOn`: where another version or an override rests on a document that doesn't count here, the version is read alone; an override that DOES count beneath a hidden one is then missed. Use `overridesAt`.
- `forceTold`: `overridden` reads as in force, and `overriding` says by what.
- `uncounted`: an adoption's document counts by `cites` alone; the event or act it was made by, by `events`. Incorporating relations' own documents aren't asked.
- `eventDocuments`, `answerCounts` find ids by prefix INFO alone: a document that is an observation (OBS) isn't asked about. `idsIn` finds an id only where it is a string's beginning.
- `lookLaid`: a calendar begins by the first day it lists, not 1 January, so two years' calendars never join and most silences come to not known (`record_incomplete`). A safe way to tell that a calendar is of a whole year is owed.
- A line `part_of` with no end stated reads undetermined (`validAt`), so by the contract's words ("one whose days don't tell is not taken") a department recorded as part of its city with no end finds no list: `other_body`, with no way out but to state an end. For br-1b and the coordinator.
- Words from `standsIn` stand with the whole unit's extent, since no extent has offsets in a text: a checker compares by searching the unit again.
- `LaidShown.brought` (whose case brought a document) has no source found yet in slice/import.
- `unitsHeld` of intake/text says it is for the text index alone: its comment needs this package named, or another read.
- br-1a's third round (terms with `words`, `wholeSentences`, `gave[].sentences`) isn't pushed yet: `lookLaid` and `passageLaid` take it in.

## The paper (52647db1f, a commit of its own, read by nobody else)
Item 763 (e): a harm may be revised to zero, and to nothing else, where the norm reads followed or asked_nothing. v2vz12: "no breach" is refused on undetermined too. The two kinds of cure stand in one rule of §3.3; the second is the discussion session's decision while Bob is away, not his word, asked of him in qxq2d4wdk. For it `CureShown.by` and `linkCure` change (3b-3, 3b-4).
br-4: `RuleStated.none` in slice/case-facts needs `other_body` and `other_citation`.
