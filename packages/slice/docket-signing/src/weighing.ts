// Whether what an entry brings may go out, and as what: always asked of `slice/docket`, whose answer is only passed on
// here.
import { type Arrived, arrivalsOf, heldDocuments, holdersOf, type InformationId } from "@civicsmith/intake-capture";
import type { Outcome, Sha256Hex } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import {
  type DocumentUnknown,
  type FilingUnknown,
  type MayPublish,
  mayPublish,
  type PlacingBar,
  type PrintedDetails,
  type TextMalformed,
  type ToPublish,
  type Weighed,
  weigh,
} from "@civicsmith/slice-docket";
import type { EntryCapture } from "@civicsmith/slice-publication";
import type * as C from "../contract.ts";
import type { State } from "./state.ts";
import { accept, refuse } from "./values.ts";

/** What goes out, and as which copy. */
export type Published = Extract<MayPublish, { may: true }>;
/** Something changed since it was weighed. No caller of an op is told so: it is weighed again, or the entry differs. */
export type WeighAgain = "weigh_again";

/** What the docket is asked of an entry, `null` where it brings nothing. An order that goes without its copy publishes
 *  none, so of that only whether its captured address may be told is learned, where nobody says another. */
function askedOf(asked: C.EntryAsked): ToPublish | null {
  switch (asked.place) {
    case "filing":
      return { filing: asked.filing, as: "whole" };
    case "receipt":
      return { filing: asked.filing, as: "receipt" };
    case "disclosure":
      return asked.document;
    case "court_order": {
      const { document, origin, printed, carries } = asked;
      if (carries) return { document, origin, printed };
      return origin === null ? { document, origin, printed: { is: "none" } } : null;
    }
    default:
      return null;
  }
}
/** What the docket is asked again of a signed entry as it is placed: nothing of an order that goes without its copy, which
 *  waits for nothing and publishes nothing. */
// canon:0dzqr5 — A court order addressed to the team is complied with, never silently
export const goesOut = (asked: C.EntryAsked): ToPublish | null =>
  asked.place === "court_order" && !asked.carries ? null : askedOf(asked);
export async function weighed(
  state: State,
  ctx: CallContext,
  asked: C.EntryAsked,
): Promise<Outcome<Weighed | null, FilingUnknown | DocumentUnknown>> {
  const what = askedOf(asked);
  return what === null ? accept(null) : weigh(state.given.docket, ctx, what);
}

/** What may go out now, or why nothing does. That a court order names it, or that it was deleted as unlawful to hold, is
 *  said before anything else that stands against it. */
// canon:t5w5rx — What a court order names is no longer shown in any edition or docket that carries it, and each says that an order did it
// canon:mtb4xp — A published edition is deleted where a court orders it or its material is unlawful to hold, and a later edition can say why
export function publishedAs<Barred extends C.FilingBarred | C.DocumentBarred>(
  state: State,
  ctx: CallContext,
  its: Weighed,
  barred: Barred,
): Outcome<Published, Barred | WeighAgain | "material_under_order" | "material_unlawful"> {
  const now = mayPublish(state.given.docket, ctx, its);
  if (now.may) return accept(now);
  if (now.why.some((one) => "weighAgain" in one)) return refuse("weigh_again");
  if (now.why.some((one) => "order" in one)) return refuse("material_under_order");
  if (now.why.some((one) => "unlawful" in one)) return refuse("material_unlawful");
  return refuse(barred);
}

/** The bars that are only about the copy that would go, or about there being nowhere it came from. */
const OF_THE_COPY: readonly PlacingBar[] = [
  "photo_unchecked",
  "copy_being_made",
  "copy_impossible",
  "home_not_looked_for",
  "home_to_cover",
  "origin_missing",
];
/** Whether the address a document was captured at may be told in public: where nothing keeps the document itself back. */
export function isAddressPublic(state: State, ctx: CallContext, its: Weighed): Outcome<boolean, WeighAgain> {
  const now = mayPublish(state.given.docket, ctx, its);
  if (now.may) return accept(true);
  if (now.why.some((one) => "weighAgain" in one)) return refuse("weigh_again");
  return accept(now.why.every((one) => "bar" in one && OF_THE_COPY.includes(one.bar)));
}

/** These documents and all that they were made from in these ways, at any depth, as far as each is held. */
function withOrigins(
  state: State,
  documents: readonly InformationId[],
  ways: readonly Arrived["came"][],
): readonly InformationId[] {
  const all = new Set(documents);
  // A set gives what is added to it while it is walked.
  for (const one of all)
    for (const { came, from } of arrivalsOf(state.given.capturing, one))
      if (from !== null && ways.includes(came)) all.add(from);
  return [...all];
}
/** Whether a document was cut from the team's redacted archive, and it isn't known that the original held the same file,
 *  since one that it was made from is expunged. Once a copy is gone nothing tells which archive was its original, so that
 *  another held the file proves nothing. While the copy is held it names its original, and any document that holds the
 *  same bytes and was cut from that one shows that the file stood there: but not where that one was a copy of the team's
 *  too, whose own original may show what it left out. */
// canon:8ghvb1 — Undetermined is a first-class answer
function isOriginalUntold(state: State, document: InformationId, bytes: Sha256Hex | null): boolean {
  const { capturing } = state.given;
  const same = bytes === null ? [] : holdersOf(capturing, bytes).map((one) => one.document);
  const stoodIn = new Set(
    withOrigins(state, [document, ...same], ["unpacked"]).flatMap((one) =>
      arrivalsOf(capturing, one).flatMap(({ from, fromCopy }) => (fromCopy === false ? [from] : [])),
    ),
  );
  return withOrigins(state, [document], ["unpacked", "redacted"]).some((one) =>
    arrivalsOf(capturing, one).some(({ came, from, fromCopy }) => {
      if (from === null || arrivalsOf(capturing, from).length > 0) return false;
      return came === "redacted" ? !stoodIn.has(from) : fromCopy === true;
    }),
  );
}
/** Whether something may be left out of a document that goes as the team holds it: it is a redacted copy, or was cut from
 *  one. Of the second `slice/docket` tells while that copy and its original are held, by whether `covered` may be said of
 *  what the document prints; where another bar hides that, it may be so, and where either is expunged, unless it is known
 *  that the original held the same file. */
export async function mayLeaveOut(state: State, ctx: CallContext, document: InformationId): Promise<boolean> {
  const { capturing, docket } = state.given;
  const held = heldDocuments(capturing, ctx, [document])[0] ?? null;
  if (held !== null && held.redacted !== null) return true;
  if (!arrivalsOf(capturing, document).some(({ came }) => came === "unpacked")) return false;
  const its = await weigh(docket, ctx, { document, origin: null, printed: { is: "covered" } });
  if (!its.ok) return true;
  const now = mayPublish(docket, ctx, its.value);
  if (now.may || !now.why.some((one) => "bar" in one && one.bar === "home_to_cover")) return true;
  return isOriginalUntold(state, document, held?.capture ?? null);
}

export function weighedOf(its: Weighed | null): Weighed {
  if (its === null) throw new TypeError("docket signing: what the entry brings was not weighed");
  return its;
}

/** A document that an owner brings in the entry itself, as it goes out. */
export type Brought = {
  readonly published: Published;
  readonly brings: InformationId;
  readonly captured: EntryCapture;
  readonly printed: PrintedDetails | null;
};
// canon:vkn739 — No import bulk-copies home addresses or phone numbers, and none is published, but for a home address in two cases
export function brought(
  state: State,
  ctx: CallContext,
  { origin, printed }: { readonly origin: string | null; readonly printed: PrintedDetails | null },
  its: Weighed,
): Outcome<Brought, C.DocumentBarred | TextMalformed | WeighAgain | "material_under_order" | "material_unlawful"> {
  if (origin !== null && state.words(origin, "origin") === null) return refuse("text_malformed");
  let says = printed;
  if (printed?.is === "left_visible") {
    const reason = state.words(printed.reason, "reason");
    if (reason === null) return refuse("text_malformed");
    says = { is: "left_visible", reason };
  }
  const now = publishedAs(state, ctx, its, "document_barred");
  if (!now.ok) return now;
  const { brings, captured } = now.value;
  if (brings === null || captured === null) throw new TypeError("docket signing: a document goes out as no copy");
  return accept({ published: now.value, brings, captured, printed: says });
}
