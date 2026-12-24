# `slice/understanding`, written anew as three packages: the design before the code

24 December 2026, for the building sessions and their workers (harvest map §6 items 482, 483, 496, 497, 517). Read: the contract whole (112 KB), the canon it cites, `understanding.md`, its two reports, `faults-splitting.md`, `faults-causes.md`, and the items used of the packages beneath (docket, docket-signing, publication, capture on their open branches; inquiry with `inquiry-build.md`). The thrown-out code and tests were not opened, nor the list of their 36 findings, which is on their branch alone; nothing was run.

**In short.** The settled line in three is right and clean: `slice/understanding`, `slice/reevaluation`, `slice/aspirations` (§6). Sixteen facts need one holder (§1), seven things a table (§2). Thirteen points are settled first (§5); one may be Bob's (C12). Two need a small change beneath: `slice/docket-signing` (C9) and `slice/inquiry` (C10).

*U*, *R* and *A* below stand for the three.

## 1. Facts asked for in more than one place

Everything else asks the function named. Names are proposals.

**In each of the three**

**F1. What may this call know of a project?** Four questions, never one for another:

| Question | Answered by | Asked for |
|---|---|---|
| has the caller joined it | `position` | acts; `noticedFindings`, `noticedDecisions`, `adoptedInto` |
| may they read its thinking | the call's sight | dead ends, decisions in `pursuit`; C12 |
| may they learn of it | `fence` | links to a goal; a hypothesis held in it |
| is it hidden now | `HiddenReader`, `null` counting as hidden | `keptTo`, `proposal_kept`, `proposal_not_kept` (C1) |

*Never* kept from an earlier answer.

**F2. What did a member write, and do the words still stand?** `words(act)`, over one table for every text, with its act, author, draft mark and, once expunged, its tombstone.
- *Asked by:* every read that gives a `Written`, `wordsKept`, `expungeWords`, the consumer for documents gone, search, export.
- *Never:* a second copy of a text, in an item, a feed or a kept cause; "gave no reason" for a reason that was expunged; a machine's mark dropped or shared by two texts.

**`slice/understanding`**

**F3. May this call see what is named, and that it is there?** `matterSeen(ctx, matter)`, over `heldAndVisible`, for a record and for a passage's document alike.
- *Form:* each matter is kept with how its document was limited when it was named. Once the owner answers "unknown" to everybody because the thing was removed, that decides, as in `inquiry-build.md` F1 (C5).

**F4. May this call see this hypothesis, or this proposal?** `hypothesisFor(ctx, id)`, `proposalFor(ctx, id)`, the only doors. The question is seen (`questionOf`); `fence` is open for its project, if any; F3 holds for every matter of **every** form it ever had.
- *Asked by:* all reads and acts on either, bearings and the side-by-side, the row resolver, the dimension's walk and search, items, `fromFinding`, `noteBecame`, `wordsKept`.
- *Never:* `not_the_holder` or `hypothesis_withdrawn` before sight is asked.

**F5. How does this proposal stand for this call?** `decidedFor(ctx, proposal)`: the decisions this call may see, by T2. Open means that there is none.

**F6. Is this noticed now, and may it be shown?** `noticedNow(ctx, key)` -> the finding, `no_longer`, or `unread`.
- *Asked by:* `noticedFindings`, `readNoticed`, `noticedDecisions`, `adoptedInto`, the three acts on a finding, `fromFinding`, items.
- *The gate:* the owner's own list says the rate (`detectors`, `interestChecks`, `patterns`); a registered source states it. One form, an exact decimal. An obligation overdue is a plain derivation and has none.
- *Never:* shown where the rate is unknown, too high, or couldn't be read. (A mend of the old code let it through when the source was silent.) Silence is `unread`, never `no_longer`.

**F7. What did this project last decide on this finding, and was more found since?** `lastDecision(key, project | null)`; `foundSince` by C7. *Never* turns on another project's.

**F8. Which question was made of this finding, by whom?** `askedAs(key, project | null)`: a row that holds a random name for the pair, given to `openFor` as `of`. *Never* a name worked out from the key or the project, which others could work out too.

**`slice/reevaluation`**

**F9. What moved under this question, and is it answered?** `causesOf(ctx, question, versions)`, T4. It is worked out from everything (`chainOf`, whatever the call may see), then filtered once.
- *Asked by:* `reevaluationOf`, `reevaluations`, `reachedFrom`, `recordReevaluation`, `causesOn`, the closed list, both items, the consumer.
- *Form:* one cause for each move of each thing, with every leg in `through`; `reachedFrom` and `causesOn` are filters over it. A **closed** cause passes the same filter as a standing one, and its member's words are looked up at each showing, never kept with it.
- *Never:* two causes for one move, one from inquiry's condition and one from the record's flag; a leg not `seen`, in `through` or in `unread`; an empty answer where something couldn't be read.

**F10. Is this a finding, for this call?** `findingFor(ctx, question)`: concluded on its own, published, or concluded on by a project the call may learn of (C12). From `questionOf`, `editionsOfFinding`, `projectsDrawing`.

**F11. Which published editions speak for it now?** `editionsNow(question)`: for each case the newest edition that has the finding, unless withdrawn, deleted, or withheld as a whole or in this finding (C8). For `weakened`, `conflict_found` and whose owners are told; `contested` alone goes by the edition that the filing names.

**F12. Which conflicts does a published finding not disclose?** **Held beneath,** by `slice/docket-signing` (C9). Who may see both sides is asked of `slice/contradiction` in the reader's own call.

**F13. Who is told of a moved finding?** `toldOf(ctx, question)`: whoever `toldOfFinds` names, and the member who concluded it, else who asked it; once that member is inactive, everybody who sees it. For a published one, `owners` of the project of each edition of F11, and nobody else.

**`slice/aspirations`**

**F14. May this call see this aspiration, and may the caller change it?** `aspirationFor(ctx, id)`, `mayChange(ctx, scope)`. The team's needs an administrator, a project's a joined member with contribute, one's own any session. A dead end of one's own needs no contribute either: `recordDeadEnd`'s `capability_missing` is for the others.

**F15. Which aspirations are in force here, and does work over this serve one?** `inForce(project | null)`, less the departures, and `directs(aspiration, over)`, by entities, questions about them, and documents placed in its progressions.
- *Asked by:* `aspirations`, `workServes`, `servesMine`, `contacts` and `NoContact`.
- *Never:* the order of any evidence; which one it was; a member's own in `workServes`.

**F16. Does this project's objective serve this goal, and since when?** `linksOf(goal)`, with every link and unlink. Asked by `Goal.objectives`, `linkObjective`, `pursuit`, `PursuitSource.projects` (C13). *Never* moves `Goal.changedAt`.

**Beneath, not here:** a question's sight, asker and limit, and what a leg has become (`slice/inquiry`); persons named (`personsNamedIn`); litigation holds (`askHold`); who may see a filing (`slice/docket`) or a flag (`slice/import`).

**What a copy put back knows.** Everything but private notes, proposals not taken up (those set aside too), runs, and the consumers' positions. So the names of F8, F3's limits, closed causes and what a decision said all travel, and a key is a plain digest of stable ids: a salt that stayed behind would cut decisions off from what they decided. The feeds start past the last position given, kept in a row that leaves.

## 2. What goes through several states

**T1. A hypothesis (U).** `held`, `withdrawn`. Revised: still held, `was` compared in the transaction; bearings made before are marked so. Withdrawn: the hunch no longer joins; bearings stay and none is added; no way back. *Words expunged* is apart from the state, and ends for the present words with a revision. Its project purged: seen by nobody at once, then removed. Its `project` never changes; whether it is kept there follows the project as it is today.

**T2. A proposal (U).** It has a list of decisions, each with the side it was made on, and is open to a call that sees none of them.

| Proposal | Act | Decision kept for | Open afterward to |
|---|---|---|---|
| the team's | `takeUpHypothesis`, project `null`, or one not hidden | everybody | nobody |
| the team's | the same, for hidden project P | those who see P | everybody else, another hidden project included |
| the team's | `setHypothesisAside`, by whoever finds it open | everybody | nobody |
| kept to hidden P | `takeUpHypothesis` for P; `setHypothesisAside` | those who see P | nobody |
| kept to hidden P | `takeUpHypothesis` for another or none | refused: `proposal_kept` | |
| kept to hidden P | `takeUpHypothesisForTeam` | everybody who sees the question | nobody |
| any | words expunged, or a document gone | everybody | nobody; it reads as `null` |

- P made discoverable: the proposal is the team's (`proposal_not_kept`), and a decision made for P is everybody's. P hidden again: both turn back, since they are read and not kept.
- Nothing leads out of set aside.

**T3. Something noticed, for one project or outside any (U).** The state is F7's last decision with F6.

| From | Act or event | To | With it |
|---|---|---|---|
| open | `decideNoticed`, `askOfNoticed` | adopted, asked, deferred, set aside | what it said, whole; that project's item ends |
| any of the four | another decision | that one | the earlier stays, `last` false |
| any of the four | an instance this member's decision didn't cover (C7) | open too, the decision beside it | the item is back |
| any | the check finds nothing, is switched off or replaced | `no_longer` | decisions stay; no item |
| any | the source doesn't answer | `unread` | nothing is concluded; named in `unread` |

For a finding of no project: a project's decision ends the item for its own members alone, and a decision outside any project ends it for the rest. `surfaceNoticed` decides nothing.

**T4. A cause (R).** *Standing* is worked out at each reading; *closed* is a row; a closed cause whose thing moves again is another cause, by its id.

| Causes | Read from | One move is | Ends by itself |
|---|---|---|---|
| inquiry's conditions, `superseded` told as `later_edition`, `stale` as `calculation_stale`; `read_again` is none | `chainOf`, live basis and each accepted version, the first level alone | `LegMove` | when the condition does |
| `source_moved`, `annotated`, `date_moved`, `participant_corrected` | the events under the record's flag | the event | when the flag is settled |
| `rests_on_weaker`; `weakened` | the letters now against `cited`, or F11's | each fall, counted (C3) | at the letter it was, or stronger |
| `found_wrong`, `_unseen` | `marksOn`, in the reader's call | candidate and instant | when reopened |
| `conflict_found`, `_unseen` | F12 | the candidate, each time it begins | when disclosed by an edition or entry, or resolved |
| `contested` | the docket's filings of that case | the filing, each time it begins to contest | when restated or taken back |
| `flagged` | `slice/import` | the flag | when cleared |
| `record_flagged` | T5 | the event | when the flag is settled |

- An id is a digest of the question, the code, the thing and the move; never of a leg, a version or a role, so that one move reached by three legs is one cause.
- *Counted:* the 30 days run from `since`, else from when the consumer first saw it; closing ends them, a new move starts its own.
- The `_unseen` causes are for a session alone, never the assistant.

**T5. The record's flag on a question (R).** Its events are each matched to a cause of T4 by thing and kind.

| Flag | Then |
|---|---|
| none | nothing |
| an event matches a cause that stands | that cause says it; no `record_flagged` |
| an event matches no cause, standing or closed | `record_flagged`, if the call may see it |
| every one of its events, unseen ones too, matches a closed cause, and the flag still stands | `record_flagged` for the newest, else nothing could ever clear it |
| the act closes the last of them | `settleFlag` in the same transaction, with the flag as read there |
| an event the member may not see is among them | theirs are closed; the flag stands for somebody who sees it |

**T6. Aspirations, goals and what ties them (A).** Aspiration `held` -> `retired`; goal `open` -> `closed`; nothing leads back. Two things go both ways, each time by a new act: a project departs or returns (`departure_unchanged`), and an objective is linked or unlinked (`link_unchanged`; refused on a closed goal). Retiring leaves the goals; new ones under it are refused, dead ends aren't.

**T7. What an expunged document leaves (all but A).** gone -> *nobody is answered the words*, at once, by asking the record at each read -> removed, with a tombstone in the name of whoever expunged it; or, on the confidential ground under a hold, waiting for the release. An open proposal closes at the first step. The tombstone is written last, so a stop midway runs again.

**What each act tells** stands in one table in each package, `effects(act)`: the feed's row, items begun and ended. No act tells by itself.

## 3. One spelling

- **A matter:** a record's id; or a passage as document **and** address.
- **What is weighed:** a passage that is also a leg of the question is one row, the leg's.
- **A finding's key:** source, check id, version, project. A registered source's name is part of it, and no name may be one of the four built in.
- **A pair of aspirations:** ordered by id, whichever way it was asked.
- **A rate:** one reader; two owners give a number, a third gives text.
- **Labels that others choose** (checks, sources): keys of a `Map`, never of a plain object.

## 4. Where two acts meet

Every act reads and judges, then reads again in the transaction what it decides by, then writes without waiting.

| Pair | Must come of it |
|---|---|
| holding or taking up, and the question divided or a document limited or expunged | judged again in the transaction: refused, or held under the new limit |
| two members take up one proposal on the same side | the second `proposal_unknown` |
| take-up for hidden P, and one outside P | both stand (T2) |
| `askOfNoticed` twice, or beside `surfaceNoticed`, in one project | one question; the second has `already` |
| closing a cause, and the same thing moving again | the old id is closed, the new cause stands |
| two members close one cause | the second `cause_unknown` |
| closing, and a new event under the flag | the closing stands, the flag too (T5) |
| retiring or closing, and a revision or a link | the second is refused by the state |
| linking or deciding, and leaving the project | position is asked again in the transaction |
| expunging, and an act that quotes the words | nobody writes back a text read before |

## 5. What the contract contradicts

**Settle before code.** C12 may be Bob's; the others are technical.

- **C1 (U). Nothing given at the start tells whether a project is hidden now,** though `keptTo` is "the project it is kept to because that is hidden now" and `ProposalKept` turns on it. `fence` answers `open` alike for a hidden project one belongs to and a discoverable one. *Add* `hidden: HiddenReader` to the start.
- **C2 (R). `rests_on_weaker` hangs on "since".** "reads weaker on an axis than when the leg was cited, and a member has acted on that question since". Counted from the citing, any old act would do, and news would run two hops at once (`byg757`). *Should stand:* "and no cause stands on that question which is newer than the last act of a member there on its basis, its conclusion or a cause. A cause whose date isn't known counts as newer until it is closed."
- **C3 (R). A closed fall in strength that recovers and falls again to the same letter has the same id,** so it stays closed, though "a later move has another". It can't be told at a reading. *Should stand,* on `CauseId`: "For a strength, each fall is counted as `understanding-moves` meets it; one that came and went between two of its readings isn't known." "Never taken from here" then excepts this count.
- **C4 (U). Nothing tells capture that a hypothesis rests on a document** about to be limited. `72kdx3` refuses the limit "where something outside those projects rests on it"; inquiry, steps, contradiction and publication each offer a `restingReader`. *Add* one: "the hypotheses that stand, and the judgments of how something bears on one, seen by somebody outside those projects, that name one of the documents. What only the machine proposed rests on nothing." *Users:* the root.
- **C5 (U). A hypothesis that names something removed is seen by nobody,** its holder included: "Only those who see everything it names, or named in any earlier form, see it", and what is gone is seen by none. Then nobody could withdraw it, or revise it as `expungeWords` foresees. *Should stand:* "What was removed since counts as seen by whoever could see it as it was last limited."
- **C6 (U). `askOfNoticed` with `already` may leave the finding undecided.** "The finding is then decided as `asked`", but with `already` "nothing given is written". A finding the assistant surfaced a question of could never be decided as asked. *Should stand:* "nothing given is written, but the project's decision `asked`, naming that question, where its last decision isn't that already. A question no member has asked yet stays so: `takeUpQuestion` asks it."
- **C7 (U). A decision shows what its reader may not see, and "more was found since" has no measure.** `NoticedDecided.said` is what the *decider* saw, and is `null` for two causes only. *Should stand:* "`null` too where the call may not see everything that rests under it". And `foundSince`: "whether the check has now, for this call, an instance that the member who decided was not shown." For this the decision keeps every instance's key, not the newest 200.
- **C8 (R). Which edition a published finding is held against isn't said,** nor what of one withdrawn or withheld. `weakened` gives `frozen`, which an order may withhold (`t5w5rx`). *Should stand:* `weakened` and `conflict_found` "are told of the newest edition of each case that has the finding, unless it was withdrawn or deleted, or an order withholds it or what it says of the finding".
- **C9 (R, and `slice/docket-signing`). "A conflict it does not disclose" would be worked out twice.** `docketOwes` works it out already, and each of its three readings found a serious fault there. *Add there* `undisclosedOf(signing, edition, finding, after) -> { conflicts: { candidate, since }[], next, whole }`: "Internal: it applies no sight." Then "does not disclose" reads "that neither it nor an entry of its docket discloses". *Cost:* `slice/reevaluation` waits for that package, and depends on it. *Users:* `docketOwes`, by the same function.
- **C10 (R, and `slice/inquiry`). An empty `reevaluations` can be false.** Its promise is "the findings with a cause that stands", but no feed tells of a document taken out of use, a norm superseded or an obligation revised: the consumer comes round to them. `rmtb4v` forbids an unearned silence. *Add* `asOf: Instant` to the page: "the earliest time at which any finding the call may see was last looked at whole". *Add* `flagged` to inquiry's `QuestionChanged.what`, now that it is written anew; the rest comes by turns, each finding once a day (chosen, not measured).
- **C11 (U). A money detector's result has no version** (`Noticed`), though the key is "one check, at one version". A decision on an old version would answer for a new one. `substrate/money` should state it, as `CheckNoticed` does (asked for in `understanding.md`, still owed).
- **C12 (A, R). Possibly Bob's: every member reads what a discoverable project they aren't in is after.** `Aspiration`: "A project's is seen by whoever may learn of the project"; `Departure` likewise, with its reason; and `reevaluations` lists a question because "a project the call may learn of has concluded on" it. `f0w48t`: a member who takes no part is told "they are not a participant, with the project's id and name and nothing else". `slice/projects` keeps to that for the project's own thinking (`NotForYou`). I hold that the canon settles it. *Should stand:* "by whoever may read the project's thinking", in all three, and `aspirations` refuses as `NotForYou` does. A goal's link still names the project. *Tradeoff:* two aspirations that meet are then shown to fewer. If `h0msnz` ("the departure is shown as a statement about the work") is read as shown to all, it is Bob's.
- **C13 (A). `pursuit` forgets.** What was adopted or requested is in it "where the project's objective serves a goal under the aspiration": unlinking would take it out, though the record "survives" (`7wj7d7`). *Should stand:* "serves, or has served".

**Not contradictions, but traps.** `wordsKept` and `expungeWords` are names that `slice/projects` and `slice/looks` have too; the division gives new ones (§6). "Every leg" has a row in `weighSideBySide`, but not one the call may not see. The notice `n11w73vxx` on `fz5105` (which addresses the assistant may ask to have captured) changes nothing here: `proposeHypothesis` captures nothing, and what it holds stays apart until a member acts. The citation goes to `slice/understanding` alone, whose pull request closes the notice.

**Known faults.** `faults-on-main.md` and `contract-findings.md` have none of this package. Of the 21 defects of the old code, known here by class: what members may not see (most): F1, F3, F4, F9, C7. A false cause beside the right one: F9 and T5. The gate when a source is silent: F6. Words that outlive an expunging: F2 and T7.

## 6. How it is divided

### The three packages

| Package | It alone decides | Needs of the others | Contract, KB | Source, KB |
|---|---|---|---|---|
| `slice/understanding` | who sees a hypothesis; what became of a proposal; what was decided of something noticed; a private note | nothing | 68 | 195 |
| `slice/reevaluation` | what moved under a finding, whether it was looked at, who is told | types of texts and acts | 32 | 115 |
| `slice/aspirations` | what is in force, what work serves, what a pursuit left | the same types; `NoticedKey`; `decisionsBy` | 37 | 100 |

**The line holds.** There is no cycle, and less crosses than `faults-splitting.md` thought: whether a question is open is inquiry's to say, so reevaluation needs only types.

| Section of the contract | KB | Goes to |
|---|---|---|
| opening, binding, shared | 16.4 | anew in each; `ActId`, `Written`, `Wording`, `TextMalformed`, `Moved`, `PositionMalformed` and `TEXT_MAX` are understanding's, imported by the others |
| hypotheses; what bears; the system's own; notes | 29.0 | understanding |
| what a finding rests on has moved | 13.5 | reevaluation |
| aspirations; goals; what pursuing left | 20.3 | aspirations |
| what the system noticed | 15.7 | understanding |
| what members are told | 4.8 | the first two kinds and `UNJUDGED_DAYS`: reevaluation; the others: understanding |
| every text kept, and removing | 4.0 | each its own, under its own names: `hypothesisWords`, `expungeFromHypotheses`; `reevaluationWords`, `expungeFromReevaluations`; `aspirationWords`, `expungeFromAspirations` |
| for the packages below | 3.8 | `isHypothesis`: understanding; the rest: aspirations |
| for the packages above | 4.9 | `hypothesisOf`, `adoptedInto`, `noteToShare`: understanding; `causesOn`: reevaluation; `goalOf`: aspirations; the two feeds: each its own |

Consumers: `understanding-moves` becomes `reevaluation-moves`; each package has its own for what was purged, and the first two for documents gone.

**Across the lines**

- understanding offers `decisionsBy(understanding, ctx, projects, before, limit)`: adopted, deferred, set aside, newest first, for `pursuit`. It must never give one to a call that may not read that project's thinking, nor give a reason.
- reevaluation's start takes `serves: (question) => Serves`, which the root fills with `workServes`, for the order of its consumer's work alone. So it doesn't depend on aspirations.

**What each user changes.** `slice/projects`: `Cause`, `Unread`, `causesOn` from reevaluation; `OpenGapReader`, `PursuitSource`, `workServes` from aspirations; three handles in place of one. `slice/action`: `PursuitSource` from aspirations; three feeds of what was expunged under a hold. `slice/case-preparation`: reevaluation's handle in place of understanding's. `slice/assistant`: nothing. `slice/determinations` (reevaluation's feed) and `slice/network` (all three) name none yet. `slice/inquiry`: `flagOf` and `settleFlag` are "for `slice/understanding` alone", now reevaluation. `slice/import`, `docket`, `contradiction`: comments, when next changed. The root: two packages more to start; C4's reader.

**The canon:** two package entries beside `8yp0rz`, whose text is divided; `py1ncz` says "four packages" with "`slice/understanding` beside them", and gets the two names; the keys of `CLAUDE.md` divided.

### For building

**Order:** the three contracts and C9's and C10's changes, read whole by a worker who didn't write them; then understanding and reevaluation side by side; aspirations once `decisionsBy` stands, or beside them over its type. `slice/projects` waits for all three. Reevaluation needs the new inquiry's `chainOf`, `flagOf` and `settleFlag`.

| Package | Sections, in order | Source, KB |
|---|---|---|
| understanding | 1 spine: tables, F1 to F4, texts, `effects`, handle | 45 |
| | 2 hypotheses, bearings, the dimension and search | 45 |
| | 3 proposals and work (T2); private notes | 40 |
| | 4 what was noticed (T3): the four sources first, then decisions and questions | 50 |
| | 5 items, removal, consumers, feeds | 15 |
| reevaluation | 1 spine, F10 to F13, the ids | 25 |
| | 2 `causesOf`, T4, T5: one worker | 50 |
| | 3 reads, the act, the consumer, items, removal, feeds | 40 |
| aspirations | 1 spine, F14, F15, declaring to departing, contacts | 50 |
| | 2 goals, links, dead ends, `pursuit`, slots, `workServes`, removal, feeds | 50 |

Sections 2 to 4 of understanding run side by side over section 1, which the lead alone changes. The other two fit one writer each, with a lead. Words and wiring last. Tests: some 60% of the source again. Each package is read whole twice (rule 14); understanding in two parts, 1 to 3 and 1 with 4 and 5.

**For the research workers first:** what `wholeRestriction` and `documentsGone` tell of a removed document, and in a copy put back (F3, C5); whether `LegMove` is the same in a copy put back, else every closed cause stands again (T4); how `kernel/store` clears rows with a purged question or project (T1); which of `workServes`' questions can be answered without waiting (F15); how what one check found is paged from each of the four owners (F6), still owed in part.

## 7. The tests worth writing first

1. **F4 in every read, item, search and refusal:** a hypothesis whose *earlier* form named a hidden thing, compared field by field with none at all; again once the document is expunged.
2. **T2 walked** by three readers: in P, in another hidden project, in neither; then P made discoverable, and hidden again.
3. **T3 walked,** with a reader who sees more or fewer instances, a source that fails, and a gate closed, unmeasured or silent.
4. **T4 walked:** each code standing, closed, moved again; one move by three legs is one cause; the exact list each time, not that the right one is in it.
5. **T5 walked,** ending each time with the flag cleared or a cause that can clear it.
6. **C2 and C3:** three questions in a chain, the lowest weakened; a fall closed, recovered, fallen again.
7. **F9 for a reader who sees less:** a flag on an edition that only a hidden question cites, a withheld leg, the assistant on each `_unseen` cause; standing and closed.
8. **A hidden project changes nothing** in any answer to an outsider, goals' dates included.
9. **F15:** every list of evidence equal before and after an aspiration is declared.
10. **Expunging:** one word put in every text, one act, then every table, item and feed searched for it; and a document gone, under a hold and without. A deleted private note leaves nothing.
11. **The pairs of §4,** each begun before the other's transaction.

## Decided by the coordinator (Port #11, 24 December 2026, under items 208 and 243)

- `slice/reevaluation` depends on `slice/docket-signing` for what is undisclosed (C9): the fact has one holder (rule 16). *Tradeoff:* it is built after that package has merged.
- `flagged` in `QuestionChanged` (C10) goes into `slice/inquiry`'s contract with that package's own changes, before its code.
- C12 stands as read here: `f0w48t` settles it.
