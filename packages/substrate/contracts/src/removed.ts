// What contracts tells of what it read in a letter whose file gave way since: that something read there went from a
// version of the terms, from a bound of the period or from the joins of a contract, and the day. `kernel/passages` judges
// who is told and says it. Each passage keeps its document, and each row its instant, once the words are taken out, so
// the rows themselves are handed over; and a mark is left only of a period's bound that a member sets anew, since nothing
// then holds the clause that stated it.
import type { Id, Instant } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import {
  keepRemovedNote,
  type NotedField,
  type ReadThen,
  type RemovedNote,
  removedNotes,
} from "@civicsmith/kernel-passages";
import { sql, type Transaction } from "@civicsmith/kernel-store";
import type { CitedPassage, EntityId } from "@civicsmith/substrate-entities";
import type { Clause, ClauseRef, Period, TermsVersion } from "../contract.ts";
import type { BoundName } from "./period.ts";
import { type ContractsState, text } from "./state.ts";
import { joinMade } from "./subcontracts.ts";
import { EXPUNGED, SUBCONTRACT } from "./tables.ts";

/** What the call is told went from a field of a contract, which is no person and no organisation. */
const told = (
  { store, record }: ContractsState,
  ctx: CallContext,
  of: string,
  field: string,
  what: Omit<NotedField, "about">,
): readonly RemovedNote[] =>
  removedNotes({ store, record, tables: EXPUNGED }, ctx, { of: of as Id<string>, field }, { ...what, about: "other" });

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

/** The clause that states a bound, as read then: nothing where none is held at the reference. */
function boundRead(versions: readonly Pick<TermsVersion, "version" | "clauses" | "at">[], ref: ClauseRef): ReadThen[] {
  const version = versions.find((one) => one.version === ref.version);
  const clause = version?.clauses.find((one) => one.path === ref.path);
  return version === undefined || clause === undefined ? [] : [readIn(version.at, clause.passage)];
}

/** What the call is told went from a bound of the period: the clause it cites, and any that stated it before and went
 *  before the period was set anew. */
// canon:tnxf4b — The removal of cited material is never silent
export function boundRemoved(
  state: ContractsState,
  ctx: CallContext,
  contract: EntityId,
  versions: readonly TermsVersion[],
  name: BoundName,
  ref: ClauseRef | null,
): readonly RemovedNote[] {
  return told(state, ctx, contract, name, { holds: "one", rests: ref === null ? [] : boundRead(versions, ref) });
}

/** Marks what went from each bound of a period that is set anew, so that it is told until a later reading states the
 *  bound, whoever sets the period and whatever they leave not stated. */
// canon:tnxf4b — The removal of cited material is never silent
export function keepBoundNotes(
  { store, record }: ContractsState,
  tx: Transaction,
  contract: EntityId,
  versionAt: (version: number) => Pick<TermsVersion, "version" | "clauses" | "at">,
  { start, end, longestExtension }: Period,
): void {
  for (const [name, bound] of [
    ["start", start],
    ["end", end],
    ["longest_extension", longestExtension],
  ] as const) {
    if (bound.stated !== true) continue;
    const rests = boundRead([versionAt(bound.cites.version)], bound.cites);
    keepRemovedNote(tx, { store, record, tables: EXPUNGED }, { of: contract as Id<string>, field: name }, rests);
  }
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
