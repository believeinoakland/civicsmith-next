export const file="slice-projects";
export const head=`// The contract of \`slice/projects\`: a project as a whole. Its members write what they set out to establish and what the
// record must hold for that to be decided; how far the record has come, and what is missing, is worked out from it. The
// project's stage is computed, and closing it is its owners'. The work can be watched, and when nothing is left to do its
// members are told once. Here too are the project's page, its start from another project, and every text kept in it, with
// the one act by which any of them is removed.
//
// Nothing here is evidence, and nothing here moves a question, a grade, a leg or a stance. Who may read a project's own
// thinking, how it stands on a question and its bar are \`slice/project-stances\`'; its selection, its milestones, its
// reports and what its members recall \`slice/project-journal\`'. Who may see and join a project, who owns it, whether it
// is hidden or a counsel matter, its kinds of work and its stake are \`kernel/authority\`'s. Aspirations and goals are
// \`slice/aspirations\`', what the system noticed \`slice/understanding\`'s, a step is \`slice/steps\`', a case's draft
// \`slice/case-drafts\`'. It lives in a project's scope, so every act and read names the project, and the handle holds none.
//
// Every act and read asks the gate (\`gate\` of \`slice/project-stances\`) and judges nothing of it again, and every read,
// count and refusal asks \`thingsSeen\` there of each thing the work names.
//
// Two members of one project may see different parts of the shared record. What the project's own work names (a need, a
// question drawn on) and the call may not see is left out, and the answer says that something is, never what, how many or
// how it stands: whatever it could decide then reads as not told, whether or not it does decide it. What nothing of the
// project's names, such as a document limited to other projects, is answered as if it were not held, here as everywhere
// in the record, and no answer tells of it. So a screen says of progress, of what is missing and of quiet work, to every
// reader alike, that it is worked out from what that reader may see.
//
// Rule: one act of three packages. \`lookedAtFlag\`, \`startFrom\` and \`expungeFromProject\` reach what the other two
// packages of a project's keep, by the holds that this one alone is given. Each package writes its own part in its own
// commits, and no commit spans two. All that can refuse is asked of all three first. A stop between two leaves what was
// written, and the same act repeated passes over it and goes on: the mark that \`startFrom\` is under way is written first
// and closed last.
//
// Rule: one page of three packages. \`flagsOn\` and \`wordsKept\` ask each of the three for its part and give them in one
// order. The position names a place in each of them, always, and is opaque: it tells neither where a part ended nor that
// anything was passed over.
//
// Rule: two acts that meet. An act reads and judges, waits for what must be waited for, and in the transaction that
// writes, which waits for nothing, asks the gate again and reads again the last act on what it changes. The objective,
// the condition, the life and the watching are each judged by its own last act, though one document holds them all. A
// closing refuses no act that meets it, and \`changedSinceClosed\` tells of it. No act writes back a text it read before
// that transaction, so none restores words expunged meanwhile.
//
// Rule: what a refusal tells. What has an id is in the refusal's items, and anything else is told as a fact
// (\`RefusalFact\` of \`kernel/ops\`): the \`act\` that stands where one was moved, a need by its \`position\` in the list given
// with the \`field\` at fault, the \`progression\` and the \`stage\`, a text's \`size\` and \`bound\`, the kind of demand. What a
// package beneath told of its refusal is passed on whole. Nothing in either tells of a thing hidden from the caller.
//
// The bound of a page is \`PROJECTS_PAGE_MAX\`, and those of a text \`TEXT_MAX\`, of \`slice/project-stances\`.`;
export const comments={
"closing a project":`// A project's life, of two facts, each with one holder: how it was closed here, and whether \`kernel/authority\` holds it
// active, with who said so last and when (\`lifecycleReader\`).
//
//   closed here                      authority    reads        what leads on
//   no                               active       open         \`closeProject\`
//   resolved, superseded             active       closed so    \`reopenProject\`; authority's own deactivation
//   abandoned, not landed            active       open         the act repeated, which lands it; another closing
//   any or no                        deactivated  abandoned    \`reopenProject\`; authority's reactivation, which leaves
//                                                              one resolved or superseded standing
//   abandoned, landed                active       open         the same as no; the closing stays in the history
//   reopened, not landed             deactivated  abandoned    the act repeated, which lands it
//
// Closing goes in this order: the gaps are worked out; the closing is written here; the project's watches end; for one
// abandoned, authority is called last. Reopening is written here first, and authority is called last. Each step repeated
// changes nothing. Whether a deactivation is the one a closing here asked for is told by who made it and when: a closing
// that never landed lends its words and its gaps to nobody else's.`,
"progress and the gaps":`// How a stage that a need names reads (\`StageReading\`), and what it does to the instance.
//
//   present                                                          held
//   skipped, with the document that makes it lawful                  held, and told in \`discharged\`
//   owes nothing, since what it follows didn't happen                held, and told in \`discharged\`
//   not yet due, overdue, missing, skipped without such a document   lacking, or held once a records request was
//                                                                    answered that there is none (\`noneExists\`)
//   undetermined                                                     undetermined, or held by the same answer
//
// An instance falls short where a stage is lacking, its connections are weaker than asked or its amount is known to lie
// outside the bounds; else it is undetermined where any of these can't be told; else it meets the need. A need is met
// where the instances that meet it, times a hundred, are at least the share times all that matched; not met where they
// would not be though every undetermined one met it; and undetermined between. With none matched it is not met, and that
// is a gap.`,
"watching, and when the work goes quiet":`// Watching is asked for, and ends by \`watchWork\`, by a condition with no need left, or by the project's closing, which its
// opening again doesn't undo. The watches are stood up before it is noted here, and stopped before that is taken off;
// whoever wrote reads the condition again after it, and where it is another by then fits the watches to that one.
//
// A quiet spell begins once no step is open and nothing is awaited. Its name is the instant it began, as its reader sees
// it. It ends with the next step or wait, or is set aside; the next spell is told once more, and one in a project closed
// or never begun is not told.`,
"starting from another project":`// A project begun from another: nothing written yet; under way, with the project it is begun from; done. \`startFrom\` notes
// that it is under way before it brings anything, then has \`slice/project-stances\` bring its part (\`bringStances\`) and
// \`slice/project-journal\` its own (\`bringJournal\`), brings the objective and the condition, and notes last that it is
// done. While it is under way only the same project goes on, and any other is \`not_empty\`. What members wrote meanwhile
// is admitted, and is not written over.`};
export const N={},E={};
const n=(name,from,why,text)=>{N[name]={from,why,text};};
E.PROJECTS_PACKAGE={why:"what of the tables stays",doc:[["the tables hold positions, reminders, which news was told, what orders work, and a member's own words that were checked, of which the record so tells nothing.","the tables hold positions, which news was told, and what orders work."]]};
E.PROJECTS_READINGS={why:"item 556 (nn956x4st): which tables travel",docAll:"What its rows name, for an export. What members wrote here goes with a copy of either kind, with the record's own tables, and with it whether the project was still being started from another. Of this package's own tables only the dated measurements go (`measurements`), since nothing makes them again; the gaps kept, which news was told and positions never leave. None is a source's."};
E.PROJECT_WORK_ID={why:"one bundle type is left here",docAll:"The id kind of its one bundle type: `PWORK`, what a project set out to do. It is opaque, and no kind a leg may name.",canonDel:["t21bmk"]};
E.PROJECTS_TYPES={why:"divided: the others are the other two pieces'",docAll:"The bundle type, for the composition root to give to `bindRecordPackage`: `project_work`, one for each project, `open` to `closed` and back. It is created by the first act that needs it, and every move of its state binds, so a member alone makes it. It holds the objective, the condition, each closing, whether the work is watched and which project it was begun from, and cites each thing the objective and the condition name.",canonDel:["emc1p6","sbm7k6"]};
E.ProjectsStart={why:"C11 (`stake`, `fence`, `lifecycle`), and the handles this piece reads by, each of the package that has the item now",
 docAll:"What this package is given at startup: its store handle and its hold on the record, neither of which names a project yet; its holds on ops, the scheduler and items, bound with `PROJECTS_ITEMS`; the handles of the other two packages of a project's, with the holds they give to this one alone; the handles of the packages it reads or tells; authority's readers, by which it is told who deactivated a project and when, and what stake it declares; the kinds of lawful demand; the clock and the randomness.",
 codeAll:`export type ProjectsStart = {
  readonly store: ProjectScopes;
  readonly ops: PackageOps;
  readonly record: RecordHold;
  readonly scheduler: SchedulerHold;
  readonly items: ItemHold;
  readonly stances: ProjectStances;
  readonly stancesJoining: StancesForProjects;
  readonly journal: ProjectJournal;
  readonly journalJoining: JournalForProjects;
  readonly inquiries: Inquiries;
  readonly reading: QuestionReading;
  readonly steps: Steps;
  readonly understanding: Understanding;
  readonly aspiring: Aspiring;
  readonly caseDrafts: CaseDrafts;
  readonly publication: Publication;
  readonly publicRead: PublicRead;
  readonly operating: Operating;
  readonly acts: StandingActs;
  readonly entities: Entities;
  readonly calendar: Calendar;
  readonly money: Money;
  readonly contribute: ContributeReader;
  readonly owners: ProjectReader;
  readonly activeMember: ActiveMemberReader;
  readonly everyProject: EveryProjectReader;
  readonly fence: ProjectFence;
  readonly lifecycle: LifecycleReader;
  readonly stake: StakeReader;
  readonly demandKinds: DemandKindReader;
  readonly clock: Clock;
  readonly randomness: Randomness;
};`};
E.RegistrationRefused={shared:true};
E.ProjectsConsumer={why:"divided; the forgetting goes (C1, np0pkbn1t)",doc:[["then one whose work serves an aspiration in force (`slice/understanding`'s `workServes`),","then one whose work serves an aspiration in force (`workServes` of `slice/aspirations`),"],["costs a team more than the reading of its own rows.","costs a team more than the reading of its own rows. None expunges, concludes or closes anything."]],
 codeAll:`export type ProjectsConsumer =
  /** Reads what moved on steps, on what questions wait for and on watched sources (\`stepsChangedAfter\`,
   *  \`questionsChangedAfter\`, \`newsAfter\`), and keeps for each project only when its work went quiet, and which news is
   *  still to be told. What stands is worked out again at each reading, never taken from here. */
  // canon:p9sry9 — When the work goes quiet, the system shows once where the evidence stands against the condition
  // canon:8gg67j — A watched investigation's sources are monitored, and it is told once for each look that finds something new
  | "project-moves"
  /** Works out each project's gaps again when what its condition reads moved, and once a day besides, and keeps them for
   *  the order of work (\`openGapReader\`), with the documents they were read from (\`restingReader\`), and as dated
   *  measurements (\`measurements\`). No answer about progress is taken from what it keeps. */
  // canon:pnt2q9 — Work beyond a consumer's batch is ordered by what it serves
  // canon:9543p5 — Progress toward the condition is computed from the record, never reported by a member
  | "project-gaps"
  /** Shows the public door the stake a project that has published declares, once it has changed (\`showStake\`): as it is
   *  told (\`stakeWatcher\`), and where that was lost by the instant the stake was last declared. */
  // canon:xn8hzq — A team may also declare a stake in one matter, and is asked about it before a higher-stakes action
  | "project-stakes";`};
E.startProjects={why:"divided; fills the slot of the open project",doc:[
 ["and returns the handle, or refuses. Called once by the composition root, at startup, which then gives","says to `slice/project-stances` whether a project is open (`registerLife`); and returns the handle, or refuses. Called once by the composition root, at startup, after the other two packages of a project's, which then gives"],
 ["Every op that looks admits a member's session that sees the project in full, and the assistant in a run over it, but for those said to admit a session alone. So an administrator reads a discoverable project they have not joined, and changes nothing in it. Every authored op admits a session of a member who has joined the project and holds contribute, but for those said to be an owner's, and for `remindMeOfMilestone` and `withdrawAccount`, which need no capability.","Every op that looks admits whoever the gate lets read. Every authored op admits whom the gate lets act and who holds contribute, but for those said to be an owner's, which need no capability."],
 ["**Edges.** `draws_on`, from a stance to its question, live until the project leaves it and severed after; `selects`, from a selection to each thing in it; `measured_by`, from the work to what its condition and milestones name; `says_found`, from a claim to what was found; `recounts`, from an account to what else it names: what a report rests on, the question it is on, the step an interview was done as, the steps taken for a claim and the body it is about. None is a leg or evidence.","**The edge** `measured_by`, from the work to what its objective and its condition name, is severed once they name it no longer. It is neither a leg nor evidence."]]};
n("projectsRebuild",null,"C11: a rebuild",`/** Takes the handle, and returns what this package does over its own tables once a team's copy is put back: every
 *  project's gaps are to be worked out anew, and until they are \`openGapReader\` answers as if none were open and
 *  \`restingReader\` \`null\`; no news and no quiet spell from before the copy is told again; and the feed below goes on past its last
 *  position. The composition root registers it with the package that puts a copy back. */
// canon:j69h1r — An export carries every declared table by its export class, naming what travels without rows
// canon:6vd4ys — The instance recovers from the loss of any signal by state, never by signal
export declare const projectsRebuild: (projects: Projects) => OwnerRebuild;`);
// ---- closing
E.Life={why:"C3, made since by `lifecycleReader`",doc:[["`left` is `null` only for one abandoned through authority's own act,","For one abandoned, by whom and when is who deactivated it (`LifecycleReader`). `left` is `null` only for one abandoned through authority's own act,"]]};
E.closeProject={why:"what the closing ends in the other two packages, by the slot",doc:[["what it is told of a quiet spell, of gaps and of milestones;","what it is told of a quiet spell, of gaps, of milestones overdue, and of conclusions to look at again that no published case rests on;"]]};
// ---- objective
E.NeedKey={why:"§3: when a need is the same",doc:[["kept while the need stays the same.","kept while the need stays the same: while it says the same, however its amounts are written and its stages ordered."]]};
E.AmountWanted={why:"C9: which money an instance comes to",doc:[["Facts that may not be added together leave the instance undetermined, never out.","What an instance comes to is added up from the standing facts that concern the entity followed, or an event placed in the instance, of those the call may see. Facts that may not be added together leave the instance undetermined, never out."]]};
E.Need={why:"C5, item 521 (1) (c): which stages count as held",doc:[["Each is to have the stages named, and its connections","Each is to hold the stages named (the table under \"progress and the gaps\" says which count as held), and its connections"]]};
E.setCondition={why:"C8 (nbp0kcj25); watching asks contribute; two acts that meet",doc:[["in the same act (`watched`);","in the same act (`watched`); a source watched already that the member may not see stays watched, and is not told of;"]]};
// ---- progress
E.NeedProgress={why:"the case-by-case rule stands in the table; `slice/inquiry` is divided",doc:[["as `slice/inquiry` gives them to all.","as `readingOf` of `slice/project-stances` gives them to all."]]};
E.InstanceRead={why:"C5: the instance says how a stage is held; C6, made since: `Instance.weakest`",doc:[
 ["with that request; the letter its connections have and the link that sets it;","with that request; the stages held with no record in them, since the skip is lawful or nothing was owed, each as the timeline reads it (`discharged`); the letter its connections have and the item whose link sets it, of those the caller may see (`Instance.weakest` of `substrate/calendar`);"]],
 codeRep:[["  readonly letter: GradeLetter | null;\n  readonly weakest","  readonly discharged: readonly StageReading[];\n  readonly letter: GradeLetter | null;\n  readonly weakest"]],canonAdd:["7t12ha"]};
E.GapKey={why:"§3: what the key is made of",doc:[["the same while the same thing is missing, whoever asks.","the same while the same thing is missing, whoever asks and whatever need asks for it."]]};
E.gapsOf={why:"`adoptedInto` is for this package to show beside the gaps, and nothing showed it",doc:[["What a member adopted into the objective is told beside them by `slice/understanding`'s `adoptedInto`.","Beside them, with the first page alone, stands what members adopted into the objective of what the system noticed and is still adopted (`adoptedInto` of `slice/understanding`), the newest first, at most `PROJECTS_PAGE_MAX`, with whether there is more; `null` on a later page and for whoever hasn't joined the project, since it is told to nobody else."]],codeRep:[["  { readonly progress: ProgressState; readonly gaps: ProjectsPage<Gap> },","  {\n    readonly progress: ProgressState;\n    readonly gaps: ProjectsPage<Gap>;\n    readonly adopted: { readonly findings: readonly NoticedDecided[]; readonly more: boolean } | null;\n  },"]]};
// ---- flags
E.FlagShown={why:"divided: milestones are flagged by themselves, and the shape is shared",doc:[
 ["on its work (what its condition and milestones name), on its selection, on one account,","on its work (what its objective and condition name), on its selection, on its milestones, on one account,"],
 ["one that does being `LookAgain`'s; each thing that moved, how and when, of what the caller may see; the last instant among those shown; and whether the flag has another cause, which is withheld from the caller.","one that does being `LookAgain`'s; with what moved (`FlagStands` of `slice/project-stances`)."]],
 codeAll:`export type FlagShown = { readonly on: "work" | "selection" | "milestones" | AccountId | StanceId } & FlagStands;`};
E.flagsOn={why:"a page of three packages",doc:[["and the page saying so.","and the page saying so (rule: one page of three packages)."]]};
E.lookedAtFlag={why:"one flag is on one thing, so one package clears it",doc:[["this one changes nothing else.","this one changes nothing else, and is written by the package that keeps what is flagged, which clears no flag of the other two's."],["is looked at by `lookedAgain`,","is looked at by `lookedAgain` of `slice/project-stances`,"]]};
E.draftReport={why:"what it is worked out from",doc:[["and nothing is kept.","and nothing is kept. Where a line would be on something withheld from the caller there is none, and the page says that something is."]]};
// ---- watching
E.watchWork={why:"C8; which package's `takeOverAct`",doc:[["it takes in the sources named since.","it takes in the sources named since, and leaves standing one that the member may not see."]]};
E.WorkGoesOn={why:"C7, made since: from which instants it is told",doc:[["and for a project in which no step was ever taken.","and for a project in which no step was ever taken: the last instant at which a step ended or was set aside, or a wait on a question ended (`StepListed.ended`, `WaitShown.ended`). A wait that somebody looked at and nobody ended is still awaited."]]};
E.ProjectShown={why:"aspirations are in a package of their own",doc:[["its aspirations `slice/understanding`'s","its aspirations `slice/aspirations`'"]]};
// ---- startFrom
E.startFrom={why:"C16 (nyj7mze7j) and what follows from its reason; who tells the origin",doc:[
 ["What the caller may not see is not brought, and the answer says that something was not. The first project's record names the second only to whoever may learn of it, and the second is told nothing. Given again after an interruption it goes on where it stopped.","What the caller may not see is not brought, and the answer says that something was not (`withheld`). Nor is what only those who joined the second project could see: a step taken in it, with a milestone that would be left with nothing to wait for, and a question, a document or anything else limited to it alone. In the first project each would read as withheld to every other member, and hint at a project they may not know of; the caller is told that something was left there for that (`keptThere`), and nobody else is. Which project it was begun from no read here says: `projectOrigin` of `kernel/authority` does, to whoever sees both. The second is told nothing. Given again after an interruption it goes on where it stopped."]],
 codeRep:[["  { readonly brought: true; readonly withheld: boolean },","  { readonly brought: true } & NotBrought,"]]};
// ---- told
E.PROJECTS_ITEMS={why:"divided",docAll:null};
E.PROJECTS_ITEMS.make=(doc)=>{const P=doc.split("\n\n");
 const keep=P.filter(x=>!/^\*(A milestone overdue|A reminder of|A conclusion to look)/.test(x)).join("\n\n");return keep;};
E.PROJECTS_ITEMS.doc=[["and is told no more once the project is closed, but for a reminder and a stance that a published case rests on.","and is told no more once the project is closed."],["`progressOf`, `gapsOf`, `readStance`, `milestones` and `readProject` say.","`progressOf`, `gapsOf` and `readProject` say."]];
E.PROJECTS_ITEMS.codeRep=[["  milestoneOverdue: ItemKind<Exclude<MilestoneCode, \"reminder\">>,\n  milestoneReminder: ItemKind<Extract<MilestoneCode, \"reminder\">>,\n",""],["  stanceMoved: ItemKind<StanceMovedCode>,\n",""]];
E.PROJECTS_ITEMS.canonDel=["twv1mv","z5zsfd","13278s","dn2z24"];
// ---- words
E.WordsKept={why:"the shape is shared; what each package keeps is its own",doc:[["One text a member wrote in a project: on what; the words, with the act that wrote them; by whom and when; and whether it still stands, or was replaced, taken back or withdrawn since.","One text a member wrote in a project (`KeptWords` of `slice/project-stances`), whichever of the three packages keeps it."]],
 codeAll:`export type WordsKept = KeptWords<
  | "objective"
  | "condition"
  | "bar"
  | "life"
  | "stance"
  | "conclusion"
  | "selection"
  | "milestone"
  | "report"
  | "interview"
  | "shared_note"
  | "claim"
  | "watch"
  | "flag"
>;`};
E.wordsKept={why:"a page of three packages",doc:[["and answers every text its members wrote in it,","and answers every text its members wrote in it, in this package and the other two (rule: one page of three packages),"],["`ownWords` gives them,","`ownWords` of `slice/project-journal` gives them,"]]};
E.expungeFromProject={why:"C14, C1: a member's act alone; item 463: the password; 7jqj2r as item 606 has it (n54cfz117); 21ce86",doc:[
 ["and removes those words for good wherever this package keeps them, a claim quoted from them among it, in every version of what holds them,","and removes those words for good wherever this package and the other two keep them, a claim quoted from them among it, in every version of what holds them,"],
 ["The act of another member's own words (`keepOwnWords`) answers as one that names nothing.","The act of another member's own words (`keepOwnWords` of `slice/project-journal`) answers as one that names nothing. No machine does this: where a document, or a version of a question, is removed elsewhere, what names it here is flagged, and its words stand until a member removes them.\n\nEvery hold is asked, of everything the acts wrote, before anything goes; then one thing goes after another, a quotation before what it quotes. A hold that came meanwhile stops it there, and what went before is gone. Given again, it passes over what is gone already and goes on.\n\n"],
 ["Takes a project, the acts whose words are to go,","Takes a project, the acts whose words are to go, or else the id of something purged,"],
 ["A published edition does not change,","A published edition does not change by it: what must be destroyed in one is destroyed as `slice/publication` has it;"],
 ["Rung: terminal; it can never be undone.","It asks for the password. Rung: terminal; it can never be undone.\n\nBy something purged go the words that are withheld from every member since: those of the stance on a question, of a report on it, and of whatever else is on that thing alone. Nobody can be shown them, so the thing is named instead. The answer is `not_said` whatever it did, the one answer for an id that was purged, is held, is hidden from the caller or names nothing: that there was nothing there, or that a hold keeps the words, is not told."]],
 codeRep:[["    readonly acts: readonly string[];\n","    readonly what: AsData<WordsNamed>;\n"],["  { readonly expunged: true },","  { readonly expunged: true | \"not_said\" },"]],canonAdd:["0ww3af","21ce86","arfayn"]};
// ---- below
E.focusReader={why:"whose answer it is made of",doc:[["`null` where the call does not see the project in full.","`null` where the gate doesn't let the call read the project."]]};
E.PROJECTS_TEAM_TEXTS={why:"divided",docAll:"The type of what is written here as a search is told of it, for the composition root to give to `slice/find` (`registerTeamText`): the objective's words. A search finds them only in their project. What was expunged is not found, and neither is whom or what the objective is about, since a colleague may not see an entity it names. Nothing of a stance is found, there or here; the claim a project adopted is found with its question, whose own package declares it."};
E.standingReader={why:"the package that asks",doc:[["which `slice/operations` asks before a sweep runs","which `slice/standing-acts` asks before a sweep runs"]]};
E.restingReader={why:"C13: it answers at once, so from what was last kept",doc:[["of every open project that has one.","of every open project that has one, as `project-gaps` last read them; `null` until it has read every one."]]};
E.concernsReader={why:"C13: it answers at once",doc:[["the money facts it selected and those its condition's amounts read;","the money facts it selected and those that concern an entity whom an amount of its condition is asked of, of what the call may see;"]]};
E.factsReader={why:"the package that asks",doc:[["`slice/registers`' `registerProjectFacts`","`registerProjectFacts` of `slice/register-imports`"]]};
E.openGapReader={why:"the package that asks",doc:[["`slice/understanding`'s `registerOpenGaps`","`registerOpenGaps` of `slice/aspirations`"]]};
E.measurements={why:"the package that asks, and what it is asked now (w11, `PursuitSource`)",doc:[["`slice/understanding`'s `registerPursuitSource`","`registerPursuitSource` of `slice/aspirations`"],["for whoever may read that project's thinking","of the projects asked, before the instant asked, none of one instant parted from another, for whoever the gate lets read that project"]]};
E.projectPurposeWords={why:"the package that asks",doc:[["`intake/acquisition`'s `registerPurposeWords`","`registerPurposeWords` of `intake/interpretation`"]]};
E.StakeUnread={why:"when that is",doc:[["The stake cannot be read now.","The stake cannot be read now, as of a project that authority doesn't hold."]]};
n("stakeWatcher",null,"the slot `registerStakeWatcher`, open until now",`/** Takes the handle, and returns what is told of a project whose stake was just declared or cleared (\`kernel/authority\`'s
 *  \`registerStakeWatcher\`): it shows it as \`showStake\` does, and leaves alone a project that has published nothing. */
// canon:xn8hzq — A team may also declare a stake in one matter, and is asked about it before a higher-stakes action
export declare const stakeWatcher: (projects: Projects) => StakeWatcher;`);
n("ProjectWorkPosition","ProjectPosition","each of the three has its own feed",`/** A position in one project's feed of what was done here. Positions only increase. */
export type ProjectWorkPosition = Branded<number, "ProjectWorkPosition">;`);
n("ProjectWorkChanged","ProjectChanged","divided",`/** Something done in a project here: what; by whom; and when. */
export type ProjectWorkChanged = {
  readonly position: ProjectWorkPosition;
  readonly did:
    | "objective_stated"
    | "condition_set"
    | "begun_from_another"
    | "flag_looked_at"
    | "watched"
    | "closed"
    | "reopened"
    | "expunged";
  readonly by: Actor;
  readonly at: Instant;
};`);
n("workChangedAfter","projectChangedAfter","divided",`/** Takes the handle, a project, a position to read after (\`null\` for the start) and a limit, and returns what was done here
 *  in it since, in order: for a package above whose work rests on it, as a plan on the project's objective or its life.
 *  That authority's own act closed or opened it is told by authority. Internal: it applies no
 *  sight. */
// canon:6vd4ys — The instance recovers from the loss of any signal by state, never by signal
export declare const workChangedAfter: (
  projects: Projects,
  project: Id<string>,
  after: ProjectWorkPosition | null,
  limit: number,
) => { readonly changes: readonly ProjectWorkChanged[]; readonly next: ProjectWorkPosition | null };`);
n("projectWorkExpungedUnderHold","projectsExpungedUnderHold","divided; `over`",`/** Takes the handle, a project, a position to read after (\`null\` for the start) and a limit, and returns the expungings of
 *  words kept here in it that went on while a litigation hold covered them, or could not be asked, in order, for the
 *  package that keeps the holds, which tells the hold's placer and the administrators. \`over\` is what the hold was asked
 *  of, by which its placers are found: the project. One act that removed words of several of a project's packages stands
 *  in the feed of each. Internal: it applies no sight. */
// canon:5qbxm3 — A litigation hold stops an expunging for confidentiality; one for the other three grounds proceeds, with the hold recorded on it
export declare const projectWorkExpungedUnderHold: (
  projects: Projects,
  project: Id<string>,
  after: ProjectWorkPosition | null,
  limit: number,
) => {
  readonly expunged: readonly {
    readonly position: ProjectWorkPosition;
    readonly over: Id<string>;
    readonly ground: ExpungeGround["ground"];
    readonly by: Actor;
    readonly at: Instant;
    readonly hold: "in_place" | "unknown";
  }[];
  readonly next: ProjectWorkPosition | null;
};`);
const sec=(name,...items)=>({name,items});
export const priv=["ActRefused","OwnerRefused"];
export const sections=[
 sec("binding","PROJECTS_PACKAGE","PROJECTS_READINGS","PROJECT_WORK_ID","PROJECTS_TYPES","Projects","ProjectsStart","RegistrationRefused","ProjectsConsumer","startProjects","projectsRebuild","ActRefused","OwnerRefused"),
 sec("closing a project","*closing a project"),
 sec("the stage, and how ready its cases are","*the stage, and how ready its cases are","EvaluationReader","registerEvaluations"),
 sec("the objective and its condition","ObjectiveScope","OBJECTIVE_MAX","Objective","NeedKey","AmountWanted","Need","Condition","NeedMalformed","stateObjective","ObjectiveMissing","setCondition","objectiveHistory"),
 sec("progress and the gaps","*progress and the gaps","NoneExistsReader","registerNoneExists"),
 sec("the draft of a report","ReportLine","draftReport"),
 sec("watching, and when the work goes quiet","*watching, and when the work goes quiet"),
 sec("the project's page","*the project's page"),
 sec("what else moved under a project's work","FlagShown","flagsOn","lookedAtFlag"),
 sec("starting from another project","*starting from another project"),
 sec("every text kept, and removing what may not be held","WordsKept","wordsKept","expungeFromProject"),
 sec("what members are told","QuietCode","WatchedCode","GapCode","PROJECTS_ITEMS"),
 sec("for the packages below","focusReader","PROJECTS_TEAM_TEXTS","standingReader","restingReader","concernsReader","factsReader","openGapReader","measurements","projectPurposeWords","objectiveReader","stakeWatcher"),
 sec("for the packages above","NothingPublished","StakeUnread","showStake","ProjectWorkPosition","ProjectWorkChanged","workChangedAfter","projectWorkExpungedUnderHold"),
];
