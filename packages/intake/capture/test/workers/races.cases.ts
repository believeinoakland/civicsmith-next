// What happens beside something else: files cleared as the same bytes arrive, a document removed while it is worked on,
// and the team's files out of reach at any one step.
import assert from "node:assert/strict";
import { captureAccountStatement, NS_RATIFY } from "@civicsmith/found-signatures";
import { registerOwnKey, setKeyStatus } from "@civicsmith/kernel-credentials";
import { sha256 } from "@civicsmith/kernel-grammar";
import { fileKey, hasFile } from "@civicsmith/kernel-store";
import { casesObject } from "@civicsmith/workers-test/cases";
import {
  addCaptureAccount,
  admitImported,
  approveRedaction,
  CAPTURE_LIMITS,
  captureRequests,
  expungeDocument,
  fileOnItsOwn,
  filesArrived,
  finishUpload,
  handOver,
  heldCaptures,
  limitToProjects,
  observationsOf,
  partsOf,
  type Redactor,
  rawFiles,
  redactDocument,
  withdrawCaptureRequest,
} from "../../contract.ts";
import { zip } from "./archives.ts";
import { signer } from "./signing.ts";
import {
  actor,
  bytesOf,
  DUES,
  FACT,
  filesName,
  HOUR,
  html,
  MINUTE,
  PAGE,
  refusedWith,
  rowsOf,
  TIPS,
  value,
  type World,
  watchFiles,
  world,
} from "./support.ts";

const MIB = 1024 * 1024;
const SITE = "https://records.example.gov";
/** Bytes over one part, told apart by a number. */
function large(of: number, size = 9 * MIB): Uint8Array {
  const bytes = new Uint8Array(size);
  const view = new DataView(bytes.buffer);
  for (let at = 0; at + 4 <= size; at += 4096) view.setUint32(at, at + of);
  return bytes;
}
const expunge = (w: World, document: string, who: Parameters<World["ask"]>[0] = "ann") =>
  w.ask(who, expungeDocument, { document, ground: { ground: "unlawful_to_hold" }, reason: "found out" });
/** Runs something once, at the first use of the team's files that is of a digest. */
function atFirst(w: World, digest: string, how: string | null, then: () => Promise<unknown>): { ran: boolean } {
  const once = { ran: false };
  watchFiles(w, async (name, key) => {
    if (once.ran || !key.includes(digest) || (how !== null && name !== how)) return;
    once.ran = true;
    await then();
  });
  return once;
}

export const Cases = casesObject({
  // canon:vpss8v — Capture is unconditional: the bytes are hashed, stored and receipted at once
  // canon:57kkxv — An upload is one capture under the digest of the whole file
  "a large file that comes again while its bytes are being removed is held whole": async (state, env) => {
    const w = await world(state, env);
    const bytes = large(1);
    const { document } = value(await w.bring("ann", bytes));
    await w.settle();
    const next = filesArrived(w.capturing, null, 9).next;
    const upload = await w.uploaded("bo", bytes);
    value(await expunge(w, document));
    let again = "";
    const once = atFirst(w, sha256(bytes), "delete", async () => {
      again = (await w.done("bo", finishUpload, { upload })).document;
    });
    await w.settle();
    assert.equal(once.ran, true);
    const { files } = filesArrived(w.capturing, next, 9);
    assert.deepEqual(
      files.map((file) => [file.document, file.sound]),
      [[again, true]],
    );
    assert.deepEqual(
      value(await rawFiles(w.capturing).read(sha256(bytes), 8 * MIB, 4)),
      bytes.slice(8 * MIB, 8 * MIB + 4),
    );
    await w.settle();
    w.clock.advance(25 * HOUR);
    await w.settle();
    assert.equal(await hasFile(w.files, sha256(bytes)), true);
  },

  // canon:dm07e0 — Each supporting file of a page is its own capture under its own digest
  "a part an earlier copy stands in for is kept, though every page that held it goes before the new one is written":
    async (state, env) => {
      const w = await world(state, env);
      w.net.on(`${SITE}/site.css`, { headers: { "content-type": "text/css" }, body: "body{}" });
      const page = (path: string) => {
        const body = `<link rel="stylesheet" href="/site.css"><p>${path}</p><img src="/${path}.png">`;
        w.net.on(`${SITE}/${path}`, { headers: { "content-type": "text/html" }, body: html(body) });
        w.net.on(`${SITE}/${path}.png`, { headers: { "content-type": "image/png" }, body: path });
      };
      for (const path of ["a", "b", "c"]) page(path);
      const [a, b] = [await w.captured("ann", `${SITE}/a`), await w.captured("ann", `${SITE}/b`)];
      await w.settle();
      w.net.on(`${SITE}/c.png`, () => {
        w.net.waits = (async () => {
          await null;
          w.net.waits = null;
          for (const { document } of [a, b]) value(await expunge(w, document));
          await w.settle();
        })();
        return { headers: { "content-type": "image/png" }, body: "c" };
      });
      const { document } = await w.captured("ann", `${SITE}/c`);
      const { items } = await w.done("ann", partsOf, { document, after: null, limit: 9 });
      assert.equal(items[0]?.reused, true);
      await w.settle();
      assert.deepEqual(value(await rawFiles(w.capturing).read(sha256("body{}"), 0, 6)), bytesOf("body{}"));
      const { files } = filesArrived(w.capturing, null, 50);
      assert.ok(files.some((file) => file.document === document && file.capture === sha256("body{}")));
    },

  // canon:c4p7nt — Overlapping executions are normal; an operation that can create something first takes a self-expiring claim
  // canon:72kdx3 — A member who receives material in confidence may limit the material itself to named projects, and may open it to the team later
  "a limited archive removed while a file of it is being cut files nothing and leaves no trace of it": async (
    state,
    env,
  ) => {
    const w = await world(state, env);
    const open = value(await w.bring("bo", "one")).document;
    const given = { name: "z.zip", limitedTo: [TIPS] };
    const { document } = value(
      await w.bring("ann", zip({ name: "a", body: "one" }, { name: "b", body: "two" }), given),
    );
    const once = atFirst(w, sha256("one"), null, () => expunge(w, document));
    await w.settle();
    assert.equal(once.ran, true);
    const seen = await w.done("bo", observationsOf, { document: open, after: null, limit: 9 });
    assert.deepEqual(seen.items, []);
    const { items } = await w.done("ann", heldCaptures, { of: null, which: "held", after: null, limit: 9 });
    assert.deepEqual(
      items.map(({ held }) => held.document),
      [open],
    );
    assert.equal(await hasFile(w.files, sha256("two")), false);
  },

  // canon:amzw46 — A claim carries its time and expires by itself
  "a request withdrawn while a call works on it keeps none of the files that call had put": async (state, env) => {
    const w = await world(state, env);
    const bytes = large(4, 17 * MIB);
    const pieces = Array.from({ length: 17 }, (_, i) => bytes.slice(i * MIB, (i + 1) * MIB));
    w.net.on(PAGE, { headers: { "content-type": "application/octet-stream", etag: '"1"' }, body: pieces });
    const once = atFirst(w, sha256(bytes.slice(0, 8 * MIB)), null, async () => {
      const { items } = await w.done("ann", captureRequests, { which: "open", after: null, limit: 5 });
      await w.done("ann", withdrawCaptureRequest, { request: items[0]?.request ?? "" });
      // The answer has waited long enough by now, so what came is kept for a later run.
      w.clock.advance(MINUTE);
    });
    await w.capture("ann", PAGE);
    assert.equal(once.ran, true);
    assert.deepEqual(
      rowsOf(w, "named_file").filter(({ until_ms: until }) => until === null),
      [],
    );
    w.clock.advance(2 * HOUR);
    await w.settle();
    assert.deepEqual(rowsOf(w, "named_file"), []);
    assert.equal(await hasFile(w.files, sha256(bytes.slice(0, 8 * MIB))), false);
  },

  // canon:19f91f — Packages return codes; words are bound only at the edge, and a refusal is a code, never an exception
  "of two expungings at once the second finds nothing, and so does what still worked on the document": async (
    state,
    env,
  ) => {
    const w = await world(state, env, { redactor: writesOver(() => bytesOf("clean")) });
    const { document } = value(await w.bring("ann", "a letter"));
    const both = await Promise.all([expunge(w, document), expunge(w, document, "bo")]);
    assert.deepEqual(both.map((one) => (one.ok ? "removed" : one.code)).sort(), ["document_unknown", "removed"]);
    // A part filed on its own, and a copy approved, as their page and their original go.
    w.net.on(PAGE, { headers: { "content-type": "text/html" }, body: html('<img src="/seal.png">') });
    w.net.on(`${SITE}/seal.png`, { headers: { "content-type": "image/png" }, body: "a seal" });
    const page = (await w.captured("ann", PAGE)).document;
    atFirst(w, sha256("a seal"), null, () => expunge(w, page));
    const part = { page, part: sha256("a seal"), weighing: FACT };
    refusedWith(await w.ask("ann", fileOnItsOwn, part), "document_unknown");
    const original = value(await w.bring("ann", "lives at 12 Elm")).document;
    const { redaction } = await w.done("ann", redactDocument, redacting(original));
    atFirst(w, sha256("clean"), null, () => expunge(w, original));
    const approving = { redaction, copyTo: "team", reason: "it is clean" } as const;
    refusedWith(await w.ask("ann", approveRedaction, approving), "redaction_unknown");
  },

  // canon:72kdx3 — A member who receives material in confidence may limit the material itself to named projects, and may open it to the team later
  // canon:zfxwwe — A member who is leaving hands off the confidential material they hold first, since otherwise nobody can open it
  "a copy is approved by who may open its original as the approval lands, whatever they could as it began": async (
    state,
    env,
  ) => {
    let copy = "";
    let meanwhile: (() => Promise<unknown>) | null = null;
    const redactor: Redactor = async (...given) => {
      await meanwhile?.();
      return writesOver(() => bytesOf(copy))(...given);
    };
    const w = await world(state, env, { redactor });
    const limit = async (document: string, project: string) =>
      value(await w.ask("ann", limitToProjects, { documents: [document], projects: [project], reason: "close" }));
    const approved = async (
      name: string,
      who: "ann" | "bo",
      copyTo: "team" | "as_original",
      then: (document: string) => Promise<unknown>,
      limitedTo: readonly (typeof TIPS)[] | null = null,
    ) => {
      copy = `the copy of ${name}`;
      const { document } = value(await w.bring("ann", name, { limitedTo }));
      const { redaction } = await w.done(who, redactDocument, redacting(document));
      const once = atFirst(w, sha256(copy), null, () => then(document));
      const answer = await w.ask(who, approveRedaction, { redaction, copyTo, reason: "it is clean" });
      assert.equal(once.ran, true);
      return answer;
    };
    // Limited meanwhile: he reads it still and holds nothing, or doesn't see it any more.
    refusedWith(await approved("one", "bo", "team", (one) => limit(one, TIPS)), "not_the_receiver");
    refusedWith(await approved("two", "bo", "team", (one) => limit(one, DUES)), "redaction_unknown");
    refusedWith(await approved("three", "bo", "as_original", (one) => limit(one, DUES)), "redaction_unknown");
    const hand = (document: string) =>
      w.done("ann", handOver, { documents: [document], to: actor("bo"), reason: "I am leaving" });
    refusedWith(await approved("four", "ann", "team", hand, [TIPS]), "not_the_receiver");
    // A copy that stays limited is then held by whoever holds its original by then.
    const kept = value(await approved("five", "ann", "as_original", hand, [TIPS])).approved?.document;
    assert.deepEqual((await w.heldBy("bo", String(kept))).limitedTo, [TIPS]);
    assert.equal(rowsOf(w, "document").find((row) => row.document === kept)?.held_by, "bo");
    // Nor is a copy kept that was being made as its original went out of the member's sight.
    const { document } = value(await w.bring("ann", "six"));
    const before = rowsOf(w, "redaction").length;
    meanwhile = () => limit(document, DUES);
    refusedWith(await w.ask("bo", redactDocument, redacting(document)), "document_unknown");
    assert.equal(rowsOf(w, "redaction").length, before);
  },

  // canon:2tmbhk — Expunging reaches history and its manifest, leaving a tombstone
  "an account signed as its document is removed leaves none of its words behind": async (state, env) => {
    const w = await world(state, env);
    const fay = await w.founder();
    w.net.on(PAGE, { headers: { "content-type": "text/plain" }, body: "the minutes" });
    const outcome = await w.capture(fay, PAGE);
    const document = outcome.outcome === "captured" ? outcome.document : assert.fail(outcome.outcome);
    const key = await signer();
    await w.done(fay, registerOwnKey, { key: key.publicKey });
    await w.done(fay, setKeyStatus, { member: fay.caller, key: key.publicKey as never, status: "approved" });
    const words = "I saved it from the clerk's page";
    const statement = captureAccountStatement(sha256("the minutes") as never, words);
    const signature = await key.sign(NS_RATIFY, statement);
    // The signature is judged by the platform, which answers only once the document is gone.
    const { subtle } = crypto;
    const verify = subtle.verify.bind(subtle);
    let removed = false;
    Object.defineProperty(subtle, "verify", {
      configurable: true,
      value: async (...given: Parameters<typeof verify>) => {
        if (!removed) value(await expunge(w, document));
        removed = true;
        return verify(...given);
      },
    });
    try {
      const signed = await w.ask(fay, addCaptureAccount, { document, words, signature, key: key.publicKey as never });
      assert.equal(removed, true);
      refusedWith(signed, "document_unknown");
    } finally {
      Reflect.deleteProperty(subtle, "verify");
    }
    assert.deepEqual(rowsOf(w, "account"), []);
  },

  // canon:25dvvb — Material unlawful to possess is met by discovery and action, never by pre-screening
  "what is expunged at once is gone from the bucket at the next run, a large file and its parts with it": async (
    state,
    env,
  ) => {
    const w = await world(state, env);
    const bytes = large(2);
    w.net.on(PAGE, { headers: { "content-type": "text/plain" }, body: "the minutes" });
    const small = await w.captured("ann", PAGE);
    const whole = value(await w.bring("ann", bytes));
    await w.settle();
    for (const { document } of [small, whole]) value(await expunge(w, document));
    await w.settle();
    for (const digest of [small.capture, whole.capture, sha256(bytes.slice(0, 8 * MIB)), sha256(bytes.slice(8 * MIB))])
      assert.equal(await hasFile(w.files, digest), false);
  },

  // canon:e7qaa1 — What cannot be established about held bytes is undetermined with its reason, never repaired by guess
  "a file the bucket holds short of its bytes is put again from its parts": async (state, env) => {
    const w = await world(state, env);
    const bytes = large(3);
    await env.FILES.put(fileKey(filesName(state), "captured", sha256(bytes)), bytes.slice(0, 3 * MIB));
    const { document } = value(await w.bring("ann", bytes));
    await w.settle();
    w.clock.advance(MINUTE);
    await w.settle();
    assert.deepEqual(
      filesArrived(w.capturing, null, 9).files.map((file) => [file.document, file.sound]),
      [[document, true]],
    );
    assert.deepEqual(value(await rawFiles(w.capturing).read(sha256(bytes), 9 * MIB - 4, 4)), bytes.slice(-4));
  },

  // canon:kr2j97 — Code is safe for Workers: no state between requests, no lost promises, clock and randomness passed in
  // canon:rvqh7x — A document over its kind's published limit is refused before it is added, with its size and the limit, never silently truncated
  "an imported file over its limit is stopped, told so, and says how much of it had come": async (state, env) => {
    const w = await world(state, env);
    const png = new Uint8Array(MIB);
    png.set([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a, 0, 0, 0, 13, 0x49, 0x48, 0x44, 0x52]);
    let stopped = 0;
    async function* arriving() {
      try {
        for (;;) yield png;
      } finally {
        stopped += 1;
      }
    }
    const address = "https://other.example.org/case/1";
    const observed = {
      route: "imported",
      locator: { locator: "address", address },
      fetch: { retrievedFrom: address, onBehalfOf: "ann", directedBy: { directed: "none" }, signedInAs: null },
      publisher: "the other team",
      publisherShown: true,
      edition: sha256("edition"),
    } as unknown as Parameters<typeof admitImported>[2];
    const ctx = await w.as("ann");
    const answer = await admitImported(w.capturing, ctx, observed, arriving(), "seal.png", null, null);
    refusedWith(answer, "over_limit_image", { bytes: CAPTURE_LIMITS.image + MIB });
    assert.equal(stopped, 1);
    await w.fire();
    assert.deepEqual(rowsOf(w, "named_file"), []);
  },

  // canon:p5p0rd — Every part of the system that runs unattended assumes it can be stopped at any instant
  "a large file is made whole, and removed again, whichever one use of the bucket fails": async (state, env) => {
    const w = await world(state, env);
    /** Fails the one use given of the team's files, and answers whether there was one. */
    const failAt = (use: number) => {
      let uses = 0;
      watchFiles(w, () => {
        uses += 1;
        if (uses === use) throw new Error("the bucket is away");
      });
      return () => uses >= use;
    };
    const run = async (use: number, work: () => Promise<void>): Promise<boolean> => {
      const failed = failAt(use);
      await work();
      const did = failed();
      watchFiles(w, () => undefined);
      return did;
    };
    const settleOn = async () => {
      await w.settle();
      w.clock.advance(2 * MINUTE);
      await w.settle();
    };
    let next = filesArrived(w.capturing, null, 9).next;
    let made = 0;
    const documents: string[] = [];
    for (let use = 1; ; use += 1) {
      const bytes = large(100 + use);
      const { document } = value(await w.bring("ann", bytes));
      documents.push(document);
      const failed = await run(use, settleOn);
      const arrived = filesArrived(w.capturing, next, 9);
      assert.deepEqual(
        arrived.files.map((file) => [file.document, file.sound]),
        [[document, true]],
        `the ${use}th use`,
      );
      next = arrived.next;
      if (!failed) break;
      made += 1;
    }
    assert.ok(made >= 6, `${made} uses`);
    let removed = 0;
    for (const [i, document] of documents.entries()) {
      value(await expunge(w, document));
      if (await run(i + 1, settleOn)) removed += 1;
      assert.equal(await hasFile(w.files, sha256(large(101 + i))), false, `the ${i + 1}th use`);
    }
    assert.ok(removed >= 1);
    assert.deepEqual(rowsOf(w, "named_file"), []);
  },
});

const redacting = (document: string) =>
  ({
    document,
    removals: [{ place: { at: "page", page: 0 }, class: "home_address", reason: "a private person's" }],
    copy: { made: "here", shownElsewhere: "refuse" },
  }) as const;

/** A redactor whose copy is what it is given. */
function writesOver(copy: () => Uint8Array): Redactor {
  return async () => ({
    ok: true,
    value: { bytes: copy(), mediaType: "text/plain", leftOut: [], unsought: [], stillShown: [], unread: [] },
  });
}
