// How a document came, for whoever asks: each arrival as the packages above are told it, what was observed of its
// fetches, what is noted when its bytes came again, and what stands at an address.
import { normalizeAddress } from "@civicsmith/found-html-capture";
import { filesNamed, partsNamed } from "@civicsmith/intake-captured-files";
import { canonicalJson, type Sha256Hex } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import { beginsWithAddress, isSameAddress } from "@civicsmith/kernel-provenance";
import { sql } from "@civicsmith/kernel-store";
import type * as C from "../contract.ts";
import {
  type ArrivalRow,
  arrivalOf,
  arrivalRows,
  arrivalsAt,
  arrivalsBeneath,
  cutFromCopy,
  notesOf,
} from "./arrivals.ts";
import { CAPTURE_PAGE_MAX } from "./declare.ts";
import { captureCame } from "./giving-way.ts";
import { arrivalsSeen, isReceiptSeen } from "./grade.ts";
import { Hold, placeRead, placeShown, State, seesDocument } from "./state.ts";
import { ABOVE, ARRIVAL, DOCUMENT, GONE } from "./tables.ts";
import { accept, pageOf, refuse } from "./values.ts";

// ---- each arrival ----

// canon:d5fzkw — Source and disclosure
const arrivedOf = (state: State, one: ArrivalRow): C.Arrived => ({
  arrival: one.arrival,
  at: one.at,
  stated: one.receiptAt,
  by: one.by,
  came: one.came,
  from: one.from,
  fromCopy: one.came === "unpacked" ? cutFromCopy(state, one) : null,
  signedIn: one.signedIn,
  name: one.name,
  address: one.came === "register_part" ? null : one.address,
  addressCut: one.cut,
});
export const arrivalsOf: typeof C.arrivalsOf = (capturing, document) => {
  const state = State.of(capturing);
  return arrivalRows(state, document).map((one) => arrivedOf(state, one));
};

/** From which documents a document's bytes came though no arrival says so: those that brought it in itself, and those
 *  that so brought in an archive it was cut from, or one of the documents found here. */
// canon:72kdx3 — A member who receives material in confidence may limit the material itself to named projects, and may share it with more projects or open it to the team later
export const arrivalsUntold: typeof C.arrivalsUntold = (capturing, document) =>
  State.of(capturing)
    .rows(sql`SELECT above FROM ${ABOVE} WHERE document = ${document} AND untold = 1`)
    .map(({ above }) => String(above) as C.InformationId);

// canon:8rmqvz — The unredacted original stays in the team as it is, and only the redacted copy leaves
// canon:s4na5x — A file inside a captured archive is part of that archive, not derived from it
export const madeFrom: typeof C.madeFrom = (capturing, document) =>
  State.of(capturing)
    .rows(
      sql`SELECT document, came FROM ${ARRIVAL} WHERE from_document = ${document} AND confirmed = 'first' ORDER BY n`,
    )
    .map((row) => ({ document: String(row.document), as: String(row.came) })) as unknown as ReturnType<
    typeof C.madeFrom
  >;

// canon:5cajqx — A reading-room or paywalled standard's text is kept inside the team
export const tiesOf: typeof C.tiesOf = (capturing, documents) => {
  const state = State.of(capturing);
  const asked = canonicalJson(documents);
  const ties = state.rows(
    sql`SELECT d.document, o.document AS source, 'same_bytes' AS way FROM ${DOCUMENT} d JOIN ${DOCUMENT} o ON o.capture = d.capture AND o.document <> d.document WHERE d.document IN (SELECT value FROM json_each(${asked}))
      UNION SELECT document, from_document, came FROM ${ARRIVAL} WHERE from_document IS NOT NULL AND from_document <> document AND document IN (SELECT value FROM json_each(${asked}))
      UNION SELECT document, from_document, came FROM ${ARRIVAL} WHERE from_document IS NOT NULL AND from_document <> document AND from_document IN (SELECT value FROM json_each(${asked}))
      UNION SELECT document, above, came FROM ${ABOVE} WHERE came IS NOT NULL AND document IN (SELECT value FROM json_each(${asked}))
      UNION SELECT document, above, came FROM ${ABOVE} WHERE came IS NOT NULL AND above IN (SELECT value FROM json_each(${asked}))`,
  );
  const parts = partsNamed(state.given.fileHold, documents).map((one) => ({ ...one, way: "part" }));
  return [...ties, ...parts] as unknown as ReturnType<typeof C.tiesOf>;
};

export const digestsOf: typeof C.digestsOf = (capturing, documents) =>
  new Map(
    State.of(capturing)
      .rows(
        documents === null
          ? sql`SELECT document, capture FROM ${DOCUMENT} WHERE capture IS NOT NULL`
          : sql`SELECT document, capture FROM ${DOCUMENT} WHERE capture IS NOT NULL AND document IN (SELECT value FROM json_each(${canonicalJson(documents)}))`,
      )
      .map((row) => [String(row.document), String(row.capture) as Sha256Hex]),
  );
export const filesIn: typeof C.filesIn = (capturing, document) =>
  filesNamed(State.of(capturing).given.fileHold, document);

// canon:d5kpaf — An expunging leaves a tombstone, never the content
export const arrivalNamed: typeof C.arrivalNamed = (capturing, arrival) => {
  const state = State.of(capturing);
  const [row] = state.rows(sql`SELECT * FROM ${ARRIVAL} WHERE arrival = ${arrival}`);
  if (row !== undefined) {
    const one = arrivalOf(row);
    return { document: one.document, arrived: arrivedOf(state, one) };
  }
  const [gone] = state.rows(sql`SELECT document FROM ${GONE} WHERE arrival = ${arrival}`);
  return gone === undefined ? null : { document: String(gone.document) as C.InformationId, arrived: null };
};

// ---- what was observed ----

// canon:tkead5 — Every submission carries the bytes as obtained and, per document, its provenance
export const transportOf: typeof C.transportOf = (capturing, ctx, document) => {
  const state = State.of(capturing);
  if (!seesDocument(state, ctx, document)) return refuse("document_unknown");
  return accept(
    arrivalRows(state, document).flatMap((one) =>
      one.ownReceipt && one.transport !== null && isReceiptSeen(state, ctx, one) ? [one.transport] : [],
    ),
  );
};

// canon:wb1a0r — Observation
// canon:vxq35y — A capture from the publisher and a capture through an archive are versions of one document
// canon:2x4bv8 — Why the evidence is shared and the thinking is not
// canon:jgsbj4 — The knocker's note travels with the capture as their words; their contact detail never leaves the inbox
export async function observationsRun(
  state: State,
  ctx: CallContext,
  { document, after, limit }: { readonly document: string; readonly after: string | null; readonly limit: number },
) {
  if (!seesDocument(state, ctx, document)) return refuse("document_unknown");
  const seen = arrivalRows(state, document).filter(
    (one) => one.confirmed !== "first" && isReceiptSeen(state, ctx, one),
  );
  const from = after === null ? null : placeRead(state, "observations", after);
  // What this read gave a position for is still among the document's arrivals, though the call may see it no longer.
  const isGiven = (n: number) => arrivalRows(state, document).some((one) => one.n === n && one.confirmed !== "first");
  if (after !== null && (from === null || !isGiven(from))) return refuse("position_malformed");
  const rest = seen.filter(({ n }) => from === null || n < from).reverse();
  const items = rest.slice(0, pageOf(limit, CAPTURE_PAGE_MAX));
  const last = items.at(-1);
  const notes = notesOf(state, document);
  return accept({
    items: items.map((one) => ({
      at: one.at,
      route: one.came === "fetched" ? (one.transport?.through.route ?? one.route) : one.route,
      note: notes.get(one.arrival) ?? null,
      confirmed: one.confirmed as C.AlreadyHeld["confirmed"],
    })),
    next: last !== undefined && rest.length > items.length ? placeShown(state, "observations", last.n) : null,
  } satisfies C.CapturePage<C.ObservationNoted>);
}

// ---- what stands at an address ----

// canon:1aq6vs — The address is stored in normalized form beside the raw form, never in place of it
export const documentsAt: typeof C.documentsAt = (capturing, address) => [
  ...new Set(arrivalsAt(State.of(capturing), normalizeAddress(address)).map(({ document }) => document)),
];

/** Whether a document standing at the address came by a member's own act, dated when it was asked. */
export const broughtByMember: typeof C.broughtByMember = (capturing, address, since) =>
  arrivalsAt(State.of(capturing), normalizeAddress(address)).some(
    ({ asked }) => asked !== null && Date.parse(asked) >= Date.parse(since),
  );

export const addressServings: typeof C.addressServings = (hold, of) => {
  const state = Hold.of(hold);
  const servedAt = (one: ArrivalRow) => one.servedAt ?? (one.servedBy === "archive" ? null : one.at);
  const arrivals =
    "address" in of
      ? arrivalsAt(state, normalizeAddress(of.address))
      : [...arrivalRows(state, of.document)].sort((a, b) => {
          const [x, y] = [servedAt(a) ?? "", servedAt(b) ?? ""];
          return x === y ? b.n - a.n : x < y ? 1 : -1;
        });
  return arrivals.flatMap((one): C.AddressServed[] =>
    one.servedBy === null || one.address === null
      ? []
      : [
          {
            document: one.document,
            capture: captureCame(state, one.document) as C.AddressServed["capture"],
            address: one.address,
            cut: one.cut,
            at: servedAt(one),
            by: one.servedBy,
            directedBy: one.fetched ? one.directedBy : null,
            signedIn: one.fetched ? one.signedIn : null,
          },
        ],
  );
};

/** Whether words name a part of a page. No address is captured with one, so no cut finds what they say there. */
const isPart = (words: string): boolean => /#\s*\S/.test(words);
/** Whether words are an address and nothing more, a `#` part of their own being more. */
const isWhole = (words: string, address: string): boolean => !isPart(words) && isSameAddress(words, address);
/** Whether words begin with the address kept, in any spelling, and go on. The path cut off may have held a space, so
 *  what goes on can't be told from a sentence. */
function isPast(words: string, kept: string): boolean {
  if (isWhole(words, kept)) return false;
  // A space, or none, may stand anywhere in either.
  const bare = (text: string): string => text.replace(/\s+|\+|%20/g, "");
  const given = words
    .trim()
    .replace(/\s+/g, " ")
    .replace(/^((?:https?:\/\/)?)[^/?#]*@/i, "$1");
  const shorter = bare(kept);
  // An address that ends within its path may end within a word; its host, and a part of the path that a slash closes,
  // end where they end.
  const isOpen = /^[^:/]+:\/\/[^/]+\/.*[^/]$/.test(kept);
  // The address kept has no query, and no spelling of it is longer than its every character encoded, a space after each.
  const end = Math.min(/[?#]/.exec(given)?.index ?? given.length, 4 * kept.length + 32);
  for (let at = 1; at <= end; at += 1) {
    const [start, rest] = [given.slice(0, at), given.slice(at)];
    const isEnded = isOpen || rest === "" || /^[\s/?#]/.test(rest) || /(?:\/|%2f)\s*$/i.test(start);
    if (isEnded && isSameAddress(bare(start), shorter)) return true;
  }
  return false;
}
/** The arrivals of any document at an address that words are, however they are spelled (`isSameAddress`). */
function arrivalsSaid(state: State, words: string): readonly ArrivalRow[] {
  const exact = arrivalsAt(state, normalizeAddress(words));
  if (!beginsWithAddress(words.replace(/\s+/g, ""))) return exact;
  // The address as far as the first space of its path, encoded character or slash that may be wanting: what every
  // spelling shares.
  const closed = words.replace(/^(?:[^/]*:\s*\/\s*\/)?[^/]*/, (host) => host.replace(/\s+/g, ""));
  const first = /^(?:https?:\/\/)?([^\s%?#]*)/i.exec(closed)?.[1] ?? "";
  const start = normalizeAddress(`https://${first.replace(/^[^/]*@/, "")}`).replace(/^https:\/\/|\/+$/g, "");
  const near = arrivalsBeneath(state, start).filter(({ address }) => address !== null && isSameAddress(words, address));
  return [...exact, ...near];
}
// canon:pv4be6 — A paid or account-gated result is marked only by its capturer
export function saidOf(
  state: State,
  ctx: CallContext,
  document: string,
  words: string,
): "whole" | "cut" | "elsewhere" | null {
  if (!seesDocument(state, ctx, document)) return null;
  const at = arrivalsSeen(state, ctx, document).flatMap(({ address, cut }) =>
    address === null ? [] : [{ address, cut }],
  );
  if (at.some(({ address, cut }) => !cut && isWhole(words, address))) return "whole";
  if (at.some(({ address, cut }) => cut && isPast(words, address))) return "cut";
  if (at.some(({ address }) => isWhole(words, address))) return "whole";
  const isHeld = arrivalsSaid(state, words).some(
    (one) => one.document !== document && seesDocument(state, ctx, one.document) && isReceiptSeen(state, ctx, one),
  );
  return isHeld ? "elsewhere" : null;
}
export const addressSaid: typeof C.addressSaid = (hold, ctx, document, words) =>
  saidOf(Hold.of(hold), ctx, document, words);
