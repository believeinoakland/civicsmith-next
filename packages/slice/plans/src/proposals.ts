// What was proposed and became an option: whether a call sees all that a proposal names, its text as it was proposed and
// what of it the member who took it up left as it was, and which plans a document's limit would touch, by an option's dates and by a proposal's.
import { type Instant, parseId } from "@civicsmith/kernel-grammar";
import { documentOutside } from "@civicsmith/kernel-passages";
import { sql } from "@civicsmith/kernel-store";
import { CONSEQUENCE_ID, consequenceOf } from "@civicsmith/slice-breach-effects";
import type * as C from "../contract.ts";
import { PLAN_ID } from "./declare.ts";
import { citedBy, namedBy } from "./option-dates.ts";
import { entityOfTo } from "./option-shown.ts";
import { PROPOSED } from "./options.ts";
import type { Named, PlanRows, StatesHeld, ToHeld } from "./rows.ts";
import { type Door, doorOf, type Eyes, wholeEyes } from "./sight.ts";
import { State } from "./state.ts";
import { OPTION, OPTION_VERSION, WORDS } from "./tables.ts";
import { heldAt } from "./words.ts";

type Names = Pick<C.OptionAsked, "serves" | "lobbies"> & {
  readonly to: C.OptionAsked["to"] | C.OptionProposal["states"]["to"] | ToHeld;
  readonly dates: readonly { readonly basis: unknown }[];
};
/** Whether eyes see a thing, or it is held no more, so that nobody does. */
const seesOrGone = (eyes: Eyes, sees: (eyes: Eyes) => boolean): boolean => sees(eyes) || !sees(wholeEyes(eyes));

/** What an option names beside the matters it serves. */
function namedIn({ to, lobbies, dates }: Names): readonly Named[] {
  const entity = to === null ? null : entityOfTo(to);
  const restores = lobbies?.restores ?? null;
  return [
    ...(entity === null ? [] : [{ kind: "entity", id: entity } as const]),
    ...(restores === null ? [] : [{ kind: "norm", id: restores } as const]),
    ...dates.flatMap(({ basis }) => namedBy(basis)),
  ];
}
/** Whether eyes see all that an option names, an event by the id it had as that was stated. A matter is asked of though it
 *  was taken off since; one that the plan never had is nobody's. */
function seesNames(rows: PlanRows, eyes: Eyes, names: Names, stated: Instant): boolean {
  const matters = names.serves.map((id) => rows.matter(id)).filter((matter) => matter !== null);
  return (
    matters.every((matter) => seesOrGone(eyes, (one) => one.seesMatter(matter))) &&
    namedIn(names).every((one) => seesOrGone(eyes, (of) => of.sawThen(one, rows, stated)))
  );
}
export const optionSeen: typeof C.optionSeen = (plans, ctx, plan, states, stated) => {
  const door = doorOf(State.of(plans), ctx, plan);
  return door !== null && seesNames(door.rows, door.eyes, states, stated);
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
/** The places at which whoever took a proposal up left it as it was, by which the words there are theirs: for eyes that see
 *  everything which the option named as it was adopted. To any other, one thing hidden or held no more, it would tell the
 *  words of somebody's act that they don't see whole. */
// canon:b386fv — One accepting act covers every kind of proposal, and the record keeps how it was taken up
function leftFor({ rows, eyes }: Door, act: string, left: readonly string[]): readonly string[] {
  const first = left.length === 0 ? undefined : rows.stated.get(act);
  if (first === undefined) return [];
  const { at } = rows.act(act);
  const matters = first.serves.map((id) => ({ kind: "matter", id }) as const);
  return [...matters, ...namedIn(first)].every((one) => eyes.sawThen(one, rows, at)) ? left : [];
}
// canon:b386fv — One accepting act covers every kind of proposal, and the record keeps how it was taken up
export const adoptedProposal: typeof C.adoptedProposal = (plans, ctx, id) => {
  const state = State.of(plans);
  const [row] = state.rows(sql`SELECT plan FROM ${OPTION} WHERE option = ${id}`);
  const door = doorOf(state, ctx, row?.plan);
  const option = door?.rows.option(id) ?? null;
  if (door === null || option === null || option.origin.from === "member") return null;
  const { rows, eyes } = door;
  const taken = { uptake: option.origin.uptake, left: leftFor(door, option.act, option.origin.left ?? []) };
  const words = heldAt(rows, { act: option.act, slot: PROPOSED });
  // An AI's text that a hold kept as the option's own words were expunged may hold what a member left of it: nobody is
  // told it any more.
  if (words === null || rows.texts.get(option.act)?.size === 1) return { gone: "expunged", ...taken };
  const proposed = JSON.parse(words) as C.OptionProposal;
  const seen =
    !eyes.tellsOfSource(option.act) &&
    seesNames(rows, eyes, proposed.states, option.origin.at ?? rows.act(option.act).at) &&
    proposed.from.every((one) => seesOrGone(eyes, (of) => seesGround(of, one)));
  return seen ? { proposed, gone: null, ...taken } : { gone: "withheld", ...taken };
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
