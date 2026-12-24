// Having a model transcribe pages, which sends their pictures out of the team: what it would take, and the act.
import type { Id, JsonValue, Outcome } from "@civicsmith/kernel-grammar";
import type { CallContext, OffendingItems } from "@civicsmith/kernel-ops";
import { arm } from "@civicsmith/kernel-scheduler";
import type * as C from "../../contract.ts";
import type { Handlers } from "../ops.ts";
import type { SHOWING_OPS } from "../ops-showing.ts";
import { judgeTranscription } from "../reading/index.ts";
import { putRequest } from "../requests.ts";
import { textShown } from "../standing/index.ts";
import { actRefused, joined, sessionRefused, textInUse } from "../standing.ts";
import type { State } from "../state.ts";
import { accept, REASON_MAX, refuse, wordsOf } from "../values.ts";
import { costSeen } from "./cost.ts";

type Asked = Parameters<Handlers<typeof SHOWING_OPS>["transcriptionCost"]>[2];
type Refusals = Extract<
  Awaited<ReturnType<Handlers<typeof SHOWING_OPS>["transcriptionCost"]>>,
  { readonly ok: false }
>["code"];
type Judged = {
  readonly ask: C.TranscriptionAsk;
  readonly standsOn: readonly string[];
  readonly transcriber: C.Transcriber;
};

/** Judges on this side what a model is to be asked: the document, its pages, whom it is for, and that there is one to
 *  ask. It awaits nothing, so the act judges it once before the quote and once as it writes. */
function judge(state: State, ctx: CallContext, asked: Asked): Outcome<Judged, Refusals, OffendingItems> {
  const held = textInUse(state, ctx, asked.document);
  if (!held.ok) return held;
  const pages = judgeTranscription(state, held.value, asked.pages);
  if (!pages.ok) return pages;
  const project = asked.project as Id<string> | null;
  if (project !== null && !joined(state, ctx, project)) return refuse("project_not_joined");
  if (state.transcriber === null) return refuse("no_transcriber");
  const ask = { document: held.value.document, pages: pages.value.pages, project, account: asked.account };
  return accept({ ask, standsOn: pages.value.standsOn, transcriber: state.transcriber });
}
const shownOf = ({ ask, standsOn }: Judged, quote: JsonValue): JsonValue => ({ ask, standsOn, quote });

export const transcriptionCost: Handlers<typeof SHOWING_OPS>["transcriptionCost"] = async (state, ctx, asked) => {
  const refused = sessionRefused(ctx);
  if (refused !== null) return refuse(refused);
  const judged = judge(state, ctx, asked);
  if (!judged.ok) return judged;
  const { ask, transcriber } = judged.value;
  const quote = await transcriber.quote(ctx, ask);
  if (!quote.ok) return refuse(quote.code);
  const seen = costSeen(state, ctx, "transcribe_pages", shownOf(judged.value, quote.value));
  return accept({ pages: ask.pages.length, quote: quote.value, seen });
};

export const transcribePages: Handlers<typeof SHOWING_OPS>["transcribePages"] = async (state, ctx, args) => {
  const { seen, reason: given, ...asked } = args;
  const refused = actRefused(state, ctx);
  if (refused !== null) return refuse(refused);
  const before = judge(state, ctx, asked);
  if (!before.ok) return before;
  const reason = wordsOf(given, REASON_MAX);
  if (reason === null) return refuse("words_malformed");
  const quote = await before.value.transcriber.quote(ctx, before.value.ask);
  if (!quote.ok) return refuse(quote.code);
  type Refused = Refusals | "capability_missing" | "cost_changed";
  const done = state.transact(ctx, (tx): Outcome<C.TextShown, Refused, OffendingItems> => {
    const now = actRefused(state, ctx);
    if (now !== null) return refuse(now);
    const judged = judge(state, ctx, asked);
    if (!judged.ok) return judged;
    const shown = shownOf(judged.value, quote.value);
    if (costSeen(state, ctx, "transcribe_pages", shown, tx) !== seen) return refuse("cost_changed");
    const { document, pages, project, account } = judged.value.ask;
    const by = { by: ctx.caller, at: state.instant(), reason };
    const request = { document, what: "transcription", asked: by, detail: { project, account } } as const;
    putRequest(
      state,
      tx,
      request,
      pages.map((page) => ({ page })),
    );
    const text = textShown(state, ctx, document);
    if (text === null) throw new TypeError("acquisition: a document to transcribe is not seen");
    return accept(text);
  });
  if (done.ok) await arm(state.given.scheduler);
  return done;
};
