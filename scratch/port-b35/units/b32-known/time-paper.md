# substrate/time: four open flaws, drawn for the landing of item 1400
Read in /home/user/sm-b32-known; nothing was run. Paths are under packages/. The contract has 95,464 bytes on the branch's head, before the builder's own lines; the limit is 100,000.

**In short.**
| | Weight | Recommended | Code | Contract |
|---|---|---|---|---|
| 1. nd1payden, `eventWithdrawn` | 5 once a screen joins | **mend now**, in time; one line in determinations after 1399 | 40 | comment, +330 bytes |
| 2. nw5v4k0g4, `sequence` | 4, and the assistant reads it today | **mend now** | 20 | comment, +260 bytes; no type |
| 3. ntp0jstd3, `splitEvent` | 2, nobody reaches it | **not now** | 5, if ever | a new refusal, if ever |
| 4. ngmcxzp3d, `eventIdsSeen` | first part met; second 3, nobody reaches it | **not now**; the first part is closed | 0 | 0 |

## 1. nd1payden: what was withdrawn, or gone, reads as another event once joined
**So today.** Bo withdrew all he saw of A, and a hidden paper holds it still. Ann joins A into B, of which Bo sees a paper.
- `eventWithdrawn(A)` asks whether the call sees anything of the event that *stands* (src/handle.ts; `withdrawnOf` in the builder's put-right.ts). He does, by B's papers, so it answers nothing.
- `eventOf(A)` answers B.
- `aliases` names A beside B to him (A is among `ownIdsOf`), and `eventPutRight` of B tells him who joined the two, when and why: `joiningOf` counts A's papers as seen, though they were withdrawn before.
- After 1400 it is worse in one way: where he knows B only by a paper added after the joining, `own[0]` is A, and **B is named A** to him everywhere.

**Who reads it.** The page of a determination of A (`actShown`): "withdrawn" before, then the act as B with B's actors and day, and its norms told again. An owner's published edition that states it: `determinationSight`'s `mayTell` is false before and true after, and `toldBefore` has a day before and none after. Where A's papers were removed for good: "gone", then B.

**The mend: to such a call A is an event apart.** One question in src/ids-seen.ts, `apartOf(state, ctx, event)`. For each event absorbed (the outermost first): its own attestations, with those of all joined into it, that the call saw once. Where there is one at least, and each was withdrawn or gone **before the joining** and isn't back, that side is apart for the call. It is asked only where an event was joined, so the everyday read costs nothing.

| Place | What changes | Lines |
|---|---|---|
| `apartOf` | new; by `ownerOf` of the attestation, `withdrawn_at`, `wentBefore` and the joining's time | 18 |
| `idsSeenBy` | asked for an id apart: that side alone, as if never joined. Asked for any other: without that side's ids. By this `ownIdsOf`, `aliases`, `knownBy`, `knownAs` and the keys of obligations come right with no change of their own | 6 |
| `eventFor` and `seenStanding` | an id apart is `event_unknown`, as it was before the joining | 4 |
| `withdrawnOf` and `eventPutRightRun` | an id apart goes by `thenOf`, over that side's rows alone, since a later withdrawal of B's would move `at` past the joining | 6 |
| the row reader (src/start.ts:83) | an id apart is seen by its own side's papers, withdrawn ones counted as there | 3 |
| `joiningOf`, `sawAny` | what was withdrawn or gone before the joining doesn't count as seen "as they were joined" | 3 |

**Held to the door.** *In:* Bo sends A. `eventOf(A)` is refused, so A stays A, and each package is asked of A. *Out:* a package that answers `eventWithdrawn(A)[0].event` gives A, which `knownAs(A)` leaves. B goes out as B, never as A. So the door needs no line of its own. If he brings A back, he sees a paper of both, and is told of the joining as anybody who does.

**What is read then:**
| | Withdrawn by Bo | Removed for good |
|---|---|---|
| Page of a determination of A | as before the joining: "withdrawn", named A, no actors (`eventTold`, `isWithdrawnFor`), by time's mend alone | still B, till `seesEvent` (determinations eyes.ts:59) also asks `this.sees(event)`, the id kept: **1 line, (P), waits for 1399** |
| Owner's published edition | as before: `mayTell` false by `isWithdrawnFor`; `toldBefore` has its day | the same 1 line: `seesAct` is then false, as before the joining |
| What success-records, case-checks and breach-effects keep by A | they turn A into B with the whole record's sight and then ask by B; those that ask `eventWithdrawn(A)` come right, a "gone" one doesn't | the same kind of line, to be looked for after 1399: a notice |

**Not mended: A is the one that is kept.** If Ann joins B into A, A's id is the one that stands, and packages speak of Bo's event B by it. The same id then means two things to him, and no read given "A" can tell which. So A's page shows him B. Weight 3; question 1.

**Contract.** At `eventWithdrawn`, added: "So it is too, by an id of it, once that event was joined into another that the call sees: to whoever saw nothing of it any more as the two were joined, it reads as it did then, and `eventOf` knows no event of that id." At `NotJoined`: "could see nothing of it" becomes "could see nothing of it as they were joined".

**Users opened:** none has to change, since no type does. Some 30 places call `eventWithdrawn`, nearly all as `read.ok ? … : eventWithdrawn(…)`, which is why `eventOf` has to refuse too.
**Old cases made untrue:** none found. withdrawn-joined.cases.ts has the other side hidden or withdrawn too, where nothing changes.
**New cases (some 60 lines,** in test/workers/apart.cases.ts): A withdrawn, then joined into B which Bo sees: `eventWithdrawn`, `eventOf`, `eventPutRight` of both, `aliases` and `knownAs` as before; the same where A's paper is expunged; A withdrawn *after* the joining stays as today; A brought back is told as joined.

## 2. nw5v4k0g4: an order by a day that no paper gives, or on which nothing took place
**So today.** `sequenceRun` (src/event-reads.ts:475) compares `a.value.when` and `b.value.when` as held. It asks neither `inText` nor `status` nor `putOff`. Read and untrue: "before, by their dates" of a meeting that was canceled, or of a day that its words were found not to give. Canon is plain on both: such a day "puts no documents in order" (s9p9w3), and "a canceled event of any kind dates nothing" (0sqc31).

**Mend: the order is undetermined there,** and no word is added beside it. The type stays, so nobody's made-up answers change and no code needs words. Why it is undetermined stands on each event already (`status`, `putOff`, `inText`).
- The day that orders: `null` where `isDayUnfound`, else `dateGiven(event)`. The body of `isDayUnfound` (src/handle.ts:208) goes to src/dated-facts.ts over `state`; the handle calls it. 12 lines.
- `sequenceRun` uses it for both. 2 lines.
- **`relateEventsNow` uses it too** (src/event-acts.ts:969, `seenWhen`). Else a member who would state the order is refused `order_settled`, "The dates already say which of the two came first", while `sequence` says that they don't. 4 lines.
- Where it can't be told whether the words give the day (`inText: null`) the dates order as today, as elsewhere.

**Falls out of it:** a `precedes` standing beside such dates now answers the order, as cited.

**Contract, at `Sequence`,** after "…(two that disagree answer undetermined)": "A day that the words cited were found not to give, unless another document gives it, orders nothing, nor does that of an event put off or canceled (`dateGiven`): the dates leave it undetermined then." At `OrderSettled` nothing.

**Users:** two.
| User | What changes |
|---|---|
| slice/breach-effects src/curing.ts:146 (P; not in the list of 1399) | a later act whose day wasn't found cures no breach any more by its date: `order_untold`. Right, and no line there. A cure that stands isn't ended by it: `followedNot` asks only whether the contrary is so |
| ui/subjects timeline.ts:95 | asks only of pairs whose days overlap: the page reads the same. Its `orderTold` guards itself already |
| the assistant (`event_sequence`) | its purpose says "or that the dates held do not settle it": true still |

**Old cases made untrue:** none found. reads.cases.ts:654, sight.cases.ts:272 and events.cases.ts:630 go by testimony or by events that are scheduled; the one paper's day in sight.cases (`hiddenEvent`) is to be looked at for `inText` before the run. breach-effects' cures go by testimony (support.ts:26).
**New (some 35 lines):** canceled, put off, a day not found, a day not found that another paper gives, and `precedes` accepted in each of the first three.
**Suites:** time; breach-effects by rule, as a behavior behind an unchanged item changes.

## 3. ntp0jstd3: the first paper split off loses a duty's match
**So today.** `splitEventRun` always gives the new id to what is split off. Of what stays, `idsSeenBy` counts acts only from when its next paper was added (`ownMoment`). So a match made by the first paper is under the old id, which nobody there may be told of, and the new id has none: the duty reads "Overdue".

**Smallest true mend:** refuse a split that names the event's earliest attestation, if the call sees it: the member splits off the others instead, and the id stays with what it was made for. 5 lines, and a new code `first_paper`, with its words.
*Weighed and set aside:* moving the others instead by itself (the answer's `kept` and `split` would change places, and papers hidden from the caller would go along untold); "until when" in `by` (it goes into every reader of `eventIdsSeen`: obligations, money, analysis, calendar).

**Not worth it now.** No screen splits an event and no assistant may (an authored act); none is planned. Nothing is saved by putting it in this landing: no code outside tests calls `splitEvent`, so no user would be opened twice. It would cost a code in edge/words [1399] and turn several old cases that split off the first paper (ids-added.cases.ts:48, team.cases.ts:240 for sure; parted, purge, resting, rebuilt and withdrawn-around to be read). **The notice stays, with one sentence added: due before any screen splits an event.**

## 4. ngmcxzp3d
**First part (the match lost after a split of two joined): met on main.** `isParting` (src/event-acts.ts:816) refuses all that the call sees of either side with `events_joined`, and leads to `partEvents`; joined-split.cases.ts holds it. What is left of it, the kept one's first paper split off though later ones stay, **is ntp0jstd3**: one mend, and this part falls away.

**Second part (limits kept after a purge): so, and not worth it now.** `keepLimits` runs as a paper is added and as two are joined (src/events.ts:317, pieces.ts:29), so a limit set later is unknown once the paper is purged. But no package calls `purge` of kernel/store: it is written there and named nowhere else in any src/. Every table of time is ready for a purge that nobody can start.
*The mend when it is due:* the step that purges keeps the limits first, in its own transaction, some 8 lines and a slot; not by the feed of the record, which would write at every change of a limit for a thing that never happens. The same step mends `limitsOnce` of obligations, which reads the same. **The notice stays, narrowed to this part.**

## Size and order
time: some 60 lines of code and 95 of cases, over src/ids-seen.ts, put-right.ts, pieces.ts, events.ts, event-reads.ts, event-acts.ts, handle.ts, dated-facts.ts and start.ts; the contract some 600 bytes. Flaw 1 changes the same functions as the builder's (`ownIdsOf`, `knownAs`, `withdrawnOf`), so **after them and in one hand**, together with the finding at the head of ends-read.md. Flaw 2 shares no function with it.

## For Arch
1. **A joining where the one kept is the one that was withdrawn for somebody** (flaw 1, "Not mended"): leave it? *Recommended: yes,* said in the ruling as a tradeoff, with a flaw notice. The other way, `mergeEvents` keeping the other id in that case, breaks its own word `keep`, and doesn't help where both sides were withdrawn for somebody.
2. **Flaws 3 and 4 left out of this landing?** *Recommended: yes,* as nobody can reach either, and no user is opened twice for it.
