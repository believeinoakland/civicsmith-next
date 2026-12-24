// The files members bring, by the ops, and the material other packages bring.
import assert from "node:assert/strict";
import { beginOwnBrowserFetch, OWN_BROWSER_COSTS, type PublicAddress } from "@civicsmith/intake-fetch";
import { type Id, sha256 } from "@civicsmith/kernel-grammar";
import { type ImportedEdition, type PartOfRegister, receiptsOf } from "@civicsmith/kernel-provenance";
import { sql } from "@civicsmith/kernel-store";
import { type CasesEnv, casesObject } from "@civicsmith/workers-test/cases";
import {
  actor,
  at,
  bytesOf,
  DAY,
  DUES,
  HOUR,
  member,
  SCHEDULER,
  TIPS,
  value,
  type Who,
  type World,
} from "@civicsmith/world";
import {
  type Arrival,
  abandonUpload,
  admitImported,
  admitPulled,
  admitRegisterPart,
  arrivalsUntold,
  beginUpload,
  CAPTURE_PACKAGE,
  digestsOf,
  type FileStated,
  finishUpload,
  type GivingWay,
  giveWayToCopy,
  gradeOf,
  limitedDocuments,
  limitToProjects,
  openToTeam,
  openUploads,
  type Pulled,
  putUploadPart,
  rawFiles,
  recordUncaptured,
  UPLOAD_PART_BYTES,
  waitingFiles,
} from "../../contract.ts";
import { insert } from "../../src/rows.ts";
import { arrivalRows, docRow, limitsOf, purposeRows } from "../../src/sight.ts";
import { FILE, PART, SPOOL, UPLOAD } from "../../src/tables.ts";
import { accept } from "../../src/values.ts";
import { bring, capturingOf, stateOf, world } from "./world.ts";

const MiB = 1_048_576;
const ann = actor("ann");
const NONE = { question: null, project: null };
const WEIGHED = { classification: "fact", criticality: "supporting" } as const;

/** What a member states of bytes a clerk gave them. */
const stated = (bytes: Uint8Array, over: Partial<FileStated> = {}): FileStated => ({
  sha256: sha256(bytes),
  bytes: bytes.length,
  name: "minutes.txt",
  mediaType: null,
  arrival: { came: "given", from: "a clerk at the counter", where: null },
  evidence: "document",
  letter: "B",
  weighing: WEIGHED,
  purpose: NONE,
  limitedTo: null,
  ...over,
});
/** Bytes of a size, no two pieces alike. */
const large = (size: number, start = ""): Uint8Array => {
  const words = new Uint32Array(Math.ceil(size / 4));
  for (let i = 0; i < words.length; i += 1) words[i] = Math.imul(i + 1, 2_654_435_761);
  const bytes = new Uint8Array(words.buffer, 0, size);
  bytes.set(bytesOf(start));
  return bytes;
};
const part = (bytes: Uint8Array, index: number) =>
  bytes.slice(index * UPLOAD_PART_BYTES, (index + 1) * UPLOAD_PART_BYTES);
/** Begins an upload and puts every part of it, and answers its id. */
async function put(w: World, who: Who, bytes: Uint8Array, over: Partial<FileStated> = {}) {
  const { upload } = await w.done(who, beginUpload, stated(bytes, over));
  for (let index = 0; index * UPLOAD_PART_BYTES < bytes.length; index += 1)
    await w.done(who, putUploadPart, { upload, index, bytes: part(bytes, index) });
  return upload;
}
const rows = (w: World, table: typeof UPLOAD | typeof FILE | typeof SPOOL) =>
  stateOf(w).rows(sql`SELECT * FROM ${table}`).length;
/** The uploads, spools and files there are once the alarm has cleared what nothing names. */
async function left(w: World) {
  await w.settle();
  return [rows(w, UPLOAD), rows(w, SPOOL), rows(w, FILE)];
}
/** Bytes as they arrive, saying whether their source was let go. */
function stream(...chunks: readonly Uint8Array[]) {
  const was = { closed: false };
  let next = 0;
  const file = new ReadableStream<Uint8Array>({
    pull(to) {
      const chunk = chunks[next];
      next += 1;
      if (chunk === undefined) to.close();
      else to.enqueue(chunk);
    },
    cancel() {
      was.closed = true;
    },
  });
  return { was, file: file as unknown as AsyncIterable<Uint8Array> };
}
const LEFT = member({ active: false });

export const Cases = casesObject({
  "a file comes part by part from its member alone, and is one document under the digest of the whole": async (
    storage,
    env: CasesEnv,
  ) => {
    const w = world(storage, env);
    const bytes = large(UPLOAD_PART_BYTES + 5);
    const begun = await w.done("ann", beginUpload, stated(bytes, { purpose: { question: null, project: TIPS } }));
    const { upload } = begun;
    assert.deepEqual([begun.partsHeld, begun.until], [0, at(w.clock.now() + 7 * DAY)]);
    const give = (who: Who, index: number, given: Uint8Array) =>
      w.refused(who, putUploadPart, { upload, index, bytes: given });
    // Another member has no upload of that id, whatever they do with it.
    assert.equal(await give("bo", 0, part(bytes, 0)), "upload_unknown");
    assert.equal(await w.refused("bo", finishUpload, { upload }), "upload_unknown");
    assert.equal(await w.refused("bo", abandonUpload, { upload }), "upload_unknown");
    assert.deepEqual(await w.done("bo", openUploads, {}), []);

    assert.equal(await give("ann", 1, part(bytes, 1)), "part_malformed");
    assert.equal(await give("ann", 0, part(bytes, 0).slice(1)), "part_malformed");
    assert.equal(await give("ann", 0, part(bytes, 0)), "accepted");
    assert.equal(await w.refused("ann", finishUpload, { upload }), "upload_incomplete");
    // The part last kept may be given again; it is nothing new, so the upload lasts no longer for it.
    w.clock.advance(HOUR);
    const again = await w.done("ann", putUploadPart, { upload, index: 0, bytes: part(bytes, 0) });
    assert.deepEqual([again.partsHeld, again.until], [1, begun.until]);
    assert.equal(await give("ann", 0, large(UPLOAD_PART_BYTES, "other")), "part_malformed");
    assert.equal(await give("ann", 1, part(bytes, 1)), "accepted");
    assert.equal(await give("ann", 2, new Uint8Array()), "part_malformed");
    assert.deepEqual(
      (await w.done("ann", openUploads, {})).map((one) => [one.partsHeld, one.until]),
      [[2, at(w.clock.now() + 7 * DAY)]],
    );

    const answer = await w.done("ann", finishUpload, { upload });
    assert.partialDeepStrictEqual(answer, {
      outcome: "captured",
      capture: sha256(bytes),
      page: null,
      earlier: null,
      grade: { letter: "B", rests: "member", by: "ann" },
    });
    assert.deepEqual(new Set(answer.grade.owed), new Set(["timestamp", "day_end_timestamp"]));
    assert.equal(await w.refused("ann", finishUpload, { upload }), "upload_unknown");
    assert.deepEqual(
      purposeRows(stateOf(w), answer.document).map((one) => [one.project, one.asker]),
      [[TIPS, ann]],
    );
    // The same bytes of another member's are a second sighting.
    w.clock.advance(1);
    const second = await w.done("bo", finishUpload, { upload: await put(w, "bo", bytes, { letter: "C" }) });
    assert.partialDeepStrictEqual(second, {
      outcome: "already_held",
      document: answer.document,
      confirmed: "same_bytes",
    });
    // The pieces went as the whole was made.
    assert.deepEqual(await left(w), [0, 0, 1]);

    // An empty file has no part, and is a file.
    const empty = await w.done("ann", finishUpload, { upload: await put(w, "ann", new Uint8Array()) });
    assert.equal(docRow(stateOf(w), empty.document)?.bytes, 0);
  },

  "what a member states is judged before a byte is sent": async (storage, env) => {
    const w = world(storage, env);
    const bytes = bytesOf("the minutes");
    const begin = (over: Partial<FileStated>, who: Who = "ann") => w.refused(who, beginUpload, stated(bytes, over));
    const given = (from: string, where: (Arrival & { came: "given" })["where"] = null) => ({
      arrival: { came: "given", from, where } as const,
    });
    const inPerson = (over: object) => ({
      arrival: {
        came: "in_person",
        madeAt: at(w.clock.now() - HOUR),
        deviceOrSetting: "a telephone",
        custody: "I have had it since",
        attestation: "I made this recording",
        ...over,
      } as Arrival,
    });
    assert.equal(await begin({}, { unsigned: "ann" }), "not_a_session");
    w.here.members.set("eve", member({ contributes: false }));
    assert.equal(await begin({}, "eve"), "capability_missing");
    assert.equal(await begin(given("  ")), "words_malformed");
    assert.equal(await begin(given("a clerk", { custody: "" })), "words_malformed");
    assert.equal(await begin({ name: "" }), "words_malformed");
    assert.equal(await begin(inPerson({ attestation: " " })), "words_malformed");
    // Who carried it in is not who gave it, however they write their name.
    assert.equal(await begin(given(" @Ann ")), "capturer_as_source");
    for (const address of [
      "not an address",
      "https://ann:secret@example.gov/a",
      "https://web.archive.org/web/2020/https://ann:secret@example.gov/a",
      "https://example.gov/?to=https%3A%2F%2Fann%3Asecret%40example.gov%2F",
    ])
      assert.equal(await begin(given("a clerk", { address })), "observation_malformed", address);
    assert.equal(await begin(inPerson({ madeAt: at(w.clock.now() + 1000) })), "observation_malformed");
    assert.equal(await begin(inPerson({ madeAt: "yesterday" })), "observation_malformed");
    assert.equal(await begin({ letter: "A" as never }), "letter_malformed");
    assert.equal(await begin({ purpose: { question: null, project: DUES } }, "bo"), "purpose_unknown");
    assert.equal(await begin({ bytes: 501 * MiB }), "over_limit_archive");
    assert.equal(await begin({ limitedTo: [DUES] }, "bo"), "restriction_unseen");
    assert.equal(await begin({ limitedTo: [] }), "restriction_malformed");
    const published = given("a clerk", { address: "https://records.example.gov/a" });
    assert.equal(await begin({ ...published, limitedTo: [TIPS] }), "public_not_limited");
    assert.deepEqual([rows(w, UPLOAD), rows(w, SPOOL)], [0, 0]);

    // Where it came from is kept as it was said.
    const cases = [
      [given("a clerk", { address: "http://Records.example.gov/a?b#c" }), "http://Records.example.gov/a?b#c", "given"],
      [given("a clerk", { custody: "in a sealed envelope" }), null, "given"],
      [inPerson({}), null, "in_person"],
    ] as const;
    for (const [over, address, came] of cases) {
      const { document } = await bring(w, `brought ${came} ${address}`, over);
      const [arrival] = arrivalRows(stateOf(w), document);
      assert.partialDeepStrictEqual(arrival, { came, address, receipt_at: arrival?.at ?? "" });
    }
  },

  "a copy from a member's own browser spends its ticket as the upload begins, and says what it came by": async (
    storage,
    env,
  ) => {
    const w = world(storage, env);
    const address = "http://records.example.gov/minutes" as PublicAddress;
    const { ticket } = await w.done("ann", beginOwnBrowserFetch, { address, costsShown: OWN_BROWSER_COSTS });
    const bytes = bytesOf("a page as the browser had it");
    const copy = { copy: "as_sent", takenAt: at(w.clock.now()), left: [] } as const;
    const own = { came: "own_browser", ticket, means: "saved_file", signedInAs: null, copy } as const;
    const begin = (who: Who, over: Partial<FileStated> = {}) =>
      w.refused(who, beginUpload, stated(bytes, { arrival: own, ...over }));
    assert.equal(await begin("bo"), "hand_over_absent");
    assert.equal(await begin("ann", { limitedTo: [TIPS] }), "public_not_limited");
    // What the browser stated is refused where it is in no word there is, or could not be so.
    const shown = { ...copy, copy: "as_shown" } as const;
    for (const untrue of [
      { ...copy, copy: "as_printed" },
      { ...shown, left: [{ what: "adverts", count: 1 }] },
      { ...shown, left: [{ what: "scripts", count: 0.5 }] },
      { ...shown, takenAt: "yesterday" },
    ])
      assert.equal(await begin("ann", { arrival: { ...own, copy: untrue } as never }), "observation_malformed");
    // None of those spent it, nor began anything.
    assert.deepEqual([rows(w, UPLOAD), rows(w, SPOOL)], [0, 0]);
    const upload = await put(w, "ann", bytes, { arrival: own });
    assert.equal(await begin("ann"), "hand_over_absent");
    assert.deepEqual(w.keeps(CAPTURE_PACKAGE, ticket), []);
    // The upload outlasts the ticket.
    w.clock.advance(3 * DAY);
    const { grade } = await w.done("ann", finishUpload, { upload });
    assert.partialDeepStrictEqual(grade, { letter: "C", rests: "member", unprotected: true, lowered: false });
    // One whose address no receipt could state is refused before its bytes are sent, and spends nothing.
    const within = "https://records.example.gov/go?u=https://user:pw@other.example.org/x" as PublicAddress;
    const other = await w.done("ann", beginOwnBrowserFetch, { address: within, costsShown: OWN_BROWSER_COSTS });
    const arrival = { ...own, ticket: other.ticket };
    for (let time = 0; time < 2; time += 1) assert.equal(await begin("ann", { arrival }), "observation_malformed");
    assert.equal(rows(w, UPLOAD), 0);
  },

  "what changed while the bytes came is judged again as they are filed": async (storage, env) => {
    const w = world(storage, env);
    const letter = bytesOf("a letter in confidence");
    const limited = { limitedTo: [TIPS] };
    const first = await w.done("bo", finishUpload, { upload: await put(w, "bo", letter, limited) });
    assert.deepEqual(limitsOf(stateOf(w), first.document), [TIPS]);

    // Bo leaves the project: the same bytes would be a sighting of what Bo may see no more, and are not answered so.
    const again = await put(w, "bo", letter, limited);
    const purposed = await put(w, "bo", bytesOf("another"), { purpose: { question: null, project: TIPS } });
    w.here.projects.get(TIPS)?.joined.delete("bo");
    assert.equal(await w.refused("bo", finishUpload, { upload: again }), "restriction_unseen");
    assert.equal(await w.refused("bo", finishUpload, { upload: purposed }), "purpose_unknown");
    // The upload waits; and once Bo is back it is filed.
    w.here.projects.get(TIPS)?.joined.add("bo");
    const back = await w.done("bo", finishUpload, { upload: again });
    assert.partialDeepStrictEqual(back, { outcome: "already_held", document: first.document });
    // Whoever may add nothing any more files nothing, and may still drop what they began.
    w.here.members.set("bo", member({ contributes: false }));
    assert.equal(await w.refused("bo", finishUpload, { upload: purposed }), "capability_missing");
    assert.deepEqual(await w.done("bo", abandonUpload, { upload: purposed }), { dropped: true });

    // What the team holds openly by then is limited for nobody, and who gave it is written nowhere.
    const secret = bytesOf("a report");
    const from = { came: "given", from: "Q. Source", where: null } as const;
    const kept = await put(w, "ann", secret, { ...limited, arrival: from });
    const open = await w.done("cy", finishUpload, { upload: await put(w, "cy", secret) });
    const refused = await w.ask("ann", finishUpload, { upload: kept });
    assert.partialDeepStrictEqual(refused, { ok: false, code: "held_openly", items: [open.document] });
    assert.equal(arrivalRows(stateOf(w), open.document).length, 1);
    await w.done("ann", abandonUpload, { upload: kept });
    assert.deepEqual(await left(w), [0, 0, 2]);
    assert.deepEqual(w.keeps(CAPTURE_PACKAGE, "Q. Source"), []);
  },

  "what an open page holds as a part is limited for nobody, and what a limited one holds may be": async (
    storage,
    env,
  ) => {
    const w = world(storage, env);
    const state = stateOf(w);
    const image = bytesOf("an image of the page's");
    const holds = (document: Id<"INFO">) =>
      state.transact(null, (tx) =>
        accept(
          insert(tx, PART, {
            document,
            seq: 0,
            address: "https://records.example.gov/a.png",
            kind: "image",
            capture: sha256(image),
            bytes: image.length,
            reused: false,
            unprotected: false,
            signed_in: false,
          }),
        ),
      );
    const secret = await bring(w, "a page in confidence", { limitedTo: [TIPS] });
    holds(secret.document);
    const upload = await put(w, "ann", image, { limitedTo: [TIPS] });
    const waiting = waitingFiles(capturingOf(w));
    value(await waiting.put(sha256(image), image));
    const open = await bring(w, "an open page");
    holds(open.document);
    const named = { ok: false, code: "held_openly", items: [open.document] };
    assert.partialDeepStrictEqual(await w.ask("ann", finishUpload, { upload }), named);
    const ctx = await w.as("ann");
    const pulled = { ...stated(image), capture: sha256(image), receipt: "K-1", note: null, limitedTo: [TIPS] };
    const pull = () => state.transact(ctx, (tx) => admitPulled(capturingOf(w), tx, ctx, pulled));
    assert.partialDeepStrictEqual(pull(), named);
    // Without the open page's part, the limited page's stands in nobody's way.
    await w.purge(open.document);
    assert.partialDeepStrictEqual(await w.ask("ann", finishUpload, { upload }), { ok: true });
  },

  "an upload that is over its kind's limit, not its digest's, or forgotten is dropped with its parts": async (
    storage,
    env,
  ) => {
    const w = world(storage, env);
    const over = async (size: number) => {
      const { upload } = await w.done("ann", beginUpload, { ...stated(bytesOf("any")), bytes: size });
      const bytes = large(UPLOAD_PART_BYTES, "%PDF-1.7\n");
      return { upload, code: await w.refused("ann", putUploadPart, { upload, index: 0, bytes }) };
    };
    // The first part shows it, before the rest is sent.
    const pdf = await over(101 * MiB);
    assert.equal(pdf.code, "over_limit_pdf");
    const within = await over(99 * MiB);
    assert.equal(within.code, "accepted");
    assert.deepEqual(
      (await w.done("ann", openUploads, {})).map((one) => one.upload),
      [within.upload],
    );
    await w.done("ann", abandonUpload, { upload: within.upload });
    assert.deepEqual(await left(w), [0, 0, 0]);

    const { upload } = await w.done("ann", beginUpload, { ...stated(bytesOf("one text")), sha256: sha256("another") });
    await w.done("ann", putUploadPart, { upload, index: 0, bytes: bytesOf("one text") });
    assert.equal(await w.refused("ann", finishUpload, { upload }), "digest_mismatch");
    assert.equal(await w.refused("ann", finishUpload, { upload }), "upload_unknown");
    assert.deepEqual(await left(w), [0, 0, 0]);

    // Seven days after its last part it is gone, and not before.
    const slow = await w.done("ann", beginUpload, stated(large(UPLOAD_PART_BYTES + 1)));
    await w.pass(6 * DAY);
    await w.done("ann", putUploadPart, { upload: slow.upload, index: 0, bytes: large(UPLOAD_PART_BYTES) });
    await w.pass(6 * DAY);
    assert.equal((await w.done("ann", openUploads, {})).length, 1);
    await w.pass(2 * DAY);
    assert.deepEqual(await w.done("ann", openUploads, {}), []);
    assert.deepEqual(await left(w), [0, 0, 0]);
  },

  "one upload finished twice at once, or given up meanwhile, is filed once or not at all": async (storage, env) => {
    const w = world(storage, env);
    const upload = await put(w, "ann", bytesOf("the minutes"));
    const both = await Promise.all([0, 1].map(() => w.refused("ann", finishUpload, { upload })));
    assert.deepEqual(both.sort(), ["accepted", "upload_unknown"]);
    const other = await put(w, "ann", bytesOf("other minutes"));
    const [filed, dropped] = await Promise.all([
      w.refused("ann", finishUpload, { upload: other }),
      w.refused("ann", abandonUpload, { upload: other }),
    ]);
    assert.deepEqual([filed, dropped].sort(), ["accepted", "upload_unknown"]);
    assert.deepEqual(await left(w), [0, 0, filed === "accepted" ? 2 : 1]);
  },

  "a source that can't be captured is cited, at grade C, with why": async (storage, env) => {
    const w = world(storage, env);
    const cite = (source: { address: string } | { words: string }, over: { why?: string; purpose?: object } = {}) =>
      ({ source, why: "only shown in the reading room", weighing: WEIGHED, purpose: NONE, ...over }) as never;
    const { document, grade } = await w.done("ann", recordUncaptured, cite({ words: "the ledger of 1911" }));
    assert.partialDeepStrictEqual(grade, { letter: "C", rests: "cited_only", owed: [], coAttested: false });
    assert.partialDeepStrictEqual(docRow(stateOf(w), document), {
      capture: null,
      uncaptured: "only shown in the reading room",
      cited_words: "the ledger of 1911",
    });
    assert.partialDeepStrictEqual(digestsOf(capturingOf(w), await w.as("ann"), document), { code: "nothing_captured" });
    const address = "https://records.example.gov/closed";
    const closed = await w.done("ann", recordUncaptured, cite({ address }));
    assert.equal(arrivalRows(stateOf(w), closed.document)[0]?.address, address);
    const refused = (given: never, who: Who = "ann") => w.refused(who, recordUncaptured, given);
    assert.equal(await refused(cite({ address: "https://localhost/a" })), "address_not_public");
    assert.equal(await refused(cite({ words: " " })), "words_malformed");
    assert.equal(await refused(cite({ address }, { why: "" })), "words_malformed");
    const purpose = { question: null, project: DUES };
    assert.equal(await refused(cite({ address }, { purpose }), "bo"), "purpose_unknown");
    assert.equal(await refused(cite({ address }), { unsigned: "ann" }), "not_a_session");
  },

  "what waits is no capture until a member pulls it, in the transaction of the package that keeps it": async (
    storage,
    env,
  ) => {
    const w = world(storage, env);
    const state = stateOf(w);
    const waiting = waitingFiles(capturingOf(w));
    const bytes = bytesOf("what a stranger left");
    const capture = sha256(bytes);
    await w.ready();
    assert.partialDeepStrictEqual(await waiting.put(sha256("other"), bytes), { code: "digest_mismatch" });
    value(await waiting.put(capture, bytes));
    value(await waiting.put(capture, bytes));
    // A purge leaves the inbox, and so what waits for it, past the day in which files that nothing names are removed.
    await w.purge(null);
    await w.pass(3 * DAY);
    const pulled: Pulled = {
      capture,
      bytes: bytes.length,
      name: "left.txt",
      mediaType: null,
      receipt: "K-1234",
      note: "please look into this",
      evidence: "document",
      letter: "C",
      weighing: WEIGHED,
      purpose: NONE,
      limitedTo: null,
    };
    const pull = async (who: Who, over: Partial<Pulled> = {}) => {
      const ctx = await w.as(who);
      return state.transact(ctx, (tx) => admitPulled(capturingOf(w), tx, ctx, { ...pulled, ...over }));
    };
    const code = async (over: Partial<Pulled>, who: Who = "ann") => {
      const answer = await pull(who, over);
      return answer.ok ? "accepted" : answer.code;
    };
    assert.equal(await code({}, SCHEDULER), "not_a_session");
    assert.equal(await code({ capture: sha256("other") }), "file_not_waiting");
    assert.equal(await code({ bytes: 3 }), "file_not_waiting");
    assert.equal(await code({ note: " " }), "words_malformed");
    assert.equal(await code({ receipt: "" }), "observation_malformed");
    assert.equal(await code({ letter: "A" as never }), "letter_malformed");
    assert.equal(await code({ limitedTo: [DUES] }, "bo"), "restriction_unseen");

    const limited = value(await pull("bo", { limitedTo: [TIPS] }));
    assert.deepEqual(limitsOf(state, limited.document), [TIPS]);
    // The team's own copy of the same bytes is another document, and tells nothing of that one.
    w.clock.advance(1);
    const open = value(await pull("ann"));
    assert.partialDeepStrictEqual(open, { outcome: "captured", grade: { letter: "C", rests: "member", by: "ann" } });
    assert.partialDeepStrictEqual(await pull("bo", { limitedTo: [TIPS] }), {
      code: "held_openly",
      items: [open.document],
    });
    // The note is kept with every arrival, a second sighting's too.
    w.clock.advance(1);
    value(await pull("cy", { note: "the second time" }));
    assert.deepEqual(
      arrivalRows(state, open.document).map((one) => one.note),
      ["please look into this", "the second time"],
    );
    const [receipt] = receiptsOf(state.given.provenance, await w.as("cy"), capture);
    assert.partialDeepStrictEqual(receipt, {
      route: "doorbell",
      source: { source: "unnamed_sender", receipt: "K-1234" },
    });

    // One that a member was putting in too, whose parts a purge takes, waits whole by itself.
    const both = large(UPLOAD_PART_BYTES + 10);
    await w.done("ann", finishUpload, { upload: await put(w, "ann", both) });
    value(await waiting.put(sha256(both), both));
    await w.purge(null);
    await w.settle();
    const last = value(await rawFiles(capturingOf(w)).read(sha256(both), UPLOAD_PART_BYTES, 10));
    assert.deepEqual(last, both.slice(UPLOAD_PART_BYTES));
    value(await waiting.drop(sha256(both)));
    value(await waiting.put(capture, bytes));
    w.clock.advance(1);
    value(await pull("ann"));

    // Dropped, what the record took in stays, and what it didn't goes.
    value(await waiting.put(sha256("never pulled"), bytesOf("never pulled")));
    value(await waiting.drop(sha256("never pulled")));
    value(await waiting.drop(capture));
    await w.settle();
    assert.equal(rows(w, FILE), 1);
    assert.equal(await code({}), "file_not_waiting");
  },

  "another team's file is analysis at the letter its edition states, for the member whose import it is": async (
    storage,
    env,
  ) => {
    const w = world(storage, env);
    const state = stateOf(w);
    w.here.members.set("eve", LEFT);
    const observed = (over: Partial<ImportedEdition> = {}): ImportedEdition => ({
      route: "imported",
      locator: { locator: "address", address: "https://port.example.org/case/1/minutes.txt" },
      fetch: null,
      publisher: "Port Watch",
      publisherShown: true,
      edition: sha256("the edition"),
      ...over,
    });
    const admit = async (
      who: Who,
      file: AsyncIterable<Uint8Array>,
      more: { whose?: string; over?: Partial<ImportedEdition>; letter?: "A" | null } = {},
    ) => {
      const { whose, over, letter = "A" } = more;
      const ctx = await w.as(who);
      const by = whose === undefined ? [] : [actor(whose)];
      return admitImported(capturingOf(w), ctx, observed(over), file, "a.txt", null, letter, ...by);
    };
    const minutes = stream(bytesOf("the "), bytesOf("minutes"));
    const first = value(await admit(SCHEDULER, minutes.file, { whose: "bo" }));
    assert.partialDeepStrictEqual(first, {
      outcome: "captured",
      capture: sha256("the minutes"),
      grade: { letter: "B", rests: "imported", by: null },
    });
    assert.partialDeepStrictEqual(docRow(state, first.document), { received_by: "bo" });
    const none = value(await admit("ann", stream(bytesOf("a second")).file, { letter: null }));
    assert.equal(none.grade.letter, "C");
    // One had over a connection that anyone on the way could change is worth no more, whatever its edition says.
    const fetch = {
      retrievedFrom: "http://port.example.org/a",
      onBehalfOf: ann,
      directedBy: { directed: "none" },
      signedInAs: null,
    } as const;
    const open = value(await admit("ann", stream(bytesOf("a third")).file, { over: { fetch } }));
    assert.partialDeepStrictEqual(open.grade, { letter: "C", unprotected: true });

    // Whatever is refused, or is a defect, lets its source go.
    const assistant = { ai: "ann", over: { kind: "record" } } as never;
    const refusals = [
      [assistant, {}, "assistant_capture"],
      [{ unsigned: "ann" }, {}, "not_a_session"],
      [SCHEDULER, { whose: "eve" }, "member_gone"],
    ] as const;
    for (const [who, more, code] of refusals) {
      const { was, file } = stream(bytesOf("x"));
      assert.partialDeepStrictEqual(await admit(who, file, more), { ok: false, code });
      assert.equal(was.closed, true, code);
    }
    for (const [who, more] of [
      [SCHEDULER, {}],
      ["ann", { whose: "bo" }],
    ] as const) {
      const { was, file } = stream(bytesOf("x"));
      await assert.rejects(admit(who, file, more), TypeError);
      assert.equal(was.closed, true);
    }
    const blank = await admit("ann", stream(bytesOf("y")).file, { over: { publisher: " " } });
    assert.partialDeepStrictEqual(blank, { code: "observation_malformed" });
    // A member who leaves while it arrives brings nothing in.
    const leaving = (async function* () {
      yield bytesOf("half");
      w.here.members.set("bo", LEFT);
      yield bytesOf(" and half");
    })();
    assert.partialDeepStrictEqual(await admit(SCHEDULER, leaving, { whose: "bo" }), { code: "member_gone" });
    await w.settle();
    assert.equal(rows(w, FILE), 3);
  },

  "an imported file over its kind's limit is let go, saying how much had come": async (storage, env) => {
    const w = world(storage, env);
    const chunk = large(MiB, "%PDF-1.7\n");
    const { file } = stream(...Array.from({ length: 101 }, () => chunk));
    const observed: ImportedEdition = {
      route: "imported",
      locator: { locator: "address", address: "https://port.example.org/a.pdf" },
      fetch: null,
      publisher: "Port Watch",
      publisherShown: false,
      edition: sha256("the edition"),
    };
    const answer = await admitImported(capturingOf(w), await w.as("ann"), observed, file, "a.pdf", null, "B");
    assert.deepEqual(answer, { ok: false, code: "over_limit_pdf", bytes: 101 * MiB });
    assert.deepEqual(await left(w), [0, 0, 0]);
  },

  "a part of a register is the team's, or as limited as the document it was taken from": async (storage, env) => {
    const w = world(storage, env);
    const state = stateOf(w);
    w.here.members.set("eve", LEFT);
    const address = "https://registers.example.gov/lobbyists.csv";
    const observed = (over: Partial<PartOfRegister> = {}): PartOfRegister => ({
      route: "register_part",
      locator: { locator: "address", address },
      fetch: {
        retrievedFrom: address,
        onBehalfOf: ann,
        directedBy: { directed: "act", kind: "sweep", act: "REG-1" },
        signedInAs: null,
      } as never,
      servedBy: "registers.example.gov",
      fromDocument: null,
      file: sha256("the whole register"),
      fileOf: "file",
      inside: null,
      fileAt: at(w.clock.now()),
      dropped: ["street address"],
      ...over,
    });
    const admit = async (who: Who, text: string, over: Partial<PartOfRegister> = {}, whose = "ann") => {
      const { file, was } = stream(bytesOf(text));
      const ctx = await w.as(who);
      const answer = await admitRegisterPart(capturingOf(w), ctx, observed(over), file, "part.csv", actor(whose));
      return { answer, was };
    };
    const open = value((await admit(SCHEDULER, "name\nA. Lobbyist\n")).answer);
    assert.partialDeepStrictEqual(open, { outcome: "captured", grade: { letter: "B", rests: "register_part" } });
    // Nothing answers it at the address of the file it was taken from.
    assert.equal(arrivalRows(state, open.document)[0]?.address, null);

    const source = await bring(w, "name,street\nB. Person,1 Main\n", { limitedTo: [TIPS], letter: "C" });
    const taken = { fetch: null, servedBy: null, fromDocument: source.document };
    const limited = value((await admit(SCHEDULER, "name\nB. Person\n", taken)).answer);
    assert.deepEqual(limitsOf(state, limited.document), [TIPS]);
    assert.partialDeepStrictEqual(limited.grade, { letter: "C", rests: "register_part" });
    const unknown = { ok: false, code: "document_unknown" };
    assert.partialDeepStrictEqual(gradeOf(capturingOf(w), await w.as("cy"), limited.document), unknown);
    // Whoever brings a part of it in, it is Ann's to open, as what it was taken from is.
    // canon:72kdx3 — A member who receives material in confidence may limit the material itself to named projects, and may open it to the team later
    const others = value((await admit("bo", "name\nB. Person\n", taken, "bo")).answer);
    const opening = { documents: [others.document], reason: "It is needed." };
    const [barred] = await w.done("bo", openToTeam, opening);
    assert.partialDeepStrictEqual(barred?.outcome, { ok: false, code: "not_the_receiver" });
    const mine = await w.done("ann", limitedDocuments, { after: null, limit: 20 });
    const held = mine.items.find((one) => one.document === others.document);
    assert.partialDeepStrictEqual(held, { receivedBy: "bo", holder: "ann", mayOpen: true });
    // The same part that the team holds openly is that document, which is told nothing of the limited one.
    const same = value((await admit(SCHEDULER, "name\nA. Lobbyist\n", taken)).answer);
    assert.partialDeepStrictEqual(same, { outcome: "already_held", document: open.document, arrival: null });
    assert.equal(arrivalRows(state, open.document).length, 1);
    assert.deepEqual(arrivalsUntold(capturingOf(w), open.document), [source.document]);

    // One taken from an open document is a published thing that rests on it, and not a file that is limited with it.
    const shared = await bring(w, "name,street\nC. Person,2 Main\n");
    const part = value(
      (await admit(SCHEDULER, "name\nC. Person\n", { ...taken, fromDocument: shared.document })).answer,
    );
    const limiting = { documents: [shared.document], projects: [TIPS], reason: "It was given in confidence." };
    const rests = { ok: false, code: "rests_elsewhere", items: [part.document] };
    assert.partialDeepStrictEqual(await w.ask("ann", limitToProjects, limiting), rests);

    const unseen = await admit("cy", "name\nB. Person\n", taken, "cy");
    assert.partialDeepStrictEqual(unseen, { answer: unknown, was: { closed: true } });
    assert.partialDeepStrictEqual(await admit(SCHEDULER, "x\n", {}, "eve"), { answer: { code: "member_gone" } });
    await assert.rejects(admit({ unsigned: "ann" }, "x\n"), TypeError);
  },

  "a document gives way to its copy in one act with what its caller writes, or both stay as they were": async (
    storage,
    env,
  ) => {
    const w = world(storage, env);
    const state = stateOf(w);
    const TEXT = "name,street\nB. Person,1 Main\n";
    const { document, bytes } = await bring(w, TEXT, { limitedTo: [TIPS], letter: "C" });
    const also: string[] = [];
    const give = async (over: Partial<GivingWay> = {}, who: Who = "ann", text = "name\nB. Person\n") => {
      const { file, was } = stream(bytesOf(text));
      const removed = { class: "home_address", reason: "a street address" } as const;
      const given = { document, ground: { ground: "confidential" }, reason: "it held an address", removed, ...over };
      const answer = giveWayToCopy(capturingOf(w), await w.as(who), given as GivingWay, file, (_tx, copy) => {
        also.push(copy);
        if (over.reason === "fails") throw new Error("the caller's own write failed");
      });
      return { answer, was };
    };
    const code = async (...given: Parameters<typeof give>) => {
      const answer = await (await give(...given)).answer;
      return answer.ok ? "accepted" : answer.code;
    };
    const asked = await give({}, "cy");
    assert.partialDeepStrictEqual(await asked.answer, { code: "document_unknown" });
    assert.equal(asked.was.closed, true);
    assert.equal(await code({ ground: { ground: "court_order", order: " " } }), "ground_incomplete");
    await assert.rejects((await give({}, SCHEDULER)).answer, TypeError);
    await assert.rejects((await give({}, "ann", TEXT)).answer, TypeError);
    w.here.hold = document;
    assert.equal(await code(), "hold_in_place");
    w.here.hold = null;
    assert.equal(await code(), "hold_unknown");
    w.here.hold = false;
    // What the caller writes beside it fails: neither has changed.
    await assert.rejects((await give({ reason: "fails" })).answer, /own write failed/);
    assert.notEqual(docRow(state, document), null);
    assert.deepEqual(await left(w), [0, 0, 1]);

    also.length = 0;
    w.here.hold = document;
    const { answer } = await give({ ground: { ground: "unlawful_to_hold" } });
    const { copy, underHold } = value(await answer);
    assert.deepEqual([also, underHold], [[copy], true]);
    assert.equal(docRow(state, document), null);
    // The copy is as limited as what it was made of, and at the letter that had.
    assert.deepEqual(limitsOf(state, copy), [TIPS]);
    const grade = value(gradeOf(capturingOf(w), await w.as("bo"), copy));
    assert.partialDeepStrictEqual(grade, { letter: "C", rests: "original" });
    assert.deepEqual(await left(w), [0, 0, 1]);
    assert.deepEqual(w.keeps(CAPTURE_PACKAGE, "1 Main"), []);
    assert.deepEqual(w.keeps(CAPTURE_PACKAGE, sha256(bytes)), []);

    // Where the team holds the copy's bytes openly the copy is that document, and that they came of this one too is kept.
    const open = await bring(w, "name\nC. Person\n");
    const limited = await bring(w, "name,street\nC. Person,2 Main\n", { limitedTo: [TIPS] });
    w.here.hold = false;
    const gave = await give({ document: limited.document }, "ann", "name\nC. Person\n");
    assert.equal(value(await gave.answer).copy, open.document);
    assert.deepEqual(arrivalsUntold(capturingOf(w), open.document), [limited.document]);
  },
});
