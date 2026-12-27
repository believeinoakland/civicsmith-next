// The contract's own record as its bundle holds it: `bundle.md`, the record's document; `contract.json`, the contract
// entity, its kind, its instrument and its period; and one `terms/<n>.json` per version of its terms, with that
// version's text, the document amending it and its clauses. Who held a version and when is read from contracts' own
// table, which takes them from the write the record stamped. Every write goes through `kernel/record`'s one write path,
// in the caller's transaction.
import type { InstrumentKey } from "@civicsmith/found-passages";
import type { Grade } from "@civicsmith/kernel-dimension";
import { canonicalJson, type Id, type Instant, type JsonValue, writeDocument } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import {
  bundleHistory,
  type GivenFile,
  type Promoted,
  promote,
  type Revision,
  readBundle,
  readFile,
  readOwnFile,
} from "@civicsmith/kernel-record";
import { type Actor, append, sql, type Transaction } from "@civicsmith/kernel-store";
import type { DocumentId, EntityId } from "@civicsmith/substrate-entities";
import type {
  Clause,
  ContractInstrument,
  ContractKind,
  ContractRecord,
  Period,
  TermsVersion,
  VersionNumber,
} from "../contract.ts";
import { CONTRACT_TYPE, HELD_STATE, PACKAGE_NAME } from "./declare.ts";
import { must } from "./outcome.ts";
import { type ContractsState, runIn, text } from "./state.ts";
import { CONTRACT, VERSION } from "./tables.ts";

/** The path of the record's own file. */
export const RECORD_PATH = "contract.json";
/** The path of a version's file. */
export const termsPath = (version: number): string => `terms/${version}.json`;

/** What `contract.json` holds. */
export type HeldRecord = {
  readonly contract: EntityId;
  readonly kind: ContractKind;
  readonly instrument: ContractInstrument | null;
  readonly period: Period;
};

/** A clause as its version's file holds it, with who held it; a clause held before files said so names no one. */
export type HeldClause = Clause & { readonly by?: Actor };

/** What a version's file holds; who held it and when are the version table's. */
export type HeldVersion = {
  readonly version: VersionNumber;
  readonly text: TermsVersion["text"];
  readonly amendedBy: DocumentId | null;
  readonly clauses: readonly HeldClause[];
};

/** A contract's index row: the bundle that holds its record, its kind and its instrument; how many versions it holds is
 *  `versionCount`'s. */
export type Indexed = {
  readonly bundle: Id<string>;
  readonly kind: ContractKind;
  readonly instrument: ContractInstrument | null;
};

/** The index's two columns for an instrument: its key, and whether it is the instrument whose key reads unpublished
 *  at source. */
// canon:dfzs9q — A contract whose body publishes no number is held from its captured text
const columnsOf = (instrument: ContractInstrument | null) => ({
  key: typeof instrument === "string" ? instrument : null,
  unpublished: instrument !== null && typeof instrument !== "string" ? 1 : 0,
});

/** The contract's index row, read through the transaction when one is open; `null` while it has no record. */
export function indexed(state: ContractsState, contract: EntityId, tx: Transaction | null = null): Indexed | null {
  const statement = sql`SELECT bundle, kind, instrument, unpublished FROM ${CONTRACT} WHERE entity = ${contract}`;
  const [row] = tx === null ? state.rows(statement) : runIn(tx, statement);
  if (row === undefined) return null;
  const instrument: ContractInstrument | null =
    row.instrument !== null
      ? (text(row.instrument) as InstrumentKey)
      : Number(row.unpublished) === 1
        ? { key: "unpublished_at_source", contract }
        : null;
  return { bundle: text(row.bundle) as Id<string>, kind: text(row.kind) as ContractKind, instrument };
}

/** The record's document: the core fields, the ones the record writes left for it to write. */
function documentOf(contract: EntityId): string {
  return writeDocument(
    {
      id: "CTR-2026-0000",
      object_type: CONTRACT_TYPE,
      schema: `${CONTRACT_TYPE}@1`,
      title: contract,
      current_state: HELD_STATE,
      prior_state: null,
      created: "2026-01-01T00:00:00Z",
      last_updated: "2026-01-01T00:00:00Z",
      produced_by: PACKAGE_NAME,
      group: null,
      references: [],
      state_history: [],
      annotations_open: 0,
      reeval_pending: false,
      visuals: [],
    } as Parameters<typeof writeDocument>[0],
    "",
  );
}

export const inline = (path: string, value: unknown): GivenFile => ({
  held: "inline",
  path,
  text: canonicalJson(value as JsonValue),
  sha256: null,
});

/** A write the record lands; any other answer is a defect here, since every write is judged before it is made and the
 *  base is read in the same transaction. */
function landed(outcome: ReturnType<typeof promote>): Promoted {
  if (!outcome.ok) throw new TypeError(`contracts: the record refused a write (${outcome.code})`);
  if (outcome.value.landed !== "promoted") throw new TypeError("contracts: a write over the live version diverged");
  return outcome.value;
}

/** Creates the contract's bundle holding its record, and indexes it, with why the member recorded it. */
// canon:zhr87p — A contract's own record is one per contract entity, keyed by that entity, with its kind
// canon:rv8nb9 — A contract is identified by its entity, and its record has no identity of its own
export function createRecord(
  state: ContractsState,
  tx: Transaction,
  ctx: CallContext,
  held: HeldRecord,
  reason: string,
): Promoted {
  const made = landed(
    promote(state.record, tx, ctx, {
      target: { create: CONTRACT_TYPE, year: state.year(), slug: null },
      writer: { writer: "authored" },
      files: [
        { held: "inline", path: "bundle.md", text: documentOf(held.contract), sha256: null },
        inline(RECORD_PATH, held),
      ],
      resolves: [],
    }),
  );
  const { key, unpublished } = columnsOf(held.instrument);
  runIn(
    tx,
    sql`INSERT INTO ${CONTRACT} (entity, bundle, kind, instrument, unpublished, reason) VALUES (${held.contract}, ${made.bundle}, ${held.kind}, ${key}, ${unpublished}, ${reason})`,
  );
  return made;
}

/** The live document, which a revision writes again as it is: the record keeps it current. */
export function documentText(state: ContractsState, ctx: CallContext, bundle: Id<string>): string {
  const file = readFile(state.record, ctx, bundle, "bundle.md");
  if (!file.ok) throw new TypeError(`contracts: a contract's document is not readable (${file.code})`);
  return file.value.text;
}

/** Revises the contract's bundle with the record and the versions given, the files it does not name carried forward,
 *  and keeps the index in step. */
export function reviseRecord(
  state: ContractsState,
  tx: Transaction,
  ctx: CallContext,
  bundle: Id<string>,
  held: HeldRecord,
  versions: readonly HeldVersion[],
): Promoted {
  const live = readBundle(state.record, ctx, bundle);
  if (!live.ok) throw new TypeError(`contracts: a contract's bundle is not readable (${live.code})`);
  const made = landed(
    promote(state.record, tx, ctx, {
      target: { bundle, base: live.value.version },
      writer: { writer: "authored" },
      files: [
        { held: "inline", path: "bundle.md", text: documentText(state, ctx, bundle), sha256: null },
        inline(RECORD_PATH, held),
        ...versions.map((one) => inline(termsPath(one.version), one)),
      ],
      resolves: [],
    }),
  );
  const { key, unpublished } = columnsOf(held.instrument);
  runIn(
    tx,
    sql`UPDATE ${CONTRACT} SET kind = ${held.kind}, instrument = ${key}, unpublished = ${unpublished} WHERE entity = ${held.contract}`,
  );
  return made;
}

/** Records who held a new version and when: as the record stamped the write, but never before the present file of a
 *  document that the version was read in took its place (`readAt`). */
export function dateVersion(
  state: ContractsState,
  tx: Transaction,
  ctx: CallContext,
  { contract, version, made, readIn }: DatedVersion,
) {
  const read = state.readAt(...readIn);
  const at = Date.parse(read) > Date.parse(made.at) ? read : made.at;
  must(append(tx, VERSION, { entity: contract, version, author: ctx.caller, made_at: at }), "a version's row");
}
type DatedVersion = {
  readonly contract: EntityId;
  readonly version: number;
  readonly made: Promoted;
  readonly readIn: readonly string[];
};

// A file read whole, whatever it names: a revision carries it forward, and each read leaves out what the call may not
// see of what it names before it answers.
function fileOf(state: ContractsState, ctx: CallContext, bundle: Id<string>, path: string): unknown {
  const file = readOwnFile(state.record, ctx, bundle, path);
  if (!file.ok) throw new TypeError(`contracts: a contract's file is not readable (${file.code})`);
  return JSON.parse(file.value.text);
}

/** The record's own file. */
export function heldRecord(state: ContractsState, ctx: CallContext, bundle: Id<string>): HeldRecord {
  return fileOf(state, ctx, bundle, RECORD_PATH) as HeldRecord;
}

/** How many versions of its terms the contract holds. */
export function versionCount(state: ContractsState, contract: EntityId, tx: Transaction | null = null): number {
  const statement = sql`SELECT count(*) AS n FROM ${VERSION} WHERE entity = ${contract}`;
  const [row] = tx === null ? state.rows(statement) : runIn(tx, statement);
  return Number(row?.n ?? 0);
}

/** When a version was held, which is when what its file says was read: its clauses lie within its text; or `null` where
 *  none of that number is held. */
export function versionMade(
  state: ContractsState,
  contract: EntityId,
  version: number,
  tx: Transaction | null = null,
): Instant | null {
  const statement = sql`SELECT made_at FROM ${VERSION} WHERE entity = ${contract} AND version = ${version}`;
  const [row] = tx === null ? state.rows(statement) : runIn(tx, statement);
  return row === undefined ? null : (text(row.made_at) as Instant);
}

/** A held clause as it is answered, without who held it. */
export const clauseOf = ({ by: _by, ...clause }: HeldClause): Clause => clause;

/** One version's file. */
export function heldVersion(state: ContractsState, ctx: CallContext, bundle: Id<string>, version: number): HeldVersion {
  return fileOf(state, ctx, bundle, termsPath(version)) as HeldVersion;
}

/** How many revisions one read of a bundle's history takes. */
const REVISIONS = 200;

/** Each clause of a version with who held it. A clause that names no one was held by the author of the revision that
 *  added it: a version's file is written once with no clause, then again for each clause, in their order. Once
 *  any of the bundle's history is expunged that can no longer be told, and such a clause is left out. */
export function clausesHeld(
  state: ContractsState,
  ctx: CallContext,
  bundle: Id<string>,
  version: number,
): readonly { readonly clause: HeldClause; readonly by: Actor }[] {
  const { clauses } = heldVersion(state, ctx, bundle, version);
  const authors = clauses.every((one) => one.by !== undefined) ? [] : writersOf(state, ctx, bundle, termsPath(version));
  return clauses.flatMap((clause, at) => {
    const by = clause.by ?? authors[at + 1];
    return by === undefined ? [] : [{ clause, by }];
  });
}

/** Who wrote each new text of a file, oldest first; none where any of the bundle's history was expunged, since the
 *  count would then name the wrong author. */
function writersOf(state: ContractsState, ctx: CallContext, bundle: Id<string>, path: string): readonly Actor[] {
  const revisions: Revision[] = [];
  for (let after = 0; ; ) {
    const page = bundleHistory(state.record, ctx, bundle, after, REVISIONS);
    if (!page.ok || page.value.expunged.length > 0) return [];
    if (page.value.revisions.length === 0) break;
    revisions.push(...page.value.revisions);
    after = page.value.next;
  }
  const writers: Actor[] = [];
  let last: string | undefined;
  for (const revision of revisions.reverse()) {
    const text = revision.files.find((one) => one.path === path)?.sha256;
    if (text !== undefined && text !== last) writers.push(revision.by);
    last = text;
  }
  return writers;
}

/** What a contract's record earns from the versions of its terms given: each clause and bound is read from one passage, a
 *  single reading; undetermined where they hold no passage, since nothing captured then says it. */
// canon:3h8fv8 — Every fact carries its basis and a grade that says how it was established, never truth
// canon:c5jc81 — A dimension's fact is graded on the capture, connection or testimony scale
export const earned = (versions: readonly TermsVersion[]): Grade => ({
  scale: "capture",
  letter: versions.some((one) => one.text.length > 0 || one.clauses.length > 0) ? "C" : null,
});

/** The contract's record as it is held, every version of its terms oldest first, each with who held it and when. What
 *  went from it is told as a call reads it (`src/sight.ts`). */
export function recordOf(state: ContractsState, ctx: CallContext, contract: EntityId, index: Indexed): ContractRecord {
  const held = heldRecord(state, ctx, index.bundle);
  const dated = state.rows(
    sql`SELECT version, author, made_at FROM ${VERSION} WHERE entity = ${contract} ORDER BY version`,
  );
  const versions = dated.map((row): TermsVersion => {
    const one = heldVersion(state, ctx, index.bundle, Number(row.version));
    return {
      version: one.version,
      text: one.text,
      amendedBy: one.amendedBy,
      by: text(row.author) as TermsVersion["by"],
      at: text(row.made_at) as TermsVersion["at"],
      clauses: one.clauses.map(clauseOf),
      removed: [],
    };
  });
  return {
    contract: held.contract,
    kind: held.kind,
    terms: held.instrument === null ? null : { instrument: held.instrument, versions },
    period: held.period,
    grade: earned(versions),
  };
}
