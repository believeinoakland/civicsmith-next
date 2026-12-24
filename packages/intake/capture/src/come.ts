// Asking a request's address, and keeping what comes: whole at once where it is small, and else piece by piece, so that
// a body cut off is taken up where it broke.
import { detectFormat } from "@civicsmith/found-formats";
import { type Body, fetchAddress, type Served } from "@civicsmith/intake-fetch";
import { sql } from "@civicsmith/kernel-store";
import type * as C from "../contract.ts";
import { addressOf, nameFrom } from "./address.ts";
import { asksSave } from "./grade.ts";
import { addToSpool, dropSpool, endSpool, giveUp, openSpoolIn, putWhole, UPLOAD_PART_BYTES } from "./keep.ts";
import { kindFrom, LARGEST_FILE, limitFor } from "./kinds.ts";
import { orderOf } from "./order.ts";
import { BY_HAND, notCaptured, triedOf } from "./outcomes.ts";
import { fetchRefused, HOUR, storeDown } from "./refusals.ts";
import { rowOf, update } from "./rows.ts";
import {
  change,
  endWith,
  go,
  type Job,
  leave,
  letLoadsGo,
  letServedGo,
  rest,
  still,
  stopsAt,
  type Turn,
  tried,
  triesOf,
} from "./settle.ts";
import { docRow, limitsOf, standsAt } from "./sight.ts";
import { fetchedPublicly } from "./standing.ts";
import type { State } from "./state.ts";
import { ARRIVAL, type ArrivalRow, REQUEST, type RequestRow, type ServedKept, SPOOL } from "./tables.ts";

/** What was served, its bytes kept or still coming. */
export type Came = Extract<ServedKept, { readonly answer: "served" }>;
/** One step of a request. It writes what it came to, and says whether the next may begin. */
export type Step = (job: Job, row: RequestRow) => Promise<Turn>;

const MINUTE = 60_000;
/** How long an answer may take to begin: longer than a member is kept waiting for it. */
const ANSWERS_WITHIN = { patient: MINUTE, not: 10_000 } as const;
/** How long one call reads a body before it leaves the rest for another: well within the term of its claim. */
const READS_FOR = 10 * MINUTE;

/** Nothing of what the request had fetched is used further, and the address is asked anew. */
export const startAnew = (job: Job, to: (row: RequestRow) => Partial<RequestRow> = () => ({})): Turn =>
  change(job, (tx, row) => {
    letServedGo(tx, job.state, row);
    letLoadsGo(tx, job.state, row.request);
    update(tx, REQUEST, { n: row.n }, { step: "fetch", served: null, visit: null, ...to(row) });
  })
    ? "on"
    : "rest";

// ---- asking the address ----

/** What the publisher gave to ask by whether its answer changed since the newest copy fetched of it, where the team
 *  holds that copy openly and as it was served. None by a copy whose address was cut back: the source would be asked
 *  whether one page is unchanged by what is held of another. And none by a rendering, whose shell may well stay the
 *  same while the page changes. */
export function validatorsOf(state: State, row: RequestRow): { readonly held: ArrivalRow } | null {
  if (row.page_as !== "as_served" || row.sign_place !== null || triesOf(row, "whole") > 0) return null;
  const [found] = state.rows(
    sql`SELECT a.* FROM ${ARRIVAL} AS a WHERE a.address_norm = ${row.address_norm} AND a.came = 'fetched'
        ORDER BY a.n DESC LIMIT 1`,
  );
  const held = found === undefined ? null : rowOf(ARRIVAL, found);
  if (held === null || !fetchedPublicly(held) || held.route !== "publisher" || !canStand(state, held.document))
    return null;
  const { validators } = held;
  return validators === null || (validators.etag === null && validators.lastModified === null) ? null : { held };
}
/** Whether a document may be the one an unchanged source is told by: held openly, as it was served, its address whole. */
export function canStand(state: State, document: C.InformationId): boolean {
  const row = docRow(state, document);
  if (row === null || row.capture === null || row.rendered !== null || limitsOf(state, document) !== null) return false;
  return standsAt(state, document).cut.length === 0;
}
/** How much of a body that broke off is held, and by which strong tag the rest may be asked for. */
function takenUp(state: State, served: ServedKept | null): { readonly offset: number; readonly etag: string } | null {
  if (served?.answer !== "served" || served.digest !== null || served.spool === null) return null;
  const { etag } = served.validators;
  if (etag === null || /^w\//i.test(etag)) return null;
  const [spool] = state.rows(sql`SELECT bytes FROM ${SPOOL} WHERE spool = ${served.spool} AND until_at IS NOT NULL`);
  const offset = Number(spool?.bytes ?? 0);
  return offset > 0 ? { offset, etag } : null;
}

export const askAddress: Step = async (job, row) => {
  const { state, ctx } = job;
  const from = takenUp(state, row.served);
  if (row.served !== null && from === null) return startAnew(job);
  const known = from === null ? validatorsOf(state, row) : null;
  // A save is owed over a receipt, which takes the bytes: a source that says they are unchanged gives none.
  // canon:2vvmf0 — Wherever the source permits, the system requests two co-attestations at capture
  const before = known !== null && asksSave(state, ctx, known.held.document, row.archive_save) ? null : known;
  const got = await fetchAddress(state.given.fetching, ctx, orderOf(row, job.signIn), {
    routes: "any",
    ...(row.archives === null ? {} : { archive: row.archives }),
    mostBytes: LARGEST_FILE,
    answerWithinMs: job.patient ? ANSWERS_WITHIN.patient : ANSWERS_WITHIN.not,
    unlessChanged: before?.held.validators ?? null,
    from,
  });
  if (!got.ok) {
    const now = still(job);
    return now === null ? "rest" : fetchRefused(job, now, got);
  }
  if (got.value.answer === "served") return keepBody(job, got.value, from?.offset ?? 0);
  const { observed, made } = got.value;
  if (before === null) throw new TypeError("capture: a source answered what it wasn't asked");
  const { document } = before.held;
  const served = { answer: "unchanged", observed, made, document } as const;
  return go(job, (now) => ({ step: "file", served, tries: tried(now, stopsAt(now), 0) }));
};

/** Reads a body to its end into the store. A long one is kept piece by piece, each named by the row before the next is
 *  read, so that whoever is cut off or runs out of time leaves the rest to be taken up. */
// canon:vpss8v — Capture is unconditional: the bytes are hashed, stored and receipted at once
async function keepBody(job: Job, got: Served, asked: number): Promise<Turn> {
  const { state } = job;
  const { body, answer, through, observed, made, validators } = got;
  const until = job.patient ? state.now() + READS_FOR : job.until;
  let ended = false;
  try {
    const before = still(job);
    if (before === null) return "rest";
    const old = before.served?.answer === "served" ? before.served : null;
    const goesOn = body.begins > 0 && body.begins === asked && old !== null && through.route === old.through.route;
    if (body.begins > 0 && !goesOn) return startAnew(job);
    // Any of it that came unprotected makes the whole so, whichever way the rest came.
    // canon:f79d4s — Fetches are of public hosts, over https wherever the site offers it
    const unprotected = observed.unprotected || (goesOn && old.observed.unprotected);
    const facts: Came = goesOn
      ? { ...old, observed: { ...old.observed, unprotected } }
      : { answer, through, observed, made, validators, digest: null, bytes: 0, spool: null };
    const began = change(job, (tx, row) => {
      if (!goesOn) letServedGo(tx, state, row);
      const to = goesOn ? { served: facts } : { served: null, tries: readAnew(row) };
      update(tx, REQUEST, { n: row.n }, { ...to, visit: got.visit });
    });
    if (!began) return "rest";
    const kept = await readInto(job, facts, body, goesOn ? asked : 0, until);
    ended = kept.ended;
    return kept.turn;
  } finally {
    if (!ended) await body.stop();
  }
}

async function readInto(
  job: Job,
  facts: Came,
  body: Body,
  begins: number,
  until: number,
): Promise<{ readonly turn: Turn; readonly ended: boolean }> {
  const { state } = job;
  const stopped = (turn: Turn) => ({ turn, ended: false }) as const;
  const buffer = new Uint8Array(UPLOAD_PART_BYTES);
  let filled = 0;
  let came = begins;
  let pieces = begins / UPLOAD_PART_BYTES;
  let spool = facts.spool;
  let most: C.SizedKind | null = null;
  const name = nameOf(still(job));
  /** Keeps what is in the buffer as the spool's next piece. */
  const add = async (): Promise<Turn | null> => {
    if (spool === null) {
      const word = state.word();
      const named = change(job, (tx, row) => {
        openSpoolIn(tx, state, word, row.request, SPOOLED_FOR);
        update(tx, REQUEST, { n: row.n }, { served: { ...facts, spool: word } });
      });
      if (!named) return "rest";
      spool = word;
    }
    const added = await addToSpool(state, spool, pieces, buffer.slice(0, filled));
    const row = still(job);
    if (row === null) return "rest";
    if (!added.ok) return added.code === "files_unavailable" ? storeDown(job, row) : startAnew(job);
    pieces += 1;
    filled = 0;
    return null;
  };
  for (;;) {
    const next = await body.next();
    if (!next.ok) {
      const row = still(job);
      if (row === null) return stopped("rest");
      const { route } = facts.through;
      const refused = next.code === "body_interrupted" ? CONNECTION_FAILED : next;
      const tried = triedOf(facts, refused.code);
      const step = route === "archive" ? [] : BY_HAND;
      return stopped(fetchRefused(job, row, { ...refused, tried, next: step }));
    }
    if (next.value === null) break;
    came += next.value.length;
    for (let at = 0; at < next.value.length; ) {
      if (filled === buffer.length) {
        if (pieces === 0) most = await kindByHead(buffer, facts, name);
        const turn = await add();
        if (turn !== null) return stopped(turn);
      }
      const taken = next.value.subarray(at, at + buffer.length - filled);
      buffer.set(taken, filled);
      filled += taken.length;
      at += taken.length;
    }
    if (most !== null && Math.max(came, facts.observed.statedBytes ?? 0) > limitFor(most))
      return stopped(tooLarge(job, facts, most, statedOver(facts.observed.statedBytes, came)));
    if (state.now() >= until) return stopped(leftOff(job, facts));
  }
  const all = buffer.slice(0, filled);
  if (spool !== null && filled > 0) {
    const turn = await add();
    if (turn !== null) return { turn, ended: true };
  }
  const kept = spool === null ? await putWhole(state, all) : await endSpool(state, spool);
  const row = still(job);
  if (!kept.ok) {
    if (row === null) return { turn: "rest", ended: true };
    // What is whole can't be taken up where it broke off: it is asked for again.
    const anew = startAnew(job);
    const now = still(job);
    return { turn: kept.code === "files_unavailable" && now !== null ? storeDown(job, now) : anew, ended: true };
  }
  const { digest, bytes } = kept.value;
  const named = change(job, (tx, now) => {
    const over = spool;
    if (over !== null) dropSpool(tx, state, over);
    const served = { ...facts, digest, bytes, spool: null };
    update(tx, REQUEST, { n: now.n }, { step: "keep", served, tries: tried(now, stopsAt(now), 0) });
  });
  if (!named) giveUp(state, kept.value);
  return { turn: named ? "on" : "rest", ended: true };
}
/** Leaves a body that is still coming to the next call, which takes it up where it broke off. One that can't be taken up,
 *  or that so many calls didn't see the end of, would come for ever: it broke off, as a connection does that fails. */
function leftOff(job: Job, facts: Came): Turn {
  const row = still(job);
  if (row === null) return "rest";
  if (!job.patient) return leave(job);
  const times = triesOf(row, "read") + 1;
  if (takenUp(job.state, row.served) !== null && times < READS_MOST)
    return rest(job, job.state.instant(), { counts: "read" });
  const refused = { ...CONNECTION_FAILED, tried: triedOf(facts, CONNECTION_FAILED.code), next: BY_HAND };
  return fetchRefused(job, row, refused);
}
/** How many calls in all read one body: two hours of it. */
const READS_MOST = 12;
/** How often a request's body may be begun anew and be given all of those calls again. */
const ANEW_MOST = 3;
/** The tries of a request whose next body begins: the calls that read the one before say nothing of it, whatever let
 *  that one go. But a source that sends another each time it is asked for the rest would be read for ever, so after a
 *  few the calls add up. */
const readAnew = (row: RequestRow): RequestRow["tries"] =>
  triesOf(row, "read") === 0 || triesOf(row, "anew") >= ANEW_MOST ? row.tries : { ...tried(row, "anew"), read: 0 };
/** How long the pieces of a body that broke off are kept: past the longest wait before it is asked for again. */
const SPOOLED_FOR = 48 * HOUR;
/** The nearest that fetch's own words come to a body that broke off: the connection it came over failed. */
const CONNECTION_FAILED = { ok: false, code: "source_failed", reason: "unreachable", status: null } as const;

/** What a file is called by the end of its address. */
export const nameOf = (row: RequestRow | null): string | null => {
  const read = row === null ? null : addressOf(row.address);
  return read?.ok ? nameFrom(read.value.address) : null;
};
/** The kind the first of a file's bytes show it to be, so that one over its kind's limit isn't read to its end. An
 *  archive, and what is packed as one is, can't be told by its head: it is judged whole. */
async function kindByHead(head: Uint8Array, { observed }: Came, name: string | null): Promise<C.SizedKind | null> {
  const kind = kindFrom(await detectFormat(head, observed.mediaType), observed.mediaType, name);
  return kind === null || kind.packed !== null ? null : kind.sized;
}
/** The size a source stated of a body that is not read to its end, `null` where more than that came: one sent compressed
 *  is stated as it was sent, and would read as a file within the limit. */
// canon:s3h044 — A published size limit counts a megabyte as 1,048,576 bytes, and a file's size is stated in the same unit as its limit
const statedOver = (stated: number | null, came: number): number | null =>
  stated !== null && stated >= came ? stated : null;
/** Ends the request for a file over its kind's limit. No step helps: whoever brings the file meets the same limit. */
// canon:rvqh7x — A document over its kind's published limit is refused before it is added, with its size and the limit, never silently truncated
export const tooLarge = (job: Job, served: Came, kind: C.SizedKind, size: number | null): Turn =>
  endWith(
    job,
    notCaptured(`over_limit_${kind}`, {
      statedBytes: size,
      limitBytes: limitFor(kind),
      tried: triedOf(served, "body_too_large"),
    }),
  );
