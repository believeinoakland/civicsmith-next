// The client: each method is one request over the binding, and an answer is taken only in a shape the contract states,
// since the worker that answers may be another build. Part of the main program, so it imports no decoder.

import type {
  PackedAmbiguity,
  PackedCut,
  PackedFormat,
  PackedListing,
  PackedMember,
  PackedRefusal,
  PackedRow,
  PackedVerdict,
} from "@civicsmith/found-formats-container";
import type {
  AnswerBody,
  AnsweredBy,
  ArchiveRefused,
  ArchiveWorker,
  ArchiveWorkerBinding,
  Cutting,
  Listed,
  NotCut,
  NotListed,
  NotReached,
  RouteUnknown,
  Unanswered,
  WorkerVersion,
} from "../contract.ts";
import {
  Arriving,
  ENDED,
  ENDED_MAX,
  FRAME_HEAD,
  FRAMES,
  HEADERS,
  isCount,
  isDigest,
  isFields,
  lengthIn,
  PATHS,
  PIECE,
  WORKER,
} from "./wire.ts";

type Fields = Readonly<Record<string, unknown>>;

/** The members of a type of codes. Each table names every one, so a code added to a contract fails to compile here
 *  until the client knows it. */
type Table<Code extends string> = Readonly<Record<Code, true>>;
const isIn = (table: Readonly<Record<string, true>>, v: unknown): boolean =>
  typeof v === "string" && Object.hasOwn(table, v);

type Bare<R> = R extends { readonly code: infer Code extends string } ? Exclude<Code, "over-limit"> : never;

const NOT_REACHED: Table<Bare<NotReached>> = {
  "request-malformed": true,
  "store-not-bound": true,
  "reader-not-bound": true,
  "file-not-found": true,
  "file-unreadable": true,
  "digest-mismatch": true,
  "reader-busy": true,
  "reader-unavailable": true,
};
const REFUSED: Table<Exclude<Bare<ArchiveRefused>, "archive-ambiguous">> = {
  "not-the-format": true,
  "archive-truncated": true,
  "archive-corrupt": true,
  "archive-method-unsupported": true,
  "archive-encrypted": true,
  "multi-disk-unsupported": true,
};
const AMBIGUOUS: Table<PackedAmbiguity> = {
  "data-after-end": true,
  "sizes-disagree": true,
  "entry-carries-data": true,
};
const UPLOADED = "limit.archive.uploaded_bytes";
const LIMITS: Table<Extract<PackedRefusal, { readonly code: "over-limit" }>["key"]> = {
  "limit.archive.members": true,
  "limit.archive.directory": true,
  "limit.archive.name": true,
  "limit.archive.unpacked_bytes": true,
};
const VERDICTS: Table<PackedVerdict> = {
  ok: true,
  directory: true,
  symlink: true,
  "hard-link": true,
  special: true,
  "member-encrypted": true,
  "member-method-unsupported": true,
};
const KINDS: Table<PackedRow["kind"]> = { file: true, dir: true, symlink: true, "hard-link": true, special: true };
const ENCODINGS: Table<NonNullable<PackedRow["nameEncoding"]>> = {
  "utf-8": true,
  "windows-1252": true,
  "utf-16le": true,
};
// `ok` is no refusal, so a cut that says it is one is not taken.
const { ok: _, ...UNCUT_VERDICTS } = VERDICTS;
const UNCUT: Table<
  Exclude<Extract<PackedCut, { readonly ok: false }>["code"], "over-inline-bound" | "member-corrupt">
> = { ...UNCUT_VERDICTS, "row-invalid": true, "source-unreadable": true };
const CORRUPT: Table<Extract<PackedCut, { readonly code: "member-corrupt" }>["detail"]> = {
  "crc-mismatch": true,
  "decode-failed": true,
};

const isTextOrNull = (v: unknown): boolean => v === null || typeof v === "string";
const isCrc = (v: unknown): boolean => isCount(v) && v <= 0xffffffff;
const HEX = /^([0-9a-f]{2})*$/;

const isOver = (given: Fields, isKey: (key: unknown) => boolean): boolean =>
  given.code === "over-limit" && isKey(given.key) && isCount(given.limit) && given.final === true;

const isNotReached = (given: Fields): boolean =>
  given.ok === false && (isIn(NOT_REACHED, given.code) || isOver(given, (key) => key === UPLOADED));

const isRefused = (given: Fields): boolean =>
  given.ok === false &&
  (isIn(REFUSED, given.code) ||
    (given.code === "archive-ambiguous" && isIn(AMBIGUOUS, given.detail)) ||
    isOver(given, (key) => isIn(LIMITS, key)));

const isRow = (row: unknown, index: number): row is PackedRow =>
  isFields(row) &&
  row.index === index &&
  typeof row.nameRaw === "string" &&
  HEX.test(row.nameRaw) &&
  isTextOrNull(row.name) &&
  (row.nameEncoding === null || isIn(ENCODINGS, row.nameEncoding)) &&
  isCount(row.nameShared) &&
  typeof row.pathUnsafe === "boolean" &&
  isIn(KINDS, row.kind) &&
  isCount(row.size) &&
  (row.crc32 === null || isCrc(row.crc32)) &&
  isTextOrNull(row.modified) &&
  isCount(row.offset) &&
  isIn(VERDICTS, row.verdict);

const isListing = (given: Fields, format: PackedFormat): boolean =>
  given.ok === true &&
  given.format === format &&
  typeof given.tar === "boolean" &&
  Array.isArray(given.entries) &&
  given.entries.every(isRow) &&
  given.count === given.entries.length &&
  given.declaredTotal === given.entries.reduce((sum: number, row: PackedRow) => sum + row.size, 0);

const isVersion = (given: Fields): boolean =>
  given.ok === true &&
  given.worker === WORKER &&
  isFields(given.bound) &&
  typeof given.bound.store === "boolean" &&
  typeof given.bound.reader === "boolean" &&
  isCount(given.archiveBytes);

/** Whether `given` is how the cut of `row` may have ended, `size` bytes of it having arrived. */
function isEnding(given: unknown, row: PackedRow, size: number): given is PackedCut {
  if (!isFields(given)) return false;
  if (given.ok === true)
    return isDigest(given.sha256) && isCrc(given.crc32) && given.size === size && row.size === size;
  // A row that is none has no place of its own to name.
  const index = isCount(row?.index) ? row.index : null;
  if (given.ok !== false || given.index !== index) return false;
  return isIn(UNCUT, given.code) || (given.code === "member-corrupt" && isIn(CORRUPT, given.detail));
}

/** The files of `rows`, as the frames of `body` bring them. The rows were sent in this order. */
async function* membersOf(body: AnswerBody, rows: readonly PackedRow[]): AsyncGenerator<PackedMember, void, void> {
  const reader = body.getReader();
  const arriving = new Arriving(async () => {
    const { done, value } = await reader.read();
    return done ? null : (value ?? new Uint8Array(0));
  });
  let broken = false;
  try {
    for (const row of rows) {
      let settle: (cut: PackedCut) => void = () => {};
      const done = new Promise<PackedCut>((resolve) => {
        settle = resolve;
      });
      let ended = false;
      let size = 0;
      let left = 0;
      const end = (cut: PackedCut): null => {
        ended = true;
        settle(cut);
        return null;
      };
      const arrive = async (): Promise<Uint8Array | null> => {
        while (left === 0) {
          const head = await arriving.take(FRAME_HEAD);
          const length = lengthIn(head.subarray(1));
          if (head[0] === ENDED && length <= ENDED_MAX) {
            const cut: unknown = JSON.parse(new TextDecoder().decode(await arriving.take(length)));
            if (!isEnding(cut, row, size)) throw new Error("no ending of this cut");
            return end(cut);
          }
          if (head[0] !== PIECE) throw new Error("no such frame");
          left = length;
        }
        const piece = await arriving.some(left);
        if (piece === null) throw new Error("cut short");
        left -= piece.length;
        size += piece.length;
        return piece;
      };
      const next = async (): Promise<Uint8Array | null> => {
        if (ended) return null;
        try {
          if (!broken) return await arrive();
        } catch {
          // Whatever went wrong, nothing after it can be told from what it is.
          broken = true;
        }
        return end({ ok: false, code: "source-unreadable", index: isCount(row?.index) ? row.index : null });
      };
      // The first frame is read ahead, so a row refused unread is known to be so before its bytes are asked for.
      const first = await next();
      const chunks = (async function* () {
        for (let piece = first; piece !== null; piece = await next()) yield piece;
      })();
      try {
        yield { row, chunks, done };
      } finally {
        await chunks.return();
        while ((await next()) !== null);
      }
    }
    // The container is free for the next archive once its answer has ended.
    if (!broken) await arriving.some(1).catch(() => null);
  } finally {
    await reader.cancel().catch(() => {});
  }
}

const stated = (value: string | null): string | null => (value === null ? null : decodeURIComponent(value));

type Response = Awaited<ReturnType<ArchiveWorkerBinding["fetch"]>>;

export function archiveWorker(binding: ArchiveWorkerBinding | null | undefined): ArchiveWorker {
  /** Sends one request and gives what `take` makes of an answer of ours, or, where it makes nothing of it, says so. */
  async function ask<Answer>(
    path: string,
    init: { method: string; body?: string },
    take: (response: Response, by: AnsweredBy, given: Fields | null) => Answer | null,
  ): Promise<Answer | RouteUnknown | Unanswered> {
    if (!binding) return { ok: false, code: "worker-absent" };
    const unreadable = { ok: false, code: "answer-unreadable" } as const;
    try {
      const response = await binding.fetch(`https://${WORKER}${path}`, init);
      const { status, headers } = response;
      if (headers.get(HEADERS.by) !== WORKER) {
        await response.body
          ?.getReader()
          .cancel()
          .catch(() => {});
        return status === 200 ? unreadable : { ok: false, code: "worker-unreachable", status };
      }
      const by = { build: stated(headers.get(HEADERS.build)), image: stated(headers.get(HEADERS.image)) };
      if (headers.get("content-type") === FRAMES) return take(response, by, null) ?? unreadable;
      const given: unknown = await response.json();
      if (!isFields(given)) return unreadable;
      if (given.ok === false && given.code === "route-unknown") return { ...by, ok: false, code: "route-unknown" };
      return take(response, by, given) ?? unreadable;
    } catch (failure) {
      // A body that arrived whole and is not JSON is a parse error, and a build that is none a malformed address;
      // anything else means that no answer arrived.
      if (failure instanceof SyntaxError || failure instanceof URIError) return unreadable;
      return { ok: false, code: "worker-unreachable", status: null };
    }
  }

  const query = (fields: Readonly<Record<string, string>>): string => new URLSearchParams(fields).toString();

  return {
    list: ({ key, digest }, format) =>
      ask<Listed | Exclude<NotListed, Unanswered>>(
        `${PATHS.list}?${query({ key, digest, format })}`,
        { method: "POST" },
        (_response, by, given) => {
          if (given === null) return null;
          if (isListing(given, format)) return { ...by, ok: true, listing: given as unknown as PackedListing };
          if (!isNotReached(given) && !isRefused(given)) return null;
          return { ...(given as unknown as NotReached | ArchiveRefused), ...by };
        },
      ),
    cut: ({ key, digest }, { format, tar }, rows) => {
      const inOrder = [...rows].sort((a, b) => (a?.index ?? -1) - (b?.index ?? -1));
      return ask<Cutting | Exclude<NotCut, Unanswered>>(
        `${PATHS.cut}?${query({ key, digest, format, tar: String(tar) })}`,
        { method: "POST", body: JSON.stringify(inOrder) },
        ({ body }, by, given) => {
          if (given === null) return body && { ...by, ok: true, members: membersOf(body, inOrder) };
          return isNotReached(given) ? { ...(given as unknown as NotReached), ...by } : null;
        },
      );
    },
    version: () =>
      ask<WorkerVersion>(PATHS.version, { method: "GET" }, (_response, by, given) =>
        given !== null && isVersion(given) ? { ...(given as unknown as WorkerVersion), ...by } : null,
      ),
  };
}
