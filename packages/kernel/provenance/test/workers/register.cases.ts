// The register: one home per byte sequence, written in the caller's transaction; the home as a caller may see it.
import assert from "node:assert/strict";
import type { ObjectTypeName } from "@civicsmith/kernel-grammar";
import { deleteBundle, promote } from "@civicsmith/kernel-record";
import { parseStoreName, purge, transact } from "@civicsmith/kernel-store";
import { casesObject } from "@civicsmith/workers-test/cases";
import { homesOf, type Part, partsHeld, registerBytes, registeredHomes } from "../../contract.ts";
import {
  ANNS,
  attribution,
  capture,
  createDocument,
  damaged,
  digest,
  documentOf,
  homed,
  id,
  inline,
  inTx,
  large,
  refusedWith,
  value,
  type World,
  world,
} from "./support.ts";

const part = (text: string, index: number, bytes = 10): Part => ({ sha256: digest(text), bytes, index });

// A second document holding the bytes, then asked to register them, in one transaction.
function registerUnder(w: World, bytes: ReturnType<typeof digest>, ctx = w.ctx.ann, parts: readonly Part[] = []) {
  return inTx(w.intakeStore, (tx) => {
    const made = createDocument(w, tx, []);
    return registerBytes(w.provenance, tx, ctx, bytes, made.bundle, parts);
  });
}

function deleted(w: World, document: ReturnType<typeof id>, version: string): void {
  value(
    inTx(w.intakeStore, (tx) =>
      deleteBundle(w.intake, tx, w.ctx.ann, {
        bundle: document,
        base: version as Parameters<typeof deleteBundle>[3]["base"],
        reason: "A duplicate.",
      }),
    ),
  );
}

export const Cases = casesObject({
  // canon:jar177 — The register is keyed by the bytes, and a capture has one home for each circle of readers
  "bytes registered with a document have it as their one home, and a revision under it is answered, not refused":
    async (s) => {
      const w = await world(s);
      const bytes = digest("minutes");
      const held = capture(w, bytes);
      assert.deepEqual(homesOf(w.provenance, w.ctx.ann, bytes), homed(held.document));
      const again = inTx(w.intakeStore, (tx) => registerBytes(w.provenance, tx, w.ctx.ann, bytes, held.document, []));
      assert.deepEqual(value(again), { registered: "revision" });
      assert.deepEqual(homesOf(w.provenance, w.ctx.bo, bytes), homed(held.document));
    },

  // canon:ep3cxn — Registering held bytes under a second document is refused by name
  "a second home is refused, naming the holder to a caller who may see it, and nothing of the refused write lands":
    async (s) => {
      const w = await world(s);
      const bytes = digest("minutes");
      const held = capture(w, bytes);
      const refused = registerUnder(w, bytes);
      assert.deepEqual(refused, { ok: false, code: "home_held", holder: held.document });
      assert.deepEqual(homesOf(w.provenance, w.ctx.ann, bytes), homed(held.document));
    },

  // canon:ep3cxn — Registering held bytes under a second document is refused by name
  // canon:e7qaa1 — What cannot be established about held bytes is undetermined with its reason, never repaired by guess
  "a home that cannot be resolved is never repaired: a second home is still refused, and the holder is not named":
    async (s) => {
      const w = await world(s);
      const bytes = digest("minutes");
      const held = capture(w, bytes);
      deleted(w, held.document, held.version);
      assert.deepEqual(homesOf(w.provenance, w.ctx.ann, bytes), { home: "undetermined", reason: "home_unresolved" });
      assert.deepEqual(registeredHomes(w.provenance, bytes), homed(held.document));
      assert.deepEqual(registerUnder(w, bytes), { ok: false, code: "home_held" });
    },

  // canon:tm1shf — Registering the same document again is not refused, a purged home registers afresh, and only proven moves are repaired
  "bytes whose home was purged register afresh": async (s) => {
    const w = await world(s);
    const bytes = digest("minutes");
    const held = capture(w, bytes);
    value(await purge(w.store, value(parseStoreName("oakland-team")), { form: "bundle", bundle: held.document }));
    assert.deepEqual(homesOf(w.provenance, w.ctx.ann, bytes), { home: "unregistered" });
    assert.deepEqual(registeredHomes(w.provenance, bytes), { home: "unregistered" });
    assert.deepEqual(value(registerUnder(w, bytes)), { registered: "home" });
  },

  // canon:h8jrre — A grade upgrade in a provenance register is an accretive add
  "a grade upgrade lands beside the first capture under the same document, and the first stays as it was": async (
    s,
  ) => {
    const w = await world(s);
    const archived = digest("minutes, from the archive");
    const held = capture(w, archived);
    const fetched = digest("minutes, fetched directly");
    const upgraded = inTx(w.intakeStore, (tx) =>
      registerBytes(w.provenance, tx, w.ctx.ann, fetched, held.document, []),
    );
    assert.deepEqual(value(upgraded), { registered: "home" });
    assert.deepEqual(homesOf(w.provenance, w.ctx.ann, archived), homed(held.document));
    assert.deepEqual(homesOf(w.provenance, w.ctx.ann, fetched), homed(held.document));
  },

  "the register answers unregistered for bytes it holds no row for": async (s) => {
    const w = await world(s);
    assert.deepEqual(homesOf(w.provenance, w.ctx.ann, digest("never seen")), { home: "unregistered" });
  },

  "a document the caller may not see, or that is not held, is refused": async (s) => {
    const w = await world(s);
    const refused = inTx(w.intakeStore, (tx) =>
      registerBytes(w.provenance, tx, w.ctx.ann, digest("minutes"), id("DOC-2026-9999"), []),
    );
    refusedWith(refused, "document_unknown");
    assert.deepEqual(homesOf(w.provenance, w.ctx.ann, digest("minutes")), { home: "unregistered" });
  },

  "parts not numbered from 0 without a gap, repeated, empty of bytes or misnamed are refused": async (s) => {
    const w = await world(s);
    const lists: readonly (readonly Part[])[] = [
      [part("a", 0), part("b", 2)],
      [part("a", 1), part("b", 2)],
      [part("a", 0), part("b", 0)],
      [part("a", 0), part("b", 1, 0)],
      [part("a", 0), { sha256: "not a digest" as Part["sha256"], bytes: 10, index: 1 }],
      [part("a", 0.5)],
    ];
    for (const parts of lists) {
      refusedWith(registerUnder(w, digest("whole"), w.ctx.ann, parts), "parts_malformed", JSON.stringify(parts));
    }
    assert.deepEqual(value(registerUnder(w, digest("whole"), w.ctx.ann, [part("b", 1), part("a", 0)])), {
      registered: "home",
    });
  },

  "a part shared by two wholes is no conflict and has no home, while each whole keeps its one home": async (s) => {
    const w = await world(s);
    const shared = part("shared filler", 1);
    capture(w, digest("pdf a"), undefined, { parts: [part("a head", 0), shared] });
    capture(w, digest("pdf b"), undefined, { parts: [part("b head", 0), shared] });
    assert.deepEqual(homesOf(w.provenance, w.ctx.ann, shared.sha256), { home: "unregistered" });
    assert.equal(homesOf(w.provenance, w.ctx.ann, digest("pdf b")).home, "held");
    const again = registerUnder(w, digest("pdf a"), w.ctx.ann, [part("a head", 0), shared]);
    assert.equal(again.ok ? "registered" : again.code, "home_held", "one home extends to a whole held in parts");
  },

  // canon:p832q6 — No transaction spans two scopes
  "a transaction open in another scope cannot be joined: passing one is a defect and throws": async (s) => {
    const w = await world(s);
    const held = capture(w, digest("minutes"));
    assert.throws(() =>
      transact(w.termsStore, attribution(), (tx) =>
        registerBytes(w.provenance, tx, w.ctx.ann, digest("other"), held.document, []),
      ),
    );
    assert.deepEqual(homesOf(w.provenance, w.ctx.ann, digest("other")), { home: "unregistered" });
  },

  // canon:e7qaa1 — What cannot be established about held bytes is undetermined with its reason, never repaired by guess
  "a register row that cannot be read is undetermined, never new or missing": async (s) => {
    const w = await world(s);
    const bytes = digest("damaged");
    damaged(w, "register", { capture: bytes, document: "", project: null, at: "x" });
    assert.deepEqual(homesOf(w.provenance, w.ctx.ann, bytes), { home: "undetermined", reason: "row_unreadable" });
    assert.deepEqual(registeredHomes(w.provenance, bytes), { home: "undetermined", reason: "row_unreadable" });
    const held = digest("held and damaged");
    const { document } = capture(w, held);
    damaged(w, "register", { capture: held, document: "", project: null, at: "x" });
    damaged(w, "register", { capture: held, document: "DOC-2026-0404", project: null, at: "x" });
    assert.deepEqual(homesOf(w.provenance, w.ctx.ann, held), { ...homed(document), unresolved: 2 });
    assert.deepEqual(registeredHomes(w.provenance, held), { ...homed(document, id("DOC-2026-0404")), unresolved: 1 });
  },

  // canon:jar177 — The register is keyed by the bytes, and a capture has one home for each circle of readers
  "a register row that cannot be read is not told of to a caller who may not see its home": async (s) => {
    const w = await world(s);
    const [recorded, limited] = [digest("a project's"), digest("limited to it")];
    damaged(w, "register", { capture: recorded, document: "", project: ANNS, at: "x" });
    const restricted = JSON.stringify([ANNS]);
    damaged(w, "register", { capture: limited, document: "", project: null, restricted_to: restricted, at: "x" });
    for (const bytes of [recorded, limited]) {
      assert.deepEqual(homesOf(w.provenance, w.ctx.bo, bytes), { home: "unregistered" });
      assert.deepEqual(homesOf(w.provenance, w.ctx.ann, bytes), { home: "undetermined", reason: "row_unreadable" });
    }
  },

  // canon:tm1shf — Registering the same document again is not refused, a purged home registers afresh, and only proven moves are repaired
  // canon:5e2cyt — A capture held in parts is never called absent or new for want of an object under its whole hash
  "a revision stating other parts is answered as a revision, and the parts it states are the parts read": async (s) => {
    const w = await world(s);
    const bytes = digest("minutes");
    const held = capture(w, bytes);
    const revise = (parts: readonly Part[]) =>
      value(inTx(w.intakeStore, (tx) => registerBytes(w.provenance, tx, w.ctx.ann, bytes, held.document, parts)));
    const real = (text: string, index: number): Part => ({ sha256: digest(text), bytes: text.length, index });
    const reader = async (address: string) =>
      address === digest("first half")
        ? { read: "held" as const, bytes: new TextEncoder().encode("first half") }
        : { read: "absent" as const };
    assert.deepEqual(revise([real("first half", 0)]), { registered: "revision" });
    assert.deepEqual(await partsHeld(w.provenance, reader, bytes), { parts: "sound" });
    assert.deepEqual(revise([real("second half", 1), real("first half", 0)]), { registered: "revision" });
    assert.deepEqual(
      await partsHeld(w.provenance, reader, bytes),
      { parts: "missing", missing: [real("second half", 1)], undetermined: 0 },
      "the parts the last revision stated are the parts read",
    );
    assert.deepEqual(revise([]), { registered: "revision" });
    assert.deepEqual(await partsHeld(w.provenance, reader, bytes), { home: "unregistered" }, "held whole again");
  },

  // canon:ep3cxn — Registering held bytes under a second document is refused by name
  "the gate refuses a document holding bytes homed at another held document, and only warns once that home is gone":
    async (s) => {
      const w = await world(s);
      const bytes = digest("minutes");
      const held = capture(w, bytes);
      const second = inTx(w.intakeStore, (tx) =>
        promote(w.intake, tx, w.ctx.ann, {
          target: { create: "document" as ObjectTypeName, year: 2026, slug: null },
          writer: { writer: "authored" },
          files: [inline("bundle.md", documentOf()), large("copy.bin", bytes)],
          resolves: [],
        }),
      );
      assert.deepEqual(
        second.ok ? [] : (second.findings ?? []).map((found) => [found.code, found.severity, found.path]),
        [["home_held", "error", "copy.bin"]],
      );
      deleted(w, held.document, held.version);
      const third = inTx(w.intakeStore, (tx) => ({
        ok: true as const,
        value: createDocument(w, tx, [large("copy.bin", bytes)]),
      }));
      assert.deepEqual(
        third.value.warnings.map((found) => [found.code, found.path]),
        [["home_unresolved", "copy.bin"]],
      );
    },
});
