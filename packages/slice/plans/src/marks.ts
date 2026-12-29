// The marks of a plan: those the consumer finds after a reply, compared by the whole record and written with what they
// turned on; those that stand on no option, as they are read, and what a review settles of them; and which replies marked
// a plan. Which of them stand for a call is said by `sight.ts`, and those on an option are read by `option-shown.ts`.
import { sql, type Transaction } from "@civicsmith/kernel-store";
import { entryOf, type ResponseRecorded } from "@civicsmith/slice-action";
import type * as C from "../contract.ts";
import {
  COMPARED_OF_PHASE,
  changedOf,
  comparedOf,
  keepCompared,
  keptOf,
  type Parts,
  type Supports,
  startCompared,
} from "./compared.ts";
import { namedBy } from "./option-dates.ts";
import { standing, type Waited } from "./phases.ts";
import { type MarkHeld, type Named, type OptionHeld, phaseNamed } from "./rows.ts";
import { type Door, doorOf, marksStanding, seesMark, type Withheld, wholeEyes } from "./sight.ts";
import { orderAfter, positionAt, runIn, State } from "./state.ts";
import { ACT, MARK, PLAN } from "./tables.ts";
import { isObject, limitOf, matterKey, PLANS_PAGE_MAX } from "./values.ts";
import { beginAct } from "./words.ts";

// ---- found after a reply ----

type Found = Pick<MarkHeld, "marks" | "which" | "turnedOn" | "routes"> & { readonly on: string | null };
/** What is compared of a plan, worked out before the transaction: how well its matters are borne out, and what tells how
 *  the phases of each scenario in use stand. */
export type Ready = { readonly supports: Supports; readonly waited: ReadonlyMap<string, Waited> };

/** Compares an option, keeps how it stands now, and answers what changed. What was never compared is noted, and is no
 *  change. While `noting` nothing else is touched, so that no change is taken in without a reply to mark it by. */
function optionFound(tx: Transaction, door: Door, option: OptionHeld, ready: Ready, noting: boolean): readonly Found[] {
  const { state, plan } = door.rows;
  const now = comparedOf(door, option, ready.supports);
  const changed = (compares: keyof typeof now): readonly string[] => {
    const was = keptOf<Parts>(state, plan, compares, option.option);
    const is = now[compares];
    if (is === null || (was !== null && noting)) return [];
    const parts = was === null ? [] : changedOf(was, is);
    if (was === null || parts.length > 0) keepCompared(tx, plan, compares, option.option, is);
    return parts;
  };
  const [dates, matters, support] = [changed("dates"), changed("matters"), changed("support")];
  const its = { which: option.option, on: option.option, routes: null };
  const byDates = option.states.dates.filter(({ date }) => dates.includes(date)).flatMap(({ basis }) => namedBy(basis));
  // How well a matter is borne out moves by itself only with a finding, which fewer may see than the matter.
  const byFindings = support
    .filter((id) => !matters.includes(id))
    .flatMap((id): readonly Named[] => {
      const about = door.rows.matter(id)?.about;
      return about === undefined || "question" in about ? [] : [{ kind: "findings", id: about.determination }];
    });
  // A mark that a matter changed would tell that its norm came to read otherwise.
  // canon:m3nb22 — A count is a disclosure
  const premise = [...new Set([...matters, ...support])].flatMap((id): readonly Named[] => {
    const about = door.rows.matter(id)?.about;
    const its = { kind: "matter", id } as const;
    return about === undefined || "question" in about ? [its] : [its, { kind: "answers", id: matterKey(about) }];
  });
  return [
    ...(dates.length === 0 ? [] : [{ ...its, marks: "date_changed", turnedOn: byDates } as const]),
    ...(premise.length === 0
      ? []
      : [{ ...its, marks: "premise_changed", turnedOn: [...premise, ...byFindings] } as const]),
  ];
}
/** The same of each phase of the scenarios in use: one is found where its start holds and didn't when it was last
 *  compared. While that can't be told, what was last known of it stays. */
function phasesFound(tx: Transaction, door: Door, { waited }: Ready, noting: boolean): readonly Found[] {
  const { state, plan, scenarios } = door.rows;
  return scenarios
    .filter(({ aside }) => aside === null)
    .flatMap((scenario) => {
      const asked = waited.get(scenario.scenario);
      if (asked === undefined) return [];
      return standing(door, scenario, asked).flatMap((stood): readonly Found[] => {
        const which = phaseNamed(scenario.scenario, stood.phase.key);
        const was = keptOf<string>(state, plan, COMPARED_OF_PHASE, which);
        const is = startCompared(state, stood);
        if (was !== null && (noting || was === is || stood.started === "undetermined")) return [];
        keepCompared(tx, plan, COMPARED_OF_PHASE, which, is);
        if (was === null || stood.started !== true) return [];
        return [{ marks: "phase_opened", which, on: scenario.scenario, turnedOn: stood.turnedOn, routes: null }];
      });
    });
}

/** The routes that the place's profile gives next after a reply, in its order: those of the guide for the action's kind
 *  that follow what the reply decided. None where the profiles disagree on the guide, as `slice/guides` shows it. */
// canon:g9q390 — When a response arrives: a deterministic re-examination, with the assistant's proposals labeled
function routesAfter({ rows, eyes }: Door, { entry, action }: ResponseRecorded): readonly string[] {
  const { state } = rows;
  const reply = entryOf(state.given.actions, eyes.ctx, entry);
  const kind = eyes.action(action)?.kind;
  const outcome = reply.ok ? reply.value.decided?.outcome : undefined;
  if (kind === undefined || outcome === undefined) return [];
  const { view, conflicts } = state.given.profiles();
  if (conflicts.some(({ at }) => at === `procedure_guides[${kind}]` || at === `action_kinds[${kind}].procedure`))
    return [];
  const { procedure_guides: guides } = view;
  const guide = Array.isArray(guides) ? guides.filter(isObject).find((one) => one.kind === kind) : undefined;
  const items = Array.isArray(guide?.items) ? guide.items.filter(isObject) : [];
  return items.flatMap(({ route, after }) =>
    typeof route === "string" && Array.isArray(after) && after.includes(outcome) ? [route] : [],
  );
}

function write(tx: Transaction, { rows }: Door, reply: string, { marks, which, on, turnedOn, routes }: Found): void {
  const { state, plan } = rows;
  if (rows.marks.some((one) => one.reply === reply && one.marks === marks && one.which === which)) return;
  const act = beginAct(tx, state, plan, null, state.instant()).done("marked", {
    ...{ on, why: null },
    said: { reply, marks, which },
  });
  const named = new Map(turnedOn.map((one) => [JSON.stringify([one.kind, one.id]), one]));
  runIn(
    tx,
    sql`INSERT INTO ${MARK} (plan, reply, marks, which, act, turned_on, routes) VALUES (${plan}, ${reply}, ${marks}, ${which}, ${act}, ${JSON.stringify([...named.values()])}, ${routes === null ? null : JSON.stringify(routes)})`,
  );
}
/** Compares a plan with how it stood, by the whole record, and marks after a reply what changed, with what it stands at
 *  now, in one commit; or, given no reply, notes what was never compared, and marks nothing. It changes nothing else. */
// canon:89dx9s — The machine's own writes are three mechanical marks that decide nothing
// canon:mqv3vn — What the team chose changes only by a member's act
export function markPlan(tx: Transaction, door: Door, ready: Ready, reply: ResponseRecorded | null): void {
  const noting = reply === null;
  // There before the first digest is made, in a copy put back too.
  door.rows.state.secret(tx);
  const found = [
    ...door.rows.options.flatMap((option) => optionFound(tx, door, option, ready, noting)),
    ...phasesFound(tx, door, ready, noting),
  ];
  if (reply === null) return;
  for (const one of found) write(tx, door, reply.entry, one);
  const routes = routesAfter(door, reply);
  if (routes.length > 0)
    write(tx, door, reply.entry, { marks: "next_routes", which: "", on: null, turnedOn: [], routes });
}

// ---- those that stand on no option ----

const ofPlan = (all: readonly MarkHeld[]): readonly MarkHeld[] =>
  all.filter(({ marks }) => marks === "phase_opened" || marks === "next_routes");
const phaseIn = (which: string): readonly [string, string] => JSON.parse(which) as [string, string];

/** The marks on no one option, as a call is given them. One that stands and that it is not given is told as something
 *  withheld, unless it tells of a cure that nothing tells the call of. */
export function plansMarks(door: Door, withheld: Withheld): readonly C.PlanMark[] {
  const { rows, eyes } = door;
  const given = ofPlan(marksStanding(rows, eyes));
  const kept = ofPlan(marksStanding(rows, wholeEyes(eyes))).filter((mark) => !given.includes(mark));
  if (kept.some(({ turnedOn }) => !eyes.turnsOnHiddenCure(turnedOn))) withheld.note();
  return given.map(({ reply, marks, which, act, routes }): C.PlanMark => {
    const its = { because: reply as C.PlanMark["because"], at: rows.act(act).at };
    if (marks === "next_routes") return { ...its, marks, routes: routes ?? [] };
    const [scenario, phase] = phaseIn(which);
    return { ...its, marks: "phase_opened", scenario: scenario as C.ScenarioId, phase: phase as C.PhaseKey };
  });
}
/** Settles, by a review, the marks on no option that the member was shown. The caller has found that the plan still
 *  reads as they were shown it; over any other reading a review settles none. */
export function settleReviewed(tx: Transaction, { rows, eyes }: Door, review: C.PlanActId): void {
  for (const { act } of ofPlan(marksStanding(rows, eyes)))
    runIn(tx, sql`UPDATE ${MARK} SET settled = ${review} WHERE act = ${act}`);
}

// ---- which replies marked a plan ----

type Marked = ReturnType<typeof C.repliesThatMarked>["items"][number] & { readonly n: number };
/** Every reply that marked an open plan, once for each plan, the newest first, as far as the call is given a mark
 *  of it, one settled or ended by a later reply too. */
function* markedBefore(
  state: State,
  ctx: Parameters<typeof C.repliesThatMarked>[1],
  before: number,
): Generator<Marked> {
  for (let place: number | null = before; place !== null; ) {
    const rows: ReturnType<State["rows"]> = state.rows(
      sql`SELECT m.plan, m.reply, max(a.write_order) AS n, max(a.at) AS at FROM ${MARK} m JOIN ${ACT} a ON a.act = m.act JOIN ${PLAN} p ON p.plan = m.plan JOIN ${ACT} v ON v.act = p.moved WHERE v.did IN ('opened', 'resumed') GROUP BY m.plan, m.reply HAVING max(a.write_order) < ${place} ORDER BY n DESC LIMIT ${PLANS_PAGE_MAX}`,
    );
    for (const { plan, reply, n, at } of rows) {
      const door = doorOf(state, ctx, plan);
      const given =
        door !== null && door.rows.marks.some((mark) => mark.reply === reply && seesMark(door.rows, door.eyes, mark));
      if (given) yield { plan, reply, at, n: Number(n) } as unknown as Marked;
    }
    place = rows.length < PLANS_PAGE_MAX ? null : Number(rows.at(-1)?.n);
  }
}
const LIST = "replies that marked";
export const repliesThatMarked: typeof C.repliesThatMarked = (plans, ctx, after, limit) => {
  const state = State.of(plans);
  const before = orderAfter(state, LIST, after, Number.MAX_SAFE_INTEGER);
  // A position that this never gave has nothing after it.
  if (!before.ok) return { items: [], next: null };
  const most = limitOf(limit, PLANS_PAGE_MAX);
  const items: Marked[] = [];
  for (const one of markedBefore(state, ctx, before.value)) {
    if (items.length === most) return pageOf(items, positionAt(state, LIST, items.at(-1)?.n ?? 0));
    items.push(one);
  }
  return pageOf(items, null);
};
const pageOf = (items: readonly Marked[], next: string | null) => ({
  items: items.map(({ plan, reply, at }) => ({ plan, reply, at })),
  next,
});
