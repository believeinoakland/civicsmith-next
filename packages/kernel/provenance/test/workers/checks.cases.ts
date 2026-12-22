// Whether a capture held in parts is whole; provenance's checks in the audit and on publication; and starting.
import assert from "node:assert/strict";
import { canonicalJson, type Id, type ObjectTypeName, type Sha256Hex, sha256 } from "@civicsmith/kernel-grammar";
import { bindOpsPackage, createOps, declareOp, provideOp } from "@civicsmith/kernel-ops";
import { auditPage, type BytesProbe, promote } from "@civicsmith/kernel-record";
import type { Transaction } from "@civicsmith/kernel-store";
import { casesObject } from "@civicsmith/workers-test/cases";
import {
  type BytesAbsent,
  type BytesRead,
  type BytesUnresolved,
  captureUnstated,
  type Part,
  type PartReader,
  PROVENANCE_PACKAGE,
  partsHeld,
  registerBytes,
  startProvenance,
} from "../../contract.ts";
import {
  bound,
  capture,
  createDocument,
  damaged,
  digest,
  documentOf,
  inline,
  inTx,
  large,
  pkg,
  refusedWith,
  uploaded,
  value,
  type World,
  world,
} from "./support.ts";

const bytesOf = (text: string): Uint8Array => new TextEncoder().encode(text);
const partOf = (text: string, index: number): Part => ({ sha256: sha256(text), bytes: bytesOf(text).length, index });

/** A reader over the objects given by address, answering undetermined for the addresses listed. */
function readerOver(
  held: Readonly<Record<string, Uint8Array>>,
  unresolved: readonly string[] = [],
): PartReader & { readonly asked: number[] } {
  const asked: number[] = [];
  const reader = async (address: Sha256Hex, maxBytes: number): Promise<BytesRead | BytesAbsent | BytesUnresolved> => {
    asked.push(maxBytes);
    if (unresolved.includes(address)) return { read: "undetermined" };
    const bytes = held[address];
    return bytes === undefined ? { read: "absent" } : { read: "held", bytes };
  };
  return Object.assign(reader, { asked });
}

const EIGHT_MIB = 8 * 1024 * 1024;

// A document of the editions package in the published scope holding the files given; its refusal's findings, if any.
function publish(w: World, files: Parameters<typeof promote>[3]["files"]) {
  return inTx(w.editionsStore, (tx) =>
    promote(w.editions, tx, w.ctx.ann, {
      target: { create: "edition" as ObjectTypeName, year: 2026, slug: null },
      writer: { writer: "authored" },
      files: [inline("bundle.md", documentOf("edition")), ...files],
      resolves: [],
    }),
  );
}

const codesOf = (outcome: ReturnType<typeof publish>) =>
  outcome.ok ? [] : (outcome.findings ?? []).map((found) => [found.code, found.path]);

export const Cases = casesObject({
  // canon:5e2cyt — A capture held in parts is never called absent or new for want of an object under its whole hash
  "a capture held in parts is sound when every part read is its own bytes, though nothing is held under its whole hash":
    async (s) => {
      const w = await world(s);
      const parts = [partOf("first eight mebibytes", 0), partOf("the rest", 1)];
      capture(w, digest("whole"), undefined, { parts });
      const reader = readerOver({
        [sha256("first eight mebibytes")]: bytesOf("first eight mebibytes"),
        [sha256("the rest")]: bytesOf("the rest"),
      });
      assert.deepEqual(await partsHeld(w.provenance, reader, digest("whole")), { parts: "sound" });
      assert.deepEqual(reader.asked, [EIGHT_MIB, EIGHT_MIB], "each part read within the bound for verifying one");
    },

  // canon:5e2cyt — A capture held in parts is never called absent or new for want of an object under its whole hash
  // canon:zxxqde — Undetermined is never a default and never zero, and it is counted apart
  "a part none hold, or whose bytes held are others, is named missing; one the reader cannot tell of is counted apart":
    async (s) => {
      const w = await world(s);
      const parts = [partOf("a", 0), partOf("bb", 1), partOf("ccc", 2), partOf("dddd", 3), partOf("eeeee", 4)];
      capture(w, digest("whole"), undefined, { parts });
      const reader = readerOver(
        { [sha256("a")]: bytesOf("a"), [sha256("ccc")]: bytesOf("cc!"), [sha256("eeeee")]: bytesOf("eeee") },
        [sha256("dddd")],
      );
      assert.deepEqual(await partsHeld(w.provenance, reader, digest("whole")), {
        parts: "missing",
        missing: [parts[1], parts[2], parts[4]],
        undetermined: 1,
      });
      const unsure = readerOver(
        { [sha256("a")]: bytesOf("a") },
        ["bb", "ccc", "dddd", "eeeee"].map((t) => sha256(t)),
      );
      assert.deepEqual(await partsHeld(w.provenance, unsure, digest("whole")), {
        parts: "undetermined",
        undetermined: 4,
      });
    },

  // canon:zxxqde — Undetermined is never a default and never zero, and it is counted apart
  "a part larger than the bound for verifying one is undetermined, never read and never passed on its size": async (
    s,
  ) => {
    const w = await world(s);
    const big: Part = { sha256: digest("big"), bytes: EIGHT_MIB + 1, index: 0 };
    capture(w, digest("whole"), undefined, { parts: [big] });
    const reader = readerOver({});
    assert.deepEqual(await partsHeld(w.provenance, reader, digest("whole")), {
      parts: "undetermined",
      undetermined: 1,
    });
    assert.deepEqual(reader.asked, []);
  },

  "a capture the register holds no parts for answers unregistered, and a reader that fails makes the read fail": async (
    s,
  ) => {
    const w = await world(s);
    capture(w, digest("held whole"));
    assert.deepEqual(await partsHeld(w.provenance, readerOver({}), digest("held whole")), { home: "unregistered" });
    assert.deepEqual(await partsHeld(w.provenance, readerOver({}), digest("never")), { home: "unregistered" });
    capture(w, digest("parted"), undefined, { parts: [partOf("p", 0)] });
    await assert.rejects(
      partsHeld(
        w.provenance,
        async () => {
          throw new Error("down");
        },
        digest("parted"),
      ),
    );
  },

  // canon:5e2cyt — A capture held in parts is never called absent or new for want of an object under its whole hash
  // canon:ftnt87 — A large file's bytes are not checked for existence at the write
  "the audit asks whether each registered capture's bytes exist, or each part's for one held in parts": async (s) => {
    const w = await world(s);
    const absent = capture(w, digest("absent"));
    const unsure = capture(w, digest("unsure"));
    capture(w, digest("present"));
    const parted = capture(w, digest("parted whole"), undefined, { parts: [partOf("p1", 0), partOf("p2", 1)] });
    const partMissing = capture(w, digest("missing a part"), undefined, { parts: [partOf("q1", 0), partOf("q2", 1)] });
    value(
      inTx(w.intakeStore, (tx) => {
        const made = createDocument(w, tx, [inline("page.html", "<p>held inline</p>")]);
        return registerInline(w, tx, made.bundle);
      }),
    );
    const probe: BytesProbe = async (address) =>
      address === digest("absent") || address === sha256("q2") ? false : address === digest("unsure") ? null : true;
    const page = await auditPage(w.record, w.ctx.scheduler, probe, [], 0, 50);
    const found = page.findings
      .filter((one) => one.finding.check.startsWith("@civicsmith/kernel-provenance"))
      .map((one) => [one.bundle, one.finding.code, one.finding.severity, one.finding.path]);
    assert.deepEqual(found, [
      [absent.document, "capture_absent", "error", "capture.bin"],
      [unsure.document, "capture_undetermined", "warning", "capture.bin"],
      [partMissing.document, "capture_absent", "error", "capture.bin"],
    ]);
    assert.ok(!found.some((one) => one[0] === parted.document), "held in parts, though no whole object exists");
  },

  // canon:r6x1v0 — A capture may be published only with its route and authority stated
  "a published capture states its route, an attestor at every hop and its authority, or the publication is refused":
    async (s) => {
      const w = await world(s);
      capture(w, digest("stated"));
      assert.equal(publish(w, [large("evidence/minutes.pdf", digest("stated"))]).ok, true);
      capture(w, digest("given"), uploaded());
      assert.equal(publish(w, [large("evidence/given.pdf", digest("given"))]).ok, true, "attested by its giver");
      assert.equal(publish(w, [large("figure.png", digest("no capture at all"))]).ok, true, "not a capture");
      value(
        inTx(w.intakeStore, (tx) => {
          const made = createDocument(w, tx, []);
          return registerBytesOnly(w, tx, made.bundle, digest("registered, never received"));
        }),
      );
      assert.deepEqual(codesOf(publish(w, [large("evidence/a.pdf", digest("registered, never received"))])), [
        ["route_unrecorded", "evidence/a.pdf"],
      ]);
      const blank = digest("served by nobody");
      damaged(w, "receipts", receiptRow(blank, { hops: "[]" }));
      damaged(w, "receipts", receiptRow(digest("no attestor"), { hops: canonicalJson([{ who: " " }]) }));
      damaged(
        w,
        "receipts",
        receiptRow(digest("no basis"), { authority: canonicalJson({ status: "determined", issuer: "x" }) }),
      );
      damaged(w, "receipts", receiptRow(digest("unreadable"), { hops: "not json", authority: "not json" }));
      assert.deepEqual(codesOf(publish(w, [large("evidence/b.pdf", blank)])), [["route_unrecorded", "evidence/b.pdf"]]);
      assert.deepEqual(codesOf(publish(w, [large("evidence/c.pdf", digest("no attestor"))])), [
        ["hop_unattested", "evidence/c.pdf"],
      ]);
      assert.deepEqual(codesOf(publish(w, [large("evidence/d.pdf", digest("no basis"))])), [
        ["authority_unstated", "evidence/d.pdf"],
      ]);
      assert.deepEqual(codesOf(publish(w, [large("evidence/e.pdf", digest("unreadable"))])), [
        ["route_unrecorded", "evidence/e.pdf"],
        ["authority_unstated", "evidence/e.pdf"],
      ]);
      for (const [text, unstated] of [
        ["stated", []],
        ["given", []],
        ["no capture at all", null],
        ["registered, never received", ["route_unrecorded"]],
        ["no attestor", ["hop_unattested"]],
        ["unreadable", ["route_unrecorded", "authority_unstated"]],
      ] as const) {
        assert.deepEqual(
          captureUnstated(w.provenance, w.ctx.bo, digest(text)),
          unstated,
          `asked before publishing: ${text}`,
        );
      }
    },

  "starting twice is refused, the record's code carried": async (s) => {
    const b = bound(s);
    value(startProvenance(b.provenanceStore, b.provenanceHold, b.provenanceOps, b.clock));
    const otherOps = value(bindOpsPackage(createOps(b.clock), PROVENANCE_PACKAGE));
    const again = startProvenance(b.provenanceStore, b.provenanceHold, otherOps, b.clock);
    assert.deepEqual(again, { ok: false, code: "check_unregistered", recordCode: "check_taken" });
  },

  // canon:19f91f — Packages return codes; words are bound only at the edge, and a refusal is a code, never an exception
  "a start refused for the op leaves nothing behind, so a corrected start succeeds": async (s) => {
    const b = bound(s);
    refusedWith(startProvenance(b.provenanceStore, b.provenanceHold, b.intakeOps, b.clock), "op_not_owned");
    assert.equal(startProvenance(b.provenanceStore, b.provenanceHold, b.provenanceOps, b.clock).ok, true);
  },

  "the op is refused while another package holds its name, the holder named": async (s) => {
    const b = bound(s);
    const impostor = value(
      declareOp<null, "one", null, never, "look">({
        owner: pkg("slice-intake"),
        name: "determine_authority",
        classes: ["interface"],
        applies: "one",
        target: null,
        dryRun: false,
        parse: () => ({ ok: true, value: null }),
        nature: "look",
      }),
    );
    value(provideOp(b.intakeOps, impostor, async () => ({ ok: true, value: null }), null, null));
    assert.deepEqual(startProvenance(b.provenanceStore, b.provenanceHold, b.provenanceOps, b.clock), {
      ok: false,
      code: "op_name_taken",
      heldBy: pkg("slice-intake"),
    });
  },
});

function registerInline(w: World, tx: Transaction, document: Id<string>) {
  return registerBytes(w.provenance, tx, w.ctx.ann, sha256("<p>held inline</p>"), document, []);
}

// A receipt's row as provenance writes it for the bytes, with the columns given in place of its own.
function receiptRow(bytes: Sha256Hex, columns: Readonly<Record<string, string>>) {
  return {
    seq: 1000 + Number.parseInt(bytes.slice(0, 6), 16),
    capture: bytes,
    document: "DOC-2026-0999",
    project: null,
    route: "direct",
    fetched: 1,
    fetch: canonicalJson({
      retrievedFrom: "https://clerk.example.gov/minutes.pdf",
      onBehalfOf: "ann",
      directedBy: { directed: "none" },
      signedInAs: null,
    }),
    source: null,
    hops: canonicalJson([{ who: "clerk.example.gov" }]),
    at: "2026-12-21T09:30:00.250Z",
    by_actor: "ann",
    class: "interface",
    evidence: "document",
    authority: canonicalJson({ status: "undetermined", otherOrigins: [], by: "ann", at: "2026-12-21T09:30:00.250Z" }),
    authority_status: "undetermined",
    address: null,
    depth: 0,
    ...columns,
  };
}

function registerBytesOnly(w: World, tx: Transaction, document: Id<string>, bytes: Sha256Hex) {
  return registerBytes(w.provenance, tx, w.ctx.ann, bytes, document, []);
}
