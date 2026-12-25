// What leaves of members' leads with an export of the record, what comes back when the copy is put back, and what each
// author is told was left out.
import assert from "node:assert/strict";
import { canonicalJson } from "@civicsmith/kernel-grammar";
import {
  append as appendRow,
  askHold,
  bindPackage,
  closeRestoration,
  type ExportedTombstone,
  type Exporter,
  exportRows,
  exportTables,
  exportTombstones,
  isNewCopy,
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
  answeredAfter,
  carryLook,
  expungeWords,
  forgetLookWords,
  type LeadId,
  LOOKS_PACKAGE,
  leadsLeftOut,
  listLeads,
  logOpened,
  looksRebuild,
  looksUnder,
  readLead,
  recordLead,
  recordLeadLook,
  shareLead,
} from "../../contract.ts";
import {
  absent,
  actor,
  ask,
  byScheduler,
  type CallerName,
  capture,
  id,
  instant,
  inTx,
  logged,
  MINUTE,
  OPENED,
  refusedWith,
  rowsHeld,
  STEPS,
  searched,
  show,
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
/** The rows that leave of one part of the leads shared, each as its own table holds it. */
const partOf = (left: Left, part: string): readonly Row[] =>
  (left.rows.get("shared_lead") ?? []).filter((row) => row.part === part).map((row) => JSON.parse(String(row.row)));
const PARTS = ["lead", "lead_words", "lead_share", "share_reason", "lead_look", "lead_look_words", "lead_answered"];
const count = (left: Left): Readonly<Record<string, number>> =>
  Object.fromEntries(PARTS.map((part) => [part, partOf(left, part).length]));

const ATTRIBUTION = { producedBy: { component: LOOKS_PACKAGE.name, version: "0.1.0" }, actor: actor("operator") };

/** Puts what left into a new and empty store over the same object, as a composition root would: looks has started. */
async function putBack(s: DurableObjectState, left: Left): Promise<World> {
  await s.storage.deleteAll();
  const w = await world(s, { startedAt: OPENED + 60 * MINUTE });
  const restorer = value(nameRestorer(w.store, LOOKS_PACKAGE.name));
  const tables = [...left.rows.keys()].map((table) => ({
    scope: "corpus" as const,
    owner: LOOKS_PACKAGE.name,
    table,
  }));
  assert.ok(isNewCopy(restorer, tables), "starting looks leaves every table that travels empty");
  value(
    openRestoration(
      restorer,
      tables.map((table) => ({
        ...table,
        step: LOOKS_PACKAGE.tables.find((one) => one.name === table.table)?.migrations.length ?? 0,
      })),
      [],
    ),
  );
  for (const table of tables) value(restoreRows(restorer, ATTRIBUTION, table, 0, left.rows.get(table.table) ?? []));
  value(restoreTombstones(restorer, ATTRIBUTION, "corpus", 0, left.markers));
  while (!value(closeRestoration(restorer)));
  return w;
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
      // canon:1ddnn4 — Counts of a member's leads and of indeterminate-marker reads are not published; the log's tallies are taken through the viewer's sight
      await look(w, mine, "found in private", FOUND);
      const untold = [...leaving(w, exporter).rows].filter(([, rows]) => rows.length > 0);
      assert.deepEqual(untold, [], "no table tells of a private lead, nor that a look on one was answered");
      await share(w, shared);
      const late = await look(w, shared, "found it", FOUND, "cy");
      const left = leaving(w, exporter);
      assert.deepEqual(count(left), {
        lead: 1,
        lead_words: 1,
        lead_share: 1,
        share_reason: 1,
        lead_look: 2,
        lead_look_words: 2,
        lead_answered: 1,
      });
      assert.deepEqual(
        partOf(left, "lead_answered").map((row) => [row.earlier, row.found, row.position]),
        [[early, late, w.clock.now()]],
        "its place in the feed is when it was answered, and counts nothing",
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
      const { lead, lead_look, lead_words, lead_look_words, share_reason } = count(left);
      assert.deepEqual([lead, lead_look], [1, 1], "that it was written, and looked into, stays");
      assert.deepEqual([lead_words, lead_look_words, share_reason], [0, 0, 0]);
      assert.deepEqual(
        left.markers.map((marker) => [marker.table, marker.key]),
        [
          ["shared_lead", { part: "lead_words", id: shared, lead: shared }],
          ["shared_lead", { part: "share_reason", id: TIPS, lead: shared }],
          ["shared_lead", { part: "lead_look_words", id: on, lead: shared }],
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
      const last = answeredAfter(old.looks, null, 10).next;

      const w = await putBack(s, leaving(old));
      assert.equal(rebuild(w), 3, "as many rows a call as one call may write");
      assert.deepEqual(looksRebuild(w.looks).inPart?.toSorted(), PARTS.toSorted());
      // canon:kj10z9 — A hidden project's run never moves the earliest-look date
      assert.equal(logOpened(w.looks).first, instant(OPENED), "the log was opened when the old one was");
      assert.deepEqual([await read(w, shared), await read(w, shared, "cy"), await read(w, mute)], before);
      refusedWith(await ask(w, "ann", readLead, { lead: mine, after: null, limit: 1 }), "lead_unknown");
      assert.equal(rebuild(w), 3);
      const list = value(await ask(w, "ann", listLeads, { after: null, limit: 200 }));
      assert.equal(list.items.length, 52, "asked again, it writes nothing twice");
      await look(w, shared, "not there today");
      const again = await look(w, shared, "read it again", FOUND);
      const { answered } = answeredAfter(w.looks, last, 10);
      assert.deepEqual(
        answered.map((one) => one.found),
        [again],
        "a reader of the feed goes on from its place",
      );
      assert.equal(count(leaving(w)).lead_look, 4, "and what is looked into since leaves too");
    },

  // canon:arfq6z — What each level's looks record
  "a run's searches of the open web leave without words, and in a copy put back each is read as it was": async (s) => {
    const old = await world(s);
    const withWords = { kind: "web_search", engine: "exa", words: "towing contract" };
    const subject = withWords as unknown as ReturnType<typeof searched>["subject"];
    for (const state of ["looked_absent", "partial", "looked_absent"] as const)
      logged(old, searched(old, { state, subject }), "run1");
    const under = (w: World) => {
      show(w, "run RUN-1", "ann");
      return value(looksUnder(w.looks, w.ctx.ann, { kind: "run", act: id("RUN-1") }, null, 10)).items;
    };
    const before = under(old);
    assert.equal(before.length, 3);
    const left = leaving(old);
    assert.deepEqual(left.rows.get("look_words"), []);
    assert.ok(!JSON.stringify([...left.rows]).includes("towing"));
    const w = await putBack(s, left);
    rebuild(w);
    assert.deepEqual(under(w), before);
    logged(w, searched(w, { state: "partial" }), "run1");
    assert.deepEqual(answeredAfter(w.looks, null, 10).answered, []);
  },

  // canon:2tmbhk — Expunging reaches history and its manifest, leaving a tombstone
  "in a copy put back a look handed over is recorded without the words of a document expunged before, though none were held then":
    async (s) => {
      const old = await world(s);
      const { document } = capture(old, "complaint");
      value(
        await askHold(old.intakeStore, { form: "whole" }, (hold) =>
          inTx(old, (tx) =>
            forgetLookWords(old.looks, tx, document, { ground: "unlawful_to_hold" }, old.ctx.ann.caller, hold),
          ),
        ),
      );
      const w = await putBack(s, leaving(old));
      rebuild(w);
      const subject = { kind: "reference", reference: "Jane Roe", document } as const;
      const given = absent(w, { level: "meaning", authority: { kind: "extraction", document }, subject });
      value(carryLook(w.looks, STEPS, "m-1", byScheduler(w), given));
      assert.ok(!rowsHeld(s).includes("Jane Roe"));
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

  // canon:awqq55 — A full export takes the leads shared with a project, and leaves out private ones
  "a lead that many looks were made on leaves with every one of them once it is shared, and comes back with them":
    async (s) => {
      const old = await world(s);
      const lead = await write(old, "a towing contract");
      for (let n = 0; n < 101; n += 1) await look(old, lead, `look ${n}`);
      await look(old, lead, "found it", FOUND);
      await share(old, lead);
      const left = leaving(old);
      const { lead_look, lead_look_words, lead_answered } = count(left);
      assert.deepEqual([lead_look, lead_look_words, lead_answered], [102, 102, 101]);
      const before = await read(old, lead);
      const w = await putBack(s, left);
      rebuild(w);
      assert.deepEqual(await read(w, lead), before);
    },

  // canon:h6t7f0 — Every change to a package's tables ships with its migration
  "a lead shared before an export took any leaves once looks has started again, with the looks made on it and which were answered":
    async (s) => {
      const clock = { now: () => OPENED };
      const randomness = { fill: (bytes: Uint8Array) => void crypto.getRandomValues(bytes) };
      const store = value(openStore(s.storage, value(parseStoreName("oakland-team")), clock, randomness));
      const tables = LOOKS_PACKAGE.tables.filter((one) => one.name !== "shared_lead");
      const earlier = value(bindPackage(store, { ...LOOKS_PACKAGE, tables }));
      const add = (name: string, row: Row) =>
        value(
          transact(earlier, ATTRIBUTION, (tx) =>
            appendRow(tx, tables.find((one) => one.name === name) as TableDeclaration, row),
          ),
        );
      const at = instant(OPENED);
      const [shared, mine] = ["LEAD-2026-aaaaaaaaaaaaaaaa", "LEAD-2026-bbbbbbbbbbbbbbbb"];
      for (const id of [shared, mine]) {
        add("lead", { id, author: "ann", at, ms: OPENED });
        add("lead_words", { lead: id, words: `words of ${id}`, locator: null });
        const subject = canonicalJson({ kind: "lead", lead: id });
        for (const [n, state] of ["looked_absent", "present"].entries()) {
          const row = {
            id: `look-${n}-${id}`,
            at,
            ms: OPENED + n,
            made_by: "ann",
            class: "interface",
            level: "internet",
          };
          const what = {
            authority: subject,
            authority_key: subject,
            subject,
            subject_key: subject,
            state,
            governed: 0,
          };
          const none = { condition: null, bound: null, ends_run: 0, result: null, change: null, detail: null };
          add("lead_look", { ...row, ...what, ...none, homes: "{}", recorded_at: at });
          add("lead_look_words", { look: row.id, words: `looked ${n}` });
        }
        const pair = { earlier: `look-0-${id}`, found: `look-1-${id}` };
        add("lead_answered", { ...pair, found_at: at, position: id === shared ? 1 : 2 });
      }
      add("lead_share", { lead: shared, project: TIPS, at });
      const left = leaving(await world(s));
      assert.deepEqual(
        partOf(left, "lead_words").map((row) => row.words),
        [`words of ${shared}`],
      );
      assert.deepEqual(
        partOf(left, "lead_look_words").map((row) => row.look),
        [`look-0-${shared}`, `look-1-${shared}`],
      );
      assert.deepEqual(count(left).lead_look, 2);
      assert.deepEqual(
        partOf(left, "lead_answered").map((row) => row.found),
        [`look-1-${shared}`],
      );
    },
});
