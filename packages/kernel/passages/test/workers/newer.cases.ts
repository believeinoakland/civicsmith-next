// The newer documents of a document's address: the one reader of them, what a passage's read says while there is none,
// and which of them it names.
import assert from "node:assert/strict";
import { deleteBundle, type PassageRef, type Promoted, readBundle } from "@civicsmith/kernel-record";
import { casesObject } from "@civicsmith/workers-test/cases";
import {
  type NewerDocumentsReader,
  readPassage,
  registerNewerDocumentsReader,
  registerPassageReader,
} from "../../contract.ts";
import { INSIDE, id, inTx, OUTSIDE, PROJECT_A, refusedWith, value, world, writeNote } from "./support.ts";

const whole = (landed: Promoted): PassageRef => ({ document: landed.bundle, extent: { kind: "document" } });

export const Cases = casesObject({
  "there is one reader of newer documents, registered at startup": async (s) => {
    const w = await world(s);
    assert.throws(() => registerNewerDocumentsReader(w.record, null as unknown as NewerDocumentsReader), TypeError);
    assert.equal(value(registerNewerDocumentsReader(w.record, () => [])), true);
    refusedWith(
      registerNewerDocumentsReader(w.record, () => []),
      "newer_documents_reader_registered",
    );
    readBundle(w.notes, w.ctx.ann, id("NOTE-2026-0001"));
    assert.throws(() => registerNewerDocumentsReader(w.record, () => []), TypeError, "after the record serves");
  },

  // canon:pr6j14 — "No newer version" is said only where the version history was read
  "with no reader, or one that cannot say, a passage is read and nothing is said of a newer document": async (s) => {
    const w = await world(s);
    value(registerPassageReader(w.record, () => INSIDE));
    let answer: () => unknown = () => null;
    value(registerNewerDocumentsReader(w.record, () => answer() as ReturnType<NewerDocumentsReader>));
    const landed = value(writeNote(w)) as Promoted;
    const read = async () => {
      const { holds, newer, historyRead } = value(await readPassage(w.notes, w.ctx.ann, whole(landed), null));
      return [holds, newer, historyRead];
    };
    const throwing = () => {
      throw new Error("the history cannot be read");
    };
    for (const wrong of [
      () => null,
      () => undefined,
      () => "NOTE-2026-0002",
      () => [7],
      () => [""],
      async () => [],
      throwing,
    ]) {
      answer = wrong;
      assert.deepEqual(await read(), [true, null, false], String(wrong));
    }
    answer = () => [];
    assert.deepEqual(await read(), [true, null, true], "the history was read and holds none");
    answer = () => [landed.bundle];
    assert.deepEqual(await read(), [true, null, true], "a document is not newer than itself");
  },

  // canon:0vn2hx — Every read gives each passage's standing and whether a newer capture of its document holds it
  // canon:78jct7 — A new capture of the same address is a new document, and its passages are new content
  // canon:jppjc8 — A policy captured from confidential material keeps that material's sight, and to others is answered as absent
  "the newest later document the caller may see is named, and one it may not see or held no more is passed over":
    async (s) => {
      const w = await world(s);
      const asked: string[] = [];
      value(
        registerPassageReader(w.record, (passage, version) => {
          asked.push(`${passage.document} ${version.bundle}`);
          return version.bundle === first.bundle ? OUTSIDE : INSIDE;
        }),
      );
      let later: readonly Promoted["bundle"][] = [];
      value(registerNewerDocumentsReader(w.record, (document) => (document === first.bundle ? later : [])));
      const first = value(writeNote(w)) as Promoted;
      const second = value(writeNote(w)) as Promoted;
      const secret = value(writeNote(w, { restrictedTo: [PROJECT_A] })) as Promoted;
      later = [id("NOTE-2026-0404"), secret.bundle, second.bundle];
      const newer = async (ctx = w.ctx.ann) => value(await readPassage(w.notes, ctx, whole(first), null)).newer;
      assert.deepEqual(await newer(), {
        document: secret.bundle,
        version: secret.version,
        holds: true,
        bounds: INSIDE,
      });
      assert.deepEqual(asked, [`${first.bundle} ${first.bundle}`, `${secret.bundle} ${secret.bundle}`]);
      asked.length = 0;
      assert.deepEqual(await newer(w.ctx.bo), {
        document: second.bundle,
        version: second.version,
        holds: true,
        bounds: INSIDE,
      });
      assert.ok(!asked.some((one) => one.includes(secret.bundle)), "nothing is read of the one out of sight");
      value(
        inTx(w.notesStore, (tx) =>
          deleteBundle(w.notes, tx, w.ctx.ann, { bundle: second.bundle, base: second.version, reason: "A duplicate." }),
        ),
      );
      assert.equal(await newer(w.ctx.bo), null, "one removed by a gated deletion");
    },
});
