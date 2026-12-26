// The parts of a cited passage that the record points at: where a member may want to narrow the leg to.
import { canonicalExtent, type Extent, extentCovers, extentRelation, readExtent } from "@civicsmith/found-passages";
import type { AsData } from "@civicsmith/intake-file-safety";
import { keptFrom, passageParts, textsHeld } from "@civicsmith/intake-text";
import type { CallContext } from "@civicsmith/kernel-ops";
import { CONTENT_PAGE_MAX, type Content, contentNamed, contentWhere } from "@civicsmith/slice-content";
import { type HeldQuestion, heldQuestion } from "@civicsmith/slice-question-keeping";
import { mentionsOf } from "@civicsmith/substrate-entities";
import type * as C from "../contract.ts";
import type { ArgsOf } from "./declare.ts";
import { passageOf, pieceOf } from "./passages.ts";
import { named, type State } from "./state.ts";
import { accept, must, refuse } from "./values.ts";
import { versionNamed } from "./versions.ts";

/** The most parts one answer names. */
const PARTS_MAX = 50;
/** The most mentions of one thing that are looked through. */
const MENTIONS_MAX = 500;

/** The legs of a basis a read names: those of the live one, of a version, or of one suggested. */
export function basisNamed(state: State, ctx: CallContext, question: HeldQuestion, version: string | null) {
  if (version === null) return accept(question.live.legs);
  const found = versionNamed(state, ctx, question, version);
  return found === null ? refuse("version_unknown") : accept("held" in found ? found.held.legs : found.suggested.legs);
}

/** The pieces somebody marked in the leg's document that its current reading still gives, place by place. A typing is
 *  a member's own words for a place, and no part of what the document's reading has there. */
function* marked(state: State, ctx: CallContext, leg: Content, madeBy: "member" | "assistant") {
  const any = { place: null, stale: null, cap: null, how: null, cited: null, words: null };
  let after: string | null = null;
  do {
    const page: { readonly items: readonly PieceFound[]; readonly next: string | null } = must(
      contentWhere(state.given.contents, ctx, { ...any, madeBy, document: leg.document }, after, CONTENT_PAGE_MAX),
      "the pieces of a document",
    );
    for (const { piece } of page.items) if (piece.current && !piece.typed) yield piece;
    after = page.next;
  } while (after !== null);
}
/** Tells what of a document is kept from the call, `null` where nothing is. */
const keptIn = (state: State, ctx: CallContext, { document }: Content) => keptFrom(state.given.text, ctx)(document);
type PieceFound = Extract<ReturnType<typeof contentWhere>, { readonly ok: true }>["value"]["items"][number];

/** The words at a mention's place, which nobody has marked, so that no piece holds them; or `kept`, where they are kept
 *  from the call, or those of the wider place that would stand for them. */
// canon:5cajqx — A reading-room or paywalled standard's text is kept inside the team
function wordsAt(state: State, ctx: CallContext, leg: Content, place: Extent, isKept: ReturnType<typeof keptIn>) {
  if (isKept?.(place) === true) return "kept";
  const read = passageParts(state.given.text, ctx, leg.document, place);
  if (!read.ok) return read.code === "place_not_text" ? { words: null, readInPart: true, wordsWider: false } : null;
  const parts = [...read.value];
  if (isKept !== null && parts.some((one) => isKept(one.place as Extent))) return "kept";
  return {
    words: parts.map((one) => one.text).join("\n"),
    readInPart: read.value.read !== "whole",
    wordsWider: parts.some((one) => {
      const own = readExtent(one.place);
      return !own.ok || !extentCovers(place, own.extent);
    }),
  };
}

// canon:fjkdhm — The machine may propose candidate passages for narrowing, and never narrows
// canon:ywz4qr — Specificity is worked for, not merely allowed
export async function partsRun(state: State, ctx: CallContext, args: ArgsOf<typeof C.narrowerParts>) {
  const question = heldQuestion(state.given.held, ctx, args.question);
  if (!question.ok) return question;
  const legs = basisNamed(state, ctx, question.value, args.version);
  if (!legs.ok) return legs;
  const leg = named(state, ctx, legs.value, args.leg);
  if (!leg.ok) return leg;
  const passage = passageOf(leg.value);
  if (!passage.ok) return passage;
  const piece = pieceOf(state, ctx, passage.value);
  const [held] = textsHeld(state.given.text, ctx, [passage.value.document]);
  if (piece === null || held == null || typeof held === "string" || held.stands !== "read")
    return accept({ parts: [], truncated: false, textRead: false });

  // Each place once, by the first that points at it: a member's mark says the most, and the assistant's the least.
  const parts = new Map<string, C.NarrowerPart>();
  let isMore = false;
  const isKept = keptIn(state, ctx, piece);
  // It is said of the passage, whatever stands in it: that a mention was left out would tell that it stands there.
  let membersOnly = isKept?.(piece.place) === true;
  /** Adds a part strictly inside the leg's passage; `false` once there is no room for it. */
  const add = (place: Extent, told: () => Omit<C.NarrowerPart, "place" | "useLimit"> | null): boolean => {
    const key = canonicalExtent(place);
    if (parts.has(key) || extentRelation(piece.place, place) !== "narrower") return true;
    // One that is left out is no more of them: counted as one, it would tell that something stands there.
    const part = told();
    if (part === null) return true;
    if (parts.size === PARTS_MAX) {
      isMore = true;
      return false;
    }
    // The limit is on what stands in the document, so it is the same for each of its parts.
    parts.set(key, { ...part, place: place as AsData<Extent>, useLimit: piece.useLimit });
    return true;
  };
  const addMarked = (by: "member" | "assistant") => {
    for (const one of marked(state, ctx, piece, by)) {
      const place = readExtent(one.place);
      if (!place.ok) continue;
      const told = () => {
        const [content] = contentNamed(state.given.contents, ctx, [{ document: piece.document, address: one.address }]);
        if (content != null && "membersOnly" in content.text) membersOnly = true;
        return {
          words: content?.text.words ?? null,
          because: `marked_by_${by}` as const,
          readInPart: one.readInPart,
          wordsWider: one.wordsWider,
        };
      };
      if (!add(place.extent, told)) return;
    }
  };
  addMarked("member");
  for (const { subject, seen } of question.value.about) {
    if (!seen || !("entity" in subject)) continue;
    const { document } = piece;
    const found = must(
      mentionsOf(state.given.entities, ctx, document, subject.entity, MENTIONS_MAX, "now"),
      "a subject's mentions",
    );
    isMore ||= found.more;
    for (const { reference } of found.mentions) {
      const place = readExtent(reference.passage.extent);
      if (!place.ok) continue;
      const told = () => {
        const words = wordsAt(state, ctx, piece, place.extent, isKept);
        if (words === "kept") membersOnly = true;
        return words === null || words === "kept" ? null : { ...words, because: "mention" as const };
      };
      if (!add(place.extent, told)) break;
    }
  }
  addMarked("assistant");
  if (membersOnly && parts.size === 0) return refuse("not_a_session");
  const told = membersOnly ? { membersOnly: true as const } : {};
  return accept({ parts: [...parts.values()], truncated: isMore, textRead: true, ...told });
}
