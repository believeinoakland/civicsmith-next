// An archive from its filing to its last file: how each of its files stands, what is refused whole, what waits for the
// archive worker or for sound bytes, and what becomes of one at which the calls are cut off.
import assert from "node:assert/strict";
import { cutPacked, listPacked } from "@civicsmith/found-formats-container";
import { type Id, sha256 } from "@civicsmith/kernel-grammar";
import { casesObject } from "@civicsmith/workers-test/cases";
import {
  type ArchiveListed,
  archiveEntries,
  beginUpload,
  type FileStated,
  filesInArchive,
  finishUpload,
  type LargeArchives,
  putUploadPart,
  UPLOAD_PART_BYTES,
} from "../../contract.ts";
import { gzip, joined, tar, zip, zstd } from "./archives.ts";
import { bytesOf, codeOf, DAY, HOUR, TIPS, value, type Who, type World, world } from "./world.ts";

async function bring(w: World, name: string, bytes: Uint8Array, over: Partial<FileStated> = {}): Promise<Id<string>> {
  const { upload } = await w.done("ann", beginUpload, {
    sha256: sha256(bytes),
    bytes: bytes.length,
    name,
    mediaType: null,
    arrival: { came: "given", from: "a clerk at the counter", where: null },
    evidence: "document",
    letter: "B",
    weighing: { classification: "fact", criticality: "supporting" },
    purpose: { question: null, project: null },
    limitedTo: null,
    ...over,
  });
  for (let index = 0; index * UPLOAD_PART_BYTES < bytes.length; index += 1) {
    const part = bytes.slice(index * UPLOAD_PART_BYTES, (index + 1) * UPLOAD_PART_BYTES);
    await w.done("ann", putUploadPart, { upload, index, bytes: part });
  }
  return (await w.done("ann", finishUpload, { upload })).document;
}
const listed = (w: World, document: string, who: Who = "ann"): Promise<ArchiveListed> =>
  w.done(who, archiveEntries, { document, state: null, after: null, limit: 200 });
const standing = ({ entries }: ArchiveListed) => entries.items.map(({ name, state }) => [name, state.entry]);
const documentOf = ({ entries }: ArchiveListed, at: number): Id<string> => {
  const state = entries.items[at]?.state;
  assert.ok(state !== undefined && "document" in state && state.document !== null);
  return state.document;
};

/** A worker that reads what the main program can't, over the bytes a test gives it, and is as able as the test says. */
function worker(...held: readonly Uint8Array[]) {
  const asked: unknown[] = [];
  const says = { list: null as unknown, cut: null as unknown };
  const by = { build: null, image: null };
  const windowBytes = 128 * 1024 * 1024;
  const read = ({ digest }: { readonly digest: string }): Uint8Array => {
    const bytes = held.find((one) => sha256(one) === digest);
    assert.ok(bytes !== undefined);
    return bytes;
  };
  const answer = (said: unknown) => {
    if (said === "stops") throw new Error("the call was cut off");
    return { ...by, ...(said as object) } as never;
  };
  const large: LargeArchives = {
    keyOf: (capture) => `captured/${capture}`,
    worker: {
      async list(archive, format) {
        asked.push(archive);
        if (says.list !== null) return answer(says.list);
        const listing = await listPacked(read(archive), format, { windowBytes });
        return (listing.ok ? { ...by, ok: true, listing } : { ...by, ...listing }) as never;
      },
      async cut(archive, of, rows) {
        if (says.cut !== null && typeof says.cut !== "string") return answer(says.cut);
        const members = cutPacked(read(archive), of, rows, { windowBytes });
        const isStopped = says.cut === "stops" || says.cut === "breaks off";
        return { ...by, ok: true, members: isStopped ? stopping(members, says) : members };
      },
    },
  };
  return { large, says, asked };
}

/** The files being cut, where every call is cut off, or the worker breaks off, as it comes to the first of the archive. */
async function* stopping(members: ReturnType<typeof cutPacked>, says: { cut: unknown; tried?: number }) {
  for await (const member of members) {
    if (member.row.index === 0) {
      says.tried = (says.tried ?? 0) + 1;
      if (says.cut === "breaks off") return;
      throw new Error("the call was cut off");
    }
    yield member;
  }
}
/** Lets hours pass, a quarter at a time. */
const quarters = async (w: World, hours: number): Promise<void> => {
  for (let at = 0; at < hours * 4; at += 1) await w.stoppedIn(HOUR / 4);
};

export const Cases = casesObject({
  // canon:w55c14 — Archives are opened automatically on capture, within published limits: 500 MB uploaded, 2 GB unpacked; ZIP, TAR, GZ and 7z, not RAR
  // canon:5amcbs — A file cut out unambiguously is its own capture, carrying the archive's grade unchanged
  // canon:njnvtz — A file that cannot be cut out unambiguously is not filed at all, and the reason is named
  "an archive is opened by itself, and each of its files stands as what became of it": async (state, env) => {
    const w = await world(state, env);
    const held = await bring(w, "budget.txt", bytesOf("the budget"));
    const inner = zip([{ name: "letter.txt", data: bytesOf("a letter within") }]);
    const bytes = zip([
      { name: "2026/" },
      { name: "2026/minutes.txt", data: bytesOf("the minutes") },
      { name: "2026/budget.txt", data: bytesOf("the budget") },
      { name: "2026/secret.txt", data: bytesOf("locked"), encrypted: true },
      { name: "2026/latest", data: bytesOf("minutes.txt"), link: true },
      { name: "2026/letters.zip", data: inner },
    ]);
    const archive = await bring(w, "council.zip", bytes);
    const before = await listed(w, archive);
    assert.deepEqual([before.waits?.why, before.entries.items], ["not_opened", []]);
    await w.settle();
    const after = await listed(w, archive);
    assert.deepEqual([after.waits, after.refused], [null, null]);
    assert.deepEqual(standing(after), [
      ["2026/", "no_file"],
      ["2026/minutes.txt", "filed"],
      ["2026/budget.txt", "already_held"],
      ["2026/secret.txt", "not_filed"],
      ["2026/latest", "no_file"],
      ["2026/letters.zip", "filed"],
    ]);
    assert.deepEqual(after.counts, { filed: 2, already_held: 1, not_filed: 1, no_file: 2, waiting: 0 });
    assert.deepEqual(after.entries.items[3]?.state, { entry: "not_filed", why: "member-encrypted", limit: null });
    assert.equal(documentOf(after, 2), held);
    // The archive holds the bytes too, beside the document they became.
    const names = w.naming(bytesOf("the minutes")).map(({ document, as }) => [document, as]);
    assert.deepEqual(new Set(names.map(String)), new Set([`${documentOf(after, 1)},document`, `${archive},entry`]));
    // An archive in it is opened in its turn.
    assert.deepEqual(standing(await listed(w, documentOf(after, 5))), [["letter.txt", "filed"]]);
    // A page at a time, and one state alone; a position is read back only by the list that gave it.
    const ask = { document: archive, state: "filed", after: null, limit: 1 } as const;
    const one = await w.done("bo", archiveEntries, ask);
    const two = await w.done("bo", archiveEntries, { ...ask, after: one.entries.next });
    assert.deepEqual(
      [standing(one), standing(two)],
      [[["2026/minutes.txt", "filed"]], [["2026/letters.zip", "filed"]]],
    );
    assert.equal(two.entries.next, null);
    const other = { ...ask, state: null, after: one.entries.next };
    assert.equal(await w.refused("bo", archiveEntries, other), "position_malformed");
    assert.deepEqual(value(filesInArchive(w.gathering, archive, null, 200)), after);
    assert.equal(codeOf(filesInArchive(w.gathering, held, null, 200)), "not_an_archive");
    assert.equal(await w.refused("ann", archiveEntries, { ...ask, document: held }), "not_an_archive");
    assert.equal(await w.refused("ann", archiveEntries, { ...ask, document: "INFO-2026-0" }), "document_unknown");
  },

  // canon:72kdx3 — A member who receives material in confidence may limit the material itself to named projects, and may share it with more projects or open it to the team later
  "a limited archive's files are seen by who sees the archive": async (state, env) => {
    const w = await world(state, env);
    const bytes = zip([{ name: "tip.txt", data: bytesOf("told in confidence") }]);
    const archive = await bring(w, "tips.zip", bytes, { limitedTo: [TIPS] });
    await w.settle();
    assert.deepEqual(standing(await listed(w, archive, "bo")), [["tip.txt", "filed"]]);
    const asked = { document: archive, state: null, after: null, limit: 5 };
    assert.equal(await w.refused("cy", archiveEntries, asked), "document_unknown");
    const file = documentOf(await listed(w, archive), 0);
    assert.equal(await w.refused("cy", archiveEntries, { ...asked, document: file }), "document_unknown");
  },

  // canon:njnvtz — A file that cannot be cut out unambiguously is not filed at all, and the reason is named
  "an archive with something after its end, or too deep inside others, is refused whole": async (state, env) => {
    const w = await world(state, env);
    const file = { name: "a.txt", data: bytesOf("a file") };
    const trailed = await bring(w, "a.tar", joined(tar([file]), new Uint8Array(512).fill(120)));
    let nested = zip([{ name: "deepest.txt", data: bytesOf("the deepest") }]);
    for (const name of ["3.zip", "2.zip", "1.zip"]) nested = zip([{ name, data: nested }]);
    let at = await bring(w, "0.zip", nested);
    await w.settle();
    assert.deepEqual(await listed(w, trailed), {
      counts: { filed: 0, already_held: 0, not_filed: 0, no_file: 0, waiting: 0 },
      refused: { why: "archive-ambiguous", limit: null },
      waits: null,
      entries: { items: [], next: null },
    });
    for (let depth = 0; depth < 3; depth += 1) at = documentOf(await listed(w, at), 0);
    assert.deepEqual((await listed(w, at)).refused, { why: "container_too_deep", limit: 3 });
  },

  // canon:w55c14 — Archives are opened automatically on capture, within published limits: 500 MB uploaded, 2 GB unpacked; ZIP, TAR, GZ and 7z, not RAR
  "a compressed file is an archive of one file, and a compressed TAR one of its files": async (state, env) => {
    const w = await world(state, env);
    const one = await bring(w, "minutes.txt.gz", await gzip(bytesOf("the minutes, compressed")));
    const files = [
      { name: "a.txt", data: bytesOf("the first") },
      { name: "b.txt", data: bytesOf("the second") },
    ];
    const several = await bring(w, "several.tgz", await gzip(tar(files)));
    await w.settle();
    assert.deepEqual(standing(await listed(w, one)), [["minutes.txt", "filed"]]);
    assert.deepEqual(standing(await listed(w, several)), [
      ["a.txt", "filed"],
      ["b.txt", "filed"],
    ]);
  },

  // canon:k2b07q — An archive that needs more memory than the main program has is read in a container, and until then waits and says so
  "an archive that needs more memory waits, held whole, until there is a worker": async (state, env) => {
    const bytes = zstd(bytesOf("a very large thing"));
    const w = await world(state, env);
    const archive = await bring(w, "large.txt.zst", bytes);
    await w.settle();
    const { waits, refused } = await listed(w, archive);
    assert.deepEqual([waits?.why, refused], ["no_archive_worker", null]);
  },
  // canon:k2b07q — An archive that needs more memory than the main program has is read in a container, and until then waits and says so
  "an archive worker that doesn't answer is asked again until it does": async (state, env) => {
    const files = [
      { name: "a", data: bytesOf("a small file") },
      { name: "b", data: new Uint8Array() },
    ];
    const bytes = zstd(tar(files, new Uint8Array()));
    const { large, says, asked } = worker(bytes);
    const w = await world(state, env, large);
    // One that isn't there now, though the installation has one, is asked again as one that doesn't answer.
    says.list = { ok: false, code: "worker-absent" };
    const archive = await bring(w, "large.tar.zst", bytes);
    await w.settle();
    assert.equal((await listed(w, archive)).waits?.why, "no_archive_worker");
    says.list = { ok: false, code: "reader-busy" };
    await w.pass(HOUR);
    const first = await listed(w, archive);
    assert.equal(first.waits?.why, "needs_memory");
    await w.pass(HOUR);
    assert.deepEqual((await listed(w, archive)).waits, first.waits, "it has waited since it first did");
    // It lists the files and then can't cut them: they stand beside why they wait.
    says.list = null;
    says.cut = { ok: false, code: "worker-unreachable", status: null };
    await w.pass(HOUR);
    const between = await listed(w, archive);
    assert.deepEqual([between.waits?.why, between.counts.waiting], ["needs_memory", 2]);
    // So they do where it breaks off before the first of them, since it first couldn't.
    says.cut = "breaks off";
    await w.pass(HOUR);
    assert.deepEqual((await listed(w, archive)).waits, between.waits);
    says.cut = null;
    await w.pass(HOUR);
    const last = await listed(w, archive);
    assert.deepEqual([last.waits, last.counts.filed], [null, 2]);
    // It is told the archive's key and digest, and nothing else; and lists it once.
    const told = { digest: sha256(bytes), key: `captured/${sha256(bytes)}` };
    assert.deepEqual(asked, [told, told, told, told]);
  },

  // canon:e7qaa1 — What cannot be established about held bytes is undetermined with its reason, never repaired by guess
  "an archive whose bytes prove not to be the captured ones waits until they come again": async (state, env) => {
    const bytes = zstd(bytesOf("bytes that went bad"));
    const { large, says } = worker(bytes);
    const w = await world(state, env, large);
    says.list = { ok: false, code: "digest-mismatch" };
    const archive = await bring(w, "bad.txt.zst", bytes);
    await w.settle();
    assert.equal((await listed(w, archive)).waits?.why, "file_unsound");
    says.list = null;
    await w.pass(30 * DAY);
    assert.equal((await listed(w, archive)).waits?.why, "file_unsound");
    assert.equal(await bring(w, "bad.txt.zst", bytes), archive);
    await w.settle();
    assert.deepEqual(standing(await listed(w, archive)), [["bad.txt", "filed"]]);
  },

  // canon:p5p0rd — Every part of the system that runs unattended assumes it can be stopped at any instant
  // canon:amzw46 — A claim carries its time and expires by itself
  "an archive at which each call is cut off is taken up ever more seldom, and never refused for it": async (
    state,
    env,
  ) => {
    const bytes = zstd(bytesOf("what stops every call"));
    const { large, says, asked } = worker(bytes);
    const w = await world(state, env, large);
    says.list = "stops";
    const archive = await bring(w, "stops.txt.zst", bytes);
    /** How often it was taken up in so long. */
    const within = async (hours: number): Promise<number> => {
      const before = asked.length;
      await quarters(w, hours);
      return asked.length - before;
    };
    assert.equal(await within(24), 3);
    const { refused, waits } = await listed(w, archive);
    assert.deepEqual([refused, waits?.why], [null, "stopped_here"]);
    assert.equal(await within(24), 1);
    assert.equal(await within(24), 0);
    says.list = null;
    await w.pass(2 * DAY);
    assert.deepEqual(standing(await listed(w, archive)), [["stops.txt", "filed"]]);
  },

  // canon:p5p0rd — Every part of the system that runs unattended assumes it can be stopped at any instant
  "a file at which each call is cut off, or the worker breaks off, is passed over, and the others are cut": async (
    state,
    env,
  ) => {
    const archives = ["stops", "breaks off"].map((cut) => {
      const files = [
        { name: "a", data: bytesOf(`what ${cut} each time`) },
        { name: "b", data: new Uint8Array() },
      ];
      return { cut, bytes: zstd(tar(files, new Uint8Array())) };
    });
    const { large, says } = worker(...archives.map(({ bytes }) => bytes));
    const w = await world(state, env, large);
    for (const [at, { cut, bytes }] of archives.entries()) {
      Object.assign(says, { cut, tried: 0 });
      const archive = await bring(w, `${at}.tar.zst`, bytes);
      await quarters(w, 12);
      assert.equal((says as { tried?: number }).tried, 3);
      const left = await listed(w, archive);
      assert.deepEqual(
        [standing(left), left.waits?.why],
        [
          [
            ["a", "waiting"],
            ["b", at === 0 ? "filed" : "already_held"],
          ],
          "stopped_here",
        ],
      );
      says.cut = null;
      await w.pass(DAY);
      const { counts, waits } = await listed(w, archive);
      assert.deepEqual([counts.waiting, waits], [0, null]);
    }
  },

  // canon:e7qaa1 — What cannot be established about held bytes is undetermined with its reason, never repaired by guess
  "nothing is cut from an archive that was read back as other bytes, until it comes again": async (state, env) => {
    const w = await world(state, env);
    const bytes = tar([{ name: "long.txt", data: new Uint8Array(UPLOAD_PART_BYTES).fill(97) }]);
    const archive = await bring(w, "long.tar", bytes);
    // The whole, and a part it could be made of again.
    for (const one of [bytes, bytes.slice(UPLOAD_PART_BYTES)]) {
      const other = one.map((byte, at) => (at === 600 ? byte ^ 1 : byte));
      const { objects } = await env.FILES.list();
      const kept = objects.filter(({ key }) => key.includes(sha256(one)));
      assert.equal(kept.length, 1);
      for (const { key } of kept) await env.FILES.put(key, other);
    }
    await w.settle();
    const { waits, counts } = await listed(w, archive);
    assert.deepEqual([waits?.why, counts.filed], ["file_unsound", 0]);
    assert.equal(await bring(w, "long.tar", bytes), archive);
    await w.settle();
    assert.deepEqual(standing(await listed(w, archive)), [["long.txt", "filed"]]);
  },
});
