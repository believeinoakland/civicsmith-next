// How archives are opened, and their files cut, filed and told of. They are brought in through the package's own filing
// act, which every route calls.
import assert from "node:assert/strict";
import {
  cutPacked,
  listPacked,
  type PackedArchive,
  type PackedFormat,
  type PackedMember,
  type PackedRow,
} from "@civicsmith/found-formats-container";
import { type Instant, sha256 } from "@civicsmith/kernel-grammar";
import { receiptsOf } from "@civicsmith/kernel-provenance";
import { fileKey, parseStoreName, purge, sql } from "@civicsmith/kernel-store";
import { type CasesEnv, casesObject } from "@civicsmith/workers-test/cases";
import { actor, bytesOf, MINUTE, SCHEDULER, TIPS, value, type Who, type World } from "@civicsmith/world";
import {
  type ArchiveEntry,
  archiveEntries,
  arrivalNamed,
  arrivalsOf,
  arrivalsUntold,
  CAPTURE_PACKAGE,
  expungeDocument,
  gradeOf,
  heldCaptures,
  holdersOf,
  type InformationId,
  type LargeArchives,
} from "../../contract.ts";
import { entriesHolding, filesLeft, filesLyingIn, filesMissing, nextArchive } from "../../src/archives.ts";
import { type Filed, type Filing, file } from "../../src/filing.ts";
import { keepStream, kindOf } from "../../src/keep.ts";
import { update } from "../../src/rows.ts";
import { arrivalRows, docRow, limitsOf } from "../../src/sight.ts";
import { DOCUMENT, ENTRY } from "../../src/tables.ts";
import { workArchives } from "../../src/unpack.ts";
import { gzip, tar, zip, zstdOfWideWindow } from "./packed.ts";
import { capturingOf, stateOf, world } from "./world.ts";

/** Files bytes given by a clerk, at letter B, and leaves what they begin to the alarm. */
async function bring(
  w: World,
  who: Who,
  given: string | Uint8Array,
  name: string | null,
  over: Partial<Filing> = {},
): Promise<Filed> {
  const state = stateOf(w);
  const ctx = await w.as(who);
  const bytes = typeof given === "string" ? bytesOf(given) : given;
  const kept = value(await keepStream(state, "a-test", new Response(bytes).body as never, 500_000_000));
  const kind = value(await kindOf(state, kept, null, name));
  w.clock.advance(1);
  const filing: Filing = {
    kept,
    kind,
    name,
    mediaType: null,
    by: ctx.caller,
    receivedBy: ctx.caller,
    limitedTo: null,
    observed: {
      route: "upload",
      locator: { locator: "in_hand", custody: "a clerk" },
      source: { source: "stated", giver: "a clerk" },
    },
    evidence: null,
    letter: { letter: "B", by: ctx.caller },
    fetched: null,
    weighing: null,
    askedFor: [],
    asked: null,
    ownAct: true,
    archiveSave: "declined",
    place: null,
    ...over,
  };
  return value(state.transact(ctx, (tx) => file(state, tx, ctx, filing)));
}
const MiB = 1_048_576;
const open = (w: World, who: Who, document: string) =>
  w.done(who, archiveEntries, { document, state: null, after: null, limit: 100 });
/** What each entry says of itself: its state, and the document, the reason or the kind that goes with that. */
const said = ({ state }: ArchiveEntry): unknown =>
  state.entry === "not_filed" ? [state.why, state.limit] : state.entry === "no_file" ? state.what : state.entry;
const heldAs = (entry: ArchiveEntry | undefined): InformationId => {
  const { state } = entry ?? assert.fail("there is no such entry");
  return (state.entry === "filed" || state.entry === "already_held" ? state.document : null) ?? assert.fail("not held");
};

/** The world over a bucket that calls back before it is given a file. */
function overBucket(storage: DurableObjectState, env: CasesEnv) {
  const on: { put: () => Promise<void> } = { put: async () => {} };
  const FILES = new Proxy(env.FILES, {
    get(held, name) {
      const usual = Reflect.get(held, name) as unknown;
      if (typeof usual !== "function") return usual;
      return async (...args: readonly unknown[]) => {
        if (name === "put") await on.put();
        return Reflect.apply(usual, held, args) as unknown;
      };
    },
  });
  return { w: world(storage, { ...env, FILES }), on };
}

const BY = { build: "1", image: null } as const;
type Stored = Parameters<LargeArchives["worker"]["list"]>[0];
/** The archive worker over the team's bucket, as its contract states it: what reads the archives here, with more memory.
 *  `asked` is all it was given to name an archive by. `busy` is how often it says so first, and `on.member` may meddle
 *  with a file it cuts. */
function largeOver(w: World, env: CasesEnv, busy = 0) {
  const asked: Stored[] = [];
  const cuts: number[][] = [];
  const on: { member: (one: PackedMember) => PackedMember } = { member: (one) => one };
  const roomy = { windowBytes: 1024 * MiB };
  let left = busy;
  const reached = async (archive: Stored) => {
    asked.push(archive);
    if (left > 0) {
      left -= 1;
      return { ok: false, code: "reader-busy", ...BY } as const;
    }
    const held = await env.FILES.get(archive.key ?? assert.fail("it is held whole"));
    if (held === null) return { ok: false, code: "file-not-found", ...BY } as const;
    const bytes = new Uint8Array(await held.arrayBuffer());
    if (sha256(bytes) !== archive.digest) return { ok: false, code: "digest-mismatch", ...BY } as const;
    return bytes;
  };
  const worker: LargeArchives["worker"] = {
    async list(archive, format: PackedFormat) {
      const bytes = await reached(archive);
      if (!(bytes instanceof Uint8Array)) return bytes;
      const listing = await listPacked(bytes, format, roomy);
      return listing.ok ? { ok: true, listing, ...BY } : assert.fail(listing.code);
    },
    async cut(archive, of: PackedArchive, rows: readonly PackedRow[]) {
      const bytes = await reached(archive);
      if (!(bytes instanceof Uint8Array)) return bytes;
      cuts.push(rows.map((row) => row.index));
      const members = (async function* () {
        for await (const one of cutPacked(bytes, of, rows, roomy)) yield on.member(one);
      })();
      return { ok: true, members, ...BY };
    },
  };
  const large: LargeArchives = { worker, keyOf: (capture) => fileKey(w.filesName, "captured", capture) };
  return { asked, cuts, on, install: () => void Object.assign(stateOf(w).given, { largeArchives: large }) };
}
/** A TAR that no reader opens in the memory there is here. */
const roomyTar = () =>
  zstdOfWideWindow(
    tar(
      { name: "1.txt", file: "the first letter" },
      { name: "2.txt", file: "the second letter" },
      { name: "3.txt", file: "the third letter" },
      { name: "empty.img", file: new Uint8Array(33 * MiB) },
    ),
  );

export const Cases = casesObject({
  "each entry of an archive is a document of its own, or says why it is none": async (storage, env) => {
    const w = world(storage, env);
    const state = stateOf(w);
    // Held where not everyone sees it: the archive's own file of the same bytes is told as though it were new.
    const secret = await bring(w, "ann", "the budget", "budget.txt", { limitedTo: [TIPS] });
    const held = await bring(w, "bo", "the agenda", "agenda.txt");
    const packed = zip(
      { name: "2024/" },
      { name: "2024/budget.txt", file: "the budget" },
      { name: "copy.txt", file: "the budget" },
      { name: "agenda.txt", file: "the agenda" },
      { name: "locked.txt", file: "sealed", flags: 1 },
      { name: "torn.txt", file: "torn", crc: 1 },
      { name: "latest", file: "2024/budget.txt", link: true },
      { name: Uint8Array.of(0xe9, 0x74, 0xe9), file: "summer" },
      { name: "empty.txt" },
    );
    const { document, capture } = await bring(w, "ann", packed, "papers.zip");
    assert.partialDeepStrictEqual(await open(w, "bo", document), {
      waits: { why: "not_opened" },
      refused: null,
      entries: { items: [], next: null },
    });
    assert.equal(filesLeft(state, document), 1);
    await w.settle();

    const { counts, waits, refused, entries } = await open(w, "cy", document);
    assert.deepEqual([waits, refused], [null, null]);
    assert.deepEqual(counts, { filed: 3, already_held: 2, not_filed: 2, no_file: 2, waiting: 0 });
    assert.deepEqual(
      entries.items.map((one) => [one.name, said(one)]),
      [
        ["2024/", "folder"],
        ["2024/budget.txt", "filed"],
        ["copy.txt", "already_held"],
        ["agenda.txt", "already_held"],
        ["locked.txt", ["member-encrypted", null]],
        ["torn.txt", ["member-corrupt", null]],
        ["latest", "link"],
        ["été", "filed"],
        ["empty.txt", "filed"],
      ],
    );
    const budget = heldAs(entries.items[1]);
    assert.notEqual(budget, secret.document);
    assert.equal(heldAs(entries.items[2]), budget);
    assert.equal(heldAs(entries.items[3]), held.document);
    assert.deepEqual([filesLeft(state, document), filesMissing(state, document)], [0, 2]);

    // Each has the archive's letter and its way here, under the file's own name.
    const cy = await w.as("cy");
    assert.partialDeepStrictEqual(value(gradeOf(capturingOf(w), cy, budget)), {
      letter: "B",
      rests: "container",
      by: "ann",
    });
    const row = docRow(state, budget) ?? assert.fail("the file is not held");
    assert.partialDeepStrictEqual(row, { name: "budget.txt", received_by: "ann", holder: "ann" });
    const receipts = receiptsOf(state.given.provenance, cy, row.capture as never);
    assert.deepEqual(
      receipts.map((one) => [one.document, one.route]),
      [[budget, "unpacked"]],
    );
    assert.deepEqual(entriesHolding(state, row.capture as never), [document]);

    // A list of one state goes on from where it ended, and no other list takes its position.
    const filed = { document, state: "filed", limit: 1 } as const;
    const first = (await w.done("cy", archiveEntries, { ...filed, after: null })).entries;
    const second = (await w.done("cy", archiveEntries, { ...filed, after: first.next })).entries;
    assert.deepEqual([first.items[0]?.index, second.items[0]?.index], [1, 7]);
    const elsewhere = { ...filed, state: null, after: first.next };
    assert.equal(await w.refused("cy", archiveEntries, elsewhere), "position_malformed");
    const whole = { document: held.document, state: null, after: null, limit: 1 };
    assert.equal(await w.refused("cy", archiveEntries, whole), "not_an_archive");
    const unseen = await bring(w, "ann", zip({ name: "tip.txt", file: "a tip" }), "tip.zip", { limitedTo: [TIPS] });
    const asked = { ...whole, document: unseen.document };
    assert.equal(await w.refused("cy", archiveEntries, asked), "document_unknown");

    // A file held no more stays in the list and the counts, and is not cut again.
    await w.purge(budget);
    await w.settle();
    const after = await open(w, "cy", document);
    assert.deepEqual(after.counts, counts);
    assert.deepEqual(after.entries.items[1]?.state, { entry: "filed", document: null });
    assert.deepEqual(arrivalRows(state, held.document).length, 2);
    assert.equal(docRow(state, document)?.capture, capture);
  },

  "archives lie in archives as deep as is opened, and one refused for that is opened as it comes by itself": async (
    storage,
    env,
  ) => {
    const w = world(storage, env);
    const state = stateOf(w);
    const deepest = zip({ name: "d.txt", file: "at the bottom" });
    const third = await gzip(tar({ name: "c.txt", file: "in the third" }, { name: "d.zip", file: deepest }));
    const second = zip({ name: "c.tgz", file: third }, { name: "b.txt", file: "in the second" });
    const top = await bring(w, "ann", zip({ name: "b.zip", file: second }), "a.zip");
    await w.settle();
    const inside = async (document: string, name: string) => {
      const { items } = (await open(w, "bo", document)).entries;
      return heldAs(items.find((one) => one.name === name));
    };
    const b = await inside(top.document, "b.zip");
    const c = await inside(b, "c.tgz");
    const d = await inside(c, "d.zip");
    assert.partialDeepStrictEqual(await open(w, "bo", d), {
      refused: { why: "container_too_deep", limit: null },
      waits: null,
      entries: { items: [] },
    });
    assert.deepEqual(filesLyingIn(state, top.document, false), [b]);
    const all = [b, c, d, await inside(b, "b.txt"), await inside(c, "c.txt")];
    assert.deepEqual(new Set(filesLyingIn(state, top.document, true)), new Set(all));
    assert.deepEqual([filesLeft(state, top.document), filesMissing(state, top.document)], [0, 1]);
    assert.deepEqual(new Set(entriesHolding(state, docRow(state, d)?.capture as never)), new Set([c, b, top.document]));

    // The third comes by itself: what lay too deep in it does so no more.
    const again = await bring(w, "bo", third, "c.tgz");
    assert.equal(again.document, c);
    await w.settle();
    assert.equal((await open(w, "bo", d)).counts.filed, 1);
    assert.equal(filesMissing(state, top.document), 0);
  },

  "a compressed file is an archive of one, and a damaged or crowded archive is refused whole": async (storage, env) => {
    const w = world(storage, env);
    const table = await bring(w, "ann", await gzip("a,b\n1,2\n"), "spending.csv.gz");
    const nameless = await bring(w, "ann", await gzip("no name at all"), null);
    const torn = await bring(w, "ann", (await gzip("cut short")).slice(0, -4), "torn.gz");
    const noEnd = await bring(w, "ann", zip({ name: "x.txt", file: "x" }).slice(0, -6), "short.zip");
    // Two of 6,000 entries each are within the limit, and one archive of both is not.
    const folders = (mark: string) => zip(...Array.from({ length: 6000 }, (_, i) => ({ name: `${mark}${i}/` })));
    const crowded = await bring(
      w,
      "ann",
      zip({ name: "1.zip", file: folders("a") }, { name: "2.zip", file: folders("b") }),
      "all.zip",
    );
    await w.settle();
    assert.deepEqual(
      (await open(w, "bo", table.document)).entries.items.map((one) => [one.name, one.bytes, said(one)]),
      [["spending.csv", 8, "filed"]],
    );
    assert.equal((await open(w, "bo", nameless.document)).entries.items[0]?.name, "1");
    for (const one of [torn, noEnd]) {
      const { refused, counts, waits } = await open(w, "bo", one.document);
      assert.deepEqual([refused?.limit, waits, counts.not_filed], [null, null, 0]);
      assert.match(String(refused?.why), /truncated|corrupt|eocd/);
    }
    const inner = await Promise.all(
      (await open(w, "bo", crowded.document)).entries.items.map(async (one) => open(w, "bo", heldAs(one))),
    );
    assert.deepEqual(
      inner.map((one) => [one.counts.no_file, one.refused]),
      [
        [6000, null],
        [0, { why: "over-limit", limit: 10_000 }],
      ],
    );
  },

  "a limited archive's files follow it, and what the team holds openly gets no word of them": async (storage, env) => {
    const { w, on } = overBucket(storage, env);
    const state = stateOf(w);
    const agenda = await bring(w, "bo", "the agenda", "agenda.txt");
    const packed = zip(
      { name: "agenda.txt", file: "the agenda" },
      { name: "1.txt", file: "the first letter" },
      { name: "2.txt", file: "the second letter" },
    );
    const { document } = await bring(w, "ann", packed, "letters.zip", { limitedTo: [TIPS] });
    // It is handed on while its files are being cut.
    let puts = 0;
    on.put = async () => {
      puts += 1;
      if (puts === 2)
        state.transact(null, (tx) => {
          update(tx, DOCUMENT, { document }, { holder: actor("bo") });
          return { ok: true, value: null };
        });
    };
    await w.settle();
    const { entries } = await open(w, "bo", document);
    assert.deepEqual(entries.items.map(said), ["already_held", "filed", "filed"]);
    assert.equal(heldAs(entries.items[0]), agenda.document);
    assert.equal(arrivalRows(state, agenda.document).length, 1);
    // Whoever has to know every way it came is told that there was another.
    assert.deepEqual(arrivalsUntold(capturingOf(w), agenda.document), [document]);
    // So it is listed by itself, and is no file that stands under the archive.
    const asked = { of: null, which: "held", after: null, limit: 9 } as const;
    const listed = (await w.done("bo", heldCaptures, asked)).items;
    assert.deepEqual(
      listed.map((one) => [one.held.document, one.filesHeld]),
      [
        [agenda.document, 0],
        [document, 2],
      ],
    );
    const letters = entries.items.slice(1).map((one) => docRow(state, heldAs(one)));
    assert.deepEqual(
      letters.map((one) => [one?.received_by, one?.holder]),
      [
        ["ann", "ann"],
        ["ann", "bo"],
      ],
    );
    for (const one of letters) assert.deepEqual(limitsOf(state, one?.document as never), [TIPS]);
    assert.equal(gradeOf(capturingOf(w), await w.as("cy"), letters[0]?.document as never).ok, false);
  },

  "an archive removed while a file of it is cut files nothing more, and stops no other": async (storage, env) => {
    const { w, on } = overBucket(storage, env);
    const state = stateOf(w);
    const text = "a letter in confidence";
    const gone = await bring(w, "ann", zip({ name: "1.txt", file: text }), "one.zip", { limitedTo: [TIPS] });
    const other = await bring(w, "bo", zip({ name: "2.txt", file: "another" }), "two.zip");
    on.put = async () => {
      on.put = async () => {};
      // The world's own purge runs what is due, and this is asked in the midst of that.
      const name = value(parseStoreName("oakland-team"));
      value(await purge(w.store, name, { form: "bundle", bundle: gone.document }));
    };
    await w.settle();
    const names = state.rows(sql`SELECT name FROM ${DOCUMENT} UNION SELECT name FROM ${ENTRY}`).map((row) => row.name);
    assert.deepEqual([names.includes("1.txt"), names.includes("2.txt")], [false, true]);
    assert.equal((await open(w, "bo", other.document)).counts.filed, 1);

    // While the store is away the archive waits, and goes on by itself.
    const late = await bring(w, "bo", zip({ name: "3.txt", file: "a third" }), "three.zip");
    on.put = async () => {
      throw new Error("the bucket is away");
    };
    await w.settle();
    assert.equal((await open(w, "bo", late.document)).counts.waiting, 1);
    on.put = async () => {};
    await w.pass(2 * MINUTE);
    assert.equal((await open(w, "bo", late.document)).counts.filed, 1);
  },

  "an inner archive goes on being opened once its outer one is expunged": async (storage, env) => {
    const w = world(storage, env);
    const state = stateOf(w);
    const inner = zip({ name: "x.txt", file: "inside" });
    const packed = zip({ name: "inner.zip", file: inner });
    const outer = await bring(w, "ann", packed, "outer.zip", { limitedTo: [TIPS] });
    const ctx = await w.as(SCHEDULER);
    // The outer one is listed; and then cut, and the inner one listed.
    for (let i = 0; i < 2; i += 1) assert.equal(await workArchives(state, ctx, w.clock.now() + MINUTE), true);
    const [document = assert.fail("the inner archive is not filed")] = filesLyingIn(state, outer.document, false);
    assert.equal(filesLeft(state, document), 1);
    const ground = { ground: "unlawful_to_hold" } as const;
    await w.done("ann", expungeDocument, { document: outer.document, ground, reason: "It was stolen." });
    await w.settle();
    const { counts, entries } = await open(w, "bo", document);
    assert.equal(counts.filed, 1);
    assert.deepEqual(limitsOf(state, heldAs(entries.items[0])), [TIPS]);
    assert.equal(nextArchive(state, state.instant()), null);
  },

  // canon:d5fzkw — Source and disclosure
  // canon:d5kpaf — An expunging leaves a tombstone, never the content
  "a file cut from the team's own redacted archive says so still once every archive it came by is expunged": async (
    storage,
    env,
  ) => {
    const w = world(storage, env);
    const state = stateOf(w);
    const original = await bring(w, "ann", zip({ name: "1.txt", file: "a letter with a home address" }), "sent.zip");
    const covering = (packed: Uint8Array) =>
      bring(w, "ann", packed, null, {
        observed: {
          route: "redacted",
          original: original.capture,
          originalDocument: original.document,
          made: "by_member",
          madeBy: actor("ann"),
          madeAt: new Date(w.clock.now()).toISOString() as Instant,
          removed: [{ class: "personal_data", reason: "a home address" }],
        },
        letter: null,
        opensToTeam: true,
      });
    const shared = zip({ name: "x.txt", file: "a letter sent in two archives" });
    const lone = zip({ name: "y.txt", file: "a letter in the copy alone" });
    const covered = zip(
      { name: "1.txt", file: "a letter" },
      { name: "shared.zip", file: shared },
      { name: "alone.zip", file: lone },
    );
    const copy = await covering(covered);
    await w.settle();
    const [letter, inner, alone] = (await open(w, "ann", copy.document)).entries.items.map(heldAs);
    if (letter === undefined || inner === undefined || alone === undefined) return assert.fail("not all is filed");
    const within = async (archive: InformationId) => heldAs((await open(w, "ann", archive)).entries.items[0]);
    const [whole, x, y] = [await within(original.document), await within(inner), await within(alone)];
    const arrivals = new Map(
      [whole, letter, inner, alone, x, y].map((one) => [one, arrivalRows(state, one)[0]?.arrival]),
    );
    const told = (...documents: readonly InformationId[]) =>
      documents.map((one) => {
        const named = arrivalNamed(capturingOf(w), arrivals.get(one) ?? assert.fail("it has no arrival"));
        return named?.arrived?.fromCopy;
      });
    assert.deepEqual(told(whole, letter, inner, alone, x, y), [false, true, true, true, true, true]);
    assert.equal(arrivalNamed(capturingOf(w), copy.arrival)?.arrived?.fromCopy, null);

    // The copy is sent back, one archive in it turns out to have been sent, and one sent is made as a copy too.
    await bring(w, "bo", covered, "back.zip");
    await bring(w, "bo", zip({ name: "shared.zip", file: shared }), "more.zip");
    const before = zip({ name: "z.txt", file: "a letter sent first" });
    const first = await bring(w, "bo", before, "first.zip");
    assert.equal((await covering(before)).document, first.document);
    await w.settle();
    const z = await within(first.document);
    arrivals.set(z, arrivalRows(state, z)[0]?.arrival);
    const [, again] = arrivalsOf(capturingOf(w), inner);
    assert.equal(again?.fromCopy, false);
    const files = [whole, letter, x, y, z];
    const stands = [false, true, false, true, false];
    assert.deepEqual(told(...files), stands);
    // One that came in confidence too changes no arrival, and is told of at the file, whatever goes between them.
    const confided = await bring(w, "bo", zip({ name: "alone.zip", file: lone }), "kept.zip", { limitedTo: [TIPS] });
    await w.settle();
    const untold = () => arrivalsUntold(capturingOf(w), y);
    assert.deepEqual([told(y), untold()], [[true], [confided.document]]);

    const remove = (document: InformationId) =>
      w.done("ann", expungeDocument, { document, ground: { ground: "confidential" }, reason: "It may not be held." });
    await remove(copy.document);
    assert.deepEqual([told(...files), told(inner, alone)], [stands, [true, true]]);
    for (const one of [inner, alone, first.document, original.document]) await remove(one);
    await w.settle();
    assert.deepEqual([told(...files), told(alone)], [stands, [undefined]]);
    assert.deepEqual(untold(), [confided.document]);
  },

  // canon:25dvvb — Material unlawful to possess is met by discovery and action, never by pre-screening
  "an archive still counts as holding a file whose document was removed, and one inside an archive that was": async (
    storage,
    env,
  ) => {
    const w = world(storage, env);
    const state = stateOf(w);
    const inner = zip({ name: "x.txt", file: "a letter that may not be held" });
    const outer = await bring(w, "cy", zip({ name: "inner.zip", file: inner }), "outer.zip");
    await w.settle();
    const [inside = assert.fail("the inner archive is not filed")] = filesLyingIn(state, outer.document, false);
    const [letter = assert.fail("its file is not filed")] = filesLyingIn(state, inside, false);
    const digest = docRow(state, letter)?.capture ?? assert.fail("it holds nothing");
    const remove = (document: InformationId, ground: "confidential" | "unlawful_to_hold") =>
      w.done("ann", expungeDocument, { document, ground: { ground }, reason: "It may not be held." });
    const holders = () => holdersOf(capturingOf(w), digest).map((one) => one.document);
    await remove(letter, "confidential");
    assert.deepEqual(new Set(holders()), new Set([inside, outer.document]));
    await remove(inside, "unlawful_to_hold");
    assert.deepEqual(holders(), [outer.document]);
    // Whoever finds the bytes elsewhere is told that they are held yet.
    const again = await bring(w, "bo", "a letter that may not be held", "x.txt");
    assert.deepEqual((await remove(again.document, "unlawful_to_hold")).stillHeld, [outer.document]);
    await remove(outer.document, "unlawful_to_hold");
    await w.settle();
    assert.deepEqual([holders(), w.keeps(CAPTURE_PACKAGE, digest)], [[], []]);
  },

  // canon:k2b07q — An archive that needs more memory than the main program has is read in a container, and until then waits and says so
  "an archive that needs more memory waits and says why until the archive worker has cut its last file": async (
    storage,
    env,
  ) => {
    const w = world(storage, env);
    const large = largeOver(w, env, 1);
    const { document, capture } = await bring(w, "ann", roomyTar(), "letters.tar.zst", { limitedTo: [TIPS] });
    await w.settle();
    assert.partialDeepStrictEqual(await open(w, "bo", document), {
      waits: { why: "no_archive_worker" },
      refused: null,
      entries: { items: [] },
    });

    // It is read once there is a worker, with nothing done for it; at first that reads another.
    large.install();
    await w.settle();
    assert.equal((await open(w, "bo", document)).waits?.why, "needs_memory");
    assert.equal(large.cuts.length, 0);
    // What comes of the second file is not what the worker proved.
    large.on.member = (one) =>
      one.row.index !== 1
        ? one
        : {
            ...one,
            chunks: (async function* () {
              for await (const chunk of one.chunks) yield chunk.map((byte) => byte ^ 1);
            })(),
          };
    await w.pass(MINUTE);
    const broken = await open(w, "bo", document);
    assert.deepEqual([broken.waits?.why, broken.counts.filed, broken.counts.waiting], ["needs_memory", 1, 3]);

    large.on.member = (one) => one;
    await w.pass(MINUTE);
    const { waits, counts, entries } = await open(w, "bo", document);
    assert.deepEqual([waits, counts.waiting], [null, 0]);
    assert.deepEqual(entries.items.slice(0, 3).map(said), ["filed", "filed", "filed"]);
    const second = docRow(stateOf(w), heldAs(entries.items[1]));
    assert.equal(second?.capture, sha256(bytesOf("the second letter")));
    assert.deepEqual(limitsOf(stateOf(w), second?.document as never), [TIPS]);
    // All that is left is cut in one pass, and the archive is named by its key and digest alone.
    assert.deepEqual(large.cuts, [
      [0, 1, 2, 3],
      [1, 2, 3],
    ]);
    const named = { key: fileKey(w.filesName, "captured", capture), digest: capture };
    assert.deepEqual(large.asked, Array(4).fill(named));
  },

  // canon:e7qaa1 — What cannot be established about held bytes is undetermined with its reason, never repaired by guess
  "an archive the worker finds damaged is read back here, and is opened once its bytes come again": async (
    storage,
    env,
  ) => {
    const w = world(storage, env);
    const large = largeOver(w, env);
    const bytes = roomyTar();
    const { document, capture } = await bring(w, "ann", bytes, "letters.tar.zst");
    await w.settle();
    await env.FILES.put(fileKey(w.filesName, "captured", capture), bytes.slice(0, -1));
    large.install();
    await w.settle();
    assert.partialDeepStrictEqual(await open(w, "bo", document), { waits: { why: "file_unsound" }, refused: null });
    await w.pass(2 * MINUTE);
    assert.equal(large.asked.length, 1);

    assert.equal((await bring(w, "bo", bytes, "again.tar.zst")).document, document);
    await w.settle();
    const { waits, counts } = await open(w, "bo", document);
    assert.deepEqual([waits, counts.waiting], [null, 0]);
  },
});
