// The files an export hands over: in ranges, held whole, in parts or not at all, and only those a row taken names.
import assert from "node:assert/strict";
import { deleteFile, sql } from "@civicsmith/kernel-store";
import { casesObject } from "@civicsmith/workers-test/cases";
import {
  completeExport,
  EXPORT_READINGS,
  exportFiles,
  FILE_RANGE_BYTES,
  FILES_LISTED,
  makeManifest,
  takeFile,
  verifyExport,
} from "../../contract.ts";
import {
  act,
  bytesOf,
  digestOf,
  fill,
  forged,
  Holder,
  LISTING,
  looked,
  PROBE_READINGS,
  refusedWith,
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

const asked = (w: World, holder: Holder, sha256: string, offset: number, files = "captured") =>
  act(w, takeFile, { export: holder.export, files, sha256, offset });

export const Cases = casesObject({
  // canon:p3qz7g — Exported rows travel in pages, each fingerprinted, fetched, checked and resumed alone
  "a file larger than a range is taken in order, any range already taken may be asked again, and the whole is checked":
    async (s, env) => {
      const w = await world(s, env, { name: "ranges" });
      const bytes = new Uint8Array(FILE_RANGE_BYTES * 2 + 5).map((_, i) => (i * 31) % 251);
      const large = await store(w, bytes);
      const empty = await store(w, new Uint8Array());
      write(
        w,
        version("ITEM-1", 1, [
          ["captured", large, bytes.length],
          ["captured", empty, 0],
        ]),
      );
      const holder = await Holder.begin(w);
      refusedWith(await asked(w, holder, large, 0), "file_unnamed", "no row taken names it yet");
      await holder.table(VERSION);
      refusedWith(await asked(w, holder, large, FILE_RANGE_BYTES), "range_out_of_order");
      const first = value(await asked(w, holder, large, 0)).written;
      assert.deepEqual([first.holding, first.size, first.next], ["whole", bytes.length, FILE_RANGE_BYTES]);
      refusedWith(await asked(w, holder, large, 5), "range_out_of_order");
      refusedWith(await asked(w, holder, large, FILE_RANGE_BYTES * 2), "range_out_of_order");
      value(await asked(w, holder, large, FILE_RANGE_BYTES));
      assert.deepEqual(value(await asked(w, holder, large, 0)).written, first);
      const listed = (await holder.listed()).find((one) => one.sha256 === large);
      assert.equal(listed?.next, FILE_RANGE_BYTES * 2, "asking again moves nothing");
      const last = value(await asked(w, holder, large, FILE_RANGE_BYTES * 2)).written;
      assert.deepEqual([atob(last.bytes).length, last.next], [5, null]);
      refusedWith(await asked(w, holder, large, bytes.length), "range_out_of_order");
      assert.deepEqual(value(await asked(w, holder, empty, 0)).written, {
        holding: "whole",
        size: 0,
        bytes: "",
        next: null,
      });
      // Taken again from the start by a holder that lost what it had.
      const again = await (await Holder.begin(w)).everything();
      const fingerprint = await again.make();
      const given = { copy: again.copy(), readings: READINGS, expects: again.tables, fingerprint };
      assert.equal(value(await verifyExport(given)).verdict, "verified");
    },

  // canon:xvmk0h — A source's records are exempt from purge and never leak
  "a file only a row that never leaves could name is answered as one nobody holds": async (s, env) => {
    const w = await world(s, env, { name: "unnamed" });
    await fill(w);
    const giver = await store(w, bytesOf("a photograph of the giver"));
    write(w, sql`INSERT INTO ${SECRET} (id, secret, item) VALUES ('S-9', ${giver}, 'ITEM-1')`);
    const holder = await (await Holder.begin(w)).everything();
    assert.ok(!(await holder.listed()).some((one) => one.sha256 === giver));
    refusedWith(await asked(w, holder, giver, 0), "file_unnamed");
    refusedWith(await asked(w, holder, digestOf("nobody's"), 0), "file_unnamed");
    refusedWith(await asked(w, holder, "short", 0), "file_unnamed");
    refusedWith(await asked(w, holder, giver, 0, "elsewhere"), "file_unnamed");
  },

  // canon:ftnt87 — A large file's bytes are not checked for existence at the write
  "a file a row names and the team does not hold is said to be absent, does not block completing, and is a remark":
    async (s, env) => {
      const w = await world(s, env, { name: "absent" });
      const lost = digestOf("never stored");
      write(w, version("ITEM-1", 1, [["captured", lost, 12]]));
      const holder = await (await Holder.begin(w)).everything();
      assert.equal(holder.holdings.get(`captured ${lost}`), "absent");
      const fingerprint = await holder.make();
      const given = { copy: holder.copy(), readings: READINGS, expects: holder.tables, fingerprint };
      const verdict = value(await verifyExport(given));
      assert.equal(verdict.verdict, "verified_with_remarks");
      assert.deepEqual(verdict.remarks.listed, [{ code: "absent_at_source", at: { files: "captured", sha256: lost } }]);
      assert.equal("counts" in verdict && verdict.counts.filesAbsent, 1);
      value(await act(w, completeExport, { export: holder.export, fingerprint }));
    },

  "a file asked before the list of its parts is known is listed in parts once that list is taken, by its latest listing":
    async (s, env) => {
      const w = await world(s, env, { name: "parts-late" });
      const { whole, first, second } = await fill(w);
      const holder = await Holder.begin(w);
      await holder.table(VERSION);
      assert.equal(value(await asked(w, holder, whole, 0)).written.holding, "absent");
      await holder.table(LISTING);
      assert.equal(value(await asked(w, holder, whole, 0)).written.holding, "in_parts");
      write(w, sql`INSERT INTO ${LISTING} (whole, n, parts) VALUES (${whole}, 2, ${JSON.stringify([second, first])})`);
      await holder.everything();
      const fingerprint = await holder.make();
      const given = { copy: holder.copy(), readings: READINGS, expects: holder.tables, fingerprint };
      const verdict = value(await verifyExport(given));
      assert.deepEqual("findings" in verdict && verdict.findings.listed, [
        { code: "file_altered", at: { files: "captured", sha256: whole } },
      ]);
    },

  "while the files cannot be reached nothing is written down, and a file changed after completion is answered no more":
    async (s, env) => {
      let isDown = false;
      const files = new Proxy(env.FILES, {
        get(target, name) {
          const held = Reflect.get(target, name);
          if (typeof held !== "function") return held;
          return (...given: unknown[]) => {
            if (isDown) throw new Error("the bucket is unreachable (10001)");
            return held.apply(target, given);
          };
        },
      });
      const w = await world(s, env, { name: "unreachable", files });
      const { letter } = await fill(w);
      const holder = await Holder.begin(w);
      await holder.table(VERSION);
      isDown = true;
      refusedWith(await asked(w, holder, letter, 0), "files_unavailable");
      isDown = false;
      assert.equal((await holder.listed()).find((one) => one.sha256 === letter)?.next, 0);
      await holder.everything();
      const fingerprint = await holder.make();
      value(await act(w, completeExport, { export: holder.export, fingerprint }));
      assert.equal(value(await asked(w, holder, letter, 0)).written.holding, "whole");
      value(await deleteFile(w.start.captured, letter));
      refusedWith(await asked(w, holder, letter, 0), "changed_since");
    },

  "a file gone since it was taken drops the manifest when it is asked again, and the next says it is absent": async (
    s,
    env,
  ) => {
    const w = await world(s, env, { name: "gone" });
    const { letter } = await fill(w);
    const holder = await (await Holder.begin(w)).everything();
    const fingerprint = await holder.make();
    value(await deleteFile(w.start.captured, letter));
    assert.equal(value(await asked(w, holder, letter, 0)).written.holding, "absent");
    refusedWith(await act(w, completeExport, { export: holder.export, fingerprint }), "manifest_unmade");
    const { manifest } = await wrote(w, makeManifest, { export: holder.export });
    assert.equal(manifest.counts.filesAbsent, 1);
  },

  "files are listed a bounded page at a time, and a position no answer of that export gave is refused": async (
    s,
    env,
  ) => {
    const w = await world(s, env, { name: "listed" });
    const named = Array.from({ length: FILES_LISTED + 1 }, (_, i) => ["captured", digestOf(`f${i}`), null] as const);
    write(w, version("ITEM-1", 1, named.slice(0, 600)), version("ITEM-1", 2, named.slice(600)));
    const [one, other] = [await Holder.begin(w), await Holder.begin(w)];
    await one.table(VERSION);
    const first = await looked(w, exportFiles, { export: one.export, after: null });
    assert.equal(first.files.length, FILES_LISTED);
    const rest = await looked(w, exportFiles, { export: one.export, after: first.after });
    assert.deepEqual([rest.files.length, rest.after], [1, null]);
    assert.equal(new Set([...first.files, ...rest.files].map((file) => file.sha256)).size, FILES_LISTED + 1);
    refusedWith(await act(w, exportFiles, { export: other.export, after: first.after }), "position_unknown");
    refusedWith(await act(w, exportFiles, { export: one.export, after: "captured" }), "position_unknown");
    const list = ["export_files", one.export];
    for (const after of ["", "captured", `elsewhere:${digestOf("f0")}`, "captured:short"])
      refusedWith(
        await act(w, exportFiles, { export: one.export, after: forged(list, after) }),
        "position_unknown",
        after,
      );
  },
});
