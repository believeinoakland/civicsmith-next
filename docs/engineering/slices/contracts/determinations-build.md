# `slice/determinations`, written anew: the design before the code

24 December 2026, for the building session and its workers (harvest map §6 items 482, 496, 497, 517). Read: the contract whole, the canon it cites, `determinations.md`, the packages that use it, and the items used of the packages beneath (publication on its open branch). The earlier code and tests were not opened; nothing was run.

**In short.** One package, not two. Eleven facts need one holder each (§1) and eight things a table (§2). Of fourteen points of contracts (§5), eight must be settled before the code that rests on them, and one may be Bob's. The worst: a determination made on a held case voids the check it rests on; one made with no rows blocks its project's next edition; an acceptance ended and given again would read as if nothing had happened; and a question answered "no" would read as proof that the harm came of the act.

## 1. Facts asked for in more than one place

Everything else asks the function named. Two contexts are used and never mixed: `ctx`, the caller's, for what is *shown*; `whole`, the system's own (C4), for what is *so*.

**F1. May this call read this record?** `recordFor(ctx, id) -> record | unknown`, the only door to a determination, part, cure, success record, carried outcome and act.
- *Form:* the record's own restriction to the project (which leaves out who is only invited); else `registerOpened`'s reader, for looks alone, with `tellsOfSource` asked of each act and each thing named. `null` from that reader is closed.
- *Acts* ask `mayAct(ctx, project)` as well: session, contribute, joined. Sight comes first, so a hidden record gives its "unknown" and never a position code.
- *Never:* a refusal, position, total or item that differs because of a record the call can't read.

**F2. May this call see what a record names?** `Eyes(ctx)`, made once a call: `see(ref) -> thing | withheld` for a piece, question, event, entity, norm, calculation, money fact, another determination. Every answer is built through one `show(...)` that sets `withheld` itself; no answer type can be made without it.
- *Asked by:* every read; `because` and `stirred`; the items of refusals; `openComparisons`; search texts; To-dos.
- *Never:* how many are withheld; an empty list where one was left out, without saying so; "unproven", "none" or "not established" where the truth is withheld (C5).

**F3. Is this a finding to rest on, and how does it stand since?** `judgeFinding(ctx, project, asked)` and `findingNow(pin)`, over T2. The first is for the acts and `slice/filings` (C9), the second for standing, `RestsOn`, the consumer and cases.
- *Form:* a pin keeps the arm, the ids, the version and digest, and **what stood at the last look**: since when the acceptance held, and which moves of the publisher were known. `findingNow` takes no context: held cases, publication and acceptances are read without one.
- *Never:* an instant compared where an identity can be; "live" because something was put back (C3).

**F4. Which finding, norm, event or office is this?** `findingKey` holds the arm, since another team's id may be spelled like one of ours; `normKey(norm, portion)` holds the parsed path, or `null`, which is no portion's equal; `eventNow(id)` and `entityNow(id)` give the id that the owner answers today, since events are merged.
- *Asked by:* `NormsMalformed`, `ActDiffers`, `NotABreach`, T3, T4, every filter of a list.

**F5. On what day was the act, and what did the norm say then?** `actDay(event) -> day | undated`, from `dateGiven`; `normThen(ctx, norm, portion, office, day)`, which gives force and binding together.
- *Form:* an act dated only to a month or a range is judged at both ends; where they agree that is the answer, else undetermined. An undated act asks norms nothing: force is `eventUndated`, binding `date_undetermined`.
- *Never:* today, or the first of the month, for a day not known; `DateMalformed` reaching a member.

**F6. What does this row read?** `rowNow(row, binding)`: `below_benchmark` only for one that diverges against a benchmark, in a determination, a comparison and a case alike. `disagrees` is worked out from the rows the call sees.

**F7. How does a determination stand?** `standingOf(id) -> live | undetermined(because) | superseded(by)`, over T1, without a context and without waiting. `NormShown.outcome`, `breachStands`, a cure's `stands`, carried outcomes, the consumer and the refusals `determination_unsettled` and `determination_superseded` all come from it.
- What stirred is a second function, `stirredOf(ctx, id)`, which may wait and changes no outcome.
- *Never:* a stored "undetermined" read as the truth; the caller's sight changing `is`. Where every cause is withheld the call reads `undetermined` with an empty `because` and `withheld`.

**F8. How much is a part?** `extentNow(part, eyes) -> { state, least, most, unit, zero } | unreadable`. Asked by the page, totals, F9, `UnitDiffers` and success figures. Sums are exact decimals of `found/calc`, which `package.json` lacks.
- *Zero* is a computed zero, or least and most both zero; from 0 to 5 isn't.
- *Never:* a value kept from the write; a withdrawn money fact or a stale calculation in a total.

**F9. Did the harm come of the act?** `followsOf(part, eyes)`, by C6. **Was everything put right?** `addressedOf(parts, eyes)`, one body for `consequencesOf` (the caller's eyes) and `breachEnded` (`whole`).

**F10. Whose words, and are they gone?** `written(act, slot, eyes)`. An act holds all its words in one row for each slot (cause, a row's note, whom a part reached, a label, a reason, a carried text). Nothing else keeps a copy: not the record's document or its notes, an item, a feed or a search table, which hold the act and the slot. A person named as harmed is such a slot (C8). Expunging empties an act's slots and is finished.
- *Never:* "nothing was given" for what was removed.

**F11. Who is told?** `toldOf(determination)`: who looked at it last, else who made it, while they are joined; else the project's active owners; with none, unassigned (`0rc6yv`). Worked out at each reading of the item, and always through F1.

## 2. What goes through several states

**T1. A determination.**

| Stands as | Moved by | To | With it |
|---|---|---|---|
| none | `determine` | live | questions opened, comparison used, feed `made` |
| live | a pinned finding falls (T2) | undetermined | nothing is written by the read; T7 tells |
| undetermined | `reevaluate`, all findings good | live | pins renewed, flag cleared, stirred begins anew, feed `settled`, To-do ends |
| undetermined | an unreadable check reads as held again | live | the only way back without a member |
| undetermined | an unreadable check reads as published | live, at the edition | `republished` |
| live, undetermined | `supersede` | superseded | T3 and T4 carried; feed `superseded` on the old id, `made` on the new; To-do ends |

- What rests on it is marked by the feed alone: `aef3q8`'s closed list of what sets the record's flag has neither superseding nor falling, so no act here cascades.
- Nothing leads out of superseded; expunging changes no state.
- `reevaluate` on a live one settles what stirred. An undetermined one may be superseded at once.
- Stirred is measured from the last look: a baseline of what the norms, event, calculations and questions read, taken under `whole` in the act. A reason is told only where the call sees the thing it is about.

**T2. A pinned finding.**

| Pin | Now | Counts as |
|---|---|---|
| held | held | stands |
| held | void | `check_void`, for good: a new check is another prepared case, named in `reevaluate` |
| held | undetermined, or no such prepared case | `check_unread`, while it is so |
| held | published | moves to that edition by itself, `checkedAt` kept; from then on as published |
| published | newest, or a newer one exists | stands; `newer_edition` stirs |
| published | withdrawn, deleted | `edition_withdrawn`, `edition_deleted`, for good |
| accepted | in force, since the same instant, no new move of the publisher | stands |
| accepted | not in force, suspended, expunged, or in force since another instant | `acceptance_ended`, until a look |
| accepted | the publisher moved since the look, though taken back or "kept" since | `source_moved`, until a look |

For `reevaluate` with `findings: null`, a finding is refused only for what makes a determination undetermined: a newer edition doesn't refuse it (C10).

**T3. A part of a consequence.**

| State | Moved by | To | Counted |
|---|---|---|---|
| standing | `reviseConsequence` | replaced, for good; its statements stay with it | the new one, not this |
| standing | `supersede`, both noncompliant by F4's key | standing, under the new determination, with its id, statements and the replaced ones behind it | there alone |
| standing | `supersede` otherwise | left behind, readable under the old one | nowhere; no act takes it |

Nothing leads out of replaced or left behind: a part doesn't come back if a third determination finds the breach again; the page of `supersede` says beforehand which stay. A statement is appended, and the latest decides. A success record goes the same way: standing, then replaced.

**T4. A cure.** Linked; ended (for good, by `endCure`). `stands` is worked out: not ended, the curing determination live and compliant with the key, and not known to come first (C11). On `supersede` of the breach it goes on where both find the breach; of the curing one, where both find compliance; else it stays with the old one and doesn't stand. Two may stand at once, if one linked earlier came to stand again; what is asked is whether any stands.

**T5. A comparison.** Open; used (by which determination); set aside, for good. `determine` and `supersede` take one that is open, or that the replaced determination used, of the same project, event and office; else `comparison_unknown`. Used ones are exported, the others never.

**T6. An outcome carried.**

| State | Moved by | To |
|---|---|---|
| waits | `withdrawCarried` | withdrawn |
| waits, withdrawn | `outcomesPublished` | published, at that edition |
| published | `outcomesPublished`, the same edition | no change |

`holds` is worked out, never kept: what `carryOutcome` would refuse now doesn't hold, and one function judges both. A withdrawn one that an edition states all the same is marked published; refusing it would leave `preparedWasPublished` stuck for good. After it was published the same outcome may be carried again.

**T7. The noting of a fall.** One row for each determination and last look: not noted; noted with its causes; ended. The consumer works out `standingOf` again **in its own transaction**, writes the note, the feed's `unsettled` and the To-do together, and only then moves its positions. A further cause under a note that stands adds to it and raises nothing. Besides the feeds it goes through all that rest on held or accepted findings, a batch at a time, so that a lost signal is made good from state.

**T8. What each act sets off.** One table, `effects(act)`, read by the writer: the feed's value; the item begun or ended; whether an answer given to a case changed (`movedAfter`); the search texts. A curing determination that falls, settles or is replaced also tells on the breach it cures (C12). No act tells by itself.

**What a copy put back knows.** Kept: all records, pins, acts, tombstones, used comparisons, carried outcomes. Lost: open comparisons, notes, consumer positions, item states, the salt of `seen`. The rebuild (C13) starts the feeds past the last position ever given, and notes anew without telling twice what a look already settled.

## 3. One spelling

- **A finding:** `{ arm, ids }`, never a bare string; an imported finding's id letter for letter.
- **A norm's portion:** the parsed path. The whole norm and a portion of it are two entries, both allowed.
- **An event and an entity:** resolved at each comparison (F4); kept as given.
- **A piece:** document **and** address; taken through `cite`, whose answer is what is kept.
- **A unit:** one function `unitKey(measure)`: the currency in capitals; the unit of time; `each` letter for letter, once its ends are trimmed. A member's words are keys of a `Map`, never of a plain object.
- **An amount:** one canonical decimal. **A day:** the team's zone, one function.
- **An act:** `DeterminationActId` names every act that wrote anything, setting aside and expunging included. `OutcomeCarriedAsked.addressed` is a part's id and `cure` an act's: never one parser for both.

## 4. Where two acts meet

Every act: read and judge (this may wait), then in the transaction read again without waiting, compare, write. What can only be read by waiting (`cite`, `chainOf`, `sequence`, `acceptedWork`) is guarded inside by a digest of what it rested on.

| Pair | Must come of it |
|---|---|
| `determine`, and a check void, an edition withdrawn or an acceptance ended | judged by F3 in the transaction: refused, or made and at once undetermined and told |
| two `supersede` | the second `determination_superseded` |
| `supersede`, and a part, statement or cure recorded | recorded first: it is carried by T3. Second: `determination_superseded`; for `stateAddressed` and `endCure`, which name their own record, it lands where the record now is |
| two `reevaluate`, or one and a finding moving | the second `determination_moved` |
| `reevaluate`, and the consumer noting | the look wins; the consumer reads again |
| two cures of one breach | the second `cure_stands` |
| `linkCure`, and an event's date changed | both dates are compared again inside |
| `reviseConsequence` twice, or it and then a statement | the second `already_revised` |
| `determine` naming a comparison, and `setComparisonAside` | one lands; the other `comparison_unknown` |
| `carryOutcome`, `withdrawCarried`, and an edition signed | T6 |
| expunging, and any act | no act writes back words it read before; what names an expunged act is refused |

`DeterminationSeen` is salted, and made from the pins' standing, the baseline, the norms' answers, the flag's stamp and the last look, never from consequences or cures. Where only something withheld moved it is refused all the same, and says no more.

## 5. What the contracts contradict

**Settle first:** C1 to C8 before any code that rests on them. "Users" are from `canon uses`; `edge/words` has every new code.

- **C1. The slot for cases has nothing to fill it.** `outcomesPublished`: "Called through what `slice/case-preparation` is given (`registerDeterminations`)". That slot takes `DeterminationsForCases` (`read`, `published`, `movedAfter`), and no item here gives one, though "until it is … no case is prepared". *Add* `determinationsForCases(determinations) -> DeterminationsForCases`: "Returns what `slice/case-preparation` is given to state what this team determined and what came of it, in a case's own form." Its type is imported from there, which makes no cycle.
- **C2. A determination on a held case voids that case.** `VoidCause` of `slice/case-preparation`: `determination_changed`, "A determination on a finding of the case was made". `movedAfter`: "whether anything `read` would give of a case has changed", and `read` gives those that wait for publication. So making one on a held finding voids the check, and the new determination reads `undetermined` at once, against `zx7qjw` and `pqeqn9`. *Should stand,* in `movedAfter` and `determination_changed`: "One that waits (`waiting`) isn't told: a case that states nothing of it is not changed by it." The same for its outcomes. *Users:* case-signing.
- **C3. What was put back reads as never moved.** "How a determination stands, worked out at each read and stored nowhere"; `e2accy`: "until a member re-evaluates it". An acceptance suspended and resumed, or a new edition taken back, leaves nothing to work it out from: `AcceptedWorkFacts.raised` forgets what was taken back, and what `keepAcceptance` kept. *Should stand,* on `Standing`: "against what stood at the last look, which is kept". And `slice/import` *adds* a read that waits for nothing: `movesOf(importing, edition) -> readonly PublisherMove[]`, "every move that ever reached it, those taken back or kept since included". The acceptance's own end needs nothing new (`AcceptedFinding.since`).
- **C4. Three internal reads can't answer as declared.** (a) `determinationOf` "answers at once, so that it may be asked within a transaction", and gives `RestsOn` with `AcceptedWorkFacts`, which `acceptedWork` answers by a promise; so does what stands in a newer copy (`survivesIn`). *Should stand:* `determinationOf` answers at once `DeterminationHeld`, the determination without `work` and without `stirred`; *add* `determinationWhole`, a promise, which answers `DeterminationShown`. (b) `breachEnded` "applies no sight", yet figures and questions are read only under a call's context. *Add* to `DeterminationsStart` `whole: () => CallContext`, "the scheduler's own context, which sees the whole record; nothing read under it is shown", as `factsResting` of `substrate/money` takes it. (c) `piece_moved` on a list would compare every piece at every read. The consumer's comment gains "and what stands no longer in a newer copy", noted once for each pairing. *Users:* action, filings, plans, escalation.
- **C5. What is withheld has no form.** "Whoever sees a record and may not see something it names … is told that something is withheld." But `act.event`, `Affected.entity`, a cure's `breach`, `by` and `norm` can't be `null`, and `unproven` with `question: null` says that none was named. A cure may lie in a project that the reader can't see. *Should stand:* `null` for each where the call may not see it, `withheld: boolean` on `CureShown`, and a fourth arm of `Follows`, `{ is: "withheld" }`. A norm or a row the call may not see is left out whole. In `consequencesOf`, a part whose cause is withheld counts as neither proven nor unproven, and `addressed` then reads `undetermined`.
- **C6. A question answered "no" proves the harm.** `Follows`: "`established`, by a question the project or the team answered so". A conclusion is a claim in words; no machine reads whether it says yes. Named while open and then answered "the harm did not come of the act", or concluded anew, the question would read as proof (`gaggfp`). *Should stand:* naming a question that has an answer is the member's statement that **this answer** says so, and the part keeps which answer. "`unproven`, where the one named had no answer when it was named, or its answer is another one now, until the part is revised". Such a part is stirred (`finding_reopened`). Whose answer is kept too: the project's own, else the team's; never another project's, which would tell that it draws on the question.
- **C7. What a case can't state is accepted here, and then blocks the case.** `slice/case-document` refuses a determination where "what was done is not stated, and the outcome is not unclear", or where what was asked is shown by nothing; leaving out one that stands is refused too (`determination_misstated`). Here `rows` may be empty or have no `did`. *Add* `RowsMissing`: "A norm has no row; or its outcome is not unclear, and no row shows what was done", refused by `determine` and `supersede`, as `CauseOfNoBreach` was for the same reason (372 (7) (f)). Likewise `carryOutcome` refuses, and `holds` is `false` for, a success shown by the team's own acts alone (`outcome_unsupported`): `CauseOwnActOnly` and `OwnActsUnreadable` join its codes. An outcome whose words were expunged doesn't hold. An expunged cause is stated as "not established" (`nh6ewp`: published "only when evidenced").
- **C8. A person named as harmed can't be removed.** `expungeFromDeterminations` "removes those words"; "so does every outcome" stay. A person is recorded by an entity and a piece, which are no words, and no other act reaches them; `9vk4q9`, `etn4a5`: "Silent retention is never the answer". *Should stand:* "removes those words, and whom a consequence names as harmed", with `entity` and `namedIn` `null` once gone, and `removed: boolean` on `Written` and on that arm, so that "withheld" and "removed" are two things.
- **C9. Two packages would judge what a finding is.** `slice/filings` takes `FindingAsked`, answers `RestsOn` and is given `HeldCases`, to work out for itself what F3 holds. *Add* `judgeFinding(determinations, ctx, project, asked) -> Promise<Outcome<RestsOn, FindingRefused>>` and `findingStands(determinations, rests) -> readonly Unsettled[]`; filings' start loses `held`. *Users:* filings.
- **C10. Looking again is refused for what changes nothing.** `reevaluate`: "While a finding it would rest on is no longer one to rest on, it is refused", and `EditionNotStanding` includes "or the case has a newer one", which only stirs. So "the same as they stand" fails once a second edition is out. *Should stand:* "A finding kept is refused only for what leaves a determination undetermined; one newly named, as in `determine`."
- **C11. A cure whose act turns out to have come first still stands,** and then blocks the case: `outcome_unsupported`, "its act came before the breach by the dates of both". *Should stand,* on `CureShown.stands`: "and the dates of the two acts don't now say that it came before the breach".
- **C12. Small, technical.** (a) `setComparisonAside` lacks `PositionCode`, though every authored op asks to have joined. (b) `DeterminationsChanged` doesn't say which id `superseded` names (the earlier), nor tells a breach that its cure came to stand or not: add `cure_moved`; and `settled` is told too when an unreadable check reads as held again. (c) `determinations` lists by an outcome: say "as the member found it", or an undetermined one leaves the list of breaches. (d) `OutcomeCarried.on` for a harm is the day of the statement and for a cure the day it was linked; the act's may be unknown. A harm carried keeps which statement it was carried on, and holds while that is the latest. (e) Parts, statements, looks and cures have no bound, and `consequencesOf` no page: add 200 parts. (f) The record's flag on a part or a success record is cleared by no act: `reevaluate` clears those of the live parts, `reviseConsequence` and a replacement that of the one replaced; `SuccessShown` gains `stirred`. (g) The same finding named twice is one.
- **C13. No rebuild is offered,** though feeds promise that "Positions only increase" and notes are derived. *Add* `determinationsRebuild(determinations) -> OwnerRebuild`. *Users:* the root.
- **C14. Possibly Bob's: a norm that no longer holds.** A determination of noncompliance stays `live` when the norm comes to read not in force on the act's date, or not binding (`norm_reads_otherwise` "changes no outcome"; `e2accy` names other causes). `breachStands` then carries a claim of breach that `determine` would refuse (`k1g17w`, `fn3v54`), and a case can neither state it nor leave it out. *Recommend* that it read `undetermined` with a cause `norm_moved` until a member supersedes it. That widens a rule of his, and members would see it: hence his. *Until then* the contract stands inside the team, and `read` gives such a one among those left out for a member to look at.

**Known faults.** `faults-on-main.md` has one row on this package, V35 (keys to link), met since. I found no list of the thrown-out code's faults outside its branch, which I didn't open. `faults-causes.md` gives the kinds for the five slices together: leaks (F1, F2), a rule kept in some places only (§1), deciding on what was read before a wait (§4), expunging (F10).

**No change needed:** a `restingReader`. All kept here cites by the record's edges, and an open comparison is shown only to who sees all it names; the root is told that none is needed.

## 6. How it is divided for building

**One package.** The clean line is `determinations.md`'s own: judging beneath, and above it what followed (consequences, cures, successes, outcomes). It runs one way, but the upper part uses 41 inside names of the lower (`faults-splitting.md`), which would become contract, some 12 KB, and `supersede` would carry harm over through a slot. The contract is 80 KB, perhaps 90 after §5: one reader can hold it. Success records alone would come out cleanly and save 8 KB. If a builder is compacted, take section 6 out first, as a package above.

| Section | Holds | Source, KB |
|---|---|---|
| 0. Spine | tables, bundles, F1, F2, F10, F4 and §3, the wrap of an act, `effects`, positions, items' shape | 60 |
| 1. Standing | F3, F5, F7, T1, T2; `stirredOf`, baselines, `seen`; `judgeFinding`, `breachStands` | 50 |
| 2. Judging | `determine`, `supersede` with T3's and T4's carrying, `reevaluate`, rows, questions, comparisons (T5) | 60 |
| 3. What a breach did | parts, statements, F8, F9, totals, `breachEnded`; cures (T4) | 50 |
| 4. Changed for the better | success records, own acts, carried outcomes (T6) | 30 |
| 5. Reads, feeds, removal | page, lists, search, consumer (T7), feeds, expunging, rebuild | 40 |
| 6. For a case | C1: `read`, `published`, `movedAfter` | 20 |
| 7. Joining | `edge/words`, `app/plane` | small |

**Shared, and changed only by the lead:** section 0 and the signatures of 1. **Order:** §5, read against the whole contract by somebody who didn't write it (rule 13); 0; 1; then 2, 3 and 4 side by side; 5; 6; 7. **Size:** about 310 KB of source and 200 KB of tests (an estimate from the first build's 267 KB of source and what §5 adds). Each whole reading (rule 14) in three parts: 0, 1 and 5; 2 and 6; 3 and 4.

**Beneath it first:** the code written anew of inquiry and publication, and import with C3. `slice/case-preparation` gives only a type, with C2 in it; tests stand in for `HeldCases` and the slots.

**For the research workers first:** how a piece is told to name a person, since `mentionsOf` answers for a document and not for a piece (`PersonNotNamed`); whether a calculation that nobody accepted may be a figure (`gradeFactsOf` tells, and no contract says); what `entityOf` answers for two entities found to be one; how what a question's answer rests on is walked by `chainOf` for `CauseOwnActOnly`, and what of it the refusal may name.

## 7. The tests worth writing first

1. **T1 and T2 walked together:** each pin through each change and back again (suspended and resumed, taken back, kept, unread and read), then a look; standing, feed, note, To-do and `breachStands` after each.
2. **C2 over the real case preparation,** once built: a determination on a held finding leaves the check held; published, it moves to the edition and goes with the next.
3. **One reader who sees everything and one who doesn't,** for each kind of thing a record can name, field by field, over every read, refusal, item and search; and a third who may not see the project, whose answers equal those of a team without it.
4. **`supersede` walked** over the nine pairs of outcomes, with a replaced part, a statement, a cure on each side and a carried outcome.
5. **`addressedOf`:** zero, a range from zero, unread, unproven, withheld, said yes, said no, in the contract's order, through both users.
6. **F5:** a day, a month across the norm's start, no date, an event put off.
7. **T6 walked,** with a stop between signing and `outcomesPublished`, and `holds` against `carryOutcome` for each refusal.
8. **Every determination `determine` accepts,** once published, passes `slice/case-document`'s checks, for each outcome and with a cause expunged (C7).
9. **Expunging:** one word put in every slot and one harmed person, one act, then every table, history, feed and item searched.
10. **The pairs of §4,** each begun before the other's transaction; and positions after a copy is put back, never one given before.
