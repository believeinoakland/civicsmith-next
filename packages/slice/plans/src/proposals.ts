// What was proposed and became an option: whether a call sees all that a proposal names, its text as it was proposed, and
// which plans a document's limit would touch, by an option's dates and by a proposal's.
import { parseId } from "@civicsmith/kernel-grammar";
import { documentOutside } from "@civicsmith/kernel-passages";
import { sql } from "@civicsmith/kernel-store";
import { CONSEQUENCE_ID, consequenceOf } from "@civicsmith/slice-breach-effects";
import type * as C from "../contract.ts";
import { PLAN_ID } from "./declare.ts";
import { citedBy, namedBy } from "./option-dates.ts";
import { entityOfTo } from "./option-shown.ts";
import { PROPOSED } from "./options.ts";
import type { PlanRows, StatesHeld } from "./rows.ts";
import { doorOf, type Eyes, wholeEyes } from "./sight.ts";
import { State } from "./state.ts";
import { OPTION, OPTION_VERSION, WORDS } from "./tables.ts";
import { heldAt } from "./words.ts";

type Names = Pick<C.OptionAsked, "serves" | "lobbies"> & {
  readonly to: C.OptionAsked["to"] | C.OptionProposal["states"]["to"];
  readonly dates: readonly { readonly basis: unknown }[];
};
/** Whether eyes see a thing, or it is held no more, so that nobody does. */
const seesOrGone = (eyes: Eyes, sees: (eyes: Eyes) => boolean): boolean => sees(eyes) || !sees(wholeEyes(eyes));

/** Whether eyes see all that an option names. A matter is asked of though it was taken off since; one that the plan never
 *  had is nobody's. */
function seesNames(rows: PlanRows, eyes: Eyes, { serves, to, lobbies, dates }: Names): boolean {
  const matters = serves.map((id) => rows.matter(id)).filter((matter) => matter !== null);
  const entity = to === null ? null : entityOfTo(to);
  const restores = lobbies?.restores ?? null;
  const named = [
    ...(entity === null ? [] : [{ kind: "entity", id: entity } as const]),
    ...(restores === null ? [] : [{ kind: "norm", id: restores } as const]),
    ...dates.flatMap(({ basis }) => namedBy(basis)),
  ];
  return (
    matters.every((matter) => seesOrGone(eyes, (one) => one.seesMatter(matter))) &&
    named.every((one) => seesOrGone(eyes, (of) => of.sees(one, rows)))
  );
}
export const optionSeen: typeof C.optionSeen = (plans, ctx, plan, states) => {
  const door = doorOf(State.of(plans), ctx, plan);
  return door !== null && seesNames(door.rows, door.eyes, states);
};

/** Whether eyes see what a proposal was reasoned from: an earlier plan, a part of what a breach did, or what the record
 *  itself answers for. */
function seesGround(eyes: Eyes, id: string): boolean {
  const { state, ctx } = eyes;
  if (eyes.tellsOfSource(id)) return false;
  if (parseId(PLAN_ID, id).ok) return doorOf(state, ctx, id) !== null;
  if (parseId(CONSEQUENCE_ID, id).ok) return consequenceOf(state.given.effects, ctx, id).ok;
  return eyes.seesHeld(id);
}
// canon:b386fv — One accepting act covers every kind of proposal, and the record keeps how it was taken up
export const adoptedProposal: typeof C.adoptedProposal = (plans, ctx, id) => {
  const state = State.of(plans);
  const [row] = state.rows(sql`SELECT plan FROM ${OPTION} WHERE option = ${id}`);
  const door = doorOf(state, ctx, row?.plan);
  const option = door?.rows.option(id) ?? null;
  if (door === null || option === null || option.origin.from === "member") return null;
  const { rows, eyes } = door;
  const words = heldAt(rows, { act: option.act, slot: PROPOSED });
  if (words === null) return { gone: "expunged" };
  const proposed = JSON.parse(words) as C.OptionProposal;
  const seen =
    !eyes.tellsOfSource(option.act) &&
    seesNames(rows, eyes, proposed.states) &&
    proposed.from.every((one) => seesOrGone(eyes, (of) => seesGround(of, one)));
  return seen ? { proposed, gone: null } : { gone: "withheld" };
};

/** The plans that somebody sees who sees none of the projects, of which an option's date, as it is written now, or one of
 *  the proposal it was taken up from, cites one of the documents. */
export const plansResting: typeof C.plansResting = (plans) => {
  const state = State.of(plans);
  return (documents, within, projects) => {
    const stands = documentOutside(state.given.record, { documents, within, projects });
    const limited: ReadonlySet<string> = new Set(documents);
    const cites = (dates: Names["dates"]) => dates.some(({ basis }) => limited.has(citedBy(basis) ?? ""));
    const resting = new Set<string>();
    for (const row of state.rows(
      sql`SELECT o.plan, v.states, w.words FROM ${OPTION} o JOIN ${OPTION_VERSION} v ON v.option = o.option AND v.version = o.version LEFT JOIN ${WORDS} w ON w.act = o.act AND w.slot = ${PROPOSED} ORDER BY o.n`,
    )) {
      const { dates } = JSON.parse(String(row.states)) as StatesHeld;
      const proposed = row.words === null ? [] : (JSON.parse(String(row.words)) as C.OptionProposal).states.dates;
      if (cites(dates) || cites(proposed)) resting.add(String(row.plan));
    }
    return [...resting].map((plan) => plan as C.PlanId).filter((plan) => stands(plan) === "apart");
  };
};
