// An escalation as a list has it, and whole as its page reads it.
import type { Actor } from "@civicsmith/kernel-store";
import { sql } from "@civicsmith/kernel-store";
import { type BreachStands, breachStands } from "@civicsmith/slice-determinations";
import type * as C from "../contract.ts";
import { exitShown, judgedBy } from "./exit.ts";
import { type Held, reasonShown, type Seen, shownTo } from "./eyes.ts";
import { lastOf } from "./line.ts";
import { stagesOf } from "./stages.ts";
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

/** How a breach stands. One held says so always. */
const breachOf = (state: State, determination: string): BreachStands["is"] => {
  const stands = breachStands(state.given.determinations, determination as never);
  if (stands === null) throw new TypeError("escalation: a determination that was just read is held no more");
  return stands.is;
};

export function listed(state: State, one: Seen): C.EscalationListed {
  const { escalation, project, stands, line, reader } = one;
  const { determination } = lastOf(line);
  const [opening] = state.rows(
    sql`SELECT act, by_actor, at FROM ${ACT} WHERE over_bundle = ${escalation} AND did = 'opened'`,
  );
  if (opening === undefined) throw new TypeError("escalation: one is held that no act opened");
  return {
    escalation,
    project,
    determination,
    breach: breachOf(state, determination),
    stage: stands.stage,
    state: stands.state,
    ended: stands.ended?.ending ?? null,
    judgedAnew:
      stands.ended?.ending === "no_breach" ? judgedBy(shownTo(state, reader.ctx, [lastOf(line)]).at(0)) : null,
    with: withWhom(state, one),
    by: String(opening.by_actor) as Actor,
    at: String(opening.at) as C.EscalationListed["at"],
    why: reasonShown(state, reader, String(opening.act)),
  };
}

/** How an escalation reads to the call now. */
export const seenNow = (state: State, one: Seen): C.EscalationSeen =>
  seenOf(state, one.escalation, one.stands, stagesOf(state, one).unjudged);

/** An escalation whole. All but its exit is read at once, so that it shows one moment. */
// canon:bhb6we — Every read of an escalation honors the reader's sight, withholding an unseen attached action whole
export async function whole(state: State, one: Seen): Promise<C.EscalationShown> {
  const list = listed(state, one);
  const stages = stagesOf(state, one);
  const seen = seenOf(state, one.escalation, one.stands, stages.unjudged);
  const { exit, withheld } = await exitShown(state, one);
  return {
    ...list,
    stageSince: one.stands.since,
    ...stages,
    exit,
    withheld: stages.withheld || withheld,
    seen,
  };
}
