// A file a member brings, or pulls from the inbox: its parts, its filing, what it is limited to, and every refusal.
import assert from "node:assert/strict";
import { beginOwnBrowserFetch, OWN_BROWSER_COSTS } from "@civicsmith/intake-fetch";
import { sha256 } from "@civicsmith/kernel-grammar";
import { hasFile } from "@civicsmith/kernel-store";
import { casesObject } from "@civicsmith/workers-test/cases";
import {
  abandonUpload,
  admitImported,
  admitPulled,
  arrivalsOf,
  beginUpload,
  type FileStated,
  factsChanged,
  filesArrived,
  finishUpload,
  limitedDocuments,
  observationsOf,
  openToTeam,
  openUploads,
  type Pulled,
  putUploadPart,
  recordUncaptured,
  UPLOAD_PART_BYTES,
  waitingFiles,
} from "../../contract.ts";
import {
  bytesOf,
  type CallerName,
  DAY,
  DUES,
  FACT,
  GIVEN,
  HOUR,
  html,
  id,
  NOTHING,
  PAGE,
  refusedWith,
  stated,
  TIPS,
  value,
  type World,
  world,
} from "./support.ts";

const LETTER = "a letter handed over";
const IN_PERSON = {
  came: "in_person",
  madeAt: "2026-12-01T10:00:00Z",
  deviceOrSetting: "a phone at the counter",
  custody: "kept by me since",
  attestation: "I took it myself",
} as const;

async function documentOf(outcome: ReturnType<World["bring"]>): Promise<string> {
  return value(await outcome).document;
}
const pulled = (body: string, given: Partial<Pulled> = {}): Pulled => ({
  capture: sha256(body),
  bytes: bytesOf(body).length,
  name: "note.txt",
  mediaType: null,
  evidence: "document",
  letter: "C",
  weighing: FACT,
  purpose: NOTHING,
  limitedTo: null,
  receipt: "knock-1",
  note: "look at page three",
  ...given,
});
const pull = async (w: World, who: CallerName, given: Pulled) => {
  const ctx = await w.as(who);
  return w.inTx(who, (tx) => admitPulled(w.capturing, tx, ctx, given));
};
async function* arriving(...pieces: readonly string[]): AsyncGenerator<Uint8Array> {
  for (const piece of pieces) yield bytesOf(piece);
}

export const Cases = casesObject({
  // canon:170x29 — An upload requires the member's statement of where the file came from
  // canon:hdyjxk — A received capture's grade is the member's authored letter, bounded by the computed ceiling
  "a file given to a member is held at their own letter, with who gave it and never them as its source": async (
    state,
    env,
  ) => {
    const w = await world(state, env);
    const outcome = value(await w.bring("ann", LETTER, { letter: "C" }));
    if (outcome.outcome !== "captured") assert.fail(outcome.outcome);
    assert.deepEqual([outcome.grade.letter, outcome.grade.rests, outcome.grade.by], ["C", "member", "ann"]);
    const [receipt] = await w.receipts("bo", outcome.capture);
    assert.deepEqual(receipt?.source, { source: "stated", giver: "a clerk at the counter" });
    assert.equal(receipt?.by, "ann");
    const held = await w.heldBy("bo", outcome.document);
    assert.equal(held.name, "minutes.txt");
    assert.equal(held.address, null);
    const [arrived] = arrivalsOf(w.capturing, outcome.document);
    assert.deepEqual([arrived?.came, arrived?.by, arrived?.signedIn], ["given", "ann", null]);
    assert.deepEqual(await w.done("ann", openUploads, {}), []);
  },

  // canon:y8kt8x — A record a member makes or obtains in person is original evidence, with a chain of custody
  "a photograph a member took is theirs, with its custody and their attestation": async (state, env) => {
    const w = await world(state, env);
    const document = await documentOf(w.bring("ann", "a photo", { arrival: IN_PERSON, evidence: "recording" }));
    const held = await w.heldBy("bo", document);
    assert.equal(held.grade.rests, "in_person");
    const [receipt] = await w.receipts("bo", sha256("a photo"));
    assert.deepEqual([receipt?.route, receipt?.evidence, receipt?.source], ["in_person", "recording", null]);
  },

  // canon:qpt20g — A member may fetch a document from their own browser or network, by one act of theirs, and it enters as received material
  // canon:w3w457 — What a member's own browser brings in never earns the grade of the system's own capture
  "what a member fetched in their own browser is received, spends its ticket, and never outranks a fetch": async (
    state,
    env,
  ) => {
    const w = await world(state, env);
    const begun = await w.done("ann", beginOwnBrowserFetch, {
      address: PAGE as never,
      costsShown: [...OWN_BROWSER_COSTS],
    });
    const arrival = {
      came: "own_browser",
      ticket: begun.ticket,
      means: "saved_file",
      signedInAs: "member",
    } as const;
    const document = await documentOf(w.bring("ann", LETTER, { arrival }));
    const held = await w.heldBy("bo", document);
    assert.deepEqual([held.grade.letter, held.grade.lowered, held.grade.rests], ["C", true, "member"]);
    assert.equal(held.address, PAGE);
    refusedWith(await w.ask("ann", beginUpload, stated(bytesOf("x"), { arrival })), "hand_over_absent");
    w.net.on(PAGE, { headers: { "content-type": "text/plain" }, body: LETTER });
    const fetched = await w.capture("bo", PAGE);
    assert.equal(fetched.outcome === "already_held" && fetched.document, document);
    assert.deepEqual(fetched.outcome === "already_held" && [fetched.grade.letter, fetched.grade.rests], [
      "B",
      "fetched",
    ]);
    const { items } = await w.done("bo", observationsOf, { document, after: null, limit: 10 });
    assert.deepEqual(
      items.map(({ route, confirmed }) => [route, confirmed]),
      [["publisher", "same_bytes"]],
    );
  },

  "a large file comes in parts, each once, and is held whole under its own digest": async (state, env) => {
    const w = await world(state, env);
    const bytes = new Uint8Array(UPLOAD_PART_BYTES + 5).map((_, i) => i % 251);
    const { upload } = await w.done("ann", beginUpload, stated(bytes));
    const part = (index: number) => bytes.slice(index * UPLOAD_PART_BYTES, (index + 1) * UPLOAD_PART_BYTES);
    const put = (index: number, given: Uint8Array) => w.ask("ann", putUploadPart, { upload, index, bytes: given });
    refusedWith(await put(1, part(1)), "part_malformed");
    refusedWith(await put(0, part(1)), "part_malformed");
    assert.equal(value(await put(0, part(0))).partsHeld, 1);
    assert.equal(value(await put(0, part(0))).partsHeld, 1);
    refusedWith(await put(0, part(0).fill(1)), "part_malformed");
    refusedWith(await w.ask("ann", finishUpload, { upload }), "upload_incomplete");
    refusedWith(await w.ask("bo", putUploadPart, { upload, index: 1, bytes: part(1) }), "upload_unknown");
    assert.equal(value(await put(1, part(1))).partsHeld, 2);
    const outcome = await w.done("ann", finishUpload, { upload });
    assert.equal(outcome.capture, sha256(bytes));
    assert.deepEqual(filesArrived(w.capturing, null, 9).files, []);
    await w.settle();
    assert.equal(filesArrived(w.capturing, null, 9).files[0]?.bytes, bytes.length);
    assert.equal(await hasFile(w.files, sha256(bytes)), true);
  },

  "an upload nobody goes on with is dropped after seven days, and one abandoned at once, with their parts": async (
    state,
    env,
  ) => {
    const w = await world(state, env);
    const one = await w.uploaded("ann", bytesOf("one"));
    const two = await w.uploaded("ann", bytesOf("two"));
    refusedWith(await w.ask("bo", abandonUpload, { upload: one }), "upload_unknown");
    assert.deepEqual(await w.done("ann", abandonUpload, { upload: one }), { dropped: true });
    refusedWith(await w.ask("ann", finishUpload, { upload: one }), "upload_unknown");
    assert.equal((await w.done("ann", openUploads, {})).length, 1);
    w.clock.advance(7 * DAY);
    refusedWith(await w.ask("ann", finishUpload, { upload: two }), "upload_unknown");
    await w.settle();
    w.clock.advance(2 * HOUR);
    await w.settle();
    for (const body of ["one", "two"]) assert.equal(await hasFile(w.files, sha256(body)), false);
  },

  "what is stated of a file is judged before anything is sent": async (state, env) => {
    const w = await world(state, env);
    const begin = async (given: Partial<Record<keyof FileStated, unknown>>, who: CallerName = "ann") =>
      w.ask(who, beginUpload, { ...stated(bytesOf("x")), ...(given as Partial<FileStated>) });
    refusedWith(await begin({ arrival: { ...GIVEN, from: " " } }), "words_malformed");
    refusedWith(await begin({ name: "n".repeat(2001) }), "words_malformed");
    refusedWith(await begin({ letter: "A" }), "letter_malformed");
    refusedWith(await begin({ letter: "good" }), "letter_malformed");
    refusedWith(await begin({ arrival: { ...GIVEN, from: "@Ann" } }), "capturer_as_source");
    refusedWith(await begin({ arrival: { ...IN_PERSON, madeAt: "2027-01-01T00:00:00Z" } }), "observation_malformed");
    refusedWith(await begin({ arrival: { ...GIVEN, where: { address: "not one" } } }), "observation_malformed");
    refusedWith(await begin({ bytes: 524_288_001 }), "over_limit_archive");
    refusedWith(await begin({ purpose: { question: null, project: TIPS } }, "cy"), "purpose_unknown");
    refusedWith(await begin({ limitedTo: [] }), "restriction_malformed");
    refusedWith(await begin({ limitedTo: [TIPS, TIPS] }), "restriction_malformed");
    refusedWith(await begin({ limitedTo: [DUES] }, "bo"), "restriction_unseen");
    // canon:72kdx3 — A member who receives material in confidence may limit the material itself to named projects, and may open it to the team later
    refusedWith(
      await begin({ limitedTo: [TIPS], arrival: { ...GIVEN, where: { address: PAGE } } }),
      "public_not_limited",
    );
    assert.equal(
      await w.atDoor("ann", "begin_upload", { ...stated(bytesOf("x")), sha256: "no" }),
      "arguments_malformed",
    );
    // canon:tyq3dm — Only a signed-in member uploads
    assert.equal(await w.atDoor("run", "begin_upload", stated(bytesOf("x"))), "assistant_fenced");
    assert.equal(await w.atDoor("operator", "begin_upload", stated(bytesOf("x"))), "class_refused");
    w.here.idle.add("ann");
    refusedWith(await begin({}), "capability_missing");
    assert.deepEqual(await w.done("ann", openUploads, {}), []);
  },

  "a file that is not what was stated, or is over its kind's largest, is dropped": async (state, env) => {
    const w = await world(state, env);
    const lied = await w.done("ann", beginUpload, { ...stated(bytesOf("true")), sha256: sha256("lies") });
    await w.done("ann", putUploadPart, { upload: lied.upload, index: 0, bytes: bytesOf("true") });
    refusedWith(await w.ask("ann", finishUpload, { upload: lied.upload }), "digest_mismatch");
    refusedWith(await w.ask("ann", finishUpload, { upload: lied.upload }), "upload_unknown");
    const png = new Uint8Array(UPLOAD_PART_BYTES);
    png.set([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a, 0, 0, 0, 13, 0x49, 0x48, 0x44, 0x52]);
    const big = await w.done("ann", beginUpload, { ...stated(png), bytes: 52_428_801 });
    refusedWith(await w.ask("ann", putUploadPart, { upload: big.upload, index: 0, bytes: png }), "over_limit_image");
    assert.deepEqual(await w.done("ann", openUploads, {}), []);
  },

  // canon:72kdx3 — A member who receives material in confidence may limit the material itself to named projects, and may open it to the team later
  // canon:m3nb22 — A count is a disclosure
  "a file limited to projects is seen by their members alone, and nothing tells another of it": async (state, env) => {
    const w = await world(state, env);
    const document = await documentOf(w.bring("ann", LETTER, { limitedTo: [TIPS] }));
    assert.deepEqual((await w.heldBy("bo", document)).limitedTo, [TIPS]);
    refusedWith(await w.ask("cy", observationsOf, { document, after: null, limit: 5 }), "document_unknown");
    const limits = async (who: CallerName) =>
      (await w.done(who, limitedDocuments, { after: null, limit: 5 })).items.map((one) => [one.document, one.mayOpen]);
    assert.deepEqual(await limits("ann"), [[document, true]]);
    assert.deepEqual(await limits("bo"), [[document, false]]);
    assert.deepEqual(await limits("cy"), []);
    // The same bytes brought in by another are another's own, whoever may see the first.
    const others = value(await w.bring("cy", LETTER, { limitedTo: [DUES] }));
    assert.equal(others.outcome, "captured");
    assert.notEqual(others.document, document);
    const again = value(await w.bring("ann", LETTER, { limitedTo: [TIPS] }));
    assert.deepEqual([again.outcome, again.document], ["already_held", document]);
    // A public copy is filed as though the bytes were new, and tells of neither.
    w.net.on(PAGE, { headers: { "content-type": "text/plain" }, body: LETTER });
    const open = await w.captured("bo", PAGE);
    assert.notEqual(open.document, document);
    refusedWith(await w.bring("ann", LETTER, { limitedTo: [TIPS] }), "held_openly", { items: [open.document] });
  },

  "a limited file is opened by who brought it in alone, and once they have left by nobody": async (state, env) => {
    const w = await world(state, env);
    const arrival = { ...GIVEN, where: { custody: "from the clerk's own hand" } };
    const document = await documentOf(w.bring("bo", LETTER, { limitedTo: [TIPS], arrival }));
    const open = (who: CallerName, one: string) =>
      w.done(who, openToTeam, { documents: [one], reason: "it may be read" });
    const codes = async (who: CallerName, one = document) =>
      (await open(who, one)).map(({ outcome }) => (outcome.ok ? "opened" : outcome.code));
    assert.deepEqual(await codes("ann"), ["not_the_receiver"]);
    assert.deepEqual(await codes("cy"), ["document_unknown"]);
    refusedWith(await w.ask("bo", openToTeam, { documents: [document], reason: " " }), "words_malformed");
    const [listed] = (await w.done("ann", limitedDocuments, { after: null, limit: 5 })).items;
    assert.deepEqual(listed?.tells, ["giver", "receiver", "custody", "name", "releases"]);
    // Ann owns the project; she reads the file still, and may not open it.
    w.here.gone.add("bo");
    assert.deepEqual(await codes("ann"), ["not_the_receiver"]);
    assert.deepEqual((await w.heldBy("ann", document)).limitedTo, [TIPS]);
    w.here.gone.delete("bo");
    assert.deepEqual(await codes("bo"), ["opened"]);
    assert.deepEqual(await codes("bo"), ["not_limited"]);
    assert.equal((await w.heldBy("cy", document)).limitedTo, null);
  },

  // canon:5ybmez — A pulled knock's source is "an unnamed knocker", identified by the knock's receipt
  // canon:t9mq2k — Pulling admits a knock's material as a held capture and commits the member to nothing more
  "a file that waits is pulled as received from nobody named, with its note": async (state, env) => {
    const w = await world(state, env);
    const waiting = waitingFiles(w.capturing);
    refusedWith(await waiting.put(sha256("other"), bytesOf(LETTER)), "digest_mismatch");
    refusedWith(await pull(w, "ann", pulled(LETTER)), "file_not_waiting");
    value(await waiting.put(sha256(LETTER), bytesOf(LETTER)));
    assert.deepEqual(filesArrived(w.capturing, null, 5).files, []);
    refusedWith(await pull(w, "ann", pulled(LETTER, { name: "" })), "words_malformed");
    refusedWith(await pull(w, "ann", pulled(LETTER, { letter: "A" as never })), "letter_malformed");
    refusedWith(await pull(w, "ann", pulled(LETTER, { receipt: "" })), "observation_malformed");
    refusedWith(await pull(w, "bo", pulled(LETTER, { limitedTo: [DUES] })), "restriction_unseen");
    refusedWith(await pull(w, "cy", pulled(LETTER, { purpose: { question: null, project: TIPS } })), "purpose_unknown");
    refusedWith(await pull(w, "run", pulled(LETTER)), "not_a_session");
    const outcome = value(await pull(w, "ann", pulled(LETTER)));
    const held = await w.heldBy("bo", outcome.document);
    assert.equal(held.note, "look at page three");
    assert.deepEqual([held.grade.letter, held.grade.rests], ["C", "member"]);
    const [receipt] = await w.receipts("bo", sha256(LETTER));
    assert.deepEqual(receipt?.source, { source: "unnamed_sender", receipt: "knock-1" });
    value(await waiting.drop(sha256(LETTER)));
    w.clock.advance(2 * HOUR);
    await w.settle();
    assert.equal(await hasFile(w.files, sha256(LETTER)), true);
    value(await waiting.put(sha256("junk"), bytesOf("junk")));
    value(await waiting.drop(sha256("junk")));
    w.clock.advance(2 * HOUR);
    await w.settle();
    assert.equal(await hasFile(w.files, sha256("junk")), false);
  },

  // canon:t036mr — An imported case is read-only, and its findings are confirmed on import
  // canon:rwrmga — Every submission carries its classification and its criticality
  "a file of a published case is held as analysis, at its publishers' letter and B at most": async (state, env) => {
    const w = await world(state, env);
    const address = "https://other.example.org/case/1";
    const observed = {
      route: "imported",
      locator: { locator: "address", address },
      fetch: { retrievedFrom: address, onBehalfOf: "ann", directedBy: { directed: "none" }, signedInAs: null },
      publisher: "the other team",
      edition: sha256("edition"),
    } as unknown as Parameters<typeof admitImported>[2];
    const admit = async (who: CallerName, letter: "A" | "C" | null, body: string) =>
      admitImported(w.capturing, await w.as(who), observed, arriving(body, " and more"), "finding.txt", null, letter);
    const outcome = value(await admit("ann", "A", "one"));
    const held = await w.heldBy("bo", outcome.document);
    assert.deepEqual([held.grade.letter, held.grade.rests], ["B", "imported"]);
    assert.deepEqual(held.weighing, { classification: "analysis", criticality: "supporting", by: null });
    assert.equal(value(await admit("ann", null, "two")).grade.letter, "C");
    refusedWith(await admit("run", null, "x"), "assistant_capture");
    refusedWith(await admit("scheduler", null, "x"), "not_a_session");
    w.here.idle.add("ann");
    refusedWith(await admit("ann", null, "x"), "capability_missing");
  },

  // canon:xvfx4f — Grade C is a capture through a web archive, or a citation with no archived bytes
  "a source that cannot be captured is held as a citation at C, with no bytes": async (state, env) => {
    const w = await world(state, env);
    const given = { why: "it is read at the counter only", weighing: FACT, purpose: NOTHING };
    const made = await w.done("ann", recordUncaptured, { source: { words: "the roll book" }, ...given });
    assert.deepEqual([made.grade.letter, made.grade.rests, made.grade.owed], ["C", "cited_only", []]);
    const held = await w.heldBy("bo", made.document);
    assert.deepEqual([held.capture, held.bytes, held.uncaptured, held.name], [null, null, given.why, "the roll book"]);
    assert.deepEqual(filesArrived(w.capturing, null, 5).files, []);
    const cite = (source: object, more = {}) =>
      w.ask("ann", recordUncaptured, { source: source as { readonly words: string }, ...given, ...more });
    refusedWith(await cite({ words: "" }), "words_malformed");
    refusedWith(await cite({ words: "x" }, { why: " " }), "words_malformed");
    refusedWith(await cite({ address: "nowhere" }), "address_malformed");
    refusedWith(
      await cite({ words: "x" }, { purpose: { question: id("INQ-none"), project: null } }),
      "purpose_unknown",
    );
    assert.equal((await w.ask("ann", recordUncaptured, { source: { address: PAGE }, ...given })).ok, true);
  },

  // canon:229tgk — What limits the system's own fetching limits nothing about what the store may contain
  "an application's shell a member brings is kept, and said to be one": async (state, env) => {
    const w = await world(state, env);
    const shell = html(`<div id="root"></div><script>${"window.app=1;".repeat(300)}</script>`);
    const outcome = value(await w.bring("ann", shell, { name: "page.html", mediaType: "text/html" }));
    assert.equal(outcome.outcome === "captured" && outcome.page?.shell, true);
  },

  // canon:g38qjw — The change feed is emitted from the first version
  // canon:d69vjg — Bytes the record already holds produce no new document; the upload is a second sighting
  "a document that comes again is in the feed of facts once, at its last coming, and no new one is": async (
    state,
    env,
  ) => {
    const w = await world(state, env);
    const [one, two] = [await documentOf(w.bring("ann", "one")), await documentOf(w.bring("ann", "two"))];
    const feed = (after: Parameters<typeof factsChanged>[1], limit = 9) => {
      const { changed, next } = factsChanged(w.capturing, after, limit);
      return { documents: changed.map(({ document }) => document), next };
    };
    assert.deepEqual(feed(null), { documents: [], next: null });
    await w.bring("bo", "one");
    await w.bring("bo", "two");
    const read = feed(null);
    assert.deepEqual(read.documents, [one, two]);
    assert.deepEqual(feed(null, 1).documents, [one]);
    assert.deepEqual(feed(feed(null, 1).next).documents, [two]);
    assert.deepEqual(feed(read.next), { documents: [], next: read.next });
    await w.bring("cy", "one");
    assert.deepEqual(feed(null).documents, [two, one]);
    assert.deepEqual(feed(read.next).documents, [one]);
  },
});
