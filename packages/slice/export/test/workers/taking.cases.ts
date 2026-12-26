// Taking an export: what a beginning states, how pages are taken, resumed and taken again, and a copy checked whole.
import assert from "node:assert/strict";
import { bindItemPackage, createItemCatalog } from "@civicsmith/kernel-notice";
import { bindOpsPackage, createOps } from "@civicsmith/kernel-ops";
import { sql } from "@civicsmith/kernel-store";
import { casesObject } from "@civicsmith/workers-test/cases";
import * as contract from "../../contract.ts";
import {
  beginExport,
  completeExport,
  EXPORT_ITEMS,
  EXPORT_PACKAGE,
  EXPORT_READINGS,
  exportFiles,
  exportProgress,
  makeManifest,
  manifestPart,
  readingsUnready,
  readPage,
  registerOwnerReadings,
  startExport,
  type TableStated,
  takeFile,
  takeMarkers,
  takePage,
  takeRendering,
  takeSourcePage,
  verifyExport,
} from "../../contract.ts";
import {
  AUDIT,
  act,
  BULK,
  bulk,
  CACHE,
  fill,
  Holder,
  looked,
  PROBE,
  PROBE_READINGS,
  refusedWith,
  remove,
  SECRET,
  TABLES,
  table,
  VERSION,
  value,
  version,
  world,
  write,
  wrote,
} from "./support.ts";

const named = (tables: readonly TableStated[]) =>
  new Map(tables.filter((one) => one.owner === PROBE).map((one) => [String(one.table), one]));

export const Cases = casesObject({
  // canon:hv0erp — An export carries its own manifest and is checked on both sides
  // canon:4e3p4d — In corpus export each scope exports its part, and the verifier checks hashes across the whole
  "a record taken whole is verified by whoever holds the log's fingerprint and the tables expected, and is then sealed":
    async (s, env) => {
      const w = await world(s, env, { name: "taken-whole" });
      const { whole, edition } = await fill(w);
      const holder = await (await Holder.begin(w)).everything();
      const fingerprint = await holder.make();
      const verdict = value(
        await verifyExport({
          copy: holder.copy(),
          readings: [EXPORT_READINGS, PROBE_READINGS],
          expects: holder.tables,
          fingerprint,
        }),
      );
      assert.deepEqual("findings" in verdict ? verdict.findings.listed : [], []);
      assert.equal(verdict.verdict, "verified");
      assert.deepEqual(verdict.unchecked, []);
      assert.equal(verdict.fingerprint, fingerprint);
      assert.equal(holder.holdings.get(`captured ${whole}`), "in_parts");
      assert.equal(holder.holdings.get(`published ${edition}`), "whole");
      const sealed = await wrote(w, completeExport, { export: holder.export, fingerprint });
      assert.equal(sealed.fingerprint, fingerprint);
    },

  // canon:j69h1r — An export carries every declared table by its export class, naming what travels without rows
  "a beginning states every table: with rows under its class, by its rule, or never leaving and nothing more, those naming others last":
    async (s, env) => {
      const w = await world(s, env);
      await fill(w);
      const { tables, ends } = await wrote(w, beginExport, { reason: "Leaving." });
      assert.equal(ends, "2027-01-05T09:30:00.000Z");
      const probe = named(tables);
      const at = { scope: "corpus", owner: PROBE };
      assert.deepEqual(probe.get("audit"), {
        ...at,
        table: "audit",
        carried: "rows",
        class: "administrators_only",
        step: 1,
        key: ["id"],
      });
      assert.deepEqual(probe.get("cache"), {
        ...at,
        table: "cache",
        carried: "rule",
        class: "exported",
        derivedFrom: ["version"],
      });
      assert.deepEqual(probe.get("secret"), { ...at, table: "secret", carried: "none", class: "never" });
      // Declared first, the tables of texts and of parts are advised last, after those of histories.
      assert.deepEqual([...probe.keys()].slice(-3), ["version", "body", "listing"]);
      assert.ok(tables.some((one) => one.table === "log" && one.class === "administrators_only"));
      assert.ok(tables.some((one) => one.table === "run" && one.carried === "none"));
    },

  // canon:j69h1r — An export carries every declared table by its export class, naming what travels without rows
  "a table that carries no rows, or is not declared, hands over none": async (s, env) => {
    const w = await world(s, env);
    await fill(w);
    const holder = await Holder.begin(w);
    const page = (of: string, scope = "corpus") =>
      act(w, takePage, { export: holder.export, scope, owner: PROBE, table: of, index: 0 });
    refusedWith(await page(String(SECRET.name)), "rows_withheld");
    refusedWith(await page(String(CACHE.name)), "rows_withheld");
    refusedWith(await page("nothing"), "table_unknown");
    refusedWith(await page("bulk", "meaning"), "table_unknown");
    refusedWith(await page("bulk", "nowhere"), "table_unknown");
  },

  // canon:j69h1r — An export carries every declared table by its export class, naming what travels without rows
  "a table that leaves only locked is named by the copy with its class, and hands over none": async (s, env) => {
    const links = table("links", "leaves_locked", ["id"], "id TEXT PRIMARY KEY, said TEXT");
    const w = await world(s, env, { name: "kept-back", tables: [...TABLES, links] });
    await fill(w);
    write(w, sql`INSERT INTO ${links} (id, said) VALUES ('one', 'who gave it'), ('gone', 'who gave it')`);
    await remove(w, links, { id: "gone" });
    const holder = await (await Holder.begin(w)).everything();
    const place = { scope: "corpus", owner: PROBE, table: "links" } as const;
    refusedWith(await act(w, takePage, { export: holder.export, ...place, index: 0 }), "rows_withheld");
    await holder.make();
    const { manifest } = await wrote(w, makeManifest, { export: holder.export });
    assert.deepEqual(named(manifest.tables).get("links"), { ...place, carried: "none", class: "leaves_locked" });
    assert.equal(manifest.counts.markers, 0);
  },

  // canon:p3qz7g — Exported rows travel in pages, each fingerprinted, fetched, checked and resumed alone
  "pages are taken in order, and a page asked again after the table changed drops the later ones that no longer follow":
    async (s, env) => {
      const w = await world(s, env);
      write(w, ...Array.from({ length: 2500 }, (_, i) => bulk(i + 10, `row ${i}`)));
      const holder = await Holder.begin(w);
      const page = (index: number) =>
        act(w, takePage, { export: holder.export, scope: "corpus", owner: PROBE, table: "bulk", index });
      refusedWith(await page(1), "page_out_of_order", "the first is taken first");
      const first = await holder.page(BULK, 0);
      assert.deepEqual([first.page.rows, first.last, first.dropped], [1000, false, 0]);
      refusedWith(await page(2), "page_out_of_order", "a page is not passed over");
      await holder.page(BULK, 1);
      const last = await holder.page(BULK, 2);
      assert.deepEqual([last.page.rows, last.last], [500, true]);
      refusedWith(await page(3), "page_out_of_order", "none is past the last");
      assert.deepEqual((await holder.page(BULK, 1)).dropped, 0, "asked again unchanged, a page drops nothing");
      write(w, sql`UPDATE ${BULK} SET held = 'changed' WHERE id = 10`);
      const changed = await holder.page(BULK, 0);
      assert.equal(changed.dropped, 0, "a row changed in place leaves the next page following");
      assert.notEqual(changed.page.fingerprint, first.page.fingerprint);
      write(w, bulk(1, "in front"));
      const moved = await holder.page(BULK, 0);
      assert.equal(moved.dropped, 2);
      const progress = await looked(w, exportProgress, { export: holder.export });
      const one = progress.tables.find((each) => each.table === "bulk");
      assert.deepEqual([one?.pages, one?.done, one?.removed], [1, false, false]);
      assert.equal(await holder.table(BULK), 3);
    },

  // canon:j69h1r — An export carries every declared table by its export class, naming what travels without rows
  // canon:hv0erp — An export carries its own manifest and is checked on both sides
  "a table whose rows moved while it was read is taken again, and one that never held still is told of by the manifest and the check":
    async (s, env) => {
      const w = await world(s, env, { name: "moving" });
      write(w, ...Array.from({ length: 1500 }, (_, i) => bulk(i + 10, `row ${i}`)));
      const holder = await (await Holder.begin(w)).everything();
      const moved = async () => {
        const { tables } = await looked(w, exportProgress, { export: holder.export });
        return tables.filter((one) => one.moved).map((one) => [String(one.table), one.removed]);
      };
      // A row ahead of the reading is given a key behind it, once between the two pages.
      const takeMoving = async (from: number) => {
        await holder.page(BULK, 0);
        write(w, sql`UPDATE ${BULK} SET id = ${from + 5000} WHERE id = ${from}`);
        await holder.page(BULK, 1);
      };
      const check = async () => {
        const fingerprint = await holder.make();
        const readings = [EXPORT_READINGS, PROBE_READINGS];
        return value(await verifyExport({ copy: holder.copy(), readings, expects: holder.tables, fingerprint }));
      };
      assert.deepEqual(await moved(), []);
      assert.equal((await check()).verdict, "verified");
      await takeMoving(10);
      assert.deepEqual(await moved(), [["bulk", false]]);
      refusedWith(await act(w, makeManifest, { export: holder.export }), "export_incomplete");
      await takeMoving(11);
      assert.deepEqual(await moved(), [["bulk", false]]);
      await takeMoving(12);
      assert.deepEqual(await moved(), [], "it is not asked without end");
      const told = await check();
      assert.equal(told.verdict, "verified_with_remarks");
      assert.deepEqual(told.remarks.listed, [
        { code: "table_unsettled", at: { scope: "corpus", owner: PROBE, table: "bulk" } },
      ]);
      // Taken whole again while it holds still, it is told of no longer.
      assert.equal(await holder.table(BULK), 2);
      assert.equal((await check()).verdict, "verified");
      // A page read again unchanged stands beside one read anew at the same count.
      write(w, sql`DELETE FROM ${BULK} WHERE id = 1400`);
      await holder.page(BULK, 0);
      await holder.page(BULK, 1);
      assert.equal((await check()).verdict, "verified");
    },

  // canon:hv0erp — An export carries its own manifest and is checked on both sides
  "an act that writes in two tables on either side of their reading is told of, had whole by taking the first again, and named by the copy where it never is":
    async (s, env) => {
      const w = await world(s, env, { name: "apart" });
      write(w, ...Array.from({ length: 1500 }, (_, i) => bulk(i + 10, `row ${i}`)));
      const holder = await (await Holder.begin(w)).everything();
      const both = (id: number) =>
        write(w, bulk(id, "said in both"), sql`INSERT INTO ${AUDIT} (id, act) VALUES (${`A-${id}`}, 'said in both')`);
      const written = async () => {
        const { tables } = await looked(w, exportProgress, { export: holder.export });
        return tables.filter((one) => one.written).map((one) => String(one.table));
      };
      const check = async () => {
        const fingerprint = await holder.make();
        const readings = [EXPORT_READINGS, PROBE_READINGS];
        const verdict = value(
          await verifyExport({ copy: holder.copy(), readings, expects: holder.tables, fingerprint }),
        );
        return [verdict.verdict, verdict.remarks.listed, fingerprint] as const;
      };
      const apart = [{ code: "table_apart", at: { scope: "corpus", owner: PROBE, table: "bulk" } }];
      assert.deepEqual(await written(), []);
      both(5001);
      await holder.table(AUDIT);
      assert.deepEqual(await written(), ["bulk"]);
      assert.deepEqual((await check()).slice(0, 2), ["verified_with_remarks", apart]);
      // The first page is as it was, and stays; the second has what the act wrote.
      assert.deepEqual(
        [(await holder.page(BULK, 0)).dropped, await written()],
        [0, ["bulk"]],
        "it is not done halfway",
      );
      await holder.page(BULK, 1);
      assert.deepEqual(await written(), []);
      const [verdict, , fingerprint] = await check();
      assert.equal(verdict, "verified");
      // The copy stands at the moment its manifest was made, whatever is written from then on.
      both(5002);
      assert.equal(await holder.make(), fingerprint);
      await holder.table(AUDIT);
      await holder.table(BULK);
      both(5003);
      await holder.table(AUDIT);
      assert.deepEqual(await written(), [], "it is not asked without end");
      const [, remarks, last] = await check();
      assert.deepEqual(remarks, apart);
      await wrote(w, completeExport, { export: holder.export, fingerprint: last });
    },

  // canon:j69h1r — An export carries every declared table by its export class, naming what travels without rows
  "a table whose rows moved while it was taken again since it was written in is asked again as any that moved, though its last page is as it was":
    async (s, env) => {
      const w = await world(s, env, { name: "rewriting" });
      write(w, ...Array.from({ length: 1500 }, (_, i) => bulk(i * 10 + 10, `row ${i}`)));
      const holder = await (await Holder.begin(w)).everything();
      // A row is given another key among those of the first page, so the second is as it was.
      let key = 10;
      const move = () => write(w, sql`UPDATE ${BULK} SET id = ${key + 1} WHERE id = ${key++}`);
      const told = async () => {
        const { tables } = await looked(w, exportProgress, { export: holder.export });
        const one = tables.find((each) => each.table === "bulk");
        return [one?.moved, one?.written];
      };
      move();
      assert.deepEqual(await told(), [false, true]);
      await holder.page(BULK, 0);
      assert.deepEqual(await told(), [true, false], "broken off here, its pages stand at no one moment");
      refusedWith(await act(w, makeManifest, { export: holder.export }), "export_incomplete");
      move();
      assert.equal((await holder.page(BULK, 1)).last, true, "it goes on all the same");
      assert.deepEqual(await told(), [true, false], "the last page settles it");
      refusedWith(await act(w, makeManifest, { export: holder.export }), "export_incomplete");
      assert.equal(await holder.table(BULK), 2);
      assert.deepEqual(await told(), [false, false]);
      // Broken off and begun again from its first page, that is the second time it is asked, and the last.
      move();
      await holder.page(BULK, 0);
      assert.deepEqual(await told(), [true, false]);
      assert.equal((await holder.page(BULK, 0)).dropped, 1);
      move();
      await holder.page(BULK, 1);
      assert.equal((await told())[0], false, "it is not asked without end");
      await holder.make();
      assert.deepEqual((holder.manifest as { unsettled: unknown }).unsettled, [
        { scope: "corpus", owner: PROBE, table: "bulk" },
      ]);
    },

  // canon:p3qz7g — Exported rows travel in pages, each fingerprinted, fetched, checked and resumed alone
  "a page's body reads back as the rows held, under its class, and an empty table has one empty page": async (
    s,
    env,
  ) => {
    const w = await world(s, env);
    write(
      w,
      sql`INSERT INTO ${BULK} (id, held) VALUES (1, ${new Uint8Array([0, 255, 7])}), (2, 0.1), (3, 'é \u{1f30a}'), (4, NULL), (5, 9007199254740991)`,
      sql`INSERT INTO ${AUDIT} (id, act) VALUES ('A-1', 'a sign-in')`,
    );
    const holder = await Holder.begin(w);
    const { page, body } = await holder.page(BULK, 0);
    const read = value(readPage(holder.export as never, page, body));
    assert.deepEqual(read.rows, [
      { id: 1, held: new Uint8Array([0, 255, 7]) },
      { id: 2, held: 0.1 },
      { id: 3, held: "é \u{1f30a}" },
      { id: 4, held: null },
      { id: 5, held: 9007199254740991 },
    ]);
    const audit = await holder.page(AUDIT, 0);
    assert.equal(value(readPage(holder.export as never, audit.page, audit.body)).class, "administrators_only");
    const empty = await holder.page(VERSION, 0);
    assert.deepEqual([empty.page.rows, empty.last], [0, true]);
  },

  "a page holds no more bytes than its bound, save a row larger than it, which travels alone": async (s, env) => {
    const w = await world(s, env);
    write(w, bulk(1, "a".repeat(150_000)), bulk(2, "b".repeat(150_000)), bulk(3, "c".repeat(400_000)), bulk(4, "d"));
    const holder = await Holder.begin(w);
    const rows: number[] = [];
    for (let index = 0; ; index += 1) {
      const taken = await holder.page(BULK, index);
      rows.push(taken.page.rows);
      if (taken.last) break;
    }
    assert.deepEqual(rows, [1, 1, 1, 1]);
  },

  // canon:p3qz7g — Exported rows travel in pages, each fingerprinted, fetched, checked and resumed alone
  "an export goes on after a restart where it stopped, and what was taken stands": async (s, env) => {
    const w = await world(s, env, { name: "restarted" });
    await fill(w);
    const before = await Holder.begin(w);
    const first = before.tables.filter((one) => one.carried === "rows").slice(0, 3);
    for (const one of first) await before.table(one);
    const again = await world(s, env, { name: "restarted", clock: w.clock });
    const progress = await looked(again, exportProgress, { export: before.export });
    assert.equal(progress.tables.filter((one) => one.done).length, 3);
    const after = new Holder(again, before.export, before.tables);
    for (const [key, held] of before.pages) after.pages.set(key, held);
    for (const one of before.tables.filter((each) => each.carried === "rows").slice(3)) await after.table(one);
    for (const scope of ["head", "corpus", "meaning", "project", "published"] as const) await after.markers(scope);
    await after.everyFile();
    const fingerprint = await after.make();
    const readings = [EXPORT_READINGS, PROBE_READINGS];
    const verdict = value(await verifyExport({ copy: after.copy(), readings, expects: after.tables, fingerprint }));
    assert.equal(verdict.verdict, "verified");
  },

  // canon:j69h1r — An export carries every declared table by its export class, naming what travels without rows
  "a table declared while an export is taken is still to be taken, and one whose class changed is taken again, or no more":
    async (s, env) => {
      const w = await world(s, env, { name: "upgraded" });
      const files = await fill(w);
      const holder = await (await Holder.begin(w)).everything();
      await holder.make();
      const late = table("late", "exported", ["id"], "id TEXT PRIMARY KEY");
      const audit = table("audit", "exported", ["id"], "id TEXT PRIMARY KEY, act TEXT");
      const versions = table(
        "version",
        "never",
        ["item", "n"],
        "item TEXT, n INTEGER, base TEXT, files TEXT, body TEXT, PRIMARY KEY (item, n)",
        { bundleColumn: "item" },
      );
      const { version: _, ...others } = PROBE_READINGS.tables;
      const again = await world(s, env, {
        name: "upgraded",
        clock: w.clock,
        tables: [...TABLES.filter((one) => one !== AUDIT && one !== VERSION), audit, versions, late],
        readings: [
          EXPORT_READINGS,
          { ...PROBE_READINGS, tables: { ...others, late: PROBE_READINGS.tables.bulk as never } },
        ],
      });
      const id = { export: holder.export };
      refusedWith(await act(again, makeManifest, id), "export_incomplete");
      const progress = await looked(again, exportProgress, id);
      const state = new Map(progress.tables.map((one) => [String(one.table), [one.pages, one.done]]));
      assert.deepEqual(state.get("late"), [0, false]);
      assert.deepEqual(state.get("audit"), [0, false]);
      assert.equal(state.has("version"), false);
      // Its pages are told as to be destroyed, before anything is made of it and after.
      const version = [{ scope: "corpus", owner: PROBE, table: "version" }];
      assert.deepEqual(progress.uncarried, version);
      const letter = { ...id, files: "captured", sha256: files.letter, offset: 0 };
      refusedWith(await act(again, takeFile, letter), "file_unnamed", "only a row that travels no longer names it");
      const after = new Holder(again, holder.export, holder.tables);
      await after.table(audit);
      await after.table(late);
      // Files only the withheld table's rows named are named no more.
      const manifest = await wrote(again, makeManifest, id);
      assert.equal(manifest.manifest.counts.files, 2, "the parts, which the listing still names");
      const removed = (await after.listed()).filter((one) => one.removed).map((one) => String(one.sha256));
      assert.deepEqual(removed.sort(), [files.letter, files.edition].map(String).sort());
      const { fingerprint } = manifest;
      assert.equal((await wrote(again, makeManifest, id)).fingerprint, fingerprint, "forgotten once, not each time");
      assert.deepEqual((await looked(again, exportProgress, id)).uncarried, version);
      // Declared again as it was, it is taken again from its first page.
      const back = await world(s, env, { name: "upgraded", clock: w.clock });
      const returned = await looked(back, exportProgress, id);
      assert.deepEqual(
        returned.uncarried.map((one) => String(one.table)),
        ["late"],
      );
      const [one] = returned.tables.filter((each) => each.table === "version");
      assert.deepEqual([one?.pages, one?.done], [0, false]);
      await new Holder(back, holder.export, holder.tables).table(VERSION);
    },

  // canon:j69h1r — An export carries every declared table by its export class, naming what travels without rows
  "once completed, a table whose class or key has changed since is answered no more": async (s, env) => {
    const w = await world(s, env, { name: "reclassed" });
    await fill(w);
    const holder = await (await Holder.begin(w)).everything();
    const fingerprint = await holder.make();
    value(await act(w, completeExport, { export: holder.export, fingerprint }));
    const audit = table("audit", "exported", ["id"], "id TEXT PRIMARY KEY, act TEXT");
    const tables = TABLES.map((one) => (one === AUDIT ? audit : one));
    const again = await world(s, env, { name: "reclassed", clock: w.clock, tables });
    const place = { export: holder.export, scope: "corpus", owner: PROBE, index: 0 };
    refusedWith(await act(again, takePage, { ...place, table: "audit" }), "changed_since");
    value(await act(again, takePage, { ...place, table: "bulk" }));
  },

  "pages of markers are taken in order": async (s, env) => {
    const w = await world(s, env);
    const holder = await Holder.begin(w);
    const page = (index: number) => act(w, takeMarkers, { export: holder.export, scope: "head", index });
    refusedWith(await page(1), "page_out_of_order");
    assert.equal(value(await page(0)).written.last, true);
    refusedWith(await page(1), "page_out_of_order", "none is past the last");
  },

  "export starts once, and only with its own hold on the ops": async (s, env) => {
    const w = await world(s, env);
    const ops = createOps(w.clock);
    const other = { name: PROBE, scope: "corpus", tables: [], idKinds: [], dependsOn: [] } as const;
    refusedWith(startExport({ ...w.start, ops: value(bindOpsPackage(ops, other)) }), "op_not_owned");
    const items = value(bindItemPackage(createItemCatalog(), EXPORT_PACKAGE.name, EXPORT_ITEMS));
    const own = { ...w.start, items, ops: value(bindOpsPackage(ops, EXPORT_PACKAGE)) };
    value(startExport(own));
    refusedWith(startExport(own), "op_name_taken");
  },

  // canon:j69h1r — An export carries every declared table by its export class, naming what travels without rows
  "no export begins, and no page of the table is taken, while a table's reading is unstated or misnamed": async (
    s,
    env,
  ) => {
    const { bulk: _, ...others } = PROBE_READINGS.tables;
    const misnamed = { ...PROBE_READINGS, tables: { ...others, secret: PROBE_READINGS.tables.bulk as never } };
    const w = await world(s, env, { name: "unready", readings: [misnamed, EXPORT_READINGS] });
    assert.deepEqual(readingsUnready(w.exporting), [
      { owner: PROBE, table: "bulk", fault: "unstated" },
      { owner: PROBE, table: "secret", fault: "undeclared" },
    ]);
    refusedWith(await act(w, beginExport, { reason: "Leaving." }), "readings_unready");
    refusedWith(registerOwnerReadings(w.exporting, PROBE_READINGS), "slot_closed");
    const ready = await world(s, env, { name: "unready", clock: w.clock });
    assert.deepEqual(readingsUnready(ready.exporting), []);
    refusedWith(registerOwnerReadings(ready.exporting, PROBE_READINGS), "readings_registered");
    const holder = await (await Holder.begin(ready)).everything();
    const fingerprint = await holder.make();
    const again = await world(s, env, { name: "unready", clock: w.clock, readings: [misnamed, EXPORT_READINGS] });
    const place = { export: holder.export, scope: "corpus", owner: PROBE, index: 0 };
    refusedWith(await act(again, takePage, { ...place, table: "bulk" }), "readings_unready");
    value(await act(again, takePage, { ...place, table: "audit" }));
    refusedWith(await act(again, makeManifest, { export: holder.export }), "readings_unready");
    refusedWith(await act(again, completeExport, { export: holder.export, fingerprint }), "readings_unready");
  },

  "a row its owner cannot read travels, is counted unread in its page and the manifest, and is found by the check":
    async (s, env) => {
      const w = await world(s, env, { name: "unread" });
      write(w, version("unreadable", 1), version("ITEM-1", 1));
      const holder = await (await Holder.begin(w)).everything();
      const fingerprint = await holder.make();
      assert.equal((holder.manifest as { counts: { rowsUnread: number } }).counts.rowsUnread, 1);
      const readings = [EXPORT_READINGS, PROBE_READINGS];
      const verdict = value(await verifyExport({ copy: holder.copy(), readings, expects: null, fingerprint }));
      assert.equal(verdict.verdict, "not_verified");
      assert.deepEqual("findings" in verdict && verdict.findings.listed.map((one) => one.code), ["row_unreadable"]);
    },

  // canon:cvdzrd — A full export of the working record needs the root of trust
  // canon:xtkpkf — The operator's bearer token reaches the ops as the operator's class
  "an administrator's session, a member's and the scheduler are refused as classes, whatever they ask": async (
    s,
    env,
  ) => {
    const w = await world(s, env);
    // Those a member's session is admitted to, and the kinds of item, which are no ops.
    const others: readonly unknown[] = [
      contract.exportLog,
      contract.exportNotices,
      contract.leftOutNotices,
      contract.completeCopyAsked,
      contract.askForCompleteCopy,
      contract.withdrawCompleteCopy,
      ...EXPORT_ITEMS,
    ];
    const taking = Object.values(contract).filter(
      (one): one is typeof beginExport =>
        typeof one === "object" && one !== null && "description" in one && !others.includes(one),
    );
    assert.equal(taking.length, 11);
    for (const op of taking)
      for (const who of ["admin", "member", "scheduler"] as const)
        refusedWith(await act(w, op, "malformed", who), "class_refused", op.description.name);
  },

  "arguments missing or not of their type, a blank or long reason, and an export never begun are refused": async (
    s,
    env,
  ) => {
    const w = await world(s, env);
    refusedWith(await act(w, beginExport, {}), "arguments_malformed");
    refusedWith(await act(w, beginExport, { reason: "Leaving.", to: "elsewhere" }), "arguments_malformed");
    const inherited = { reason: "Leaving.", hasOwnProperty: "kind" };
    refusedWith(await act(w, beginExport, inherited), "arguments_malformed", "a name every object inherits");
    const proto = JSON.parse('{ "reason": "Leaving.", "__proto__": 1 }');
    refusedWith(await act(w, beginExport, proto), "arguments_malformed");
    for (const blank of [" \n", "\u200b\u2060\u00ad", "news.example/search?q=mayor"])
      refusedWith(await act(w, beginExport, { reason: blank }), "reason_malformed");
    refusedWith(await act(w, beginExport, { reason: "x".repeat(1001) }), "reason_malformed");
    value(await act(w, beginExport, { reason: "x".repeat(1000) }));
    const { export: id } = await wrote(w, beginExport, { reason: "Leaving." });
    refusedWith(await act(w, takeMarkers, { export: id, scope: "nowhere", index: 0 }), "arguments_malformed");
    refusedWith(await act(w, takeMarkers, { export: id, scope: "head", index: -1 }), "arguments_malformed");
    const page = { export: id, scope: "corpus", owner: PROBE, table: "bulk", index: 0 };
    const file = { export: id, files: "captured", sha256: "x", offset: 0 };
    for (const [op, args] of [
      [takePage, { ...page, index: "0" }],
      [takePage, { ...page, index: 0.5 }],
      [takeFile, { ...file, offset: -1 }],
      [takeFile, { ...file, sha256: null }],
      [takeSourcePage, { export: id, making: 1, part: 0, page: -1 }],
      [exportFiles, { export: id }],
      [exportFiles, { export: id, after: 0 }],
      [exportProgress, { export: 7 }],
      [makeManifest, {}],
      [completeExport, { export: id }],
      [manifestPart, { export: id, part: null }],
      [takeRendering, { export: id, format: "popolo" }],
      [takeRendering, { export: id, format: "popolo", after: 1 }],
    ] as const)
      refusedWith(await act(w, op as typeof takePage, args), "arguments_malformed", op.description.name);
    for (const unknown of ["EXPT-2026-aaaaaaaaaaaaaaaa", "elsewhere"])
      refusedWith(await act(w, exportProgress, { export: unknown }), "export_unknown");
  },
});
