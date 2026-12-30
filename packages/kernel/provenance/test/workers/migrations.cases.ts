// Rows written before a table's last step, read by this release.
import assert from "node:assert/strict";
import { canonicalJson } from "@civicsmith/kernel-grammar";
import { registerProjectReader } from "@civicsmith/kernel-record";
import { append, declareTable, type Row, transact } from "@civicsmith/kernel-store";
import { casesObject } from "@civicsmith/workers-test/cases";
import { PROVENANCE_PACKAGE, registerBytes } from "../../contract.ts";
import {
  ANNS,
  actor,
  attribution,
  bound,
  contexts,
  createDocument,
  digest,
  inTx,
  refusedWith,
  value,
  type World,
  world,
} from "./support.ts";

// Provenance's tables as they stood before the third step of the register.
const EARLIER = PROVENANCE_PACKAGE.tables.map((table) =>
  table.migrations.length < 3
    ? table
    : value(
        declareTable({
          name: table.name,
          mode: table.mode,
          key: table.key,
          purge: table.purge,
          exportClass: table.exportClass,
          bundleColumn: table.bundleColumn,
          migrations: table.migrations.slice(0, 2),
        }),
      ),
);

const CONFIDED = digest("in confidence");

export const Cases = casesObject({
  // canon:h6t7f0 — Every change to a package's tables ships with its migration
  // canon:jar177 — The register is keyed by the bytes, and a capture has one home for each circle of readers
  "a limited home recorded before who brought it in was named is known by its receipt": async (s) => {
    const b = bound(s, undefined, EARLIER);
    const before = { ...b, ctx: await contexts(b) } as World;
    const at = "2026-12-20T08:00:00.000Z";
    const write = (table: string, row: Row) => {
      const declared = EARLIER.find((one) => one.name === table);
      assert.ok(declared, table);
      value(transact(before.provenanceStore, attribution(), (tx) => append(tx, declared, row)));
    };
    const document = value(
      inTx(before.intakeStore, (tx) => {
        const made = createDocument(before, tx, [], before.ctx.ann, [ANNS]);
        return { ok: true as const, value: made.bundle };
      }),
    );
    const sight = { capture: CONFIDED, document, project: null, restricted_to: JSON.stringify([ANNS]), at };
    write("register", sight);
    const locator = { locator: "in_hand", custody: "" };
    const evidence = canonicalJson({ kind: "upload" });
    const hop = { who: "Dana Ortiz", asserts: { sha256: CONFIDED, locator, at: null }, evidence, binding: "stated" };
    write("receipts", {
      ...sight,
      ...{ seq: 1001, route: "upload", fetched: 0, fetch: null, source: null, hops: canonicalJson([hop]) },
      ...{ by_actor: "ann", class: "interface", evidence: "document", address: null, depth: 0 },
      authority: canonicalJson({ status: "undetermined", otherOrigins: [], by: "ann", at }),
      authority_status: "undetermined",
    });
    const w = await world(s);
    value(registerProjectReader(w.record, (project) => (project === ANNS ? { owners: [actor("ann")] } : null)));
    const limited = (who: string) =>
      inTx(w.intakeStore, (tx) => {
        const made = createDocument(w, tx, [], w.ctx.scheduler, [ANNS]);
        return registerBytes(w.provenance, tx, w.ctx.scheduler, CONFIDED, made.bundle, [], actor(who));
      });
    refusedWith(limited("ann"), "home_held", "she brought it in");
    assert.deepEqual(value(limited("bo")), { registered: "home" });
  },
});
