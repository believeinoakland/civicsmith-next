// An escalation as a list has it, and whole as its page reads it.
import type { Actor } from "@civicsmith/kernel-store";
import { sql } from "@civicsmith/kernel-store";
import type * as C from "../contract.ts";
import { breachOf, pursuedTold, toldOf } from "./breach.ts";
import { endingTold, exitShown } from "./exit.ts";
import { type Held, reasonShown, type Seen } from "./eyes.ts";
import { lastOf } from "./line.ts";
import { standingShown } from "./offices.ts";
import { breachRemoved } from "./removed.ts";
import { stagesOf, waitingFor } from "./stages.ts";
import { seenOf } from "./standing.ts";
import type { State } from "./state.ts";
import { ACT } from "./tables.ts";

/** Who took an escalation up last, and who opened it: whose it is, in that order. */
// canon:149fhq — Any member who can see an item may take it up by one act, which routes its to-dos to them
export function whoseIs(state: State, { escalation }: Pick<Held, "escalation">): readonly Actor[] {
  const by = (did: "taken_up" | "opened") =>
    state.rows(
      sql`SELECT by_actor FROM ${ACT} WHERE over_bundle = ${escalation} AND did = ${did} ORDER BY n DESC LIMIT 1`,
    );
  return [...by("taken_up"), ...by("opened")].map((row) => String(row.by_actor) as Actor);
}
/** The first of those who takes part in the project still, or `null`. */
export const withWhom = (state: State, one: Held): Actor | null =>
  whoseIs(state, one).find((member) => state.given.joined(one.project, member)) ?? null;

/** Who ended it, when and why, as every act of the team's is told. */
function endedBy(state: State, { reader, stands: { ended } }: Seen): C.EscalationListed["endedBy"] {
  const row = ended === null ? null : state.row(sql`SELECT act, by_actor, at FROM ${ACT} WHERE act = ${ended.act}`);
  if (row === null) return null;
  const why = reasonShown(state, reader, String(row.act));
  return { by: String(row.by_actor) as Actor, at: String(row.at) as C.EscalationListed["at"], why };
}
export function listed(state: State, one: Seen): C.EscalationListed {
  const { escalation, project, stands, line, reader } = one;
  const { determination } = lastOf(line);
  const [opening] = state.rows(
    sql`SELECT act, by_actor, at FROM ${ACT} WHERE over_bundle = ${escalation} AND did = 'opened'`,
  );
  const told = toldOf(state, one);
  if (opening === undefined) throw new TypeError("escalation: one is held that no act opened");
  return {
    escalation,
    project,
    determination,
    breach: told.isWhole ? breachOf(line) : null,
    pursues: [...pursuedTold(state, one, told).values()].map(({ norm, portion }) => ({ norm, portion })),
    stage: stands.stage,
    state: stands.state,
    reached: stands.reached,
    ended: endingTold(state, one),
    endedBy: endedBy(state, one),
    with: withWhom(state, one),
    by: String(opening.by_actor) as Actor,
    at: String(opening.at) as C.EscalationListed["at"],
    why: reasonShown(state, reader, String(opening.act)),
  };
}

/** How an escalation reads to the call now. */
export const seenNow = (state: State, one: Seen): C.EscalationSeen =>
  seenOf(state, one.escalation, one.stands, waitingFor(state, one));

/** An escalation whole. All is read at once, so that it shows one moment, but whether the call may see the line an office
 *  stood by. */
// canon:bhb6we — Every read of an escalation honors the reader's sight, withholding an unseen attached action whole
export async function whole(state: State, one: Seen): Promise<C.EscalationShown> {
  const list = listed(state, one);
  const stages = stagesOf(state, one);
  const seen = seenOf(state, one.escalation, one.stands, stages.unjudged);
  const { exit, isWhole } = exitShown(state, one);
  const offices = await Promise.all(stages.attached.map(({ office }) => standingShown(state, one.reader, office)));
  return {
    ...list,
    stageSince: one.stands.since,
    ...stages,
    attached: stages.attached.map((of, at) => ({ ...of, office: offices[at]?.office ?? null })),
    exit,
    removed: breachRemoved(one.shown, pursuedTold(state, one, toldOf(state, one))),
    withheld: stages.withheld || !isWhole || offices.some((one) => one.withheld),
    seen,
  };
}
