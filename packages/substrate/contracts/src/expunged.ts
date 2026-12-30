// What contracts do once a document is expunged, or stays while its file gives way, by the consumer that
// `kernel/passages` makes (`whenExpunged`). Each
// passage in the document keeps the document's id alone, by which every read judges its sight: what rested on it stays
// hidden from everybody, as it has been since the document was deleted, and whoever could see it as it went is told so
// from then on (`src/removed.ts`). So no reader's answer moves.
// A contract's bundle gets a version without the passages, and each before it that had them goes. Of a file, that is
// what was read up to when it gave way: a version of the terms with its clauses by when it was held, a join by when it
// was made. Every read hides it from then on and says that something went (`src/removed.ts`), before it is removed and
// after alike; what was read in the copy stays.
import { type Id, type Instant, type JsonValue, type Outcome } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import {
  type DocumentWent,
  despiteHold,
  type ExpungedDocument,
  type FileWent,
  whenExpunged,
} from "@civicsmith/kernel-passages";
import { bundleHeld, expungeHistory, promote, readBundle } from "@civicsmith/kernel-record";
import { parsePhase, registerConsumer, type SchedulerHold } from "@civicsmith/kernel-scheduler";
import { expunge, type Row, sql, type Transaction } from "@civicsmith/kernel-store";
import type { EntityId } from "@civicsmith/substrate-entities";
import type * as C from "../contract.ts";
import {
  documentText,
  type HeldRecord,
  type HeldVersion,
  heldRecord,
  heldVersion,
  inline,
  RECORD_PATH,
  termsPath,
  versionCount,
  versionMade,
} from "./bundle.ts";
import { PACKAGE_NAME, PRODUCED_BY } from "./declare.ts";
import { accept, must, refuse } from "./outcome.ts";
import { isObject } from "./passages.ts";
import { periodOf } from "./period.ts";
import { ContractsState, runIn, text } from "./state.ts";
import { joinMade } from "./subcontracts.ts";
import { CONTRACT, EXPUNGED, REWRITING, SUBCONTRACT } from "./tables.ts";

/** After that of every package that rests on contracts, and before those that contracts rest on. */
const PHASE = 32;

const asJson = (value: unknown): JsonValue => value as JsonValue;

/** Every document that a passage within the value still has words of: one that keeps its document alone has none. */
function wordedIn(value: unknown): readonly string[] {
  if (Array.isArray(value)) return value.flatMap(wordedIn);
  if (!isObject(value)) return [];
  if (value.extent !== undefined) return [text(value.document)];
  return Object.values(value).flatMap(wordedIn);
}

/** The value with each passage of the document cut to the document's id. */
// canon:2fvj3r — Expunging
function bared(value: JsonValue, document: string): JsonValue {
  if (Array.isArray(value)) return (value as readonly JsonValue[]).map((one) => bared(one, document));
  if (!isObject(value)) return value;
  if (value.document === document) return { document };
  return Object.fromEntries(
    Object.entries(value as { readonly [key: string]: JsonValue }).map(([key, one]) => [key, bared(one, document)]),
  );
}

type Went = DocumentWent | FileWent;

/** Whether what was read of a document at that instant goes with what went: all of it with the document; with a file,
 *  what was read up to when it gave way. */
// canon:xr88q9 — What Civicsmith filled into a letter from a document goes once that document is expunged
const goesWith = (went: Went, at: Instant): boolean =>
  went.went === "document" || Date.parse(at) <= Date.parse(went.until);

/** Each version of a contract's terms as its file holds it, with when it was held. */
const versionsOf = (state: ContractsState, ctx: CallContext, bundle: Id<string>, contract: EntityId) =>
  Array.from({ length: versionCount(state, contract) }, (_, at) => ({
    held: heldVersion(state, ctx, bundle, at + 1),
    made: must(madeOf(state, contract, at + 1), "when a version was held"),
  }));
function madeOf(state: ContractsState, contract: EntityId, version: number): Outcome<Instant, "version_undated"> {
  const made = versionMade(state, contract, version);
  return made === null ? refuse("version_undated") : accept(made);
}
type Versions = ReturnType<typeof versionsOf>;

/** The versions that say something that goes with what went. */
const goingOf = (versions: Versions, went: Went): readonly HeldVersion[] =>
  versions
    .filter(({ held, made }) => goesWith(went, made) && wordedIn(held).includes(went.document))
    .map(({ held }) => held);

/** The joins that a passage of the document states and that go with what went. */
const joinsOf = (tx: Transaction, went: Went): readonly Row[] =>
  runIn(
    tx,
    sql`SELECT seq, made_at FROM ${SUBCONTRACT} WHERE json_type(cites, '$.extent') IS NOT NULL AND json_extract(cites, '$.document') = ${went.document}`,
  ).filter((row) => goesWith(went, joinMade(row)));

const noteBundle = (tx: Transaction, document: string, bundle: string): unknown =>
  runIn(tx, sql`INSERT INTO ${REWRITING} (document, bundle) VALUES (${document}, ${bundle}) ON CONFLICT DO NOTHING`);

/** Of what went, what contracts hold words of, each contract whose terms do being noted, since its bundle goes by a hold
 *  of its own. One whose bundle a purge took has nothing left to say. */
function heldOf(state: ContractsState, tx: Transaction, ctx: CallContext, asked: readonly Went[]): readonly Went[] {
  const held = new Set(asked.filter((went) => joinsOf(tx, went).length > 0));
  for (const { entity, bundle } of runIn(tx, sql`SELECT entity, bundle FROM ${CONTRACT} ORDER BY entity`)) {
    if (!bundleHeld(state.record, text(bundle) as Id<string>)) continue;
    const versions = versionsOf(state, ctx, text(bundle) as Id<string>, text(entity) as EntityId);
    for (const went of asked) {
      if (goingOf(versions, went).length === 0) continue;
      held.add(went);
      noteBundle(tx, went.document, text(bundle));
    }
  }
  return [...held];
}

/** The record without each date that a clause of the document states in one of the versions given; the clause it cites stays, by which it reads as
 *  withheld. */
function withoutDates(held: HeldRecord, versions: readonly HeldVersion[], document: string): HeldRecord {
  const stated = ({ version, path }: C.ClauseRef): boolean =>
    versions.some(
      (one) =>
        one.version === version &&
        one.clauses.some((clause) => clause.path === path && clause.passage.document === document),
    );
  const isGone = (bound: C.PeriodBound): boolean => bound.stated === true && stated(bound.cites);
  const { start, end, longestExtension } = held.period;
  const bounds = [start, end, longestExtension] as const;
  if (!bounds.some(isGone)) return held;
  // A bound whose clause went with an earlier document has no date left either.
  const shown = (bound: C.PeriodBound): C.PeriodBound =>
    isGone(bound) || (bound.stated === true && bound.value === undefined) ? { stated: "withheld", removed: [] } : bound;
  const kept = (bound: C.PeriodBound) =>
    (isGone(bound) && bound.stated === true ? { stated: true, cites: bound.cites } : bound) as C.PeriodBound;
  // The common form is made of what each bound still says; the bounds themselves keep their clause.
  const common = periodOf(shown(start), shown(end), shown(longestExtension));
  const period = { ...common, start: kept(start), end: kept(end), longestExtension: kept(longestExtension) };
  return { ...held, period };
}

/** Whether another file of the document that gave way later, or the document's own expunging, still waits. */
function waitsAfter(tx: Transaction, went: Went): boolean {
  if (went.went === "document") return false;
  const { document, until } = went;
  const files = runIn(tx, sql`SELECT until FROM ${EXPUNGED.gaveWay} WHERE document = ${document}`);
  return (
    files.some((row) => Date.parse(text(row.until)) > Date.parse(until)) ||
    runIn(tx, sql`SELECT 1 AS waits FROM ${EXPUNGED.gone} WHERE document = ${document}`).length > 0
  );
}

/** Writes the contract's bundle anew without what it says of what went, by contracts' own operation and in nobody's
 *  name, and takes each earlier version that says it out of the history. The bundle is noted once for the document, so
 *  it is noted again where a later file, or the document's own expunging, waits with more of it. */
// canon:2tmbhk — Expunging reaches history and its manifest, leaving a tombstone
function takeFromBundle(
  state: ContractsState,
  tx: Transaction,
  ctx: CallContext,
  bundle: Id<string>,
  went: ExpungedDocument,
): void {
  const { record, operation } = state;
  const { document, ground, by, hold } = went;
  if (operation === null) throw new TypeError("contracts: startContracts registers the operation");
  const held = heldRecord(state, ctx, bundle);
  const versions = versionsOf(state, ctx, bundle, held.contract);
  const going = goingOf(versions, went);
  const isWaiting = versions.some((one) => wordedIn(one.held).includes(document)) && waitsAfter(tx, went);
  if (going.length === 0 && isWaiting) return;
  must(expunge(tx, REWRITING, { document, bundle }, ground, by, hold), "the mark of a contract to be written anew");
  if (going.length === 0) return;
  const follows = went.went === "file" ? { follows: document, until: went.until } : { follows: document };
  const written = must(
    promote(record, tx, ctx, {
      target: { bundle, base: must(readBundle(record, ctx, bundle), "a contract's bundle").version, ...follows },
      writer: { writer: "mechanical", operation },
      files: [
        { held: "inline", path: "bundle.md", text: documentText(state, ctx, bundle), sha256: null },
        inline(RECORD_PATH, withoutDates(held, going, document)),
        ...going.map((one) => inline(termsPath(one.version), bared(asJson(one), document))),
      ],
      resolves: [],
    }),
    "a contract without what its document said",
  );
  if (written.landed !== "promoted") throw new TypeError("contracts: a write over the live version diverged");
  must(expungeHistory(record, tx, ctx, { bundle, ...follows, hold }), "a contract's earlier versions");
  if (isWaiting) noteBundle(tx, document, bundle);
}

/** The contracts' bundles still to be written anew without what the document said. */
const rewriting = (state: ContractsState, document: string): readonly Id<string>[] =>
  state
    .rows(sql`SELECT bundle FROM ${REWRITING} WHERE document = ${document} ORDER BY bundle`)
    .map(({ bundle }) => text(bundle) as Id<string>);

// canon:2tmbhk — Expunging reaches history and its manifest, leaving a tombstone
// canon:5qbxm3 — A litigation hold stops an expunging for confidentiality; one for the other three grounds proceeds, with the hold recorded on it
// canon:3xddsj — Periodic work runs on the one scheduler alarm, and what it marks is idempotent
export function contractsFollowExpunged(
  contracts: C.Contracts,
  scheduler: SchedulerHold,
): Outcome<true, C.RegistrationRefused, { readonly kernel?: string; readonly kernelCode?: string }> {
  const state = ContractsState.of(contracts);
  const { store, record, clock } = state;
  const registered = registerConsumer(
    scheduler,
    whenExpunged({
      ...{ store, record, clock, producedBy: PRODUCED_BY, tables: EXPUNGED },
      name: "contracts-expunged",
      phase: must(parsePhase(PHASE), "the phase of what follows an expunging"),
      files: true,
      held: (tx, ctx, went) => heldOf(state, tx, ctx, went),
      // A join stays, by whom it was made and withdrawn, and keeps the document by which it is hidden.
      remove: (tx, _ctx, went) => {
        for (const { seq } of joinsOf(tx, went))
          runIn(
            tx,
            sql`UPDATE ${SUBCONTRACT} SET cites = json_object('document', ${went.document}) WHERE seq = ${Number(seq)}`,
          );
      },
      under: [],
      stays: () => [],
      elsewhere: (went) =>
        rewriting(state, went.document).map((bundle) => ({
          over: { form: "bundle", bundle },
          remove: (tx, ctx, expunged) => takeFromBundle(state, tx, ctx, bundle, expunged),
        })),
    }),
  );
  if (registered.ok) return accept(true);
  return refuse("registration_refused", { kernel: "kernel/scheduler", kernelCode: registered.code });
}

// canon:5qbxm3 — A litigation hold stops an expunging for confidentiality; one for the other three grounds proceeds, with the hold recorded on it
export const contractsExpungedUnderHold = (
  contracts: C.Contracts,
  after: C.ContractsUnderHold | null,
  limit: number,
): ReturnType<typeof despiteHold<C.ContractsUnderHold>> =>
  despiteHold(ContractsState.of(contracts).store, PACKAGE_NAME, [REWRITING, EXPUNGED.gaveWay], after, limit);
