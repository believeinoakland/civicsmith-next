// The reader of a document's versions, given once to the package that judges passages: what it gives beyond a file's
// read, and what it answers nothing for.
import assert from "node:assert/strict";
import type { ObjectTypeName } from "@civicsmith/kernel-grammar";
import { casesObject } from "@civicsmith/workers-test/cases";
import {
  bindRecordPackage,
  createRecord,
  type Diverged,
  deleteBundle,
  openVersionReader,
  type Promoted,
  readFile,
  registerFileReferences,
  registerUseReader,
  type UseReader,
  type VersionKey,
} from "../../contract.ts";
import { inline, inTx, large, NOTE_TYPE, NOTES, PROJECT_A, refusedWith, value, world, writeNote } from "./support.ts";

export const Cases = casesObject({
  // canon:vvzh0h — A guarantee the store states is enforced by something the store controls
  "the reader of versions is given once, at startup, and reads the versions of its own record alone": async (s) => {
    const w = await world(s);
    const read = value(openVersionReader(w.record));
    refusedWith(openVersionReader(w.record), "version_reader_taken");
    const note = value(writeNote(w)) as Promoted;
    assert.throws(() => openVersionReader(w.record), TypeError, "after the record serves");
    const other = createRecord(w.clock, { fill: (bytes) => crypto.getRandomValues(bytes) });
    const elsewhere = value(bindRecordPackage(other, w.stores.corpus, NOTES(), [NOTE_TYPE]));
    assert.equal(read(w.notes, w.ctx.ann, note.bundle, null)?.version, note.version);
    assert.throws(() => read(elsewhere, w.ctx.ann, note.bundle, null), TypeError);
  },

  // canon:p80hn5 — A fact from a public document follows that document's visibility
  // canon:81qzj2 — Nothing captured is read, searched, cited or published until it has a file safety verdict
  // canon:jppjc8 — A policy captured from confidential material keeps that material's sight, and to others is answered as absent
  // canon:343836 — A write over a stale base is never silently applied
  "a version is given with its texts whatever they name and why it is out of use, and none a bundle's read would not show or that was never live":
    async (s) => {
      const w = await world(s);
      const read = value(openVersionReader(w.record));
      value(registerFileReferences(w.notes, "note" as ObjectTypeName, () => null));
      const releases = new Map<string, boolean>();
      value(
        registerUseReader(w.record, (document) =>
          releases.get(document) ? { use: "released" } : ({ use: "held", code: "no_verdict" } as ReturnType<UseReader>),
        ),
      );
      const files = [inline("said.txt", "what was said"), large("scan.pdf", "a scan"), large("copy.pdf", "a copy")];
      const first = value(writeNote(w, { files, capture: "scan.pdf" })) as Promoted;
      refusedWith(readFile(w.notes, w.ctx.ann, first.bundle, "said.txt"), "file_withheld");
      const shown = read(w.notes, w.ctx.ann, first.bundle, null);
      assert.ok(shown !== null);
      assert.deepEqual(
        [shown.bundle, shown.version, shown.files.map(({ path }) => path).sort(), shown.capture?.path, shown.heldFor],
        [first.bundle, first.version, ["bundle.md", "copy.pdf", "said.txt", "scan.pdf"], "scan.pdf", "no_verdict"],
      );
      assert.deepEqual(["said.txt", "scan.pdf", "absent.txt"].map(shown.text), ["what was said", null, null]);
      releases.set(first.bundle, true);
      assert.equal(read(w.notes, w.ctx.ann, first.bundle, null)?.heldFor, null, "asked again at each read");

      const revise = (title: string) =>
        value(writeNote(w, { target: { bundle: first.bundle, base: first.version }, fields: { title } }));
      const second = revise("Revised") as Promoted;
      const aside = revise("Over a stale base") as Diverged;
      assert.equal(aside.landed, "diverged");
      const of = (version: VersionKey | null) => read(w.notes, w.ctx.ann, first.bundle, version)?.version ?? null;
      assert.deepEqual([null, first.version, second.version, aside.branch].map(of), [
        second.version,
        first.version,
        second.version,
        null,
      ]);
      assert.equal(read(w.notes, w.ctx.ann, first.bundle, first.version)?.text("said.txt"), "what was said");

      const secret = value(writeNote(w, { restrictedTo: [PROJECT_A] })) as Promoted;
      assert.equal(read(w.notes, w.ctx.ann, secret.bundle, null)?.version, secret.version);
      assert.equal(read(w.notes, w.ctx.bo, secret.bundle, null), null, "restricted, out of bo's sight");
      assert.equal(read(w.notes, w.ctx.ann, secret.bundle, second.version), null, "another document's version");
      value(
        inTx(w.notesStore, (tx) =>
          deleteBundle(w.notes, tx, w.ctx.ann, { bundle: secret.bundle, base: secret.version, reason: "A duplicate." }),
        ),
      );
      assert.equal(read(w.notes, w.ctx.ann, secret.bundle, secret.version), null, "removed by a gated deletion");
    },
});
