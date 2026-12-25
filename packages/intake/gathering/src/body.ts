// Taking a file in as its source sends it. One that is small is kept at once; a larger one in parts, so that what came
// before a call's time was over, or before the connection broke, needn't be asked for again where the source can say
// that the rest is of the same file.
import { type FileBegun, type FileKept, keptFiles } from "@civicsmith/intake-captured-files";
import type { Served } from "@civicsmith/intake-fetch";
import { BY_HAND, browserDown, type Came, LARGEST, nothing, overLimit, stoppedHere, triedBy } from "./nothing.ts";
import type { Held, Source } from "./requests.ts";
import type { State } from "./state.ts";

type Parts = Extract<Held, { readonly held: "parts" }>;
/** What came: the whole file; the parts so far, with why there are no more; or neither. */
export type TakenIn = { readonly file: FileKept } | { readonly came: Came };

/** The size of a part but the last, which is held in memory until it is whole. */
const PART = 8 * 1024 * 1024;
/** How long a file is read whose rest can't be asked for by itself, or of which this call has kept no part yet: past it
 *  the capture is given up as our own stop. */
const WHOLE = 10 * 60_000;

/** The tag by which the rest of a file can be asked for: a weak one doesn't say that the bytes are the same. */
const strong = (etag: string | null): string | null => (etag?.startsWith('"') === true ? etag : null);
/** From where a file broken off is taken up; `null` where it is asked for whole. */
export const fromOf = (held: Held | null) =>
  held?.held === "parts" && held.etag !== null && !held.all ? { offset: held.bytes, etag: held.etag } : null;

export async function* once(bytes: Uint8Array): AsyncIterable<Uint8Array> {
  yield bytes;
}
export function joined(pieces: readonly Uint8Array[], size: number): Uint8Array {
  const all = new Uint8Array(size);
  let at = 0;
  for (const piece of pieces) {
    all.set(piece, at);
    at += piece.length;
  }
  return all;
}
const stopped = (why: "files_unavailable" | "capture_stopped", held: Held | null): TakenIn => ({
  came: { came: "stopped", said: stoppedHere(why), held },
});

/** Reads what a source serves and keeps it, on from `before` where that is what the source goes on from. `stop` is when
 *  this call reads no more; `isShort` says that it is somebody's own, who waits for the answer. */
// canon:vpss8v — Capture is unconditional: the bytes are hashed, stored and receipted at once
export async function takeIn(
  state: State,
  served: Served,
  before: Held | null,
  stop: number,
  isShort: boolean,
): Promise<TakenIn> {
  const files = keptFiles(state.given.fileHold);
  const { body, through, observed, made } = served;
  const source: Source = { through, observed, made };
  const etag = strong(served.validators.etag);
  let begun: FileBegun | null = null;
  let parts = 0;
  let bytes = 0;
  if (before?.held === "parts") {
    if (body.begins > 0 && body.begins === before.bytes) ({ begun, parts, bytes } = before);
    else await files.drop(before.begun);
  }
  if (body.begins !== bytes) throw new TypeError("gathering: a file goes on from where it wasn't left");
  /** What the parts that are kept come to for a later call. */
  const kept = (): Parts | null =>
    begun === null || etag === null ? null : { held: "parts", source, begun, parts, bytes, etag, all: false };
  const drop = async (): Promise<void> => {
    if (begun !== null) await files.drop(begun);
  };
  const most = state.now() + WHOLE;
  const from = parts;
  /** Whether this call kept a part that a later one goes on from. */
  const isFurther = (): boolean => etag !== null && parts > from;
  let pieces: Uint8Array[] = [];
  let size = 0;
  /** Keeps what came since the last part as the next; answers what ends the taking in, `null` for nothing. */
  const keep = async (): Promise<TakenIn | null> => {
    begun ??= await files.begin(null, null);
    const put = await files.part(begun, parts, joined(pieces, size));
    if (!put.ok) {
      if (put.code === "files_unavailable") return stopped(put.code, kept());
      return { came: { came: "nothing", said: overLimit(put.code, source, bytes + size, observed.statedBytes) } };
    }
    if (put.value === null) throw new TypeError("gathering: a file's next part was not taken as its next");
    ({ parts, bytes } = put.value);
    pieces = [];
    size = 0;
    return null;
  };
  for (;;) {
    if (state.now() >= (isShort || isFurther() ? stop : most)) {
      await body.stop();
      const held = kept();
      if (held === null) await drop();
      if (!isShort && !isFurther()) return stopped("capture_stopped", held);
      return { came: { came: "more", doing: "fetching", held, isFurther: isFurther() } };
    }
    const next = await body.next();
    if (!next.ok) {
      const held = next.code === "body_too_large" ? null : kept();
      if (held === null) await drop();
      if (next.code === "browser_down")
        return { came: browserDown(state, next.fault, held, triedBy(source, next.code)) };
      if (next.code === "body_interrupted") {
        // canon:9vj5qy — A pacing refusal is a fact about the team's copy, never about the source
        const tried = triedBy(source, "source_failed");
        const { status } = observed;
        const said = nothing("source_failed", { reason: "unreachable", status, tried, next: BY_HAND });
        return { came: { came: "failed", said, held } };
      }
      const { statedBytes, limitBytes } = next;
      return {
        came: {
          came: "nothing",
          said: nothing(`over_limit_${LARGEST}`, { statedBytes, limitBytes, tried: triedBy(source, "body_too_large") }),
        },
      };
    }
    if (next.value === null) break;
    pieces.push(next.value);
    size += next.value.length;
    if (size < PART) continue;
    const ended = await keep();
    if (ended !== null) {
      await body.stop();
      return ended;
    }
  }
  if (begun === null) {
    const file = await files.keep(once(joined(pieces, size)), null);
    if (file.ok) return { file: file.value };
    if (file.code === "files_unavailable") return stopped(file.code, null);
    if (file.code === "digest_mismatch") throw new TypeError("gathering: a file was held to a digest nobody gave");
    return { came: { came: "nothing", said: overLimit(file.code, source, size, size) } };
  }
  const ended = size === 0 ? null : await keep();
  if (ended !== null) return ended;
  return whole(state, { held: "parts", source, begun, parts, bytes, etag, all: true }, stop);
}

/** Makes the whole of the parts, all of them here; a long file's may take more than one call. */
export async function whole(state: State, held: Parts, stop: number): Promise<TakenIn> {
  const files = keptFiles(state.given.fileHold);
  do {
    const made = await files.finish(held.begun);
    if (made.ok && made.value !== null) return { file: made.value };
    if (made.ok) continue;
    if (made.code === "files_unavailable") return stopped(made.code, held);
    // Its parts are held no more: it is asked for anew.
    if (made.code === "file_absent" || made.code === "digest_mismatch")
      return { came: { came: "more", doing: "fetching", held: null, isFurther: false } };
    return { came: { came: "nothing", said: overLimit(made.code, held.source, held.bytes, held.bytes) } };
  } while (state.now() < stop);
  return { came: { came: "more", doing: "keeping", held, isFurther: true } };
}
