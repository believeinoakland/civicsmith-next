// slice/project-stances: head, sections, edits, new items
export const file="slice-project-stances";
export const head=`// The contract of \`slice/project-stances\`: where a project stands on the team's questions. Its members draw on
// questions, stand on one account of each, conclude for the project alone, and look again when something moved; and its
// owners set its bar. And here alone is judged who may read a
// project's own thinking and who may act in it (\`gate\`), for every package whose work is a project's.
//
// Nothing here is evidence, and nothing here moves a question, a grade, a leg or another project's stance. What a
// question says is \`slice/inquiry\`'s, its accounts \`slice/citing\`'s, what they earn \`slice/question-reading\`'s, and
// what moved under one \`slice/reevaluation\`'s. What it selected, its milestones, its reports and
// what its members recall are \`slice/project-journal\`'s; whether the project is open, what it is after and how far it has come \`slice/projects\`'.
// It lives in a project's scope, so every act and read names the project, and the handle holds none.
//
// Two members of one project may see different parts of the shared record. What the project's own work names (a question
// drawn on, what one rests on) and the call may not see is left out, and the answer says that something is, never what,
// how many or how it stands: whatever it could decide then reads as not told, whether or not it does decide it. What
// nothing of the project's names is answered as if it were not held, and no answer tells of it.
//
// Rule: two acts that meet. An act reads and judges, waits for what must be waited for, and in the transaction that
// writes, which waits for nothing, asks the gate again and reads again the last act on what it changes. So of two acts
// on one stance, or two on the bar, the second is \`moved\`, while two on two stances never meet. No act writes back a text it read before that transaction,
// so none restores words expunged meanwhile.
//
// Rule: what a refusal tells. What has an id is in the refusal's items, and anything else is told as a fact
// (\`RefusalFact\` of \`kernel/ops\`): the \`act\` that stands where one was moved, the \`field\` of a text or a day at fault,
// with its \`size\` and \`bound\` where it is too long, the \`leg\`, the kind of demand. What a package beneath told of its
// refusal is passed on whole, \`outside\` and \`heldFor\` among it. Nothing in either tells of a thing hidden from the
// caller, and a project that is absent or hidden from them is refused by its code alone.
//
// Rule: words that are gone. Words a member wrote read as expunged where they were; else as withdrawn, where whoever
// gave them took them back; else, for a caller let in by a published case alone, as \`source\`, where they would tell of
// one (\`tellsOfSource\`). No item, count or answer reads them any other way.`;
export const comments={
"who may read a project, and who may act in it":`// Who the gate lets in, the first line that fits answering. \`why\` is what every act refuses the caller with who may
// read and not act. The capability to contribute is no part of it: each act that asks it says so.
//
//   the caller                                               reads             may act, or why not
//   an id that names no project; no credential               project_absent
//   the scheduler's class, for its own housekeeping          sees              not_a_session
//   an assistant, of the project its run is over             part              not_a_session
//   an assistant, of any other; the operator's class         project_absent
//   a member, in their own session:
//     joined, an owner among them                            part              yes
//     an administrator or the founder, where discoverable    sees              not_a_participant, or not_joined
//     where a published case opened it to the team           opened            not_a_participant, or not_joined
//     invited and not joined                                 not_joined
//     anybody else, one who left among them:
//       where it is discoverable                             not_a_participant
//       where it is hidden                                   project_absent
//   a member away, for what is read for them                 as their session  not_a_session
//
// \`not_joined\` is why for one who was invited. Whether the project is open or closed changes nothing here.`,
"a project and its questions":`// A stance. Every row writes one entry, moves the last act (\`Moved\`), has \`slice/inquiry\` told how the drawing then
// stands, with a number that rises, and is refused from any other state.
//
//   from                        act                  to             with it
//   none, left                  drawOn               open           no version and no statement of before
//   open, deferred, dismissed   setStance            another of them
//   open, deferred, dismissed   setStance            left           the edge to the question is severed
//   open                        standOn              open           the version, by name and digest
//   open, concluded             conclude             concluded      the version; the lens; the causes shown are settled
//   concluded                   lookedAgain          concluded      the lens; the causes shown are settled
//   concluded                   withdrawConclusion   open           the version stays; statements on the claim end
//   any but left                applyInProject       the same       a statement on a leg, or on the claim where it
//                                                                   stands concluded
//
// \`setStance\` and \`standOn\` are refused \`stance_concluded\` where it stands concluded, \`standOn\` and \`conclude\`
// \`stance_aside\` where it is deferred or dismissed, and every act but \`drawOn\` \`not_drawn_on\` where it was left.
//
// A cause to look again is worked out at each reading, and stands until a \`lookedAgain\` or a \`conclude\` that was shown
// it (\`LookStamp\`). When the same thing moves again it is another cause. One that could not be read is never taken as
// nothing, and is settled by nothing; one withheld from the member who looked stays for whoever sees it.
//
// A statement applied belongs to a leg or to the claim. It counts from when it is applied until somebody takes it off,
// or the project leaves the question, though the lens has moved since, which is bias debt; and on every version stood
// on that has the leg. Where the version has no such leg it counts for nothing, and is told as that (\`idle\`).`};
export const N={},E={};
const n=(name,from,why,text)=>{N[name]={from,why,text};};
// ---- binding
n("PROJECT_STANCES_PACKAGE","PROJECTS_PACKAGE","each piece declares its own",`/** What this package declares to the store and to ops: its name, a project's scope, its tables, its id kinds and its
 *  dependencies. What a member writes is a bundle's, so that its history, its edges and the week in which it was done
 *  are the record's; the tables hold positions, what was told of a drawing, and since when a stance needs a second look.
 *  A purge of a project clears all of it. */
// canon:vkf4bz — A project scope, one per project, holds the project's own thinking
// canon:x5344y — Every package declares its scope, and the store hands out handles by scope
// canon:mdtadz — The activity level is one of five worded steps, computed from members' real work in the last 13 weeks
export declare const PROJECT_STANCES_PACKAGE: PackageDeclaration<ProjectScope>;`);
n("PROJECT_STANCES_READINGS","PROJECTS_READINGS","item 556 (nn956x4st): which tables travel",`/** What this package's rows name, for an export. Everything a member wrote here goes with a copy of either kind, with the
 *  record's own tables. Of this package's none leaves: each holds a position, or what is worked out again. None is a
 *  source's. */
// canon:j69h1r — An export carries every declared table by its export class, naming what travels without rows
export declare const PROJECT_STANCES_READINGS: OwnerReadings;`);
n("PROJECT_BAR_ID",null,"the bar left the work's bundle, so it is a bundle of its own",`/** The id kinds of its two bundle types: \`PBAR\`, a project's bar; \`STANCE\`, its relationship with one question. Each is opaque, and none is a kind a leg may name. */
// canon:dcw5xt — An id carries no count and is never issued again
export declare const PROJECT_BAR_ID: IdKind<"PBAR">;`);
E.STANCE_ID={why:"the same",doc:[["As `PROJECT_WORK_ID` says.","As `PROJECT_BAR_ID` says."]]};
n("PROJECT_STANCES_TYPES","PROJECTS_TYPES","divided; the bar has a type of its own",`/** The bundle types, for the composition root to give to \`bindRecordPackage\`. Each bundle is created by the first act
 *  that needs it, and every move of a state binds, so a member alone makes it.
 *  - \`project_bar\`, one for each project that ever declared one, with no states but the one. It cites nothing.
 *  - \`project_stance\`, one for each question a project drew on, which it cites, with the version stood on in its
 *    document: \`open\`, \`concluded\`, \`deferred\`, \`dismissed\`, \`left\`. From \`open\` to any; from \`concluded\` to \`open\`;
 *    from \`deferred\` and \`dismissed\` to \`open\`, \`left\` or each other; from \`left\` to \`open\`. */
// canon:c9dcdt — State and its transitions are legal for the type
// canon:97q32s — A member authors every transition that binds
// canon:sbm7k6 — A project's record of conclusions and withdrawals is append-only, and the latest entry is its stance
export declare const PROJECT_STANCES_TYPES: readonly BundleType[];`);
n("ProjectStances","Projects","each piece has a handle",`/** This package's handle, given by the composition root to the packages that depend on it. */
export type ProjectStances = Branded<object, "ProjectStances">;`);
n("StancesForProjects",null,"one act or page made of three packages needs a hold that no other gets",`/** The hold by which \`slice/projects\` makes one act and one page of what the three packages of a project keep, and says
 *  whether a project is open. The composition root gives it to that package and to no other. */
export type StancesForProjects = Branded<object, "StancesForProjects">;`);
n("ProjectStancesStart","ProjectsStart","what this piece reads",`/** What this package is given at startup: its store handle and its hold on the record, neither of which names a project
 *  yet; its holds on ops, the scheduler and items, bound with \`PROJECT_STANCES_ITEMS\`; the handles of the packages it
 *  reads or tells; authority's readers; the team's default bar; the kinds of lawful demand; the clock and the
 *  randomness; and the scheduler's own context, admitted by the composition root once the whole Durable Object is
 *  started, by which a thing withheld is told from one no longer held (\`thingsSeen\`), and under which nothing is
 *  written and nothing read is shown. */
// canon:kr2j97 — Code is safe for Workers: no state between requests, no lost promises, clock and randomness passed in
export type ProjectStancesStart = {
  readonly store: ProjectScopes;
  readonly ops: PackageOps;
  readonly record: RecordHold;
  readonly scheduler: SchedulerHold;
  readonly items: ItemHold;
  readonly inquiries: Inquiries;
  readonly reading: QuestionReading;
  readonly citing: Citing;
  readonly reevaluating: Reevaluating;
  readonly bias: Bias;
  readonly publication: Publication;
  readonly contribute: ContributeReader;
  readonly position: PositionReader;
  readonly joined: JoinedReader;
  readonly owners: ProjectReader;
  readonly activeMember: ActiveMemberReader;
  readonly everyProject: EveryProjectReader;
  readonly defaultBar: DefaultBarReader;
  readonly demandKinds: DemandKindReader;
  readonly clock: Clock;
  readonly randomness: Randomness;
  readonly whole: () => CallContext;
};`);
E.RegistrationRefused={shared:true};
n("ProjectStancesConsumer","ProjectsConsumer","divided; the forgetting goes (C1, np0pkbn1t)",`/** What this package registers with the scheduler. Each goes through the projects, hidden ones included, a bounded batch
 *  a firing with a position kept for each, writes what it found before it moves that position, leaves nothing a second
 *  run would double, and wants no wake with nothing to do. What has waited longer than a whole cadence goes first, then
 *  by what work on the question serves (\`servesNow\` of \`slice/inquiry\`), then what has waited longest. None asks an
 *  outside host or an AI, so none costs a team more than the reading of its own rows. None expunges anything.
 *
 *  They read with sight of everything, so nothing they keep reaches a member as it is: neither a state, a date nor that
 *  it is there. Whatever a member is told is worked out again under that member's own sight. */
// canon:m3nb22 — A count is a disclosure
// canon:fsz981 — The scheduler sees every project, to do the team's own housekeeping
// canon:p5p0rd — Every part of the system that runs unattended assumes it can be stopped at any instant
// canon:rmtktn — The consequences of a change are written before the record of the change
// canon:18rb1g — The marker that says a piece of work is complete is written last
// canon:t6kyg6 — Outstanding conditions are re-derived from durable state at the next run
// canon:6vd4ys — The instance recovers from the loss of any signal by state, never by signal
// canon:sdgnch — Each consumer's wake and due are asked afresh at every firing, every arming and every start
// canon:pnt2q9 — Work beyond a consumer's batch is ordered by what it serves
// canon:n8zqgv — Work that has waited longer than one whole cadence of its own goes first
// canon:aqe6nw — What a consumer costs a team
export type ProjectStancesConsumer =
  /** Tells \`slice/inquiry\` of each change of a project's drawing on a question (\`receiveDrawings\`), and, once a round
   *  through every project left none untold, that all are (\`drawingsAllTold\`). */
  // canon:pksm4g — Anything that gathers across scopes is a read model fed by the change feed, never a join
  // canon:jhfs3f — The outbox is delivered at least once, and each projection is idempotent, keyed by the message's id
  | "project-drawings"
  /** Replays into each project's scope every cascade a team-wide scope set off (\`kernel/record\`'s \`cascadesSetOff\`), so
   *  that whatever a project keeps that cites the source is flagged, whichever package keeps it: one replay serves them
   *  all, and may be made twice. A flag moves nothing by itself. One on a conclusion shows in \`LookAgain\`, and any
   *  other in \`flagsOn\` of \`slice/projects\`. */
  // canon:cqpe2q — A cascade flags every direct dependent
  // canon:tnxf4b — The removal of cited material is never silent
  // canon:7yx7ha — The change feed is the only thing that crosses scopes on its own initiative
  | "project-cascades"
  /** Reads what moved on questions and findings (\`questionsChangedAfter\`, \`reevaluationChangedAfter\`), and keeps for
   *  each stance only since when it needs a second look. Told that a version was expunged, and not which, it reads
   *  again the one stood on. Whether a cause stands is worked out again at each reading, never taken from here. */
  // canon:z5zsfd — When something a finding rests on changes, the system says which findings are affected, and changes nothing
  | "project-stances-moved";`);
n("startProjectStances","startProjects","divided; answers the hold beside the handle",`/** Takes what this package is given; registers with the record the kind of edge below; says to \`slice/inquiry\` that it
 *  tells of drawings (\`drawingsWillBeTold\`); registers its consumers and its producer of items; provides every op below;
 *  and returns the handle, with the hold for \`slice/projects\`, or refuses. Called once by the composition root, at
 *  startup, before the other two packages of a project's, which then gives the readers at the end of this contract to
 *  the packages that ask for them.
 *
 *  Every op that looks admits whoever the gate lets read, but for those said to admit a session alone. Every authored op
 *  admits whom the gate lets act and who holds contribute, but for those said to be an owner's. No op here proposes: the
 *  assistant proposes a question, an account or a step where each is kept. None is refused because the project is
 *  closed.
 *
 *  **The edge** \`draws_on\`, from a stance to its question, live until the project leaves it and severed after. It is
 *  neither a leg nor evidence. */
// canon:tnxf4b — The removal of cited material is never silent
// canon:9vkpjy — Every act on a project checks the actor's own position
// canon:wvx380 — Revising a project's work needs a joined participant; adopting a bias set, an owner
// canon:r615w4 — An op declares which classes of caller may call it; the assistant's class reaches only ops that look or propose
// canon:75741y — Severing an edge discharges support, never connection
// canon:1s6kfb — Every capability works fully without the assistant, and the assistant is never silently degraded
export declare const startProjectStances: (
  start: ProjectStancesStart,
) => Outcome<
  { readonly stances: ProjectStances; readonly joining: StancesForProjects },
  RegistrationRefused | OpNotOwned | OpNameTaken | DryRunMismatch | StandingCheckMismatch,
  { readonly package?: string; readonly packageCode?: string }
>;`);
n("projectStancesRebuild",null,"C11: a rebuild, by which every drawing is told anew",`/** Takes the handle, and returns what this package does over its own tables once a team's copy is put back: in every
 *  project each drawing is to be told anew, with a number no lower than any given before, since it is the number of the
 *  stance's entries, which came back; the feed below goes on past its last position; and the other consumers read from
 *  the start. Until \`project-drawings\` has told them all, \`slice/inquiry\` sets no question aside. The composition root
 *  registers it with the package that puts a copy back. */
// canon:j69h1r — An export carries every declared table by its export class, naming what travels without rows
// canon:6vd4ys — The instance recovers from the loss of any signal by state, never by signal
export declare const projectStancesRebuild: (stances: ProjectStances) => OwnerRebuild;`);
E.PROJECTS_PAGE_MAX={why:"the three packages share it",doc:[["The most items one page of a read holds.","The most items one page of a read holds, here, in `slice/project-journal` and in `slice/projects`."]]};
E.ProjectsPage={why:"by whom `sourceWithheld` is met, in the gate's word",doc:[["The last is said only to those a project was opened to (`registerOpened`).","The last is said only to those the gate lets in as `opened`. The position tells of nothing that was left out, neither that it was nor how much."]]};
// ---- gate
n("ProjectGate",null,"ORDER.md, contract first; F1",`/** What the gate answers of a project the call may read: the project; how the caller reads it; and whether they may act
 *  in it, and as its owner, or why not.
 *  - \`part\`: they have joined it, or work for one who has.
 *  - \`sees\`: their sight holds it in full, though they take no part in it.
 *  - \`opened\`: a published case alone lets them in (\`registerOpened\`). What would tell of a source that the case
 *    withholds is kept from them, and from nobody else that the gate lets in. */
// canon:cpep47 — Administrators and the founder see every discoverable project in full
// canon:98qhc1 — Opened to the team, a hidden project's thinking is not public, and a source the case withholds stays withheld whichever option is chosen
export type ProjectGate = {
  readonly project: Id<string>;
  readonly reads: "part" | "sees" | "opened";
  readonly acts:
    | { readonly may: true; readonly owns: boolean }
    | { readonly may: false; readonly why: NotASession | NotAParticipant | NotJoined };
};`);
n("gate",null,"ORDER.md, contract first; F1",`/** Takes the handle, the call's context and a project as given from outside, and returns how the caller may read its own
 *  thinking and whether they may act in it, or refuses. It is the one judge of both: every op and reader of a project's
 *  own work, here and in the packages above, asks it and judges neither again, and an act asks it once more in the
 *  transaction that writes, where the caller's place is read as it is then. A project that is absent and one that is
 *  hidden from the caller answer the same, field by field.
 *
 *  It joins the call's sight, the caller's place (\`PositionReader\`) and how far a published case opened the project, and
 *  waits for nothing. That a caller may read the project says nothing of a thing its work names: \`thingsSeen\` does. A
 *  package beneath, whose work a project's thinking bears on, judges by authority's readers, so what it keeps is not
 *  opened by a published case. */
// canon:yw3b6b — A hidden project answers as an id that names nothing
// canon:f0w48t — A non-participant asking about a discoverable project is told only that
// canon:pf47py — An invited member who tries a joined member's act is told only joined members may, and to accept the invitation to proceed
// canon:cpep47 — Administrators and the founder see every discoverable project in full
// canon:9vkpjy — Every act on a project checks the actor's own position
// canon:hcfewr — Publishing a case opens what it carries; the rest of a hidden project's thinking is the publisher's choice
export declare const gate: (
  stances: ProjectStances,
  ctx: CallContext,
  project: unknown,
) => Outcome<ProjectGate, NotForYou>;`);
n("ThingSeen",null,"F2: may this call see this thing, and is it there",`/** How a thing that a project's work names stands to a call.
 *  - \`seen\`: it is held, and the call may see it.
 *  - \`gone\`: it is held no longer, and the call could see it as it went: it is given by its id, and said to be gone.
 *  - \`withheld\`: it is held and the call may not see it, or it is gone and the call could not see it as it went, or a
 *    purge cleared it: it is left out, and the answer says that something is.
 *  - \`untold\`: it is held no longer, and nobody can say who could see it, as of a row, whose going the record doesn't
 *    keep. It is left out as if it were withheld, from every reader alike; but a flag that has it for a cause is cleared
 *    as if it were seen, since nobody could clear that else. */
// canon:arfayn — Purging one record item leaves its observations, withheld from every member
// canon:s801ga — An ancestor a member may not see is stated only as an incompleteness
export type ThingSeen = "seen" | "gone" | "withheld" | "untold";`);
n("thingsSeen",null,"F2; what `wholeRestriction` answers since settles it without a limit kept beside each reference",`/** Takes the handle, the call's context and the ids of things that a project's work names, of any kind the shared record
 *  holds, and answers how each stands to the call, in the order given. Every read, count, flag, item and refusal that
 *  names such a thing, in the three packages of a project's, asks it, so that no two of them answer otherwise.
 *
 *  What is held is asked of its owner (\`heldAndVisible\` of \`kernel/record\`). Of a bundle held no longer the record still
 *  says to whom it was limited, in a team's copy put back too (\`wholeRestriction\`), and whether a purge cleared it. A
 *  passage is seen as its document is. It waits for nothing. */
// canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
// canon:arfayn — Purging one record item leaves its observations, withheld from every member
export declare const thingsSeen: (
  stances: ProjectStances,
  ctx: CallContext,
  things: readonly Id<string>[],
) => readonly ThingSeen[];`);
n("openToAll",null,"ORDER.md, contract first; F2",`/** Takes the handle and a thing the record holds, and answers whether every member may see it, so that what names it may
 *  be told outside the project and the team: \`false\` for one limited to projects now, or as it went; for one a purge
 *  cleared; and for one of which that can't be told, as a row, of which its documents are asked in its place. It asks no
 *  caller. */
// canon:98qhc1 — Opened to the team, a hidden project's thinking is not public, and a source the case withholds stays withheld whichever option is chosen
// canon:72kdx3 — A member who receives material in confidence may limit the material itself to named projects, and may open it to the team later
export declare const openToAll: (stances: ProjectStances, thing: Id<string>) => boolean;`);
n("tellsOfSource",null,"projects-build §6, \"Across the line\"",`/** Takes the handle, a project, an act of its own or a thing the record holds, and the withheld materials of a case being
 *  composed, by digest, none for any other read, and answers whether the act's words, or the thing, would tell of a
 *  source: as the reader of \`registerOpened\` answers, and \`true\` where there is none or it can't be read. Whoever shows
 *  something of a project to a caller the gate lets in as \`opened\` asks it, and of nobody else. */
// canon:98qhc1 — Opened to the team, a hidden project's thinking is not public, and a source the case withholds stays withheld whichever option is chosen
export declare const tellsOfSource: (
  stances: ProjectStances,
  project: Id<string>,
  what: ActId | Id<string>,
  composing: readonly Sha256Hex[],
) => boolean;`);
E.registerOpened={why:"what it opens in each of the three pieces, and that it opens no act",doc:[
 ["Once it answers `team` or `public` of a project, every op here that looks admits any member's session to that project, but for `projectSkeleton`, `ifTheyLeave` and a milestone's reminders; it admits nobody to an act.","Once it answers `team` or `public` of a project, the gate lets any member's session read it (`opened`), and nobody act in it. It opens here the bar and the stances with their record; in `slice/project-journal` the selection, the milestones, the reports and what members recalled and shared; and in `slice/projects` all that looks. It opens neither `projectSkeleton`, `ifTheyLeave`, a milestone's reminders nor a member's own words that were checked, that member's among them who has left; no draft of a case; and nothing that a package beneath keeps of the project, such as a step taken in it."],
 ["is then withheld from whoever takes no part in the project, and said to be","is then withheld from whoever it let in, and said to be"]]};
E.ActId={why:"how one expunging finds the package that keeps an act's words (§3)",doc:[["and is named by it.","and is named by it. The three packages of a project's know from it which of them keeps those words, and it tells nobody anything."]]};
// ---- bar
E.TooMany={why:"what the refusal tells",doc:[["or the same thing twice.","or the same thing twice; a fact names the `bound`, or the items what is twice there."]]};
// ---- stances
E.ConclusionEntry={why:"C1: the claim is read where it is held",doc:[["its claim, word for word, `null` once expunged;","its claim, word for word, read at each reading from `slice/citing`, which holds it (`versionStanding`), and `null` once it was expunged there;"]]};
E.LookAgain={why:"C2 (ntmdza55t): the stamp of what was shown; a flag set by a replay after an expunging; the package that finds causes",doc:[
 ["each cause that `slice/understanding` finds on the version it stands on;","each cause that `slice/reevaluation` finds on the version it stands on (`causesOn`);"],
 ["so that a flag tells of nothing the caller may not see;","so that a flag tells of nothing the caller may not see, and one that a replay set for a source the stance never cited is told as `flagged` alone;"],
 ["a cause they may not see being no cause here.","a cause they may not see being no cause here; and the stamp of all this, which the member gives back as they look again."]],
 codeRep:[["  readonly withheld: boolean;\n","  readonly withheld: boolean;\n  readonly stamp: LookStamp;\n"]]};
n("LookStamp",null,"C2: an act that settles causes says which it was shown",`/** What a member was shown to look at again, opaque: the causes of one \`LookAgain\`, by their names. It tells nothing of a
 *  cause that was withheld. */
export type LookStamp = Branded<string, "LookStamp">;`);
E.standOn={why:"a version with a hunch as evidence is nothing to stand on (w8, `VersionStanding.unmarkedHunch`)",doc:[["It writes nothing on the question.","It writes nothing on the question. A version that has as evidence what the question now holds as a hunch is refused, `hunch_uncleared`."]],codeRep:[["  | VersionNotAccepted\n  | TextMalformed,","  | VersionNotAccepted\n  | HunchUncleared\n  | TextMalformed,"]]};
E.conclude={why:"C4: `limited`; C2: `seen`; the codes acceptOwnVersion adds",doc:[
 ["a comment or `null`, and the last act on the stance they saw;","a comment or `null`, whether something limited that the version cites is cited knowingly, the stamp of what they were shown to look at again (`LookAgain`), or `null` where they were shown nothing, and the last act on the stance they saw;"],
 ["A version the member wrote themselves is accepted by the same act.","A version the member wrote themselves is accepted by the same act (`acceptOwnVersion` of `slice/citing`, whose refusals are passed on as they are)."],
 ["and is how a project judges anew under another lens.","and is how a project judges anew under another lens. It settles the causes they were shown, and any other stays to be looked at."],
 ["or other project's conclusion.","or other project's conclusion. A version that has as evidence what is now held as a hunch is refused."]],
 codeRep:[["  readonly comment: Wording | null;\n    readonly was: string;","  readonly comment: Wording | null;\n    readonly limited: boolean;\n    readonly seen: string | null;\n    readonly was: string;"],["  | LegUncitable\n","  | LegUncitable\n  | HunchUncleared\n  | QuestionOver\n"]]};
E.lookedAgain={why:"C2 (ntmdza55t)",doc:[
 ["what the member found on looking again, and the last act on the stance they saw;","what the member found on looking again, the stamp of what they were shown (`LookAgain`), and the last act on the stance they saw;"],
 ["closing every cause this project's stance has until it moves again, and the record's flag on the stance.","closing every cause they were shown until it moves again. Where one that they would be shown now is not among those, it is refused, `moved`, and nothing is closed; one withheld from them is neither, and stays for whoever sees it. The record's flag on the stance is cleared with it."],
 ["the team's (`slice/understanding`)","the team's (`slice/reevaluation`)"]],
 codeRep:[["readonly note: Wording; readonly was: string }","readonly note: Wording; readonly seen: string; readonly was: string }"]]};
E.ProjectReading={why:"C10 (nw6w06rjn): a statement that counts for nothing is said; letters are the same for every reader",doc:[
 ["and its lens applied;","and its lens applied, which counts everything it rests on, whoever reads it;"],
 ["the statements applied;","the statements applied that count; those that count for nothing, since the version read has no such leg (`idle`);"]],
 codeRep:[["  readonly applied: readonly AppliedInProject[];\n","  readonly applied: readonly AppliedInProject[];\n  readonly idle: readonly AppliedInProject[];\n"]]};
E.applyInProject={why:"until when a statement counts",doc:[["It may lower a letter","It counts as the table above says. It may lower a letter"]]};
// ---- told
n("PROJECT_STANCES_ITEMS","PROJECTS_ITEMS","divided",`/** The kinds of item this package puts before members, for the composition root to bind to the catalog. Each is told only
 *  to members who have joined the project, in their own queue. It is worked out under its reader's own sight when it is
 *  answered: that it is there, its code, its instances and its dates are what that reader's own \`readStance\` says. So one
 *  that rests on what a reader may not see is not there for them, and nothing tells them that it is for a colleague.
 *
 *  *A conclusion to look at again,* a Noticed item, one for each stance with every cause as an instance, to all who have
 *  joined, the member who concluded first. Its doors are \`lookedAgain\`, \`conclude\` and \`withdrawConclusion\`. The project
 *  cannot set it aside; each member may mute it. Whoever has the question's own notice from \`slice/reevaluation\` has
 *  this beside it, since one judges the evidence and the other the project's conclusion. Once the project is closed it
 *  is told only of a stance that a published case rests on, and while that can't be told (\`lifeOf\`) of none. */
// canon:z5zsfd — When something a finding rests on changes, the system says which findings are affected, and changes nothing
// canon:yhdy2t — One check across many instances is one item with many instances
// canon:rj5yxh — Civicsmith sends no email
// canon:dn2z24 — Which Noticed items cannot be set aside, and what they offer instead
// canon:m3nb22 — A count is a disclosure
export declare const PROJECT_STANCES_ITEMS: readonly [stanceMoved: ItemKind<StanceMovedCode>];`);
E.NothingThere={why:"C14: a repeat passes over what is gone",doc:[["An act named wrote no words that are still held in this project; the items name each.","An act named wrote no words in this project that the caller may have removed. A fact names each `act`."]]};
// ---- life
n("LifeReader",null,"ORDER.md, contract first: the slot",`/** Answers whether a project is open; \`closed\`, however it came to be; or \`null\` where that can't be read. It asks no
 *  caller and applies no sight, and waits for nothing. */
// canon:tg3dnr — A project's states
export type LifeReader = (project: Id<string>) => "open" | "closed" | null;`);
n("registerLife",null,"ORDER.md, contract first: the slot",`/** Takes the hold of \`slice/projects\` and its reader, and registers it; there is one. Until it is, and wherever it answers
 *  \`null\`, nobody is told anything that a closed project isn't told, here and in \`slice/project-journal\`; no act and no
 *  read is refused or changed for it. */
// canon:tg3dnr — A project's states
export declare const registerLife: (joining: StancesForProjects, reader: LifeReader) => Outcome<true, SlotFilled>;`);
n("lifeOf",null,"the journal reads the slot here",`/** Takes the handle and a project, and returns what that reader answers, \`null\` while there is none: for
 *  \`slice/project-journal\`, whose items end as those here do. Internal: whoever asks shows it to nobody. */
export declare const lifeOf: (stances: ProjectStances, project: Id<string>) => "open" | "closed" | null;`);
// ---- for the two above
n("StanceNow",null,"F4: where the project stands on a question",`/** Where a project stands on one question it drew on, from its stance as it stands: the last act; its state; the version
 *  it stands on, by name and digest, or \`null\`; its conclusion that stands, with the act that made it, or \`null\`; and
 *  since when the project draws on it, without a break. */
// canon:sbm7k6 — A project's record of conclusions and withdrawals is append-only, and the latest entry is its stance
export type StanceNow = {
  readonly stance: StanceId;
  readonly question: QuestionId;
  readonly act: ActId;
  readonly state: StanceState;
  readonly stands: { readonly version: string; readonly digest: Sha256Hex } | null;
  readonly concluded: { readonly act: ActId; readonly by: Actor; readonly at: Instant } | null;
  readonly since: Instant;
};`);
n("stancesNow",null,"F4; the drawing's `stanceNow`, for one, some or all",`/** Takes the handle, a project and questions, or \`null\` for every one it ever drew on, and returns where it stands on each,
 *  in the order drawn; one it never drew on is left out. It is for \`slice/project-journal\` and \`slice/projects\`: what a
 *  milestone waits for, the stage, the counts of a page. Internal: it applies no sight, so whoever tells of one has asked
 *  the gate of the project and \`thingsSeen\` of the question. */
// canon:gqpn6w — Concluding is per project, and one project's act never moves another's stance
export declare const stancesNow: (
  stances: ProjectStances,
  project: Id<string>,
  questions: readonly Id<string>[] | null,
) => readonly StanceNow[];`);
n("readingOf",null,"F6: how the project reads a question",`/** Takes the handle, the call's context, a project the caller may read and a question, drawn on or not, and returns it as
 *  the project reads it: on the version it stands on, or on the live basis where it stands on none; or refuses. It is for
 *  what a project's condition asks of the evidence on a question. */
// canon:3ez2qf — A shared question is read under the team's statements; each project applies its own lens to its own reading, and owes that reading's bias debt
// canon:xndp3h — Strength is derived, never stated
export declare const readingOf: (
  stances: ProjectStances,
  ctx: CallContext,
  project: Id<string>,
  question: Id<string>,
) => Promise<Outcome<ProjectReading, NotForYou | QuestionUnknown>>;`);
// ---- joining
n("FlagStands",null,"one shape for a flag in three packages",`/** What stands under a flag the record set: each thing that moved, how and when, of what the caller may see; the last
 *  instant among those shown; and whether it has another cause, which is withheld from the caller (\`thingsSeen\`). */
// canon:cqpe2q — A cascade flags every direct dependent
// canon:tnxf4b — The removal of cited material is never silent
export type FlagStands = {
  readonly moved: readonly {
    readonly source: Id<string>;
    readonly cause: CascadeEvent["cause"];
    readonly at: Instant;
  }[];
  readonly last: Instant;
  readonly withheld: boolean;
};`);
E.CauseWithheld={why:"names the package of `flagsOn`",doc:[["as `flagsOn` said: a member who may see them all clears it.","as `flagsOn` of `slice/projects` said: a member who may see them all clears it."]]};
n("stanceFlags",null,"this package's own flags, for flagsOn",`/** Takes the hold, the call's context, a project the caller may read, a position (or \`null\`) and a limit, and returns the
 *  flags on what this package keeps: on each stance that does not stand concluded, one that does being
 *  \`LookAgain\`'s. One of whose causes the caller may see none is left out, and \`withheld\` says so. */
// canon:tnxf4b — The removal of cited material is never silent
export declare const stanceFlags: (
  joining: StancesForProjects,
  ctx: CallContext,
  project: Id<string>,
  after: string | null,
  limit: number,
) => {
  readonly flags: readonly (FlagStands & { readonly on: StanceId })[];
  readonly next: string | null;
  readonly withheld: boolean;
};`);
n("lookAtStanceFlag",null,"this package's own flags, for lookedAtFlag",`/** Takes the hold, the context of a member's own act, a project, one of those flags, what they found and the last instant
 *  they were shown, and records it, as \`lookedAtFlag\` of \`slice/projects\` promises of this package's. It clears no other
 *  package's flag. The record's own note is a fixed sentence and never the member's words, which are kept here, where
 *  they can be expunged. */
// canon:a7tmjt — The flag is cleared only by a recorded re-evaluation
export declare const lookAtStanceFlag: (
  joining: StancesForProjects,
  ctx: CallContext,
  project: Id<string>,
  on: StanceId,
  note: Wording,
  seen: string,
) => Outcome<
  { readonly cleared: true },
  | NotForYou
  | NotASession
  | CapabilityMissing
  | NotFlaggedHere
  | StanceConcluded
  | CauseWithheld
  | Moved
  | TextMalformed,
  OffendingItems
>;`);
n("KeptWords",null,"one shape for a text kept in three packages",`/** One text a member wrote in a project: on what; the words, with the act that wrote them; by whom and when; and whether
 *  it still stands, or was replaced, taken back or withdrawn since. */
export type KeptWords<On extends string> = {
  readonly on: On;
  readonly written: Written;
  readonly by: Actor;
  readonly at: Instant;
  readonly stands: boolean;
};`);
n("stanceWords","wordsKept","this package's own part of wordsKept",`/** Takes the hold, the call's context, a project the caller may read, a position (or \`null\`) and a limit, and returns
 *  every text members wrote in what this package keeps, those replaced among them, newest first. A text on a question
 *  that is withheld from the caller is left out, and \`withheld\` says so. */
// canon:5sa174 — History is append-only; purge and expunging are its only sanctioned removals
export declare const stanceWords: (
  joining: StancesForProjects,
  ctx: CallContext,
  project: Id<string>,
  after: string | null,
  limit: number,
) => {
  readonly words: readonly KeptWords<"bar" | "stance" | "conclusion" | "flag">[];
  readonly next: string | null;
  readonly withheld: boolean;
};`);
n("WordsNamed",null,"`arfayn`: words that a purge withholds from everybody can still be expunged",`/** Which words are to be expunged: those that acts wrote; or those that are withheld from every member since something
 *  they are on was purged, by that thing's id. */
// canon:arfayn — Purging one record item leaves its observations, withheld from every member
export type WordsNamed = { readonly acts: readonly string[] } | { readonly purged: string };`);
n("WordsAsked",null,"C14: every hold is asked before anything goes",`/** Which words asked for one of the three packages of a project's has, by the acts that wrote them: those it holds, and
 *  those it held until they were expunged. An act named and in neither is another package's, or names nothing. */
export type WordsAsked = { readonly held: readonly ActId[]; readonly gone: readonly ActId[] };`);
n("askStanceWords",null,"C14: the first half of expunging",`/** Takes the hold, the context of a member's own act, a project, which words and a ground, and answers which of
 *  them this package holds, or held, having asked the litigation hold of each bundle that has them; or refuses.
 *  It removes nothing. \`slice/projects\` asks this of each package before any removes a word. */
// canon:5qbxm3 — A litigation hold stops an expunging for confidentiality; one for the other three grounds proceeds, with the hold recorded on it
export declare const askStanceWords: (
  joining: StancesForProjects,
  ctx: CallContext,
  project: Id<string>,
  words: WordsNamed,
  ground: ExpungeGround,
) => Promise<Outcome<WordsAsked, HoldInPlace | HoldUnknown, OffendingItems>>;`);
n("expungeStanceWords","expungeFromProject","C14: the second half, and the package's own part",`/** Takes the same with why, and the acts answered as held, and removes their words, one bundle after another in every version, asking the hold again of
 *  each in the turn that removes, and leaving a tombstone with what it answered; or stops at the first bundle under a
 *  hold that has come since, what went before it being gone. An act whose words are gone is passed over. The act of
 *  expunging is recorded in each bundle it reached, with its reason. */
// canon:2tmbhk — Expunging reaches history and its manifest, leaving a tombstone
// canon:d5kpaf — An expunging leaves a tombstone, never the content
export declare const expungeStanceWords: (
  joining: StancesForProjects,
  ctx: CallContext,
  project: Id<string>,
  acts: readonly ActId[],
  ground: ExpungeGround,
  reason: string,
) => Promise<Outcome<true, HoldInPlace | HoldUnknown, OffendingItems>>;`);
n("stancesEmpty",null,"for startFrom",`/** Takes the hold and a project, and answers whether nothing was ever written in what this package keeps of it. */
export declare const stancesEmpty: (joining: StancesForProjects, project: Id<string>) => boolean;`);
n("stancesChangedSince",null,"for changedSinceClosed",`/** Takes the hold, a project and an instant, and answers whether an act was done here after it. */
export declare const stancesChangedSince: (joining: StancesForProjects, project: Id<string>, since: Instant) => boolean;`);
n("NotBrought",null,"what startFrom's answer says",`/** What was not brought from one project into another: \`withheld\`, something the caller may not see; \`keptThere\`,
 *  something that only those who joined the other project could see. */
// canon:8q1yq0 — A fork does not disclose the original
export type NotBrought = { readonly withheld: boolean; readonly keptThere: boolean };`);
n("bringStances",null,"this package's part of startFrom",`/** Takes the hold, the context of an owner's own act, a project, another they have joined, and why, and brings from the
 *  second into the first its bar and the questions it draws on, each with the version it stands on, all as the caller's
 *  own acts and for their reason; and answers what was not brought. It is a part of \`startFrom\` of
 *  \`slice/projects\`, which says what is brought and what isn't.
 *
 *  The bar and each stance are written one after another. Given again it passes over a bar that anybody declared or
 *  withdrew since, and a question already drawn on or left since, so it goes on where it
 *  stopped and writes over nothing. A version that is accepted no longer, or has as evidence what is now a hunch, is not
 *  stood on: the question is brought without it. */
// canon:gqpn6w — Concluding is per project, and one project's act never moves another's stance
// canon:8q1yq0 — A fork does not disclose the original
export declare const bringStances: (
  joining: StancesForProjects,
  ctx: CallContext,
  project: Id<string>,
  from: Id<string>,
  reason: string,
) => Promise<Outcome<NotBrought, NotForYou | NotAnOwner | NotASession, OffendingItems>>;`);
// ---- below
E.importReader={why:"names the package and what waits for it",doc:[["what `slice/import` asks of a project (`registerProjects`):","what `slice/import-lens` asks of a project (`registerProjects`), until when no imported finding can be paired:"]]};
E.findingsUnderLens={why:"who sees one",doc:[["re-making the one before.","re-making the one before, in the order they were made. A caller sees one whom the gate lets read the project and who may see the question."]]};
// ---- above
E.stancesTaken={why:"C10 (nw6w06rjn); it may name questions its caller can't see",doc:[["reads what lies beneath a finding as the project does.","reads what lies beneath a finding as the project does. One it left is not among them. It names questions whether or not the call may see them, since the reading counts them all: it is given to that reading, and shown to nobody."],["`slice/inquiry`'s `chainOf`","`slice/question-reading`'s `chainOf`"]]};
E.thinkingOf={why:"what it holds of the three packages",doc:[["nothing that a source or a limit keeps back, and in its place that something is.","nothing that a source or a limit keeps back (`tellsOfSource`, `openToAll`), and in its place that something is. It is all of a project's thinking that is ever public: neither its objective, its selection, its bar nor its milestones are in it."]]};
E.ProjectPosition={why:"each of the three has its own feed",doc:[["what was done here.","what was done here, in this package alone."]]};
E.ProjectChanged={why:"divided: what the other two do is in their own feeds",codeRep:[[`    | "objective_stated"
    | "condition_set"
    | "bar_declared"`,`    | "bar_declared"`],[`    | "selection_changed"
    | "milestone_changed"
    | "account_kept"
    | "account_withdrawn"
`,""],[`    | "watched"
    | "closed"
    | "reopened"
`,""]]};
E.projectChangedAfter={why:"where the rest is",doc:[["what was done in it since, in order:","what was done here in it since, in order:"],["rest on a stance or a bar.","rest on a stance or a bar. What was done with its selection, milestones and accounts, and with its objective and its life, `journalChangedAfter` of `slice/project-journal` and `workChangedAfter` of `slice/projects` give."]]};
E.projectsExpungedUnderHold={why:"`over`, as standing-acts has it; each piece has its own",doc:[["returns the expungings there that went on","returns the expungings of words kept here in it that went on"],["tells the hold's placer and the administrators.","tells the hold's placer and the administrators. `over` is what the hold was asked of, by which its placers are found: the project."]],codeRep:[["    readonly position: ProjectPosition;\n    readonly ground","    readonly position: ProjectPosition;\n    readonly over: Id<string>;\n    readonly ground"]]};
const sec=(name,...items)=>({name,items});
export const priv=["ActRefused","OwnerRefused"];
export const sections=[
 sec("binding","PROJECT_STANCES_PACKAGE","PROJECT_STANCES_READINGS","PROJECT_BAR_ID","STANCE_ID","StanceId","PROJECT_STANCES_TYPES","ProjectStances","StancesForProjects","DemandKindReader","DefaultBarReader","ProjectStancesStart","RegistrationRefused","ProjectStancesConsumer","startProjectStances","projectStancesRebuild","PROJECTS_PAGE_MAX","ProjectsPage","PositionMalformed"),
 sec("who may read a project, and who may act in it","NotForYou","ActRefused","OwnerRefused","ProjectGate","gate","SlotFilled","OpenedTo","OpenedReader","registerOpened","tellsOfSource","ThingSeen","thingsSeen","openToAll"),
 sec("shared by the acts","TextMalformed","TEXT_MAX","DayMalformed","ReasonMissing","ActId","WordsGone","Written","Wording","Moved","ThingUnknown","TooMany"),
 sec("the bar","*the bar"),
 sec("a project and its questions","*a project and its questions","LookStamp<LookAgain"),
 sec("what members are told","StanceMovedCode","PROJECT_STANCES_ITEMS"),
 sec("whether the project is open","LifeReader","registerLife","lifeOf"),
 sec("for `slice/project-journal` and `slice/projects`","StanceNow","stancesNow","readingOf","NothingThere","DemandKindUnlisted"),
 sec("one act and one page of three packages, for `slice/projects` alone","FlagStands","NotFlaggedHere","CauseWithheld","stanceFlags","lookAtStanceFlag","KeptWords","stanceWords","WordsNamed","WordsAsked","askStanceWords","expungeStanceWords","stancesEmpty","stancesChangedSince","NotBrought","bringStances"),
 sec("for the packages below","importReader","findingsUnderLens"),
 sec("for the packages above","stanceOf","stancesTaken","barOf","ThinkingOpened","thinkingOf","ProjectPosition","ProjectChanged","projectChangedAfter","projectsExpungedUnderHold"),
];
