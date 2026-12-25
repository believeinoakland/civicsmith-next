// The published record as an export carries it.
import assert from "node:assert/strict";
import { sha256 } from "@civicsmith/kernel-grammar";
import {
  type ExportedRows,
  exportRows,
  exportTables,
  hasFile,
  type NamedBytes,
  nameExporter,
} from "@civicsmith/kernel-store";
import { PUBLIC_DOCKET_READINGS } from "@civicsmith/slice-public-docket";
import { casesObject } from "@civicsmith/workers-test/cases";
import { PUBLICATION_PACKAGE, PUBLICATION_READINGS } from "../../contract.ts";
import { caseOf, newCase, order, own, place, publish, response, runCaseFiles, value, world } from "./support.ts";

export const Cases = casesObject({
  // canon:j69h1r — An export carries every declared table by its export class, naming what travels without rows
  "every table travels by its rows or its rule, and every row's files and texts are found by what the row says": async (
    state,
    env,
  ) => {
    const w = await world(state, env);
    const of = newCase(w);
    const long = own("words ".repeat(250_000));
    const doc = caseOf(of, { statements: { ...caseOf(of).statements, scope: [long] } });
    const receipt = await publish(w, doc);
    await place(w, of, response());
    await place(w, of, order("seal", [{ part: "field", edition: 1, at: "title" }]));
    await place(w, of, { kind: "disclosure", shelf: "listed", says: "We learned more", captured: null });
    await runCaseFiles(w);
    const exporter = value(nameExporter(w.store, PUBLICATION_PACKAGE.name));
    const named: NamedBytes[] = [];
    const held = new Set<string>();
    // The files of the docket's entries lie among the published ones too, and its own rows name them.
    for (const { owner, tables: readings } of [PUBLICATION_READINGS, PUBLIC_DOCKET_READINGS]) {
      const tables = exportTables(exporter, "published").filter(
        // What is being dropped is work under way, and says nothing that was published.
        (one) => one.owner === owner && String(one.table) !== "dropping",
      );
      const travelling = tables.filter((one) => one.derivedFrom.length === 0).map((one) => String(one.table));
      assert.deepEqual(travelling.sort(), Object.keys(readings).sort());
      assert.ok(tables.every((one) => one.exportClass === "exported"));

      for (const table of travelling) {
        const reading = readings[table];
        assert.ok(reading !== undefined);
        for (let after: string | null = null; ; ) {
          const page: ExportedRows = value(exportRows(exporter, "published", owner, table, after, 100));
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
          after = page.next;
          if (after === null) break;
        }
      }
    }
    for (const one of named)
      if (one.held === "text") assert.ok(held.has(one.sha256));
      else assert.equal(await hasFile(w.files, one.sha256), true);
    // The evidence, the reply and the archive are files; a text of several pieces is named by no row.
    assert.equal(new Set(named.filter((one) => one.held === "file").map((one) => one.sha256)).size, 6);
    assert.ok(!named.some((one) => one.sha256 === receipt.document));
  },
});
