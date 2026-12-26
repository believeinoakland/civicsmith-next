// What contracts tells of what it read in a letter whose file gave way since: that something read there went from a
// version of the terms, from a bound of the period or from the joins of a contract, and the day. `kernel/passages` judges
// who is told and says it. Each passage keeps its document, and each row its instant, once the words are taken out, so
// the rows themselves are handed over and nothing marks what went.
import type { Id, Instant } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import { type NotedField, type ReadThen, type RemovedNote, removedNotes } from "@civicsmith/kernel-passages";
import { sql } from "@civicsmith/kernel-store";
import type { CitedPassage, EntityId } from "@civicsmith/substrate-entities";
import type { Clause, ClauseRef, TermsVersion } from "../contract.ts";
import { type ContractsState, text } from "./state.ts";
import { joinMade } from "./subcontracts.ts";
import { EXPUNGED, SUBCONTRACT } from "./tables.ts";

const told = (
  { store, record }: ContractsState,
  ctx: CallContext,
  of: string,
  field: string,
  what: NotedField,
): readonly RemovedNote[] =>
  removedNotes({ store, record, tables: EXPUNGED }, ctx, { of: of as Id<string>, field }, what);

/** A passage as read then, seen only with the others given. */
const readIn = (at: Instant, { document }: CitedPassage, ...withThem: readonly CitedPassage[]): ReadThen => ({
  readIn: [document as Id<string>],
  seenBy: withThem.map((one) => one.document as Id<string>),
  at,
});

/** What a clause rests on: its passage, and each thing it requires, which is seen with the clause alone. */
const clauseRead = ({ passage, requires }: Clause, at: Instant): readonly ReadThen[] => [
  readIn(at, passage),
  ...requires.map(({ quoted }) => readIn(at, quoted, passage)),
];

/** What the call is told went from a version of a contract's terms as it is held: from its text, its clauses or what they
 *  require. */
// canon:tnxf4b — The removal of cited material is never silent
export const versionRemoved = (
  state: ContractsState,
  ctx: CallContext,
  contract: EntityId,
  { version, text: held, clauses, at }: Pick<TermsVersion, "version" | "text" | "clauses" | "at">,
): readonly RemovedNote[] =>
  told(state, ctx, `${contract}:${version}`, "terms", {
    holds: "several",
    rests: [...held.map((one) => readIn(at, one)), ...clauses.flatMap((clause) => clauseRead(clause, at))],
  });

/** What the call is told went from the clause at a reference, or from what it requires: nothing where none was held. */
// canon:tnxf4b — The removal of cited material is never silent
export const clauseRemoved = (
  state: ContractsState,
  ctx: CallContext,
  contract: EntityId,
  version: number,
  clause: Clause,
  at: Instant,
): readonly RemovedNote[] =>
  told(state, ctx, `${contract}:${version}`, "clause", { holds: "several", rests: clauseRead(clause, at) });

/** What the call is told went where a bound of the period is withheld: the clause that states it. */
// canon:tnxf4b — The removal of cited material is never silent
export function boundRemoved(
  state: ContractsState,
  ctx: CallContext,
  contract: EntityId,
  versions: readonly TermsVersion[],
  { version, path }: ClauseRef,
): readonly RemovedNote[] {
  const at = versions.find((one) => one.version === version);
  const clause = at?.clauses.find((one) => one.path === path);
  if (at === undefined || clause === undefined) return [];
  return told(state, ctx, contract, "bound", { holds: "one", rests: [readIn(at.at, clause.passage)] });
}

/** What the call is told went from the standing joins of a contract, at either end. */
// canon:tnxf4b — The removal of cited material is never silent
export function joinsRemoved(state: ContractsState, ctx: CallContext, contract: EntityId): readonly RemovedNote[] {
  const joins = state.rows(
    sql`SELECT cites, made_at FROM ${SUBCONTRACT} WHERE (subcontract = ${contract} OR contract = ${contract}) AND withdrawn_by IS NULL`,
  );
  const rests = joins.map((row) => readIn(joinMade(row), JSON.parse(text(row.cites)) as CitedPassage));
  return told(state, ctx, contract, "joins", { holds: "several", rests });
}
