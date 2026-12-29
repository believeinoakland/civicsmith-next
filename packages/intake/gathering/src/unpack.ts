// Opening the archives that wait, and cutting their files, each filed by itself: the work of `capture-unpack`. The
// states, and what is counted, are the tables in the head of `state.ts`.
import { type ArchiveRow, cutPacked, type PackedRow, streamMember } from "@civicsmith/found-formats-container";
import { boundOf, platformFigures } from "@civicsmith/found-runtime-limits";
import { CAPTURE_LIMITS, type DocumentFiling, documentFacts, judgeFiling } from "@civicsmith/intake-capture";
import { keptFiles, letFilesGo, nameFile } from "@civicsmith/intake-captured-files";
import { keepDocumentPlace } from "@civicsmith/intake-member-sign-ins";
import { type Id, type Instant, type Sha256Hex } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import { receiptsOf } from "@civicsmith/kernel-provenance";
import { type Row, sql, type Transaction } from "@civicsmith/kernel-store";
import type * as C from "../contract.ts";
import { type ArchiveFormat, archiveFormat, rangesOf } from "./archives.ts";
import type { Work } from "./consumers.ts";
import { withoutEnding } from "./entries.ts";
import { fileKept, PLAIN } from "./filing.ts";
import { type EntryStated, list, type Stopped, unanswered, unread, workerFor } from "./listing.ts";
import { begin, ended, holdOff, orNull, type Rows, rowsIn, runIn, type State } from "./state.ts";
import { ARCHIVE, BEGUN, ENTRY, SOUND } from "./tables.ts";
import { accept, refuse } from "./values.ts";

const MINUTE = 60_000;
const HOUR = 60 * MINUTE;
const DAY = 24 * HOUR;
/** A claim outlives the longest call: the platform ends an alarm's after a quarter of an hour. */
// canon:amzw46 — A claim carries its time and expires by itself
const CLAIM = 20 * MINUTE;
/** A call takes up no more files after so long. No more of it can have gone in computing, so what the platform allows
 *  of that is never spent by the number of files. */
const CALL = platformFigures.cpuMs / 2;
/** How often work may be cut off before it is taken up only a day later, and each time a day later still. */
const CUT_OFF = 3;
const OPEN = "open";
const cutting = (place: number): string => `cut:${place}`;

type Archive = {
  readonly document: Id<string>;
  readonly capture: Sha256Hex;
  readonly format: ArchiveFormat | null;
  readonly tar: boolean;
  readonly large: boolean;
};
const archiveFrom = (row: Row): Archive =>
  ({ ...row, format: orNull(row.format), tar: Number(row.tar) === 1, large: Number(row.large) === 1 }) as Archive;

/** The archive to be taken up first, and when, `null` for none: of those that may be now the one that has waited longest,
 *  and else the first that may be later. */
function first(
  state: State,
  rows: Rows,
): { readonly archive: Archive; readonly at: string; readonly due: boolean } | null {
  const now = state.instant();
  const isWorker = state.given.largeArchives === null ? 0 : 1;
  const [row] = rows(
    sql`SELECT a.*, b.until, b.until IS NULL OR b.until <= ${now} AS due FROM ${ARCHIVE} a JOIN ${SOUND} s ON s.document = a.document
      LEFT JOIN ${BEGUN} b ON b.document = a.document AND b.work = 'open'
      WHERE (a.state = 'waiting' AND (a.waits IN ('not_opened', 'needs_memory', 'stopped_here') OR (a.waits = 'no_archive_worker' AND ${isWorker} = 1)))
        OR (a.state = 'listed' AND EXISTS (SELECT 1 FROM ${ENTRY} e WHERE e.document = a.document AND e.state = 'waiting'))
      ORDER BY due DESC, CASE WHEN due THEN a.since ELSE b.until END, a.document LIMIT 1`,
  );
  if (row === undefined) return null;
  const due = Number(row.due) === 1;
  return { archive: archiveFrom(row), at: String(due ? row.since : row.until), due };
}

/** Counts a piece of work as begun. From the third time that it was cut off on, it isn't taken up again for a day, then
 *  two, and so on, whatever becomes of this call; until then it is held off as `until` says. Answers whether it is let be
 *  so. */
// canon:p5p0rd — Every part of the system that runs unattended assumes it can be stopped at any instant
function count(state: State, tx: Transaction, document: string, work: string, until: Instant | null): boolean {
  const over = begin(tx, document, work) - CUT_OFF;
  const then = over < 0 ? until : state.from((over + 1) * DAY);
  runIn(tx, sql`UPDATE ${BEGUN} SET until = ${then} WHERE document = ${document} AND work = ${work}`);
  return over >= 0;
}

// canon:pnt2q9 — Work beyond a consumer's batch is ordered by what it serves
export const openArchives: Work = {
  wake: (state) => {
    const next = first(state, state.rows);
    return next === null ? null : Date.parse(next.at);
  },
  run: async (state, ctx) => {
    const stop = state.now() + CALL;
    let taken = 0;
    while (taken === 0 || state.now() < stop) {
      const archive = take(state, ctx);
      if (archive === null) break;
      await work(state, ctx, archive, stop);
      taken += 1;
    }
    return taken > 0;
  },
};
/** Claims the archive that has waited longest. */
// canon:c4p7nt — Overlapping executions are normal; an operation that can create something first takes a self-expiring claim
function take(state: State, ctx: CallContext): Archive | null {
  const taken = state.transact(ctx, (tx) => {
    const next = first(state, rowsIn(tx));
    if (next?.due !== true) return refuse("none");
    const { document } = next.archive;
    // Nothing would be written of a call that is cut off, so why the archive waits after it is written now.
    if (count(state, tx, document, OPEN, state.from(CLAIM))) waitFor(state, tx, document, "stopped_here");
    return accept(next.archive);
  });
  return taken.ok ? taken.value : null;
}

async function work(state: State, ctx: CallContext, archive: Archive, stop: number): Promise<void> {
  const { document } = archive;
  const isListed = state.rows(sql`SELECT 1 FROM ${ENTRY} WHERE document = ${document} LIMIT 1`).length > 0;
  const now = isListed ? archive : await opened(state, ctx, archive);
  const stopped = "stopped" in now ? now : await cut(state, ctx, now, stop);
  state.transact(ctx, (tx) => accept(end(state, tx, document, stopped)));
}

/** Writes why an archive waits: since now, or since it first did for that. */
const waitFor = (state: State, tx: Transaction, document: string, why: C.ArchiveWaits["why"]): void =>
  void runIn(
    tx,
    sql`UPDATE ${ARCHIVE} SET state = 'waiting', waits = ${why}, since = CASE WHEN waits = ${why} THEN since ELSE ${state.instant()} END WHERE document = ${document}`,
  );
/** Writes how a call at an archive ended, and gives up its claim. `null` where nothing stopped it. */
function end(state: State, tx: Transaction, document: string, stopped: Stopped | null): void {
  const [archive] = runIn(tx, sql`SELECT waits FROM ${ARCHIVE} WHERE document = ${document}`);
  ended(tx, document, OPEN);
  // Its document was removed meanwhile; or its bytes were found unsound, and then what was read of them says nothing.
  if (archive === undefined || archive.waits === "file_unsound") return;
  switch (stopped?.stopped) {
    case undefined: {
      // What is left was cut off too often: the archive is taken up again when the first of that may be.
      const [left] = runIn(
        tx,
        sql`SELECT min(coalesce(c.until, '')) AS at FROM ${ENTRY} e LEFT JOIN ${BEGUN} c ON c.document = e.document AND c.work = 'cut:' || e.place
          WHERE e.document = ${document} AND e.state = 'waiting'`,
      );
      if (left?.at == null || left.at === "") return;
      waitFor(state, tx, document, "stopped_here");
      return holdOff(tx, document, OPEN, String(left.at) as Instant);
    }
    case "no_archive":
      runIn(tx, sql`DELETE FROM ${ARCHIVE} WHERE document = ${document}`);
      runIn(tx, sql`DELETE FROM ${SOUND} WHERE document = ${document}`);
      return;
    // canon:njnvtz — A file that cannot be cut out unambiguously is not filed at all, and the reason is named
    case "refused":
      runIn(tx, sql`DELETE FROM ${ENTRY} WHERE document = ${document}`);
      letFilesGo(state.given.fileHold, tx, { document: document as Id<string>, as: "entry" }, null);
      runIn(
        tx,
        sql`UPDATE ${ARCHIVE} SET state = 'refused', waits = NULL, since = NULL, refused = ${stopped.why}, refused_limit = ${stopped.limit} WHERE document = ${document}`,
      );
      return;
    // canon:e7qaa1 — What cannot be established about held bytes is undetermined with its reason, never repaired by guess
    case "unsound":
      return waitFor(state, tx, document, "file_unsound");
    // canon:9vj5qy — A pacing refusal is a fact about the team's copy, never about the source
    case "unreached":
      waitFor(state, tx, document, "stopped_here");
      return holdOff(tx, document, OPEN, state.from(HOUR));
    // canon:k2b07q — An archive that needs more memory than the main program has is read in a container, and until then waits and says so
    case "waits":
      waitFor(state, tx, document, stopped.why);
      runIn(tx, sql`UPDATE ${ARCHIVE} SET large = 1 WHERE document = ${document}`);
      // A worker that this installation has, and that isn't there now, is asked again as one that doesn't answer.
      holdOff(tx, document, OPEN, state.from(HOUR));
  }
}

// ---- opening ----

/** Lists the files of an archive and writes them, or answers what stopped it. */
async function opened(state: State, ctx: CallContext, archive: Archive): Promise<Archive | Stopped> {
  const { document, capture } = archive;
  const files = keptFiles(state.given.fileHold);
  const file = files.known(capture);
  if (file === null) return { stopped: "unsound" };
  // An archive too deep inside others is known before anything of it is read.
  const judged = judgeFiling(state.given.captureHold, ctx, filingOf(archive, "document", null, "0"));
  if (!judged.ok) {
    if (judged.code === "container_too_deep") return TOO_DEEP;
    // Its document is held no more, and so there is nothing to open.
    if (judged.code === "document_unknown") return { stopped: "no_archive" };
    throw new TypeError(`gathering: a file cut from an archive could not be filed (${judged.code})`);
  }
  const format = archive.format ?? (await archiveFormat(state, file));
  if (format === null) return unread(state, capture);
  if (format === "no") return { stopped: "no_archive" };
  const found = await list(state, capture, file.bytes, format, archive.large);
  if (found.stopped !== null) return found;
  const { entries, tar, large } = found;
  const written = state.transact(ctx, (tx) => {
    const [now] = runIn(tx, sql`SELECT waits FROM ${ARCHIVE} WHERE document = ${document}`);
    // What was read proved meanwhile not to be the file's bytes.
    if (now?.waits === "file_unsound") return refuse("unsound");
    for (const entry of entries) write(tx, document, entry);
    const [row] = runIn(
      tx,
      sql`UPDATE ${ARCHIVE} SET state = 'listed', waits = NULL, format = ${format}, tar = ${tar ? 1 : 0}, large = ${large ? 1 : 0} WHERE document = ${document} RETURNING *`,
    );
    // Removed while it was read: nothing is written of it.
    if (row === undefined) return refuse("gone");
    holdOff(tx, document, OPEN, state.from(CLAIM));
    return accept(archiveFrom(row));
  });
  return written.ok ? written.value : { stopped: written.code === "unsound" ? "unsound" : "no_archive" };
}
const TOO_DEEP: Stopped = {
  stopped: "refused",
  why: "container_too_deep",
  limit: boundOf("archive", "depth"),
};
const write = (tx: Transaction, document: string, entry: EntryStated): void =>
  void runIn(
    tx,
    sql`INSERT INTO ${ENTRY} (document, place, name, bytes, state, why, limit_at, what, listed)
      VALUES (${document}, ${entry.place}, ${entry.name}, ${entry.bytes}, ${entry.state}, ${entry.why}, ${entry.limit}, ${entry.what}, ${entry.listed === null ? null : JSON.stringify(entry.listed)})`,
  );

// ---- cutting ----

type Waiting = { readonly place: number; readonly name: string | null; readonly listed: ArchiveRow | PackedRow };
/** How one cut out of either kind of archive ended. */
type Cut =
  | { readonly ok: true; readonly sha256: string }
  | { readonly ok: false; readonly code: string; readonly limit?: number };
type Member = { readonly chunks: AsyncIterable<Uint8Array>; readonly done: Promise<Cut> };
type Means = { readonly means: "here" | "worker"; readonly members: AsyncIterable<Member> };

/** The entries that can be cut now: those cut off too often wait. */
const waiting = (state: State, document: string): readonly Waiting[] =>
  state
    .rows(
      sql`SELECT e.place, e.name, e.listed FROM ${ENTRY} e LEFT JOIN ${BEGUN} c ON c.document = e.document AND c.work = 'cut:' || e.place
        WHERE e.document = ${document} AND e.state = 'waiting' AND (c.until IS NULL OR c.until <= ${state.instant()}) ORDER BY e.place`,
    )
    .map(({ place, name, listed }) => ({
      place: Number(place),
      name: orNull(name),
      listed: JSON.parse(String(listed)),
    }));

/** Cuts and files what waits of an archive, here as far as there is the memory, and else by the archive worker. */
// canon:5amcbs — A file cut out unambiguously is its own capture, carrying the archive's grade unchanged
async function cut(state: State, ctx: CallContext, archive: Archive, stop: number): Promise<Stopped | null> {
  if (!archive.large) {
    const here = await cutBy(state, ctx, archive, stop, async (rows) => ({
      means: "here",
      members: membersHere(state, archive, rows),
    }));
    if (here !== "too_large") return here;
    state.transact(ctx, (tx) =>
      accept(runIn(tx, sql`UPDATE ${ARCHIVE} SET large = 1 WHERE document = ${archive.document}`)),
    );
  }
  const left = await cutBy(state, ctx, archive, stop, async (rows) => {
    const large = workerFor(state, archive.capture);
    if (large === null) return { stopped: "waits", why: "no_archive_worker" };
    const of = { format: archive.format as Exclude<ArchiveFormat, "zip">, tar: archive.tar };
    const answer = await large.worker.cut(large.archive, of, rows as readonly PackedRow[]);
    if (!answer.ok) return unanswered(state, archive.capture, answer);
    return { means: "worker", members: answer.members };
  });
  return left === "too_large" ? { stopped: "waits", why: "needs_memory" } : left;
}
function membersHere(state: State, archive: Archive, rows: Parameters<typeof cutPacked>[2] | readonly ArchiveRow[]) {
  const file = keptFiles(state.given.fileHold).known(archive.capture);
  const ranges = rangesOf(state, { capture: archive.capture, bytes: file?.bytes ?? 0 });
  const { format, tar } = archive;
  if (format !== "zip" && format !== null)
    return cutPacked(ranges, { format, tar }, rows as readonly PackedRow[]) as AsyncIterable<Member>;
  return (async function* (): AsyncGenerator<Member> {
    for (const row of rows) yield streamMember(ranges, row as ArchiveRow);
  })();
}

async function cutBy(
  state: State,
  ctx: CallContext,
  archive: Archive,
  stop: number,
  begun: (rows: readonly PackedRow[]) => Promise<Means | Stopped>,
): Promise<Stopped | "too_large" | null> {
  const { document, capture } = archive;
  const wanted = waiting(state, document);
  if (wanted.length === 0) return null;
  const by = await begun(wanted.map(({ listed }) => listed as PackedRow));
  if ("stopped" in by) return by;
  const { filing, unnamed } = await sayingOf(state, ctx, archive);
  const settle = (place: number, work: (tx: Transaction) => void) =>
    state.transact(ctx, (tx) => {
      ended(tx, document, cutting(place));
      return accept(work(tx));
    });
  state.transact(ctx, (tx) => {
    runIn(
      tx,
      // Why it waited, and since when, stands beside that until a file of it is settled: it may wait on for the same.
      sql`UPDATE ${ARCHIVE} SET state = 'listed' WHERE document = ${document} AND waits IS NOT 'file_unsound'`,
    );
    // From here a call that is cut off counts against the file it was at, so that the others are still cut.
    return accept(holdOff(tx, document, OPEN, state.from(CLAIM)));
  });
  const members = by.members[Symbol.asyncIterator]();
  let settled = 0;
  let tooLarge = false;
  try {
    for (const entry of wanted) {
      const { place } = entry;
      if (settled > 0 && state.now() >= stop) return null;
      // Counted before it is asked for, since to come to it all before it in the archive may be unpacked.
      state.transact(ctx, (tx) => accept(count(state, tx, document, cutting(place), null)));
      const next = await members.next();
      const one = next.done === true ? "source-unreadable" : await cutOne(state, ctx, archive, entry, next.value);
      if (one === "over-inline-bound") {
        settle(place, () => {});
        tooLarge = true;
        continue;
      }
      if (one !== "done") {
        // One at which the worker breaks off stays counted, as one at which a call is cut off, so that the others are cut.
        if (by.means === "here" || one !== "source-unreadable") settle(place, () => {});
        if (one === "gone") return null;
        if (one === "too_deep") return TOO_DEEP;
        if (one === "files_unavailable") return { stopped: "unreached" };
        if (by.means === "here") return unread(state, capture);
        // The worker broke off. What it had given is filed, and it is asked for the rest at once.
        return settled > 0 ? null : { stopped: "waits", why: "needs_memory" };
      }
      if (settled === 0)
        state.transact(ctx, (tx) =>
          accept(
            runIn(
              tx,
              sql`UPDATE ${ARCHIVE} SET waits = NULL WHERE document = ${document} AND waits IS NOT 'file_unsound'`,
            ),
          ),
        );
      settled += 1;
    }
  } finally {
    await members.return?.();
  }
  return tooLarge ? "too_large" : null;

  /** Cuts one file and files it, or writes why not. */
  async function cutOne(
    state: State,
    ctx: CallContext,
    archive: Archive,
    { place, name, listed }: Waiting,
    member: Member,
  ): Promise<"done" | "gone" | "too_deep" | "over-inline-bound" | "source-unreadable" | "files_unavailable"> {
    const { fileHold, captureHold, signIns } = state.given;
    const notFiled = (why: string, limit: number | null): "done" => {
      settle(place, (tx) =>
        runIn(
          tx,
          sql`UPDATE ${ENTRY} SET state = 'not_filed', why = ${why}, limit_at = ${limit}, listed = NULL WHERE document = ${document} AND place = ${place}`,
        ),
      );
      return "done";
    };
    const kept = await keptFiles(fileHold).keep(member.chunks, null);
    if (!kept.ok) {
      if (kept.code === "files_unavailable") return kept.code;
      if (kept.code === "digest_mismatch") throw new TypeError("gathering: a file was held to a digest nobody gave");
      // canon:w55c14 — Archives are opened automatically on capture, within published limits: 500 MB uploaded, 2 GB unpacked; ZIP, TAR, GZ and 7z, not RAR
      const kind = kept.code.slice("over_limit_".length) as keyof typeof CAPTURE_LIMITS;
      return notFiled("over-limit", CAPTURE_LIMITS[kind]);
    }
    const proof = await member.done;
    if (!proof.ok) {
      const { code } = proof;
      if (code === "row-invalid") throw new TypeError("gathering: an archive's own row was not known by its reader");
      if (code === "source-unreadable" || code === "over-inline-bound") return code;
      return notFiled(code, proof.limit ?? null);
    }
    // What came is not what was cut: it was changed on the way here.
    if (proof.sha256 !== kept.value.capture) return "source-unreadable";
    const inner = name === null || name.trim() === "" ? String(place) : name;
    const stated = filing(name ?? unnamed, inner);
    const judged = judgeFiling(captureHold, ctx, stated);
    const named = !judged.ok && judged.code === "words_malformed" ? { ...stated, name: null } : stated;
    const filed = await fileKept(
      state,
      ctx,
      kept.value,
      { base: null, charset: null, request: null, rendered: null },
      named,
      (tx) => {
        const [entry] = runIn(
          tx,
          sql`SELECT 1 FROM ${ENTRY} e JOIN ${ARCHIVE} a ON a.document = e.document WHERE e.document = ${document} AND e.place = ${place} AND e.state = 'waiting' AND a.state = 'listed'`,
        );
        return entry === undefined ? refuse("gone") : accept(true);
      },
      (tx, { outcome, document: held, arrival }) => {
        nameFile(fileHold, tx, kept.value.capture, { as: "entry", document });
        runIn(
          tx,
          sql`UPDATE ${ENTRY} SET state = ${outcome === "captured" ? "filed" : "already_held"}, capture = ${kept.value.capture}, held = ${held}, listed = NULL WHERE document = ${document} AND place = ${place}`,
        );
        ended(tx, document, cutting(place));
        // canon:etn4a5 — Expunging is under the same authority as release and redaction, and discovery is met by prompt recorded action
        if (arrival !== null) keepDocumentPlace(signIns, tx, held, { document });
      },
    );
    if (filed.ok) return "done";
    switch (filed.code) {
      case "files_unavailable":
      case "gone":
        return filed.code;
      case "document_unknown":
        return "gone";
      case "container_too_deep":
        return "too_deep";
      default:
        throw new TypeError(`gathering: a file cut from an archive could not be filed (${filed.code})`);
    }
  }
}

/** What a file cut from an archive is filed with. It is seen by who sees the archive, and where the team holds its bytes
 *  openly already nothing is recorded there. */
// canon:72kdx3 — A member who receives material in confidence may limit the material itself to named projects, and may share it with more projects or open it to the team later
const filingOf = (
  { document, capture }: Pick<Archive, "document" | "capture">,
  evidence: DocumentFiling["evidence"],
  name: string | null,
  innerPath: string,
): DocumentFiling => ({
  ...PLAIN,
  name,
  evidence,
  limitedTo: "as_source",
  heldOpenly: "answer",
  observed: { route: "unpacked", container: capture, containerDocument: document, innerPath },
});
/** What is said of every file of an archive: that it is the kind of evidence the archive was brought in as, being part of
 *  it; and the name of a compressed file that states none. */
// canon:s4na5x — A file inside a captured archive is part of that archive, not derived from it
async function sayingOf(state: State, ctx: CallContext, archive: Archive) {
  const { document, capture } = archive;
  const first = receiptsOf(state.given.provenance, ctx, capture).find((one) => one.document === document);
  const [facts] = documentFacts(state.given.capturing, [document]);
  const evidence = first?.evidence ?? "document";
  return {
    filing: (name: string | null, inner: string) => filingOf(archive, evidence, name, inner),
    unnamed: isFromAddress(facts?.name ?? null, facts?.address ?? null) ? null : withoutEnding(facts?.name ?? null),
  };
}
/** Whether an archive's name may have been taken from its address. Such a name is not kept with a file cut from it, where
 *  the cutting back of that address wouldn't find it. */
function isFromAddress(name: string | null, address: string | null): boolean {
  if (name === null || address === null) return false;
  let plain = address;
  try {
    plain = decodeURIComponent(address);
  } catch {}
  return address.includes(name) || plain.includes(name);
}
