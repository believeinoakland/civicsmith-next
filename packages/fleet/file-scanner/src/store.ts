// The team's file store as the scanner uses it: stored files read as duplicates, each checked against its digest as it
// streams, and the only objects the scanner writes, its own.

import { createHash } from "node:crypto";
import type { Refused, StoredObject, Target, TargetCode } from "../contract.ts";
import type { Deps } from "./deps.ts";
import { isFields } from "./wire.ts";

const DIGEST = /^[0-9a-f]{64}$/;
const isDigest = (v: unknown): v is string => typeof v === "string" && DIGEST.test(v);

const isStoredObject = (v: unknown): v is StoredObject =>
  isFields(v) &&
  typeof v.key === "string" &&
  v.key !== "" &&
  isDigest(v.digest) &&
  typeof v.bytes === "number" &&
  Number.isSafeInteger(v.bytes) &&
  v.bytes >= 0;

/** A target in the contract's shape, or null. */
export function parseTarget(v: unknown): Target | null {
  if (!isFields(v) || !isDigest(v.digest)) return null;
  const { objects } = v;
  if (!Array.isArray(objects) || objects.length === 0 || !objects.every(isStoredObject)) return null;
  return { digest: v.digest, objects: objects.map(({ key, bytes, digest }) => ({ key, bytes, digest })) };
}

/** The digest a target states, whatever else is wrong with it. */
export const statedDigest = (v: unknown): string | null =>
  isFields(v) && typeof v.digest === "string" ? v.digest : null;

const refuse = (code: TargetCode): Refused<TargetCode> => ({ ok: false, code });

/** Checks the target's objects are there, of the sizes stated and together within `max`, before any is read. */
export async function measure(
  store: R2Bucket,
  target: Target,
  max: number,
): Promise<{ readonly ok: true; readonly bytes: number } | Refused<TargetCode>> {
  const bytes = target.objects.reduce((n, o) => n + o.bytes, 0);
  if (bytes > max) return refuse("too-large");
  for (const o of target.objects) {
    let head: R2Object | null;
    try {
      head = await store.head(o.key);
    } catch {
      return refuse("file-unreadable");
    }
    if (head === null) return refuse("file-not-found");
    if (head.size !== o.bytes) return refuse("digest-mismatch");
  }
  return { ok: true, bytes };
}

/** How reading a target ended: whole and true to its digests, refused, or given up by whoever was reading it. */
export type ReadOutcome =
  { readonly ok: true } | Refused<TargetCode> | { readonly ok: false; readonly code: "stopped" };

/** A target as one stream, with how its reading ended. */
export interface TargetStream {
  readonly stream: ReadableStream<Uint8Array>;
  readonly outcome: Promise<ReadOutcome>;
}

/**
 * The target's objects in order as one stream, each object's digest and the whole's checked. The check of the last byte
 * comes before the stream closes, and a mismatch ends it in an error, so nothing downstream takes the bytes as whole.
 */
export function openTarget(store: R2Bucket, target: Target): TargetStream {
  const whole = createHash("sha256");
  let settle: (o: ReadOutcome) => void = () => {};
  const outcome = new Promise<ReadOutcome>((resolve) => {
    settle = resolve;
  });
  let index = 0;
  let reader: ReadableStreamDefaultReader<Uint8Array> | null = null;
  let part = createHash("sha256");
  const next = async (): Promise<Uint8Array | null | TargetCode> => {
    for (;;) {
      const object = target.objects[index];
      if (object === undefined) return whole.digest("hex") === target.digest ? null : "digest-mismatch";
      if (reader === null) {
        const held = await store.get(object.key);
        if (held === null) return "file-not-found";
        reader = (held.body as ReadableStream<Uint8Array>).getReader();
        part = createHash("sha256");
      }
      const { done, value } = await reader.read();
      if (!done) {
        whole.update(value);
        part.update(value);
        return value;
      }
      if (part.digest("hex") !== object.digest) return "digest-mismatch";
      reader = null;
      index++;
    }
  };
  const stream = new ReadableStream<Uint8Array>({
    async pull(controller) {
      const got = await next().catch((): TargetCode => "file-unreadable");
      if (typeof got === "string") {
        settle(refuse(got));
        controller.error(new Error(got));
      } else if (got === null) {
        settle({ ok: true });
        controller.close();
      } else {
        controller.enqueue(got);
      }
    },
    async cancel() {
      settle({ ok: false, code: "stopped" });
      await reader?.cancel().catch(() => {});
    },
  });
  return { stream, outcome };
}

/** Reads the target once, keeping nothing, to learn whether it holds to its digests. */
export async function verifyTarget(
  store: R2Bucket,
  target: Target,
): Promise<{ readonly ok: true } | Refused<TargetCode>> {
  const { stream, outcome } = openTarget(store, target);
  const reader = stream.getReader();
  try {
    while (!(await reader.read()).done);
  } catch {
    // The outcome says what was wrong.
  }
  const end = await outcome;
  return end.ok || end.code !== "stopped" ? (end as { ok: true } | Refused<TargetCode>) : refuse("file-unreadable");
}

/** The file store failed on one of the scanner's own objects: thrown here, and answered by code where a call ends. */
export class StoreFailed extends Error {}

/** The refusal a failure of the file store is, or null when what was thrown is no such failure but a defect. */
export const storeRefusal = (e: unknown): Refused<"store-unavailable"> | null =>
  e instanceof StoreFailed ? { ok: false, code: "store-unavailable" } : null;

async function own<T>(work: Promise<T>): Promise<T> {
  try {
    return await work;
  } catch {
    throw new StoreFailed();
  }
}

/** The two folders the scanner writes in: the signature mirror and the web-reputation lists. */
export type OwnKey = `clamav/${string}` | `reputation/${string}`;

const OWN = /^(clamav|reputation)\/[A-Za-z0-9._/-]+$/;

function ownKey(key: OwnKey): string {
  if (!OWN.test(key) || key.split("/").includes("..")) throw new Error("a key outside the scanner's own folders");
  return key;
}

// canon:w8k4kq — The file scanner reads a duplicate of the stored bytes, never changes a capture, and sends only to the tool named for the call
/** The one write the scanner makes; a key outside its own folders is a defect and throws. */
export async function writeOwn(store: R2Bucket, key: OwnKey, body: string | ReadableStream<Uint8Array>): Promise<void> {
  await own(store.put(ownKey(key), body));
}

/** Writes over an object only when it is still the one read, `etag` null when there was none. False, and nothing
 *  written, when another call has written it since. */
export async function replaceOwn(store: R2Bucket, key: OwnKey, body: string, etag: string | null): Promise<boolean> {
  const onlyIf = etag === null ? { etagDoesNotMatch: "*" } : { etagMatches: etag };
  return (await own(store.put(ownKey(key), body, { onlyIf }))) !== null;
}

/** The one delete the scanner makes, held as `writeOwn` is. */
export async function deleteOwn(store: R2Bucket, key: OwnKey): Promise<void> {
  await own(store.delete(ownKey(key)));
}

/** The keys of every object in one of the scanner's own folders. */
export async function listOwn(store: R2Bucket, prefix: OwnKey): Promise<OwnKey[]> {
  const keys: OwnKey[] = [];
  let cursor: string | undefined;
  do {
    const page: R2Objects = await own(
      store.list({ prefix: ownKey(prefix), ...(cursor === undefined ? {} : { cursor }) }),
    );
    keys.push(...page.objects.map((o) => o.key as OwnKey));
    cursor = page.truncated ? page.cursor : undefined;
  } while (cursor !== undefined);
  return keys;
}

/** The names of the folders directly in one of the scanner's own. */
export async function foldersIn(store: R2Bucket, folder: "reputation/"): Promise<string[]> {
  const { delimitedPrefixes } = await own(store.list({ prefix: folder, delimiter: "/" }));
  return delimitedPrefixes.map((p) => p.slice(folder.length, -1));
}

/** The bytes of one of the scanner's own objects, or null when there is none. */
export async function openOwn(store: R2Bucket, key: OwnKey): Promise<ReadableStream<Uint8Array> | null> {
  return ((await own(store.get(ownKey(key))))?.body as ReadableStream<Uint8Array> | undefined) ?? null;
}

/** One of the scanner's own JSON objects, or null when there is none that can be read as an object. It wrote each
 *  itself, so its fields are taken as the type states. */
export async function readOwn<T extends object>(store: R2Bucket, key: OwnKey): Promise<T | null> {
  return (await readTagged<T>(store, key)).value;
}

/** `readOwn`, with the tag `replaceOwn` takes; null when there is no object. */
export async function readTagged<T extends object>(
  store: R2Bucket,
  key: OwnKey,
): Promise<{ readonly value: T | null; readonly etag: string | null }> {
  const held = await own(store.get(key));
  if (held === null) return { value: null, etag: null };
  const text = await own(held.text());
  let value: unknown = null;
  try {
    value = JSON.parse(text);
  } catch {
    // An object that is not JSON is as good as none.
  }
  return { value: isFields(value) ? (value as T) : null, etag: held.etag };
}

/** A body of a known length, as the file store and some tools need it: where the runtime has a stream that states its
 *  length, one is used. */
export function sized(deps: Deps, body: ReadableStream<Uint8Array>, bytes: number): ReadableStream<Uint8Array> {
  if (typeof FixedLengthStream !== "function") return body;
  const { readable, writable } = new FixedLengthStream(bytes);
  // A source that breaks off, or is not of its length, errors the readable side, where whoever reads it learns of it.
  deps.later(body.pipeTo(writable).catch(() => {}));
  return readable as ReadableStream<Uint8Array>;
}
