// The manifest: made from what was taken, dropped by what changes it, sealed by its fingerprint, and answered until it
// ends.
import assert from "node:assert/strict";
import { canonicalJson, sha256 } from "@civicsmith/kernel-grammar";
import { casesObject } from "@civicsmith/workers-test/cases";
import {
  completeExport,
  EXPORT_DAYS,
  EXPORT_PACKAGE,
  exportFiles,
  exportProgress,
  MANIFEST_DAYS,
  makeManifest,
  manifestPart,
  PART_ENTRIES,
  takeFile,
  takeMarkers,
  takePage,
  takeRendering,
} from "../../contract.ts";
import {
  act,
  BULK,
  bulk,
  DAY,
  digestOf,
  fill,
  Holder,
  looked,
  PROBE,
  refusedWith,
  value,
  version,
  world,
  write,
  wrote,
} from "./support.ts";

export const Cases = casesObject({
  // canon:hv0erp — An export carries its own manifest and is checked on both sides
  // canon:m86wyg — A write names the version of the component that produced it
  "a manifest's fingerprint is of its canonical JSON, its parts' are of their text, and asked again unchanged it is the same":
    async (s, env) => {
      const w = await world(s, env, { name: "made" });
      await fill(w);
      const holder = await Holder.begin(w);
      const id = { export: holder.export };
      refusedWith(await act(w, makeManifest, id), "export_incomplete");
      refusedWith(await act(w, manifestPart, { ...id, part: 0 }), "manifest_unmade");
      await holder.everything();
      const { manifest, fingerprint } = await wrote(w, makeManifest, id);
      assert.equal(sha256(canonicalJson(manifest)), fingerprint);
      assert.deepEqual(manifest.producedBy.component, EXPORT_PACKAGE.name);
      assert.deepEqual([manifest.form, manifest.team, manifest.export], [1, "harbor-team", holder.export]);
      for (const [part, { fingerprint: of }] of manifest.parts.entries())
        assert.equal(sha256((await looked(w, manifestPart, { ...id, part })).body), of);
      refusedWith(await act(w, manifestPart, { ...id, part: manifest.parts.length }), "part_unknown");
      w.clock.advance(1000);
      assert.deepEqual(await wrote(w, makeManifest, id), { manifest, fingerprint });
    },

  "a manifest of more entries than a part holds is in several, and each file is in one of them": async (s, env) => {
    const w = await world(s, env, { name: "parts" });
    const files = Array.from({ length: PART_ENTRIES + 10 }, (_, i) => ["captured", digestOf(`f${i}`), null] as const);
    write(w, version("ITEM-1", 1, files));
    const holder = await Holder.begin(w);
    await holder.everything();
    await holder.make();
    const entries = holder.parts.map((one) => JSON.parse(one) as { entry: string; sha256: string }[]);
    assert.deepEqual([entries.length, entries[0]?.length], [2, PART_ENTRIES]);
    const listed = entries.flat().filter((one) => one.entry === "file");
    assert.equal(new Set(listed.map((one) => one.sha256)).size, files.length);
  },

  // canon:hv0erp — An export carries its own manifest and is checked on both sides
  "a page taken again that differs drops the manifest, so what is sealed is what was checked": async (s, env) => {
    const w = await world(s, env, { name: "dropped" });
    await fill(w);
    const holder = await (await Holder.begin(w)).everything();
    const id = { export: holder.export };
    refusedWith(await act(w, completeExport, { ...id, fingerprint: digestOf("x") }), "manifest_unmade");
    const fingerprint = await holder.make();
    await holder.page(BULK, 0);
    write(w, bulk(3, "three"));
    await holder.page(BULK, 0);
    refusedWith(await act(w, completeExport, { ...id, fingerprint }), "manifest_unmade");
    const again = await holder.make();
    refusedWith(await act(w, completeExport, { ...id, fingerprint }), "manifest_other");
    const sealed = await wrote(w, completeExport, { ...id, fingerprint: again });
    w.clock.advance(DAY);
    assert.deepEqual(await wrote(w, completeExport, { ...id, fingerprint: again }), sealed);
    refusedWith(await act(w, completeExport, { ...id, fingerprint }), "manifest_other");
  },

  // canon:p3qz7g — Exported rows travel in pages, each fingerprinted, fetched, checked and resumed alone
  "once completed a page is answered again while the record still holds the same, the log's own among them, and no other":
    async (s, env) => {
      const w = await world(s, env, { name: "sealed" });
      await fill(w);
      const holder = await (await Holder.begin(w)).everything();
      const fingerprint = await holder.make();
      value(await act(w, completeExport, { export: holder.export, fingerprint }));
      const kept = new Map(holder.pages);
      for (const one of holder.tables) if (one.carried === "rows") await holder.page(one, 0);
      assert.deepEqual(holder.pages, kept, "every table's first page, export's own log included");
      const place = { export: holder.export, scope: "corpus", owner: PROBE, table: "bulk" };
      refusedWith(await act(w, takePage, { ...place, index: 1 }), "page_out_of_order");
      write(w, bulk(3, "three"));
      refusedWith(await act(w, takePage, { ...place, index: 0 }), "changed_since");
      assert.deepEqual((await wrote(w, makeManifest, { export: holder.export })).fingerprint, fingerprint);
    },

  "an export ends after its days, a sealed manifest after its own, and an unsealed one with the export": async (
    s,
    env,
  ) => {
    const w = await world(s, env, { name: "ended" });
    await fill(w);
    const open = await (await Holder.begin(w)).everything();
    const unsealed = await open.make();
    const holder = await (await Holder.begin(w)).everything();
    const fingerprint = await holder.make();
    w.clock.advance((EXPORT_DAYS - 1) * DAY);
    const id = { export: holder.export };
    value(await act(w, completeExport, { ...id, fingerprint }));
    w.clock.advance(DAY);
    const digest = digestOf("x");
    const place = { ...id, scope: "head", index: 0 };
    for (const [op, args] of [
      [takePage, { ...place, owner: PROBE, table: "bulk" }],
      [takeMarkers, place],
      [takeFile, { ...id, files: "captured", sha256: digest, offset: 0 }],
      [exportFiles, { ...id, after: null }],
      [exportProgress, id],
      [takeRendering, { ...id, format: "popolo", after: null }],
      [makeManifest, { export: open.export }],
      [manifestPart, { export: open.export, part: 0 }],
      [completeExport, { export: open.export, fingerprint: unsealed }],
    ] as const)
      refusedWith(await act(w, op as typeof takePage, args), "export_ended", op.description.name);
    // A new version starts, and clears what ended exports were worked from, but not a sealed manifest.
    const again = await world(s, env, { name: "ended", clock: w.clock });
    assert.equal((await wrote(again, makeManifest, id)).fingerprint, fingerprint);
    assert.equal((await looked(again, manifestPart, { ...id, part: 0 })).body, holder.parts[0]);
    const working = s.storage.sql
      .exec("SELECT name FROM sqlite_master WHERE type = 'table' AND name LIKE 'head%slice_export%'")
      .toArray()
      .map((row) => String(row.name));
    const held = working.filter((name) => s.storage.sql.exec(`SELECT 1 FROM ${name} LIMIT 1`).toArray().length > 0);
    assert.deepEqual(held.map((name) => name.split("__").at(-1)).sort(), [
      "completion",
      "log",
      "manifest_part",
      "run",
      "tally",
    ]);
    w.clock.advance((MANIFEST_DAYS - 1) * DAY);
    refusedWith(await act(again, makeManifest, id), "export_ended");
    refusedWith(await act(again, completeExport, { ...id, fingerprint }), "export_ended");
    refusedWith(await act(again, manifestPart, { ...id, part: 0 }), "export_ended");
  },
});
