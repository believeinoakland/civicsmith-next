// The consumer that brings cases in: one step of one bringing in at a time, each done under a claim and written in one
// commit that finds the bringing in where the step began, so that a run stopped at any instant is done again from there.
import { CAPTURE_LIMITS } from "@civicsmith/intake-capture";
import { type Instant, instantAt, type Sha256Hex, sha256, startSha256 } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import { parseFileUpload, sql, type Transaction } from "@civicsmith/kernel-store";
import { type CaseDocument, readCaseDocument } from "@civicsmith/slice-case-document";
import {
  caseFilePath,
  type Manifest,
  readCaseFilePath,
  readManifest,
  writeManifest,
} from "@civicsmith/slice-case-judging";
import type { PulledPage } from "@civicsmith/slice-public-read";
import type { OpenCaseFile, OpenRefused } from "@civicsmith/tool-case-checker";
import type { BringingFailure, BringingWaits, NotCome } from "../contract.ts";
import { copyOf, fileAddress } from "./addresses.ts";
import { type Asking, arriving, ask, askPage, BrokenOff, type Nothing, nextTry } from "./asking.ts";
import { bringingHeld, dropBrought, fail, goOn, type Held, heldRead, type PageFacts, type Step } from "./bringings.ts";
import { type Edition, editionOf } from "./editions.ts";
import {
  digestOf,
  FilesDown,
  mayDrop,
  nowNamed,
  type Put,
  piecedFile,
  putStream,
  storedFile,
  streamed,
  Trouble,
  wholeFile,
} from "./files.ts";
import { isMarked } from "./gone.ts";
import { addFiles, keepEdition, keepSaid, NOT_SENT, type PageSaid, queueCheck, REMOVED } from "./keeping.ts";
import { betterKeys, keepKeys, keysOf, keysOn, signerOf } from "./keys.ts";
import { DAY_MS, IMPORT_LIMITS, RETRY_MS, RUN_MS, RUN_PIECES, TRIES } from "./limits.ts";
import { givenFiles, manifestOf, openGiven } from "./opening.ts";
import { type Coming, placeOf } from "./placing.ts";
import { textOf, utf8 } from "./platform.ts";
import { type ImportState, runIn } from "./state.ts";
import { BRINGING, COMING, FILE, GIVEN, HELD, MATERIAL } from "./tables.ts";
import { json, written } from "./values.ts";
import { joined } from "./zip.ts";

/** The bytes a manifest may have, which its reader holds to the format's own bound. */
const MANIFEST_MOST = 16 * 1024 * 1024;
export const DOCUMENT_PATH = caseFilePath({ is: "case_document" });
const SIGNATURE_PATH = caseFilePath({ is: "case_signature" });

type At = {
  readonly state: ImportState;
  readonly ctx: CallContext;
  readonly held: Held;
  /** When this run ends. */
  readonly until: number;
};
const askingOf = ({ state, ctx, held }: At): Asking => ({ state, ctx, act: held.id });
const hasTime = ({ state, until }: At): boolean => state.now() < until;

/** Writes what a step came to, where the bringing in still stands at that step; nothing where a member stopped it or
 *  took it up meanwhile. `put` are the files that what is written names. */
// canon:rmtktn — The consequences of a change are written before the record of the change
function settle({ state, ctx, held }: At, work: (tx: Transaction) => void, put: readonly string[] = []): void {
  state.write(ctx, (tx) => {
    const now = bringingHeld(state, held.id);
    const isStanding = now?.state === "coming" && now.step === held.step && now.member === held.member;
    if (isStanding) work(tx);
    else mayDrop(state, tx, put);
    nowNamed(tx, put);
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

/** What of a case an order withholds at its publisher's, by the path of the file it reaches. */
// canon:0dzqr5 — A court order addressed to the team is complied with, never silently
function withheldFrom(path: string, withheld: PageFacts["withheld"], edition: number): NotCome | null {
  const entry = readCaseFilePath(path);
  const material = entry !== null && "material" in entry ? entry.material : null;
  for (const { part, by } of withheld) {
    const isReached =
      part.part === "edition" ||
      (part.part === "file" && part.edition === edition && part.path === path) ||
      (part.part === "material" && part.material === material);
    if (isReached) return { why: "withheld_there", by };
  }
  return null;
}

async function takePage(at: At): Promise<void> {
  const { state, held } = at;
  const { address, askedCase, askedEdition } = held;
  if (address === null || askedCase === null) throw new TypeError("import: a case's page is asked with no address");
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
  if (edition.document.shown === "deleted" || "deleted" in caseFile) return failed(at, "not_published_there");
  if (edition.document.shown !== "whole") return failed(at, "withheld_there");
  const text = utf8(edition.document.text);
  const facts: PageFacts = {
    said: saidOn(page, copy.value, came.at),
    document: edition.sha256,
    withheld: edition.standing.withheld.map(({ part, by }) => ({ part, by })),
    archives: caseFile.archives.state === "written" ? caseFile.archives.parts : [],
  };
  // A text this copy can't read is refused before any more of the case is fetched.
  const document = readCaseDocument(edition.document.text);
  if (!document.ok) {
    const opening = notReadable(document);
    return settle(at, (tx) => fail(state, tx, held.id, { why: opening.code }, opening));
  }
  const { slug } = document.value.team;
  const coming: Coming = {
    team: slug,
    case: askedCase,
    number: edition.edition,
    document: edition.sha256,
    manifest: caseFile.manifest,
    read: null,
  };
  if (placedEarly(at, coming)) return;
  const put = await putStream(state, edition.sha256, one(text));
  if (put.put !== "held") return notPut(at, put, () => failed(at, "public_page_malformed"));
  settle(
    at,
    (tx) => {
      runIn(
        tx,
        sql`UPDATE ${BRINGING} SET page = ${written(facts)}, manifest = ${caseFile.manifest}, team = ${slug}, case_id = ${askedCase}, number = ${edition.edition} WHERE bringing = ${held.id}`,
      );
      runIn(
        tx,
        sql`INSERT OR REPLACE INTO ${COMING} (bringing, n, path, sha, bytes, part, listed, held, held_bytes, crc, got, by_actor) VALUES (${held.id}, 0, ${DOCUMENT_PATH}, ${edition.sha256}, ${text.length}, 1, 1, ${edition.sha256}, ${put.bytes}, ${put.crc}, ${copy.value}, ${held.member})`,
      );
      goOn(state, tx, held.id, "keys");
    },
    [edition.sha256],
  );
}
const saidOn = (
  { identity, matterStake, editions }: Extract<PulledPage, { readonly at: "case" }>,
  address: string,
  at: string,
): PageSaid => ({
  identity,
  stake: matterStake,
  address,
  at,
  lists: Object.fromEntries(editions.map(({ edition, document }) => [String(edition), document])),
});
async function* one(bytes: Uint8Array): AsyncGenerator<Uint8Array> {
  yield bytes;
}
/** What follows where the store took no file: a wait, or, where the bytes are not their digest's, what the step says. */
function notPut(at: At, put: Exclude<Put, { readonly put: "held" }>, differs: () => void): void {
  if (put.put === "files_unavailable") wait(at, "files_unavailable", null, false);
  else differs();
}

/** Ends a bringing in as soon as it is known that its edition can be kept nowhere, or is held whole. */
// canon:ctgmk2 — A case file is imported into a new, read-only project; a newer edition arrives beside the old
function placedEarly(at: At, coming: Coming): boolean {
  const { state, held } = at;
  const placed = placeOf(state, coming, held.into, held.again);
  const { team, number } = coming;
  const say = (tx: Transaction) =>
    runIn(
      tx,
      sql`UPDATE ${BRINGING} SET team = ${team}, case_id = ${coming.case}, number = ${number} WHERE bringing = ${held.id}`,
    );
  if (placed.place === "none") {
    settle(at, (tx) => {
      say(tx);
      fail(state, tx, held.id, placed);
    });
    return true;
  }
  if (placed.place !== "held" || lacksAny(state, placed.edition)) return false;
  settle(at, (tx) => {
    say(tx);
    endHeld(at, tx, placed.edition);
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
/** Whether any file an edition lists is not here, or came altered, but for what was expunged from here. */
export const lacksAny = (state: ImportState, edition: Edition): boolean =>
  state.has(
    sql`SELECT 1 AS lacks FROM ${FILE} f LEFT JOIN ${HELD} h ON h.edition = f.edition AND h.path = f.path WHERE f.edition = ${edition.id} AND (h.sha IS NULL OR h.sha <> f.sha) AND coalesce(f.cause, '') <> ${REMOVED} LIMIT 1`,
  );

// ---- the publisher's keys ----

/** Reads the keys the team's page lists, and what it says of itself. That page not answering stops nothing: then no key
 *  was compared, which the check says. */
// canon:tsdy52 — The team's public page lists its owners' public signing keys, without names
async function takeKeys(at: At): Promise<void> {
  const { state, held } = at;
  const then: Step = held.what === "check" ? "recheck" : held.address === null ? "unpack" : "manifest";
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
  const said: PageSaid = {
    identity: came.page.identity,
    stake: "stake_untold",
    address: copy.value,
    at: came.at,
    lists: null,
  };
  settle(at, (tx) => {
    runIn(tx, sql`UPDATE ${BRINGING} SET keys = ${written(read)} WHERE bringing = ${held.id}`);
    if (held.page === null)
      runIn(
        tx,
        sql`UPDATE ${BRINGING} SET page = ${written({ said, document: "", withheld: [], archives: [] })} WHERE bringing = ${held.id}`,
      );
    goOn(state, tx, held.id, then);
  });
}

// ---- the manifest ----

async function takeManifest(at: At): Promise<void> {
  const { state, held } = at;
  const { publisher, manifest: sha, page } = held;
  if (publisher === null || sha === null || page === null)
    throw new TypeError("import: a manifest is asked for before the case's page");
  const came = await ask(askingOf(at), fileAddress(publisher, sha), MANIFEST_MOST);
  const refused = (nothing: Nothing) =>
    without(at, nothing, () =>
      failed(at, page.withheld.some(({ part }) => part.part === "edition") ? "withheld_there" : nothing.why),
    );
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
  const put = await putStream(state, sha, one(bytes));
  if (put.put !== "held") return notPut(at, put, () => failed(at, "public_page_other"));
  settle(
    at,
    (tx) => {
      listFiles(state, tx, held, manifest, (path) => withheldFrom(path, page.withheld, manifest.edition));
      const isWhole = page.archives.length > 0 && page.archives.length === manifest.parts.length;
      // An archive that carries what was expunged here is not fetched: the other files of its part are, one by one.
      const barred = new Set(
        manifest.files.filter((file) => isMarked(state, file.path, file.sha256)).map(({ part }) => part),
      );
      const wanted = isWhole ? [...page.archives.entries()].filter(([part]) => !barred.has(part + 1)) : [];
      for (const [part, archive] of wanted)
        runIn(
          tx,
          sql`INSERT INTO ${GIVEN} (bringing, file, name, bytes, pieces, part, state, sha) VALUES (${held.id}, ${part + 1}, NULL, ${archive.bytes}, 0, ${part + 1}, 'coming', ${archive.sha256})`,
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

/** The edition held that a bringing in adds files to, where it is of one: the one named, or the one it brings again. */
function addedTo(state: ImportState, held: Held, manifest: Manifest, sha: Sha256Hex): Edition | null {
  if (held.forEdition !== null) return editionOf(state, held.forEdition);
  const coming = {
    team: manifest.team,
    case: manifest.case,
    number: manifest.edition,
    document: manifest.document,
    manifest: sha,
    read: null,
  };
  const placed = placeOf(state, coming, held.into, held.again);
  return placed.place === "held" ? placed.edition : null;
}
/** Lists the files wanted: all the manifest names, or, for an edition held, those it lacks or has altered. One that an
 *  order withholds, or that is larger than is taken in, is asked for nowhere, and is said not to have come; and what was
 *  expunged from here, from this edition or another, is not brought in again, but where a member gives the file itself
 *  for an edition that lacks it. */
// canon:2tmbhk — Expunging reaches history and its manifest, leaving a tombstone
// canon:tnxf4b — The removal of cited material is never silent
// canon:63h1kb — Before a file is added, each kind's largest file read whole is stated, and a file over it is refused, never half-read
function listFiles(
  state: ImportState,
  tx: Transaction,
  held: Held,
  manifest: Manifest,
  withheld: (path: string) => NotCome | null,
): void {
  const edition = addedTo(state, held, manifest, held.manifest ?? ("" as Sha256Hex));
  const isGiven = held.forEdition !== null;
  const causeOf = ({ path, sha256: digest, bytes: size }: Manifest["files"][number]): string | null => {
    if (!isGiven && isMarked(state, path, digest)) return REMOVED;
    const cause = size > CAPTURE_LIMITS.archive ? ({ why: "file_over_limit" } as const) : withheld(path);
    return cause === null ? null : written(cause);
  };
  const sound = new Set(
    edition === null
      ? []
      : runIn(
          tx,
          sql`SELECT f.path FROM ${FILE} f LEFT JOIN ${HELD} h ON h.edition = f.edition AND h.path = f.path WHERE f.edition = ${edition.id} AND (h.sha = f.sha OR (f.cause = ${REMOVED} AND ${isGiven ? 1 : 0} = 0))`,
        ).map((row) => String(row.path)),
  );
  let bytes = 0;
  for (const [n, file] of manifest.files.entries()) {
    if (sound.has(file.path)) continue;
    bytes += file.bytes;
    runIn(
      tx,
      sql`INSERT INTO ${COMING} (bringing, n, path, sha, bytes, part, listed, cause) VALUES (${held.id}, ${n + 1}, ${file.path}, ${file.sha256}, ${file.bytes}, ${file.part}, 1, ${causeOf(file)}) ON CONFLICT (bringing, path) DO UPDATE SET n = excluded.n, sha = excluded.sha, bytes = excluded.bytes, part = excluded.part`,
    );
  }
  if (edition !== null) {
    if (sound.has(DOCUMENT_PATH))
      runIn(tx, sql`DELETE FROM ${COMING} WHERE bringing = ${held.id} AND path = ${DOCUMENT_PATH}`);
    // The original of what the case names and does not carry is wanted too, known by its digest alone.
    const lacking = runIn(
      tx,
      sql`SELECT n, sha FROM ${MATERIAL} m WHERE m.edition = ${edition.id} AND m.path IS NULL AND NOT EXISTS (SELECT 1 FROM ${HELD} h WHERE h.edition = m.edition AND h.listed = 0 AND h.sha = m.sha)`,
    );
    for (const { n, sha = null } of lacking)
      runIn(
        tx,
        sql`INSERT OR IGNORE INTO ${COMING} (bringing, n, path, sha, bytes, part, listed) VALUES (${held.id}, ${manifest.files.length + Number(n)}, ${sha}, ${sha}, 0, 0, 0)`,
      );
  }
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
  const never = () => ended("never", null);
  const ended = (how: "whole" | "never", got: string | null) =>
    settle(
      at,
      (tx) => {
        runIn(
          tx,
          sql`UPDATE ${GIVEN} SET state = ${how}, got = ${got}, by_actor = ${held.member}, upload = NULL, etag = NULL WHERE bringing = ${held.id} AND file = ${file}`,
        );
        goOn(state, tx, held.id, "archives");
      },
      how === "whole" ? [sha] : [],
    );
  if (bytes > CAPTURE_LIMITS.archive) return never();
  const kept = row.upload === null ? null : parseFileUpload(json(row.upload));
  const upload = kept?.ok === true ? kept.value : null;
  const etag = row.etag === null ? null : String(row.etag);
  const from = upload === null || etag === null ? null : { offset: upload.size, etag };
  const came = await ask(askingOf(at), fileAddress(held.publisher, sha), bytes, from);
  if ("nothing" in came) return without(at, came.nothing, never);
  const { body, validators, observed } = came.came;
  const isTakenUp = from !== null && body.begins === from.offset;
  try {
    const put = await putStream(state, sha, arriving(state, came.came), {
      from: isTakenUp ? upload : null,
      keep: (now) =>
        settle(at, (tx) =>
          runIn(
            tx,
            sql`UPDATE ${GIVEN} SET upload = ${written(now)}, etag = ${validators.etag} WHERE bringing = ${held.id} AND file = ${file}`,
          ),
        ),
    });
    if (put.put === "held") ended("whole", observed.servedFrom);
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

/** Takes the digest of each file a member sent, by which it is known whatever it is called. */
async function takeDigests(at: At): Promise<void> {
  const { state, held } = at;
  const row = state.row(sql`SELECT * FROM ${GIVEN} WHERE bringing = ${held.id} AND state = 'coming' LIMIT 1`);
  if (row === null) return next(at, "open");
  const file = Number(row.file);
  const sha = await digestOf(piecedFile(state, held.id, file), Number(row.bytes));
  settle(at, (tx) =>
    runIn(tx, sql`UPDATE ${GIVEN} SET state = 'whole', sha = ${sha} WHERE bringing = ${held.id} AND file = ${file}`),
  );
}

/** The text of the case that a bringing in has already, or that the edition it is for holds. */
function textHeld(state: ImportState, held: Held) {
  const row =
    state.row(
      sql`SELECT held AS sha, held_bytes AS bytes FROM ${COMING} WHERE bringing = ${held.id} AND path = ${DOCUMENT_PATH} AND held IS NOT NULL`,
    ) ??
    state.row(sql`SELECT sha, bytes FROM ${HELD} WHERE edition = ${held.forEdition ?? ""} AND path = ${DOCUMENT_PATH}`);
  if (row === null) return null;
  const sha = String(row.sha) as Sha256Hex;
  return { sha, bytes: Number(row.bytes), read: storedFile(state, sha) };
}

/** Opens what a member sent, by which its case and edition are known and its files are wanted. */
// canon:q6r1jt — Each finding is "Recreated", "Recreated in part" or "Did not recreate"
async function openSent(at: At): Promise<void> {
  const { state, held } = at;
  if (held.forEdition !== null) {
    const edition = editionOf(state, held.forEdition);
    const manifest = edition === null ? null : await manifestOf(state, edition.manifest);
    if (edition === null || manifest === null) return failed(at, "edition_expunged");
    return settle(at, (tx) => {
      runIn(
        tx,
        sql`UPDATE ${BRINGING} SET manifest = NULL, team = ${manifest.team}, case_id = ${manifest.case}, number = ${manifest.edition}, publisher = coalesce(publisher, ${edition.address}), given_by = coalesce(given_by, 'case') WHERE bringing = ${held.id}`,
      );
      listFiles(state, tx, held, manifest, () => null);
      goOn(state, tx, held.id, "keys");
    });
  }
  const trouble = new Trouble();
  const opened = await openGiven(givenFiles(state, held.id, trouble), null, trouble);
  if (!opened.ok) return settle(at, (tx) => fail(state, tx, held.id, { why: opened.code }, opened));
  const { manifest, manifestSha256, document, documentSha256 } = opened.value;
  if (documentSha256 !== manifest.document)
    return settle(at, (tx) => fail(state, tx, held.id, { why: "document_altered", held: null, given: documentSha256 }));
  const coming: Coming = {
    team: document.team.slug,
    case: document.case,
    number: document.edition,
    document: documentSha256,
    manifest: manifestSha256,
    read: null,
  };
  if (placedEarly(at, coming)) return;
  const put = await putStream(state, manifestSha256, one(utf8(writeManifest(manifest))));
  if (put.put !== "held") return notPut(at, put, () => failed(at, "manifest_malformed"));
  settle(
    at,
    (tx) => {
      runIn(
        tx,
        sql`UPDATE ${BRINGING} SET manifest = ${manifestSha256}, team = ${document.team.slug}, case_id = ${document.case}, number = ${document.edition}, publisher = coalesce(publisher, ${document.team.address}), given_by = coalesce(given_by, 'case') WHERE bringing = ${held.id}`,
      );
      listFiles(state, tx, { ...held, manifest: manifestSha256 }, manifest, () => null);
      goOn(state, tx, held.id, "keys");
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
  const after: Step = held.address === null ? "keep" : "files";
  let opened: OpenCaseFile | null | undefined;
  for (;;) {
    const row = wanted();
    if (row === null) return next(at, after);
    const { n, path, sha } = { n: Number(row.n), path: String(row.path), sha: String(row.sha) as Sha256Hex };
    const given = files.find((file) => file.sha === sha);
    if (opened === undefined && given === undefined) opened = await caseIn(state, held, files, trouble);
    const took: TookOut | null =
      given !== undefined
        ? { put: await putStream(state, sha, streamed(given.read, given.bytes)), sha }
        : opened === null || opened === undefined || Number(row.listed) === 0
          ? null
          : await takeOut(state, opened, path, sha);
    trouble.check();
    if (took?.put.put === "files_unavailable") return wait(at, "files_unavailable", null, false);
    // A file of an archive came from where that archive did, for the member it was then fetched for.
    const from = given ?? files.find((file) => file.part === Number(row.part));
    const by = from?.by ?? held.member;
    // One that came altered in an archive that was fetched may be sound by itself.
    const isHeld = took?.put.put === "held" && (took.sha === sha || after !== "files");
    // What is nowhere in the archives of a case that is fetched is asked for by itself.
    const cause = isHeld || after === "files" ? null : NOT_SENT;
    settle(
      at,
      (tx) => {
        if (isHeld && took.put.put === "held") hold(at, tx, n, took.sha, took.put, from?.got ?? null, by);
        else {
          if (took?.put.put === "held") mayDrop(state, tx, [took.sha]);
          runIn(
            tx,
            sql`UPDATE ${COMING} SET cause = ${cause ?? ASK_ALONE} WHERE bringing = ${held.id} AND n = ${n} AND cause IS NULL`,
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

/** Says of a wanted file that it came. One that is wanted no longer, having been expunged meanwhile, is let go. */
function hold(
  { state, held }: At,
  tx: Transaction,
  n: number,
  sha: Sha256Hex,
  put: Extract<Put, { readonly put: "held" }>,
  got: string | null,
  by: string,
): void {
  const kept = runIn(
    tx,
    sql`UPDATE ${COMING} SET held = ${sha}, held_bytes = ${put.bytes}, crc = ${put.crc}, got = ${got}, by_actor = ${by}, cause = NULL WHERE bringing = ${held.id} AND n = ${n} AND (cause IS NULL OR cause = ${ASK_ALONE}) RETURNING n`,
  );
  if (kept.length === 0) mayDrop(state, tx, [sha]);
}

/** The case the files given hold, or `null` where they hold none of this edition. */
async function caseIn(
  state: ImportState,
  held: Held,
  files: ReturnType<typeof givenFiles>,
  trouble: Trouble,
): Promise<OpenCaseFile | null> {
  const wanted = held.manifest ?? editionOf(state, held.forEdition ?? "")?.manifest;
  const opened = await openGiven(files, textHeld(state, held), trouble);
  return opened.ok && opened.value.manifestSha256 === wanted ? opened.value : null;
}
/** What came of putting a file in the store, and the digest of its bytes, which is not the listed one where it came
 *  altered. */
type TookOut = { readonly put: Put; readonly sha: Sha256Hex };
/** Takes one listed file out of the archives. One that is not the file listed is kept as what it is, so that the check
 *  says that it differs and not that it never came. */
// canon:q6r1jt — Each finding is "Recreated", "Recreated in part" or "Did not recreate"
async function takeOut(
  state: ImportState,
  opened: OpenCaseFile,
  path: string,
  sha: Sha256Hex,
): Promise<TookOut | null> {
  const first = opened.file(path);
  const put = await putStream(state, sha, first.chunks);
  // Whether the file is sound is told once it is read, which it was not where the store takes none now.
  if (put.put === "files_unavailable") return { put, sha };
  const done = await first.done;
  if (done.ok) return { put, sha };
  if (done.code !== "file_altered") return null;
  return { put: await putStream(state, done.sha256, opened.file(path).chunks), sha: done.sha256 };
}

// ---- the files one by one ----

async function takeFiles(at: At): Promise<void> {
  const { state, held } = at;
  const row = state.row(
    sql`SELECT * FROM ${COMING} WHERE bringing = ${held.id} AND held IS NULL AND (cause IS NULL OR cause = ${ASK_ALONE}) AND listed = 1 ORDER BY n LIMIT 1`,
  );
  if (row === null || held.publisher === null) return next(at, "keep");
  const [n, bytes, sha] = [Number(row.n), Number(row.bytes), String(row.sha) as Sha256Hex];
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
    put = await putStream(state, sha, heard.chunks());
    if (put.put === "differs") {
      is = heard.digest();
      const again = heard.whole ?? (await servedAgain(at, held.publisher, sha, bytes));
      put = again === null ? put : await putStream(state, is, again);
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
      hold(at, tx, n, is, its, came.came.observed.servedFrom, held.member);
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

async function textAt(state: ImportState, held: Held, path: string): Promise<string | null> {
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

/** Keeps the edition with what came of it, in the project it belongs to now; or adds what came to the one held. */
async function keep(at: At): Promise<void> {
  const { state, ctx, held } = at;
  if (held.forEdition !== null) {
    const edition = editionOf(state, held.forEdition);
    if (edition === null) return failed(at, "edition_expunged");
    return settle(at, (tx) => add(at, tx, edition));
  }
  const sha = held.manifest;
  const manifest = sha === null ? null : await manifestOf(state, sha);
  if (sha === null || manifest === null) throw new FilesDown();
  const already = addedTo(state, held, manifest, sha);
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
  const of = { case: document.case, edition: document.edition, document: manifest.document };
  const signer = await signerOf(of, signature, manifest.keys);
  const placed = placeOf(
    state,
    {
      team: document.team.slug,
      case: document.case,
      number: document.edition,
      document: manifest.document,
      manifest: sha,
      read: { previous: document.previous, signer, keys: held.keys },
    },
    held.into,
    held.again,
  );
  if (placed.place === "none") return settle(at, (tx) => fail(state, tx, held.id, placed));
  if (placed.place === "held") return settle(at, (tx) => endHeld(at, tx, placed.edition));
  settle(at, (tx) => {
    const edition = keepEdition(state, tx, ctx, placed.place === "new" ? null : placed.imported, {
      bringing: held.id,
      by: held.member,
      since: held.at,
      from: held.address,
      manifest,
      manifestSha: sha,
      document,
      signer,
      keys: held.keys,
      said: held.page?.said ?? null,
    });
    checkFrom(at, tx, edition, "new");
  });
}
/** Adds to an edition held what came of it, where it still lacks any of that: somebody else may have brought it in
 *  meanwhile. */
// canon:343836 — A write over a stale base is never silently applied
function add(at: At, tx: Transaction, edition: Edition): void {
  const { state, held } = at;
  const isGiven = held.forEdition !== null;
  if (!addFiles(state, tx, edition, held.id, held.member, "files_added", isGiven))
    return isGiven ? fail(state, tx, held.id, { why: "nothing_missing" }) : endHeld(at, tx, edition);
  const keys = betterKeys(keysOf(state, edition.imported), held.keys);
  if (keys !== null) keepKeys(tx, edition.imported, keys);
  checkFrom(at, tx, edition, "added");
}
/** Hands a bringing in over to the check of its edition: what it had that the edition took is the edition's now. */
function checkFrom({ state, held }: At, tx: Transaction, edition: Edition, how: "new" | "added"): void {
  dropBrought(state, tx, held.id);
  runIn(
    tx,
    sql`UPDATE ${BRINGING} SET state = 'checking', edition = ${edition.id}, held = ${how}, waits = NULL, due = NULL, touched = ${state.now()} WHERE bringing = ${held.id}`,
  );
}

/** Has an edition checked again with the keys its publisher's page lists now, or, where that could not be read, with
 *  those read before. */
// canon:k90vzg — Each finding is confirmed on import by recreating it from the case file
function recheck(at: At): void {
  const { state, held } = at;
  const edition = editionOf(state, held.forEdition ?? "");
  settle(at, (tx) => {
    if (edition !== null) {
      const keys = betterKeys(keysOf(state, edition.imported), held.keys);
      if (keys !== null) keepKeys(tx, edition.imported, keys);
      if (held.page !== null && held.keys !== null) keepSaid(state, tx, edition.imported, held.page.said);
      queueCheck(state, tx, edition.id, null);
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
function dueNext(state: ImportState): Held | null {
  const rows = state.rows(sql`SELECT * FROM ${BRINGING} WHERE state = 'coming' ORDER BY due, n LIMIT 50`).map(heldRead);
  const now = state.now();
  return rows.find((held) => (held.due ?? 0) <= now || isBack(state, held)) ?? null;
}
const isBack = (state: ImportState, { waits, member }: Held): boolean =>
  waits?.why === "member_gone" && state.given.activeMember(member);

/** Ends the bringings in whose files never came. */
function endUnsent(state: ImportState, ctx: CallContext): boolean {
  const row = state.row(
    sql`SELECT bringing FROM ${BRINGING} WHERE state = 'taking_files' AND due <= ${state.now()} ORDER BY due LIMIT 1`,
  );
  if (row === null) return false;
  state.write(ctx, (tx) => fail(state, tx, String(row.bringing), { why: "files_never_came" }));
  return true;
}

// canon:p5p0rd — Every part of the system that runs unattended assumes it can be stopped at any instant
// canon:c4p7nt — Overlapping executions are normal; an operation that can create something first takes a self-expiring claim
export async function bringOn(state: ImportState, ctx: CallContext): Promise<{ readonly endedRows: boolean }> {
  const until = state.now() + RUN_MS;
  let pieces = 0;
  while (endUnsent(state, ctx)) pieces += 1;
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
  return { endedRows: pieces > 0 };
}
/** When there is next something to bring in: now for one that goes on or whose member is back. */
// canon:sdgnch — Each consumer's wake and due are asked afresh at every firing, every arming and every start
export function bringDue(state: ImportState): Instant | null {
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
