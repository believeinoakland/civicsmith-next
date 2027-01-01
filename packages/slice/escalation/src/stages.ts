// What an escalation's stages show: the edges from where it stands, the actions attached, the evaluations and the
// replies that wait, as the call may see them.
import { sql } from "@civicsmith/kernel-store";
import { type ActionId, actionOf, type EntryId, kindNow } from "@civicsmith/slice-action";
import type * as C from "../contract.ts";
import { type AttachedSeen, attachedTo, waitingOf } from "./attached.ts";
import { toldOf } from "./breach.ts";
import { actionsResting } from "./courses.ts";
import { edgesOf } from "./edges.ts";
import { actionSeen, reasonShown, type Seen } from "./eyes.ts";
import { keyOf, wholeLine } from "./line.ts";
import type { State } from "./state.ts";
import { ACT, EVALUATED } from "./tables.ts";
import { parsed } from "./values.ts";

export type StagesShown = Pick<
  C.EscalationShown,
  "edges" | "attached" | "evaluations" | "unjudged" | "context" | "withheld"
>;
/** The replies that wait to be judged, as the call may see them. */
export const waitingFor = (state: State, one: Seen): readonly EntryId[] =>
  waitingOf(state, one, attachedTo(state, one).attached).map(({ entry }) => entry);

/** All of it at once, so that it shows one moment. The office of each action attached is as it was kept, and whether
 *  the call may see its line is still to be asked (`standingShown`). */
// canon:q91sqq — The seven stages, and what the protocol shows at any stage
// canon:bhb6we — Every read of an escalation honors the reader's sight, withholding an unseen attached action whole
export function stagesOf(state: State, one: Seen): StagesShown {
  const { attached, withheld } = attachedTo(state, one);
  const waiting = waitingOf(state, one, attached);
  const evaluations = evaluationsOf(state, one);
  const { norms: told } = toldOf(state, one);
  const line = new Set<string>(wholeLine(state, one).map(({ determination }) => determination));
  const shown = attached.map((of) => attachedShown(state, one, of, { told, line }));
  return {
    edges: edgesOf({ state, one, attached, waiting }).map((edge) => edge.shown),
    attached: shown,
    evaluations: evaluations.map(({ hidden: _, ...evaluation }) => evaluation),
    unjudged: waiting.map(({ entry }) => entry),
    context: contextOf(state, one, new Set(attached.map(({ action }) => action))),
    withheld:
      withheld ||
      evaluations.some(({ hidden }) => hidden) ||
      attached.some(({ norms }, at) => norms.length !== shown[at]?.norms.length),
  };
}

// canon:vgb53y — A stage's timeline is the clock entries on its attached actions, each with its basis; a stage with none says so
function attachedShown(
  state: State,
  one: Seen,
  of: AttachedSeen,
  { told, line }: { readonly told: ReadonlyMap<string, unknown>; readonly line: ReadonlySet<string> },
): C.Attached {
  const { act, action, stage, by, at, purpose, norms, office, held, dates } = of;
  return {
    ...{ action, stage, by, at, why: reasonShown(state, one.reader, act), purpose },
    norms: norms.filter((norm) => told.has(keyOf(norm))),
    office,
    states: held.states.filter(({ determination }) => line.has(determination)),
    // That a reply came would tell of one that a published case withholds from the call.
    dates: dates.map(({ action: _action, reminder: _reminder, replied: _replied, ...date }) => date),
  };
}

type EvaluationRead = C.EscalationShown["evaluations"][number] & { readonly hidden: boolean };
// canon:jd70fs — At stage 4 a member evaluates each response, with a reason, and evaluations are never edited
const evaluationsOf = (state: State, { escalation, reader, stands }: Seen): readonly EvaluationRead[] =>
  state
    .rows(
      sql`SELECT a.act, a.by_actor, a.at, e.found, e.responses FROM ${EVALUATED} e JOIN ${ACT} a ON a.act = e.act WHERE e.over_bundle = ${escalation} ORDER BY a.n DESC`,
    )
    .map((row) => {
      const judged = parsed<readonly EntryId[]>(row.responses);
      const responses = judged.filter((entry) => actionSeen(state, reader, entry));
      return {
        found: String(row.found) as C.Evaluation,
        responses,
        inForce: row.act === stands.inForce,
        by: String(row.by_actor) as EvaluationRead["by"],
        at: String(row.at) as EvaluationRead["at"],
        why: reasonShown(state, reader, String(row.act)),
        hidden: responses.length < judged.length,
      };
    });

/** The actions that seek evidence and rest on a determination of the line. */
// canon:62dj9f — Which escalation acts are public in a published record of actions, and evidence-seeking actions shown as context
const contextOf = (state: State, one: Seen, attached: ReadonlySet<ActionId>): readonly ActionId[] =>
  actionsResting(state, one.reader, wholeLine(state, one)).filter((action) => {
    const held = attached.has(action) ? null : actionOf(state.given.actions, one.reader.ctx, action);
    return held?.ok === true && kindNow(state.given.actions, held.value.kind)?.evidenceSeeking === true;
  });
