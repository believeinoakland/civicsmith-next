// Every text a member gave an act here, the replaced and the taken back among them, each told only to a call that would
// see the act it belongs to.
import type { Instant } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import { type Actor, type Row, sql } from "@civicsmith/kernel-store";
import type * as C from "../contract.ts";
import { aspirationSeen } from "./aspirations.ts";
import { goalHeld } from "./goals.ts";
import { UNDERSTANDING_PAGE_MAX } from "./limits.ts";
import { type Answer, accept, refuse } from "./outcome.ts";
import { pageOf, readAfter } from "./positions.ts";
import { closingsOn } from "./reevaluating.ts";
import { Eyes } from "./sight.ts";
import type { UnderstandingState } from "./state.ts";
import {
  BEARING,
  DECISION,
  DEPARTURE,
  EMPTIED,
  GOAL,
  GOAL_ACT,
  HYPOTHESIS_ACT,
  JUDGED,
  LINK,
  PURSUED,
  REEVALUATED,
  WORDS,
} from "./tables.ts";
import { bit, compared, json, limitOf, textOrNull } from "./values.ts";
import { type Of, written } from "./wording.ts";

/** An act that wrote words: who did it and when, whether the call would see it, and whether what it wrote stands. */
type Act = {
  readonly act: string;
  readonly by: Actor;
  readonly at: Instant;
  readonly stands: (field: Of["field"]) => boolean;
};
const actOf = (row: Row, stands: Act["stands"]): Act => ({
  act: String(row.act),
  by: String(row.by_actor) as Actor,
  at: String(row.at) as Instant,
  stands,
});

/** The act of a kind that wrote words, where the call would see it. */
// canon:yw3b6b — A hidden project answers as an id that names nothing
export async function actSeen(eyes: Eyes, kind: Of["kind"], act: string): Promise<Act | null> {
  const { state } = eyes;
  switch (kind) {
    case "hypothesis": {
      const row = state.row(sql`SELECT * FROM ${HYPOTHESIS_ACT} WHERE act = ${act}`);
      const of = row === null ? null : eyes.hypothesis(row.hypothesis);
      return row === null || of === null ? null : actOf(row, (field) => field === "why" || of.words_act === act);
    }
    case "bearing": {
      const row = state.row(sql`SELECT * FROM ${BEARING} WHERE act = ${act}`);
      if (row === null || eyes.hypothesis(row.hypothesis) === null) return null;
      const weighed = json<{ target?: Parameters<Eyes["target"]>[0] } & C.Matter>(row.weighed);
      const isSeen = weighed.target === undefined ? eyes.matter(weighed) : eyes.target(weighed.target);
      return isSeen ? actOf(row, () => !bit(row.ended)) : null;
    }
    case "reevaluation": {
      const row = state.row(sql`SELECT * FROM ${REEVALUATED} WHERE act = ${act}`);
      const question = String(row?.question);
      if (row === null || eyes.question(question) === null) return null;
      return (await closingsOn(eyes, question)).some((one) => one.act === act) ? actOf(row, () => true) : null;
    }
    case "aspiration":
    case "dead_end": {
      const row = state.row(sql`SELECT * FROM ${PURSUED} WHERE act = ${act}`);
      const of = row === null ? null : eyes.aspiration(String(row.aspiration));
      if (row === null || of === null) return null;
      const project = textOrNull(row.project);
      if (kind === "dead_end" && project !== null && !eyes.reads(project)) return null;
      return actOf(row, (field) => field !== "statement" || of.words_act === act);
    }
    case "departure": {
      const row = state.row(sql`SELECT * FROM ${DEPARTURE} WHERE act = ${act}`);
      if (row === null || !eyes.learnsOf(String(row.project))) return null;
      const last = state.row(
        sql`SELECT max(n) AS n FROM ${DEPARTURE} WHERE project = ${String(row.project)} AND aspiration = ${String(row.aspiration)}`,
      );
      return actOf(row, () => bit(row.departs) && last?.n === row.n);
    }
    case "contact": {
      const row = state.row(sql`SELECT * FROM ${JUDGED} WHERE act = ${act}`);
      const isSeen = row !== null && [row.a, row.b].every((id) => eyes.aspiration(String(id)) !== null);
      return isSeen ? actOf(row, () => !bit(row.ended)) : null;
    }
    case "goal": {
      const row = state.row(
        sql`SELECT a.*, g.words_act FROM ${GOAL_ACT} a JOIN ${GOAL} g ON g.goal = a.goal WHERE a.act = ${act}`,
      );
      return row === null ? null : actOf(row, (field) => field === "why" || row.words_act === act);
    }
    case "objective_link": {
      const row = state.row(sql`SELECT * FROM ${LINK} WHERE act = ${act}`);
      if (row === null || !eyes.learnsOf(String(row.project))) return null;
      const last = state.row(
        sql`SELECT max(n) AS n FROM ${LINK} WHERE goal = ${String(row.goal)} AND project = ${String(row.project)}`,
      );
      return actOf(row, () => bit(row.serves) && last?.n === row.n);
    }
    case "decision": {
      const row = state.row(sql`SELECT * FROM ${DECISION} WHERE act = ${act}`);
      const project = textOrNull(row?.project);
      return row === null || (project !== null && !eyes.takesPart(project)) ? null : actOf(row, () => true);
    }
  }
}

// canon:etn4a5 — Expunging is under the same authority as release and redaction, and discovery is met by prompt recorded action
export async function keptRun(
  state: UnderstandingState,
  ctx: CallContext,
  args: { readonly of: string; readonly after: string | null; readonly limit: number },
): Answer<C.UnderstandingPage<C.WordsKept>, C.ThingUnknown | C.PositionMalformed> {
  const eyes = new Eyes(state, ctx);
  const { of } = args;
  const id =
    eyes.question(of)?.id ??
    textOrNull(eyes.hypothesis(of)?.hypothesis ?? aspirationSeen(eyes, of)?.aspiration ?? goalHeld(state, of)?.goal);
  if (id === null) return refuse("thing_unknown");
  type Order = readonly [string, string, string];
  const list = ["words_kept", id];
  const from = readAfter<Order>(state, list, args.after);
  if (!from.ok) return from;
  // A judgment of a contact is of both aspirations, and a text whose words were expunged is told of still.
  const rows = state.rows(
    sql`SELECT act, field, kind FROM ${WORDS} WHERE thing = ${id} OR act IN (SELECT act FROM ${JUDGED} WHERE b = ${id}) UNION SELECT act, field, kind FROM ${EMPTIED} WHERE thing = ${id} OR act IN (SELECT act FROM ${JUDGED} WHERE b = ${id})`,
  );
  const found: { readonly order: Order; readonly one: C.WordsKept }[] = [];
  for (const row of rows) {
    const [act, field, kind] = [String(row.act), String(row.field) as Of["field"], String(row.kind) as Of["kind"]];
    const seen = kind === "decision" ? null : await actSeen(eyes, kind, act);
    if (seen === null || kind === "decision") continue;
    const { by, at } = seen;
    const one = { on: kind, text: field, written: written(state, act, field), by, at, stands: seen.stands(field) };
    found.push({ order: [at, act, field], one });
  }
  const inOrder = ([a, x, m]: Order, [b, y, n]: Order): number =>
    Date.parse(b) - Date.parse(a) || compared(x, y) || compared(m, n);
  const { value: start } = from;
  const rest = found
    .filter(({ order }) => start === null || inOrder(order, start) > 0)
    .sort((a, b) => inOrder(a.order, b.order));
  const most = limitOf(args.limit, UNDERSTANDING_PAGE_MAX);
  return accept(
    await pageOf(
      state,
      list,
      rest,
      most,
      ({ order }) => [...order],
      ({ one }) => one,
    ),
  );
}
