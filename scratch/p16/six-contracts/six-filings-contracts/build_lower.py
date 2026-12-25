from lib import *
src=open(S+'source.ts').read(); I={n:t for n,t,_ in parse(src)}
N={}
def new(name,raw): N[name]=make(raw)
def ed(name,**k): N[name]=edit(I[name],**k)
def same(*ns):
    for n in ns: N[n]=I[n]
# ---- binding
ed('FILINGS_PACKAGE',subs=[('Texts, approvals, templates and packets are exported, each of a project marked with it; proposals not taken up never are.','Texts with their cites and marks, approvals with their files, signatures, templates and reviews leave with a copy of either kind, each of a project marked with it; proposals, the positions of its feed and the secret behind `TextSeen` never do. No table says who gave the team something, so none is a source\'s. A purge of a text or a template clears what belongs to it.')])
same('FILINGS_READINGS','TEXT_ID','TextId','TEMPLATE_ID','TemplateId','FILINGS_TYPES')
ed('FILINGS_TEAM_TEXTS',subs=[(' A packet is read on its page alone.','')])
same('Filings')
new('FilingsStart','''= What filings is given at startup: its store handle; its holds on ops, the record, work, bound with `FILINGS_WORK`, and items, bound with `FILINGS_ITEMS`; the handles it reads by; the active profiles read as one; authority's readers of who may contribute, of a member's own matter and of a project's stake; the reader of a member's cover, by which one may be credited; the kinds of lawful demand; the team's jurisdiction, in whose zone a day is read; the context of the scheduler's own calls, which sees every project, for what is so and is shown to nobody; the clock and the randomness.
@kr2j97
export type FilingsStart = {
  readonly store: PackageStore;
  readonly ops: PackageOps;
  readonly record: RecordHold;
  readonly work: WorkHold;
  readonly items: ItemHold;
  readonly actions: Actions;
  readonly dates: ActionDates;
  readonly holds: LitigationHolds;
  readonly determinations: Determinations;
  readonly stances: ProjectStances;
  readonly inquiries: Inquiries;
  readonly reading: QuestionReading;
  readonly publication: Publication;
  readonly importing: Importing;
  readonly publicRead: PublicRead;
  readonly capturing: Capturing;
  readonly texts: TextKeeping;
  readonly contents: Contents;
  readonly norms: Norms;
  readonly time: Time;
  readonly entities: Entities;
  readonly organisations: Organisations;
  readonly profiles: JurisdictionReader;
  readonly contribute: ContributeReader;
  readonly ownMatter: OwnMatterReader;
  readonly stake: StakeReader;
  readonly cover: CoverReader;
  readonly demandKinds: DemandKindReader;
  readonly jurisdiction: () => Jurisdiction;
  readonly whole: () => CallContext;
  readonly clock: Clock;
  readonly randomness: Randomness;
};''')
new('startFilings','''= Takes what filings is given; registers with the record its types, its citing of what each text rests on, so that whatever moves that flags it, and the project each names as the reader of its focus; registers its producer of items; fills `registerWordsCopied` of `slice/action` and `registerPublisherWordsCopied` of `slice/import`, by which words expunged in an action, or a publisher's, go first from every file and every blank here that carries them, on the same member's act, the hold on each text being asked before anything of it goes; provides every op below; and returns the handle, or refuses. Called once by the composition root, at startup. It registers nothing with the scheduler. ¶ A text's bundle has an edge only to what every reader of the text may see; anything else it cites is a row here, of which the record tells nobody. ¶ Every op that looks admits a member's session and the assistant, but for `holdNotice` and `checkOwnWords`, which admit a session alone. Every authored op admits a member's session (rule: who sees a text, and who may act on it); one on a template asks contribute alone.
@6yerxn rdgm2h 9vk4q9
export declare const startFilings: (
  start: FilingsStart,
) => Outcome<
  Filings,
  RegistrationRefused | OpNotOwned | OpNameTaken | DryRunMismatch | StandingCheckMismatch,
  { readonly package?: string; readonly packageCode?: string }
>;''')
new('filingsRebuild','''= Takes the handle, and returns what filings does over its own tables once a team's copy is put back: its feed goes on past the last position given, and what a blank or an exhibit was read from is indexed again. Every text, approval, signature, template and review is as it was. What was proposed is gone, but for the reason a resolved mark keeps; and each page is read once more before an act, since `TextSeen` begins anew.
@j69h1r
export declare const filingsRebuild: (filings: Filings) => OwnerRebuild;''')
same('FILINGS_PAGE_MAX','FilingsPage')
new('FILINGS_MAX','''= The most a text or a template holds, in bytes of UTF-8; and the most of each: cites of one sentence, those kept unseen not counted, and joint signatories. A reason, a note or a review is held to `ACTION_TEXT_MAX`.
export declare const FILINGS_MAX: { readonly words: 65_536; readonly cites: 20; readonly signatories: 20 };''')
same('FilingsActId')
new('Written','''= Something a member wrote: the act that wrote it; the words, or `null` with why they are gone, expunged, or kept from a call that a published case alone let in, since they would tell of a source; and the draft's mark.
@98qhc1
export type Written = {
  readonly act: FilingsActId;
  readonly words: string | null;
  readonly gone: Exclude<WordsGone, "withdrawn"> | null;
  readonly drafted: DraftMark | null;
};''')
same('ActRefused')
new('WordsRemoved','''= The version's words were expunged: it is approved, and put in use, no more. A new version is written.
@9vk4q9
export type WordsRemoved = "words_removed";''')
# ---- templates
ed('TemplateUse',subs=[('section.','section (`slice/counsel-packets`).')])
same('BlankName','TemplateOrigin','TemplateSource')
d,c,b=split_item(I['TemplateVersion'])
N['TemplateVersion']='\n'.join([doc("One version of a template as it is read: the template, by the id of a team's or the name a profile gives a starter one; the version; its words, `null` once expunged; its notes; whether it is offered, which one expunged never is; who wrote it, for one that no person wrote a `named` Civicsmith, as its profile says, and what it was made from; every other member who had a hand in it, or person the profile names; its reviews; when it was written, `null` for a starter one whose profile doesn't say; for a starter one what its profile states of it, its sources and who approved it, `null` where nobody has; and `needsReview`, whether it carries the label that it needs competent review before filing (rule: the label)."),c.rstrip('\n'),b])
new('TemplateReview','''= A review of one version: the act that recorded it, `null` for one its profile holds; by whom, a member, or a professional outside the team, by name, organization and the credential they state, which nobody here checked; whether they made it as a lawyer; what they found; what they looked at, and whether that is the whole version; their words; and who recorded it, and when. Once its act is expunged a professional's `named` reads `null`, with all they wrote, and what the review found stays. It is shown, and is a condition of nothing; a lawyer's bears on the label (rule: the label).
@mnvwe4 xcm3zz etn4a5
export type TemplateReview = {
  readonly act: FilingsActId | null;
  readonly by:
    | Actor
    | { readonly named: string | null; readonly of: string | null; readonly credential: string | null };
  readonly asLawyer: boolean;
  readonly found: "no_concerns" | "concerns" | "changes_asked" | "comment";
  readonly looked: Written | string;
  readonly whole: boolean;
  readonly says: Written | string | null;
  readonly recordedBy: Actor | null;
  readonly at: string;
};''')
new('TemplateListed','''= A template as it is listed: its id or name; whose it is; its title, `null` once the act that gave it was expunged; the kind of action it is for; what it is for; the purpose of the texts it is offered for, `null` for a briefing; the profiles it was written for, `null` for any place; when and why it was retired, or `null`; its latest version in use, `null` for none; and whether that version carries the label that it needs competent review before filing.
@14xb01 s8rx2c
export type TemplateListed = {
  readonly template: string;
  readonly origin: TemplateOrigin;
  readonly title: string | null;
  readonly kind: ActionKind;
  readonly use: TemplateUse;
  readonly purpose: TextPurpose["for"] | null;
  readonly profiles: readonly string[] | null;
  readonly retired: { readonly by: Actor; readonly at: Instant; readonly why: Written } | null;
  readonly latest: number | null;
  readonly needsReview: boolean;
};''')
same('TemplateUnknown')
ed('BlankUnknown',subs=[('the detail names the first','facts name each (`blank`)')])
same('CounselOnly','CourtPetition','TitleTaken','TemplateRetired','TemplateStarter')
ed('writeTemplate',subs=[('what it is for and the profiles it is written for or `null`;','what it is for, the purpose of the texts it is to be offered for, or `null` to keep that of what it was made from, `action` where that is nothing, and the profiles it is written for or `null`;'),('which carries the label of what needs a lawyer\'s review (`TemplateVersion`)','which carries the label (rule: the label)')],
   code=[('          readonly use: TemplateUse;\n','          readonly use: TemplateUse;\n          readonly purpose: TextPurpose["for"] | null;\n')])
ed('useTemplate',code=[('| TemplateRetired,','| TemplateRetired | WordsRemoved,')])
ed('retireTemplate',subs=[('Rung: terminal.','It asks for no password, since nothing is lost. Rung: terminal.')])
ed('reviewTemplate',subs=[(" Of a version that carries the label, a starter one or a team's made from one, a lawyer's of the whole that found no concerns takes it off that version, in this team alone."," A lawyer's may take the label off, in this team alone (rule: the label).")])
ed('templates',cites=[])
ed('readTemplate',subs=[('the latest first.','the latest first; a starter one with the version its profile has now.')])
# ---- given
same('TextPurpose')
ed('TextNotice',subs=[('that a packet for counsel can be made too','that a packet for counsel can be made too (`slice/counsel-packets`)')])
ed('Exhibit',subs=[('No action is refused for it.','No action is refused for it. A text\'s are the pieces that the findings and determinations it cites, and those its action rests on, name themselves, each once; of another team\'s finding none, since what that rests on is theirs to show.'),('its capture grade; whether another party\'s copy bears it out;',"its capture grade; whether another party's copy bears it out, as its document is co-attested (`gradeOf` of `intake/capture`);")])
same('VenueStandard')
new('BlankFilled','''= A blank as the record fills it: its value and what that was read from; or why it has none: nothing is recorded; it can't be told; something is withheld from the caller; not every reader of the text may see it; what filled it was expunged; or a member fills it (rule: how a blank is filled). A value is never invented, and `from` names nothing that the call may not see.
@0c0fxw 3c0nw4
export type BlankFilled = { readonly name: BlankName } & (
  | { readonly value: string; readonly from: readonly Id<string>[] | "member" | "profile" | "team" }
  | {
      readonly value: null;
      readonly why: "not_recorded" | "undetermined" | "withheld" | "not_for_all" | "expunged" | "yours_to_fill";
    }
);''')
same('AccountPoint')
ed('beforePreparing',subs=[('the official responsible in the office addressed, `null` where the record names none; what is shown once; and every code by which preparing one would be refused.','the official responsible in the office addressed, `null` where the record names none; what is shown once; whether anything of this is withheld from the call; and every code by which preparing one would be refused, by the very judge that refuses it.'),
 ('A starter template that its profile gives for the purpose `account` or `chance_to_fix` is offered for a text of that purpose alone, and any other for one that is the action\'s own.','A template is offered for texts of its own purpose alone: a starter one for `account` or `chance_to_fix` where its profile gives it for that, and else for `action`.')],
 code=[('    readonly notices: readonly TextNotice[];\n','    readonly notices: readonly TextNotice[];\n    readonly withheld: boolean;\n')])
# ---- sentences
ed('TextCiteAsked',subs=[("or an entry of the team's own dated correspondence.","an entry of the team's own dated correspondence; or, given back as it was read, what a sentence cites that the member may not see (`TextCite`).")],
 code=[('{ readonly entry: string };','{ readonly entry: string } | { readonly withheld: number };')])
new('TextCite','''= The same as it is read. `withheld` stands once for all that a sentence cites and the call may not see, however many: the place of that sentence, from zero, in the version read. Given back with a sentence of the next version it keeps them there as they were, unseen; not given back, they are dropped.
@343836
export type TextCite =
  | { readonly finding: RestsOn }
  | { readonly determination: DeterminationId }
  | { readonly entry: EntryId }
  | { readonly withheld: number };''')
same('StatedAs','ResolutionAsked')
ed('SentenceMark',subs=[('named by its words exactly as the text has them','named by its words exactly as the text has them once its blanks are filled, or as its template has them, which is taken as of the filled one')])
ed('SentenceUnknown',subs=[('A mark names a sentence the text does not have, or two name the same one.','A mark names a sentence the text does not have, two name the same one, or one gives back a withheld cite that the version read does not have there.')])
same('PointedOut')
new('SentenceShown','''= One sentence as it is read: its words; how it is stated and what it rests on; what the record does not bear out in it, or contradicts, by the check a case's account is held to, `null` where it cites something withheld, since it can't then be checked for this reader; what is pointed out; how that was resolved, and whether that covers every reason there is now (rule: how a sentence stands).
@33kt9c wh5t51
export type SentenceShown = {
  readonly words: string;
  readonly as: StatedAs;
  readonly cites: readonly TextCite[];
  readonly faults: readonly Pick<SentenceFault, "code" | "said">[] | null;
  readonly pointed: readonly PointedOut[];
  readonly resolved: ({ readonly stands: Written } | { readonly claimsBreach: true }) & {
    readonly covers: boolean;
  } | null;
};''')
# ---- preparing
same('ActionOver','RiskUnstated')
ed('CounselDrafts',subs=[('a packet is made instead','a packet is made instead (`slice/counsel-packets`)')])
ed('TemplateNotOffered',subs=[('The template is for another kind of action, is a briefing,','The template is for another kind of action or another purpose, is a briefing,')])
same('LanguageMalformed','NothingToDocument','PrepareRefused')
ed('TextAsked',subs=[('the dated entry of the action by which an answer is asked for','the date of the action (`clockOf` of `slice/action-dates`) by which an answer is asked for')])
same('TextStatedRefused','prepareText','TextUnknown')
new('TextSeen','''= How a text read when a member looked at it: the version read, which no act takes once there is a later one, every sentence pointed out with why, and everything it rests on (rule: what moved), as far as they may see it; opaque, and given back with an act that revises or approves it.
@343836
export type TextSeen = Branded<string, "TextSeen">;''')
new('TextMoved','''= Since the member read it another version was written, a sentence was pointed out, or something the text rests on moved (rule: what moved), as far as they may see it. Nothing is written: they read it again.
@343836
export type TextMoved = "text_moved";''')
ed('TextSent',subs=[('The text was recorded as sent.','The text was recorded as sent, and that entry stands.')])
same('reviseText')
ed('FaceLine',subs=[('as a code and what it is about: for a filing','as a code and what it is about: the stake that its action declares in the matter, where it declares one, beside what the stamp says of the project\'s; for a filing'),
 ('everything the action discloses of what it rests on;','everything the action discloses of what it rests on, and what each finding cited here discloses (rule: what a text rests on);')],
 code=[('readonly what: Disclosure','readonly what: FaceDisclosure'),('export type FaceLine =\n','export type FaceLine =\n  | { readonly line: "stake"; readonly says: ActionWords }\n')],cites='xn8hzq a99j6g 00ss3p 1qqb0q 0zcpjb bwetvc'.split())
same('OutgoingFile')
new('FaceDisclosure','''= What a text or a packet discloses of what it rests on: as its action does (`Disclosure` of `slice/action-dates`); and of another team's finding whose it is, by its case, edition and what shows it to be theirs, when this team accepted it, and that team's identity and stake as last read. `work` is as it was last read, `null` where nothing of it is held any more. Of what this team's members wrote it carries an override's reason alone: why they accepted the finding, and what they found missing, stay inside.
@mdja54 tytt9b hy2tqr
export type FaceDisclosure =
  | Exclude<Disclosure, { readonly discloses: "another_team" }>
  | {
      readonly discloses: "another_team";
      readonly finding: AsData<ImportedFindingRef>;
      readonly work:
        | (Pick<AsData<AcceptedWorkFacts>, "team" | "case" | "edition" | "shown" | "says"> & {
            readonly acceptedAt: Instant;
          })
        | null;
    };''')
new('Approval','''= A member's approval of one version: who, when, how they are credited; what they approved; `text`, the canonical JSON of exactly that, stored and never made again; the stamp over its bytes, with the team's identity and its stakes as they stood; the fingerprint of the words alone, the same in every copy that has the same words; whether a later one of the same member took its place; and when and why it was taken back, or `null`. `file` and `text` are `null` where they are `gone`: `expunged`, by this act, the version's or that of words the file prints; or `withheld`, whole, from a call that may not see all they hold. Whoever makes the page puts `text` in the file too, so that the stamp can be checked.
@vfprv3 s51j82 rhyyaf 7etyts etn4a5
export type Approval = {
  readonly approval: FilingsActId;
  readonly version: number;
  readonly by: Actor;
  readonly at: Instant;
  readonly file: OutgoingFile | null;
  readonly text: string | null;
  readonly gone: "expunged" | "withheld" | null;
  readonly stamp: InBandStamp;
  readonly fingerprint: Sha256Hex;
  readonly replaced: boolean;
  readonly takenBack: { readonly at: Instant; readonly why: Written } | null;
};''')
ed('Signatory',subs=[('how that is held;','how that is held, by a document, `null` where the call may not see it, or by a member\'s account;')],code=[('readonly held: HeldAs;','readonly held: { readonly document: InformationId | null } | { readonly account: Written };')])
new('TextListed','''= A text as it is listed: its id, action and project; whether it goes to a venue, as a filing does, or is any other communication, by whether the kind of its action has a venue; what it is for; its latest version, by whom and when; who has an approval of that version standing; and, while it is sent (rule: how a text stands), which version went and the entry that records it, else `null`.
@extqfz 5azazj
export type TextListed = {
  readonly text: TextId;
  readonly action: ActionId;
  readonly project: Id<string> | null;
  readonly is: "filing" | "communication";
  readonly purpose: TextPurpose;
  readonly version: number;
  readonly by: Actor;
  readonly at: Instant;
  readonly approvedBy: readonly Actor[];
  readonly sent: { readonly version: number; readonly entry: EntryId } | null;
};''')
ed('TextShown',dropc=['mnvwe4','bwetvc'],subs=[('what a list shows; its words;','what a list shows, its version, by whom, when and the approvals being those of the version read, and which is the latest; its words;'),('its blanks still open;','its blanks, open and filled;'),
 ('with whether a later one is in use or it was retired since,','with whether a later one is in use, or its profile holds that one no longer, or it was retired since,'),
 ('the approvals and signatories; whether something the action rests on, that the call may see, moved since the version was written, of anything else `withheld` alone being said; whether anything is withheld;','the approvals and signatories; for one sent, whether the document sent holds the words approved, letters, digits and marks alone compared: `true` where its own text has them, else `undetermined`, as of a scan, a venue\'s form, a text not read yet or words since expunged; whether something it rests on moved since the version was written (rule: what moved); whether anything is withheld;')],
 code=[('  readonly basisMoved: boolean;','  readonly latest: number;\n  readonly asApproved: true | "undetermined" | null;\n  readonly basisMoved: boolean;')])
N['readOutgoing']=I['readText'].replace('readText','readOutgoing')
same('texts')
# ---- approving
ed('SentenceContradictedHeld',subs=[('the detail gives each','facts give each (`sentence`)')])
ed('SentenceUnresolved',subs=[('is not resolved; the detail gives each.','is not resolved, or not for a reason that came since; facts give each (`sentence`).')])
same('BreachNotClaimed')
ed('BlankOpen',subs=[('the detail names each','facts name each (`blank`)')])
ed('AnswerDayMissing',subs=[('names no day by which an answer is asked for.','names no day by which an answer is asked for, or one that is no pending date of the action any more.')])
new('TextWithheld','''= Something of the text, or of what it rests on, is withheld from the caller, so it can't be checked for them, nor say all that it must. Somebody who may see it approves it.
@vfprv3 mdja54 wh5t51
export type TextWithheld = "text_withheld";''')
ed('ApproveRefused',code=[('  | PrepareRefused\n','  | TextSent\n  | PrepareRefused\n  | WordsRemoved\n  | TextWithheld\n'),('  | StakeUnread\n  | TextSent;','  | StakeUnread;')])
ed('beforeApproving',subs=[('with the sentences each is about.','with the sentences and the blanks each is about, in the order and by the very judge by which `approveText` refuses.')],code=[('      readonly sentences: readonly string[];\n','      readonly sentences: readonly string[];\n      readonly blanks: readonly BlankName[];\n')])
ed('approveText',subs=[("which waits while the stake in the matter can't be read.","with the project's bar and stake as they are in that commit, which waits while the stake can't be read. Whether a claim of a breach has a ground is `claimStands` of `slice/action`'s to say.")],addc=['s51j82'])
same('NotApproved','takeBackApproval')
ed('recordTextSent',subs=[("in one commit with the action's own entry.","in one commit with the action's own entry (`recordSentFor` of `slice/action-dates`)."),("which the text then says (`sent`)","which the text then says (`asApproved`), nor that its words were expunged")],
 code=[('Omit<SentAsked, "action" | "held">','Omit<SentWithNext, "action" | "held">')])
same('NotAPartner','FingerprintDiffers','recordSignatory','HoldOver')
ed('holdNotice',subs=[("(`slice/action`'s `recordHoldNotice`)","(`recordHoldNotice` of `slice/litigation-holds`)"),('the file to send, stamped,','the file to send, stamped for the project of what the hold is on,')])
ed('checkOwnWords',subs=[("Takes the caller's own hidden project,","Takes the caller's own hidden project, which they are asked to have joined before anything else is said of it (`gate`, then `OwnMatterReader` of `kernel/authority`),"),("`slice/projects`' `keepOwnWords`","`slice/project-journal`'s `keepOwnWords`"),('is told to nobody else','is told to nobody else, in no log, item, count or refusal')],
 code=[('Omit<SentenceShown, "pointed" | "resolved"> & {\n','Omit<SentenceShown, "faults" | "pointed" | "resolved"> & {\n      readonly faults: readonly Pick<SentenceFault, "code" | "said">[];\n')])
ed('ownWordsChecker',subs=[('before `slice/projects` keeps them','before `slice/project-journal` keeps them')])
# ---- proposed
new('FilingsProposal','''= What the machine proposes here, or a member who does the work asked for: sentences of one version of a text that read as something to point out, each with why. What a text or a template says is drafted in its field, and is no proposal.
@edrpre fbybmj
export type FilingsProposal = {
  readonly text: string;
  readonly version: number;
  readonly sentences: readonly {
    readonly sentence: string;
    readonly for: PointedOut["for"];
    readonly why: string;
  }[];
};''')
new('FilingsAsk','''= What the work is asked about: a version of a text.
export type FilingsAsk = { readonly text: string; readonly version: number };''')
ed('FILINGS_WORK',subs=[(', or theories looked for','')])
ed('askForFilings',code=[('ActRefused | TextUnknown | DeterminationUnknown | QuestionUnknown | TooMany | ForeignCode','ActRefused | TextUnknown | ForeignCode')])
ed('proposeForFilings',subs=[('A pointing shows on each version of the text that has the sentence, until a member resolves it there; a theory enters a packet only as a member puts it there (`TheoryAsked`).','It shows on each version of the text that has the sentence, until a member resolves it there, and is never set aside (rule: how a sentence stands).')],
 code=[('  | DeterminationUnknown\n  | QuestionUnknown\n  | NormUnknown\n','')],addc=['v0sc9r'])
ed('openFilingsProposals',subs=[('Answers the proposals not set aside that name nothing the call may not see.','Answers the proposals that no member has resolved on the latest version of their text, of the texts the call may see.')])
# ---- removing
new('expungeFromFilings','''= Takes the acts that wrote what is to go, with the version of a text or a template each wrote, an approval, a review or a reason, or a proposal; the ground and why; and removes all that each wrote for good, wherever it stands here (rule: whose words): with a version, every approved file of it. It leaves a tombstone. What was sent is a document, which goes by its own package's act. ¶ While a litigation hold reaches the text, by its action, an entry of it or its project, or that can't be told, the confidential ground waits, and the other three go on; for a template it waits while any hold stands in the team. What is named of several goes one by one, each in one commit, and every hold is asked before anything goes. What is gone already is passed over, so the act is repeated after an interruption. It asks for the member's password. Rung: terminal, and never undone.
@9vk4q9 etn4a5 2tmbhk d5kpaf 5qbxm3 21ce86
'''+split_item(I['expungeFromFilings'])[2])
# ---- told
same('UnsentCode')
new('FILINGS_ITEMS','''= The kind of item filings puts before members, for the composition root to bind to the catalog: a To-do for each approval standing of the latest version of a text that is not sent (rule: how a text stands), while its action goes on, to the member who approved it alone, for as long as they see the text. It names the text and its action. It leaves by `recordTextSent`, `takeBackApproval` or a new version, and comes back where the entry of a sending is taken back. Nobody is told in the place of a member who left: whoever sends approves for themself.
@ej45e4 0rc6yv
export declare const FILINGS_ITEMS: readonly [ItemKind<UnsentCode>];''')
# ---- packages above
new('TextOfAction','''= A text as `slice/plans` reads it, for where a matter stands: what it is for; when the first approval that still stands of any version was given, `null` for none, one taken back counting for nothing; and, while it is sent, the entry that records that, by which it is told from the action's other sendings, and when it was recorded, else `null`.
@h9ewz1
export type TextOfAction = {
  readonly text: TextId;
  readonly purpose: TextPurpose;
  readonly approvedAt: Instant | null;
  readonly sent: { readonly entry: EntryId; readonly at: Instant } | null;
};''')
same('textsOfAction')
ed('actionOfFiling',subs=[('the action a text or a packet of that id is for','the action a text of that id is for'),("keeps it from a purge too (`slice/action`'s `registerBundleAction`)","keeps it from a purge too (`registerBundleAction` of `slice/litigation-holds`)")])
ed('filingsExpungedUnderHold',subs=[("this package's own expungings that went on under a hold, for `slice/action` (`registerRemovedUnderHold`).","this package's own expungings that went on under a hold, or while none could be asked, in order, those of an act of `slice/action-dates` that emptied a file here among them, for `slice/litigation-holds` (`registerRemovedUnderHold`): `over` is the text or the template that the hold was asked of, by which whoever placed it is found.")])
new('textsResting','''= Takes the handle, and returns the reader `intake/withholding` asks what rests on documents about to be limited to some projects (`registerRestingReader`): the texts seen by somebody outside those projects of which an approved file names one of the documents among its exhibits, a blank of which was filled from one, or a partner's signature to which is held by one.
@72kdx3
export declare const textsResting: (filings: Filings) => RestingReader;''')
new('exhibitsFor','''= Takes the handle, the call's context, a kind of action or `null`, and pieces, and returns each as an exhibit beside the standard of that kind's venue, `null` where there is none; and whether any was left out because it is withheld from the call. A text and a packet show their exhibits by this alone.
@bwetvc q23br9
export declare const exhibitsFor: (
  filings: Filings,
  ctx: CallContext,
  kind: ActionKind | null,
  pieces: readonly PieceNamed[],
) => {
  readonly exhibits: readonly Exhibit[];
  readonly standard: VenueStandard | null;
  readonly withheld: boolean;
};''')
new('disclosuresFor','''= Takes the handle, the call's context, an action or `null`, and findings as they are read, and returns everything that what is made of them must disclose, each finding once (rule: what a text rests on); and whether any of it is withheld from the call, when no file is made from it. A text and a packet disclose by this alone.
@mdja54 tytt9b hy2tqr
export declare const disclosuresFor: (
  filings: Filings,
  ctx: CallContext,
  action: ActionId | null,
  rests: readonly RestsOn[],
) => Promise<{ readonly discloses: readonly FaceDisclosure[]; readonly withheld: boolean }>;''')
new('stampFor','''= Takes the handle, a member's session, the project what leaves is of, or `null`, its bytes and how the caller is credited, and returns its stamp, with the project's bar and stake as they stand, a project that declares none said to have none; or refuses. It answers at once. Everything the family sends or hands out is stamped by this alone.
@s51j82 rhyyaf xn8hzq
export declare const stampFor: (
  filings: Filings,
  ctx: CallContext,
  project: Id<string> | null,
  bytes: Uint8Array,
  credit: Credit,
) => Outcome<InBandStamp, StakeUnread | CreditNotYours>;''')
new('briefingOf','''= Takes the handle, the call's context, a version of a template from outside and an action or `null`, and returns the version as a briefing for counsel: why it is not offered for one now, for another kind or use, out of use or retired, else `null`; its words with the blanks in them, `null` once expunged; and how each blank reads for this call, those of an action `not_recorded` where there is none; or refuses. A packet pins the version, and has it read by this at every look, so that it keeps no words of another package.
@g65vv8 0c0fxw
export declare const briefingOf: (
  filings: Filings,
  ctx: CallContext,
  template: unknown,
  version: unknown,
  action: ActionId | null,
) => Outcome<
  {
    readonly refusedFor: TemplateRetired | TemplateNotOffered | null;
    readonly words: string | null;
    readonly blanks: readonly BlankFilled[];
  },
  TemplateUnknown
>;''')
REN={'TextShown':'OutgoingShown','PrepareRefused':'TextPrepareRefused'}
for a,b in REN.items():
    N[b]=N.pop(a)
N={k:re.sub(r'\b(TextShown|PrepareRefused)\b',lambda m:REN[m[1]],v) for k,v in N.items()}
SECT=[('binding','FILINGS_PACKAGE FILINGS_READINGS TEXT_ID TextId TEMPLATE_ID TemplateId FILINGS_TYPES FILINGS_TEAM_TEXTS Filings FilingsStart startFilings filingsRebuild FILINGS_PAGE_MAX FilingsPage FILINGS_MAX FilingsActId Written ActRefused WordsRemoved'),
('templates','TemplateUse BlankName TemplateOrigin TemplateSource TemplateVersion TemplateReview TemplateListed TemplateUnknown BlankUnknown CounselOnly CourtPetition TitleTaken TemplateRetired TemplateStarter writeTemplate useTemplate retireTemplate reviewTemplate templates readTemplate'),
('what the record gives for a text','TextPurpose TextNotice Exhibit VenueStandard BlankFilled AccountPoint beforePreparing'),
("a text's sentences",'TextCiteAsked TextCite StatedAs ResolutionAsked SentenceMark SentenceUnknown PointedOut SentenceShown'),
('preparing a text','ActionOver RiskUnstated CounselDrafts TemplateNotOffered LanguageMalformed NothingToDocument TextPrepareRefused TextAsked TextStatedRefused prepareText TextUnknown TextSeen TextMoved TextSent reviseText FaceDisclosure FaceLine OutgoingFile Approval Signatory TextListed OutgoingShown readOutgoing texts'),
('approving and sending','SentenceContradictedHeld SentenceUnresolved BreachNotClaimed BlankOpen AnswerDayMissing TextWithheld ApproveRefused beforeApproving approveText NotApproved takeBackApproval recordTextSent NotAPartner FingerprintDiffers recordSignatory HoldOver holdNotice checkOwnWords ownWordsChecker'),
('what is proposed','FilingsProposal FilingsAsk FILINGS_WORK askForFilings proposeForFilings openFilingsProposals'),
('removing what may not be held','expungeFromFilings'),
('what members are told','UnsentCode FILINGS_ITEMS'),
('for the packages above, and slots of others','TextOfAction textsOfAction actionOfFiling filingsExpungedUnderHold textsResting exhibitsFor disclosuresFor stampFor briefingOf')]
IMP=json.load(open(S+'imports.json'))
_L=src.split('\n'); SPACED={n for n,_,s in parse(src) if s>0 and _L[s-1]==''}
SPACED|={REN.get(n,n) for n in SPACED}|{'startCounselPackets','PACKET_MAX','PacketActId','CounselPackets','CounselPacketsStart','COUNSEL_PACKETS_TYPES','textsResting','exhibitsFor'}
def imports(body,skip=()):
    out=[]
    used=lambda n: re.search(r'\b'+n+r'\b',re.sub(r'(?m)^(/\*\*| \*|// ).*$','',body))
    for pkg in sorted(IMP):
        if pkg in skip: continue
        ns=[]
        for n in IMP[pkg]:
            a=n.split(' as ')[-1]
            if used(a): ns.append(n)
        if ns: out.append('import type { '+', '.join(ns)+' } from "@civicsmith/'+pkg+'";')
    return '\n'.join(out)
def assemble(headf,sect,items,skip):
    body=''
    done=[]
    for t,ns in sect:
        body+=f'// ---- {t} ----\n\n'
        for n in ns.split(): body+=('\n' if n in SPACED and body[-2:]!='\n\n' else '')+items[n]+'\n'; done.append(n)
        body+='\n'
    assert set(done)==set(items),(set(items)^set(done)); assert len(done)==len(set(done))
    return head(open(S+headf).read())+'\n\n'+imports(body,skip)+'\n\n'+body.rstrip('\n')+'\n'
if __name__=='__main__':
    open(S+'filings.raw.ts','w').write(assemble('head_lower.txt',SECT,N,['slice-filings']))
