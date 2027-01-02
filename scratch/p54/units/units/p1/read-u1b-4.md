# U1b, a fourth fresh reading (470eaf14b1, 49b9b20634, 0c628d4bef, a153f13fe9, 464763cea3, 9c322e539f; mended up to 78268855ef on claude/br-p1-u1, pushed)
**No test was run.** Types of breach-effects and success-records (src and tests), and biome on the four files changed, are clean. origin/main isn't merged in, so `canon package-keys --check` wasn't run.
SR, BE, DET, FF: slice/success-records, breach-effects, determinations, filing-facts. L: an event that bo lost (withdrawn, or its papers gone), held still by ann's hidden paper. O: one that all see. Then ann joins them.

## 1. Who learns what, from the contracts
Drawn before the account was opened. Not blind: the coordinator's prompt named the settled points, and the diffs and read-u1b.md, read-u1b-2.md were open before the table was finished.

| | O's id kept | L's id kept |
|---|---|---|
| `knownBy(bo, L)` | L's papers; by `as` O only what was kept since the joining | none |
| `eventWithdrawn(bo, L)` | what was withdrawn | only with `beside` |
| DET, a determination on L | withdrawn, or gone, as before | `unknown` (settled, nw8en5kxb) |
| DET, until when bo knew L | the last over its papers of the earliest of withdrawal, file, removal | not asked |
| DET, L itself joined earlier from two that bo knew | both ids are of the side that is apart; one's papers gone first counts from then | `unknown` |
| Case, L withdrawn for the project | in none, by `ActToCall` | in none, by `isOtherSince` |
| Case, L's papers gone | lost; never asked by O's id | goes by O (with the settled point) |
| A letter that L told to be the office's own, linked **before** the joining | `not_the_office` | told again (left, account §6.1) |
| The same, linked **after** it, by the hidden paper | **was shown to bo, with `not_the_office`: mended** | as ever |
| The same, once somebody reads it in the letter **anew**, on O, where bo sees it | **stayed `not_the_office` to bo: mended** | told |
| Of which day an owner is told that an act of a published edition was withdrawn, to one who sees L still | **could be a withdrawal on O: mended** | L's |
| A letter's day | undetermined | withheld |

## 2. Findings
| | Weight | What | Mended |
|---|---|---|---|
| 1 | 2 | BE `isUntold` (470eaf14b1) matched by documents alone. After the joining, a new reading of the same letter rests on the same document as the withdrawn one, so bo was told `not_the_office` of what he himself reads on O, and could link no such letter as a cure. Now what the call sees always tells it | 1fd8f96eb0 |
| 2 | 2 | BE `ownBy` answered the id that stands, and `linkCure` kept it. Of a cure linked after the joining, `isLinkedSince` and SR `cureGone` then asked about O, which nobody withdrew: bo was shown a cure that only who sees the hidden paper can have linked, and SR didn't leave it out as withdrawn. Now the id by which the telling attestation came is kept, so both go as before a joining | 1fd8f96eb0 |
| 3 | 3 | SR `actFor` gave the instant by the standing id. With O's id kept the project's own withdrawal of L isn't found there; one on O, or the last of all that the owner sees, was told instead. Now by what became of the act for the project, as `cureWithdrawnAt` already did | 78268855ef |
| 4 | 4, left | DET `knewUntil`: of a paper whose file gave way before the determination was made and that was not read anew, no instant is found, so the whole is `null`. Once another paper goes too, bo isn't told of a cure or harm that he was told of. He reads that something is withheld: untrue of nobody | no |
| 5 | 4, left | SR `isOtherSince`, L's id kept and L itself joined earlier from X, X's paper gone and only L's own withdrawn: a determination on X reads `counts`. Belongs to the settled point | no |
BE's contract: one sentence of `CureLinked` says now which id a document's is (39,550 bytes). It had changed in this unit already, so no further package is due by it. DET untouched (99,981).

**Read and found right:** 49b9b20634 (the three uses of `as`; `inOrder`; `tellsOfAct`), 0c628d4bef, 464763cea3, a153f13fe9. The merge 9c322e539f has an empty `--remerge-diff`. `dateSeen` by the id given is right and changes nothing today, as the account says.

## 3. The cases, by hand
**BE joined-own, the writer's doubt: settled. The whole record does find O.** `eventsConcerning` takes every participant whose row names a standing event and whose attestation is of it (time events.ts:989-992); a joining moves both rows to the event kept (event-acts.ts, `UPDATE ... SET event = keep`), no kind is asked for, and O's day lies in the window. So without 470eaf14b1 the case fails.
It is longer now: a cure linked after the joining (bo none, ann stands), then the letter read anew by ann (bo stands, for both breaches).

| Act | Refusals at (packages/substrate/time/src, if not said) | Passes, since |
|---|---|---|
| `addParticipant` | event-acts.ts:524-541 | a member; ann sees the event; the office is an entity held; `author` is a role; `vote` null; the attestation is one of that event, read back, and seen |
| `attest` | event-acts.ts:325-333; givenAttestation events.ts:245-300; sameAttestation 351-363 | keys `datedFact` and `passage` alone, either a passage or `null`; the fact and the paper are ann's to see. The new reading isn't the old one: a withdrawn one is no match |
| `withdrawEvent` | withdrawn.ts:46-55 | bo sees it by word or by the open paper; no source's row |
| `mergeEvents` | event-acts.ts:718-727 | ann sees both (L by the hidden paper), two ids, a reason |
| `supersede` | DET determining.ts:191-224, judging.ts:65-76 | bo isn't told that the one made since is of L, so `onNewest` lets him on; refused at the act, before anything that is stated. Ann: both are one event to her |
| `linkCure`, twice | BE curing.ts:77-95, 155-166 | read, its own, dated later; another breach, so no cure stands |

| Case | Each id | Each answer |
|---|---|---|
| SR withdrawn-joined 1 | from the ops before | as expected: bo by `{ withdrawn }`, ann as she sees L by her paper and what was withdrawn of it |
| SR withdrawn-joined 2 | the same | as expected: ann `event_withdrawn` by `isOtherSince` (L's testimony: no documents, one instant, on both sides); bo no rule, the answer isn't `null` |
| SR listed-joined | the same | bo by O 0: `eventKnownAs` has L as itself |
| DET lost-since 1 | the same | as expected; after the removal the second stays untold by the withdrawal's instant, which its row keeps |
| DET lost-since 2 | the same | `act_differs` before (two events) and after (`as`); ann may |
| BE joined-own | the same | as expected, the new part too |
| FF joined-letter | `PREP-2026-aaaaaaaaaaaaaaaa` and the question stand in `oneOfEach` | as expected: what was withdrawn is asked before the day (blanks.ts:278) |

**Not traced:** the refusals of the ops inside the shared helpers (`bring`, `concluded`, `published`, `judged` with `shows`, `opened`) — I read what they call and held the calls against older cases that make the same; `expungeDocument`'s refusals I took from the account; the judging of norms after judging.ts:125; how SR's case reads rows and papers of the first answer (`stands`), which is that of withdrawn.cases. Of SR for-cases.ts lines 180-720 were read.

## 4. Against the account (account-u1b-1418.md)
It holds, but for two things: §1 has the office's letter as mended, which was so only of one linked before the joining; and §6.3 (too wide a warning) stands as it says. No case for findings 3 to 5, nor for the cases that the account names as having none.

## 5. Left
1. Port B's point (nw8en5kxb), with it the letter of L where L's id is kept. Findings 4 and 5.
2. First runs, at the coordinator's word, by `pnpm -w once`: SR withdrawn-joined, listed-joined; DET lost-since; BE joined-own; FF joined-letter; and those owed before.
3. No notice was raised or closed.

## 6. Commits that nobody but me has read
1fd8f96eb0 (read it first) and 78268855ef. The five and the merge named at the head have now been read by two.
