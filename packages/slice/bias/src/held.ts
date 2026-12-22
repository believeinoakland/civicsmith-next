// The sets as held: a set's row under the call's sight, a revision's words, and the state each revision stands at.
import type { Instant } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import { type Actor, type Row, sql } from "@civicsmith/kernel-store";
import type {
  BiasSetId,
  Revision,
  RevisionNumber,
  RevisionState,
  SetContent,
  SetState,
  Statement,
} from "../contract.ts";
import { json, jsonOrNull, projectOf, setId, text, textOrNull } from "./shapes.ts";
import { type BiasState, sees } from "./state.ts";
import { REVISION, SET, STANDS, STATEMENT } from "./tables.ts";

/** A set's row. */
export type HeldSet = {
  readonly set: BiasSetId;
  readonly seq: number;
  readonly project: string | null;
  readonly state: SetState;
  readonly standing: RevisionNumber;
  readonly offered: RevisionNumber | null;
  readonly last: number;
  readonly given: number;
};

export const setOf = (row: Row): HeldSet => ({
  set: text(row.set_id) as BiasSetId,
  seq: Number(row.seq),
  project: projectOf(row.project),
  state: text(row.state) as SetState,
  standing: Number(row.standing) as RevisionNumber,
  offered: row.offered === null ? null : (Number(row.offered) as RevisionNumber),
  last: Number(row.last),
  given: Number(row.given),
});

/** A set by its id, whoever asks; `null` where none is held. */
export function anySet(state: BiasState, id: string): HeldSet | null {
  const row = state.row(sql`SELECT * FROM ${SET} WHERE set_id = ${id}`);
  return row === null ? null : setOf(row);
}

/** A set by an id from outside, or `null` where none is held or it was made for a project the call does not see. */
// canon:67za9c — A project the viewer may not see answers as a project with no lens
export function seenSet(state: BiasState, ctx: CallContext, id: unknown): HeldSet | null {
  const read = setId(id);
  const held = read === null ? null : anySet(state, read);
  return held !== null && sees(ctx, held.project) ? held : null;
}

/** A revision's words, or `null` where any of them is no longer held. */
// canon:jbv9ws — A pin whose text cannot be produced is undetermined, never "not in force"
export function wordsOf(state: BiasState, set: string, revision: number): SetContent | null {
  const row = state.row(sql`SELECT * FROM ${REVISION} WHERE set_id = ${set} AND revision = ${revision}`);
  if (row === null) return null;
  const statements = state
    .rows(sql`SELECT words FROM ${STATEMENT} WHERE set_id = ${set} AND revision = ${revision} ORDER BY place`)
    .map((one) => json<Statement>(one.words));
  if (statements.length !== Number(row.statements)) return null;
  return {
    title: text(row.title),
    opening: textOrNull(row.opening),
    statements,
    doesNotEnforce: textOrNull(row.does_not_enforce),
    source: jsonOrNull(row.source),
    drafted: json(row.drafted),
  };
}

/** Every statement a set ever held, each as the last revision that holds it has it. */
export const lastHeld = (state: BiasState, set: string): readonly Statement[] =>
  state
    .rows(sql`SELECT words, max(revision) FROM ${STATEMENT} WHERE set_id = ${set} GROUP BY json_extract(words, '$.id')`)
    .map((row) => json<Statement>(row.words));

export function standsAt(state: BiasState, set: string, revision: number): RevisionState | null {
  const row = state.row(sql`SELECT stands_at FROM ${STANDS} WHERE set_id = ${set} AND revision = ${revision}`);
  return row === null ? null : (text(row.stands_at) as RevisionState);
}

/** A revision as read, or `null` where the set has none of that number. */
export function revisionOf(state: BiasState, set: string, revision: number): Revision | null {
  const stands = standsAt(state, set, revision);
  const row = state.row(sql`SELECT author, made_at FROM ${REVISION} WHERE set_id = ${set} AND revision = ${revision}`);
  if (row === null || stands === null) return null;
  return {
    revision: revision as RevisionNumber,
    standsAt: stands,
    by: text(row.author) as Actor,
    at: text(row.made_at) as Instant,
  };
}
