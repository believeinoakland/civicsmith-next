// The members' acts on what is brought in: asking for a case by its address, sending files, giving a document the team
// holds, taking a bringing in up or stopping it, and having an edition checked again.
import { CAPTURE_LIMITS, type InformationId } from "@civicsmith/intake-capture";
import {
  type AddressCode,
  type FetchRefusal,
  judgeOrder,
  keepBrowser,
  readPublicAddress,
} from "@civicsmith/intake-fetch";
import { readForUse } from "@civicsmith/intake-file-safety";
import { heldDocuments } from "@civicsmith/intake-review";
import { type Id, type Instant, type Refused, type Sha256Hex, sha256 } from "@civicsmith/kernel-grammar";
import type { CallContext, OffendingItems } from "@civicsmith/kernel-ops";
import { arm } from "@civicsmith/kernel-scheduler";
import { allocateId, sql, type Transaction } from "@civicsmith/kernel-store";
import { noteAct } from "@civicsmith/slice-import";
import type * as K from "@civicsmith/slice-import-keeping";
import {
  addToEdition,
  armImportsHeld,
  casesInHand,
  type FileWanted,
  IMPORT_LIMITS,
  type KeysRead,
  wantedFiles,
} from "@civicsmith/slice-import-keeping";
import type * as C from "../contract.ts";
import { caseNamed, copyOf, pageAddress } from "./addresses.ts";
import {
  bringingHeld,
  bringingShown,
  dropBrought,
  endedAt,
  fail,
  fileRead,
  goOn,
  type Held,
  heldRead,
  isAwaited,
  type Step,
  standsNow,
  type What,
} from "./bringings.ts";
import { FilesDown, keepPut, letGo, one, putStream } from "./files.ts";
import { type Edition, editionAsked, importedOf, refOf } from "./held.ts";
import { BRINGING_ID } from "./ids.ts";
import { DAY_MS, ENDED_SHOWN_MS } from "./limits.ts";
import { type Answer, accept, type Judged, must, refuse, refuseTelling } from "./outcome.ts";
import { batches, orderAfter, pageOf } from "./positions.ts";
import { type ArrivalsState, actRefused, runIn } from "./state.ts";
import { BRINGING, GIVEN, GIVEN_PIECE } from "./tables.ts";
import { limitOf, written } from "./values.ts";

/** Has what is owed after an act here begin at once, here and by what holds the editions. */
export async function armBoth(state: ArrivalsState): Promise<Instant | null> {
  const [ours, theirs] = [await arm(state.given.scheduler), await armImportsHeld(state.given.writing)];
  return ours === null || (theirs !== null && Date.parse(theirs) < Date.parse(ours)) ? theirs : ours;
}

const WAIT_MS = IMPORT_LIMITS.waitDays * DAY_MS;
type Barred = "not_a_session" | "capability_missing";
type OwnBarred = Barred | C.BringingUnknown | C.BringingStanding;

const shownNow = (state: ArrivalsState, id: string): C.Bringing => {
  const held = bringingHeld(state, id);
  if (held === null) throw new TypeError("import-arrivals: a bringing in just written is not held");
  return bringingShown(state, held, WAIT_MS);
};

type Begun = {
  readonly what: What;
  readonly state: "taking_files" | "coming" | "done";
  readonly step: Step;
  readonly isListed?: boolean;
  readonly into?: K.BringInto;
  readonly again?: boolean;
  readonly edition?: Edition | null;
  readonly address?: string | null;
  readonly asked?: { readonly case: Id<"CASE">; readonly edition: number | null } | null;
  readonly publisher?: string | null;
};
const newBringing = (state: ArrivalsState, tx: Transaction): C.BringingId =>
  must(allocateId(tx, BRINGING_ID, Number(state.instant().slice(0, 4)), null), "a bringing in's id");
/** Writes a new bringing in, done for the caller. */
function begin(
  state: ArrivalsState,
  tx: Transaction,
  ctx: CallContext,
  given: Begun,
  id: C.BringingId = newBringing(state, tx),
): C.BringingId {
  const { what, step, into = "beside", again = false, edition = null, address = null, asked = null } = given;
  const { publisher = null, isListed = true } = given;
  const now = state.now();
  const due = given.state === "coming" ? now : given.state === "taking_files" ? now + WAIT_MS : null;
  runIn(
    tx,
    sql`INSERT INTO ${BRINGING} (bringing, by_actor, member, at, listed, what, for_into, again, for_edition, address, asked_case, asked_edition, publisher, given_by, state, step, due, tries, touched) VALUES (${id}, ${ctx.caller}, ${ctx.caller}, ${state.instant()}, ${isListed ? 1 : 0}, ${what}, ${written(into)}, ${again ? 1 : 0}, ${edition?.id ?? null}, ${address}, ${asked?.case ?? null}, ${asked?.edition ?? null}, ${publisher}, ${publisher === null ? null : "member"}, ${given.state}, ${step}, ${due}, 0, ${now})`,
  );
  return id;
}
/** Says of a bringing in that ended as it was asked for which edition it is of. */
function endAt(tx: Transaction, id: string, edition: Edition, how: "already" | "added"): void {
  runIn(
    tx,
    sql`UPDATE ${BRINGING} SET edition = ${edition.id}, held = ${how}, team = ${edition.team}, case_id = ${edition.case}, number = ${edition.edition} WHERE bringing = ${id}`,
  );
}

// ---- from an address ----

/** The edition an address names by its number, where it is held with every file from that same copy. */
function heldFrom(
  state: ArrivalsState,
  copy: string,
  asked: { readonly case: Id<"CASE">; readonly edition: number | null },
): Edition | null {
  if (asked.edition === null) return null;
  for (const { editions } of casesInHand(state.given.held, { case: asked.case }))
    for (const one of editions) {
      const origin = one.from === null ? null : copyOf(one.from);
      if (one.whole && one.edition === asked.edition && origin?.ok === true && origin.value === copy) return one;
    }
  return null;
}

/** A refusal of fetch's, with what it tells of the browser and of when the same may be asked again. */
const notFetched = <K extends string>(refusal: Refused<K, object>): Refused<K, OffendingItems> => {
  const { code, browser, until } = refusal as Refused<K> & {
    readonly browser?: string;
    readonly until?: Instant | null;
  };
  return refuse(code, {
    ...(typeof browser === "string" ? { browser } : {}),
    ...(typeof until === "string" ? { askAgain: until } : {}),
  });
};

// canon:z07vta — The member finds the case and imports it into its own read-only project
// canon:dn5xhj — A search or capture presents as the act of the member behind it, never as a fabricated party
export async function importRun(
  state: ArrivalsState,
  ctx: CallContext,
  args: {
    readonly address: string;
    readonly edition: number | null;
    readonly into: K.BringInto;
    readonly again: boolean;
  },
): Answer<C.Bringing, Barred | AddressCode | C.NoCaseThere | K.ImportUnknown | FetchRefusal["code"]> {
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
  if (!judged.ok) return notFetched(judged);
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
    if (held !== null) endAt(tx, begun, held, "already");
    return begun;
  });
  await arm(state.given.scheduler);
  return accept(shownNow(state, id));
}

// ---- from files ----

export async function openRun(
  state: ArrivalsState,
  ctx: CallContext,
  args: { readonly what: C.BringingFor; readonly publisher: string | null },
): Answer<C.Bringing, Barred | AddressCode | K.EditionRefused> {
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

/** That a bringing in is not where an act fits, and where it is. */
const standingAt = (state: ArrivalsState, held: Held): Refused<C.BringingStanding, OffendingItems> =>
  refuseTelling("bringing_standing", {}, { state: bringingShown(state, held, WAIT_MS).state });
/** A bringing in of the caller's own that takes files, or why it does not. */
function ownTaking(state: ArrivalsState, ctx: CallContext, id: string): Judged<Held, OwnBarred> {
  const barred = actRefused(state, ctx);
  if (barred !== null) return refuse(barred);
  const held = bringingHeld(state, id);
  if (held === null || !held.isListed || held.member !== ctx.caller) return refuse("bringing_unknown");
  return held.state === "taking_files" ? accept(held) : standingAt(state, held);
}
const touch = (state: ArrivalsState, tx: Transaction, id: string): void => {
  const now = state.now();
  runIn(tx, sql`UPDATE ${BRINGING} SET touched = ${now}, due = ${now + WAIT_MS} WHERE bringing = ${id}`);
};

// canon:63h1kb — Before a file is added, each kind's largest file read whole is stated, and a file over it is refused, never half-read
export async function addFileRun(
  state: ArrivalsState,
  ctx: CallContext,
  args: { readonly bringing: string; readonly name: string | null; readonly bytes: number },
): Answer<C.FileGiven, OwnBarred | K.FileOverLimit | C.FilesOverLimit> {
  return state.transact(ctx, (tx): Awaited<ReturnType<typeof addFileRun>> => {
    const own = ownTaking(state, ctx, args.bringing);
    if (!own.ok) return own;
    if (args.bytes > CAPTURE_LIMITS.archive)
      return refuseTelling("file_over_limit", { size: args.bytes, bound: CAPTURE_LIMITS.archive });
    const last = Number(
      state.row(sql`SELECT max(file) AS last FROM ${GIVEN} WHERE bringing = ${own.value.id}`)?.last ?? 0,
    );
    if (last >= IMPORT_LIMITS.files) return refuseTelling("files_over_limit", { bound: IMPORT_LIMITS.files });
    const [row] = runIn(
      tx,
      sql`INSERT INTO ${GIVEN} (bringing, file, name, bytes, pieces, state, looked) VALUES (${own.value.id}, ${last + 1}, ${args.name}, ${args.bytes}, 0, 'coming', 0) RETURNING *`,
    );
    touch(state, tx, own.value.id);
    return accept(fileRead(row ?? {}));
  });
}
/** How many pieces a file of a size comes in. */
const piecesIn = (bytes: number): number => Math.ceil(bytes / IMPORT_LIMITS.pieceBytes);
const pieceSize = ({ bytes }: C.FileGiven, index: number): number =>
  Math.min(IMPORT_LIMITS.pieceBytes, bytes - index * IMPORT_LIMITS.pieceBytes);
/** That a piece is not the next of a file, and which is, unless it has them all. */
const notNext = (given: C.FileGiven): Refused<C.PieceMalformed, OffendingItems> => {
  const { piecesHeld: index, bytes } = given;
  return index < piecesIn(bytes)
    ? refuseTelling("piece_malformed", { index, size: pieceSize(given, index) })
    : refuse("piece_malformed");
};

export async function putPieceRun(
  state: ArrivalsState,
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
    const isPlace = index === given.piecesHeld || index === given.piecesHeld - 1;
    return isPlace && index >= 0 && index < piecesIn(given.bytes) && bytes.length === pieceSize(given, index)
      ? accept({ held: own.value, given })
      : notNext(given);
  };
  const first = judge();
  if (!first.ok) return first;
  const sha = sha256(bytes);
  const { id: act } = first.value.held;
  const put = await putStream(state, act, sha, one(bytes));
  const done =
    put.put !== "held"
      ? refuse("files_unavailable")
      : state.transact(ctx, (tx): Awaited<ReturnType<typeof putPieceRun>> => {
          const again = judge();
          if (!again.ok) return again;
          const { held, given } = again.value;
          const key = sql`SELECT sha FROM ${GIVEN_PIECE} WHERE bringing = ${held.id} AND file = ${given.file} AND place = ${index}`;
          const before = state.row(key)?.sha;
          // The piece last kept may be given again: the same bytes change nothing, and others are not that piece.
          if (before !== undefined && before !== sha) return notNext(given);
          if (before === undefined) {
            runIn(
              tx,
              sql`INSERT INTO ${GIVEN_PIECE} (bringing, file, place, sha) VALUES (${held.id}, ${given.file}, ${index}, ${sha})`,
            );
            runIn(
              tx,
              sql`UPDATE ${GIVEN} SET pieces = ${index + 1} WHERE bringing = ${held.id} AND file = ${given.file}`,
            );
            touch(state, tx, held.id);
          }
          keepPut(state, tx, act, [{ sha256: sha, path: null, carries: null }]);
          return accept({ ...given, piecesHeld: Math.max(given.piecesHeld, index + 1) });
        });
  await armImportsHeld(state.given.writing);
  return done;
}

export async function finishRun(
  state: ArrivalsState,
  ctx: CallContext,
  args: { readonly bringing: string },
): Answer<C.Bringing, OwnBarred | C.FilesIncomplete> {
  keepBrowser(state.given.fetching, ctx);
  const done = state.transact(ctx, (tx): Judged<true, OwnBarred | C.FilesIncomplete> => {
    const own = ownTaking(state, ctx, args.bringing);
    if (!own.ok) return own;
    const files = state.rows(sql`SELECT * FROM ${GIVEN} WHERE bringing = ${own.value.id} ORDER BY file`).map(fileRead);
    const lacking = files.filter(({ bytes, piecesHeld }) => piecesHeld !== piecesIn(bytes));
    if (files.length === 0 || lacking.length > 0)
      return refuse("files_incomplete", { facts: lacking.map(({ file }) => ({ name: "file", value: file })) });
    runIn(tx, sql`UPDATE ${BRINGING} SET state = 'coming' WHERE bringing = ${own.value.id}`);
    goOn(state, tx, own.value.id, "hash");
    return accept(true);
  });
  if (!done.ok) return done;
  await arm(state.given.scheduler);
  return accept(shownNow(state, args.bringing));
}

// ---- a document the team holds ----

/** The digest of a document in use that everybody on the team may see. It is asked again in the commit that adds the
 *  bytes, since a document may go out of use while they are being read. */
// canon:wtjztg — The evidence stays shared, with named exceptions
// canon:81qzj2 — Nothing captured is read, searched, cited or published until it has a file safety verdict
function teamsFile(state: ArrivalsState, ctx: CallContext, document: string): Sha256Hex | null {
  const [held = null] = heldDocuments(state.given.reviewing, ctx, [document as Id<string>]);
  return held === null || held.limitedTo !== null || held.heldFrom !== null ? null : held.capture;
}
/** What an edition lacks that a digest is of: a file it lists, or the original of what it does not carry. */
const wantedFor = (state: ArrivalsState, edition: Edition, sha: string): readonly FileWanted[] =>
  [...wantedFiles(state.given.held, edition.id)].filter(({ sha256: its }) => its === sha);

// canon:q6r1jt — Each finding is "Recreated", "Recreated in part" or "Did not recreate"
export async function completeRun(
  state: ArrivalsState,
  ctx: CallContext,
  args: { readonly at: K.ImportedAsked; readonly document: string },
): Answer<C.Bringing, Barred | K.EditionRefused | C.DocumentNotWanted | "files_unavailable"> {
  const document = args.document as InformationId;
  const barred = actRefused(state, ctx);
  if (barred !== null) return refuse(barred);
  const asked = editionAsked(state, args.at);
  if (!asked.ok) return asked;
  const sha = teamsFile(state, ctx, document);
  if (sha === null || wantedFor(state, asked.value, sha).length === 0) return refuse("document_not_wanted");
  const act = state.write(ctx, (tx) => newBringing(state, tx));
  let put: Awaited<ReturnType<typeof putStream>>;
  try {
    put = await putStream(state, act, sha, readingOf(state, ctx, document));
  } catch (error) {
    if (error instanceof NotReleased) put = { put: "differs" };
    else if (error instanceof FilesDown) put = { put: "files_unavailable" };
    else throw error;
  }
  if (put.put !== "held") {
    await armImportsHeld(state.given.writing);
    return refuse(put.put === "differs" ? "document_not_wanted" : put.put);
  }
  const done = state.transact(ctx, (tx): Judged<true, Barred | K.EditionRefused | C.DocumentNotWanted> => {
    const refused = actRefused(state, ctx);
    if (refused !== null) return refuse(refused);
    const now = editionAsked(state, args.at);
    if (!now.ok) return now;
    const edition = now.value;
    const paths = wantedFor(state, edition, sha).map(({ path }) => path);
    if (paths.length === 0 || teamsFile(state, ctx, document) !== sha) return refuse("document_not_wanted");
    const kept = paths.map((path) => ({ sha256: sha, path }));
    if (!keepPut(state, tx, act, kept)) return refuse("document_not_wanted");
    const { caller: by } = ctx;
    const files = paths.map((path) => ({ path, is: { held: sha }, from: null, by }));
    // It is the team's own capture already, so nothing more is filed of it.
    const added = addToEdition(state.given.writing, tx, { edition: edition.id, act, by, files, given: true, document });
    if (!added.ok) return added;
    if (added.value === null) return refuse("document_not_wanted");
    begin(state, tx, ctx, { what: "missing", state: "done", step: "keep", edition }, act);
    endAt(tx, act, edition, "added");
    dropBrought(state, tx, act);
    runIn(tx, sql`UPDATE ${BRINGING} SET state = 'checking', turn = ${added.value} WHERE bringing = ${act}`);
    return accept(true);
  });
  if (!done.ok) {
    state.write(ctx, (tx) => letGo(state, tx, act, "all"));
    await armImportsHeld(state.given.writing);
    return done;
  }
  await armBoth(state);
  return accept(shownNow(state, act));
}
/** The document may not be read by the team, or no longer. */
class NotReleased extends Error {}
// canon:81qzj2 — Nothing captured is read, searched, cited or published until it has a file safety verdict
async function* readingOf(state: ArrivalsState, ctx: CallContext, document: Id<string>): AsyncGenerator<Uint8Array> {
  for (let offset = 0; ; ) {
    const read = await readForUse(state.given.safety, ctx, document, null, {
      offset,
      length: IMPORT_LIMITS.pieceBytes,
    });
    if (!read.ok) {
      if (read.code === "range_malformed" && offset === 0) return;
      throw read.code === "files_unavailable" || read.code === "range_malformed" ? new FilesDown() : new NotReleased();
    }
    yield read.value.bytes;
    offset += read.value.bytes.length;
    if (offset >= read.value.size || read.value.bytes.length === 0) return;
  }
}

// ---- what is under way ----

export async function bringingsRun(
  state: ArrivalsState,
  _ctx: CallContext,
  { after, limit }: { readonly after: string | null; readonly limit: number },
): Answer<K.ImportPage<C.Bringing>, K.PositionMalformed> {
  const from = orderAfter(state, "bringings", after, Number.MAX_SAFE_INTEGER);
  if (!from.ok) return from;
  const since = state.now() - ENDED_SHOWN_MS;
  const rows = batches(from.value, (before) =>
    state.rows(
      sql`SELECT * FROM ${BRINGING} WHERE listed = 1 AND n < ${before} AND (state IN ('taking_files', 'coming', 'checking') OR touched > ${since}) ORDER BY n DESC LIMIT 50`,
    ),
  );
  return accept(
    await pageOf(state, "bringings", rows, limitOf(limit), (row) => {
      const held = heldRead(row);
      return endedAt(state, held) > since ? bringingShown(state, held, WAIT_MS) : null;
    }),
  );
}

// canon:zk9t2b — When the member behind a watch or a sweep leaves the team, it pauses until another member takes it over
export async function takeUpRun(
  state: ArrivalsState,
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
    const hasFailed = standsNow(state, held).at === "failed" && held.address !== null;
    if (!isWaiting && !hasFailed) return standingAt(state, held);
    runIn(
      tx,
      sql`UPDATE ${BRINGING} SET member = ${ctx.caller}, state = 'coming', why = NULL, opening = NULL, held_sha = NULL, given_sha = NULL, fits = NULL WHERE bringing = ${held.id}`,
    );
    // What a failed one had brought is gone, so it begins again.
    if (hasFailed)
      runIn(
        tx,
        sql`UPDATE ${BRINGING} SET manifest = NULL, page = NULL, keys = NULL, of_bytes = NULL, edition = NULL, held = NULL, turn = NULL WHERE bringing = ${held.id}`,
      );
    goOn(state, tx, held.id, hasFailed ? "page" : held.step);
    return accept(true);
  });
  if (!done.ok) return done;
  await arm(state.given.scheduler);
  return accept(shownNow(state, args.bringing));
}
export async function stopRun(
  state: ArrivalsState,
  ctx: CallContext,
  args: { readonly bringing: string },
): Answer<{ readonly stopped: true }, OwnBarred> {
  const done = state.transact(ctx, (tx): Awaited<ReturnType<typeof stopRun>> => {
    const refused = actRefused(state, ctx);
    if (refused !== null) return refuse(refused);
    const held = bringingHeld(state, args.bringing);
    if (held === null || !held.isListed) return refuse("bringing_unknown");
    if (held.state !== "taking_files" && held.state !== "coming") return standingAt(state, held);
    fail(state, tx, held.id, { why: "nothing_missing" });
    runIn(tx, sql`UPDATE ${BRINGING} SET state = 'stopped', why = NULL WHERE bringing = ${held.id}`);
    return accept({ stopped: true });
  });
  if (done.ok) await armBoth(state);
  return done;
}

// ---- checking again ----

/** The address an edition's publisher was asked at before, and who gave it: one a member gave, for the case or for this
 *  edition, before the one the case gives itself, which stays the case's own word however the edition came. */
// canon:bdshj6 — A package from another team proves integrity, not authorship
function askedBefore(state: ArrivalsState, edition: Edition): Pick<KeysRead, "address" | "givenBy"> {
  const read = importedOf(state, edition.imported)?.keys ?? null;
  if (read?.givenBy === "member") return read;
  if (edition.from !== null) return { address: edition.from, givenBy: "member" };
  return read ?? { address: edition.address, givenBy: "case" };
}

// canon:k90vzg — Each finding is confirmed on import by recreating it from the case file
// canon:tsdy52 — The team's public page lists its owners' public signing keys, without names
export async function checkAgainRun(
  state: ArrivalsState,
  ctx: CallContext,
  args: { readonly at: K.ImportedAsked; readonly publisher: string | null },
): Answer<{ readonly at: K.ImportedRef }, Barred | K.EditionRefused | K.NotYetChecked | AddressCode> {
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
    if (edition.checking || isAwaited(state, edition.id)) return refuse("not_yet_checked");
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
    noteAct(state.given.within, tx, edition.imported, {
      edition: edition.edition,
      did: "asked_to_check_again",
      by: ctx.caller,
    });
    return accept({ at: refOf(edition) });
  });
  if (done.ok) await armBoth(state);
  return done;
}
