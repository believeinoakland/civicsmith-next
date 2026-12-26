// What the consumer compares of an option after a reply, as the whole record has it: digests, and never a day. Each is
// written with the option, in the same commit, so that what changed before the first reply is found too.
import { sha256 } from "@civicsmith/kernel-grammar";
import { sql, type Transaction } from "@civicsmith/kernel-store";
import type * as C from "../contract.ts";
import { groundOf, infractionOf, liveOf } from "./matters.ts";
import { dateNow } from "./option-dates.ts";
import { serving } from "./option-shown.ts";
import type { OptionHeld } from "./rows.ts";
import { type Door, wholeDoor } from "./sight.ts";
import { runIn, type State } from "./state.ts";
import { BASELINE } from "./tables.ts";
import { matterKey } from "./values.ts";

/** What is compared of an option, each under its own row: when its dates are due; how its matters stand; and how well
 *  each is borne out, which must be waited for and so stands apart. */
export type ComparedOfOption = "dates" | "matters" | "support";
const digest = (of: unknown): string => sha256(JSON.stringify(of));

/** Each date by its key, with the days it may fall on or why it can't be told. */
export const datesCompared = (door: Door, option: OptionHeld): string =>
  digest(
    option.states.dates.map((date) => {
      const { due } = dateNow(door, option, date);
      if (due === null) return [date.date, null];
      if ("nothingOwed" in due) return [date.date, due.nothingOwed];
      if (!("due" in due)) return [date.date, "undetermined" in due ? due.code : due.refused];
      return [date.date, "candidates" in due.due ? due.due.candidates : [due.due]];
    }),
  );
/** Each matter it serves: which it is, whether it is one to plan for, what its determination says now, and whether it may
 *  be an infraction. */
export const mattersCompared = (door: Door, { states }: OptionHeld): string =>
  digest(
    serving(door, states.serves).seen.map((matter) => {
      const { about } = matter;
      const outcome = "question" in about ? null : (door.eyes.outcome(about)?.outcome ?? null);
      return [matter.matter, matterKey(about), liveOf(door, matter), outcome, infractionOf(door, matter)];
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
export function supportCompared(door: Door, { states }: OptionHeld, supports: Supports): string | null {
  const its = serving(door, states.serves).seen.map(({ matter }) => [matter, supports.get(matter) ?? null] as const);
  return its.some(([, support]) => support === null) ? null : digest(its);
}

/** Keeps what was compared of an option or a phase, or that it was not worked out yet. */
export function keepCompared(tx: Transaction, plan: string, compares: string, which: string, is: string | null): void {
  runIn(tx, sql`DELETE FROM ${BASELINE} WHERE plan = ${plan} AND compares = ${compares} AND which = ${which}`);
  if (is !== null)
    runIn(
      tx,
      sql`INSERT INTO ${BASELINE} (plan, compares, which, digest) VALUES (${plan}, ${compares}, ${which}, ${is})`,
    );
}
/** Keeps how an option stands as it is written. Its support is left out where nobody could wait for it: an
 *  option without that row is work for the consumer, which notes it at once and marks nothing. */
export function noteOption(tx: Transaction, state: State, plan: string, option: string, supports: Supports): void {
  const door = wholeDoor(state, plan);
  const held = door?.rows.option(option) ?? null;
  if (door === null || held === null) throw new TypeError("plans: an option just written is not held");
  const kept: Readonly<Record<ComparedOfOption, string | null>> = {
    dates: datesCompared(door, held),
    matters: mattersCompared(door, held),
    support: supportCompared(door, held, supports),
  };
  for (const [compares, is] of Object.entries(kept)) keepCompared(tx, plan, compares, option, is);
}
