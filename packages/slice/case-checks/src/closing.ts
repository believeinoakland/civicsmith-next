// What follows once a case is published: its acknowledgments end in the commit that closes it, and the package that
// keeps outcomes is told, after that commit and again until it was, which of them the edition states.

import type { Id } from "@civicsmith/kernel-grammar";
import { joinTransaction, sql } from "@civicsmith/kernel-store";
import type * as C from "../contract.ts";
import { pinsOf } from "./pins.ts";
import { runIn, State } from "./state.ts";
import { ACKNOWLEDGED, CLOSED, OUTCOME_OWED } from "./tables.ts";
import { limitOf } from "./values.ts";

/** The most entries one page of a feed here holds. */
export const FEED_PAGE_MAX = 500;

// canon:rmtktn — The consequences of a change are written before the record of the change
export const caseWasPublished: typeof C.caseWasPublished = (checking, open, draft, as, kept) => {
  const state = State.of(checking);
  const { project } = draft;
  const pins = pinsOf(kept);
  // Closed without them, an outcome the edition states would wait for ever.
  if (pins === null) throw new TypeError("case-checks: what the published case rested on can't be read");
  const tx = joinTransaction(open, state.store(project));
  const closed = runIn(
    tx,
    sql`INSERT INTO ${CLOSED} (project, case_id, edition, draft, at) VALUES (${project}, ${as.case}, ${as.edition}, ${draft.draft}, ${state.instant()}) ON CONFLICT DO NOTHING RETURNING draft`,
  );
  if (closed.length === 0) return;
  for (const carried of pins.carried)
    runIn(
      tx,
      sql`INSERT INTO ${OUTCOME_OWED} (project, case_id, edition, carried) VALUES (${project}, ${as.case}, ${as.edition}, ${carried}) ON CONFLICT DO NOTHING`,
    );
};

/** Each edition's outcomes at once. What the slot throws at is owed still, and stops none of the others. */
// canon:p5p0rd — Every part of the system that runs unattended assumes it can be stopped at any instant
export const tellOutcomes: typeof C.tellOutcomes = (checking, project) => {
  const state = State.of(checking);
  const owed = new Map<string, { readonly as: Parameters<typeof C.caseWasPublished>[3]; readonly carried: string[] }>();
  for (const row of state.rows(
    project,
    sql`SELECT case_id, edition, carried FROM ${OUTCOME_OWED} WHERE project = ${project} ORDER BY case_id, edition, carried`,
  )) {
    const as = { case: String(row.case_id) as Id<"CASE">, edition: Number(row.edition) };
    const key = `${as.case} ${as.edition}`;
    const one = owed.get(key) ?? { as, carried: [] };
    owed.set(key, one);
    one.carried.push(String(row.carried));
  }
  let isAllTold = true;
  for (const { as, carried } of owed.values()) {
    try {
      if (state.determinations === null) throw new TypeError("nobody keeps outcomes");
      state.determinations.published(project, carried, as);
    } catch {
      isAllTold = false;
      continue;
    }
    state.transact(null, project, (tx) => {
      runIn(
        tx,
        sql`DELETE FROM ${OUTCOME_OWED} WHERE project = ${project} AND case_id = ${as.case} AND edition = ${as.edition}`,
      );
      return { ok: true, value: true } as const;
    });
  }
  return isAllTold;
};

export const acknowledgedAfter: typeof C.acknowledgedAfter = (checking, project, after, limit) => {
  const state = State.of(checking);
  const worked = state
    .rows(
      project,
      sql`SELECT act, draft, at FROM ${ACKNOWLEDGED} WHERE project = ${project} AND act > ${after ?? 0} ORDER BY act LIMIT ${limitOf(limit, FEED_PAGE_MAX)}`,
    )
    .map(({ act, draft, at }) => ({ position: Number(act), draft: String(draft), at: String(at) }));
  return { worked, next: worked.at(-1)?.position ?? after } as unknown as ReturnType<typeof C.acknowledgedAfter>;
};
