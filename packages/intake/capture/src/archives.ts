// A captured archive: listed once its whole is held, then its files cut out one by one, each filed as a document of
// its own, counted with the outermost archive it lies in.
import {
  type ArchiveRow,
  cutPacked,
  listArchive,
  listPacked,
  type PackedArchive,
  type PackedRow,
  type RangeSource,
  streamMember,
} from "@civicsmith/found-formats-container";
import { armAttestations } from "@civicsmith/intake-attestations";
import { type SourcePlace } from "@civicsmith/intake-fetch";
import type { Sha256Hex } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import { type Actor, type Row, sql, type Transaction } from "@civicsmith/kernel-store";
import type { EntryState, InformationId } from "../contract.ts";
import { type Filing, fileArrival, openHome } from "./filing.ts";
import { strongest } from "./grade.ts";
import { readHeld, TERM_MS, unname } from "./keep.ts";
import { CAPTURE_LIMITS, type Opened } from "./kinds.ts";
import { limitedTo } from "./sight.ts";
import { type CaptureState, idOf, runIn } from "./state.ts";
import { ARCHIVE, ARRIVAL, ARRIVAL_PLACE, DOCUMENT, ENTRY, FILE, HELD_FILE } from "./tables.ts";
import { piecesOf, type Taken, takeIn } from "./take.ts";
import { json, written } from "./values.ts";

const MINUTE = 60_000;

/** An entry as it was listed, by which its file is cut. */
type Listed = ArchiveRow | PackedRow;

type Stands = {
  readonly state: EntryState["entry"];
  readonly filed?: string;
  readonly capture?: string;
  readonly why?: string;
  readonly limit?: number | null;
};

/** Works an archive as far as the time allows. Answers whether anything was done. */
// canon:5gt6dr — Files inside a captured archive
// canon:p5p0rd — Every part of the system that runs unattended assumes it can be stopped at any instant
export async function openArchive(
  state: CaptureState,
  ctx: CallContext,
  document: string,
  until: number,
): Promise<boolean> {
  const mark = state.drawn();
  const now = state.now();
  const claimed = state.write(
    null,
    (tx) =>
      runIn(
        tx,
        sql`UPDATE ${ARCHIVE} SET due = ${now + TERM_MS}, mark = ${mark} WHERE document = ${document} AND due <= ${now} RETURNING *`,
      )[0],
  );
  if (claimed === undefined) return false;
  const held = state.row(sql`SELECT * FROM ${DOCUMENT} WHERE document = ${document}`);
  if (held === null) return false;
  const capture = String(held.capture) as Sha256Hex;
  const file = state.row(sql`SELECT state FROM ${FILE} WHERE capture = ${capture} AND kind = 'captured'`);
  const later = (due: number | null): boolean => {
    state.write(null, (tx) => settle(tx, document, mark, { due }));
    return true;
  };
  // A file in parts is not opened until its whole is held, which says when it is.
  if (file === null || file.state !== "whole") {
    later(state.now() + MINUTE);
    return false;
  }
  const source: RangeSource = {
    size: Number(held.bytes),
    read: async (offset, length) => (await readHeld(state, capture, offset, length)) ?? new Uint8Array(0),
  };
  const format = String(claimed.format) as Opened;
  if (claimed.state === "waiting") {
    const listed = await list(state, claimed, source, format, mark);
    if (listed === "later") return later(state.now() + MINUTE);
    if (listed === "ended") return true;
  }
  const done = await cut(state, ctx, { document, capture, held, format, source, mark, until });
  await armAttestations(state.given.attesting);
  return done === "later" ? later(state.now() + MINUTE) : done === "time" ? later(state.now()) : true;
}

/** Says how opening an archive stands now, where the claim still does. */
function settle(
  tx: Transaction,
  document: string,
  mark: string,
  to: {
    readonly due: number | null;
    readonly state?: string;
    readonly why?: string | null;
    readonly limit?: number | null;
  },
): void {
  runIn(
    tx,
    sql`UPDATE ${ARCHIVE} SET due = ${to.due}, mark = NULL, state = coalesce(${to.state ?? null}, state), why = ${to.why ?? null}, limit_is = ${to.limit ?? null} WHERE document = ${document} AND mark = ${mark}`,
  );
}

/** Lists an archive, or says why it is refused whole, or that it waits for more memory than there is here. */
// canon:njnvtz — A file that cannot be cut out unambiguously is not filed at all, and the reason is named
// canon:k2b07q — An archive that needs more memory than the main program has is read in a container, and until then waits and says so
async function list(
  state: CaptureState,
  archive: Row,
  source: RangeSource,
  format: Opened,
  mark: string,
): Promise<"listed" | "ended" | "later"> {
  const document = String(archive.document);
  const root = String(archive.root);
  const refused = (why: string, limit: number | null = null): "ended" => {
    state.write(null, (tx) => settle(tx, document, mark, { due: null, state: "refused", why, limit }));
    return "ended";
  };
  if (Number(archive.depth) > CAPTURE_LIMITS.archiveDepth) return refused("container_too_deep");
  const found = format === "zip" ? await listArchive(source) : await listPacked(source, format);
  if (!found.ok) {
    switch (found.code) {
      case "source-unreadable":
        return "later";
      case "over-inline-bound":
        state.write(null, (tx) => settle(tx, document, mark, { due: null, state: "memory" }));
        return "ended";
      default:
        return refused(found.code, "limit" in found ? found.limit : null);
    }
  }
  if ("verdict" in found && found.verdict === "over-limit") return refused("over-limit", found.limit ?? null);
  const [counted] = state.rows(
    sql`SELECT sum(unpacked) AS unpacked, sum(files) AS files FROM ${ARCHIVE} WHERE root = ${root} AND document <> ${document}`,
  );
  if (Number(counted?.unpacked ?? 0) + found.declaredTotal > CAPTURE_LIMITS.archiveUnpacked)
    return refused("over-limit", CAPTURE_LIMITS.archiveUnpacked);
  if (Number(counted?.files ?? 0) + found.count > CAPTURE_LIMITS.archiveFiles)
    return refused("over-limit", CAPTURE_LIMITS.archiveFiles);
  const tar = "tar" in found ? found.tar : false;
  const own = nameOf(state, document);
  state.write(null, (tx) => {
    const ours = runIn(
      tx,
      sql`UPDATE ${ARCHIVE} SET state = 'cutting', tar = ${tar ? 1 : 0}, unpacked = ${found.declaredTotal}, files = ${found.count} WHERE document = ${document} AND mark = ${mark} RETURNING document`,
    );
    if (ours.length === 0) return;
    for (const row of found.entries as readonly Listed[]) {
      const size = "size" in row ? row.size : row.uncompressed;
      const stands = standsAt(row);
      const name = row.name ?? (row.nameRaw === "" ? withoutEnding(own) : row.nameRaw);
      runIn(
        tx,
        sql`INSERT INTO ${ENTRY} (document, place, name, bytes, state, why, limit_is, listed) VALUES (${document}, ${row.index}, ${name}, ${size}, ${stands.state}, ${stands.why ?? null}, ${stands.limit ?? null}, ${stands.state === "waiting" ? written(row) : null}) ON CONFLICT DO NOTHING`,
      );
    }
  });
  return "listed";
}

const nameOf = (state: CaptureState, document: string): string => {
  const row = state.row(sql`SELECT name FROM ${DOCUMENT} WHERE document = ${document}`);
  return row === null || row.name === null ? "" : String(row.name);
};

/** A compressed file's own name without its ending, for the one file in it where it states none. */
const withoutEnding = (name: string): string =>
  name.replace(/\.(gz|gzip|bz2|bzip2|xz|zst|zstd)$/i, "").replace(/\.t(gz|bz2|xz|zst)$/i, ".tar");

/** Where an entry stands as it is listed: to be cut, no file, or not filed for the reason its verdict gives. */
function standsAt(row: Listed): Stands {
  switch (row.verdict) {
    case "ok":
      return { state: "waiting" };
    case "directory":
      return { state: "no_file", why: "folder" };
    case "symlink":
    case "hard-link":
      return { state: "no_file", why: "link" };
    case "special":
      return { state: "no_file", why: "special" };
    default:
      return { state: "not_filed", why: row.verdict, limit: "limit" in row ? (row.limit ?? null) : null };
  }
}

/** How a cut ended, as far as it is read here. */
type Proof = { readonly ok: boolean; readonly code?: string };

type Cutting = {
  readonly document: string;
  readonly capture: Sha256Hex;
  readonly held: Row;
  readonly format: Opened;
  readonly source: RangeSource;
  readonly mark: string;
  readonly until: number;
};

/** Cuts the files still to be cut, each filed before the next is begun. */
async function cut(state: CaptureState, ctx: CallContext, given: Cutting): Promise<"done" | "time" | "later"> {
  const { document, format, source, mark, until } = given;
  const waiting = state.rows(
    sql`SELECT place, listed FROM ${ENTRY} WHERE document = ${document} AND state = 'waiting' ORDER BY place`,
  );
  const rows = waiting.map((row) => json<Listed>(row.listed));
  const finish = (): "done" => {
    state.write(null, (tx) => settle(tx, document, mark, { due: null, state: "opened" }));
    return "done";
  };
  if (rows.length === 0) return finish();
  const take = async (
    row: Listed,
    chunks: AsyncIterable<Uint8Array>,
    done: Promise<Proof>,
  ): Promise<"on" | "later" | "memory"> => {
    // What is left of a file over its limit is never read, so nothing is told to stop.
    const took = await takeIn(state, piecesOf(chunks).next, {
      holder: entriesOf(document),
      mediaType: null,
      stated: "size" in row ? row.size : row.uncompressed,
      until: null,
      from: null,
      address: null,
    });
    if (took === "files_unavailable") return "later";
    // A file over its limit is not read to its end, so nothing settles what it is.
    const end: Proof = "over" in took ? { ok: true } : await done;
    if (end.code === "source-unreadable") return "later";
    if (end.code === "over-inline-bound") return "memory";
    if (!end.ok) {
      stand(state, given, row.index, { state: "not_filed", why: end.code ?? "member-corrupt" });
      return "on";
    }
    if ("over" in took) {
      stand(state, given, row.index, { state: "not_filed", why: "over-limit", limit: took.limit });
      return "on";
    }
    if ("partly" in took) return "later";
    fileEntry(state, ctx, given, row, took.took);
    return "on";
  };
  const claimHolds = (): boolean => state.write(null, (tx) => isClaimed(tx, given));
  const after = (end: "on" | "later" | "memory"): "done" | "time" | "later" | null => {
    if (end === "memory") {
      state.write(null, (tx) => settle(tx, document, mark, { due: null, state: "memory" }));
      return "done";
    }
    if (end === "later") return "later";
    if (!claimHolds()) return "done";
    return null;
  };
  let left = rows.length;
  if (format === "zip") {
    for (const row of rows as readonly ArchiveRow[]) {
      const { chunks, done } = streamMember(source, row);
      const end = after(await take(row, chunks, done));
      if (end !== null) return end;
      left -= 1;
      if (left > 0 && state.now() >= until) return "time";
    }
    return finish();
  }
  const tar = Number(state.row(sql`SELECT tar FROM ${ARCHIVE} WHERE document = ${document}`)?.tar) === 1;
  const packed: PackedArchive = { format, tar };
  for await (const { row, chunks, done } of cutPacked(source, packed, rows as readonly PackedRow[])) {
    const end = after(await take(row, chunks, done));
    if (end !== null) return end;
    left -= 1;
    if (left > 0 && state.now() >= until) return "time";
  }
  return finish();
}

/** What the files being cut from an archive are kept for until each is filed. */
const entriesOf = (document: string): string => `entry:${document}`;

/** Whether a cut's claim on its archive stands: another run may have taken it up since, or the archive be gone. */
// canon:c4p7nt — Overlapping executions are normal; an operation that can create something first takes a self-expiring claim
const isClaimed = (tx: Transaction, { document, mark }: Cutting): boolean =>
  runIn(tx, sql`SELECT mark FROM ${ARCHIVE} WHERE document = ${document} AND mark = ${mark}`).length > 0;

function stand(state: CaptureState, given: Cutting, place: number, to: Stands): void {
  state.write(null, (tx) => {
    unname(tx, entriesOf(given.document));
    if (isClaimed(tx, given)) standIn(tx, given.document, place, to);
  });
}

function standIn(tx: Transaction, document: string, place: number, to: Stands): void {
  runIn(
    tx,
    sql`UPDATE ${ENTRY} SET state = ${to.state}, filed = ${to.filed ?? null}, capture = ${to.capture ?? null}, why = ${to.why ?? null}, limit_is = ${to.limit ?? null}, listed = NULL WHERE document = ${document} AND place = ${place}`,
  );
}

/** Files one file of an archive, at the archive's letter and limited as the archive is. A file of a limited archive
 *  that the team holds openly is only named: an arrival recorded there would tell everyone of the archive. */
// canon:5amcbs — A file cut out unambiguously is its own capture, carrying the archive's grade unchanged
// canon:xqn32w — An uploaded archive is opened as a fetched one is, and its files take the upload's received grade
// canon:72kdx3 — A member who receives material in confidence may limit the material itself to named projects, and may open it to the team later
function fileEntry(state: CaptureState, ctx: CallContext, given: Cutting, row: Listed, taken: Taken): void {
  const { document, capture, held } = given;
  const member = String(held.brought_by) as Actor;
  const inner = row.name === null || row.name.trim() === "" ? entryName(state, document, row.index) : row.name;
  state.write(null, (tx) => {
    // Nothing of an archive that is gone, or that another run cuts, is filed; what was put of it is let go.
    if (!isClaimed(tx, given)) return unname(tx, entriesOf(document));
    const limits = limitedTo(state, document);
    const open = limits === null ? null : openHome(state, tx, taken.capture);
    // An archive that holds its own bytes says so and is not cut again.
    const known = open ?? (taken.capture === capture ? document : null);
    if (known !== null) {
      standIn(tx, document, row.index, { state: "already_held", filed: known, capture: taken.capture });
      return unname(tx, entriesOf(document));
    }
    const { letter, by, unprotected } = strongest(state, document);
    const [arrival] = runIn(
      tx,
      sql`SELECT turn, signed_in FROM ${ARRIVAL} WHERE document = ${document} AND receipt = 1 ORDER BY turn LIMIT 1`,
    );
    const [place = null] = runIn(
      tx,
      sql`SELECT site, whose FROM ${ARRIVAL_PLACE} WHERE document = ${document} AND turn = ${Number(arrival?.turn ?? 0)}`,
    ) as readonly SourcePlace[];
    const [file] = runIn(tx, sql`SELECT fetched FROM ${HELD_FILE} WHERE document = ${document} AND holds = 'document'`);
    const filing: Filing = {
      taken,
      name: { text: inner, fromAddress: false },
      mediaType: null,
      note: null,
      address: null,
      served: { by: "no_address", at: null },
      observed: () => ({
        route: "unpacked",
        container: capture,
        containerDocument: idOf(document),
        innerPath: inner,
      }),
      route: "unpacked",
      came: "unpacked",
      parent: { document: document as InformationId, made: "container", at: null, limits: true },
      signedIn: arrival === undefined || arrival.signed_in === null ? null : Number(arrival.signed_in) === 1,
      // canon:etn4a5 — Expunging is under the same authority as release and redaction, and discovery is met by prompt recorded action
      place,
      unprotected,
      member,
      evidence: "document",
      letter: { letter, by, rests: "container" },
      weighing: null,
      purpose: { question: null, project: null },
      asker: member,
      limitedTo: null,
      archiveSave: "team_setting",
      fetched: Number(file?.fetched) === 1,
      transport: null,
      validators: null,
      rendered: null,
      redacted: null,
    };
    const done = fileArrival(state, tx, ctx, filing);
    if (!done.ok) throw new TypeError(`capture: a file of an archive was refused (${done.code})`);
    const { document: filed, held: sighted } = done.value;
    standIn(tx, document, row.index, {
      state: sighted === null ? "filed" : "already_held",
      filed,
      capture: taken.capture,
    });
    unname(tx, entriesOf(document));
  });
}

const entryName = (state: CaptureState, document: string, place: number): string =>
  String(state.row(sql`SELECT name FROM ${ENTRY} WHERE document = ${document} AND place = ${place}`)?.name ?? place) ||
  String(place);
