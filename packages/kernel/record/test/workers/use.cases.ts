// Whether a document is released for use: the one use reader, what stands while there is none, and how a held bundle
// and a passage read answer it.
import assert from "node:assert/strict";
import { sha256 } from "@civicsmith/kernel-grammar";
import type { ForeignCode } from "@civicsmith/kernel-ops";
import { casesObject } from "@civicsmith/workers-test/cases";
import {
  type HeldBundle,
  heldAndVisible,
  type PassageRef,
  type Promoted,
  readBundle,
  readFile,
  readPassage,
  registerPassageReader,
  registerUseReader,
  type UseReader,
} from "../../contract.ts";
import { id, inline, large, PROJECT_A, refusedWith, value, type World, world, writeNote } from "./support.ts";

const held = (code: string) => ({ use: "held" as const, code: code as ForeignCode });
const RELEASED = { use: "released" } as const;
const whole = (document: string): PassageRef => ({ document: id(document), extent: { kind: "document" } });
const seen = (w: World, bundle: string, ctx = w.ctx.ann) =>
  value(heldAndVisible(w.notes, ctx, id(bundle))) as HeldBundle;

export const Cases = casesObject({
  "there is one use reader, registered at startup": async (s) => {
    const w = await world(s);
    assert.throws(() => registerUseReader(w.record, null as unknown as UseReader), TypeError);
    assert.equal(value(registerUseReader(w.record, () => RELEASED)), true);
    refusedWith(
      registerUseReader(w.record, () => RELEASED),
      "use_reader_registered",
    );
    readBundle(w.notes, w.ctx.ann, id("NOTE-2026-0001"));
    assert.throws(() => registerUseReader(w.record, () => RELEASED), TypeError, "after the record serves");
  },

  // canon:81qzj2 — Nothing captured is read, searched, cited or published until it has a file safety verdict
  "until a use reader is registered, a bundle holding a large file is not in use, and one holding none is": async (
    s,
  ) => {
    const w = await world(s);
    let asked = 0;
    value(
      registerPassageReader(w.record, () => {
        asked++;
        return true;
      }),
    );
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
    const refused = await readPassage(w.notes, w.ctx.ann, whole(captured.bundle), null);
    refusedWith(refused, "document_not_in_use");
    assert.equal(!refused.ok && refused.heldFor, "uses_unreadable");
    assert.equal(asked, 0, "the passage reader is not shown a document held out of use");
    assert.equal(value(await readPassage(w.notes, w.ctx.ann, whole(plain.bundle), null)).holds, true);
    assert.equal(value(readBundle(w.notes, w.ctx.ann, captured.bundle)).id, captured.bundle, "what is held is read");
    assert.equal(value(readFile(w.notes, w.ctx.ann, captured.bundle, "aside.txt")).text, "said");
  },

  // canon:81qzj2 — Nothing captured is read, searched, cited or published until it has a file safety verdict
  // canon:b1pq6n — A threat found, or no verdict, leaves the bytes held as evidence and out of use
  "a document's use is asked at each use, for its large files' digests, and a release can be withdrawn": async (s) => {
    const w = await world(s);
    value(registerPassageReader(w.record, () => true));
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
    assert.equal(value(await readPassage(w.notes, w.ctx.ann, whole(landed.bundle), null)).holds, true);
    answer = held("threat_found");
    assert.deepEqual([bundle.inUse, bundle.heldFor], [false, "threat_found"]);
    const refused = await readPassage(w.notes, w.ctx.ann, whole(landed.bundle), null);
    refusedWith(refused, "document_not_in_use");
    assert.equal(!refused.ok && refused.heldFor, "threat_found");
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
  },

  // canon:jppjc8 — A policy captured from confidential material keeps that material's sight, and to others is answered as absent
  "a document the caller may not see reads as an unknown passage, and its use is not asked": async (s) => {
    const w = await world(s);
    value(registerPassageReader(w.record, () => true));
    let asked = 0;
    value(
      registerUseReader(w.record, () => {
        asked++;
        return held("awaiting_scan");
      }),
    );
    const secret = value(writeNote(w, { restrictedTo: [PROJECT_A], files: [large("scan.pdf", "a scan")] }));
    refusedWith(await readPassage(w.notes, w.ctx.bo, whole(secret.bundle), null), "passage_unknown");
    refusedWith(heldAndVisible(w.notes, w.ctx.bo, secret.bundle), "id_unknown");
    assert.equal(asked, 0);
    refusedWith(await readPassage(w.notes, w.ctx.ann, whole(secret.bundle), null), "document_not_in_use");
  },

  // canon:81qzj2 — Nothing captured is read, searched, cited or published until it has a file safety verdict
  // canon:0vn2hx — Every read gives each passage's standing and whether a newer capture of its document holds it
  "a passage cited from a released version is read; a newer capture still held is named and not read": async (s) => {
    const w = await world(s);
    const shown: string[] = [];
    value(
      registerPassageReader(w.record, (_passage, version) => {
        shown.push(version.version);
        return true;
      }),
    );
    let clear = [sha256("first")];
    value(
      registerUseReader(w.record, (_document, files) =>
        files.every((one) => clear.includes(one)) ? RELEASED : held("awaiting_scan"),
      ),
    );
    const first = value(writeNote(w, { files: [large("scan.pdf", "first")] })) as Promoted;
    const second = value(
      writeNote(w, {
        target: { bundle: first.bundle, base: first.version },
        files: [large("scan.pdf", "second")],
      }),
    ) as Promoted;
    assert.deepEqual(value(await readPassage(w.notes, w.ctx.ann, whole(first.bundle), first.version)), {
      document: first.bundle,
      version: first.version,
      holds: true,
      newer: { version: second.version, holds: null },
    });
    assert.deepEqual(shown, [first.version]);
    refusedWith(await readPassage(w.notes, w.ctx.ann, whole(first.bundle), null), "document_not_in_use");
    assert.equal(seen(w, first.bundle).inUse, false, "a held bundle answers for its live version");
    clear = [...clear, sha256("second")];
    assert.deepEqual(value(await readPassage(w.notes, w.ctx.ann, whole(first.bundle), first.version)).newer, {
      version: second.version,
      holds: true,
    });
  },
});
