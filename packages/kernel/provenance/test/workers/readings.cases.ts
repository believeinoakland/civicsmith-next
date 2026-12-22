// What of provenance leaves in an export: what its rows name, and what a receipt's row withholds.
import assert from "node:assert/strict";
import type { Instant } from "@civicsmith/kernel-grammar";
import { type Exporter, exportRows, exportTables, nameExporter, type Row } from "@civicsmith/kernel-store";
import { casesObject } from "@civicsmith/workers-test/cases";
import { type Observation, PROVENANCE_READINGS, receiptsOf, registerActReader } from "../../contract.ts";
import { capture, digest, direct, id, pkg, unpackedFrom, uploaded, value, world } from "./support.ts";

const rowsOf = (exporter: Exporter, table: string): readonly Row[] =>
  value(exportRows(exporter, "corpus", PROVENANCE_READINGS.owner, table, null, 1000)).rows;

const read = (table: string, row: Row) => {
  const reading = PROVENANCE_READINGS.tables[table];
  assert.ok(reading, table);
  return reading.read(row, "corpus");
};

const part = (of: string, index: number) => ({ sha256: digest(of), bytes: 1000, index });

export const Cases = casesObject({
  // canon:j69h1r — An export carries every declared table by its export class, naming what travels without rows
  // canon:hv0erp — An export carries its own manifest and is checked on both sides
  "every table whose rows travel has a reading and no other does: the register names files, and the parts their wholes":
    async (s) => {
      const w = await world(s);
      const exporter = value(nameExporter(w.store, pkg("slice-export")));
      const travelling = exportTables(exporter, "corpus")
        .filter((one) => one.owner === PROVENANCE_READINGS.owner && one.exportClass !== "never")
        .map((one) => String(one.table));
      assert.deepEqual(Object.keys(PROVENANCE_READINGS.tables).sort(), travelling.sort());
      const whole = digest("whole");
      capture(w, whole, uploaded(), { parts: [part("first", 0), part("second", 1)] });
      const [registered] = rowsOf(exporter, "register");
      assert.deepEqual(read("register", registered ?? {})?.names, [
        { held: "file", files: "captured", sha256: whole, size: null },
      ]);
      const [listed] = rowsOf(exporter, "parts");
      assert.deepEqual(
        read("parts", listed ?? {})?.wholes.map((one) => [one.sha256, one.parts]),
        [[whole, [digest("first"), digest("second")]]],
      );
      const [receipt] = rowsOf(exporter, "receipts");
      assert.deepEqual(Object.values(read("receipts", receipt ?? {}) ?? {}), [[], [], [], [], []]);
      assert.equal(read("register", { capture: "short" }), null);
      assert.equal(read("parts", { ...listed, parts: "not json" }), null);
      assert.equal(read("parts", { ...listed, parts: '[{"sha256":"short"}]' }), null);
    },

  // canon:xvmk0h — A source's records are exempt from purge and never leak
  // canon:5cnh6y — A hidden project's run output keeps its bytes shared and its attribution withheld
  // canon:y1p6hn — Each document a sweep brings in records the sweep that matched it and the actor that fetched it
  "no row that leaves holds a giver, custody notes or a member's attestation, a directing act leaves for administrators only, and each receipt still reads whole":
    async (s) => {
      const w = await world(s);
      value(registerActReader(w.provenance, "sweep", () => true));
      const exporter = value(nameExporter(w.store, pkg("slice-export")));
      const knock: Observation = {
        route: "doorbell",
        locator: { locator: "in_hand", custody: "left by a neighbour" },
        source: { source: "unnamed_sender", receipt: "KNOCK-77" },
      };
      const held = [
        capture(w, digest("packet"), uploaded("Dana Ortiz, city clerk")),
        capture(w, digest("letter"), unpackedFrom(w, digest("packet"), "letter.pdf")),
        capture(w, digest("knock"), knock),
        capture(w, digest("box"), {
          route: "in_person",
          locator: { locator: "in_hand", custody: "handed to me by Dana Ortiz behind city hall" },
          madeAt: "2026-12-01T18:00:00Z" as Instant,
          deviceOrSetting: "at the home of Ruth Bell",
          attestation: "Dana Ortiz gave me this.",
        }),
        capture(w, digest("memo"), unpackedFrom(w, digest("box"), "memo.pdf")),
        capture(
          w,
          digest("swept"),
          direct(undefined, undefined, { directedBy: { directed: "act", kind: "sweep", act: id("SWP-2026-0001") } }),
        ),
      ];
      const guarded = exportTables(exporter, "corpus")
        .filter((one) => one.owner === PROVENANCE_READINGS.owner && one.exportClass === "administrators_only")
        .map((one) => String(one.table));
      assert.deepEqual(guarded, ["directions"]);
      assert.deepEqual(
        rowsOf(exporter, "directions").map((row) => [row.kind, row.act]),
        [["sweep", "SWP-2026-0001"]],
      );
      const leaving = JSON.stringify(
        Object.keys(PROVENANCE_READINGS.tables)
          .filter((table) => !guarded.includes(table))
          .map((table) => rowsOf(exporter, table)),
      );
      for (const word of [
        "Dana Ortiz",
        "council meeting",
        "KNOCK-77",
        "neighbour",
        "city hall",
        "Ruth Bell",
        "SWP-2026-0001",
        "sweep",
      ]) {
        assert.ok(!leaving.includes(word), word);
      }
      for (const told of [
        "stated",
        "unnamed_sender",
        "member_attestation",
        'directed\\":\\"withheld',
        "standing_intent",
      ])
        assert.ok(leaving.includes(told), told);
      for (const { receipt } of held) {
        assert.deepEqual(receiptsOf(w.provenance, w.ctx.ann, receipt.capture), [receipt]);
      }
      assert.deepEqual(held[1]?.receipt.hops.at(-1), held[0]?.receipt.hops[0]);
      assert.deepEqual(held[1]?.receipt.hops[0]?.asserts.locator, {
        locator: "in_hand",
        custody: "handed over at the council meeting",
      });
    },
});
