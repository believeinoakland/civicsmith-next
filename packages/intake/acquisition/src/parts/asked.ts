// Asking for parts to be interpreted, and what is told of those that are.
import { canonicalExtent, checkExtentBounds, type Extent, readExtent } from "@civicsmith/found-passages";
import type { InformationId, Purpose } from "@civicsmith/intake-capture";
import type { CallContext } from "@civicsmith/kernel-ops";
import type { RowResolver } from "@civicsmith/kernel-record";
import { arm } from "@civicsmith/kernel-scheduler";
import type { Transaction } from "@civicsmith/kernel-store";
import type { WorkProposalId } from "@civicsmith/kernel-work";
import type * as C from "../../contract.ts";
import type { Handler } from "../ops.ts";
import type { PARTS_OPS } from "../ops-parts.ts";
import { pageOf } from "../pages.ts";
import { factsHeld, placeIn } from "../places.ts";
import type { Order } from "../positions.ts";
import { actRefused, documentInUse, purposeSeen, sessionRefused, standing, textHeld, textInUse } from "../standing.ts";
import { State } from "../state.ts";
import { accept, refuse } from "../values.ts";
import { compareOrders, orderOf, partShown, partsOf, reasonAsked, reasonSeen, want } from "./held.ts";

type Does<Name extends keyof typeof PARTS_OPS> = Handler<(typeof PARTS_OPS)[Name]["op"]>;

export const interpretedParts: Does<"interpretedParts"> = async (state, ctx, { document, after, limit }) => {
  const held = documentInUse(state, ctx, document);
  if (!held.ok) return held.code === "nothing_captured" ? accept({ items: [], next: null }) : (held as never);
  const own = held.value.document;
  const parts = partsOf(state, own)
    .map((one) => ({ one, order: orderOf(state, own, one.place) }))
    .sort((a, b) => compareOrders(a.order, b.order));
  return pageOf(
    state,
    ctx,
    { list: ["interpreted_parts", own], after, limit },
    (from: Order | null, most) =>
      (from === null ? parts : parts.filter(({ order }) => compareOrders(order, from) > 0)).slice(0, most),
    ({ one, order }) => ({ order, item: partShown(state, ctx, one) }),
  );
};

/** Written under this package's own name, and never the caller's. */
export const openPart: Does<"openPart"> = async (state, ctx, { document, part }) => {
  const refused = sessionRefused(ctx);
  if (refused !== null) return refuse(refused);
  const opened = state.transact(null, (tx) => {
    const text = textInUse(state, ctx, document);
    if (!text.ok) return text;
    const place = placeIn(state, text.value, part);
    if (!place.ok) return place;
    return accept(partShown(state, ctx, want(state, tx, text.value.document, place.value, null)));
  });
  if (opened.ok) await arm(state.given.scheduler);
  return opened;
};

export const interpretPart: Does<"interpretPart"> = async (state, ctx, { document, part, for: purpose }) => {
  const asked = state.transact(ctx, (tx) => {
    const refused = actRefused(state, ctx);
    if (refused !== null) return refuse(refused);
    const text = textInUse(state, ctx, document);
    if (!text.ok) return text;
    const place = placeIn(state, text.value, part);
    if (!place.ok) return place;
    if (!purposeSeen(state, ctx, purpose)) return refuse("purpose_unknown");
    const [one] = askForParts(state, tx, ctx, text.value.document, [place.value], purpose, null);
    if (one === undefined) throw new TypeError("acquisition: a part asked for was not kept");
    return accept(one);
  });
  if (asked.ok) await arm(state.given.scheduler);
  return asked;
};

export function askForParts(
  state: State,
  tx: Transaction,
  ctx: CallContext,
  document: InformationId,
  parts: readonly Extent[],
  purpose: Purpose,
  from: { readonly proposal: WorkProposalId; readonly uptake: C.ReadingUptake } | null,
): readonly C.InterpretedPart[] {
  const each = new Map(parts.map((place) => [canonicalExtent(place), place]));
  const asked = { how: "asked", by: ctx.caller, for: purpose, from } as const;
  return [...each.values()].map((place) => partShown(state, ctx, want(state, tx, document, place, asked)));
}

/** Nothing of the context is kept: neither whose call it was, nor when. */
export const interpretCited: typeof C.interpretCited = async (acquiring, ctx, { document, part, finding }) => {
  if (ctx.away) throw new TypeError("acquisition: a call for a member who is away cites nothing");
  const state = State.of(acquiring);
  const kept = state.transact(null, (tx) => {
    const one = standing(state, ctx, document);
    if (one.is === "unknown") return refuse("document_unknown");
    const read = readExtent(part);
    if (!read.ok) return refuse("place_outside", { bounds: read as C.PlaceFinding["bounds"] });
    // Of a document out of use nothing is said of its text, and a refusal of the place would say something.
    const text = one.is === "in_use" ? textHeld(state, one.document) : null;
    if (text?.ok === true) {
      const page = read.extent.kind === "image" ? (read.extent.page ?? -1) : -1;
      const bounds = checkExtentBounds(read.extent, factsHeld(state, text.value, page));
      if (!bounds.ok) return refuse("place_outside", { bounds: bounds as C.PlaceFinding["bounds"] });
    }
    want(state, tx, one.document, read.extent, { how: "cited", finding });
    return accept(true as const);
  });
  if (kept.ok) await arm(state.given.scheduler);
  return kept;
};

/** This is all that stands between a caller and who asked for what, wherever a request's id is held: by whoever keeps
 *  the dates drawn for it, among others. A document out of use still answers. */
export const partAskSeen =
  (state: State): RowResolver =>
  (id, ctx) => {
    const asked = reasonAsked(state, id);
    if (asked === null || standing(state, ctx, asked.document).is === "unknown") return false;
    return reasonSeen(state, ctx, asked.why);
  };
