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
      const stated = value(writeNote(w, { target: accretive, capture: "scan.pdf" })) as Promoted;
      assert.equal(captureOf(w, stated), "scan.pdf");
      refusedWith(writeNote(w, { target: accretive, capture: "b.pdf" }), "not_accretive");
      value(writeNote(w, { target: over(stated), writer: mechanical, fields: { title: "Refreshed" } }));
      assert.equal(captureOf(w, stated), "scan.pdf");
    },
});
