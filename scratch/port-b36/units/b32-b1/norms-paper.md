# B1: `substrate/norms`, `norm-binding`, and the comments of `organisations`, `people`, `obligation-forms`

Read on 1 January 2027 in /home/user/sm-b32-known (cd66d4802c with item 1400 in the building, uncommitted). Nothing was run or changed. Paths are under packages/; **(P)** is a package of Port's. Item 1399 (890d319658) touches none of these five packages and neither `time` nor `policies`/`standards`; of what is drawn on here it changes only `app/plane`, `edge/words` and the callers in (P).

**In short**
| | Weight now | Recommended | Contract | Code, cases |
|---|---|---|---|---|
| 1. Split | | 29 types go into `substrate/norm-forms`, passed on by `norms`. **No user changes an import** | `norms` 99,991 to some 80,300; `norm-forms` some 24,300 with what 2 adds | 0 |
| 2. nkxdyawpv | 3, by the assistant and by a proposal taken up: no screen enters a limit | `Norm.targetInText`, asked once as the norm is recorded | `norm-forms` +682, `norms` +1,179 | 95, 120 |
| 3. nz1gv0k33 | 3, of a government | only the op `inForceAt` tells it: `undone`. `InForceAnswer` itself stays, else (P) keeps and compares it | `norms` +964, `time` +634 | 70, 110 |
| 4. nqc1my2ee | 1 | `norms` gets `normEvents`; **`norm-binding` has met its half** (`factEvents`) and isn't opened | `norms` +834 | 25, 45 |
| 5. Three comments | | words alone | `organisations` +300, `people` +280, `obligation-forms` +235 | 0 |

`norms` ends near **83,300** of 100,000.

## 1. The split
**What goes, word for word with comments and cites (21,316 bytes, 29 types, no value, no code, no table):** `NormId`, `FactId`, `NormKind`, `ProposalId`; `HeldState`, `Held`, `Issuer`, `SourceMatch`, `Instrument`, `CopyKind`, `Copy`, `PeriodBound`, `Period`, `VersionBasis`, `PassageStanding`, `PlaceUndetermined`, `NotPublic`, `Norm`; `Comparator`, `Target`; `Withdrawal`, `KnownThrough`, `Force`, `ProvisionForce`, `HeldPortion`, `Relation`, `Override`; `InForceReason`, `InForceAnswer`.
They close over themselves: each name they use is one of these or comes from below (`found/calc`, `found/civil-time`, `found/jurisdictions`, `found/passages`, `kernel/dimension`, `kernel/grammar`, `kernel/passages`, `kernel/store`, `kernel/work`, `substrate/entities`). `EventId` comes from `substrate/event-forms`, so the new package doesn't stand on `time`.

**What stays:** `NORM_ID`, `FACT_ID`, `PASSAGES_MAX`, `BODY_KINDS`; every act, read, refusal and slot; what an act takes (`DeclarationGiven`, `RelationWrite`, `InForceAsk`); what one read alone tells (`VersionInForce`, `Undoing`, `TakenBack`, `OverrideHeld`, `TextIn`, ...); all that a layer registers (`NamedDetail` and its like).
*Rule for a new item:* what a norm, its portion, force, relation, override or in-force answer says of itself goes to the forms; anything else to `norms`.

**Why this cut and not another**
| Cut | `norms` then | Users that change an import |
|---|---|---|
| **The forms, types alone, passed on** | 80,300 | **none** |
| In force (`inForce` to `inForceResolver`) as a package with its code | some 87,000 | some 14 in source, more in tests; `src/inforce.ts` shares state with find, removed and relations |
| What a layer registers | some 88,000 | the four layers and every test's world |

Counted, with `substrate-norms` in some file: 50 other packages and 9 tools' worlds, 400 files or so (`norm-binding` 39, `obligations` 31, `case-checks` 26, `norm-answers` 23, `determinations` 21, `ui/subjects` 20, `judgments` 19 are the most). None changes a line, as with `event-forms`: TypeScript takes a type passed on as the same type.

**In `contract.ts` of `norms`** (after the imports, +860 bytes with its import; six imports that only the moved types used fall away: `Figure`, `Grade`, `InstrumentKeyUndetermined`, `StandardSourceKind`, `UncheckedBound`, `WorkProposalId`): `// ---- passed on from ``substrate/norm-forms`` ----` and one `export type { ... } from "@civicsmith/substrate-norm-forms";`. 20 of the 29 are also imported, since items that stay name them.
The moved comments name items that stay there (`declareNorm`, `NamedDetail`, `withNewerCaptures`, `recordKnownThrough`, `PASSAGES_MAX`). So the head says, as that of `event-forms`: "A name that this contract doesn't declare is an item of that package, but where the comment names another", and "whoever changes the behavior there changes the comment in the same pull request".

**Every list that names a package** (from the commits of `event-forms`, fad3a48c8a and 3bd30229d8, and searched again):
| Where | Line |
|---|---|
| packages/substrate/norm-forms/ | `contract.ts`, `package.json`, `tsconfig.json`, `CLAUDE.md`; no src, no tests |
| norms: package.json, tsconfig.json, CLAUDE.md | the dependency, the reference, one sentence in "The contract" |
| root tsconfig.json | the reference |
| app/plane test/names.test.ts:30 | `"substrate/norm-forms"`, in the order of the list |
| edge/words package.json, tsconfig.json; test/read.ts:10 | `TOLD_AS`: `"substrate/norm-forms": "substrate/norms"` |
| edge/words src/words/codes/substrate-norms.ts:81 and its neighbors | nothing: they read the types through `norms`. Of `READ_AS` (read.ts:437) and test/unmet-types.ts:1740 none of the names is a moved type, so none moves |
| pnpm-lock.yaml | the new package and `norms`' link alone |
| docs/engineering/slices/splits/norm-forms.md and its line in README.md; owed page `sm-b32-b1.md` | `norms` * -> none |
| The canon | **an entry for the package, like srq0e1 ("`substrate/event-forms`: what an event says"): "`substrate/norm-forms`: what a norm says". Asked of Arch through the coordinator;** the key list in CLAUDE.md waits for it (`canon package-keys`), 53 keys in the moved text |
Searched and without a list of packages: turbo and the gate of CI (they go by the workspace), tiers.

## 2. nkxdyawpv: a limit held against its passage
**Today.** `Target.threshold` has `figure` and `cites`. `policies` src/detail.ts:200 and `standards` src/detail.ts:99 ask whether the figure can be read and the passage lies in the norm's text; nobody asks whether the passage prints it. `judgeThreshold` (analysis src/compute.ts:253) takes it as the threshold, and `countsUnfound` (src/unfound.ts) knows typed figures and money facts alone.
**What is untrue, of whom:** "Response time 12 minutes: the limit of 8 was missed" is told as a fact that the record shows, of the office that owes it, where the paper says 18. A limit typed straight into the calculation would be marked. Reached by the assistant's own act and by a proposal of a norm taken up; the forms of `ui/subjects` send `target: null` (standard-forms.ts:551).

**The mend.** The core asks, since a layer's validator answers at once and can't wait. The layer says which part is a target; the core owns that shape.
1. *`norms`, `DetailPart`*, one field and its words (+198 bytes):
```ts
/** One part of a detail that names passages or events: where it lies, and all it rests on. A force's detail names no
 *  event: one named there is the layer's defect, and the core throws. `target`: the part is a `Target`, whose threshold
 *  the core holds against the passage cited for it (`Norm.targetInText`); a norm's detail has one at most, and no other. */
export type DetailPart = {
  readonly at: DetailPath;
  readonly rests: readonly CitedPassage[];
  readonly events?: readonly EventId[];
  readonly target?: true;
};
```
2. *`norms`, a slot beside `registerTextsRead`* (+981):
```ts
/** Whether a passage has a figure, as its text was read then: `false` only where that was read whole, by no machine, and
 *  has it in no form; else `null`. */
// canon:8ghvb1 — Undetermined is a first-class answer
export type LimitReader = (ctx: CallContext, passage: CitedPassage, figure: Target["threshold"]["figure"]) => Promise<boolean | null>;

/** Registers the reader of a target's limit, once, at startup. It is asked once, as a norm with a target is declared, a
 *  proposal taken up too, and its answer is kept with the norm; until it is registered, `null`. It is asked between the
 *  judging and the writing, so what was judged is judged again after it. */
// canon:s9p9w3 — Words or a day that a member enters from a passage are held against its text, and told as the document's own only where they were found there
export const registerLimitReader: (norms: Norms, reader: LimitReader) => Outcome<true, SlotClosed> = ...;
```
   No field of `NormsStart`: six worlds and every test over them would have to give it. No use of `FigureReader` of `substrate/money`: `norms` would then stand on `money`.
3. *`norm-forms`, `Norm`* (+682): last field `readonly targetInText?: boolean | null;`, and in its comment: "`targetInText` tells whether the passage cited for its target's threshold has that figure, as its text was read when the norm was declared (`registerLimitReader`): `false` is its declarer's word alone, and never told as the norm's own; `null` where it couldn't be told, as of one declared before this was asked. Absent where the norm has no target, or the call isn't told it." With the cites s9p9w3 and 8ghvb1.
4. *Code of `norms`:* `partOf` (named.ts:40) takes `target`, and throws where the part holds no `threshold.figure` and `threshold.cites`, or a force's or relation's detail names one. `acted` (cited.ts): `Ready` may carry `limit`; once the passages are settled and it hasn't been asked for this figure, passage and live version, ask and go round again, so that the write still follows the last judging with nothing between. Table `norm`, step 5: `ADD COLUMN target_in_text INTEGER` (1, 0, `NULL`), and a line in `NORMS_READINGS` if it states columns. `normFrom`: told only where the detail as this call reads it still has the part; so it goes with a passage hidden, kept inside the team, or expunged. The purge of a target (expunged.ts:277) sets the column to `NULL` too.
   A norm stored before has its part without `target`: it is then known by nothing, and reads **absent**. The comment says `null` there, so the read takes `["target"]` of a detail that has one as such. Nothing is installed: if Arch agrees, the comment says "absent" and that line falls away.
5. *`policies` src/detail.ts:332 and `standards` src/detail.ts:165:* `target: true` in the one part. One line each; no contract.
6. *`app/plane` compose.ts, after `startNorms`:* `registerLimitReader(norms, limitReader(text, common.view))`. `figureReader` always asks of a period too, which a norm's target has in words alone. So src/in-figures.ts gives the half of `foundOf` that looks for the amount (its look at the whole page included) a name, used by both, and `limitReader` beside `figureReader`. 14 lines.

**Users the change opens:** `policies`, `standards` (one line of source each), `app/plane`. Nobody else: the field may be absent, so no made-up `Norm` in a test breaks. **B2:** `countsUnfound` asks `normOf(..).targetInText === false` for a threshold that is a norm and that the recipe reads (`readsThreshold`); nkxdyawpv closes only then, unless Arch closes it on B1 with that line owed. The page of a rule shows no target at all, so no sentence is due there now; `ui/subjects` stays shut.
**Who learns what:** whoever reads the target sees the passage it cites and could hold the two together themselves. The reader has the declarer's own sight, and its answer says nothing of a page they can't see.
**Old cases:** `deepEqual` on a whole `Norm` or `PolicyRead` with a target: standards test/workers/reads.cases.ts:66 and policies reads.cases.ts:164 compare the detail alone, and hold. The list of a table's steps or columns, and of `norms`' slots if a test has one, get a new member: search `corrects INTEGER` and `registerTextsRead` in tests first.
**New cases (norms test/workers/limit-in-text.cases.ts):** found, not found, and couldn't be told; no reader: `null`; a norm without a target, and one whose target the caller can't see: absent; the passage revised while the reader was waited for: asked again, written once; the document expunged: absent, and the column empty; a proposal taken up (in `norm-binding`): asked. In `app/plane`, one: the slot is filled.

## 3. nz1gv0k33: norms' own answer on a withdrawn vote
**Today.** `takenBackBy` (taken-back.ts:26) reads standing links alone. A vote withdrawn as a mistake has none, so `boundedAt` answers "in force" with no more. `eventPutRight.undone` of `time` (put-right.ts, `undoneOf`) knows it, and only the rule's page asks (ui/subjects standard.ts:229). The assistant, which asks `inForceAt` (tool in `app/plane`), reads "in force" where yesterday it read "undetermined, may have been taken back", with no word of why. The answer itself is true.

**Where to tell it.** Not in `InForceAnswer`: it is kept and compared above. `determinations` (P) strips `removed` by name (src/removed.ts:21, reading.ts:430, stirred.ts:140), so a second such field would be laid down with a determination, and one that stands would read "changed since"; `norm-answers` (P), `law` and `obligations` hand the answer on or build their own. **So the op alone tells it,** and the 15 packages that call `inForce`, `versionInForce` or `endOn` get what they had.
1. *`norms`, before `inForceAt`* (+964, and `InForceAnswer` becomes `InForceTold` in the op):
```ts
/** What `inForceAt` answers: how the norm stood; and, absent where there is none, each later event that had reversed or
 *  amended what the norm was enacted by, starts at, or was ended or overridden by, and that counts no more, since all that
 *  the call could see of it was withdrawn as recorded by mistake: the event, and when the last of that was withdrawn. Such a
 *  one may have left it open on that day whether the norm stood. Only a call that could see the event and its link is told
 *  (`eventsUndone` of `substrate/time`). Who withdrew it, and why, `eventPutRight` of `substrate/time` tells members. */
// canon:c8rw4e — The member corrects a wrong match going forward, with notice
// canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
export type InForceTold = InForceAnswer & {
  readonly undone?: readonly { readonly event: EventId; readonly at: Instant }[];
};
```
   It stands in `norms` and not in the forms, being what one read alone tells.
2. *`time`, beside `eventsBefore`* (+634; the contract has 95,769 now and some 96,400 to 97,000 after the builder's and time-paper.md's lines):
```ts
/** Takes an event, and answers each that had reversed or amended it and of which the call sees only what was withdrawn, as
 *  `EventPutRight.undone` has them, by the ids that it knew them by; none of an event that it doesn't see. For a package
 *  that goes by what reversed an event, to say that one counts no more; the words of whoever withdrew it are for members
 *  alone. Internal. */
// canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
export const eventsUndone: (time: Time, ctx: CallContext, event: Id<string>) => readonly EventBefore[] = reads.eventsUndone;
```
   `undoneOf` and `toldOf` exist: 8 lines, the second moved out of `eventPutRightRun`. An event of which the call sees only what was withdrawn answers none, as there (`then !== null`).
3. *Code of `norms`:* the events asked are those that `takenBack` asks: `undoingsOf` (inforce.ts:806) is parted into "which events" and "what took them back", so that the two can't come apart. Over the versions that `inForceOf` has as competing. Left out: one that was canceled, and one whose first day is after the day asked (`dayBand(was.when).earliest`; no day: kept in), as `isSign` judges. Only `inForceAtRun` does this, so the everyday in-force read is no slower.

**Users:** ui/subjects (standard.ts, due-date.ts) and slice/bias evidence.ts (P) ask the op: the answer has a field more, and nothing breaks. The page says it already above, from `eventPutRight`, so no sentence is added. The tool's purpose in norms src/model-uses.ts gets one: "`undone` names later events that had reversed or amended it and were withdrawn as recorded by mistake." `edge/words`: no code is new.
**Who learns what:** the ids and instants that `eventPutRight` tells the same caller, without the words and the name. That op is for members alone; a call that isn't a member's gets here an id that it knew. Who couldn't see the vote or its link reads today's answer, byte for byte.
**Not met by it:** `law`'s read of a provision hands on an `InForceAnswer` of its own, for the assistant too, and stays silent. `law` isn't in B1, and it can ask `eventsUndone` itself. See question 2.
**Old cases:** none found that takes the op's whole answer after a withdrawal; search `inForceAt` in norms test/workers/taken-back* and event-withdrawn.cases.ts for `deepEqual` first. In `time`, the list of the contract's reads if a test takes them whole.
**New cases (norms test/workers/undone.cases.ts):** a vote reversed the enactment, was withdrawn: in force, with it; to who never saw the vote: no field; to who saw the vote and not the link: none; asked of a day before the vote: none; the vote was canceled: none; brought back: undetermined, no field; the one that reversed the law's *end*: not in force, with it; asked by instrument: the same. In `time`, one: as `eventPutRight.undone` and no words lost.

## 4. nqc1my2ee: the id by which a row was kept
**Today.** `Norm.period`, `basis`, `Override.until`, `Relation.effective` name an event by the id that the caller knows (`knownAs`: norms.ts:62, relations.ts:230, inforce.ts:791), so `waysKnown` (obligations src/event-keys.ts:134) and `known` (analysis src/stated.ts:118) ask the ways of every id told as that one, and ask too much. Nothing untrue is said; a member who could see a table isn't shown it, once three events were joined one after another.
**`norm-binding`: met.** `factEvents` (contract.ts:1008, src/binding.ts:541) hands on exactly that, each with `at`, and obligations displaced.ts:122 uses it. Its contract isn't opened by this notice, nor by any other (no notice is open on it).
**The mend, `norms`, beside `normDocuments`** (+834):
```ts
/** Takes norms, and relations and overrides of norms, by their ids, and answers at once the events that each names, by the
 *  ids that they were kept by, each with when that was recorded, for who asks `knownBy` of `substrate/time` who knew the
 *  event then: a norm's start, end and enactment and those its detail names, the event at which a relation takes effect, and
 *  that until which an override holds; of one never held, and of any other fact, none. Internal: it applies no sight, and no
 *  id of it is named to anybody. */
// canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
export const normEvents: (
  norms: Norms,
  of: readonly (NormId | FactId)[],
) => readonly { readonly event: EventId; readonly at: Instant }[] = ...;
```
25 lines over the rows (`eventsNamed` of declare-norm.ts:258, `namesOf`, `madeAt`; the tables of relations and overrides). What a file's giving way or an expunging took out of a row isn't there any more, and isn't answered.
**B2 uses it:** in `waysKnown` and `known` the event asked is the kept one and `others` falls away, for norms; for an event that comes from elsewhere the old way stays. **Tradeoff:** a caller of it holds ids that the member never knew; they go into a question to `knownBy` and nowhere else, as with `factEvents`.
**New cases, 2 (norms test/workers/kept-events.cases.ts):** H into K into O, the law kept by O and by K: answered by the kept id and not by the one told; a relation's and an override's.

## 5. The comments
Each is a notice on a changed entry; the code was brought up to it elsewhere (`litigation-holds` answers `locked` by its table at contract.ts:64, and kernel/store src/holds.ts:149 takes it; obligations occurrences.ts:924 gives `event_withdrawn`), and only the contract's words are behind.
| Notice | Where | Now | Becomes | Bytes |
|---|---|---|---|---|
| `nd472nkfm` | organisations contract.ts:1131 | "so the hold asked is any in place: while one is, or it cannot be told, the confidential ground is refused, and the other three proceed with that recorded on the tombstone" | "so the hold asked is any in place. While one is, a line given in confidence goes out of sight at once as any, and the store keeps a locked copy until a day after the last hold has ended; it is refused only where the holds can't be read, or where everybody who sees the line may see what the hold is on. The other three grounds proceed, with the hold recorded on the tombstone where everybody who sees the line may see it" | +300 |
| `nqpvcpgcg` | people contract.ts:724 | the same sentence | the same, "what is removed as given in confidence" for "a line given in confidence" | +280 |
| `n47q82fds` | obligation-forms contract.ts:573, after "says beside it that it isn't, with why: whoever shows such a state shows that with it." | | "But where it isn't known since an event that the source goes by was withdrawn as a mistake, an occurrence that its dates would call overdue or met late is undetermined (`event_withdrawn`)." | +235 |
Beside each, the head comment of src/expunge.ts:60 (organisations) and :129 (people) is held to the same. `HoldInPlace` stays a refusal of both. Old cases that say "no line is expunged as confidential" while a hold stands (organisations expunge.cases.ts, people people.cases.ts) go by a world whose check answers a plain hold: true still; their names stay.
`nzm6dc9re` (people, source's records) is in Arch's group C until P2 has built the clause: not now.
*organisations, people and obligation-forms have no other notice open.* If these three landings of words cost the suites of their users, they can go with the next change of each: they meet no member.

## 6. What else will change these contracts before long
| What | Goes in now? |
|---|---|
| `norms`: 2, 3, 4 above | yes, in one opening after the split |
| `norms`: `removed` of `InForceAnswer` required (owed page flb2-p2) | **no:** `determinations` (P) makes such answers of its own, and B1 may not open it. With the next landing of (P) that opens it |
| `norms`: item 1400's ends | nothing: 1400 changes `time` alone; what `norms` answers goes by `knownAs` already, and the door of `app/plane` covers the rest |
| `norm-binding`, `organisations` (`nn913fa1k`, asking an AI) | only if asked.md says yes: then `norm-binding` (88,650) is opened in B1 after all. It has 11,350 bytes left, enough |
| `norms`, `norm-binding`: `np7aqkctv`, `nkzcjq4c2` | no: they lie in `time` and `money` |
| `obligation-forms`: what a duty says of a payment | B2, by its own notices |

## 7. Order
1. The split, one commit, types alone: `norms`, `norm-forms`, `edge/words`, `app/plane`'s list. Then wide types once, for every user (runs/types.sh).
2. `time`: `eventsUndone`, by the hand that holds put-right.ts, after the builder of 1400 and the mends of time-paper.md.
3. `norms`: 2, 3 and 4 together; its table's step; CLAUDE.md. `policies`, `standards`, `app/plane` in the same commit as 2.
4. The three comments.
5. The owed page: `norms` * -> none, and under "Must act" `Norm.targetInText` -> `substrate/analysis`, `normEvents` -> `substrate/analysis`, `substrate/obligations` (B2).
**To run once, at the joint:** the suites of `norms`, `time`, `policies`, `standards`; `edge/words`; `app/plane`. `organisations`, `people`, `obligation-forms`: their contract's words alone changed.
Sum: 190 lines of code, 275 of cases, six small files.

## For the folds
`substrate/norm-forms`: a new entry, and the entry of `substrate/norms` names it. `s9p9w3`: now of a norm's limit too; **still owed:** `substrate/analysis` counts a limit that wasn't found (B2). Others: none.

## For Arch
1. **May `InForceAnswer` stay as it is, and the op `inForceAt` alone name the withdrawn votes?** *Recommended: yes.* In the type itself it would open `determinations` and `norm-answers` (P), and be kept with determinations.
2. **`law`'s read of a provision says nothing of a withdrawn vote either.** *Recommended:* a notice on `law`, built with B3; the notice nz1gv0k33 is met without it, since it asks for norms' own answer.
3. **Does `nkxdyawpv` close with B1, the line in `analysis` standing on the owed page,** or stay open until B2? *Recommended: open until B2,* since until then the false fact is still told.
