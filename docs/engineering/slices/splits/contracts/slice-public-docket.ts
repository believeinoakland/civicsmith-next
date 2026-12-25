// What `slice/public-docket` is still to get: the note on an order's stamp, and the entry for a response withdrawn before it
// was listed. Everything else of this paper is in `packages/slice/public-docket/contract.ts`. `Stamp`, which the contract
// has already, is given as it is to be then, whole; the rest is new.

// ---- the docket's entries ----

/** The format's own words for a response withdrawn before it was listed. They draw no conclusion, and are part of
 *  what is signed. */
// canon:39yen6 — The docket says that a response was withdrawn before it was listed, with the day, without name or text
export declare const WITHDRAWN_RESPONSE: "A response to this case was sent to its docket and was withdrawn before it was listed.";

/** Of `EntryBody`: the new kind. */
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
    };

// ---- what a court order withholds ----

/** What an entry stamped on an edition, linked to it. A withdrawal's is on the case's own docket, and gives its
 *  reason, or the order that withholds that entry. An order's may be on another case's, since an order stamps every
 *  edition it withholds something from; `endedBy` numbers the entries of the order's own docket that ended its hold,
 *  wholly or for some parts. It says what was done, by its effect and its parts, and `why`, in the words by which
 *  the order's own entry says it (`says`), or, in their place, the order that withholds that entry. A deletion's says
 *  that the edition was deleted, on what ground and why, or, in the reason's place, the order that withholds that
 *  entry. That of a document deleted from the edition says which, by
 *  the fingerprint the edition states of it, or by the digest of a file that held it and went as another thing's, an
 *  archive that came with another document above all; on what ground; and why, or, in the reason's place, the order
 *  that withholds that entry. None changes what the edition concludes, even where what went or is withheld supported
 *  it. A stamp stands beside the edition, and none is ever removed, a deletion included. */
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
