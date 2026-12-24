// The members' acts on what is brought in: asking for a case by its address, sending files, giving a document the team
// holds, taking a bringing in up or stopping it, and having an edition checked again.
import { CAPTURE_LIMITS } from "@civicsmith/intake-capture";
import {
  type AddressCode,
  type FetchRefusal,
  judgeOrder,
  keepBrowser,
  readPublicAddress,
} from "@civicsmith/intake-fetch";
import { readForUse } from "@civicsmith/intake-file-safety";
import { heldDocuments } from "@civicsmith/intake-review";
import type { Id, Sha256Hex } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import { heldAndVisible } from "@civicsmith/kernel-record";
import { arm } from "@civicsmith/kernel-scheduler";
import { allocateId, sql, type Transaction } from "@civicsmith/kernel-store";
import type * as C from "../contract.ts";
import { caseNamed, copyOf, pageAddress } from "./addresses.ts";
import { lacksAny } from "./bringing.ts";
import {
  bringingHeld,
  bringingShown,
  dropBrought,
  fail,
  fileRead,
  goOn,
  type Held,
  heldRead,
  type Step,
  type What,
} from "./bringings.ts";
import { type Edition, editionAsked, editionsOf, importedOf, isChecking, refOf } from "./editions.ts";
import { FilesDown, nowNamed, putPiece as putOne, putStream } from "./files.ts";
import { doneOn } from "./flags.ts";
import { keepFiled } from "./gone.ts";
import { BRINGING_ID } from "./ids.ts";
import { addFiles } from "./keeping.ts";
import { type KeysRead, keysOf } from "./keys.ts";
import { DAY_MS, ENDED_SHOWN_MS, IMPORT_LIMITS } from "./limits.ts";
import { type Answer, accept, type Judged, must, refuse } from "./outcome.ts";
import { batches, orderAfter, pageOf } from "./positions.ts";
import { actRefused, type ImportState, runIn } from "./state.ts";
import { BRINGING, COMING, FILE, GIVEN, GIVEN_PIECE, HELD, IMPORTED, MATERIAL } from "./tables.ts";
import { keepDone } from "./telling.ts";
import { limitOf, written } from "./values.ts";

const WAIT_MS = IMPORT_LIMITS.waitDays * DAY_MS;
type Barred = "not_a_session" | "capability_missing";
type OwnBarred = Barred | C.BringingUnknown | C.BringingStanding;

const shownNow = (state: ImportState, id: string): C.Bringing => {
  const held = bringingHeld(state, id);
  if (held === null) throw new TypeError("import: a bringing in just written is not held");
  return bringingShown(state, held, WAIT_MS);
};

type Begun = {
  readonly what: What;
  readonly state: "taking_files" | "coming" | "done";
  readonly step: Step;
  readonly isListed?: boolean;
  readonly into?: C.BringInto;
  readonly again?: boolean;
  readonly edition?: Edition | null;
  readonly address?: string | null;
  readonly asked?: { readonly case: Id<"CASE">; readonly edition: number | null } | null;
  readonly publisher?: string | null;
};
/** Writes a new bringing in, done for the caller. */
function begin(state: ImportState, tx: Transaction, ctx: CallContext, given: Begun): C.BringingId {
  const { what, step, into = "beside", again = false, edition = null, address = null, asked = null } = given;
  const { publisher = null, isListed = true } = given;
  const id = must(allocateId(tx, BRINGING_ID, Number(state.instant().slice(0, 4)), null), "a bringing in's id");
  const now = state.now();
  const due = given.state === "coming" ? now : given.state === "taking_files" ? now + WAIT_MS : null;
  runIn(
    tx,
    sql`INSERT INTO ${BRINGING} (bringing, by_actor, member, at, listed, what, for_into, again, for_edition, address, asked_case, asked_edition, publisher, given_by, state, step, due, tries, touched) VALUES (${id}, ${ctx.caller}, ${ctx.caller}, ${state.instant()}, ${isListed ? 1 : 0}, ${what}, ${written(into)}, ${again ? 1 : 0}, ${edition?.id ?? null}, ${address}, ${asked?.case ?? null}, ${asked?.edition ?? null}, ${publisher}, ${publisher === null ? null : "member"}, ${given.state}, ${step}, ${due}, 0, ${now})`,
  );
  return id;
}
/** Says of a bringing in that ended as it was asked for which edition it is of. */
function endAt(tx: Transaction, state: ImportState, id: string, edition: Edition, how: "already" | "added"): void {
  const imported = importedOf(state, edition.imported);
  runIn(
    tx,
    sql`UPDATE ${BRINGING} SET edition = ${edition.id}, held = ${how}, team = ${imported?.team ?? null}, case_id = ${imported?.case ?? null}, number = ${edition.number} WHERE bringing = ${id}`,
  );
}

// ---- from an address ----

/** The edition an address names by its number, where it is held with every file from that same copy. */
function heldFrom(
  state: ImportState,
  copy: string,
  asked: { readonly case: Id<"CASE">; readonly edition: number | null },
): Edition | null {
  if (asked.edition === null) return null;
  const all = state
    .rows(sql`SELECT imported FROM ${IMPORTED} WHERE case_id = ${asked.case} ORDER BY n`)
    .flatMap((row) => editionsOf(state, String(row.imported)))
    .filter(({ number, from }) => {
      const origin = from === null ? null : copyOf(from);
      return number === asked.edition && origin?.ok === true && origin.value === copy;
    });
  return all.find((edition) => !lacksAny(state, edition)) ?? null;
}

// canon:z07vta — The member finds the case and imports it into its own read-only project
// canon:dn5xhj — A search or capture presents as the act of the member behind it, never as a fabricated party
export async function importRun(
  state: ImportState,
  ctx: CallContext,
  args: {
    readonly address: string;
    readonly edition: number | null;
    readonly into: C.BringInto;
    readonly again: boolean;
  },
): Answer<C.Bringing, Barred | AddressCode | C.NoCaseThere | C.ImportUnknown | FetchRefusal["code"]> {
  const barred = actRefused(state, ctx);
  if (barred !== null) return refuse(barred);
  const { into, again } = args;
  const address = readPublicAddress(args.address);
  if (!address.ok) return address;
  const named = caseNamed(address.value);
  if (named === null) return refuse("no_case_there");
  if (typeof into === "object" && importedOf(state, into.into) === null) return refuse("import_unknown");
  const copy = copyOf(address.value);
  if (!copy.ok) return copy;
  const asked = { case: named.case, edition: args.edition ?? named.edition };
  // canon:m3nvka — The member's browser identification is read from the member's own browser, never composed
  keepBrowser(state.given.fetching, ctx);
  // Judged as the member's own naming of the address, so that what would be refused is refused here and now.
  const page = pageAddress(copy.value, { at: "case", ...asked });
  const judged = judgeOrder(state.given.fetching, ctx, {
    address: page,
    directedBy: { directed: "none" },
    signIn: null,
  });
  if (!judged.ok) return refuse(judged.code);
  const id = state.write(ctx, (tx) => {
    const held = into === "beside" ? heldFrom(state, copy.value, asked) : null;
    const begun = begin(state, tx, ctx, {
      what: "edition",
      state: held === null ? "coming" : "done",
      step: "page",
      into,
      again,
      address: address.value,
      asked,
      publisher: copy.value,
    });
    if (held !== null) endAt(tx, state, begun, held, "already");
    return begun;
  });
  await arm(state.given.scheduler);
  return accept(shownNow(state, id));
}

// ---- from files ----

export async function openRun(
  state: ImportState,
  ctx: CallContext,
  args: { readonly what: C.BringingFor; readonly publisher: string | null },
): Answer<C.Bringing, Barred | AddressCode | C.EditionRefused> {
  const { what } = args;
  const barred = actRefused(state, ctx);
  if (barred !== null) return refuse(barred);
  const copy = args.publisher === null ? null : copyOf(args.publisher);
  if (copy !== null && !copy.ok) return copy;
  const edition = what.for === "missing" ? editionAsked(state, what.at) : null;
  if (edition !== null && !edition.ok) return edition;
  if (what.for === "edition" && typeof what.into === "object" && importedOf(state, what.into.into) === null)
    return refuse("import_unknown");
  keepBrowser(state.given.fetching, ctx);
  const id = state.write(ctx, (tx) =>
    begin(state, tx, ctx, {
      what: what.for,
      state: "taking_files",
      step: "hash",
      publisher: copy?.value ?? null,
      edition: edition?.value ?? null,
      ...(what.for === "edition" ? { into: what.into, again: what.again } : {}),
    }),
  );
  await arm(state.given.scheduler);
  return accept(shownNow(state, id));
}

/** A bringing in of the caller's own that takes files, or why it does not. */
function ownTaking(state: ImportState, ctx: CallContext, id: string): Judged<Held, OwnBarred> {
  const barred = actRefused(state, ctx);
  if (barred !== null) return refuse(barred);
  const held = bringingHeld(state, id);
  if (held === null || !held.isListed || held.member !== ctx.caller) return refuse("bringing_unknown");
  return held.state === "taking_files" ? accept(held) : refuse("bringing_standing");
}
const touch = (state: ImportState, tx: Transaction, id: string): void => {
  const now = state.now();
  runIn(tx, sql`UPDATE ${BRINGING} SET touched = ${now}, due = ${now + WAIT_MS} WHERE bringing = ${id}`);
};

// canon:63h1kb — Before a file is added, each kind's largest file read whole is stated, and a file over it is refused, never half-read
export async function addFileRun(
  state: ImportState,
  ctx: CallContext,
  args: { readonly bringing: string; readonly name: string | null; readonly bytes: number },
): Answer<C.FileGiven, OwnBarred | C.FileOverLimit | C.FilesOverLimit> {
  return state.transact(ctx, (tx): Awaited<ReturnType<typeof addFileRun>> => {
    const own = ownTaking(state, ctx, args.bringing);
    if (!own.ok) return own;
    if (args.bytes > CAPTURE_LIMITS.archive) return refuse("file_over_limit");
    const last = Number(
      state.row(sql`SELECT max(file) AS last FROM ${GIVEN} WHERE bringing = ${own.value.id}`)?.last ?? 0,
    );
    if (last >= IMPORT_LIMITS.files) return refuse("files_over_limit");
    const [row] = runIn(
      tx,
      sql`INSERT INTO ${GIVEN} (bringing, file, name, bytes, pieces, state) VALUES (${own.value.id}, ${last + 1}, ${args.name}, ${args.bytes}, 0, 'coming') RETURNING *`,
    );
    touch(state, tx, own.value.id);
    return accept(fileRead(row ?? {}));
  });
}
/** How many pieces a file of a size comes in. */
const piecesIn = (bytes: number): number => Math.ceil(bytes / IMPORT_LIMITS.pieceBytes);

export async function putPieceRun(
  state: ImportState,
  ctx: CallContext,
  args: { readonly bringing: string; readonly file: number; readonly index: number; readonly bytes: Uint8Array },
): Answer<C.FileGiven, OwnBarred | C.PieceMalformed | "files_unavailable"> {
  const { index, bytes } = args;
  type Fit = { readonly held: Held; readonly given: C.FileGiven };
  const judge = (): Judged<Fit, OwnBarred | C.PieceMalformed> => {
    const own = ownTaking(state, ctx, args.bringing);
    if (!own.ok) return own;
    const row = state.row(
      sql`SELECT * FROM ${GIVEN} WHERE bringing = ${own.value.id} AND file = ${args.file} AND part IS NULL`,
    );
    if (row === null) return refuse("piece_malformed");
    const given = fileRead(row);
    const isLast = index === piecesIn(given.bytes) - 1;
    const size = isLast ? given.bytes - index * IMPORT_LIMITS.pieceBytes : IMPORT_LIMITS.pieceBytes;
    const isPlace = index === given.piecesHeld || index === given.piecesHeld - 1;
    return isPlace && index >= 0 && index < piecesIn(given.bytes) && bytes.length === size
      ? accept({ held: own.value, given })
      : refuse("piece_malformed");
  };
  const first = judge();
  if (!first.ok) return first;
  const sha = await putOne(state, bytes);
  if (sha === null) return refuse("files_unavailable");
  return state.transact(ctx, (tx): Awaited<ReturnType<typeof putPieceRun>> => {
    const again = judge();
    if (!again.ok) return again;
    const { held, given } = again.value;
    const key = sql`SELECT sha FROM ${GIVEN_PIECE} WHERE bringing = ${held.id} AND file = ${given.file} AND place = ${index}`;
    const before = state.row(key)?.sha;
    // The piece last kept may be given again: the same bytes change nothing, and others are not that piece.
    if (before !== undefined && before !== sha) return refuse("piece_malformed");
    if (before === undefined) {
      runIn(
        tx,
        sql`INSERT INTO ${GIVEN_PIECE} (bringing, file, place, sha) VALUES (${held.id}, ${given.file}, ${index}, ${sha})`,
      );
      runIn(tx, sql`UPDATE ${GIVEN} SET pieces = ${index + 1} WHERE bringing = ${held.id} AND file = ${given.file}`);
      touch(state, tx, held.id);
    }
    nowNamed(tx, [sha]);
    return accept({ ...given, piecesHeld: Math.max(given.piecesHeld, index + 1) });
  });
}

export async function finishRun(
  state: ImportState,
  ctx: CallContext,
  args: { readonly bringing: string },
): Answer<C.Bringing, OwnBarred | C.FilesIncomplete> {
  keepBrowser(state.given.fetching, ctx);
  const done = state.transact(ctx, (tx): Judged<true, OwnBarred | C.FilesIncomplete> => {
    const own = ownTaking(state, ctx, args.bringing);
    if (!own.ok) return own;
    const files = state.rows(sql`SELECT bytes, pieces FROM ${GIVEN} WHERE bringing = ${own.value.id}`);
    const isWhole = files.every(({ bytes, pieces }) => Number(pieces) === piecesIn(Number(bytes)));
    if (files.length === 0 || !isWhole) return refuse("files_incomplete");
    runIn(tx, sql`UPDATE ${BRINGING} SET state = 'coming' WHERE bringing = ${own.value.id}`);
    goOn(state, tx, own.value.id, "hash");
    return accept(true);
  });
  if (!done.ok) return done;
  await arm(state.given.scheduler);
  return accept(shownNow(state, args.bringing));
}

// ---- a document the team holds ----

/** The digest of a document everybody on the team may use: held, limited to no project and released. */
// canon:wtjztg — The evidence stays shared, with named exceptions
// canon:81qzj2 — Nothing captured is read, searched, cited or published until it has a file safety verdict
function teamsFile(state: ImportState, ctx: CallContext, document: string): Sha256Hex | null {
  const { capturing, record } = state.given;
  const [held = null] = heldDocuments(capturing, ctx, [document as Id<string>]);
  if (held === null || held.limitedTo !== null) return null;
  const row = heldAndVisible(record, ctx, document as Id<string>);
  return row.ok && row.value.held === "bundle" && row.value.inUse ? held.capture : null;
}
/** What of an edition a digest is wanted for: files it lists, or the original of what it does not carry. */
type Wanted = { readonly path: string; readonly listed: boolean; readonly n: number };
function wantedFor(state: ImportState, edition: string, sha: string): readonly Wanted[] {
  const listed = state.rows(
    sql`SELECT f.n, f.path FROM ${FILE} f LEFT JOIN ${HELD} h ON h.edition = f.edition AND h.path = f.path WHERE f.edition = ${edition} AND f.sha = ${sha} AND (h.sha IS NULL OR h.sha <> f.sha) ORDER BY f.n`,
  );
  const original = state.rows(
    sql`SELECT n FROM ${MATERIAL} m WHERE edition = ${edition} AND sha = ${sha} AND path IS NULL AND NOT EXISTS (SELECT 1 FROM ${HELD} h WHERE h.edition = m.edition AND h.path = m.sha)`,
  );
  return [
    ...listed.map((row) => ({ path: String(row.path), listed: true, n: Number(row.n) })),
    ...original.map((row) => ({ path: sha, listed: false, n: 1_000_000 + Number(row.n) })),
  ];
}

// canon:q6r1jt — Each finding is "Recreated", "Recreated in part" or "Did not recreate"
export async function completeRun(
  state: ImportState,
  ctx: CallContext,
  args: { readonly at: C.ImportedAsked; readonly document: string },
): Answer<C.Bringing, Barred | C.EditionRefused | C.DocumentNotWanted | "files_unavailable"> {
  const { document } = args;
  const barred = actRefused(state, ctx);
  if (barred !== null) return refuse(barred);
  const asked = editionAsked(state, args.at);
  if (!asked.ok) return asked;
  const sha = teamsFile(state, ctx, document);
  if (sha === null || wantedFor(state, asked.value.id, sha).length === 0) return refuse("document_not_wanted");
  const reading = readingOf(state, ctx, document as Id<string>);
  let put: Awaited<ReturnType<typeof putStream>>;
  try {
    put = await putStream(state, sha, reading);
  } catch (error) {
    if (error instanceof FilesDown) return refuse("files_unavailable");
    throw error;
  }
  if (put.put !== "held") return refuse(put.put === "differs" ? "document_not_wanted" : put.put);
  const { bytes, crc } = put;
  const done = state.transact(ctx, (tx): Judged<string, Barred | C.EditionRefused | C.DocumentNotWanted> => {
    const refused = actRefused(state, ctx);
    if (refused !== null) return refuse(refused);
    const now = editionAsked(state, args.at);
    if (!now.ok) return now;
    const edition = now.value;
    const wanted = wantedFor(state, edition.id, sha);
    if (wanted.length === 0 || teamsFile(state, ctx, document) !== sha) return refuse("document_not_wanted");
    const id = begin(state, tx, ctx, { what: "missing", state: "done", step: "keep", edition });
    endAt(tx, state, id, edition, "added");
    for (const { path, listed, n } of wanted)
      runIn(
        tx,
        sql`INSERT INTO ${COMING} (bringing, n, path, sha, bytes, part, listed, held, held_bytes, crc, by_actor) VALUES (${id}, ${n}, ${path}, ${sha}, ${bytes}, 0, ${listed ? 1 : 0}, ${sha}, ${bytes}, ${crc}, ${ctx.caller})`,
      );
    addFiles(state, tx, edition, id, ctx.caller, "document_added", true);
    // It is the team's own capture already, so nothing more is filed of it.
    const filed = runIn(
      tx,
      sql`UPDATE ${MATERIAL} SET document = ${document} WHERE edition = ${edition.id} AND sha = ${sha} AND document IS NULL AND (path IS NULL OR path IN (SELECT path FROM ${COMING} WHERE bringing = ${id})) RETURNING n`,
    );
    for (const row of filed) keepFiled(tx, document, edition.id, Number(row.n));
    nowNamed(tx, [sha]);
    dropBrought(state, tx, id);
    runIn(tx, sql`UPDATE ${BRINGING} SET state = 'checking' WHERE bringing = ${id}`);
    return accept(id);
  });
  if (!done.ok) return done;
  await arm(state.given.scheduler);
  return accept(shownNow(state, done.value));
}
async function* readingOf(state: ImportState, ctx: CallContext, document: Id<string>): AsyncGenerator<Uint8Array> {
  for (let offset = 0; ; ) {
    const read = await readForUse(state.given.safety, ctx, document, null, {
      offset,
      length: IMPORT_LIMITS.pieceBytes,
    });
    if (!read.ok) {
      if (read.code === "range_malformed" && offset === 0) return;
      throw new FilesDown();
    }
    yield read.value.bytes;
    offset += read.value.bytes.length;
    if (offset >= read.value.size || read.value.bytes.length === 0) return;
  }
}

// ---- what is under way ----

export async function bringingsRun(
  state: ImportState,
  _ctx: CallContext,
  { after, limit }: { readonly after: string | null; readonly limit: number },
): Answer<C.ImportPage<C.Bringing>, C.PositionMalformed> {
  const from = orderAfter(state, "bringings", after, Number.MAX_SAFE_INTEGER);
  if (!from.ok) return from;
  const since = state.now() - ENDED_SHOWN_MS;
  const rows = batches(from.value, (before) =>
    state.rows(
      sql`SELECT * FROM ${BRINGING} WHERE listed = 1 AND n < ${before} AND (state IN ('taking_files', 'coming', 'checking') OR touched > ${since}) ORDER BY n DESC LIMIT 50`,
    ),
  );
  return accept(
    await pageOf(state, "bringings", rows, limitOf(limit), (row) => bringingShown(state, heldRead(row), WAIT_MS)),
  );
}

// canon:zk9t2b — When the member behind a watch or a sweep leaves the team, it pauses until another member takes it over
export async function takeUpRun(
  state: ImportState,
  ctx: CallContext,
  args: { readonly bringing: string },
): Answer<C.Bringing, OwnBarred> {
  const barred = actRefused(state, ctx);
  if (barred !== null) return refuse(barred);
  keepBrowser(state.given.fetching, ctx);
  const done = state.transact(ctx, (tx): Judged<true, OwnBarred> => {
    const refused = actRefused(state, ctx);
    if (refused !== null) return refuse(refused);
    const held = bringingHeld(state, args.bringing);
    if (held === null || !held.isListed) return refuse("bringing_unknown");
    const isWaiting = held.state === "coming" && held.waits !== null;
    const hasFailed = held.state === "failed" && held.address !== null;
    if (!isWaiting && !hasFailed) return refuse("bringing_standing");
    runIn(
      tx,
      sql`UPDATE ${BRINGING} SET member = ${ctx.caller}, state = 'coming', why = NULL, opening = NULL, held_sha = NULL, given_sha = NULL, fits = NULL WHERE bringing = ${held.id}`,
    );
    // What a failed one had brought is gone, so it begins again.
    if (hasFailed)
      runIn(
        tx,
        sql`UPDATE ${BRINGING} SET manifest = NULL, page = NULL, keys = NULL, of_bytes = NULL WHERE bringing = ${held.id}`,
      );
    goOn(state, tx, held.id, hasFailed ? "page" : held.step);
    return accept(true);
  });
  if (!done.ok) return done;
  await arm(state.given.scheduler);
  return accept(shownNow(state, args.bringing));
}
export async function stopRun(
  state: ImportState,
  ctx: CallContext,
  args: { readonly bringing: string },
): Answer<{ readonly stopped: true }, OwnBarred> {
  const done = state.transact(ctx, (tx): Awaited<ReturnType<typeof stopRun>> => {
    const refused = actRefused(state, ctx);
    if (refused !== null) return refuse(refused);
    const held = bringingHeld(state, args.bringing);
    if (held === null || !held.isListed) return refuse("bringing_unknown");
    if (held.state !== "taking_files" && held.state !== "coming") return refuse("bringing_standing");
    fail(state, tx, held.id, { why: "nothing_missing" });
    runIn(tx, sql`UPDATE ${BRINGING} SET state = 'stopped', why = NULL WHERE bringing = ${held.id}`);
    return accept({ stopped: true });
  });
  if (done.ok) await arm(state.given.scheduler);
  return done;
}

// ---- checking again ----

/** The address an edition's publisher was asked at before, and who gave it: one a member gave, for the case or for this
 *  edition, before the one the case gives itself, which stays the case's own word however the edition came. */
// canon:bdshj6 — A package from another team proves integrity, not authorship
function askedBefore(state: ImportState, edition: Edition): Pick<KeysRead, "address" | "givenBy"> {
  const read = keysOf(state, edition.imported);
  if (read?.givenBy === "member") return read;
  if (edition.from !== null) return { address: edition.from, givenBy: "member" };
  return read ?? { address: edition.address, givenBy: "case" };
}

// canon:k90vzg — Each finding is confirmed on import by recreating it from the case file
// canon:tsdy52 — The team's public page lists its owners' public signing keys, without names
export async function checkAgainRun(
  state: ImportState,
  ctx: CallContext,
  args: { readonly at: C.ImportedAsked; readonly publisher: string | null },
): Answer<{ readonly at: C.ImportedRef }, Barred | C.EditionRefused | C.NotYetChecked | AddressCode> {
  const barred = actRefused(state, ctx);
  if (barred !== null) return refuse(barred);
  const copy = args.publisher === null ? null : copyOf(args.publisher);
  keepBrowser(state.given.fetching, ctx);
  const done = state.transact(ctx, (tx): Awaited<ReturnType<typeof checkAgainRun>> => {
    const refused = actRefused(state, ctx);
    if (refused !== null) return refuse(refused);
    const asked = editionAsked(state, args.at);
    if (!asked.ok) return asked;
    if (copy !== null && !copy.ok) return copy;
    const edition = asked.value;
    if (isChecking(state, edition.id)) return refuse("not_yet_checked");
    const { address, givenBy } = askedBefore(state, edition);
    const id = begin(state, tx, ctx, {
      what: "check",
      state: "coming",
      step: "keys",
      isListed: false,
      edition,
      publisher: copy?.value ?? address,
    });
    runIn(tx, sql`UPDATE ${BRINGING} SET given_by = ${copy === null ? givenBy : "member"} WHERE bringing = ${id}`);
    keepDone(tx, doneOn(edition), { did: "asked_to_check_again", by: ctx.caller, at: state.instant() });
    return accept({ at: refOf(edition) });
  });
  if (done.ok) await arm(state.given.scheduler);
  return done;
}
