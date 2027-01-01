// The contract of `slice/docket-documents`: whether a document may go out on a published case's public docket, and in
// which copy. It is asked by `slice/docket`, for what a filing rests on and for what an owner brings of their own, and
// knows of no filing: it is told as what the document goes, on which case's docket, and the name of whoever sent it.
// What a filing itself has against it is the docket's, and so is who sees one, and what a response or a statement tells
// of anyone's home (`HomeDetails` there): here that is judged of what the team adds alone. What an entry then says of
// the document is told here, exactly as `slice/public-docket` carries it.
//
// It lives in the meaning scope. It has no table, no op and no consumer, and raises no item: all it says it reads anew
// each time from the packages beneath it.
//
// Rule: a standard that is sold. What a document holds of a standard whose text isn't known to be free goes by one
// judgment, that a published case is held to too (`registerSoldTexts`). It can't be told of a file whose words aren't all
// read, or that has other files in it, or may, until a member who opened it says (`saySoldText` of `slice/renditions`).
// What a standard repeats of a text that is free, as of a law, counts for nothing. Where the team declared only some
// passages as a standard's text, only a member can say whether these are all of it, so each file that quotes them all is
// looked at once.
//
// So that none goes in chapters, each is judged beside what is public already, and by whoever published it. A response
// or a statement goes by its own file, with every file in it: that is one sending. Only a member's word holds it back
// for what the same sender, known by the name alone, has on that docket already, and it is asked once: where this one
// adds text of a standard that isn't public there and brings that to nearly all of it, or where that can't be told. It
// can't once a file that is public there, or this one, couldn't be read or has others in it, whenever published, until a
// member's word on that file alone says that no such text is in it: then each later one that adds a line is looked at
// with all of these. The word is of these files together, and says nothing of any one. What the team adds is judged
// beside all that it published of that case, in every edition and on the docket, as one publication: what adds text to
// half of a standard, or brings it there, is held, and what adds text waits for a word on each public file that can't be
// told. A public file expunged since, with every word on it, can't be told while its published copy stands: it holds
// what the team adds, and is left out of a sender's look. Another case is another publication. What waits, or was
// declined, listed as received or kept to the record, isn't public and counts for nothing.
//
// | The document of | Barred | Goes |
// |---|---|---|
// | a response, a statement | where a whole copy of one is in it, or a member says that it makes one up with what is there (`holds_whole_standard`): a receipt is fitting | with a quotation or any part of one, as it was sent |
// | an outcome, a disclosure, or an owner's own | where a case would hold it to passages, or its text makes up half of one with what the team published of the case (`holds_unfree_text`) | with none |
// | any of these | where that can't be told and no member's word answers (`standard_not_looked_for`) | |
// | a reaction | never by this | nothing of it does |

import type { Attesting } from "@civicsmith/intake-attestations";
import type { Capturing, InformationId } from "@civicsmith/intake-capture";
import type { FileSafety } from "@civicsmith/intake-file-safety";
import type { Sources } from "@civicsmith/intake-sources";
import type { Branded, GradeLetter, Id, Outcome, Sha256Hex } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import type { RecordHold } from "@civicsmith/kernel-record";
import type { Actor, Clock, MeaningScope, PackageDeclaration } from "@civicsmith/kernel-store";
import type { EntryCapture, EntryRef, PublicDocket } from "@civicsmith/slice-public-docket";
import type { Publication } from "@civicsmith/slice-publication";
import type { PrintedDetail, Renditions, WhereToGet } from "@civicsmith/slice-renditions";
import { documentBars as documentBarsImpl } from "./src/bars.ts";
import { captureTold as captureToldImpl } from "./src/capture.ts";
import { contactsIn as contactsInImpl } from "./src/contacts.ts";
import { copiesFor as copiesForImpl } from "./src/copies.ts";
import { DOCKET_DOCUMENTS_PACKAGE as DOCKET_DOCUMENTS_PACKAGEImpl } from "./src/declare.ts";
import { knownNow as knownNowImpl, mayGo as mayGoImpl, weighDocument as weighDocumentImpl } from "./src/going.ts";
import {
  lookOf as lookOfImpl,
  registerSoldTexts as registerSoldTextsImpl,
  wholeStandardIn as wholeStandardInImpl,
} from "./src/sold.ts";
import { startDocketDocuments as startDocketDocumentsImpl } from "./src/state.ts";
import { nameCompared as nameComparedImpl } from "./src/values.ts";

// ---- binding ----

/** What this package declares to the store: its name, the meaning scope, no table, no id kind, and its dependencies. */
// canon:x5344y — Every package declares its scope, and the store hands out handles by scope
export const DOCKET_DOCUMENTS_PACKAGE: PackageDeclaration<MeaningScope> = DOCKET_DOCUMENTS_PACKAGEImpl;

/** The handle, given by the composition root to `slice/docket` and to `slice/case-checks`. */
export type DocketDocuments = Branded<object, "DocketDocuments">;

/** What it is given at startup. What it asks of each handle: of sources, whether a document's giver may be shown; of
 *  capture, how it came; of attestations, its archive copy; of file safety, whether it is in use; of renditions, the
 *  copy in which it travels; of the public docket and of publication, what is public there already. */
// canon:kr2j97 — Code is safe for Workers: no state between requests, no lost promises, clock and randomness passed in
export type DocketDocumentsStart = {
  readonly record: RecordHold;
  readonly sources: Sources;
  readonly capturing: Capturing;
  readonly attesting: Attesting;
  readonly safety: FileSafety;
  readonly renditions: Renditions;
  readonly docket: PublicDocket;
  readonly publication: Publication;
  readonly clock: Clock;
};

/** Takes what this package is given, and returns the handle. Called once by the composition root, at startup, before
 *  `slice/docket`, and before `slice/case-checks`, which fills its slot as it starts (`registerSoldTexts`). */
export const startDocketDocuments: (start: DocketDocumentsStart) => DocketDocuments = startDocketDocumentsImpl;

// ---- what is asked of ----

/** As what a document goes, by the kind of its filing (`FilingKind` of `slice/docket`). An owner's own goes as a
 *  disclosure. */
export type GoesAs = "response" | "statement" | "reaction" | "outcome" | "disclosure";

/** A document that is to go on a case's docket: as what; on which; and, of a response or a statement, the name of
 *  whoever it is from, `null` where that isn't told or it is anything else. */
export type DocumentAsked = {
  readonly document: InformationId;
  readonly as: GoesAs;
  readonly case: Id<"CASE">;
  readonly sender: string | null;
};

/** Takes a name, and returns it as two are compared: the same letters, however they were typed or spaced. */
export const nameCompared: (name: string) => string = nameComparedImpl;

/** What a document that the team adds to a docket prints of where a person lives and how to reach them, as whoever
 *  looked in it reads it, in the names of an archive's files too. An office's, an organization's or a place's address and
 *  number are none:
 *  - `none`: no home address, and no person's telephone number;
 *  - `covered`: the document is itself a redacted copy, or is a photo that goes as a copy in which areas members marked
 *    are covered (`mayGo`), and each of these is covered in it. Of a file cut from a redacted archive, perhaps
 *    unchanged from the original, a member who finds nothing left uncovered in it says `none`;
 *  - `to_cover`: a person's home address or telephone number stands in it. A redacted copy is to stand in its place
 *    (`restateFiling` of `slice/docket`), or, of a photo, its area is to be marked;
 *  - `private_list`: it lists private persons by race, sex, age or the like. Then no copy of it goes;
 *  - `public`: that anybody can get it, and where; and beside it, in `home`, one of the first three, or `null` where
 *    nobody has looked for a home address or a number yet, which holds it. That it lists private persons then doesn't
 *    hold it, and its docket entry says where the original can be got. Nobody checks this, and an owner is told who said
 *    it, and where, before they sign (`PublicBySaid`).
 *
 *  A photo's mark says too that anybody can get it (`markPhoto` of `slice/renditions`). Then the copy that goes covers
 *  the areas marked as home details and no other, and one of the first three is asked for here all the same. Of a
 *  document that was public by the record (`wasPublic`, there too) none of this holds it, and nobody need say it.
 *
 *  Said of any other document, or of a photo in whose copy nothing is covered, `covered` is read as `to_cover`. It is a
 *  member's word, and doesn't settle what a machine finds in the document's text (`ContactsLooked`). */
// canon:6mfsp9 — A document that lists private persons by race, ethnicity, sex, age or the like is published with a case where it was public, and not at all where it wasn't
// canon:vkn739 — No import bulk-copies home addresses or phone numbers, and none of a person's is published but as a public document itself prints it
export type HomeDetailsPrinted =
  | { readonly is: "none" | "covered" | "to_cover" | "private_list" }
  | { readonly is: "public"; readonly where: WhereToGet; readonly home: "none" | "covered" | "to_cover" | null };

/** What is said of a document beside it: where it came from, as the public docket is to say it, `null` for the address
 *  it was captured at, by an arrival that came from no person; and, of what the team adds, what it prints of anyone's
 *  home, `null` where nobody has looked. Of anything else `printed` isn't read. */
export type DocumentSaid = {
  readonly origin: string | null;
  readonly printed: HomeDetailsPrinted | null;
  readonly looked?: readonly ContactSaid[];
};

// ---- what a machine finds of a person's home ----

/** What a member says of one thing that a machine found in a document: why it is no person's home address and no
 *  person's own telephone number, as an office's isn't. `key` is the find's (`ContactsLooked`). */
// canon:vkn739 — No import bulk-copies home addresses or phone numbers, and none of a person's is published but as a public document itself prints it
export type ContactSaid = { readonly key: string; readonly why: string };
/** What a machine found in the text of a document that would be carried in public, as it now stands, a redacted copy as
 *  that copy: each thing that reads as a street address or a telephone number, by the same look as a case's
 *  (`printedDetails` of `slice/renditions`), whosever it is, with its words and why a member says that it is no
 *  person's, `null` where nobody has: then it holds the document (`contact_unsaid`) until it is covered in a copy or
 *  somebody says why. `unread`: what no machine could look through, `all` of it or a `part`, a picture or figures under
 *  a heading that wasn't read: a member looks there; or `not_now`, where its file couldn't be had just then, or it was out
 *  of use, which holds it until it can (`contacts_not_looked`). `readsStreets`, as `PrintedDetails` there has it. */
// canon:vkn739 — No import bulk-copies home addresses or phone numbers, and none of a person's is published but as a public document itself prints it
// canon:grd3vj — The member is told what a redacted copy leaves out unmarked, and where it may show words nobody could read
export type ContactsLooked = {
  readonly found: readonly {
    readonly key: string;
    readonly what: PrintedDetail["what"];
    readonly words: string;
    readonly why: string | null;
  }[];
  readonly unread: "all" | "part" | "not_now" | null;
  readonly readsStreets: boolean;
};
/** Takes a document as it is asked of, what is said beside it, and what is known, and returns what a machine found in it;
 *  `null` where it wasn't looked through (`copiesFor`), and where none is looked for: of a reaction, whose text is never carried, of a photo that the team adds, whose
 *  marks say it, and of a document that was public by the record. It waits for nothing. */
export const contactsIn: (
  asked: DocumentAsked,
  said: DocumentSaid | null,
  known: DocumentsKnown,
) => ContactsLooked | null = contactsInImpl;

// ---- what keeps one back ----

/** What of a document keeps it from going out whole as things stand:
 *  - `document_not_in_use`: it is out of use, as one that waits for its safety check is;
 *  - `document_limited`: it is limited to projects, and so not public whole;
 *  - `document_gone`: it is no longer held;
 *  - `source_protected`: for anything but a response, it came from a person whom nothing allows showing, or nobody has
 *    said who gave it, or a withdrawal of theirs waits in the inbox until a member records it. So does what can't be
 *    asked of these. Of a response the docket judges it;
 *  - `contact_unsaid`: a machine found in its text what reads as a street address or a telephone number, and nobody has
 *    said why it is no person's (`ContactsLooked`);
 *  - `contacts_not_looked`: it couldn't be looked through for these just now, since its file couldn't be had, or
 *    it was out of use then; it isn't said beside `document_not_in_use`;
 *  - `home_not_looked_for`, `home_to_cover`: it is a document the team adds in which nobody has looked for a home
 *    address or a person's telephone number, or in which one is still to be covered (`HomeDetailsPrinted`);
 *  - `private_list`: it is one that wasn't public and lists private persons by race, sex, age or the like (the same);
 *  - `photo_unchecked`, `copy_being_made`, `copy_impossible`: it is a document the team adds, or what a statement rests
 *    on, and the copy that goes in place of a file a member supplied and of every photo can't go: it is a photo that
 *    wasn't public and no member has checked; the copy is still being made, or it is an archive kept back by what passes
 *    by itself (`passes` of `Carried` in `slice/renditions`); or none can be made, so that another file is the way on, as
 *    of a link alone and of a file that no case would carry in any form, as a register's kept file;
 *  - `photo_not_coverable`: it is a photo whose file is saved in a way in which no copy of it, or none with an area
 *    covered, is made, as a progressive JPEG: the same photo saved as a plain JPEG or PNG is the way on;
 *  - `holds_whole_standard`: it is a response or a statement, and a whole standard that is sold bars it (rule: a
 *    standard that is sold), so that a receipt alone may be placed;
 *  - `holds_unfree_text`: it is a document the team adds, and such a standard's text bars it (the same rule): another
 *    file, or none, is the way on;
 *  - `standard_not_looked_for`: it can't be told whether what bars its kind of the two stands in it, and no member has
 *    opened it, with those of `lookWith` (`LookAsked`), and said. It isn't said beside `document_not_in_use`,
 *    `copy_impossible` or `photo_not_coverable`;
 *  - `archive_copy_missing`: it is a reaction with no copy in a public archive;
 *  - `origin_missing`: it has nothing to say where it came from;
 *  - `kind_not_read`: what kind of file would go couldn't be read just now, since the file couldn't be had. It is said by
 *    `mayGo` alone, and beside none of these. */
// canon:81qzj2 — Nothing captured is read, searched, cited or published until it has a file safety verdict
// canon:yz1ber — There are no confidential docket entries
// canon:877fx6 — Consent is obtained for any source identity a case would reveal
// canon:jp8djv — A withdrawal waiting in the inbox holds publication
// canon:41fn5w — A public "Reactions elsewhere" entry shows date, source, links and a summary in the team's words, never the article whole
// canon:8z96g9 — Every docket entry is dated, attributed, names its edition and has a captured copy; checks are on form, never merit
// canon:vkn739 — No import bulk-copies home addresses or phone numbers, and none of a person's is published but as a public document itself prints it
// canon:k8jkfx — A relied-on photo travels with members' marked areas covered, a member's document cleaned, and every published picture without camera details
// canon:86xy7f — An outsider's reply that holds a whole standard that is sold is listed as received, without its text, and the sender asked to send it again without it
// canon:z2ae71 — A publication quotes no more of a copyrighted standard than the passages a finding relies on
export type DocumentBar =
  | "document_not_in_use"
  | "document_limited"
  | "document_gone"
  | "source_protected"
  | "home_not_looked_for"
  | "home_to_cover"
  | "contact_unsaid"
  | "contacts_not_looked"
  | "private_list"
  | "photo_unchecked"
  | "copy_being_made"
  | "copy_impossible"
  | "photo_not_coverable"
  | "holds_whole_standard"
  | "holds_unfree_text"
  | "standard_not_looked_for"
  | "archive_copy_missing"
  | "origin_missing"
  | "kind_not_read";

/** What was asked of documents before they are judged: the copy in which each would go, and what stands in it of a
 *  standard that is sold. It is held for one call and kept nowhere. */
export type DocumentsKnown = Branded<object, "DocumentsKnown">;

/** Takes a call's context, what selects the things to be judged, and which documents each selection asks of; and returns
 *  the last selection with what is known of them. Each document is read through for what a machine finds of homes and
 *  telephones, unless `looks` is `false`, as for a list, whose documents may be many: then none of that is known, and
 *  `documentBars` doesn't tell what bars one for it. Which copy would go may have to be waited for, and what is selected may
 *  be another by then: so it is selected anew after each wait, until there is nothing left to ask. What it returns is of
 *  the turn it returns in. */
export const copiesFor: <T>(
  documents: DocketDocuments,
  ctx: CallContext,
  select: () => T,
  among: (selected: T) => readonly DocumentAsked[],
  looks?: boolean,
) => Promise<{ readonly selected: T; readonly known: DocumentsKnown }> = copiesForImpl;

/** Takes a call's context, a document, what is said beside it, `null` where that isn't told, and what is known, and
 *  returns everything that keeps it back now, each once; of one no longer held that alone. Where nothing is told of what
 *  is said, neither is what bars it for that, nor is a copy judged that wasn't asked for. It waits for nothing. */
export const documentBars: (
  documents: DocketDocuments,
  ctx: CallContext,
  asked: DocumentAsked,
  said: DocumentSaid | null,
  known: DocumentsKnown,
) => readonly DocumentBar[] = documentBarsImpl;

/** What is told of a document's capture: its grade, `null` once it is no longer held; and its copy in a public archive,
 *  which of one captured from such an archive is the copy there, else the newest that one made of its address, or of
 *  that of the archive file it was cut from, `null` for none. */
export type CaptureTold = { readonly grade: GradeLetter | null; readonly archived: string | null };

/** Takes a call's context and a document, and returns what is told of its capture. It waits for nothing. */
// canon:8ja28f — An outside response is captured with its grade and an archive copy, and a member chooses where it goes, with a reason
export const captureTold: (documents: DocketDocuments, ctx: CallContext, document: InformationId) => CaptureTold =
  captureToldImpl;

// ---- a standard that is sold ----

/** What is told of a member's look that a document waits for (`standard_not_looked_for`):
 *  - `said_before`: a member's word on this file, given on none that the call may not see, doesn't answer: it wasn't of
 *    just the files that are to be opened now, or another standard was declared since;
 *  - `each_alone`: a word is wanted on each file of `lookWith` by itself, and none on this one;
 *  - `one_not_yours`: another file is to be opened too, public there, which the call may not see in the record, so that
 *    its word can't answer: a member who may see them all gives it. Which file it is isn't told;
 *  - `one_nobodys`: another file of theirs is public there that nobody can open now, so the word is of the others, given
 *    with `lookLacking`, and none that was given without just the same files answers. */
// canon:86xy7f — An outsider's reply that holds a whole standard that is sold is listed as received, without its text, and the sender asked to send it again without it
// canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
export type LookTold = "said_before" | "each_alone" | "one_not_yours" | "one_nobodys";

/** The look that a document waits for: the documents that are public there and that a member opens with this one, to say
 *  of all of them together whether a whole standard is in them (`saySoldText` of `slice/renditions`), or, of the team's,
 *  of each by itself, none where nobody has to look at another, and none that the call may not see; the mark of those
 *  public there that nobody can open, `null` for none, which that word is given with (`lacking`); and what is told of
 *  the look. */
export type LookAsked = {
  readonly lookWith: readonly Id<string>[];
  readonly lookLacking: Sha256Hex | null;
  readonly lookTold: readonly LookTold[];
};

/** Takes a call's context, a document, what is known and what bars it, and returns the look it waits for; nothing in it
 *  where it waits for none. It waits for nothing. */
export const lookOf: (
  documents: DocketDocuments,
  ctx: CallContext,
  asked: DocumentAsked,
  known: DocumentsKnown,
  bars: readonly string[],
) => LookAsked = lookOfImpl;

/** Takes a document and what is known, and returns whether a whole copy of a standard that is sold is in a response or
 *  a statement, `null` where that can't be told; `false` of anything else (rule: a standard that is sold). */
// canon:8ghvb1 — Undetermined is a first-class answer
export const wholeStandardIn: (asked: DocumentAsked, known: DocumentsKnown) => boolean | null = wholeStandardInImpl;

/** What is known of the text of a standard that isn't known to be free in a document: `heldBack`, whether a published
 *  case would hold the document to the passages relied on, for what the team published of it already too; and `whole`,
 *  whether a whole copy of one is in it, or by a member's word is made up with what its sender has there. Each is `null`
 *  where it can't be told and no member's word answers, and `lookWith` then names what is opened with it, of what the
 *  sender has there, or, once a team's own file is answered for, of what the team published of the case; `lacking` is the
 *  mark of what is public there and left out, since nobody can open it, the same for the same files, `null` for nothing.
 *  The first two are `false` where the team never held such a standard. */
// canon:8ghvb1 — Undetermined is a first-class answer
export type SoldTextKnown = {
  readonly heldBack: boolean | null;
  readonly whole: boolean | null;
  readonly lookWith: readonly Id<string>[];
  readonly lacking: Sha256Hex | null;
};

/** Takes documents that are held, each with whether its own file would go or a copy, and whose it is: the team's, on
 *  the docket of that `case`; or an outsider's, `sentHere` giving the documents of theirs that are public there, one
 *  expunged since too (rule: a standard that is sold). It answers what is known of each now, in that order. It waits
 *  for nothing, but reads again the words of what it is asked of and, where one shares a line with a standard, of what
 *  is public there and of each free norm held. It applies no sight: `slice/docket` asks of nothing that the call may not
 *  see, and `lookOf` shows of `lookWith` what the member may. */
export type SoldTextReader = (
  documents: readonly ({ readonly document: Id<string>; readonly itself: boolean } & (
    | { readonly case: Id<"CASE"> }
    | { readonly sentHere: () => readonly Id<string>[] }
  ))[],
) => readonly SoldTextKnown[];

/** What tells of a standard's text is already registered. */
export type SoldTextsRegistered = "sold_texts_registered";

/** Takes what tells of a standard's text in documents, and registers it; there is one. It is for `slice/case-checks`, so
 *  that docket and case go by one judgment. Until then no document goes but a reaction's. */
// canon:86xy7f — An outsider's reply that holds a whole standard that is sold is listed as received, without its text, and the sender asked to send it again without it
// canon:z2ae71 — A publication quotes no more of a copyrighted standard than the passages a finding relies on
export const registerSoldTexts: (
  documents: DocketDocuments,
  reads: SoldTextReader,
) => Outcome<true, SoldTextsRegistered> = registerSoldTextsImpl;

// ---- whether it may go ----

/** What was weighed of a document: all of it that only waiting could tell, and since when. It is held for one call and
 *  kept nowhere. Made only by `weighDocument`. */
export type DocumentWeighed = Branded<object, "DocumentWeighed">;

/** Takes a call's context, a document, and whether what is published is to state it, which a receipt doesn't; and works
 *  out which copy of it would go now, whether that can be made, what kind of file it is by its bytes, and, of a reaction,
 *  whether its own fingerprint may be stated. It may wait. It draws the secret of a sealed fingerprint where one is needed, so that judging writes nothing. */
// canon:k8jkfx — A relied-on photo travels with members' marked areas covered, a member's document cleaned, and every published picture without camera details
// canon:yq4kcs — Only the submitter redacts its own material
export const weighDocument: (
  documents: DocketDocuments,
  ctx: CallContext,
  asked: DocumentAsked,
  states: boolean,
) => Promise<DocumentWeighed> = weighDocumentImpl;

/** Takes what was weighed and the document as it is asked of now, and returns what is known of it: the
 *  copy as it was weighed, and what stands in it of a standard that is sold as things are now. It waits for nothing. */
export const knownNow: (documents: DocketDocuments, weighed: DocumentWeighed, asked: DocumentAsked) => DocumentsKnown =
  knownNowImpl;

/** Who said that anybody can get the original of what goes, and where, which nothing in the record shows: of a photo by
 *  its mark; else of a filing's document, the first since whom the filing has said so of it, whoever restated the rest;
 *  or of an owner's own, that owner. */
// canon:6mfsp9 — A document that lists private persons by race, ethnicity, sex, age or the like is published with a case where it was public, and not at all where it wasn't
export type PublicBySaid = { readonly member: Actor; readonly where: WhereToGet };

/** What goes of a document:
 *  - `brings`: the document whose captured copy the entry states, carried or not, as `EntryFacts` of
 *    `slice/public-docket` is given it;
 *  - `captured`: that copy exactly as the entry states it, its fingerprint sealed where another file goes in its place,
 *    and, where none is carried, of every document that a case would state by a sealed one alone; and, of anything
 *    carried but a response, where anybody can get the original, as `publicBy` has it; and the kind of the file carried
 *    (`EntryCapture.kind`), read from its bytes as it was weighed, whatever its name or its sender says;
 *  - `file`: the file the entry carries, by its digest and size; whether it was fetched signed in, or that can't be
 *    told, so that it may hold a key to that session; and whether someone supplied it, or that can't be told, as where
 *    what it was made from is held no more; and, of what the record doesn't show to have been public, who said that
 *    anybody can get it, `null` where nobody did. `null` where none is carried, as for a reaction. A response goes as it
 *    was sent. Of a statement whose file a member supplied, and of a document the team adds, it is the copy that a case
 *    would carry, but of a photo public by a member's mark alone (`HomeDetailsPrinted`). */
// canon:8z96g9 — Every docket entry is dated, attributed, names its edition and has a captured copy; checks are on form, never merit
// canon:ycvscw — The member who approves publication judges a document that was fetched signed in
export type DocumentGoes = {
  readonly brings: InformationId;
  readonly captured: EntryCapture;
  readonly file: {
    readonly sha256: Sha256Hex;
    readonly bytes: number;
    readonly signedIn: boolean;
    readonly supplied: boolean;
    readonly publicBy: PublicBySaid | null;
  } | null;
};

/** What keeps a document from going now:
 *  - `bar`: something of it (`DocumentBar`);
 *  - `unlawful`: it, or one of the same bytes, was deleted from an edition or an entry as unlawful to hold, and no owner
 *    has let it in again (`unlawfulOver` of `slice/public-docket`): the entry that deleted it. That it is of this
 *    document is told to members alone;
 *  - `weighAgain`: another copy of it would go now than was weighed, or another document. */
// canon:xxcn1b — A document deleted as unlawful to hold is refused when it is brought again, unless an owner records a reason
export type DocumentWhy =
  { readonly bar: DocumentBar } | { readonly unlawful: EntryRef } | { readonly weighAgain: true };

/** Takes a call's context; what was weighed; the document as it is asked of now, with what is said beside it, `null`
 *  where that isn't told; and who said that anybody can get it, `null` where nobody did; and answers whether it may go
 *  out at this instant: what goes, or everything that stands in the way, never only the first. It is the one judge of a
 *  document. It waits for nothing, and never says that one may go where a question under it couldn't be answered.
 *  `clearEntry` of `slice/public-docket` judges what was deleted as unlawful to hold again. */
// canon:81qzj2 — Nothing captured is read, searched, cited or published until it has a file safety verdict
// canon:xxcn1b — A document deleted as unlawful to hold is refused when it is brought again, unless an owner records a reason
export const mayGo: (
  documents: DocketDocuments,
  ctx: CallContext,
  weighed: DocumentWeighed,
  asked: DocumentAsked,
  said: DocumentSaid | null,
  publicBy: Actor | null,
) =>
  | ({ readonly may: true } & DocumentGoes)
  | { readonly may: false; readonly why: readonly [DocumentWhy, ...DocumentWhy[]] } = mayGoImpl;
