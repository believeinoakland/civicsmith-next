export const head = `// The contract of \`slice/renditions\`: what is made from a document and is never evidence. A picture of a part, and a
// translation of a passage, both made as they are asked for and kept nowhere; members' marks on photos; the copies in
// which a photo, a member's document, and a document with something of a person in it travel in a published case; what
// reads as a person's address or number in a document; and the secret that seals an original's fingerprint. The passages
// themselves, and members' own accounts, are \`slice/content\`'s. It lives in the corpus.
//
// **Never evidence.** None of these is a capture or content, and none is graded or can be cited. Each says what it was
// made from. All are made by this program, but a translation, which names its model. A copy rests on its document's file
// and never on the text read of it, so a new reading changes none.
//
// **Sight and use.** A document the call may not see answers exactly as one that is not held, in every item that takes a
// context. Whether the file may be used is asked at each use, and of a file read a part at a time at each part: one held
// out of use gives no picture and no copy, whatever was made before. No answer says which case relies on a document, or
// that any does: what a case covers in one is kept by the package that prepares it, and is given here at each asking.
//
// **After waiting.** What is written once a file was read, made or put is written only where the document is still held,
// seen and in use, in the very turn that writes; where it is not, nothing is written, and the answer is what it would be
// if it were asked then. So nothing made of a document outlives its expunging.
//
// **A register's kept file** gives nothing here: no picture is made of it, nobody looks through it, and it has no copy. A
// row of it travels as an extract (\`extractOf\` of \`slice/registers\`). What limits the use of the rows goes with a picture
// and a translation of what holds them.
//
// **A document destroyed.** Where one must go from a published edition alone, \`slice/publication\` destroys what the
// edition carried of it, copy and archive included, and nothing changes here. Where the team may not hold it either, it is
// expunged, and all that is here goes with it (\`forgetRenditions\`). Nothing here judges whether a document may be
// published: who prepares a case asks \`slice/public-docket\`, before a copy asked for once more is carried.
`;

export const comments = {
  "how a document travels in a published case": `// What a copy goes through, and one test walks it. One function answers which copy of a document stands, from what it is
// to be made of now: a photo of the marks that stand on it, a member's document of its file, a covered copy of its file
// and the places a case covers. \`photoMarks\`, \`howItTravels\`, \`carry\`, \`carriageLapsed\` and \`readCopy\` all ask it.
//
//   the copy          what happens                                    then
//   none              a member's document comes into use, or a photo  asked for
//                       has its first mark
//   none              a document that this copy fetched comes to use  none, and none is needed
//   none, not needed  what it counted as fetched by is expunged       asked for
//   asked for         an act, or the consumer, takes it up            being made, under a claim that expires by itself
//   being made        its file is put, and then its row written       standing
//   being made        none can ever be made of it                     unmade, and why is kept
//   being made        it is stopped, its file can't be had, or a      asked for; the consumer tries again
//                       mark was made or withdrawn meanwhile
//   standing, unmade  a mark is made or withdrawn, one still stands   lapsed: asked for, of the marks that stand
//   any, of a photo   the last mark that stands is withdrawn          none: the photo is unchecked
//   any               its document goes out of use, or comes back     as it was, and given to nobody meanwhile
//   any               its document is expunged                        gone; its file at the consumer's next run
//   any               a team's copy is put back                       none, as at first
//
//   a covered copy    what happens                                    then
//   none              a case asks for it (\`coverDocument\`, \`carry\`)   being made, while the call waits
//   being made        it is read back, and shows none of it           standing, for these places, however often asked
//   being made        it can't be made, or not now                    none; the answer says which, and why
//   standing          a case covers other places                      standing, and another beside it
`,
};

export const section = [
  { name: "binding", why: "its own binding", text: `/** What renditions declares to the store and to ops: its name, the corpus, its tables and its dependencies. Every row
 *  about a document names it. The marks on photos and the secrets that seal originals' fingerprints are exported, so that
 *  a published case can still be shown to be of its originals; what waits to be made, the record of copies, of what each
 *  covers and of what an archive holds never are, and no copy's file leaves. None of it says who gave the team a document. */
// canon:kgdkx4 — The corpus: captures, their text and the text index, team-wide and append-only
// canon:j69h1r — An export carries every declared table by its export class, naming what travels without rows
export declare const RENDITIONS_PACKAGE: PackageDeclaration<CorpusScope>;

/** What renditions' exported rows name, for whoever checks an export: nothing a check follows. Once a team's copy is put
 *  back it has nothing to do over its tables: the consumer makes the copies again as each document comes into use there. */
// canon:j69h1r — An export carries every declared table by its export class, naming what travels without rows
// canon:v0y95w — A team's copy is put back only into a new and empty Civicsmith, once, after the whole of it is checked there
export declare const RENDITIONS_READINGS: OwnerReadings;

/** This package's handle, given by the composition root to the packages that show or carry what is made here. */
export type Renditions = Branded<object, "Renditions">;

/** What renditions is given at startup: its store handle; its own space of the files the system derives
 *  (\`kernel/store\`'s \`derived\`), where the copies are kept; the handles of content, capture, the team's review of
 *  captures, what is withheld and removed, file safety and text; its holds on ops and on the scheduler; the reader of a
 *  member's place in a project; the team's jurisdiction, by whose words a street is told; the clock and the randomness. */
// canon:kr2j97 — Code is safe for Workers: no state between requests, no lost promises, clock and randomness passed in
export type RenditionsStart = {
  readonly store: PackageStore;
  readonly derived: FileStore;
  readonly contents: Contents;
  readonly capturing: Capturing;
  readonly reviewing: Reviewing;
  readonly withholding: WithholdingActs;
  readonly safety: FileSafety;
  readonly text: TextKeeping;
  readonly ops: PackageOps;
  readonly scheduler: SchedulerHold;
  readonly position: PositionReader;
  readonly jurisdiction: () => Jurisdiction;
  readonly clock: Clock;
  readonly randomness: Randomness;
};

/** A registration with another package was refused; the detail names the package and carries the code it gave
 *  (\`packageCode\`), apart from this one. */
export type RegistrationRefused = "registration_refused";

/** Takes what renditions is given; gives \`intake/withholding\` \`forgetRenditions\` (\`registerDocumentForgetter\`); registers
 *  its consumer; provides every op below; and returns the handle, or refuses. Called once by the composition root, at
 *  startup, after \`startContent\`, which then fills the slot below. This package is among those that must forget a document
 *  (\`WithholdingStart.forgetters\`).
 *
@CONSUMER@
export declare const startRenditions: (
  start: RenditionsStart,
) => Outcome<
  Renditions,
  RegistrationRefused | OpNotOwned | OpNameTaken | DryRunMismatch | StandingCheckMismatch,
  { readonly package?: string; readonly packageCode?: string }
>;` },
];

export const whole = {};
export const replace = {
  PictureShown: [
    [`its width
 *  and height; and whether it is known to stand upright, \`null\` where that cannot be told. */`, `its width
 *  and height; whether it is known to stand upright, \`null\` where that cannot be told; and the limit on the use of what
 *  stands in the document, \`null\` for none, whose words are shown with it. */`, "a limit goes with whatever shows a row (`p454x5`)"],
    [`// canon:pnfpzw — The raw bytes as served are the primary evidence, and every derived file says it is derived
export`, `// canon:pnfpzw — The raw bytes as served are the primary evidence, and every derived file says it is derived
// canon:p454x5 — A row from the federal campaign finance register carries a notice of the law's limit on its use, and nothing made from it sells or solicits
export`, "the same"],
    [`  readonly upright: true | null;`, `  readonly upright: true | null;
  readonly useLimit: UseLimit | null;`, "the same"],
  ],
  NotPictured: [
    [`or a PDF whose page is no scan, which is looked at in its safe view. */`, `or a PDF whose page is no scan, which is looked at in its safe view, or a register's kept
 *  file. */`, "a register's kept file gives none"],
  ],
  pictureOf: [
    [`is shown for an image cited as itself. For the edge`, `is shown for an image cited as itself. Where a place lies, and why it is none there, \`placeInDocument\` of
 *  \`slice/content\` says. For the edge`, "one holder: where a place lies"],
  ],
  NothingToTranslate: [
    [`or its place holds no text. */`, `its place holds no text, or nobody read what stands there. */`, "wave 6"],
  ],
  Translated: [
    [`with the original beside it and the
 *  digest of the words it is of.`, `with the original beside it, the
 *  digest of the words it is of, and the limit on the use of what stands in the document, \`null\` for none.`, "a limit goes with whatever shows a row (`p454x5`)"],
    [`// canon:0xnnfv — Machine work is labeled as machine work wherever it is shown
export`, `// canon:0xnnfv — Machine work is labeled as machine work wherever it is shown
// canon:p454x5 — A row from the federal campaign finance register carries a notice of the law's limit on its use, and nothing made from it sells or solicits
export`, "the same"],
    [`  readonly of: Sha256Hex;`, `  readonly of: Sha256Hex;
  readonly useLimit: UseLimit | null;`, "the same"],
  ],
  markPhoto: [
    [`areas. Once recorded`, `areas. It is recorded as **After waiting** at the head has it. Once recorded`, "the flaw on `coverDocument`: nothing is written of a document gone meanwhile"],
    [`// canon:k8jkfx`, `// canon:2tmbhk — Expunging reaches history and its manifest, leaving a tombstone
// canon:k8jkfx`, "the same"],
  ],
  ContainerCarried: [
    [`it, or a file in
 *  it, is out of use;`, `it, or a file in
 *  it, is out of use or was expunged;`, "item 606: no archive brings a document back"],
  ],
  carry: [
    [`A covered copy that is not made yet is made. It
 *  is for`, `A covered copy that is not made yet is made, and what an archive holds is kept, as **After waiting** at the head has
 *  it. None of it says whether a document may be published. It is for`, "the flaw on `coverDocument`; and item 606: whose that is"],
    [`(\`archiveEntries\`)`, `(\`archiveEntries\` of \`intake/gathering\`)`, "the item's package"],
  ],
  carriageLapsed: [
    [`that are out of
 *  use;`, `that are out of
 *  use or are held no more;`, "what the code does of an observation expunged"],
  ],
  PrintedDetail: [
    [`It goes by shape (\`found/jurisdictions\`' \`contactFinder\`) and says nothing of whose it is: an office's is found as a
 *  person's is, and only a member can tell.`, `It goes by shape (\`found/jurisdictions\`' \`contactFinder\`) and says nothing of whose it is: an office's is found as a
 *  person's is, and so is the street of a matter that an agenda or a staff report prints; only a member can tell. This is
 *  of what a published case covers, and takes no street out of the lists of what a document names, which keep them
 *  (\`intake/interpretation\`).`, "item 596, `nef1zrp7e`: the lists keep their streets"],
    [`// canon:vdyj3p — The documents a case relies on travel whole and unredacted, but for a person's home address`, `// canon:vdyj3p — The documents a case relies on travel whole and unredacted, but for a person's home address
// canon:vkn739 — No import bulk-copies home addresses or phone numbers, and none is published, but for a home address in two cases`, "the same"],
  ],
  PrintedDetails: [
    [`whether
 *  a machine has read its words, in which case they were looked through too.`, `whether
 *  a machine has read all its words, in which case they were looked through too; what it read of the others was, and more
 *  may stand there.`, "wave 6: read in part is not looked through"],
  ],
  NotLookedThrough: [
    [`no copy can be made of a file of its kind, or it could not be read; the detail is
 *  \`found/redaction\`'s.`, `no copy can be made of a file of its kind, or it could not be read; the detail is
 *  \`found/redaction\`'s, and is left out of a register's kept file.`, "a register's kept file gives nothing"],
  ],
  coverDocument: [
    [`read back before it is kept. The document is
 *  not changed. No place, or a photo, is a defect and throws. */`, `read back before it is kept, and kept as **After waiting** at the head has it; one
 *  is ever kept of the same places, and where another call made it meanwhile that one is answered. The document is
 *  not changed. No place, a photo, or a register's kept file is a defect and throws. */`, "the flaw on it; and a register's kept file has no copy"],
    [`// canon:ebkgzt`, `// canon:2tmbhk — Expunging reaches history and its manifest, leaving a tombstone
// canon:ebkgzt`, "the same"],
  ],
  coveredText: [
    [`since no reading says which of its words stood there. */`, `since no reading says which of its words stood there. What nobody read in the document is in
 *  neither, as it is not in the document's own text. */`, "wave 6"],
  ],
  originalSeal: [
    [`so every case states the same; expunged with the document,
 *  after which nobody can show the original. */`, `so every case states the same, and stays while the document is held
 *  here, whatever a published edition lost of it; expunged with the document, after which nobody can show the original. */`, "item 606"],
  ],
};
export const cut = {};
export const move = {};
export const add = [
  { after: "originalShown", section: "for removal", why: "forgetting a document", text: `/** Takes the handle, the open transaction of the package that expunges a document, which it joins, the document, the
 *  ground, the member and what the litigation hold's check answered, and removes all that is held here of it, leaving a
 *  tombstone for each table: its marks, the record of its copies and of what each covered, what it held as an archive, and
 *  the secret of its seal. The files of its copies go at the consumer's next run. A document cut or made from it that
 *  counted as fetched by it alone is a member's from then on, and a cleaned copy of it is asked for. It is given to
 *  \`registerDocumentForgetter\` of \`intake/withholding\`, where a refusal is thrown, so that nothing is removed. */
// canon:2tmbhk — Expunging reaches history and its manifest, leaving a tombstone
// canon:d5kpaf — An expunging leaves a tombstone, never the content
export declare const forgetRenditions: (
  renditions: Renditions,
  tx: Transaction,
  document: Id<string>,
  ground: ExpungeGround,
  by: Actor,
  hold: HoldAnswer,
) => Outcome<true, GroundIncomplete>;` },
];
