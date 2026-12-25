// What `slice/public-docket` is still to get: a document deleted alone from an edition that stays, an edition deleted for
// an order alone, the note on an order's stamp, and the entry for a response withdrawn before it was listed. Everything
// else of this paper is in `packages/slice/public-docket/contract.ts`. Each item below that the contract has already is
// given as it is to be then, whole; the rest is new. With them:
//
// - the head says that what a document's deletion takes can show, as an order can, that two fingerprints are one
//   document;
// - `documentsStated` of `EditionsAsked` takes a `path` that is never `null` again: it is `null` only since an edition's
//   deletion as unlawful to hold doesn't say which document was the cause, so that each one it stated counts;
// - `EntryRefusal` gets `MaterialUnknown`, and `DocketEntry` may be on every edition `through` the newest for a
//   `document_deletion` too;
// - `EditionsAsked` gets `documentFiles`.

// ---- what is asked of the published editions ----

/** A deletion as its entry places it, for `slice/publication` to carry out: the entry, the ground, the key it is
 *  signed by, and what goes: an edition whole; a document, in each of some editions, by the fingerprint that edition
 *  states of it, or, where it carries it only inside an archive that came with another document, by that archive's
 *  digest; or the copy an entry carries. */
// canon:693q64 — A document in a published case that must be destroyed is destroyed alone, and the edition stays, with a note of what was done and why
export type DeletionPlaced = { readonly by: EntryRef; readonly ground: DeletionGround; readonly key: SshPublicKey } & (
  | { readonly deletes: "edition"; readonly at: EditionRef }
  | {
      readonly deletes: "document";
      readonly from: readonly { readonly at: EditionRef; readonly material: Sha256Hex }[];
    }
  | { readonly deletes: "copy"; readonly entry: EntryRef; readonly file: Sha256Hex }
);

/** What an entry moves in the published record: that it was placed, whatever its kind; and, for each edition it
 *  reaches, of whatever case, that the edition was withdrawn or deleted, that a document was deleted from it, or
 *  that an order began or ended its hold on something of it. */
// canon:evhzgm — A withdrawal raises re-evaluation notices on everything that rests on the withdrawn edition
export type EntryMove = { readonly case: Id<"CASE">; readonly at: Instant } & (
  | {
      readonly happened: "withdrawn" | "deleted" | "document_deleted";
      readonly edition: number;
      readonly entry: number;
    }
  | {
      readonly happened: "ordered";
      readonly edition: number;
      readonly by: OrderRef;
      readonly effect: CourtOrder["effect"];
    }
  | { readonly happened: "entry_placed"; readonly entry: number; readonly kind: EntryBody["kind"] }
);

/** Of `EditionsAsked`: every file by which an edition carries a document, by the fingerprint it states of it: its
 *  original, copy and text, and each container it came in; none where it states no such document, carries nothing of
 *  it, or is deleted. What was deleted since stays among them. And of `carrying`: every edition that stands and carries
 *  a file, and from which it was not deleted. */
export type DocumentFiles = (at: EditionRef, material: Sha256Hex) => readonly Sha256Hex[];

// ---- what refuses an edition or an entry ----

/** The act brings a document, under whichever fingerprint, or one of the same bytes, an archive that holds one, or a
 *  file that went with it, that was deleted from an edition or an entry as unlawful to hold, and no owner has let it
 *  in again (`letInAgain`). The detail names it as the act states it (`file`), and the entry that deleted it
 *  (`order`). A court order that goes without its copy is not refused so. */
// canon:xxcn1b — A document deleted as unlawful to hold is refused when it is brought again, unless an owner records a reason
// canon:25dvvb — Material unlawful to possess is met by discovery and action, never by pre-screening
export type MaterialUnlawful = "material_unlawful";

/** No edition that a document's deletion concerns, and that stands, states a document by that fingerprint, or none
 *  carries anything of it: one stated by its fingerprint alone has nothing to delete. */
// canon:693q64 — A document in a published case that must be destroyed is destroyed alone, and the edition stays, with a note of what was done and why
export type MaterialUnknown = "material_unknown";

/** The edition the entry would delete is deleted already, or the copy, or the document in every edition it concerns. */
// canon:mtb4xp — A published edition is deleted whole only where a court order names the whole edition, and a later edition can say why
// canon:693q64 — A document in a published case that must be destroyed is destroyed alone, and the edition stays, with a note of what was done and why
export type AlreadyDeleted = "already_deleted";

/** The order names a part the case, the edition or the docket does not have, a file or a field of an edition the
 *  entry does not concern or that is deleted, or a part the earlier order does not hold; but for what an entry says
 *  of a lost edition (`NumbersStand`); the detail gives its place among the order's parts. Or the order a deletion
 *  rests on is no ground for it now (`DeletionGround`). */
// canon:0dzqr5 — A court order addressed to the team is complied with, never silently
// canon:mtb4xp — A published edition is deleted whole only where a court order names the whole edition, and a later edition can say why
// canon:693q64 — A document in a published case that must be destroyed is destroyed alone, and the edition stays, with a note of what was done and why
export type OrderUnmatched = "order_unmatched";

// ---- the docket's entries ----

/** What a court order may require of parts: that they be removed, redacted or sealed, whose bytes are withheld and
 *  kept; or deleted. An order to delete withholds them at once as the others do, and nothing more by itself: it is
 *  the ground on which an owner then deletes what it names, by an entry of theirs (`DeletionGround`). */
// canon:t5w5rx — What a court order names is no longer shown in any edition or docket that carries it, and each says that an order did it
// canon:693q64 — A document in a published case that must be destroyed is destroyed alone, and the edition stays, with a note of what was done and why
export type OrderEffect = "remove" | "redact" | "seal" | "delete";

/** Why something published is deleted. There are two grounds and no other. A court order that stands requires it,
 *  named by the docket entry that names the order, with the effect `delete` on a part that names it: an edition, by
 *  the part `edition` alone, on its own case's docket; a document, by a part that names that document; an entry's
 *  copy, by a part that names that entry, the document it brings or those bytes. Or the material is unlawful to
 *  possess, which is the owner's judgment and needs no order: that is a ground for a document or a copy, and never
 *  for an edition. */
// canon:7jqj2r — An expunging reaches live state and what comes after, not past editions
// canon:mtb4xp — A published edition is deleted whole only where a court order names the whole edition, and a later edition can say why
// canon:693q64 — A document in a published case that must be destroyed is destroyed alone, and the edition stays, with a note of what was done and why
export type DeletionGround =
  { readonly is: "court_order"; readonly order: OrderRef } | { readonly is: "unlawful_to_hold" };

/** The format's own words for a response withdrawn before it was listed. They draw no conclusion, and are part of
 *  what is signed. */
// canon:39yen6 — The docket says that a response was withdrawn before it was listed, with the day, without name or text
export declare const WITHDRAWN_RESPONSE: "A response to this case was sent to its docket and was withdrawn before it was listed.";

/** Of `EntryBody`: the two new kinds, and the deletion of an edition as it is to be. */
export type EntryBodyToCome =
  /** That a response came and was withdrawn by whoever sent it before it was listed, and the day it was withdrawn.
   *  It says nothing by which the sender or the text could be known: no name, whose response it was, day it came,
   *  reason, copy or fingerprint. */
  // canon:39yen6 — The docket says that a response was withdrawn before it was listed, with the day, without name or text
  | {
      readonly kind: "response_withdrawn";
      readonly shelf: "listed";
      readonly withdrawn: EntryDay;
      readonly says: typeof WITHDRAWN_RESPONSE;
    }
  /** The edition the entry concerns is deleted from the team's own copy, whole, for the order named and this reason,
   *  for anyone to read. It says that the edition was published. It reaches no copy that anyone else holds: whoever
   *  has the case file can still check it, and the interface says so to the owner before they sign. */
  // canon:mtb4xp — A published edition is deleted whole only where a court order names the whole edition, and a later edition can say why
  | {
      readonly kind: "deletion";
      readonly shelf: "listed";
      readonly ground: Extract<DeletionGround, { is: "court_order" }>;
      readonly reason: string;
    }
  /** One document, named by the fingerprint that one of the editions the entry concerns states of it, is deleted
   *  from each of these that carries it, under whichever fingerprint, on this ground and for this reason, for anyone
   *  to read. The editions stay, with a stamp that says so. The document goes, and it alone: its original, its copy,
   *  its text, each container it came in, and each archive the record knows to hold it, which an edition may carry
   *  with another document. What the edition's own signed text says of it stays, and so does a table given from it
   *  to a calculation, or an order withholds them. It reaches no copy that anyone else holds. */
  // canon:693q64 — A document in a published case that must be destroyed is destroyed alone, and the edition stays, with a note of what was done and why
  | {
      readonly kind: "document_deletion";
      readonly shelf: "listed";
      readonly material: Sha256Hex;
      readonly ground: DeletionGround;
      readonly reason: string;
    };

/** One public docket entry, whole: the team; the case; the entry's number, from one; the digest of the entry before
 *  it, `null` for the first, so that one left out or altered shows; the edition it concerns, or, for a withdrawal,
 *  an order or a document's deletion alone, every edition from the first `through` the newest, stated by its number
 *  so that the signer says which they mean and a stranger can tell; its day; and what it says. It names no member: a
 *  reader knows the team by its key. */
// canon:8z96g9 — Every docket entry is dated, attributed, names its edition and has a captured copy; checks are on form, never merit
// canon:km2fmf — The team's slug is public, written once, and its identity in everything signed
export type DocketEntry = {
  readonly format: DocketFormat;
  readonly team: TeamSlug;
  readonly case: Id<"CASE">;
  readonly entry: number;
  readonly previous: Sha256Hex | null;
  readonly date: EntryDay;
} & (
  | {
      readonly edition: number | { readonly through: number };
      readonly body: Extract<EntryBody, { kind: "withdrawal" | "court_order" | "document_deletion" }>;
    }
  | {
      readonly edition: number;
      readonly body: Exclude<EntryBody, { kind: "withdrawal" | "court_order" | "document_deletion" }>;
    }
);

// ---- placing an entry in public ----

/** Where a document that an order or a document's deletion names stands under a fingerprint that the entry doesn't
 *  give: that fingerprint; the place among the order's parts of the first that names the document, `null` for a
 *  deletion; and the editions, but for those deleted, and the entries that state it so. What the part withholds of
 *  the document it withholds there too. A deletion takes it from the editions its entry concerns, which alone are
 *  given then, and from no entry. Once the entry is placed, anyone can see by the stamps that the fingerprints are
 *  of one document. */
// canon:t5w5rx — What a court order names is no longer shown in any edition or docket that carries it, and each says that an order did it
export type OtherForm = {
  readonly material: Sha256Hex;
  readonly part: number | null;
  readonly editions: readonly EditionRef[];
  readonly entries: readonly EntryRef[];
};

/** What an entry would do if it were placed as things stand: the editions it would stamp of its own case, each it
 *  concerns, or, for a document's deletion, each of these that carries it; and, for an order that withholds, every
 *  edition of whatever case it would withhold something from, every docket entry it would withhold, and the other
 *  forms of what it names, so that the owner is told of what goes beyond what they named. For a document's deletion
 *  the last alone is given too, and for any other entry all three are empty. */
export type EntryForeseen = {
  readonly stamps: readonly EditionRef[];
  readonly reaches: readonly EditionRef[];
  readonly entries: readonly EntryRef[];
  readonly otherForms: readonly OtherForm[];
};

/** Takes the handle and an entry ready to commit, and places it on the case's public docket in one commit with every
 *  stamp it puts on an edition, or refuses and stores nothing. A withdrawal stamps the edition it names, or each
 *  through the one it names, and never one published later. An order stamps each edition its entry concerns and
 *  every other, of whatever case, that it withholds something from, but none that this copy lacks (`NumbersStand`);
 *  its hold begins, or ends, with the commit. A deletion of an edition stamps it, and from the commit no read gives
 *  anything the edition said; that of a document stamps each edition it concerns that carries the document, and no
 *  read gives a file of it there; that of an entry's copy stamps nothing. What went is destroyed after, by
 *  `slice/publication`, whose `armCaseFiles` the caller then calls. A file that another edition or entry carries
 *  stays there, and stays readable: `whereIs` of `slice/publication` says beforehand where else each is, and there
 *  it is deleted by an entry of its own. No signed edition changes otherwise. An entry already placed with this text
 *  is answered as it stands. It waits for nothing, and all that `clearEntry` judged is judged again, the project's
 *  owners included. The moves are written, and a deleted edition's words forgotten, in the same commit, by the slot
 *  (`EditionsAsked`). */
// canon:4b2epr — A withdrawal is an owner's signed docket entry, naming one edition or all, with a published reason
// canon:yq38zd — A withdrawal is never lifted; standing behind the case again needs a new edition
// canon:66req8 — The withdrawn edition stays readable under a stamp linked to the notice
// canon:0dzqr5 — A court order addressed to the team is complied with, never silently
// canon:5zc3q9 — A docket entry is taken back by a later entry with a reason, never deleted
// canon:13rwhh — After publication the world responds without changing the case, on a docket that grows beside it
// canon:mtb4xp — A published edition is deleted whole only where a court order names the whole edition, and a later edition can say why
// canon:693q64 — A document in a published case that must be destroyed is destroyed alone, and the edition stays, with a note of what was done and why
export declare const appendDocketEntry: (
  docket: PublicDocket,
  entry: ReadyEntry,
) => Outcome<
  { readonly entry: number; readonly publishedAt: Instant; readonly placed: "now" | "before" },
  EntryRefusal,
  RefusalDetail
>;

/** Takes the handle, the entry that deleted a document or a copy as unlawful to hold and the member who lets it in
 *  again, an owner of the project whose case that entry is on, and lifts the refusal of what that entry deleted
 *  (`MaterialUnlawful`), or refuses; an entry that deleted nothing so is unknown. Another deletion for the same
 *  document refuses it still. The reason isn't given here: the caller records it first, where members read it, so
 *  that a stop between leaves a reason and nothing let in. The same again is accepted. It brings back nothing that
 *  was deleted, and ends no order. */
// canon:xxcn1b — A document deleted as unlawful to hold is refused when it is brought again, unless an owner records a reason
export declare const letInAgain: (
  docket: PublicDocket,
  by: EntryRef,
  owner: Actor,
) => Outcome<true, EntryUnknown | SignerNotOwner>;

// ---- what a court order withholds ----

/** What an entry stamped on an edition, linked to it. A withdrawal's is on the case's own docket, and gives its
 *  reason, or the order that withholds that entry. An order's may be on another case's, since an order stamps every
 *  edition it withholds something from; `endedBy` numbers the entries of the order's own docket that ended its hold,
 *  wholly or for some parts. It says what was done, by its effect and its parts, and `why`, in the words by which
 *  the order's own entry says it (`says`), or, in their place, the order that withholds that entry. A deletion's
 *  says that the edition was deleted, on what ground and why, or, in the reason's place, the order that withholds
 *  that entry. That of a document deleted from the edition says which, by the fingerprint the edition states of it,
 *  or by the digest of the archive where it was carried in another document's alone; on what ground; and why, or, in
 *  the reason's place, the order that withholds that entry. None changes what the edition concludes, even where what
 *  went supported it. A stamp stands beside the edition, and none is ever removed, a deletion included. */
// canon:66req8 — The withdrawn edition stays readable under a stamp linked to the notice
// canon:yq38zd — A withdrawal is never lifted; standing behind the case again needs a new edition
// canon:0dzqr5 — A court order addressed to the team is complied with, never silently
// canon:t5w5rx — What a court order names is no longer shown in any edition or docket that carries it, and each says that an order did it
// canon:h8z6wy — A court order's hold ends only by a later order's signed docket entry, which names the order it ends and what it ends it for
// canon:mtb4xp — A published edition is deleted whole only where a court order names the whole edition, and a later edition can say why
// canon:693q64 — A document in a published case that must be destroyed is destroyed alone, and the edition stays, with a note of what was done and why
export type Stamp = { readonly at: Instant } & (
  | {
      readonly is: "withdrawn";
      readonly entry: number;
      readonly reason: string | { readonly withheld: OrderRef };
    }
  | {
      readonly is: "deleted";
      readonly entry: number;
      readonly ground: "court_order";
      readonly reason: string | { readonly withheld: OrderRef };
    }
  | {
      readonly is: "document_deleted";
      readonly entry: number;
      readonly ground: DeletionGround["is"];
      readonly material: Sha256Hex;
      readonly reason: string | { readonly withheld: OrderRef };
    }
  | {
      readonly is: "ordered";
      readonly by: OrderRef;
      readonly effect: Withholding["effect"];
      readonly parts: readonly [OrderedPart, ...OrderedPart[]];
      readonly why: string | { readonly withheld: OrderRef };
      readonly endedBy: readonly number[];
    }
);

// ---- what the published editions ask of the docket ----

/** Takes the handle and an edition, and returns the entry that deleted it, with its day, or `null`; and each
 *  document deleted from it, by the fingerprint it states or the digest of the archive that held it, with the entry
 *  that did. Every read of an edition asks this first. Internal: whatever an order withholds of those entries. */
// canon:mtb4xp — A published edition is deleted whole only where a court order names the whole edition, and a later edition can say why
// canon:693q64 — A document in a published case that must be destroyed is destroyed alone, and the edition stays, with a note of what was done and why
export declare const deletionsOf: (
  docket: PublicDocket,
  at: EditionRef,
) => {
  readonly whole: { readonly by: EntryRef; readonly on: EntryDay } | null;
  readonly documents: readonly { readonly material: Sha256Hex; readonly by: EntryRef }[];
};
