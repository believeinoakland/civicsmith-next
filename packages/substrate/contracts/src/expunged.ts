// What contracts do once a document is expunged, by the consumer that `kernel/passages` makes (`whenExpunged`). Each
// passage in the document keeps the document's id alone, by which every read judges its sight: what rested on it stays
// hidden from everybody, as it has been since the document was deleted. So no reader's answer moves, and nobody is told.
// A contract's bundle gets a version without the passages, and each before it that had them goes.
import { canonicalJson, type Id, type JsonValue, type Outcome, sha256 } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import { despiteHold, type ExpungedDocument, whenExpunged } from "@civicsmith/kernel-passages";
import { bundleHistory, expungeHistory, promote, readBundle, type VersionKey } from "@civicsmith/kernel-record";
import { parsePhase, registerConsumer, type SchedulerHold } from "@civicsmith/kernel-scheduler";
import { expunge, sql, type Transaction } from "@civicsmith/kernel-store";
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
  withHolders,
} from "./bundle.ts";
import { PACKAGE_NAME, PRODUCED_BY } from "./declare.ts";
import { accept, must, refuse } from "./outcome.ts";
import { isObject } from "./passages.ts";
import { periodOf } from "./period.ts";
import { ContractsState, runIn, text } from "./state.ts";
import { CONTRACT, EXPUNGED, REWRITING, SUBCONTRACT } from "./tables.ts";

/** After that of every package that rests on contracts, and before those that contracts rest on. */
const PHASE = 32;

/** How many revisions one read of a bundle's history takes. */
const REVISIONS = 200;

const asJson = (value: unknown): JsonValue => value as JsonValue;
const digestOf = (value: unknown) => sha256(canonicalJson(asJson(value)));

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

const versionsOf = (state: ContractsState, ctx: CallContext, bundle: Id<string>, contract: EntityId) =>
  Array.from({ length: versionCount(state, contract) }, (_, at) => heldVersion(state, ctx, bundle, at + 1));

/** Of the documents named, those that contracts hold words of, each contract whose terms do being noted, since its
 *  bundle goes by a hold of its own. */
function heldOf(
  state: ContractsState,
  tx: Transaction,
  ctx: CallContext,
  documents: readonly Id<string>[],
): readonly Id<string>[] {
  const asked = new Set<string>(documents);
  const joined = sql`SELECT DISTINCT json_extract(cites, '$.document') AS document FROM ${SUBCONTRACT} WHERE json_type(cites, '$.extent') IS NOT NULL AND json_extract(cites, '$.document') IN (SELECT value FROM json_each(${canonicalJson(documents)}))`;
  const held = new Set(runIn(tx, joined).map(({ document }) => text(document) as Id<string>));
  for (const { entity, bundle } of runIn(tx, sql`SELECT entity, bundle FROM ${CONTRACT} ORDER BY entity`)) {
    const versions = versionsOf(state, ctx, text(bundle) as Id<string>, text(entity) as EntityId);
    for (const document of new Set(wordedIn(versions).filter((one) => asked.has(one)))) {
      held.add(document as Id<string>);
      runIn(
        tx,
        sql`INSERT INTO ${REWRITING} (document, bundle) VALUES (${document}, ${text(bundle)}) ON CONFLICT DO NOTHING`,
      );
    }
  }
  return [...held];
}

/** The record without each date that a clause of the document states; the clause it cites stays, by which it reads as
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
    isGone(bound) || (bound.stated === true && bound.value === undefined) ? { stated: "withheld" } : bound;
  const kept = (bound: C.PeriodBound) =>
    (isGone(bound) && bound.stated === true ? { stated: true, cites: bound.cites } : bound) as C.PeriodBound;
  // The common form is made of what each bound still says; the bounds themselves keep their clause.
  const common = periodOf(shown(start), shown(end), shown(longestExtension));
  const period = { ...common, start: kept(start), end: kept(end), longestExtension: kept(longestExtension) };
  return { ...held, period };
}

/** The digests of a version's file as it stood before any clause of the document was held in it: a clause is only ever
 *  added after the others. None where its text is of the document. */
function digestsBefore(held: HeldVersion, document: string): readonly string[] {
  if (wordedIn(held.text).includes(document)) return [];
  const first = held.clauses.findIndex((clause) => wordedIn(clause).includes(document));
  const clean = first === -1 ? held.clauses.length : first;
  return Array.from({ length: clean + 1 }, (_, at) => digestOf({ ...held, clauses: held.clauses.slice(0, at) }));
}

/** Writes the contract's bundle anew without what it says of the document, by contracts' own operation and in nobody's
 *  name, and takes each earlier version that said it out of the history. Who held each clause is written with it first,
 *  where only the history told that. */
// canon:2tmbhk — Expunging reaches history and its manifest, leaving a tombstone
function takeFromBundle(
  state: ContractsState,
  tx: Transaction,
  ctx: CallContext,
  bundle: Id<string>,
  { document, ground, by, hold }: ExpungedDocument,
): void {
  const { record, operation } = state;
  if (operation === null) throw new TypeError("contracts: startContracts registers the operation");
  must(expunge(tx, REWRITING, { document, bundle }, ground, by, hold), "the mark of a contract to be written anew");
  const held = heldRecord(state, ctx, bundle);
  const versions = versionsOf(state, ctx, bundle, held.contract);
  if (!wordedIn(versions).includes(document)) return;
  const before = new Map(versions.map((one) => [termsPath(one.version), new Set(digestsBefore(one, document))]));
  const terms = versions.map((one) =>
    bared(asJson({ ...one, clauses: withHolders(state, ctx, bundle, one) }), document),
  );
  const written = must(
    promote(record, tx, ctx, {
      target: { bundle, base: must(readBundle(record, ctx, bundle), "a contract's bundle").version, follows: document },
      writer: { writer: "mechanical", operation },
      files: [
        { held: "inline", path: "bundle.md", text: documentText(state, ctx, bundle), sha256: null },
        inline(RECORD_PATH, withoutDates(held, versions, document)),
        ...versions.map((one, at) => inline(termsPath(one.version), terms[at])),
      ],
      resolves: [],
    }),
    "a contract without what its document said",
  );
  if (written.landed !== "promoted") throw new TypeError("contracts: a write over the live version diverged");
  const going: VersionKey[] = [];
  for (let after = 0; ; ) {
    const page = must(bundleHistory(record, ctx, bundle, after, REVISIONS), "a contract's history");
    if (page.revisions.length === 0) break;
    for (const { version, files } of page.revisions) {
      const said = files.some(({ path, sha256: digest }) => before.get(path)?.has(digest) === false);
      if (version !== written.version && said) going.push(version);
    }
    after = page.next;
  }
  const history = { bundle, versions: going, follows: document, hold };
  must(expungeHistory(record, tx, ctx, history), "a contract's earlier versions");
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
      held: (tx, ctx, documents) => heldOf(state, tx, ctx, documents),
      // A join stays, by whom it was made and withdrawn, and keeps the document by which it is hidden.
      remove: (tx, _ctx, { document }) =>
        void runIn(
          tx,
          sql`UPDATE ${SUBCONTRACT} SET cites = json_object('document', ${document}) WHERE json_extract(cites, '$.document') = ${document}`,
        ),
      under: [],
      elsewhere: (document) =>
        rewriting(state, document).map((bundle) => ({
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
  despiteHold(ContractsState.of(contracts).store, PACKAGE_NAME, [REWRITING], after, limit);
