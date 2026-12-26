// A document whose file gave way to another stays a home of the bytes it came with, and holds them no more: what every
// reader of a home says of it.
import assert from "node:assert/strict";
import type { Id, ObjectTypeName, Sha256Hex } from "@civicsmith/kernel-grammar";
import {
  auditPage,
  declareMechanicalOperation,
  deleteBundle,
  expungeHistory,
  type LargeFile,
  promote,
  readBundle,
  replaceOriginal,
} from "@civicsmith/kernel-record";
import { askHold, type ExpungeGround } from "@civicsmith/kernel-store";
import { casesObject } from "@civicsmith/workers-test/cases";
import {
  captureUnstated,
  expungeDocument,
  homesOf,
  type Part,
  partsHeld,
  recordReceipt,
  registerBytes,
  registeredHomes,
  removalHolders,
  removedElsewhere,
  tellFileGone,
} from "../../contract.ts";
import {
  ANNS,
  actor,
  capture,
  createDocument,
  digest,
  direct,
  documentOf,
  inline,
  inTx,
  large,
  refusedWith,
  value,
  world,
} from "./support.ts";

const COURT: ExpungeGround = { ground: "court_order", order: "Order 14" };
const DAY = "2026-12-21";

export const Cases = casesObject({
  // canon:xr88q9 — What Civicsmith filled into a letter from a document goes once that document is expunged
  // canon:3d7khy — When bytes are removed from one home, what another home's readers are told depends on the ground
  // canon:ep3cxn — Registering held bytes under a second document is refused by name
  // canon:5e2cyt — A capture held in parts is never called absent or new for want of an object under its whole hash
  "a document whose file gave way is known by the bytes it came with, and counts nowhere as holding them": async (
    s,
  ) => {
    const w = await world(s);
    const operation = value(declareMechanicalOperation(w.intake, "take_passage", ["last_updated"]));
    const over = <T>(bundle: Id<string>, work: (hold: Parameters<Parameters<typeof askHold>[2]>[0]) => T) =>
      askHold(w.intakeStore, { form: "bundle", bundle }, work);
    /** Removes a document, its history and what provenance holds of it. */
    const expunge = (document: Id<string>, ground: ExpungeGround) =>
      over(document, (hold) =>
        value(
          inTx(w.intakeStore, (tx) => {
            const { version: base } = value(readBundle(w.intake, w.ctx.ann, document));
            value(deleteBundle(w.intake, tx, w.ctx.ann, { bundle: document, base, reason: "It may not be held." }));
            const history = { bundle: document, versions: "every", ground, hold } as const;
            value(expungeHistory(w.intake, tx, w.ctx.ann, history));
            return expungeDocument(w.provenance, tx, w.ctx.ann, { document, ground, hold });
          }),
        ),
      );
    const partOf = (text: string): Part => ({ sha256: digest(text), bytes: 10, index: 0 });
    /** A letter open to the team; a document of the same bytes that Ann limited, with no receipt; and the letter's file
     *  giving way by an act on that ground. */
    const letter = async (name: string, ground: ExpungeGround) => {
      const bytes = digest(name);
      const document = value(
        inTx(w.intakeStore, (tx) => {
          const made = createDocument(w, tx, [large("capture.bin", bytes)], w.ctx.ann, undefined, "capture.bin");
          value(registerBytes(w.provenance, tx, w.ctx.ann, bytes, made.bundle, [partOf(`${name} in the letter`)]));
          value(recordReceipt(w.provenance, tx, w.ctx.ann, bytes, made.bundle, "document", direct()));
          return { ok: true as const, value: made.bundle };
        }),
      );
      const beside = value(
        inTx(w.intakeStore, (tx) => {
          const { bundle } = createDocument(w, tx, [large("capture.bin", bytes)], w.ctx.ann, [ANNS]);
          value(registerBytes(w.provenance, tx, w.ctx.ann, bytes, bundle, [partOf(`${name} beside`)]));
          return { ok: true as const, value: bundle };
        }),
      );
      const source = capture(w, digest(`source of ${name}`));
      await expunge(source.document, ground);
      const copy = digest(`copy of ${name}`);
      const removal = await over(document, (hold) =>
        value(
          inTx(w.intakeStore, (tx) => {
            const file = large("copy.txt", copy) as LargeFile;
            const ctx = w.ctx.scheduler;
            const { document: follows } = source;
            value(replaceOriginal(w.intake, tx, ctx, { bundle: document, follows, file, operation, hold }));
            value(registerBytes(w.provenance, tx, ctx, copy, document, []));
            const observed = {
              ...{ route: "redacted", original: bytes, originalDocument: document, made: "here" },
              ...{ madeBy: actor("capture"), madeAt: `${DAY}T09:30:00.250Z` },
              removed: [{ class: "other", reason: "A passage was removed for good" }],
            } as never;
            value(recordReceipt(w.provenance, tx, ctx, copy, document, "document", observed));
            return { ok: true as const, value: tellFileGone(w.provenance, tx, document, bytes) };
          }),
        ),
      );
      return { bytes, copy, document, beside, removal };
    };
    const told = (document: Id<string>) => removedElsewhere(w.provenance, w.ctx.ann, document);

    const one = await letter("one", COURT);
    const homes = { home: "held", documents: [one.document, one.beside], unresolved: 0, emptied: [one.document] };
    assert.deepEqual(homesOf(w.provenance, w.ctx.ann, one.bytes), homes);
    assert.deepEqual(registeredHomes(w.provenance, one.bytes), homes);
    assert.deepEqual(told(one.beside), [{ capture: one.bytes, ground: "court_order", on: DAY }]);
    assert.deepEqual(told(one.document), []);
    assert.deepEqual(removalHolders(w.provenance, one.removal ?? assert.fail("kept of no removal")), [one.beside]);
    // The letter is open, so it settles what a publication must state, for the gate as for a caller, and neither tells of
    // the limited document that alone holds the bytes and states nothing.
    for (const ctx of [w.ctx.ann, w.ctx.bo]) assert.deepEqual(captureUnstated(w.provenance, ctx, one.bytes), []);
    const files = [inline("bundle.md", documentOf("edition")), large("capture.bin", one.bytes)];
    const target = { create: "edition" as ObjectTypeName, year: 2026, slug: null };
    value(
      inTx(w.editionsStore, (tx) =>
        promote(w.editions, tx, w.ctx.bo, { target, writer: { writer: "authored" }, files, resolves: [] }),
      ),
    );

    // The audit asks for no bytes that went, and for all that are held.
    const audited = async (absent: Sha256Hex) =>
      (await auditPage(w.record, w.ctx.scheduler, async (asked) => asked !== absent, [], 0, 50)).findings.map(
        ({ bundle, finding }) => [bundle, finding.code],
      );
    assert.deepEqual(await audited(partOf("one in the letter").sha256), []);
    assert.deepEqual(await audited(partOf("one beside").sha256), [[one.beside, "capture_absent"]]);

    // Bytes that went are removed with the last that hold them, and are missed in no list of parts.
    const gone = await expunge(one.beside, COURT);
    assert.deepEqual(gone.bytes, [one.bytes, partOf("one beside").sha256].sort());
    assert.deepEqual([gone.removals, told(one.document)], [[], []], "the letter isn't told of bytes it doesn't hold");
    const parts = await partsHeld(w.provenance, async () => ({ read: "absent" }), one.bytes);
    assert.deepEqual(parts, { home: "unregistered" });

    // They are refused a second home of the letter's sight all the same, at the register as at the gate.
    const again = inTx(w.intakeStore, (tx) => {
      const { bundle } = createDocument(w, tx, []);
      return registerBytes(w.provenance, tx, w.ctx.ann, one.bytes, bundle, []);
    });
    refusedWith(again, "home_held");
    assert.throws(
      () =>
        inTx(w.intakeStore, (tx) => ({
          ...{ ok: true as const, value: createDocument(w, tx, [large("capture.bin", one.bytes)]) },
        })),
      /checks_failed/,
    );

    // The letter expunged itself later removes the copy, and of the bytes it came with nothing is told again.
    const two = await letter("two", COURT);
    const last = await expunge(two.document, { ground: "unlawful_to_hold" });
    assert.deepEqual([last.bytes, last.removals], [[two.copy], []]);
    assert.deepEqual(told(two.beside), [{ capture: two.bytes, ground: "court_order", on: DAY }]);

    const three = await letter("three", { ground: "confidential" });
    assert.deepEqual([three.removal, told(three.beside)], [null, []], "the notice would tell of the confidence");
  },
});
