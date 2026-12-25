// Every change of an item's text, old for new. What isn't here stands word for word.
const M = "// canon:mtb4xp — A published edition is deleted where a court orders it or its material is unlawful to hold, and a later edition can say why";
const D = "// canon:693q64 — x";
export const edits = {
  // ---- slice/public-docket ----
  MaterialUnderOrder: [
    ["by whichever part and under whichever fingerprint, or a\n *  file", "by whichever part and under whichever fingerprint, or one\n *  of the same bytes, or a file"],
    ["// canon:0dzqr5", "// canon:7g44pt — x\n// canon:0dzqr5"],
  ],
  MaterialUnlawful: [
    ["under whichever fingerprint, or a file, that made an edition or an entry's copy unlawful to\n *  hold, and no owner has let it in again (`letInAgain`). The detail names it as the act states it (`file`), the entry\n *  that deleted for it (`order`) and the file then given as the cause (`cause`).",
      "under whichever fingerprint, or one of the same bytes, or a file that went with it, that was\n *  deleted from an edition or an entry as unlawful to hold, and no owner has let it in again (`letInAgain`). The detail\n *  names it as the act states it (`file`), and the entry that deleted it (`order`)."],
    [M, "// canon:xxcn1b — x"],
  ],
  FileBeingDestroyed: [
    ["was carried by an edition since deleted and not yet destroyed, or was destroyed,", "went with something deleted and isn't yet destroyed, or was destroyed,"],
    ["(`dropCarried`)", "(`dropCarried` of `slice/publication`)"],
    [M, `${M}\n${D}`],
  ],
  RefusalDetail: [["  readonly cause?: Sha256Hex;\n", ""]],
  readyEntry: [["as\n *  `readyEdition` does.", "as\n *  `readyEdition` of `slice/publication` does. The file is asked of the published files, by the slot."]],
  OrderedPart: [
    ["and the order withholds both, in every edition and entry that has\n *  it,", "or be brought in twice as documents of the same bytes, and the order withholds each, in every edition and entry that has\n *  it,"],
    ["A redacted copy that the team keeps as a document of its own is named by itself.", "A redacted copy that the team keeps as a document of its own is named by itself, and so is a file\n *  cut from a document and filed as one, such as a register's, whose rows an edition may print."],
  ],
  OrderEffect: [
    ["it is the ground\n *  on which an owner then deletes each edition it reaches, whole, by an entry for each (`EntryBody`'s `deletion`).",
      "it is the ground\n *  on which an owner then deletes what it names, by an entry of theirs (`DeletionGround`)."],
    [M, D],
  ],
  CourtOrder: [["An edition deleted under an order is not brought back by its end.", "What was deleted under an order is not brought back by its end."]],
  DeletionGround: [
    ["/** Why an edition is deleted: a court order requires it, named by the docket entry that names the order, whose effect is\n *  `delete` and which reaches something the edition carries; where the order names the edition before it, or the whole of\n *  its text, what this one says again of that one is withheld and is no such ground, and where it names a field, a\n *  document or a finding's text, whatever says it again is; or the edition carries material that is unlawful to possess, which is the\n *  owner's judgment and needs no order. The copy an entry carries is deleted on the same two: an order is a ground where\n *  what it requires deleted is that entry, the document it brings or those bytes. There is no other ground. */",
      "/** Why something published is deleted. There are two grounds and no other. A court order that stands requires it, named by\n *  the docket entry that names the order, with the effect `delete` on a part that names it: an edition, by the part\n *  `edition` alone, on its own case's docket; a document, by a part that names that document; an entry's copy, by\n *  a part that names that entry, the document it brings or those bytes. Or the material is unlawful to possess, which is\n *  the owner's judgment and needs no order: that is a ground for a document or a copy, and never for an edition. */"],
    [M, `${M}\n${D}`],
  ],
  EntryBody: [
    ["  /** Something said elsewhere: where it is,",
      "  /** That a response came and was withdrawn by whoever sent it before it was listed, and the day it was withdrawn. It says\n   *  nothing by which the sender or the text could be known: no name, whose response it was, day it came, reason, copy or\n   *  fingerprint. */\n  // canon:39yen6 — x\n  | {\n      readonly kind: \"response_withdrawn\";\n      readonly shelf: \"listed\";\n      readonly withdrawn: EntryDay;\n      readonly says: typeof WITHDRAWN_RESPONSE;\n    }\n  /** Something said elsewhere: where it is,"],
    ["on this ground and for this reason, for anyone to\n   *  read. It says that the edition was published, and never what in it was the cause. It reaches",
      "whole, for the order named and this reason, for\n   *  anyone to read. It says that the edition was published. It reaches"],
    ["      readonly ground: DeletionGround;\n      readonly reason: string;\n    }\n  /** The captured copy that",
      "      readonly ground: Extract<DeletionGround, { is: \"court_order\" }>;\n      readonly reason: string;\n    }\n  /** One document, named by the fingerprint that one of the editions the entry concerns states of it, is deleted from each of\n   *  these that carries it, under whichever fingerprint, on this ground and for this reason, for anyone to read. The editions stay, with a stamp that says so.\n   *  The document goes, and it alone: its original, its copy, its text and each container it came in. What the edition's own\n   *  signed text says of it stays, and so does a table given from it to a calculation, or an order withholds them.\n   *  It reaches no copy that anyone else holds. */\n  // canon:693q64 — x\n  | {\n      readonly kind: \"document_deletion\";\n      readonly shelf: \"listed\";\n      readonly material: Sha256Hex;\n      readonly ground: DeletionGround;\n      readonly reason: string;\n    }\n  /** The captured copy that"],
    ["hold of an order it names. */\n  " + M, "hold of an order it names. */\n  " + D],
  ],
  DocketEntry: [
    ["or, for a withdrawal or an\n *  order alone,", "or, for a withdrawal, an\n *  order or a document's deletion alone,"],
    ["{ kind: \"withdrawal\" | \"court_order\" }>;\n    }\n  | {\n      readonly edition: number;", "{ kind: \"withdrawal\" | \"court_order\" | \"document_deletion\" }>;\n    }\n  | {\n      readonly edition: number;"],
    ["readonly body: Exclude<EntryBody, { kind: \"withdrawal\" | \"court_order\" }>;", "readonly body: Exclude<EntryBody, { kind: \"withdrawal\" | \"court_order\" | \"document_deletion\" }>;"],
  ],
  nextDocketEntry: [
    ["the case's newest edition, which an entry on every edition names. */", "the case's newest edition, which an entry on every edition names, as far as its numbers let it be numbered\n *  (`NumbersStand`): after a later entry found, that one's number and digest are gone on from. */"],
    ["  CaseUnknown\n", "  CaseUnknown | NumbersUnsure\n"],
  ],
  AlreadyDeleted: [["The edition the entry would delete is deleted already, or the copy it would. */", "The edition the entry would delete is deleted already, or the copy, or the document in every edition it concerns. */"], [M, `${M}\n${D}`]],
  EntryFinal: [["a deletion, of an edition or a copy,", "a deletion of any kind,"]],
  OrderUnmatched: [
    ["Or the order a deletion rests on is none that stands now, requires deletion and reaches the edition,\n *  or the copy. */", "Or the order a deletion rests on is no ground for it now (`DeletionGround`). */"],
    [M, `${M}\n${D}`],
  ],
  EntryRefusal: [["  | CauseUnknown\n", "  | MaterialUnknown\n  | BytesUnknown\n  | NumbersUnsure\n"]],
  EntryForeseen: [
    ["each it\n *  concerns;", "each it\n *  concerns, or, for a document's deletion, each of these that carries it;"],
  ],
  appendDocketEntry: [
    ["A deletion stamps its\n *  edition, and from the commit no read gives anything the edition said; what it held is destroyed after, by the\n *  consumer, so its caller then calls `armCaseFiles`. A file that another edition or entry carries stays there, and\n *  stays readable: `whereIs` says beforehand where else each is, and each such edition is deleted by an entry of its\n *  own. The deletion of a copy an entry carries does the same for that one file, and stamps nothing. No signed edition\n *  changes otherwise.",
      "A deletion of an edition\n *  stamps it, and from the commit no read gives anything the edition said; that of a document stamps each edition it\n *  concerns that carries the document, and no read gives a file of it there; that of an entry's copy stamps nothing. What\n *  went is destroyed after, by `slice/publication`, whose `armCaseFiles` the caller then calls. A file that another\n *  edition or entry carries stays there, and stays readable: `whereIs` of `slice/publication` says beforehand where else\n *  each is, and there it is deleted by an entry of its own. No signed edition changes otherwise."],
    ["the project's owners included. */", "the project's owners included. The moves are written, and a\n *  deleted edition's words forgotten, in the same commit, by the slot (`EditionsAsked`). */"],
    [M, `${M}\n${D}`],
  ],
  letInAgain: [
    ["the entry that deleted an edition or a copy, a file given as its cause and the member who lets it in\n *  again, an owner of the project whose case that entry is on, and lifts the refusal of that file and of the document it\n *  is of (`MaterialUnlawful`), or refuses.",
      "the entry that deleted a document or a copy as unlawful to hold and the member who lets it in\n *  again, an owner of the project whose case that entry is on, and lifts the refusal of what that entry deleted\n *  (`MaterialUnlawful`), or refuses; an entry that deleted nothing so is unknown."],
    ["for members to read, so that", "where members read it, so that"],
    [M, "// canon:xxcn1b — x"],
    ["  by: EntryRef,\n  cause: Sha256Hex,\n", "  by: EntryRef,\n"],
    ["CauseUnknown | SignerNotOwner", "EntryUnknown | SignerNotOwner"],
  ],
  orderOver: [
    ["`clearEdition` and `clearEntry` judge by it, and\n *  nothing else judges which documents an order names. The same bytes held as another document they refuse besides, by\n *  each digest the order withholds, which this doesn't tell; where only a sealed form of them was ever published, no such\n *  digest is known here, and they are not found. Internal:",
      "One of the same bytes as a\n *  document it names is that document here, asked for by whoever has not published it yet too. `barsOver` judges by the\n *  same. Internal:"],
  ],
  unlawfulOver: [
    ["the earliest entry that deleted an edition or a\n *  copy for it as unlawful to hold, with the file given as the cause, where no owner has let that in again, or `null`. By\n *  it `clearEdition` and `clearEntry` refuse `material_unlawful`. Internal: a deletion never says to a reader what its\n *  cause was. */",
      "the earliest entry that deleted it, or one of the\n *  same bytes, as unlawful to hold, where no owner has let that in again, or `null`. By it an edition and an entry are\n *  refused `material_unlawful`. Internal: no reader is told that the document given is the one deleted. */"],
    [M, "// canon:xxcn1b — x"],
    ["=> { readonly by: EntryRef; readonly cause: Sha256Hex } | null", "=> EntryRef | null"],
  ],
  Stamp: [
    ["some parts. A deletion's says that the edition was deleted, on what ground and why, or, in the reason's place, the\n *  order that withholds that entry. A stamp stands",
      "some parts. It says what was done, by its effect and its parts, and `why`, in the words by which the order's own entry\n *  says it (`says`), or, in their place, the order that withholds that entry. A deletion's says that the edition was\n *  deleted, on what ground and why, or, in the reason's place, the order that withholds that entry. That of a document\n *  deleted from the edition says which, by the fingerprint the edition states of it, on what ground and why, or the order\n *  that withholds that entry. None changes what the edition concludes, even where what went supported it. A stamp stands"],
    ["\n" + M, `\n${M}\n${D}`],
    ["      readonly ground: DeletionGround[\"is\"];\n      readonly reason: string | { readonly withheld: OrderRef };\n    }",
      "      readonly ground: \"court_order\";\n      readonly reason: string | { readonly withheld: OrderRef };\n    }\n  | {\n      readonly is: \"document_deleted\";\n      readonly entry: number;\n      readonly ground: DeletionGround[\"is\"];\n      readonly says: { readonly material: Sha256Hex; readonly reason: string } | { readonly withheld: OrderRef };\n    }"],
    ["      readonly endedBy: readonly number[];", "      readonly why: string | { readonly withheld: OrderRef };\n      readonly endedBy: readonly number[];"],
  ],
  PublishedEntry: [["  " + M, "  " + D]],
  // ---- slice/publication ----
  PUBLICATION_PACKAGE: [
    ["none can be expunged, but for the texts of\n *  an edition deleted for cause.", "none can be expunged, but for the texts of\n *  an edition deleted whole."],
  ],
  PUBLICATION_READINGS: [
    ["each file of a case file and of the docket, among the published files\n *  or as a text held in a row of its own;", "each file of a case file, among the published files or as a text\n *  held in a row of its own;"],
    ["A text destroyed with its\n *  edition is accounted for", "A text destroyed for cause\n *  is accounted for"],
  ],
  PublicationStart: [
    ["at startup: its own handles;", "at startup: its own handles; the public docket, started before it;"],
    ["  readonly store: PackageStore;", "  readonly docket: PublicDocket;\n  readonly store: PackageStore;"],
  ],
  publicationRebuild: [
    ["Which\n *  document an entry brings, which files were unlawful to hold and what was let in again no text says, and those rows\n *  travel. The\n *  archives of an edition not yet written, and the destruction of one deleted and not yet destroyed, begin again. The",
      "The\n *  archives of an edition not yet written, and the destruction of what was deleted and isn't yet destroyed, begin again. The"],
  ],
  RegistrationRefused: [["A registration with a kernel package was refused;", "A registration with a kernel package, or with the public docket, was refused;"]],
  startPublication: [
    ["file; and returns the handle", "file; and returns the handle"],
  ].slice(1),
  PublishedList: [["  | { readonly of: \"docketOf\"; readonly case: Id<\"CASE\"> }\n", ""]],
  readPosition: [["the list goes on from where such an item would stand.", "the list goes on from where such an item would stand. A\n *  position in a case's docket is `slice/public-docket`'s to read (`readDocketPosition`)."]],
  nextEdition: [
    ["and the new edition may say why in its own statements. */", "and the new edition may say why in its own statements.\n *  Where the numbers of the case aren't sure (`NumbersStand` of `slice/public-docket`) it answers from what is held here,\n *  and `clearEdition` refuses. */"],
  ],
  drawCaseId: [["Nothing is written in the published scope: the id names nothing here", "No case is written in the published scope: the id names nothing here"]],
  EditionRefusal: [["  | MaterialUnlawful\n", "  | MaterialUnlawful\n  | BytesUnknown\n"], ["  | CaseNotDrawn\n", "  | CaseNotDrawn\n  | NumbersUnsure\n"]],
  EditionStale: [],
  clearEdition: [
    ["An edition already published with this text and key is cleared,\n *  but for one since deleted, which is never published again. */", "An edition already published with this text and key is cleared,\n *  but for one since deleted, which is never published again. What it brings is judged by `barsOver` of\n *  `slice/public-docket`, document by document, in either form. */"],
  ],
  carryFile: [],
  publishEdition: [
    ["the project's owners included.\n", "the project's owners included. Of which bytes each\n *  document is, is kept with it, by the docket (`keepBytes`), for judging what is brought later, and is shown to nobody.\n"],
  ],
  armCaseFiles: [["and for what an edition or a copy just deleted held,", "and for what was just deleted,"]],
  whereStands: [
    ["An entry placed before its document was kept with it is\n *  not among them, and is found by its bytes. Internal:", "One whose document was deleted from\n *  it still states it, with no file. Internal:"],
    [M, D],
  ],
  Stands: [["or an entry's was\n *  deleted. */", "or it was\n *  deleted there. */"]],
  casesResting: [
    [" *  by its id or by its bytes, or with a docket entry that brings one, by its id or by its bytes, carried or not, and whose\n *  copy wasn't deleted since. What", " *  by its id or by its bytes, or with a docket entry that brings one, by its id or by its bytes, carried or not, and whose\n *  copy wasn't deleted since (`casesBringing` of `slice/public-docket`). What"],
  ],
  FileDeleted: [
    ["every edition that carried it, and every copy of it an entry carried, has since been deleted\n *  for cause; the detail's `order` is the docket entry that deleted the first of them. */", "wherever it was carried it has since been deleted for cause: the edition whole, the document\n *  it is of, or the copy an entry carried; the detail's `order` is the docket entry that deleted the first of them. */"],
    [M, `${M}\n${D}`],
  ],
  FilePlace: [
    ["that an edition since deleted carried it,\n *  without where in it, and which entry deleted that edition;", "that an edition carried it and was since deleted, or had the document it is of deleted from it,\n *  without where in it, and which entry did that;"],
    ["  | { readonly at: EditionRef; readonly path: string }", "  | { readonly at: EditionRef; readonly path: string }"],
  ].slice(0, 1),
  placesCarrying: [["what an edition or an entry's copy deleted since\n *  carried is not among them,", "what was deleted since, an edition, a document in\n *  one or an entry's copy, is not among them,"], [M, `${M}\n${D}`]],
  destroyedAt: [["a docket entry that deleted an edition or a copy, and", "a docket entry that deleted an edition, a document or a copy, and"]],
  whereIs: [["or had it in an edition since\n *  deleted, so", "or had it before it was\n *  deleted there, so"]],
  CaseArchives: [["give the same bytes. */", "give the same bytes. Once a document is deleted from the edition, each archive that held a file of it is destroyed\n *  and written again without that file, under another digest; the manifest in it is the same, and still lists the file. */"], ["// canon:9wmqq4", `${D}\n// canon:9wmqq4`]],
  CaseFile: [
    ["whatever state the archives are in. */", "whatever state the archives are in, but\n *  what was deleted since, which the manifest still lists: `deleted` gives each such file by its path, with the docket\n *  entry that deleted it, so that a check that misses it can be told why. */"],
    ["  readonly archives: CaseArchives;", "  readonly archives: CaseArchives;\n  readonly deleted: readonly { readonly path: string; readonly by: EntryRef }[];"],
    ["// canon:v29t05", `${D}\n// canon:v29t05`],
  ],
  Move: [
    ["an edition was withdrawn, or deleted;", "an edition was withdrawn, or deleted; a document was deleted from\n *  one, which stands all the same;"],
    [M, `${M}\n${D}`],
    ["export type Move = { readonly case: Id<\"CASE\">; readonly project: Id<string>; readonly at: Instant } & (", "export type Move = { readonly project: Id<string> } & (\n  | EntryMove\n  | ({ readonly case: Id<\"CASE\">; readonly at: Instant } & ("],
    ["  | { readonly happened: \"withdrawn\" | \"deleted\"; readonly edition: number; readonly entry: number }\n  | {\n      readonly happened: \"ordered\";\n      readonly edition: number;\n      readonly by: OrderRef;\n      readonly effect: CourtOrder[\"effect\"];\n    }\n  | { readonly happened: \"entry_placed\"; readonly entry: number; readonly kind: EntryBody[\"kind\"] }\n", ""],
    ["\"written\" | \"stopped\" }\n);", "\"written\" | \"stopped\" }\n    ))\n);"],
  ],
  publishedRemovedUnderHold: [
    ["a page of the deleted editions whose files and texts were\n *  destroyed while", "a page of what was deleted, an edition whole or one document of it,\n *  and was destroyed while"],
    ["one for each edition,\n *  however many files it had, written with the first removal made so; with its project,", "one for each,\n *  however many files it had, written with the first removal made so; with the document's fingerprint, or `null` for an\n *  edition, its project,"],
    ["    readonly edition: EditionRef;\n", "    readonly edition: EditionRef;\n    readonly material: Sha256Hex | null;\n"],
    [M, `${M}\n${D}`],
  ],
};
// The start, whose consumer now destroys a document alone too.
edits.startPublication = [
  ["Takes what publication is given; registers `CASE_KIND`", "Takes what publication is given; fills the docket's slot (`registerEditions`); registers `CASE_KIND`"],
  ["`deleted-editions`, which destroys what an edition deleted for cause held;", "`deleted-editions`, which destroys what was deleted for cause;"],
  ["removes every text and file the edition carried that no edition still standing and no docket entry carries, its\n *  archives and any upload of one under way, and says that it has done so only once the last is gone.",
    "removes every text and file that a deleted edition carried and that no edition still standing and no docket entry\n *  carries, its archives and any upload of one under way, and says that it has done so only once the last is gone. Of a\n *  document deleted from an edition that stays it removes likewise each file of that document, and each archive that held\n *  one, which `case-files` then writes again without it."],
  [M, `${M}\n${D}`],
];
for (const k of Object.keys(edits)) if (edits[k].length === 0) delete edits[k];
