// Which of a version's files is the captured original: stated at a write, carried until another is stated, shown to
// the passage reader, and refused where it names no large file.
import assert from "node:assert/strict";
import type { ObjectTypeName } from "@civicsmith/kernel-grammar";
import { casesObject } from "@civicsmith/workers-test/cases";
import {
  bundleHistory,
  changeState,
  type DocumentVersion,
  declareMechanicalOperation,
  judge,
  type Promoted,
  promote,
  readBundle,
  readPassage,
  registerPassageReader,
  registerUseReader,
  type StateName,
} from "../../contract.ts";
import { documentOf, inline, inTx, large, refusedWith, value, type World, world, writeNote } from "./support.ts";

/** A world whose documents are all in use, with every version its passage reader is shown. */
async function watched(s: DurableObjectState): Promise<{ readonly w: World; readonly shown: DocumentVersion[] }> {
  const w = await world(s);
  const shown: DocumentVersion[] = [];
  value(registerUseReader(w.record, () => ({ use: "released" })));
  value(
    registerPassageReader(w.record, (_passage, version) => {
      shown.push(version);
      return true;
    }),
  );
  return { w, shown };
}

const captureOf = (w: World, landed: Promoted) => value(readBundle(w.notes, w.ctx.ann, landed.bundle)).capture;
const over = (landed: Promoted) => ({ bundle: landed.bundle, base: landed.version });

export const Cases = casesObject({
  // canon:3sxgpd — The document's own bytes are the record's word on what it is
  "a version states which held file is the captured original, and the passage reader is shown it": async (s) => {
    const { w, shown } = await watched(s);
    const files = [large("page.png", "a picture"), large("scan.pdf", "a scan")];
    const landed = value(writeNote(w, { files, capture: "scan.pdf" })) as Promoted;
    assert.equal(captureOf(w, landed), "scan.pdf");
    const at = { document: landed.bundle, extent: { kind: "document" } };
    value(await readPassage(w.notes, w.ctx.ann, at, null));
    assert.deepEqual(
      shown[0]?.capture,
      landed.files.find((file) => file.path === "scan.pdf"),
    );
    const unstated = value(writeNote(w, { files })) as Promoted;
    assert.equal(captureOf(w, unstated), null);
    value(await readPassage(w.notes, w.ctx.ann, { ...at, document: unstated.bundle }, null));
    assert.equal(shown[1]?.capture, null, "none is guessed at where none is stated");
  },

  // canon:0vn2hx — Every read gives each passage's standing and whether a newer capture of its document holds it
  "the captured original is carried by every later write until one states another, which is a newer capture": async (
    s,
  ) => {
    const { w } = await watched(s);
    const first = value(writeNote(w, { files: [large("scan.pdf", "one")], capture: "scan.pdf" })) as Promoted;
    const again = value(writeNote(w, { target: over(first), files: [large("scan.pdf", "two")] })) as Promoted;
    assert.equal(captureOf(w, again), "scan.pdf", "captured again at the same path");
    const added = value(
      writeNote(w, { target: { bundle: first.bundle, accretive: true }, files: [large("better.pdf", "three")] }),
    ) as Promoted;
    assert.equal(captureOf(w, added), "scan.pdf");
    const verified = value(
      inTx(w.notesStore, (tx) =>
        changeState(w.notes, tx, w.ctx.ann, { ...over(added), to: "verified" as StateName, reason: "It was checked." }),
      ),
    );
    assert.equal(captureOf(w, verified), "scan.pdf", "a state change keeps it");
    const document = value(readBundle(w.notes, w.ctx.ann, first.bundle));
    const { current_state, prior_state, state_history } = document.fields;
    const kept = { current_state, prior_state, state_history } as NonNullable<
      Parameters<typeof writeNote>[1]
    >["fields"];
    const moved = value(
      writeNote(w, { target: over(verified), ...(kept ? { fields: kept } : {}), capture: "better.pdf" }),
    ) as Promoted;
    assert.equal(captureOf(w, moved), "better.pdf");
    const read = value(
      await readPassage(w.notes, w.ctx.ann, { document: first.bundle, extent: { kind: "document" } }, verified.version),
    );
    assert.equal(read.newer?.version, moved.version, "the same files, another of them the original");
    assert.deepEqual(
      value(bundleHistory(w.notes, w.ctx.ann, first.bundle, 0, 10)).revisions.map((one) => one.capture),
      ["better.pdf", "scan.pdf", "scan.pdf", "scan.pdf", "scan.pdf"],
    );
    const migrated = value(
      writeNote(w, { target: { ...over(moved), migrateTo: 2 }, fields: { ...kept, schema: "note@2" } }),
    ) as Promoted;
    assert.equal(captureOf(w, migrated), "better.pdf", "a migration keeps it");
  },

  "a captured original that is no large file of the version is refused, as stated or as carried": async (s) => {
    const { w } = await watched(s);
    const files = [large("scan.pdf", "one"), inline("notes.txt", "seen")];
    refusedWith(writeNote(w, { files, capture: "absent.pdf" }), "capture_unknown");
    refusedWith(writeNote(w, { files, capture: "notes.txt" }), "capture_unknown", "captured bytes are a large file's");
    refusedWith(writeNote(w, { files, capture: "" }), "capture_unknown");
    const landed = value(writeNote(w, { files, capture: "scan.pdf" })) as Promoted;
    refusedWith(writeNote(w, { target: over(landed), files: [inline("scan.pdf", "text now")] }), "capture_unknown");
    assert.deepEqual(
      value(
        judge(w.notes, w.ctx.ann, {
          target: { create: "note" as ObjectTypeName, year: 2026, slug: null },
          writer: { writer: "authored" },
          files: [inline("bundle.md", documentOf("note"))],
          resolves: [],
          capture: "absent.pdf",
        }),
      ),
      [],
      "judging answers the gate's findings alone",
    );
  },

  // canon:0vn2hx — Every read gives each passage's standing and whether a newer capture of its document holds it
  // canon:ws7h4n — Migrating a bundle to a new schema is an explicit, history-preserving rewrite
  "a migration captures nothing: it neither states another captured original nor gives it other bytes": async (s) => {
    const { w } = await watched(s);
    const files = [large("a.pdf", "one"), large("b.pdf", "two"), inline("notes.txt", "seen")];
    const landed = value(writeNote(w, { files, capture: "a.pdf" })) as Promoted;
    const unstated = value(writeNote(w, { files })) as Promoted;
    const migrating = (from: Promoted) => ({ target: { ...over(from), migrateTo: 2 }, fields: { schema: "note@2" } });
    refusedWith(writeNote(w, { ...migrating(landed), capture: "b.pdf" }), "capture_moved");
    refusedWith(writeNote(w, { ...migrating(landed), files: [large("a.pdf", "other")] }), "capture_moved");
    refusedWith(writeNote(w, { ...migrating(unstated), capture: "a.pdf" }), "capture_moved", "a first one too");
    const migrated = value(
      writeNote(w, { ...migrating(landed), files: [inline("notes.txt", "rewritten")], capture: "a.pdf" }),
    ) as Promoted;
    assert.equal(captureOf(w, migrated), "a.pdf");
    const cited = { document: landed.bundle, extent: { kind: "document" } };
    assert.equal(value(await readPassage(w.notes, w.ctx.ann, cited, landed.version)).newer, null);
  },

  // canon:5mzwff — A replayed creation carries the past's bytes verbatim
  // canon:343836 — A write over a stale base is never silently applied
  "a replayed creation states its captured original, and a write over a stale base leaves the live one's": async (
    s,
  ) => {
    const { w } = await watched(s);
    const replayed = value(
      inTx(w.notesStore, (tx) =>
        promote(w.notes, tx, w.ctx.operator, {
          target: { replay: "note" as ObjectTypeName, id: "NOTE-2025-0001" as Promoted["bundle"] },
          writer: { writer: "authored" },
          files: [inline("bundle.md", documentOf("note", { id: "NOTE-2025-0001" })), large("a.pdf", "one")],
          resolves: [],
          capture: "a.pdf",
        }),
      ),
    ) as Promoted;
    assert.equal(captureOf(w, replayed), "a.pdf");
    const live = value(writeNote(w, { target: over(replayed), files: [large("b.pdf", "two")] })) as Promoted;
    const stale = value(writeNote(w, { target: over(replayed), files: [large("c.pdf", "three")], capture: "c.pdf" }));
    assert.equal(stale.landed, "diverged");
    assert.equal(captureOf(w, live), "a.pdf");
    const cited = { document: replayed.bundle, extent: { kind: "document" } };
    const read = value(await readPassage(w.notes, w.ctx.ann, cited, replayed.version));
    assert.equal(read.newer?.version, live.version, "a kept branch is no newer capture");
  },

  // canon:m3y9mz — Accretive adds need no base check
  // canon:ja743p — A mechanical write changes only its operation's declared fields
  "an accretive add may state the first captured original and never change it, and a mechanical write does neither":
    async (s) => {
      const { w } = await watched(s);
      const operation = value(declareMechanicalOperation(w.notes, "refresh", ["title"]));
      const landed = value(writeNote(w, { files: [large("scan.pdf", "one"), large("b.pdf", "two")] })) as Promoted;
      const accretive = { bundle: landed.bundle, accretive: true } as const;
      const mechanical = { writer: "mechanical", operation } as const;
      const refused = writeNote(w, { target: over(landed), writer: mechanical, capture: "scan.pdf" });
      refusedWith(refused, "fields_undeclared");
      assert.deepEqual(!refused.ok && refused.fields, ["capture"]);
      const forecast = (capture?: string) =>
        value(
          judge(w.notes, w.ctx.ann, {
            target: over(landed),
            writer: mechanical,
            files: [inline("bundle.md", documentOf("note"))],
            resolves: [],
            ...(capture === undefined ? {} : { capture }),
          }),
        ).map((finding) => finding.code);
      assert.deepEqual([forecast(), forecast("scan.pdf")], [[], ["fields_undeclared"]], "judging finds it alike");
      const stated = value(writeNote(w, { target: accretive, capture: "scan.pdf" })) as Promoted;
      assert.equal(captureOf(w, stated), "scan.pdf");
      refusedWith(writeNote(w, { target: accretive, capture: "b.pdf" }), "not_accretive");
      value(writeNote(w, { target: over(stated), writer: mechanical, fields: { title: "Refreshed" } }));
      assert.equal(captureOf(w, stated), "scan.pdf");
    },
});
