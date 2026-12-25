// The numbers of a case in a copy put back, and what the docket finds again in one.
import assert from "node:assert/strict";
import { DAY } from "@civicsmith/clock";
import { type Id, sha256 } from "@civicsmith/kernel-grammar";
import * as kernelStore from "@civicsmith/kernel-store";
import { type ExportedRows, exportRows, exportTables, type NamedBytes, nameExporter } from "@civicsmith/kernel-store";
import { caseFilePath } from "@civicsmith/slice-case-judging";
import { casesObject } from "@civicsmith/workers-test/cases";
import { differing, putBack, rebuilt, takeCopy } from "@civicsmith/workers-test/copies";
import {
  appendDocketEntry,
  barsOver,
  docketEntryAt,
  editionStanding,
  letInAgain,
  nextDocketEntry,
  numbersOf,
  orderOver,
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
  deletion,
  disclosure,
  documentOf,
  entryOf,
  file,
  id,
  nowOf,
  order,
  PROJECT,
  place,
  publish,
  REPLY,
  refused,
  response,
  unseal,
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
  assert.deepEqual(differing(state, copy), [own("words")]);
  assert.equal(rebuilt(publicDocketRebuild(w.docket)), 2, "that it was put back, then the entries");
  assert.deepEqual(differing(state, copy), [own("put_back")]);
  return w;
}

/** Two cases with one edition and, on the first's docket, two entries. */
async function twoCases(state: DurableObjectState): Promise<World> {
  const w = await world(state);
  for (const of of [ONE, TWO])
    publish(w, of, { documents: [{ document: REPORT, material: PAPER }], words: { title: `${CLAIM} ${of}` } });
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
  // canon:t5w5rx — What a court order names is no longer shown in any edition or docket that carries it, and each says that an order did it
  "a copy put back finds again what its entries say, order and deleted": async (state) => {
    const old = await twoCases(state);
    const by = { case: TWO, entry: await place(old, TWO, order("seal", [{ part: "material", material: PAPER }])) };
    const gone = { case: ONE, entry: await place(old, ONE, copyDeletion(1)) };
    const w = await backFrom(state, old);
    assert.deepEqual([orderOver(w.docket, REPORT), unlawfulOver(w.docket, documentOf(file(REPLY)))], [by, gone]);
    assert.deepEqual(editionStanding(w.docket, { case: ONE, edition: 1 }).stamps.length, 1);
    value(letInAgain(w.docket, gone, ANA_M));
    const last = { edition: editionLast(w, ONE), entry: { number: 3, sha256: digestAt(w, ONE, 3) } };
    value(settleNumbers(w.docket, { case: ONE, project: PROJECT }, last, ANA_M));
    publish(w, ONE, { words: { title: CLAIM } });
    const naming = order("redact", [{ part: "field", edition: 2, at: "title" }]);
    const redacting = await place(w, ONE, naming, { edition: 2 });
    const { says } = value(docketEntryAt(w.docket, ONE, 2));
    assert.deepEqual(says, { withheld: { case: ONE, entry: redacting } }, "its words are found");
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
  // canon:0dzqr5 — A court order addressed to the team is complied with, never silently
  "after a later entry or edition is found, entries go on from it, and an order may name what is lost": async (
    state,
  ) => {
    const w = await backFrom(state, await twoCases(state));
    const lost = { edition: { number: 2, sha256: LOST }, entry: { number: 5, sha256: LOST } };
    const stand = { numbers: "later_lost", edition: 2, entry: 5 };
    assert.deepEqual(value(settleNumbers(w.docket, { case: ONE, project: PROJECT }, lost, ANA_M)), stand);
    assert.deepEqual(value(nextDocketEntry(w.docket, ONE)), { entry: 6, previous: LOST, newestEdition: 2 });

    refused(await clearing(w, entryOf(w, ONE, withdrawal(), { edition: { through: 1 } })), "entry_stale");
    refused(await clearing(w, entryOf(w, ONE, deletion({ case: ONE, entry: 5 }), { edition: 2 })), "edition_unknown");
    refused(await clearing(w, entryOf(w, ONE, withdrawal(), { edition: 3 })), "edition_unknown");
    const quoting = { kind: "new_edition", shelf: "listed", newer: 2, whatChanged: ["All."] } as const;
    refused(await clearing(w, entryOf(w, ONE, quoting)), "edition_unknown");
    refused(await clearing(w, entryOf(w, ONE, unseal(4))), "entry_unknown");

    assert.equal(await place(w, ONE, withdrawal(), { edition: { through: 2 } }), 6);
    assert.equal(editionStanding(w.docket, { case: ONE, edition: 1 }).withdrawn, true);
    const moved = w.editions.moves.flatMap((one) => (one.happened === "withdrawn" ? [one.edition] : []));
    assert.deepEqual(moved, [1], "an edition this copy lacks is not told of");
    for (const edition of [2, { through: 2 }])
      refused(await clearing(w, entryOf(w, ONE, withdrawal(), { edition })), "already_withdrawn");

    const missing = sha256("a document of the lost edition, sealed");
    const path = caseFilePath({ is: "original", material: missing });
    const workbook = sha256("a workbook of the lost edition");
    const naming = [
      { part: "file", edition: 2, path },
      { part: "file", edition: 2, path: caseFilePath({ is: "workbook", sha256: workbook }) },
      { part: "entry", entry: 4 },
      { part: "field", edition: 2, at: "title" },
    ] as const;
    const by = {
      case: ONE,
      entry: await place(w, ONE, order("seal", naming), { edition: { through: 2 } }),
    };
    const brings = { documents: [{ document: REPORT, material: missing, sealed: true }], files: [], words: [] };
    w.now.bytes.set(REPORT, PAPER);
    assert.deepEqual(
      barsOver(w.docket, brings).map((one) => ({ ...one })),
      [{ ok: false, code: "material_under_order", file: missing, order: by }],
    );
    assert.deepEqual(
      barsOver(w.docket, { documents: [], files: [workbook], words: [] }).map((one) => ({ ...one })),
      [{ ok: false, code: "material_under_order", file: workbook, order: by }],
    );
    for (const part of [
      { part: "entry", entry: 99 },
      { part: "field", edition: 1, at: "nowhere" },
    ] as const)
      refused(
        await clearing(w, entryOf(w, ONE, order("seal", [part]), { edition: { through: 2 } })),
        "order_unmatched",
        { part: 0 },
      );
    // What was said before stays: two entries are lost, though nothing later than the last held is.
    const last = { edition: lost.edition, entry: { number: by.entry, sha256: digestAt(w, ONE, by.entry) } };
    assert.deepEqual(value(settleNumbers(w.docket, { case: ONE, project: PROJECT }, last, ANA_M)), {
      ...stand,
      entry: by.entry,
    });
  },

  // canon:j69h1r — An export carries every declared table by its export class, naming what travels without rows
  "every table travels by its rows or its rule, and every row's files and texts are found by what the row says": async (
    state,
  ) => {
    const w = await twoCases(state);
    await place(w, ONE, disclosure("Seen elsewhere.", { ...captured("an article"), carried: false }));
    const exporter = value(nameExporter(w.store, BY));
    const tables = exportTables(exporter, "published").filter((one) => one.owner === BY);
    const travelling = tables.filter((one) => one.derivedFrom.length === 0).map((one) => String(one.table));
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
