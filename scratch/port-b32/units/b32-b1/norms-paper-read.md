# The blind reading of norms-paper.md (B1: `substrate/norms`, `norm-binding`, three comments)
Read at cd66d4802c with 1400's uncommitted work beside it, and 1399 at 6749078c30. Nothing was run or changed. My own list was made from the code and the three notices before I opened the paper. Paths are under packages/. **(P)**: Port's package. Where this page and the paper differ, this page governs.

**Verdict: READY TO BUILD with findings 1 to 6 taken in.** The split is right as drawn. The three mends are right in kind. One tells too much as drawn (1), one can be made smaller (3), and one comment would say something that the code doesn't do (5).

## Findings, each with its mend

**1. Weight 4. `undone` would name votes that had nothing to do with what was asked.**
The paper takes its events from `undoingsOf` (norms src/inforce.ts:806), which asks always with `{ path: null, asRule: true }`: every override of any portion, and what was done to any part. `inForceAt` asks with its own path and never `asRule`. Asked of the whole law, no override is read at all (`overridesSeen`, :757: `path === null && asRule !== true` gives none), and asked of section 5, one of section 9 isn't. So "in force" would come with a withdrawn vote that had reversed the override of another section, and the type says that it "may have left it open on that day whether the norm stood". That is untrue of the law.
*Mend:* the walk takes what was asked (`Asked`), version by version as `answersAt` does (:893: the path where the version holds it, else the whole). `takenBack` goes on passing `{ path: null, asRule: true }`.

**2. Weight 4. The rule by which a withdrawn vote is told has to be `isSign`'s own, not a second one like it.**
- *The day:* the paper takes `dayBand(was.when).earliest`. Every other day of an event here goes through `dateGiven` (src/state.ts:209), which gives none for a vote put off with no new day. By the raw `when`, a vote put off and then withdrawn is left out for days on which it did leave the law open. Use `dateGiven(was)`.
- *A chain:* "which events are asked" can't be listed apart from "what took them back". In `endTakenBack` (src/taken-back.ts:159) the last step asks of the version that a **standing** vote enacted. Where V1 took back a repeal and enacted N2, and V2 reversed V1 and is withdrawn, V2 is found only through V1.

*Mend, and smaller:* leave `undoingsOf` whole, and give `ofEvents` the reader as an argument. For `undone` the reader gives the standing ones, and beside them those of `eventsUndone`, each marked with its instant, `from` by `dateGiven`, `isCanceled` as now. What is told is each marked one of which `isSign(date, NONE)` is true. An `EventBefore` has no relation's id: use the event's id in its place (it is only compared and made a key). One walk, one judge; nothing can come apart.
*Known limit, weight 1, leave:* a withdrawn vote that had also enacted the next version is told too, since that version names an event that no longer reads. "May have" holds it.

**3. Weight 3, and smaller. Keep the limit's answer with the part, not in a column of `norm`.**
`detail_names.names` holds each part as JSON (src/tables.ts:146). The stored part of a target gets `inText: true | false | null`. Then:
- no step of a table, and no line in `NORMS_READINGS` (`detail_names` stands there already);
- a norm kept before has a part without it, and reads absent by itself: **no reading of `["target"]` by name** (the paper's step 4, last lines, falls away: the core doesn't learn the name of a layer's field);
- a part withheld, hidden by a file that gave way, or in a text kept inside the team, is skipped by the same test that withholds it (`normDetailSeen`), so the two can't differ;
- at an expunging, `without` (src/expunged.ts:272) spreads the part as it was: there `inText` is left out where `isGone`. One word. Without it the row keeps a statement about a paper that is gone.

*The comment of `targetInText` then says:* "`null` where that couldn't be told. Absent where the norm has no target or the call isn't told it, and of one declared before this was asked." **Does a norm kept before read truly? Yes, so:** whoever sees a target and no `targetInText` knows that it was never asked. As the paper words it (`null`, "as of one declared before") it is true only with the extra code.

**4. Weight 3. `norms` must hand `undone` on to other packages now, or its contract is opened again.**
The paper's answer to question 2 ("`law` can ask `eventsUndone` itself") would have `law` draw a list of its own of which events bear on a law, and that is just what the paper says must not come apart. And by B1's rule a change that is known goes in at the one opening.
*Who stays silent after the op is mended, for the assistant:* `readProvision` (law src/provision.ts:81, a tool in four of app/plane's sets); a duty's `sourceInForce` (obligation-forms contract.ts:331, by `readObligation` and `occurrencesOf`); `bindsAt` and `readNorm` of `norm-binding`, where the vote that had reversed an **adoption** is withdrawn (the rule's page tells that one: `eventsBehind`, ui/subjects src/standard.ts:150). On screens: the page of a duty (ui/subjects src/due-date.ts:272) asks the op and never `eventPutRight`, so "the page says it already" is true of a rule's page and of Matter (ui/matter src/rule.ts:125), and not of this one.
*Mend:* export the read that the op uses, some 400 bytes, beside `inForce`:
```ts
/** Answers what `InForceTold.undone` tells of the same asking, empty where there is none, for a package that hands on an
 *  in-force answer: `inForce` and the reads beside it don't tell it. Never kept, and never compared by. */
export const undoneOn: (norms: Norms, ctx: CallContext, ask: InForceAsk) => Outcome<InForceUndone, NormUnknown | PortionUnknown | DateMalformed>;
```
with `InForceUndone` the list's type, used by `InForceTold` too. Nobody but the op uses it in B1. It isn't an extra: three packages are known to need it, and the notice of question 2 names them.

**5. Weight 3. Two of the three comments are off.**
- *organisations, people:* "or where everybody who sees the line may see what the hold is on" never happens here. Both acts ask of the whole store (organisations src/expunge.ts:69, people src/expunge.ts:138), and by litigation-holds contract.ts:40 rows of no bundle are reached as `loose`, while only `named` or `kept` can be `covered`. Strike it in both: "it is refused only where the holds can't be read". The same holds of "where everybody who sees the line may see it" for the tombstone: not followed by me to the end; the builder reads what the store writes there for `loose`, and where in doubt says "with the hold recorded as the store judges". The day after the last hold is right (litigation-holds contract.ts:301).
- *obligation-forms:* the sentence is true (obligations src/occurrences.ts:948, :970), and is told already two paragraphs up, at `UndeterminedReason` and above it (contract.ts:407). Smaller: after "overdue too" put ", but where an event behind the source was withdrawn (`event_withdrawn`)". Some 75 bytes, not 235.

**6. Weight 2. What the assistant is told of `targetInText`.**
The notice says "nobody is told". The field alone isn't told: each op's purpose says what its marks mean (money and analysis src/model-uses.ts say it of `inText` and `countsUnfound`). One sentence goes into `norms_in` (norms), `read_policy`, the read of a standard, and `readNorm` in norm-binding src/model-uses.ts: "Where `targetInText` is false, the figure of its target wasn't found in the passage cited for it: say that it is its declarer's word." Code alone; `norm-binding`'s contract stays shut, and its suite is then due once.

**7. Weight 1, each a line.**
- `normEvents`: leave out "those its detail names". Nobody asks `knownBy` of one (obligations src/force.ts:218 to 330, analysis src/stated.ts:118 to 180: start, end, enactment, a relation's effect, an override's end). One event more asked of hides more, which is the notice's own flaw. The answer is a flat list, so the owed page says how B2 uses it: of the ids given, those which `eventKnownAs` answers as the event that the call reads.
- `InForceTold`'s words "counts no more" are true for the call alone, since a hidden paper may still attest the vote. Say "counts no more for the call".
- *bias* (P) doesn't ask the op: `inForceAt` in its src/evidence.ts:381 is a function of its own. No user of the op is Port's.
- The owed page names the 29 moved types one by one (`-> none: passed on from substrate/norm-forms`), as sm-b28-split.md did; `norms` * alone beside two "Must act" lines says two things.
- `canon package-keys` is run for `norms` too: the cites that left take keys with them.

## What was asked
**Is the split the smallest that gives room?** Nearly nothing smaller is cheaper, since no user changes a line either way. I counted the 29: 20,900 bytes without blank lines, closed over themselves, as the paper says. `Norm` and `InForceAnswer` need 20 of them; the other nine (`Comparator`, `Target`, `Withdrawal`, `KnownThrough`, `Force`, `ProvisionForce`, `HeldPortion`, `Relation`, `Override`) are the same sort of thing, and leaving them would make the rule for a new item unclear. With all that is added `norms` ends near 83,500. Agreed.
**Does it lose a promise?** No. Types alone, word for word, no act or read moves, and the head says whose behavior the comments tell. Two promises are told in a comment and kept in code that stays: `removed` and "a passage the call may not see is answered as if not held". The head's sentence covers both.
**Is every list of packages named?** Yes. I searched main, 1399 and this tree for `event-forms`, and the 16 files of its two commits: the paper has each. words' `namedBy` (test/contracts.ts:128) follows a type that is passed on, so codes of moved types keep their words through `TOLD_AS`. `InForceTold` writes no code itself, so it needs no entry. 1399 changes none of these lists for a new package.
**Who is told of a withdrawn vote, and does anybody learn of a hidden paper?** Who could see the vote, its link and the event that it reversed, as each was then, and who now sees only withdrawn papers of the vote: `undoneOf` (time src/put-right.ts:172) judges all of it, and `norms` reaches its events by `normRow`, `factSeen` and `relationSeen`. Nobody else gets a field, and its absence isn't told. **But it must be built after findings 3 and 4 of time-paper-read.md:** today `eachBefore` gives nothing once the call sees a paper of any event joined with the vote, so the word would vanish at a joining, and by that tell of it. `eventsUndone` resolves the id by the new "what an id stands for to a call", not by `standing`.
**What is said of a law, or a government, before and after?** Before: "undetermined", then "in force" with no word. After: "in force", and which vote counts no more, and since when. The answer itself never changes. Of a target: "the limit of 8 was missed" stays told as fact until B2.
**`eventsUndone` in time, or something there already?** Needed. `eventPutRight` is an op for members that waits; `eventWithdrawn` needs the vote's id, which `norms` hasn't; `eventsBefore` goes by an entity. Agreed as drawn, in the hand that holds put-right.ts. Nothing in time-paper-read.md overlaps it. It adds some 650 bytes to about 96,500.
**Must `InForceAnswer` itself tell it, since pages read that?** No. Agreed, for the paper's reason (determinations (P) strips `removed` by name, src/removed.ts:21, and would keep a new field as part of a judgment) and for a second one: an optional field that `inForce` doesn't fill reads as "none". So one clause goes into the comment of `inForce`: "what was withdrawn of a vote is told by `undoneOn` alone". The pages that show such an answer ask beside it, and the duty's page is owed (4).
**What can go smaller:** 3 (no table step, no reading by name), 2 (no parting of `undoingsOf`), 7 (`normEvents` without details), 5 (two comments shorter).

## The three questions for Arch: none stands
| | My answer |
|---|---|
| 1. `InForceAnswer` stays, the op tells it | **Yes, and it needn't be asked.** The op is norms' own answer to just those whom nz1gv0k33 names (a program, an export, the assistant). Technical, so the session's: a line in the ruling with its tradeoff, that packages above stay silent until each asks `undoneOn` |
| 2. `law` says nothing of it | **Yes, a notice, but another than drawn:** on `law`, `obligations` and `norm-binding` at once, and on ui/subjects' duty page; to be met by `undoneOn` (4). "Built with B3" is wrong: B3 opens none of these. B2 opens `obligations` and `ui/subjects`; `law` and `norm-binding` are Arch's to place. That placing is one line to Arch, no question |
| 3. Does nkxdyawpv close with B1? | **Open until B2.** Arch's order has settled it ("`substrate/analysis` takes the answer in with B2", and none closes on a promise). **The same goes for nqc1my2ee,** which the paper doesn't say: nothing is hidden less until `waysKnown` and `known` ask by `normEvents`. So of the three notices B1 closes nz1gv0k33 alone |

What does go to Arch is the fold: the entry for `substrate/norm-forms`.

## The paper's own decisions
| | |
|---|---|
| 29 types into `norm-forms`, passed on | agreed |
| The core asks for the limit, the layer marks the part | agreed: a validator answers at once. `acted` asks after the passages are settled, and again on a new version |
| A slot, not a field of `NormsStart`; no type of money's | agreed (`norms` doesn't stand on money) |
| `limitReader` from the amount's half of `foundOf` | agreed: one judge for all three |
| A column of `norm`, and `["target"]` read by name | **overruled** (3) |
| `undoingsOf` parted in two | **overruled** (2) |
| `normEvents`; `norm-binding` has met its half | agreed, without details (7). `factEvents` is that half |
| `removed` stays optional | agreed: determinations makes such answers |
| The three comments go in now | agreed: words alone, no suite |

**Not in it, and right to leave:** a target's metric and period are a member's words with a passage, and nobody holds them against it. s9p9w3 covers them by its letter, and the notice doesn't ask it. One line in the ruling under "not built". Also a **link** withdrawn alone ("reverses" recorded by mistake, the vote standing): the law reads in force again with no word, on its page as here. That is no part of this notice; one flaw notice, weight 2.

**New cases beside the paper's:** the whole law asked, and the withdrawn vote had reversed an override of one section: no field; asked of that section: told (1). A vote put off to no day and withdrawn: told for an earlier day (2). V2 withdrawn that had reversed V1 (2). A target declared before: the part without `inText`, absent (3). The purge leaves no `inText` in `detail_names` (3).
**Order:** the paper's, with time's mends 3 and 4 before `eventsUndone`.
**Size:** some 15 lines of code less than drawn, and some 12 more for `undoneOn` and the four sentences. `norms` near 83,500.

**Not followed:** what the store writes on a tombstone for a `loose` row (5); a made-up `Norm` or a whole-answer `deepEqual` in the tests of all 50 users, of which I looked at policies, standards and norms alone.
