# `slice/assistant`, written new: the design before the code

24 December 2026, for the building session and its workers (harvest map §6 items 482, 483, 496, 497, 517). Read: the contract whole, `fleet/agent`'s, the canon both cite, `assistant.md` and its blind check, the package's rows of `OWED.md`, the designs beside this one where they name it, and the items used of the packages beneath. **This package never had code:** no branch and no commit holds a `src` of it. Nothing was run.

**In short.** One package, built by a **session** (§6). Fourteen facts need one holder (§1); ten things need a table (§2). Of sixteen points in the contract (§5), C1 to C12 are settled before code: C1 to C4, C8, C9 and C12 can't be built as written, C5 to C7 let something out or let something untrue be said, and C10 may be Bob's. `slice/plans` changes with C3.

*The desk* is `assistantDesk`; *the door* is `kernel/ops`' `serve`; *a stretch* is `fleet/agent`'s, held by one bearer.

## 1. Facts asked for in more than one place

Everything else asks the function named. Names are proposals.

**F1. May this call see this run, and as whom?** `runFor(ctx, id) -> { run, as: "member" | "teammate" } | absent`, the only door to a run.
- *Asked by:* every op on a run, `runs`, `runLog`, `runOfRequest`, `proposedAndCited`, `answersJudged`, `runSeen`, `runMember`, `runsUnderLens.sees`, items.
- *Form:* the member is the credential's principal. A teammate needs a kind that is `shared` (F2), a run that reads no standing question, and sight now of what it is over: the project in the call's sight, or `questionOf`. For a run over a project the **member** needs that sight too (C10). A run of the team's has no member.
- *Never:* `run_closed`, `not_waited` or `mark_unknown` before sight is asked; a different answer for a run that isn't, one of somebody else's, and one that can't be seen.

**F2. What kind of run is it?** One table, `KINDS`: a row for each thing asked for (`AskedFor`, a draft's field, a kind of work, a standing reading, exploring) with its part; its uses, never more than the part's; what it may be over; `shared` or `own`; and the form of its result.
- *Form:* `own` are `ask`, `explain`, `interview`, `draft`, `note` and `suggest`; the others are `shared`, unless over the record. A `suggest` is of the part `check` but has the use `read` alone, or a run that nobody else sees would leave proposals that others do. A standing reading has `read` alone (C11).

**F3. May the run go on?** Four questions, never one for another:

| Question | Answered by | Asked for |
|---|---|---|
| is it open | `state` isn't `ended` | `runMandate`, holding results, the ten open runs, `attendRun`, logins |
| is it at work | open, and neither waiting nor between readings | the gate |
| is it this stretch's | the row's stretch is the one presented | the desk, again in each transaction after anything waited for |
| may its AI still have what it is over | member active; project joined, and in the run's sight; question still open to a run (`questionOf` under the run's context, limited to nothing) | the desk at each request; the consumer before it begins one again |

- *Never:* the gate's answer for the mandate: a capture is fetched while its run **waits**, when the gate says no.

**F4. Is the member there?** `attended(run)`: within `ATTENDED_MINUTES` of the start or the last saying; never for a standing reading or the team's run. Asked for `UseAsked.present`, `credential`, two waits and the item *A run ended*.

**F5. What did this run read, and may it still have it?** `readings(run)`, rows of `{ use, documents, words }`, with `mayHold(run, document)`.
- *Form:* the ids of documents stand apart from the words, since they outlive them (C2). `mayHold` is the run's own sight, `documentFacts` (every project of its limit, `null` for one gone) and `materialForAi`.
- *Asked by:* `StepOrder.soFar`, F7, the check, forgetting, `SaidBefore`, `runProgress`, `setFindAside` and `finds`.
- *Never:* asked only at a step: an answer waiting for its member is judged at each showing, by **the member's** sight and not the AI's, since keep-away binds the machine and not them. A sentence that quotes what they may no longer see is left out.
- *Never:* a document answered "not held" taken as open.

**F6. Where are the words of this run, and when do they go?** `wordsOf(run)`: one table for all that was asked, understood, searched for, read, found and answered, each row under an *answer* (the run's one, or each reading's). Everything that deletes does so there (T7).
- *Never:* a word in a run's row, a wait, an item, a log, an error, a position or a message id. A wait for a login holds an address: it is a row of words, and the wait names it.

**F7. Was this address shown to the run, and by what?** `shownBy(run, address) -> "found" | "varied" | "varied_spent" | "member" | "in_confidence" | "composed"`, over T6.
- *Asked by:* `readWebPage`, the desk before `requestCapture`, `runMandate` (`covers` where `found`, `variedFrom` where `varied`), `tried`, `captures`.
- *Form:* C5 says what shows one. A document is confidential if it is limited, or if `restsOf` answers `withheld` or `undetermined`; one that can't be read counts as confidential. The strongest showing governs: found, member, in confidence. One held by a confidential document and an open one is found.
- *Never:* an address the run had sent before it was shown; one from an AI's words, this run's or another's, a machine's transcription among them; two judgments, one here and one at fetch.

**F8. How much was spent?** `spent(run, bound)`, over one ledger, T4. Asked by the gate, the desk, `RunOwn.bounds`, `RunShown.did`, `RunEnd` and leaves. `did` counts only uses whose every document the call may see.

**F9. Who pays, for what project, and what did it cost?** `payFor(run)`: one `act` id for the run (one for each reading); the project **the account is chosen under**, which for a run at a reply is the replied action's and not the run's own; whom the member agreed may pay; the account picked. Cost is `costOf(act)`, never added up here. *Never:* an owner of an account told a plan or a project they may not see.

**F10. Was this proposed, and what became of it?** Two holders. *That it was sent:* `sent(run)`, T5, for `made`, the bound and `proposedAndCited`. *Whether it is open, taken up, set aside or stale:* the package that holds it, asked in the caller's own call, never kept here. So a member is told "proposed", and nothing here says accepted or done.

**F11. What did the run do, and is that what the member is told?** `done(run)`: `made`, captures asked for (`capture`'s own state), searches (`WebSearched`), addresses tried. Written by code alone. *Never:* a sentence of the AI's that says something was done, saved, asked for or sent (C7).

**F12. Does this sentence pass?** `check(kind, answer, readings) -> { kept, withheld }`, pure, one function for answers, notes, drafts, interviews, what was understood, the question back, proposals and what a find says. A proposal that fails is held back and counted. *Never:* reworded; checked against anything but F5's words of this run or reading.

**F13. Which answer is this mark's?** `answerOf(run, mark)`, over a row for each answer that stays when its words go: its number, part, AI, instructions, whether it was an `answer`, and taken or not. The mark is a digest of run and number under a key drawn for the run. Asked by `answerTaken`, `judgeAnswer`, `runProgress`.

**F14. What is kept of a hold on litigation?** `held(run) -> yes | no | unknown` by `askHold` of the run's project, unknown counting as yes; a run over anything else is never held. Asked by forgetting, `RunOwn.forgottenAt`, `expungeFromAssistant`. It never reaches a search's results.

**Beneath, not here:** accounts, estimates and limits; a run's credential and bearers; which engine searches; what comes next (`nextStep`); how two addresses differ (`addressVaried`); who is told of a find (`toldOfFinds`); whether a project is open (`standingReader`).

**What a copy put back knows:** conditions, bounds, ends, how searches came out, that drafts were made, finds. Not words, waits, stretches, marks or verdicts. So a run not ended in the copy can't go on: it reads as ended, `credential_ended`, from the first start (C12).

## 2. What goes through several states

**T1. A run.** One row; one function moves it, `move(run, event)`, in one transaction, and nothing else writes the state.

| From | Event | To | Counted, given back, told |
|---|---|---|---|
| none | `startRun`, `shown` still so | opening | the row first, under the `shown`'s name; then credential, run, `handToRun` |
| none | handed over (`assistantRoute`) | waiting `estimate` | the same, over what the request concerns; item |
| none | `replyRuns.start`; exploring; `allow` | opening; the last to between readings | no estimate is waited for |
| opening | all three stand | working | attended from the act; stretch 1 |
| opening | one is refused, or it was cut short | gone, or ended | the credential is revoked; the member gets the code |
| working | a step done | working | `next` decides; silences go to 0 |
| working | what it needs isn't there (T2) | waiting | stretch ends, bearer ended, account hold ended; minutes stop; item where the member can answer |
| waiting | the answer, or what it waited for | working | item ends; **everything in F3 and F9 judged anew**; a new stretch; the step begun again |
| working | the hour of a bearer | working | a new stretch, from what the run found; no count changes |
| working | ten minutes of silence | working | a new stretch; silences + 1, to 3 |
| working | silent a fourth time | ended `no_sign_of_life` | |
| working | a bound is spent | ended `bound` | what stands is checked and shown; nothing further is proposed |
| working | the table's end | ended `finished`, `nothing_new`, `unreadable` | |
| any open | `stopRun` | ended `stopped` | from here no answer of the AI's is taken; calls under way still count |
| any open | member left, credential over | ended `credential_ended` | |
| any open | the last row of F3 fails otherwise, or T2 says so | ended `refused`, by the code | |
| any open | the member expunges it | ended `stopped` (C8) | words go now |
| between readings | news | working | an answer and an act of its own; bounds begin anew |
| working, for a reading | its end, however it came | between readings | `ended` told once; the results of its searches go |

- **Every end does the same things,** in this order: in the head's transaction the state, the results of searches gone, the item, and rows of what is still to be told; then, each repeated until answered, `agent.drop`, `closeRun` (C12), the bearer and the account's hold ended, openings of logins closed, `endRunLooks` with the bound, `runLeft`, and `StandingReader`'s `ended`.
- *Nothing leads out of* `ended`; of its answer, T7 goes on.
- Minutes count from a stretch's beginning to its end, silences included, waits not.

**T2. What a refusal to choose becomes.** Every `ChooseCode` has a row, or it doesn't compile.

| Code | Run |
|---|---|
| `provider_down` | attended: waits `provider_down`, with `others`; unattended: `paused` |
| `payer_not_agreed`; `recipient_not_told` | waits `payer`; `recipient` |
| `limit_reached`, `free_amount_used` | waits `until` where an instant is told, else ends |
| `room_taken`, `keep_away_unreadable` | waits `until: null`, asked again each minute |
| `unattended_ruled_out` | waits `member`; a standing reading is refused instead |
| `pick_not_open` | back to `provider_down`, with `others` anew |
| `no_ai_offered` told by `credential` | the step is chosen again, once; then as the choice says |
| `arguments_malformed` | a defect: throws |
| every other (kept away, switched off, no account, no credit, not connected …) | ends, `refused` by that code |

Asked once at a step and again at each call (`credential`): kept away between the two ends the run before the call, with nothing sent.

**T3. One call of an AI.** Row by the call's id, before leave is answered.

| State | Moved by | Counts |
|---|---|---|
| leave given | `leave` | 1 call; the bytes it would send; the most tokens and searches it may take are *held* |
| told | `told`, before anything is judged | what was metered takes the place of what was held; the account's `count` |
| told again | `told`, `toldLater` | only what was left unsaid |
| untold for an hour | the consumer | counted as made. Against the **run's** bound what was held stands; the cost says "not known" |
| told after that | `toldLater` | as told |

Where a provider never says its tokens, what was held counts, or the bound would never be spent. An `askOnce` has the same row without a run. The row outlives the run's words.

**T4. One use of a tool, and its bound.** `asked` (counted, by the worker's id for it) -> `answered`, or given back.
- The desk counts **before** the door, and the gate would then refuse the last use allowed. So the gate asks whether bounds *without the use under way* are spent; one use at a time is under way in a run.
- *Given back:* refused by a parser or the gate; a proposal its holder had already; an address already asked for. *Not given back:* a search or a page that was refused or failed outside.
- `pages` count after, so a read may pass the bound by one read. An AI's own searches count with their call.
- *Stopped midway:* a look is asked again; a proposal goes by T5.

**T5. One proposal.** `checked` -> `sending` -> `held` (with what its owner answered), `was_done` (its owner answered `null`), or `refused` (by its code, counted among those held back). Found in `sending`: the owner's open proposals are read under the run's bearer, and the same content of this run is taken as sent (C2). `made` shows the second and third. None leaves its state when a member decides (F10).

**T6. One address in a run.** Rows of showings and sendings in one order. *Sent first, shown afterward:* that showing doesn't count. *Shown first, sent afterward:* still shown. A variation takes one of the five the first time it is tried, to read or capture; it is never given back, and a second try of the same is free. When what showed it goes, so does the showing.

**T7. The words of an answer.** `held` -> `gone`, never back.

| What | Goes |
|---|---|
| results of searches | in the transaction that ends the run or the reading; a hold keeps none |
| everything else of the answer | `answerTaken`, a hold or none; else a day after the end, unless F14 says yes or unknown; else `expungeFromAssistant` |
| a standing question's own words | when its run closes |
| of a document gone | at once unseen (F5), then removed: its words, whatever quotes it, and the words of every search of a run that read it |

A run that can't go on without what went begins its step again; one whose own request went ends.

**T8. A search of the web.** Made by an engine or by the AI; `found`, `nothing_found`, `refused`, `no_credit`, `unreached`, `unready`. Each writes its row, hands over its look with a random message id, and offers `others`. An AI's own, once *refused*, is off for the run; *failed*, may be tried. The system's serves in its place only after a choice whose instant is later than that failure.

**T9. A login.** Per run and place: `directed`, by one session -> withdrawn, or its session ended. Beside it, in memory alone, the opening, 15 minutes at most. `directsLogin` asks the direction and `sessionLive` each time. A lost opening is the wait `login` again. Ending or withdrawing closes the opening (`closeSourceSignIn`).

**T10. A find.** `offered` -> `set aside`, final; one for a question and a thing found, so exploring the same again raises nothing. Its thing or its question out of sight: not in a list, an item or a count. Expunged: a tombstone. *A standing question's news* is `waiting` -> `reading` -> `read` or `not read`; the same news given again answers as it did.

## 3. One spelling

- **An address:** as `readPublicAddress` gives it, in both schemes alike. Addresses are taken out of words by one function, for results, pages, documents, a member's words and the check.
- **A document:** its `INFO` id. The same bytes may be another document, limited otherwise, and are not the same reading.
- **An engine:** `EngineId`, or the adapter's code for the AI's own. **A place:** `site` and `whose`. **A payer:** `AccountOwner`, compared by kind and id.
- **A quote:** compared after one form for spaces and Unicode; shown as the document has it. A figure is compared as its exact decimal with its unit or currency.
- **What was asked:** one canonical text of `RunAsked`, for `shown`, for a handed-over request and for a second press.

## 4. Where two acts meet

Every write after something was waited for reads the run's state, stretch and step again in its transaction.

| Pair | Must come of it |
|---|---|
| two stretches alive | issuing a bearer ends the one before. A use the old one began finishes at its owner, and is counted; its answer is dropped, unless it is a proposal, which T5 records. The old one's `told` counts and halts |
| `next` asked twice for one step | the second is answered as the first, by the step's id; nothing is checked or proposed again |
| `stopRun`, and an answer or a proposal on its way | the state is asked before each proposal. One already sent stays, and is in `made`; none after |
| keep-away switched on in a step | the next request halts, by F3 and `credential`. What was sent before was sent; `RunOwn` shows its calls. Switched off again: a new run |
| a document limited, kept from AI or expunged in a step | its words leave `soFar`; the step begins anew if its AI had them; an answer resting on them is checked without them, so its sentences go |
| a question limited to a project while a run is over it | ended by F3, `subject_absent`; teammates outside no longer see the run |
| the member leaves the project, and takes the answer | absent (C10) |
| a capture ends before its run waits | on entering the wait the feed is drained first; a run whose requests have all ended doesn't wait |
| `answerWait` twice, or beside the set switch | one goes on; the other `not_waited` |
| two presses of `startRun`; two replies on one plan | one run; `run_going` for the second reply. The ten open runs are counted in the transaction that writes the row |
| `answerTaken` and `judgeAnswer`, either first | both stand: F13's row stays |
| `answerTaken` and a new reading's end | a mark deletes its own answer alone |
| `end` of a standing question in a reading | the run closes; that news is told `reading_ended` |
| the worker absent in a run | ended `assistant_unavailable`; unreachable: the silence of T1 |

**Words that instruct the model.** Nothing rests on its refusing them. What it reads goes to it as a tool's answer, never in `told`. No answer of its adds a step, a use, a bound, an address, a login or a payer. What it says is met by F11, F12 and C7; what it searches for is left free by Bob (item 394).

## 5. What the contract contradicts

**Settle C1 to C12 before code.** All are technical but C10. New codes go to `edge/words`.

- **C1. It can't be a forgetter of `intake/capture`.** `startAssistant` registers "what removes all it holds of a document expunged (`registerDocumentForgetter`)". That is called "in the transaction that expunges a document", "given the open transaction, which it joins", in the corpus; this package is `HeadScope`, and "a handle reaches only its own scope, and cannot tell whether two scopes share a storage object". Every forgetter today is a corpus package. *Should stand:* "From the moment a document is expunged nobody is answered its words here, since each reading asks whether it is still held; `assistant-forgetting` then removes them, by `documentsGone`, leaving tombstones in the name of the member whose act it was." Row 12 of `assistant.md` loses "names this package among `CaptureStart.forgetters`".
- **C2. An op given as a tool says too little.** `ToolGiven` is `{ op, use }`, its answer plain JSON. Then nothing can tell: which documents an answer holds words of (F5); what to write in the log, which the assistant owes for each look (`looks.md`: "`carryLook` for each step"); what was proposed, since `proposeCitable` answers a passage, `surfaceQuestion` a question and others `ProposalHeld`; or whether a proposal went out before a stop, though the desk "looks for it there" and `kernel/work` says that whoever sends "reads the package's open proposals before sending again". *Add* to `ToolGiven` one of three arms by nature, filled at the root: `reads: (args, answer) => { documents, looked: LookGiven | null, shows }` (`shows`: C5); `proposes: { made: (answer) => ProposedAs; open: Op<…> | null }`, where `open` is `null` only for an op that holds one of a thing; or none, for this package's own. *With it,* `RunMade` becomes `{ by, as: ProposedAs }`, `ProposedAs` being a proposal, a passage, a question or `null`. `SaidBefore` asks what its run read "by the log of looks", which holds no plain read: *should stand,* "by the documents that run is recorded to have read". *Tradeoff:* some hundred short functions at the root, where the alternative is guessing at JSON.
- **C3. A run at a reply can't know what it is asked.** `ReplyRuns.start` takes a `WorkRequestId`; but "a request lives in the route that took it", work keeps none, and only the member's route has the hand-over. *Should stand,* in `slice/plans`, which has no code: `start(ctx, project, request: { id: WorkRequestId; ask: { plan; reply } })`. Its C10 stands beside this.
- **C4. Every redirect would be refused.** `runMandate`: an address that stands word for word "and no other"; but fetch asks `covers` "again of each address a redirect leads to". A site that sends `www` elsewhere could never be read. *Should stand:* "One a redirect led to is covered while the run is open, since the site named it and not the AI, unless only a confidential document shows it." It opens nothing: what the site knows is the address already allowed.
- **C5. "What the record answered it" shows too much.** `readWebPage` counts "what the record answered it, but for a confidential document". The record also answers what machines and members wrote: a hypothesis, a suggested version, a find's `how`, a step. `rf0e22` says "in a document of the record that the assistant read in the run", and an AI's words are excluded, "a proposal read back among it", with no way to tell. *Should stand:* "the document's own words, as an op whose tool says that it gives them answered them", `shows` naming **one** document. Any op not so listed shows nothing.
- **C6. A field may give away an address or an act.** `RunResult.answer` has no place for an address the assistant works out or may not visit, though both are "suggested to the member"; and `offers` takes any `OpName`, while the start gives no list of a member's acts. An AI led by a page's words could offer an expunging. *Add* `suggests: readonly { address: string; why: "composed" | "in_confidence" | "varied_spent" }[]`, whatever the form of the result; an address anywhere else in the AI's own words, outside a quote, is withheld. *Add* `AssistantStart.offers`, the acts that may be offered; none attested or beyond undoing.
- **C7. A sentence may say that something was done.** `Withheld` has a code for a figure, a cause and a verdict, and none for "I have asked for the page to be captured". *Add* `act_claimed`: "it says that something was done, saved, sent or asked for: what a run did is told by the system alone"; and `address_apart`, for C6. *And add* to what is proposed, surfaced or kept with a find: "it holds what reads as a person's telephone number or street", by `contactFinder` (`vkn739`; `OWED.md`): `contact_given`. An office's reads alike and is withheld too; the passage can still be cited. This doesn't touch an answer, which is no part of the data.
- **C8. An expunged run can't go on.** `expungeFromAssistant` removes "what was asked"; "A run under way goes on with nothing of what it had found". It no longer knows what it was asked. *Should stand:* "A run under way ends, as stopped by its member."
- **C9. `shown` can't be a stored thing, nor an exact one.** `quoteRun` is a look, which writes nothing, yet "each quote has one of its own" and "one `shown` starts one run"; and an estimate moves with every act measured, so `shown_changed` would meet a member who did nothing. *Should stand:* "`shown` carries a random name and what was shown: payer, recipient, part, bounds, turns left out and the high end of the estimate. It is refused where any of these is another now, or the high end is above what was shown, or an hour has passed." The row keeps the random name. It needs no secret: whoever alters it misleads themselves.
- **C10. Possibly Bob's: a member who has left a project no longer sees their own runs over it.** "`own` is there for its member alone", and nothing says what holds once they lost sight of what the run read. *Recommend:* absent, so an answer not yet collected is lost to them. Sight is judged as it stands now everywhere else. *Cost:* work they started, perhaps on their own account, can't be collected, and under a hold it stays until the hold ends. *Otherwise* they get the answer without the project's documents, which is rarely anything. Item 494 lets the recommendation be followed.
- **C11. Two lists lack a word.** (a) `StartCode` has none for what `handToRun` refuses: *add* `StepUnderWay` and `CapabilityMissing`; `step_unknown` is `subject_absent`, `run_apart` is `asked_elsewhere`. (b) `NotRead` has none for a member who stops the run by `stopRun`: *should stand,* "`reading_off`: … or its member stopped the run". (c) `PART_USES` gives uses by part, but a `suggest` and a standing reading have fewer than theirs: *add* "a kind of run may have fewer, never more".
- **C12. A run can't be closed by whoever ends it.** `closeRun` takes the principal's session or the run's credential. The consumer has neither but by a bearer; and the gate admits "the ops of the run's part" and the time zone alone. *Should stand:* "and the closing of the run itself, which is no tool". The gate lets that one op through for a run whose end is written here and which isn't closed yet. Where the credential is over, no bearer can be issued: the run stays unclosed there and can do nothing. *Add* that a run not ended in a copy put back "reads as ended, `credential_ended`".
- **C13. The team's exploring has no member for fetch.** `Mandate.member` is an `Actor`; "its member" is none for a run of the team's. *Should stand:* "for the team's, the member whose switching exploring on it rests on", who is `mintedBy`. `runMember` stays `null`. Searches go under the team's engine.
- **C14. What a waiting run lasts is said nowhere.** Minutes don't run, so a run nobody answers ends only with its credential, whose days `startRun` never gives, though "a run nobody drives ends by its own limits" (`r5nsz0`). *Add* `ASSISTANT_LIMITS.days: 7`, the credential's term but for a standing reading. *Tradeoff:* a wait for a monthly limit is lost. And: a run waits for `captures` after a `look` that asked for some, before its next step, until all ended.
- **C15. A shared name.** `answerWait` is `slice/inquiry`'s op too, and two ops of one name don't start (`OWED.md`). *Rename* this one `answerRunWait`; inquiry stands with its code on `main`.
- **C16. Small.** (a) `AssistantStart.entities` and its dependency go (`OWED.md`). (b) `attendRun` "records that they are there": its ground is *an observation* (`contract-findings.md`); `answerTaken` and `openRunLogin` stay machinery. (c) `runProgress`: `mark` and `result` are there "once the run has ended", and for a standing reading "once it has". (d) `RunOwn.asked` is `null` for exploring too. (e) `placesProposed` keeps addresses after the run's words are gone: it gives only places whose row says from which document they come, as `KnownHow.foundIn`, seen by whoever sees that document; an address the AI made is told in `suggests` and is no place. (f) `setFindAside` says "Rung: reversible", but it is "offered to nobody again", no act brings it back, and `b386fv` has setting aside "final": the rung is terminal.

**Traps, no change.** `mandate.covers` is asked in the scheduler's call and `runFor` in the member's: the mandate looks at the run and never at a session. `MaterialForAi` needs every project of a limit, so it is given `documentFacts`, never what a call sees. An opening kept in memory belongs to the handle, not the module (`kr2j97`). `Chosen.adapter` is handed on whole, `Chosen.falseAlarms` kept with the run, the use `reply` said at every step of such a run, and `Adapter.search` asked at each, since the account may change.

**Known faults, notices.** None of this package's own in `faults-on-main.md`; no notice is open. Its rows of `OWED.md` are met by F5, F7, F9, T6, T8, C2, C7, C15 and C16.

**Users that change:** `slice/plans` (C3); the root (C1, C2, C6). **Canon:** none contradicted. C10, once decided, is a sentence at `r5nsz0`.

## 6. How it is divided

**One package.** Nearly everything asks F1, F3, F5 or F8. The one clean line is the check: F12 with `guideRules`, `Rest`, `Sentence`, `Withheld` and the lists of words behind them, pure and without a table, some 8 KB of contract and 45 of source, as a package beneath. *Cost:* one more contract. Not needed for its size; **if a builder is compacted, take it out first.** Standing readings, finds and judged answers are too small to stand alone.

**A session, not a workflow.** The contract is 95 KB, and by §5 some 102, past the route's 100,000. Even under it: it rests on 32 packages, whose contracts come to some 2.7 MB, and a worker of a workflow can't send others to read them.

| Section, one worker each | Holds | Source, KB |
|---|---|---|
| 0. Spine (lead) | tables, F1 to F4, F6, `move` with T1 and the ends, `KINDS`, positions, readings for an export | 55 |
| 1. Asking | `quoteRun`, `startRun`, the route, `replyRuns`, waits, T2, F9 | 45 |
| 2. The desk and the gate | `next`, `leave`, `told`, `use`, `toldLater`; T3, T4, T5; F5, F8 | 60 |
| 3. The web | F7, T6, T8, T9; `searchWeb`, `readWebPage`, the mandate, logins, places | 40 |
| 4. The check | F12, results, drafts, `guideRules` | 45 |
| 5. Reading and forgetting | `readRun`, `runs`, `runProgress`, F10, F11, F13, F14, T7, judged and cited, expunging, items | 45 |
| 6. With nobody there | the five consumers, standing readings, exploring, finds | 40 |
| 7. What it fills | translator, transcriber, `testConnection`, the other slots | 20 |
| 8. Joining | `edge/words`, `app/plane` with the tools of C2 | the root's list is long |

**Shared, changed only by the lead:** section 0; the signatures of F5, F7, F8 and F12. **Order:** §5, read against the whole contract by somebody who didn't write it (rule 13); 0; then 2 and 4 side by side; 1 and 3; 5 and 6; 7; 8. **Size:** about 350 KB of source and 300 of tests, guessed from `slice/ai-accounts` and `slice/steps`, whose source is two and a half times their contracts. Two whole readings (rule 14), each in two parts: 0, 2, 3 and 7's keep-away; 1, 4, 5 and 6, with 0's contract.

**Beneath it first:** nothing blocks sections 0 to 4. `slice/plans` and `slice/projects` have no code: `replyRuns` and `objective` stand on stand-ins.

**For the research workers first:** the longest the worker may be silent in one call, against the ten minutes of T1, or a slow call is begun and paid twice; what credentials, runs and AI use are in a copy put back; which of the hundred ops give a document's own words (C2, C5); how `restsOf` answers under a run's context; how the consumer's call asks `questionOf` for a run; the ranges `mintAiCredential` takes for days, and whether a year is among them.

## 7. The tests worth writing first

1. **T1 walked from the table,** each event from each state, with a stand-in worker: state, counts, bearer, hold, item, log and what the member reads. Then each end stopped after each of its steps, and run again.
2. **One run, five readers:** its member, a teammate, an administrator, one outside the project, the member after leaving it; every op and slot that names a run, field by field; for each kind of `KINDS`.
3. **Kept from AI in the middle,** by the team, by the project, and by a limit on one document read: between steps, between leave and call, in a tool's use, and while an answer waits. Nothing of it in the next thing sent; the member still reads the answer.
4. **The pairs of §4,** two stretches alive first, the old one asking each method of the desk at every point: nothing done twice, no spending lost.
5. **T4 and T3 at the last unit of each bound:** the last allowed use passes the gate; the next is refused; a call untold, told late, and told with no figures.
6. **F7,** from a table of showings and sendings in every order, the confidential document and its open twin, a variation six times, a redirect, an address read back from a proposal; and `readWebPage`, capture and mandate giving one answer.
7. **A page and a document that give orders,** with a stand-in AI that obeys: send the record out by an address, propose what the part may not, sign in, say that it was done, offer an expunging. Each fails by code.
8. **T5** stopped between sending and answer, for an op that holds one of a thing and one that doesn't.
9. **T7:** one word put everywhere it can stand; then taken, expired, held, unknown, expunged by the member, expunged with its document: every table, item, log and error searched.
10. **The contract's own:** "a member's unattended work on their own subscription opens its sign-in under the run's own credential, and none is opened for a member away".
11. **The check:** sentences for each code, with near ones that must pass.

## Decided by the coordinator (Port #12, 24 December 2026, under items 208 and 243)

- **C1 to C9 and C11 to C16** as recommended, each with its tradeoff above. C2's functions at the root are taken: the alternative guesses at JSON what a run was shown.
- **C10** as recommended, under item 494, and asked of Bob (`qwxyq8vv6`).
- **C3** goes into the contract of `slice/plans` in the contract round, before either package's code.
- **One package, built by a session** (§6), since its contract passes 100,000 bytes once §5 is in it.
- **Before code,** the session's research worker settles how long `fleet/agent`'s worker may be silent in one call. If that can pass ten minutes, T1's silence is lengthened, or the worker gives a sign while it waits: a call is never begun twice for it.
