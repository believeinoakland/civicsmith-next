// The projects that draw on a question, as a caller may learn of them.
import type { Id, Outcome } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import { projectsDrawing } from "@civicsmith/slice-inquiry";
import { heldQuestion, type QuestionUnknown } from "@civicsmith/slice-question-keeping";
import type * as C from "../contract.ts";
import { INQUIRY_PAGE_MAX } from "./declare.ts";
import { pageOf, placeAfter, positionAt, type State } from "./state.ts";
import { accept } from "./values.ts";

type Asked = { readonly question: string; readonly after: string | null; readonly limit: number };
type Place = readonly [string, Id<string>];
const before = ([since, project]: Place, [other, another]: Place): boolean =>
  since === other ? project < another : since < other;

/** Those that have drawn on it longest come first. */
// canon:37c2ek — A question can serve several projects, each with its own relationship to it
// canon:m3nb22 — A count is a disclosure
export async function drawingsRun(
  state: State,
  ctx: CallContext,
  asked: Asked,
): Promise<Outcome<C.InquiryPage<C.DrawingShown>, QuestionUnknown | C.PositionMalformed>> {
  const held = heldQuestion(state.given.held, ctx, asked.question);
  if (!held.ok) return held;
  const list = `drawings:${held.value.id}`;
  const after = placeAfter(state, list, asked.after);
  if (!after.ok) return after;
  const from = after.value as unknown as Place | null;
  const placed = projectsDrawing(state.given.inquiries, held.value.id)
    .filter((one) => state.given.fence(ctx, one.project) === "open")
    .map((one) => ({ one, place: [one.since, one.project] as Place }))
    .filter(({ place }) => from === null || before(from, place))
    .sort((a, b) => (before(a.place, b.place) ? -1 : 1));
  const page = placed.slice(0, pageOf(asked.limit, INQUIRY_PAGE_MAX));
  const last = page.at(-1);
  return accept({
    items: page.map(({ one }) => ({
      project: one.project,
      drawing: readsThinking(ctx, one.project) ? one.drawing : null,
    })),
    next: last !== undefined && page.length < placed.length ? positionAt(state, list, last.place) : null,
  });
}
export const readsThinking = (ctx: CallContext, project: Id<string>): boolean =>
  ctx.sight.projects === "all" || (ctx.sight.projects as readonly string[]).includes(project);
