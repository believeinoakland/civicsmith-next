// What an act names to show something: pieces of documents, which have to be waited for, and questions the team or the
// project answered. A piece is taken before the act's transaction and asked for once more within it.
import { type Extent, type Passage, passageWithin } from "@civicsmith/found-passages";
import { canonicalJson, type Id, type JsonValue, type Outcome } from "@civicsmith/kernel-grammar";
import type { CallContext, OffendingItems } from "@civicsmith/kernel-ops";
import { readPassage } from "@civicsmith/kernel-passages";
import { cite, contentNamed, type NotCitableNow, type PieceAsked, type PieceNamed } from "@civicsmith/slice-content";
import { type QuestionId, questionOf } from "@civicsmith/slice-inquiry";
import { stancesNow } from "@civicsmith/slice-project-stances";
import type * as C from "../contract.ts";
import type { Eyes } from "./eyes.ts";
import type { Pinned } from "./kept.ts";
import { idOf, type State } from "./state.ts";
import { accept, refuse, written } from "./values.ts";

type PieceTaken = Outcome<PieceNamed, "content_unknown" | NotCitableNow, OffendingItems>;
/** What only waiting tells of a piece that may be cited: its place, and the newest copy of its document. */
type PieceRead = { readonly place: Extent; readonly newest: Id<string> | null };
const CITABLE_LATER: ReadonlySet<string> = new Set([
  "document_not_in_use",
  "reading_under_way",
  "nothing_captured",
  "text_waiting",
] satisfies readonly NotCitableNow[]);

/** What names a piece among others. */
export const pieceKey = ({ document, address }: PieceAsked): string => canonicalJson([document, address]);
const refused = (code: "content_unknown" | NotCitableNow, { document }: PieceAsked) =>
  refuse(code, { items: [idOf(document)] });
/** A piece as it is held for the call now; one of an observation that its author withdrew is cited by nothing new. */
const held = (state: State, ctx: CallContext, asked: PieceAsked) => {
  const [piece = null] = contentNamed(state.given.contents, ctx, [asked as unknown as PieceNamed]);
  return piece === null || piece.withdrawn ? null : piece;
};

/** The newest copy of a piece's document, by its address, whoever may see it; `null` where the piece's own is that, or it
 *  can't be told. */
export async function newestCopy(state: State, piece: PieceNamed): Promise<Id<string> | null> {
  const { record, contents, whole } = state.given;
  const [found = null] = contentNamed(contents, whole(), [piece]);
  if (found === null) return null;
  const passage = { document: piece.document, extent: found.place as unknown as JsonValue };
  const read = await readPassage(record, whole(), passage, null);
  return (read.ok ? read.value.newer : read.newer)?.document ?? null;
}

/** The pieces an act names, each with whether it may be newly cited. It keeps the reading the member named. */
// canon:yzbt2r — Content is made or found first, and the reference to it is written after, by its address
export class Pieces {
  readonly #taken: ReadonlyMap<string, PieceTaken>;
  readonly #read: ReadonlyMap<string, PieceRead>;
  private constructor(taken: ReadonlyMap<string, PieceTaken>, read: ReadonlyMap<string, PieceRead>) {
    this.#taken = taken;
    this.#read = read;
  }
  static async taken(state: State, ctx: CallContext, asked: readonly PieceAsked[]): Promise<Pieces> {
    const taken = new Map<string, PieceTaken>();
    const read = new Map<string, PieceRead>();
    for (const one of asked) {
      const key = pieceKey(one);
      if (taken.has(key)) continue;
      const piece = held(state, ctx, one);
      const may = await Pieces.#take(state, ctx, one, piece);
      taken.set(key, may);
      if (may.ok && piece !== null) read.set(key, { place: piece.place, newest: await newestCopy(state, may.value) });
    }
    return new Pieces(taken, read);
  }
  static async #take(
    state: State,
    ctx: CallContext,
    asked: PieceAsked,
    piece: ReturnType<typeof held>,
  ): Promise<PieceTaken> {
    if (piece === null) return refused("content_unknown", asked);
    const again = await cite(state.given.contents, ctx, piece.document, piece.place as unknown as JsonValue);
    if (again.ok) return accept({ document: piece.document, address: piece.address });
    return refused(CITABLE_LATER.has(again.code) ? (again.code as NotCitableNow) : "content_unknown", asked);
  }
  /** A piece as an act may cite it, asked in the act's transaction. */
  at(eyes: Eyes, asked: PieceAsked): PieceTaken {
    const taken = this.#taken.get(pieceKey(asked));
    if (taken === undefined) throw new TypeError("determinations: a piece that was not taken");
    return taken.ok && held(eyes.state, eyes.ctx, asked) === null ? refused("content_unknown", asked) : taken;
  }
  /** Whether a piece that was taken lies within the passages that a text is held as. */
  isWithin(asked: PieceAsked, text: readonly Passage[]): boolean {
    const read = this.#read.get(pieceKey(asked));
    return read !== undefined && passageWithin({ document: asked.document, extent: read.place }, text);
  }
  /** What is pinned of pieces as an act names them: the copy of each one's document that was the newest then. Whether
   *  the piece stands in it is no news of what moves from then on. */
  pinsOf(named: readonly PieceNamed[]): readonly Pinned[] {
    return named.map((piece) => {
      const name = pieceKey(piece);
      const copy = this.#read.get(name)?.newest ?? null;
      return { what: "piece", name, pin: written(copy === null ? [] : [copy]) };
    });
  }
}

/** Whether a question has an answer that shows something in a project: the project's own, or the team's. */
const isAnswered = (eyes: Eyes, question: QuestionId, state: string): boolean =>
  state === "concluded" ||
  (stancesNow(eyes.state.given.stances, eyes.project, [question])[0]?.concluded ?? null) !== null;
/** What shows a statement. A question that nobody answered shows nothing, and is no question the team answered. */
export function evidenceAt(
  eyes: Eyes,
  pieces: Pieces,
  asked: C.EvidenceAsked,
): Outcome<C.Evidence, C.EvidenceRefused, OffendingItems> {
  if ("piece" in asked) {
    const piece = pieces.at(eyes, asked.piece);
    return piece.ok ? accept({ piece: piece.value }) : piece;
  }
  const read = questionOf(eyes.state.given.inquiries, eyes.ctx, asked.question);
  if (!read.ok || !isAnswered(eyes, read.value.id, read.value.state))
    return refuse("question_unknown", { items: [idOf(asked.question)] });
  return accept({ question: read.value.id });
}
/** All of a list, or why the first that is refused is. */
export function allOf<Asked, T, K extends string>(
  asked: readonly Asked[],
  judge: (one: Asked, at: number) => Outcome<T, K, OffendingItems>,
): Outcome<readonly T[], K, OffendingItems> {
  const taken: T[] = [];
  for (const [at, one] of asked.entries()) {
    const judged = judge(one, at);
    if (!judged.ok) return judged;
    taken.push(judged.value);
  }
  return accept(taken);
}
/** The pieces among what shows a statement. */
export const piecesOf = (asked: readonly C.EvidenceAsked[]): readonly PieceAsked[] =>
  asked.flatMap((one) => ("piece" in one ? [one.piece] : []));
