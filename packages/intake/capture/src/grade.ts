// What a copy is worth: the letter of each arrival, and the strongest among them.
import { attestationsOf } from "@civicsmith/intake-attestations";
import type { Id, Sha256Hex } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import { receiptsOf } from "@civicsmith/kernel-provenance";
import { type Actor, sql } from "@civicsmith/kernel-store";
import type * as C from "../contract.ts";
import { type ArrivalRow, arrivalRows } from "./arrivals.ts";
import { FETCHED_CEILING, RECEIVED_CEILING } from "./declare.ts";
import { documentRow, State, seesDocument } from "./state.ts";
import { ARRIVAL } from "./tables.ts";
import { accept, refuse, textOrNull } from "./values.ts";

/** What of a grade note rests on arrivals alone; and the archives whose letter it is, the nearest first, none for one
 *  that is its own. */
export type Graded = Pick<C.GradeNote, "letter" | "rests" | "by" | "lowered" | "unprotected"> & {
  readonly archives: readonly string[];
};

const RESTS: Readonly<Record<ArrivalRow["came"], C.GradeBasis>> = {
  fetched: "fetched",
  own_browser: "member",
  given: "member",
  in_person: "in_person",
  pulled: "member",
  with_page: "page",
  unpacked: "container",
  redacted: "original",
  imported: "imported",
  register_part: "register_part",
  cited: "cited_only",
};
export const restsOf = (one: Pick<ArrivalRow, "came" | "route">): C.GradeBasis =>
  one.came === "fetched" && one.route === "archive" ? "archived" : RESTS[one.came];

// canon:pv4be6 — A paid or account-gated result is marked only by its capturer
/** Whether an arrival is lowered as a paid result: a public fetch is never asked about, being public by what it is; and
 *  until somebody keeps such marks, whatever came signed in is. Nobody sent a file cut from an archive, or a page's part, so
 *  what it has of the other is asked of that one alone. */
export function isPaid(state: State, one: ArrivalRow): boolean {
  const isHandedOver = one.came === "own_browser" || one.came === "given" || one.came === "pulled";
  const isAsked =
    isHandedOver || (one.signedIn === true && one.fetched && one.came !== "with_page" && one.came !== "unpacked");
  if (!isAsked || one.by === null) return false;
  if (state.paid === null) return one.signedIn === true;
  return state.paid(one.document, { by: one.by, at: one.at }) !== false;
}

const NONE: ReadonlySet<string> = new Set();
/** What a call may be told of the document that another one it sees was cut from: what it sees of that one, or, where it
 *  sees none of it, all, since the receipt of the one it sees tells it (`Unpacked` of `kernel/provenance`). */
const callAbove = (state: State, ctx: CallContext | null, document: string): CallContext | null =>
  ctx !== null && seesDocument(state, ctx, document) ? ctx : null;
/** One arrival's own letter, as the call may be told of it, or for no call. An archive may hold itself, at any depth; a way that leads back to one of the documents
 *  that are being judged (`within`) says nothing of a letter, and is `null`. */
// canon:pbcnpm — Grade B is the bytes as fetched, hashed at receipt, with locator and instant
// canon:8qphvx — A Drive export keeps capture grade B, and its conversion step's cap is undetermined until calibrated
// canon:xvfx4f — Grade C is a capture through a web archive, or a citation with no archived bytes
// canon:f79d4s — Fetches are of public hosts, over https wherever the site offers it
// canon:eamk94 — A paid-service result is capped one rank below a public capture of the same page
// canon:xqn32w — An uploaded archive is opened as a fetched one is, and its files take the upload's received grade
export function gradeOfArrival(
  state: State,
  ctx: CallContext | null,
  one: ArrivalRow,
  within: ReadonlySet<string> = NONE,
): Graded | null {
  const rests = restsOf(one);
  if (one.came === "cited") return { letter: "C", rests, by: null, lowered: false, unprotected: false, archives: [] };
  const source = one.from === null || documentRow(state, one.from) === null ? null : one.from;
  if (one.came === "unpacked" && source !== null) {
    const archive = bestOf(state, callAbove(state, ctx, source), source, within);
    return archive === null ? null : { ...archive, rests, archives: [source, ...archive.archives] };
  }
  let own: Omit<Graded, "rests"> = {
    letter: one.letter ?? (rests === "archived" ? "C" : FETCHED_CEILING),
    by: one.letterBy,
    lowered: one.lowered,
    unprotected: one.unprotected,
    archives: [],
  };
  if (one.came === "with_page" && source !== null) {
    const page = arrivalRows(state, source).find(({ at }) => at === one.pageAt);
    if (page !== undefined) {
      const whole = gradeOfArrival(state, callAbove(state, ctx, source), page, within);
      if (whole === null) return null;
      own = { ...whole, unprotected: whole.unprotected || one.unprotected, archives: [] };
    }
  }
  if (own.unprotected) return { ...own, rests, letter: "C", lowered: false };
  if (own.letter !== "C" && isPaid(state, one)) return { ...own, rests, letter: "C", lowered: true };
  return { ...own, rests };
}

/** Whether a call may see the receipt of one arrival of a document it sees. It is `kernel/provenance`'s to say, which
 *  withholds only that of a file cut from an archive, or served with a page, whose material is kept from the caller; and
 *  it is asked of no other, nor once the archive is held no more. */
// canon:72kdx3 — A member who receives material in confidence may limit the material itself to named projects, and may open it to the team later
export function isReceiptSeen(state: State, ctx: CallContext, one: ArrivalRow): boolean {
  if (one.from === null || (one.came !== "unpacked" && one.came !== "with_page")) return true;
  if ((ctx.sight.keptAway ?? []).length === 0 || documentRow(state, one.from) === null) return true;
  const capture = String(documentRow(state, one.document)?.capture) as Sha256Hex;
  return receiptsOf(state.given.provenance, ctx, capture).some(
    ({ document, at }) => document === one.document && at === one.receiptAt,
  );
}
/** Whether a call that sees a document is told of an arrival by which its letter became better: one of its own, or of an
 *  archive it was cut from, at any depth. One that is held no more is told of as what it left is. */
export function isSightingTold(
  state: State,
  ctx: CallContext | null,
  document: string,
  arrival: string,
  within: ReadonlySet<string> = NONE,
): boolean {
  const [held] = state.rows(sql`SELECT document FROM ${ARRIVAL} WHERE arrival = ${arrival}`);
  if (held === undefined) return true;
  const inside = new Set([...within, document]);
  return arrivalRows(state, document)
    .filter((one) => ctx === null || isReceiptSeen(state, ctx, one))
    .some(({ arrival: own, came, from }) => {
      if (own === arrival) return true;
      if (came !== "unpacked" || from === null || inside.has(from)) return false;
      return isSightingTold(state, callAbove(state, ctx, from), from, arrival, inside);
    });
}

/** The arrivals of a document that a call which sees it is told of; all of them where that would be none, since what it
 *  is called is the document's own. */
export function arrivalsSeen(state: State, ctx: CallContext, document: string): readonly ArrivalRow[] {
  const all = arrivalRows(state, document);
  const seen = all.filter((one) => isReceiptSeen(state, ctx, one));
  return seen.length === 0 ? all : seen;
}

// canon:h8jsex — A capture with receipts by more than one route takes the strongest grade among them
/** A document's grade, by the receipts the call may see, or by all of them for no call. Of two alike the one that was
 *  not lowered goes first, then the one that the system measured, then the first to come. Where the call may see the
 *  document and none of its receipts, nothing it may see supports more than C, and nobody is named. */
export function gradeHeld(state: State, ctx: CallContext | null, document: string): Graded {
  const best = bestOf(state, ctx, document, NONE);
  if (best === null) throw new TypeError("capture: the document has no arrival");
  return best;
}
function bestOf(state: State, ctx: CallContext | null, document: string, within: ReadonlySet<string>): Graded | null {
  if (within.has(document)) return null;
  const inside = new Set([...within, document]);
  const all = arrivalRows(state, document).filter(({ ownReceipt, came }) => ownReceipt || came === "cited");
  const seen = ctx === null ? all : all.filter((one) => isReceiptSeen(state, ctx, one));
  const graded = (seen.length === 0 ? all : seen).flatMap((one) => gradeOfArrival(state, ctx, one, inside) ?? []);
  const isFirst = (a: Graded, b: Graded): boolean => {
    if (a.letter !== b.letter) return a.letter < b.letter;
    if (a.lowered !== b.lowered) return b.lowered;
    return a.by === null && b.by !== null;
  };
  const strongest = graded.reduce<Graded | null>(
    (held, one) => (held === null || isFirst(one, held) ? one : held),
    null,
  );
  if (strongest === null) return null;
  const best: Graded =
    seen.length > 0 ? strongest : { ...strongest, letter: "C", by: null, lowered: false, archives: [] };
  if (Number(documentRow(state, document)?.part_unprotected) !== 1) return best;
  return { ...best, letter: "C", lowered: best.letter === "C" && best.lowered, unprotected: true };
}

type Shown = Pick<C.GradeNote, "coAttested" | "owed">;
/** What is attested and owed over a document's own capture, as far as the call may see. */
function attested(state: State, ctx: CallContext, document: string): Shown {
  const none: Shown = { coAttested: false, owed: [] };
  const capture = textOrNull(documentRow(state, document)?.capture);
  if (capture === null || !seesDocument(state, ctx, document)) return none;
  const held = attestationsOf(state.given.attesting, ctx, capture as Sha256Hex);
  if (!held.ok) return none;
  const { coAttested, owed, attempts, carried } = held.value;
  if (!coAttested || !carried.some((one) => one.coAttested)) return { coAttested, owed };
  // An archive it was cut from is co-attested, which is that one's: the capture itself is by what is held over it.
  const isHeld = (kind: string) => attempts.some((one) => one.kind === kind && one.outcome === "held");
  const isFetched = arrivalRows(state, document).some(({ fetched, address }) => fetched && address !== null);
  return { coAttested: isHeld("timestamp") && (!isFetched || isHeld("archive_save")), owed };
}
/** A document's grade note, whole, for a call that sees it. */
// canon:8399w9 — Capture grade
// canon:cx8aw6 — The gap to Grade A is recorded, and a failed capture is recorded as attempted and unavailable
// canon:5amcbs — A file cut out unambiguously is its own capture, carrying the archive's grade unchanged
export function noteOf(state: State, ctx: CallContext, document: string): C.GradeNote {
  const { archives, ...graded } = gradeHeld(state, ctx, document);
  // The archive that gives the letter gives the attestations, and the outermost is the one that came by itself.
  return { ...graded, ...attested(state, ctx, archives.at(-1) ?? document), gap: "no_replayable_archive" };
}

export const gradeOf: typeof C.gradeOf = (capturing, ctx, document) => {
  const state = State.of(capturing);
  return seesDocument(state, ctx, document) ? accept(noteOf(state, ctx, document)) : refuse("document_unknown");
};

// canon:x1cjnm — A member's letter, where a rule allows one, is bounded by a ceiling the record computes
// canon:hdyjxk — A received capture's grade is the member's authored letter, bounded by the computed ceiling
/** Whether a letter may stand on material received, or made in person. */
export const isReceivedLetter = (letter: string | null): letter is C.ReceivedLetter =>
  letter === RECEIVED_CEILING || letter === "C";

/** What an arrival's row is to keep of its letter: what was put on it, or, where another document gives it, how that
 *  one stands now. */
export type LetterKept = {
  readonly letter: C.ReceivedLetter | null;
  readonly letterBy: Actor | null;
  readonly lowered: boolean;
  readonly unprotected: boolean;
};
// canon:8rmqvz — The unredacted original stays in the team as it is, and only the redacted copy leaves
// canon:t036mr — An imported case is read-only, and its findings are confirmed on import
// canon:3gq50j — Public registers brought in whole or in part, mechanically, unassisted first
export function letterKept(
  state: State,
  came: ArrivalRow["came"],
  filing: Pick<C.DocumentFiling, "letter">,
  by: Actor | null,
  from: Id<string> | null,
  pageAt: string | null,
  unprotected: boolean,
): LetterKept {
  const none = { letter: null, letterBy: null, lowered: false, unprotected };
  switch (came) {
    case "own_browser":
    case "given":
    case "pulled":
    case "in_person":
      return { ...none, letter: isReceivedLetter(filing.letter) ? filing.letter : "C", letterBy: by };
    case "imported":
      return { ...none, letter: filing.letter === "A" || filing.letter === "B" ? FETCHED_CEILING : "C" };
    case "redacted":
    case "register_part":
      // What is said of the one it was made from is told by the letter alone.
      return from === null ? none : { ...none, letter: gradeHeld(state, null, from).letter };
    case "unpacked": {
      if (from === null) return none;
      const { letter, by: letterBy, lowered, unprotected: over } = gradeHeld(state, null, from);
      return { letter, letterBy, lowered, unprotected: over };
    }
    case "with_page": {
      const page = from === null ? undefined : arrivalRows(state, from).find(({ at }) => at === pageAt);
      if (page === undefined) return none;
      const graded = gradeOfArrival(state, null, page);
      if (graded === null) return none;
      const { letter, by: letterBy, lowered, unprotected: over } = graded;
      return { letter, letterBy, lowered, unprotected: over || unprotected };
    }
    default:
      return none;
  }
}
