// Which plans a reply reaches: the one place that says so, for the consumer here and for the package above, which asks it
// of a reply before it is recorded too. It applies no sight.
import { sql } from "@civicsmith/kernel-store";
import type * as C from "../contract.ts";
import { lineBack } from "./done.ts";
import { type PlanRows, rowsOf } from "./rows.ts";
import { Eyes } from "./sight.ts";
import { State } from "./state.ts";
import { ACT, PLAN } from "./tables.ts";
import type { AboutHeld } from "./values.ts";

/** What plans have to do with an action by: a question, or the first determination of a line, since the action may rest on
 *  one that another has taken the place of, or the matter may be about the older. */
type Shared = ReadonlySet<string>;
const lineOf = (eyes: Eyes, determination: string): string =>
  [...lineBack(eyes, determination)].at(-1)?.determination ?? determination;
const sharedOf = (eyes: Eyes, about: AboutHeld): string =>
  "question" in about ? about.question : lineOf(eyes, about.determination);
const mattersShared = (eyes: Eyes, rows: PlanRows, matters = rows.matters): Shared =>
  new Set(matters.flatMap(({ about, was }) => [sharedOf(eyes, about), ...(was === null ? [] : [was])]));

/** What an action is about: what it rests on; and, where it came from an option, the matters that option serves. */
function aboutAction(eyes: Eyes, action: string): { readonly from: PlanRows | null; readonly shares: Shared } {
  const held = eyes.action(action);
  const from = held?.from == null ? null : rowsOf(eyes.state, held.from.plan);
  const serves = from?.option(held?.from?.option ?? "")?.states.serves ?? [];
  const rests = (held?.rests ?? []).flatMap(({ on }) => {
    if ("question" in on) return [String(on.question)];
    return "determination" in on ? [lineOf(eyes, on.determination)] : [];
  });
  const served = from?.everyMatter.filter(({ matter }) => serves.includes(matter)) ?? [];
  return { from, shares: new Set([...rests, ...(from === null ? [] : mattersShared(eyes, from, served))]) };
}

// canon:dswz3g — Each recorded response sets off a re-examination of every action with the same or a linked project as its focus
export const plansReached: typeof C.plansReached = (plans, { action, project, linked }) => {
  const state = State.of(plans);
  const eyes = new Eyes(state, state.given.whole(), null);
  const { from, shares } = aboutAction(eyes, action);
  const found =
    project === null
      ? state
          .rows(
            sql`SELECT p.plan FROM ${PLAN} p JOIN ${ACT} a ON a.act = p.moved WHERE a.did <> 'closed' AND p.project IS NULL ORDER BY p.n DESC`,
          )
          .filter(({ plan }) => {
            const rows = rowsOf(state, plan);
            return rows !== null && [...mattersShared(eyes, rows)].some((one) => shares.has(one));
          })
      : state.rows(
          sql`SELECT p.plan FROM ${PLAN} p JOIN ${ACT} a ON a.act = p.moved WHERE a.did <> 'closed' AND p.project IN (SELECT value FROM json_each(${JSON.stringify([project, ...linked])})) ORDER BY p.n DESC`,
        );
  const first = from === null || from.is === "closed" ? [] : [from.plan];
  return [...new Set([...first, ...found.map(({ plan }) => String(plan) as C.PlanId)])];
};
