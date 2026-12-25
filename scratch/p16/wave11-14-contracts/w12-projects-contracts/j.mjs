export const file="slice-project-journal";
export const head=`// The contract of \`slice/project-journal\`: what a project's members gather and write down for it, and the dates they
// set. Its selection holds by reference the material that bears on its work; a milestone waits for questions and steps, and is no finding about anybody; a status report is a member's dated account;
// an interview, a claim to find and a shared note are what members recall, kept in their own words. Here too a member
// keeps, for themself alone, words of their own that were checked; and here is told what a project is left with if a
// member goes.
//
// Nothing here is evidence, and nothing here moves a question, a grade, a leg or a stance. How a project stands on a
// question, and who may read a project and act in it, is \`slice/project-stances\`'; the draft of a report, and whether
// the project is open, \`slice/projects\`'. What a member saw or heard firsthand is recorded as testimony by
// \`slice/content\`, a private note is \`slice/understanding\`'s until its author shares it, and a step is \`slice/steps\`'.
// It lives in a project's scope, so every act and read names the project, and the handle holds none.
//
// Every act and read asks the gate (\`gate\` of \`slice/project-stances\`) and judges nothing of it again, and every read,
// count and refusal asks \`thingsSeen\` there of each thing named. What the selection holds, or a milestone, a report,
// an interview or a claim names, and the call may not see is left out, and the answer says that something is, never what, how many or how it
// stands: whatever it could decide then reads as not told, whether or not it does decide it.
//
// Rule: a member's own words that were checked. They are given to their writer alone, by \`ownWords\`, while the writer is
// in the project, and whoever else asks is answered in everything exactly as if there were none: no list, count,
// refusal, item, feed, search or export tells of them, neither whether a project is empty, what a member who leaves
// leaves behind, nor what was not brought into another project.
//
// Rule: two acts that meet. An act reads and judges, waits for what must be waited for, and in the transaction that
// writes, which waits for nothing, asks the gate again and reads again the last act on what it changes. So of two acts
// on one milestone the second is \`moved\`, while two on two milestones both land, though one document holds both, and so
// do two changes of the selection, the second over what the first left. A claim
// quoted from an account that was withdrawn meanwhile is refused; one quoted before it is withdrawn with it. No act
// writes back a text it read before that transaction, so none restores words expunged meanwhile.
//
// Rule: what a refusal tells. What has an id is in the refusal's items, and anything else is told as a fact
// (\`RefusalFact\` of \`kernel/ops\`): the \`act\` that stands where one was moved, the \`milestone\`, the \`field\` of a text or a
// day at fault, with its \`size\` and \`bound\` where it is too long. What a package beneath told of its refusal is passed
// on whole, the checker's of a member's own words among it. Nothing in either tells of a thing hidden from the caller.
//
// The bound of a page is \`PROJECTS_PAGE_MAX\`, and those of a text \`TEXT_MAX\`, of \`slice/project-stances\`.`;
export const comments={
milestones:`// A milestone. It has no states of its own: how it stands is worked out at each reading, of what the reader may see.
//
//   what it waits for               reads       and the milestone
//   concluded by this project       done        \`met\` once all are
//   an ended step                   done
//   any other                       not yet     \`open\`
//   a question set aside or left    stuck       \`stuck\`, whatever else stands
//   a step set aside or deleted     stuck
//   withheld from the reader        not given   \`undetermined\`, where nothing shown is stuck
//
// Every change of it is an act (\`setMilestone\`, \`takeOffMilestone\`), and nothing leads back from "taken off". A step's
// place is kept beside it, so that a step deleted is still told to whoever could see it there, and to nobody else.
//
// A reminder is set for a day; it is due once, from that day; and it ends when its member sets another or none, or
// leaves the project. It is kept with since when they had then been in the project without a break, so that it has ended
// once they left, though they were back before anybody looked.`,
"what members recall: the interview, claims to find, shared notes":`// An account is kept, or withdrawn by its author, or its words are expunged, whichever of the two came. Withdrawing one
// withdraws in the same commit every claim quoted from it, whoever recorded that, and nothing else of the claim.
//
// A claim is as recalled, whether anybody has looked being told by its steps: none taken, one planned or under way,
// each ended or set aside. It is found once a member ties what was found, and as recalled again once a member says that
// it isn't found after all. Neither moves its words.`};
export const N={},E={};
const n=(name,from,why,text)=>{N[name]={from,why,text};};
n("PROJECT_JOURNAL_PACKAGE","PROJECTS_PACKAGE","each piece declares its own",`/** What this package declares to the store and to ops: its name, a project's scope, its tables, its id kinds and its
 *  dependencies. What a member writes for the project is a bundle's, so that its history, its edges and the week in
 *  which it was done are the record's; the tables hold positions, reminders, and a member's own words that were checked,
 *  of which the record so tells nothing. A purge of a project clears all of it. */
// canon:vkf4bz — A project scope, one per project, holds the project's own thinking
// canon:x5344y — Every package declares its scope, and the store hands out handles by scope
// canon:mdtadz — The activity level is one of five worded steps, computed from members' real work in the last 13 weeks
export declare const PROJECT_JOURNAL_PACKAGE: PackageDeclaration<ProjectScope>;`);
n("PROJECT_JOURNAL_READINGS","PROJECTS_READINGS","item 556 (nn956x4st): which tables travel",`/** What this package's rows name, for an export. Milestones and accounts go with a copy of either kind, with the record's
 *  own tables, a withdrawn account's words among them. Of this package's none leaves: a member's own words that were
 *  checked, reminders and positions. That the first are left behind is said in every copy alike, by the table's name.
 *  None is a source's. */
// canon:j69h1r — An export carries every declared table by its export class, naming what travels without rows
export declare const PROJECT_JOURNAL_READINGS: OwnerReadings;`);
n("PROJECT_MILESTONES_ID",null,"milestones left the work's bundle, so they are one of their own",`/** The id kinds of its three bundle types: \`PMILE\`, a project's milestones; \`PSEL\`, its selection; \`PACCT\`, an
 *  account a member gave. Each is opaque, and none is a kind a leg may name. */
// canon:dcw5xt — An id carries no count and is never issued again
// canon:t21bmk — What a member recalls of what others said or did is narrative, kept in the member's words and never evidence
export declare const PROJECT_MILESTONES_ID: IdKind<"PMILE">;`);
E.PROJECT_SELECTION_ID={why:"names the item that says it now",doc:[["As `PROJECT_WORK_ID` says.","As `PROJECT_MILESTONES_ID` says."]]};
E.ACCOUNT_ID={why:"names the item that says it now",doc:[["As `PROJECT_WORK_ID` says.","As `PROJECT_MILESTONES_ID` says."]]};
n("PROJECT_JOURNAL_TYPES","PROJECTS_TYPES","divided; milestones have a type of their own",`/** The bundle types, for the composition root to give to \`bindRecordPackage\`. Each bundle is created by the first act
 *  that needs it, and every move of a state binds, so a member alone makes it.
 *  - \`project_selection\`, one for each project, with no states but the one: it cites each thing selected.
 *  - \`project_milestones\`, one for each project, with no states but the one: it holds every milestone, those taken off
 *    among them, and cites each question and step they wait for.
 *  - \`project_account\`: \`kept\`, or \`withdrawn\`, which a shared note, a claim and an interview may become. */
// canon:c9dcdt — State and its transitions are legal for the type
// canon:97q32s — A member authors every transition that binds
// canon:emc1p6 — A project holds its selection of what bears on its objective by reference, never by copy
export declare const PROJECT_JOURNAL_TYPES: readonly BundleType[];`);
n("ProjectJournal","Projects","each piece has a handle",`/** This package's handle, given by the composition root to the packages that depend on it. */
export type ProjectJournal = Branded<object, "ProjectJournal">;`);
n("JournalForProjects",null,"as StancesForProjects",`/** The hold by which \`slice/projects\` makes one act and one page of what the three packages of a project keep. The
 *  composition root gives it to that package and to no other. */
export type JournalForProjects = Branded<object, "JournalForProjects">;`);
n("ProjectJournalStart","ProjectsStart","what this piece reads",`/** What this package is given at startup: its store handle and its hold on the record, neither of which names a project
 *  yet; its holds on ops and items, bound with \`PROJECT_JOURNAL_ITEMS\`; the handles of the packages it reads;
 *  authority's readers, by which it is told who has joined and since when, and whether a project is a member's own
 *  matter; the team's jurisdiction, in whose zone a day is read; the kinds of lawful demand; the clock and the
 *  randomness. */
// canon:kr2j97 — Code is safe for Workers: no state between requests, no lost promises, clock and randomness passed in
export type ProjectJournalStart = {
  readonly store: ProjectScopes;
  readonly ops: PackageOps;
  readonly record: RecordHold;
  readonly items: ItemHold;
  readonly stances: ProjectStances;
  readonly inquiries: Inquiries;
  readonly steps: Steps;
  readonly understanding: Understanding;
  readonly contents: Contents;
  readonly finding: Finding;
  readonly entities: Entities;
  readonly acts: StandingActs;
  readonly contribute: ContributeReader;
  readonly joined: JoinedReader;
  readonly joinedSince: JoinedSinceReader;
  readonly owners: ProjectReader;
  readonly activeMember: ActiveMemberReader;
  readonly ownMatter: OwnMatterReader;
  readonly everyProject: EveryProjectReader;
  readonly jurisdiction: () => Jurisdiction;
  readonly demandKinds: DemandKindReader;
  readonly clock: Clock;
  readonly randomness: Randomness;
};`);
E.RegistrationRefused={shared:true};
n("startProjectJournal","startProjects","divided; no consumer",`/** Takes what this package is given; registers with the record the kinds of edge below; registers its producer of items;
 *  provides every op below; and returns the handle, with the hold for \`slice/projects\`, or refuses. Called once by the
 *  composition root, at startup, after \`slice/project-stances\` and before \`slice/projects\`. It registers no consumer:
 *  whatever it tells is worked out when it is asked.
 *
 *  Every op that looks admits whoever the gate lets read, but for those said to admit a session alone. Every authored op
 *  admits whom the gate lets act and who holds contribute, but for \`remindMeOfMilestone\` and \`withdrawAccount\`, which
 *  need no capability. No op here proposes. None is refused because the project is closed.
 *
 *  **Edges.** \`selects\`, from the selection to each thing in it; \`milestones_name\`, from the milestones to each question and step one waits for, severed once none that
 *  stands does; \`says_found\`, from a claim to what was found; \`recounts\`, from an account to what else it names: what a
 *  report rests on, the question it is on, the step an interview was done as, the steps taken for a claim and the body it
 *  is about. None is a leg or evidence. */
// canon:tnxf4b — The removal of cited material is never silent
// canon:9vkpjy — Every act on a project checks the actor's own position
// canon:r615w4 — An op declares which classes of caller may call it; the assistant's class reaches only ops that look or propose
// canon:75741y — Severing an edge discharges support, never connection
// canon:1s6kfb — Every capability works fully without the assistant, and the assistant is never silently degraded
export declare const startProjectJournal: (
  start: ProjectJournalStart,
) => Outcome<
  { readonly journal: ProjectJournal; readonly joining: JournalForProjects },
  RegistrationRefused | OpNotOwned | OpNameTaken | DryRunMismatch | StandingCheckMismatch,
  { readonly package?: string; readonly packageCode?: string }
>;`);
n("projectJournalRebuild",null,"C11: a rebuild",`/** Takes the handle, and returns what this package does over its own tables once a team's copy is put back: the feed below
 *  goes on past its last position. Reminders and a member's own words don't come back, and nothing says for whom there
 *  were any. The composition root registers it with the package that puts a copy back. */
// canon:j69h1r — An export carries every declared table by its export class, naming what travels without rows
export declare const projectJournalRebuild: (journal: ProjectJournal) => OwnerRebuild;`);
E.WaitsForShown={why:"a step deleted",doc:[["or the step was set aside or deleted.","or the step was set aside or deleted, which is told of one to whoever could see it where it was taken."]]};
E.setMilestone={why:"what an overdue item is keyed by",doc:[["what is withheld from the member stays,","what is withheld from the member stays, and the answer says that something is,"]]};
E.StatusReport={why:"a flag stands on it; a machine removes nothing from it (C1, np0pkbn1t)",doc:[["and those that correct it; by whom and when.","and those that correct it; by whom and when. A document removed under it takes none of its words and flags it (`flagsOn` of `slice/projects`), and a member judges whether they may still be held."]]};
E.withdrawAccount={why:"names the package; one commit",doc:[["is expunged (`expungeFromProject`), whoever wrote it.","is expunged (`expungeFromProject` of `slice/projects`), whoever wrote it."],["whoever recorded that, which stands without them;","whoever recorded that, which stands without them from the same commit on, and is found by them in no search;"]]};
// ---- own words
E.NotOwnHidden={why:"C12: one judge, `ownMatterReader`",doc:[["The project is not a hidden one of the caller's own, in which nobody else takes part.","The project is not a member's own matter: hidden now, and joined by nobody but its creator, ever (`OwnMatterReader` of `kernel/authority`)."]]};
E.OwnWords={why:"C15: what the writer may no longer see is left out",doc:[["`null` once expunged; and when.","`null` once expunged, with whether something they cite is withheld from their writer now, and so left out; and when."]],codeRep:[["    readonly sentences: readonly OwnSentence[];\n","    readonly sentences: readonly OwnSentence[];\n    readonly withheld: boolean;\n"]]};
E.keepOwnWords={why:"C12, C15: why no resting reader tells of them",doc:[
 ["also once somebody else joins the project or it is made discoverable or opened (`registerOpened`),","also once somebody else joins the project or it is made discoverable or opened (`registerOpened` of `slice/project-stances`),"],
 ["No case, search, export, feed, item, count or other read of this package holds or tells of them.","No case, search, export, feed, item, count or other read of this package holds or tells of them. So this package tells the one that limits a document nothing of a text that cites it, though one may: that would tell of the words. Every id in a cite is asked of `thingsSeen` at each reading in its place, and a cite with one that is withheld is left out."],
 ["What may not be held is removed by `expungeFromProject`.","What may not be held is removed by `expungeFromProject` of `slice/projects`, at their writer's own act alone."]]};
E.ownWords={why:"what everybody else is answered",doc:[["That somebody else kept any is told to nobody.","That somebody else kept any is told to nobody. A caller the gate lets in who takes no part in the project, a writer who has left it among them, is answered none."]]};
// ---- leaving
E.IfTheyLeave={why:"names the package; own words are not told of",doc:[["and nobody could once they are gone;","and nobody could once they are gone, their own words that were checked being told to nobody (rule: a member's own words that were checked);"],["(`slice/operations`' `takeOverAct`)","(`slice/standing-acts`' `takeOverAct`)"]]};
E.ifTheyLeave={why:"the closing is in another package now",doc:[["Nothing kept here changes when a member leaves the team or the project.","Nothing kept here, in `slice/project-stances` or in `slice/projects` changes when a member leaves the team or the project."]]};
n("PROJECT_JOURNAL_ITEMS","PROJECTS_ITEMS","divided",`/** The kinds of item this package puts before members, for the composition root to bind to the catalog. Each is told only
 *  to members who have joined the project, in their own queue. It is worked out under its reader's own sight when it is
 *  answered: that it is there, its code and its dates are what that reader's own \`milestones\` says. So one that rests on
 *  what a reader may not see is not there for them, and nothing tells them that it is for a colleague.
 *
 *  *A milestone overdue,* a Status item, once for each day set, to all who have joined. It offers \`setMilestone\` and
 *  \`takeOffMilestone\`, and leaves once the milestone is met, moved or taken off. It is not told of a project that is
 *  closed, nor while that can't be told (\`lifeOf\` of \`slice/project-stances\`).
 *
 *  *A reminder of a milestone,* a To-do, to the member who asked for it alone, once, in a closed project too. It leaves by
 *  \`remindMeOfMilestone\`. */
// canon:twv1mv — Milestone
// canon:m9b3rh — An overdue date notifies once, a nearing date changes display only, and nothing repeats unless asked
// canon:rj5yxh — Civicsmith sends no email
// canon:13278s — A Status item is recorded, shown in place, or actionable, and only an actionable one reaches the queue
// canon:m3nb22 — A count is a disclosure
export declare const PROJECT_JOURNAL_ITEMS: readonly [
  milestoneOverdue: ItemKind<Exclude<MilestoneCode, "reminder">>,
  milestoneReminder: ItemKind<Extract<MilestoneCode, "reminder">>,
];`);
// ---- slots
n("selectedNow",null,"F14: the selection, for the readers of slice/projects; `selectionHeld` is slice/find's",`/** Takes the hold, the call's context, a project the caller may read, a position (or \`null\`) and a limit, and returns
 *  what the project selected, of what is held and the call may see, the newest first, and nothing of what was passed
 *  over. */
// canon:emc1p6 — A project holds its selection of what bears on its objective by reference, never by copy
export declare const selectedNow: (
  joining: JournalForProjects,
  ctx: CallContext,
  project: Id<string>,
  after: string | null,
  limit: number,
) => { readonly selected: readonly Selected[]; readonly next: string | null };`);
// ---- for projects
n("milestonesNow",null,"for the draft of a report",`/** Takes the hold, the call's context and a project the caller may read, and returns its milestones that stand, as
 *  \`milestones\` reads them for that caller, by their day, and whether anything is withheld: for the draft of a report. */
export declare const milestonesNow: (
  joining: JournalForProjects,
  ctx: CallContext,
  project: Id<string>,
) => Promise<{ readonly milestones: readonly Milestone[]; readonly withheld: boolean }>;`);
n("lastReport",null,"for the draft of a report",`/** Takes the hold, a project and one of its questions, or \`null\` for all its work, and returns when the last report was
 *  kept on just that, or \`null\` where none was. */
export declare const lastReport: (
  joining: JournalForProjects,
  project: Id<string>,
  question: Id<string> | null,
) => Instant | null;`);
n("journalFlags",null,"this package's own flags, for flagsOn",`/** Takes the hold, the call's context, a project the caller may read, a position (or \`null\`) and a limit, and returns the
 *  flags on what this package keeps: on the selection, on the milestones, and on each account. One of whose causes the caller may see none
 *  is left out, and \`withheld\` says so. */
// canon:tnxf4b — The removal of cited material is never silent
export declare const journalFlags: (
  joining: JournalForProjects,
  ctx: CallContext,
  project: Id<string>,
  after: string | null,
  limit: number,
) => {
  readonly flags: readonly (FlagStands & { readonly on: "selection" | "milestones" | AccountId })[];
  readonly next: string | null;
  readonly withheld: boolean;
};`);
n("lookAtJournalFlag",null,"this package's own flags, for lookedAtFlag",`/** Takes the hold, the context of a member's own act, a project, one of those flags, what they found and the last instant
 *  they were shown, and records it, as \`lookedAtFlag\` of \`slice/projects\` promises of this package's, clearing no other
 *  package's flag. The record's own note is a fixed sentence and never the member's words. */
// canon:a7tmjt — The flag is cleared only by a recorded re-evaluation
export declare const lookAtJournalFlag: (
  joining: JournalForProjects,
  ctx: CallContext,
  project: Id<string>,
  on: "selection" | "milestones" | AccountId,
  note: Wording,
  seen: string,
) => Outcome<
  { readonly cleared: true },
  NotForYou | NotASession | CapabilityMissing | NotFlaggedHere | CauseWithheld | Moved | TextMalformed,
  OffendingItems
>;`);
n("journalWords","wordsKept","this package's own part of wordsKept",`/** Takes the hold, the call's context, a project the caller may read, a position (or \`null\`) and a limit, and returns
 *  every text members wrote in what this package keeps for the project, those replaced among them, newest first. A
 *  withdrawn account's words are not given, and can still be expunged by its act. A text on a question that is withheld
 *  from the caller is left out, and \`withheld\` says so. Of a member's own words that were checked it tells nothing. */
// canon:5sa174 — History is append-only; purge and expunging are its only sanctioned removals
export declare const journalWords: (
  joining: JournalForProjects,
  ctx: CallContext,
  project: Id<string>,
  after: string | null,
  limit: number,
) => {
  readonly words: readonly KeptWords<"selection" | "milestone" | "report" | "interview" | "shared_note" | "claim" | "flag">[];
  readonly next: string | null;
  readonly withheld: boolean;
};`);
n("askJournalWords",null,"C14: the first half of expunging",`/** Takes the hold, the context of a member's own act, a project, which words and a ground, and answers which of
 *  them this package holds, or held, having asked the litigation hold of each bundle that has them, every claim
 *  quoted from an account named among them; or refuses. It removes nothing. The act of the caller's own words that were
 *  checked is answered too, any hold in the team being asked of it, since it is of no bundle; that of another member's is
 *  in neither list, as one that names nothing. */
// canon:5qbxm3 — A litigation hold stops an expunging for confidentiality; one for the other three grounds proceeds, with the hold recorded on it
export declare const askJournalWords: (
  joining: JournalForProjects,
  ctx: CallContext,
  project: Id<string>,
  words: WordsNamed,
  ground: ExpungeGround,
) => Promise<Outcome<WordsAsked, HoldInPlace | HoldUnknown, OffendingItems>>;`);
n("expungeJournalWords","expungeFromProject","C14: the second half, and the package's own part",`/** Takes the same with why, and the acts answered as held, and removes their words, as \`expungeStanceWords\` of \`slice/project-stances\` does of its own:
 *  a claim quoted from an account goes before the account, so that a stop between leaves no quotation of what is gone.
 *  That a member's own words went is recorded nowhere but in the store's own tombstone. */
// canon:2tmbhk — Expunging reaches history and its manifest, leaving a tombstone
// canon:d5kpaf — An expunging leaves a tombstone, never the content
export declare const expungeJournalWords: (
  joining: JournalForProjects,
  ctx: CallContext,
  project: Id<string>,
  acts: readonly ActId[],
  ground: ExpungeGround,
  reason: string,
) => Promise<Outcome<true, HoldInPlace | HoldUnknown, OffendingItems>>;`);
n("journalEmpty",null,"for startFrom",`/** Takes the hold and a project, and answers whether nothing was ever written for it in what this package keeps. A
 *  reminder, and a member's own words that were checked, are not counted. */
export declare const journalEmpty: (joining: JournalForProjects, project: Id<string>) => boolean;`);
n("journalChangedSince",null,"for changedSinceClosed",`/** Takes the hold, a project and an instant, and answers whether an act was done here after it, those two not counted. */
export declare const journalChangedSince: (joining: JournalForProjects, project: Id<string>, since: Instant) => boolean;`);
n("bringJournal",null,"this package's part of startFrom (C16, nyj7mze7j); the drawing's `bringMilestones`, with the selection",`/** Takes the hold, the context of an owner's own act, a project, another they have joined, and why, and brings from the
 *  second into the first, each in one commit, its selection, and the milestones that stand there, with their names and
 *  days, each waiting for what it waited for of the questions the first draws on by now and of the steps; and answers
 *  what was not brought. It is a part of \`startFrom\` of \`slice/projects\`, which says what is brought and what isn't, and
 *  what was brought once it doesn't bring again. */
// canon:8q1yq0 — A fork does not disclose the original
// canon:apz22m — A milestone is set by one project and never shared, and a question is done for it only when this project has concluded on it
export declare const bringJournal: (
  joining: JournalForProjects,
  ctx: CallContext,
  project: Id<string>,
  from: Id<string>,
  reason: string,
) => Promise<Outcome<NotBrought, NotForYou | NotAnOwner | NotASession, OffendingItems>>;`);
// ---- below
n("PROJECT_JOURNAL_TEAM_TEXTS","PROJECTS_TEAM_TEXTS","divided by which package keeps the text",`/** The types of what is written here as a search is told of them, for the composition root to give to \`slice/find\`
 *  (\`registerTeamText\`): milestones' names, reports on the whole project, interviews, claims and shared notes. A search
 *  finds each only in its project. What was withdrawn or expunged is found by none, and neither is what names a thing by
 *  an id a colleague may not see: what a milestone waits for or a report rests on is not said. No report on one question
 *  is found: a colleague may not see the question, and a search asks only whether they see the project. */
// canon:r8sy7g — The team's notes and what the documents say are searched by two arms, labeled apart
// canon:m3nb22 — A count is a disclosure
// canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
export declare const PROJECT_JOURNAL_TEAM_TEXTS: readonly TeamText[];`);
E.projectsTimeline={why:"whom it answers, by the gate; conclusions are read of slice/project-stances",doc:[["for a call that may read the project.","for a call that the gate lets read the project and that may see the question. The conclusions are `stancesNow`'s of `slice/project-stances`."]]};
// ---- above
E.remindersLeft={why:"T6: from what it is told",doc:[["whose reminders are theirs alone.","whose reminders are theirs alone, and for one who left and is back, for whom none of before stands."]]};
n("JournalPosition","ProjectPosition","each of the three has its own feed",`/** A position in one project's feed of what was done here. Positions only increase. */
export type JournalPosition = Branded<number, "JournalPosition">;`);
n("JournalChanged","ProjectChanged","divided",`/** Something done in a project here: what; by whom; when; and the question it concerns, or \`null\`. A reminder is not told,
 *  nor anything of a member's own words. */
export type JournalChanged = {
  readonly position: JournalPosition;
  readonly did:
    | "selection_changed"
    | "milestone_changed"
    | "account_kept"
    | "claim_tied"
    | "account_withdrawn"
    | "flag_looked_at"
    | "expunged";
  readonly question: QuestionId | null;
  readonly by: Actor;
  readonly at: Instant;
};`);
n("journalChangedAfter","projectChangedAfter","divided",`/** Takes the handle, a project, a position to read after (\`null\` for the start) and a limit, and returns what was done here
 *  in it since, in order: for a package above whose work rests on it, as a plan on a milestone's day. Internal: it
 *  applies no sight. */
// canon:6vd4ys — The instance recovers from the loss of any signal by state, never by signal
export declare const journalChangedAfter: (
  journal: ProjectJournal,
  project: Id<string>,
  after: JournalPosition | null,
  limit: number,
) => { readonly changes: readonly JournalChanged[]; readonly next: JournalPosition | null };`);
n("journalExpungedUnderHold","projectsExpungedUnderHold","divided; `over`",`/** Takes the handle, a project, a position to read after (\`null\` for the start) and a limit, and returns the expungings of
 *  words kept here in it that went on while a litigation hold covered them, or could not be asked, in order, for the
 *  package that keeps the holds, which tells the hold's placer and the administrators. \`over\` is what the hold was asked
 *  of, by which its placers are found: the project. That a member removed their own words that were checked is not among
 *  them, since that would tell of the words: what the hold's check answered of it stands on the store's tombstone alone.
 *  Internal: it applies no sight. */
// canon:5qbxm3 — A litigation hold stops an expunging for confidentiality; one for the other three grounds proceeds, with the hold recorded on it
export declare const journalExpungedUnderHold: (
  journal: ProjectJournal,
  project: Id<string>,
  after: JournalPosition | null,
  limit: number,
) => {
  readonly expunged: readonly {
    readonly position: JournalPosition;
    readonly over: Id<string>;
    readonly ground: ExpungeGround["ground"];
    readonly by: Actor;
    readonly at: Instant;
    readonly hold: "in_place" | "unknown";
  }[];
  readonly next: JournalPosition | null;
};`);
const sec=(name,...items)=>({name,items});
export const priv=["ActRefused"];
export const sections=[
 sec("binding","PROJECT_JOURNAL_PACKAGE","PROJECT_JOURNAL_READINGS","PROJECT_MILESTONES_ID","PROJECT_SELECTION_ID","ACCOUNT_ID","AccountId","PROJECT_JOURNAL_TYPES","ProjectJournal","JournalForProjects","ProjectJournalStart","RegistrationRefused","startProjectJournal","projectJournalRebuild","ActRefused"),
 sec("the selection","*the selection"),
 sec("milestones","*milestones"),
 sec("status reports","StatusReport","AccountUnknown","keepReport","reports"),
 sec("what members recall: the interview, claims to find, shared notes","*what members recall: the interview, claims to find, shared notes"),
 sec("a member's own words, checked and kept for them alone","*a member's own words, checked and kept for them alone","OwnWordsChecker","registerOwnWordsChecker"),
 sec("when a member leaves","ConfidentialReader","registerConfidential","IfTheyLeave","MemberNotJoined","ifTheyLeave"),
 sec("what members are told","MilestoneCode","PROJECT_JOURNAL_ITEMS"),
 sec("one act and one page of three packages, for `slice/projects` alone","selectedNow","milestonesNow","lastReport","journalFlags","lookAtJournalFlag","journalWords","askJournalWords","expungeJournalWords","journalEmpty","journalChangedSince","bringJournal"),
 sec("for the packages below","PROJECT_JOURNAL_TEAM_TEXTS","projectsTimeline"),
 sec("for the packages above","remindersLeft","JournalPosition","JournalChanged","journalChangedAfter","journalExpungedUnderHold"),
];
