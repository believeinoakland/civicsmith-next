// What a member gives to show something, judged as `slice/determinations` judges its own: a piece is taken through
// `cite`, whose answer is what is kept, and a question has an answer. `cite` has to be waited for, so pieces are taken
// before the act's transaction and judged again in it.
import type { JsonValue } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import { cite, contentNamed, type PieceNamed } from "@civicsmith/slice-content";
import type { Evidence, EvidenceAsked, EvidenceRefused, TooMany } from "@civicsmith/slice-determinations";
import { questionOf } from "@civicsmith/slice-inquiry";
import { answerNow } from "./own-acts.ts";
import { idOf, type State } from "./state.ts";
import { accept, overBound, type Refusal, refuse } from "./values.ts";

export const SUCCESS_RECORDS_MAX = Object.freeze({ evidence: 50, figures: 20 } as const);

type Cited = { readonly ok: true; readonly value: PieceNamed } | Refusal<EvidenceRefused>;
/** What `cite` answered of each piece asked for, by the piece. */
export type Taken = ReadonlyMap<string, Cited>;
const keyOf = ({ document, address }: { readonly document: string; readonly address: string }) =>
  JSON.stringify([document, address]);

/** Has every piece cited in the call's name, for the act that is to name it. */
export async function piecesTaken(state: State, ctx: CallContext, asked: readonly EvidenceAsked[]): Promise<Taken> {
  const { contents } = state.given;
  const taken = new Map<string, Cited>();
  for (const one of asked) {
    if (!("piece" in one) || taken.has(keyOf(one.piece))) continue;
    const items = [idOf(one.piece.document)];
    const [held] = contentNamed(contents, ctx, [one.piece as PieceNamed]);
    if (held === null || held === undefined || held.withdrawn) {
      taken.set(keyOf(one.piece), refuse("content_unknown", { items }));
      continue;
    }
    const cited = await cite(contents, ctx, held.document, held.place as unknown as JsonValue);
    if (cited.ok) {
      const { document, address } = cited.value;
      taken.set(keyOf(one.piece), accept({ document, address }));
      continue;
    }
    const { ok: _, code, ...told } = cited;
    const now =
      code === "document_not_in_use" ||
      code === "reading_under_way" ||
      code === "nothing_captured" ||
      code === "text_waiting"
        ? code
        : "content_unknown";
    taken.set(keyOf(one.piece), refuse(now, { ...told, items }));
  }
  return taken;
}

/** One thing that shows a success, with the mark of the answer that stood, `null` for a piece. */
export type Given = { readonly shown: Evidence; readonly answer: string | null };

/** Judges what was given for one statement, at once: each piece or question once, in the order given. */
// canon:6yerxn — A member takes every act that commits the team
export function evidenceJudged(
  state: State,
  ctx: CallContext,
  project: ReturnType<typeof idOf>,
  field: string,
  asked: readonly EvidenceAsked[],
  taken: Taken,
): { readonly ok: true; readonly value: readonly Given[] } | Refusal<EvidenceRefused | TooMany> {
  const over = overBound(field, asked.length, SUCCESS_RECORDS_MAX.evidence);
  if (over !== null) return over;
  const given = new Map<string, Given>();
  for (const one of asked) {
    if ("question" in one) {
      const held = questionOf(state.given.inquiries, ctx, one.question);
      const answer = held.ok ? answerNow(state, project, held.value.id) : null;
      if (!held.ok || answer === null) return refuse("question_unknown", { items: [idOf(one.question)] });
      given.set(held.value.id, { shown: { question: held.value.id }, answer: answer.mark });
      continue;
    }
    const cited = taken.get(keyOf(one.piece));
    if (cited === undefined) throw new TypeError("success-records: a piece was not taken before the act judged it");
    if (!cited.ok) return cited;
    const [held] = contentNamed(state.given.contents, ctx, [cited.value]);
    if (held === null || held === undefined || held.withdrawn)
      return refuse("content_unknown", { items: [cited.value.document] });
    given.set(keyOf(cited.value), { shown: { piece: cited.value }, answer: null });
  }
  return accept([...given.values()]);
}
