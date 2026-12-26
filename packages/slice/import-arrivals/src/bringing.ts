// The consumer that brings cases in: one step of one bringing in at a time, each done under a claim and written in one
// commit that finds the bringing in where the step began, so that a run stopped at any instant is done again from there.
import { CAPTURE_LIMITS } from "@civicsmith/intake-capture";
import { type Id, type Instant, instantAt, type Sha256Hex, sha256, startSha256 } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import { parseFileUpload, type Row, sql, type Transaction } from "@civicsmith/kernel-store";
import { type CaseDocument, readCaseDocument } from "@civicsmith/slice-case-document";
import {
  caseFilePath,
  MANIFEST_PATH,
  type Manifest,
  readManifest,
  writeManifest,
} from "@civicsmith/slice-case-judging";
import type { NotCome } from "@civicsmith/slice-import-keeping";
import {
  addToEdition,
  armImportsHeld,
  casesInHand,
  checkAnew,
  type EditionComing,
  editionSigner,
  type FileCome,
  type FileWanted,
  IMPORT_LIMITS,
  type ImportedEditionId,
  keepEdition,
  keepKeys,
  keepSaid,
  type PageSaid,
  placeOfEdition,
  wantedFiles,
} from "@civicsmith/slice-import-keeping";
import type { PulledPage } from "@civicsmith/slice-public-read";
import type { OpenCaseFile, OpenRefused } from "@civicsmith/tool-case-checker";
import type { BringingFailure, BringingWaits } from "../contract.ts";
import { copyOf, fileAddress } from "./addresses.ts";
import { type Asking, arriving, ask, askPage, BrokenOff, type Nothing, nextTry } from "./asking.ts";
import {
  bringingHeld,
  dropBrought,
  fail,
  goOn,
  type Held,
  heldRead,
  isAnyChecked,
  keepChecked,
  type PageFacts,
  type Step,
} from "./bringings.ts";
import { joined } from "./bytes.ts";
import {
  digestOf,
  FilesDown,
  keepPut,
  letGo,
  one,
  type Put,
  piecedFile,
  piecesOf,
  putStream,
  storedFile,
  streamed,
  Trouble,
  wholeFile,
} from "./files.ts";
import { type Edition, editionOf } from "./held.ts";
import { keysOn } from "./keys.ts";
import { DAY_MS, RETRY_MS, RUN_MS, RUN_PIECES, TRIES } from "./limits.ts";
import {
  carriedBy,
  DOCUMENT_PATH,
  type GivenFile,
  type GivenHeld,
  givenFiles,
  MANIFEST_MOST,
  manifestOf,
  openGiven,
} from "./opening.ts";
import { textOf, utf8 } from "./platform.ts";
import { type ArrivalsState, runIn } from "./state.ts";
import { BRINGING, COMING, GIVEN, GIVEN_PIECE, GONE_ENTRY, GONE_SAID } from "./tables.ts";
import { json, textOrNull, written } from "./values.ts";

/** Why a file is not here that nothing a member sent held, and one that was expunged from here. */
const NOT_SENT = written({ why: "not_sent" });
const REMOVED = written({ why: "removed_here" });
const SIGNATURE_PATH = caseFilePath({ is: "case_signature" });

type At = {
  readonly state: ArrivalsState;
  readonly ctx: CallContext;
  readonly held: Held;
  /** When this run ends. */
  readonly until: number;
};
const askingOf = ({ state, ctx, held }: At): Asking => ({ state, ctx, act: held.id });
const hasTime = ({ state, until }: At): boolean => state.now() < until;

/** Writes what a step came to, where the bringing in still stands at that step; nothing where a member stopped it or
 *  took it up meanwhile. `put` are the files put for what is written. */
// canon:rmtktn — The consequences of a change are written before the record of the change
function settle({ state, ctx, held }: At, work: (tx: Transaction) => void, put: readonly Sha256Hex[] = []): void {
  state.write(ctx, (tx) => {
    const now = bringingHeld(state, held.id);
    const isStanding = now?.state === "coming" && now.step === held.step && now.member === held.member;
    if (isStanding) work(tx);
    // One taken up meanwhile may have put the same files for itself, and else they go when their time is over.
    else if (now?.state !== "coming") letGo(state, tx, held.id, put);
  });
}
const failed = (at: At, why: BringingFailure): void => settle(at, (tx) => fail(at.state, tx, at.held.id, { why }));
const next = (at: At, step: Step): void => settle(at, (tx) => goOn(at.state, tx, at.held.id, step));

/** Leaves the bringing in to wait, and to be tried again when that is over. */
function wait(at: At, why: BringingWaits["why"], until: Instant | null, counts: boolean): void {
  const { state, held } = at;
  const isMembers = why === "member_gone" || why === "browser_unread";
  const tries = held.tries + (counts ? 1 : 0);
  const again = isMembers ? instantAt(state.now() + DAY_MS, "millisecond") : nextTry(state, until, tries, RETRY_MS);
  const waits: BringingWaits = { why, until: isMembers ? null : again };
  settle(at, (tx) =>
    runIn(
      tx,
      sql`UPDATE ${BRINGING} SET waits = ${written(waits)}, due = ${Date.parse(again)}, tries = ${tries} WHERE bringing = ${held.id}`,
    ),
  );
}
/** What follows where nothing came of a request: a wait; or what the step does without it, once it has been asked for
 *  as often as is worth while or never comes. */
function without(at: At, nothing: Nothing, givingUp: () => void): void {
  const { waits } = nothing;
  if (waits === null || (waits.counts && at.held.tries + 1 >= TRIES)) givingUp();
  else wait(at, waits.for, waits.until, waits.counts);
}

// ---- the case's page ----

async function takePage(at: At): Promise<void> {
  const { state, held } = at;
  const { address, askedCase, askedEdition } = held;
  if (address === null || askedCase === null)
    throw new TypeError("import-arrivals: a case's page is asked with no address");
  const copy = copyOf(address);
  if (!copy.ok) return failed(at, "not_a_public_page");
  const target = { at: "case", case: askedCase, edition: askedEdition } as const;
  const came = await askPage(askingOf(at), copy.value, target);
  if ("nothing" in came) return without(at, came.nothing, () => failed(at, came.nothing.why));
  if ("unread" in came) {
    if (came.unread !== "not_published_there") return failed(at, came.unread);
    // Nothing is there: a copy that has no such case is told from a host that is no team's.
    const team = await askPage(askingOf(at), copy.value, { at: "team" });
    if ("nothing" in team) return without(at, team.nothing, () => failed(at, came.unread));
    return failed(at, "page" in team ? "not_published_there" : "not_a_public_page");
  }
  const { page } = came;
  const { edition, caseFile } = page;
  // A text that isn't shown whole is one an order withholds, which goes from `slice/public-read` with wave 10's unit.
  if (edition.document.shown !== "whole" || "deleted" in caseFile) return failed(at, "not_published_there");
  const text = utf8(edition.document.text);
  const facts: PageFacts = {
    said: saidOn(page, copy.value, came.at),
    document: edition.sha256,
    deleted: (caseFile.filesDeleted ?? []).flatMap(({ path, by }) => (typeof path === "string" ? [{ path, by }] : [])),
    archives: caseFile.archives.state === "written" ? caseFile.archives.parts : [],
  };
  // A text this copy can't read is refused before any more of the case is fetched.
  const document = readCaseDocument(edition.document.text);
  if (!document.ok) {
    const opening = notReadable(document);
    return settle(at, (tx) => fail(state, tx, held.id, { why: opening.code }, opening));
  }
  const { slug } = document.value.team;
  const coming: EditionComing = {
    team: slug,
    case: askedCase,
    edition: edition.edition,
    document: edition.sha256,
    manifest: caseFile.manifest,
    read: null,
  };
  if (placedEarly(at, coming)) return;
  const its = { team: slug, case: askedCase };
  const put = await putStream(state, held.id, edition.sha256, one(text));
  if (put.put !== "held") return notPut(at, put, () => failed(at, "public_page_malformed"));
  settle(
    at,
    (tx) => {
      runIn(
        tx,
        sql`UPDATE ${BRINGING} SET page = ${written(hasExpungedWords(state, held, its) ? { ...facts, said: "to_read_again" } : facts)}, manifest = ${caseFile.manifest}, team = ${slug}, case_id = ${askedCase}, number = ${edition.edition} WHERE bringing = ${held.id}`,
      );
      runIn(
        tx,
        sql`INSERT OR REPLACE INTO ${COMING} (bringing, n, path, sha, bytes, part, listed, held, held_bytes, got, by_actor) VALUES (${held.id}, 0, ${DOCUMENT_PATH}, ${edition.sha256}, ${text.length}, 1, 1, ${edition.sha256}, ${put.bytes}, ${copy.value}, ${held.member})`,
      );
      keepPut(state, tx, held.id, [{ sha256: edition.sha256, path: DOCUMENT_PATH }]);
      goOn(state, tx, held.id, "keys");
    },
    [edition.sha256],
  );
}
/** Whether words were expunged of what is held of a case, its publisher's of itself or an entry's: then what a page
 *  says is not kept with what is being brought in, since it may give them again. */
// canon:2tmbhk — Expunging reaches history and its manifest, leaving a tombstone
function hasExpungedWords(
  state: ArrivalsState,
  { forEdition }: Held,
  its: { readonly team: string | null; readonly case: string | null },
): boolean {
  const added = forEdition === null ? null : editionOf(state, forEdition);
  const imported =
    added !== null
      ? [added.imported]
      : its.case === null
        ? []
        : [...casesInHand(state.given.held, { case: its.case as Id<"CASE"> })]
            .filter(({ team }) => team === its.team)
            .map((one) => one.imported);
  return imported.some((one) =>
    state.has(
      sql`SELECT 1 AS gone FROM ${GONE_ENTRY} WHERE imported = ${one} UNION ALL SELECT 1 FROM ${GONE_SAID} WHERE imported = ${one} LIMIT 1`,
    ),
  );
}
const saidOn = (
  { identity, matterStake, editions, laterMissing }: Extract<PulledPage, { readonly at: "case" }>,
  address: string,
  readAt: Instant,
): PageSaid => ({
  identity,
  matterStake,
  address,
  readAt,
  editions,
  docketWhole: false,
  ...(laterMissing === undefined ? {} : { laterMissing }),
});
/** What a team's own page says of it, which gives neither a case's stake nor its editions. */
const teamSaid = (
  { identity }: Extract<PulledPage, { readonly at: "team" }>,
  address: string,
  readAt: Instant,
): PageSaid => ({ identity, matterStake: "stake_untold", address, readAt, editions: null, docketWhole: false });
/** What follows where the store took no file: a wait, or, where the bytes are not their digest's, what the step says. */
function notPut(at: At, put: Exclude<Put, { readonly put: "held" }>, differs: () => void): void {
  if (put.put === "files_unavailable") wait(at, "files_unavailable", null, false);
  else differs();
}

/** Ends a bringing in as soon as it is known that its edition can be kept nowhere, or is held whole. */
// canon:ctgmk2 — A case file is imported into a new, read-only project; a newer edition arrives beside the old
function placedEarly(at: At, coming: EditionComing): boolean {
  const { state, held } = at;
  const placed = placeOfEdition(state.given.held, coming, held.into, held.again);
  const { team, edition: number } = coming;
  const say = (tx: Transaction) =>
    runIn(
      tx,
      sql`UPDATE ${BRINGING} SET team = ${team}, case_id = ${coming.case}, number = ${number} WHERE bringing = ${held.id}`,
    );
  if (!placed.ok) {
    settle(at, (tx) => {
      say(tx);
      fail(state, tx, held.id, { why: placed.code, ...placed });
    });
    return true;
  }
  const already = placed.value;
  if (already === null || !already.whole) return false;
  settle(at, (tx) => {
    say(tx);
    endHeld(at, tx, already);
  });
  return true;
}
function endHeld({ state, held }: At, tx: Transaction, edition: Edition): void {
  dropBrought(state, tx, held.id);
  runIn(
    tx,
    sql`UPDATE ${BRINGING} SET state = 'done', held = 'already', edition = ${edition.id}, waits = NULL, due = NULL, touched = ${state.now()} WHERE bringing = ${held.id}`,
  );
}

// ---- the publisher's keys ----

/** Reads the keys the team's page lists, and what it says of itself. That page not answering stops nothing: then no key
 *  was compared, which the check says. */
// canon:tsdy52 — The team's public page lists its owners' public signing keys, without names
async function takeKeys(at: At): Promise<void> {
  const { state, held } = at;
  const then: Step = held.what === "check" ? "recheck" : held.address === null ? "keep" : "manifest";
  if (held.publisher === null) return next(at, then);
  const copy = copyOf(held.publisher);
  if (!copy.ok) return next(at, then);
  const came = await askPage(askingOf(at), copy.value, { at: "team" });
  // A new check is not held up by its member: it goes by the keys read before.
  const isMembers = "nothing" in came && ["member_gone", "browser_unread"].includes(came.nothing.waits?.for ?? "");
  if (isMembers && held.what === "check") return next(at, then);
  if ("nothing" in came) return without(at, came.nothing, () => next(at, then));
  if ("unread" in came) return next(at, then);
  const read = keysOn(came.page, copy.value, held.givenBy ?? "case", came.at);
  const said = teamSaid(came.page, copy.value, came.at);
  settle(at, (tx) => {
    runIn(tx, sql`UPDATE ${BRINGING} SET keys = ${written(read)} WHERE bringing = ${held.id}`);
    if (held.page === null) {
      const its = { team: textOrNull(held.row.team), case: textOrNull(held.row.case_id) };
      const facts: PageFacts = {
        said: hasExpungedWords(state, held, its) ? "to_read_again" : said,
        document: "" as Sha256Hex,
        deleted: [],
        archives: [],
      };
      runIn(tx, sql`UPDATE ${BRINGING} SET page = ${written(facts)} WHERE bringing = ${held.id}`);
    }
    goOn(state, tx, held.id, then);
  });
}

// ---- the manifest ----

async function takeManifest(at: At): Promise<void> {
  const { state, held } = at;
  const { publisher, manifest: sha, page } = held;
  if (publisher === null || sha === null || page === null)
    throw new TypeError("import-arrivals: a manifest is asked for before the case's page");
  const came = await ask(askingOf(at), fileAddress(publisher, sha), MANIFEST_MOST);
  const refused = (nothing: Nothing) => without(at, nothing, () => failed(at, nothing.why));
  if ("nothing" in came) return refused(came.nothing);
  let bytes: Uint8Array;
  try {
    bytes = await gathered(arriving(state, came.came));
  } catch (error) {
    if (error instanceof BrokenOff) return refused(error.nothing);
    throw error;
  }
  if (sha256(bytes) !== sha) return failed(at, "public_page_other");
  const read = readManifest(textOf(bytes) ?? "");
  if (!read.ok) return failed(at, read.code);
  const manifest = read.value;
  if (manifest.case !== held.askedCase || manifest.edition !== Number(held.row.number))
    return failed(at, "public_page_other");
  if (manifest.document !== page.document) return failed(at, "document_altered");
  const put = await putStream(state, held.id, sha, one(bytes));
  if (put.put !== "held") return notPut(at, put, () => failed(at, "public_page_other"));
  settle(
    at,
    (tx) => {
      keepPut(state, tx, held.id, [{ sha256: sha, path: MANIFEST_PATH }]);
      const deleted = new Map(page.deleted.map(({ path, by }) => [path, by]));
      listFiles(state, tx, held, { manifest, sha }, (path) => {
        const by = deleted.get(path);
        return by === undefined ? null : { why: "deleted_there", by };
      });
      const isWhole = page.archives.length > 0 && page.archives.length === manifest.parts.length;
      // An archive that carries what was expunged here is not fetched: the other files of its part are, one by one.
      const barred = new Set(
        [...wantedFiles(state.given.held, manifest)].filter(({ expunged }) => expunged).map(({ part }) => part),
      );
      const wanted = isWhole ? [...page.archives.entries()].filter(([part]) => !barred.has(part + 1)) : [];
      for (const [part, archive] of wanted)
        runIn(
          tx,
          sql`INSERT INTO ${GIVEN} (bringing, file, name, bytes, pieces, part, state, sha, looked) VALUES (${held.id}, ${part + 1}, NULL, ${archive.bytes}, 0, ${part + 1}, 'coming', ${archive.sha256}, 1)`,
        );
      goOn(state, tx, held.id, wanted.length > 0 ? "archives" : "files");
    },
    [sha],
  );
}
async function gathered(chunks: AsyncIterable<Uint8Array>): Promise<Uint8Array> {
  const parts: Uint8Array[] = [];
  for await (const part of chunks) parts.push(part);
  return joined(...parts);
}

/** The manifest of the case brought in, with its digest. */
type Listing = { readonly manifest: Manifest; readonly sha: Sha256Hex };
const comingOf = ({ manifest, sha }: Listing, read: EditionComing["read"] = null): EditionComing => {
  const { team, case: ofCase, edition, document } = manifest;
  return { team, case: ofCase, edition, document, manifest: sha, read };
};
/** The edition held that a bringing in adds files to, where it is of one: the one named, or the one it brings again. */
function addedTo(state: ArrivalsState, held: Held, listing: Listing | null): Edition | null {
  if (held.forEdition !== null) return editionOf(state, held.forEdition);
  if (listing === null) return null;
  const placed = placeOfEdition(state.given.held, comingOf(listing), held.into, held.again);
  return placed.ok ? placed.value : null;
}
/** Lists the files wanted: all the manifest names, or, for an edition held, those it lacks or has altered. One that its
 *  publisher deleted, or that is larger than is taken in, is asked for nowhere, and is said not to have come; and what
 *  was expunged from here, from this edition or another, is not brought in again, but where a member gives the file
 *  itself for an edition that lacks it. */
// canon:2tmbhk — Expunging reaches history and its manifest, leaving a tombstone
// canon:tnxf4b — The removal of cited material is never silent
// canon:63h1kb — Before a file is added, each kind's largest file read whole is stated, and a file over it is refused, never half-read
// canon:693q64 — A document in a published case that must be destroyed is destroyed alone, and the edition stays, with a note of what was done and why
function listFiles(
  state: ArrivalsState,
  tx: Transaction,
  held: Held,
  listing: Listing | null,
  missing: (path: string) => NotCome | null,
): void {
  const edition = addedTo(state, held, listing);
  const of = edition?.id ?? listing?.manifest;
  if (of === undefined) throw new TypeError("import-arrivals: files are listed of no case");
  const isGiven = held.forEdition !== null;
  const causeOf = ({ path, bytes: size, expunged }: FileWanted): string | null => {
    if (expunged && !isGiven) return REMOVED;
    const cause = size > CAPTURE_LIMITS.archive ? ({ why: "file_over_limit" } as const) : missing(path);
    return cause === null ? null : written(cause);
  };
  let bytes = 0;
  let n = 0;
  let isTextWanted = false;
  for (const file of wantedFiles(state.given.held, of)) {
    n += 1;
    isTextWanted ||= file.path === DOCUMENT_PATH;
    // An edition held says already what it lacks since that was expunged.
    if (edition !== null && file.expunged && !isGiven) continue;
    bytes += file.bytes;
    runIn(
      tx,
      sql`INSERT INTO ${COMING} (bringing, n, path, sha, bytes, part, listed, cause) VALUES (${held.id}, ${n}, ${file.path}, ${file.sha256}, ${file.bytes}, ${file.part}, ${file.listed ? 1 : 0}, ${causeOf(file)}) ON CONFLICT (bringing, path) DO UPDATE SET n = excluded.n, sha = excluded.sha, bytes = excluded.bytes, part = excluded.part`,
    );
  }
  if (!isTextWanted) runIn(tx, sql`DELETE FROM ${COMING} WHERE bringing = ${held.id} AND path = ${DOCUMENT_PATH}`);
  runIn(tx, sql`UPDATE ${BRINGING} SET of_bytes = ${bytes} WHERE bringing = ${held.id}`);
}

// ---- the archives ----

/** Fetches the archives one after another, each taken up again where it was broken off; one that can't be had is left,
 *  and its files are asked for one by one. */
// canon:m6fqwb — A large case file is split into fingerprinted parts, never trimmed
async function takeArchives(at: At): Promise<void> {
  const { state, held } = at;
  const row = state.row(
    sql`SELECT * FROM ${GIVEN} WHERE bringing = ${held.id} AND state = 'coming' ORDER BY file LIMIT 1`,
  );
  if (row === null || held.publisher === null) return next(at, "unpack");
  const [file, bytes, sha] = [Number(row.file), Number(row.bytes), String(row.sha) as Sha256Hex];
  const never = () => ended(null, null);
  /** `carries` is what an archive that came holds of the case; one that holds what was expunged meanwhile is left out as
   *  one that never came, and its files are asked for by themselves. */
  const ended = (carries: Manifest["files"] | null, got: string | null) =>
    settle(
      at,
      (tx) => {
        const isKept =
          carries !== null &&
          !isExpunged(state, held, carries) &&
          keepPut(state, tx, held.id, [{ sha256: sha, path: null, carries }]);
        runIn(
          tx,
          sql`UPDATE ${GIVEN} SET state = ${isKept ? "whole" : "never"}, got = ${got}, by_actor = ${held.member}, upload = NULL, etag = NULL WHERE bringing = ${held.id} AND file = ${file}`,
        );
        if (!isKept) letGoUnnamed(state, tx, held, sha);
        goOn(state, tx, held.id, "archives");
      },
      carries === null ? [] : [sha],
    );
  const manifest = held.manifest === null ? null : await manifestOf(state, held.manifest);
  if (manifest === null || bytes > CAPTURE_LIMITS.archive) return never();
  const its = manifest.files.filter(({ part }) => part === Number(row.part));
  if (isExpunged(state, held, its)) return never();
  const kept = row.upload === null ? null : parseFileUpload(json(row.upload));
  const upload = kept?.ok === true ? kept.value : null;
  const etag = row.etag === null ? null : String(row.etag);
  const from = upload === null || etag === null ? null : { offset: upload.size, etag };
  const came = await ask(askingOf(at), fileAddress(held.publisher, sha), bytes, from);
  if ("nothing" in came) return without(at, came.nothing, never);
  const { body, validators, observed } = came.came;
  const isTakenUp = from !== null && body.begins === from.offset;
  try {
    const put = await putStream(state, held.id, sha, arriving(state, came.came), {
      from: isTakenUp ? upload : null,
      keep: (now) =>
        settle(at, (tx) =>
          runIn(
            tx,
            sql`UPDATE ${GIVEN} SET upload = ${written(now)}, etag = ${validators.etag} WHERE bringing = ${held.id} AND file = ${file}`,
          ),
        ),
    });
    if (put.put === "held") ended(its, observed.servedFrom);
    else notPut(at, put, never);
  } catch (error) {
    if (!(error instanceof BrokenOff)) throw error;
    // What had come of it is progress, so a large archive over a poor line is never given up while any more comes.
    const now = state.row(sql`SELECT upload FROM ${GIVEN} WHERE bringing = ${held.id} AND file = ${file}`);
    const isFurther = now !== null && now.upload !== row.upload;
    without(isFurther ? { ...at, held: { ...held, tries: 0 } } : at, error.nothing, never);
  }
}

// ---- what a member sent ----

/** Leaves out files that are held no longer, since they held what was expunged meanwhile, answering whether any was. */
// canon:2tmbhk — Expunging reaches history and its manifest, leaving a tombstone
function leftOut(at: At, gone: ReadonlySet<number>): boolean {
  const { state, held } = at;
  if (gone.size > 0) settle(at, (tx) => leaveOut(state, tx, held, gone));
  return gone.size > 0;
}
function leaveOut(state: ArrivalsState, tx: Transaction, { id }: Held, files: Iterable<number>): void {
  for (const file of files)
    runIn(tx, sql`UPDATE ${GIVEN} SET state = 'never' WHERE bringing = ${id} AND file = ${file}`);
}

/** Takes the digest of each file a member sent, by which it is known whatever it is called. */
async function takeDigests(at: At): Promise<void> {
  const { state, held } = at;
  const row = state.row(sql`SELECT * FROM ${GIVEN} WHERE bringing = ${held.id} AND state = 'coming' LIMIT 1`);
  if (row === null) return next(at, "open");
  const file = Number(row.file);
  const trouble = new Trouble();
  const sha = await digestOf(piecedFile(state, held.id, file, trouble), Number(row.bytes));
  if (leftOut(at, trouble.gone)) return;
  settle(at, (tx) =>
    runIn(tx, sql`UPDATE ${GIVEN} SET state = 'whole', sha = ${sha} WHERE bringing = ${held.id} AND file = ${file}`),
  );
}

/** The signed text of the case that a bringing in has already, or that the edition it is for holds. */
async function textHeld(state: ArrivalsState, held: Held): Promise<GivenHeld | null> {
  const row = state.row(
    sql`SELECT held AS sha, held_bytes AS bytes FROM ${COMING} WHERE bringing = ${held.id} AND path = ${DOCUMENT_PATH} AND held IS NOT NULL`,
  );
  if (row !== null) {
    const sha = String(row.sha) as Sha256Hex;
    return { sha, bytes: Number(row.bytes), read: storedFile(state, sha) };
  }
  const sha = editionOf(state, held.forEdition ?? "")?.document;
  if (sha === undefined) return null;
  const text = await storedFile(state, sha)(0, IMPORT_LIMITS.heldBytes);
  return { sha, bytes: text.length, read: async (offset, length) => text.subarray(offset, offset + length) };
}

/** Tells the store what each file a member sent carries, now that it was looked into, and leaves out one that holds what
 *  was expunged since it was sent; answers whether each is still here. Nothing is taken out of a file before this. */
// canon:2tmbhk — Expunging reaches history and its manifest, leaving a tombstone
async function looked(
  at: At,
  files: readonly GivenFile[],
  opened: Parameters<typeof carriedBy>[1],
  trouble: Trouble,
): Promise<boolean> {
  const { state, held } = at;
  const carried = await carriedBy(files, opened);
  trouble.check();
  if (leftOut(at, trouble.gone)) return false;
  return state.write(at.ctx, (tx) => {
    if (bringingHeld(state, held.id)?.state !== "coming") return false;
    const gone = files.filter(({ file }) => {
      const carries = carried.get(file) ?? [];
      const pieces = new Set(piecesOf(state, held.id, file));
      return !keepPut(
        state,
        tx,
        held.id,
        [...pieces].map((sha256) => ({ sha256, path: null, carries })),
      );
    });
    leaveOut(
      state,
      tx,
      held,
      gone.map(({ file }) => file),
    );
    runIn(tx, sql`UPDATE ${GIVEN} SET looked = 1 WHERE bringing = ${held.id}`);
    return gone.length === 0;
  });
}

/** Opens what a member sent, by which its case and edition are known and its files are wanted. */
// canon:q6r1jt — Each finding is "Recreated", "Recreated in part" or "Did not recreate"
async function openSent(at: At): Promise<void> {
  const { state, held } = at;
  if (held.forEdition !== null) {
    const edition = editionOf(state, held.forEdition);
    if (edition === null) return failed(at, "edition_expunged");
    return settle(at, (tx) => {
      runIn(
        tx,
        sql`UPDATE ${BRINGING} SET manifest = NULL, team = ${edition.team}, case_id = ${edition.case}, number = ${edition.edition}, publisher = coalesce(publisher, ${edition.address}), given_by = coalesce(given_by, 'case') WHERE bringing = ${held.id}`,
      );
      listFiles(state, tx, held, null, () => null);
      goOn(state, tx, held.id, "unpack");
    });
  }
  const trouble = new Trouble();
  const files = givenFiles(state, held.id, trouble);
  const opened = await openGiven(files, null, trouble);
  if (leftOut(at, trouble.gone)) return;
  if (!opened.ok) return settle(at, (tx) => fail(state, tx, held.id, { why: opened.code }, opened));
  const { manifest, manifestSha256, document, documentSha256 } = opened.value;
  if (documentSha256 !== manifest.document)
    return settle(at, (tx) => fail(state, tx, held.id, { why: "document_altered", held: null, given: documentSha256 }));
  const listing = { manifest, sha: manifestSha256 };
  if (placedEarly(at, comingOf(listing))) return;
  // Where one of them is left out, what is left is opened again.
  if (!(await looked(at, files, opened, trouble))) return;
  const put = await putStream(state, held.id, manifestSha256, one(utf8(writeManifest(manifest))));
  if (put.put !== "held") return notPut(at, put, () => failed(at, "manifest_malformed"));
  settle(
    at,
    (tx) => {
      runIn(
        tx,
        sql`UPDATE ${BRINGING} SET manifest = ${manifestSha256}, team = ${document.team.slug}, case_id = ${document.case}, number = ${document.edition}, publisher = coalesce(publisher, ${document.team.address}), given_by = coalesce(given_by, 'case') WHERE bringing = ${held.id}`,
      );
      keepPut(state, tx, held.id, [{ sha256: manifestSha256, path: MANIFEST_PATH }]);
      listFiles(state, tx, held, listing, () => null);
      goOn(state, tx, held.id, "unpack");
    },
    [manifestSha256],
  );
}

// ---- taking the case's files out of what came ----

/** Puts each wanted file in the store by itself: from the archives, or from the files given beside them. */
async function unpack(at: At): Promise<void> {
  const { state, held } = at;
  const trouble = new Trouble();
  const files = givenFiles(state, held.id, trouble);
  const wanted = () =>
    state.row(
      sql`SELECT * FROM ${COMING} WHERE bringing = ${held.id} AND held IS NULL AND cause IS NULL ORDER BY n LIMIT 1`,
    );
  // What a member sent is taken out of its archives before a page is waited for, so that a document expunged meanwhile
  // goes alone, and not the archive with all else that is in it.
  const after: Step = held.address === null ? "keys" : "files";
  let opened: Awaited<ReturnType<typeof caseIn>> | undefined;
  if (files.some(({ isLooked }) => !isLooked)) {
    opened = await caseIn(state, held, files, trouble);
    if (leftOut(at, trouble.gone) || !(await looked(at, files, opened, trouble))) return;
  }
  for (;;) {
    const row = wanted();
    if (row === null) return next(at, after);
    const { n, path, sha } = { n: Number(row.n), path: String(row.path), sha: String(row.sha) as Sha256Hex };
    if (isExpunged(state, held, [wantedAt(row)])) {
      settle(at, (tx) => notTaken(tx, held, n));
      continue;
    }
    const given = files.find((file) => file.sha === sha);
    if (opened === undefined && given === undefined) opened = await caseIn(state, held, files, trouble);
    const took: TookOut | null =
      given !== undefined
        ? { put: await putStream(state, held.id, sha, streamed(given.read, given.bytes)), sha }
        : opened === null || opened === undefined || Number(row.listed) === 0
          ? null
          : await takeOut(at, opened.value, path, sha);
    trouble.check();
    // What was read of a file that is held no longer says nothing of the case: the others are looked through again.
    if (leftOut(at, trouble.gone)) return;
    if (took?.put.put === "files_unavailable") return wait(at, "files_unavailable", null, false);
    // A file of an archive came from where that archive did, for the member it was then fetched for.
    const from = given ?? files.find((file) => file.part === Number(row.part));
    const by = from?.by ?? held.member;
    // One that came altered in an archive that was fetched may be sound by itself.
    const isHeld = took?.put.put === "held" && (took.sha === sha || after !== "files");
    // What is nowhere in the archives of a case that is fetched is asked for by itself.
    const cause = after === "files" && Number(row.listed) === 1 ? ASK_ALONE : NOT_SENT;
    settle(
      at,
      (tx) => {
        if (isHeld && took.put.put === "held") hold(at, tx, row, took.sha, took.put, from?.got ?? null, by);
        else {
          if (took?.put.put === "held") letGoUnnamed(state, tx, held, took.sha);
          runIn(
            tx,
            sql`UPDATE ${COMING} SET cause = ${cause} WHERE bringing = ${held.id} AND n = ${n} AND cause IS NULL`,
          );
        }
        runIn(tx, sql`UPDATE ${BRINGING} SET touched = ${state.now()} WHERE bringing = ${held.id}`);
      },
      took?.put.put === "held" ? [took.sha] : [],
    );
    if (bringingHeld(state, held.id)?.state !== "coming") return;
    if (!hasTime(at)) return;
  }
}
/** The mark of a file that the archives fetched did not hold, until it is asked for by itself. */
const ASK_ALONE = "alone";

/** Says of a wanted file that it came; or, where it holds what was expunged since it was put, that it is not taken. */
function hold(
  { state, held }: At,
  tx: Transaction,
  row: Row,
  sha: Sha256Hex,
  put: Extract<Put, { readonly put: "held" }>,
  got: string | null,
  by: string,
): void {
  const n = Number(row.n);
  if (isExpunged(state, held, [wantedAt(row)])) {
    notTaken(tx, held, n);
    return letGoUnnamed(state, tx, held, sha);
  }
  if (!keepPut(state, tx, held.id, [{ sha256: sha, path: String(row.path) }])) return notTaken(tx, held, n);
  runIn(
    tx,
    sql`UPDATE ${COMING} SET held = ${sha}, held_bytes = ${put.bytes}, got = ${got}, by_actor = ${by}, cause = NULL WHERE bringing = ${held.id} AND n = ${n}`,
  );
}
const notTaken = (tx: Transaction, { id }: Held, n: number): void => {
  runIn(tx, sql`UPDATE ${COMING} SET cause = ${REMOVED} WHERE bringing = ${id} AND n = ${n}`);
};
/** A file wanted, as a manifest lists it. */
const wantedAt = (row: Row): Manifest["files"][number] => ({
  path: String(row.path),
  sha256: String(row.sha) as Sha256Hex,
  bytes: Number(row.bytes),
  part: Number(row.part),
});
/** Whether the document of any of these files was expunged by now, as it may have been since they were listed; never for
 *  a member who gives files for an edition that lacks them. */
// canon:2tmbhk — Expunging reaches history and its manifest, leaving a tombstone
const isExpunged = (state: ArrivalsState, { forEdition }: Held, files: Manifest["files"]): boolean =>
  forEdition === null && [...wantedFiles(state.given.held, { files })].some(({ expunged }) => expunged);
/** Lets a file go that was put and is not taken, unless this bringing in has the same bytes for something else. */
function letGoUnnamed(state: ArrivalsState, tx: Transaction, { id, manifest }: Held, sha: Sha256Hex): void {
  const isNamed =
    manifest === sha ||
    state.has(
      sql`SELECT 1 AS named FROM ${COMING} WHERE bringing = ${id} AND held = ${sha} UNION ALL SELECT 1 FROM ${GIVEN} WHERE bringing = ${id} AND state = 'whole' AND sha = ${sha} UNION ALL SELECT 1 FROM ${GIVEN_PIECE} WHERE bringing = ${id} AND sha = ${sha} LIMIT 1`,
    );
  if (!isNamed) letGo(state, tx, id, [sha]);
}

/** The case the files given hold, or `null` where they hold none of this edition. */
async function caseIn(state: ArrivalsState, held: Held, files: readonly GivenFile[], trouble: Trouble) {
  const wanted = held.manifest ?? editionOf(state, held.forEdition ?? "")?.manifest;
  const opened = await openGiven(files, await textHeld(state, held), trouble);
  return opened.ok && opened.value.manifestSha256 === wanted ? opened : null;
}
/** What came of putting a file in the store, and the digest of its bytes, which is not the listed one where it came
 *  altered. */
type TookOut = { readonly put: Put; readonly sha: Sha256Hex };
/** Takes one listed file out of the archives. One that is not the file listed is kept as what it is, so that the check
 *  says that it differs and not that it never came. */
// canon:q6r1jt — Each finding is "Recreated", "Recreated in part" or "Did not recreate"
async function takeOut(
  { state, held }: At,
  opened: OpenCaseFile,
  path: string,
  sha: Sha256Hex,
): Promise<TookOut | null> {
  const first = opened.file(path);
  const put = await putStream(state, held.id, sha, first.chunks);
  // Whether the file is sound is told once it is read, which it was not where the store takes none now.
  if (put.put === "files_unavailable") return { put, sha };
  const done = await first.done;
  if (done.ok) return { put, sha };
  if (done.code !== "file_altered") return null;
  return { put: await putStream(state, held.id, done.sha256, opened.file(path).chunks), sha: done.sha256 };
}

// ---- the files one by one ----

async function takeFiles(at: At): Promise<void> {
  const { state, held } = at;
  const row = state.row(
    sql`SELECT * FROM ${COMING} WHERE bringing = ${held.id} AND held IS NULL AND (cause IS NULL OR cause = ${ASK_ALONE}) AND listed = 1 ORDER BY n LIMIT 1`,
  );
  if (row === null || held.publisher === null) return next(at, "keep");
  const [n, bytes, sha] = [Number(row.n), Number(row.bytes), String(row.sha) as Sha256Hex];
  if (isExpunged(state, held, [wantedAt(row)]))
    return settle(at, (tx) => {
      notTaken(tx, held, n);
      goOn(state, tx, held.id, "files");
    });
  const lacks = (why: Extract<NotCome, { readonly why: string }>["why"], isLast: boolean) =>
    settle(at, (tx) => {
      const cause = written({ why });
      // Where a second file in a row was asked for as often as is worth while, the host is down for all that is left.
      const isDown = isLast && held.tries >= TRIES;
      runIn(
        tx,
        sql`UPDATE ${COMING} SET cause = ${cause} WHERE bringing = ${held.id} AND held IS NULL AND (cause IS NULL OR cause = ${ASK_ALONE}) AND (${isDown ? 1 : 0} = 1 OR n = ${n})`,
      );
      goOn(state, tx, held.id, "files");
      if (isLast) runIn(tx, sql`UPDATE ${BRINGING} SET tries = ${TRIES} WHERE bringing = ${held.id}`);
    });
  const nothing = (one: Nothing) => {
    const { waits } = one;
    if (waits === null) return lacks(one.why, false);
    if (waits.counts && held.tries + 1 >= TRIES) return lacks(one.why, true);
    wait(at, waits.for, waits.until, waits.counts);
  };
  // Bytes that are not the file's are kept as what they are, so more is taken than it should have.
  const came = await ask(askingOf(at), fileAddress(held.publisher, sha), Math.max(bytes, IMPORT_LIMITS.pieceBytes));
  if ("nothing" in came) return nothing(came.nothing);
  const heard = new Heard(arriving(state, came.came));
  let [put, is] = [null as Put | null, sha];
  try {
    put = await putStream(state, held.id, sha, heard.chunks());
    if (put.put === "differs") {
      is = heard.digest();
      const again = heard.whole ?? (await servedAgain(at, held.publisher, sha, bytes));
      put = again === null ? put : await putStream(state, held.id, is, again);
    }
  } catch (error) {
    if (error instanceof BrokenOff) return nothing(error.nothing);
    throw error;
  }
  // A host that gives other bytes each time it is asked gives no file.
  if (put.put !== "held") return notPut(at, put, () => lacks("source_failed", false));
  const its = put;
  settle(
    at,
    (tx) => {
      hold(at, tx, row, is, its, came.came.observed.servedFrom, held.member);
      goOn(state, tx, held.id, "files");
    },
    [is],
  );
}
/** A file as it is read once: its digest, and its bytes whole where they are no more than one piece. */
// canon:pwc60v — A Worker has a 128 MB memory ceiling
class Heard {
  readonly #from: AsyncIterable<Uint8Array>;
  readonly #hash = startSha256();
  #parts: Uint8Array[] | null = [];
  #bytes = 0;
  constructor(from: AsyncIterable<Uint8Array>) {
    this.#from = from;
  }
  async *chunks(): AsyncGenerator<Uint8Array> {
    for await (const chunk of this.#from) {
      this.#hash.update(chunk);
      this.#bytes += chunk.length;
      if (this.#bytes > IMPORT_LIMITS.pieceBytes) this.#parts = null;
      this.#parts?.push(chunk);
      yield chunk;
    }
  }
  digest(): Sha256Hex {
    return this.#hash.digest();
  }
  get whole(): AsyncIterable<Uint8Array> | null {
    return this.#parts === null ? null : one(joined(...this.#parts));
  }
}
/** A file too large to be held while it is read, asked for once more now that the digest of what is served is known. */
async function servedAgain(at: At, publisher: string, sha: Sha256Hex, bytes: number) {
  const came = await ask(askingOf(at), fileAddress(publisher, sha), bytes);
  return "nothing" in came ? null : arriving(at.state, came.came);
}

// ---- keeping what came ----

async function textAt(state: ArrivalsState, held: Held, path: string): Promise<string | null> {
  const row = state.row(
    sql`SELECT held, held_bytes FROM ${COMING} WHERE bringing = ${held.id} AND path = ${path} AND held IS NOT NULL`,
  );
  const bytes = row === null ? null : await wholeFile(state, String(row.held) as Sha256Hex, Number(row.held_bytes));
  return bytes === null ? null : textOf(bytes);
}

/** That a signed text is none this copy reads, as the checker says it of a file it can't open. */
// canon:ndm7nh — The case file's format is published and versioned, under an open specification
function notReadable(
  read: Extract<ReturnType<typeof readCaseDocument>, { readonly ok: false }>,
): Extract<OpenRefused, { readonly of: "document" }> {
  const base = { ok: false, parts: [], of: "document", altered: false } as const;
  const names = read.version ?? read.at;
  if (read.code === "case_method_unknown") return { ...base, code: "version_not_held", names };
  if (read.code === "case_format_unknown") return { ...base, code: read.code, names };
  return read.code === "case_too_large" ? { ...base, code: read.code } : { ...base, code: read.code, at: read.at };
}

/** What came of the case's files, each by its path. */
const comeOf = (state: ArrivalsState, { id, member }: Held): readonly FileCome[] =>
  state.rows(sql`SELECT * FROM ${COMING} WHERE bringing = ${id} ORDER BY n`).map((row) => ({
    path: String(row.path),
    is: row.held === null ? { cause: json(row.cause ?? NOT_SENT) } : { held: String(row.held) as Sha256Hex },
    from: textOrNull(row.got),
    by: (row.by_actor ?? member) as FileCome["by"],
  }));

/** What the publisher's page said, `null` where none is had of it, or `waits` where that is asked for later. It is asked
 *  for again where words of it were expunged here, and then goes from the page to the store alone, which keeps of those
 *  only that they were. A page that can't be had stops nothing, and a new check doesn't wait for one. */
// canon:2tmbhk — Expunging reaches history and its manifest, leaving a tombstone
async function saidNow(at: At): Promise<PageSaid | "waits" | null> {
  const { state, held } = at;
  const { page, address, askedCase } = held;
  if (page?.said !== "to_read_again") return page?.said ?? null;
  const copy = copyOf(address ?? held.publisher ?? "");
  if (!copy.ok) return null;
  const isCases = address !== null && askedCase !== null;
  const came = isCases
    ? await askPage(askingOf(at), copy.value, { at: "case", case: askedCase, edition: Number(held.row.number) })
    : await askPage(askingOf(at), copy.value, { at: "team" });
  if ("nothing" in came) {
    if (held.what === "check") return null;
    without(at, came.nothing, () =>
      settle(at, (tx) => {
        runIn(tx, sql`UPDATE ${BRINGING} SET page = ${written({ ...page, said: null })} WHERE bringing = ${held.id}`);
        goOn(state, tx, held.id, held.step);
      }),
    );
    return "waits";
  }
  if (!("page" in came)) return null;
  return came.page.at === "case" ? saidOn(came.page, copy.value, came.at) : teamSaid(came.page, copy.value, came.at);
}

/** Keeps the edition with what came of it, in the project it belongs to now; or adds what came to the one held. */
// canon:ctgmk2 — A case file is imported into a new, read-only project; a newer edition arrives beside the old
async function keep(at: At): Promise<void> {
  const { state, ctx, held } = at;
  if (held.forEdition !== null) {
    const edition = editionOf(state, held.forEdition);
    if (edition === null) return failed(at, "edition_expunged");
    return settle(at, (tx) => add(at, tx, edition));
  }
  const said = await saidNow(at);
  if (said === "waits") return;
  const sha = held.manifest;
  const manifest = sha === null ? null : await manifestOf(state, sha);
  if (sha === null || manifest === null) throw new FilesDown();
  const listing = { manifest, sha };
  const placed = placeOfEdition(state.given.held, comingOf(listing), held.into, held.again);
  if (!placed.ok) return settle(at, (tx) => fail(state, tx, held.id, { why: placed.code, ...placed }));
  const already = placed.value;
  if (already !== null) return settle(at, (tx) => add(at, tx, already));
  const text = await textAt(state, held, DOCUMENT_PATH);
  if (text === null) return failed(at, "document_missing");
  const read = readCaseDocument(text);
  if (!read.ok) {
    const opening = notReadable(read);
    return settle(at, (tx) => fail(state, tx, held.id, { why: opening.code }, opening));
  }
  const document: CaseDocument = read.value;
  if (document.case !== manifest.case || document.edition !== manifest.edition || document.team.slug !== manifest.team)
    return failed(at, "public_page_other");
  const signature = await textAt(state, held, SIGNATURE_PATH);
  const signer = await editionSigner(comingOf(listing), signature, manifest.keys);
  settle(at, (tx) => {
    const kept = keepEdition(state.given.writing, tx, ctx, {
      act: held.id,
      since: held.at,
      by: held.member,
      from: held.address,
      manifest,
      manifestSha256: sha,
      document,
      signer,
      keys: held.keys,
      said,
      files: comeOf(state, held),
      into: held.into,
      again: held.again,
    });
    if (!kept.ok) return fail(state, tx, held.id, { why: kept.code, ...kept });
    // Somebody else may have brought it in meanwhile.
    if (kept.value.held === "already") return add(at, tx, kept.value.edition);
    checkFrom(at, tx, kept.value.edition.id, "new", kept.value.turn);
  });
}
/** Adds to an edition held what came of it, where it still lacks any of that. */
// canon:343836 — A write over a stale base is never silently applied
function add(at: At, tx: Transaction, edition: Edition): void {
  const { state, held } = at;
  const { writing } = state.given;
  const given = held.forEdition !== null;
  const { id: act, member: by } = held;
  const files = comeOf(state, held);
  const added = addToEdition(writing, tx, { edition: edition.id, act, by, files, given, document: null });
  if (!added.ok) return fail(state, tx, held.id, { why: added.code });
  if (added.value === null)
    return given ? fail(state, tx, held.id, { why: "nothing_missing" }) : endHeld(at, tx, edition);
  if (held.keys !== null) keepKeys(writing, tx, edition.imported, held.keys);
  checkFrom(at, tx, edition.id, "added", added.value);
}
/** Hands a bringing in over to the check of its edition: what it had that the edition took is the edition's now. */
function checkFrom(
  { state, held }: At,
  tx: Transaction,
  edition: ImportedEditionId,
  how: "new" | "added",
  turn: number,
): void {
  dropBrought(state, tx, held.id);
  runIn(
    tx,
    sql`UPDATE ${BRINGING} SET state = 'checking', edition = ${edition}, turn = ${turn}, held = ${how}, waits = NULL, due = NULL, touched = ${state.now()} WHERE bringing = ${held.id}`,
  );
}

/** Has an edition checked again with the keys its publisher's page lists now, or, where that could not be read, with
 *  those read before. */
// canon:k90vzg — Each finding is confirmed on import by recreating it from the case file
async function recheck(at: At): Promise<void> {
  const { state, held } = at;
  const { writing } = state.given;
  const said = await saidNow(at);
  if (said === "waits") return;
  settle(at, (tx) => {
    const edition = editionOf(state, held.forEdition ?? "");
    if (edition !== null) {
      if (held.keys !== null) keepKeys(writing, tx, edition.imported, held.keys);
      if (said !== null && held.keys !== null) keepSaid(writing, tx, edition.imported, said);
      checkAnew(writing, tx, edition.id);
    }
    runIn(tx, sql`DELETE FROM ${BRINGING} WHERE bringing = ${held.id}`);
  });
}

// ---- the consumer ----

const STEPS: Readonly<Record<Step, (at: At) => Promise<void> | void>> = {
  page: takePage,
  keys: takeKeys,
  manifest: takeManifest,
  archives: takeArchives,
  unpack,
  files: takeFiles,
  keep,
  hash: takeDigests,
  open: openSent,
  recheck,
};

/** The bringing in to go on with: of those due, the one that has waited longest. One whose member was gone and is back
 *  is due at once. */
// canon:n8zqgv — Work that has waited longer than one whole cadence of its own goes first
function dueNext(state: ArrivalsState): Held | null {
  const rows = state.rows(sql`SELECT * FROM ${BRINGING} WHERE state = 'coming' ORDER BY due, n LIMIT 50`).map(heldRead);
  const now = state.now();
  return rows.find((held) => (held.due ?? 0) <= now || isBack(state, held)) ?? null;
}
const isBack = (state: ArrivalsState, { waits, member }: Held): boolean =>
  waits?.why === "member_gone" && state.given.activeMember(member);

/** Ends the bringings in whose files never came. */
function endUnsent(state: ArrivalsState, ctx: CallContext): boolean {
  const row = state.row(
    sql`SELECT bringing FROM ${BRINGING} WHERE state = 'taking_files' AND due <= ${state.now()} ORDER BY due LIMIT 1`,
  );
  if (row === null) return false;
  state.write(ctx, (tx) => fail(state, tx, String(row.bringing), { why: "files_never_came" }));
  return true;
}

// canon:p5p0rd — Every part of the system that runs unattended assumes it can be stopped at any instant
// canon:c4p7nt — Overlapping executions are normal; an operation that can create something first takes a self-expiring claim
export async function bringOn(state: ArrivalsState, ctx: CallContext): Promise<{ readonly endedRows: boolean }> {
  const until = state.now() + RUN_MS;
  let pieces = 0;
  while (endUnsent(state, ctx)) pieces += 1;
  if (isAnyChecked(state)) state.write(ctx, (tx) => keepChecked(state, tx));
  for (let i = 0; i < RUN_PIECES && state.now() < until; i += 1) {
    const due = dueNext(state);
    if (due === null) break;
    const taken = await state.claimed(`bring:${due.id}`, async () => {
      const held = bringingHeld(state, due.id);
      if (held === null || held.state !== "coming") return;
      const at = { state, ctx, held, until };
      try {
        await STEPS[held.step](at);
      } catch (error) {
        if (!(error instanceof FilesDown)) throw error;
        wait(at, "files_unavailable", null, false);
      }
    });
    if (taken !== null)
      state.write(ctx, (tx) =>
        runIn(tx, sql`UPDATE ${BRINGING} SET due = ${taken.heldUntil} WHERE bringing = ${due.id} AND state = 'coming'`),
      );
    pieces += 1;
  }
  if (pieces > 0) await armImportsHeld(state.given.writing);
  return { endedRows: pieces > 0 };
}
/** When there is next something to bring in: now for one that goes on or whose member is back, and for one whose check
 *  has ended, which is kept then. */
// canon:sdgnch — Each consumer's wake and due are asked afresh at every firing, every arming and every start
export function bringDue(state: ArrivalsState): Instant | null {
  if (isAnyChecked(state)) return state.instant();
  const rows = state
    .rows(
      sql`SELECT * FROM ${BRINGING} WHERE state IN ('coming', 'taking_files') AND due IS NOT NULL ORDER BY due LIMIT 50`,
    )
    .map(heldRead);
  const [first] = rows;
  if (first === undefined) return null;
  return rows.some((held) => isBack(state, held))
    ? state.instant()
    : instantAt(Math.max(first.due ?? state.now(), 0), "millisecond");
}
