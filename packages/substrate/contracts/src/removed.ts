// What contracts tells of what it read in a letter whose file gave way since, or in a document that is gone: that something read there went from a
// version of the terms, from a bound of the period or from the joins of a contract, and the day. `kernel/passages` judges
// who is told and says it. Each passage keeps its document, and each row its instant, once the words are taken out, so
// the rows themselves are handed over; and of a period's bound that a member sets anew a row is kept that says what had
// stated it, since nothing then holds the reference to that clause.
import { canonicalJson, type Id, type Instant } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import { type NotedField, type ReadThen, type RemovedNote, removedNotes } from "@civicsmith/kernel-passages";
import { bundlesGaveWay, expungedAt, expungedSeen } from "@civicsmith/kernel-record";
import { sql, type Transaction } from "@civicsmith/kernel-store";
import type { CitedPassage, DocumentId, EntityId } from "@civicsmith/substrate-entities";
import type { Clause, ClauseRef, Period, PeriodBound, TermsVersion } from "../contract.ts";
import type { BoundName } from "./period.ts";
import { type ContractsState, runIn, text } from "./state.ts";
import { joinMade } from "./subcontracts.ts";
import { BOUND_REPLACED, EXPUNGED, SUBCONTRACT } from "./tables.ts";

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

type DatedClauses = Pick<TermsVersion, "version" | "clauses" | "at">;

/** The passage of the clause that states a bound, and when it was read; `null` where none is held at the reference. */
function clauseStating(versions: readonly DatedClauses[], ref: ClauseRef) {
  const version = versions.find((one) => one.version === ref.version);
  const clause = version?.clauses.find((one) => one.path === ref.path);
  return version === undefined || clause === undefined ? null : { passage: clause.passage, at: version.at };
}

/** Whether the call sees the document, or could as it went. */
const couldSee = (state: ContractsState, ctx: CallContext, document: DocumentId): boolean =>
  state.sees(ctx, document) || expungedSeen(state.record, ctx, document as Id<string>) !== null;

/** What the call is told went from a bound of the period that it isn't given. The clause that stated it last is judged, of
 *  those the call may see, or could: the one cited, and before it each that a period set anew replaced. Where that one went, with
 *  its file or itself, it is told; where a member set the period anew over it while it stood, nothing went that is missing now, and
 *  what went earlier had been filled again. */
// canon:tnxf4b — The removal of cited material is never silent
export function boundRemoved(
  state: ContractsState,
  ctx: CallContext,
  contract: EntityId,
  versions: readonly TermsVersion[],
  name: BoundName,
  ref: ClauseRef | null,
): readonly RemovedNote[] {
  if (bundlesGaveWay(state.record, ctx).size === 0) return [];
  const cited = ref === null ? null : clauseStating(versions, ref);
  if (cited !== null && couldSee(state, ctx, cited.passage.document))
    return told(state, ctx, contract, name, { holds: "one", rests: [readIn(cited.at, cited.passage)] });
  const last = state
    .rows(
      sql`SELECT document, read_at, went FROM ${BOUND_REPLACED} WHERE contract = ${contract} AND bound = ${name} ORDER BY seq DESC`,
    )
    .find((row) => couldSee(state, ctx, text(row.document) as DocumentId));
  if (last === undefined || Number(last.went) === 0) return [];
  const read = { readIn: [text(last.document) as Id<string>], seenBy: [], at: text(last.read_at) as Instant };
  return told(state, ctx, contract, name, { holds: "one", rests: [read] });
}

/** Keeps, of each stated bound of a period that is set anew, the document that stated it, when it was read and whether it
 *  had gone by then, with its file or itself, and no word of it. Who may see that document isn't known here, so `boundRemoved` judges
 *  by these what each call is told. */
// canon:tnxf4b — The removal of cited material is never silent
export function keepReplacedBounds(
  state: ContractsState,
  tx: Transaction,
  contract: EntityId,
  versionAt: (version: number) => DatedClauses,
  { start, end, longestExtension }: Period,
): void {
  const bounds: readonly (readonly [BoundName, PeriodBound])[] = [
    ["start", start],
    ["end", end],
    ["longest_extension", longestExtension],
  ];
  for (const [name, bound] of bounds) {
    if (bound.stated !== true) continue;
    const stating = clauseStating([versionAt(bound.cites.version)], bound.cites);
    if (stating === null) continue;
    const { passage, at } = stating;
    const isStanding = state.stands(passage, at) && expungedAt(state.record, passage.document as Id<string>) === null;
    runIn(
      tx,
      sql`INSERT INTO ${BOUND_REPLACED} (contract, bound, document, read_at, went) VALUES (${contract}, ${name}, ${passage.document}, ${at}, ${isStanding ? 0 : 1})`,
    );
  }
}

/** What the call is told went from the standing joins of a contract, at either end. */
// canon:tnxf4b — The removal of cited material is never silent
export function joinsRemoved(state: ContractsState, ctx: CallContext, contract: EntityId): readonly RemovedNote[] {
  const gaveWay = bundlesGaveWay(state.record, ctx);
  if (gaveWay.size === 0) return [];
  const joins = state.rows(
    sql`SELECT cites, made_at FROM ${SUBCONTRACT} WHERE (subcontract = ${contract} OR contract = ${contract}) AND withdrawn_by IS NULL AND json_extract(cites, '$.document') IN (SELECT value FROM json_each(${canonicalJson([...gaveWay])}))`,
  );
  const rests = joins.map((row) => readIn(joinMade(row), JSON.parse(text(row.cites)) as CitedPassage));
  return told(state, ctx, contract, "joins", { holds: "several", rests });
}
