// What leaves of members' leads with an export of the record, what comes back when the copy is put back, and what each
// author is told was left out.
import assert from "node:assert/strict";
import {
  append as appendRow,
  bindPackage,
  closeRestoration,
  type ExportedTombstone,
  type Exporter,
  exportRows,
  exportTables,
  exportTombstones,
  nameExporter,
  nameRestorer,
  openRestoration,
  openStore,
  parseStoreName,
  type Row,
  restoreRows,
  restoreTombstones,
  type TableDeclaration,
  transact,
} from "@civicsmith/kernel-store";
import { casesObject } from "@civicsmith/workers-test/cases";
import {
  expungeWords,
  type LeadId,
  LOOKS_PACKAGE,
  leadsLeftOut,
  listLeads,
  looksRebuild,
  readLead,
  recordLead,
  recordLeadLook,
  shareLead,
} from "../../contract.ts";
import {
  actor,
  ask,
  type CallerName,
  instant,
  MINUTE,
  OPENED,
  refusedWith,
  TIPS,
  value,
  type World,
  world,
  written,
} from "./support.ts";

const write = async (w: World, words: string, who: CallerName = "ann"): Promise<LeadId> =>
  written(await ask(w, who, recordLead, { words, locator: `where ${words} is` })).lead;
const share = async (w: World, lead: string, who: CallerName = "ann") =>
  void value(await ask(w, who, shareLead, { lead, project: TIPS, reason: "it is ours" }));
const look = async (w: World, lead: string, words: string, more: object = {}, who: CallerName = "ann") => {
  w.clock.advance(MINUTE);
  const given = { lead, at: null, state: "looked_absent", result: null, words, ...more };
  return written(await ask(w, who, recordLeadLook, given)).look.id;
};
const FOUND = { state: "present", result: { kind: "address", address: "https://clerk.example.gov/contract" } };
const read = async (w: World, lead: string, who: CallerName = "ann") =>
  value(await ask(w, who, readLead, { lead, after: null, limit: 200 }));

/** The package the store's one reader and one writer of every table are named for here. */
const EXPORTS = LOOKS_PACKAGE.name;

/** Everything of looks' that leaves: each table's rows by its name, and the markers. */
type Left = { readonly rows: ReadonlyMap<string, readonly Row[]>; readonly markers: readonly ExportedTombstone[] };

function leaving(w: World, exporter: Exporter = value(nameExporter(w.store, EXPORTS))): Left {
  const rows = new Map<string, readonly Row[]>();
  for (const { owner, table, exportClass } of exportTables(exporter, "corpus"))
    if (owner === LOOKS_PACKAGE.name && exportClass !== "never")
      rows.set(table, value(exportRows(exporter, "corpus", owner, table, null, 1000)).rows);
  return { rows, markers: value(exportTombstones(exporter, "corpus", 0, 1000)).tombstones };
}
const count = (left: Left): Readonly<Record<string, number>> =>
  Object.fromEntries(
    [...left.rows].filter(([name]) => /lead|share/.test(name)).map(([name, rows]) => [name, rows.length]),
  );

const ATTRIBUTION = { producedBy: { component: LOOKS_PACKAGE.name, version: "0.1.0" }, actor: actor("operator") };

/** Puts what left into a new and empty store over the same object, before looks starts there. */
async function putBack(s: DurableObjectState, left: Left): Promise<World> {
  await s.storage.deleteAll();
  const clock = { now: () => OPENED };
  const randomness = { fill: (bytes: Uint8Array) => void crypto.getRandomValues(bytes) };
  const store = value(openStore(s.storage, value(parseStoreName("oakland-team")), clock, randomness));
  value(bindPackage(store, LOOKS_PACKAGE));
  const restorer = value(nameRestorer(store, LOOKS_PACKAGE.name));
  const tables = [...left.rows.keys()].map((table) => ({
    scope: "corpus" as const,
    owner: LOOKS_PACKAGE.name,
    table,
  }));
  value(
    openRestoration(
      restorer,
      tables.map((table) => ({ ...table, step: 1 })),
      [],
    ),
  );
  for (const table of tables) value(restoreRows(restorer, ATTRIBUTION, table, 0, left.rows.get(table.table) ?? []));
  value(restoreTombstones(restorer, ATTRIBUTION, "corpus", 0, left.markers));
  value(closeRestoration(restorer));
  return world(s, { startedAt: OPENED + 60 * MINUTE });
}

function rebuild(w: World): number {
  const { rebuild: next } = looksRebuild(w.looks);
  let calls = 1;
  for (let after = next(null); after !== null; after = next(after)) calls += 1;
  return calls;
}

export const Cases = casesObject({
  // canon:awqq55 — A full export takes the leads shared with a project, and leaves out private ones
  "a lead shared with a project leaves with every look made on it, before and since, and nothing tells of a private one":
    async (s) => {
      const w = await world(s);
      const mine = await write(w, "a private word");
      await look(w, mine, "looked in private");
      const shared = await write(w, "a towing contract");
      const early = await look(w, shared, "asked the clerk");
      const exporter = value(nameExporter(w.store, EXPORTS));
      assert.deepEqual(new Set(Object.values(count(leaving(w, exporter)))), new Set([0]), "nothing is shared yet");
      await share(w, shared);
      const late = await look(w, shared, "found it", FOUND, "cy");
      await look(w, mine, "found in private", FOUND);
      const left = leaving(w, exporter);
      assert.deepEqual(count(left), {
        shared_lead: 1,
        shared_lead_words: 1,
        lead_share: 1,
        share_reason: 1,
        shared_lead_look: 2,
        shared_lead_look_words: 2,
        shared_lead_answered: 1,
      });
      assert.deepEqual(
        left.rows.get("shared_lead_answered")?.map((row) => [row.earlier, row.found]),
        [[early, late]],
      );
      const all = JSON.stringify([...left.rows]);
      for (const words of ["a towing contract", "asked the clerk", "found it", "it is ours"])
        assert.ok(all.includes(words), words);
      for (const hidden of [mine, "in private", "a private word"]) assert.ok(!all.includes(hidden), hidden);
    },

  // canon:awqq55 — A full export takes the leads shared with a project, and leaves out private ones
  // canon:pz0s2d — A row removed as unlawful to hold is not exported; a marker travels in its place
  "words expunged of a shared lead or a look on it leave no longer, and a marker does; of a private one neither does":
    async (s) => {
      const w = await world(s);
      const exporter = value(nameExporter(w.store, EXPORTS));
      const shared = await write(w, "a towing contract");
      await share(w, shared);
      const on = await look(w, shared, "asked the clerk");
      const mine = await write(w, "a private word");
      const beside = await look(w, mine, "looked in private");
      const ground = { ground: "unlawful_to_hold" as const };
      for (const item of [{ lead: shared }, { look: on }, { lead: mine }, { look: beside }])
        value(await ask(w, "ann", expungeWords, { item, ground }));
      const left = leaving(w, exporter);
      const { shared_lead, shared_lead_look, shared_lead_words, shared_lead_look_words, share_reason } = count(left);
      assert.deepEqual([shared_lead, shared_lead_look], [1, 1], "that it was written, and looked into, stays");
      assert.deepEqual([shared_lead_words, shared_lead_look_words, share_reason], [0, 0, 0]);
      assert.deepEqual(
        left.markers.map((marker) => [marker.table, marker.key]),
        [
          ["share_reason", { lead: shared, project: TIPS }],
          ["shared_lead_words", { lead: shared }],
          ["shared_lead_look_words", { look: on }],
        ],
      );
    },

  // canon:awqq55 — A full export takes the leads shared with a project, and leaves out private ones
  "in a copy put back a shared lead is read as it was by those it was shared with, and goes on; a private one is gone":
    async (s) => {
      const old = await world(s);
      const shared = await write(old, "a towing contract");
      await look(old, shared, "asked the clerk");
      await share(old, shared);
      await look(old, shared, "found it", FOUND, "cy");
      const mute = await write(old, "words to be removed");
      await share(old, mute);
      value(await ask(old, "ann", expungeWords, { item: { lead: mute }, ground: { ground: "unlawful_to_hold" } }));
      const mine = await write(old, "a private word");
      for (let n = 0; n < 50; n += 1) await share(old, await write(old, `lead ${n}`));
      const before = [await read(old, shared), await read(old, shared, "cy"), await read(old, mute)];

      const w = await putBack(s, leaving(old));
      assert.equal(rebuild(w), 2, "as many leads a call as one call may write");
      assert.deepEqual([await read(w, shared), await read(w, shared, "cy"), await read(w, mute)], before);
      refusedWith(await ask(w, "ann", readLead, { lead: mine, after: null, limit: 1 }), "lead_unknown");
      assert.equal(rebuild(w), 2);
      const list = value(await ask(w, "ann", listLeads, { after: null, limit: 200 }));
      assert.equal(list.items.length, 52, "asked again, it writes nothing twice");
      await look(w, shared, "read it again", FOUND);
      assert.equal(count(leaving(w)).shared_lead_look, 3, "and what is looked into since leaves too");
    },

  // canon:awqq55 — A full export takes the leads shared with a project, and leaves out private ones
  // canon:1ddnn4 — Counts of a member's leads and of indeterminate-marker reads are not published; the log's tallies are taken through the viewer's sight
  "what is left out is counted for the member asked about alone, as of each instant": async (s) => {
    const w = await world(s);
    const first = await write(w, "the first");
    w.clock.advance(MINUTE);
    await write(w, "the second");
    await write(w, "another's", "cy");
    w.clock.advance(MINUTE);
    await share(w, first);
    const at = [-1, 0, 1, 2, 3].map((minutes) => instant(OPENED + minutes * MINUTE));
    const { owner, what, table, of } = leadsLeftOut(w.looks);
    assert.deepEqual([owner, what], [LOOKS_PACKAGE.name, "private_leads"]);
    assert.equal(LOOKS_PACKAGE.tables.find((one) => one.name === table)?.exportClass, "exported");
    assert.deepEqual(of(actor("ann"), at), [0, 1, 2, 2, 1], "one shared at the very instant is counted");
    assert.deepEqual(of(actor("cy"), at), [0, 0, 1, 1, 1]);
    assert.deepEqual(of(actor("bo"), at), [0, 0, 0, 0, 0]);
  },

  // canon:h6t7f0 — Every change to a package's tables ships with its migration
  "a lead shared before an export took any leaves once looks has started again": async (s) => {
    const clock = { now: () => OPENED };
    const randomness = { fill: (bytes: Uint8Array) => void crypto.getRandomValues(bytes) };
    const store = value(openStore(s.storage, value(parseStoreName("oakland-team")), clock, randomness));
    const tables = LOOKS_PACKAGE.tables.filter((one) => !one.name.startsWith("shared_"));
    const earlier = value(bindPackage(store, { ...LOOKS_PACKAGE, tables }));
    const add = (name: string, row: Row) =>
      transact(earlier, ATTRIBUTION, (tx) =>
        appendRow(tx, tables.find((one) => one.name === name) as TableDeclaration, row),
      );
    const at = instant(OPENED);
    for (const id of ["LEAD-2026-aaaaaaaaaaaaaaaa", "LEAD-2026-bbbbbbbbbbbbbbbb"]) {
      value(add("lead", { id, author: "ann", at, ms: OPENED }));
      value(add("lead_words", { lead: id, words: `words of ${id}`, locator: null }));
    }
    value(add("lead_share", { lead: "LEAD-2026-aaaaaaaaaaaaaaaa", project: TIPS, at }));
    const left = leaving(await world(s));
    assert.deepEqual(
      left.rows.get("shared_lead_words")?.map((row) => row.words),
      ["words of LEAD-2026-aaaaaaaaaaaaaaaa"],
    );
  },
});
