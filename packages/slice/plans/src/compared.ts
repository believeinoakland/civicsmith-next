// What the consumer compares of an option and of a phase after a reply, as the whole record has it: digests, and never a
// day. A day may be read from what is expunged elsewhere, so each is made under the secret of the team's copy, and nobody
// can tell by one what stood there. Each is written with the option or the layout, in the same commit, so that what changed before the first reply is found too.
import { sha256 } from "@civicsmith/kernel-grammar";
import { sql, type Transaction } from "@civicsmith/kernel-store";
import type * as C from "../contract.ts";
import type { PhaseStood } from "./answers.ts";
import { groundOf, infractionOf, liveOf } from "./matters.ts";
import { dateNow } from "./option-dates.ts";
import { serving } from "./option-shown.ts";
import { standing, type Waited } from "./phases.ts";
import { type DateHeld, type OptionHeld, phaseNamed, type ScenarioHeld } from "./rows.ts";
import { type Door, wholeDoor } from "./sight.ts";
import { runIn, type State } from "./state.ts";
import { BASELINE } from "./tables.ts";
import { matterKey } from "./values.ts";

/** What is compared of an option, each under its own row: when its dates are due; how its matters stand; and how well
 *  each is borne out, which must be waited for and so stands apart. */
export type ComparedOfOption = "dates" | "matters" | "support";
/** Each part of what is compared, a date by its key or a matter by its id, with its digest, by which it is told which of
 *  them changed. */
export type Parts = Readonly<Record<string, string>>;
// canon:qx9bnd — An expunging leaves no fingerprint of the content that somebody outside the team's copy could test
const digest = (state: State, of: unknown): string => sha256(`${state.secret()}\n${JSON.stringify(of)}`);
/** The parts that are not as they were, those gone and those come among them. */
export const changedOf = (was: Parts, is: Parts): readonly string[] =>
  [...new Set([...Object.keys(was), ...Object.keys(is)])].filter((part) => was[part] !== is[part]);

/** The days a date may fall on, or why it can't be told. */
function daysCompared(door: Door, option: OptionHeld, date: DateHeld): unknown {
  const { due } = dateNow(door, option, date);
  if (due === null) return null;
  if ("nothingOwed" in due) return due.nothingOwed;
  if (!("due" in due)) return "undetermined" in due ? due.code : due.refused;
  return "candidates" in due.due ? due.due.candidates : [due.due];
}
/** Each date, by its key. */
export const datesCompared = (door: Door, option: OptionHeld): Parts =>
  Object.fromEntries(
    option.states.dates.map((date) => [date.date, digest(door.rows.state, daysCompared(door, option, date))]),
  );
/** Each matter it serves: which it is, whether it is one to plan for, how its norm reads now and on which part, and
 *  whether it may be an infraction. */
export const mattersCompared = (door: Door, { states }: OptionHeld): Parts =>
  Object.fromEntries(
    serving(door, states.serves).seen.map((matter) => {
      const { about } = matter;
      const read = "question" in about ? null : door.eyes.outcome(about);
      const part = read !== null && "part" in read.shows ? (read.shows.part?.key ?? null) : null;
      const reads = [read?.reads ?? null, part];
      return [
        matter.matter,
        digest(door.rows.state, [matterKey(about), liveOf(door, matter), reads, infractionOf(door, matter)]),
      ];
    }),
  );

/** The support of each matter of a plan. */
export type Supports = ReadonlyMap<string, C.MatterSupport>;
/** The support of every matter of a plan as the whole record has it, worked out before a transaction. */
export async function supportsOf(state: State, plan: string): Promise<Supports> {
  const door = wholeDoor(state, plan);
  if (door === null) return new Map();
  const seen = door.rows.matters.filter((matter) => door.eyes.seesMatter(matter));
  return new Map(
    await Promise.all(seen.map(async (one) => [one.matter, (await groundOf(door, one)).support] as const)),
  );
}
/** How well each matter it serves is borne out, or `null` where one of them isn't among those worked out. */
export function supportCompared(door: Door, { states }: OptionHeld, supports: Supports): Parts | null {
  const its = serving(door, states.serves).seen.map(({ matter }) => [matter, supports.get(matter)] as const);
  return its.some(([, support]) => support === undefined)
    ? null
    : Object.fromEntries(its.map(([matter, support]) => [matter, digest(door.rows.state, support)]));
}
/** All that is compared of an option, `null` for what was not worked out. */
export const comparedOf = (
  door: Door,
  option: OptionHeld,
  supports: Supports,
): Readonly<Record<ComparedOfOption, Parts | null>> => ({
  dates: datesCompared(door, option),
  matters: mattersCompared(door, option),
  support: supportCompared(door, option, supports),
});

/** Keeps what was compared of an option or a phase, or that it was not worked out yet. */
export function keepCompared(
  tx: Transaction,
  plan: string,
  compares: string,
  which: string,
  is: Parts | string | null,
): void {
  runIn(tx, sql`DELETE FROM ${BASELINE} WHERE plan = ${plan} AND compares = ${compares} AND which = ${which}`);
  if (is !== null)
    runIn(
      tx,
      sql`INSERT INTO ${BASELINE} (plan, compares, which, digest) VALUES (${plan}, ${compares}, ${which}, ${JSON.stringify(is)})`,
    );
}
/** What was last compared of an option or a phase, or `null` where it was not worked out yet. */
export function keptOf<T extends Parts | string>(
  state: State,
  plan: string,
  compares: string,
  which: string,
): T | null {
  const [row] = state.rows(
    sql`SELECT digest FROM ${BASELINE} WHERE plan = ${plan} AND compares = ${compares} AND which = ${which}`,
  );
  return row === undefined ? null : (JSON.parse(String(row.digest)) as T);
}
/** Keeps how an option stands as it is written. Its support is left out where nobody could wait for it: an
 *  option without that row is work for the consumer, which notes it at once and marks nothing. */
export function noteOption(tx: Transaction, state: State, plan: string, option: string, supports: Supports): void {
  const door = wholeDoor(state, plan);
  const held = door?.rows.option(option) ?? null;
  if (door === null || held === null) throw new TypeError("plans: an option just written is not held");
  for (const [compares, is] of Object.entries(comparedOf(door, held, supports)))
    keepCompared(tx, plan, compares, option, is);
}

/** What is compared of a phase, under its own name (`phaseNamed`): whether it has started, and never since when. */
export const COMPARED_OF_PHASE = "started";
export const startCompared = (state: State, { started }: Pick<PhaseStood, "started">): string => digest(state, started);
/** Keeps how each phase of a scenario stands as it is laid out, by what was waited for before. */
export function noteScenario(tx: Transaction, state: State, plan: string, scenario: string, waited: Waited): void {
  const door = wholeDoor(state, plan);
  const held = door?.rows.scenario(scenario) ?? null;
  if (door === null || held === null) throw new TypeError("plans: a scenario just laid out is not held");
  for (const stood of standing(door, held, waited))
    keepCompared(tx, plan, COMPARED_OF_PHASE, phaseNamed(scenario, stood.phase.key), startCompared(state, stood));
}
/** Keeps nothing more of the phases that a scenario had. */
export function forgetScenario(tx: Transaction, plan: string, { scenario, phases }: ScenarioHeld): void {
  for (const { key } of phases) keepCompared(tx, plan, COMPARED_OF_PHASE, phaseNamed(scenario, key), null);
}
