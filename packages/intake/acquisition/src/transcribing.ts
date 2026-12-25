// The acts and reads by which a member has a model transcribe pages: what it would take, as the assistant's package
// states it, and the request. The pictures go to the model in the consumer's call, never in the member's.
import type { DocumentNotInUse, DocumentUnknown } from "@civicsmith/intake-capture";
import type { NoText, ReadingUnderWay } from "@civicsmith/intake-text";
import type { Id, JsonValue, Outcome } from "@civicsmith/kernel-grammar";
import type { CallContext, RefusedWhy } from "@civicsmith/kernel-ops";
import { arm } from "@civicsmith/kernel-scheduler";
import type * as C from "../contract.ts";
import { actRefused, lookRefused, reasonOf } from "./asking.ts";
import { fact, isTranscribed, openOf, pagesAsked, sealed } from "./planning.ts";
import { standingOf } from "./standing.ts";
import { State } from "./state.ts";
import { lastTold } from "./telling.ts";
import { accept, refuse } from "./values.ts";
import { askWork } from "./work.ts";

type Args = {
  readonly document: string;
  readonly pages: readonly number[];
  readonly project: string | null;
  readonly account: string;
};
type Planned = Outcome<
  { readonly ask: C.TranscriptionAsk; readonly reading: string; readonly transcriber: C.Transcriber },
  | DocumentUnknown
  | DocumentNotInUse
  | NoText
  | C.NoTranscriber
  | C.PageAbsent
  | C.PageNotAPicture
  | C.PageHasText
  | C.ProjectNotJoined
  | ReadingUnderWay,
  RefusedWhy
>;

/** What is asked of the model, or why it is not. */
// canon:t9nges — Text the AI read from a picture of a page is graded undetermined until its accuracy is measured
function planOf(state: State, ctx: CallContext, { account, document, pages, project }: Args): Planned {
  const [open] = openOf(state, ctx, [document as Id<string>]);
  if (open === undefined) throw new Error("acquisition: a document is told nothing of");
  if (!open.ok) return open;
  const { held, isBusy } = open.value;
  if (held === "register_rows") return refuse("text_not_read");
  if (held === "waiting") return refuse("text_waiting");
  if (isBusy || held.stands === "landing") return refuse("reading_under_way");
  if (held.stands === "refused") return refuse("text_not_read");
  const { transcriber } = state;
  if (transcriber === null) return refuse("no_transcriber");
  const asked = pagesAsked(state, open.value.document, pages);
  if (!asked.ok) return asked;
  const read = asked.value.find(isTranscribed);
  if (read !== undefined) return refuse("page_has_text", fact("page", read.page));
  if (project !== null) {
    const position = state.given.position(ctx, project as Id<string>);
    if (position !== "joined" && position !== "owner") return refuse("project_not_joined");
  }
  const ask = {
    document: open.value.document,
    pages: asked.value.map(({ page }) => page),
    project: project as Id<string> | null,
    account,
  };
  return accept({ ask, reading: held.reading.reading, transcriber });
}
/** What the member was shown: which pages of which reading go to whom, for which project, on which account, and what it
 *  is estimated to take; and after which of their requests, so that what one was asked by is of no use for another. */
// canon:3j1kf7 — Re-reading a held capture to tier 3 happens only at a member's explicit request, with the cost stated, never as a silent sweep
const shown = (
  state: State,
  ctx: CallContext,
  ask: C.TranscriptionAsk,
  reading: string,
  quote: C.TranscriptionQuote,
): JsonValue => ["transcription", ask, reading, quote, lastTold(state, ctx, ask.document)] as unknown as JsonValue;

export async function transcriptionCostRun(state: State, ctx: CallContext, args: Args) {
  const refused = lookRefused(ctx);
  if (refused !== null) return refuse(refused);
  const planned = planOf(state, ctx, args);
  if (!planned.ok) return planned;
  const { ask, reading, transcriber } = planned.value;
  const quote = await transcriber.quote(ctx, ask);
  if (!quote.ok) return quote;
  const seen = sealed(state.secret(), ctx, shown(state, ctx, ask, reading, quote.value));
  return accept({ pages: ask.pages.length, quote: quote.value, seen });
}

export async function transcribePagesRun(
  state: State,
  ctx: CallContext,
  args: Args & { readonly seen: string; readonly reason: string },
) {
  const judge = () => {
    const refused = actRefused(state, ctx);
    return refused === null ? planOf(state, ctx, args) : refuse(refused);
  };
  const first = judge();
  if (!first.ok) return first;
  const quote = await first.value.transcriber.quote(ctx, first.value.ask);
  if (!quote.ok) return quote;
  const secret = state.secret();
  // Anything may have changed as the assistant's package was asked.
  const begun = state.transact(ctx, (tx) => {
    const planned = judge();
    if (!planned.ok) return planned;
    const reason = reasonOf(args.reason);
    if (!reason.ok) return reason;
    const { ask, reading } = planned.value;
    if (sealed(secret, ctx, shown(state, ctx, ask, reading, quote.value)) !== args.seen) return refuse("cost_changed");
    const asked = { by: ctx.caller, at: state.now(), reason: reason.value };
    const { account, document, pages, project } = ask;
    askWork(state, tx, { document, what: "transcription", wants: pages, asked, reading: null, project, account });
    return accept(document);
  });
  if (!begun.ok) return begun;
  await arm(state.given.scheduler);
  const [stands] = standingOf(state, ctx, [begun.value]);
  return stands === undefined || stands === null ? refuse("document_unknown") : accept(stands);
}

export const registerTranscriber: typeof C.registerTranscriber = (acquiring, transcriber) => {
  const state = State.of(acquiring);
  if (state.transcriber !== null) return refuse("transcriber_registered");
  state.transcriber = transcriber;
  return accept(true);
};
