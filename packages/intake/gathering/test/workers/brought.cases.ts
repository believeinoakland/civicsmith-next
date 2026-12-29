// What members and other packages bring in: an upload through its states, each way a file may have come, the slot after a
// filing, and what is pulled, imported or kept of a register.
import assert from "node:assert/strict";
import { documentFacts } from "@civicsmith/intake-capture";
import { type Id, sha256 } from "@civicsmith/kernel-grammar";
import { receiptsOf } from "@civicsmith/kernel-provenance";
import { casesObject } from "@civicsmith/workers-test/cases";
import {
  type Arrival,
  abandonUpload,
  admitImported,
  admitPulled,
  admitRegisterPart,
  beginUpload,
  type FileStated,
  finishUpload,
  openUploads,
  putUploadPart,
  recordUncaptured,
  registerReasonKept,
  spendUpload,
  UPLOAD_PART_BYTES,
  uploadReady,
} from "../../contract.ts";
import { actor, bytesOf, codeOf, DAY, page, stream, TIPS, value, type Who, type World, world } from "./world.ts";

const GIVEN: Arrival = { came: "given", from: "a clerk at the counter", where: null };
const stated = (bytes: Uint8Array, over: Partial<FileStated> = {}): FileStated => ({
  sha256: sha256(bytes),
  bytes: bytes.length,
  name: "minutes.txt",
  mediaType: null,
  arrival: GIVEN,
  evidence: "document",
  letter: "B",
  weighing: { classification: "fact", criticality: "supporting" },
  purpose: { question: null, project: null },
  limitedTo: null,
  ...over,
});
/** A text whose every part differs, of a size. */
const long = (size: number): Uint8Array => {
  const bytes = new Uint8Array(size).fill(97);
  for (let at = 0; at < size; at += 1024) bytes.set(bytesOf(`${at}\n`), at);
  return bytes.subarray(0, size);
};
async function sent(w: World, who: Who, bytes: Uint8Array, over: Partial<FileStated> = {}): Promise<string> {
  const { upload } = await w.done(who, beginUpload, stated(bytes, over));
  for (let index = 0; index * UPLOAD_PART_BYTES < bytes.length; index += 1) {
    const part = bytes.slice(index * UPLOAD_PART_BYTES, (index + 1) * UPLOAD_PART_BYTES);
    await w.done(who, putUploadPart, { upload, index, bytes: part });
  }
  return upload;
}
const brought = async (w: World, who: Who, bytes: Uint8Array, over: Partial<FileStated> = {}) =>
  w.done(who, finishUpload, { upload: await sent(w, who, bytes, over) });

export const Cases = casesObject({
  // canon:57kkxv — An upload is one capture under the digest of the whole file
  // canon:tyq3dm — Only a signed-in member uploads
  "an upload in parts goes from its beginning to one document": async (state, env) => {
    const w = await world(state, env);
    const bytes = long(UPLOAD_PART_BYTES + 5000);
    assert.equal(await w.refused("cy", beginUpload, stated(bytes)), "capability_missing");
    const { upload, partsHeld } = await w.done("ann", beginUpload, stated(bytes));
    assert.equal(partsHeld, 0);
    const first = { upload, index: 0, bytes: bytes.slice(0, UPLOAD_PART_BYTES) };
    const last = { upload, index: 1, bytes: bytes.slice(UPLOAD_PART_BYTES) };
    // Another member's upload is not there for them, and a part is the next one, of its own size.
    assert.equal(await w.refused("bo", putUploadPart, first), "upload_unknown");
    assert.equal(await w.refused("ann", putUploadPart, last), "part_malformed");
    assert.equal(await w.refused("ann", putUploadPart, { ...first, bytes: last.bytes }), "part_malformed");
    assert.equal((await w.done("ann", putUploadPart, first)).partsHeld, 1);
    assert.equal((await w.done("ann", putUploadPart, first)).partsHeld, 1, "the part last kept, given again");
    assert.equal(await w.refused("ann", finishUpload, { upload }), "upload_incomplete");
    const { partsHeld: all, until } = await w.done("ann", putUploadPart, last);
    assert.equal(all, 2);
    await w.pass(DAY);
    assert.equal((await w.done("ann", putUploadPart, last)).until, until, "nothing new came");
    assert.deepEqual(
      (await w.done("ann", openUploads, {})).map((one) => [one.upload, one.partsHeld]),
      [[upload, 2]],
    );
    const filed = await w.done("ann", finishUpload, { upload });
    assert.deepEqual([filed.outcome, filed.capture], ["captured", sha256(bytes)]);
    assert.deepEqual(w.naming(bytes), [{ document: filed.document, as: "document" }]);
    assert.deepEqual(await w.done("ann", openUploads, {}), []);
    assert.equal(await w.refused("ann", finishUpload, { upload }), "upload_unknown");
  },

  // canon:d69vjg — Bytes the record already holds produce no new document; the upload is a second sighting
  // canon:72kdx3 — A member who receives material in confidence may limit the material itself to named projects, and may share it with more projects or open it to the team later
  "the same bytes again are a second sighting, and can't then be limited": async (state, env) => {
    const w = await world(state, env);
    const bytes = bytesOf("the agenda of the ninth");
    const first = await brought(w, "ann", bytes);
    const again = await brought(w, "bo", bytes);
    assert.deepEqual([again.outcome, again.document], ["already_held", first.document]);
    const upload = await sent(w, "ann", bytes, { limitedTo: [TIPS] });
    assert.equal(await w.refused("ann", finishUpload, { upload }), "held_openly");
    const [open] = await w.done("ann", openUploads, {});
    assert.equal(open?.upload, upload, "a refused filing leaves the upload as it was");
    assert.deepEqual(await w.done("ann", putUploadPart, { upload, index: 0, bytes }), open);
  },

  // canon:9pvqmf — A document less final than one already held is brought in with a reason, and never refused
  "why a member brings a file is handed on as it is filed, where it was held already too": async (state, env) => {
    const w = await world(state, env);
    const kept: unknown[] = [];
    value(registerReasonKept(w.gathering, (_, document, reason, by, at) => void kept.push([document, reason, by, at])));
    const bytes = bytesOf("the count of the first night");
    const first = await brought(w, "ann", bytes);
    assert.deepEqual(kept, []);
    const reason = "To show how the count changed";
    const at = w.now();
    const upload = await sent(w, "bo", bytes, { reason });
    await w.pass(DAY);
    assert.equal((await w.done("bo", finishUpload, { upload })).outcome, "already_held");
    assert.deepEqual(kept, [[first.document, reason, "bo", at]]);
  },

  "bytes other than those stated end the upload": async (state, env) => {
    const w = await world(state, env);
    const { upload } = await w.done("ann", beginUpload, stated(bytesOf("what was stated")));
    await w.done("ann", putUploadPart, { upload, index: 0, bytes: bytesOf("what was written").slice(0, 15) });
    assert.equal(await w.refused("ann", finishUpload, { upload }), "digest_mismatch");
    assert.equal(await w.refused("ann", finishUpload, { upload }), "upload_unknown");
  },

  // canon:63h1kb — Before a file is added, each kind's largest file read whole is stated, and a file over it is refused, never half-read
  "a file larger than any kind may be is refused before any of it is sent": async (state, env) => {
    const w = await world(state, env);
    const over = { ...stated(bytesOf("small")), bytes: 5_000_000_000 };
    assert.match(String(await w.refused("ann", beginUpload, over)), /^over_limit_/);
    assert.deepEqual(await w.done("ann", openUploads, {}), []);
    // One with no bytes is a file like any other.
    const none = await brought(w, "ann", new Uint8Array());
    assert.deepEqual([none.outcome, none.capture], ["captured", sha256(new Uint8Array())]);
  },

  "an upload is dropped by its member, or by itself after seven days with nothing new": async (state, env) => {
    const w = await world(state, env);
    const bytes = bytesOf("a file never finished");
    const upload = await sent(w, "ann", bytes);
    assert.deepEqual(await w.done("ann", abandonUpload, { upload }), { dropped: true });
    assert.equal(await w.refused("ann", abandonUpload, { upload }), "upload_unknown");
    const other = await sent(w, "ann", bytes);
    await w.pass(6 * DAY);
    assert.deepEqual(
      (await w.done("ann", openUploads, {})).map((one) => one.upload),
      [other],
    );
    await w.pass(DAY);
    assert.deepEqual(await w.done("ann", openUploads, {}), []);
    assert.equal(await w.refused("ann", finishUpload, { upload: other }), "upload_unknown");
  },

  // canon:57kkxv — An upload is one capture under the digest of the whole file
  "an upload made ready stands until it is spent": async (state, env) => {
    const w = await world(state, env);
    const bytes = bytesOf("a copy a member redacted");
    const upload = await sent(w, "ann", bytes);
    const [ann, bo] = [await w.as("ann"), await w.as("bo")];
    assert.equal(codeOf(await uploadReady(w.gathering, bo, upload)), "upload_unknown");
    const file = value(await uploadReady(w.gathering, ann, upload));
    assert.deepEqual([file.capture, file.bytes], [sha256(bytes), bytes.length]);
    // It is kept as long as the upload stands, longer than a file nothing names.
    await w.pass(3 * DAY);
    assert.deepEqual(value(await uploadReady(w.gathering, ann, upload)), file);
    const undone = w.inOne((tx) => {
      value(spendUpload(w.gathering, tx, ann, upload));
      return { ok: false, code: "changed_my_mind" } as const;
    });
    assert.equal(undone.ok, false);
    assert.equal((await w.done("ann", openUploads, {})).length, 1);
    value(w.inOne((tx) => spendUpload(w.gathering, tx, ann, upload)));
    assert.equal(codeOf(w.inOne((tx) => spendUpload(w.gathering, tx, ann, upload))), "upload_unknown");
  },

  // canon:170x29 — An upload requires the member's statement of where the file came from
  // canon:y8kt8x — A record a member makes or obtains in person is original evidence, with a chain of custody
  "what a member states of an arrival is judged before anything is sent": async (state, env) => {
    const w = await world(state, env);
    const bytes = bytesOf("a recording");
    const as = (arrival: Arrival) => w.refused("ann", beginUpload, stated(bytes, { arrival }));
    const made = {
      came: "in_person",
      deviceOrSetting: "a phone",
      custody: "kept by me",
      attestation: "I made it",
    } as const;
    assert.equal(await as({ ...made, madeAt: "2027-01-01T00:00:00Z" }), "observation_malformed");
    assert.equal(await as({ ...made, madeAt: "yesterday" }), "observation_malformed");
    assert.equal(await as({ ...made, madeAt: "2026-12-21T19:00:00Z" }), undefined);
    const login = { address: "https://ann:secret@city.example.org/minutes.pdf" };
    assert.equal(await as({ came: "given", from: "a clerk", where: login }), "observation_malformed");
    const ticket = { came: "own_browser", ticket: "none", means: "saved_file", signedInAs: null } as const;
    assert.equal(await as(ticket), "hand_over_absent");
    const copy = { copy: "as_shown", takenAt: "2026-12-21T19:00:00Z", left: [{ what: "a word", count: 1 }] } as never;
    assert.equal(await as({ ...ticket, copy }), "observation_malformed");
  },

  // canon:dm07e0 — Each supporting file of a page is its own capture under its own digest
  // canon:61jach — A rendered capture's completeness is stated apart from its grade
  "a page that is brought says which parts it lacks, and asks no source for them": async (state, env) => {
    const w = await world(state, env);
    const html = `<!doctype html><html><head><link rel="stylesheet" href="/site.css"></head><body><h1>Minutes</h1>
      <p>The council met. <a href="/agenda">Agenda</a></p><img src="seal.png"><img src="data:image/gif;base64,AA"><img src="seal.png"></body></html>`;
    const where = { address: "https://city.example.org/minutes/9" };
    const filed = await brought(w, "ann", bytesOf(html), {
      name: "minutes.html",
      mediaType: "text/html",
      arrival: { came: "given", from: "a clerk", where },
    });
    const whole = page(filed);
    assert.deepEqual([whole?.partsHeld, whole?.outstanding, whole?.rendered, whole?.shell], [0, 0, null, false]);
    assert.deepEqual(Object.fromEntries((whole?.partsNotHeld ?? []).map(({ why, count }) => [why, count])), {
      deferred: 2,
      refused_scheme: 1,
    });
    assert.equal(page(await brought(w, "ann", bytesOf("no page at all"))), null);
  },

  // canon:t9mq2k — Pulling admits a knock's material as a held capture and commits the member to nothing more
  // canon:5ybmez — A pulled knock's source is "an unnamed knocker", identified by the knock's receipt
  "what is pulled is filed in the puller's transaction, and a page among it waits to be read": async (state, env) => {
    const w = await world(state, env);
    const bytes = bytesOf("<!doctype html><html><body><p>What I saw</p><img src='a.png'></body></html>");
    const { sha256: capture, arrival: _, ...rest } = stated(bytes, { name: "seen.html", mediaType: "text/html" });
    const pulled = { ...rest, capture: capture as never, receipt: "KNOCK-1", note: "please read" };
    const [ann, cy] = [await w.as("ann"), await w.as("cy")];
    const pull = (ctx: typeof ann) =>
      w.inOne((tx) => admitPulled(w.gathering, tx, ctx, pulled) as never) as ReturnType<typeof admitPulled>;
    assert.equal(codeOf(pull(cy)), "capability_missing");
    assert.equal(codeOf(pull(ann)), "file_not_waiting");
    value(await w.waiting.put(capture as never, bytes));
    const filed = value(pull(ann));
    assert.equal(filed.outcome, "captured");
    assert.equal(page(filed)?.outstanding, 1);
    // It is read at the next firing. Nothing says where it was, so its picture is at no address.
    await w.pass(1000);
    const [whole] = w.whole(filed.document);
    assert.deepEqual([whole?.outstanding, whole?.partsNotHeld], [0, [{ why: "unresolvable", count: 1 }]]);
    const many = bytesOf(`<!doctype html><html><body>${'<img src="a.png">'.repeat(60_000)}</body></html>`);
    value(await w.waiting.put(sha256(many), many));
    const more = { ...pulled, capture: sha256(many), bytes: many.length, receipt: "KNOCK-2" };
    const other = value(
      w.inOne((tx) => admitPulled(w.gathering, tx, ann, more) as never) as ReturnType<typeof admitPulled>,
    );
    assert.deepEqual(w.whole(other.document)[0]?.outstanding, 1);
    await w.pass(1000);
    assert.deepEqual(w.whole(other.document)[0]?.partsNotHeld, [{ why: "too_many_references", count: 60_000 }]);
  },

  // canon:t036mr — An imported case is read-only, and its findings are confirmed on import
  "a file of another team's edition is brought in by a member who is still active": async (state, env) => {
    const w = await world(state, env);
    const observed = {
      route: "imported",
      locator: { locator: "address", address: "https://other.example.org/case/1/a.txt" },
      fetch: null,
      publisher: "another team",
      publisherShown: false,
      edition: sha256("the edition"),
    } as const;
    const [scheduler, ann] = [await w.as("scheduler"), await w.as("ann")];
    const bring = (ctx: typeof ann, member?: string, words = "their file", name = "a.txt") =>
      admitImported(w.gathering, ctx, observed, stream(bytesOf(words)), name, null, "B", member as never);
    assert.equal(value(await bring(scheduler, "bo")).outcome, "captured");
    // One whose name can't be held is filed without it.
    const { document } = value(await bring(scheduler, "bo", "another file", " "));
    assert.equal(documentFacts(w.capturing, [document])[0]?.name, null);
    w.active.delete("bo");
    assert.equal(codeOf(await bring(scheduler, "bo")), "member_gone");
    // One that bo had from the publisher is filed for ann all the same, and its receipt says who had it.
    const act = { directed: "act", kind: "import", act: "BRING-1" as Id<string> } as const;
    const fetch = {
      retrievedFrom: observed.locator.address,
      onBehalfOf: actor("bo"),
      directedBy: act,
      signedInAs: null,
    };
    const his = stream(bytesOf("the file bo had"));
    const had = value(
      await admitImported(w.gathering, scheduler, { ...observed, fetch }, his, "b.txt", null, "B", actor("ann")),
    );
    assert.equal(receiptsOf(w.provenance, ann, had.capture)[0]?.fetch?.onBehalfOf, "bo");
    await assert.rejects(bring(scheduler), "a call that names nobody is a defect");
    await assert.rejects(bring(ann, "bo"), "and so is one that names another than its caller");
  },

  // canon:3gq50j — Public registers brought in whole or in part, mechanically, unassisted first
  "a register's kept part is filed as it is, and nothing in it is looked for": async (state, env) => {
    const w = await world(state, env);
    const kept = bytesOf("name,amount\n<html>,5\n");
    const observed = {
      route: "register_part",
      locator: { locator: "address", address: "https://city.example.org/gifts.csv" },
      fetch: null,
      servedBy: null,
      fromDocument: null as Id<string> | null,
      file: sha256("the whole file"),
      fileOf: "file",
      inside: null,
      fileAt: w.now(),
      dropped: ["street"],
    } as const;
    const { document } = await brought(w, "ann", bytesOf("the whole file, as it was given"));
    const from = { ...observed, fromDocument: document };
    const scheduler = await w.as("scheduler");
    const bring = (part: typeof from) =>
      admitRegisterPart(w.gathering, scheduler, part, stream(kept), "gifts.csv", actor("ann"));
    const filed = value(await bring(from));
    assert.deepEqual([filed.outcome, page(filed)], ["captured", null]);
    const unheld = { ...from, fromDocument: "INFO-2026-0000000000000000" as Id<string> };
    assert.equal(codeOf(await bring(unheld as never)), "document_unknown");
  },

  // canon:xvfx4f — Grade C is a capture through a web archive, or a citation with no archived bytes
  "a source that can't be captured is recorded at grade C": async (state, env) => {
    const w = await world(state, env);
    const { weighing, purpose } = stated(bytesOf(""));
    const cite = { why: "the building's plaque", weighing, purpose };
    const { grade } = await w.done("ann", recordUncaptured, { ...cite, source: { words: "the plaque at city hall" } });
    assert.equal(grade.letter, "C");
    const login = "https://web.example.net/?of=https%3A%2F%2Fann%3Apass%40city.example.org%2F";
    for (const address of ["https://intranet/plans", login])
      assert.equal(await w.refused("ann", recordUncaptured, { ...cite, source: { address } }), "address_not_public");
  },
});
