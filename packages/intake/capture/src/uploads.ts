// The files members bring, part by part, and the sources that hold no bytes. What a member states is judged whole as
// the upload begins, so that nothing is left to refuse in it once the bytes are in; what may change while they come
// (who may act, what they see, whom it is limited to) is judged again as the file is filed.
import { detectFormat } from "@civicsmith/found-formats";
import { type HandOver, type HandOverAbsent, takeHandOver } from "@civicsmith/intake-fetch";
import { type Instant, type Outcome, parseInstant } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import {
  type CapturerAsSource,
  type CopyLeftOut,
  type CopyStated,
  isCopyStated,
  type Observation,
} from "@civicsmith/kernel-provenance";
import { type Actor, sql, type Transaction } from "@civicsmith/kernel-store";
import type * as C from "../contract.ts";
import { addressOf } from "./address.ts";
import { fileCitation, limitRefused, told } from "./filing.ts";
import { gradeNote } from "./grade.ts";
import { addToSpool, dropSpool, endSpool, giveUp, type Kept, openSpoolIn, UPLOAD_PART_BYTES } from "./keep.ts";
import { kindFrom, LARGEST_FILE, overLimit } from "./kinds.ts";
import { insert, remove, rowOf, update } from "./rows.ts";
import { mayContribute, ownSession, purposeRefused } from "./sight.ts";
import { armAll, nextNumber, type Run, type State } from "./state.ts";
import { UPLOAD, type UploadRow } from "./tables.ts";
import { answered, fileRead, orGivenUp, readKept } from "./taken.ts";
import { accept, must, refuse, wordsOf } from "./values.ts";

const DAY = 86_400_000;
/** An upload is dropped when nothing new came for so long. */
const LASTS = 7 * DAY;
/** Its spool outlasts it, so that it is the upload that ends it. */
const SPOOL_LASTS = LASTS + DAY;

// ---- what a member states ----

/** Whether two names are one handle, as provenance tells the giver from who brought the material. */
const isHandle = (stated: string, caller: Actor): boolean => handle(stated) === handle(caller);
const handle = (name: string): string => name.trim().replace(/^@/, "").trim().toLowerCase();
/** An address within an address may carry a login too, written as it is or encoded. */
function holdsLogin(address: string): boolean {
  const login = /[a-z][a-z0-9+.-]*:\/\/[^/?#\s]*@/i;
  let text = address;
  for (let deep = 0; deep < 3; deep += 1) {
    if (login.test(text)) return true;
    try {
      text = decodeURIComponent(text);
    } catch {
      return false;
    }
  }
  return login.test(text);
}

const COPIES: Readonly<Record<CopyStated["copy"], true>> = { as_sent: true, as_shown: true };
const LEFT_OUT: Readonly<Record<CopyLeftOut, true>> = {
  scripts: true,
  field_entries: true,
  hidden: true,
  other_origins_frames: true,
  media: true,
  parts_unread: true,
};
/** Whether what a browser stated of a copy is in provenance's own words, and could be so. */
const isCopyKnown = (stated: CopyStated): boolean =>
  Object.hasOwn(COPIES, stated.copy) &&
  stated.left.every(({ what }) => Object.hasOwn(LEFT_OUT, what)) &&
  isCopyStated(stated);

type ArrivalRefused = C.WordsMalformed | C.ArrivalMalformed | CapturerAsSource;
/** What a member states of where a file came from, its words without the space around them; or why it can't be so. The
 *  hand-over is judged where its ticket is spent. */
// canon:170x29 — An upload requires the member's statement of where the file came from
// canon:hpw9ba — The capturing member is never recorded as the source
// canon:y8kt8x — A record a member makes or obtains in person is original evidence, with a chain of custody
function arrivalOf(state: State, caller: Actor, given: C.Arrival): Outcome<C.Arrival, ArrivalRefused> {
  switch (given.came) {
    case "given": {
      const { where } = given;
      const from = wordsOf(given.from);
      if (from === null) return refuse("words_malformed");
      if (where !== null && "custody" in where) {
        const custody = wordsOf(where.custody);
        if (custody === null) return refuse("words_malformed");
        return isHandle(from, caller) ? refuse("capturer_as_source") : accept({ ...given, from, where: { custody } });
      }
      if (where !== null) {
        const address = where.address.trim();
        if (!addressOf(address).ok || /\p{Cc}/u.test(address) || holdsLogin(address))
          return refuse("observation_malformed");
        return isHandle(from, caller) ? refuse("capturer_as_source") : accept({ ...given, from, where: { address } });
      }
      return isHandle(from, caller) ? refuse("capturer_as_source") : accept({ ...given, from });
    }
    case "own_browser":
      return given.copy == null || isCopyKnown(given.copy) ? accept(given) : refuse("observation_malformed");
    case "in_person": {
      const [deviceOrSetting, custody, attestation] = [given.deviceOrSetting, given.custody, given.attestation].map(
        (words) => wordsOf(words),
      );
      if (deviceOrSetting == null || custody == null || attestation == null) return refuse("words_malformed");
      const made = parseInstant(given.madeAt);
      if (!made.ok || Date.parse(made.value) > state.now()) return refuse("observation_malformed");
      return accept({ ...given, deviceOrSetting, custody, attestation });
    }
  }
}
/** Whether a name or a media type can be kept as it was given; it is a statement, and is not changed. */
export const isNamed = (stated: string | null): boolean => stated === null || wordsOf(stated) !== null;
export const isLetter = (letter: string): boolean => letter === "B" || letter === "C";

/** What provenance is to record of an upload. */
// canon:170x29 — An upload requires the member's statement of where the file came from
// canon:sp88mx — A document obtained in hand carries the issuing body's authority, and a member's cross-check against a posted copy corroborates it
// canon:qpt20g — A member may fetch a document from their own browser or network, by one act of theirs, and it enters as received material
// canon:y8kt8x — A record a member makes or obtains in person is original evidence, with a chain of custody
function observedOf({ stated: { arrival }, handed }: UploadRow): Observation {
  switch (arrival.came) {
    case "given": {
      const { from, where } = arrival;
      const locator =
        where !== null && "address" in where
          ? ({ locator: "address", address: where.address } as const)
          : ({ locator: "in_hand", custody: where?.custody ?? from } as const);
      return { route: "upload", locator, source: { source: "stated", giver: from } };
    }
    case "own_browser": {
      if (handed === null) throw new TypeError("capture: an upload from a member's browser has no hand-over");
      const { address, began, means, signedInAs, unprotected, copy } = handed;
      return {
        route: "own_browser",
        locator: { locator: "address", address },
        source: { source: "own_browser", began, means, signedInAs, unprotected, copy },
      };
    }
    case "in_person": {
      const { madeAt, deviceOrSetting, custody, attestation } = arrival;
      const locator = { locator: "in_hand", custody } as const;
      return { route: "in_person", locator, madeAt: madeAt as Instant, deviceOrSetting, attestation };
    }
  }
}

// ---- an upload's row ----

const uploadsOf = (state: State, member: Actor): readonly UploadRow[] =>
  state.rows(sql`SELECT * FROM ${UPLOAD} WHERE member = ${member} ORDER BY n`).map((row) => rowOf(UPLOAD, row));
/** An upload of the caller's own; another's is not there for them. */
function uploadRow(state: State, ctx: CallContext, upload: string): UploadRow | null {
  const [row] = state.rows(sql`SELECT * FROM ${UPLOAD} WHERE upload = ${upload} AND member = ${ctx.caller}`);
  return row === undefined ? null : rowOf(UPLOAD, row);
}
const partsIn = (bytes: number): number => Math.ceil(bytes / UPLOAD_PART_BYTES);
const openOf = ({ upload, stated, parts, until_at }: UploadRow): C.UploadOpen => ({
  upload,
  name: stated.name,
  bytes: stated.bytes,
  partsHeld: parts,
  until: until_at,
});
/** Ends an upload in the transaction that took its bytes; `false` where it is open no more, and nothing is to be taken. */
export function spendUpload(tx: Transaction, state: State, upload: C.UploadId): boolean {
  const [found] = state.rows(sql`SELECT * FROM ${UPLOAD} WHERE upload = ${upload}`);
  if (found === undefined) return false;
  remove(tx, UPLOAD, { upload });
  dropSpool(tx, state, rowOf(UPLOAD, found).spool);
  return true;
}
/** Drops an upload with what it holds, and has the alarm clear that. */
async function drop(state: State, ctx: CallContext, upload: C.UploadId): Promise<boolean> {
  const dropped = must(
    state.transact(ctx, (tx) => accept(spendUpload(tx, state, upload))),
    "an upload's end",
  );
  await armAll(state);
  return dropped;
}

// ---- the ops ----

/** Why material can't be limited as it is asked, or `null`: what was published, or says it was, is not limited. */
// canon:72kdx3 — A member who receives material in confidence may limit the material itself to named projects, and may open it to the team later
function limitsJudged(state: State, ctx: CallContext, arrival: C.Arrival, to: C.FileStated["limitedTo"]) {
  const published =
    arrival.came === "own_browser" ||
    (arrival.came === "given" && arrival.where !== null && "address" in arrival.where);
  return to !== null && published ? "public_not_limited" : limitRefused(state, ctx, to);
}

// canon:tyq3dm — Only a signed-in member uploads
// canon:170x29 — An upload requires the member's statement of where the file came from
// canon:63h1kb — Before a file is added, each kind's largest file read whole is stated, and a file over it is refused, never half-read
export const beginUploadRun: Run<typeof C.beginUpload> = async (state, ctx, given) => {
  const barred = mayContribute(state, ctx);
  if (barred !== null) return refuse(barred);
  if (!isNamed(given.name) || !isNamed(given.mediaType)) return refuse("words_malformed");
  const arrival = arrivalOf(state, ctx.caller, given.arrival);
  if (!arrival.ok) return arrival;
  if (!isLetter(given.letter)) return refuse("letter_malformed");
  const unknown = purposeRefused(state, ctx, given.purpose);
  if (unknown !== null) return refuse(unknown);
  // No kind is known yet: what is over the largest of them is over every one.
  if (given.bytes > LARGEST_FILE) return refuse(overLimit("archive", given.bytes) ?? "over_limit_other");
  const limits = limitsJudged(state, ctx, arrival.value, given.limitedTo);
  if (limits !== null) return refuse(limits);

  const upload = state.word() as C.UploadId;
  const spool = state.word();
  const begun = state.transact(ctx, (tx): Outcome<HandOver | null, HandOverAbsent> => {
    const { value } = arrival;
    const handed =
      value.came === "own_browser"
        ? takeHandOver(state.given.fetching, tx, ctx, value.ticket, value.means, value.signedInAs, value.copy ?? null)
        : accept(null);
    if (!handed.ok) return handed;
    openSpoolIn(tx, state, spool, upload, SPOOL_LASTS);
    insert(tx, UPLOAD, {
      n: nextNumber(tx, "upload"),
      upload,
      member: ctx.caller,
      // A ticket that is spent is kept nowhere.
      stated: { ...given, arrival: value.came === "own_browser" ? { ...value, ticket: "" } : value },
      handed: handed.value,
      spool,
      parts: 0,
      until_at: state.later(LASTS),
    });
    return handed;
  });
  if (!begun.ok) return begun;
  await armAll(state);
  return accept(openOf(uploadRow(state, ctx, upload) as UploadRow));
};

/** What the first of several parts already shows a file to be, by a source that has no more than that part: `null` where
 *  only the whole shows it. */
async function overBySight(stated: C.FileStated, first: Uint8Array): Promise<C.OverLimit | null> {
  const source = {
    size: stated.bytes,
    read: (offset: number, length: number) => first.subarray(offset, offset + length),
  };
  const kind = kindFrom(await detectFormat(source, stated.mediaType), stated.mediaType, stated.name);
  return kind === null ? null : overLimit(kind.sized, stated.bytes);
}
// canon:57kkxv — An upload is one capture under the digest of the whole file
// canon:63h1kb — Before a file is added, each kind's largest file read whole is stated, and a file over it is refused, never half-read
export const putUploadPartRun: Run<typeof C.putUploadPart> = async (state, ctx, { upload, index, bytes }) => {
  if (!ownSession(ctx)) return refuse("not_a_session");
  const row = uploadRow(state, ctx, upload);
  if (row === null) return refuse("upload_unknown");
  const { stated, spool } = row;
  const count = partsIn(stated.bytes);
  const size = index === count - 1 ? stated.bytes - index * UPLOAD_PART_BYTES : UPLOAD_PART_BYTES;
  if (index >= count || index > row.parts || bytes.length !== size) return refuse("part_malformed");
  if (index === 0) {
    const over = await overBySight(stated, bytes);
    if (over !== null) {
      await drop(state, ctx, row.upload);
      return refuse(over);
    }
  }
  const added = await addToSpool(state, spool, index, bytes);
  if (!added.ok) return added.code === "spool_gone" ? refuse("upload_unknown") : refuse(added.code);
  const kept = state.transact(ctx, (tx): Outcome<UploadRow, C.UploadUnknown> => {
    const now = uploadRow(state, ctx, upload);
    if (now === null) return refuse("upload_unknown");
    // A part given again is nothing new.
    if (added.value <= now.parts) return accept(now);
    const to = { parts: added.value, until_at: state.later(LASTS) };
    update(tx, UPLOAD, { upload: now.upload }, to);
    return accept({ ...now, ...to });
  });
  await armAll(state);
  return kept.ok ? accept(openOf(kept.value)) : kept;
};

/** An upload of the caller's own whose parts have all come, its bytes held and found to be its digest's, for an act
 *  that takes it in place of filing it; one that is not is dropped, as `finishUpload` drops it. An intent names the
 *  bytes from here on: whoever then doesn't take them gives them up (`giveUp`). */
// canon:57kkxv — An upload is one capture under the digest of the whole file
export async function uploadHeld(
  state: State,
  ctx: CallContext,
  upload: string,
): Promise<
  Outcome<
    { readonly row: UploadRow; readonly kept: Kept },
    C.UploadUnknown | C.UploadIncomplete | C.DigestMismatch | C.FilesUnavailable
  >
> {
  const row = uploadRow(state, ctx, upload);
  if (row === null) return refuse("upload_unknown");
  if (row.parts < partsIn(row.stated.bytes)) return refuse("upload_incomplete");
  const ended = await endSpool(state, row.spool);
  if (!ended.ok) return refuse(ended.code === "spool_gone" ? "upload_unknown" : ended.code);
  const kept = ended.value;
  if (kept.digest === row.stated.sha256) return accept({ row, kept });
  giveUp(state, kept);
  await drop(state, ctx, row.upload);
  return refuse("digest_mismatch");
}

// canon:57kkxv — An upload is one capture under the digest of the whole file
// canon:d69vjg — Bytes the record already holds produce no new document; the upload is a second sighting
// canon:xqn32w — An uploaded archive is opened as a fetched one is, and its files take the upload's received grade
// canon:72kdx3 — A member who receives material in confidence may limit the material itself to named projects, and may open it to the team later
// canon:ep3cxn — Registering held bytes under a second document is refused by name
export const finishUploadRun: Run<typeof C.finishUpload> = async (state, ctx, { upload }) => {
  const barred = mayContribute(state, ctx);
  if (barred !== null) return refuse(barred);
  const held = await uploadHeld(state, ctx, upload);
  if (!held.ok) return held;
  const { row, kept } = held.value;
  const { stated } = row;
  const observed = observedOf(row);
  const address = "locator" in observed && observed.locator.locator === "address" ? observed.locator.address : null;
  const by = ctx.caller;
  const take = async () => {
    const read = await readKept(state, kept, { name: stated.name, mediaType: stated.mediaType, address });
    if (!read.ok) {
      if (read.code !== "files_unavailable") await drop(state, ctx, row.upload);
      return read;
    }
    const { kind, page } = read.value;
    return state.transact(ctx, (tx) => {
      const now = mayContribute(state, ctx) ?? (uploadRow(state, ctx, upload) === null ? "upload_unknown" : null);
      if (now !== null) return refuse(now);
      const refused =
        purposeRefused(state, ctx, stated.purpose) ?? limitsJudged(state, ctx, stated.arrival, stated.limitedTo);
      if (refused !== null) return refuse(refused);
      const at = state.instant();
      const filing = {
        kept,
        kind,
        name: stated.name,
        mediaType: stated.mediaType,
        by,
        receivedBy: by,
        limitedTo: stated.limitedTo,
        observed,
        evidence: stated.evidence,
        letter: { letter: stated.letter, by },
        fetched: null,
        weighing: { weighing: stated.weighing, by },
        askedFor: [{ ...stated.purpose, asker: by, at }],
        asked: at,
        ownAct: true,
        archiveSave: "team_setting",
        place: null,
      } as const;
      const done = fileRead(state, tx, ctx, filing, page);
      if (!done.ok) return answered(done);
      spendUpload(tx, state, row.upload);
      // Said here, since the document may be gone from the member's sight by the time the alarm is set.
      return accept(told(state, ctx, done.value));
    });
  };
  const filed = await orGivenUp(state, kept, take);
  await armAll(state);
  return filed;
};

export const openUploadsRun: Run<typeof C.openUploads> = async (state, ctx) =>
  ownSession(ctx) ? accept(uploadsOf(state, ctx.caller).map(openOf)) : refuse("not_a_session");

export const abandonUploadRun: Run<typeof C.abandonUpload> = async (state, ctx, { upload }) => {
  if (!ownSession(ctx)) return refuse("not_a_session");
  const row = uploadRow(state, ctx, upload);
  if (row === null || !(await drop(state, ctx, row.upload))) return refuse("upload_unknown");
  return accept({ dropped: true });
};

// ---- a source that can't be captured ----

// canon:xvfx4f — Grade C is a capture through a web archive, or a citation with no archived bytes
// canon:cx8aw6 — The gap to Grade A is recorded, and a failed capture is recorded as attempted and unavailable
export const recordUncapturedRun: Run<typeof C.recordUncaptured> = async (state, ctx, given) => {
  const barred = mayContribute(state, ctx);
  if (barred !== null) return refuse(barred);
  const { source, purpose, weighing } = given;
  const why = wordsOf(given.why);
  let cited: { readonly address: string } | { readonly words: string };
  if ("address" in source) {
    const address = source.address.trim();
    const read = addressOf(address);
    if (!read.ok) return read;
    cited = { address };
  } else {
    const words = wordsOf(source.words);
    if (words === null) return refuse("words_malformed");
    cited = { words };
  }
  if (why === null) return refuse("words_malformed");
  const unknown = purposeRefused(state, ctx, purpose);
  if (unknown !== null) return refuse(unknown);
  const by = ctx.caller;
  const at = state.instant();
  const cites = state.transact(ctx, (tx) => {
    const document = fileCitation(state, tx, ctx, {
      source: cited,
      why,
      weighing: { weighing, by },
      by,
      asked: at,
      ownAct: true,
      askedFor: [{ ...purpose, asker: by, at }],
    });
    return accept({ document, grade: gradeNote(state, ctx, document) });
  });
  await armAll(state);
  return cites;
};

// ---- the alarm ----

/** The most uploads dropped in one run. */
const MOST_DROPPED = 50;
/** When the next upload is dropped, nothing new having come for seven days. */
export function nextUpload(state: State, _now: Instant): Instant | null {
  const [row] = state.rows(sql`SELECT MIN(until_at) AS until FROM ${UPLOAD}`);
  return row?.until == null ? null : (String(row.until) as Instant);
}
/** Drops such uploads with their parts. */
export async function dropUploads(state: State, ctx: CallContext, _until: number): Promise<boolean> {
  const due = state.rows(
    sql`SELECT upload FROM ${UPLOAD} WHERE until_at <= ${state.instant()} ORDER BY until_at LIMIT ${MOST_DROPPED}`,
  );
  state.transact(ctx, (tx) => {
    for (const row of due) spendUpload(tx, state, String(row.upload) as C.UploadId);
    return accept(true);
  });
  return due.length > 0;
}
