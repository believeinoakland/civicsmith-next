# `slice/plans`: the design before the code

24 December 2026, for the building session and its workers (harvest map §6 items 482, 496, 497, 517). Read: the contract whole, its canon, its notes and their two blind checks, the designs beside this one (escalation's included), and the items used of the packages beneath. Of the old repository only the requirements were read. This package never had code; nothing was run.

**In short.** One package. Fifteen facts need one holder (§1), nine things a table (§2). Of seventeen points of the contracts (§5), twelve must be settled before code, and one may be Bob's (C3). The worst: a suspected matter can never become a determined one, so what was done for it is lost to it; a plan would stop the team from ever dismissing or dividing a question it is about, a closed plan for good; a colleague who sees less strips from an option what they can't see; and nobody can say when a phase "after" another starts.

## 1. Facts asked for in more than one place

Two views are never mixed: the caller's (`eyes`, made once a call), for what is *shown*; and `whole` (C6), for what the consumer compares.

**F1. May this call read this plan, and act on it?** `planFor(ctx, id) -> { reads: "sees" | "opened", acts } | unknown`, the only door to a plan and everything in it.
- *Form:* the record's own restriction to the project, or none; else `registerOpened`'s answer, for looks alone, `null` being closed, with `tellsOfSource` asked of each act's words and each thing named. Acts then ask session, contribute, and, where there is a project, joined.
- *Asked by:* every op, item and search, `planReader.seen`, `planMarkable`, the resolver of `MATTER_ID`.
- *Never:* a position code before sight; `opened` for an act or a reminder; a page place or count that differs for a plan the call can't see.

**F2. May this call see what a plan names?** `eyes.see(ref) -> thing | withheld`, for a question, determination, reply, action, escalation, norm, entity, event, duty, clock, hold, watch, earlier plan, or the document a date's commitment cites. Every answer is built through one `show(...)`, which sets `withheld` by itself.
- A matter not seen is left out whole, with each comment, mark, history act, check, date and timeline row on it, and its id in `serves`, `starts`, `PlanNote.on` and proposals.
- *Never:* which or how many; a list shortened without `withheld`; a word (`fixed`, `ended`, `acting`) that turned on something the call can't see (F5).

**F3. Which matter is this, and is it one to plan for?** `matterKey(about)`, and `liveOf(matter) -> boolean`.
- *Form:* the question's id; or the determination's id, the norm and the parsed portion. Not live: a question deferred, dismissed or divided; a determination superseded.
- *Asked by:* `matters_malformed`, `matter_not_live`, `matter_planned`, C1's change, `none_live`, `matters_not_live`, `MatterShown.live`, `plans({ about })`, `reached` (F9), documenting.
- *Never:* not live because somebody concluded the question.

**F4. How well is it borne out, and may it be an infraction?** `groundOf(matter, eyes) -> { support, infraction }`.
- *Support:* a question, `hypothetical`; a determination that reads `undetermined` now, `undetermined` (C14); else `short` if one finding is short by `ShortReader`, `undetermined` if one can't be told or seen, else `established`.
- *Infraction:* of a question, what a member said last; of a determination, `NormShown.determined`, never `outcome`.
- One fold over it, `weakest(matters)`, gives `OptionSupport`, `suspectedAlone` and `outward_on_suspected`. Where the plan withholds anything from the call, each of these reads `undetermined` unless what is seen decides it.

**F5. What has been done about this matter, and when?** `doneFor(matter, eyes) -> dated facts, each with what it turned on`: an account drafted; one approved and standing; a chance to fix sent; anything else sent; the escalation picked, its stages and state; a cure standing.
- *From:* the actions of the plan's options that serve it (kept here), `textsOfAction`, action's `sendingsOf` (C7), `escalationsOf`, `determinationOf`'s cures. *The escalation picked:* the one open or suspended, else the newest.
- *Asked by:* `stands`, `offers` with `after`, `documenting_not_begun`, a phase waiting on a matter, `offer_unknown`, `whereItStands`, the timeline.
- *Never:* a sending taken back; an approval taken back; an action of another plan; `acting` from an action's *state*, which a member may move with nothing sent. Where a fact was withheld, the word it could turn reads `undetermined` (C4).

**F6. Has this phase started, since when, and is its checkpoint's day come?** `startOf(scenario, phase, eyes) -> { started, on, day }`, by T4. *Asked by:* the page, `CheckpointNotDue`, the item, `date_before_phase`, `whereItStands`, the timeline, `phase_opened`. *Never* a stored start; "not started" for what is withheld.

**F7. Which day of the plan's own is due, and who is told?** `daysOf(plan)` and `toldOf(day)`, by T5: whoever took it up last, else who laid it out or set it, while they are joined and active; else the project's active owners; for a plan of none, unassigned (`0rc6yv`). `with` on the page, the items and `plan_days_of_one_who_left` come from these.

**F8. When is an option's date due, and is it the same as one on the action's clock?** `dateNow(option, key, eyes) -> { due, onClock }`.
- *Form:* the same date is one certain day equal to one certain day, on the option's own action, not settled. An uncertain or undetermined one is never the same as another.
- *Asked by:* the page, `date_passed`, `date_before_phase`, `DateOnClock`, the reminder's item, the consumer, the answer of `startOption`.
- *Regulated* is a rule's or the body's own commitment; never the team's window, a dependency or a day the other side stated (`qmmacp`).

**F9. Which plans does this reply reach?** `reached(action, project, linked) -> plans`, open and paused, in the contract's order (`PlansConsumer`, `replyFollower`). One body for the consumer, the follower and `beforeReply`. *Never* shown: the follower and `beforeReply` keep only F10's.

**F10. May this member ask for options here?** `mayAsk(ctx, plan)`: F1's `acts`, and the plan open. A paused one: by hand yes, by a reply no. Asked by `askForOptions`, `beforeReply`, the follower, `startedByReply`, and what the Status after a reply offers.

**F11. What would refuse starting this option?** `judgeStart(ctx, plan, option, whyFirst) -> codes`, in one order, for `beforeStartingOption` and `startOption`.

**F12. Whose words, and are they gone?** `written(act, slot, eyes)`. One row for each slot of an act. The bundle's document, the record's notes, search, items, the feed and the closing copy hold the act and slot, never a copy. A dependency's `why`, inside an option's basis, is such a slot. The one copy is a proposal's text beside the option adopted from it, and expunging either act empties both.
- *Another package's words:* the closing copy would freeze an action's (`waits.basis` holds a `why`), out of reach of that action's expunging. It keeps the date's id and its day, and reads the basis anew.
- *Never:* "nothing was given" for what was removed (`removed: boolean`, as `slice/escalation` C12).

**F13. Is this the machine's, from which run?** `originOf(proposal)`, kept with the proposal and copied at adoption, never taken from the caller, and never passed on to `createFor`.

**F14. Which marks stand, for this reader?** `marksFor(ctx, plan)`, by T7. Asked by the page, `OptionShown.marks`, `next_routes`, the Status, and `decideOptions` for what it settles.

**F15. What was this member shown?** `seenOf(ctx, plan)`: a salted digest of what the call sees of title, state, matters, wants, options, dispositions, scenarios, judgments, rhythm and marks. It covers nothing withheld, and not what moves by itself or only adds: a day passing, notes, preparation, taking up, another package's facts.

One function each, too: the team's day (`null` giving `undetermined`); the plan's actions, kept here.

## 2. What goes through several states

**T1. A plan.**

| From | By | To | With it |
|---|---|---|---|
| none | `openPlan` | open | matters, their keys, the link to a reply |
| open | `paused` | paused | its own days stop being due; the day to look again |
| paused | `resumed` | open | its days come due again; a review day that passed meanwhile is not told |
| open, paused | `closePlan` | closed | the copy frozen; keys freed; T5's items end, reminders stay; following's question falls due |

Nothing leads out of closed; there, only expunging, a member's own reminders and setting a proposal aside go on. While paused every act is open, starting included.

**T2. A matter.** Suspected; determined; taken off.

| From | By | To | Kept |
|---|---|---|---|
| suspected | C1's change | determined | id, wants, options, actions, reply, watch links; the question beneath |
| determined, superseded since | C1's change | determined, by the one that took its place | the same |
| either | `matter_removed` | taken off, for good | the options that serve it, which show it no more; the reply's link; its history |

Its key is free once it is taken off or the plan closes. Added again it is another matter.

**T3. An option.** Two things that don't mix. *Disposition:* any to any other by `decideOptions`, the same again included, which settles marks. *Started:* once, from chosen, for good.
- Declining, blocking or reopening a started one changes nothing of its action. An action abandoned or taken back doesn't free the option: another is written.
- A chosen one declined later stays in its phases as they were laid out.

**T4. A scenario, a phase and its checkpoint.** A scenario: laid out, again (the earlier kept), set aside, restored. A phase starts on the later of the day it was laid out with that start, and:

| `starts` | the day |
|---|---|
| `start` | that same day (C3) |
| `after` another | C3 |
| `judged` | of the judgment that stands, if it is that one |
| `matter` | the first that F5 gives for the word or stage |
| `occurrence` | of the recorded change to that state (`stateKnownOn`, `transitionsOf`) |

- *Once started it stays so* though the matter or duty moves on: an answer that comes late doesn't close the step its absence opened. It goes back only where the entry it rested on was taken back or the judgment was replaced.
- *Checkpoint:* no day yet; ahead; due; judged; judged anew. Judged counts only while its phase is started, its scenario not set aside and its condition word for word the same. Laid out with another condition: due anew, by the same day.
- What hangs on something withheld reads `undetermined`, and so does all after it.

**T5. A day of the plan's own.**

| Day | Due when | Ends |
|---|---|---|
| checkpoint | T4 | judged; laid out otherwise; set aside |
| review | a day of the rhythm came since the later of the last review, the rhythm's setting and the resuming | `recordReview` ends all that came, however many |
| look again | paused, the day came | resumed, closed, paused anew |
| preparation | `wanted`, the day came | `done`, `dropped`, another day |

All end when the plan closes, and only `look_again` is due while it is paused. Key: the thing, the day, and for a checkpoint its condition; the same key is told once. Taking up changes who, never when. `wanted`, `done` and `dropped` lead to each other.

**T6. A reminder.** None; set; come; answered (another day, or none); moved to the clock, for good; ended, where the member sees the plan no longer (C11). Moving: `takeReminder` and dropping the row in one transaction. If the clock's date later parts from the option's, a new one may be asked for here.

**T7. A reply examined, and a mark.** *A reply:* recorded; being gone through (a place among the plans it reached); done, when the position moves. *For each plan:* compare each option's dates and matters, and each phase's start, with the baseline; write marks under the key (plan, reply, what, which), and the new baseline, in one commit. A plan opened after the reply is passed over.
- *A mark:* stands; settled, by a member who was shown it (C6); gone, where its reply was taken back.
- *Baseline:* digests, no day, written with each option and layout, and at each examination.

**T8. A run at a reply, for one plan.** Row written first, then `askForWork`, then `start`.

| Row | Reads |
|---|---|
| not asked, with why | `notAsked` |
| asked, `start` answered | `run`, or `refused` with the request |
| asking or asked, and nothing answered | cut short (C10) |

Never tried again. Kept for the member who recorded the reply; not exported.

**T9. A proposal.** Held; adopted; set aside, for good. One the caller can't see whole is unknown to both acts. A closed plan's can still be set aside.

**What a copy put back knows.** Kept: everything but reminders, open proposals, `startedByReply`, positions, baselines, the notes of promises met, the salt. So C9's rebuild; without it, every reply ever recorded would mark every plan again.

## 3. One spelling

- **A matter:** F3's key; a whole norm and a portion of it are two. **A thing named:** `{ kind, id }`.
- **An entity:** live at each comparison, kept as given. **A date of an option:** its key (C5), never its place in the list. **A phase:** the screen's key, letter for letter, in a `Map`; a judgment keeps the condition's act.
- **A condition word for word:** Unicode's composed form, ends trimmed, spaces joined. **A day:** the team's, one function; a rhythm by `found/civil-time`, which `package.json` lacks.
- **A basis:** what action's judge returns (C7). **An act's id** says its package, so that `expungeFromPlan` takes no other's.

## 4. Where two acts meet

Every act: read and judge (this may wait), then in the transaction read again without waiting, compare `seen`, write.

| Pair | Must come of it |
|---|---|
| two plans of a project open or add one matter | the second `matter_planned`; decided by the key's own row |
| two acts with `seen` | the second `plan_moved` |
| `closePlan`, and an act that only adds | closed first: `plan_closed`; else it is in the copy or not, by `asOf` |
| `startOption` twice, or it and a decision | the second `plan_moved` or `option_started`; never two actions |
| `startOption`, and a determination falling | `createFor` judges inside; a refusal leaves the option as it was |
| C1's change, and `supersede` | judged inside: `matter_not_live` |
| a decision, and a mark arriving | a mark the member sees: `plan_moved`; one they don't: it stays |
| the consumer, and any act | the consumer reads again in its commit; marks touch nothing chosen |
| two replies on one plan at once | one run; the other `run_going` |
| recording a reply, and the plan closing | closed first: not reached; else the request stands and its proposals are refused `plan_closed` |
| `remindMeOfOption`, and the reminder moving | moved first: `date_on_clock`; else the new day moves |
| two adoptions, or one and a setting aside | the second `proposal_unknown` |
| expunging, and any act | none writes back words it read before |

## 5. What the contracts contradict

**Settle C1 to C12 before code.** New codes go to `edge/words`.

- **C1. A suspected matter never becomes determined.** `99rc80`: "A determination makes a matter determined." The contract only lists `determinedSince`; a member would add another matter and take the first off. Its wants, its watch links and every *started* option (`option_started`: "what it states stands") would stay with the one taken off, so the new one reads `nothing_yet` and starting asks again why documenting wasn't begun. The same happens at each `supersede`. *Add* to `PlanChange` `{ set: "matter_determined"; matter; determination; norm; portion }`: "the matter is from now on that outcome, and keeps its id and all that serves it: of a suspected one, by a determination of the same act; of a superseded one, by the one that took its place". Refused as adding one is; by a member's act alone (`mqv3vn`). `MatterShown.about`'s determined arm *adds* `was: QuestionId | null`.
- **C2. A plan's citation stops the question.** `startPlans`: "its citing of the questions and determinations it is about, so that whatever moves one flags the plan". `INQUIRY_TYPES`: the record "refuses to enter" `dismissed` or `divided` "while a live edge the caller may see cites the question". So the team couldn't dismiss a question any plan is about, for good once that plan is closed, though `matter_not_live` counts on it. An edge also shows, in the record's own reads, an id from another project. And no op reads or clears the flag. *Should stand:* "It cites nothing by an edge: how a matter stands is read anew each time, and a reply's marks tell what changed." The matters are rows. *With it,* two items for the root: `plansResting(plans) -> RestingReader`, naming the plans whose dates, or proposals' dates, cite one of the documents (a commitment's `cites`), which nothing tells capture today; and how a `MATTER` stands (`standsOutside`). `MATTER_ID`: "seen as its plan is" *becomes* "seen by whoever sees its plan and what it is about", or a reply's page tells of a withheld one. And `slice/following` *says* that `WatchLink.matters` leaves out what the call can't see.
- **C3. Possibly Bob's: when a phase starts.** "with the scenario; after another phase; …". No act starts a scenario, and no phase has an end. The old requirements don't say either. *I recommend:* `start` is the day the phase was first laid out so. `after` is the day the other's checkpoint was judged, either way; or, where it has none, the day the last of its options read `done` or `declined`. "The first since the phase could start" (an occurrence) is the first whose trigger is on or after the day the phase was laid out. And what started stays started (T4). *Cost:* a scenario drafted early runs its checkpoints from that day until it is laid out again. *Otherwise* an act by which a member starts a scenario: clearer, and one step more. By item 494 the recommendation may be followed.
- **C4. What is withheld has no form, or is lost.** (a) `MatterStands` has no `undetermined`, while a cure may lie in a project the reader can't see (`determinations-build.md`, C5). *Add* it; no recognition is offered on it. (b) `writeOption` states `serves` whole and `layOutScenario` each `starts`: who sees less would strip a matter, or couldn't send the scenario back. *Add:* "a matter it serves that the call may not see stays", and `starts: PhaseStart | null`, "`null` leaves what the call may not see as it was". `restores`, `to` and a date's basis the same, each `null` when read by who may not see it. (c) `WhereItStands` is frozen by the closer's sight: "each word is kept with what it turned on, and reads `undetermined` to who may not see that".
- **C5. A date has no lasting name.** `OptionDate.date` is "its key in the option"; `OptionAsked.dates` takes none, so an option written again loses its reminders, marks and the tie to the clock, or gives them to the wrong date. *Add* `date: string | null`, the key given back, `null` for a new one. A date left out keeps a reminder asked for, which comes with its last words and is taken off by its key.
- **C6. A mark can blame the wrong reply, be settled unseen, and never leave.** (a) "A mark the machine puts on a plan after a reply, saying which reply": a determination may have fallen weeks before. *Should stand:* "`because` is the reply after which the change was found, which need not have caused it". (b) "the marks on it that nobody has decided on since": a member who can't see the reply would settle a colleague's mark. *Should stand:* "that no member who was shown them has decided on". (c) `phase_opened` and `next_routes` hang on no option and never leave. *Should stand:* "until a review is recorded by a member who was shown them, or the scenario is laid out again or set aside; routes only of the latest reply". (d) A mark whose reply was taken back is gone. (e) `PlansStart` *adds* `whole: () => CallContext`, for baselines and the consumer: made under a member's sight they would differ by who wrote.
- **C7. What has to be asked of others.** *Of `slice/action`,* each at once: `sendingsOf(actions, ctx, action) -> { entry, at }[]`, those that stand (it can be read off escalation's `courseOf`, its C6); `linkedTo(actions, project)`, since `beforeReply` must name plans of linked projects before there is a `ResponseRecorded`; `judgeAddressee` and `judgeBasis`, without which this package would judge `AddresseeRefused` and `BasisMalformed` a second time. `determinationWhole` and `actionWhole` serve reads, `determinationOf` and `actionOf` the transaction. *Of `slice/filings`:* `TextOfAction.sentAt` *becomes* `sent: { entry, at } | null`, or the notice of the chance to fix counts as "something else" too. *Of `slice/litigation-holds`:* `holdsOver`, `LitigationHoldId`. `OpenedReader` and `DemandKindReader` come from `slice/project-stances`, whose `stanceOf` gives `concluded`.
- **C8. A name two ops share.** `readPlan` is `slice/registers`' op already, and two ops of one name don't start (`OWED.md`). *Rename* this one `readActionPlan`; `slice/registers` stands with its code.
- **C9. The consumer can't do what it says.** "For each reply recorded … and wants no wake with nothing to read." But promises are met, and a date comes to stand on the clock, with no reply. *Should stand:* it also reads `actionsChangedAfter` for dates stated, and once a day asks `everyDutyMet` for open plans whose replies hold a document. It notes it for each matter (none, not met, met since); `met` for several is the latest of those that have any, and `null` if one isn't or can't be told. *Add* `plansRebuild(plans) -> OwnerRebuild`: positions at the feeds' ends, baselines and notes made anew, nothing marked. *Users:* the root.
- **C10. A run cut short has no answer.** `ReplyRun` has three arms, and none for a stop between the request and `start`'s answer; the follower "is not called again". *Add* `{ request: WorkRequestId | null; cutShort: true }`: "it isn't known here whether a run began; the request, where there is one, is with the member". A start that did happen is read by `runOfRequest`.
- **C11. An item nobody can answer.** A reminder "leaves by `remindMeOfOption`", which answers `plan_unknown` to a member who left the project. *Should stand:* it ends once they see the plan no longer, as action's does (its C7).
- **C12. A scenario can't be laid out again once an option is done.** `phase_option_not_chosen`: "An option in a phase is not chosen." *Should stand:* "An option newly put in a phase is not chosen; one that stands there already may stay."
- **C13. How a proposal was taken up isn't told.** `b386fv`: "the record keeps which". `OptionOrigin` *adds* `uptake: "as_proposed" | "edited" | "own_words"`.
- **C14. Two words that say too much.** `established`, "determined", would be said of a determination that reads undetermined: F4 stands. And `ended` is told alike for a breach put right and for one found to be none: `MatterShown.escalation` *adds* `ended`, as `slice/escalation` C1 gives it.
- **C15. Members who left.** `PLAN_ITEMS` tells the owners "when a member has left it", and nothing tells when that was. Shown while somebody who left is still the one a day is routed to; `at: null`, with why. `remindersLeft` stays in `slice/projects`.
- **C16. Several plans in one expunging** are several bundles: every hold is asked before anything goes, then plan after plan; repeated, what is gone is passed over (`projects-build.md`, C14). The feed gives `over`, the plan's id, and `next` as `action-build.md` C3 and C4 say. A plan of no project is covered by action's C1 alone; this package adds no check.
- **C17. Small.** (a) `matter_planned` for plans of no project: they count as of one focus, seen by all. (b) The last matter may be taken off; `matters_malformed` is for opening alone. (c) `CheckpointNotDue` adds "or it can't be told by the call". (d) `registerOpened` adds "never a counsel matter's", as the three beneath have it. (e) `planTimeline`: moves of an escalation and an action's end are read by pages of `escalationHistory` and `actionHistory`; one that fails refuses nothing and is said: *add* `unread: boolean`. (f) `optionProposals` with `null` takes the latest run *of which the call sees something*. (g) `adoptOption` refuses content that names another plan: `arguments_malformed`. (h) `startedByReply` leaves out a plan the member sees no more.

**Trap, no change.** An option's words may name a matter that a colleague can't see; the screen of `writeOption` warns of it.

**Known faults, notices, `OWED.md`.** `faults-on-main.md` and `contract-findings.md` have nothing of this package's own, and no notice is open. Its rows: the slots for replies (F9, T6, T8), the shared name (C8), its words in `edge/words`, the resting reader (C2).

**Canon.** `7px9v2` is provisional and should be settled, its last flag being a refusal here. C3, once decided, is a sentence in `ztvdcy`. **Users:** `slice/assistant` (C8, C10) and `slice/following` (C2).

## 6. How it is divided for building

**One package.** The contract is 88 KB, some 95 after §5, and one reader can hold it. The one clean line is what is proposed and what runs at a reply (T8, T9), about 15 KB, as a package above: it needs F9, F10, `writeOption`'s judging and `adoptedFrom`, some 3 KB of new contract, and a slot for the consumer's reach. Not recommended; if a builder is compacted, take it out first. Scenarios can't go: marks, checks, items, the page and the closing copy all read F6.

| Section, one worker each | Holds | Source, KB |
|---|---|---|
| 0. Spine (lead) | tables, bundle, F1, F2, F12, F15, §3, the wrap of an act, history, `effects` of each act, positions, expunging, rebuild, search | 55 |
| 1. Matters | F3 to F5, T1, T2: open, change, C1, offers; `planReader` | 50 |
| 2. Options | F8, F11, T3, T6: write, decide, remind, start, preparation, what stands beside legal ones | 50 |
| 3. Scenarios | F6, T4: laying out, judging, the checks | 40 |
| 4. Replies and proposals | F9, F10, F13, F14, T7 to T9: consumer, marks, follower, `beforeReply`, `PLAN_WORK`, adopting | 55 |
| 5. The page and the rest | page, lists, `whereItStands`, closing, timeline, notes, F7, T5, items | 50 |
| 6. Joining | `edge/words`, `app/plane` | small |

**Shared, and changed only by the lead:** section 0; the signatures of F3 to F6 and F8. **Order:** §5, read against the whole contract by somebody who didn't write it (rule 13); 0; 1; then 2 and 3 side by side; 4 and 5 side by side; 6. **Size:** about 300 KB of source and 190 KB of tests (a guess, from the design of determinations, whose contract is near as large): a session, not a workflow. Whole readings (rule 14) in two parts: 0, 1 and 4; 2, 3 and 5, with 0's contract.

**Beneath it first:** the code of determinations, action with C7, `slice/litigation-holds`, filings, escalation, `slice/project-stances`. Sections 0 and 3 can be written before, on stand-ins.

**For the research workers first:** how `determinedSince` finds "the determinations of the same act" from a question (by its events, or the findings that rest on it); how a duty adopted from a reply is found by the reply's document, and what `everyDutyMet` answers where there is none; what an item producer may know of another member's sight (F7); whether `dueDate` admits the scheduler's context; how the root gives `ShortReader` a published or held finding's strength.

## 7. The tests worth writing first

1. **Two readers of one plan,** one of whom can't see one question, one determination, one reply, one duty and one curing determination: every read, refusal, check, item and page place, field by field; and a third who can't see the plan, whose answers equal those of a team without it. Then the one who sees less writes the option and the scenario again, and nothing is lost (C4).
2. **T2 walked:** suspected, with a started option, an approved account and a watch; determined; superseded; determined anew; taken off: `stands`, `offers`, support and documenting after each.
3. **F5's words** in every order of approving, sending, taking back, escalating, stopping, reopening, ending, curing and the cure ending, against results written by hand.
4. **T4 walked:** each kind of start, reached, passed over, undone, withheld; a judgment replaced; the condition changed; set aside and restored.
5. **T7:** a reply reaching three plans, stopped after each commit and run again; a change older than the reply; a decision by a member who can't see the reply; a reply taken back; then a copy put back: nothing marked twice.
6. **T6 with the real clock:** same day, uncertain day, moved, settled, two things due that day, a member who left.
7. **T8 with a stand-in for `ReplyRuns`:** off, going, kept away, a limit, a throw after `start`; two replies at once; a linked hidden project.
8. **A dismissed question:** the team dismisses and divides a question that an open and a closed plan are about (C2).
9. **`judgeStart` against `beforeStartingOption`** for each code, and with the cause coming between them; no action without its option, nor the reverse.
10. **Closing and expunging:** the copy read by three readers, before and after what it names is limited, expunged or cured; one word in every slot, a proposal and its option, then every table, version, item and search text searched, with and without a hold.
11. **The pairs of §4,** each begun before the other's transaction.

## Decided by the coordinator (Port #11, 24 December 2026)

- **C3** as recommended, under item 494, and asked of Bob.
- **C8:** the op is `readActionPlan`, under items 208 and 243.
- **C7:** `slice/escalation`'s `courseOf` and this page's `sendingsOf` are one read of `slice/action`, settled in the contract round.
