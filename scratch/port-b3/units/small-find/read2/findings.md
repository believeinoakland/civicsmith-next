# Second blind read of claude/sm-b3-find (02ff9811a)

Written before pull request 946 or any earlier finding was opened.

## 1. The count of judgments of no conflict tells whom a kept text names (run)
`packages/slice/contradiction/src/reading.ts:243-256` (`listRun`: `judged += 1`, `noConflict[...] += 1`).
X (all kept) and Y name one office; X only in its kept text. A member judges the pair `unrelated` or `precision` by `proposeJudgment`, the way `PairMembersOnly` tells them to. The assistant asks `candidates({about: {document}})` of each document it sees. X: `noConflict {unrelated: 1}`, `none_asked_for`; Y: the same; any other: 0, `none_judged`.
Only `proposeJudgment` makes such a judgment, so a key joined the pair. `pairsToCompare` gives this caller every `opposite_roles` pair, with its `noConflict`, and gives none of X and Y. So `same_entity` joined them, and Y's entities are read openly (`facts`, find's `about`): X's kept text names one of them.
Broken: `5cajqx`, `m3nb22`; the contract of `pairsToCompare` ("nor any count of one") and of `AboutAsked`.
How sure: the counts were run in a throwaway case, removed since; the step from them to the key is read.
Mend: in `listRun`, pass over a judgment of no conflict (before `judged += 1`) whose joining the call may not be told, `one.joined !== null && !seesThrough(eyes, one.joined.through, [one.a, one.b])`. `pairsToCompare` gives no such pair, so nothing contradicts it. The `noConflict` that `pairsStanding` puts on an `opposite_roles` pair of the same two needs the same test.

## 2. A candidate the machine raised, with `joined: null`, tells the same (the answer run, the inference read)
`packages/slice/contradiction/src/candidate.ts:228-233` (`joiningSeen`), `reading.ts:122-126` (`raised` beside `joined`).
The assistant raised X against Y through an entity while X was open; X is then declared a kept standard. The assistant now reads `joined: null`, `raised.by: "machine"`, and `entities`: Y names HARBOR-7, X `not_read`, `membersOnly`. The machine raises nothing without a key, and an `opposite_roles` joining is still told by `pairsToCompare` with this candidate's id. Where it isn't there, the kept text names the entity Y names (or the question's leg has gone since). So the silence kept over every joining is undone by the op beside it.
Broken: `5cajqx`, `8vc2p7`; the reason given at `joiningSeen` itself.
Mend: hold a candidate over two passages whose entity may not be told as not there for that caller (`seesWhole`), as `pairsStanding` holds the pair; but one a member raised or acted on is then hidden too, unless only machine-raised, untouched ones are.

## 3. The machine's reason, written from the text before it was kept, is still told (run)
`reading.ts:118` (`raisedOf`), `candidate.ts:196` (`noConflictOf`), `reading.ts` `historyRun`, `recommendations.ts:35,60` (`respects[].reason`).
Same order of events as 2. The assistant, or an outside client, calls `readCandidate` and gets `raised.reason: "The standard says that the harbor office owes."` while `b.words` and `quoted` are `null`. The reasons of open recommendations and of a judgment of no conflict come the same way, and `candidateHistory` gives the raising's words. They are the machine's own sentence taken from the text, not what a member stated. Neither contract says that they stay.
Broken: `5cajqx`: what is taken from the words.
Mend: where the machine wrote the reason and a side's words are kept from the call, answer it `null`, and say so in `Raised`, `JudgedNoConflict` and `RecommendationShown`.

## 4. A request to judge made before the text was kept hands its pair over (read)
`packages/slice/contradiction-acts/src/judging.ts:120-134`, `declare.ts` `JUDGMENT_WORK`.
A member asks for `{key: "same_entity", a: X, b: Y}` while X is open. The member's route keeps the request; X is declared kept; the member then hands the request to the assistant. What is asked names the key and both documents. `pairsToJudge` answers `null`, but the key has told that the two name one entity, and Y's are open. `formedBy(..., true)` is asked only as the request is made. The contract says "so that no pair is asked for that is for members alone", which no longer holds.
Mend: ask for each pair without its key where the key is `same_entity`, or have the hand-over ask `formedBy(..., true)` again. The smallest is to say in the contract that a request made before is not taken back.

## 5. Each list and each batch of pairs reads the references of every document, for members too (read)
`reading.ts:246`: `joiningSeen` is worked out for every candidate before `isOf` looks at `about`, so `candidates` with `about: null` now calls `referencesIn` once for each distinct document of a candidate joined through an entity (and of any joined pair of passages), for a member as well. Before, none was read but on the page.
`raising.ts:52-67`: `pairsStanding` makes new `Eyes` for each 100 pairs, and for a member works out `concerned` twice for each document (`caller`, `anyone`), with `keptFrom(anyone)` made anew each time, though only `askForJudgments` uses `membersOnly`.
`sight.ts:202`: `mayTell` reads the references before it looks at `isInPart`, which alone settles it for every member and every open document.
Mend: ask `keptFrom` first in `mayTell` and `joiningSeen`, and read references only where something is kept; give `listRun`'s `through` only where `about` names a question or an entity.

## 6. A mark of keeping made between two pages of "find in this" can skip an open match (read, slight)
`packages/slice/find/src/find-in.ts:632-642` (`given` in `Begun`). The position holds how many matches of the batch were given. A batch gives the assistant `[k1, k2, o3, o4]`, three to a page; the first two are then kept. The next page makes `[o3, o4]`, drops three, and `o4` is on no page, with nothing said, since `notRead` is only told where the document begins. Lasts for one find alone.
Mend: go through a begun document again from its start where what is kept in it has changed, or keep what was given by its key.

## 7. A page of passages may be cut by units it doesn't show (read, slight, not of this change)
`packages/slice/find/src/passages-lane.ts`: `through += 1` counts a kept unit that met the words before `isKept` leaves it out, so whether a page is `bounded` turns on kept units. It takes some 2,000 matching units chosen to stand at the bound.
Mend: ask `isKept` before `through` and `characters` are counted.

## Walked and found clean
- `about` in every lane, its negation, `has:about`, `countValues`, the tally and the scope: one that holds a kept text is undetermined whatever it says; an entity named twice is told by its open mention alone, which must be established itself.
- Two documents of the same bytes: `keptFrom` answers for both. An unfilled slot: all kept, for every caller but a member and the scheduler.
- `pairsToCompare`: pairs, `unstated`, `toldApart`, `formed`, `truncated` count only what `pairsStanding` let through. `pairsToJudge` and `proposeJudgment` answer a kept pair as one that isn't formed.
- `judge_untested` is one answer whatever joined two passages in part kept.
- Facts kept as evidence come only from claims and conclusions, so hold no kept name.
- An amount without its print has its `~`, in the form that `substrate/money` writes.
- A member and the scheduler are told the same as before.

# After reading 946's description

- Its decision (4), "what joined two passages ... is never told", doesn't hold: findings 1 and 2 tell it by a count, and by `raised` beside `pairsToCompare`. "Counted for none" doesn't hold for judgments of no conflict in `candidates`. "No known fault" goes with them.
- Open point 1 (a request made before): "it names the pair and its key, and no words" is true, but the key is what `PairMembersOnly` is refused for ("the assistant, which would learn of that"). "No contract promises otherwise" is wrong: `askForJudgments` says "so that no pair is asked for that is for members alone". So finding 4 stands: mend it, or say it in that contract.
- Not named there at all: the machine's reasons written before the mark (3), and the reads (5).
- Open point 2 (an AI must have passed for hidden keys too) is what `JudgeUntested` states, and it is asked of open documents too, where nothing is kept. It fails no contract.
- Decisions (1), (2), (3), (5), (6) and (7), and the main tradeoff, hold by the contracts.
