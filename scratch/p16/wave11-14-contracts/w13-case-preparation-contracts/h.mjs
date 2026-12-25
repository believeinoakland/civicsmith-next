import {WITHHELD,DOOR,REFUSAL} from "./shared.mjs";
export const file="slice-case-preparation";
export const head=`// The contract of \`slice/case-preparation\`: a case checked and held, ready to be signed. An owner is shown what their draft's case would be and everything that stands against it; where all of it passes and they say so, the case is recorded: its text and what it rests on, checked and held, unsigned, for as long as the project chooses. Here is told where each prepared case stands, and here the package that signs finds its text, its files and the last look.
//
// It keeps each prepared case and nothing of what goes into one. A case is composed and judged by \`slice/case-checks\`, and what of a document, a source or a member it may tell is \`slice/case-evidence\`'s. Whether a prepared case still stands as it was checked is asked down through the two in one turn, at every read, and never answered from what was kept. Nothing here signs, publishes or makes anything public: the ceremony is \`slice/case-signing\`'s. It lives in a project's scope, so every act and read names the project, and the handle holds none.
//
// A prepared case is working material: a draft, a prepared case and a check are told to those of their project alone. One person outside it may be told that some project is making a case, and never which: a member whose method note it would carry.
//
${DOOR}
//
${REFUSAL} What stands against a case is told by \`checkCase\` and to the package that signs (\`RecheckDetail\`), never in the facts of a refusal.
//
// Rule: where a prepared case stands. The first row that fits is the answer, worked out at each read; it waits for nothing.
//
//   | Reads | When | Leaves it by |
//   |---|---|---|
//   | \`published\` | an edition with this text's digest is in the published record, whether or not it was closed here, and whatever voided it | nothing: the edition's own life is \`slice/publication\`'s |
//   | \`void\` | a void is written here, or \`whatMoved\` of \`slice/case-checks\` finds a cause | nothing; a cause found later is added |
//   | \`undetermined\` | something could not be read, or moved with a bearing on the case that is not worked out yet (\`CaseMoved.untold\`) | the next read; or its preparer's (\`readPrepared\`, \`recheck\`) |
//   | \`held\` | otherwise, with no limit of time | any of the above |
//
// Rule: the text. It is kept while the case is held or undetermined. From the instant it is neither, or something it quotes was expunged, no read gives it, and the consumer clears it for good. Under a litigation hold on the project or the case it is kept until the hold is released, and still no read gives it, but what an expunging removes that goes on under a hold goes (\`registerPreparationHolds\`). It leaves with no export.`;
export const comments={
"a case prepared, checked and held":`// Preparing, in order: the case is composed and judged; nothing is wanted and \`over\` is as it was shown; its ids are drawn and kept with the draft in a commit of their own; the owner's word on their ties is recorded under the prepared case's id (\`attestTies\` of \`substrate/organisations\`), so that it is of this edition and of no other; the case is composed once more, now with both; and in one transaction it is judged again without waiting (\`judgeCaseNow\` of \`slice/case-checks\`), the draft is named for the edition (\`nameDraft\` of \`slice/case-drafts\`), the case prepared before for it is replaced, and this one is recorded. Whatever moves before that transaction refuses it (\`check_moved\`); whatever moves after voids the case. One stopped before it leaves the ids and the attestation, which the same owner's next preparation of that draft takes up, and nothing else.
//
// Of two owners who prepare over one \`over\`, or one act sent twice, the second is refused and the first case stays held. Of an end to the hold and the case being published, whichever commits first stands, and the other is refused.`,
"for the package that signs":`// Each of these is given to the owner who prepared the case and to no other, in their own session. Nothing here is promised for a case set to publish at a later time, when nobody is signed in: what is told of a source, of a conflict or of an archive is told to a member's own session alone.`,
};
export const sections=[
{name:"starting",items:["CASE_PREPARATION_PACKAGE","CASE_PREPARATION_READINGS","PREPARATION_ID","PreparationId","Preparing","CasePreparationStart","RegistrationRefused","startCasePreparation","casePreparationRebuild","PreparationHoldsRegistered","registerPreparationHolds","preparationHoldReleased"]},
{name:"checking a draft",items:["CheckedOver","CaseChecked","checkCase"]},
{name:"a case prepared, checked and held",items:["CaseNotReady","CheckMoved","TiesUnattested","PreparedByAnother","VoidCause","HeldState","PreparedShown","prepareCase","PreparationUnknown","preparedCases","readPrepared","NotHeld","endHold"]},
{name:"removing what may not be held",items:["expungeFromPreparation","PreparationPosition","preparationsExpungedUnderHold"]},
{name:"for the package that signs",items:["PreparedCase","preparedFor","RecheckDetail","recheck","lastLook","FileNotOwed","readOwedFile","preparedWasPublished"]},
{name:"for the packages that rest on a held case",items:["*for the packages that rest on a held case","preparationsResting","preparationsWorkedAfter"]},
{name:"for the package that keeps litigation holds",items:["preparedCaseSeen"]},
{name:"what others are told",items:["CheckVoidCode","NoteTravelsCode","CASE_PREPARATION_ITEMS"]},
];
export const priv=[];
export const E={
CASE_PREPARATION_PACKAGE:{why:"divided: the levels, covers and acknowledgments are the other pieces'; what pins hold",
 docAll:"What this package declares to the store and to ops: its name, a project's scope, its tables, its id kind and its dependencies. The checks that were made, with what each pinned, when and why each ended, and the ids drawn for a draft are exported. The text of a case not signed never is, nor how far what moved was dealt with. None of its tables is a source's: a pin names none (`CasePins` of `slice/case-checks`)."},
CasePreparationStart:{why:"of today's list what this piece calls, with the two handles beneath",
 docAll:"What this package is given at startup: its store handle, which names no project yet; its holds on ops, by which it also calls `attestTies` of `substrate/organisations`, the scheduler and items, bound with `CASE_PREPARATION_ITEMS`; the handles of `slice/case-evidence`, `slice/case-checks`, the drafts, their copies and the published record; authority's readers; the kinds of lawful demand; the clock and the randomness.",
 canonDel:["tk2hrm"],
 codeAll:`export type CasePreparationStart = {
  readonly store: ProjectScopes;
  readonly ops: PackageOps;
  readonly scheduler: SchedulerHold;
  readonly items: ItemHold;
  readonly evidencing: Evidencing;
  readonly checking: Checking;
  readonly caseDrafts: CaseDrafts;
  readonly copies: ReviewCopies;
  readonly publication: Publication;
  readonly contribute: ContributeReader;
  readonly position: PositionReader;
  readonly activeMember: ActiveMemberReader;
  readonly everyProject: EveryProjectReader;
  readonly demandKinds: DemandKindReader;
  readonly clock: Clock;
  readonly randomness: Randomness;
};`},
startCasePreparation:{why:"the slots are `slice/case-checks`'; the consumer asks of a litigation hold (C8) and tells what outcomes are owed",
 docAll:"Takes what this package is given; registers its producer of items and its one consumer; provides every op below; and returns the handle, or refuses. Called once by the composition root, at startup, after `startCaseChecks`.\n\nThe consumer, `prepared-cases`, goes over the prepared cases that are neither void nor published, records for good that one is void and why, and clears the text of every case that no read may give any more (rule: the text). It asks `whatMoved` of `slice/case-checks` from how far each case was dealt with, and moves that mark only after the case is dealt with; one whose bearing isn't worked out keeps its mark. It closes a case whose edition is published and was not closed (`preparedWasPublished`), and has the outcomes told that are still to be (`tellOutcomes`). In the turn in which it clears a text it asks whether a litigation hold stands. It takes a bounded batch a firing, and wants no wake while nothing has moved, but once a day for what no feed tells (`now` of `MoveTold`) while any case is held. Whether a case stands is judged at every read too, so none waits for it.",
 canonDel:["g13t55","ar00xf"],canonAdd:["6v3f9w"]},
CaseChecked:{why:"its faults come first from the document, as `CaseJudged` says once",docAll:"A case checked: which edition of which case it would be; how it was judged, whole, as `CaseJudged` of `slice/case-checks` says; and the prepared case of the same edition that a new one would replace. Nothing is cut short: what one case may hold bounds it.",
 codeAll:`export type CaseChecked = CaseJudged & {
  readonly over: CheckedOver;
  readonly stands: DraftStands;
  readonly replaces: PreparationId | null;
};`},
checkCase:{why:"which package judges",doc:[["runs every check a publication makes, and answers all of it.","runs every check a publication makes (`judgeCase` of `slice/case-checks`), what the published record would refuse and any court order among them, and answers all of it."]]},
VoidCause:{why:"divided: `replaced` and `ended` are this package's, and `put_back` with them (C7); what moved is `MovedCause` of `slice/case-checks`",
 docAll:"Why a check is void: what moved, as `slice/case-checks` tells it (`MovedCause`); or what was done with the prepared case itself.",
 canonDel:["v61dms","19f91f"],
 codeAll:`export type VoidCause =
  | MovedCause
  /** A later preparation of the same edition took its place; or its draft, as it was named when the case was prepared,
   *  is not the one now named for the edition. */
  // canon:cs1yvh — A draft is bound to its case only by the publisher's named act
  | "replaced"
  /** An owner ended it. */
  | "ended"
  /** The team's copy was put back since: its text is gone, and what changed can't be told. */
  // canon:8ghvb1 — Undetermined is a first-class answer
  | "put_back";`},
HeldState:{why:"C3 (`n6h98r47s`): a change whose bearing isn't worked out is said, and never told as held",
 doc:[["or `undetermined`, where something it rests on could not be read, which is never `held`.","or `undetermined`, where something it rests on could not be read, or something moved whose bearing on it isn't worked out yet, which is never `held`: only a session of whoever prepared it can work that out, as they open the case (`readPrepared`) or sign it (`recheck`)."],["Void is for good:","So nothing is told as held that signing would refuse. Void is for good:"]]},
PreparedShown:{why:"none"},
prepareCase:{why:"as what an owner attests, and what a stop leaves",doc:[["a tie it attested is taken up by the next.","what they attested is taken up by their next. Another owner's word is another attestation."]]},
readPrepared:{why:"which package judges; C3: what settles a change whose bearing isn't worked out",doc:[["by the same functions as `checkCase`,","by the same function as `checkCase` (`judgeCase` of `slice/case-checks`),"],["so a source it withholds is withheld here too.","so a source it withholds is withheld here too. Where its preparer reads it and everything holds, it is noted that whatever had moved by then has no bearing on the case, so that it reads held again; that is no act of theirs."]]},
NotHeld:{why:"C12 (b): an owner can end a hold that reads undetermined",docAll:"The check does not stand: it is void, or the edition is published. To the package that signs it is also the answer where that can't be told, and the detail says which; `endHold` takes one that can't be told."},
endHold:{why:"C12 (b), C8; which way two acts that meet go",doc:[["and its text is cleared.","and its text is cleared, or under a litigation hold kept and given to nobody. One that reads undetermined can be ended too."]]},
expungeFromPreparation:{why:"divided: this piece's own words, why a hold was ended; it asks for the password (items 462, 463, 539)",
 docAll:"Takes a project, the prepared cases of which the reason their hold was ended for is to go, the ground and why, and removes it for good, leaving that it was done, on what ground, by whom and when; and answers how many it dealt with. The text of a prepared case is no place of its own: it goes when what it quotes does (`expungeFromEvidence` of `slice/case-evidence`, `expungeFromChecks` of `slice/case-checks`, and the expunging of a document, a question or a draft's words where each is kept), or by `endHold`. A published edition does not change. Under a litigation hold the confidential ground waits, and the other three go on. Admitted to a session of an owner. Rung: terminal; it asks for the password, and can never be undone.",
 canonAdd:["0ww3af"],codeRep:[["readonly places: readonly ExpungedPlace[];","readonly preparations: readonly string[];"]]},
preparationsExpungedUnderHold:{why:"with whose hold it was (`over`), as `slice/standing-acts` has it",
 doc:[["for the package that keeps the holds.","for the package that keeps the holds, which alone can tell the hold's placer and the administrators: on what ground, by whom and when, and what the hold was asked of (`over`: the project, whose hold covers every case of it), by which its placers are found; and never what went."]],
 codeRep:[["    readonly position: PreparationPosition;","    readonly position: PreparationPosition;\n    readonly over: Id<string>;"]]},
preparedFor:{why:"C6 (`ncq1cdkmv`): nothing is promised without its signer signed in",doc:[["the context of an owner's session or of a look made for them while they are away,","the context of an owner's session,"]]},
RecheckDetail:{why:"none"},
recheck:{why:"C6 (`ncq1cdkmv`): the sentence on a case set to publish later goes, with its citation; C3: what it settles; the same functions",
 doc:[["in their session or for them while they are away, and a","in their session, and a"],["The same functions judge as in `checkCase`.","The same function judges as in `checkCase` (`judgeCase` of `slice/case-checks`)."],["It writes nothing. A case set to publish later is judged by this at that time.","It writes nothing but the note that `readPrepared` makes too."]],canonDel:["rab5ae"]},
lastLook:{why:"C2: a court order and a deletion are asked last too; the chain of calls",
 doc:[["and whether its check is held.","whether a court order or a deletion now stands against anything it brings, and whether its check is held. It is one chain of calls: here, `judgeCaseNow` of `slice/case-checks`, and `evidenceStill` of `slice/case-evidence`, each answering from the record at that instant."]],canonAdd:["7g44pt"]},
readOwedFile:{why:"C12 (a): the refusals of a context as `recheck` takes it; which package gives the bytes",
 doc:[["with its own text (`slice/content`'s `coveredText`),","with its own text (`coveredText` of `slice/renditions`),"]],
 codeRep:[["PreparationUnknown | NotHeld | FileNotOwed","PreparationUnknown | NotAnOwner | PreparedByAnother | NotHeld | FileNotOwed"]]},
preparedWasPublished:{why:"C12 (c); the closing is one transaction over the three packages",
 doc:[["and the outcomes it states wait for no edition any more (`DeterminationsForCases`).","and the outcomes it states wait for no edition any more. It is one transaction, in which `slice/case-evidence` (`creditsPublished`) and `slice/case-checks` (`caseWasPublished`) write their own; `slice/determinations` is told right after (`tellOutcomes`). An edition not published, or one of another text than this case's, is refused as unknown."]]},
heldStateOf:{why:"none"},
preparedCaseSeen:{why:"C8 (`n1ns85q53`): what being held by its id comes to",doc:[["A case not yet published can then be held by its id.","A case not yet published can then be held by its id, and its text is then kept (rule: the text)."]]},
CASE_PREPARATION_ITEMS:{why:"divided: the kind that asks a member how they would be named is `CASE_EVIDENCE_ITEMS` of `slice/case-evidence`",
 docAll:"The kinds of item this package puts before members, for the composition root to bind to the catalog.\n\nA Status for a check that came to be void other than by an owner's own act, to the project's owners, seen by who has joined. It leaves by itself once the edition is prepared again or published. A held case raises nothing: it is a state and no fault.\n\nA Status for the member who wrote a method note that a prepared case would publish word for word, raised when the case is prepared, so before it can be signed. One who has not joined the project is told that a case some project has not published would carry the note, and nothing else, as `askForCredits` of `slice/case-evidence` tells an author. It leaves by itself once the case is published; for a member who has joined, also once no case would carry the note.",
 canonDel:["9xr2xx","0rc6yv","7e02jj"],
 codeAll:`export declare const CASE_PREPARATION_ITEMS: readonly [ItemKind<CheckVoidCode>, ItemKind<NoteTravelsCode>];`},
};
for(const k of ["PreparedShown","RecheckDetail","heldStateOf"])delete E[k];
export const N={
casePreparationRebuild:{why:"C7: a held case can't be held any more once a copy was put back",text:`/** Takes the handle, and returns what is done over these tables once a team's copy is put back: every case that was held is void (\`put_back\`), unless its edition is published, since its text never left and what moved meanwhile can't be told; the feeds go on past the last position given; and new secrets are drawn. A determination that rested on one reads undetermined until it is prepared again and a member looks. The composition root registers it with the package that puts a copy back. */
// canon:4v8k5m — x
// canon:8ghvb1 — x
export declare const casePreparationRebuild: (preparing: Preparing) => OwnerRebuild;`},
PreparationHoldsRegistered:{why:"C8",text:`/** A reader of holds is already registered. */
export type PreparationHoldsRegistered = "preparation_holds_registered";`},
registerPreparationHolds:{why:"C8 (`n1ns85q53`): the text of a case under a litigation hold isn't cleared",text:`/** Takes the handle and the reader of holds, and registers it; there is one, \`slice/litigation-holds\`'. By it the text of a case that is void or ended is kept while a hold stands on its project or on the case. Where it cannot tell, and until it is registered, a hold is taken to stand: a text kept needlessly can still go, and one cleared is lost. What prompted a hold, and the notices about it, are not kept here. */
// canon:6v3f9w — x
// canon:zvg7vw — x
export declare const registerPreparationHolds: (
  preparing: Preparing,
  holds: DraftHolds,
) => Outcome<true, PreparationHoldsRegistered>;`},
preparationHoldReleased:{why:"C8: else nothing would wake the consumer once a hold ends",text:`/** Takes the handle and a project, once a litigation hold on it or on a case of it was released, in any call and again if that was stopped, and clears for good every text kept there that no hold covers any more. Nothing is to be told when a hold is placed. */
// canon:6v3f9w — x
export declare const preparationHoldReleased: (preparing: Preparing, project: Id<string>) => void;`},
preparationsResting:{why:"C12 (f): a prepared case rests on a document before it can be limited, as a draft does",text:`/** Takes the handle and returns the reader of which prepared cases rest on a document, for the composition root to give \`registerRestingReader\` of \`intake/withholding\`: those of other projects than the ones named that are held, or can't be told, and state it. It judges no sight, and that package names to the member only what they see. */
// canon:72kdx3 — x
export declare const preparationsResting: (preparing: Preparing) => RestingReader;`},
preparationsWorkedAfter:{why:"C11: the weeks of preparing, in the form of `draftsWorkedAfter`",text:`/** Takes the handle, a project, a position to read after (\`null\` for the start) and a limit, and returns which of the project's prepared cases a member worked on since, in order: by preparing one, ending its hold or expunging from it. It is for whoever counts the weeks in which a project's members worked, as \`draftsWorkedAfter\` of \`slice/case-drafts\` is, and says nothing of who did or what; what members did to make a case ready, \`evidenceMovedAfter\` of \`slice/case-evidence\` and \`acknowledgedAfter\` of \`slice/case-checks\` tell. Internal: it applies no sight. */
export declare const preparationsWorkedAfter: (
  preparing: Preparing,
  project: Id<string>,
  after: PreparationPosition | null,
  limit: number,
) => {
  readonly worked: readonly {
    readonly position: PreparationPosition;
    readonly preparation: PreparationId;
    readonly at: Instant;
  }[];
  readonly next: PreparationPosition | null;
};`},
};
