// What an expunging or a purge does to an export being taken: what was taken of it is told as to be destroyed and taken
// again, a marker stands in its place, and nothing hints at a removal in a table that never leaves.
import assert from "node:assert/strict";
import type { Id } from "@civicsmith/kernel-grammar";
import { parseStoreName, purge, sql } from "@civicsmith/kernel-store";
import { casesObject } from "@civicsmith/workers-test/cases";
import {
  completeExport,
  EXPORT_READINGS,
  exportLog,
  exportProgress,
  makeManifest,
  readMarkers,
  takeFile,
  takeMarkers,
  takePage,
  verifyExport,
} from "../../contract.ts";
import {
  act,
  BODY,
  BULK,
  bulk,
  bytesOf,
  digestOf,
  fill,
  Holder,
  LISTING,
  looked,
  PROBE,
  PROBE_READINGS,
  refusedWith,
  remove,
  SECRET,
  store,
  VERSION,
  value,
  version,
  type World,
  world,
  write,
  wrote,
} from "./support.ts";

const READINGS = [EXPORT_READINGS, PROBE_READINGS];

const progressOf = async (w: World, holder: Holder) => {
  const progress = await looked(w, exportProgress, { export: holder.export });
  return {
    removed: progress.tables.filter((one) => one.removed).map((one) => String(one.table)),
    stale: progress.markers.filter((one) => one.stale).map((one) => one.scope),
    files: progress.files,
  };
};

export const Cases = casesObject({
  // canon:pz0s2d — A row removed as unlawful to hold is not exported; a marker travels in its place
  "a row expunged while an export is taken is taken no more: its table is begun again, a marker stands for it, and its file is told as removed":
    async (s, env) => {
      const w = await world(s, env, { name: "expunged" });
      const { letter } = await fill(w);
      const holder = await (await Holder.begin(w)).everything();
      const fingerprint = await holder.make();
      const id = { export: holder.export };
      assert.deepEqual(await progressOf(w, holder), {
        removed: [],
        stale: [],
        files: { named: 5, taken: 5, removed: 0 },
      });
      await remove(w, VERSION, { item: "ITEM-1", n: 1 });
      await remove(w, BODY, { sha256: digestOf("Draft one.") });
      const told = await progressOf(w, holder);
      assert.deepEqual(told.removed.sort(), ["body", "version"]);
      assert.deepEqual(told.stale, ["corpus"]);
      refusedWith(await act(w, completeExport, { ...id, fingerprint }), "export_incomplete");
      refusedWith(await act(w, makeManifest, id), "export_incomplete");
      const place = { ...id, scope: "corpus", owner: PROBE, table: "version" };
      refusedWith(await act(w, takePage, { ...place, index: 1 }), "page_out_of_order", "only from its first page");
      await holder.table(VERSION);
      await holder.table(BODY);
      const removed = (await holder.listed()).filter((one) => one.removed);
      assert.deepEqual(removed, [{ files: "captured", sha256: letter, next: null, removed: true }]);
      const file = { ...id, files: "captured", sha256: letter, offset: 0 };
      refusedWith(await act(w, takeFile, file), "file_unnamed");
      refusedWith(await act(w, makeManifest, id), "export_incomplete", "the markers are still to be asked again");
      await holder.markers("corpus");
      await holder.everyFile();
      assert.deepEqual(await progressOf(w, holder), {
        removed: [],
        stale: [],
        files: { named: 4, taken: 4, removed: 1 },
      });
      const mended = await holder.make();
      assert.notEqual(mended, fingerprint);
      const held = [...holder.pages.values()].join();
      for (const gone of ["Draft one.", String(letter)]) assert.ok(!held.includes(gone), gone);
      const given = { copy: holder.copy(), readings: READINGS, expects: holder.tables, fingerprint: mended };
      const verdict = value(await verifyExport(given));
      assert.deepEqual("findings" in verdict ? verdict.findings.listed : [], []);
      assert.equal(verdict.verdict, "verified");
      assert.equal("counts" in verdict && verdict.counts.markers, 2);
    },

  // canon:pz0s2d — A row removed as unlawful to hold is not exported; a marker travels in its place
  "a row expunged before its table is taken asks nothing of what was, and only markers left since are asked again":
    async (s, env) => {
      const w = await world(s, env, { name: "expunged-early" });
      await fill(w);
      await remove(w, BULK, { id: 1 });
      const holder = await Holder.begin(w);
      await holder.markers("corpus");
      await remove(w, BULK, { id: 2 });
      assert.deepEqual((await progressOf(w, holder)).stale, ["corpus"]);
      assert.deepEqual((await progressOf(w, holder)).removed, []);
      await holder.table(BULK);
      const taken = await wrote(w, takeMarkers, { export: holder.export, scope: "corpus", index: 0 });
      const markers = value(readMarkers(holder.export as never, taken.page, taken.body));
      assert.deepEqual(
        markers.map(({ owner, table, key, ground, by }) => ({ owner, table, key, ground, by })),
        [1, 2].map((id) => ({
          owner: PROBE,
          table: "bulk",
          key: { id },
          ground: { ground: "unlawful_to_hold" },
          by: "ann",
        })),
      );
      assert.deepEqual(await progressOf(w, holder), {
        removed: [],
        stale: [],
        files: { named: 0, taken: 0, removed: 0 },
      });
    },

  // canon:xvmk0h — A source's records are exempt from purge and never leak
  // canon:j69h1r — An export carries every declared table by its export class, naming what travels without rows
  "a removal in a table that never leaves shows nowhere, and a full page of markers before it is the last": async (
    s,
    env,
  ) => {
    const w = await world(s, env, { name: "withheld" });
    write(w, ...Array.from({ length: 1000 }, (_, i) => bulk(i, "x")));
    write(
      w,
      ...["S-1", "S-2", "S-3"].map((id) => sql`INSERT INTO ${SECRET} (id, secret, item) VALUES (${id}, 'x', 'ITEM-1')`),
    );
    await remove(w, SECRET, { id: "S-1" });
    await remove(w, BULK, ...Array.from({ length: 1000 }, (_, i) => ({ id: i })));
    await remove(w, SECRET, { id: "S-2" });
    const holder = await (await Holder.begin(w)).everything();
    const page = await wrote(w, takeMarkers, { export: holder.export, scope: "corpus", index: 0 });
    assert.deepEqual([page.page.markers, page.last], [1000, true]);
    const fingerprint = await holder.make();
    await remove(w, SECRET, { id: "S-3" });
    assert.deepEqual(await progressOf(w, holder), {
      removed: [],
      stale: [],
      files: { named: 0, taken: 0, removed: 0 },
    });
    const said = JSON.stringify([holder.manifest, holder.parts, ...holder.pages.values()]);
    assert.ok(!said.includes("S-1") && !said.includes("S-2"));
    // One more that travels, and the last page is asked again and then the one after it.
    write(w, bulk(2000, "x"));
    await remove(w, BULK, { id: 2000 });
    const again = await wrote(w, takeMarkers, { export: holder.export, scope: "corpus", index: 0 });
    assert.deepEqual([again.last, again.body === page.body], [false, true]);
    const next = await wrote(w, takeMarkers, { export: holder.export, scope: "corpus", index: 1 });
    assert.deepEqual([next.page.markers, next.last], [1, true]);
    refusedWith(await act(w, completeExport, { export: holder.export, fingerprint }), "export_incomplete");
  },

  // canon:0c6kn6 — Purge
  "a purge of one bundle has its tables taken again, and leaves a history the check finds whole": async (s, env) => {
    const w = await world(s, env, { name: "purged-one" });
    await fill(w);
    const holder = await (await Holder.begin(w)).everything();
    await holder.make();
    const name = value(parseStoreName("purged-one"));
    value(await purge(w.database, name, { form: "bundle", bundle: "ITEM-1" as Id<string> }));
    const told = await progressOf(w, holder);
    assert.deepEqual([told.removed.sort(), told.stale], [["head", "version"], []]);
    for (const one of holder.tables.filter((each) => told.removed.includes(String(each.table))))
      await holder.table(one);
    await holder.everyFile();
    const fingerprint = await holder.make();
    const given = { copy: holder.copy(), readings: READINGS, expects: holder.tables, fingerprint };
    assert.equal(value(await verifyExport(given)).verdict, "verified");
  },

  // canon:0c6kn6 — Purge
  // canon:pg8wrt — Every full export is recorded and every administrator is told
  "a purge of the whole store ends every export, a sealed one's manifest too, and the log stands": async (s, env) => {
    const w = await world(s, env, { name: "purged-whole" });
    await fill(w);
    const holder = await (await Holder.begin(w)).everything();
    const fingerprint = await holder.make();
    value(await act(w, completeExport, { export: holder.export, fingerprint }));
    value(await purge(w.database, value(parseStoreName("purged-whole")), { form: "whole" }));
    const id = { export: holder.export };
    refusedWith(await act(w, makeManifest, id), "export_ended");
    refusedWith(await act(w, exportProgress, id), "export_ended");
    const { entries } = await looked(w, exportLog, { after: null }, "admin");
    assert.equal(entries[0]?.completed?.fingerprint, fingerprint);
    assert.ok((entries[0]?.taken.rows ?? 0) > 0);
  },

  // canon:pz0s2d — A row removed as unlawful to hold is not exported; a marker travels in its place
  "once completed, a removal is still told, the sealed manifest stands, and the page it was on is answered no more":
    async (s, env) => {
      const w = await world(s, env, { name: "after-sealing" });
      const { letter } = await fill(w);
      const holder = await (await Holder.begin(w)).everything();
      const fingerprint = await holder.make();
      const sealed = { export: holder.export, fingerprint };
      value(await act(w, completeExport, sealed));
      await remove(w, BULK, { id: 1 });
      const told = await progressOf(w, holder);
      assert.deepEqual([told.removed, told.stale], [["bulk"], ["corpus"]]);
      const place = { export: holder.export, scope: "corpus", owner: PROBE, table: "bulk", index: 0 };
      refusedWith(await act(w, takePage, place), "changed_since");
      refusedWith(await act(w, takeMarkers, { export: holder.export, scope: "corpus", index: 0 }), "changed_since");
      assert.equal((await wrote(w, makeManifest, { export: holder.export })).fingerprint, fingerprint);
      assert.deepEqual((await progressOf(w, holder)).removed, ["bulk"]);
      const file = { export: holder.export, files: "captured", sha256: letter, offset: 0 };
      value(await act(w, takeFile, file));
      await remove(w, VERSION, { item: "ITEM-1", n: 1 });
      refusedWith(await act(w, takeFile, file), "changed_since");
    },

  // canon:pz0s2d — A row removed as unlawful to hold is not exported; a marker travels in its place
  "a file is handed over no more from the moment its row is expunged, and one another row names once its page is taken anew":
    async (s, env) => {
      const w = await world(s, env, { name: "expunged-file" });
      const early = await store(w, bytesOf("early"));
      const late = await store(w, bytesOf("late"));
      const elsewhere = await store(w, bytesOf("elsewhere"));
      write(
        w,
        version("A", 1, [["captured", early, 5]]),
        version("Z", 1, [["captured", late, 4]]),
        sql`INSERT INTO ${LISTING} (whole, n, parts) VALUES (${digestOf("w")}, 1, ${JSON.stringify([elsewhere])})`,
      );
      const holder = await Holder.begin(w);
      await holder.table(VERSION);
      await holder.table(LISTING);
      const asked = (sha256: string) =>
        act(w, takeFile, { export: holder.export, files: "captured", sha256, offset: 0 });
      await remove(w, VERSION, { item: "Z", n: 1 });
      assert.deepEqual((await progressOf(w, holder)).removed, ["version"]);
      refusedWith(await asked(late), "file_unnamed", "its row is gone");
      refusedWith(await asked(early), "file_unnamed", "whether its row stands is not known until it is read again");
      assert.equal(value(await asked(elsewhere)).written.holding, "whole", "a table that lost no row names it");
      assert.equal((await holder.page(VERSION, 0)).last, true);
      assert.equal(value(await asked(early)).written.holding, "whole");
      refusedWith(await asked(late), "file_unnamed");
    },

  // canon:pz0s2d — A row removed as unlawful to hold is not exported; a marker travels in its place
  "while a table is taken again, a file is answered only where a page already taken anew names it": async (s, env) => {
    const w = await world(s, env, { name: "midway" });
    const early = await store(w, bytesOf("early"));
    const late = await store(w, bytesOf("late"));
    write(
      w,
      version("A", 1, [["captured", early, 5]]),
      ...Array.from({ length: 1100 }, (_, i) => version("M", i + 1)),
      version("Z", 1, [["captured", late, 4]]),
    );
    const holder = await Holder.begin(w);
    await holder.table(VERSION);
    await remove(w, VERSION, { item: "Z", n: 1 });
    assert.equal((await holder.page(VERSION, 0)).last, false);
    const asked = (sha256: string) => act(w, takeFile, { export: holder.export, files: "captured", sha256, offset: 0 });
    assert.equal(value(await asked(early)).written.holding, "whole");
    refusedWith(await asked(late), "file_unnamed");
  },

  // canon:p3qz7g — Exported rows travel in pages, each fingerprinted, fetched, checked and resumed alone
  "a file told as removed and destroyed is taken again from its start when a row names it again": async (s, env) => {
    const w = await world(s, env, { name: "named-again" });
    const { letter } = await fill(w);
    const holder = await (await Holder.begin(w)).everything();
    await remove(w, VERSION, { item: "ITEM-1", n: 1 });
    await holder.table(VERSION);
    await holder.markers("corpus");
    await holder.everyFile();
    assert.equal(holder.files.has(`captured ${letter}`), false, "told as removed, and destroyed");
    write(w, version("ITEM-3", 1, [["captured", letter, 24]]));
    await holder.table(VERSION);
    const listed = (await holder.listed()).find((one) => one.sha256 === letter);
    assert.deepEqual([listed?.next, listed?.removed], [0, false]);
    assert.deepEqual((await progressOf(w, holder)).files, { named: 5, taken: 4, removed: 0 });
    refusedWith(await act(w, makeManifest, { export: holder.export }), "export_incomplete");
    // Expunged again before it is asked for, it is told again: the holder may not have destroyed it the first time.
    await remove(w, VERSION, { item: "ITEM-3", n: 1 });
    await holder.table(VERSION);
    assert.equal((await holder.listed()).find((one) => one.sha256 === letter)?.removed, true);
    write(w, version("ITEM-3", 1, [["captured", letter, 24]]));
    await holder.table(VERSION);
    await holder.markers("corpus");
    await holder.everyFile();
    const fingerprint = await holder.make();
    const given = { copy: holder.copy(), readings: READINGS, expects: holder.tables, fingerprint };
    assert.equal(value(await verifyExport(given)).verdict, "verified");
  },

  // canon:pz0s2d — A row removed as unlawful to hold is not exported; a marker travels in its place
  "a file only the removed row named and never handed over is listed no more, and one still named elsewhere stays":
    async (s, env) => {
      const w = await world(s, env, { name: "shared-file" });
      const shared = await store(w, bytesOf("shared"));
      const alone = await store(w, bytesOf("alone"));
      write(
        w,
        version("ITEM-1", 1, [
          ["captured", shared, 6],
          ["captured", alone, 5],
        ]),
        version("ITEM-2", 1, [["captured", shared, 6]]),
      );
      const holder = await Holder.begin(w);
      await holder.table(VERSION);
      assert.equal((await holder.listed()).length, 2);
      await remove(w, VERSION, { item: "ITEM-1", n: 1 });
      await holder.table(VERSION);
      assert.deepEqual(
        (await holder.listed()).map((one) => [one.sha256, one.removed]),
        [[shared, false]],
      );
    },
});
