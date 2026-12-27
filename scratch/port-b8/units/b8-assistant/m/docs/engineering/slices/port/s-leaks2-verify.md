# The second round against leaks: verification

Blind, against the canon, the contracts and harvest map §6 items 360 and 367 (f), at `49985320`. Four probes run in workerd over the packages' own test worlds; the packages' tests were not run. `biome check` on the changed folders finds nothing.

## Defects

**V1. An event put off or canceled is passed over where its old day lies outside the window, and `everyDutyMet` then says yes.**
- Where: `packages/substrate/obligations/src/occurrences.ts:269-277` (`triggersOf`), with `:213` and `:237` (`inWindow(event.when, …)`), and `:821-841` (`allMet`).
- What: the occurrences with no date are read through `eventsConcerning(…, { undated: true })`, which answers only events that hold no when. One put off or canceled still holds its old day, so it is found only if that day falls in the window asked. The old day still decides what is answered.
- Evidence: a communication of 2026-02-03, put off and then canceled. `occurrencesOf` from 1 to 31 March answers only the event with no date in `undated`; from 1 to 28 February it answers both. Then a duty met for one event, with a second event put off from 2026-05-03, asked as of 2026-03-09: `everyDutyMet` answers `allMet: true`. Add an event with no date, which stands the same way, and it answers `false`. The transitions' consumer reads by the same window.
- Breaks: the contract's `Occurrences` ("which may lie in the window or not … None is passed over") and `everyDutyMet`; `0sqc31`; `8ghvb1`. `usesOfPower` in the same package does it rightly.

**V2. `cut` names a person whom only a line the caller may not see reached.**
- Where: `packages/substrate/organisations/src/checks.ts:555-568` (`cutsFor`), `:621-630` (`cutFor`); recorded at `:674` (`reach`), `:593-610` (`factsAt`) and `:685-691` (`joinOf`).
- What: a cut is kept with whose facts were read, and not with how the check came to read them. `cutFor` asks only whether the caller sees over 500 of that entity's facts. An entity read as the second end of a hop, or as a join's start, was read because of a line, which may be hidden.
- Evidence: a check from `holds` to `belongs_to`, one hop. Xan has 501 public `belongs_to` lines and holds nothing. Bo's `cut` is `[]`. Ann relates Pat, who holds an office, to Xan on a restricted document, which Bo can't see (`linesOf` answers him none). Bo's `cut` then names Xan.
- Breaks: `m3nb22` (a hidden row must leave an outsider's answers unchanged), `8vc2p7`, `p80hn5`, and `CheckCut`'s own promise.

**V3. A late stage's event that was put off or canceled still counts by its old day.**
- Where: `packages/substrate/time/src/lateness.ts:137-160` (`laterOf`, `on: heldOn(state, view)`), used at `:182-197` (`bears`). Only the event presupposed is asked its status.
- Evidence: a meeting of 2026-02-01 and its publication event of 2026-02-10, both placed. The measure answers `against`, that is on time. With the publication put off, and then canceled, it still answers `against`.
- `packages/substrate/time/src/progressions.ts:447-449` likewise orders a present stage by the held day of an event put off or canceled, on either side (read, not probed).
- Breaks: `0sqc31` ("A canceled event of any kind dates nothing"), and `dateGiven`'s contract ("Every package that dates something by an event asks this"): its own package doesn't. The fault is older than this change, which claims the rule closed.

**V4. After a purge of the whole store, a derivation can be given a position already given.**
- Where: `packages/substrate/ties/src/derive.ts:189-194`; the same in `packages/substrate/entities/src/resolve.ts:158-161`.
- What: the position is the greater of the clock and one past the last row held. The purge removes the last row, so nothing remembers positions that ran ahead of the clock, or a clock that has since stepped back.
- Evidence: three derivations in one millisecond, a purge, one millisecond, one derivation. The kept place is `…252`, the new position `…251`, and `derivationsMade(kept)` answers nothing, for good. The test at `packages/substrate/ties/test/workers/derive.cases.ts:863` advances the clock by a second first.
- Breaks: ties' contract, `contract.ts:518` ("a derivation made since stands after every position given before"); entities' `ResolutionFeedPosition` ("Positions only increase"). `kernel/record` keeps its last position in a row no purge clears.

## Gaps

**V5. In a copy put back, provenance's lists answer "none" though they hold receipts, and the contract doesn't say so.**
- Where: `packages/kernel/provenance/src/receipts.ts:285-286` and `:353-362`; `contract.ts:528-541`, `:789-800`, `:818-827`.
- What: the key of positions is never exported, and is made only by the scope's first write. Until then `receiptsAt`, `awaitingDetermination` and `undeterminedRaised` answer empty lists, exactly as where nothing is held. Only a comment in `src/` and the port report tell of it. A place kept from before is then read under a new key, as an arbitrary order, so a consumer that kept one would most likely read nothing more. (Read in the code, not probed.)
- Breaks: `8ghvb1` and `xh1y8s`. Either the key is made when it is first needed, or the contract states the answer and the reader's place.

**V6. `cut` is not of the last completed run.**
- Where: `packages/substrate/organisations/src/checks.ts:807-812` against `contract.ts:1605`.
- What: a pass runs over several firings and writes its cuts as it goes, and `cutsFor` reads every row. While a pass is under way, cuts of the unfinished run are answered as of the last completed one. The counts beside them are held apart (`found`, `facts`) for that reason. (Read, not probed.)
- Breaks: `CheckCut`'s contract.

**V7. The scorer's reading of an older set has no test.**
- Where: `packages/dist/ai-scorer/src/score.ts:109`, `:133`, `:139-142`.
- What: the branch that takes older results without holding them to their stated figures runs in no test. The gate's functions take a stand-in list, and `scored` does not. A mistake would show only at the next version of the gate, when it decides which results join.
- Breaks: `2nzkzj`: a promise of `scoreAgain` and `scoreWaiting`, for `eesct0`, which nothing proves.

## Standard

**V8. The list of authority's readers is wrong.** `packages/kernel/authority/CLAUDE.md:26`: it says "six that ask no caller" and now names seven; a comma is missing between `activeProjectReader` (…) and `ownMatterReader`.

**V9. Two comments read badly.** `packages/found/ai-gate/src/set.ts:10-11`: "a version changed the scoring alone may name the ones before it" lacks "that". Some 30 comment lines run past the 120 characters the files keep, among them `packages/dist/ai-list/contract.ts:170` (171), `packages/substrate/obligations/contract.ts:843` (176), `packages/kernel/record/src/words.ts:35` (154), `packages/kernel/instance/contract.ts:2` (146). The formatter doesn't wrap comments (`vg78jc`).

## Looked at and found sound
- A team's name: the list, its reader and the keeper's acts. No name leaves without a check of that very name on that result; the keeper can't check; a name taken off can't be checked again; a list already served with a name is made anew at the next upkeep.
- Positions in the record and provenance: opaque, keyed apart for each package, unmoved by hidden rows, with no row skipped or repeated.
- `arisingIn`, `placeInStage` and `StageReading.over`; the stake's reader and watcher; the default bar; the two grounds in the published scope; half a surrogate pair; `GUD` ids, the earlier form still read.
- `dateGiven` in norms, judgments, money, organisations' lines and analysis.
