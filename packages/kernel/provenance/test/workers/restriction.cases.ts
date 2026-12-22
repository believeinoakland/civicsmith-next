// Provenance under a team-wide document restricted to projects: its home, receipts, determinations and weight seen
// only by a caller who may see the document, a second home refused alike at the gate and the audit, and every row seen
// by the team once the restriction is released.
import assert from "node:assert/strict";
import type { ObjectTypeName } from "@civicsmith/kernel-grammar";
import type { Edge, EdgeKind } from "@civicsmith/kernel-record";
import { auditPage, promote, registerProjectReader, releaseRestriction } from "@civicsmith/kernel-record";
import { casesObject } from "@civicsmith/workers-test/cases";
import {
  awaitingDetermination,
  type CorroboratingEdge,
  homeOf,
  type Observation,
  receiptsAt,
  receiptsOf,
  recordReceipt,
  registerBytes,
  registeredHome,
  weightOf,
} from "../../contract.ts";
import {
  ANNS,
  actor,
  capture,
  createDocument,
  digest,
  direct,
  documentOf,
  id,
  inline,
  inTx,
  large,
  refusedWith,
  uploaded,
  value,
  type World,
  world,
} from "./support.ts";

const ADDRESS = "https://clerk.example.gov/closed-session.pdf";

const edge = (record: string): CorroboratingEdge => ({
  record: id(record),
  edge: {
    kind: "corroborates" as EdgeKind,
    target: id("DOC-2026-0001"),
    status: "confirmed" as Edge["status"],
    note: "matches",
  },
});

// Bytes captured by Ann under a document restricted to her project.
const secret = (w: World, text = "closed session minutes", observed: Observation = direct(ADDRESS)) =>
  capture(w, digest(text), observed, { restrictedTo: [ANNS] });

// The findings a write refused by the gate carries, as code, severity and path.
const findingsOf = (outcome: { readonly ok: boolean; readonly findings?: readonly unknown[] }) =>
  outcome.ok
    ? "landed"
    : ((outcome.findings ?? []) as readonly { code: string; severity: string; path: string | null }[]).map((found) => [
        found.code,
        found.severity,
        found.path,
      ]);

export const Cases = casesObject({
  // canon:jppjc8 — A policy captured from confidential material keeps that material's sight, and to others is answered as absent
  // canon:e7qaa1 — What cannot be established about held bytes is undetermined with its reason, never repaired by guess
  "a home restricted to projects is held to every caller, and named only to one who sees one of them": async (s) => {
    const w = await world(s);
    const held = secret(w);
    const bytes = digest("closed session minutes");
    assert.deepEqual(homeOf(w.provenance, w.ctx.ann, bytes), { home: "held", document: held.document });
    assert.deepEqual(homeOf(w.provenance, w.ctx.scheduler, bytes), { home: "held", document: held.document });
    assert.deepEqual(homeOf(w.provenance, w.ctx.bo, bytes), { home: "held", document: null });
    assert.deepEqual(registeredHome(w.provenance, bytes), { home: "held", document: held.document });
  },

  // canon:jppjc8 — A policy captured from confidential material keeps that material's sight, and to others is answered as absent
  "the receipts, waits and weight of a restricted document are absent to a caller who may not see it": async (s) => {
    const w = await world(s);
    const bytes = digest("closed session minutes");
    const held = secret(w, "closed session minutes", uploaded());
    assert.deepEqual(receiptsOf(w.provenance, w.ctx.ann, bytes), [held.receipt]);
    assert.deepEqual(receiptsOf(w.provenance, w.ctx.bo, bytes), []);
    assert.deepEqual(awaitingDetermination(w.provenance, w.ctx.ann, 0, 10).receipts, [held.receipt]);
    assert.deepEqual(awaitingDetermination(w.provenance, w.ctx.bo, 0, 10).receipts, []);
    assert.equal(value(weightOf(w.provenance, w.ctx.ann, bytes, [])).chainIntegrity.length, 1);
    refusedWith(weightOf(w.provenance, w.ctx.bo, bytes, []), "capture_unseen");
  },

  // canon:jppjc8 — A policy captured from confidential material keeps that material's sight, and to others is answered as absent
  "a page fills past the rows the caller may not see, and its position is the last row read": async (s) => {
    const w = await world(s);
    secret(w, "first, restricted");
    secret(w, "second, restricted");
    const open = capture(w, digest("third, team-wide"), direct(ADDRESS));
    const page = receiptsAt(w.provenance, w.ctx.bo, ADDRESS, 0, 1);
    assert.deepEqual(page.receipts, [open.receipt]);
    assert.deepEqual(receiptsAt(w.provenance, w.ctx.bo, ADDRESS, page.next, 10), { receipts: [], next: page.next });
    assert.equal(receiptsAt(w.provenance, w.ctx.ann, ADDRESS, 0, 10).receipts.length, 3);
    assert.deepEqual(receiptsAt(w.provenance, w.ctx.bo, ADDRESS, 0, 2), { receipts: [open.receipt], next: 3 });
  },

  // canon:jppjc8 — A policy captured from confidential material keeps that material's sight, and to others is answered as absent
  "a restricted record a caller may not see corroborates nothing to it, and is counted apart": async (s) => {
    const w = await world(s);
    const bytes = digest("minutes");
    capture(w, bytes);
    const hidden = secret(w);
    const toAnn = value(weightOf(w.provenance, w.ctx.ann, bytes, [edge(hidden.document)])).corroboration;
    assert.deepEqual([toAnn.distinctContent, toAnn.unresolved], [1, 0]);
    const toBo = value(weightOf(w.provenance, w.ctx.bo, bytes, [edge(hidden.document)])).corroboration;
    assert.deepEqual([toBo.distinctContent, toBo.unresolved], [0, 1]);
  },

  // canon:jar177 — The register is keyed by the bytes, and a capture has one home
  // canon:ep3cxn — Registering held bytes under a second document is refused by name
  // canon:ta5ckm — A check is fed identical input wherever it runs
  "a second home of bytes homed at a restricted document is refused to every writer, never naming the holder": async (
    s,
  ) => {
    const w = await world(s);
    secret(w);
    const bytes = digest("closed session minutes");
    for (const ctx of [w.ctx.bo, w.ctx.ann]) {
      const second = inTx(w.intakeStore, (tx) =>
        promote(w.intake, tx, ctx, {
          target: { create: "document" as ObjectTypeName, year: 2026, slug: null },
          writer: { writer: "authored" },
          files: [inline("bundle.md", documentOf()), large("copy.bin", bytes)],
          resolves: [],
        }),
      );
      assert.deepEqual(findingsOf(second), [["home_held", "error", "copy.bin"]]);
    }
    const registered = inTx(w.intakeStore, (tx) => {
      const made = createDocument(w, tx, [], w.ctx.bo);
      return registerBytes(w.provenance, tx, w.ctx.bo, bytes, made.bundle, []);
    });
    assert.deepEqual(registered, { ok: false, code: "home_held" });
    const audited = await auditPage(w.record, w.ctx.scheduler, async () => true, [], 0, 50);
    assert.deepEqual(
      audited.findings.filter((found) => found.finding.code === "home_held"),
      [],
      "nothing landed for the audit to find",
    );
  },

  // canon:wtjztg — The evidence stays shared, with named exceptions
  "a file cut from a restricted container is homed only where no one else sees it, until the container is released":
    async (s) => {
      const w = await world(s);
      value(registerProjectReader(w.record, (project) => (project === ANNS ? { owners: [actor("ann")] } : null)));
      const zip = digest("packet in confidence");
      const held = secret(w, "packet in confidence", uploaded("a source in confidence"));
      const cut = (text: string, restrictedTo?: readonly [typeof ANNS], ctx = w.ctx.ann) =>
        inTx(w.intakeStore, (tx) => {
          const made = createDocument(w, tx, [], ctx, restrictedTo);
          value(registerBytes(w.provenance, tx, ctx, digest(text), made.bundle, []));
          return recordReceipt(w.provenance, tx, ctx, digest(text), made.bundle, "document", {
            route: "unpacked",
            container: zip,
            innerPath: "letter.pdf",
          });
        });
      for (const ctx of [w.ctx.ann, w.ctx.scheduler]) {
        refusedWith(cut("a letter", undefined, ctx), "container_restricted");
      }
      refusedWith(cut("a letter", undefined, w.ctx.bo), "container_unregistered", "to Bo there is no container");
      assert.deepEqual(receiptsOf(w.provenance, w.ctx.ann, digest("a letter")), []);
      const kept = value(cut("a letter", [ANNS]));
      assert.deepEqual(kept.source, { source: "stated", giver: "a source in confidence" });
      assert.deepEqual(receiptsOf(w.provenance, w.ctx.ann, digest("a letter")), [kept]);
      assert.deepEqual(receiptsOf(w.provenance, w.ctx.bo, digest("a letter")), []);
      value(
        inTx(w.intakeStore, (tx) =>
          releaseRestriction(w.intake, tx, w.ctx.ann, { bundle: held.document, reason: "The source agreed." }),
        ),
      );
      assert.equal(cut("a second letter").ok, true, "a container the team may see limits nothing");
    },

  // canon:jppjc8 — A policy captured from confidential material keeps that material's sight, and to others is answered as absent
  "once the restriction is released, the team sees the home, the receipts and the weight": async (s) => {
    const w = await world(s);
    value(registerProjectReader(w.record, (project) => (project === ANNS ? { owners: [actor("ann")] } : null)));
    const bytes = digest("closed session minutes");
    const held = secret(w);
    value(
      inTx(w.intakeStore, (tx) =>
        releaseRestriction(w.intake, tx, w.ctx.ann, { bundle: held.document, reason: "Read into the minutes." }),
      ),
    );
    assert.deepEqual(homeOf(w.provenance, w.ctx.bo, bytes), { home: "held", document: held.document });
    assert.deepEqual(receiptsOf(w.provenance, w.ctx.bo, bytes), [held.receipt]);
    assert.deepEqual(receiptsAt(w.provenance, w.ctx.bo, ADDRESS, 0, 10).receipts, [held.receipt]);
    assert.equal(value(weightOf(w.provenance, w.ctx.bo, bytes, [])).chainIntegrity.length, 1);
  },
});
