// Binding packages to the record, the producing team's seam, and the registrations a hold makes at startup: edge
// kinds, gate and audit checks, and mechanical operations, each with its refusals.
import assert from "node:assert/strict";
import type { ObjectTypeName } from "@civicsmith/kernel-grammar";
import { casesObject } from "@civicsmith/workers-test/cases";
import {
  bindRecordPackage,
  CITES,
  createRecord,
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
  CASE,
  caseStore,
  changesIn,
  documentOf,
  inline,
  inTx,
  MEMO_TYPE,
  MEMOS,
  NOTE_TYPE,
  NOTES,
  refusedWith,
  typeOf,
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

  "a package is bound once, owning types no other package owns, of kinds it declared to the store": async (s) => {
    const w = await world(s);
    refusedWith(bindRecordPackage(w.record, w.stores.corpus, NOTES(), [NOTE_TYPE]), "record_package_bound");
    const taken = bindRecordPackage(w.record, w.stores.corpus, MEMOS(), [MEMO_TYPE, NOTE_TYPE]);
    refusedWith(taken, "type_taken");
    assert.equal(!taken.ok && taken.heldBy, "@civicsmith/slice-notes");
    refusedWith(bindRecordPackage(w.record, w.stores.corpus, MEMOS(), [MEMO_TYPE, MEMO_TYPE]), "type_duplicated");
    refusedWith(bindRecordPackage(w.record, w.stores.corpus, MEMOS(), [typeOf("memo", CASE)]), "kind_not_declared");
    assert.ok(value(bindRecordPackage(w.record, w.stores.corpus, MEMOS(), [MEMO_TYPE])));
  },

  // canon:xvg0vd — The store's recorded producing team governs
  "there is one team reader": async (s) => {
    const w = await world(s);
    refusedWith(
      registerTeamReader(w.record, () => null),
      "team_reader_registered",
    );
    assert.ok(
      value(registerTeamReader(createRecord(w.clock, { fill: (bytes) => crypto.getRandomValues(bytes) }), () => null)),
    );
  },

  // canon:8cyw13 — The vocabulary of edge kinds is closed
  "an edge kind is registered once, by one package, with a name and a meaning": async (s) => {
    const w = await world(s);
    refusedWith(registerEdgeKind(w.notes, "Cites", "x"), "edge_kind_malformed");
    refusedWith(registerEdgeKind(w.notes, "derived_from", " "), "edge_kind_malformed");
    assert.equal(value(registerEdgeKind(w.notes, "derived_from", "made from it")), "derived_from");
    const taken = registerEdgeKind(w.casesHold, "derived_from", "another meaning");
    refusedWith(taken, "edge_kind_taken");
    assert.equal(!taken.ok && taken.heldBy, "@civicsmith/slice-notes");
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
  // canon:39sxw1 — An invariant binds only together with its executable check
  "a check is added under its owner's name, never replaced, with well-formed names and codes and a scope": async (
    s,
  ) => {
    const w = await world(s);
    assert.equal(value(registerCheck(w.notes, check)), "@civicsmith/slice-notes#a_check");
    refusedWith(registerCheck(w.notes, check), "check_taken");
    refusedWith(registerAuditCheck(w.notes, { ...check, judge: async () => [] }), "check_taken");
    assert.equal(value(registerCheck(w.casesHold, check)), "@civicsmith/slice-cases#a_check");
    refusedWith(registerCheck(w.notes, { ...check, name: "Bad name" }), "check_malformed");
    refusedWith(registerCheck(w.notes, { ...check, name: "no_codes", codes: [] }), "check_malformed");
    refusedWith(registerCheck(w.notes, { ...check, name: "bad_code", codes: ["Found"] }), "check_malformed");
    refusedWith(registerCheck(w.notes, { ...check, name: "nowhere", scopes: [] }), "scopes_empty");
    refusedWith(
      registerAuditCheck(w.notes, { ...check, name: "nowhere", scopes: [], judge: async () => [] }),
      "scopes_empty",
    );
    refusedWith(registerAuditCheck(w.notes, { ...check, name: "Bad", judge: async () => [] }), "check_malformed");
    assert.equal(
      value(registerAuditCheck(w.notes, { ...check, name: "audited", judge: async () => [] })),
      "@civicsmith/slice-notes#audited",
    );
  },

  // canon:ja743p — A mechanical write changes only its operation's declared fields
  "a mechanical operation is declared once per package, naming the fields it may change": async (s) => {
    const w = await world(s);
    const operation = value(declareMechanicalOperation(w.notes, "refresh", ["title", "visuals"]));
    assert.deepEqual(
      { owner: operation.owner, name: operation.name, fields: operation.fields },
      { owner: "@civicsmith/slice-notes", name: "refresh", fields: ["title", "visuals"] },
    );
    refusedWith(declareMechanicalOperation(w.notes, "refresh", ["title"]), "operation_taken");
    refusedWith(declareMechanicalOperation(w.notes, "Refresh", ["title"]), "operation_malformed");
    refusedWith(declareMechanicalOperation(w.notes, "empty", []), "operation_malformed");
    refusedWith(declareMechanicalOperation(w.notes, "bad_field", ["Title"]), "operation_malformed");
    assert.ok(value(declareMechanicalOperation(w.casesHold, "refresh", ["title"])));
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
