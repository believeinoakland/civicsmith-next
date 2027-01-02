# Work that a member asks for, and how it reaches a member

29 December 2026. It answers the flaw `np97jx0rb` (on `registerRoute` of `kernel/work`) and rests on `72p2gr`, `p4f8rw`, `y3drm9`, `1s6kfb`, `h6zan6` and `13278s`. Written from the code and contracts of `main` at dfc87cba8 and of `claude/sm-b11-replies` at a62251854. It was read a second time against the canon and the code the same day; §13 says what that changed, and the paper reads as it stands since. One point was Bob's: `qvs1ad53m`, on `72p2gr`, which he answered the same day, "As recommended": the members who have joined the project see a request, and the first who takes it has it (part 4). "Request" is a piece of work asked for through `askForWork`, never a records request.

**In short.** Every button that asks for work is refused today, for nothing keeps a request. `ui/feed`, which keeps the queue and the task inbox, is to keep it. A request then stands in the queue of the member who asked. They do the work themselves, or start the assistant on it, where the team has one. No request needs an AI. Teammates who have joined its project come to see it too, and the first who takes it has it; that is part 4, which changes nothing built before.

## 1. The three questions, answered outright

1. **Which requests go to a member with no AI in it at all?** All of them: 20 kinds on `main` and one that Port B is building (§3). `askForWork` hands every request to the member's route and to nothing else. The assistant gets one only by `HandOver`, in the call of a member who hands it over. With no AI connected, or no worker for it, everything here works but that one act, which is then not offered.
2. **Who is asked?** The member who asked has it, until another takes it. With part 4 the other members who have joined the project that the request concerns are told of it, and the first who takes it has it. A request never goes to somebody who may not see all it names.
3. **What stands on that member's list?** In their one queue, under "To do": what is asked for, in the words of the button; the question, act, document or draft it is about, as a link; who asked and when; and what they can do: do it on that page, start the assistant on it (part 2), mark it done. Once the assistant has it, the same item says how far that is and how many things wait to be decided.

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

The contracts disagree too: `slice/following`, `slice/sweeps` and `intake/interpretation` have "the members' list of work", most others "the request goes to the member", `slice/assistant` "the member's own list of work". That was the question put to Bob, and his answer settles it for all of them. Until part 4 stands, the words say what is so: it goes to the queue of the member who asked.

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

1. **They press.** The button says beforehand: "It goes to your queue. Do it yourself, or start the assistant on it if you have one." Of a kind the assistant doesn't take it says: "It goes to your queue, for you to do." Of a kind that is shared it adds: "If it is for a project, its members see it too, and one of them may take it." From part 3 on, the page keeps beside its button what was asked and is not done: what, by whom and when, who has it as far as the reader may know, how the assistant stands with it, and each act that is theirs, as in the queue (`askedHere` of `ui/shell`).
2. **In the queue** (`6mjkke`) one to-do for each request, under the question or project it is about; the bell counts it as any item. It is a to-do, since the member has put it on themselves; it leaves by one press, so it can't nag. No second list is made (`h6zan6`).
3. **They do it themselves:** the item leads to the page of the thing, where the act by hand stands. Nothing guesses that some later act was the work asked for. They mark it done, as they mark any to-do that names no act of its own (`mark_items_done`), and can bring it back for 14 days. *Cost:* one press; instead of an inference in 18 packages that would often be wrong.
4. **Or they start the assistant** (part 2). "Start the assistant on it" hands it over in that same call. The panel then shows what it would take, and nothing is spent until they accept (`assistantRoute`). While it waits for their yes, the item says so, and the assistant's own item about that wait (`run_waits`) is left out by `ui/feed`, so one thing to do stands there once. While the assistant works, there is nothing for them to do, so the item leaves the queue and the bell, and the panel and the page of the thing tell how far it is. It is back once the run has ended or stopped: "The assistant has finished: 3 things to decide", or "It ended and proposed nothing", and "Mark it done" then stands first. How many it proposed is told as "that you can see": what became of each since is its package's to say. Once a run has ended, however it did, whoever has the request may start the assistant on it again, on the item and on the page of the thing: another run opens, and what the last one proposed stands. Of several runs the newest is told. A run that ended leaves the request open: a machine resolves nothing (`7e02jj`). *Cost:* one press.
   *Is there a truer end than that press?* Two were tried. **The run's end** ends it: it would say a member's work was done because a machine stopped, though what it proposed waits, or it proposed nothing. **The last thing proposed being decided** ends it: that is a member's act, but on the proposal. Whoever set all three aside has decided them and still lacks what they asked for. And what is open can't be told by the same rule for all: each of 18 packages tells an open proposal only to who may see all of it, so "none is left" may mean "none that you see". So the press stays, and is asked for only when nothing else is left to do.
5. **What comes back** is listed where it is today: in the panel and on the page of its kind, by `request` of each package's read of open proposals. This paper adds no act of deciding.
6. **Without AI** the button "Start the assistant on it" isn't there: not where the team has no worker or no account serves the member, nor for a kind that the assistant doesn't take.
7. **There is no act of taking back.** While the asker has a request, "take it back" and "mark it done" do the same: it leaves their queue, and the others' lists with it. Once a teammate has taken it, whether it is wanted no more is for the two to settle: they may have begun, and the canon gives them the request.
8. **A teammate takes it** (part 4). While nobody has taken it, each other member who has joined its project, and may see all it names, has it among their Status items: "Rosa asked what might explain this", with "Take this on". The first who presses has it as a to-do, and it leaves all other lists, the asker's too; the page of the thing tells who has it, and "Recently resolved" tells the asker who did it. They may let it go, and it is the asker's again, or pass it on to another member of the project, without a note, which would be one more thing to remove with its words. Whoever asked keeps it from being taken by the same press, or by starting the assistant on it.

## 5. In whose sight, and when

One reader, which the root makes (`AskedReader`, §8), answers of a request, for a call, what it is about, all it names, and whether it can still be done; or `null` where the call may not see every thing it names. All or nothing: a request of which one part is hidden is answered as none, uncounted (`2bsz3c`, `yw3b6b`). It is asked:

| At | What is asked | Who refuses |
|---|---|---|
| asking | the package's own judgment, as today; then the reader, and in the transaction that writes the row whether a document named was expunged meanwhile, since the removal of what rests on it would pass a row written after it | the package; `take` |
| each listing and count | the reader | the feed |
| each act on it: done, brought back, handed over | the reader, and who has it now: an item not in the caller's queue can't be acted on | the feed |
| its words expunged | the reader, and who asked: they are the asker's own | the feed |
| taking it, or being passed it (part 4) | the reader for whoever takes it, `mayBeAsked` for whoever is passed it; and whether they have joined a project it concerns | the feed, `asked_unknown`, `asked_recipient_unfit` |
| each look at whose it is (part 4) | `mayBeAsked` of whoever took it, and whether they are in a project it concerns | the feed: it is the asker's again |
| handing over | the three above; then `mayHandOver`, what is kept from AI, and whether a run could read it, all in `assistantRoute`, unchanged | the assistant's own code, passed on |
| what comes back | the receiving op, as today | its package |

An answer is never kept from one moment to the next. `take` refuses a call that is no member's own session, with `not_a_session`: the scheduler and the assistant ask for nothing.

## 6. The states of a request

A row holds who asked, when, the kind and what is asked. How it ended is the mark every such to-do has (`done`). All else is read as it is asked for.

| State | How it comes about | In a queue | What is told, and to whom |
|---|---|---|---|
| none | `take` refuses, or the program stops before the row stands | no | the button's refusal; a package that kept a row of its own takes it back (`newRequestId`) |
| open, the asker's | `take`; or whoever took it lets go, leaves the team or loses sight of it | the asker's "To do"; and, of a shared kind that can still be done, "Status" for the other joined members of its project | §4 |
| open, somebody's (part 4) | taken or passed on, once by the asker themself too | that member's "To do", and no other list | on the page of the thing: who has it |
| with the assistant | handed over; or begun as a reply was recorded | its holder's | how the run stands, read of the run and never written here |
| done | marked done by whoever has it | no | "Recently resolved": who and when, for 14 days (`jgjdb8`), but not to an asker to whom it would name a member of a hidden project they aren't in (`ba1qzw`) |
| opened again | by whoever ended it, within 14 days (`take_back_done`) | as before | both marks stay |
| **out of date** | the question is divided, the draft published or set aside, the text sent, the action closed, the two sides decided or no longer held as they were, the project closed | stays, and says so | why it can't be done any more; it can be marked done |
| **material held out of use** | a file under a safety hold | stays | "It waits: a file it rests on can't be used yet"; it isn't handed over |
| **material out of sight** | limited since, or the member left its project | gone, and back once they see it again | nothing: not even that there was one. *Cost:* the asker may wonder where it went; a hint would tell of the limit |
| **material expunged or purged** | a thing it names is gone | gone for good | nothing; what was asked is removed (§7) |
| **the asker gone** | no longer an active member | in nobody's queue | nothing, while requests are the asker's alone; it is theirs again if they return. In part 4 a shared one stays with the project, whose members may take it |
| **whoever took it gone** (part 4) | as above, or no longer able to see all of it, or in no project it concerns | the asker's again at once, as a task is nobody's (`holderOf`), and the others may take it | nothing: why would tell of a limit |
| whoever took it back in sight of it, or on the team | as above | theirs again, unless another took it meanwhile | - |
| its run stopped, refused or its member gone | the run's own table | as before the hand-over | "The assistant stopped", with the run's own reason to its own member |

Asked twice: the same member, kind and words, while the first is open, is refused `asked_already`. It can't name the first, since only a route's code passes `askForWork`; the first is in the same member's queue. Two presses must not make two. Another member may ask the same.

## 7. Who keeps it: `ui/feed`

**An existing package, since this is its own business.** It keeps the one queue and the task inbox: what somebody asks of members, whose it is, its history, taking, passing on and marking done, "recently resolved", and who else may see a thing (`maySee`). A check asked for stands there already (`ask_for_check`), for the reason that holds here: no other package has it. `6v6y1f` has other kinds of task use the same inbox. By the five reasons of `SURVEY.md`:

| Reason for a package of its own | Here |
|---|---|
| 1. One scope each | the same: the meaning scope, as tasks that name a project. What rows here name of a hidden project is an id, as a task's row does, and every read applies the call's sight. `qxqtgv`, on where a task naming a project is stored, stays open for both alike |
| 2. Free of the store | no |
| 3. A cycle | none: `kernel/work` is beneath it, and it learns of what stands above by readers the root makes, as today |
| 4. Isolation | no: nothing here is dangerous or can't be undone but expunging |
| 5. Size | 3,965 lines and a contract of 44,611 bytes now; about 4,600 lines and 58,000 bytes after all parts, under both bounds |

*Not `slice/assistant`:* a team with no AI needs it, and it is Port B's. *Not `kernel/work`:* it holds no table, by design. *Not `app/plane`:* it wires and keeps nothing of the members'. *Against `ui/feed`:* what is asked may hold members' words, which it has little of so far, so it gains an op that expunges. *That no lower package needs it:* checked. `ui/feed` is imported by `app/plane` alone for what runs, and by the screens and `edge/words` for types. The packages that ask import `kernel/work`, which is given the route by the root and names no keeper. So the arrow stays downward, and the kernel's world of tests goes on with a route of its own.

**Tables,** all in the meaning scope and exported as tasks are (from part 2 on also `asked_handed`: a request given to the assistant, by whom, when, and the mark of that press; it goes with its request; and from part 4 on `asked_line`: each time one was taken, let go or passed on, by whom, to whom and when, the last of which stands):

| Table | Holds | A purge of a thing clears |
|---|---|---|
| `asked` | request, kind, receiver, asker, when, and how many things it names | nothing: it names none and holds no words |
| `asked_of` | request and each id it names, one a row; `bundleColumn` is the id | that row, so the request is told to nobody from that commit on |
| `asked_what` | the request as asked (`ask`, `subject`) | nothing by itself; see below |

How it ended is in `done`, the table of every to-do marked done. Beside these stand the two tables by which any package follows what is expunged (`declareExpungedTables`).

**Nothing goes for its age.** What was asked stays once it is done, as what is recorded does (`nnapet`: "Material is added, not removed, save by purge and expunging").

**What goes with something it names,** and when, since a purge and an expunging are two acts:

| | An expunging of a document | A purge of one bundle |
|---|---|---|
| At once, in the removal's own commit | the document is held no more, so the request is told to nobody | its row of `asked_of` is cleared, so the request is told to nobody |
| Then | the consumer `feed-asked-expunged`, made by `whenExpunged` of `kernel/passages` as in 19 other packages, removes the request, on the same ground, by the same member, the document's hold asked again, and leaves a tombstone | the consumer `feed-asked`, due at once while a count is short, removes the rest; while a litigation hold stands it waits a day at a time, since what else the request names may be under it |

*Does the canon allow words to lie unread until a consumer has run?* Yes, for both, where nobody is told of them meanwhile. A package whose rows are in another scope than the document can't join the transaction that removes it. `whenExpunged` is the one way made for that, and what `2tmbhk`, `d5kpaf` and `5qbxm3` ask of an expunging holds in it: the ground, the member, the tombstone, the hold. A purge clears only the rows that are keyed to its bundle (`a19qth`), and `slice/steps` removes what one leaves in the same way (`steps-orphans`). What a request holds of a document is ids, places, and the member's own words about it; the file's words come in only as a sheet's name, which `rk4e26` lets stand for now, so files that gave way aren't followed.

To remove a member's words at once, on a ground, there is `expunge_asked_words`, terminal and with the password, as every package has that keeps members' words. The request goes with them. Where the assistant had it, its run holds a copy of what was asked until a day after its end, or until the member's device has it: the act answers that run, and `expunge_from_assistant` removes it there. What went on under a hold is told to the package that keeps the holds (`askedExpungedUnderHold`).

**Ops, all admitted to a member's own session alone:**

| Op | Nature | Part |
|---|---|---|
| `expunge_asked_words` | act, terminal | 1 |
| `start_assistant_on` | act, reversible: the run can be stopped | 2 |
| `asked_of_thing`: the requests that name one thing, those the call may be shown, with what the caller may do about each | look | 4, for part 3's pages |
| `take_asked`, `let_go_asked`, `forward_asked` | act, reversible | 4 |

Reading, marking done and bringing back need none of their own in part 1: the item tells what was asked, and its kind names no act of its own (`general_resolve`), so `read_feed`, `mark_items_done`, `take_back_done` and `recently_resolved` serve it as they are, and so do the screens. In part 4 marking done asks who has it, and again as it is written, since another may take it meanwhile.

**Whose act it is once another has it (part 4),** settled by `72p2gr` ("the first who takes it has it"), `8q441g` and `9vk4q9`: marking it done, bringing it back, starting the assistant on it, passing it on and letting it go are for whoever has it. Removing its words for good is the asker's alone, whoever has it, since the words are theirs; a member whose run holds a copy is named to them, for each removes their own, where the two are in a project it concerns together; that another's may hold one is said at every removal, so that nobody learns of a project hidden from them. While a run goes on or waits, a request stays with that run's member; once it has ended the request may be passed on, and its new holder may start the assistant for themself, on their own account.

**Which projects a request concerns** is the root's to say (`sharedWith`): those it names, else that of the action or the determination it is about, else those that draw on its question, with those that its question or document is limited to. A hidden one counts only while the asker is in it: that one of its members took the request would tell the asker of it (`yw3b6b`). Where the asker was in it and has left, it counts again only if they are told nothing of the request any more, so that its members can still take what was asked there. For the same reason whoever has a request is named only to who is in a project it concerns together with them; to the asker, and to others where that project can be found by all, it is said that somebody has it; and where only a member of a hidden project has it, the others are told nothing, and are refused as for an id that names nothing. So is one marked done, to all but whoever asked and whoever had it. It is passed on only within a project that whoever has it is in, so that no answer tells who is in another.

Outside the ops: `memberRoute(feed)`, the route that the root registers. Its `take` writes the three tables in one transaction and starts nothing. Its `registered` keeps the hand-over from part 2 on.

**Order at the hand-over.** The feed judges, notes in one transaction who hands it over, and then calls `HandOver` in the same call. A refusal is passed on, and each press takes back its own note alone. If the program stops in between, the run is found by `runOfRequest`, and pressing again gives the run it has: `assistantRoute` keeps one for each member and request while it goes on, and opens another once it has ended. A refused press then leaves the note of the run before. So what is told of a run always comes from the run.

**Reused as it stands:** the queue's reading, order, homes under questions and projects, snooze, the bell (`open_items`), marking done and bringing back, "recently resolved", `maySee`, sealed positions, `NameReader`. A producer `feed_asked` raises a kind `workAsked`, a to-do; and since part 4 `workToTake`, a Status item, since nobody must do it and each may mute it (`13278s`: only what can be acted on reaches the queue).

## 8. What `app/plane` wires

1. `kept(registerRoute(bound.work, memberRoute(feed)))` after `startFeed`. The kernel closes at its first use, which no start makes.
2. **`src/asked.ts`, one table with a row for each kind that is asked:** `says`, the sentence of the item; `about`, the thing whose page it leads to; `names`, every id in what is asked, each with what it is; `words`, the member's own words in it; `over`, whether it can still be done, or the code why not. A second small table says how each sort of thing named is seen. *Tried in the code, kind by kind:*

| Kind | What it names, and how that is seen | Can it still be done |
|---|---|---|
| next steps | the question, or the project | the question's state |
| hypotheses, versions | the question (`heldAndVisible`) | the question's state (`questionOf`): a divided one is over. One given its successor isn't: "earlier" is what an older Civicsmith left, and such a one refuses the asking |
| comparison | the project; the event and the office, rows of the record; the norms (`normOf`) | the project |
| recipe, table, lint | the project, documents, facts and calculations, by the record; tables have no id there, so `countedOf` tells. The document behind a table, a payment or a calculation is named too, for such a thing is never expunged itself | `analysisWorkStands` |
| respects | the candidate, by the op `read_candidate`: its reader is given to one package alone | its state there, and whether both sides are held |
| judgments | the questions, norms, projects and documents of the pairs, and the pairs by the op `pairs_to_judge` | a pair that forms no more |
| a case's draft | the project and the draft (`draftReached`, which asks the call; `draftHeld` asks nobody) | set aside or published, in the same answer |
| responses | the published case (`editionsOf`) | always |
| a policy, a follow, a gathering, registers | the project, or nothing | the project |
| a reading | the document, and the question and project it is for | the file's use (`useOf`) |
| an action | the action (`actionOf`) | its state |
| a text's sentences | the text's action (`actionOfFiling`, `actionOf`), since the text is seen as its action is | sent (`textsOfAction`), or the action's state |
| theories | the project, questions, determinations (`determinationSight`) | the project |
| options for a plan | the plan (`planAt`), under its project where the call sees that, and the action of the reply that asked for them | closed; or the project |
| a wizard | the script it starts from, by the op `read_script` | always |

   So the root can tell of all, and no package's contract changes. In every kind a closed project says so.
3. A kind bound by a package that asks, with no row, stops the start, so none is forgotten. The 12 kinds nobody asks for are listed as such. *Instead of* a reader in each of 18 packages: that changes 18 contracts for what the root can tell, as `requestConcerns` and `handOverJudge` do already. *Nor* by running the asking again without writing: none of the 18 ops has a dry run.
4. `RunReader`: calls `run_of_request` and `run_progress` in the member's own call, and answers whether the run waits for them, works or has ended, and how many things it proposed. A wait that ends by itself counts as work. One whose time was over before it began, since the member left what it would take unanswered, is told as broken off. A run cut short as it was opened did nothing, and `runOfRequest` leaves it out: the request stands as if it had not been given. Both ops tell a run to its own member alone, so nobody else is told more than that it was handed over.
5. `assists(ctx, request)`: whether `assistantRoute` would take it, judged whole, so that what the package that asks lets no run have isn't offered either (`requestJudge` of `slice/assistant`), and an account serves this member, by what `ui/ai` goes by to show its panel (`my_ai`, for the part that does that work and the project the run would be over). In analysis the member's suggestions must be on too.

**Port B's packages are not changed.** `slice/assistant` and `slice/run-kinds` stand as they are. The row for `slice/plan-replies` stands since 1231. With part 4 it is `shared` for `askForOptions`, and the asker's alone where a reply is named, since that run begins by itself and a teammate would do the work twice; one that a recorded reply began has a sentence of its own, `plan_options_reply`.

6. `mayBeAsked` (part 4): whether a member who isn't calling may see all that a request names, by their own sight as it stands (`awayCredentials` of `kernel/credentials`, which reads and reaches no op). What it names is found by the call that asks. That sight is made once in a call for each member, as the caller's own is. `sharedWith` says with whom a request is shared and looks up nothing else, since every list looks at every open request of the team: of those the caller could neither take nor has, no title is read and no op is asked, but for a pair of sides. A wizard's script is open to every member, and a pair of sides is judged by its sides.

## 9. What needs an AI

Only the run after `start_assistant_on`. Asking, listing, doing, ending and, later, taking and passing on need none, and the tests start none: a stand-in for the assistant's route answers as `assistantRoute` does. No call to an AI is made by anything in this paper.

## 10. Texts the canon needs

To be folded with the part that makes them so, in these words:

- **`y3drm9`,** in place of "the interface registers the member route and is always present": "The member route is `ui/feed`'s and is always present: it keeps each request with whose it is."
- **`epwtsj`,** added with part 1: "It keeps the work that members ask for through `kernel/work`, and is the member route." Added with part 2: "It hands a request to the assistant when its member says so."
- **New, a rule under `k45v2e`:** *Work a member asks for stands in their queue until they mark it done.* "A member does it on the page of what it is about. That a run of the assistant has ended doesn't end it. Who may no longer see something it names is told nothing of it. It is gone for good once something it names is." Why: "Work asked for and kept nowhere is lost, and a machine's having finished isn't a member's having decided."
- **`6mjkke`,** with part 1, it must show: "Work the member asked for: what, of what and when; and why, where it can't be done any more." Its act, "Mark it done", is there already. With part 2, acts: "Start the assistant on work asked for"; it must show: "Of work the assistant has: that it waits for the member's yes, or has ended, and what it proposed."
- **With part 4,** `72p2gr`, added: "The members who have joined the project that a request concerns see it, those alone who may see all that it names, and the first who takes it has it. Where it concerns no project, it is the asker's. A search of the public registers, help with a calculation, and options for a plan that began as a reply was recorded are the asker's alone."

## 11. The parts

Lines count code, contract, tests and words together. Each part is one pull request. 1 comes first; 2 needs it, and 3 and 4 need nothing of each other.

| Part | What | Size | Its tests, in a line | Closes |
|---|---|---:|---|---|
| **1. Kept, and in the asker's queue** | `ui/feed`: tables, route, item, expunging, the two consumers. `app/plane`: §8, 1 to 3. `ui/home`: that the item's words are the member's. `edge/words`: a sentence for each kind, the new codes, and the acts' words made true ("It goes to your queue, for you to do"), "Ask others to read it" among them, and those that offer the assistant on it | 1,100 | the table of §6 walked from its rows but for the runs; one thing out of sight hides all of it; a purge of one thing named leaves no words; and one through the whole program, from the press to done by hand, with no AI connected | half of `np97jx0rb`: no button is refused with `route_absent` |
| **2. Started on by the assistant** | `ui/feed`: `start_assistant_on`, how a run stands. `app/plane`: §8, 4 and 5. `ui/home`; `edge/words`, the buttons' words again | 450 | handed over after a restart; a refusal leaves the request as it was; pressed twice it has one run; with no assistant nothing offers it | `np97jx0rb` |
| **3. On the page where it was asked** | What is asked and open, beside the button: `ui/question`, `ui/matter`, `ui/document`, `ui/case`, `ui/subjects`, `ui/settings`, by one view in `ui/shell` | 550 | the view draws each state of §6 that has words | nothing by itself; without it the queue alone tells |
| **4. Shared with the project** (Bob's answer to `qvs1ad53m`; waits for part 1 alone) | `ui/feed`: `take_asked`, `let_go_asked`, `forward_asked`, the Status item, the holder gone. `ui/home`, `edge/words` | 600 | the first who takes it has it; nobody is reached who may not see it all; a kind kept to its asker reaches nobody | `qvs1ad53m` |
| **5. Options for a plan** | the row of §8, with whichever of this and Port B's branch lands second | 40 | none of its own: the start fails without it | nothing |

In part 3, as built, the view stands on a question (beside each of its three buttons, and under a heading of their own for whatever else names it), on Matter (beside the comparison, by the event chosen; and on a determination for whatever names that), on a calculation and a table, on a document, on two documents in tension (beside the button that asks how they may differ; and by itself once they are decided), and on the bias pages, where alone a policy that was asked about for the team is met. Where the page is of nothing the request names, as where a calculation is begun, it stands while the member is on it, and in their queue after that. A case's page doesn't have it yet. A request is met on the page of each thing it names, not of the first alone. The member who removes what they asked for good is told there which work of the assistant holds a copy: their own, which the same place removes, and that of others, by name where they may be named. Where a wizard's guide is open, the assistant's panel opens before it, and the guide is there again once that is closed.

In part 4, as built (§5 to §8 go before this paragraph), "the joined members of its project" are those of the project a request concerns; of a request on a question, those of the projects that draw on it (`projectsDrawing`). With neither, it is in nobody's queue but the asker's, and is found on the page of the thing. Where nobody else could see it, it is the asker's from the start. Never shared: a search of the registers (`askForRegisters` with `want: "search"`; a match or a watch sought for a project is that project's), analysis, which hangs on the member's own setting (`vq7txc`), and a plan's options begun by a reply.

**Found on the way, and no part of this:**

- Nine ops have no button at all (§3). Asking works through them once part 1 stands, but no screen offers them. Each is its own screen's to add.
- `wizard_script` stands in no row of `WORK_TAKEN`, though `slice/wizard-scripts` heads its section "what the assistant proposes". Handed over it would be `request_absent`, so §8, 5 keeps it from being offered.
- No screen decides on what is proposed in analysis. `br-asked.md` has raised that.
- `registerRoute`'s flaw went unseen because each world of tests registers a route by hand. Part 1's one test through the program closes that gap.

## 12. Decided here, technically

| Decision | Reason | Cost |
|---|---|---|
| The feed keeps requests, and no new package does | §7 | its contract grows by some 40 in 100 |
| A request is ended by a member and never by a run or an inference | `7e02jj`; a wrong guess would lose work | one press |
| Nothing is told of a request that went out of sight | `2bsz3c`: neither name, count nor hint | the asker may wonder |
| How a run stands is read of the run | two copies would come apart | two looks for each request handed over, as the queue is read; only those handed over, or begun by a reply, are asked |
| What each kind names stands in one table in the root | 18 contracts stay as they are | the root knows the inside of 21 kinds of ask, as typed by their owners |
| Nothing goes for its age | `nnapet` | words of finished work stay until a purge or an expunging |
| A request is marked done as any to-do without an act of its own is | nothing new to learn, to build or to keep in step | in part 1 there is no word for "I no longer want this" |

## 13. What the second reading changed

29 December 2026, against `72p2gr`, `y3drm9`, `6mjkke`, `13278s`, `7e02jj` and the canon on expunging (`hh252g`), and in the code at dfc87cba8.

| Doubt or finding | What was found | Changed |
|---|---|---|
| Words that stay in the store after something they name is purged | allowed, unread, until a consumer runs (§7). But the first design noticed only a purge: **an expunging clears no other package's rows**, so a request on an expunged document would have been hidden and its words kept for ever, with no tombstone | §7: `whenExpunged`, as elsewhere |
| Words deleted 14 days after the end | against `nnapet`; and nothing needed it | taken out |
| Whether the root can tell of all kinds | it can. Three readers named first don't serve: `candidateToActOn` is given to one package alone, `draftHeld` asks no caller, and no reader tells "given its successor", which isn't what `question_earlier` means | §8's table |
| That a member must mark done what the assistant finished | it stays, and is asked for only when nothing else is left; meanwhile the item is out of the queue | §4, 4 |
| Four ops and a history of its own for ending a request | the to-do that names no act of its own is that already, screens and undoing included | §7 |
| `ui/feed` as keeper | holds, and no lower package needs it | §7 |
| A request told to somebody who may not see what it names | none is: the producer reads the caller's own alone, and one thing hidden hides it. An administrator is told of nobody else's | - |
| That every request can be done with no AI | the act by hand of each row in §3 stands in its package's contract and admits a member. For nine kinds no screen has a button to ask, so only an answer of the assistant's, or a later screen, asks for them | - |
| Buttons that offer to start the assistant on a request | not so before part 2 | §11, part 1's words |
