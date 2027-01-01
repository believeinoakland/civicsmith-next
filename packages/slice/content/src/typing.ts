// What members type of a part of a document: each a piece of its own, resting on no reading.
import type { Extent } from "@civicsmith/found-passages";
import { canonicalChain, readChain } from "@civicsmith/found-text-chain";
import type { DocumentNotInUse, DocumentUnknown, NothingCaptured, PositionMalformed } from "@civicsmith/intake-capture";
import { nameOutside } from "@civicsmith/intake-text";
import { type Id, type Instant, type JsonValue, type Outcome, sha256 } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import { type Actor, sql } from "@civicsmith/kernel-store";
import type {
  ContentPage,
  ContentShown,
  PlaceFinding,
  PlaceMalformed,
  PlaceOutside,
  TypingMalformed,
  TypingShown,
} from "../contract.ts";
import { accept, refuse } from "./outcome.ts";
import { type Making, makePiece, pieceAt } from "./pieces.ts";
import { asText, held, NO_FACTS, orderOf, parsePlace } from "./places.ts";
import { typingRows } from "./reads.ts";
import { attestationStands, attestationsOf, shownPiece } from "./standing.ts";
import { add, type ContentState, runIn } from "./state.ts";
import { TYPING } from "./tables.ts";
import { isKeepable, pageOf, TYPING_MAX } from "./values.ts";
import { type Holder, Viewer } from "./viewer.ts";
import { gatherOne } from "./words.ts";

/** A place to be typed from or looked at: held to what the document's reading says of it, where there is one. */
// canon:m7stk4 — A member may select a part of a document and type what it says, with nothing prefilled
export function placeOf(
  viewer: Viewer,
  document: Id<string>,
  value: JsonValue,
): Outcome<
  { readonly place: Extent; readonly unchecked: Making["unchecked"]; readonly order: string },
  PlaceMalformed | PlaceOutside,
  PlaceFinding
> {
  const facts = viewer.current(document)?.facts ?? NO_FACTS;
  const parsed = parsePlace(value, facts);
  if (!parsed.ok) return parsed;
  const bounds = held(parsed.value, facts, nameOutside(viewer.state.given.text, document, parsed.value));
  if (!bounds.ok) return bounds;
  return accept({ place: parsed.value, unchecked: bounds.value.unchecked, order: orderOf(parsed.value, facts) });
}

type InUse = { readonly document: Id<string>; readonly capture: Making["capture"]; readonly holder: Holder };

/** A captured document in use that the call may see, or why it is none. */
// canon:81qzj2 — Nothing captured is read, searched, cited or published until it has a file safety verdict
export function documentInUse(
  viewer: Viewer,
  document: string,
): Outcome<InUse, DocumentUnknown | DocumentNotInUse | NothingCaptured> {
  const holder = viewer.document(document);
  if (holder === null) return refuse("document_unknown");
  if (holder.capture === null) return refuse("nothing_captured");
  if (holder.heldFrom !== null) return refuse("document_not_in_use");
  return accept({ document: holder.document, capture: holder.capture, holder });
}

/** The chain of a typing: one step, which names the member and the digest of what they typed, and never the instant,
 *  so that the same one typed again is the same piece. */
// canon:aavje3 — A member's typing is a step of its own kind in the chain: its cap undetermined by declaration, and a letter on it refused
function typedChain(member: Actor, typed: string) {
  const read = readChain([{ step: "typed", member, text_sha256: sha256(typed) }]);
  if (!read.ok) throw new TypeError(`content: a typing's chain was refused (${read.code})`);
  return canonicalChain(read.chain);
}

// canon:m7stk4 — A member may select a part of a document and type what it says, with nothing prefilled
// canon:yybfhc — A typing is authored text: its fidelity is undetermined and stated, and no machine's letter bounds it
export function typePart(
  state: ContentState,
  ctx: CallContext,
  asked: { readonly document: string; readonly place: JsonValue; readonly typed: string },
): Outcome<
  ContentShown,
  DocumentUnknown | DocumentNotInUse | NothingCaptured | PlaceMalformed | PlaceOutside | TypingMalformed,
  PlaceFinding
> {
  const viewer = new Viewer(state, ctx);
  const opened = documentInUse(viewer, asked.document);
  if (!opened.ok) return opened;
  const { document, capture, holder } = opened.value;
  const found = placeOf(viewer, document, asked.place);
  if (!found.ok) return found;
  if (!isKeepable(asked.typed, TYPING_MAX)) return refuse("typing_malformed");
  const { unchecked, order } = found.value;
  // canon:a6w5vr — Text read off an image cited as itself is separate content with its own chain
  const place = found.value.place.kind === "image" ? asText(found.value.place) : found.value.place;
  const chain = typedChain(ctx.caller, asked.typed);
  const making: Making = { document, capture, place, rests: "typed", chain, unchecked, order, reading: null };
  const address = state.write(ctx.caller, (tx) => {
    const typed = makePiece(tx, making, gatherOne(asked.typed, place, null), "member");
    const [known] = runIn(tx, sql`SELECT address FROM ${TYPING} WHERE document = ${document} AND address = ${typed}`);
    if (known === undefined) add(tx, TYPING, { document, address: typed, by_member: ctx.caller, at: state.instant() });
    return typed;
  });
  const piece = pieceAt(state, document, address);
  if (piece === null) throw new TypeError("content: a typing that was kept is not held");
  return accept(shownPiece(viewer, piece, holder));
}

/** Who typed a piece, `null` where it is no typing. */
export function typistOf(state: ContentState, document: string, address: string): Actor | null {
  const row = state.row(sql`SELECT by_member FROM ${TYPING} WHERE document = ${document} AND address = ${address}`);
  return row === null ? null : (String(row.by_member) as Actor);
}

// canon:yybfhc — A typing is authored text: its fidelity is undetermined and stated, and no machine's letter bounds it
export function typingsOf(
  state: ContentState,
  ctx: CallContext,
  asked: { readonly document: string; readonly after: string | null; readonly limit: number },
): Outcome<ContentPage<TypingShown>, DocumentUnknown | DocumentNotInUse | PositionMalformed> {
  const viewer = new Viewer(state, ctx);
  const { document, after, limit } = asked;
  const holder = viewer.document(document);
  if (holder === null) return refuse("document_unknown");
  if (holder.heldFrom !== null) return refuse("document_not_in_use");
  let from = Number.MAX_SAFE_INTEGER;
  if (after !== null) {
    const row = state.row(sql`SELECT write_order FROM ${TYPING} WHERE document = ${document} AND address = ${after}`);
    if (row === null) return refuse("position_malformed");
    from = Number(row.write_order);
  }
  const attestations = attestationsOf(state, document);
  return accept(
    pageOf(
      typingRows(state, document, from),
      limit,
      (row): TypingShown | null => {
        const piece = pieceAt(state, document, String(row.address));
        if (piece === null) return null;
        return {
          content: shownPiece(viewer, piece, holder, attestations),
          by: String(row.by_member) as Actor,
          at: String(row.at) as Instant,
          attestedBy: attestations.filter((one) => one.address === piece.address && attestationStands(one)).length,
        };
      },
      (row) => String(row.address),
    ),
  );
}
