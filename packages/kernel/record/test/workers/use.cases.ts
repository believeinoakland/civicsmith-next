// Whether a document is released for use: the one use reader, what stands while there is none, and how a held bundle
// answers it.
import assert from "node:assert/strict";
import { type ObjectTypeName, sha256 } from "@civicsmith/kernel-grammar";
import type { ForeignCode } from "@civicsmith/kernel-ops";
import { casesObject } from "@civicsmith/workers-test/cases";
import {
  type HeldBundle,
  heldAndVisible,
  type Promoted,
  readBundle,
  readFile,
  registerFileReferences,
  registerUseReader,
  type UseReader,
} from "../../contract.ts";
import { id, inline, large, PROJECT_A, refusedWith, value, type World, world, writeNote } from "./support.ts";

const held = (code: string) => ({ use: "held" as const, code: code as ForeignCode });
const RELEASED = { use: "released" } as const;
const seen = (w: World, bundle: string, ctx = w.ctx.ann) =>
  value(heldAndVisible(w.notes, ctx, id(bundle))) as HeldBundle;

export const Cases = casesObject({
  // canon:81qzj2 — Nothing captured is read, searched, cited or published until it has a file safety verdict
  "until a use reader is registered, a bundle holding a large file is not in use, and one holding none is": async (
    s,
  ) => {
    const w = await world(s);
    value(registerFileReferences(w.notes, "note" as ObjectTypeName, () => []));
    const captured = value(writeNote(w, { files: [large("scan.pdf", "a scan"), inline("aside.txt", "said")] }));
    const plain = value(writeNote(w, { files: [inline("aside.txt", "said")] }));
    assert.deepEqual(seen(w, captured.bundle), {
      held: "bundle",
      type: "note",
      project: null,
      inUse: false,
      heldFor: "uses_unreadable",
    });
    assert.equal(seen(w, plain.bundle).inUse, true);
    assert.equal(value(readBundle(w.notes, w.ctx.ann, captured.bundle)).id, captured.bundle, "what is held is read");
    assert.equal(value(readFile(w.notes, w.ctx.ann, captured.bundle, "aside.txt")).text, "said", "and so is a file");
  },

  // canon:81qzj2 — Nothing captured is read, searched, cited or published until it has a file safety verdict
  // canon:b1pq6n — A threat found, or no verdict, leaves the bytes held as evidence and out of use
  "a document's use is asked at each use, for its large files' digests, and a release can be withdrawn": async (s) => {
    const w = await world(s);
    let answer: unknown = held("awaiting_scan");
    const asked: unknown[] = [];
    value(
      registerUseReader(w.record, (document, files) => {
        asked.push([document, files]);
        return answer as ReturnType<UseReader>;
      }),
    );
    const landed = value(
      writeNote(w, { files: [large("a.pdf", "one"), large("b.pdf", "two"), large("c.pdf", "one"), inline("t", "x")] }),
    );
    const bundle = seen(w, landed.bundle);
    assert.deepEqual(asked, [], "a caller that asks only whether it is held asks nothing of its use");
    assert.equal(bundle.inUse, false);
    assert.deepEqual(asked, [[landed.bundle, [sha256("one"), sha256("two")]]]);
    assert.equal(bundle.heldFor, "awaiting_scan");
    answer = RELEASED;
    assert.deepEqual([bundle.inUse, bundle.heldFor], [true, null], "judged afresh, from the value already held");
    answer = held("threat_found");
    assert.deepEqual([bundle.inUse, bundle.heldFor], [false, "threat_found"]);
    for (const wrong of [
      undefined,
      null,
      true,
      "released",
      {},
      { use: "maybe" },
      held("Not a code"),
      { use: "held" },
    ]) {
      answer = wrong;
      assert.deepEqual([bundle.inUse, bundle.heldFor], [false, "uses_unreadable"], JSON.stringify(wrong));
    }
    answer = Promise.resolve(RELEASED);
    assert.equal(bundle.inUse, false, "an answer that comes later is none");
    answer = RELEASED;
    const base = (landed as Promoted).version;
    value(writeNote(w, { target: { bundle: landed.bundle, base }, files: [large("a.pdf", "three")] }));
    asked.length = 0;
    assert.equal(seen(w, landed.bundle).inUse, true);
    assert.deepEqual(asked, [[landed.bundle, [sha256("three"), sha256("two"), sha256("one")]]], "of its live version");
  },

  // canon:b1pq6n — A threat found, or no verdict, leaves the bytes held as evidence and out of use
  "a use reader that throws leaves the document out of use, saying it could not be read": async (s) => {
    const w = await world(s);
    value(
      registerUseReader(w.record, () => {
        throw new Error("the verdicts cannot be read");
      }),
    );
    const bundle = seen(w, value(writeNote(w, { files: [large("scan.pdf", "a scan")] })).bundle);
    assert.deepEqual([bundle.inUse, bundle.heldFor], [false, "uses_unreadable"]);
  },

  // canon:jppjc8 — A policy captured from confidential material keeps that material's sight, and to others is answered as absent
  "a document the caller may not see is not held, and its use is not asked": async (s) => {
    const w = await world(s);
    let asked = 0;
    value(
      registerUseReader(w.record, () => {
        asked++;
        return held("awaiting_scan");
      }),
    );
    const secret = value(writeNote(w, { restrictedTo: [PROJECT_A], files: [large("scan.pdf", "a scan")] }));
    refusedWith(heldAndVisible(w.notes, w.ctx.bo, secret.bundle), "id_unknown");
    assert.equal(asked, 0);
    assert.equal(seen(w, secret.bundle).heldFor, "awaiting_scan");
  },
});
