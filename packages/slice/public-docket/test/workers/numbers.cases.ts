// The numbers of a case in a copy put back, and what the docket finds again in one.
import assert from "node:assert/strict";
import { DAY } from "@civicsmith/clock";
import { type Id, sha256 } from "@civicsmith/kernel-grammar";
import * as kernelStore from "@civicsmith/kernel-store";
import { type ExportedRows, exportRows, exportTables, type NamedBytes, nameExporter } from "@civicsmith/kernel-store";
import { casesObject } from "@civicsmith/workers-test/cases";
import { differing, putBack, rebuilt, takeCopy } from "@civicsmith/workers-test/copies";
import {
  appendDocketEntry,
  docketEntryAt,
  editionStanding,
  letInAgain,
  nextDocketEntry,
  numbersOf,
  PUBLIC_DOCKET_PACKAGE,
  PUBLIC_DOCKET_READINGS,
  publicDocketRebuild,
  putBackAt,
  readyEntry,
  settleNumbers,
  startNumbers,
  unlawfulOver,
} from "../../contract.ts";
import {
  ANA_M,
  CY_M,
  captured,
  caseId,
  clearing,
  copyDeletion,
  disclosure,
  documentDeletion,
  documentOf,
  entryOf,
  file,
  id,
  nowOf,
  PROJECT,
  place,
  publish,
  REPLY,
  refused,
  response,
  value,
  type World,
  withdrawal,
  world,
} from "./support.ts";

const [ONE, TWO, LATER] = [caseId(1), caseId(2), caseId(3)];
const BY = PUBLIC_DOCKET_PACKAGE.name;
const own = (table: string) => `published/slice-public-docket/${table}`;
const REPORT = id<string>("INFO-2026-0042-report");
const PAPER = file("the report");
const CLAIM = "The lease was approved without a vote";
const LOST = sha256("a text this copy lacks");

/** What a copy of a world's docket finds a day later, over the editions it had, put back and rebuilt. */
async function backFrom(state: DurableObjectState, old: World): Promise<World> {
  const copy = takeCopy(kernelStore, state, old.store, BY);
  await state.storage.deleteAll();
  const w = await world(state, old.editions, old.clock.now() + DAY);
  putBack(kernelStore, w.store, BY, copy);
  assert.deepEqual(differing(state, copy), []);
  assert.equal(rebuilt(publicDocketRebuild(w.docket)), 1, "that it was put back");
  assert.deepEqual(differing(state, copy), [own("put_back")]);
  return w;
}

/** Two cases with one edition and, on the first's docket, two entries. */
async function twoCases(state: DurableObjectState): Promise<World> {
  const w = await world(state);
  for (const of of [ONE, TWO]) publish(w, of, { documents: [{ document: REPORT, material: PAPER }] });
  await place(w, ONE, response());
  await place(w, ONE, disclosure(CLAIM));
  return w;
}

const digestAt = (w: World, of: Id<"CASE">, entry: number) => value(docketEntryAt(w.docket, of, entry)).sha256;
const editionLast = (w: World, of: Id<"CASE">) => {
  const held = w.editions.caseHeld(of);
  assert.ok(held !== null);
  return { number: held.publishedAt.length, sha256: held.newest };
};

export const Cases = casesObject({
  // canon:j69h1r — An export carries every declared table by its export class, naming what travels without rows
  // canon:xxcn1b — A document deleted as unlawful to hold is refused when it is brought again, unless an owner records a reason
  "a copy put back finds again what its entries deleted": async (state) => {
    const old = await twoCases(state);
    const by = { case: TWO, entry: await place(old, TWO, documentDeletion(PAPER)) };
    const gone = { case: ONE, entry: await place(old, ONE, copyDeletion(1)) };
    const w = await backFrom(state, old);
    assert.deepEqual([unlawfulOver(w.docket, REPORT), unlawfulOver(w.docket, documentOf(file(REPLY)))], [by, gone]);
    assert.deepEqual(editionStanding(w.docket, { case: TWO, edition: 1 }).stamps.length, 1);
    value(letInAgain(w.docket, gone, ANA_M));
  },

  // canon:krb8v7 — A published case is revised only as a new edition
  "in a copy put back no entry is numbered until an owner has compared, and one that was goes on": async (state) => {
    const old = await twoCases(state);
    assert.deepEqual([numbersOf(old.docket, ONE), putBackAt(old.docket)], [{ numbers: "sure" }, null]);
    const placed = entryOf(old, ONE, withdrawal());
    await place(old, ONE, withdrawal());
    const waiting = entryOf(old, ONE, disclosure("More."));
    const w = await backFrom(state, old);
    // The keys are as they were only to whoever holds them, so an entry already placed is signed again.
    const since = nowOf(w);
    assert.deepEqual([numbersOf(w.docket, ONE), putBackAt(w.docket)], [{ numbers: "to_compare", since }, since]);
    refused(nextDocketEntry(w.docket, ONE), "numbers_unsure");
    refused(await clearing(w, waiting), "numbers_unsure");
    const again = value(await readyEntry(w.docket, w.ctx, value(await clearing(w, placed))));
    assert.equal(value(appendDocketEntry(w.docket, again)).placed, "before");

    const settle = (last: Parameters<typeof settleNumbers>[2], by = ANA_M, of = ONE) =>
      settleNumbers(w.docket, { case: of, project: PROJECT }, last, by);
    const [edition, entry] = [editionLast(w, ONE), { number: 3, sha256: digestAt(w, ONE, 3) }];
    refused(settle({ edition, entry }, CY_M), "signer_not_owner");
    for (const [label, last] of Object.entries({
      "an entry held is missing": { edition, entry: { ...entry, number: 2 } },
      "another text has its number": { edition, entry: { ...entry, sha256: LOST } },
      "no edition": { edition: null, entry },
      "another edition has its number": { edition: { ...edition, sha256: LOST }, entry },
    }))
      refused(settle(last), "numbers_unsure", {}, label);
    assert.deepEqual(numbersOf(w.docket, ONE), { numbers: "to_compare", since });
    assert.deepEqual(value(settle({ edition, entry })), { numbers: "sure" });
    await place(w, ONE, disclosure("More."));
    assert.deepEqual(numbersOf(w.docket, TWO), { numbers: "to_compare", since });

    // A case drawn since has nothing to compare, nor one of which an owner knows nothing published.
    w.publishing((tx) => startNumbers(w.docket, tx, LATER));
    assert.deepEqual(numbersOf(w.docket, LATER), { numbers: "sure" });
    assert.deepEqual(value(settle({ edition: null, entry: null }, ANA_M, caseId(4))), { numbers: "sure" });
    // Put back once more, all are to be compared again.
    const next = await backFrom(state, w);
    for (const of of [ONE, TWO, LATER]) assert.equal(numbersOf(next.docket, of).numbers, "to_compare");
  },

  // canon:krb8v7 — A published case is revised only as a new edition
  // canon:8z96g9 — Every docket entry is dated, attributed, names its edition and has a captured copy; checks are on form, never merit
  "after a later entry or edition is found, entries go on from it": async (state) => {
    const w = await backFrom(state, await twoCases(state));
    const lost = { edition: { number: 2, sha256: LOST }, entry: { number: 5, sha256: LOST } };
    const stand = { numbers: "later_lost", edition: 2, entry: 5 };
    assert.deepEqual(value(settleNumbers(w.docket, { case: ONE, project: PROJECT }, lost, ANA_M)), stand);
    assert.deepEqual(value(nextDocketEntry(w.docket, ONE)), { entry: 6, previous: LOST, newestEdition: 2 });

    refused(await clearing(w, entryOf(w, ONE, withdrawal(), { edition: { through: 1 } })), "entry_stale");
    refused(await clearing(w, entryOf(w, ONE, documentDeletion(PAPER), { edition: 2 })), "edition_unknown");
    refused(await clearing(w, entryOf(w, ONE, withdrawal(), { edition: 3 })), "edition_unknown");
    const quoting = { kind: "new_edition", shelf: "listed", newer: 2, whatChanged: ["All."] } as const;
    refused(await clearing(w, entryOf(w, ONE, quoting)), "edition_unknown");

    assert.equal(await place(w, ONE, withdrawal(), { edition: { through: 2 } }), 6);
    assert.equal(editionStanding(w.docket, { case: ONE, edition: 1 }).withdrawn, true);
    const moved = w.editions.moves.flatMap((one) => (one.happened === "withdrawn" ? [one.edition] : []));
    assert.deepEqual(moved, [1], "an edition this copy lacks is not told of");
    for (const edition of [2, { through: 2 }])
      refused(await clearing(w, entryOf(w, ONE, withdrawal(), { edition })), "already_withdrawn");

    // What was said before stays: two entries are lost, though nothing later than the last held is.
    const last = { edition: lost.edition, entry: { number: 6, sha256: digestAt(w, ONE, 6) } };
    assert.deepEqual(value(settleNumbers(w.docket, { case: ONE, project: PROJECT }, last, ANA_M)), {
      ...stand,
      entry: 6,
    });
  },

  // canon:j69h1r — An export carries every declared table by its export class, naming what travels without rows
  "every table travels by its rows, and every row's files and texts are found by what the row says": async (state) => {
    const w = await twoCases(state);
    await place(w, ONE, disclosure("Seen elsewhere.", { ...captured("an article"), carried: false }));
    const exporter = value(nameExporter(w.store, BY));
    const tables = exportTables(exporter, "published").filter((one) => one.owner === BY);
    const travelling = tables.map((one) => String(one.table));
    assert.deepEqual(travelling.sort(), Object.keys(PUBLIC_DOCKET_READINGS.tables).sort());
    assert.ok(tables.every((one) => one.exportClass === "exported"));
    const named: NamedBytes[] = [];
    const held = new Set<string>();
    for (const table of travelling) {
      const reading = PUBLIC_DOCKET_READINGS.tables[table];
      assert.ok(reading !== undefined);
      const page: ExportedRows = value(exportRows(exporter, "published", BY, table, null, 100));
      for (const row of page.rows) {
        const said = reading.read(row, "published");
        assert.ok(said !== null, table);
        named.push(...said.names);
        for (const { sha256: digest, text } of said.texts) {
          assert.equal(sha256(text), digest);
          held.add(digest);
        }
        assert.equal(reading.read({}, "published") === null, reading.says.length > 0, table);
      }
    }
    assert.equal(named.filter((one) => one.held === "text" && held.has(one.sha256)).length, 6);
    assert.deepEqual(
      named.filter((one) => one.held === "file").map((one) => one.sha256),
      [file(REPLY)],
    );
  },
});
