// The acts by which a part comes to be interpreted: a member opens it, asks for it, or cites it.
import { type Extent, type ExtentBounds, readExtent } from "@civicsmith/found-passages";
import {
  nameOutside,
  type PlaceFinding,
  type PlaceRefused,
  passageParts,
  type TextHeld,
} from "@civicsmith/intake-text";
import type { Id, JsonValue, Outcome } from "@civicsmith/kernel-grammar";
import type { CallContext, OffendingItems, RefusalFact } from "@civicsmith/kernel-ops";
import { arm } from "@civicsmith/kernel-scheduler";
import { parsePackageName } from "@civicsmith/kernel-store";
import type * as C from "../contract.ts";
import { foundLast } from "./found.ts";
import { type Asked, keepPart, type PartKept, partShown, type Why } from "./parts.ts";
import { State, seesDocument, seesPurpose, textStands } from "./state.ts";
import { accept, must, refuse } from "./values.ts";

const PASSAGES = must(parsePackageName("@civicsmith/found-passages"), "the package that reads places");

/** A place as it was given, or which of its fields is at fault, and why. */
function placeRead(given: JsonValue): Outcome<Extent, "place_malformed", OffendingItems> {
  const read = readExtent(given);
  if (read.ok) return accept(read.extent);
  const field: readonly RefusalFact[] = "field" in read ? [{ name: "field", value: read.field }] : [];
  const reason = { name: "reason", code: "fault" in read ? read.fault : read.code, owner: PASSAGES } as const;
  return refuse("place_malformed", { facts: [...field, reason] });
}
type Bounds = PlaceFinding["bounds"];
/** What a place, or a name in it, lies outside of, `null` where it lies in the document. `intake/text` judges it. A place that has no text
 *  of its own, as a picture whose words nobody read, is one all the same. */
// canon:5fyehr — An extent outside its document is refused by name, with the figure in the refusal
function outsideOf(state: State, ctx: CallContext, document: string, place: Extent): Bounds | null {
  const found = passageParts(state.given.text, ctx, document as Id<string>, place);
  if (found.ok) return nameOutside(state.given.text, document as Id<string>, place);
  return found.code === "place_outside" ? ((found.bounds ?? null) as Bounds | null) : null;
}
/** A place that a member gave, in a document whose text stands. */
export function placeGiven(
  state: State,
  ctx: CallContext,
  document: string,
  given: JsonValue,
): Outcome<Extent, PlaceRefused, OffendingItems> {
  const place = placeRead(given);
  if (!place.ok) return place;
  const outside = outsideOf(state, ctx, document, place.value);
  if (outside === null) return place;
  return refuse("place_outside", {
    items: [document as Id<string>],
    outside: outside as Exclude<ExtentBounds, { readonly ok: true }>,
  });
}

/** The kind a document is judged to be. */
export const typeOf = (text: TextHeld): string | null => text.reading.profile.kind.type;
/** Has a part of a document in use interpreted; whoever calls it has the alarm set once that has committed. */
export function interpretFor(
  state: State,
  ctx: CallContext,
  document: string,
  text: TextHeld,
  place: Extent,
  why: Why,
): PartKept {
  // Whose opening it was is told to nobody, so the write is the system's own.
  const by = why.how === "asked" ? ctx : null;
  const part = state.transact(by, (tx) => accept(keepPart(state, tx, document, place, typeOf(text), why)));
  return { part: must(part, "a part to interpret"), place };
}
/** The answer of an act, once its consumer is awake. */
async function answered(state: State, ctx: CallContext, document: string, part: PartKept) {
  await arm(state.given.scheduler);
  return accept(partShown(state, ctx, document, part));
}

type Placed = { readonly document: string; readonly part: JsonValue };
export async function openRun(state: State, ctx: CallContext, { document, part }: Placed) {
  if (ctx.session === null) return refuse("not_a_session");
  const text = textStands(state, ctx, document);
  if (!text.ok) return text;
  const place = placeGiven(state, ctx, document, part);
  if (!place.ok) return place;
  return answered(state, ctx, document, interpretFor(state, ctx, document, text.value, place.value, { how: "opened" }));
}

export async function interpretRun(
  state: State,
  ctx: CallContext,
  { document, part, for: purpose }: Placed & { readonly for: Asked["for"] },
) {
  if (ctx.session === null) return refuse("not_a_session");
  if (!state.given.contribute(ctx)) return refuse("capability_missing");
  const text = textStands(state, ctx, document);
  if (!text.ok) return text;
  const place = placeGiven(state, ctx, document, part);
  if (!place.ok) return place;
  if (!seesPurpose(state, ctx, purpose)) return refuse("purpose_unknown");
  const asked: Asked = { how: "asked", by: ctx.caller, for: purpose, from: null };
  return answered(state, ctx, document, interpretFor(state, ctx, document, text.value, place.value, asked));
}

export const interpretCited: typeof C.interpretCited = async (interpreting, ctx, { document, part, finding }) => {
  const state = State.of(interpreting);
  if (ctx.away) throw new TypeError("interpretation: a call for a member who is away cites nothing");
  if (!seesDocument(state, ctx, document)) return refuse("document_unknown");
  const bounds = outsideOf(state, ctx, document, part);
  if (bounds !== null) return refuse("place_outside", { bounds });
  const text = textStands(state, ctx, document);
  // Of a document out of use nothing is told by this, and what it was judged to be stands: the part has an agenda's kinds
  // as it comes into use again, which lands no reading.
  const type = text.ok ? typeOf(text.value) : (foundLast(state, document)?.type ?? null);
  must(
    state.transact(null, (tx) => accept(keepPart(state, tx, document, part, type, { how: "cited", finding }))),
    "a part that a finding cites",
  );
  await arm(state.given.scheduler);
  return accept(true);
};
