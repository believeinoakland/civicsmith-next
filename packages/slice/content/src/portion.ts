// What a connection earns a leg on one portion of a document: judged by where the mention that counts there stands.
import { type Extent, extentRelation } from "@civicsmith/found-passages";
import type { Outcome } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import type { RemovedNote } from "@civicsmith/kernel-passages";
import { connectionFrom, type EndMentions, type Mention } from "@civicsmith/substrate-ties";
import type { ConnectionUnknown, Contents, ContentUnknown, PieceNamed, PortionEarns } from "../contract.ts";
import { accept, refuse } from "./outcome.ts";
import { WHOLE } from "./places.ts";
import { seenPiece } from "./reads.ts";
import { ContentState } from "./state.ts";
import { plain } from "./values.ts";
import { Viewer } from "./viewer.ts";

/** Whether a mention stands in a portion, or `null` where that cannot be told: it has no place, or a place wider than
 *  the portion, or one that nothing sets against it. */
// canon:6vkgsg — Where the mention cannot be placed or the machine would choose among several, the portion's connection grade is undetermined
function isIn(portion: Extent, { place }: Pick<Mention, "place">): boolean | null {
  if (portion.kind === "document") return true;
  if (place === null) return null;
  switch (extentRelation(portion, place as unknown as Extent)) {
    case "same":
    case "narrower":
      return true;
    case "disjoint":
      return false;
    default:
      return null;
  }
}

// canon:t8dwf6 — A portion means only that portion
// canon:1y83f5 — A portion's connection grade is answered from the mention inside it
// canon:gkmjxa — The machine's pair of mentions is the strongest-graded; which mention is on point is a member's choice
export async function portionEarns(
  contents: Contents,
  ctx: CallContext,
  named: PieceNamed,
  connection: string,
): Promise<Outcome<PortionEarns, ContentUnknown | ConnectionUnknown>> {
  const state = ContentState.of(contents);
  const seen = seenPiece(new Viewer(state, ctx), named);
  if (seen === null) return refuse("content_unknown");
  const read = connectionFrom(state.given.ties, ctx, connection, seen.piece.document);
  if (!read.ok) return refuse("connection_unknown");
  const { grade } = read.value.connection;
  const { mentions, end } = read.value;
  const portion = seen.piece.place;
  if (mentions === null) {
    // It was made otherwise than through an entity, so that no mention places it: the whole document holds it.
    if (portion.kind !== "document") return accept({ state: "undetermined", why: "mention_unplaced", removed: [] });
    const mention = read.value.connection.assertedBy.by === "member" ? "chosen" : "machine";
    return accept({ state: "within", mention, place: plain(WHOLE), grade, removed: [] });
  }
  // The grade is the weaker end's, so what went at the other bears on it as much.
  const other = read.value.connection[end === "from" ? "to" : "from"];
  const across = connectionFrom(state.given.ties, ctx, connection, other);
  const removed = oneEach([...mentions.removed, ...((across.ok && across.value.mentions?.removed) || [])]);
  return accept({ ...earns(portion, mentions, grade), removed });
}
/** One note for each letter, by its id, with the last day. */
function oneEach(notes: readonly RemovedNote[]): readonly RemovedNote[] {
  const last = new Map<string, RemovedNote>();
  for (const note of notes) if ((last.get(note.document)?.on ?? "") < note.on) last.set(note.document, note);
  return [...last.values()].sort((a, b) => (a.document < b.document ? -1 : 1));
}

type Earns = PortionEarns extends infer One ? (One extends unknown ? Omit<One, "removed"> : never) : never;
function earns(
  portion: Extent,
  mentions: EndMentions,
  grade: Extract<PortionEarns, { state: "within" }>["grade"],
): Earns {
  const { onPoint, by, others, more } = mentions;
  const inside = isIn(portion, onPoint);
  if (inside === null) return { state: "undetermined", why: "mention_unplaced" };
  const mention = by === "member" ? "chosen" : "machine";
  if (inside) {
    // A mention as strong stands elsewhere: which of the two counts is the machine's choice alone.
    const isTied = others.some((one) => one.grade.letter === onPoint.grade.letter && isIn(portion, one) !== true);
    const last = others.at(-1);
    const mayTie = more && last?.grade.letter === onPoint.grade.letter;
    if (mention === "machine" && portion.kind !== "document" && (isTied || mayTie))
      return { state: "undetermined", why: "several_mentions" };
    return { state: "within", mention, place: plain((onPoint.place ?? WHOLE) as unknown as Extent), grade };
  }
  if (mention === "chosen") return { state: "outside", mention };
  return others.length > 0 || more
    ? { state: "undetermined", why: "several_mentions" }
    : { state: "outside", mention: "only" };
}
