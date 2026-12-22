import assert from "node:assert/strict";
import { registerHooks } from "node:module";
import { test } from "node:test";
import type { PackedArchive, PackedCut, PackedListing, PackedRow } from "@civicsmith/found-formats-container";
import type { ArchiveWorker, StoredArchive } from "../contract.ts";
import { ENDED, FRAMES, HEADERS, lengthBytes, PIECE, WORKER } from "../src/wire.ts";

const loaded: string[] = [];
const hooks = registerHooks({
  load(url, context, next) {
    loaded.push(url);
    return next(url, context);
  },
});
const { archiveWorker } = await import("../contract.ts");
hooks.deregister();

const archive: StoredArchive = { key: "files/a b&c", digest: "1".repeat(64) };
const inParts: StoredArchive = { parts: [1, 2].map((size) => ({ key: `part ${size}`, size })), digest: archive.digest };
const of: PackedArchive = { format: "xz", tar: true };
const row: PackedRow = {
  index: 0,
  nameRaw: "61",
  name: "a",
  nameEncoding: "utf-8",
  nameShared: 1,
  pathUnsafe: false,
  kind: "file",
  size: 3,
  crc32: null,
  modified: "2024-03-05T06:07:08.000Z",
  offset: 512,
  verdict: "ok",
};
const listing: PackedListing = { ok: true, ...of, entries: [row], count: 1, declaredTotal: 3 };
const by = { build: "1 é", image: "2" };

const OURS = { [HEADERS.by]: WORKER, [HEADERS.build]: encodeURIComponent(by.build), [HEADERS.image]: by.image };
const answering = (body: BodyInit | null, headers: Record<string, string> = OURS, status = 200): ArchiveWorker =>
  archiveWorker({ fetch: async () => new Response(body, { status, headers }) });
const json = (body: unknown, status?: number): ArchiveWorker => answering(JSON.stringify(body), OURS, status);

const everyMethod = async (worker: ArchiveWorker): Promise<unknown[]> => [
  await worker.list(archive, "xz"),
  await worker.cut(archive, of, [row]),
  await worker.version(),
];
async function everyAnswer(worker: ArchiveWorker, refusal: object): Promise<void> {
  for (const answer of await everyMethod(worker)) assert.deepEqual(answer, refusal);
}

test("importing the contract brings in neither the Worker, nor the container's program, nor a decoder", () => {
  assert.ok(loaded.some((url) => url.endsWith("/archive-worker/src/client.ts")));
  assert.deepEqual(
    loaded.filter((url) => /worker\.ts|\/container\/|cloudflare|formats-container/.test(url)),
    [],
  );
});

// canon:k2b07q — An archive that needs more memory than the main program has is read in a container, and until then waits and says so
test("an instance with no archive worker, or one that does not answer, is told so by every method", async () => {
  await everyAnswer(archiveWorker(undefined), { ok: false, code: "worker-absent" });
  await everyAnswer(archiveWorker(null), { ok: false, code: "worker-absent" });
  const unreachable = (status: number | null) => ({ ok: false, code: "worker-unreachable", status });
  await everyAnswer(archiveWorker({ fetch: () => Promise.reject(new Error("down")) }), unreachable(null));
  await everyAnswer(answering("<html>", {}, 502), unreachable(502));
  const cut = () => new ReadableStream({ start: (c) => c.error(new Error("the connection was lost")) });
  await everyAnswer(archiveWorker({ fetch: async () => new Response(cut(), { headers: OURS }) }), unreachable(null));
  await everyAnswer(json({ ok: false, code: "route-unknown" }, 404), { ok: false, ...by, code: "route-unknown" });
});

test("what is asked goes over the binding whole, the rows in the archive's order", async () => {
  const asked: [url: string, method: string, line: unknown, rows: unknown][] = [];
  const worker = archiveWorker({
    async fetch(url, { method, body = "" }) {
      const [line = "", ...rest] = body.split("\n");
      asked.push([url, method, JSON.parse(line), rest.join("\n") === "" ? null : JSON.parse(rest.join("\n"))]);
      return new Response("{}", { headers: OURS });
    },
  });
  const later = { ...row, index: 4 };
  await worker.list(archive, "seven-zip");
  await worker.list(inParts, "gzip");
  await worker.cut(archive, of, [later, row]);
  assert.deepEqual(asked, [
    ["https://archive-worker/list", "POST", { ...archive, format: "seven-zip" }, null],
    ["https://archive-worker/list", "POST", { ...inParts, format: "gzip" }, null],
    ["https://archive-worker/cut", "POST", { ...archive, ...of }, [row, later]],
  ]);
});

const NOT_REACHED = [
  "request-malformed",
  "store-not-bound",
  "reader-not-bound",
  "file-not-found",
  "file-unreadable",
  "digest-mismatch",
  "reader-busy",
  "reader-unavailable",
];
const over = (key: string) => ({ ok: false, code: "over-limit", key, limit: 5, final: true });

test("each refusal is given on with who answered, and only where the contract has it", async () => {
  const everywhere = [...NOT_REACHED.map((code) => ({ ok: false, code })), over("limit.archive.uploaded_bytes")];
  for (const refusal of everywhere) {
    assert.deepEqual(await json(refusal).list(archive, "xz"), { ...refusal, ...by });
    assert.deepEqual(await json(refusal).cut(archive, of, []), { ...refusal, ...by });
  }
  // canon:5e2cyt — A capture held in parts is never called absent or new for want of an object under its whole hash
  const absent = (part: number) => ({ ok: false, code: "part-not-found", part });
  const unreadable = { ok: false, code: "answer-unreadable" };
  assert.deepEqual(await json(absent(1)).list(inParts, "xz"), { ...absent(1), ...by });
  assert.deepEqual(await json(absent(1)).cut(inParts, of, []), { ...absent(1), ...by });
  assert.deepEqual(await json(absent(2)).list(inParts, "xz"), unreadable);
  assert.deepEqual(await json(absent(0)).list(archive, "xz"), unreadable);
  const ofAnArchive = [
    { ok: false, code: "not-the-format" },
    { ok: false, code: "archive-truncated" },
    { ok: false, code: "archive-corrupt" },
    { ok: false, code: "archive-method-unsupported" },
    { ok: false, code: "archive-encrypted" },
    { ok: false, code: "multi-disk-unsupported" },
    { ok: false, code: "archive-ambiguous", detail: "data-after-end" },
    { ok: false, code: "archive-ambiguous", detail: "sizes-disagree" },
    { ok: false, code: "archive-ambiguous", detail: "entry-carries-data" },
    over("limit.archive.members"),
    over("limit.archive.directory"),
    over("limit.archive.name"),
    over("limit.archive.unpacked_bytes"),
  ];
  for (const refusal of ofAnArchive) {
    assert.deepEqual(await json(refusal).list(archive, "xz"), { ...refusal, ...by });
    assert.deepEqual(await json(refusal).cut(archive, of, []), unreadable);
  }
});

test("a listing, a cut or a version that is not one of this contract is refused as unreadable", async () => {
  assert.deepEqual(await json(listing).list(archive, "xz"), { ok: true, ...by, listing });
  const unreadable = { ok: false, code: "answer-unreadable" };
  const strange: unknown[] = [
    null,
    [],
    {},
    { ok: true },
    { ok: false, code: "toString" },
    { ok: false, code: "over-inline-bound" },
    { ok: false, code: "archive-ambiguous", detail: "other" },
    { ...over("limit.archive.members"), final: false },
    { ...listing, format: "gzip" },
    { ...listing, count: 2 },
    { ...listing, declaredTotal: 4 },
    ...[
      { index: 1 },
      { nameRaw: "6" },
      { name: undefined },
      { nameEncoding: "cp437" },
      { nameShared: -1 },
      { pathUnsafe: 0 },
      { kind: "other" },
      { size: 1.5 },
      { crc32: 2 ** 32 },
      { modified: 5 },
      { offset: null },
      { verdict: "clean" },
    ].map((wrong) => ({ ...listing, entries: [{ ...row, ...wrong }] })),
  ];
  for (const answer of strange) assert.deepEqual(await json(answer).list(archive, "xz"), unreadable);
  await everyAnswer(answering("{"), unreadable);
  await everyAnswer(answering("{}", {}), unreadable);
  await everyAnswer(answering("{}", { ...OURS, [HEADERS.build]: "%" }), unreadable);
  // One in frames where none belong, or of a build written as none is, is let go of, so that its sender stops.
  for (const headers of [
    { ...OURS, "content-type": FRAMES },
    { ...OURS, "content-type": FRAMES, [HEADERS.build]: "%" },
  ]) {
    let dropped = 0;
    const endless = async () => new Response(new ReadableStream({ cancel: () => void dropped++ }), { headers });
    const worker = archiveWorker({ fetch: endless });
    assert.deepEqual([await worker.list(archive, "xz"), await worker.version()], [unreadable, unreadable]);
    assert.equal(dropped, 2);
  }
  const version = { ok: true, worker: WORKER, bound: { store: true, reader: false }, archiveBytes: 9 };
  assert.deepEqual(await json(version).version(), { ...version, ...by });
  for (const wrong of [{ worker: "sheet-worker" }, { bound: { store: true } }, { archiveBytes: null }])
    assert.deepEqual(await json({ ...version, ...wrong }).version(), unreadable);
});

const frame = (kind: number, bytes: Uint8Array): Uint8Array[] => [
  Uint8Array.of(kind, ...lengthBytes(bytes.length)),
  bytes,
];
const piece = (text: string) => frame(PIECE, Buffer.from(text));
const ending = (cut: unknown) => frame(ENDED, Buffer.from(JSON.stringify(cut)));
const whole = { ok: true, sha256: "a".repeat(64), crc32: 7, size: 3 };

/** What a caller is given of the cut of `rows` when these frames arrive, their bytes `size` at a time. */
async function given(frames: readonly Uint8Array[][], rows: readonly PackedRow[], size: number) {
  const bytes = Buffer.concat(frames.flat());
  let at = 0;
  const body = new ReadableStream<Uint8Array>({
    pull(controller) {
      if (at >= bytes.length) return controller.close();
      controller.enqueue(new Uint8Array(bytes.subarray(at, at + size)));
      at += size;
    },
  });
  const answer = await answering(body, { ...OURS, "content-type": FRAMES }).cut(archive, of, rows);
  assert.ok(answer.ok);
  const files: [text: string, cut: PackedCut][] = [];
  for await (const { chunks, done } of answer.members) {
    let text = "";
    for await (const chunk of chunks) text += Buffer.from(chunk).toString();
    files.push([text, await done]);
  }
  return files;
}

test("a file's bytes and its ending arrive whole, wherever the answer is split", async () => {
  const rows = [row, { ...row, index: 1, size: 0 }, { ...row, index: 2, verdict: "symlink" as const }];
  const empty = { ...whole, size: 0 };
  const link = { ok: false, code: "symlink", index: 2 };
  const frames = [piece("a"), piece("bc"), ending(whole), ending(empty), ending(link)];
  for (const size of [1, 3, 7, 1000])
    assert.deepEqual(await given(frames, rows, size), [
      ["abc", whole],
      ["", empty],
      ["", link],
    ]);
});

test("each way a cut may end is given on", async () => {
  const verdicts = ["directory", "symlink", "hard-link", "special", "member-encrypted", "member-method-unsupported"];
  const endings = [
    ...[...verdicts, "row-invalid", "source-unreadable"].map((code) => ({ ok: false, code, index: 0 })),
    { ok: false, code: "member-corrupt", detail: "crc-mismatch", index: 0 },
    { ok: false, code: "member-corrupt", detail: "decode-failed", index: 0 },
  ];
  for (const cut of endings) assert.deepEqual(await given([ending(cut)], [row], 99), [["", cut]]);
  const none = { ok: false, code: "row-invalid", index: null };
  assert.deepEqual(await given([ending(none)], [null as unknown as PackedRow], 99), [["", none]]);
});

test("a cut that breaks off, or an ending that is not this file's, is never taken for the file, nor what follows it", async () => {
  const checked = { ...row, crc32: 7 };
  const second = { ...row, index: 1 };
  const broken = (index: number) => ({ ok: false, code: "source-unreadable", index });
  const rest = [piece("abc"), ending(whole)];
  const strange: Uint8Array[][][] = [
    [],
    [piece("abc")],
    [[Uint8Array.of(PIECE, ...lengthBytes(9)), Buffer.from("abc")]],
    [piece("ab"), ending(whole), ...rest],
    [piece("ab"), ending({ ...whole, size: 2 }), ...rest],
    [piece("abc"), ending({ ...whole, sha256: "A".repeat(64) }), ...rest],
    [piece("abc"), ending({ ...whole, crc32: 8 }), ...rest],
    [piece("abc"), ending({ ok: false, code: "row-invalid", index: 1 }), ...rest],
    [piece("abc"), ending({ ok: false, code: "ok", index: 0 }), ...rest],
    [piece("abc"), ending({ ok: false, code: "over-inline-bound", index: 0 }), ...rest],
    [piece("abc"), ending(null), ...rest],
    [piece("abc"), frame(ENDED, Buffer.from("{")), ...rest],
    [piece("abc"), frame(2, Buffer.from("abc")), ...rest],
    [piece("abc"), frame(ENDED, new Uint8Array(5000)), ...rest],
  ];
  for (const frames of strange) {
    const files = await given(frames, [checked, second], 99);
    assert.deepEqual(
      files.map(([, cut]) => cut),
      [broken(0), broken(1)],
    );
    assert.equal(files[1]?.[0], "");
  }
  // No cut gives a link's bytes as proved.
  assert.deepEqual(await given([ending({ ...whole, size: 0 })], [{ ...row, size: 0, verdict: "symlink" }], 99), [
    ["", broken(0)],
  ]);
});

test("a cut nobody begins to take is let go of", async () => {
  let dropped = 0;
  const body = new ReadableStream({ cancel: () => void dropped++ });
  const answer = await answering(body, { ...OURS, "content-type": FRAMES }).cut(archive, of, [row]);
  assert.ok(answer.ok);
  await answer.members[Symbol.asyncIterator]().return?.();
  assert.equal(dropped, 1);
});
