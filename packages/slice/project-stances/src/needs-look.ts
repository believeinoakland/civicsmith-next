// Since when a stance may need a second look: the one table that says where the item and the consumer look. Whether a
// cause stands is `lookAgainAt`'s to say, for each reader.
import type { Id, Instant } from "@civicsmith/kernel-grammar";
import { sql, type Transaction } from "@civicsmith/kernel-store";
import { heldIn, type StanceHeld } from "./documents.ts";
import { runIn, type State } from "./state.ts";
import { ACT, NEEDS_LOOK } from "./tables.ts";

/** Has a stance looked at again by the consumer, whatever it found there before. */
export const ask = (tx: Transaction, project: Id<string>, { bundle, question }: StanceHeld, since: Instant): void =>
  void runIn(
    tx,
    sql`INSERT INTO ${NEEDS_LOOK} (bundle, project, question, since, asked, checked) VALUES (${bundle}, ${project}, ${question}, ${since}, 1, 0) ON CONFLICT (bundle) DO UPDATE SET asked = asked + 1`,
  );

export type Asked = StanceHeld & { readonly project: Id<string>; readonly since: Instant; readonly asked: number };
/** The stances of a project that something moved under since the consumer looked. */
export const askedOf = (state: State, project: Id<string>): readonly Asked[] =>
  state
    .rows(project, sql`SELECT * FROM ${NEEDS_LOOK} WHERE project = ${project} AND checked < asked ORDER BY since`)
    .map((row) => ({ ...heldIn(row), project, since: String(row.since) as Instant, asked: Number(row.asked) }));
/** Keeps what the consumer found, for all that had moved as it began: what moved since then has it look again. */
export const found = (tx: Transaction, { bundle, asked }: Asked, stands: boolean): void =>
  void runIn(
    tx,
    stands
      ? sql`UPDATE ${NEEDS_LOOK} SET checked = ${asked} WHERE bundle = ${bundle}`
      : sql`DELETE FROM ${NEEDS_LOOK} WHERE bundle = ${bundle} AND asked = ${asked}`,
  );

/** Every stance of a project on which a cause may stand, with its place in the order drawn. */
export const toLookAt = (state: State, project: Id<string>): readonly (StanceHeld & { readonly n: number })[] =>
  state
    .rows(
      project,
      sql`SELECT n.bundle, n.question, min(a.n) AS n FROM ${NEEDS_LOOK} n JOIN ${ACT} a ON a.bundle = n.bundle WHERE n.project = ${project} GROUP BY n.bundle, n.question ORDER BY min(a.n)`,
    )
    .map((row) => ({ ...heldIn(row), n: Number(row.n) }));
