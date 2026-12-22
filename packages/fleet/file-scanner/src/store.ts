// The team's file store as the scanner uses it: stored files read as duplicates, each checked against its digest as it
// streams, and the only objects the scanner writes, its own.

import { createHash } from "node:crypto";
import type { Refused, StoredObject, Target, TargetCode } from "../contract.ts";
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
  await store.put(ownKey(key), body);
}

/** The one delete the scanner makes, held as `writeOwn` is. */
export async function deleteOwn(store: R2Bucket, key: OwnKey): Promise<void> {
  await store.delete(ownKey(key));
}

/** One of the scanner's own JSON objects, or null when there is none that can be read as an object. It wrote each
 *  itself, so its fields are taken as the type states. */
export async function readOwn<T extends object>(store: R2Bucket, key: OwnKey): Promise<T | null> {
  const held = await store.get(key);
  if (held === null) return null;
  try {
    const value: unknown = JSON.parse(await held.text());
    return isFields(value) ? (value as T) : null;
  } catch {
    return null;
  }
}

/** A body of a known length, as the file store and some tools need it: where the runtime has a stream that states its
 *  length, one is used. */
export function sized(body: ReadableStream<Uint8Array>, bytes: number): ReadableStream<Uint8Array> {
  if (typeof FixedLengthStream !== "function") return body;
  const { readable, writable } = new FixedLengthStream(bytes);
  // A source that breaks off, or is not of its length, errors the readable side, where whoever reads it learns of it.
  body.pipeTo(writable).catch(() => {});
  return readable as ReadableStream<Uint8Array>;
}
