// Rows written before a table's last step, read by this release.
import assert from "node:assert/strict";
import { canonicalJson, type Id } from "@civicsmith/kernel-grammar";
import { deleteBundle, registerProjectReader } from "@civicsmith/kernel-record";
import { append, askHold, declareTable, type Row, transact } from "@civicsmith/kernel-store";
import { casesObject } from "@civicsmith/workers-test/cases";
import { expungeDocument, homesOf, PROVENANCE_PACKAGE, receiptsOf, registerBytes } from "../../contract.ts";
import {
  ANNS,
  actor,
  attribution,
  bound,
  capture,
  contexts,
  createDocument,
  damaged,
  digest,
  homed,
  inTx,
  refusedWith,
  unpackedFrom,
  uploaded,
  value,
  type World,
  world,
} from "./support.ts";

const [ZIP, INNER, LETTER, MEMO] = [digest("zip"), digest("inner zip"), digest("letter"), digest("memo")];

// Provenance's tables as they stood before the third step of the register and the receipts.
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

const hop = (text: string) => ({
  who: "Dana Ortiz",
  asserts: { sha256: digest(text), locator: { locator: "in_hand", custody: "" }, at: null },
  evidence: canonicalJson({ kind: "upload" }),
  binding: "stated",
});

export const Cases = casesObject({
  // canon:h6t7f0 — Every change to a package's tables ships with its migration
  // canon:jar177 — The register is keyed by the bytes, and a capture has one home for each circle of readers
  "a limited home and files cut from an archive, recorded before either was named, are known by their receipts": async (
    s,
  ) => {
    const early = await (async () => {
      const b = bound(s, undefined, EARLIER);
      const w = { ...b, ctx: await contexts(b) } as World;
      const at = "2026-12-20T08:00:00.000Z";
      const write = (table: string, row: Row) => {
        const declared = EARLIER.find((one) => one.name === table);
        assert.ok(declared, table);
        value(transact(w.provenanceStore, attribution(), (tx) => append(tx, declared, row)));
      };
      let seq = 1000;
      const hold = (bytes: typeof ZIP, hops: readonly string[], restrictedTo?: readonly Id<string>[]) => {
        const document = value(
          inTx(w.intakeStore, (tx) => {
            const made = createDocument(w, tx, [], w.ctx.ann, restrictedTo);
            return { ok: true as const, value: made };
          }),
        );
        const restricted_to = restrictedTo === undefined ? null : JSON.stringify(restrictedTo);
        const sight = { capture: bytes, document: document.bundle, project: null, restricted_to, at };
        write("register", sight);
        write("receipts", {
          ...sight,
          seq: ++seq,
          route: hops.length > 1 ? "unpacked" : "upload",
          fetched: 0,
          fetch: null,
          source: null,
          hops: canonicalJson(hops.map(hop)),
          by_actor: "ann",
          class: "interface",
          evidence: "document",
          authority: canonicalJson({ status: "undetermined", otherOrigins: [], by: "ann", at }),
          authority_status: "undetermined",
          address: null,
          depth: hops.length - 1,
        });
        return document;
      };
      return {
        zip: hold(ZIP, ["zip"]),
        inner: hold(INNER, ["inner zip", "zip"]),
        letter: hold(LETTER, ["letter", "inner zip", "zip"]),
        secret: hold(digest("in confidence"), ["in confidence"], [ANNS]),
      };
    })();
    const w = await world(s);
    value(registerProjectReader(w.record, (project) => (project === ANNS ? { owners: [actor("ann")] } : null)));
    const confided = digest("in confidence");
    const limited = (who: string) =>
      inTx(w.intakeStore, (tx) => {
        const made = createDocument(w, tx, [], w.ctx.scheduler, [ANNS]);
        return registerBytes(w.provenance, tx, w.ctx.scheduler, confided, made.bundle, [], actor(who));
      });
    refusedWith(limited("ann"), "home_held", "she brought it in");
    assert.deepEqual(value(limited("bo")), { registered: "home" });
    const memo = capture(w, MEMO, unpackedFrom(w, INNER, "memo.pdf"));
    const other = capture(w, ZIP, uploaded(), { restrictedTo: [ANNS] });
    assert.deepEqual(homesOf(w.provenance, w.ctx.ann, ZIP), homed(early.zip.bundle, other.document));
    const cutFrom = async (document: Id<string>, base: typeof early.zip.version) =>
      value(
        await askHold(w.intakeStore, { form: "bundle", bundle: document }, (hold) =>
          inTx(w.intakeStore, (tx) => {
            value(deleteBundle(w.intake, tx, w.ctx.ann, { bundle: document, base, reason: "Not ours." }));
            return expungeDocument(w.provenance, tx, w.ctx.ann, { document, ground: { ground: "confidential" }, hold });
          }),
        ),
      ).cutFrom;
    assert.deepEqual(await cutFrom(other.document, other.version), [], "no file was cut from the later home");
    assert.deepEqual(
      await cutFrom(early.zip.bundle, early.zip.version),
      [early.inner.bundle, early.letter.bundle, memo.document].sort(),
    );
  },

  // canon:f79d4s — Fetches are of public hosts, over https wherever the site offers it
  "a receipt from a member's browser, recorded before either was asked, says whether its address was protected, and no more":
    async (s) => {
      const w = await world(s);
      const at = "2026-12-20T08:00:00.000Z";
      const source = { source: "own_browser", began: at, means: "saved_file", signedInAs: null };
      for (const [n, scheme] of ["http", "https"].entries()) {
        const bytes = digest(scheme);
        const { document } = capture(w, bytes, uploaded());
        const locator = { locator: "address", address: `${scheme}://old.example.gov/agenda` };
        const asserts = { sha256: bytes, locator, at };
        const shown = canonicalJson({ kind: "own_browser", means: "saved_file" });
        damaged(w, "receipts", {
          seq: 1000 + n,
          capture: bytes,
          document,
          project: null,
          restricted_to: null,
          route: "own_browser",
          fetched: 0,
          fetch: null,
          source: canonicalJson(source),
          hops: canonicalJson([{ who: "ann", asserts, evidence: shown, binding: "stated" }]),
          at,
          by_actor: "ann",
          class: "interface",
          evidence: "document",
          authority: canonicalJson({ status: "undetermined", otherOrigins: [], by: "ann", at }),
          authority_status: "undetermined",
          address: locator.address,
          depth: 0,
        });
        const read = receiptsOf(w.provenance, w.ctx.ann, bytes).at(-1);
        assert.deepEqual(read?.source, { ...source, unprotected: scheme === "http", copy: null });
      }
    },
});
