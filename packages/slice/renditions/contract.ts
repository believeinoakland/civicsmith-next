// The contract of `slice/renditions`: what is made from a document and is never evidence. A picture of a part, and a
// translation of a passage, both made as they are asked for and kept nowhere; members' marks on photos; their words on
// what of a standard that is sold stands in a file; the copies in which a photo, a member's document, and a document with something of a person in it travel in a published case; what
// reads as a person's address or number in a document; and the secret that seals an original's fingerprint. The
// passages themselves, and members' own accounts, are `slice/content`'s. It lives in the corpus.
//
// **Never evidence.** None of these is a capture or content, and none is graded or can be cited. A picture and a
// translation say what they were made from; a copy is asked for, and told of, by its document. All are made by this
// program, but a translation, which names its model. The file of a copy is made of its document's file and never of the
// text read of it, so a new reading changes none; the text that goes with a covered copy is read from that
// copy's own file, and leaves out what it can't vouch for (`coveredText`).
//
// **Sight and use.** A document the call may not see answers exactly as one that is not held, in every item that takes
// a context. Whether the file may be used is asked at each use, and of a file read a part at a time at each part: one
// held out of use gives no picture, no words and no copy, whatever was made before. No answer says which case relies on
// a document, or that any does: what a case covers in one is kept by the package that prepares it, and is given here at
// each asking.
//
// **After waiting.** Once a call has waited, for a file to be read, made or put, or for words to be translated, it asks
// again, in the very turn that writes or answers, whether the document or the observation is still held, seen and in
// use. Where it is not, nothing is written, nothing of it is given, and the answer is what it would be if it were asked
// then. So nothing made of a document outlives its expunging, and none of it is shown to whoever may see it no more. A
// mark, or its withdrawal, recorded before such a wait stands: the act answers the photo as it stands then, or, to a
// call that sees it no more, as one that is not held.
//
// **A register's kept file** gives no picture here, is not looked through, and has no copy. A passage of its rows is
// translated as any other is, and a row travels as an extract (`extractOf` of `slice/registers`). What limits the use
// of the rows goes with a picture and a translation of what holds them.
//
// **A document destroyed.** Where one must go from a published edition alone, `slice/publication` destroys what the
// edition carried of it, copy and archive included, and nothing changes here. Where the team may not hold it either, it
// is expunged, and all that is here goes with it (`forgetRenditions`). Nothing here judges whether a document may be
// published: who prepares a case asks `slice/public-docket`, before a copy asked for once more is carried.

import type { Jurisdiction } from "@civicsmith/found-civil-time";
import type { CleanCode, CleanFormat, CoverCode, CropCode, PixelsRefusal, StripCode } from "@civicsmith/found-images";
import type { Extent } from "@civicsmith/found-passages";
import type { RedactableFormat, RedactRefusal, Unseen, UnseenUntold } from "@civicsmith/found-redaction";
import type {
  Capturing,
  DocumentNotInUse,
  DocumentUnknown,
  HeldFrom,
  InformationId,
  NothingCaptured,
  WordsMalformed,
} from "@civicsmith/intake-capture";
import type { AsData, FileSafety } from "@civicsmith/intake-file-safety";
import type { Reviewing } from "@civicsmith/intake-review";
import type { TextKeeping, TextWaiting } from "@civicsmith/intake-text";
import type { RemovalPlace, WithholdingActs } from "@civicsmith/intake-withholding";
import type { ArgumentsMalformed, NotASession, PositionReader } from "@civicsmith/kernel-authority";
import type { Branded, Id, Instant, JsonValue, Outcome, Sha256Hex } from "@civicsmith/kernel-grammar";
import type {
  CallContext,
  DryRunMismatch,
  ForeignCode,
  Op,
  OpNameTaken,
  OpNotOwned,
  PackageOps,
  StandingCheckMismatch,
} from "@civicsmith/kernel-ops";
import type { SchedulerHold } from "@civicsmith/kernel-scheduler";
import type {
  Actor,
  Clock,
  CorpusScope,
  ExpungeGround,
  FileAbsent,
  FileStore,
  FilesUnavailable,
  GroundIncomplete,
  HoldAnswer,
  OwnerReadings,
  PackageDeclaration,
  PackageStore,
  Randomness,
  RangeMalformed,
  Transaction,
} from "@civicsmith/kernel-store";
import type { ExtractedUnit, HomeDetail, LeftOutOfCopy, OriginalSecret } from "@civicsmith/slice-case-facts";
import type {
  Contents,
  ContentUnknown,
  PieceAsked,
  PlaceFinding,
  PlaceMalformed,
  PlaceOutside,
  ProjectNotJoined,
  UseLimit,
} from "@civicsmith/slice-content";
import {
  carriageLapsed as carriageLapsedImpl,
  carry as carryImpl,
  isCalledOpenly as isCalledOpenlyImpl,
  wasPublic as wasPublicImpl,
} from "./src/carrying.ts";
import { readCopy as readCopyImpl } from "./src/copies.ts";
import { coveredText as coveredTextImpl, tellsCovered as tellsCoveredImpl } from "./src/covered-text.ts";
import { coverDocument as coverDocumentImpl, printedDetails as printedDetailsImpl } from "./src/covering.ts";
import {
  copyHolds as copyHoldsImpl,
  howItTravels as howItTravelsImpl,
  markPhoto as markPhotoImpl,
  originalShown as originalShownImpl,
  photoMarks as photoMarksImpl,
  RENDITIONS_PACKAGE as RENDITIONS_PACKAGEImpl,
  saySoldText as saySoldTextImpl,
  soldTextSaid as soldTextSaidImpl,
  translateContent as translateContentImpl,
  withdrawMark as withdrawMarkImpl,
} from "./src/declare.ts";
import { forgetRenditions as forgetRenditionsImpl } from "./src/forget.ts";
import {
  addressKept as addressKeptImpl,
  isWebAddress as isWebAddressImpl,
  privateSite as privateSiteImpl,
} from "./src/kinds.ts";
import { photoSaid as photoSaidImpl } from "./src/marks.ts";
import { pictureOf as pictureOfImpl } from "./src/pictures.ts";
import { RENDITIONS_READINGS as RENDITIONS_READINGSImpl } from "./src/readings.ts";
import { originalSeal as originalSealImpl } from "./src/sealing.ts";
import {
  soldTextAskable as soldTextAskableImpl,
  soldTextLooked as soldTextLookedImpl,
  soldTextWords as soldTextWordsImpl,
} from "./src/sold-text.ts";
import { startRenditions as startRenditionsImpl } from "./src/start.ts";
import { registerTranslator as registerTranslatorImpl } from "./src/translating.ts";
import { MARK_AREAS_MAX as MARK_AREAS_MAXImpl, TRANSLATED_MAX as TRANSLATED_MAXImpl } from "./src/values.ts";

// ---- binding ----

/** What renditions declares to the store and to ops: its name, the corpus, its tables and its dependencies. Every row
 *  about a document names it. The marks on photos, members' words on sold text and the secrets that seal
 *  originals' fingerprints are exported, so that a published case can still be shown to be of its originals; what waits to be made, the record of copies, of
 *  what each covers and of what an archive holds never are, and no copy's file leaves. None of it says who gave the
 *  team a document. */
// canon:kgdkx4 — The corpus: captures, their text and the text index, team-wide and append-only
// canon:j69h1r — An export carries every declared table by its export class, naming what travels without rows
export const RENDITIONS_PACKAGE: PackageDeclaration<CorpusScope> = RENDITIONS_PACKAGEImpl;

/** What renditions' exported rows name, for whoever checks an export: nothing a check follows. Once a team's copy is
 *  put back it has nothing to do over its tables: the consumer makes the copies again as each document comes into use
 *  there. */
// canon:j69h1r — An export carries every declared table by its export class, naming what travels without rows
// canon:v0y95w — A team's copy is put back only into a new and empty Civicsmith, once, after the whole of it is checked there
export const RENDITIONS_READINGS: OwnerReadings = RENDITIONS_READINGSImpl;

/** This package's handle, given by the composition root to the packages that show or carry what is made here. */
export type Renditions = Branded<object, "Renditions">;

/** What renditions is given at startup: its store handle; its own space of the files the system derives
 *  (`kernel/store`'s `derived`), where the copies are kept; the handles of content, capture, the team's review of
 *  captures, what is withheld and removed, file safety and text; its holds on ops and on the scheduler; the reader of a
 *  member's place in a project; the team's jurisdiction, by whose words a street is told; the clock and the randomness.
 *  */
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
 *  (`packageCode`), apart from this one. */
export type RegistrationRefused = "registration_refused";

/** Takes what renditions is given; gives `intake/withholding` `forgetRenditions` (`registerDocumentForgetter`);
 *  registers its consumer; provides every op below; and returns the handle, or refuses. Called once by the composition
 *  root, at startup, after `startContent`, which then fills the slot below. This package is among those that must
 *  forget a document (`WithholdingStart.forgetters`).
 *
 *  `renditions-copies` makes a cleaned copy of every document that needs one as soon as the document is in use, whether
 *  or not anybody relies on it; makes a photo's copy that its mark's act was stopped before making; and removes the
 *  copies no row names. It takes a claim, which expires by itself, before it makes one, writes the row that says a copy
 *  is made last, and tries one whose failure may pass at most three times within an hour, each wait longer than the
 *  last, and then once a day. With nothing to do it wants no wake. */
// canon:m7q03v — What hangs on the alarm
// canon:p5p0rd — Every part of the system that runs unattended assumes it can be stopped at any instant
// canon:c4p7nt — Overlapping executions are normal; an operation that can create something first takes a self-expiring claim
// canon:18rb1g — The marker that says a piece of work is complete is written last
// canon:sdgnch — Each consumer's wake and due are asked afresh at every firing, every arming and every start
export const startRenditions: (
  start: RenditionsStart,
) => Outcome<
  Renditions,
  RegistrationRefused | OpNotOwned | OpNameTaken | DryRunMismatch | StandingCheckMismatch,
  { readonly package?: string; readonly packageCode?: string }
> = startRenditionsImpl;

// ---- a part as a picture ----

/** Why no picture of a place can be given: the code of `found/images`' refusal; or that the place is no picture, its
 *  document being text, or a PDF whose page is no scan, which is looked at in its safe view, or a register's kept
 *  file. */
export type NotPictured = CropCode | PixelsRefusal["code"] | "place_not_a_picture";

/** The picture of a place as it is told of: always a derived rendition, made from the capture and the place, never kept
 *  as evidence and never cited; what it was made from; the digest, size and media type of the picture file; its width
 *  and height; whether it is known to stand upright, `null` where that cannot be told; and the limit on the use of what
 *  stands in the document, `null` for none, whose words are shown with it. */
// canon:xsda2k — A crop shown to a member is a derived rendition and says so
// canon:pnfpzw — The raw bytes as served are the primary evidence, and every derived file says it is derived
// canon:p454x5 — A row from the federal campaign finance register carries a notice of the law's limit on its use, and nothing made from it sells or solicits
export type PictureShown = {
  readonly derived: true;
  readonly of: { readonly capture: Sha256Hex; readonly place: AsData<Extent> };
  readonly digest: Sha256Hex;
  readonly bytes: number;
  readonly mediaType: string;
  readonly width: number;
  readonly height: number;
  readonly upright: true | null;
  readonly useLimit: UseLimit | null;
};

/** No picture can be made; the detail says why. */
export type PictureUnmade = "picture_unmade";

/** Takes the handle, the call's context, a document and a place in it, and returns the picture of that place with its
 *  bytes, or refuses: an image a page paints or a file holds, a page that is a scan, a region of one, or a photo that
 *  is a document. It is made as it is asked for and kept nowhere. It is what a member types from, attests against, and
 *  is shown for an image cited as itself. Where a place lies, and why it is none there, `placeInDocument` of
 *  `slice/content` says. For the edge, which serves it to a member's session alone: the assistant
 *  reads extracted text and never a picture. */
// canon:xsda2k — A crop shown to a member is a derived rendition and says so
// canon:g4r999 — The assistant reads inside a held document only as extracted text, a few pages at a time
// canon:81qzj2 — Nothing captured is read, searched, cited or published until it has a file safety verdict
export const pictureOf: (
  renditions: Renditions,
  ctx: CallContext,
  document: Id<string>,
  place: JsonValue,
) => Promise<
  Outcome<
    { readonly shown: PictureShown; readonly file: Uint8Array },
    | NotASession
    | DocumentUnknown
    | DocumentNotInUse
    | NothingCaptured
    | PlaceMalformed
    | PlaceOutside
    | PictureUnmade
    | FilesUnavailable,
    PlaceFinding & { readonly why?: NotPictured }
  >
> = pictureOfImpl;

// ---- reading a passage in a member's language ----

/** What a translation is asked for: the words; the language to put them in, as a BCP 47 tag; the document they are of,
 *  by which it is judged whether an AI may see them; the project the member works in, `null` for none; and the account
 *  that is to pay, as the assistant's packages name one, `null` for the one they would take by themselves. */
export type TranslationAsk = {
  readonly words: string;
  readonly to: string;
  readonly document: Id<string>;
  readonly project: Id<string> | null;
  readonly account: string | null;
};

/** The translator `slice/assistant` offers. It judges, in the member's own call, whether a model may be given these
 *  words, by this member, for this project, on this account; and answers the translation with the model's name and
 *  version and the language it took the words to be in, or its own code. */
// canon:7rnmsg — Every AI call passes the assistant's one seam, and every read it makes goes through its caller class's ops
// canon:hjk254 — The assistant never reads material under a keep-away limit
export type Translator = (
  ctx: CallContext,
  ask: TranslationAsk,
) => Promise<
  Outcome<
    { readonly text: string; readonly from: string; readonly model: string; readonly version: string },
    ForeignCode
  >
>;

/** A translator is already registered. */
export type TranslatorRegistered = "translator_registered";

/** Takes the handle and the translator, and registers it; there is one. */
// canon:7rnmsg — Every AI call passes the assistant's one seam, and every read it makes goes through its caller class's ops
export const registerTranslator: (
  renditions: Renditions,
  translator: Translator,
) => Outcome<true, TranslatorRegistered> = registerTranslatorImpl;

/** No translator is registered: this copy has no assistant. */
export type NoTranslator = "no_translator";

/** The language is no well-formed BCP 47 tag. */
export type LanguageMalformed = "language_malformed";

/** The longest words one translation takes, in characters. */
export const TRANSLATED_MAX: 20_000 = TRANSLATED_MAXImpl;

/** The piece is longer than `TRANSLATED_MAX`; a shorter part of it can be asked for. */
export type TranslationOver = "translation_over";

/** The piece's words were longer than are kept, and its reading has been replaced since. The passage can be asked for
 *  in the current reading. */
export type WordsNotKept = "words_not_kept";

/** The piece has no words: it is cited as itself, its place holds no text, or nobody read what stands there. */
export type NothingToTranslate = "nothing_to_translate";

/** A piece's words in another language, as a machine put them: always labeled so, with the original beside it, the
 *  digest of the words it is of, and the limit on the use of what stands in the document, `null` for none. It is not
 *  the document's words nor the member's: it is kept nowhere, is no content, is never cited, quoted, attested, searched
 *  or published, and is made anew each time it is asked for. */
// canon:6mxbdz — The team's own writing and captured documents can be read in a member's language as a labeled machine translation, never replacing the original
// canon:0xnnfv — Machine work is labeled as machine work wherever it is shown
// canon:p454x5 — A row from the federal campaign finance register carries a notice of the law's limit on its use, and nothing made from it sells or solicits
export type Translated = {
  readonly machine: { readonly model: string; readonly version: string };
  readonly from: string;
  readonly to: string;
  readonly text: string;
  readonly original: string;
  readonly of: Sha256Hex;
  readonly useLimit: UseLimit | null;
};

/** Takes a piece, a language, the project the member works in (or `null`) and an account (or `null`), and answers the
 *  piece's words in that language. The words leave the team for the account's provider, which cannot be taken back, and
 *  the account pays: its weight says that its effect is outside. An observation is the team's own writing; a captured
 *  document's passage is read the same way. Admitted to a member's session, at the member's own asking and never as a
 *  page is drawn, at the reversible rung, since nothing of it is kept. It is answered as **After waiting** at the head
 *  has it, though the words were sent and paid for by then. */
// canon:6mxbdz — The team's own writing and captured documents can be read in a member's language as a labeled machine translation, never replacing the original
// canon:1952m5 — An act whose effect cannot be taken back outside the record opens the full dialog, whatever its rung
export const translateContent: Op<
  PieceAsked & {
    readonly to: string;
    readonly project: string | null;
    readonly account: string | null;
  },
  Translated,
  | ArgumentsMalformed
  | NotASession
  | ContentUnknown
  | DocumentNotInUse
  | NothingToTranslate
  | LanguageMalformed
  | ProjectNotJoined
  | TranslationOver
  | WordsNotKept
  | NoTranslator
  | ForeignCode,
  "authored"
> = translateContentImpl;

// ---- photos: what a published copy covers ----

/** What a marked area shows: a person who is not part of a finding; a number plate; a person's home address or telephone
 *  number, as a photo of a letter shows it; or city staff at work, who are part of what a case is about and are covered
 *  only with a reason. */
// canon:jbyp51 — The ceremony's Photos step: marking who and what to obscure
// canon:vdyj3p — The documents a case relies on travel whole and unredacted, but for a person's home address in one that wasn't public
export type AreaShows = "person" | "plate" | "home_details" | "staff";

/** An area of a photo to be covered: `[x0, y0, x1, y1]`, half-open, in whole pixels of the photo as it is shown
 *  upright; what it shows; and the reason, required for staff and `null` for the others. */
// canon:jbyp51 — The ceremony's Photos step: marking who and what to obscure
export type MarkedArea = {
  readonly box: readonly [x0: number, y0: number, x1: number, y1: number];
  readonly shows: AreaShows;
  readonly reason: string | null;
};

/** A mark's id, opaque. */
export type MarkId = Branded<string, "MarkId">;

/** Where anybody can get a document or a photo, as a member says it: at a web address without signing in, or from an
 *  office that gives it to anybody who asks. */
// canon:6mfsp9 — A document that lists private persons by race, ethnicity, sex, age or the like is published with a case where it was public, and not at all where it wasn't
export type WhereToGet = { readonly address: string } | { readonly office: string };

/** By what a photo counts as public: the record (`wasPublic`); or a member, with where they say anybody can get it. */
// canon:6mfsp9 — A document that lists private persons by race, ethnicity, sex, age or the like is published with a case where it was public, and not at all where it wasn't
export type PhotoPublic = { readonly by: "record" } | { readonly by: "member"; readonly where: WhereToGet };

/** One member's mark on a photo: its id; whether it is the caller's own; the areas, none meaning that they looked and
 *  there is nothing to obscure; whether they said that it shows a list of private persons with their race, ethnicity,
 *  sex, age or the like, `null` where they weren't asked, as in every mark from before that was asked, or said instead
 *  where anybody can get it, which is `publicAt`; and, once withdrawn, by whom, when and why. Whose mark it is, and when
 *  it was made, is told to nobody else, since photos are marked as a case is prepared, and the case may be a hidden
 *  project's; but whoever says where anybody can get a photo is named to the owners of a case or a docket that carries
 *  it for that (`PhotoSaid`), as the screen says before. */
// canon:jbyp51 — The ceremony's Photos step: marking who and what to obscure
// canon:2x4bv8 — Why the evidence is shared and the thinking is not
export type PhotoMark = {
  readonly mark: MarkId;
  readonly mine: boolean;
  readonly areas: readonly MarkedArea[];
  readonly lists: boolean | null;
  readonly publicAt: WhereToGet | null;
  readonly withdrawn: { readonly by: Actor; readonly at: Instant; readonly reason: string } | null;
};

/** The most areas one mark holds. */
export const MARK_AREAS_MAX: 100 = MARK_AREAS_MAXImpl;

/** A photo as it would be published: what holds of it, `public` where the record or a mark that stands says that anybody
 *  could get it, whatever was marked; else `private_list` where one that stands says that it shows a list of private
 *  persons; else `unchecked` where none that stands says whether it does, though areas may be marked by one from before
 *  that was asked; else `marked` where one has an area, or `nothing_to_obscure`; by what it counts as public; every
 *  mark, the withdrawn ones too, oldest first; and where its copy stands, for a case. `uncoverable` is why no area of it
 *  can be covered in any copy, a docket's too, as its file tells before anything is marked, and is `null` where one can be,
 *  where the photo was public by the record, so that nothing in it is, and where its file can't be read now. What was marked, and why, stays inside the
 *  team. */
// canon:jbyp51 — The ceremony's Photos step: marking who and what to obscure
// canon:k8jkfx — A relied-on photo travels with members' marked areas covered, a member's document cleaned, and every published picture without camera details
export type PhotoShown = {
  readonly document: InformationId;
  readonly checked: "public" | "private_list" | "unchecked" | "marked" | "nothing_to_obscure";
  readonly publicBy: PhotoPublic | null;
  readonly marks: readonly PhotoMark[];
  readonly copy: PhotoCopyStands;
  readonly uncoverable: CopyUnmade | null;
};

/** Where a photo's copy stands: it is out of use, whatever its marks; nobody checked it (`unmarked`), or it shows a list
 *  of private persons that wasn't public, so there is none; it is made, from all the marks that stand, or with nothing
 *  covered where it was public; it is still to be made, which the consumer does if the act was stopped, the files could
 *  not be reached or the photo came to be public since; or none can be made, and why. */
// canon:jbyp51 — The ceremony's Photos step: marking who and what to obscure
// canon:b1pq6n — A threat found, or no verdict, leaves the bytes held as evidence and out of use
// canon:p5p0rd — Every part of the system that runs unattended assumes it can be stopped at any instant
export type PhotoCopyStands =
  | { readonly is: "held"; readonly heldFrom: HeldFrom }
  | { readonly is: "unmarked" }
  | { readonly is: "private_list" }
  | { readonly is: "made"; readonly copy: PhotoCopy }
  | { readonly is: "waiting" }
  | { readonly is: "cannot"; readonly why: CopyUnmade };

/** The copy of a photo that a case carries: the digest and size of its file; its format; whether an area of it is covered;
 *  its width and height; and the digest of its picture, as `slice/case-facts`' `pixelsDigest` takes it, by which a
 *  reader verifies it. The last three are `null` of a copy whose coding isn't read here, as a GIF's, a WebP's or a
 *  progressive JPEG's: with nothing covered none of its pixels has to be. It is a file of its own that holds nothing of the photo's own details, is never a
 *  capture, and is never graded or cited. */
// canon:k8jkfx — A relied-on photo travels with members' marked areas covered, a member's document cleaned, and every published picture without camera details
// canon:fdjans — A published rendering that is an image is verified by its pixels
// canon:pnfpzw — The raw bytes as served are the primary evidence, and every derived file says it is derived
export type PhotoCopy = {
  readonly digest: Sha256Hex;
  readonly bytes: number;
  readonly format: "jpeg" | "png" | "gif" | "webp";
  readonly width: number | null;
  readonly height: number | null;
  readonly covered: boolean;
  readonly pixels: Sha256Hex | null;
};

/** Why no copy can be made, and signing must wait: `found/images`' code; of an empty file `not-a-cleanable-format`. Of a
 *  photo whose format cannot be covered, the way on is another file of the same photo, or not to rely on it. */
// canon:wzpvt6 — Every photo in a case that wasn't public is checked by members before signing, and one whose format can't be covered stops the signing
export type CopyUnmade = CoverCode | CleanCode | StripCode | PixelsRefusal["code"];

/** The document is not a photo: no picture file. */
export type NotAPhoto = "not_a_photo";

/** An area is not four whole numbers in order, lies outside the photo, or shows none of `AreaShows`; or a mark holds
 *  more than `MARK_AREAS_MAX`. */
export type AreaMalformed = "area_malformed";

/** Staff at work are to be covered, and no reason is given. */
// canon:wzpvt6 — Every photo in a case that wasn't public is checked by members before signing, and one whose format can't be covered stops the signing
export type StaffReasonMissing = "staff_reason_missing";

/** Takes a photo, and answers its marks and its copy as they stand. The photo itself is shown as it was taken, to
 *  whoever may see it. Admitted to a member's session. */
// canon:jbyp51 — The ceremony's Photos step: marking who and what to obscure
export const photoMarks: Op<
  { readonly document: string },
  PhotoShown,
  ArgumentsMalformed | NotASession | DocumentUnknown | NotAPhoto,
  "look"
> = photoMarksImpl;

/** The photo was public by the record, so it is shown as it is and nothing in it is to be marked. */
// canon:jbyp51 — The ceremony's Photos step: marking who and what to obscure
export type PhotoWasPublic = "photo_was_public";

/** It was said neither whether the photo shows a list of private persons by race or the like, nor where anybody can get
 *  it, now or by a mark that stands. */
// canon:6mfsp9 — A document that lists private persons by race, ethnicity, sex, age or the like is published with a case where it was public, and not at all where it wasn't
export type ListsUnsaid = "lists_unsaid";

/** The address given as where anybody can get the photo is no web address, or tells a name or a password. */
export type AddressMalformed = "address_malformed";

/** Takes a photo that wasn't public by the record, the areas to cover, none meaning that the member looked and there is
 *  nothing to obscure, and one thing more, which no program judges and nothing presumes: `lists`, whether it shows a
 *  list of private persons with their race, ethnicity, sex, age or the like, `null` where a mark that stands says so
 *  already, or, in its place, `publicAt`, where anybody
 *  can get it, beside which `lists` is passed over and no area is covered in a case. Where such a word stands, an area
 *  may be marked with both `null`: on a public docket those of `home_details` are covered all the same (`carry`). It records the mark, and makes the copy anew from every mark that stands before it answers. A mark adds to those before it and
 *  changes none. It is recorded, and answered, as **After waiting** at the head has it. Refused, it has recorded
 *  nothing, unless the call lost sight of the photo while the copy was made, which reads `document_unknown`;
 *  `files_unavailable` is that the photo could not be read to place the areas. Once recorded the mark stands, whatever
 *  becomes of the copy: where none can be made the answer says why, and where it could not be made now, that it waits.
 *  No AI is shown the photo. Any member who may see the photo may mark it. Admitted to a member's session, at the
 *  reversible rung. */
// canon:jbyp51 — The ceremony's Photos step: marking who and what to obscure
// canon:2tmbhk — Expunging reaches history and its manifest, leaving a tombstone
// canon:k8jkfx — A relied-on photo travels with members' marked areas covered, a member's document cleaned, and every published picture without camera details
export const markPhoto: Op<
  {
    readonly document: string;
    readonly areas: readonly MarkedArea[];
    readonly lists: boolean | null;
    readonly publicAt: WhereToGet | null;
  },
  PhotoShown,
  | ArgumentsMalformed
  | NotASession
  | DocumentUnknown
  | DocumentNotInUse
  | NotAPhoto
  | PhotoWasPublic
  | ListsUnsaid
  | AddressMalformed
  | AreaMalformed
  | StaffReasonMissing
  | WordsMalformed
  | FilesUnavailable,
  "authored"
> = markPhotoImpl;

/** What is said of a photo, as far as it holds now: by what it counts as public, `null` for not, with the member whose
 *  word that is; and whether it shows a list of private persons, `null` where it was public or nobody said. */
// canon:6mfsp9 — A document that lists private persons by race, ethnicity, sex, age or the like is published with a case where it was public, and not at all where it wasn't
export type PhotoSaid = {
  readonly publicBy:
    | Extract<PhotoPublic, { readonly by: "record" }>
    | (Extract<PhotoPublic, { readonly by: "member" }> & { readonly member: Actor })
    | null;
  readonly lists: boolean | null;
};

/** Takes the handle and a document, and returns what is said of it as a photo; of one that is no photo only whether it
 *  was public by the record. Internal: it applies no sight. Who said that anybody can get it is for the owners of a case
 *  or a docket that carries it so, and for nobody else (`PhotoMark`). */
// canon:6mfsp9 — A document that lists private persons by race, ethnicity, sex, age or the like is published with a case where it was public, and not at all where it wasn't
export const photoSaid: (renditions: Renditions, document: Id<string>) => PhotoSaid = photoSaidImpl;

/** The photo has no mark of that id, or the call may not see the photo. */
export type MarkUnknown = "mark_unknown";

/** The mark was withdrawn already; `photoMarks` says by whom and when. */
export type MarkWithdrawn = "mark_withdrawn";

/** Takes a mark and a reason, and withdraws the mark, by whoever made it or any member who may see the photo; it stays
 *  readable, marked, and the copy is made anew from the marks that stand before it answers, or waits where the files
 *  cannot be reached, the withdrawal standing; so it stands, and the answer is `mark_unknown`, where the call lost
 *  sight of the photo meanwhile. With none left standing the photo is unchecked again. Admitted to a member's session,
 *  never to a machine, at the reasoned rung. */
// canon:v61dms — A wrong mark on a photo is withdrawn with a reason by any member who can see the photo, and never erased
export const withdrawMark: Op<
  { readonly mark: string; readonly reason: string },
  PhotoShown,
  ArgumentsMalformed | NotASession | MarkUnknown | MarkWithdrawn | DocumentNotInUse | WordsMalformed,
  "authored"
> = withdrawMarkImpl;

// ---- whether a standard that is sold stands in a document ----

/** What of standards that are sold stands in a document's file, or in several files together, as a member says who
 *  looked: none of their text; a part of one, quoted; or a whole one. */
// canon:86xy7f — An outsider's reply that holds a whole standard that is sold is listed as received, without its text, and the sender asked to send it again without it
// canon:z2ae71 — A publication quotes no more of a copyrighted standard than the passages a finding relies on
export type SoldText = "none" | "quoted" | "whole";

/** A member's word on a file, for every document that has it, or on several files together: what they say; who and when;
 *  and whether the document's file is still the one they looked at, without which the word answers for nothing. Whether
 *  a standard was declared since, which they may not have known to be sold, is not known here: whoever publishes judges
 *  it (`slice/case-checks`). */
// canon:86xy7f — An outsider's reply that holds a whole standard that is sold is listed as received, without its text, and the sender asked to send it again without it
export type SoldTextWord = {
  readonly says: SoldText;
  readonly by: Actor;
  readonly at: Instant;
  readonly ofThisFile: boolean;
};

/** A document, the digest of its file, `null` for a source never captured, and the word that stands on that, or on that
 *  and the files asked of beside it together, without the same `lacking`, `null` for none that the call is told of. */
export type SoldTextSaid = {
  readonly document: Id<string>;
  readonly capture: Sha256Hex | null;
  readonly word: SoldTextWord | null;
};

/** Takes a document and those `beside` it, none for its file alone, and answers the word that stands on it, or on all of
 *  these together: one on several is none on any of them, and one given without some (`lacking`, `saySoldText`) is none
 *  on what it was given on. It is told to members alone, and says nothing of whether the team holds such a standard. A word given on another document of the same file is told only to who may see that one,
 *  and yet answers for this one (`soldTextWords`). So a member may find what barred a document gone, or its document
 *  held back, with no word shown: they learn that somebody looked at the same bytes, and nothing of who, when or in
 *  which document. Admitted to a member's session. */
// canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
export const soldTextSaid: Op<
  { readonly document: string; readonly beside: readonly string[]; readonly lacking: string | null },
  SoldTextSaid,
  ArgumentsMalformed | NotASession | DocumentUnknown,
  "look"
> = soldTextSaidImpl;

/** A document's file is another now than the one named, so nobody has looked at it: it is opened again. */
export type FileReplaced = "file_replaced";

/** A document, and the digest of its file as the member opened it. */
export type FileOpened = { readonly document: string; readonly capture: string };

/** A file as the member opened it; those they opened `beside` it, none for that file alone; the mark of what they were told
 *  is `lacking`, since nobody can open it (`lookLacking` of `FilingShown` of `slice/docket`), `null` for nothing; and what
 *  they say. */
// canon:86xy7f — An outsider's reply that holds a whole standard that is sold is listed as received, without its text, and the sender asked to send it again without it
export type SoldTextGiven = FileOpened & {
  readonly beside: readonly FileOpened[];
  readonly lacking: string | null;
  readonly says: SoldText;
};

/** Takes what a member opened and what they say of it, and records their word. By it the member vouches that they opened
 *  each and everything attached to it or within it, every file of an archive too, and that what they say is so of all of
 *  it together. It is asked where Civicsmith can't tell: of a file whose words nobody read, or that has others in it
 *  which nothing here opens; and of files that one sender sent one after another (`FilingShown` of `slice/docket`). On one file it answers for every document with the same
 *  bytes, in every case and on every docket. On several it answers for just these files together, and never says of one
 *  that a whole standard is in it; and so does one given without some, on one file too, which answers again only where
 *  just the same are lacking. It undoes nothing that is known of a file's own words. A later word on the same takes
 *  its place, and none is erased but with a document it was given on. A redacted copy is another document, and wants a
 *  word of its own. Admitted to a session of any member who may see each document, never to a machine, at the reversible
 *  rung. */
// canon:86xy7f — An outsider's reply that holds a whole standard that is sold is listed as received, without its text, and the sender asked to send it again without it
// canon:8ghvb1 — Undetermined is a first-class answer
export const saySoldText: Op<
  SoldTextGiven,
  SoldTextSaid,
  ArgumentsMalformed | NotASession | DocumentUnknown | NothingCaptured | DocumentNotInUse | FileReplaced,
  "authored"
> = saySoldTextImpl;

/** Takes the handle, a context and documents, each alone or several together, with the mark of what is
 *  `lacking` with them, and returns the word that stands on each of these, in the order asked, `null` for none and where
 *  the call may not see a document. It answers at once, for the package that judges what may be published: in the scheduler's call, by a word on any document of the same file, and
 *  that package tells nobody of whose. */
export const soldTextWords: (
  renditions: Renditions,
  ctx: CallContext,
  asked: readonly { readonly documents: readonly Id<string>[]; readonly lacking: string | null }[],
) => readonly (SoldTextWord | null)[] = soldTextWordsImpl;

/** Takes the handle, a context and a document, and answers whether a member ever gave a word on its file, alone or with
 *  others, whatever that is worth now: `false` too where the call may not see each document it was given on, or where
 *  one of these was expunged. For
 *  `slice/docket`, which tells a member that a word given before doesn't answer. */
// canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
export const soldTextLooked: (renditions: Renditions, ctx: CallContext, document: Id<string>) => boolean =
  soldTextLookedImpl;

/** Takes the handle, a context and a document, and answers whether `saySoldText` would take a word on it now: `false`
 *  where the call may not see it, it holds no file, or a file of it is out of use. Whoever asks for a look asks this
 *  first, so that nobody is sent to open what can't be opened. */
// canon:81qzj2 — Nothing captured is read, searched, cited or published until it has a file safety verdict
export const soldTextAskable: (renditions: Renditions, ctx: CallContext, document: Id<string>) => boolean =
  soldTextAskableImpl;

// ---- how a document travels in a published case ----

// What a copy goes through, and one test walks it. One function answers which copy of a document stands, from what it is
// to be made of now: a photo of the marks that stand on it, or of none where it was public, a member's document of its file, a covered copy of its file,
// the places a case covers, and whether the document is a member's, since the copy is then cleaned too. `photoMarks`,
// `howItTravels`, `carry`, `carriageLapsed`, `coverDocument`, `coveredText` and `readCopy` all ask it.
//
//   the copy          what happens                                    then
//   none              a member's document comes into use, or a photo  asked for
//                       has its first mark
//   none              a document that this copy fetched comes to use  none, and none is needed
//   none              a photo that was public comes into use          asked for, with nothing covered
//   any, of a photo   it comes to be public, by a fetch or by a       lapsed: asked for, with nothing covered; so is one
//                       member's word, or by neither any more           of the marks that stand once it isn't
//   none, not needed  what it counted as fetched by is expunged       asked for
//   any, but a        a member's document is fetched from its public  none, and none is needed: what a case stated of
//     photo's           source, or what it was cut or made from is      the copy lapses, and the document travels whole
//   asked for         an act, or the consumer, takes it up            being made, under a claim that expires by itself
//   being made        its file is put, and then its row written       standing
//   being made        none can ever be made of it                     unmade, and why is kept
//   being made        it is stopped, its file can't be had, or a      asked for; the consumer tries again
//                       mark was made or withdrawn meanwhile
//   standing, unmade  a mark is made or withdrawn, one still stands   lapsed: asked for, of the marks that stand
//   any, of a photo   no mark that stands says whether it lists       none: the photo is unchecked, or it shows such a
//                       private persons, or one says that it does       list
//   any               its document goes out of use, or comes back     as it was, and given to nobody meanwhile
//   any               its document is expunged                        gone; its file at the consumer's next run
//   any               a team's copy is put back                       none, as at first
//
//   a covered copy    what happens                                    then
//   none              a case asks for it (`coverDocument`, `carry`)   being made, while the call waits
//   being made        it is read back, and shows none of it           standing, for these places in this reading,
//                                                                       however often asked
//   being made        it can't be made, or not now                    none; the answer says which, and why
//   standing          a case covers other places, or the document     standing, and another beside it
//                       is read again
//   being made        its document comes to count as a member's, or   made anew in the same call, cleaned or not as the
//                       as fetched, meanwhile                           document then asks
//   standing          the same, once it stands                        none: made anew, cleaned or not, when next asked
//                                                                       for; what a case stated of it lapses
//   standing          it was made before its text was read from its   what a case stated of it lapses, and another is
//                       own file                                        made when next asked for
//   any               its document goes out of use, or is expunged,   as any other copy, above
//                       or a team's copy is put back
//
//   a docket's copy   what happens                                    then
//   none              a docket asks for a photo that is public by a   made, while the call waits, or unmade, and why is
//                       member's word, home details marked (`carry`)    kept; where that can't be done now, none
//   standing, unmade  its home details are marked or unmarked, or it  lapsed: made anew when next asked for
//                       is public by the record, or no more
//   any               as the last of a covered copy                   as there

/** Whether the archive a document was cut from travels with it: it does, by its digest; or the document travels without
 *  it, and why: this copy did not fetch the archive; a file in it is a picture, whose original never leaves the team; a
 *  file in it was not cut out, or an archive in it not opened, so that what it holds is not known; it, or a file in it,
 *  is out of use or was expunged; a file in it was not looked through for this case for a person's home address or
 *  telephone number; or something is covered in one, whose original the archive holds. The last two are told where a
 *  case's covers are given (`carry`).
 *
 *  `passes` says whether that ends by itself, with nobody doing anything: a file in it, or the archive, is still to be
 *  scanned or is scanned again (`next` of `FileUse` in `intake/file-safety` has `wait`), is still to be cut, or had its
 *  bytes out of reach just now. It is `false` for what stays: a file found unsafe, or that can't be cut out; an archive
 *  of a kind that is never opened, that was refused whole, or that waits for a worker this copy has not or for sound
 *  bytes; a file held no more, whose bytes the storage has lost, or that the call may not see; and what the call isn't
 *  told of. Of several causes one that stays is told before one that passes, so `passes` says that nothing known keeps
 *  the archive for good; that nobody looked through a file, which a member can end, is told once nothing else keeps it.
 *  Of several archives that stay, one that passes is told. */
// canon:vdyj3p — The documents a case relies on travel whole and unredacted, but for a person's home address in one that wasn't public
// canon:k8jkfx — A relied-on photo travels with members' marked areas covered, a member's document cleaned, and every published picture without camera details
// canon:jbyp51 — The ceremony's Photos step: marking who and what to obscure
export type ContainerCarried =
  | { readonly travels: true; readonly capture: Sha256Hex }
  | {
      readonly travels: false;
      readonly why:
        | "not_fetched"
        | "holds_a_picture"
        | "contents_unknown"
        | "held"
        | "holds_unlooked_through"
        | "holds_covered";
      readonly passes: boolean;
    };

/** How a document would travel in a case now. `whole`: as it was captured, since this copy of Civicsmith fetched it, or
 *  it is an observation; `container` is `null` where it was cut from no archive. `photo_copy`: as its covered copy.
 *  `cleaned_copy`: as a copy of what a member supplied, without its hidden details; `same` says that it held none, so
 *  that the copy is the file itself. `covered_copy`: as a copy, of either, in which what a case's members decided to
 *  cover is gone. `waiting`: that copy is still being made. `unchecked`: a photo nobody has checked, or a document that
 *  nobody looked through for this case. `cannot`: no copy can be made, and why; or it is an archive cited as itself
 *  that may not travel, by what it holds, and whether that `passes` (`ContainerCarried`). `register_extract`: it is a
 *  register's kept file, which never travels; each row a case cites travels as an extract of it (`slice/registers`'
 *  `extractOf`). A document that rows were taken from travels as any other. `private_list`: whoever asks says that it
 *  lists private persons by race, sex, age or the like and wasn't public, so nothing of it leaves the team; or it is the
 *  kept file of a register that somebody gave and that nobody says was published anywhere; or a mark says so of a photo. `held`: it is out of use, and whether that
 *  `passes` by itself, as there. None of it says whether a case asked: a cleaned copy is made of every document that
 *  needs one once it is in use, which is when its `waiting` counts from.
 *
 *  What a member supplied is whatever no fetch of this copy's ever brought: given, taken in person, saved from their
 *  own browser, pulled from the inbox, or come in an imported case, though that case was published; a file cut from an
 *  archive, a part of a page and a redacted copy are as what they came from. A file so supplied and later fetched from
 *  its public source travels whole. Every picture file is a photo, however it came:
 *  one that was public goes as a copy too, in which nothing is covered, since its camera details stay behind. */
// canon:k8jkfx — A relied-on photo travels with members' marked areas covered, a member's document cleaned, and every published picture without camera details
// canon:rjqgja — What a relied-on finding rests on travels whole in the case file, with its text and fingerprints
// canon:razm7v — A cited register row travels as a labeled extract, with the register file's fingerprint and date
// canon:p454x5 — A row from the federal campaign finance register carries a notice of the law's limit on its use, and nothing made from it sells or solicits
export type Carried =
  | { readonly as: "whole"; readonly is: "document"; readonly container: ContainerCarried | null }
  | { readonly as: "whole"; readonly is: "observation" }
  | { readonly as: "photo_copy"; readonly copy: PhotoCopy }
  | {
      readonly as: "cleaned_copy";
      readonly copy: Sha256Hex;
      readonly bytes: number;
      readonly format: CleanFormat;
      readonly same: boolean;
    }
  | { readonly as: "covered_copy"; readonly copy: CoveredCopy }
  | { readonly as: "waiting"; readonly is: "photo" | "covered" }
  | { readonly as: "waiting"; readonly is: "member_document"; readonly since: Instant }
  | { readonly as: "unchecked"; readonly is: "photo" | "document" }
  | { readonly as: "cannot"; readonly is: "photo" | "member_document"; readonly why: CopyUnmade }
  | { readonly as: "cannot"; readonly is: "covered"; readonly why: CoverUnmade }
  | {
      readonly as: "cannot";
      readonly is: "archive";
      readonly why: Extract<ContainerCarried, { readonly travels: false }>["why"];
      readonly passes: boolean;
    }
  | { readonly as: "register_extract"; readonly useLimit: UseLimit | null }
  | { readonly as: "private_list"; readonly is: "photo" | "document" }
  | { readonly as: "held"; readonly heldFrom: HeldFrom; readonly passes: boolean };

/** Takes a document or an observation, and answers how it would travel in a case, for a member preparing one or
 *  deciding what to rely on. The answer is the same whether or not any case relies on it: so it says nothing of what of
 *  a person each case has to cover in it, which is decided for each (`printedDetails`), and answers of a document as if
 *  there were nothing. Admitted to a member's session. */
// canon:2x4bv8 — Why the evidence is shared and the thinking is not
// canon:k8jkfx — A relied-on photo travels with members' marked areas covered, a member's document cleaned, and every published picture without camera details
export const howItTravels: Op<
  { readonly document: string },
  Carried,
  ArgumentsMalformed | NotASession | DocumentUnknown | NothingCaptured,
  "look"
> = howItTravelsImpl;

/** Takes the handle, the call's context, at most `CONTENT_PAGE_MAX` (`slice/content`) documents, what the case
 *  covers in each, and whether it is for a public docket, left out for a case; and returns how each travels, in the order asked, `null` for one the call may not see or that has no
 *  capture; more than that is a defect and throws. `covers` is asked of each document that is no photo, and of each
 *  archive that one was cut from, for the names, folders and comments in it, and each file and archive in that: it answers what is to be covered there, none where a member looked and
 *  there is nothing, `null` where nobody looked, and `private_list` for a list of private persons that wasn't public,
 *  which keeps an archive that holds it here too. A covered copy that is not made yet is made, and what an archive
 *  holds is kept, as **After waiting** at the head has it. On a docket a photo that is public by a member's mark alone goes
 *  as another copy than in a case: the areas that stand marked as `home_details` are covered in it, and nothing else.
 *  It stands while those areas do and the photo is public by that word; it is made here, where it isn't yet, `waiting`
 *  where that can't be done now, and `readCopy` and `carriageLapsed` know it by its digest as they know any. None of it says whether a document may be published. It is
 *  for the package that prepares a case, which asks again until none waits. What an archive holds is told only to a
 *  member's session and to the assistant (`archiveEntries` of `intake/gathering`), so in any other call it reads
 *  `contents_unknown` until one of those was told it. */
// canon:k8jkfx — A relied-on photo travels with members' marked areas covered, a member's document cleaned, and every published picture without camera details
// canon:vkn739 — No import bulk-copies home addresses or phone numbers, and none of a person's is published but as a public document itself prints it
export const carry: (
  renditions: Renditions,
  ctx: CallContext,
  documents: readonly Id<string>[],
  covers: (document: Id<string>) => readonly ToCover[] | "private_list" | null,
  on?: "docket",
) => Promise<readonly (Carried | null)[]> = carryImpl;

/** Takes the handle and a document, and returns whether it was public: whether this team's copy itself fetched it, or an
 *  archive file it was cut from, from an address without signing in, of its publisher or of a web archive, as a part of a
 *  page too, and keeps that address whole. Who put it there doesn't matter, and it stays so when the address shows it no
 *  more. An address that holds a key or a signature, or by which somebody shares a file of theirs, doesn't count: it lets in
 *  whoever was given it, and whether anybody else knows it can't be told. Nothing else counts: not a member's own browser, an address that somebody states, nor the copy that an archive made beside a
 *  capture, whose bytes nobody compared. A register's kept file was public where it was kept as the register was read
 *  from its publisher, or whoever gave it says at which address it was published; with `by` the record alone, what somebody says counts of no
 *  document. It is asked in the sight of the whole record, so a caller asks it only of a
 *  document it may see. What a member says besides is kept by the package that asked them. */
// canon:6mfsp9 — A document that lists private persons by race, ethnicity, sex, age or the like is published with a case where it was public, and not at all where it wasn't
// canon:vdyj3p — The documents a case relies on travel whole and unredacted, but for a person's home address in one that wasn't public
export const wasPublic: (renditions: Renditions, document: Id<string>, by?: "record") => boolean = wasPublicImpl;

/** Takes the handle, a document, and a name or an address by which an arrival has it, and returns whether that itself was
 *  public: it came with an arrival by which the document was (`wasPublic`), or stood in an archive that was; of rows
 *  kept of a register's file, whether the file's was. What an
 *  office, a member or anybody else called a document that is public too doesn't count, nor does a member's word. So it
 *  tells whether a name may be told outside the team though a home address or a telephone number stands in it. It is
 *  asked in the sight of the whole record, as `wasPublic` is. */
// canon:vkn739 — No import bulk-copies home addresses or phone numbers, and none of a person's is published but as a public document itself prints it
export const isCalledOpenly: (renditions: Renditions, document: Id<string>, called: string) => boolean =
  isCalledOpenlyImpl;

/** Whether words are the address of a page of the web, as a member gives it (`WhereToGet`), and tell no name or password
 *  by which it opens. */
export const isWebAddress: (words: string) => boolean = isWebAddressImpl;

/** Takes a web address, and returns the site it stands on where it is a private link: one that holds a key or a
 *  signature, or by which somebody shares a file of theirs (`wasPublic`); `null` for any other. Whoever is given such a
 *  link opens the file, so a publication that leaves something of a document out gives the site alone. */
// canon:6mfsp9 — A document that lists private persons by race, ethnicity, sex, age or the like is published with a case where it was public, and not at all where it wasn't
// canon:8rmqvz — The unredacted original stays in the team as it is, and only the redacted copy leaves
export const privateSite: (address: string) => string | null = privateSiteImpl;

/** Takes a web address in which a street address, a telephone number or an e-mail address stands, and what tells whether one stands in a
 *  text, and returns the words that a publication gives in its place: its site, unless that holds it too, and that the
 *  rest isn't given, and why. Whether the address may be given whole is for the caller to ask (`isCalledOpenly`). */
// canon:vkn739 — No import bulk-copies home addresses or phone numbers, and none of a person's is published but as a public document itself prints it
export const addressKept: (address: string, holds: (text: string) => boolean) => string = addressKeptImpl;

/** One document as a prepared case states that it travels: the copy, `null` for one carried whole; and the archive that
 *  travels with it, `null` for none. */
export type CarriageStated = {
  readonly document: Id<string>;
  readonly copy: Sha256Hex | null;
  readonly container: Sha256Hex | null;
};

/** Takes the handle, what a prepared case states of its documents and the instant it was prepared, and returns those of
 *  which that no longer holds: whose copy now is another, or stands no more, or is a covered one from before its text
 *  was read from its own file, or was another at any time since, a mark
 *  having been made or withdrawn though the copy is again the one stated; whose archive is stated and may not travel
 *  now; that are out of use or are held no more; or of which it cannot be told, as that of an archive nobody was told
 *  may travel (`carry`). Whether what a case covers was decided anew since is for whoever keeps those decisions. It is
 *  asked as a case is signed and again as it is published. Internal: it applies no sight. */
// canon:jbyp51 — The ceremony's Photos step: marking who and what to obscure
// canon:4v8k5m — A held check is void as soon as anything it covered changes
export const carriageLapsed: (
  renditions: Renditions,
  stated: readonly CarriageStated[],
  since: Instant,
) => readonly Id<string>[] = carriageLapsedImpl;

/** The document has no copy of that digest that stands. */
export type CopyUnknown = "copy_unknown";

/** Takes the handle, the call's context, a document, the digest of its copy and a range, and returns those bytes of the
 *  copy with its whole size, a range past the end cut there; or refuses. It is how a copy reaches the case file, and a
 *  member who looks at what would be published; an original is never given here. */
// canon:k8jkfx — A relied-on photo travels with members' marked areas covered, a member's document cleaned, and every published picture without camera details
export const readCopy: (
  renditions: Renditions,
  ctx: CallContext,
  document: Id<string>,
  copy: Sha256Hex,
  range: { readonly offset: number; readonly length: number },
) => Promise<
  Outcome<
    { readonly bytes: Uint8Array; readonly size: number },
    DocumentUnknown | DocumentNotInUse | CopyUnknown | RangeMalformed | FileAbsent | FilesUnavailable
  >
> = readCopyImpl;

/** One thing that a copy holds and no page of it shows (`Unseen` of `found/redaction`), with each home address and
 *  telephone number that a machine reads in it, whosever it is. */
// canon:vkn739 — No import bulk-copies home addresses or phone numbers, and none of a person's is published but as a public document itself prints it
export type UnseenInCopy = AsData<Unseen<{ readonly what: HomeDetail; readonly words: string }>>;

/** What was read of a copy's file: its format, by which whoever shows the list says what isn't looked for in such a file,
 *  `null` for a photo's copy, which holds nothing beside its points; what was found in it; and what of that can't be told
 *  (`UnseenRead` of `found/redaction`). */
// canon:8ghvb1 — Undetermined is a first-class answer
export type CopyHoldsRead = {
  readonly format: RedactableFormat | null;
  readonly holds: readonly UnseenInCopy[];
  readonly untold: readonly AsData<UnseenUntold>[];
};

/** A document's copy, and what it holds unseen; `read` is `null` where its file couldn't be gone through, so that it may
 *  hold anything. */
export type CopyHolds = {
  readonly document: Id<string>;
  readonly copy: Sha256Hex;
  readonly read: CopyHoldsRead | null;
};

/** Takes a document and the digest of a copy of it that stands, and answers what that copy's file holds and no page of it
 *  shows, as it is read from that very file: for whoever sends the copy out, who has to know it first. A copy that held
 *  nothing to clean, which is the file itself, is told of as any. Of a photo's copy there is nothing. It is told to who
 *  may see the document, and stands in no case, on no docket and in no export. Admitted to a member's session. */
// canon:k8jkfx — A relied-on photo travels with members' marked areas covered, a member's document cleaned, and every published picture without camera details
// canon:grd3vj — The member is told what a redacted copy leaves out unmarked, and where it may show words nobody could read
export const copyHolds: Op<
  { readonly document: string; readonly copy: string },
  CopyHolds,
  ArgumentsMalformed | NotASession | DocumentUnknown | DocumentNotInUse | CopyUnknown | FilesUnavailable,
  "look"
> = copyHoldsImpl;

// ---- what of a person stands in a document ----

/** Something in a document that reads as a person's home address or as a telephone number: what it is taken for; an
 *  opaque key, the same for the same address or number of that document each time it is looked through; its words; and
 *  each place it stands, with what takes it out there, as a redaction names it. `places` is empty where it is shown and
 *  nothing here can take it out by itself: it was read by a machine in a picture, whose words have no place there, or
 *  stands in a web page's menus or footer. A member then marks the area, or relies on other material.
 *
 *  It is whatever `found/jurisdictions`' `outgoingContactFinder` finds, which says nothing of whose it is: an office's is found
 *  as a person's is, and so is the street of a matter that an agenda or a staff report prints; only a member can tell.
 *  This is of what a published case covers, and takes no street out of the lists of what a document names, which keep
 *  them (`intake/interpretation`). A telephone number is found by its country's code, by its shape, its digits run
 *  together too, or by a word beside it, which in a table may stand in another cell of its row or in a heading of its
 *  column (`CellBeside` of `found/redaction`). So a figure of that shape is found as well, "345 2500", and under a
 *  telephone's heading any figure of five digits or more, an amount or two years among them, until a member says that it
 *  is no telephone's. One written just as a figure is, with none of these, "612 345 678", is not found, nor one under
 *  "Number" alone, one that is divided among cells, or one that only a heading on a page of a PDF, in a picture or in
 *  words set in columns by blanks names (`PrintedDetails.unheaded`); nor one whose name stands in the paragraph before it,
 *  "Home phone" and then "5550142" in a web page or a word-processing document with no table, of which nothing is told
 *  either. So some are missed, and stay readable until a member who looks covers
 *  them. Nor is a
 *  number that such a word tells found where it stands again without one: a copy that covers the first is then refused,
 *  and says where the other stands (`CoverUnmade`). */
// canon:vdyj3p — The documents a case relies on travel whole and unredacted, but for a person's home address in one that wasn't public
// canon:vkn739 — No import bulk-copies home addresses or phone numbers, and none of a person's is published but as a public document itself prints it
export type PrintedDetail = {
  readonly key: string;
  readonly what: HomeDetail;
  readonly words: string;
  readonly stands: readonly { readonly at: Extent; readonly places: readonly RemovalPlace[] }[];
};

/** What was found in a document; whether streets could be looked for, which takes the words of the place's language;
 *  and where the document shows something that could not be looked through: a page with a picture, or a picture, and
 *  whether a machine has read all its words, in which case they were looked through too; what it read of the others
 *  was, and more may stand there. Somebody must look there before the document is published. `unheaded` is where a
 *  number may be left that nothing told of: each place of `HeadingUnread`, once. */
// canon:grd3vj — The member is told what a redacted copy leaves out unmarked, and where it may show words nobody could read
export type PrintedDetails = {
  readonly details: readonly PrintedDetail[];
  readonly readsStreets: boolean;
  readonly unread: readonly { readonly at: Extent; readonly machineRead: boolean }[];
  readonly unheaded: readonly HeadingUnread[];
};

/** Where a document shows figures that may be telephone numbers, though nothing beside them says so, because no reading
 *  tells there which words are a table's headings: a page of a PDF; a picture whose words a machine read; a paragraph of a
 *  plain text of any kind, markdown and YAML among them, but for what its lines, parted alike, give as cells; or a
 *  paragraph of another document or of a slide that a tab or three blanks part. Of JSON and XML it is a paragraph with such
 *  a figure as a value, where another value there is a telephone's word, "Home phone" in "label" beside "value", which may
 *  as well name a request's. It is told only of a place with a figure
 *  that was not found, of 7 digits or more, run together or parted by blanks, as a row's columns are too, or by points,
 *  dashes or slashes, two numbers that one of these joins among them, whether an extension, "x12", or a single letter ends
 *  it or not, unless `outgoingContactFinder` makes no number of it under the document's own heading, as of a date, or it is
 *  years, an amount with cents or one with commas, which a comma after digits enough for a number is none of. And it is told only of a document that somewhere there shows a word
 *  that would name a telephone over a column, by `outgoingContactFinder`: one that does wherever it stands, "Phone", or one that a
 *  heading alone makes so, "Home", where no word in small letters follows it, "Home rule". A letter alone, "M", counts
 *  only alone on its line or beside another, "T M", since it is a person's initial as a rule: so a column that "M" alone
 *  names is not told of. A member looks there, and covers what is a number. */
// canon:grd3vj — The member is told what a redacted copy leaves out unmarked, and where it may show words nobody could read
export type HeadingUnread = { readonly at: Extent; readonly why: "heading_unread" };

/** The document can't be looked through: no copy can be made of a file of its kind, or it could not be read; the detail
 *  is `found/redaction`'s, and is left out of a register's kept file. Whether it may travel is then a member's to judge
 *  by opening it. */
export type NotLookedThrough = "not_looked_through";

/** Takes the handle, the call's context and a document, and looks through its file for what reads as a person's home
 *  address or telephone number, wherever a reader is shown it, answering all of it, or refuses. Nothing is kept. Of a
 *  photo it finds nothing and answers it unread: what is covered there is its marks'. */
// canon:vdyj3p — The documents a case relies on travel whole and unredacted, but for a person's home address in one that wasn't public
export const printedDetails: (
  renditions: Renditions,
  ctx: CallContext,
  document: Id<string>,
) => Promise<
  Outcome<
    PrintedDetails,
    DocumentUnknown | DocumentNotInUse | NothingCaptured | FilesUnavailable | NotLookedThrough,
    { readonly why?: RedactRefusal["detail"] }
  >
> = printedDetailsImpl;

/** One place to be covered, and what of a person stands there. */
export type ToCover = { readonly what: HomeDetail; readonly place: RemovalPlace };

/** The copy of a document in which something is covered: the digest and size of its file; its format; what is covered,
 *  each kind once; what it leaves out besides, that nobody marked; the places covered of which some words were not
 *  looked for in the rest of it; and where it may show words that could not be read, so that a member must look. It is
 *  a file of its own, never a capture, never graded or cited, and of a document a member supplied it is cleaned too.
 *  The document itself stays as it is. */
// canon:vdyj3p — The documents a case relies on travel whole and unredacted, but for a person's home address in one that wasn't public
// canon:grd3vj — The member is told what a redacted copy leaves out unmarked, and where it may show words nobody could read
// canon:8ghvb1 — Undetermined is a first-class answer
export type CoveredCopy = {
  readonly digest: Sha256Hex;
  readonly bytes: number;
  readonly format: RedactableFormat;
  readonly covered: readonly HomeDetail[];
  readonly leftOut: readonly LeftOutOfCopy[];
  readonly unsought: readonly ToCover[];
  readonly unread: readonly AsData<Extent>[];
  /** Where something that is covered elsewhere in it can still be read, which stopped no copy (`Redacted.stillShown` of
   *  `found/redaction`): the last word of a name by itself, a name that was let stand, or an address on a page that goes
   *  whole. A member looks there, and may mark it too. `null` for a copy made before this was kept: it isn't known. */
  readonly stillShown: readonly AsData<Extent>[] | null;
  /** Of a page of a PDF, the places covered of which the page still shows how wide the words were, or may, so that whoever
   *  knows an address for one of a few could measure which: every one whose line isn't shown to stand free, as that of a
   *  sentence does (`Redacted.followed` of `found/redaction`). In a table, a form, a box, a block of its own or a page of two
   *  columns that is nearly every one. On any other line what stays is closed up, and tells nothing of it. Whoever checks
   *  the copy may mark a larger area there by hand: of a column, the whole table or page. A telephone number is among them. */
  readonly followed: readonly ToCover[];
};

/** Why no covered copy can be made: `found/redaction`'s refusal, with the place it concerns, and where what was to be
 *  covered still stands, which a member marks too; or why the copy can't be cleaned; or that, read again once cleaned,
 *  it still showed something covered. */
// canon:3m9ae9 — A passage to be removed that still stands elsewhere in the document stops the copy, unless the member lets it stand
export type CoverUnmade =
  | {
      readonly by: "redaction";
      readonly code: RedactRefusal["code"];
      readonly rests: RedactRefusal["detail"];
      readonly place: ToCover | null;
      readonly shownAt: readonly AsData<Extent>[];
    }
  | { readonly by: "cleaning"; readonly code: CleanCode | "still_shown" };

/** No covered copy can be made; the detail says why. */
export type CoverRefused = "cover_refused";

/** Takes the handle, the call's context, a document that is no photo and the places to cover, at least one, and makes
 *  the copy in which they are covered, or finds the one that stands of the same places, and returns it; or refuses. One
 *  made before the document came to count as a member's, or as fetched, stands no more, and is made anew, cleaned or
 *  not as the document now asks. What is covered is gone from the copy, not laid over: it is made by `found/redaction`
 *  and read back before it is kept, and kept as **After waiting** at the head has it; one ever stands of the same
 *  places, and where another call made it meanwhile that one is answered. The document is not changed. No place, a
 *  photo, or a register's kept file is a defect and throws. */
// canon:vdyj3p — The documents a case relies on travel whole and unredacted, but for a person's home address in one that wasn't public
// canon:2tmbhk — Expunging reaches history and its manifest, leaving a tombstone
// canon:ebkgzt — Redaction produces a derived document that removes data, logged by class and reason
export const coverDocument: (
  renditions: Renditions,
  ctx: CallContext,
  document: Id<string>,
  cover: readonly ToCover[],
) => Promise<
  Outcome<
    CoveredCopy,
    DocumentUnknown | DocumentNotInUse | NothingCaptured | FilesUnavailable | CoverRefused,
    { readonly why?: CoverUnmade }
  >
> = coverDocumentImpl;

/** Takes the handle, the call's context, a document and the digest of its covered copy, and returns the text a case
 *  carries with that copy, which is read from the copy's own file as that is made and kept with it: so it tells nothing
 *  that the file doesn't, one file has one text, whatever was marked and by whom. It holds the
 *  document's own words, without its comments, its notes and what was struck out with changes tracked, as a case tells of
 *  a document that travels whole. `slice/case-facts`' `COVERED_MARK` stands where something is covered: the copy itself
 *  has the mark there, but for a page of a PDF, which has a black area and in its text nothing, and a chart, which loses a cell's value; there
 *  the mark is put where words of the document's are missing.
 *
 *  Its units stand at the document's own places, so that a passage quoted is found where it is cited. `leftOut` gives
 *  each place of which nothing is told: where the copy has no words left, and where it can't be told which of its words
 *  stand there, or whether all that was meant is gone. Such are a page of a PDF of which half a word was covered, or
 *  whose words then read in another order; one so long that it is read in runs, where anything of it is covered; and one
 *  that shows a picture and on which a member marked an area, since words that nobody sees may lie beside the picture's.
 *
 *  One thing no program reads in the file: a page that is a picture, whose words a machine read, or one with letters whose
 *  font doesn't say which they are. Where nothing is covered on such a page the copy shows it as the document does, and
 *  its words are told as the document's current reading has them, unless something that is covered elsewhere stands in
 *  them; else a page that a machine read is in `leftOut`. A machine's words of a picture beside a document's text are in
 *  neither, nor is what nobody read. A copy that was made before texts were kept so has none, and reads `copy_unknown`. */
// canon:vdyj3p — The documents a case relies on travel whole and unredacted, but for a person's home address in one that wasn't public
// canon:k90vzg — Each finding is confirmed on import by recreating it from the case file
export const coveredText: (
  renditions: Renditions,
  ctx: CallContext,
  document: Id<string>,
  copy: Sha256Hex,
) => Outcome<
  { readonly units: readonly ExtractedUnit[]; readonly leftOut: readonly Extent[] },
  DocumentUnknown | DocumentNotInUse | CopyUnknown | TextWaiting
> = coveredTextImpl;

/** Takes the handle, the covered copies a case states, each by its document and digest, and texts of that case, and
 *  returns of each text whether it holds an address or a number that one of the copies covers, however it is spaced or
 *  marked, by its words as they were found when the copy was made, or without the country's code that stood parted from
 *  it there. What a member covered by hand as an area has no words here, so of that it tells nothing. Internal: it
 *  applies no sight. */
// canon:vkn739 — No import bulk-copies home addresses or phone numbers, and none of a person's is published but as a public document itself prints it
export const tellsCovered: (
  renditions: Renditions,
  stated: readonly { readonly document: Id<string>; readonly copy: Sha256Hex }[],
  texts: readonly string[],
) => readonly boolean[] = tellsCoveredImpl;

/** What a case states in the place of an original's own fingerprint, where it carries a copy: the sealed one, and the
 *  secret it is made with. */
export type OriginalSeal = { readonly fingerprint: Sha256Hex; readonly secret: OriginalSecret };

/** Takes the handle, the call's context and a document, and returns its seal, drawing its secret the first time. One
 *  document has one for good, exported with the team's record, so every case states the same, and stays while the
 *  document is held here, whatever a published edition lost of it; expunged with the document, after which nobody can
 *  show the original. */
// canon:k8jkfx — A relied-on photo travels with members' marked areas covered, a member's document cleaned, and every published picture without camera details
export const originalSeal: (
  renditions: Renditions,
  ctx: CallContext,
  document: Id<string>,
) => Outcome<OriginalSeal, DocumentUnknown | NothingCaptured> = originalSealImpl;

/** Nothing of the document was ever sealed. */
export type NeverSealed = "never_sealed";

/** Takes a document, and answers what shows that its original is the one a published case stated: the original's
 *  digest, the secret, and the sealed fingerprint they give (`slice/case-facts`' `sealedOriginal`), for a member to
 *  give with the original to whomever they choose. Whoever has them can also find what the copy covers. Admitted to a
 *  member's session. */
// canon:tb4xce — Every provenance claim in a distributed work product can be verified with standard tools that are not Civicsmith's
export const originalShown: Op<
  { readonly document: string },
  OriginalSeal & { readonly original: Sha256Hex },
  ArgumentsMalformed | NotASession | DocumentUnknown | NeverSealed,
  "look"
> = originalShownImpl;

// ---- for removal ----

/** Takes the handle, the open transaction of the package that expunges a document, which it joins, the document, the
 *  ground, the member and what the litigation hold's check answered, and removes all that is held here of it, leaving a
 *  tombstone for each table: its marks, members' words on it, the record of its copies and of what each covered, what it held as an archive,
 *  and the secret of its seal. The files of its copies go at the consumer's next run. A document cut or made from it
 *  that counted as fetched by it alone is a member's from then on: a cleaned copy of it is asked for, and a covered
 *  copy made of it before, which was not cleaned, stands no more. It is given to `registerDocumentForgetter` of
 *  `intake/withholding`, where a refusal is thrown, so that nothing is removed. */
// canon:2tmbhk — Expunging reaches history and its manifest, leaving a tombstone
// canon:d5kpaf — An expunging leaves a tombstone, never the content
export const forgetRenditions: (
  renditions: Renditions,
  tx: Transaction,
  document: Id<string>,
  ground: ExpungeGround,
  by: Actor,
  hold: HoldAnswer,
) => Outcome<true, GroundIncomplete> = forgetRenditionsImpl;
