import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { once } from "node:events";
import { readFileSync } from "node:fs";
import { after, before, test } from "node:test";
import { gzipSync } from "node:zlib";
import {
  cutPacked,
  listPacked,
  type PackedCut,
  type PackedFormat,
  type PackedListing,
  type PackedMember,
} from "@civicsmith/found-formats-container";
import type { ArchiveWorker, Cutting, Listed, StoredArchive } from "../contract.ts";
import { ledger, note, sevenZip, tarXz, zst } from "./archives.ts";
import { type Image, memoryStore, readerOf, startImage, workerOver } from "./image.ts";

const { store, put } = memoryStore();
let image: Image;
let worker: ArchiveWorker;

before(async () => {
  image = await startImage("2.0.0");
  worker = workerOver({ store, reader: readerOf(image), build: "1.0.0" });
});
after(() => image.stop());

const by = { build: "1.0.0", image: "2.0.0" };
const sha256 = (bytes: Uint8Array): string => createHash("sha256").update(bytes).digest("hex");
const ROOM = { windowBytes: 2 ** 30 };

async function listed(archive: StoredArchive, format: PackedFormat): Promise<PackedListing> {
  const answer = await worker.list(archive, format);
  assert.ok(answer.ok, JSON.stringify(answer));
  return (answer as Listed).listing;
}
async function cutting(...asked: Parameters<ArchiveWorker["cut"]>): Promise<Cutting["members"]> {
  const answer = await worker.cut(...asked);
  assert.ok(answer.ok, JSON.stringify(answer));
  const { ok, members, ...who } = answer;
  assert.deepEqual(who, by);
  return members;
}

type Taken = { readonly index: number; readonly sha256: string; readonly cut: PackedCut };
async function all(members: AsyncIterable<PackedMember>): Promise<Taken[]> {
  const taken: Taken[] = [];
  for await (const { row, chunks, done } of members) {
    const hash = createHash("sha256");
    for await (const chunk of chunks) hash.update(chunk);
    taken.push({ index: row.index, sha256: hash.digest("hex"), cut: await done });
  }
  return taken;
}

const large: readonly (readonly [name: string, bytes: Buffer, format: PackedFormat])[] = [
  ["a TAR compressed with xz -9", tarXz, "xz"],
  ["a 7z of the Ultra setting's dictionary", sevenZip, "seven-zip"],
  ["a file compressed with zstd --long", zst, "zstd"],
];
// canon:k2b07q — An archive that needs more memory than the main program has is read in a container, and until then waits and says so
// canon:5amcbs — A file cut out unambiguously is its own capture, carrying the archive's grade unchanged
for (const [name, bytes, format] of large)
  test(`${name}, too large a window for the main program, is listed and cut as its reader does with the memory`, async () => {
    const inline = await listPacked(bytes, format);
    assert.ok(!inline.ok && inline.code === "over-inline-bound");

    const archive = put(bytes);
    const answer = await worker.list(archive, format);
    assert.deepEqual(answer, { ok: true, ...by, listing: await listPacked(bytes, format, ROOM) });
    const { listing } = answer as Listed;
    const taken = await all(await cutting(archive, listing, listing.entries));
    assert.deepEqual(taken, await all(cutPacked(bytes, listing, listing.entries, ROOM)));
    assert.deepEqual(
      taken.map((t) => t.sha256),
      [ledger, note].slice(0, listing.count).map(sha256),
    );
    assert.deepEqual(
      taken.map((t) => t.cut.ok && t.cut.sha256),
      taken.map((t) => t.sha256),
    );
    assert.deepEqual(image.held(), [], "nothing of an archive is kept");
  });

test("the files asked for come in the archive's order, one is passed over, and one left early is still proved", async () => {
  const archive = put(tarXz);
  const listing = await listed(archive, "xz");
  const [first, second] = listing.entries;
  assert.ok(first && second);
  const last = await all(await cutting(archive, listing, [second]));
  assert.deepEqual(
    last.map((t) => [t.index, t.sha256]),
    [[1, sha256(note)]],
  );

  const members = (await cutting(archive, listing, [second, first]))[Symbol.asyncIterator]();
  const one = await members.next();
  assert.ok(!one.done);
  assert.equal(one.value.row, first);
  for await (const chunk of one.value.chunks) {
    assert.ok(chunk.length > 0);
    break;
  }
  const two = await members.next();
  assert.ok(!two.done);
  assert.equal(two.value.row, second);
  const proof = await one.value.done;
  assert.ok(proof.ok && proof.sha256 === sha256(ledger));
  for await (const _ of one.value.chunks) assert.fail("a file's bytes are given once");
  // A caller that stops has the file under way read to its end.
  await members.return?.();
  assert.ok((await two.value.done).ok);
});

// canon:njnvtz — A file that cannot be cut out unambiguously is not filed at all, and the reason is named
test("a row that is not a listing's, or no file, is refused by its code, and one whose bytes are not its own is corrupt", async () => {
  const archive = put(sevenZip);
  const listing = await listed(archive, "seven-zip");
  const [first, second] = listing.entries;
  assert.ok(first && second);
  const rows = [
    { ...first, verdict: "directory" as const },
    { ...second, size: 5 },
  ];
  const members = await cutting(archive, listing, rows);
  const codes: unknown[] = [];
  // Neither has bytes to wait for.
  for await (const { done } of members) codes.push(await done);
  assert.deepEqual(codes, [
    { ok: false, code: "directory", index: 0 },
    { ok: false, code: "row-invalid", index: 1 },
  ]);
  assert.deepEqual(await all(await cutting(archive, listing, [])), []);

  const damaged = Buffer.from(gzipSync(note));
  damaged[damaged.length - 8]! ^= 1;
  const spoiled = put(damaged);
  const [row] = (await listed(put(gzipSync(note)), "gzip")).entries;
  assert.ok(row);
  const [spoiledCut] = await all(await cutting(spoiled, { format: "gzip", tar: false }, [row]));
  assert.deepEqual(spoiledCut?.cut, { ok: false, code: "member-corrupt", detail: "decode-failed", index: 0 });
});

test("an archive is refused by the codes the main program's reader has", async () => {
  const refusals: readonly (readonly [bytes: Buffer, format: PackedFormat, refusal: object])[] = [
    [note, "xz", { code: "not-the-format" }],
    [tarXz.subarray(0, 4000), "xz", { code: "archive-truncated" }],
    [Buffer.concat([tarXz, note]), "xz", { code: "archive-ambiguous", detail: "data-after-end" }],
  ];
  for (const [bytes, format, refusal] of refusals)
    assert.deepEqual(await worker.list(put(bytes), format), { ok: false, ...by, ...refusal });
});

// canon:k2b07q — An archive that needs more memory than the main program has is read in a container, and until then waits and says so
// canon:w55c14 — Archives are opened automatically on capture, within published limits: 500 MB uploaded, 2 GB unpacked; ZIP, TAR, GZ and 7z, not RAR
test("only what unpacks to more than the published limit can need more memory than the container has, and it is refused for that", async () => {
  // A Zstandard frame that states a window and a content of 8 GiB, and holds an empty last block.
  const vast = Buffer.from("28b52ffd" + "c4" + "b8" + "0000000002000000" + "010000", "hex");
  const inline = await listPacked(vast, "zstd", { windowBytes: 3 * 2 ** 30 });
  assert.equal(!inline.ok && inline.code, "over-inline-bound");
  assert.deepEqual(await worker.list(put(vast), "zstd"), {
    ok: false,
    ...by,
    code: "over-limit",
    key: "limit.archive.unpacked_bytes",
    limit: 2 ** 31,
    final: true,
  });
});

test("bytes that are not the digest's are never read as an archive", async () => {
  const { key } = put(tarXz);
  assert.deepEqual(await worker.list({ key, digest: "1".repeat(64) }, "xz"), {
    ok: false,
    ...by,
    code: "digest-mismatch",
  });
});

test("the image is sent every file its Dockerfile copies", () => {
  const read = (name: string) => readFileSync(new URL(`../container/${name}`, import.meta.url), "utf8").split("\n");
  const copied = read("Dockerfile").flatMap((line) => (line.startsWith("COPY ") ? line.split(" ").slice(1, -1) : []));
  const sent = read("Dockerfile.dockerignore").flatMap((line) => (line.startsWith("!") ? [line.slice(1)] : []));
  assert.deepEqual(sent, copied);
});

test("a request that names no format or whose rows are none is refused", async () => {
  const archive = put(tarXz);
  const malformed = { ok: false, ...by, code: "request-malformed" };
  assert.deepEqual(await worker.list(archive, "rar" as PackedFormat), malformed);
  const digest = archive.digest;
  const ask = (body: string, path = `/cut?digest=${digest}&format=xz`) =>
    fetch(`${image.address}${path}`, { method: "POST", body }).then((answer) => answer.json());
  assert.deepEqual(await ask("\0\0\0\u0002{}rest of it"), { ok: false, code: "request-malformed" });
  assert.deepEqual(await ask("\0\0\0\u0002[}"), { ok: false, code: "request-malformed" });
  assert.deepEqual(await ask("\x7f\0\0\0"), { ok: false, code: "request-malformed" });
  assert.deepEqual(await ask("", "/"), { ok: false, code: "request-malformed" });
});

test("one archive is read at a time, another is told so at once, and the reader is free again when the caller stops", async () => {
  const archive = put(tarXz);
  const listing = await listed(archive, "xz");
  const members = (await cutting(archive, listing, listing.entries))[Symbol.asyncIterator]();
  const one = await members.next();
  assert.ok(!one.done);
  assert.deepEqual(await worker.list(archive, "xz"), { ok: false, ...by, code: "reader-busy" });
  await members.return?.();
  assert.ok((await one.value.done).ok);
  let again = await worker.list(archive, "xz");
  // The reader learns that its caller has gone a moment after the caller goes.
  while (!again.ok && again.code === "reader-busy") {
    await new Promise((resolve) => setTimeout(resolve, 5));
    again = await worker.list(archive, "xz");
  }
  assert.ok(again.ok);
  assert.deepEqual(image.held(), []);
});

test("a cut the container dies in says so of the file it was in and of each after it, and the next request that none is there", async () => {
  const doomed = await startImage("");
  try {
    const over = workerOver({ store, reader: readerOf(doomed), build: null });
    const archive = put(tarXz);
    const list = await over.list(archive, "xz");
    assert.ok(list.ok);
    assert.equal(list.image, null);
    const answer = await over.cut(archive, list.listing, list.listing.entries);
    assert.ok(answer.ok);
    const cuts: PackedCut[] = [];
    for await (const { chunks, done } of answer.members) {
      if (cuts.length === 0) {
        const exit = once(doomed.program, "exit");
        doomed.program.kill("SIGKILL");
        await exit;
      }
      for await (const _ of chunks);
      cuts.push(await done);
    }
    const broken = (index: number) => ({ ok: false, code: "source-unreadable", index });
    assert.deepEqual(cuts, [broken(0), broken(1)]);
    assert.deepEqual(await over.list(archive, "xz"), {
      ok: false,
      build: null,
      image: null,
      code: "reader-unavailable",
    });
  } finally {
    doomed.stop();
  }
});
