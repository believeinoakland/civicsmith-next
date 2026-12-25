// A complete copy taken whole over the real `intake/source-parts`: its parts made, taken, made again where they no longer
// stand, stated by the manifest and checked; and who is told what of it.
import assert from "node:assert/strict";
import { partLocks } from "@civicsmith/found-part-locks";
import { lockMyPart, SOURCE_PARTS_READINGS } from "@civicsmith/intake-source-parts";
import { sql } from "@civicsmith/kernel-store";
import { casesObject } from "@civicsmith/workers-test/cases";
import {
  COPY_LACKS,
  completeExport,
  EXPORT_READINGS,
  type ExportManifest,
  exportLog,
  exportProgress,
  makeManifest,
  type SourcePartsProgress,
  takeSourcePage,
  verifyExport,
} from "../../contract.ts";
import { made, ownerExpunging, sealed, signedFor } from "./signing.ts";
import {
  act,
  fill,
  Holder,
  looked,
  PROBE_READINGS,
  refusedWith,
  TABLES,
  table,
  value,
  type World,
  world,
  write,
  wrote,
} from "./support.ts";

const HELD = table("held", "leaves_locked", ["key"], "key TEXT PRIMARY KEY, words TEXT");
const NAMED = "Dana gave it.";

const sourcesOf = async (w: World, id: string): Promise<SourcePartsProgress> =>
  (await looked(w, exportProgress, { export: id })).sources ?? assert.fail("the copy is a reduced one");
const madeOf = async (w: World, id: string) => {
  const sources = await sourcesOf(w, id);
  return sources.stands === "made" ? sources : assert.fail(`the parts are ${sources.stands}`);
};

/** A record that holds something of a source, of which so many rows were expunged as the case says, and a complete copy
 *  of it begun, for which the member has chosen. */
async function begun(s: DurableObjectState, env: { readonly FILES: R2Bucket }, name: string) {
  const expunged = { rows: 0 };
  const locked = [ownerExpunging(() => expunged.rows)];
  const options = { name, tables: [...TABLES, HELD] };
  const w = await world(s, env, { ...options, locked });
  await fill(w);
  write(w, sql`INSERT INTO ${HELD} (key, words) VALUES ('k1', ${NAMED})`);
  const { signed } = await signedFor(w);
  const holder = await Holder.begin(w, "The host is closing.", "complete");
  const lock = await partLocks({ fill: (bytes) => crypto.getRandomValues(bytes) }).drawn();
  value(await act(w, lockMyPart, { copy: holder.export, lock }, "member"));
  return { w, holder, signed, lock, expunged, options };
}

export const Cases = casesObject({
  // canon:5871np — A team's copy is complete with an administrator's signature, and a reduced one without
  // canon:m99y27 — A source's records leave the team only in a complete copy, locked with the passphrases of the members who may see them
  // canon:hv0erp — An export carries its own manifest and is checked on both sides
  "a complete copy is taken whole, is checked, and says what it lacks, who signed it and what no check can tell":
    async (s, env) => {
      const { w, holder, signed, lock } = await begun(s, env, "whole");
      const id = { export: holder.export };
      const { until } = signed;
      const first = { ...id, making: 1, part: 0, page: 0 };
      assert.deepEqual(await sourcesOf(w, holder.export), { until, stands: "choosing" });
      refusedWith(await act(w, takeSourcePage, first), "source_page_unknown");
      w.clock.advance(Date.parse(until) - w.clock.now());
      assert.deepEqual(await sourcesOf(w, holder.export), { until, stands: "making" });
      await holder.everything();
      refusedWith(await act(w, makeManifest, id), "export_incomplete");

      await made(w);
      const { making, parts, pages, taken } = await madeOf(w, holder.export);
      assert.deepEqual([parts, taken], [2, 0], "a part for each member active, whoever chose");
      for (const wrong of [{ making: making + 1 }, { part: parts }, { page: pages }])
        refusedWith(await act(w, takeSourcePage, { ...first, making, ...wrong }), "source_page_unknown");
      const page = await wrote(w, takeSourcePage, { ...first, making });
      assert.deepEqual(await wrote(w, takeSourcePage, { ...first, making }), page);
      assert.equal((await madeOf(w, holder.export)).taken, 1);
      refusedWith(await act(w, makeManifest, id), "export_incomplete");

      const fingerprint = await sealed(w, holder);
      const manifest = holder.manifest as ExportManifest;
      assert.deepEqual([manifest.kind, manifest.lacks, manifest.signed], ["complete", COPY_LACKS.complete, signed]);
      const { sources } = manifest;
      assert.deepEqual([sources?.making, sources?.pages, sources?.locks.length], [holder.making, pages, parts]);
      assert.ok(sources?.locks.includes(lock));
      const carried = [...holder.pages.values(), ...holder.parts, JSON.stringify(manifest)].join();
      assert.ok(!carried.includes(NAMED), "nothing of a source is open in it");

      const readings = [EXPORT_READINGS, PROBE_READINGS, SOURCE_PARTS_READINGS];
      const given = { copy: holder.copy(), readings, expects: holder.tables };
      const verdict = value(await verifyExport({ ...given, fingerprint: fingerprint as never }));
      assert.deepEqual([verdict.verdict, verdict.unchecked], ["verified", ["parts_sealed"]]);
      const stranger = value(await verifyExport({ ...given, fingerprint: null }));
      assert.deepEqual(stranger.unchecked, ["fingerprint_unknown", "signer_unknown", "parts_sealed"]);

      assert.deepEqual(await sourcesOf(w, holder.export), { until, stands: "completed" });
      const [entry] = (await looked(w, exportLog, { after: null }, "admin")).entries;
      assert.equal(entry?.taken.sourcePages, parts * pages, "each page once, whatever was taken again");
      assert.deepEqual([entry?.completed?.fingerprint, entry?.signed], [fingerprint, signed]);
    },

  // canon:5871np — A team's copy is complete with an administrator's signature, and a reduced one without
  // canon:m99y27 — A source's records leave the team only in a complete copy, locked with the passphrases of the members who may see them
  // canon:m3nb22 — A count is a disclosure
  "the parts are made again where something was expunged since, which is told as they are to be taken again and no sooner":
    async (s, env) => {
      const { w, holder, signed, expunged, options } = await begun(s, env, "again");
      const id = { export: holder.export };
      await made(w);
      await holder.everything();
      await holder.everySourcePage();
      const fingerprint = await holder.make();
      const before = await looked(w, exportProgress, id);
      expunged.rows += 1;
      assert.deepEqual(await looked(w, exportProgress, id), before, "nobody is told that something was expunged");

      const unlocked = await world(s, env, { ...options, clock: w.clock, locked: [] });
      refusedWith(await act(unlocked, completeExport, { ...id, fingerprint }), "sources_unready");
      w.custody.administrators.delete("admin");
      refusedWith(await act(w, completeExport, { ...id, fingerprint }), "signer_unaccepted");
      w.custody.administrators.add("admin");
      assert.deepEqual(await looked(w, exportProgress, id), before, "a refusal settles nothing of the parts");

      const old = { ...id, making: holder.making, part: 0, page: 0 };
      refusedWith(await act(w, completeExport, { ...id, fingerprint }), "export_incomplete");
      const { sources, ...rest } = await looked(w, exportProgress, id);
      const { sources: _, ...others } = before;
      assert.deepEqual(rest, others, "all else that was taken stands");
      assert.deepEqual(sources, { until: signed.until, stands: "making" });
      refusedWith(await act(w, takeSourcePage, old), "source_page_unknown");
      refusedWith(await act(w, makeManifest, id), "export_incomplete");

      await w.settle();
      const again = await madeOf(w, holder.export);
      assert.ok(again.making > (holder.making ?? 0));
      assert.equal(again.taken, 0);
      refusedWith(await act(w, takeSourcePage, old), "source_page_unknown");
      await sealed(w, holder);
    },
});
