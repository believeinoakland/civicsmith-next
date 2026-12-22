import assert from "node:assert/strict";
import type { PackedListing, PackedRow } from "@civicsmith/found-formats-container";
import { casesObject } from "@civicsmith/workers-test/cases";
import { type ArchiveWorkerBinding, archiveWorker, type StoredArchive } from "../../contract.ts";
import { ENDED, FRAMES, HEADERS, lengthBytes, lengthIn, PIECE, READER } from "../../src/wire.ts";
import worker, { ArchiveReader, type Env } from "../../src/worker.ts";

const row: PackedRow = {
  index: 0,
  nameRaw: "",
  name: null,
  nameEncoding: null,
  nameShared: 1,
  pathUnsafe: false,
  kind: "file",
  size: 5_000_000,
  crc32: 7,
  modified: null,
  offset: 0,
  verdict: "ok",
};
const listing: PackedListing = {
  ok: true,
  format: "xz",
  tar: false,
  entries: [row],
  count: 1,
  declaredTotal: row.size,
};

const digestOf = async (bytes: Uint8Array): Promise<string> =>
  [...new Uint8Array(await crypto.subtle.digest("SHA-256", bytes))]
    .map((b) => b.toString(16).padStart(2, "0"))
    .join("");

async function stored(files: R2Bucket, name: string, size: number): Promise<StoredArchive> {
  const bytes = new Uint8Array(size).fill(size % 251);
  await files.put(name, bytes);
  return { key: name, digest: await digestOf(bytes) };
}

type Sent = { readonly instance: string; readonly address: string; readonly rows: unknown; readonly archive: string };

/** The container class as the platform binds it, each instance answering `answer` once it was sent an archive whole. */
function classOf(answer: () => Response, sent: Sent[] = []): DurableObjectNamespace {
  const get = (instance: string) => ({
    async fetch(request: Request) {
      const bytes = new Uint8Array(await request.arrayBuffer());
      const start = 4 + lengthIn(bytes);
      const rows = start === 4 ? null : JSON.parse(new TextDecoder().decode(bytes.subarray(4, start)));
      const { pathname, search } = new URL(request.url);
      sent.push({ instance, address: pathname + search, rows, archive: await digestOf(bytes.subarray(start)) });
      return answer();
    },
  });
  return { idFromName: (name: string) => name, get } as unknown as DurableObjectNamespace;
}

const said = (type: string) => ({ "content-type": type, [HEADERS.by]: READER, [HEADERS.image]: "2.0.0" });
const json = (body: object) => () => new Response(JSON.stringify(body), { headers: said("application/json") });

/** What the platform gives as a service binding is a binding as the contract states one. */
const bound = (service: Fetcher): ArchiveWorkerBinding => service;
const over = (env: Env) => {
  const fetch = async (url: string, init: RequestInit) =>
    worker.fetch(new Request(url, init) as Parameters<typeof worker.fetch>[0], env);
  return archiveWorker(bound({ fetch } as unknown as Fetcher));
};
const by = { build: "1.0.0", image: "2.0.0" };
const nobody = { build: "1.0.0", image: null };

export const Cases = casesObject({
  // canon:e5y0g4 — A fleet member does one heavy, dependency-laden thing, reached only through the main program's binding to it
  // canon:6hh8mt — Each member has its own version and rolls out on its own, so every verification establishes which build answered
  "through its binding the Worker hands one container the archive whole, never its key, and gives its answers on":
    async (_state, env) => {
      const archive = await stored(env.FILES, "through", 3_000_000);
      const sent: Sent[] = [];
      const lists: Env = { CAPTURES: env.FILES, READER: classOf(json(listing), sent), VERSION: "1.0.0" };
      assert.deepEqual(await over(lists).list(archive, "xz"), { ok: true, ...by, listing });

      const bytes = new Uint8Array(row.size).fill(9);
      const proof = { ok: true, sha256: await digestOf(bytes), crc32: 7, size: row.size };
      const end = new TextEncoder().encode(JSON.stringify(proof));
      const frames = [
        Uint8Array.of(PIECE, ...lengthBytes(bytes.length)),
        bytes,
        Uint8Array.of(ENDED, ...lengthBytes(end.length)),
        end,
      ];
      const cuts: Env = {
        ...lists,
        READER: classOf(() => new Response(new Blob(frames).stream(), { headers: said(FRAMES) }), sent),
      };
      const answer = await over(cuts).cut(archive, listing, [row]);
      assert.ok(answer.ok);
      assert.deepEqual({ build: answer.build, image: answer.image }, by);
      for await (const { chunks, done } of answer.members) {
        const hash = new crypto.DigestStream("SHA-256");
        const writer = hash.getWriter();
        for await (const chunk of chunks) await writer.write(chunk);
        await writer.close();
        const got = [...new Uint8Array(await hash.digest)].map((b) => b.toString(16).padStart(2, "0")).join("");
        assert.deepEqual(await done, { ...proof, sha256: got });
      }
      const place = `digest=${archive.digest}&format=xz`;
      assert.deepEqual(sent, [
        { instance: "reader", address: `/list?${place}`, rows: null, archive: archive.digest },
        { instance: "reader", address: `/cut?${place}&tar=false`, rows: [row], archive: archive.digest },
      ]);
    },

  "installed with something not bound, the Worker says so, and its version which": async (_state, env) => {
    const archive = await stored(env.FILES, "unbound", 10);
    const bare = over({ VERSION: "" });
    assert.deepEqual(await bare.list(archive, "xz"), { ok: false, build: null, image: null, code: "store-not-bound" });
    const unread = over({ CAPTURES: env.FILES, VERSION: "1.0.0" });
    assert.deepEqual(await unread.cut(archive, listing, []), { ok: false, ...nobody, code: "reader-not-bound" });
    const version = { ok: true, worker: "archive-worker", archiveBytes: 524_288_000 };
    const reads = { build: null, image: null, bound: { store: false, reader: false } };
    assert.deepEqual(await bare.version(), { ...version, ...reads });
    const woken: Sent[] = [];
    const both = over({ CAPTURES: env.FILES, READER: classOf(json({}), woken), VERSION: "1.0.0" });
    assert.deepEqual(await both.version(), { ...version, ...nobody, bound: { store: true, reader: true } });
    assert.deepEqual(woken, []);
  },

  "an archive the file store does not hold, does not give, or holds past the published limit is not sent": async (
    _state,
    env,
  ) => {
    const archive = await stored(env.FILES, "held", 10);
    const sent: Sent[] = [];
    const READER = classOf(json(listing), sent);
    const on = (CAPTURES: unknown) => over({ CAPTURES: CAPTURES as R2Bucket, READER, VERSION: "1.0.0" });
    const refusal = (code: string) => ({ ok: false, ...nobody, code });
    const here = on(env.FILES);
    assert.deepEqual(await here.list({ ...archive, key: "elsewhere" }, "xz"), refusal("file-not-found"));
    assert.deepEqual(await here.list({ ...archive, key: "" }, "xz"), refusal("request-malformed"));
    assert.deepEqual(await here.list({ ...archive, digest: "A1" }, "xz"), refusal("request-malformed"));
    const failing = { get: () => Promise.reject(new Error("internal error")) };
    assert.deepEqual(await on(failing).list(archive, "xz"), refusal("file-unreadable"));
    // canon:w55c14 — Archives are opened automatically on capture, within published limits: 500 MB uploaded, 2 GB unpacked; ZIP, TAR, GZ and 7z, not RAR
    const sized = (size: number) => ({ get: async () => ({ size, body: new Blob(["x"]).stream() }) });
    assert.deepEqual(await on(sized(524_288_001)).list(archive, "xz"), {
      ...refusal("over-limit"),
      key: "limit.archive.uploaded_bytes",
      limit: 524_288_000,
      final: true,
    });
    assert.deepEqual(sent, []);
    assert.ok((await on(sized(524_288_000)).list(archive, "xz")).ok);
  },

  "a file store that breaks off, and a container that does not start, are told apart": async (_state, env) => {
    const archive = await stored(env.FILES, "broken", 10);
    const refusal = (code: string) => ({ ok: false, ...nobody, code });
    let given = 0;
    const body = () =>
      new ReadableStream<Uint8Array>({
        pull(controller) {
          if (given++ === 0) controller.enqueue(new Uint8Array(10));
          else controller.error(new Error("the connection was lost"));
        },
      });
    const breaking = { get: async () => ({ size: 20, body: body() }) } as unknown as R2Bucket;
    const reading = over({ CAPTURES: breaking, READER: classOf(json(listing)), VERSION: "1.0.0" });
    assert.deepEqual(await reading.list(archive, "xz"), refusal("file-unreadable"));
    const unstarted = [
      () => new Response("There is no Container instance available at this time.", { status: 503 }),
      () => {
        throw new Error("the container was lost");
      },
    ];
    for (const answer of unstarted) {
      const env2: Env = { CAPTURES: env.FILES, READER: classOf(answer), VERSION: "1.0.0" };
      assert.deepEqual(await over(env2).list(archive, "xz"), refusal("reader-unavailable"));
    }
  },

  "any other path or method is no part of the worker": async () => {
    for (const [method, path] of [
      ["GET", "/"],
      ["GET", "/list"],
      ["POST", "/version"],
      ["PUT", "/cut"],
      ["POST", "/__proto__"],
    ] as const) {
      const request = new Request(`https://archive-worker${path}`, { method });
      const env: Env = { VERSION: "1.0.0" };
      const answer = await worker.fetch(request as Parameters<typeof worker.fetch>[0], env);
      assert.deepEqual([answer.status, await answer.json()], [404, { ok: false, code: "route-unknown" }], path);
      assert.equal(answer.headers.get(HEADERS.build), "1.0.0");
    }
  },

  // canon:qjapzr — A fleet member holds no record and writes nothing to it
  "the container is started with no internet access": async (state) => {
    const container = { running: false, getTcpPort: () => ({}), monitor: () => new Promise(() => {}) };
    // The test runtime starts no containers, so the object is given one that only says it is there.
    Object.defineProperty(state, "container", { value: container });
    const reader = new ArchiveReader(state as never, {});
    assert.equal(reader.enableInternet, false);
  },
});
