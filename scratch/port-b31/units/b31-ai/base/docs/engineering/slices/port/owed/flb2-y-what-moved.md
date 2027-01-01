*Built: the part of `substrate/time` by [`flb2-y1.md`](flb2-y1.md), and the rest by [`flb2-y2.md`](flb2-y2.md). Where either was built otherwise than is said here, its page says how: above all, what is kept of an event is documents and not attestations (section 4), nothing is looked up by what a look pinned (section 5, 2), and what a member wasn't told of outlives any act of theirs, of a figure, a question, an edition and a copy too (section 5, 6). Below, the design as it was written.*

# What a member is told has moved under a determination (notices `nn1h913mj`, `njyba7fef`)

Read on `origin/main` 0c91778b6, `six-success-records` abc1a219c (with `dt-1`), `sm-22-k` 62549bb92, `sm-22-j` 6e2a7ee8e, `sm-22-l` cc31838de, `sm-22-s` 8038dd14f, `sm-22-v` f995c4203, `sm-22-g2` fa26b656d, 26 December 2026. Nothing was run or compiled. "By reading" means read in the code and not run; "unchecked" means neither. Bytes are measured with `wc -c` on the contracts written out and joined.

**Words.** A *determination* is a member's judgment of one government act against one or more rules (*norms*). A *look* is the recorded act `reevaluate`: "I looked again, it stands". The *flag* is the record's own mark on whatever cites a thing that moved. Ann sees everything; Bo doesn't see what is limited to the project DUES.

## 1. What is required, and what is decided

| Must be told | Where |
|---|---|
| That a determination holds no longer, until a member looks, and why | `e2accy`, `8ghvb1`; items 143, 717, 763 (a) |
| **That a norm changed since the last look, though the judgment stands, marked beside the norm, for whoever may see the change** | `fgqh1e`, new; Bob, item 891, "option 2" |
| That something it cites moved, and what | `cyhzyr`, `e7h6gf`, `cqpe2q`, `a7tmjt` |
| Of the act's event: a moved day, a corrected participant | `aef3q8`, `fn7snk`, `vydbpq` |
| How each norm reads now on the act's day | `k1g17w` |
| To whoever may not see a thing, the same as if it weren't there | `8vc2p7`, `m3nb22`, `jppjc8`, `aqdamk` |

Arch #15 decided the rest: a change is told by going through the changes, never by comparing two readings; it sets nothing `withheld`; the words are "something about whether this rule applies changed"; and a look settles only what that member was shown.

One tension stays. Whether a determination holds is one answer for all (`e2accy`), so a hidden thing can turn it to "undetermined" for Bo too. Nothing else told to Bo turns on hidden things.

## 2. The answer in short

1. **Why it fell.** A cause is told to whoever sees the finding or the norm it is about. The test "reads what the whole record reads" (`readsAsItIs`) goes.
2. **Norms.** Of each norm: was something changed, since the last look, that bears on whether it applies, and may this call hear of that change? Then `changed` is true beside that norm, and `norm_reads_otherwise` is among `stirred`.
3. **The act's event.** `event_moved` is told where the flag holds a moved day or a corrected participant of it and `substrate/time` lets the call hear. It is then not told again as `flagged`, nor as a change of the norm: the act moved, not the rule.
4. **`flagged`** is told of anything else cited that moved and that the call sees; of a question, only as `movesSeen` of `slice/question-reading` allows (item 839).
5. **`withheld`** is set by what the determination names and the call may not see, moved or not. Never by a move.
6. The other codes stay.
7. **A look settles what the member was shown.** The rest stays told to those who may hear it.

**Turned down.** *Comparing readings, or pinning each reader's own:* the notice's 5, 6, 8 and 10 show why, and what came back is lost. *Showing only how a norm reads now:* Bob chose otherwise. *One bare "look again":* against "naming its causes" (`cyhzyr`). *Giving the feeds a context that filters them:* a few bytes less, but determinations keeps each feed once for all readers, and would read it again for each.

## 3. The form: one type, three items

`ChangesSeen<Handle, Change>`: takes the handle, the call and changes; answers of each, in order, `seen` or `withheld`. It stands once, in **`substrate/time`**, with its long comment. `norms` and `norm-binding` import from time already, and it has room.

| Owner | Item | A change is named by | Seen by |
|---|---|---|---|
| `substrate/time` | `eventMovesSeen` | a cascade's source and its instant, as the flag and the record's feed give them | for a day: whoever read another day before than after, by what they see; for a participant: whoever sees the attestation that named them |
| `substrate/norms` | `normChangesSeen` | its position in `normsChangedAfter` | whoever sees the norm; or every norm, passage and event the fact names |
| `substrate/norm-binding` | `bindingChangesSeen` | its position in `bindingsChangedAfter` | whoever sees everything the fact names |
| `substrate/organisations` | **none needed** | the entries of `officesReadFor` | every reader of the office |

**Organisations.** An office is an entity of the registry, and none is hidden. `officesAsHeld` already tells any call the latest act on an office, by whom and when. So how it is read is nobody's secret, and there is nothing to ask. Only one sentence of `officesReadFor` changes: it says that it "is told to nobody".

It answers for time as well as for the others, since only the name of a change differs. `movesSeen` of item 839 has the same answers and stays as it is.

## 4. What bears on whether a norm applies, who tells it, and what must be kept

| Change | Told by | Can it be judged later? |
|---|---|---|
| a version declared that is another of the same instrument | `norms`, `declared` | yes, by the new norm |
| an amendment, repeal, override or incorporation, recorded or withdrawn | `norms`, with `on` (from success-records) | yes: a withdrawn row stays |
| that a version was known in force through a day at or after the act | `norms`, `known_through` | yes, the same |
| an adoption, imposition or benchmark, recorded or withdrawn | `norm-binding`, with `body` | yes, the same |
| the day of an event by which any of these begins or ends | the record's feed, `date_moved` | **only if kept** |
| the office came to be read as another | `officesReadFor`, one entry each | yes, it is open |
| the document an adoption or imposition cites was expunged | `norm-binding`, as `withdrawn`, from `sm-22-l` | yes, but for an event (below) |
| the same of a relation, override or known-through record; or of what a norm's period, copy or basis rests on | **nobody.** `sm-22-k` says "no reader's answer moves": true of the expunging, but the deletion before it moved them | has to be told: `withdrawn` of the fact, `expunged` of the norm |
| a norm superseded or released, a portion held, a force of its words | `norms` | bears on nothing here |
| a document released or limited | the record, `intake/capture` | not a change of the rule. A change that rested on it is told from then on to whoever sees it. One others rest on can't be limited (`normsResting`, `bindingResting`) |

**A document that is gone.** The record still tells to whom a deleted or expunged one was limited (`wholeRestriction`), and the passage keeps its id. `seenOrGone` of `substrate/time` judges by that today, for the calendar and the case checks. So norms and norm-binding need keep nothing for passages. What a **purge** took is seen by nobody, as in 839.

**What must be kept, in the change's own transaction:**
- `norms`, `norm-binding`: one column on the feed's row, for a fact that names an event: the ids of the attestations by which that event was seen. Without it the commonest case is lost: an adoption by a dated event, where the one document states both and is expunged. Then nobody sees the event any more. The row that tells of the expunging copies it from the one that told of the recording.
- `norms`: a consumer run that tells, once, of what an expunging ends, as `tellGone` of `sm-22-l` does (`marks` of `whenExpunged`).
- `substrate/time`: one row for each cascade's source and instant. For a day, the kinds of reader for whom it moved: which limited documents each is let in by, and which not; "everybody" in most cases. `movedSince` (`src/moved.ts`) works that out already and throws it away. For a participant, the attestation. No day and no word is kept. A cascade set off before the table was there is `withheld`; none is installed (637 (6)). `cascade` doesn't answer its instant, so time reads it from the record's feed, as `slice/question-keeping` does.

## 5. How determinations goes through the changes

It has most of it: `MOVED` keeps each feed's positions by the thing they are about, and every look keeps a mark of how far that went (`moves.ts`). No feed is walked from the look on.

1. **From the mark of the last look.** The newest entry of each feed is read once for the whole list. Where a determination's mark is as new, and nothing is left over for it (6), it asks nothing more. That is the usual case, and cheaper than `main`, which reads every norm anew each time.
2. **By what was pinned.** Else it looks up, in `MOVED` alone, what the look pinned: the norm and its portion, what overrides it, each norm that leads to it, each law and event. Whatever joined or left that chain since is itself a change on one of these. No owner is asked. A version declared since has to be looked for besides.
3. **By the call's own sight.** Only on a hit is the chain read, with the call's context: `forceOf`, `ownOf` and `boundBy` take one (they use the whole record's today). A law reached by an incorporation that Bo doesn't see is thus never spoken of to him, though he sees the law.
4. **Nothing is filtered by what the whole record knows.** `boundThroughout` and `isIdle` leave out a change that turned nothing. Used here, a hidden adoption that bound all along would keep an open withdrawal from Bo: the notice's 5. They stay for `standing` alone.
5. **The owner is asked once for each feed,** with all the positions of the determination, and `changed` is set by norm.
6. **What a look leaves.** At a look, the changes that bear by the whole record's sight and that the member could not be told of are kept by name (feed, thing, position). They stay told to whoever may hear them, until one of these looks. The same goes for the flag's events, by name, as in `slice/project-journal`; the flag is cleared once none is left. One that nobody can hear of (asked again with the whole record's context) holds nothing back.

**Cost, by reading, not measured.** Nothing new: 5 small reads for a list. Something new, elsewhere: some 5 to 15 look-ups by key for each determination. A hit: for each norm that was hit the reads that `standing` makes today, then one question. A list holds up to 200. The 2.7 s of the tried mend came of walking all events' moves; that can't recur.

**A look older than what the owners kept.** There is none for norms and norm-binding: their feeds and rows are never cut. In a copy put back a mark counts by its instant, as now. For time, see above.

**`DeterminationSeen`** has to hold the positions of these changes. Else a look could settle one that came after the page was read. So Bo's look may be refused once with "read it again" for a hidden change, as today (`343836`).

## 6. The cases

| Case | Told |
|---|---|
| An open statement moves the day | all, `event_moved` |
| The governing hidden paper gives way; Bo reads the 3rd throughout | Ann; Bo nothing |
| The day moved and came back before a look | those for whom it moved. The norms fell as well, so all who see the norm read "undetermined", with that cause |
| "Complied"; the open adoption is withdrawn: Bob's example | all, `changed` beside the norm |
| A hidden adoption is recorded, or withdrawn | Ann; Bo nothing, and `withheld` as before |
| An open adoption withdrawn, then or long before a hidden one recorded | all, for good, until a look |
| An open law changes that leads to the norm by a hidden incorporation | Ann; Bo nothing |
| Bo looks after a hidden and an open change | the open one is settled for all; the hidden one stays told to Ann |
| The document an adoption cites is expunged | whoever saw it, once the owner's consumer ran, some time after the deletion |
| That document is purged | nobody. The norm reads so, unmarked |
| The hidden paper is released later | the old change is told then, to all, where no look settled it |
| The office is read as another, and back | all who see the office |
| A second known-through record beside a first; an override of a rule long over | told, though it turned nothing. The mark says "something changed", no more |
| Two rules, one changed | the mark stands beside that one alone |
| A member who joins DUES later, or looks first later | by what they may see at the reading, against the last recorded look |

**The notice's ten.** 1, 2: Bo's day never moved, so `withheld`. 3: Bo doesn't see the adoption. 4: the assistant sees the norm, so it is told the cause. 5: the withdrawal is open and nothing hidden filters it; it stays told. 6: Bo read the 5th by open testimony and then the 3rd, so told; the adoption too. 7: each participant's correction has its own row, no event is walked, and old pins aren't read for this. 8, 9: Bo's own day before and after decides, whatever governed. 10: the open withdrawal is told by itself. By reasoning; none was run.

## 7. The bytes (limit 100,000)

| Contract | Before, with every open branch joined | Gains | After |
|---|---|---|---|
| `substrate/time` | 90,209 | 1,986 | 92,195 |
| `substrate/norm-binding` | 41,171 (`sm-22-l`) | 412 | 41,583 |
| `substrate/organisations` | 97,373 (`sm-22-j` with success-records) | 80 | 97,453 |
| `slice/determinations` | 89,918; 90,866 with `sm-22-v` | 758 | 90,676; some 91,600 with `-v`, joined by hand, since both rewrite `Stirred` and `NormShown` |
| `substrate/norms` | 98,396 (`sm-22-k` with success-records) | 546 | 98,942: fits |
| the same with `keptTexts` of `sm-22-s` and `-v` | **100,346: over the limit before this unit** | 546 | 100,892: doesn't fit |

**Norms, made to fit with no word lost.** Its head imports 44 names one by one from five files, each as `x as xImpl`. `intake/text` and others write `import * as reads from "./src/reading.ts"` and `= reads.x`. Doing so in norms saves 1,412: **99,480**, 520 under the limit. Nothing that anybody reads as a promise changes. If more is wanted, eight comments can be told shorter, by 442 in all, to 99,038: `NamedDetail` (171), `startNorms` (74), `DetailValidators` (61), `normsChangedAfter` (53), `keptTexts` (46), `NormHeld` (23), `takeUpInNorms` (12), `normDocuments` (2). I wrote these out; whoever builds should hold them against the old text. No cut has to go to Bob now. But norms has no room for the unit after this one.

`sm-22-s` or `-v` meets the limit first, if they join after `sm-22-k` and success-records. Whichever comes last should make the change of the imports.

## 8. Order, and one unit or two

**Two.**

| Unit | Packages | Waits for |
|---|---|---|
| 1 | `substrate/time`: the type, its item, its table | nothing: no open branch changes its contract. Can begin now |
| 2 | `norms`, `norm-binding`, `organisations` (one sentence), `slice/determinations`, `slice/success-records` (its `flagged` asks the same two items); apart: `edge/words` | unit 1; success-records with `dt-1` (`on`, `body`, `moves.ts`, `forces.ts`); `sm-22-k` (norms' consumer); `sm-22-l` (norm-binding's, stands on success-records); `sm-22-g2` and `sm-22-v`, whose text of `Stirred` this one takes the place of; `sm-22-j` for the sentence alone |

As one unit it would be six packages. In the first unit the item has no user until the second. `slice/question-reading` becomes a dependency of determinations; success-records has it already. `app/plane` needs nothing: norms' consumer is registered by K already.

`edge/words`: `norm_reads_otherwise` becomes "Something about whether a rule it names applies changed." for `stirred`, which stands for the whole; beside the norm the page says "Something about whether this rule applies changed."

**Closes** `nn1h913mj` whole and `njyba7fef`. Not `nscep1k0p` nor `n21zcw8gs`. To raise when the Matter page is drawn: a flag older than 30 days (`92rbqw`), and that `flagged` doesn't name the thing.

## 9. To be decided

1. **Beside the norm.** `fgqh1e` wants the mark beside the norm; the code among `stirred` alone can't say which. Hence `NormShown.changed`, with the code kept.
2. **Whose look settles.** Item 891, reading (3), says the mark stands "until somebody looks again, whoever that is". Arch's later decision says a look settles only what that member was shown. I followed Arch. The reading in 891 has to be changed with it, and `fgqh1e`'s "until somebody looks again" read as somebody who was shown it.
3. **Organisations' item** is not needed, against what was assumed.
4. **Norms tells of an expunging,** against `sm-22-k`'s note that nobody is told. It bears on whether a determination fell, too: an override that went so counts as one change more, as an adoption does since `sm-22-l`.

All four look technical, or a reading of what Bob said. None seems to need a new question to him; the second changes a reading that he was shown.
