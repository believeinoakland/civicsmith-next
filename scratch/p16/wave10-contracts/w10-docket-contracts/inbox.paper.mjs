export const pkg="slice/docket-inbox"; export const file="slice-docket-inbox.ts"; export const source="docket";
export const head=`
The contract of \`slice/docket-inbox\`: what waits before anything is filed on a published case. Here people outside the team send their responses to a case, and here is kept what the assistant takes to be one, each until a member acts on it. Nothing here is on the docket, public or the team's, and nothing here is evidence.

What is sent lies in \`intake/inbox\`, as items of the two kinds this package owns; who claimed what, and why an owner set a claim aside, are kept here, and so are suggestions. A filing is \`slice/docket\`'s, beneath this package: each act here that makes one has it judged there (\`foreseeFiling\`) and made there (\`fileFor\`), in the transaction in which this package keeps its own part, and writes nothing of a filing itself. What an owner signs is \`slice/docket-signing\`'s, of which this package knows nothing.

It lives in the meaning scope. What was sent to a docket is seen by every member, in the inbox; a suggestion by whoever may see its document, and one made in a run over a hidden project by who sees that project alone.

Rule: what becomes of what somebody sent. An item's state is \`intake/inbox\`'s, and what it was filed as is asked of \`slice/docket\` (\`filingOfItem\`); this package holds neither.

| It stands | By | Who may | Who is told |
|---|---|---|---|
| it waits | \`sendToDocket\` | anyone, within the bounds | its sender, by the receipt; the case's owners, by a To-do (\`DOCKET_ITEMS\`) |
| it waits, and its file is a document already | \`fileSubmission\`, refused or stopped before it had filed | whoever may file it | the same To-do stays; the same call goes on, and brings no second document |
| filed | \`fileSubmission\` | any member who holds contribute, one that claims standing as a response of the subject's or a holder's; an owner alone, such a one as anything else | nobody here: how it stands from then on is \`slice/docket\`'s |
| set aside | \`setClaimAside\`, for one that claims standing | an owner | nobody |
| discarded, and returned for some days | \`discardItems\` and \`returnItem\` of \`intake/inbox\`, for one that claims none | as there | nobody |
| expunged | \`expungeItem\` of \`intake/inbox\` | as there | nobody |

Its sender is told of none of these: they look at the docket. **Withdrawn while it waits** is no state of its own. Whoever says that they take back what they sent as the subject, or as a holder, before it is filed, has it filed all the same, by any member, who then records who gave it and that they withdrew it (\`recordGiver\` and \`recordWithdrawal\` of \`intake/sources\`): the docket owes the entry that says so, and never lists the response. Of one that claims no standing the docket says nothing: a member files it or discards it.

Rule: what a refusal tells. Beyond its code each says what it concerns, and nothing that the caller may not see: the item, the document, the suggestion and the filing by their ids; and as facts (\`RefusalFact\` of \`kernel/ops\`) which field of what was given is wrong (\`field\`), a text's length and its bound where it is too long (\`size\`, \`bound\`), and which bound was reached. What a package beneath told of its own refusal is passed on whole.
`;
export const sections=[
 ["binding",["DOCKET_INBOX_PACKAGE","DOCKET_INBOX_READINGS","DocketInbox","DocketInboxStart","RegistrationRefused","startDocketInbox"]],
 ["what somebody outside sends",["SenderClaims","SUBMISSION_BOUNDS","SUBMISSION_BYTES_MAX","SenderTold","docketDoor","sendToDocket","SubmissionUnknown","SubmissionStanding","fileSubmission","NoClaimMade","ClaimSetAsideFor","setClaimAside"]],
 ["what the assistant may suggest",["ResponseSuggestion","RESPONSE_WORK","askForResponses","suggestResponse","openSuggestedResponses","SuggestionUnknown","SuggestionOther","takeUpResponse","setResponseAside"]],
 ["what members are told",["SubmissionWaitsCode","DOCKET_ITEMS"]],
 ["removing what may not be held",["DocketInboxPlace","expungeFromDocketInbox"]],
 ["for the packages above",["DocketInboxPosition","docketInboxExpungedUnderHold"]],
];
export const gone={};
export const edits={
 SenderClaims:[["are an owner's alone (`OwnerDecides`)","are an owner's alone (`OwnerDecides` of `slice/docket`)"]],
 SenderTold:[["What a sender is told before they send, each a fact of how a docket works:\n- `listed_whole`:","What a sender is told before they send, each a fact of how a docket works. The first of them, `ResponseTold`, `slice/docket` holds and tells members too: that a response of the subject's is listed; that, taken back before then, it is still said to have been withdrawn, and when; and that, once listed, it stays. The others:\n- `listed_whole`:"],["- `subject_is_listed`: a response from the subject, or from someone given the subject's rights, is listed;\n",""],['  | "subject_is_listed"\n',''],['export type SenderTold =\n','export type SenderTold =\n  | ResponseTold\n']],
 docketDoor:[["who the newest one names, as `subjectsOf` says;","who the newest one names, as `subjectsOf` of `slice/docket` says;"]],
 sendToDocket:[],
 SubmissionStanding:[["The item was filed, set aside, discarded or expunged already.","The item was filed, set aside, discarded or expunged already, or is filed on a document the caller may not see, or its file stayed behind when the team's copy was put back."]],
 ClaimSetAsideFor:[["or the same was sent and filed before.","or the same was sent and filed before. That its sender took it back is no such reason (rule: what becomes of what somebody sent)."]],
 suggestResponse:[["By which arrival a response came is asked as a member takes it up, so one whose sender withdrew stands in the way of no suggestion (`FiledAlready`).","It is judged as far as it can be before a member states anything (`judgeOutline` of `slice/docket`); by which arrival a response came is asked as a member takes it up, so one whose sender withdrew stands in the way of no suggestion."]],
 SuggestionOther:[],
 takeUpResponse:[["and files it as `fileToDocket` does, found by the assistant.","and files it, found by the assistant, in the commit in which the suggestion is taken up. It is judged by `foreseeFiling` of `slice/docket` before, and made by its `fileFor`. A member who takes up a response for somebody is told what its sender should have been told, by `subjectsOf` there."],["  | StatedRefused\n  | ArrivalUnclear\n  | ArrivalUnknown\n  | FiledAlready,","  | NotFiled,"]],
 DOCKET_ITEMS:[["The kind of item the docket puts before members","The kind of item this package puts before members"],["It leaves by `fileToDocket`, `setClaimAside` or the inbox's `discardItems`.","It leaves by `fileSubmission`, `setClaimAside` or the inbox's `discardItems`."]],
};
export const news={
DOCKET_INBOX_PACKAGE:`/** What this package declares to the store and to ops: its name, the meaning scope, its tables and its dependencies. It has no id kind of its own. Claims set aside are only added to and are exported, in a team's copy of either kind; the session that delivered an act travels for administrators only; suggestions no member has decided on never travel. None of its tables is a source's: what a sender gave lies in \`intake/inbox\`, whose tables leave as it says. */
// canon:x5344y — x
// canon:j69h1r — x
export declare const DOCKET_INBOX_PACKAGE: PackageDeclaration<MeaningScope>;`,
DOCKET_INBOX_READINGS:`/** What the package's rows name, for an export: documents, cases and inbox items by their ids, and no file of its own. */
// canon:j69h1r — x
export declare const DOCKET_INBOX_READINGS: OwnerReadings;`,
DocketInbox:`/** The handle of this package, given by the composition root to the packages above. */
export type DocketInbox = Branded<object, "DocketInbox">;`,
DocketInboxStart:`/** What the package is given at startup: its store handle; its holds on ops, the scheduler, work, bound with \`RESPONSE_WORK\`, and items, bound with \`DOCKET_ITEMS\`; the handles of the inbox, of capture and withholding, by which it knows a document held and one expunged, of the published editions, and of the docket; authority's readers of who holds contribute, who owns a project and whether one is hidden; the kinds of lawful demand; the clock; and randomness. */
// canon:kr2j97 — x
export type DocketInboxStart = {
  readonly store: PackageStore;
  readonly ops: PackageOps;
  readonly scheduler: SchedulerHold;
  readonly work: WorkHold;
  readonly items: ItemHold;
  readonly inbox: Inbox;
  readonly capturing: Capturing;
  readonly withholding: WithholdingActs;
  readonly publication: Publication;
  readonly docket: Docket;
  readonly contribute: ContributeReader;
  readonly owners: ProjectReader;
  readonly hidden: HiddenReader;
  readonly demandKinds: DemandKindReader;
  readonly clock: Clock;
  readonly randomness: Randomness;
};`,
startDocketInbox:`/** Takes what the package is given; binds its two kinds of inbox item; registers its producer of items and its consumer, and with the docket what is called as a filing is expunged (\`registerFilingExpunged\`), which gives up the suggestion that filing was taken up from; provides every op below; and returns the handle, or refuses. Called once by the composition root, at startup, after \`slice/docket\` has started.

**Inbox kinds.** \`docket_response\` is what someone sends who says they are the subject, or hold the subject's rights, and \`docket_submission\` what anyone else sends. Both are seen by every member, and the \`seen\` of both says so of a member who is away too, whose part of a team's copy is made, as in a session of theirs. A member may discard the second there (\`discardItems\` of \`intake/inbox\`), and never the first, since each response of the subject's has to be listed: it ends by \`fileSubmission\`, which files it as theirs for any member and as anything else for an owner alone, or by \`setClaimAside\`, an owner's act.

**Who may call.** Every look admits a member's session, and those that say so the assistant; every authored op admits a session of a member who holds contribute, or, where it says so, of an owner of the case's project alone, and never an administrator in an owner's place. \`docketDoor\` and \`sendToDocket\` admit a caller with no credential, and nothing else here does.

**Consumer.** \`docket-expunged\` expunges what was suggested of a document that \`intake/withholding\` expunged, taken up or not, on the same ground and by the same member; one that a litigation hold stops it tries again. What a filing states stays the members' to expunge (\`expungeFromDocket\` of \`slice/docket\`). It takes a bounded batch a firing, keeps its own position, does its work before it marks it done, may run twice or be stopped at any instant, and wants no wake with nothing to do. */
// canon:9e8382 — x
// canon:25dvvb — x
// canon:2tmbhk — x
// canon:p5p0rd — x
// canon:18rb1g — x
// canon:6vd4ys — x
// canon:sdgnch — x
export declare const startDocketInbox: (
  start: DocketInboxStart,
) => Outcome<
  DocketInbox,
  RegistrationRefused | OpNotOwned | OpNameTaken | DryRunMismatch | StandingCheckMismatch,
  { readonly package?: string; readonly packageCode?: string }
>;`,
RegistrationRefused:`/** A registration with another package was refused; the detail names the package and carries its code. */
export type RegistrationRefused = "registration_refused";`,
fileSubmission:`/** Takes an item somebody sent to the docket, how the member states and weighs its file, and what the filing states; and files it, answering the filing. What can be judged without a document is judged first (\`judgeOutline\` of \`slice/docket\`). Then the item's file becomes a document, as received, from an unnamed sender known by the item, the name they gave kept as their own words; then it is judged whole (\`foreseeFiling\`), and filed (\`fileFor\`), by the arrival by which it came, about which nothing is asked; and last the item is marked as recorded in the inbox. Where that was stopped between any two, the same call again goes on. An item already filed is answered as it was; one whose filing was taken back is filed again from its document (\`fileToDocket\` of \`slice/docket\`).

What is stated is of the case and the edition the item was sent about. One whose sender claims standing is filed by any member as a response from the subject or a holder; as anything else by an owner alone, the reason saying why the claim is not taken. One whose sender claims none, and that is refused as \`filed_already\`, is marked as recorded too, since its document is made by then and nobody could discard it: stated otherwise, as from somebody else, it is still filed, by \`fileToDocket\`. Who gave it is the member's to say, as of any upload (\`recordGiver\` of \`intake/sources\`); until they do, the filing says that a withdrawal couldn't be seen (\`senderUntold\`). Admitted to any member who holds contribute, whether or not they have joined the case's project. Rung: reasoned. */
// canon:9e8382 — x
// canon:8p0q9n — x
// canon:x05w58 — x
// canon:8ja28f — x
// canon:rmtktn — x
export declare const fileSubmission: Op<
  {
    readonly item: string;
    readonly stated: AsData<Pick<FileStated, "evidence" | "letter" | "weighing">>;
    readonly states: AsData<FilingStated>;
  },
  Filed,
  | ArgumentsMalformed
  | NotASession
  | CapabilityMissing
  | SubmissionUnknown
  | SubmissionStanding
  | SubmissionOther
  | OwnerDecides
  | NotFiled
  | Exclude<FileItemCode, ItemUnknown | ItemStanding | FileNotWaiting>,
  "authored"
>;`,
DocketInboxPlace:`/** Something held here that may be expunged: a suggestion, with the summary the assistant drafted and why it was set aside; or why a claim was set aside (\`setClaimAside\`), by its inbox item. What was sent is \`intake/inbox\`'s to expunge, and what a filing states \`slice/docket\`'s. */
// canon:9vk4q9 — x
export type DocketInboxPlace =
  { readonly at: "suggestion"; readonly suggestion: string } | { readonly at: "claim"; readonly item: string };`,
expungeFromDocketInbox:`/** Takes what is to go, the ground and why, and removes it for good, leaving that it was done, on what ground, why, by whom and when; the reason stays, so it repeats nothing of what goes. A claim stays set aside, and a suggestion as it stood. A suggestion that was taken up goes with the words of its filing (\`expungeFromDocket\` of \`slice/docket\`), and by itself here. Under a litigation hold the confidential ground waits, and the other three go on. Admitted to a session of a member who holds contribute and may see what is named. It asks for the member's password. Rung: terminal, and never undone. */
// canon:9vk4q9 — x
// canon:etn4a5 — x
// canon:2tmbhk — x
// canon:d5kpaf — x
// canon:5qbxm3 — x
export declare const expungeFromDocketInbox: Op<
  {
    readonly places: readonly DocketInboxPlace[];
    readonly ground: AsData<ExpungeGround>;
    readonly reason: string;
  },
  { readonly at: Instant },
  | ArgumentsMalformed
  | NotASession
  | CapabilityMissing
  | NothingThere
  | GroundIncomplete
  | DemandKindUnlisted
  | HoldInPlace
  | HoldUnknown
  | TextMalformed,
  "authored"
>;`,
DocketInboxPosition:`/** A position in the feed of what was expunged here under a litigation hold. Positions only increase. */
export type DocketInboxPosition = Branded<number, "DocketInboxPosition">;`,
docketInboxExpungedUnderHold:`/** Takes the handle, a position to read after (\`null\` for the start) and a limit, and returns what was expunged here while a litigation hold covered it or could not be asked, in order, for the package that keeps the holds: the suggestion, or the item whose claim was set aside; the case's project; what the hold was asked of (\`over\`), by which its placers are found, \`null\` for the whole store; the ground, by whom and when. A suggestion that went with its filing is told by \`docketExpungedUnderHold\` of \`slice/docket\` alone. Internal: it applies no sight. */
// canon:5qbxm3 — x
export declare const docketInboxExpungedUnderHold: (
  docketInbox: DocketInbox,
  after: DocketInboxPosition | null,
  limit: number,
) => {
  readonly expunged: readonly {
    readonly position: DocketInboxPosition;
    readonly what: { readonly suggestion: WorkProposalId } | { readonly claim: InboxId };
    readonly project: Id<string>;
    readonly over: Id<string> | null;
    readonly ground: ExpungeGround["ground"];
    readonly by: Actor;
    readonly at: Instant;
    readonly hold: "in_place" | "unknown";
  }[];
  readonly next: DocketInboxPosition | null;
};`,
};

export const cites={ SenderTold:{add:["qvby4n"]}, docketDoor:{add:["qvby4n"]}, expungeFromDocketInbox:{add:["21ce86"]}, ClaimSetAsideFor:{add:["39yen6"]} };
