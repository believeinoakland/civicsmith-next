export const pkg="slice/docket-signing"; export const file="slice-docket-signing.ts"; export const source="signing";
export const head=`
The contract of \`slice/docket-signing\`: everything that an owner of a case's project signs for its public docket, and all that the docket still owes. Signed and placed here are responses, statements and reactions that members filed, that a response was withdrawn, what a newer edition changed, late disclosures, outcomes, standing given to others, withdrawals, court orders, and the deletion for cause of a document in an edition, of the copy an entry carries, or of an edition that an order names whole. No act here changes a signed edition, and nothing on a docket is evidence.

What members file, whom it is from, how it stands and whether it may be published are \`slice/docket\`'s, below this package, which asks it (\`mayPublish\`) and tells it what became of a filing's entry (\`entryMoved\`). The public docket itself, its entries' form, their stamps, which documents a court order names, what it withholds, what was deleted as unlawful to hold and how a case's numbers stand are \`slice/public-docket\`'s, and the published editions and files \`slice/publication\`'s: this package prepares the text an owner signs, hands the signed entry over, and keeps who signed it, which the public record never says. Reading a docket without an account, and its feed, are \`slice/public-read\`'s. A correction is a new edition, written and signed as every edition is, and only told of here.

It lives in the meaning scope. What only owners are told says so where it is declared. What an answer names of a filing or a document that the call may not see is \`null\`, as each says, and one it may not see is refused as one that does not exist.

Rule: newest standing edition. A case's newest standing edition, here, is its newest, where that is neither withdrawn, deleted nor withheld whole by a court order; a case whose newest is one of these has none, and an older one never takes its place.

Rule: what never waits. A withdrawal, a court order and a deletion wait for nothing: not for another placing, a counsel matter, a litigation hold or a file. They are public when their act answers, or refused; and what else was being placed on that docket stops, to be signed again. A court order whose copy can't go at once goes without it.

Rule: how a placing stands. One state at a time; only an owner of the case's project signs one, and \`placings\` shows each to members. Whether what it brings may go out is asked of \`mayPublish\` as it is prepared, as it is signed, before each part of its file and in the turn that places it, and what was kept of an earlier answer counts for nothing.

| It stands | By | What holds then | It ends by |
|---|---|---|---|
| (signed and refused) | the call that signed it was refused | nothing is kept, no filing is touched, and its file goes | nothing: it is no placing |
| \`going_on\` | a listing whose file can't be carried within the call that signed it | nothing of it is public; its filing says \`placing\`; no other listing is placed on that docket | \`docket-placing\`, which carries on and places it, or stops it |
| \`placed\` | the public docket's having the entry | in one commit: the entry, that its filing says so, and what it answers, which is owed no more. A deletion's files are destroyed after | nothing; a later entry may take it back, and what it answered is then owed again |
| \`stopped\` | an act that never waits was placed on that docket; what it brings may not go out any more; the signer's key or ownership ended; its text is no longer what is prepared; or the words it rests on were expunged | its filing stands as before; its signer and the owners are asked to sign again, but not for a response since withdrawn; its file goes | nothing; whoever places it signs anew |

Rule: the file a placing carried. A placing that may go on is written before the first part of its file is put, so none is ever put that no placing knows of. Once it was refused or stopped, whoever ended it, the call or \`docket-placing\`, abandons its open uploads and then has the file dropped from the public store (\`dropCarried\` of \`slice/publication\`), again until that is accepted. A file that another placing here still carries stays until the last of these has ended; one that something published carries stays, which \`slice/publication\` judges.

Rule: what a refusal tells. Beyond its code each says what it concerns, and nothing that the caller may not see: the filing and the document by their ids; and as facts (\`RefusalFact\` of \`kernel/ops\`) what has none: the edition or the entry by its number (\`edition\`, \`entry\`), with its case where that is another's (\`case\`); a part of an order by its place among them (\`part\`); a file or a fingerprint (\`file\`); the field that is wrong (\`field\`), and a text's length and its bound (\`size\`, \`bound\`); and every bar (\`bar\`). What \`slice/public-docket\`, \`slice/publication\` and \`slice/docket\` told of their own refusal is passed on whole, but for a document or a filing the caller may not see, which is then only said to be one.
`;
export const sections=[
 ["binding",["DOCKET_SIGNING_PACKAGE","DOCKET_SIGNING_READINGS","PLACING_ID","PlacingId","DocketSigning","DocketSigningStart","RegistrationRefused","startDocketSigning"]],
 ["what the docket owes",["LateDisclosure","LateDisclosures","LateDisclosuresRegistered","registerLateDisclosures","Owed","docketOwes","undisclosedOf"]],
 ["an entry prepared",["EditionsNamed","ListingAsked","WithdrawalAsked","OrderAsked","DeletedWhat","DeletionAsked","EntryAsked","CounselMatter","FilingBarred","DocumentBarred","ReceiptNotFitting","FilingNotFitting","NothingOwed","OrderNotFitting","NothingCarried","EntryTooLong","CopyWouldWait","PlacingGoesOn","PrepareRefused","CopyTold","ContactTold","CopyApart","EntryTold","EntryPrepared","prepareEntry"]],
 ["placing it in public",["Signed","EntryDiffers","PlaceRefused","Placed","PlacedAtOnce","placeEntry","withdrawEditions","enterCourtOrder","PlacingShown","placings"]],
 ["deleting for cause",["DeletionSeen","DeletionTold","beforeDeletion","DeletionMoved","deleteForCause","letMaterialIn","NotRefused"]],
 ["the numbers of a case in a team's copy put back",["settleCaseNumbers","settleFindingNumbers","NumbersSaid","numbersSaid"]],
 ["when a cited document changes",["CitedUntold","CitationMoved","citationsMoved"]],
 ["what members are told",["DocketOwesCode","PlacingStoppedCode","PublishedCitationCode","StillPublishedCode","StillHeldCode","DOCKET_SIGNING_ITEMS"]],
 ["removing what may not be held",["ReasonPlace","expungeReasons"]],
 ["for the packages above",["SigningPosition","signingExpungedUnderHold","publishedLane"]],
];
export const gone={DeletionGround:"an entry names its one cause itself, so the ground is slice/public-docket's DeletionGround, unchanged",AlreadyDeleted:"slice/public-docket's, which EntryRefusal has already, says the same"};
export const edits={
 DOCKET_SIGNING_PACKAGE:[["so is that an owner was told of a thing, and that one let a document in again.","so is that an owner was told of a thing, that one let a document in again, and what one said of a case's numbers; all in a team's copy of either kind, since none is a source's."]],
 startDocketSigning:[["its producer of items and its consumers, and with capture what says which published places carry the bytes of a document being removed (`registerPublishedReader`); provides","its producer of items and its consumers; provides"],["after `slice/docket` has started.","after `slice/docket` has started and before any call is served."],["What was put or carried of the file of one that stopped it drops, unless something published has that file.","What was carried of one that stopped it drops (rule: the file a placing carried)."],["(`DOCKET_SIGNING_ITEMS`). To tell it of an archive, it keeps which documents of the record are the archives that each edition carries.","(`DOCKET_SIGNING_ITEMS`)."]],
 Owed:[["- `filing`: a filing the docket owes, with what keeps it from being placed, as `slice/docket`'s `filingsOwed` answers it;","- `numbers`: a team's copy was put back, and nobody has said whether something later was published on the case: nothing of it can be placed until an owner has (`settleCaseNumbers`). The last edition and entry held here, by number;\n- `filing`: a filing the docket owes, with what keeps it from being placed, as `slice/docket`'s `filingsOwed` answers it; and, for a response that its sender withdrew, the day they did: what is owed is then the entry that says so;"],["and nothing of what that is or whose;","and nothing of what that is or whose. `readInPart`: more stands at a side the owner may see than was read, or may, so that the words of the disclosure claim no more. The sides are read at their candidate (`slice/contradiction`);"],['      readonly bars: readonly PlacingBar[];\n    }','      readonly bars: readonly PlacingBar[];\n      readonly withdrawn: EntryDay | null;\n    }'],['export type Owed = { readonly case: Id<"CASE">; readonly since: Instant } & (\n','export type Owed = { readonly case: Id<"CASE">; readonly since: Instant } & (\n  | { readonly owes: "numbers"; readonly edition: number | null; readonly entry: number | null }\n'],["      readonly otherLimited: boolean;\n","      readonly otherLimited: boolean;\n      readonly readInPart: boolean;\n"]],
 docketOwes:[],
 ListingAsked:[["by their own means;\n- `new_edition`","by their own means;\n- `response_withdrawn`: a response from the subject or a holder, by its filing, whose sender withdrew it before it was listed. The entry gives the day, and says so in fixed words of the format's own (`WITHDRAWN_RESPONSE` of `slice/public-docket`), which draw no conclusion; nobody writes anything into it, and it holds nothing by which the sender or the text could be known;\n- `new_edition`"],['  | { readonly place: "new_edition";','  | { readonly place: "response_withdrawn"; readonly filing: string }\n  | { readonly place: "new_edition";']],
 DocumentBarred:[],
 OrderNotFitting:[["The entry named as the ground of a deletion is no court order that stands and requires deletion of the edition named or of something that edition carries, or, for a copy, of the entry whose copy it is or the material that copy is. An order that only seals, redacts, or removes from view is none; nor is one to delete an earlier edition, for a later one that only repeats what it said, which is withheld and not deleted.","The entry named as the ground of a deletion is no court order that stands and requires the deletion of what is named. An edition goes only for one, on its own case's docket, that names that edition whole: one that names a document in it is none. A document goes for one that names it by whichever part, and a copy for one that names its entry, the document that brings, or those bytes, on whichever docket either stands. An order that only seals, redacts, or removes from view is none for anything."]],
 NothingCarried:[["The entry carries no copy to delete, or a digest given as unlawful is of no file of what is to be deleted.","The entry carries no copy to delete."]],
 EntryTooLong:[["(`slice/publication`'s `DOCKET_ENTRY_MAX`)","(`DOCKET_ENTRY_MAX` of `slice/public-docket`)"]],
 PrepareRefused:[["  | AlreadyDeleted\n",""]],
 CopyTold:[["What others sent, the subject's public statement too, goes as the file stands (for a statement fetched signed in, a redacted copy may be that file). Of a document the team adds itself goes what a published case would carry (`slice/content`'s `carry`):","What others sent to the docket goes as they sent it. Of what a statement made elsewhere rests on, and of a document the team adds itself, goes what a published case would carry (`carry` of `slice/renditions`):"],["and one this copy of Civicsmith fetched as it was captured.","and one this copy of Civicsmith fetched as it was captured, or, of a statement fetched signed in, a redacted copy where the filing rests on that."],["(`slice/publication`'s `EntryCopy`), and where that is another file than the original it states the original's fingerprint sealed.","(`EntryCopy` of `slice/public-docket`), and where that is another file than the original it states the original's fingerprint sealed, as a case would."]],
 CopyApart:[["A redacted copy that the team keeps of a document an order names: a document of its own, which the order as worded doesn't reach. It is named as a `material` of its own where it too is to be withheld.","A document that the team made of one an order names, and that is a document of its own, which the order as worded doesn't reach: a redacted copy; a file cut from an archive; a page's part; or the part kept of a register's file, whose rows an edition may print. It is named as a `material` of its own where it too is to be withheld."],["{ readonly of: InformationId; readonly copy: InformationId }",'{\n  readonly of: InformationId;\n  readonly made: InformationId;\n  readonly as: "redacted" | "unpacked" | "with_page" | "register_part";\n}']],
 EntryTold:[["and each other fingerprint under which a document it names stands, which it withholds there too, as `slice/publication`'s `foreseeEntry` answers them; empty for any other entry;","and each other fingerprint under which a document it names stands, which it withholds there too, as `foreseeEntry` of `slice/public-docket` answers them, for a document's deletion the last alone; empty for any other entry. Once such an entry is placed, anyone can see by its stamps that the two fingerprints are of one document;"],["- `copiesApart`: for the same, each redacted copy that the caller may see of a document it names; empty for any other;","- `copiesApart`: for an order, each document made of one it names (`CopyApart`) that the caller may see; empty for any other;"],["for the same, whether there may be more of these:","for an order, whether there may be more of these:"],["that it can't be told whether its sender withdrew it, since",""]].slice(0,3),
 EntryPrepared:[],
 prepareEntry:[["What brings a document","The entry that a response was withdrawn gives the day as it stands now. What brings a document"],["and one that was deleted as unlawful to hold as `MaterialUnlawful`,","and one that was deleted from a published case as unlawful to hold as `MaterialUnlawful`,"],["(`slice/content`'s `originalSeal`)","(`originalSeal` of `slice/renditions`)"]],
 EntryDiffers:[["what it rests on has changed, or it was altered,","what it rests on has changed, as the day a response was withdrawn may, or it was altered,"]],
 placeEntry:[["Rung: attested; what is public is not unsaid by taking it back (`effectOutside`).","It asks for the member's password, as does every act here that changes the public docket. Rung: attested; what is public is not unsaid by taking it back (`effectOutside`)."]],
 enterCourtOrder:[["(`slice/publication`'s `OrderedPart`)","(`OrderedPart` of `slice/public-docket`)"],["Nothing is destroyed: where the order requires that, `deleteForCause` follows, naming this entry.","What it names in an edition's own words is withheld so, and nothing more. Nothing is destroyed: where the order requires that of a document, a copy or a whole edition, `deleteForCause` follows, naming this entry."]],
 PlacingShown:[["`unlawful` is, for a deletion on that ground, the digests of the files given as unlawful, which only members are told, and which of them an owner has since let in again (`letMaterialIn`): why, `null` once that was expunged, who and when; it is `null` for anything else, and for one that stopped.","`letIn` is, for a deletion of what was unlawful to hold, that an owner has since let it in again (`letMaterialIn`): why, `null` once that was expunged, who and when; it is `null` where none has, and for anything else."],["  readonly unlawful:\n    | readonly {\n        readonly file: Sha256Hex;\n        readonly letIn: { readonly reason: string | null; readonly by: Actor; readonly at: Instant } | null;\n      }[]\n    | null;\n","  readonly letIn: { readonly reason: string | null; readonly by: Actor; readonly at: Instant } | null;\n"]],
 beforeDeletion:[],
 citationsMoved:[],
 DocketOwesCode:[["What an item about the public docket says is to be done: list a response, a statement, a newer edition or a disclosure the docket owes; close a response that its sender withdrew, whoever it is from; enter a court order;","What an item about the public docket says is to be done: say whether something later was published than a team's copy put back holds; list a response, a statement, a newer edition or a disclosure the docket owes; say that a response was withdrawn, or, of one the docket doesn't owe, decline it; enter a court order;"],['export type DocketOwesCode =\n','export type DocketOwesCode =\n  | "numbers_to_compare"\n']],
 StillPublishedCode:[],
 DOCKET_SIGNING_ITEMS:[["It leaves by `placeEntry`, `enterCourtOrder` or `declineFiling`, as fits, and by itself once it is no longer owed. For a response that its sender withdrew it says so, and offers `declineFiling` alone.","It leaves by `placeEntry`, `enterCourtOrder`, `settleCaseNumbers` or `declineFiling`, as fits, and by itself once it is no longer owed. For a response that its sender withdrew it says so, and offers `placeEntry` alone, for the entry that one was withdrawn; for one the docket doesn't owe, `declineFiling` alone."],["Of a response that its sender withdrew there is none, since it is to be closed.","Of a response that its sender withdrew there is none, since another entry is then owed."],["whether the record gave it up or `deleteForCause` deleted it elsewhere,","whether the record gave it up or `deleteForCause` deleted it elsewhere, in the same case too,"],["It offers `beforeDeletion`, but for a lawful demand, which is no ground to delete what is published; it leaves by `deleteForCause` or by the general \"resolve\", since the edition may rightly stay.","It offers `beforeDeletion` of the document or the copy, but for a lawful demand, which is no ground to delete what is published; it leaves by `deleteForCause` or by the general \"resolve\", since the document may rightly stay."],["(`intake/capture`'s `documentsGone`)","(`documentsGone` of `intake/withholding`)"],["is told by `intake/capture` (`CAPTURE_ITEMS`).","is told by `intake/withholding` (`WITHHOLDING_ITEMS`)."],["and offers `intake/capture`'s `expungeDocument`;","and offers `expungeDocument` of `intake/withholding`;"],["to whoever `intake/capture`'s `holdersOf` says is told,","to whoever `holdersOf` of `intake/capture` says is told,"]],
 ReasonPlace:[["or why a file was let in again (`letMaterialIn`), by the deletion's entry and the file.","why a document was let in again (`letMaterialIn`), by the deletion's entry; or why an owner said what they did of a case's or a finding's numbers, by that statement (`NumbersSaid`)."],["readonly case: string; readonly entry: number; readonly cause: string }","readonly case: string; readonly entry: number }\n  | { readonly at: \"numbers\"; readonly said: string }"]],
 expungeReasons:[["what was let in stays let in.","what was let in stays let in, and numbers settled stay settled."],["Admitted to a session of a member who holds contribute and may see the document the reason is about. Rung: irreversible.","Admitted to a session of a member who holds contribute and may see the document the reason is about. It asks for the member's password. Rung: terminal, and never undone."]],
 signingExpungedUnderHold:[["returns what was expunged here, and what was deleted from the published record, while a litigation hold covered it","returns what was expunged here while a litigation hold covered it"],["the placing by which it was deleted, or whose reason for an address left visible went; or the deletion's entry and the file of which why it was let in again went.","the placing whose reason for an address left visible went; the deletion's entry of which why its document was let in again did; or the statement of numbers whose reason did. `over` is what the hold was asked of, by which its placers are found, `null` for the whole store."],["Internal: it applies no sight.","What was deleted from the published record is told by `publishedRemovedUnderHold` of `slice/publication` alone. Internal: it applies no sight."],["    readonly what: { readonly placing: PlacingId } | { readonly letIn: EntryRef; readonly cause: Sha256Hex };\n",'    readonly what:\n      | { readonly placing: PlacingId }\n      | { readonly letIn: EntryRef }\n      | { readonly numbers: NumbersSaid["said"] };\n    readonly project: Id<string>;\n    readonly over: Id<string> | null;\n']],
 publishedLane:[["An entry an order withholds is its number and day alone,","That a response was withdrawn is the entry on its day alone, and never when that response came or was withdrawn. An entry an order withholds is its number and day alone,"]],
};
export const news={
DocketSigningStart:`/** What the package is given at startup. What it asks of each handle: of the docket, which alone says it, what a filing is and whether something may be published; of capture and withholding, a document held, what was made of one, and one expunged; of review, newer copies; of file safety, through which alone it reads a file, its bytes; of content, how a cited part stands in a newer copy; of renditions, the copy in which a document travels. By the record's hold it asks who saw a document since removed; \`team\` is the team recorded, which every entry names; \`whole\` the context that sees everything, for what asks no caller; and by the jurisdiction a telephone number or a street address is told in the words of an entry (\`EntryTold\`). */
// canon:kr2j97 — x
export type DocketSigningStart = {
  readonly store: PackageStore;
  readonly ops: PackageOps;
  readonly scheduler: SchedulerHold;
  readonly items: ItemHold;
  readonly docket: Docket;
  readonly capturing: Capturing;
  readonly withholding: WithholdingActs;
  readonly reviewing: Reviewing;
  readonly safety: FileSafety;
  readonly contents: Contents;
  readonly renditions: Renditions;
  readonly inquiries: Inquiries;
  readonly contradictions: Contradictions;
  readonly publicDocket: PublicDocket;
  readonly publication: Publication;
  readonly contribute: ContributeReader;
  readonly owners: ProjectReader;
  readonly counselMatter: CounselMatterReader;
  readonly record: RecordHold;
  readonly team: TeamReader;
  readonly whole: () => CallContext;
  readonly jurisdiction: () => Jurisdiction;
  readonly demandKinds: DemandKindReader;
  readonly today: TodayReader;
  readonly clock: Clock;
  readonly randomness: Randomness;
};`,
undisclosedOf:`/** Takes the handle, a published edition, a finding of it and a position or \`null\`, and returns the conflicts, unresolved or held irreconcilable, that a signing today would have to disclose of the finding and that neither the edition nor an entry of its docket discloses, each since when; and \`whole\`, \`false\` where any of this page could not be read, and then none is said to be disclosed for it. It is worked out by the one function that \`docketOwes\` asks. It is asked of any edition, not of the newest alone. One deleted, or withheld whole, has none. Internal: it applies no sight, and names a conflict that a reader may not see: whoever tells of one asks \`slice/contradiction\` in the reader's own call. */
// canon:ar00xf — x
// canon:1a89rd — x
// canon:5zc3q9 — x
export declare const undisclosedOf: (
  signing: DocketSigning,
  edition: EditionRef,
  finding: Id<"INQ">,
  after: string | null,
) => Promise<{
  readonly conflicts: readonly { readonly candidate: CandidateId; readonly since: Instant }[];
  readonly next: string | null;
  readonly whole: boolean;
}>;`,
DeletedWhat:`/** What is deleted, each by an entry of its own:
- a document in an edition, named by the fingerprint that edition states of it, from that edition or from every one through the newest: it alone goes, in whichever form each carries it, with every file made of it and each archive known to hold it. The edition stays, with its number, its fingerprints and its conclusions, and a note of what was done and why;
- the captured copy that an entry of the case's docket carries, by that entry's number. An entry itself is never deleted: its text, its number, its place, the stamps it put and the hold of an order it names all stand;
- an edition, whole, which a court order alone can require, and which has to name it whole. Another edition is deleted by another entry. */
// canon:693q64 — x
// canon:mtb4xp — x
// canon:5zc3q9 — x
// canon:t5w5rx — x
// canon:25dvvb — x
export type DeletedWhat =
  | { readonly material: string; readonly from: EditionsNamed }
  | { readonly copyOf: number }
  | { readonly edition: number };`,
DeletionAsked:`/** A deletion for cause: what, on what ground, and the reason published, which never repeats what is deleted. There are two grounds and no other (\`DeletionGround\` of \`slice/public-docket\`): a court order that stands and requires it, named by the docket entry that names the order, of this case or of another whose order reaches the document (\`OrderNotFitting\`); or, for a document or a copy alone, that it is unlawful to possess. The signed entry names what goes by its fingerprint or its entry, and never says what was in it. */
// canon:693q64 — x
// canon:mtb4xp — x
// canon:25dvvb — x
export type DeletionAsked = { readonly place: "deletion"; readonly case: string; readonly reason: string } & (
  | {
      readonly what: Exclude<DeletedWhat, { readonly edition: number }>;
      readonly ground: AsData<DeletionGround>;
    }
  | {
      readonly what: Extract<DeletedWhat, { readonly edition: number }>;
      readonly ground: AsData<Extract<DeletionGround, { readonly is: "court_order" }>>;
    }
);`,
DeletionTold:`/** What an owner is told before a deletion:
- \`order\`: for one a court ordered, what the entry named says of the order and what it requires; \`null\` on the other ground;
- \`document\`: for a document, each edition it goes from, by number, the fingerprint that one states of it, and the findings there that rest on it, whose conclusions are not changed; and whether that edition's own signed words still quote it or say what it held, a table given from it too: \`withheld\` by an order, \`readable\`, or \`none\` found. Those words stay in the signed text whichever it is. Then each other fingerprint it stands under (\`OtherForm\`); and \`neverWhole\`, always \`true\`: none of these editions can ever again be checked whole. It is \`null\` for anything else;
- \`whole\`: for an edition, that all of it goes; and what a later edition could bring again: \`materials\`, by their digests, those it carries that the order names by no part of their own; and \`findings\`, where \`touched\` marks one that rests on what the order does name so, or whose own words it does, so that it returns only changed. Whether the order allows any of it is for the owner to read in it. It is \`null\` for anything else;
- \`goes\`: how many files the team's copy would no longer hold;
- \`stays\`: each file that stays in public, once, and where: one of what is deleted that another published edition or docket entry of the team's carries too, which is still served there and is destroyed only once the last of them is deleted, each by its own project's owner; and every other copy that is published of a document which holds a file marked \`cause\` or which that file was made from, as of a photo marked anew, and of any other that holds the same bytes as that one. \`cause\` marks each such other copy, and a file of the document or the copy that is the cause: their owners are then told;
- \`held\`: the documents the caller may see that hold in the team's record a file so marked, or that its published copy was made from, or the same bytes as that one, which an expunging of its own removes (\`intake/withholding\`), and never this. What else holds the bytes of a document published only as a copy, and an archive that holds a file so marked and is published only beside something else cut from it, are found, here and for \`stays\`, where the caller may see that document or that archive. That there may be others is told to everyone alike, since whoever may act on one is told by an item (\`DOCKET_SIGNING_ITEMS\`), whatever the caller could see;
- \`underHold\`: whether a litigation hold stands, \`null\` where that could not be told. Neither ground waits for one, and each removal is recorded with it (\`publishedRemovedUnderHold\` of \`slice/publication\`);
- \`elsewhere\`, always \`true\`: what was published may have been copied, brought in by other teams, or referred to in other publications and filings, and none of that is reached;
- \`host\`, always \`true\`: the hosting provider may be able, for a time, to restore what was deleted. */
// canon:693q64 — x
// canon:mtb4xp — x
// canon:7jqj2r — x
// canon:5qbxm3 — x
// canon:25dvvb — x
// canon:3d7khy — x
export type DeletionTold = {
  readonly order: { readonly requires: AsData<CourtOrder>; readonly says: string } | null;
  readonly document: {
    readonly from: readonly {
      readonly edition: number;
      readonly material: Sha256Hex;
      readonly findings: readonly Id<"INQ">[];
      readonly ownWords: "withheld" | "readable" | "none";
    }[];
    readonly otherForms: readonly OtherForm[];
    readonly neverWhole: true;
  } | null;
  readonly whole: {
    readonly edition: number;
    readonly materials: readonly Sha256Hex[];
    readonly findings: readonly { readonly inquiry: Id<"INQ">; readonly touched: boolean }[];
  } | null;
  readonly goes: number;
  readonly stays: readonly {
    readonly file: Sha256Hex;
    readonly at: readonly AsData<FilePlace>[];
    readonly cause: boolean;
  }[];
  readonly held: readonly InformationId[];
  readonly underHold: boolean | null;
  readonly elsewhere: true;
  readonly host: true;
  readonly seen: DeletionSeen;
};`,
deleteForCause:`/** Takes a deletion an owner signed and what they were told, and deletes: from the commit of its entry nobody is shown what it names, and its files are then destroyed, again until they are gone. A document goes alone: its edition stays readable and says what was done and why, its conclusions stand, and what rests on the edition counts as before. An entry whose copy goes stays whole but for that copy. Of an edition the number, the fingerprint and the stamps stay, with one that says it was deleted and why; what rests on it keeps naming it, and is raised for re-evaluation as on a withdrawal, by whoever holds it. A later edition may be published without the material, and say why. What was deleted as unlawful to hold is refused when it is brought again, until an owner lets it in (\`letMaterialIn\`). Whoever may act on what else still holds the material is told (\`DOCKET_SIGNING_ITEMS\`). As \`placeEntry\` in all else. Rung: attested, and never undone, since it is public and takes the member's key, and publishes nothing. */
// canon:21ce86 — x
// canon:3d7khy — x
// canon:693q64 — x
// canon:mtb4xp — x
// canon:7jqj2r — x
// canon:17htym — x
// canon:etn4a5 — x
// canon:5qbxm3 — x
// canon:18rb1g — x
export declare const deleteForCause: Op<
  Signed<DeletionAsked> & { readonly seen: string },
  PlacedAtOnce,
  ArgumentsMalformed | NotASession | NotAnOwner | PlaceRefused | DeletionMoved,
  "authored"
>;`,
letMaterialIn:`/** Takes what was deleted as unlawful to hold, by the entry that deleted it, or by a document that an edition or a docket entry may not bring for it (\`MaterialUnlawful\`), and why it may be held and published after all; and lets the document that entry deleted be brought in public again (\`letInAgain\` of \`slice/public-docket\`). The reason is kept first, with who and when, where every member reads it (\`PlacingShown\`), so that a stop between leaves a reason and nothing let in, and the same again goes on. It brings back nothing that was deleted, ends no order, and lifts no other deletion's refusal, though it is of the same document: of a document it lets in what the earliest of these deleted, and the answer names its entry. Admitted to an owner of the project whose case that entry is on. Rung: reasoned. */
// canon:xxcn1b — x
// canon:25dvvb — x
// canon:xx89t3 — x
export declare const letMaterialIn: Op<
  {
    readonly material: { readonly case: string; readonly entry: number } | { readonly document: string };
    readonly reason: string;
  },
  { readonly by: EntryRef; readonly at: Instant },
  | ArgumentsMalformed
  | NotASession
  | CaseUnknown
  | EntryUnknown
  | DocumentUnknown
  | NotRefused
  | NotAnOwner
  | TextMalformed,
  "authored"
>;`,
NotRefused:`/** No deletion as unlawful to hold keeps that document from being brought in public: none stands of it, nor of another of the same bytes. */
export type NotRefused = "not_refused";`,
settleCaseNumbers:`/** Takes a case with its project; the last edition and the last entry of it that the owner knows to have been published, each by its number and the digest of its text, \`null\` where there is none; and how they know, in their words; and settles how the case's numbers stand in a team's copy put back (\`settleNumbers\` of \`slice/public-docket\`), answering that. The owner has compared them with what the team's old public address, another team's copy or a reader's shows, or knows that nothing later was published: it is their word, and no check here can tell. Who said it, when and why is kept first, where every member reads it (\`numbersSaid\`), so that a stop between leaves a statement and nothing settled, and the same again goes on. It may be said again as something later comes to light. An order or a deletion that the copy lacks is then placed again, by an entry of its own. Admitted to an owner of the project. Rung: reasoned. */
// canon:krb8v7 — x
// canon:xx89t3 — x
export declare const settleCaseNumbers: Op<
  {
    readonly case: string;
    readonly project: string;
    readonly edition: { readonly number: number; readonly sha256: string } | null;
    readonly entry: { readonly number: number; readonly sha256: string } | null;
    readonly why: string;
  },
  { readonly said: NumbersSaid["said"]; readonly stand: AsData<NumbersStand> },
  ArgumentsMalformed | NotASession | NotAnOwner | NumbersUnsure | TextMalformed,
  "authored"
>;`,
settleFindingNumbers:`/** Takes a finding with its project, every version of it that the owner knows to have been published and that this copy lacks, by its number and the digest of its signed text, oldest first, none where nothing later was; and how they know; and settles that finding's numbers, which run through every case (\`settleFinding\` of \`slice/publication\`). As \`settleCaseNumbers\` in all else. Rung: reasoned. */
// canon:krb8v7 — x
// canon:6cn64k — x
// canon:xx89t3 — x
export declare const settleFindingNumbers: Op<
  {
    readonly finding: string;
    readonly project: string;
    readonly later: readonly { readonly edition: number; readonly sha256: string }[];
    readonly why: string;
  },
  { readonly said: NumbersSaid["said"] },
  ArgumentsMalformed | NotASession | NotAnOwner | NumbersUnsure | TextMalformed,
  "authored"
>;`,
NumbersSaid:`/** What an owner said of numbers in a team's copy put back: the statement, by a name of its own; of which case or finding; what they gave; why, \`null\` once that was expunged; who and when. A later one of the same case or finding governs, and none is removed. */
export type NumbersSaid = {
  readonly said: Branded<string, "NumbersStated">;
  readonly of:
    | {
        readonly case: Id<"CASE">;
        readonly edition: { readonly number: number; readonly sha256: Sha256Hex } | null;
        readonly entry: { readonly number: number; readonly sha256: Sha256Hex } | null;
      }
    | {
        readonly finding: Id<"INQ">;
        readonly later: readonly { readonly edition: number; readonly sha256: Sha256Hex }[];
      };
  readonly why: string | null;
  readonly by: Actor;
  readonly at: Instant;
};`,
numbersSaid:`/** Takes a position (or \`null\`) and a limit, and answers what owners said of numbers, newest first. One about a case or a finding of which nothing published is held here is left out for a caller who may not see the project given with it. Admitted to a member's session. */
// canon:yw3b6b — x
export declare const numbersSaid: Op<
  { readonly after: string | null; readonly limit: number },
  DocketPageOf<NumbersSaid>,
  ArgumentsMalformed | NotASession | PositionMalformed,
  "look"
>;`,
};

export const cites={
 ListingAsked:{add:["39yen6"]}, OrderNotFitting:{add:["693q64"]}, MayPublish:undefined, CopyTold:{}, CopyApart:{}, EntryTold:{add:["eft97f"]},
 prepareEntry:{add:["7g44pt","xxcn1b"]}, PlacingShown:{add:["xxcn1b"],drop:["mtb4xp"]}, DeletionSeen:{add:["693q64"]}, beforeDeletion:{add:["693q64"]},
 DocketOwesCode:{add:["39yen6"]}, expungeReasons:{add:["21ce86"]}, enterCourtOrder:{}, Owed:{add:["39yen6","krb8v7"]},
};
