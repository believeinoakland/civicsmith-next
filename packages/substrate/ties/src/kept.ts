// What a connection through an entity tells a call from which a text is kept, by the one slot that the composition root
// fills with what tells which texts are kept inside the team. That a kept text names an entity is told by no answer, as
// `substrate/entities` tells it by none.
import { readExtent } from "@civicsmith/found-passages";
import { weakerGrade } from "@civicsmith/kernel-dimension";
import type { CallContext } from "@civicsmith/kernel-ops";
import {
  type DocumentId,
  type EntityId,
  mentionAt,
  mentionsOf,
  type Resolution,
  type Unresolved,
} from "@civicsmith/substrate-entities";
import type { Connection, KeptReader } from "../contract.ts";
import { uncheckedAt } from "./shapes.ts";
import type { TiesState } from "./state.ts";

/** Whether nothing is ever kept from a call: a member's own session, a member who is away, and the scheduler's own call,
 *  which answers nobody. */
export const isGivenAll = ({ class: is, session, away }: CallContext): boolean =>
  away || is === "scheduler" || (is === "interface" && session !== null);

type Read = Pick<Resolution | Unresolved, "reference" | "stale">;
/** What of the references of documents is kept from a call: `null` for a document of which nothing is. */
type KeptIn = (document: DocumentId) => ((one: Read) => boolean) | null;

/** Tells which references are kept from a call. One that a later reading no longer gives has its place by an earlier
 *  reading, and nothing tells where that is by the current one, so it is kept wherever anything of its document is. */
// canon:5cajqx — A reading-room or paywalled standard's text is kept inside the team
export function referencesKept(state: TiesState, ctx: CallContext): KeptIn {
  if (isGivenAll(ctx)) return () => null;
  // Until the slot is filled nothing says which texts are kept, so all are.
  const places: ReturnType<KeptReader> = state.kept?.(ctx) ?? (() => () => true);
  return (document) => {
    const isKept = places(document);
    if (isKept === null) return null;
    return ({ reference, stale }) => {
      const place = readExtent(reference.passage.extent);
      return stale !== undefined || !place.ok || isKept(place.extent);
    };
  };
}

/** The most mentions of an entity in one document that are gone through for one that is not kept. */
const MENTIONS_MAX = 500;

/** Tells a connection to a call. One through an entity stands, at each end, on the strongest mention that is not kept
 *  from the call, and is `null` where an end has none: to say that it stands on a kept one would tell whom a kept text
 *  names. */
// canon:5cajqx — A reading-room or paywalled standard's text is kept inside the team
// canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
export function toldTo(state: TiesState, ctx: CallContext): (connection: Connection) => Connection | null {
  const keptIn = referencesKept(state, ctx);
  return (connection) => {
    const { through, ends, references } = connection;
    if (through === null || ends === null) return connection;
    const onEnd = (end: "from" | "to") => {
      const document = connection[end] as DocumentId;
      const isKept = keptIn(document);
      const reference = references[end];
      if (isKept === null) return { reference, grade: ends[end] };
      const own = reference === null ? null : mentionAt(state.entities, ctx, document, through, reference);
      const first = own === null ? null : { ...own, grade: ends[end] };
      return strongestGiven(state, ctx, document, through, first, isKept);
    };
    if (keptIn(connection.from as DocumentId) === null && keptIn(connection.to as DocumentId) === null)
      return connection;
    const [from, to] = [onEnd("from"), onEnd("to")];
    if (from === null || to === null) return null;
    const weaker = weakerGrade(from.grade, to.grade);
    const given = { from: from.reference, to: to.reference };
    const { unchecked: _, ...rest } = connection;
    const checked = (["from", "to"] as const).flatMap((end) => {
      const reference = given[end];
      if (reference === null) return [];
      return mentionAt(state.entities, ctx, connection[end] as DocumentId, through, reference)?.unchecked ?? [];
    });
    return {
      ...rest,
      grade: weaker,
      ends: { from: from.grade, to: to.grade, weaker },
      references: given,
      cites: [given.from, given.to].flatMap((one) => (one === null ? [] : [one.passage])),
      ...uncheckedAt(checked[0] ?? null),
    };
  };
}

/** The strongest mention of an entity in a document that a call is given, `null` where it is given none: the one named,
 *  or, where that is kept from the call, the strongest that the document's readings give now and that is not. */
export function strongestGiven<T extends Read>(
  state: TiesState,
  ctx: CallContext,
  document: DocumentId,
  entity: EntityId,
  first: T | null,
  isKept: ReturnType<KeptIn>,
): T | Resolution | null {
  if (first !== null && (isKept === null || !isKept(first))) return first;
  const held = mentionsOf(state.entities, ctx, document, entity, MENTIONS_MAX, "now");
  return held.ok ? (held.value.mentions.find((one) => isKept?.(one) !== true) ?? null) : null;
}
