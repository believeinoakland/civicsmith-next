// What the record's rows name for an export, read from the rows an exporter is given.
import assert from "node:assert/strict";
import { type Sha256Hex, sha256 } from "@civicsmith/kernel-grammar";
import {
  askHold,
  type Exporter,
  exportRows,
  exportTables,
  exportTombstones,
  nameExporter,
  type Row,
  type RowNames,
  type Scope,
} from "@civicsmith/kernel-store";
import { casesObject } from "@civicsmith/workers-test/cases";
import { expungeHistory, type Promoted, RECORD_READINGS } from "../../contract.ts";
import { inline, inTx, large, pkg, value, type World, world, writeNote } from "./support.ts";

const rowsOf = (exporter: Exporter, table: string, scope: Scope = "corpus"): readonly Row[] =>
  value(exportRows(exporter, scope, RECORD_READINGS.owner, table, null, 1000)).rows;

const read = (table: string, row: Row, scope: Scope = "corpus"): RowNames | null => {
  const reading = RECORD_READINGS.tables[table];
  assert.ok(reading, table);
  return reading.read(row, scope);
};

const revise = (w: World, from: Promoted, base: string, words: string) =>
  value(
    writeNote(w, {
      target: { bundle: from.bundle, base: base as Promoted["version"] },
      files: [inline("words.txt", words), large("scan.pdf", "scan")],
    }),
  );

export const Cases = casesObject({
  // canon:j69h1r — An export carries every declared table by its export class, naming what travels without rows
  "every table whose rows travel has a reading, no other does, and each fills only the lists it says": async (s) => {
    const w = await world(s);
    const exporter = value(nameExporter(w.store, pkg("slice-export")));
    const note = value(writeNote(w, { files: [large("scan.pdf", "scan")] })) as Promoted;
    revise(w, note, note.version, "more");
    const travelling = exportTables(exporter, "corpus")
      .filter((one) => one.owner === RECORD_READINGS.owner)
      .filter((one) => one.exportClass !== "never" && one.derivedFrom.length === 0);
    assert.deepEqual(Object.keys(RECORD_READINGS.tables).sort(), travelling.map((one) => String(one.table)).sort());
    for (const { table } of travelling) {
      for (const row of rowsOf(exporter, table)) {
        const said = read(table, row);
        assert.ok(said, table);
        const filled = Object.entries(said).flatMap(([list, held]) => (held.length > 0 ? [list] : []));
        assert.deepEqual(
          filled.filter((list) => !RECORD_READINGS.tables[table]?.says.includes(list as never)),
          [],
        );
      }
    }
  },

  // canon:hv0erp — An export carries its own manifest and is checked on both sides
  "a version names its files and its place over its base, a text is itself, and a live bundle stands at its version":
    async (s) => {
      const w = await world(s);
      const exporter = value(nameExporter(w.store, pkg("slice-export")));
      const first = value(writeNote(w)) as Promoted;
      const second = revise(w, first, first.version, "live words") as Promoted;
      const branch = revise(w, first, first.version, "branch words");
      assert.ok(branch.landed === "diverged");
      const versions = rowsOf(exporter, "versions");
      assert.deepEqual(
        versions.flatMap((row) => read("versions", row)?.history ?? []).sort((a, b) => a.place - b.place),
        [
          { item: first.bundle, entry: first.version, place: 1, base: null },
          { item: first.bundle, entry: second.version, place: 2, base: first.version },
          { item: first.bundle, entry: branch.branch, place: 3, base: first.version },
        ],
      );
      const live = versions.find((row) => row.version === second.version);
      assert.ok(live);
      const named = read("versions", live)?.names ?? [];
      assert.deepEqual(
        named.filter((one) => one.held === "file"),
        [{ held: "file", files: "captured", sha256: sha256("scan"), size: 1000 }],
      );
      assert.ok(
        read("versions", live, "published")?.names.some((one) => one.held === "file" && one.files === "published"),
      );
      const texts = new Map<Sha256Hex, string>(
        rowsOf(exporter, "texts").flatMap((row) =>
          (read("texts", row)?.texts ?? []).map((one): [Sha256Hex, string] => [one.sha256, one.text]),
        ),
      );
      const inlined = named.filter((one) => one.held === "text");
      assert.equal(inlined.length, 2);
      for (const one of inlined) assert.equal(sha256(texts.get(one.sha256) ?? ""), one.sha256);
      assert.deepEqual(
        rowsOf(exporter, "bundles").flatMap((row) => read("bundles", row)?.standsAt ?? []),
        [{ item: first.bundle, entry: second.version }],
      );
      for (const [table, damaged] of [
        ["versions", { ...live, files: "not json" }],
        ["versions", { ...live, files: '[{"held":"large","sha256":"short","bytes":1}]' }],
        ["versions", { ...live, seq: null }],
        ["versions", {}],
        ["texts", { sha256: sha256("a") }],
        ["bundles", { id: first.bundle }],
      ] as const) {
        assert.equal(read(table, damaged as Row), null, `${table} ${JSON.stringify(damaged).slice(0, 40)}`);
      }
    },

  // canon:pz0s2d — A row removed as unlawful to hold is not exported; a marker travels in its place
  "an expunging's tombstones account for the bundle's history and for each text named by its digest": async (s) => {
    const w = await world(s);
    const exporter = value(nameExporter(w.store, pkg("slice-export")));
    const first = value(writeNote(w, { files: [inline("words.txt", "the secret")] })) as Promoted;
    revise(w, first, first.version, "harmless");
    value(
      await askHold(w.notesStore, { form: "bundle", bundle: first.bundle }, (hold) =>
        inTx(w.notesStore, (tx) =>
          expungeHistory(w.notes, tx, w.ctx.ann, {
            bundle: first.bundle,
            versions: [first.version],
            ground: { ground: "unlawful_to_hold" },
            hold,
          }),
        ),
      ),
    );
    const accounted = value(exportTombstones(exporter, "corpus", 0, 10)).tombstones.map(RECORD_READINGS.accounts);
    assert.deepEqual(
      accounted.flatMap((one) => one.items),
      [first.bundle],
    );
    assert.ok(accounted.flatMap((one) => one.texts).includes(sha256("the secret")));
  },
});
