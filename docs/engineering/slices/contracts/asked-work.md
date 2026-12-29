# Work that a member asks for, and how it reaches a member

29 December 2026. It answers the flaw `np97jx0rb` (on `registerRoute` of `kernel/work`) and rests on `72p2gr`, `p4f8rw`, `y3drm9`, `1s6kfb`, `h6zan6` and `13278s`. Written from the code and contracts of `main` at dfc87cba8 and of `claude/sm-b11-replies` at a62251854. Nothing was built or run. One point is Bob's: `qvs1ad53m`, on `72p2gr` (§2). "Request" is a piece of work asked for through `askForWork`, never a records request.

**In short.** Every button that asks for work is refused today, for nothing keeps a request. `ui/feed`, which keeps the queue and the task inbox, is to keep it. A request then stands in the queue of the member who asked. They do the work themselves, or start the assistant on it, where the team has one. No request needs an AI. Whether teammates see it too, and may take it, waits for Bob; it is built last and changes nothing built before.

## 1. The three questions, answered outright

1. **Which requests go to a member with no AI in it at all?** All of them: 20 kinds on `main` and one that Port B is building (§3). `askForWork` hands every request to the member's route and to nothing else. The assistant gets one only by `HandOver`, in the call of a member who hands it over. With no AI connected, or no worker for it, everything here works but that one act, which is then not offered.
2. **Who is asked?** Today nobody, since no route is registered. As built first: the member who asked, and nobody else. As recommended to Bob: the members who have joined the project that the request concerns, the first who takes it having it. A request never goes to somebody who may not see all it names.
3. **What stands on that member's list?** In their one queue, under "To do": what is asked for, in the words of the button; the question, act, document or draft it is about, as a link; who asked and when; and what they can do: do it on that page, start the assistant on it, mark it done, take it back. Once the assistant has it, the same item says how far that is and how many things wait to be decided.

## 2. What is so today

- **Nothing takes a request.** `registerRoute` is called once outside tests, in `assistantReaders` of `app/plane/src/assisting.ts`, for the assistant's route. So `Kernel.ask` finds no member's route and answers `route_absent`: "Nothing can take up the assistant's work for a member yet." `claude/sm-b11-replies` registers none either. The tests' worlds register one by hand, so no test shows it.
- **Nothing can reach the assistant that way either.** `HandOver` is given to the member's route alone. The assistant's side is built and waits: `assistantRoute` opens a run that waits for `estimate`, `runOfRequest` tells which run a request has.
- **It was drawn nowhere.** The old program had no router (`docs/engineering/kernel/port/work-port.md`: "the old tree has no router"); its drawings have buttons that ask the assistant at once, and a list of what was suggested, by the assistant or by a member (`docs/development/ux-substrate/screens/mock-screens.js` there). The kernel's paper supposed "the interface's inbox" (`g5-dimension-work-scheduler.md`). `survey/f-assistant.md` said that the route had no named owner, "for the coordinator"; nothing followed.
- **The canon doesn't say which member.** `72p2gr` has "goes to the member route, which is always present". `y3drm9` has "the interface registers the member route", and an interface keeps no table. `6mjkke`, the queue's screen, names no such item or act.
- **The shown words disagree:** three things are promised, and none is so.

| Where | What it says |
|---|---|
| The acts of 13 of the 18 ops, in `edge/words` `acts.ts` | "Members see your request among the work to be done", or that it goes to the members' work |
| `ask_for_analysis`, and the screens of a calculation and a comparison | "The request comes to you: do it yourself, or start the assistant on it" |
| `screen.bias.ask-others` | "Ask others to read it" |
| `ask_for_registers` | "Only you see a search asked for here" |

The contracts disagree too: `slice/following`, `slice/sweeps` and `intake/interpretation` have "the members' list of work", most others "the request goes to the member", `slice/assistant` "the member's own list of work". That is the question put to Bob. It isn't technical, since it changes what teammates see.

## 3. Every place that asks

"By hand" is the act by which a member does the work with no AI and no request. "AI" says whether `WORK_TAKEN` of `app/plane` takes the kind now.

| Op, in its package | Kind | Button today | By hand | AI |
|---|---|---|---|---|
| `askForSteps`, `slice/steps` | what could be done next | Question | `planStep` | yes |
| `askForHypotheses`, `slice/understanding` | what might explain it | Question | `holdHypothesis` | yes |
| `askForVersions`, `slice/citing` | other accounts of the support | Question | `writeVersion`, `citeLeg` | yes |
| `askForComparison`, `slice/determinations` | an act beside rules | Matter | `lay`, once the act is set beside the rules | yes |
| `askForAnalysis`, `substrate/analysis-proposals` | `analysis_recipe`, `analysis_table`, `analysis_lint` | Calculation (four) | `createCalculation`, `declareTable`, `noteLint` | yes |
| `askForRespects`, `slice/contradiction-acts` | how two sides may differ | a document's page | `exploreRespect` | no: not measured yet (`ofJudging`) |
| `askForDrafting`, `slice/case-drafts` | a case's account, what changed, a look through | a case's draft | `writeDraft` | yes |
| `askForResponses`, `slice/docket-inbox` | responses to a case | the docket | `fileToDocket` | yes |
| `askForPolicyReading`, `slice/bias` | statements in a policy | a bias page of the settings | `createBiasSet` | yes |
| `askForReading`, `intake/interpretation` | names, dates, tables in a part | none | `stateReading` | yes |
| `askForFollow`, `slice/following` | something to follow | none | `followSubject` | yes |
| `askForStanding`, `slice/sweeps` | a standing request or a sweep | none | `plantRequest`, `draftSweep` | yes |
| `askAboutAction`, `slice/action-dates` | laws, risk, what is sought, a date, a reply's layout | none | `changeAction`, `stateClock`, `layOutReply` | yes |
| `askForFilings`, `slice/filings` | sentences to look at again | none | `reviseText` | yes |
| `askForTheories`, `slice/counsel-packets` | theories for a lawyer | none | `assemblePacket` | yes |
| `askForJudgments`, `slice/contradiction-acts` | whether pairs conflict | none | `proposeJudgment`, `flagCandidate` | no, as respects |
| `askForScript`, `slice/wizard-scripts` | a wizard | none | `recordScript`, `reviseScript` | **no**: the kind stands in no table (§11) |
| `askForRegisters`, `slice/register-imports` | a search, a match, a number to watch | none | `searchRegisters`, `matchRow`, `followSubject` | no: refused before it asks (`assisted_waits`) |
| `askForOptions`, `slice/plan-replies` (Port B, its code not on `main`) | options for a plan, `PLAN_WORK` | none | `writeOption` | with Port B's branch |
| recording a reply, by `replyFollower` there | the same kind, with the reply named | none | the same | its run starts by itself, where the account's owner switched that on |

Two more doors lead to the same ops: an answer of the assistant may offer most of them (`OFFERED`), and any later screen may. All of them pass `askForWork`, so none needs a rule of its own here.

**Declared and asked by nobody:** 12 kinds, of money (2), time, norms, obligations (2), organisations (3), themes and guides (2). They are for runs a member starts directly. **No request, though so named:** `askForMissing` opens a question, `askForCheck` makes a task, `askForCapture`, `askForDate`, `askForCredits`, `askForAlert` and `askForCompleteCopy` do their own work.

## 4. What a member sees

1. **They press.** The receipt reads: "It is in your queue." The page keeps beside its button what was asked and is not done: "You asked for this on 29 December", with the acts of the item.
2. **In the queue** (`6mjkke`) one to-do for each request, under the question or project it is about; the bell counts it as any item. It is a to-do, since the member has put it on themselves; it leaves by one press, so it can't nag. No second list is made (`h6zan6`).
3. **They do it themselves:** the item leads to the page of the thing, where the act by hand stands. Nothing guesses that some later act was the work asked for. They mark it done. *Cost:* one press; instead of an inference in 18 packages that would often be wrong.
4. **Or they start the assistant.** "Start the assistant on it" hands it over in that same call. The panel then shows what it would take, and nothing is spent until they accept (`assistantRoute`). The item stays theirs and reads: "Waits for you to say yes", "The assistant is working on it", or, once it has ended, "The assistant has finished: 3 things to decide" or "It ended and proposed nothing". A run that ended leaves the request open: a machine resolves nothing (`7e02jj`). *Cost:* one more press to mark it done.
5. **What comes back** is listed where it is today: in the panel and on the page of its kind, by `request` of each package's read of open proposals. This paper adds no act of deciding.
6. **Without AI** the button "Start the assistant on it" isn't there: not where the team has no worker or no account serves the member, nor for a kind that the assistant doesn't take.
7. **They take it back** at any time, done or not.

## 5. In whose sight, and when

One judge, `seen(ctx, request)`, answers whether the call sees every thing the request names: each id by `heldAndVisible`, a project by the call's sight, and what has no id in the record by its row in the root's table (§8). All or nothing: a request of which one part is hidden is answered as none, uncounted (`2bsz3c`, `yw3b6b`). It is asked:

| At | What is asked | Who refuses |
|---|---|---|
| asking | the package's own judgment, as today; then `seen` again in the transaction that writes the row, since the call may have waited between | the package; `take` |
| each listing, count and opening | `seen`; and whether it can still be done (`stands`) | the feed |
| each act on it: done, taken back, handed over | `seen`, and whose it is | the feed |
| passing on or taking (part 4) | `maySee` of whoever is to have it, for each thing | the feed, `recipient_unfit` |
| handing over | the three above; then `mayHandOver`, what is kept from AI, and whether a run could read it, all in `assistantRoute`, unchanged | the assistant's own code, passed on |
| what comes back | the receiving op, as today | its package |

An answer is never kept from one moment to the next. `take` refuses a call that is no member's own session, with `not_a_session`: the scheduler and the assistant ask for nothing.

## 6. The states of a request

A row holds who asked, when, the kind, what is asked, whose it is, and how it ended. All else is read as it is asked for.

| State | How it comes about | In a queue | What is told, and to whom |
|---|---|---|---|
| none | `take` refuses, or the program stops before the row stands | no | the button's refusal; a package that kept a row of its own takes it back (`newRequestId`) |
| open, the asker's | `take` | the asker's | §4 |
| open, nobody's (part 4) | `take`, for a shared kind with somebody else to see it; or its holder lets go, leaves the team or loses sight of it | "Status", for the joined members of its project | who asked, and that nobody has it |
| open, somebody's (part 4) | taken or passed on | that member's "To do" | to the asker: who has it |
| with the assistant | handed over; or begun as a reply was recorded | its holder's | how the run stands, read of the run and never written here |
| done | marked done by whoever has it | no | "Recently resolved": who and when, for 14 days (`jgjdb8`) |
| taken back | by the asker | no | to a holder other than the asker, in the same list |
| opened again | by whoever ended it, within 14 days | as before | the line stays in its history |
| **out of date** | the question is divided or given its successor, the draft published or set aside, the text sent, the action or plan closed, the candidate resolved | stays, and says so | "This can't be done any more", with why, where they may see why; only marking done and taking back are offered |
| **material held out of use** | a file under a safety hold, or its text not read yet | stays | "It waits for the file"; it isn't handed over |
| **material out of sight** | limited since, or the member left its project | gone, and back once they see it again | nothing: not even that there was one. *Cost:* the asker may wonder where it went; a hint would tell of the limit |
| **material expunged or purged** | a thing it names is gone | gone for good | nothing; what was asked is deleted (§7) |
| **its project closed** | deactivated | out of every queue, back if it is opened again (`tg3dnr`) | on the project's page to its members: "Asked for before the project was closed" |
| **the asker gone** | no longer an active member | in nobody's queue | nothing, while requests are the asker's alone; it is theirs again if they return. In part 4 a shared one stays with the project: "Asked by Rosa, who has left" |
| **the holder gone** (part 4) | as above | nobody's again at once, as a task is (`holderOf`) | "Dev had it and has left" |
| its run stopped, refused or its member gone | the run's own table | as before the hand-over | "The assistant stopped", with the run's own reason to its own member |

Asked twice: the same member, kind and words, while the first is open, is refused `asked_already`, naming the first. Two presses must not make two. Another member may ask the same.

## 7. Who keeps it: `ui/feed`

**An existing package, since this is its own business.** It keeps the one queue and the task inbox: what somebody asks of members, whose it is, its history, taking, passing on and marking done, "recently resolved", and who else may see a thing (`maySee`). A check asked for stands there already (`ask_for_check`), for the reason that holds here: no other package has it. `6v6y1f` has other kinds of task use the same inbox. By the five reasons of `SURVEY.md`:

| Reason for a package of its own | Here |
|---|---|
| 1. One scope each | the same: the meaning scope, as tasks that name a project. Every read applies the call's sight. `qxqtgv`, on where a task naming a project is stored, stays open for both alike |
| 2. Free of the store | no |
| 3. A cycle | none: `kernel/work` is beneath it, and it learns of what stands above by readers the root makes, as today |
| 4. Isolation | no: nothing here is dangerous or can't be undone but expunging |
| 5. Size | 3,965 lines and a contract of 44,611 bytes now; about 5,100 lines and 62,000 bytes after all parts, under both bounds |

*Not `slice/assistant`:* a team with no AI needs it, and it is Port B's. *Not `kernel/work`:* it holds no table, by design. *Not `app/plane`:* it wires and keeps nothing of the members'. *Against `ui/feed`:* what is asked may hold members' words, which it has little of so far, so it gains an op that expunges.

**Tables,** all in the meaning scope and exported as tasks are:

| Table | Holds | A purge of a thing clears |
|---|---|---|
| `asked` | request, kind, receiver, asker, when, holder, how and when it ended, and how many things it names | nothing: it names none and holds no words |
| `asked_of` | request and each id it names, one a row; `bundleColumn` is the id | that row, so the request is unreadable from that commit on |
| `asked_what` | the request as asked (`ask`, `subject`) | nothing by itself; see below |
| `asked_line` | its history, only ever added to; no words | nothing |

**What was asked is deleted** by a consumer, `feed-asked`: at its next run where a row of `asked_of` is missing, by the count; and 14 days after it ended. A litigation hold is asked first (`askHold`), of each project or question named, and what is held waits. *Tradeoff:* between a purge and that run, the words lie unread in the store, where a purge can clear by one column only. A policy's text or a script may be among them. The consumer is due at once while a count is short. To remove a member's words at once, on a ground, there is `expunge_asked_words`, terminal and with the password, as every package has that keeps members' words.

**Ops, all admitted to a member's own session alone:**

| Op | Nature | Part |
|---|---|---|
| `asked_work`: of one thing or of all, those the call may be shown | look | 1 |
| `read_asked`: one, with what is asked, its history and its run | look | 1 |
| `finish_asked`, `take_back_asked`, `reopen_asked` | act, reversible | 1 |
| `expunge_asked_words` | act, terminal | 1 |
| `start_assistant_on` | act, reversible: the run can be stopped | 2 |
| `take_asked`, `let_go_asked`, `forward_asked` | act, reversible | 4 |

Outside the ops: `memberRoute(feed)`, the route that the root registers. Its `registered` keeps the hand-over in the handle, for its life; `take` writes the four tables in one transaction and starts nothing.

**Order at the hand-over.** The feed judges, notes in one transaction who hands it over, and then calls `HandOver` in the same call. A refusal is passed on and the note taken back. If the program stops in between, the run is found by `runOfRequest`, and pressing again gives the run it has: `assistantRoute` keeps one for each member and request. So what is told of a run always comes from the run.

**Reused as it stands:** the queue's reading, order, homes under questions and projects, snooze, the bell (`open_items`), "recently resolved", `maySee`, sealed positions, `NameReader`. A producer `asked_work` raises a kind `workAsked`, a to-do; part 4 adds `workToTake`, a Status item, since nobody must do it and each may mute it (`13278s`: only what can be acted on reaches the queue). `mark_items_done` isn't used: it closes an item by its door, and this has its own.

## 8. What `app/plane` wires

1. `kept(registerRoute(bound.work, memberRoute(feed)))` after `startFeed`. The kernel closes at its first use, which no start makes.
2. **`src/asked.ts`, one table with a row for each kind that is asked:** `names`, the ids in what is asked; `about`, the thing whose page it leads to, of those; `sees`, for what no id of the record tells, such as a table's key or a candidate; `stands`, whether it can still be done, or the code why not; `shared`, whether part 4 may show it to others. It rests on readers that exist, `questionOf`, `draftHeld`, `candidateToActOn`, `analysisWorkStands`, `actionOf`, `actionOfFiling`, `ActiveProjectReader`, and on the packages' own looks where there is no reader, as for a text that was sent.
3. A kind bound by a package that asks, with no row, stops the start, so none is forgotten. The 12 kinds nobody asks for have a row that says so. *Instead of* a reader in each of 18 packages: that changes 18 contracts for what the root can tell, as `requestConcerns` and `handOverJudge` do already.
4. `RunReader`: calls `run_of_request` and `run_progress` in the member's own call, and answers whether the run waits for them, works or has ended, and how many things it proposed. Both ops tell a run to its own member alone, so nobody else is told more than that it was handed over.
5. `assists(ctx, kind)`: whether the kind is in `WORK_TAKEN` and an account serves this member, by what `ui/ai` goes by to show its panel.

**Port B's packages are not changed.** `slice/assistant` and `slice/run-kinds` stand as they are. `slice/plan-replies` needs a row in the table of point 2, `shared` for `askForOptions` and the asker's alone where a reply is named, since that run begins by itself and a teammate would do the work twice. Whoever lands second adds the row; without it the start fails, and `ci` shows it. The coordinator should tell Port B.

## 9. What needs an AI

Only the run after `start_assistant_on`. Asking, listing, doing, ending and, later, taking and passing on need none, and the tests start none: a stand-in for the assistant's route answers as `assistantRoute` does. No call to an AI is made by anything in this paper.

## 10. Texts the canon needs

To be folded with the part that makes them so, in these words:

- **`y3drm9`,** in place of "the interface registers the member route and is always present": "The member route is `ui/feed`'s and is always present: it keeps each request with whose it is."
- **`epwtsj`,** added: "It keeps the work that members ask for through `kernel/work` until it is done or taken back, and hands a request to the assistant when its member says so."
- **New, a rule under `k45v2e`:** *Work a member asks for stands in their queue until they mark it done or take it back.* "A member does it on the page of what it is about, or starts the assistant on it. That a run has ended doesn't end it. Who may no longer see something it names is told nothing of it. It is gone for good once something it names is." Why: "Work asked for and kept nowhere is lost, and a machine's having finished isn't a member's having decided."
- **`6mjkke`,** acts: "Start the assistant on work asked for; Mark it done; Take it back". It must show: "Work asked for: what, of what, by whom and when; and, where the assistant has it, how that stands."
- **After Bob's answer,** `72p2gr`: which members see a request and may take it.

## 11. The parts

Lines count code, contract, tests and words together. Each part is one pull request. 1 comes first; 2 needs it, and 3 and 4 need nothing of each other.

| Part | What | Size | Its tests, in a line | Closes |
|---|---|---:|---|---|
| **1. Kept, and in the asker's queue** | `ui/feed`: tables, route, looks, ending, expunging, consumer, item. `app/plane`: §8, 1 to 3. `ui/home`: the item's acts. `edge/words`: a name for each kind, the new codes, and the acts' words made true ("It is in your queue"), "Ask others to read it" among them | 1,500 | the table of §6 walked from its rows but for the runs; one thing out of sight hides all of it; a purge of one thing named leaves no words | half of `np97jx0rb`: no button is refused with `route_absent` |
| **2. Started on by the assistant** | `ui/feed`: `start_assistant_on`, how a run stands. `app/plane`: §8, 4 and 5. `ui/home`, `edge/words` | 450 | handed over after a restart; a refusal leaves the request as it was; pressed twice it has one run; with no assistant nothing offers it | `np97jx0rb` |
| **3. On the page where it was asked** | What is asked and open, beside the button: `ui/question`, `ui/matter`, `ui/document`, `ui/case`, `ui/subjects`, `ui/settings`, by one view in `ui/shell` | 550 | the view draws each state of §6 that has words | nothing by itself; without it the queue alone tells |
| **4. Shared with the project** (after `qvs1ad53m`; not built if the answer is option 2, but for passing on) | `ui/feed`: `take_asked`, `let_go_asked`, `forward_asked`, the Status item, the holder gone. `ui/home`, `edge/words` | 600 | the first who takes it has it; nobody is reached who may not see it all; a kind kept to its asker reaches nobody | `qvs1ad53m` |
| **5. Options for a plan** | the row of §8, with whichever of this and Port B's branch lands second | 40 | none of its own: the start fails without it | nothing |

In part 4 "the joined members of its project" are those of the project a request concerns; of a request on a question, those of the projects that draw on it (`projectsDrawing`). With neither, it is in nobody's queue but the asker's, and is found on the page of the thing. Where nobody else could see it, it is the asker's from the start. Never shared: a search of the registers (`askForRegisters`), analysis, which hangs on the member's own setting (`vq7txc`), and a plan's options begun by a reply.

**Found on the way, and no part of this:**

- Nine ops have no button at all (§3). Asking works through them once part 1 stands, but no screen offers them. Each is its own screen's to add.
- `wizard_script` stands in no row of `WORK_TAKEN`, though `slice/wizard-scripts` heads its section "what the assistant proposes". Handed over it would be `request_absent`, so §8, 5 keeps it from being offered.
- No screen decides on what is proposed in analysis. `br-asked.md` has raised that.
- `registerRoute`'s flaw went unseen because each world of tests registers a route by hand. Nothing is added for it: part 1's check at the start and the queue itself would show it.

## 12. Decided here, technically

| Decision | Reason | Cost |
|---|---|---|
| The feed keeps requests, and no new package does | §7 | its contract grows by some 40 in 100 |
| A request is ended by a member and never by a run or an inference | `7e02jj`; a wrong guess would lose work | one press |
| Nothing is told of a request that went out of sight | `2bsz3c`: neither name, count nor hint | the asker may wonder |
| How a run stands is read of the run | two copies would come apart | two looks for each request handed over, as the queue is read; only those handed over, or begun by a reply, are asked |
| What each kind names stands in one table in the root | 18 contracts stay as they are | the root knows the inside of 21 kinds of ask, as typed by their owners |
| Words go 14 days after the end | so that ending can be undone | they stay that long; expunging takes them at once |
