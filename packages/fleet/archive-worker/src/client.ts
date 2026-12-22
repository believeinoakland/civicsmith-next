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
  StoredArchive,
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

type Bare<R> = R extends { readonly code: infer Code extends string }
  ? Exclude<Code, "over-limit" | "part-not-found">
  : never;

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

const isNotReached = (given: Fields, asked: StoredArchive | null): boolean =>
  given.ok === false &&
  (isIn(NOT_REACHED, given.code) ||
    (given.code === "part-not-found" && isCount(given.part) && given.part < (asked?.parts?.length ?? 0)) ||
    isOver(given, (key) => key === UPLOADED));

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
    return (
      isDigest(given.sha256) &&
      isCrc(given.crc32) &&
      given.size === size &&
      // canon:njnvtz — A file that cannot be cut out unambiguously is not filed at all, and the reason is named
      row.verdict === "ok" &&
      row.size === size &&
      (row.crc32 === null || row.crc32 === given.crc32)
    );
  // A row that is none has no place of its own to name.
  const index = isCount(row?.index) ? row.index : null;
  if (given.ok !== false || given.index !== index) return false;
  return isIn(UNCUT, given.code) || (given.code === "member-corrupt" && isIn(CORRUPT, given.detail));
}

type Reader = ReturnType<AnswerBody["getReader"]>;

/** The files of `rows`, as the frames of `body` bring them, given once. */
function membersOf(body: AnswerBody, rows: readonly PackedRow[]): AsyncIterable<PackedMember> {
  const reader = body.getReader();
  const members = framed(reader, rows);
  let begun = false;
  const given: AsyncIterator<PackedMember, void, void> = {
    next() {
      begun = true;
      return members.next();
    },
    async return() {
      // A generator that has not begun ends without running its `finally`, and the container would stay held.
      if (!begun) await reader.cancel().catch(() => {});
      return members.return();
    },
  };
  return { [Symbol.asyncIterator]: () => given };
}

/** The files of `rows`, read from their frames. The rows were sent in this order. */
async function* framed(reader: Reader, rows: readonly PackedRow[]): AsyncGenerator<PackedMember, void, void> {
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

type Response = Awaited<ReturnType<ArchiveWorkerBinding["fetch"]>>;

/** Who the headers say answered, or null where a build is written as none is. */
function whoIn({ headers }: Response): AnsweredBy | null {
  const stated = (name: string): string | null => {
    const value = headers.get(name);
    return value === null ? null : decodeURIComponent(value);
  };
  try {
    return { build: stated(HEADERS.build), image: stated(HEADERS.image) };
  } catch {
    return null;
  }
}

/** Lets go of an answer nobody will read, so that whoever sends it stops. */
async function dropped({ body }: Response): Promise<void> {
  await body
    ?.getReader()
    .cancel()
    .catch(() => {});
}

/** A request's body, or none where what the caller gave cannot be written as one: the worker then answers, and says who
 *  it is, that the request is malformed. */
function written(write: () => string): string {
  try {
    return write();
  } catch {
    return "";
  }
}

const lineOf = ({ key, parts, digest }: StoredArchive, format: PackedFormat, tar?: boolean): string =>
  `${JSON.stringify({ key, parts, digest, format, tar })}\n`;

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
        await dropped(response);
        return status === 200 ? unreadable : { ok: false, code: "worker-unreachable", status };
      }
      const by = whoIn(response);
      const framed = headers.get("content-type") === FRAMES;
      const taken = framed && by !== null ? take(response, by, null) : null;
      if (taken !== null) return taken;
      if (framed || by === null) {
        await dropped(response);
        return unreadable;
      }
      const given: unknown = await response.json();
      if (!isFields(given)) return unreadable;
      if (given.ok === false && given.code === "route-unknown") return { ...by, ok: false, code: "route-unknown" };
      return take(response, by, given) ?? unreadable;
    } catch (failure) {
      // A body that arrived whole and is not JSON is a parse error; anything else means that no answer arrived.
      if (failure instanceof SyntaxError) return unreadable;
      return { ok: false, code: "worker-unreachable", status: null };
    }
  }

  return {
    list: (archive, format) =>
      ask<Listed | Exclude<NotListed, Unanswered>>(
        PATHS.list,
        { method: "POST", body: written(() => lineOf(archive, format)) },
        (_response, by, given) => {
          if (given === null) return null;
          if (isListing(given, format)) return { ...by, ok: true, listing: given as unknown as PackedListing };
          if (!isNotReached(given, archive) && !isRefused(given)) return null;
          return { ...(given as unknown as NotReached | ArchiveRefused), ...by };
        },
      ),
    cut(archive, of, rows) {
      let inOrder: readonly PackedRow[] = [];
      // The rows may have been kept and read back, so they may be anything.
      const body = written(() => {
        if (!Array.isArray(rows)) return "";
        inOrder = [...rows].sort((a, b) => (a?.index ?? -1) - (b?.index ?? -1));
        return lineOf(archive, of.format, of.tar) + JSON.stringify(inOrder);
      });
      return ask<Cutting | Exclude<NotCut, Unanswered>>(PATHS.cut, { method: "POST", body }, (response, by, given) => {
        if (given === null) return response.body && { ...by, ok: true, members: membersOf(response.body, inOrder) };
        return isNotReached(given, archive) ? { ...(given as unknown as NotReached), ...by } : null;
      });
    },
    version: () =>
      ask<WorkerVersion>(PATHS.version, { method: "GET" }, (_response, by, given) =>
        given !== null && isVersion(given) ? { ...(given as unknown as WorkerVersion), ...by } : null,
      ),
  };
}
