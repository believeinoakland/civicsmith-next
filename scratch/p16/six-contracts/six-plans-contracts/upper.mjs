export const HEAD=`
The contract of \`slice/plan-replies\`: what is proposed for a plan, and what a reply sets going. A member asks for options for one plan, and does the work or hands it to the assistant by starting a run; or records a reply to an action, by which a run starts for each open plan it reaches, where the owner of the account that pays has switched that on. What comes back is held here apart, labeled the machine's where it is, until a member takes it up or sets it aside.

It decides nothing and changes nothing of a plan: an option comes to be by a member's act alone, and \`slice/plans\`, beneath, writes and keeps it. How a reply marks a plan, and which plans one reaches, is that package's too; what a run may cost, read and be paid by is \`slice/assistant\`'s. Nothing here is ever published. It lives in the meaning scope.

Rule: who sees what is here. \`planAt\` of \`slice/plans\` alone says whether the call sees a plan and may act on it; to any other call all that is here of that plan answers as of none. A proposal is seen by whoever sees its plan and everything it names (\`optionSeen\`, and the owner of each thing in \`from\`); and where a published case alone lets the call in, only if \`tellsOfSource\` of \`slice/project-stances\`, asked of the proposal by its id, answers that it would tell of none. One the call may not see whole is unknown to every act and left out of every list, which then says that something is withheld, and not how many. What a reply came to is told to the member who recorded it, and of a plan while they see it.

Rule: how a proposal stands.

| It is | Moved by | It comes to |
|---|---|---|
| held | \`adoptOption\`, the plan not closed | adopted, for good: from that commit \`slice/plans\` holds its text, beside the option |
| held, though the plan closed | \`setOptionProposalAside\` | set aside, for good |

Rule: what a reply came to, for one plan. A row is written before the request is made, and again before the run is started, so that a stop is seen.

| The row | It reads |
|---|---|
| no request was made, with why | \`notAsked\` |
| \`start\` answered | \`run\`; or \`refused\`, with the request |
| a request was being made, or a run started, and nothing was answered | \`cutShort\` |

None is tried again. A run that began though the answer was lost is found by \`runOfRequest\` of \`slice/assistant\`.

Rule: acts that meet. An act reads and judges, waiting for what must be waited for, and in the transaction that writes reads again, without waiting, all it judged by. So of two acts on one proposal the second is \`proposal_unknown\`, one on a plan closed meanwhile \`plan_closed\`, of two replies on one plan at one moment one starts a run and the other finds \`run_going\`, and nothing writes back words expunged meanwhile.

Rule: what a refusal tells. What it concerns stands in its items by its id, and anything else as a fact (\`RefusalFact\` of \`kernel/ops\`); what a package beneath told of its own refusal is passed on whole. A thing hidden from the caller is refused as one not held, and nothing tells of it.
`;
export const PRE=[
["PLAN_REPLIES_PACKAGE","What this package declares to the store and to ops: its name, the meaning scope, its tables and its dependencies. Proposals and what a reply came to never leave with a copy of either kind: one that was adopted leaves with its option (`slice/plans`). No table says who gave the team something, so none is a source's, and nothing is rebuilt once a copy is put back.",["j69h1r"],"export declare const PLAN_REPLIES_PACKAGE: PackageDeclaration<MeaningScope>;"],
["PLAN_REPLIES_READINGS","What its rows name, for an export.",["j69h1r"],"export declare const PLAN_REPLIES_READINGS: OwnerReadings;"],
["PlanReplies","This package's handle, given by the composition root to the packages that fill its slot.",[],'export type PlanReplies = Branded<object, "PlanReplies">;'],
"InstructionsReader",
["PlanRepliesStart","What this package is given at startup: its store handle; its holds on ops, work, bound with `PLAN_WORK`, and items, bound with `PLAN_REPLIES_ITEMS`; the handles it reads by; the reader above; the kinds of lawful demand; the clock and the randomness.",["kr2j97"],`export type PlanRepliesStart = {
  readonly store: PackageStore;
  readonly ops: PackageOps;
  readonly work: WorkHold;
  readonly items: ItemHold;
  readonly plans: Plans;
  readonly stances: ProjectStances;
  readonly actions: Actions;
  readonly determinations: Determinations;
  readonly inquiries: Inquiries;
  readonly reading: QuestionReading;
  readonly norms: Norms;
  readonly instructions: InstructionsReader;
  readonly demandKinds: DemandKindReader;
  readonly clock: Clock;
  readonly randomness: Randomness;
};`],
["startPlanReplies","Takes what this package is given; registers its producer of items; provides every op below; and returns the handle, or refuses. Called once by the composition root, at startup, after `startPlans`. It registers nothing with the scheduler.\n\nEvery op that looks admits a member's session and the assistant. Every authored op admits the session of a member who may act on the plan, and nobody else.",["6yerxn"],`export declare const startPlanReplies: (
  start: PlanRepliesStart,
) => Outcome<
  PlanReplies,
  RegistrationRefused | OpNotOwned | OpNameTaken | DryRunMismatch | StandingCheckMismatch,
  { readonly package?: string; readonly packageCode?: string }
>;`],
["ActRefused","What a refusal of any act on a plan here begins with.",[],"type ActRefused =\n  ArgumentsMalformed | NotASession | CapabilityMissing | PositionCode | TextMalformed | PlanUnknown | PlanClosed;"],
];
export const E={
PLAN_WORK:["",{}],
SupportIsHunch:["said so that it can be told: `chainOf`",{t:"The proposal rests on a declared lens, by its id; or on a question that is no matter of the plan and has nothing but hunches under it, as its chain tells (`chainOf` of `slice/question-reading`). Neither supports an option. A suspected matter is no hunch."}],
beforeReply:["C7: `linkedTo`; F9, F10",{t:"Takes an action the caller could record a reply to, and answers what doing so would start: the plans for which a run for options would be started, in turn, of those it would reach (`plansReached` of `slice/plans`) that are open and on which they could ask themselves, and what those runs are estimated to take on the account that would pay; or, with no plan, why none would, for the first of them where the reasons differ, `null` where no plan is concerned or nothing starts such runs yet. The screen on which a reply is recorded shows it first."}],
ReplyRun:["C10",{t:"What recording a reply came to for one plan (rule: what a reply came to): the run it started; or that the run was refused, with why and the request that stays with the member; or why none was asked for; or that it was cut short, when it isn't known here whether a run began, and the request, where there is one, is with the member.",c:[["  | { readonly notAsked: RunGoing | ForeignCode }\n","  | { readonly notAsked: RunGoing | ForeignCode }\n  | { readonly request: WorkRequestId | null; readonly cutShort: true }\n"]],k:["+p5p0rd"]}],
startedByReply:["C17 (h)",{t:[["to anybody but the member who recorded it.","to anybody but the member who recorded it, and leaves out a plan they see no more."]]}],
proposeOption:["`OptionRefused` holds `TextMalformed`",{c:[[" | TextMalformed | OptionRefused"," | OptionRefused"]]}],
OptionProposed:["F12",{t:"A proposed option as a member reads it: the proposal, `null` once its words were expunged, here or with the option; the run it came from, `null` for a member's, with the versions of the instructions it was told, `null` where they could not be read; whether it is the machine's; and what became of it, `null` while nobody has decided.",c:[["readonly states: OptionProposal;","readonly states: OptionProposal | null;"]]}],
optionProposals:["C17 (f)",{t:[["or `null` for the latest and for what members proposed,","or `null` for the latest of which the call sees something and for what members proposed,"]]}],
adoptOption:["C13, C17 (g); `adoptInto`",{t:"Takes a proposal and how it is taken up, and makes it an option of its plan, undecided, keeping where it came from and which of the three it was: as proposed, edited or in the member's own words. What is given in its place names the same plan, or the arguments are malformed. Rung: reversible."}],
ReplyRuns:["C3 of `slice/assistant`'s design",{t:[["`start` opens the run of one request, which names the plan and the reply (`PLAN_WORK`),","`start` opens the run of one request, given with what it asks (`PLAN_WORK`), since no one else can say what a request holds,"]],c:[["    request: WorkRequestId,\n","    request: {\n      readonly id: WorkRequestId;\n      readonly ask: { readonly plan: string; readonly reply: { readonly action: string; readonly entry: string } };\n    },\n"]]}],
registerReplyRuns:["the handle",{c:[["plans: Plans","replies: PlanReplies"]]}],
replyFollower:["`slice/action-dates` has the slot; F9, F10",{t:"Takes the handle, and returns what `slice/action-dates` calls within a member's act of recording a reply (`registerReplyFollower`). Where the owner of the account that would pay has not switched it on (`ReplyRuns.on`), it does nothing, and no request is made. Where they have, it takes each open plan the reply reaches (`plansReached` of `slice/plans`, in its order) for which the member could themselves ask (`askForOptions`), a paused one being passed over; and for each that `stands` finds `ready` it asks for options, naming the reply (`PLAN_WORK`), and has one run started. For any other it asks nothing: where a run is going, no second is paid for, and the reply marks the plan as any does. What a run proposes is held apart as any proposal is, and changes nothing of the plan. Where `start` refuses, the reply is recorded all the same, the request stays with the member as one they asked, and no run is started for it later by itself. What it came to for each plan is kept for `startedByReply`.",c:[["plans: Plans","replies: PlanReplies"]]}],
};
export const EXP=["expungeOptionProposal","Takes proposals held or set aside, the ground and why, and removes for good what each states, why, and why it was set aside, leaving a tombstone. That one was proposed, by whom and when, stays. One that was adopted has no words here: they go by `expungeFromPlan` of `slice/plans`, with the option. A litigation hold is asked of the proposal's plan, and counts as it does there. Every hold is asked before anything goes, and what is gone already is passed over, so the act is repeated after an interruption. It asks for the member's password. Rung: terminal, and never undone.",["9vk4q9","2tmbhk","d5kpaf","5qbxm3"],`export declare const expungeOptionProposal: Op<
  {
    readonly proposals: readonly string[];
    readonly ground: AsData<ExpungeGround>;
    readonly reason: string;
  },
  { readonly expunged: true },
  | ArgumentsMalformed
  | NotASession
  | CapabilityMissing
  | PositionCode
  | TextMalformed
  | NothingThere
  | GroundIncomplete
  | DemandKindUnlisted
  | HoldInPlace
  | HoldUnknown,
  "authored"
>;`];
export const ITEMS=["PLAN_REPLIES_ITEMS","The kinds of item this package puts before members, for the composition root to bind to the catalog.\n\nA Status, once for each reply that marked an open plan, to all who see both (`repliesThatMarked` of `slice/plans`). It offers the plan's page (`readActionPlan`) and, where no run for options was started as the reply was recorded, `askForOptions`.",["g9q390","13278s"],"export declare const PLAN_REPLIES_ITEMS: readonly [ItemKind<PlanMarkedCode>];"];
export const TAIL=[
["proposalsResting","Takes the handle, and returns the reader `intake/withholding` asks what rests on documents about to be limited to some projects (`registerRestingReader`): the plans seen by somebody outside those projects for which a proposal is held whose dates cite one of the documents.",["yw3b6b"],"export declare const proposalsResting: (replies: PlanReplies) => RestingReader;"],
["proposalsExpungedUnderHold","Takes the handle, a position to read after (`null` for the start) and a limit, and returns this package's own expungings that went on under a hold, `over` being the plan, for `slice/litigation-holds` (`registerRemovedUnderHold`). Internal: it applies no sight.",["5qbxm3"],`export declare const proposalsExpungedUnderHold: (
  replies: PlanReplies,
  after: string | null,
  limit: number,
) => ReturnType<RemovedUnderHoldSource>;`],
];
