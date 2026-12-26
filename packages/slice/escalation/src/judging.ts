// Judging what an office answered, and moving an escalation along its stages, or declining to for now.
import type { Outcome } from "@civicsmith/kernel-grammar";
import type { OffendingItems, RefusalFact } from "@civicsmith/kernel-ops";
import { sql } from "@civicsmith/kernel-store";
import type { EntryUnknown } from "@civicsmith/slice-action";
import type * as C from "../contract.ts";
import { actOn, keepAct, nothing } from "./acts.ts";
import { type AttachedSeen, attachedTo, repliesOf, unansweredBy, waitingOf } from "./attached.ts";
import { type ArgsOf, act, type RunOf } from "./declare.ts";
import { edgesOf } from "./edges.ts";
import { actionSeen, type Seen } from "./eyes.ts";
import type { FactKept } from "./facts.ts";
import { runIn, type State } from "./state.ts";
import { ANSWERED, EVALUATED } from "./tables.ts";
import { accept, listOf, naming, oneOf, parser, refuse, text, wording, written } from "./values.ts";

export const PARSE = {
  evaluate: parser<ArgsOf<typeof C.evaluateResponse>>({
    escalation: text,
    seen: text,
    found: oneOf(["complied", "partial", "denied", "none"] satisfies C.Evaluation[]),
    responses: listOf(text),
    reason: wording,
  }),
  answer: parser<ArgsOf<typeof C.answerStage>>({
    escalation: text,
    seen: text,
    answer: oneOf(["advance", "decline"]),
    to: text,
    reason: wording,
  }),
};

// ---- judging a response ----

type NotJudged = EntryUnknown | C.ResponseRefused | C.NotUnanswered;
/** Why a finding can't be of the replies named, or `none` be found, as far as the call may see. */
// canon:jd70fs — At stage 4 a member evaluates each response, with a reason, and evaluations are never edited
// canon:5j4vm2 — An action to a body that owes no reply never records silence as non-response
function notJudged(
  state: State,
  one: Seen,
  attached: readonly AttachedSeen[],
  found: C.Evaluation,
  responses: readonly string[],
): Outcome<true, NotJudged, OffendingItems> {
  const unknown = responses.filter((entry) => !actionSeen(state, one.reader, entry));
  if (unknown.length > 0) return refuse("entry_unknown", naming(unknown));
  if ((found === "none") !== (responses.length === 0))
    return refuse("response_refused", naming(responses, [{ name: "field", value: "responses" }]));
  const replies = new Set<string>(repliesOf(attached).map(({ entry }) => entry));
  const others = responses.filter((entry) => !replies.has(entry));
  if (others.length > 0) return refuse("response_refused", naming(others));
  if (found !== "none") return accept(true);
  const waiting = waitingOf(state, one, attached).map(({ entry }) => entry);
  const nothingCame = waiting.length === 0 && attached.some((of) => unansweredBy(of).length > 0);
  return nothingCame ? accept(true) : refuse("not_unanswered", naming(waiting));
}

export const evaluateResponse: typeof C.evaluateResponse = act("evaluate_response", PARSE.evaluate, "reasoned");
// canon:x4e94f — Partial compliance is documented and does not stop the clock
export const runEvaluate: RunOf<typeof C.evaluateResponse> = (state, ctx, { found, responses, ...asked }) =>
  actOn(state, ctx, asked, {
    minds: "all",
    read: nothing,
    write: (tx, one): Outcome<true, C.EscalationOver | C.NotEvaluating | NotJudged, OffendingItems> => {
      const { escalation: over, project, stands, reason: why } = one;
      if (stands.state !== "open" && stands.state !== "suspended")
        return refuse("escalation_over", naming([over], [{ name: "state", code: stands.state }]));
      if (stands.stage !== "response_evaluation")
        return refuse("not_evaluating", naming([over], [{ name: "stage", code: stands.stage }]));
      const named = [...new Set(responses)];
      const may = notJudged(state, one, attachedTo(state, one).attached, found, named);
      if (!may.ok) return may;
      const by = keepAct(state, tx, ctx, { did: "evaluated", over, project, why });
      runIn(
        tx,
        sql`INSERT INTO ${EVALUATED} (act, over_bundle, found, responses) VALUES (${by}, ${over}, ${found}, ${written(named)})`,
      );
      return accept(true);
    },
  });

// ---- answering a stage ----

export const answerStage: typeof C.answerStage = act("answer_stage", PARSE.answer, "reasoned");
// canon:nrznn4 — A met trigger proposes the next stage, and a member advances or declines it with a reason; the protocol never advances itself
// canon:0r1tpf — A member moves an escalation only along an edge of the stage table, and no stage is skipped
// canon:0qs7q8 — Advancing or declining is refused unless the escalation is open, with its own sentence
export const runAnswer: RunOf<typeof C.answerStage> = (state, ctx, { answer, to, ...asked }) =>
  actOn(state, ctx, asked, {
    read: nothing,
    write: (tx, one): Outcome<true, C.EscalationNotOpen | C.StageUnreachable | C.StageNotProposed, OffendingItems> => {
      const { escalation: over, project, stands, reason: why } = one;
      if (stands.state !== "open")
        return refuse("escalation_not_open", naming([over], [{ name: "state", code: stands.state }]));
      const { attached } = attachedTo(state, one);
      const edge = edgesOf({ state, one, attached, waiting: waitingOf(state, one, attached) }).find(
        ({ shown }) => shown.to === to,
      );
      if (edge === undefined)
        return refuse("stage_unreachable", naming([over], [{ name: "stage", code: stands.stage }]));
      if (!edge.shown.met) {
        const lacks = edge.shown.lacks.map((code): RefusalFact => ({ name: "lacks", code }));
        return refuse("stage_not_proposed", naming([over], lacks));
      }
      const by = keepAct(state, tx, ctx, { did: answer === "advance" ? "advanced" : "declined", over, project, why });
      const kept = edge.facts.map(({ met, action }): FactKept => ({ met, action }));
      runIn(
        tx,
        sql`INSERT INTO ${ANSWERED} (act, over_bundle, from_stage, to_stage, facts) VALUES (${by}, ${over}, ${stands.stage}, ${edge.shown.to}, ${written(kept)})`,
      );
      return accept(true);
    },
  });
