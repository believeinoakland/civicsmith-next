// Whether a document is released for use: the one use reader, what stands while there is none, and how a held bundle
// and a passage read answer it.
import assert from "node:assert/strict";
import { type ObjectTypeName, sha256 } from "@civicsmith/kernel-grammar";
import type { ForeignCode } from "@civicsmith/kernel-ops";
import { casesObject } from "@civicsmith/workers-test/cases";
import {
  type HeldBundle,
  heldAndVisible,
  type PassageReader,
  type PassageRef,
  type Promoted,
  readBundle,
  readFile,
  readPassage,
  registerFileReferences,
  registerNewerDocumentsReader,
  registerPassageReader,
  registerUseReader,
  type UseReader,
} from "../../contract.ts";
import { INSIDE, id, inline, large, PROJECT_A, refusedWith, value, type World, world, writeNote } from "./support.ts";

const held = (code: string) => ({ use: "held" as const, code: code as ForeignCode });
const RELEASED = { use: "released" } as const;
const whole = (document: string): PassageRef => ({ document: id(document), extent: { kind: "document" } });
const seen = (w: World, bundle: string, ctx = w.ctx.ann) =>
  value(heldAndVisible(w.notes, ctx, id(bundle))) as HeldBundle;

/** What a passage's read names a newer document as: one read, which holds the passage, or one not read. */
const newer = (landed: Promoted, holds: true | null) => ({
  document: landed.bundle,
  version: landed.version,
  holds,
  bounds: holds === null ? null : INSIDE,
});

/** A document, and one captured after it at its address, as the reader of newer documents answers. */
function recaptured(w: World): { readonly first: Promoted; readonly second: Promoted } {
  const later = new Map<string, readonly Promoted["bundle"][]>();
  value(registerNewerDocumentsReader(w.record, (document) => later.get(document) ?? []));
  const first = value(writeNote(w, { files: [large("scan.pdf", "first")] })) as Promoted;
  const second = value(writeNote(w, { files: [large("scan.pdf", "second")] })) as Promoted;
  later.set(first.bundle, [second.bundle]);
  return { first, second };
}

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
    value(registerFileReferences(w.notes, "note" as ObjectTypeName, () => []));
    let asked = 0;
    value(
      registerPassageReader(w.record, () => {
        asked++;
        return INSIDE;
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
    assert.equal(value(readFile(w.notes, w.ctx.ann, captured.bundle, "aside.txt")).text, "said", "and so is a file");
  },

  // canon:81qzj2 — Nothing captured is read, searched, cited or published until it has a file safety verdict
  // canon:b1pq6n — A threat found, or no verdict, leaves the bytes held as evidence and out of use
  "a document's use is asked at each use, for its large files' digests, and a release can be withdrawn": async (s) => {
    const w = await world(s);
    value(registerPassageReader(w.record, () => INSIDE));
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

  // canon:b1pq6n — A threat found, or no verdict, leaves the bytes held as evidence and out of use
  "a use reader that throws leaves the document out of use, saying it could not be read": async (s) => {
    const w = await world(s);
    value(registerPassageReader(w.record, () => INSIDE));
    value(
      registerUseReader(w.record, (_document, files) => {
        if (files.includes(sha256("second"))) throw new Error("the verdicts cannot be read");
        return RELEASED;
      }),
    );
    const { first, second } = recaptured(w);
    const bundle = seen(w, second.bundle);
    assert.deepEqual([bundle.inUse, bundle.heldFor], [false, "uses_unreadable"]);
    const refused = await readPassage(w.notes, w.ctx.ann, whole(second.bundle), null);
    refusedWith(refused, "document_not_in_use");
    assert.equal(!refused.ok && refused.heldFor, "uses_unreadable");
    const cited = value(await readPassage(w.notes, w.ctx.ann, whole(first.bundle), first.version));
    assert.deepEqual([cited.holds, cited.newer], [true, newer(second, null)]);
  },

  // canon:x48v7a — Every document is held whole and its text read whole, every part searchable and citable
  // canon:zqz560 — A member's firsthand observation is evidence, graded as testimony at D
  "a document its reader says cannot be cited is refused with why, still naming a newer one; a newer one is named unjudged":
    async (s) => {
      const w = await world(s);
      const answers = new Map<string, unknown>();
      value(registerPassageReader(w.record, (at) => (answers.get(at.document) ?? INSIDE) as ReturnType<PassageReader>));
      value(registerUseReader(w.record, () => RELEASED));
      const { first, second } = recaptured(w);
      for (const [answer, why] of [
        [{ citable: false, why: "not_citable_yet" }, "not_citable_yet"],
        [Promise.resolve({ citable: false, why: "observation_withdrawn" }), "observation_withdrawn"],
        [{ citable: false, why: "a reason nobody listed" }, "not_citable_yet"],
        [{ citable: false }, "not_citable_yet"],
      ] as const) {
        answers.set(first.bundle, answer);
        for (const version of [null, first.version]) {
          assert.deepEqual(await readPassage(w.notes, w.ctx.ann, whole(first.bundle), version), {
            ok: false,
            code: "document_not_in_use",
            heldFor: why,
            newer: newer(second, true),
            historyRead: true,
          });
        }
      }
      assert.equal(seen(w, first.bundle).inUse, true, "the file itself is released");
      answers.set(second.bundle, { citable: false, why: "not_citable_yet" });
      answers.set(first.bundle, INSIDE);
      const read = value(await readPassage(w.notes, w.ctx.ann, whole(first.bundle), null));
      assert.deepEqual([read.holds, read.newer], [true, newer(second, null)]);
    },

  // canon:jppjc8 — A policy captured from confidential material keeps that material's sight, and to others is answered as absent
  "a document the caller may not see reads as an unknown passage, and its use is not asked": async (s) => {
    const w = await world(s);
    value(registerPassageReader(w.record, () => INSIDE));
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
  "a passage of a released document is read; a newer document still held is named and not read": async (s) => {
    const w = await world(s);
    const shown: string[] = [];
    value(
      registerPassageReader(w.record, (_passage, version) => {
        shown.push(version.version);
        return INSIDE;
      }),
    );
    let clear = [sha256("first")];
    value(
      registerUseReader(w.record, (_document, files) =>
        files.every((one) => clear.includes(one)) ? RELEASED : held("awaiting_scan"),
      ),
    );
    const { first, second } = recaptured(w);
    assert.deepEqual(value(await readPassage(w.notes, w.ctx.ann, whole(first.bundle), first.version)), {
      document: first.bundle,
      version: first.version,
      holds: true,
      bounds: INSIDE,
      newer: newer(second, null),
      historyRead: true,
    });
    assert.deepEqual(shown, [first.version]);
    refusedWith(await readPassage(w.notes, w.ctx.ann, whole(second.bundle), null), "document_not_in_use");
    clear = [...clear, sha256("second")];
    const read = value(await readPassage(w.notes, w.ctx.ann, whole(first.bundle), first.version));
    assert.deepEqual(read.newer, newer(second, true));
    const revised = value(
      writeNote(w, { target: { bundle: first.bundle, base: first.version }, files: [large("scan.pdf", "third")] }),
    ) as Promoted;
    assert.equal(value(await readPassage(w.notes, w.ctx.ann, whole(first.bundle), first.version)).holds, true);
    refusedWith(await readPassage(w.notes, w.ctx.ann, whole(first.bundle), revised.version), "document_not_in_use");
    assert.equal(seen(w, first.bundle).inUse, false, "a held bundle answers for its live version");
  },

  // canon:0vn2hx — Every read gives each passage's standing and whether a newer capture of its document holds it
  // canon:81qzj2 — Nothing captured is read, searched, cited or published until it has a file safety verdict
  "a passage whose cited version was withdrawn is not read, and the refusal still names a newer document": async (
    s,
  ) => {
    const w = await world(s);
    const shown: string[] = [];
    value(
      registerPassageReader(w.record, (_passage, version) => {
        shown.push(version.version);
        return INSIDE;
      }),
    );
    let withdrawn: string[] = [];
    value(
      registerUseReader(w.record, (_document, files) =>
        files.some((one) => withdrawn.includes(one)) ? held("threat_found") : RELEASED,
      ),
    );
    let later: readonly Promoted["bundle"][] | null = null;
    value(registerNewerDocumentsReader(w.record, () => later));
    const first = value(writeNote(w, { files: [large("scan.pdf", "first")] })) as Promoted;
    const read = async () => {
      const refused = await readPassage(w.notes, w.ctx.ann, whole(first.bundle), first.version);
      refusedWith(refused, "document_not_in_use");
      return refused.ok ? null : { heldFor: refused.heldFor, newer: refused.newer, historyRead: refused.historyRead };
    };
    withdrawn = [sha256("first")];
    assert.deepEqual(await read(), { heldFor: "threat_found", newer: null, historyRead: false }, "none is known of");
    later = [];
    assert.deepEqual(await read(), { heldFor: "threat_found", newer: null, historyRead: true }, "none is newer");
    const second = value(writeNote(w, { files: [large("scan.pdf", "second")] })) as Promoted;
    later = [second.bundle];
    assert.deepEqual(await read(), { heldFor: "threat_found", newer: newer(second, true), historyRead: true });
    assert.deepEqual(shown, [second.version], "the withdrawn version is not shown to the passage reader");
    withdrawn = [sha256("first"), sha256("second")];
    assert.deepEqual(await read(), { heldFor: "threat_found", newer: newer(second, null), historyRead: true });
  },
});
