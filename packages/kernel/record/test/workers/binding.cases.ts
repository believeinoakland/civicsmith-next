// The record's tables in every scope, the kind of edge it registers itself, and the end of its startup once it serves a
// call.
import assert from "node:assert/strict";
import type { ObjectTypeName } from "@civicsmith/kernel-grammar";
import { casesObject } from "@civicsmith/workers-test/cases";
import {
  bindRecordPackage,
  CITES,
  declareMechanicalOperation,
  dependentsOf,
  promote,
  RECORD_PACKAGE,
  registerAuditCheck,
  registerCheck,
  registerEdgeKind,
  registerTeamReader,
} from "../../contract.ts";
import {
  caseStore,
  changesIn,
  documentOf,
  inline,
  inTx,
  MEMO_TYPE,
  MEMOS,
  refusedWith,
  value,
  world,
  writeNote,
} from "./support.ts";

const check = {
  name: "a_check",
  invariant: 14 as const,
  appliesTo: "every" as const,
  scopes: ["corpus" as const],
  readsAcross: [],
  codes: ["found"],
  judge: () => [],
};

export const Cases = casesObject({
  // canon:s12nnt — The record keeps one set of bundle tables in each scope
  "the record declares one set of tables, kept in every scope, and no id kind": async (s) => {
    const w = await world(s);
    assert.equal(RECORD_PACKAGE.name, "@civicsmith/kernel-record");
    assert.deepEqual(RECORD_PACKAGE.idKinds, []);
    const tables = s.storage.sql
      .exec("SELECT name FROM sqlite_master WHERE type = 'table' AND name LIKE '%kernel_record__bundles'")
      .toArray()
      .map((row) => String(row.name))
      .sort();
    assert.deepEqual(tables, [
      "corpus__kernel_record__bundles",
      "head__kernel_record__bundles",
      "meaning__kernel_record__bundles",
      "project__kernel_record__bundles",
      "published__kernel_record__bundles",
    ]);
    assert.ok(w.record);
  },

  // canon:x3ec1n — The relationship vocabulary
  "the record registers `cites` itself: owners in two scopes write it with no registration, and none may take it":
    async (s) => {
      const w = await world(s);
      const taken = registerEdgeKind(w.notes, CITES, "another meaning");
      refusedWith(taken, "edge_kind_taken");
      assert.equal(!taken.ok && taken.heldBy, RECORD_PACKAGE.name);
      const cited = value(writeNote(w));
      const references = [{ kind: CITES, target: cited.bundle, status: "confirmed", note: "rests on it" }];
      const note = value(writeNote(w, { fields: { references } }));
      assert.deepEqual(
        value(dependentsOf(w.notes, w.ctx.ann, cited.bundle)).map(({ from, edge }) => [from, edge.kind]),
        [[note.bundle, CITES]],
      );
      const made = inTx(caseStore(w), (tx) =>
        promote(w.cases, tx, w.ctx.ann, {
          target: { create: "case" as ObjectTypeName, year: 2026, slug: null },
          writer: { writer: "authored" },
          files: [inline("bundle.md", documentOf("case", { references }))],
          resolves: [],
        }),
      );
      assert.equal(value(made).landed, "promoted");
    },

  // canon:w090xd — The catalog is added to, never changed in place
  // canon:kr2j97 — Code is safe for Workers: no state between requests, no lost promises, clock and randomness passed in
  "every registration is made at startup: once the record serves a call, one throws": async (s) => {
    const w = await world(s);
    assert.ok(changesIn(w));
    assert.throws(() => registerCheck(w.notes, check), TypeError);
    assert.throws(() => registerAuditCheck(w.notes, { ...check, judge: async () => [] }), TypeError);
    assert.throws(() => registerEdgeKind(w.notes, "supports", "the dependent leans on it"), TypeError);
    assert.throws(() => declareMechanicalOperation(w.notes, "refresh", ["title"]), TypeError);
    assert.throws(() => bindRecordPackage(w.record, w.stores.corpus, MEMOS(), [MEMO_TYPE]), TypeError);
    assert.throws(() => registerTeamReader(w.record, () => null), TypeError);
  },
});
