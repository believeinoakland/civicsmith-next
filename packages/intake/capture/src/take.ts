// Taking in a file as it arrives: hashed as it comes, kept under its digest, held to the size of its kind, and never
// held whole in memory; and broken off where the time runs out, to be taken up again.
import { type Sha256Hex, type Sha256Snapshot, startSha256 } from "@civicsmith/kernel-grammar";
import type { OverLimit, SizedKind } from "../contract.ts";
import { keep, type Piece, readHeld, readPieces, UPLOAD_PART_BYTES } from "./keep.ts";
import {
  CAPTURE_LIMITS,
  charsetOf,
  isShell,
  LARGEST,
  type Opened,
  PAGE_READ_MAX,
  pageText,
  type Shown,
  shownBy,
  shownByHead,
} from "./kinds.ts";
import type { CaptureState } from "./state.ts";

/** A file taken in: its digest and size, the parts it is held in where it came in more than one, and what it is. */
export type Taken = {
  readonly capture: Sha256Hex;
  readonly bytes: number;
  readonly parts: readonly Piece[];
  readonly sized: SizedKind;
  readonly archive: Opened | null;
  /** For a page: the character set it was read by, and whether it is only an application's shell. */
  readonly page: { readonly charset: string | null; readonly shell: boolean } | null;
};

/** A file part of which has come: the parts kept and the digest so far. */
export type Partly = { readonly parts: readonly Piece[]; readonly bytes: number; readonly hash: Sha256Snapshot };

/** The file is over the largest of its kind that is taken in. */
export type Over = { readonly over: SizedKind; readonly limit: number };

export type TakeEnd =
  | { readonly took: Taken; readonly text: string | null; readonly format: Shown["format"] }
  | Over
  | { readonly partly: Partly; readonly why: "time" | "interrupted" }
  | "files_unavailable";

export const overCode = ({ over }: Over): OverLimit => `over_limit_${over}`;

/** Holds a size to the largest file of its kind. */
// canon:rvqh7x — A document over its kind's published limit is refused before it is added, with its size and the limit, never silently truncated
export const overOf = (sized: SizedKind, bytes: number): Over | null =>
  bytes > CAPTURE_LIMITS[sized] ? { over: sized, limit: CAPTURE_LIMITS[sized] } : null;

/** The next piece of a file, `null` at its end, or that it broke off. */
export type Pieces = () => Promise<Uint8Array | null | "interrupted">;

/** A file as its pieces are asked for, and a way to say that no more of it will be. */
export const piecesOf = (
  file: AsyncIterable<Uint8Array>,
): { readonly next: Pieces; readonly stop: () => Promise<void> } => {
  const each = file[Symbol.asyncIterator]();
  return {
    next: async () => {
      const next = await each.next();
      return next.done === true ? null : next.value;
    },
    stop: async () => void (await each.return?.()),
  };
};

const joined = (pieces: readonly Uint8Array[], size: number): Uint8Array => {
  if (pieces.length === 1 && pieces[0]?.length === size) return pieces[0];
  const whole = new Uint8Array(size);
  let at = 0;
  for (const piece of pieces) {
    whole.set(piece, at);
    at += piece.length;
  }
  return whole;
};

export type TakeHow = {
  /** The work the file is taken in for, which keeps it until it is named (`keep`). */
  readonly holder: string;
  readonly mediaType: string | null;
  /** The size stated, where one was, for a file that says what it is only at its end. */
  readonly stated: number | null;
  /** When to break off, keeping what came; `null` to go on to the end. */
  readonly until: number | null;
  readonly from: Partly | null;
  /** The address the file is of, by which a page's own marks are told. */
  readonly address: string | null;
};

/** Takes a file in to its end. A small one is kept whole under its digest; a larger one in parts, made whole later. */
// canon:vpss8v — Capture is unconditional: the bytes are hashed, stored and receipted at once
// canon:pwc60v — A Worker has a 128 MB memory ceiling
export async function takeIn(state: CaptureState, next: Pieces, how: TakeHow): Promise<TakeEnd> {
  const stream = how.from === null ? startSha256() : startSha256(how.from.hash);
  const parts: Piece[] = [...(how.from?.parts ?? [])];
  let bytes = how.from?.bytes ?? 0;
  let pending: Uint8Array[] = [];
  let held = 0;
  let sized: SizedKind | null = null;
  let judged = parts.length > 0;

  const flush = async (size: number): Promise<boolean> => {
    const all = joined(pending, held);
    const part = all.slice(0, size);
    const capture = await keep(state, part, how.holder);
    if (capture === "files_unavailable") return false;
    parts.push({ capture, bytes: size });
    stream.update(part);
    const rest = all.slice(size);
    pending = rest.length === 0 ? [] : [rest];
    held = rest.length;
    return true;
  };

  for (;;) {
    const piece = await next();
    if (piece === "interrupted") {
      if (parts.length === 0) return { partly: { parts: [], bytes: 0, hash: startSha256().snapshot() }, why: piece };
      return { partly: { parts, bytes: bytes - held, hash: stream.snapshot() }, why: "interrupted" };
    }
    if (piece === null) break;
    if (piece.length === 0) continue;
    pending.push(piece);
    held += piece.length;
    bytes += piece.length;
    // canon:63h1kb — Before a file is added, each kind's largest file read whole is stated, and a file over it is refused, never half-read
    if (!judged && held >= Math.min(UPLOAD_PART_BYTES, 65_536)) {
      const all = joined(pending, held);
      pending = [all];
      sized = await shownByHead(all, how.stated, how.mediaType);
      judged = true;
    }
    const most = sized === null ? LARGEST : CAPTURE_LIMITS[sized];
    if (bytes > most || (how.stated !== null && sized !== null && how.stated > most))
      return { over: sized ?? "archive", limit: most };
    while (held > UPLOAD_PART_BYTES) if (!(await flush(UPLOAD_PART_BYTES))) return "files_unavailable";
    if (how.until !== null && state.now() >= how.until)
      return { partly: { parts, bytes: bytes - held, hash: stream.snapshot() }, why: "time" };
  }
  if (parts.length === 0) {
    const whole = joined(pending, held);
    const capture = await keep(state, whole, how.holder);
    if (capture === "files_unavailable") return "files_unavailable";
    return judgeTaken(state, { capture, bytes, parts: [] }, whole, how);
  }
  if (held > 0 && !(await flush(held))) return "files_unavailable";
  return judgeTaken(state, { capture: stream.digest(), bytes, parts }, null, how);
}

/** Says what a file is once all of it is held, or that it is over the largest of its kind. */
export async function judgeTaken(
  state: CaptureState,
  file: Pick<Taken, "capture" | "bytes" | "parts">,
  whole: Uint8Array | null,
  how: Pick<TakeHow, "mediaType" | "address">,
): Promise<Exclude<TakeEnd, { readonly partly: Partly }>> {
  const read = async (offset: number, length: number): Promise<Uint8Array> => {
    if (whole !== null) return whole.subarray(offset, offset + length);
    const held =
      file.parts.length > 0
        ? await readPieces(state, file.parts, offset, length)
        : await readHeld(state, file.capture, offset, length);
    return held ?? new Uint8Array(0);
  };
  const shown: Shown | "unreadable" = await shownBy({ size: file.bytes, read }, how.mediaType, file.bytes);
  if (shown === "unreadable") return "files_unavailable";
  const over = overOf(shown.sized, file.bytes);
  if (over !== null) return over;
  const { sized, archive, format } = shown;
  if (!shown.page) return { took: { ...file, sized, archive, page: null }, text: null, format };
  const bytes = whole ?? (await read(0, Math.min(file.bytes, PAGE_READ_MAX)));
  if (bytes.length !== file.bytes) return "files_unavailable";
  const charset = charsetOf(how.mediaType);
  const text = pageText(bytes, charset);
  const page = { charset, shell: text !== null && isShell(text, how.address) };
  return { took: { ...file, sized, archive, page }, text, format };
}
