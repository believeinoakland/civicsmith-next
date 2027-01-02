# The reader's word on `paper.md` (`npn2recxk` with `nb0k0387x`). It governs over the paper and over half B of `b18-votes/paper-read.md`.

31 December 2026, for Port B #19, by reading `/home/user/sm-b19-versions`. No test was run and no code changed; one script counted bytes (`read/size.py`). Paths under `packages/`. Not looked at: item 1304, since `claude/br-rule-apart` isn't pushed.
Words: **L** a law that imposes the standard; **Q** the project that may not see a paper; **uncounted** what `InForceAsk` leaves out; **NK** "not known".

## Verdict
**Ready to build on this branch, with W1 to W7. Not to merge before 1304 is on main** and has been held against section 5. The paper's frame stands: one change with B, `versionsBeside`, `mayEndBy`, `silent`. Followed as written it would make answers firm falsely in two ways (W1, W2), leave them firm by a hidden paper in three (W4, W5, W7), end an adoption by a mere doubt (W3), and leave one hidden paper showing (W6).

What I had before the paper: the same ways in by `revisionsOf`, `correctionsOf`, `overridesOn`, `laterVersions`, and by the relations of B. The paper lacks W1 and W4 to W7, and has W2 and W3 only in part.

---
## 1. Findings that weigh

**W1. A version that Q can read would be passed over, and L reads firm falsely.** Both callers put into the set the *id of a version whose text counts*, because only its first day is hidden: `slice/norm-answers/src/list.ts`, `uncountedOf` (`isLost([...documentsOf(state, next), ...start]) ? [next]`), and `slice/case-checks/src/bound.ts`, `restingElse` (`isUntold ? [next] : []`). Today that id says only "this version tells nothing of the vote". With 2.1 it says "this version isn't recorded". L is then "in force, not ended", and the leg says "binds", against row 5 and against Q's own papers.
*What must change:*
- A norm's id goes into `uncounted` for **its text's documents alone**, in both slices. In `uncountedOf` the `start` part goes, and `startDocuments` stays only for `timeDocuments`. In `restingElse` `isUntold` and `ofStart` go; the `link` part stays.
- What gives the day is named by itself, by `mayEndBy` (the event, or the document).
- `endTakenBack` (`substrate/norms/src/taken-back.ts:135`) takes `asked`, and `startedBy` gives `null` where the start's event or document is uncounted. Then `[undoing]` comes back without `next`, which is a sign, as today. Callers that hand it on: `isUndone` in `endingOf`. `undoingsOf`, `takenBack` and `turns` ask with nothing left out. No contract item changes for it.

**W2. Stepping over a hidden correction can turn a visible later version into a "correction", and L reads firm falsely.** `correctionsOf` (`norms/src/inforce.ts:450`) takes the next one where `corrects` is 1 **or** it isn't later. `corrects` speaks of the norm right before it. Take L (2010), H (2020, hidden, a later version, no correction) and C (visible, corrects H, 2020), all of one key. Stepping over H, C has `corrects` 1, is pushed as a correction of L, enters `among`, and so counts no more as a later version (`:502`). C says "no", L says "no": "binds", though Q's own papers show that C has begun.
*What must change:* once one was stepped over, `corrects` isn't asked. The next counts as a correction only where it counts, `instrument` is the same **and not `null`**, and `laterThan(next, the last one that counted) === "no"`, by days that count. Else the walk ends there, and C stays among the revisions, by its key. After C the walk goes on as today. The step reads the successor of the hidden one (`successorOf`), however many are hidden in a row.

**W3. `silent` has to reach `stillHolds` too, and the key of what is held.** The paper has `forceOn` alone test it.
- `norm-binding/src/adoption-ends.ts`, `stillHolds`: `without.has(act.norm) ? "not_known"`. An act that `boundOn` doubts would now be in `silent` alone; `force.says` would answer "gone", and the adoption would end for certain by a doubt. `boundOn`'s last lines (`doubted`, `mayBind`) catch a "benchmark" that comes of it, but the reason is lost and `bindsWithout` itself says what isn't so. It must test both sets.
- `isOther` in the same file goes on testing `without` alone: the letter by which another edition was adopted counts.
- `bindingRemoved` gets both sets together, as today, so what is told as gone doesn't change.
- `slice/norm-answers/src/recorded.ts`, `boundHeld`: `silent`, sorted, goes **into the key**, or one project's answer is found again for another.
- In `boundOn`, `without` holds `[...norms].filter((one) => !held.includes(one))`, which mixes two things. It becomes: norms whose documents don't count to `without`; those that count and are `isLeft`, and `doubted`, to `silent`.

**W4. An overriding norm's own first day still comes from a hidden paper.** `boundedAt` (`:350`) reads the norm's start and captures raw; the paper has only `startDays` take `asked`. A visible override whose norm begins at an event that only P's paper dates reads "not in force yet" by that day, so it displaces nothing and the leg says "binds". `slice/norm-answers` is safe (`standingOver` asks `aloneOn`), `slice/case-checks` isn't.
*What must change:* `boundedAt` reads start and captures by `asked`: an uncounted event is `undated`; an uncounted document leaves the start unstated; captures of which one document is uncounted are none. One helper serves `startDays` and `boundedAt`. An own start read so gives `eventUndated` or `boundNotStated: "start"`, never something firm.
B4 of the older reading then needs this care: in `aloneOn`, where `eventUndated` names an uncounted event, `endHere`'s answer is given **as it is, `null` included**; never `answer`.

**W5. `laterThan` reads the other version's stated end raw** (`:644`, its `end`). A visible version without a stated start, whose end only P's paper gives, reads "it ended before L began", so it is no later version, and L is firm by a hidden paper. `cameHere` in `norm-answers` already guards this. *What must change:* that end too is read by `asked`: an uncounted event gives no day, an uncounted document leaves it unstated.

**W6. What bears on a *correction* is named by nobody where it is a vote taken back.** `endedOf` (`:517`) holds L against each correction, and `endedAt` asks of each whether its enactment or its end was taken back. `takenBack(L)` doesn't give those, and neither does `reversals`. So a hidden letter on the correction's vote still makes L NK. *What must change:* `mayEndBy` names these for each norm that supersedes (2.2 below, c).

**W7. The set of versions is cut before `competingOf`, not after.** `competingOf` drops an entry held by its citation once another took its place. If a hidden norm did so and is left out afterward, both are gone, and L is firm by a hidden paper. In `revisionRows` and in the rows of `inForceOf` the uncounted ones go first, then `competingOf`.

---
## 2. What to build

### 2.1 `substrate/norms/src/inforce.ts`, `portions.ts`, `taken-back.ts`
1. `ofEnds` goes; `isLeftOut` is `uncounted?.has(id) === true` (B5). `alike` hands `uncounted` on, as now.
2. One helper for a start by `asked`, used by `startDays` and `boundedAt` (W4). `startDays` takes `asked` at every call: `laterVersions`, `startOfActing` (through `undatedMayHaveCome`), `revisionsOf`, `laterThan`, `correctionsOf`. `heldOver`, `turns`, `overrideTurns` and `inForceTurns` leave nothing out.
3. `laterThan` takes `asked`, for both starts and for the end (W5).
4. `revisionRows` takes `asked` and passes over an uncounted version, the successor too, before `competingOf` (W7). `laterVersions` likewise. `inForceOf` likewise, never the norm asked of.
5. `overridesSeen`: passed over where `uncounted` has the overriding norm or the override's own id. In `overridesOn`, an uncounted `until` event has no day.
6. `correctionsOf` as W2. `supersededBy` stops at an uncounted one.
7. `endTakenBack` as W1.
8. `versionsBeside`, in `src/reads.ts`: by the call's sight, nothing left out.

### 2.2 `substrate/norm-binding`: `mayEndBy`, in a file of its own
For each norm given, once: S is the norm and each that supersedes it, step after step (`normOf(...).supersededBy`). "Days of X" are X's start (event or document), its two captures' documents, and its stated end (event or document), each an entry by itself: an event with `documents: null`, a document with itself.
- a. For each of S: each temporal relation *to* it: its id, with the documents of its `cites` and those of the norm that makes it (`from`); its event; and the start of `from`, by which `undatedMayHaveCome` goes.
- b. For each of S: its stated end.
- c. For each of S but the norm itself: what `takenBack` gives: the relation with its documents, the event, and `next` and `link`, each with its text's documents (W6).
- d. For each of S: `versionsBeside`, each by its id with its text's documents (`normDocuments`), and its days.
- e. For each of S: every override (`overridesAt`, `path: null`): its id with the document of `cites`; the overriding norm with its text's documents, its days, and a. of it; its `until` event; and `versionsBeside` of the overriding norm, as in d.

**Not among them: the norm's own first day and its known-through records.** That is `notice-7.md`. Nothing is cut at a number. `mayEndBy` takes no filter: whoever asks filters by documents, every one of which must count.
Comment of the item: add "and what took back a vote behind one that supersedes it". `BindingTurnsOn`'s comment gets one sentence that points to it.
`bindsWithout` gets a last argument, `silent?: ReadonlySet<string>`: "norms that say nothing themselves, as one in `without`, but count for how others stood". `versionInForce` gets `without` alone as `uncounted`.

### 2.3 `slice/norm-answers` (Port's)
- `uncountedOf`: as now without the start (W1), and with each entry of `mayEndBy` for its norms that doesn't count: an event by `eventDocuments`, else by its documents. `mayEndBy` is held once per norm (`onceHeld`). **The filtered set isn't**: `held` keys are shared with the state narrowed by `mayGo`, and what may go would leak from one working into the other (`src/state.ts`, `narrowed`).
- `endHere` asks with `uncountedOf` alone, and its own list goes (B).
- `aloneOn`: B4 with the care of W4. `boundOn` and `boundHeld`: W3.
- `contract.ts:165-168`: the sentence "That nothing binds it isn't told where a law or a norm that may was out of force by such a paper alone." goes (B7, and what B7 would have left of it is mended here).

### 2.4 `slice/case-checks/src/bound.ts` (Port's)
`restingElse` takes the list of `mayEndBy` for the norms of all leads (`norm`, `laws`, the norm of each of `provisions`). `boundOver` asks for it **once**, before its two calls, which differ in `is` alone. Entries are filtered as in 2.3. `isUntold` and `ofStart` go.
`slice/determinations`: nothing.

---
## 3. Contracts: the room suffices, by the comments of the changed items alone
`substrate/norms/contract.ts`: 99,967 bytes now, limit 100,000. The paper also takes a canon line from `normHeld`, **which this unit doesn't change: that line stays.** It isn't needed. Counted by `read/size.py`, which has every text whole:

| Item (each is changed) | Bytes |
|---|---|
| `InForceAsk`, the new words of `uncounted` | +299 |
| `endOn`, its own list of what `uncounted` names goes | -224 |
| `VersionInForce`, its first sentences said shorter | -105 |
| `VersionInForce`, the lines `zpzwpr`, `4wr2yx` | -226 |
| `inForce`, the lines `pegwa2`, `zpzwpr` | -231 |
| `versionsBeside`, new | +427 |
| **Total** | **99,907** |

Each of the three keys still stands elsewhere in the contract (`zpzwpr` 2 more, `4wr2yx` 1, `pegwa2` 3). No sentence that promises something goes. Without the four canon lines it wouldn't fit (100,364). 93 bytes are left: `nxy87nzpv` frees its own by the same rule, and Port should know the figure.
Words of `InForceAsk`: "`uncounted` counts for nothing: of what took a vote back, as `isTakenBack` says; a relation by its own id, a later version or a correction by its norm's, and an override by either, is as not recorded; and an event, or the document that a day is cited to, gives no day, so what goes by it may have come on any, but for the document of a stated end, which is as none." The paper's wording promised nothing of W4 and W5.
`substrate/norm-binding`: 83,301, ample room.

---
## 4. The paper's table 3, held against the code
Rows 2, 3, 4, 7, 8, 10 to 13 and 16 to 19 stand. Corrected:
- **1 and 15, "Q today: NK".** A certain repeal is asked before any later version (`:501`), so L is "gone" today and not NK. The leg then says "undetermined", or **"benchmark"** where the office is recorded as outside. After the change it says "binds" there. So a firm answer may turn into the opposite firm one; 1304's sentence must stand beside it. In 15 the paper's "with one half alone NK still" is true of B alone; with this notice's half alone L is "gone".
- **5.** True only with W1 and W5.
- **6, "leg binds today"**: only where the later version begins **after the act**: past `currentThrough`, before that version's first day. If it has begun, the leg is NK today and after. New case 1 must take an act between the two days, or its first run fails.
- **9.** True only with W2, and only where C starts on L's day or earlier. If C corrected the first day to a later one, it counts as a later version: NK. Right so.
- **14.** Add: the overriding norm's own first day (W4). Same change: "binds" becomes NK.

**Rows 5, 6 and 14, where an answer gets less firm: agreed.** What only a hidden paper made firm was a statement about a government that Q's own papers don't carry. No answer gets firmer by it, and both sets of `boundOver` move alike.
**Row 19: right.** What counts but may not go out is left out in the second set alone; the two answers then differ, and the leg is undetermined.

**By which somebody still learns of a hidden paper, after the change:**
1. Row 5: the hidden day of a visible version or event. Accepted; the version itself is Q's own.
2. The norm's own first day, a known-through record, a codifier's current-through date: `notice-7.md`.
3. A version restricted by itself though its papers are open: it counts as visible, so NK. As today, never firm. No change.
4. Two editions linked only through a hidden one (`norm-binding/src/editions.ts`, `supersedes`): a later adoption of the second makes the first NK. It is of editions adopted and not of a law, so outside both notices. Not mended here; the coordinator may raise it on `BindingTurnsOn`.

---
## 5. What 1304 must hold, to be checked once it is pushed
1. *Which* version was in force, as agreed (row 18 with 15).
2. It compares `binds` too, by the project's sight and by the whole record's, on the whole record's days: rows 1, 4, 7, 10, 12, 13, 15, 16 and 17 are of the imposing law or the act, and the rule's own version reads the same by both.
3. A leg of a case has it, and each rule of a determination that the case states (B2).
4. It is asked again as the case stands: once P's paper is opened to Q the two agree, and the case has moved. `measuredMark` alone doesn't tell that: its mark has days, events and reversals, and not what counts.
If 1304 as built lacks one of these, this unit waits, and Port is told.

---
## 6. Cost: it holds
- Depth is fixed. For a chain of *k* versions `mayEndBy` reads about *k* norms, and `versionInForce` walks the same *k* today.
- A rule that is itself one of *k* versions: `amongHere` asks each, and each lists the others, so about *k* times *k* entries are filtered on each day. Whether a document counts is found again within a call (`isOf`), so these are lookups. The paper's "once per norm and call" is true of the list and not of the filter. At 30 versions 900 a day asked: no worry.
- In `bound.ts` once per leg, if asked before the two calls (2.4).

## 7. Cases
**Old:** `norm-answers/test/workers/provisions.cases.ts:115` and its last assertion both become `open("in_force_undetermined")`, before the first run. By reading, the rest stand, among them norms `taken-back.cases.ts:142, 253, 278, 344, 375`, `merged-votes.cases.ts`, `end-on.cases.ts`, and norm-binding `open`, `ends`, `held-to`, `binding`.
**New:** the paper's twelve, with these changes and no others:
- 1: the act's day as in row 6 above.
- 3: also L, a hidden *later version*, and a visible correction of that one, one key: `not_known` (W2).
- 4: also the overriding norm's own first day left out (W4).
- 6: also a letter on a correction's vote (W6).
- 8: also an act of adoption in `silent`: `adoption_undetermined`, not ended (W3).
- 10: also a visible later version whose day alone is hidden and which the later vote enacted (W1).
W5 and W7 go as one line each into cases 2 and 1. Each package's new cases in a small file of its own.

## 8. The paper's decisions
1. Both halves as one, after 1304: **agreed.** Row 15 is the common case, and `uncounted` has hidden versions in it already, so the norms part alone would let a case say "binds" bare.
2. A version by the papers of its text, its first day by the paper that gives it: **agreed**; carried through only with W1, W4 and W5.
3. A hidden correction is as none: **agreed.**
4. A visible correction of a hidden one is held against the first, with one key: **agreed, but only where it isn't later by its own days** (W2).
5. What only a hidden paper made firm isn't firm: **agreed.**
6. One read beside `BindingTurnsOn`, against the notice's words and B6: **agreed.** The notice's "To mend" is advice. `norm-answers` works norm by norm; a field would change the kept shape in `determinations` and be paid for by six callers that drop it.
- `inForceOf` passes over versions too, which the paper left to me: **stays**, for one meaning of `uncounted`; it is one line.
- Nothing before 1304, the two reads with no caller included: **agreed for merging. Overruled for "I'd wait" with writing:** neither norms nor norm-binding is touched by 1304. The order with `nxy87nzpv`, which wants the same file, is agreed with Port first.
- The ruling may go out as worded, with "or the day of any of these" after "an override".

## 9. More than was asked, and out
- The canon line of `normHeld` (section 3).
- The last sentences of the paper's section 7: `mayEndBy` naming known-through records and the law's own start. That goes with `notice-7.md`. W4 isn't part of it: there the start is the *overriding* norm's.
- `versionsHere` isn't rewritten onto `versionsBeside`.
- An escalation's letter: Port's question, no part of this.

## 10. The paper's section 7: real
Followed to its end: `restingElse` asks for a law only `normDocuments`, which are those of its *text* (`norms/src/reads.ts:63`). `boundedAt` answers "in force" by a known-through record or by the start. `boundOver` finds both of its sets saying "binds"; `bindingStated` (`cited.ts:229`) writes the sentence, and nothing after it asks for these papers. Recording refuses a source from another project on an open norm (`restrictionCovers`), so the ways in are: a source of the project that **may not be published**; one limited, or taken out of use, later; and a start at an event that only another project's papers date. The text is in `notice-7.md`, for `slice/case-checks`; not raised.
