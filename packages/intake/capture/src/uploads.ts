// A file a member brings: what they state of it, its parts as they come, and its filing once all of them have.
import { armAttestations } from "@civicsmith/intake-attestations";
import { readPublicAddress } from "@civicsmith/intake-fetch";
import { type HandOver, takeHandOver } from "@civicsmith/intake-member-sign-ins";
import {
  type Id,
  type Instant,
  instantAt,
  type Outcome,
  parseSha256,
  type Sha256Hex,
  type Sha256Snapshot,
  sha256,
  startSha256,
} from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import { isCopyStated, type Observation } from "@civicsmith/kernel-provenance";
import { type Row, sql, type Transaction } from "@civicsmith/kernel-store";
import type {
  AlreadyHeld,
  Captured,
  DigestMismatch,
  FileStated,
  FilesUnavailable,
  HeldOpenly,
  LimitRefused,
  OverLimit,
  PartMalformed,
  PurposeUnknown,
  ReceivedLetter,
  UploadId,
  UploadIncomplete,
  UploadOpen,
  UploadUnknown,
} from "../contract.ts";
import { type Filing, fileArrival } from "./filing.ts";
import { keep, type Piece, UPLOAD_PART_BYTES, unname } from "./keep.ts";
import { LARGEST, shownByHead } from "./kinds.ts";
import { accept, must, refuse } from "./outcome.ts";
import { filedOutcome } from "./outcomes.ts";
import { seesProject, seesPurpose } from "./sight.ts";
import { type CaptureState, runIn } from "./state.ts";
import { NAMED_FILE, UPLOAD } from "./tables.ts";
import { judgeTaken, overCode, overOf } from "./take.ts";
import { isPast, json, jsonOrNull, said, saidOrNull, written } from "./values.ts";

/** How long an upload with nothing new is kept. */
const KEPT_MS = 7 * 86_400_000;

const holderOf = (upload: string): string => `upload:${upload}`;
/** The part of an upload a call has put and not counted yet. */
const putFor = (upload: string): string => `put:${upload}`;

type BeginCode =
  | "words_malformed"
  | "observation_malformed"
  | "capturer_as_source"
  | "letter_malformed"
  | PurposeUnknown
  | OverLimit
  | "hand_over_absent"
  | LimitRefused
  | FilesUnavailable;

/** Judges the letter a member puts on what was received or made in person. */
// canon:hdyjxk — A received capture's grade is the member's authored letter, bounded by the computed ceiling
// canon:x1cjnm — A member's letter, where a rule allows one, is bounded by a ceiling the record computes
export const isReceivedLetter = (letter: unknown): letter is ReceivedLetter => letter === "B" || letter === "C";

/** Judges the projects a file is to be limited to, as the record will when it is filed, so that nobody sends a file to
 *  be refused. */
// canon:72kdx3 — A member who receives material in confidence may limit the material itself to named projects, and may open it to the team later
export function limitsRefused(
  state: CaptureState,
  ctx: CallContext,
  limits: readonly Id<string>[] | null,
): Exclude<LimitRefused, "projects_unreadable" | "public_not_limited"> | null {
  if (limits === null) return null;
  const sound = (project: string) => project !== "" && project.trim() === project;
  if (limits.length === 0 || !limits.every(sound) || new Set(limits).size !== limits.length)
    return "restriction_malformed";
  if (limits.every((project) => seesProject(state, ctx, project))) return null;
  return ctx.sight.projects === "all" ? "restriction_not_project" : "restriction_unseen";
}

/** Whether every word a member wrote of a file is one. */
function wordsOf(stated: FileStated): boolean {
  const { arrival, name, mediaType } = stated;
  if (!saidOrNull(name) || !saidOrNull(mediaType)) return false;
  switch (arrival.came) {
    case "given":
      return (
        said(arrival.from) && (arrival.where === null || !("custody" in arrival.where) || said(arrival.where.custody))
      );
    case "in_person":
      return [arrival.deviceOrSetting, arrival.custody, arrival.attestation].every(said);
    default:
      return true;
  }
}

/** Whether a giver stated is the member who brings the file in. */
// canon:hpw9ba — The capturing member is never recorded as the source
export const isCapturer = (giver: string, ctx: CallContext): boolean =>
  giver.trim().replace(/^@/, "").trim().toLowerCase() === String(ctx.caller).trim().toLowerCase();

// canon:170x29 — An upload requires the member's statement of where the file came from
// canon:63h1kb — Before a file is added, each kind's largest file read whole is stated, and a file over it is refused, never half-read
export function beginUpload(state: CaptureState, ctx: CallContext, stated: FileStated): Outcome<UploadOpen, BeginCode> {
  const { arrival } = stated;
  if (!wordsOf(stated)) return refuse("words_malformed");
  if (!isReceivedLetter(stated.letter)) return refuse("letter_malformed");
  if (arrival.came === "in_person" && !isPast(arrival.madeAt, state.now())) return refuse("observation_malformed");
  if (arrival.came === "given") {
    if (isCapturer(arrival.from, ctx)) return refuse("capturer_as_source");
    const { where } = arrival;
    if (where !== null && "address" in where && !isStatedAddress(where.address)) return refuse("observation_malformed");
  }
  if (arrival.came === "own_browser" && arrival.copy != null && !isCopyStated(arrival.copy))
    return refuse("observation_malformed");
  if (!seesPurpose(state, ctx, stated.purpose)) return refuse("purpose_unknown");
  if (stated.bytes > LARGEST) return refuse("over_limit_archive");
  const posted = arrival.came === "own_browser" || (arrival.came === "given" && isPosted(arrival.where));
  if (stated.limitedTo !== null && posted) return refuse("public_not_limited");
  const limits = limitsRefused(state, ctx, stated.limitedTo);
  if (limits !== null) return refuse(limits);

  const upload = `upload-${state.drawn()}` as UploadId;
  const until = state.now() + KEPT_MS;
  const begun = state.commit(ctx.caller, (tx): Outcome<true, "hand_over_absent"> => {
    let handed: HandOver | null = null;
    if (arrival.came === "own_browser") {
      const taken = takeHandOver(
        state.given.fetching,
        tx,
        ctx,
        arrival.ticket,
        arrival.means,
        arrival.signedInAs,
        arrival.copy,
      );
      if (!taken.ok) return taken;
      handed = taken.value;
    }
    runIn(
      tx,
      sql`INSERT INTO ${UPLOAD} (upload, member, stated, hand_over, held, hash, began, until_ms) VALUES (${upload}, ${ctx.caller}, ${written({ ...stated, arrival: withoutTicket(arrival) })}, ${handed === null ? null : written(handed)}, 0, ${startSha256().snapshot()}, ${state.instant()}, ${until})`,
    );
    return accept(true);
  });
  return begun.ok ? accept(openOf(rowOf(state, ctx, upload) as Row)) : begun;
}

const withoutTicket = (arrival: FileStated["arrival"]): FileStated["arrival"] =>
  arrival.came === "own_browser" ? { ...arrival, ticket: "" } : arrival;

const isPosted = (where: Extract<FileStated["arrival"], { readonly came: "given" }>["where"]): boolean =>
  where !== null && "address" in where;

/** Whether an address a member states is one a document can be of: any web address without a sign-in in it. */
const isStatedAddress = (address: string): boolean => readPublicAddress(address).ok && address.length <= 8000;

const rowOf = (state: CaptureState, ctx: CallContext, upload: string): Row | null =>
  state.row(
    sql`SELECT * FROM ${UPLOAD} WHERE upload = ${upload} AND member = ${ctx.caller} AND until_ms > ${state.now()}`,
  );

function openOf(row: Row): UploadOpen {
  const { name, bytes } = json<FileStated>(row.stated);
  return {
    upload: String(row.upload) as UploadId,
    name,
    bytes,
    partsHeld: Number(row.held),
    until: instantAt(Number(row.until_ms), "millisecond"),
  };
}

export const openUploads = (state: CaptureState, ctx: CallContext): readonly UploadOpen[] =>
  state
    .rows(
      sql`SELECT * FROM ${UPLOAD} WHERE member = ${ctx.caller} AND until_ms > ${state.now()} ORDER BY began, upload`,
    )
    .map(openOf);

/** How many parts a file of a size comes in. */
const partsIn = (bytes: number): number => Math.ceil(bytes / UPLOAD_PART_BYTES);

// canon:57kkxv — An upload is one capture under the digest of the whole file
export async function putPart(
  state: CaptureState,
  ctx: CallContext,
  upload: string,
  index: number,
  bytes: Uint8Array,
): Promise<Outcome<UploadOpen, UploadUnknown | PartMalformed | OverLimit | FilesUnavailable>> {
  const row = rowOf(state, ctx, upload);
  if (row === null) return refuse("upload_unknown");
  const stated = json<FileStated>(row.stated);
  const held = Number(row.held);
  const last = index === partsIn(stated.bytes) - 1;
  const size = last ? stated.bytes - index * UPLOAD_PART_BYTES : UPLOAD_PART_BYTES;
  if (index < 0 || index >= partsIn(stated.bytes) || bytes.length !== size) return refuse("part_malformed");
  if (index === held - 1) {
    const kept = piecesOf(state, upload).at(-1);
    return kept?.capture === sha256(bytes) ? accept(openOf(row)) : refuse("part_malformed");
  }
  if (index !== held) return refuse("part_malformed");
  if (index === 0) {
    const kind = await shownByHead(bytes, stated.bytes, stated.mediaType);
    const over = kind === null ? null : overOf(kind, stated.bytes);
    if (over !== null) {
      state.write(ctx.caller, (tx) => drop(tx, upload));
      return refuse(overCode(over));
    }
  }
  const capture = await keep(state, bytes, putFor(upload));
  if (capture === "files_unavailable") return refuse(capture);
  const hash = startSha256(String(row.hash) as Sha256Snapshot).update(bytes);
  const put = state.write(ctx.caller, (tx) => {
    // Another call may have put the same part while this one waited; only the first of them counts it.
    const next = runIn(
      tx,
      sql`UPDATE ${UPLOAD} SET held = ${held + 1}, hash = ${hash.snapshot()}, until_ms = ${state.now() + KEPT_MS} WHERE upload = ${upload} AND held = ${held} RETURNING *`,
    )[0];
    if (next === undefined) return null;
    runIn(
      tx,
      sql`INSERT INTO ${NAMED_FILE} (holder, place, capture, bytes) VALUES (${holderOf(upload)}, ${index}, ${capture}, ${bytes.length})`,
    );
    unname(tx, putFor(upload));
    return next;
  });
  if (put !== null) return accept(openOf(put));
  const now = rowOf(state, ctx, upload);
  if (now === null) return refuse("upload_unknown");
  return piecesOf(state, upload)[index]?.capture === capture ? accept(openOf(now)) : refuse("part_malformed");
}

const piecesOf = (state: CaptureState, upload: string): readonly Piece[] =>
  state
    .rows(sql`SELECT capture, bytes FROM ${NAMED_FILE} WHERE holder = ${holderOf(upload)} ORDER BY place`)
    .map((row) => ({ capture: String(row.capture) as Sha256Hex, bytes: Number(row.bytes) }));

/** Drops an upload with its parts. */
export function drop(tx: Transaction, upload: string): void {
  unname(tx, holderOf(upload));
  unname(tx, putFor(upload));
  runIn(tx, sql`DELETE FROM ${UPLOAD} WHERE upload = ${upload}`);
}

export function abandonUpload(
  state: CaptureState,
  ctx: CallContext,
  upload: string,
): Outcome<{ readonly dropped: true }, UploadUnknown> {
  if (rowOf(state, ctx, upload) === null) return refuse("upload_unknown");
  state.write(ctx.caller, (tx) => drop(tx, upload));
  return accept({ dropped: true });
}

/** An upload whose parts have all come and are the file it states. */
export type WholeUpload = {
  readonly upload: string;
  readonly stated: FileStated;
  readonly handOver: HandOver | null;
  readonly file: { readonly capture: Sha256Hex; readonly bytes: number; readonly parts: readonly Piece[] };
};

/** Finds a member's own upload with every part come, held to the digest it was stated under; one that is not that
 *  digest's bytes is dropped. */
export async function wholeUpload(
  state: CaptureState,
  ctx: CallContext,
  upload: string,
): Promise<Outcome<WholeUpload, UploadUnknown | UploadIncomplete | DigestMismatch | FilesUnavailable>> {
  const row = rowOf(state, ctx, upload);
  if (row === null) return refuse("upload_unknown");
  const stated = json<FileStated>(row.stated);
  if (Number(row.held) < partsIn(stated.bytes)) return refuse("upload_incomplete");
  const digest = startSha256(String(row.hash) as Sha256Snapshot).digest();
  if (digest !== must(parseSha256(stated.sha256), "a stated digest")) {
    state.write(ctx.caller, (tx) => drop(tx, upload));
    return refuse("digest_mismatch");
  }
  const parts = piecesOf(state, upload);
  // An empty file came in no part.
  if (parts.length === 0 && (await keep(state, new Uint8Array(0), putFor(upload))) === "files_unavailable")
    return refuse("files_unavailable");
  return accept({
    upload,
    stated,
    handOver: jsonOrNull<HandOver>(row.hand_over),
    file: { capture: digest, bytes: stated.bytes, parts: parts.length > 1 ? parts : [] },
  });
}

/** What of a file a member brings its filing needs, whichever way it came. */
// canon:tkead5 — Every submission carries the bytes as obtained and, per document, its provenance
function filingOf(ctx: CallContext, { stated, handOver, file }: WholeUpload, taken: Filing["taken"]): Filing {
  const { arrival } = stated;
  const common = {
    taken: { ...taken, ...file },
    name: stated.name === null ? null : { text: stated.name, fromAddress: false },
    mediaType: stated.mediaType,
    note: null,
    parent: null,
    place: null,
    unprotected: false,
    member: ctx.caller,
    evidence: stated.evidence,
    weighing: { ...stated.weighing, by: ctx.caller },
    purpose: stated.purpose,
    asker: ctx.caller,
    limitedTo: stated.limitedTo,
    archiveSave: "declined",
    fetched: false,
    transport: null,
    validators: null,
    rendered: null,
    redacted: null,
  } as const;
  // canon:w3w457 — What a member's own browser brings in never earns the grade of the system's own capture
  const letter = { letter: stated.letter, by: ctx.caller, rests: "member" } as const;
  if (arrival.came === "own_browser") {
    const { address, began, means, signedInAs, ...told } = handOver as HandOver;
    // An upload begun before these two were kept states neither.
    const { unprotected = /^http:/i.test(address), copy = null } = told as Partial<HandOver>;
    return {
      ...common,
      // Anyone on the way could have changed it unseen, so it counts for no more than an archive's copy.
      // canon:f79d4s — Fetches are of public hosts, over https wherever the site offers it
      letter: unprotected ? { ...letter, letter: "C" } : letter,
      unprotected,
      address,
      served: { by: "stated", at: null },
      route: "own_browser",
      came: "own_browser",
      signedIn: signedInAs !== null,
      observed: () => ({
        route: "own_browser",
        locator: { locator: "address", address },
        source: { source: "own_browser", began, means, signedInAs, unprotected, copy },
      }),
    };
  }
  if (arrival.came === "in_person") {
    const { madeAt, deviceOrSetting, custody, attestation } = arrival;
    return {
      ...common,
      letter: { ...letter, rests: "in_person" },
      address: null,
      served: { by: "no_address", at: null },
      route: "in_person",
      came: "in_person",
      signedIn: null,
      observed: () => ({
        route: "in_person",
        locator: { locator: "in_hand", custody },
        madeAt: madeAt as Instant,
        deviceOrSetting,
        attestation,
      }),
    };
  }
  const { from, where } = arrival;
  const address = where !== null && "address" in where ? where.address : null;
  // canon:sp88mx — A document obtained in hand carries the issuing body's authority, and a member's cross-check against a posted copy corroborates it
  const locator: Extract<Observation, { readonly route: "upload" }>["locator"] =
    address !== null
      ? { locator: "address", address }
      : { locator: "in_hand", custody: where !== null && "custody" in where ? where.custody : from };
  return {
    ...common,
    letter,
    address,
    served: { by: address === null ? "no_address" : "stated", at: null },
    route: "upload",
    came: "given",
    signedIn: null,
    observed: () => ({ route: "upload", locator, source: { source: "stated", giver: from } }),
  };
}

type FinishCode =
  | UploadUnknown
  | UploadIncomplete
  | DigestMismatch
  | OverLimit
  | PurposeUnknown
  | LimitRefused
  | HeldOpenly
  | FilesUnavailable;

/** Files an upload whose parts have all come. What was stated of it is judged again, as the record stands now. */
// canon:57kkxv — An upload is one capture under the digest of the whole file
export async function finishUpload(
  state: CaptureState,
  ctx: CallContext,
  upload: string,
): Promise<Outcome<Captured | AlreadyHeld, FinishCode, { readonly items?: readonly Id<string>[] }>> {
  const whole = await wholeUpload(state, ctx, upload);
  if (!whole.ok) return whole;
  const { stated, handOver, file } = whole.value;
  if (!seesPurpose(state, ctx, stated.purpose)) return refuse("purpose_unknown");
  const limits = limitsRefused(state, ctx, stated.limitedTo);
  if (limits !== null) return refuse(limits);
  const address = handOver?.address ?? statedAddress(stated);
  const taken = await judgeTaken(state, file, null, { mediaType: stated.mediaType, address });
  if (taken === "files_unavailable") return refuse(taken);
  if ("over" in taken) {
    state.write(ctx.caller, (tx) => drop(tx, upload));
    return refuse(overCode(taken));
  }
  const filed = state.commit(ctx.caller, (tx) => {
    const [open] = runIn(tx, sql`SELECT upload FROM ${UPLOAD} WHERE upload = ${upload}`);
    if (open === undefined) return refuse("upload_unknown");
    const done = fileArrival(state, tx, ctx, filingOf(ctx, whole.value, taken.took));
    if (!done.ok) return done;
    drop(tx, upload);
    return done;
  });
  if (!filed.ok) {
    if (
      filed.code === "observation_malformed" ||
      filed.code === "capturer_as_source" ||
      filed.code === "assistant_capture"
    )
      throw new TypeError(`capture: what was judged as an upload began was refused as it ended (${filed.code})`);
    return filed as Outcome<never, FinishCode, { readonly items?: readonly Id<string>[] }>;
  }
  await armAttestations(state.given.fetching);
  return accept(filedOutcome(state, ctx, filed.value.document, filed.value.held));
}

const statedAddress = ({ arrival }: FileStated): string | null =>
  arrival.came === "given" && arrival.where !== null && "address" in arrival.where ? arrival.where.address : null;
