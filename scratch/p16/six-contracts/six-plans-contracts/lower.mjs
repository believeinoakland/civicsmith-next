// What the paper of slice/plans changes in the source: per item [reason, {t,k,c}], and the items that are new.
export const HEAD=`
The contract of \`slice/plans\`: a team's working material for deciding what to do about its matters. A plan holds the matters it is about, suspected or determined, and what the team wants of each; the options, written or adopted, and which were chosen, declined or done; the scenarios that lay the chosen ones out in phases, with checkpoints a member judges; and how the work is kept going: its reviews, preparation, comments and reports. What is proposed for a plan, and the runs a reply starts, are \`slice/plan-replies\`', above.

A plan decides nothing and does nothing by itself. Choosing, starting, judging and closing are members' acts; what an option starts is \`slice/action\`'s, and a plan never moves an escalation. The machine marks an option whose premise or date changed, and no more. Nothing here holds a cost, an assignee, hours, a priority or a score, and nothing here is ever published or filed on a docket. It lives in the meaning scope.

Rule: who sees a plan. A plan may name a project as its focus. \`gate\` of \`slice/project-stances\` alone says who reads that project's thinking, how far a published case opened it, and who may act in it.

| Of its project \`gate\` answers | Of the plan and everything in it |
|---|---|
| \`part\` or \`sees\`; or the plan names no project | every look; and an act, by a member who holds contribute, where the gate lets them act |
| \`opened\` | looks alone, none at a reminder, and none of a counsel matter's; what would tell of a source is withheld (\`tellsOfSource\`, asked of each act whose words would be shown, by its id, and of each thing named) |
| a refusal | nothing: it answers exactly as one that does not exist, and no list, count, place on a page, item or refusal turns on it |

A reminder is seen by the member who asked for it alone.

Rule: what is withheld. A matter is seen by whoever sees its plan and the question or determination it is about. One the call may not see is left out whole, with each comment, mark, act, check and day on it, and its id wherever it would stand. Anything else named that the call may not see is left out of a list, or reads \`null\`. The answer then says that something is withheld (\`withheld\`), and not what or how many. A word that turns on what is withheld, or can't be read, reads \`undetermined\` unless what is seen decides it, so two members can read one plan differently. Of a cure by a determination that the call may not see nothing is told: it is as none.

What the call may not see it doesn't change either. An act that writes an option or a scenario again leaves it as it was, where it is given \`null\` or left out.

Rule: one matter. It is its question; or its determination, norm and portion by its parsed path, a whole norm and a portion of it being two. It is live, one to plan for, unless its question was deferred, dismissed or divided or its determination superseded, whoever concluded the question. How it stands is read anew each time. No plan cites it by an edge of the record, so none holds a question back from being set aside or divided.

| A matter | By | Comes to be |
|---|---|---|
| suspected; or determined, and superseded since | \`matter_determined\` | determined, by the determination given: it keeps its id, what is wanted, its options, started ones too, its reply and its watches |
| either | \`matter_removed\` | taken off for good, the last one too, its options no longer showing it; added again it is another |

Rule: what was done about a matter. It is read from the actions that this plan's options serving it started, its escalation, the one open or suspended, else the newest, and the cures of its determination: an account drafted; one approved, the approval standing; a notice of the chance to fix sent; anything else sent; a cure that stands. A sending or an approval taken back counts for nothing, and so does where a member moved an action, or an action of another plan.

Rule: how a phase starts. It starts on the later of the day it was laid out with that start and the day below, and once started stays so, unless the entry it rested on is taken back or the judgment replaced. What hangs on something withheld reads \`undetermined\`, and so does all after it.

| \`starts\` | The day |
|---|---|
| \`start\` | the day it was laid out so |
| \`after\` another | the day that one's checkpoint was judged, either way; for one with none, the day the last of its options read done or declined; with neither, the day it started |
| \`judged\` | the day of the judgment that stands, if it is that one |
| \`matter\` | the first day it stood so, or its escalation was at that stage |
| \`occurrence\` | the day the change to that state was recorded; of \`null\`, for the first occurrence whose trigger is not before the day the phase was laid out |

Rule: the plan's own days. They are read in the team's zone, and undetermined where none is held. All end as the plan closes, and while it is paused only its day to look again is due.

| Day | Due | Ends by |
|---|---|---|
| a checkpoint | so many days after its phase started, the scenario not set aside | \`judgeCheckpoint\`; the condition laid out in other words, which asks anew by the same day |
| a review | once a day of the rhythm came since the later of the last review, the rhythm's setting and the plan's going on | \`recordReview\`, all that came at once |
| to look again | on its day | going on, or a pause anew |
| preparation | on the day its member set, while it is wanted | done, dropped, or another day |

Each goes to whoever took it up last, else to whoever laid it out or set it, while they take part in the project, or for a plan of none are active in the team; else to the project's owners, or to nobody.

Rule: how a mark stands. Every reply that reaches a plan has each option's dates and matters and each phase's start compared with how they stood when written or last compared, as the whole record has them; a change is marked once for each reply, option or phase, and what changed. A mark on an option stands until a member who was shown it decides on the option; \`phase_opened\`, until one records a review or the scenario is laid out again or set aside; \`next_routes\`, until such a review or a later reply that has any. It is gone where its reply is taken back.

Rule: whose words. What a member wrote is held once, under the act that wrote it (\`Written\`): the reason in a dependency's basis too, and the text of a proposal beside the option adopted from it. Search, items, the history and the closing copy name the act and hold no words; those of another package are read where they are held.

Rule: acts that meet. An act reads and judges, waiting for what must be waited for, and in the transaction that writes reads again, without waiting, all it judged by. So of two plans of a project that take one matter the second is \`matter_planned\`, of two acts over one reading the second \`plan_moved\`, and an act on a plan closed meanwhile \`plan_closed\`; an option is started once, and what refuses its action leaves it as it was; the consumer changes nothing chosen; and nothing writes back words expunged meanwhile.

Rule: what a refusal tells. What it concerns stands in its items by its id, and anything else as a fact (\`RefusalFact\` of \`kernel/ops\`): the \`field\` at fault, a \`size\` and its \`bound\`, the \`state\` in the way, a \`phase\` or a \`date\` by its key. What a package beneath told of its own refusal is passed on whole. A thing hidden from the caller is refused as one not held, and nothing tells of it.
`;
export const E={
PLANS_PACKAGE:["the two pieces; item 556",{t:"What plans declares to the store and to ops: its name, the meaning scope, its tables, its id kinds and its dependencies. Plans, matters, options, scenarios, preparation, notes and every act on them, marked with their project, leave with a copy of either kind, and so does the text of a proposal that was adopted; reminders, the consumer's position and what it last compared, and the secret behind `PlanSeen` never do. No table says who gave the team something, so none is a source's."}],
MATTER_ID:["C2, C1",{t:"The id kind of one matter of one plan: prefix `MATTER`, opaque. It is registered with the record as a kind of row, seen by whoever sees its plan and what it is about, so that a reply may be linked to the matter that arose from it."}],
PLAN_TEAM_TEXTS:["a search finds for everybody who sees the item (`TeamText`), so what fewer may see can't be in it",{t:"What of a plan a search of the team's texts may find (`registerTeamText`): its title, its options and its scenarios' names. Whoever sees the plan finds them, so what is wanted of a matter, which fewer may see, is not among them, nor is a comment, a review or a report: these are read on the plan's page alone."}],
ShortReader:["`determinationOf` gives `RestsOnHeld` at once; `barOf`",{t:[["`slice/projects`' bar","`barOf` of `slice/project-stances`"]],c:[["finding: RestsOn) => boolean | null;","finding: RestsOnHeld) => Promise<boolean | null>;"]]}],
PlansStart:["the handles that hold each item now; `whole` (C6); no `registerOpened`",{t:"What plans is given at startup: its store handle; its holds, that on items bound with `PLAN_ITEMS`; the handles it reads by; the active profiles read as one; authority's readers; whether a finding is short; the kinds of lawful demand; the zone a plan's days are read in; the context of the scheduler's own calls, which sees every project, for what is so and is shown to nobody; the clock and the randomness.",
 c:[["  readonly work: WorkHold;\n",""],["  readonly actions: Actions;\n","  readonly stances: ProjectStances;\n  readonly journal: ProjectJournal;\n  readonly actions: Actions;\n  readonly dates: ActionDates;\n  readonly holds: LitigationHolds;\n"],["  readonly projects: Projects;\n  readonly following: Following;\n","  readonly watches: Watches;\n"],["  readonly time: Time;\n","  readonly time: Time;\n  readonly calendar: Calendar;\n"],["  readonly position: PositionReader;\n","  readonly counselMatter: CounselMatterReader;\n"],["  readonly instructions: InstructionsReader;\n",""],["  readonly zone: () => string | null;\n","  readonly zone: () => string | null;\n  readonly whole: () => CallContext;\n"]]}],
PlansConsumer:["C9; F9 is `plansReached`; the slot's names",{t:"What plans registers with the scheduler. For each reply recorded (`responsesAfter` of `slice/action`), it compares every open or paused plan it reaches (`plansReached`) and marks what changed (rule: how a mark stands); one opened after the reply is passed over. For each date stated (`datesChangedAfter` of `slice/action-dates`) that an option hangs on too, it moves the reminders asked for on the option to that entry (`takeReminder`), so that one date holds one reminder, in one place. Once a day it asks `everyDutyMet` of `substrate/obligations` for the open plans under whose actions a reply holds a document, and notes of each matter since when every promise it rests on has been met, for `planReader`.\n\nIt changes no option, scenario, judgment or start, asks no AI and no outside host, takes a bounded batch a firing, writes what it found before it moves its position, marks nothing twice on a second run, and wants no wake with nothing to read or ask. What has waited longer than a whole cadence goes first."}],
startPlans:["C2: no edge",{t:"Takes what plans is given; registers with the record its type, its kind of row and the reader of the project each plan names; registers its consumer and its producer of items; provides every op below; and returns the handle, or refuses. It cites nothing by an edge of the record (rule: one matter). Called once by the composition root, at startup.\n\nEvery op that looks admits a member's session and the assistant. Every authored op admits the session of a member who holds contribute and, for a plan of a project, has joined it.",k:["+7616x2"]}],
Written:["F12: what was removed never reads as none given",{t:"Something a member wrote: the act that wrote it; the words, or `null` with why they are gone, expunged, or kept from a call that a published case alone let in, since they would tell of a source; and the draft's mark.",c:[["  readonly words: string | null;\n","  readonly words: string | null;\n  readonly gone: Exclude<WordsGone, \"withdrawn\"> | null;\n"]]}],
PlanSeen:["F15",{t:"How a plan read when a member looked at it, opaque; given back with an act that puts something in the place of what stood. It stands for all that the call saw, but for what only adds or moves by itself: a day that passes, a note, preparation, or another package's facts."}],
MatterNotLive:["F3",{t:"The matter is no longer one to plan for (rule: one matter); the items name what it is about."}],
MatterPlanned:["C17 (a)",{t:"Another plan of the same project, open or paused, has the matter; the items name it. A plan of another project may have it too. Plans of no project count together as those of one."}],
MattersMalformed:["C17 (b)",{t:"A plan is opened with no matter, an option serves none, or a matter is named twice."}],
MatterStands:["C4 (a), C14, item 598 (b)",{t:"Where a matter stands, plainly: the last of these that fits, never a share or a mark (rule: what was done about a matter). `nothing_yet`; `documented`, an account of it was approved; `fix_offered`, a notice of the chance to fix was sent; `acting`, something else was sent under an action of the plan; `stopped`, its escalation was stopped; `fixed`, a cure stands; `ended`, its escalation ended, which says by itself nothing of a breach put right: which ending it was stands beside it (`EscalationEnding`), and one that ended with \"no breach\" is never told, counted or offered recognition as something put right. `undetermined`, where what the call may not see, or can't be read, could make it another.",c:[['export type MatterStands = "nothing_yet"','export type MatterStands = "undetermined" | "nothing_yet"']],k:["+8ghvb1"]}],
MatterSupport:["C14: `established` of one that reads undetermined",{t:"How well a matter is borne out: `hypothetical`, only suspected, whoever concluded its question; `established`, determined; `short`, determined on a finding below the evidence bar of the plan's project; or `undetermined`, where the determination reads so now, or that can't be told, as while a finding is withheld from the call. A plan of no project has no bar to be short of."}],
StandingOffer:["item 598 (b); no offer on what can't be told",{t:"What the plan offers for a matter that may be an infraction, worked out at each read, never kept and never withdrawn: to document it, first and as the default; and the chance to fix, before anything else and again after each later step, `after` being the last of those that the call may see, `null` for none; and recognition, once it is `fixed`, or its escalation ended as restored. An option written from one names it."}],
MatterShown:["C1 (`was`), C14 (`ended`); `Standing` as `slice/determinations` has it",{t:"A matter as it is read. Suspected: its question, where that stands, and whether the plan's project concluded it, or the team did outside any project, which is not yet a determination; and the determinations made since that rest on a finding on it. Determined: which, its norm, the outcome as it reads now, how the determination stands, and the question it was suspected by, or `null`. Then its support; whether it may be an infraction, on which what is offered turns: of a suspected one, what a member said; of a determined one, that a member found the norm broken or the outcome unclear, though the determination read undetermined since. Then whether it is still one to plan for; what the team wants of it, or `null`; where it stands; what is offered; its escalation, with which ending it was, `null` for none that the call may see; the reply it arose from, likewise; and who added it.",
 c:[["        readonly standing: Standing;\n","        readonly standing: Standing;\n        readonly was: QuestionId | null;\n"],["    readonly state: EscalationState;\n","    readonly state: EscalationState;\n    readonly ended: EscalationEnding | null;\n"]]}],
PlanChange:["C1; its last words stand in the rule of days",{t:[[" While it is paused what it set running continues, and its own checkpoints and reviews are not due."," While it is paused what it set running goes on, and every act stays open."],["; whether a suspected one may be an infraction;","; that one is from now on an outcome of a determination, as a member says: a suspected one, of one that judged the same act; a superseded one, of the one that took its place (rule: one matter); whether a suspected one may be an infraction;"]],c:[['  | { readonly set: "matter_removed"','  | {\n      readonly set: "matter_determined";\n      readonly matter: string;\n      readonly determination: string;\n      readonly norm: string;\n      readonly portion: string | null;\n    }\n  | { readonly set: "matter_removed"']],k:["+99rc80","+mqv3vn"]}],
changePlan:["C1; C17 (b)",{c:[["  | OutcomeSays\n","  | OutcomeSays\n  | NotItsDetermination\n"]]}],
closePlan:["`slice/watches`; C16",{t:[["`slice/following`","`slice/watches`"]]}],
OptionAsked:["C4 (b), C5",{t:[["the dates it hangs on, each with its basis, which is never typed for a rule;","the dates it hangs on, each by its key as it was read, `null` for a new one, with its basis, which is never typed for a rule, `null` leaving one as it was;"]],c:[["readonly dates: readonly { readonly says: Wording; readonly basis: unknown }[];","readonly dates: readonly { readonly date: string | null; readonly says: Wording; readonly basis: unknown }[];"]]}],
OptionRefused:["C5",{c:[["  | OfferUnknown\n","  | OfferUnknown\n  | OptionDateUnknown\n  | TextMalformed\n  | EntryUnknown\n"]]}],
OptionDate:["C4 (b), C5, F12; `takeReminder`",{t:"A date an option hangs on, as it is read: its key, the same however often the option is written again; what is due; its basis, `null` where the call may not see what it names or its words are gone, and the day worked out from it, `null` where the basis names an event withheld; the entry of the option's action, not yet settled and seen by the call, that falls due the same day, both being certain, which is then the same date, the first stated where several do, or `null`; and the day the caller asked to be reminded of it, there or here, theirs alone, or `null`.",c:[["AsJson<ClockBasis>;","AsJson<ClockBasis> | null;"],["AsJson<DueDate>;","AsJson<DueDate> | null;"]]}],
OptionOrigin:["C13; a member's own proposal is taken up too",{t:"Where an option came from: a member, with the proposal of a member's that they took up and how, or `null`; or a proposal of the assistant's, with its run, the versions of the instructions that run was told, `null` where they could not be read when it proposed, how it was taken up, by whom and when. The run and its instructions are kept here, for whoever reads the plan and may not read the run. That one is shown as the machine's for as long as the plan is read, and nothing that follows from it says so.",
 c:[['{ readonly from: "member" }','{\n      readonly from: "member";\n      readonly adopted: { readonly proposal: WorkProposalId; readonly uptake: OptionUptake } | null;\n    }'],["      readonly adoptedBy: Actor;","      readonly uptake: OptionUptake;\n      readonly adoptedBy: Actor;"]],k:["+b386fv"]}],
OptionSupport:["the head's rule",{}],
OptionShown:["C6 (b), C4; an addressee's words are this package's",{t:[["the marks on it that nobody has decided on since;","the marks on it that no member who was shown them has decided on;"],["and who wrote it.","and who wrote it. `to`, `restores` and a date's basis are `null` too where the call may not see them (rule: what is withheld)."]],c:[["readonly to: Addressee | null;","readonly to: OptionTo | null;"],["{ readonly restores: NormId } | null","{ readonly restores: NormId | null } | null"]]}],
writeOption:["C4 (b), C5",{t:"Takes a plan, how it read, the option to write again or `null` for a new one, what it states, and why, which writing one again needs, else `null`; and keeps it, the earlier wording staying readable. A new one is undecided. One written again stays decided as it was, since writing it decides nothing, and its history says that its wording changed since. What of it the call may not see, a matter it serves among it, stays. A date given by its key keeps its reminders and its marks; one left out keeps a reminder asked for, which comes with its last words and is taken off by its key. Rung: reversible."}],
ReminderRefused:["C5",{t:[["To ask for none is refused for neither.","To ask for none is refused for neither, nor for a date the option has no longer."]]}],
DateOnClock:["`slice/action-dates` has it; p16-refusal-facts",{t:"The date stands on the clock of the option's action (`OptionDate.onClock`): the items name the action, and a fact the entry (`clock`). A reminder of it is asked for there (`remindMe` of `slice/action-dates`). To ask for none here is not refused so."}],
decideOptions:["C6 (b)",{t:"Takes a plan, how it read, some of its options, what the team does with them, why, which declining and blocking need, else `null`; and for a choice the days the member asks to be reminded of its dates; and decides them all, or none, settling the marks on them that the member was shown. Any may be decided anew, the same again too. One already started keeps its action, and starts no other. Rung: reasoned."}],
remindMeOfOption:["C11",{t:[["or the plan was closed: they take it off here, whatever became of either.","or the plan was closed: they take it off here, whatever became of either. It ends once they see the plan no longer."]]}],
DocumentingNotBegun:["what the call may not see is told by no refusal",{}],
beforeStartingOption:["`slice/action-dates` has `beforeStarting`",{t:[["is `slice/action`'s `beforeStarting`, given the same.","is `beforeStarting` of `slice/action-dates`, given the same."]]}],
startOption:["`createFor`; C17",{t:[["and starts it, once, in one commit with the option.","and starts it, once, in one commit with the option (`createFor` of `slice/action`), or refuses as that does."]],c:[["  ActRefused | PlanMoved | StartRefused | StatedRefused,","  ActRefused | PlanMoved | StartRefused | StatedRefused | ActionUnknown,"]]}],
PlanMark:["C6 (a)",{t:"A mark the machine puts on a plan after a reply (rule: how a mark stands): an option's date changed; what it rests on changed; a phase's start now holds; or the routes the profile's guide gives next after such a reply, in its order. `because` is the reply after which the change was found, which need not have caused it. It decides nothing. A call that may not see the reply is given no mark that came of it, on the plan, on an option or in the history."}],
PhaseStart:["C3, C14",{t:"When a phase starts, unchecked (rule: how a phase starts): with the scenario; after another phase; on one judgment of another's checkpoint; once a matter of the plan reaches a stage of its escalation or is `acting`, `stopped`, `fixed` or `ended`, whichever ending; or once a duty's occurrence, `null` for the first since the phase could start, stands in a state, so that an answer that did not come opens the next step."}],
PhaseAsked:["C4 (b)",{t:[["when it starts;","when it starts, `null` leaving what the call may not see as it was;"]],c:[["readonly starts: PhaseStart;","readonly starts: PhaseStart | null;"]]}],
PhaseMalformed:["p16-refusal-facts",{t:"A phase is not of that shape, two have one key, one names a phase or a judgment that is not there, one gives `null` for a start that the call was shown, or one could only start after itself. Facts name the `phase` by its key, and the `field`."}],
PhaseOptionNotChosen:["C12",{t:"An option newly put in a phase is not chosen. One that stands there already may stay, whatever became of it."}],
layOutScenario:["C4 (b), C12",{t:[["an earlier layout staying readable.","an earlier layout staying readable, and what of it the call may not see staying as it was."]]}],
CheckpointNotDue:["C17 (c)",{t:"The phase has not started, its checkpoint's day has not come, or that can't be told by the call."}],
takeUpItem:["`slice/action`'s contact stays",{}],
recordReview:["C6 (c)",{t:"Takes a plan, how it read, and what the members decided as they looked it over, and keeps it as a review of that moment. Where the plan still reads so, it settles the marks on no option that the member was shown; where it was changed since, it is kept all the same and settles none. A review opens with what changed since the last: `planHistory` after that review's `historyAt`, or from the start where there is none. Rung: reversible.",c:[["{ readonly plan: string; readonly decided: Wording }","{ readonly plan: string; readonly seen: string; readonly decided: Wording }"]]}],
WhereItStands:["C4 (c), C14, F12; `holdsOver` answers `null`",{t:"Where a plan stands, put together from the record with no words of the machine's: each matter with where it stands; each date awaited under its actions, with its basis, the earliest first; the checkpoints ahead; the litigation holds on its actions and project, `null` where they can't be read; the actions that went on the grounds of an override; the options declined and the scenarios set aside, whose reasons their reads give; its escalations, with which ending it was; the watches it set running, with their last day, `null` where they can't be read; and whether anything is withheld. It rates nothing.\n\nThe copy kept at closing holds what whoever closed the plan could see. Each word is kept with what it turned on, and reads `undetermined` to who may not see that; a date is kept by its id and its day, its basis being read anew.",
 c:[["AsJson<ClockBasis>;","AsJson<ClockBasis> | null;"],["readonly holds: readonly LitigationHoldId[];","readonly holds: readonly LitigationHoldId[] | null;"],["    readonly state: EscalationState;\n","    readonly state: EscalationState;\n    readonly ended: EscalationEnding | null;\n"]]}],
PlanShown:["C6",{t:[["the marks that are on no one option;","the marks that stand on no one option;"]]}],
readPlan:["C8",{name:"readActionPlan"}],
PlanMoment:["C14, C17 (e)",{t:[["or a move of an action or an escalation;","or a move of an action or an escalation, with which ending where that was one;"]],c:[["readonly proposed: boolean }","readonly proposed: boolean;\n        readonly ending: EscalationEnding | null;\n      }"],["| { readonly escalation: EscalationId; readonly stage: Stage;","| {\n        readonly escalation: EscalationId;\n        readonly stage: Stage;\n       "]]}],
planTimeline:["C17 (e)",{t:[["or everything oldest first.","or everything oldest first. The history of an action or an escalation that could not be read refuses nothing: `unread` says so."]],c:[["  PlansPage<PlanMoment>,","  PlansPage<PlanMoment> & { readonly unread: boolean },"]]}],
planHistory:["",{}],
OptionProposal:["C5; declared here, since an adopted one's text is held here",{t:"An option proposed for a plan (`slice/plan-replies`): what it would state, in plain words; why; and what of the record it was reasoned from, by ids: a question, a determination, a norm, a consequence, or one of the project's earlier plans."}],
expungeFromPlan:["C16, F12; items 462, 463 and 539; the proposals held apart are above",{t:"Takes the acts that wrote what is to go, the ground and why, and removes those words for good wherever they stand here (rule: whose words), a proposal's beside the option adopted from it among them, leaving a tombstone. Who did what and when stays. While a litigation hold reaches the plan, by its project, or for a plan of no project while any stands in the team, or that can't be told, the confidential ground waits, and the other three go on. What is named of several plans goes plan by plan, each in one commit, and every hold is asked before anything goes. What is gone already is passed over, so the act is repeated after an interruption. It asks for the member's password. Rung: terminal, and never undone.",
 c:[["readonly what: readonly ({ readonly act: string } | { readonly proposal: string })[];","readonly what: readonly { readonly act: string }[];"]]}],
PlanMemberLeftCode:["",{}],
PLAN_ITEMS:["C6, C11, C15, F7; the Status after a reply is above",{t:"The kinds of item plans puts before members, for the composition root to bind to the catalog. Each is seen only by who may see the plan, and nothing is sent outside the queue. What follows a reply is `slice/plan-replies`' to tell.\n\nA To-do for each of an open plan's own days that has come, or a paused one's day to look again, once for the thing and the day, to whoever is named, and until it ends (rule: the plan's own days). It says nothing of any public body.\n\nA To-do for each reminder whose day has come, to the member who asked for it alone, though the option was decided otherwise since or the plan was closed. It leaves by `remindMeOfOption`, and once they see the plan no longer. One date is one item: one that has moved to the action's clock (`PlansConsumer`) is `slice/action-dates`' to tell, and one still to move is not shown where the member has one on that entry.\n\nA Status to a project's owners, once for each member who left it, or the team, to whom such days are still routed, or who had asked to be reminded of the project's milestones (`remindersLeft` of `slice/project-journal`); for a plan of no project, to the administrators, when the member has left the team. It names them, and says that it isn't known when they left. Dates under actions are `slice/action-dates`' to tell of.",
 k:["-g9q390"],c:[["  ItemKind<PlanMarkedCode>,\n",""]]}],
planReader:["C2; `mattersSeen` and `standing` of `slice/watches`",{t:"Takes the handle, and returns the reader `slice/watches` asks (`registerPlanReader`): whether a call may see a plan, and which of its matters; its project, its matters, each with the projects by which it is seen, and closing; and since when every duty adopted from a reply to an action serving the matters given has been met, the latest of them, as last noted, `null` where one is not, none was adopted, or it can't be told."}],
planMarkable:["`slice/watches`",{t:[["`slice/following`'s `registerMarkable`","`registerMarkable` of `slice/watches`"]]}],
plansExpungedUnderHold:["`slice/litigation-holds`; `over`",{t:"Takes the handle, a position to read after (`null` for the start) and a limit, and returns this package's own expungings that went on under a hold, `over` being the plan, for `slice/litigation-holds` (`registerRemovedUnderHold`). Internal: it applies no sight."}],
};
export const GONE_LOWER=["registerOpened"];
export const UP=["InstructionsReader","SupportUnknown","SupportIsHunch","PLAN_WORK","askForOptions","ReplyRunsOff","RunGoing","beforeReply","ReplyRun","startedByReply","proposeOption","OptionProposed","optionProposals","adoptOption","setOptionProposalAside","PlanMarkedCode","ReplyRuns","registerReplyRuns","replyFollower"];
// new in the lower paper: after which item, text, canon keys, code
export const NEW=[
["startPlans","plansRebuild","Takes the handle, and returns what plans does over its own tables once a team's copy is put back: the consumer goes on from the end of each feed, what it compares with is made anew from how things stand, and what promises were met is asked again. Nothing is marked for a reply recorded before. Each page is read once more before an act, since `PlanSeen` begins anew.",["j69h1r","t6kyg6"],"export declare const plansRebuild: (plans: Plans) => OwnerRebuild;"],
["RegistrationRefused_","",0,0,0],
["OutcomeSays","NotItsDetermination","A determined matter becomes another determination's only where that one took its own one's place, whether at once or by others between; the items name the one given.",["99rc80"],'export type NotItsDetermination = "not_its_determination";'],
["OfferUnknown","OptionDateUnknown","The key is none of the option's dates; a fact names it (`date`).",[],'export type OptionDateUnknown = "option_date_unknown";'],
["OptionShownBefore","",0,0,0],
["OptionDate","OptionUptake","How a member took a proposal up: as it was proposed, edited, or in their own words in its place.",["b386fv"],'export type OptionUptake = "as_proposed" | "edited" | "own_words";'],
["OptionSupport","OptionTo","Whom an option would address, as it is read: `Addressee` of `slice/action`, in words that are this package's to expunge.",["01a54q"],`export type OptionTo =
  | { readonly is: "office"; readonly office: EntityId; readonly heldBy: EntityId | null }
  | { readonly is: "press"; readonly role: Written; readonly outlet: EntityId; readonly name: Written | null }
  | { readonly is: "organization" | "civic_team"; readonly role: Written; readonly of: EntityId }
  | { readonly is: "audience"; readonly described: Written }
  | { readonly is: "undetermined"; readonly why: Written };`],
];
export const ABOVE=[ // section "for the package above"
["PlanAt","A plan as the package above asks for it: its project, or `null`; its state; whether the call sees it, or a published case alone lets it in; and whether the caller may act on it, or why not.",[],`export type PlanAt = {
  readonly plan: PlanId;
  readonly project: Id<string> | null;
  readonly state: PlanState;
  readonly reads: "sees" | "opened";
  readonly acts: { readonly may: true } | { readonly may: false; readonly why: NotASession | CapabilityMissing | PositionCode };
};`],
["planAt","Takes the handle, the call's context and an id from outside, and returns the plan, or refuses (rule: who sees a plan). It answers at once, and is the one judge of who sees a plan and may act on it, here and above.",["yw3b6b","98qhc1"],"export declare const planAt: (plans: Plans, ctx: CallContext, id: unknown) => Outcome<PlanAt, PlanUnknown>;"],
["plansReached","Takes the handle and where a reply is, or would be, recorded: the action, its project or `null`, and the projects linked to that one by a reply (`linkedTo` of `slice/action`); and returns the open and paused plans it reaches: those of any of these projects; or, for an action of no project, the plan that action came from, and those of no project that share a matter with it. The one the action came from is first, then the newest. It is the one judge of it, for the consumer and for the runs a reply starts. Internal: it applies no sight, and names hidden plans.",["dswz3g"],`export declare const plansReached: (
  plans: Plans,
  reply: { readonly action: ActionId; readonly project: Id<string> | null; readonly linked: readonly Id<string>[] },
) => readonly PlanId[];`],
["repliesThatMarked","Takes the handle and the call's context, and returns each reply that marked an open plan, once for each plan, the call seeing both and at least one of the marks, though none may stand any more, with when; the newest first.",["g9q390"],`export declare const repliesThatMarked: (
  plans: Plans,
  ctx: CallContext,
) => readonly { readonly plan: PlanId; readonly reply: EntryId; readonly at: Instant }[];`],
["judgeOption","Takes the handle, the call's context, a plan and what an option would state, and returns that it may be written there, or refuses as `writeOption` would. It answers at once.",[],`export declare const judgeOption: (
  plans: Plans,
  ctx: CallContext,
  plan: PlanId,
  states: OptionAsked,
) => Outcome<true, OptionRefused, OffendingItems>;`],
["optionSeen","Takes the same, and returns whether the call may see everything that it names, one that was taken off the plan or is held no longer being no reason to say otherwise.",["yw3b6b"],"export declare const optionSeen: (plans: Plans, ctx: CallContext, plan: PlanId, states: OptionAsked) => boolean;"],
["AdoptedFrom","What an option was adopted from: the proposal, whole as it was proposed; whether the assistant proposed it, with its run and the versions of the instructions that run was told, each `null` where there is none or it could not be read; and how it was taken up.",["ar4tyb","b386fv"],`export type AdoptedFrom = {
  readonly proposal: WorkProposalId;
  readonly proposed: OptionProposal;
  readonly machine: boolean;
  readonly run: RunId | null;
  readonly instructions: readonly string[] | null;
  readonly uptake: OptionUptake;
};`],
["adoptInto","Takes the handle, an open transaction of the package above, which it joins, the context of a member's own act, a plan, what the option states and what it was adopted from; and writes it, undecided, as `writeOption` writes a new one, keeping the proposal's text beside it from then on; or refuses. It waits for nothing.",["peqeqq","6yerxn"],`export declare const adoptInto: (
  plans: Plans,
  tx: Transaction,
  ctx: CallContext,
  plan: PlanId,
  states: OptionAsked,
  from: AdoptedFrom,
) => Outcome<OptionId, ActRefused | OptionRefused, OffendingItems>;`],
["optionWhole","Takes the handle, the call's context, and an option's id, and answers the option as its plan's page reads it, or refuses.",[],`export declare const optionWhole: (
  plans: Plans,
  ctx: CallContext,
  option: OptionId,
) => Promise<Outcome<OptionShown, OptionUnknown>>;`],
["adoptedProposal","Takes the handle, the call's context and an option, and returns what was proposed as it was, `gone` once it is expunged or while the call may not see all it names, or `null` for one adopted from no proposal, or that the call may not see.",["b386fv"],`export declare const adoptedProposal: (
  plans: Plans,
  ctx: CallContext,
  option: OptionId,
) => { readonly proposed: OptionProposal; readonly gone: null } | { readonly gone: "expunged" | "withheld" } | null;`],
];
export const ROOT=[ // before the slots others fill
["plansResting","Takes the handle, and returns the reader `intake/withholding` asks what rests on documents about to be limited to some projects (`registerRestingReader`): the plans seen by somebody outside those projects of which an option's date cites one of the documents.",["yw3b6b"],"export declare const plansResting: (plans: Plans) => RestingReader;"],
["mattersOutside","Takes the handle, and returns how a matter stands with whoever sees none of some projects, for `standsOutside` of `kernel/passages`, under the prefix `MATTER`: as its plan and what it is about stand. Internal: it applies no sight.",[],"export declare const mattersOutside: (plans: Plans) => OutsideReader;"],
];
