// Files held by digest in the runtime's bucket, which every case shares, so each writes files of its own.
import assert from "node:assert/strict";
import { type Sha256Hex, sha256 } from "@civicsmith/kernel-grammar";
import { casesObject } from "@civicsmith/workers-test/cases";
import {
  abandonFile,
  beginFile,
  completeFile,
  deleteFile,
  deletePublishedFile,
  deleteUnnamedFile,
  FILE_PART_MIN,
  type FileStore,
  type FileUpload,
  fileKeeperOf,
  fileKey,
  fileKindOf,
  fileSize,
  hasFile,
  openFiles,
  parseFileUpload,
  parsePackageName,
  parseStoreName,
  putFile,
  putFilePart,
  readFile,
} from "../../contract.ts";
import { refusedWith, STORE_NAME, value } from "./support.ts";

const text = (words: string): { readonly bytes: Uint8Array; readonly digest: Sha256Hex } => {
  const bytes = new TextEncoder().encode(words);
  return { bytes, digest: sha256(bytes) };
};

/** Two packages that each keep files they derived. */
const CAPTURE = value(parsePackageName("@civicsmith/intake-capture"));
const CONTENT = value(parsePackageName("@civicsmith/slice-content"));

const captured = (bucket: unknown) => value(openFiles(bucket, STORE_NAME, "captured"));

/** A file of one full part and a short one, told from every other by its first byte. */
function inParts(first: number) {
  const bytes = new Uint8Array(FILE_PART_MIN + 10).fill(7);
  bytes[0] = first;
  const parts = [bytes.subarray(0, FILE_PART_MIN), bytes.subarray(FILE_PART_MIN)] as const;
  return { bytes, parts, digest: sha256(bytes) };
}

/** Begins a file that is not held yet. */
async function begun(files: FileStore, digest: Sha256Hex): Promise<FileUpload> {
  const upload = value(await beginFile(files, digest));
  return upload === "held" ? assert.fail("the file is already held") : upload;
}

/** The upload as its owner gives it back after keeping it as text. */
const kept = (upload: FileUpload): FileUpload => value(parseFileUpload(JSON.parse(JSON.stringify(upload))));

/** The bucket with some of its acts replaced. */
const altered = (bucket: R2Bucket, acts: Record<string, unknown>) => ({
  head: bucket.head.bind(bucket),
  get: bucket.get.bind(bucket),
  put: bucket.put.bind(bucket),
  delete: bucket.delete.bind(bucket),
  createMultipartUpload: bucket.createMultipartUpload.bind(bucket),
  resumeMultipartUpload: bucket.resumeMultipartUpload.bind(bucket),
  ...acts,
});

const fails = async () => {
  throw new Error("We encountered an internal error. Please try again. (10001)");
};

export const Cases = casesObject({
  "a binding that is not a bucket is refused": (_state, env) => {
    for (const binding of [undefined, null, "FILES", {}, env.CASES, altered(env.FILES, { delete: undefined })]) {
      refusedWith(openFiles(binding, STORE_NAME, "captured"), "binding_unusable");
    }
  },

  // canon:ddhejm — Three storage roles: the record, blobs and bulk
  "a file is put under its digest, held once, sized, and read back a range at a time": async (_state, env) => {
    const files = captured(env.FILES);
    const { bytes, digest } = text("the adopted budget");
    assert.equal(await hasFile(files, digest), false);
    refusedWith(await fileSize(files, digest), "file_absent");
    refusedWith(await readFile(files, digest, { offset: 0, length: 1 }), "file_absent");
    assert.equal(value(await putFile(files, digest, bytes)), "stored");
    assert.equal(value(await putFile(files, digest, bytes)), "held");
    assert.equal(await hasFile(files, digest), true);
    assert.equal(value(await fileSize(files, digest)), 18);
    const range = async (offset: number, length: number) => {
      const read = value(await readFile(files, digest, { offset, length }));
      return [new TextDecoder().decode(read.bytes), read.size];
    };
    assert.deepEqual(await range(4, 7), ["adopted", 18]);
    assert.deepEqual(await range(12, 1000), ["budget", 18], "a range past the end is cut there");
    for (const [offset, length] of [
      [18, 1],
      [-1, 2],
      [0, 0],
      [0.5, 1],
      [0, Number.NaN],
    ] as const) {
      refusedWith(await readFile(files, digest, { offset, length }), "range_malformed", `${offset}, ${length}`);
    }
  },

  "bytes that are not the digest's are refused, whether or not its file is held, and never take its place": async (
    _state,
    env,
  ) => {
    const files = captured(env.FILES);
    const { bytes, digest } = text("the bytes promised");
    const other = text("the bytes promises").bytes;
    refusedWith(await putFile(files, digest, other), "digest_mismatch");
    assert.equal(await hasFile(files, digest), false);
    value(await putFile(files, digest, bytes));
    refusedWith(await putFile(files, digest, other), "digest_mismatch", "once the file is held");
    assert.deepEqual(value(await readFile(files, digest, { offset: 0, length: 100 })).bytes, bytes);
  },

  // canon:t2p8sy — A binding names the instance being installed, never a name fixed in a file
  // canon:ye16js — No instance shares another's file stores
  "captured, published, derived and imported files, and two teams' files, stay apart in one bucket, each under the key every program makes":
    async (_state, env) => {
      const files = captured(env.FILES);
      const published = value(openFiles(env.FILES, STORE_NAME, "published"));
      const derived = value(openFiles(env.FILES, STORE_NAME, "derived", CAPTURE));
      const imported = value(openFiles(env.FILES, STORE_NAME, "imported"));
      const another = value(openFiles(env.FILES, value(parseStoreName("another-team")), "captured"));
      const own = [files, published, derived, imported];
      assert.deepEqual(own.map(fileKindOf), ["captured", "published", "derived", "imported"]);
      assert.deepEqual(own.map(fileKeeperOf), [null, null, CAPTURE, null]);
      const { bytes, digest } = text("held by one of five");
      value(await putFile(files, digest, bytes));
      const others = [published, derived, imported, another];
      assert.deepEqual(await Promise.all(others.map((one) => hasFile(one, digest))), [false, false, false, false]);
      assert.equal(value(await putFile(derived, digest, bytes)), "stored", "a derived file is no capture's copy");
      assert.notEqual(fileKey(STORE_NAME, "derived", digest, CAPTURE), fileKey(STORE_NAME, "captured", digest));
      assert.equal((await env.FILES.head(fileKey(STORE_NAME, "captured", digest)))?.size, bytes.byteLength);
      const upload = await begun(files, inParts(1).digest);
      refusedWith(await putFilePart(published, upload, inParts(1).parts[0]), "upload_lost");
    },

  // canon:2tmbhk — Expunging reaches history and its manifest, leaving a tombstone
  // canon:7jqj2r — An expunging reaches live state and what comes after, not past editions
  "a captured, a derived or an imported file is removed, once; a published one stands": async (_state, env) => {
    const files = captured(env.FILES);
    const published = value(openFiles(env.FILES, STORE_NAME, "published"));
    const { bytes, digest } = text("unlawful to hold");
    const derived = value(openFiles(env.FILES, STORE_NAME, "derived", CAPTURE));
    const imported = value(openFiles(env.FILES, STORE_NAME, "imported"));
    for (const store of [files, derived, imported, published]) value(await putFile(store, digest, bytes));
    for (const store of [files, derived, imported]) {
      assert.equal(value(await deleteFile(store, digest)), true);
      assert.equal(value(await deleteFile(store, digest)), false);
      assert.equal(await hasFile(store, digest), false);
    }
    refusedWith(await deleteFile(published, digest), "files_stand");
    assert.equal(await hasFile(published, digest), true);
  },

  // canon:693q64 — A document in a published case that must be destroyed is destroyed alone, and the edition stays, with a note of what was done and why
  // canon:mtb4xp — A published edition is deleted whole only where a court order names the whole edition, and a later edition can say why
  "a published file is removed on the grounds a document there is destroyed for, a court order named, and no other store's is":
    async (_state, env) => {
      const published = value(openFiles(env.FILES, STORE_NAME, "published"));
      const files = captured(env.FILES);
      const { bytes, digest } = text("a document in an edition, which a court orders destroyed");
      for (const store of [files, published]) value(await putFile(store, digest, bytes));
      refusedWith(
        await deletePublishedFile(published, digest, { ground: "court_order", order: " " }),
        "ground_incomplete",
      );
      assert.equal(await hasFile(published, digest), true);
      const order = { ground: "court_order", order: "Order 7" } as const;
      assert.equal(value(await deletePublishedFile(published, digest, order)), true);
      assert.equal(value(await deletePublishedFile(published, digest, { ground: "unlawful_to_hold" })), false);
      assert.equal(await hasFile(published, digest), false);
      await assert.rejects(deletePublishedFile(files, digest, order), TypeError);
      assert.equal(await hasFile(files, digest), true);
    },

  // canon:2fvj3r — Expunging
  "a published file nothing ever named is removed with no ground; any other files are a defect": async (
    _state,
    env,
  ) => {
    const [files, published] = [captured(env.FILES), value(openFiles(env.FILES, STORE_NAME, "published"))];
    const { bytes, digest } = text("carried for an entry that was then refused");
    for (const store of [files, published]) value(await putFile(store, digest, bytes));
    assert.equal(value(await deleteUnnamedFile(published, digest)), true);
    assert.equal(await hasFile(published, digest), false);
    await assert.rejects(deleteUnnamedFile(files, digest), TypeError);
    assert.equal(await hasFile(files, digest), true);
  },

  // canon:pnfpzw — The raw bytes as served are the primary evidence, and every derived file says it is derived
  "a file two packages each derived stays for one when the other removes it; derived files opened for no package throw":
    async (_state, env) => {
      const [own, others] = [CAPTURE, CONTENT].map((keeper) =>
        value(openFiles(env.FILES, STORE_NAME, "derived", keeper)),
      ) as [FileStore, FileStore];
      const { bytes, digest } = text("a copy two packages made alike");
      for (const files of [own, others]) assert.equal(value(await putFile(files, digest, bytes)), "stored");
      assert.equal(value(await deleteFile(own, digest)), true);
      assert.deepEqual([await hasFile(own, digest), await hasFile(others, digest)], [false, true]);
      const open = openFiles as (...given: unknown[]) => unknown;
      assert.throws(() => open(env.FILES, STORE_NAME, "derived"), TypeError);
      assert.throws(() => open(env.FILES, STORE_NAME, "captured", CAPTURE), TypeError);
    },

  "a file put in parts, kept by its owner between them, is held whole only once completed": async (_state, env) => {
    const { bytes, parts, digest } = inParts(2);
    let upload = await begun(captured(env.FILES), digest);
    for (const part of parts) upload = value(await putFilePart(captured(env.FILES), kept(upload), part));
    assert.deepEqual(
      [upload.digest, upload.size, upload.parts.map((part) => part.size)],
      [digest, bytes.byteLength, [FILE_PART_MIN, 10]],
    );
    const files = captured(env.FILES);
    assert.equal(await hasFile(files, digest), false);
    assert.equal(value(await completeFile(files, kept(upload))), "stored");
    const end = value(await readFile(files, digest, { offset: FILE_PART_MIN - 1, length: 100 }));
    assert.deepEqual([end.bytes.byteLength, end.size], [11, bytes.byteLength]);
    assert.equal(value(await completeFile(files, upload)), "held", "completing again finds it held");
    assert.equal(value(await beginFile(files, digest)), "held");
  },

  "a part whose answer was lost is put again from the same upload": async (_state, env) => {
    const files = captured(env.FILES);
    const { parts, digest } = inParts(3);
    const start = await begun(files, digest);
    value(await putFilePart(files, start, parts[0]));
    let upload = value(await putFilePart(files, start, parts[0]));
    upload = value(await putFilePart(files, upload, parts[1]));
    assert.equal(value(await completeFile(files, upload)), "stored");
  },

  "parts that are not the digest's bytes are never held under it, and their upload is dropped": async (_state, env) => {
    const files = captured(env.FILES);
    const { parts, digest } = inParts(4);
    let upload = await begun(files, digest);
    refusedWith(await completeFile(files, await begun(files, digest)), "digest_mismatch", "no part was put");
    upload = value(await putFilePart(files, upload, inParts(5).parts[0]));
    upload = value(await putFilePart(files, upload, parts[1]));
    refusedWith(await completeFile(files, upload), "digest_mismatch");
    assert.equal(await hasFile(files, digest), false);
    refusedWith(await putFilePart(files, await firstPartOf(upload), parts[1]), "upload_lost");
  },

  "an upload one of whose parts was put again with other bytes is lost, and nothing is held": async (_state, env) => {
    const files = captured(env.FILES);
    const { parts, digest } = inParts(9);
    const start = await begun(files, digest);
    let upload = value(await putFilePart(files, start, parts[0]));
    upload = value(await putFilePart(files, upload, parts[1]));
    value(await putFilePart(files, start, inParts(10).parts[0]));
    refusedWith(await completeFile(files, upload), "upload_lost");
    assert.equal(await hasFile(files, digest), false);
  },

  "a mismatch is told only once the upload is dropped, so none is left behind untold": async (_state, env) => {
    const files = captured(env.FILES);
    const { parts, digest } = inParts(11);
    const upload = value(await putFilePart(files, await begun(files, digest), inParts(12).parts[0]));
    const failing = captured(altered(env.FILES, { resumeMultipartUpload: () => ({ abort: fails }) }));
    refusedWith(await completeFile(failing, upload), "files_unavailable");
    refusedWith(await completeFile(files, upload), "digest_mismatch");
    refusedWith(await putFilePart(files, upload, parts[1]), "upload_lost");
  },

  "a part that cannot follow those put is refused before it is sent": async (_state, env) => {
    const files = captured(env.FILES);
    const start = await begun(files, inParts(6).digest);
    refusedWith(await putFilePart(files, start, new Uint8Array(0)), "part_malformed", "empty");
    const short = value(await putFilePart(files, start, new Uint8Array(10)));
    refusedWith(await putFilePart(files, short, new Uint8Array(10)), "part_malformed", "after a short first part");
    const full = value(await putFilePart(files, start, new Uint8Array(FILE_PART_MIN)));
    refusedWith(
      await putFilePart(files, full, new Uint8Array(FILE_PART_MIN + 1)),
      "part_malformed",
      "larger than the first",
    );
    const ended = value(await putFilePart(files, full, new Uint8Array(1)));
    refusedWith(await putFilePart(files, ended, new Uint8Array(1)), "part_malformed", "after the file's last");
  },

  "an abandoned upload holds nothing, and is lost to the parts that follow": async (_state, env) => {
    const files = captured(env.FILES);
    const { parts, digest } = inParts(8);
    const upload = value(await putFilePart(files, await begun(files, digest), parts[0]));
    assert.equal(value(await abandonFile(files, upload)), true);
    assert.equal(value(await abandonFile(files, upload)), true, "one already gone is accepted");
    refusedWith(await putFilePart(files, upload, parts[1]), "upload_lost");
    assert.equal(await hasFile(files, digest), false);
  },

  "a bucket that fails tells nothing of a file: it reads as neither held nor absent, and nothing is accepted": async (
    _state,
    env,
  ) => {
    const { bytes, digest } = text("a file the bucket lost sight of");
    const upload = await begun(captured(env.FILES), digest);
    const down = captured(
      altered(env.FILES, {
        head: fails,
        get: fails,
        put: fails,
        delete: fails,
        createMultipartUpload: fails,
        resumeMultipartUpload: () => ({ uploadPart: fails, complete: fails, abort: fails }),
      }),
    );
    assert.equal(await hasFile(down, digest), null);
    refusedWith(await fileSize(down, digest), "files_unavailable");
    refusedWith(await readFile(down, digest, { offset: 0, length: 1 }), "files_unavailable");
    refusedWith(await putFile(down, digest, bytes), "files_unavailable");
    refusedWith(await deleteFile(down, digest), "files_unavailable");
    refusedWith(await beginFile(down, digest), "files_unavailable");
    refusedWith(await putFilePart(down, upload, bytes), "files_unavailable");
    refusedWith(await abandonFile(down, upload), "files_unavailable");
    const whole = value(await putFilePart(captured(env.FILES), upload, bytes));
    refusedWith(await completeFile(down, whole), "files_unavailable");
    value(await putFile(captured(env.FILES), digest, bytes));
    const cut = captured(
      altered(env.FILES, { get: async () => ({ size: 31, arrayBuffer: async () => new ArrayBuffer(3) }) }),
    );
    refusedWith(await readFile(cut, digest, { offset: 0, length: 31 }), "files_unavailable", "a read cut short");
  },
});

/** The upload as it stood after its first part. */
async function firstPartOf(upload: FileUpload): Promise<FileUpload> {
  return value(parseFileUpload({ ...upload, size: upload.parts[0]?.size, parts: upload.parts.slice(0, 1) }));
}
