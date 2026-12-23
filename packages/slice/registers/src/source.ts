// Where a file's bytes come from: its source, asked a stretch at a time, or a document the record holds. Both are read
// from any offset on, so that a file of any size is read over as many runs as it takes.
import { type FetchRefusal, fetchAddress, readPublicAddress } from "@civicsmith/intake-fetch";
import { readForUse } from "@civicsmith/intake-file-safety";
import type { Id, Instant } from "@civicsmith/kernel-grammar";
import type { CallContext, ForeignCode } from "@civicsmith/kernel-ops";
import type { DirectedByNone, DirectingAct, Fetch } from "@civicsmith/kernel-provenance";
import type { RegistersState } from "./state.ts";
import { ANSWER_MS, MINUTE } from "./values.ts";
import type { Ranges } from "./zip.ts";

/** A body from an offset on: its next piece, `null` at its end, `"broken"` where it broke off. */
export type Stretch = {
  readonly begins: number;
  readonly next: () => Promise<Uint8Array | null | "broken">;
  readonly stop: () => Promise<void>;
};

/** What is known of a file as it is served. `strong` is the tag by which the rest of it may be asked for later. */
export type ServedFacts = {
  readonly bytes: number | null;
  readonly strong: string | null;
  readonly etag: string | null;
  readonly changed: string | null;
  readonly at: Instant;
  readonly servedBy: string | null;
  readonly made: Fetch | null;
};

/** Why nothing came. `later` says when it is worth asking again: the team's own pacing or pause, or a source that did
 *  not answer; `null` where asking again would end the same way. */
export type Unread = { readonly code: ForeignCode; readonly later: number | null; readonly counts: boolean };
export type Opening =
  | { readonly came: "served"; readonly facts: ServedFacts; readonly stretch: Stretch }
  | { readonly came: "unchanged" }
  | { readonly came: "nothing"; readonly unread: Unread };

/** Opens a file at an offset; `tag` is the strong tag of what was read of it before. */
export type OpenFile = (offset: number, tag: string | null) => Promise<Opening>;

const PIECE = 4_194_304;

// ---- a document of the record ----

/** Reads a document's file; where it is held out of use, why. */
export function fromDocument(state: RegistersState, ctx: CallContext, document: string): OpenFile {
  const read = (offset: number, length: number) =>
    readForUse(state.given.safety, ctx, document as Id<string>, null, { offset, length });
  return async (offset) => {
    const first = await read(offset, PIECE);
    if (!first.ok) {
      const isAway = first.code === "files_unavailable" || first.code === "file_absent";
      const waits = first.code === "file_not_in_use" && ("why" in first ? first.why : null) === "awaiting_scan";
      const later = isAway || waits ? state.now() + 2 * MINUTE : null;
      return { came: "nothing", unread: { code: first.code as string as ForeignCode, later, counts: isAway } };
    }
    const { size } = first.value;
    let at = offset;
    let held: Uint8Array | null = first.value.bytes;
    return {
      came: "served",
      facts: {
        bytes: size,
        strong: "held",
        etag: null,
        changed: null,
        at: state.instant(),
        servedBy: null,
        made: null,
      },
      stretch: {
        begins: offset,
        next: async () => {
          if (at >= size) return null;
          let piece = held;
          held = null;
          if (piece === null) {
            const more = await read(at, PIECE);
            if (!more.ok) return "broken";
            piece = more.value.bytes;
          }
          at += piece.length;
          return piece;
        },
        stop: async () => undefined,
      },
    };
  };
}

// ---- a source ----

/** Codes that say the team's own copy holds a fetch back, each waited out. */
const OURS: ReadonlySet<string> = new Set([
  "host_held",
  "unattended_paused",
  "member_gone",
  "browser_unread",
  "browser_down",
  "browser_full",
  "requests_spent",
]);

function unreadOf(state: RegistersState, refused: FetchRefusal): Unread {
  const code = refused.code as string as ForeignCode;
  const until = "until" in refused && typeof refused.until === "string" ? Date.parse(refused.until) : null;
  const wait = state.now() + (code === "host_held" ? MINUTE : 10 * MINUTE);
  if (OURS.has(code)) return { code, later: Math.max(until ?? wait, state.now() + 1000), counts: false };
  if (refused.code === "source_failed") return { code, later: until ?? state.now() + 2 * MINUTE, counts: true };
  if (refused.code === "source_refused") {
    const mayPass = refused.status === 429 || refused.status === 403 || refused.status >= 500;
    return { code, later: mayPass ? (until ?? state.now() + 15 * MINUTE) : null, counts: true };
  }
  return { code, later: null, counts: true };
}

export type Directed = DirectingAct | DirectedByNone;

/** Asks a file's own address, and no other route: an archive's copy is not the register as it stands. */
// canon:9xhdps — Every outbound fetch to another party's server is paced per host
// canon:rsmtt6 — The instance fetches only what the record's own state authorizes
export function fromAddress(
  state: RegistersState,
  ctx: CallContext,
  address: string,
  directedBy: Directed,
  unlessChanged: { readonly etag: string | null; readonly lastModified: string | null } | null = null,
): OpenFile {
  return async (offset, tag) => {
    const read = readPublicAddress(address);
    if (!read.ok)
      return { came: "nothing", unread: { code: read.code as string as ForeignCode, later: null, counts: true } };
    const answer = await fetchAddress(
      state.given.fetching,
      ctx,
      { address: read.value, directedBy, signIn: null },
      {
        routes: "publisher",
        mostBytes: Number.MAX_SAFE_INTEGER,
        answerWithinMs: ANSWER_MS,
        unlessChanged: offset === 0 ? unlessChanged : null,
        from: offset > 0 && tag !== null ? { offset, etag: tag } : null,
      },
    );
    if (!answer.ok) return { came: "nothing", unread: unreadOf(state, answer) };
    if (answer.value.answer === "unchanged") return { came: "unchanged" };
    const { body, observed, validators, made } = answer.value;
    const { etag, lastModified } = validators;
    return {
      came: "served",
      facts: {
        bytes: observed.statedBytes,
        strong: etag !== null && !etag.startsWith("W/") ? etag : null,
        etag,
        changed: lastModified,
        at: observed.at,
        servedBy: observed.servedBy,
        made,
      },
      stretch: {
        begins: body.begins,
        next: async () => {
          const piece = await body.next();
          return piece.ok ? piece.value : "broken";
        },
        stop: () => body.stop(),
      },
    };
  };
}

/** Reads ranges of a file by opening it at each. A range the source does not serve as asked reads as nothing. */
export const rangesOf =
  (open: OpenFile, tag: string | null): Ranges =>
  async (offset, length) => {
    const opened = await open(offset, tag);
    if (opened.came !== "served") return null;
    const { stretch } = opened;
    if (stretch.begins !== offset) {
      await stretch.stop();
      return null;
    }
    const pieces: Uint8Array[] = [];
    let size = 0;
    while (size < length) {
      const piece = await stretch.next();
      if (piece === "broken") return null;
      if (piece === null) break;
      pieces.push(piece);
      size += piece.length;
    }
    await stretch.stop();
    const all = new Uint8Array(Math.min(size, length));
    let at = 0;
    for (const piece of pieces) {
      const part = piece.subarray(0, all.length - at);
      all.set(part, at);
      at += part.length;
    }
    return all;
  };
