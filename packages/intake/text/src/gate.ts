// Whether anything of a document may land now, and whether a landing of it goes on.
import { useOf } from "@civicsmith/intake-file-safety";
import type { Id, Instant, Outcome, Refused } from "@civicsmith/kernel-grammar";
import type { CallContext, OffendingItems } from "@civicsmith/kernel-ops";
import { heldAndVisible } from "@civicsmith/kernel-record";
import { sql } from "@civicsmith/kernel-store";
import type * as C from "../contract.ts";
import { type Body, LandingHold, type State } from "./state.ts";
import { LANDING } from "./tables.ts";
import { accept, promised, refuse } from "./values.ts";

export const nothingReads = (state: State): true | C.NothingReads =>
  state.index === null ? "text_index_absent" : state.listener === null ? "reading_listener_absent" : true;
export const landingReady: typeof C.landingReady = (landing) => nothingReads(LandingHold.of(landing));
/** Whatever tells the index or the listener needs both, before it writes anything. */
export function needsBoth(state: State): void {
  const ready = nothingReads(state);
  if (ready !== true) throw new Error(`text: nothing can be landed in this copy (${ready})`);
}

/** The landing's row, with the text it lands in. */
export type Landing = {
  readonly reading: C.ReadingId;
  readonly reads: C.BodyBegun["reads"];
  readonly begun: Instant;
  readonly piece: number;
  readonly given: number;
  readonly body: Body;
};
/** The landing a document has, `null` where it has none that goes on: whoever landed it is told so by `landing_over`. */
export function landingOf(state: State, document: Id<string>): Landing | null {
  const [row] = state.rows(sql`SELECT * FROM ${LANDING} WHERE document = ${document}`);
  if (row === undefined) return null;
  const { reading, reads, begun, piece, given } = row as unknown as Landing;
  // canon:e7qaa1 — What cannot be established about held bytes is undetermined with its reason, never repaired by guess
  if (!state.isHeld(document) || state.isRegisterFile(document) || state.isUnsound(document, begun)) return null;
  const body = state.bodiesOf(document).find((one) => one.body === row.body);
  if (body === undefined) throw new Error("text: a landing has no text to land in");
  return { reading, reads, begun, piece, given, body };
}

/** Why nothing read of a document may be given to a call now, or landed in it, `null` where it may. */
// canon:taa7n6 — A document held for a file safety verdict is neither extracted nor indexed until a clear verdict releases it
export function outOfUse(
  state: State,
  ctx: CallContext,
  document: Id<string>,
): Refused<"document_unknown" | "document_not_in_use" | "nothing_captured", OffendingItems> | null {
  if (!heldAndVisible(state.given.record, ctx, document).ok) return refuse("document_unknown");
  const use = useOf(state.given.safety, ctx, document, null);
  if (!use.ok) return refuse(use.code === "file_unknown" ? "nothing_captured" : use.code);
  // canon:b1pq6n — A threat found, or no verdict, leaves the bytes held as evidence and out of use
  return use.value.use === "held" ? refuse("document_not_in_use", { items: [document], heldFor: use.value.why }) : null;
}
/** Why the call may not land anything of a document now, `null` where it may. */
export function useRefused(
  state: State,
  ctx: CallContext,
  document: Id<string>,
): "document_unknown" | "document_not_in_use" | "nothing_captured" | null {
  promised(!ctx.away, "nothing lands in a call made for a member who is away");
  return outOfUse(state, ctx, document)?.code ?? null;
}

type MayNot = C.LandingOver | "document_unknown" | "document_not_in_use";
/** The landing named, where it may land now. */
export function mayLandNow(
  state: State,
  ctx: CallContext,
  document: Id<string>,
  reading: C.ReadingId,
): Outcome<Landing, MayNot> {
  const landing = landingOf(state, document);
  if (landing === null || landing.reading !== reading) return refuse("landing_over");
  const refused = useRefused(state, ctx, document);
  // A document that is held and names no file has had none read, so no landing of it goes on.
  if (refused !== null) return refuse(refused === "nothing_captured" ? "landing_over" : refused);
  return accept(landing);
}
export const mayLand: typeof C.mayLand = (landing, ctx, document, reading) => {
  const may = mayLandNow(LandingHold.of(landing), ctx, document, reading);
  return may.ok ? accept(true) : may;
};
