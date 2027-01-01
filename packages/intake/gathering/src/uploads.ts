// A file a member brings, from its first part to its filing. Its states are the head's of `state.ts`. Whatever waits is
// judged again after it: another call of the same member may have filed or dropped the upload meanwhile.
import { armCapture, CAPTURE_LIMITS, type DocumentFiling, fileCitation, judgeFiling } from "@civicsmith/intake-capture";
import { type FileBegun, keptFiles, letFilesGo, nameFile } from "@civicsmith/intake-captured-files";
import { instantAt, type Sha256Hex } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import { type Row, sql, type Transaction } from "@civicsmith/kernel-store";
import type * as C from "../contract.ts";
import { addressOf } from "./address.ts";
import { filingOf } from "./arrivals.ts";
import { type AnswerOf, type ArgsOf, UPLOAD_PART_BYTES } from "./declare.ts";
import { fileKept } from "./filing.ts";
import { handOn, type Reason, reasonBy } from "./later.ts";
import { LARGEST } from "./nothing.ts";
import { actRefused, runIn, State, sessionRefused } from "./state.ts";
import { UPLOAD } from "./tables.ts";
import { accept, only, reasonOf, refuse } from "./values.ts";

const DAY = 24 * 60 * 60_000;
/** An upload with nothing new for so long is dropped. */
export const UPLOAD_KEPT = 7 * DAY;

type Upload = {
  readonly upload: C.UploadId;
  readonly begun: FileBegun;
  readonly bytes: number;
  readonly filing: DocumentFiling;
  readonly capture: Sha256Hex | null;
  readonly touched: string;
  readonly reason: Reason | null;
  readonly stated: Sha256Hex | null;
};
const uploadFrom = (row: Row): Upload =>
  ({
    upload: row.upload,
    begun: row.begun,
    bytes: Number(row.bytes),
    filing: JSON.parse(String(row.filing)),
    capture: row.state === "whole" ? row.capture : null,
    touched: row.touched,
    stated: row.stated,
    reason: row.reason === null ? null : { words: row.reason, by: row.member, at: row.reason_at },
  }) as Upload;
/** An upload of the caller's own, the only way to one: another's is not there for them. */
function own(state: State, ctx: CallContext, upload: string): Upload | null {
  const [row] = state.rows(sql`SELECT * FROM ${UPLOAD} WHERE upload = ${upload} AND member = ${ctx.caller}`);
  return row === undefined ? null : uploadFrom(row);
}
const work = (upload: string): string => `upload:${upload}`;
const partsOf = (bytes: number): number => Math.ceil(bytes / UPLOAD_PART_BYTES);

/** Ends an upload, whatever became of it, letting its file go here. */
function end(state: State, tx: Transaction, upload: string): void {
  runIn(tx, sql`DELETE FROM ${UPLOAD} WHERE upload = ${upload}`);
  letFilesGo(state.given.fileHold, tx, { work: work(upload) }, null);
}
/** An upload as its member sees it; `null` for one of which nothing is held any more. */
function shown(state: State, one: Upload): C.UploadOpen | null {
  const held = one.capture === null ? keptFiles(state.given.fileHold).held(one.begun) : { parts: partsOf(one.bytes) };
  if (held === null) return null;
  return {
    upload: one.upload,
    name: one.filing.name,
    bytes: one.bytes,
    sha256: one.stated,
    partsHeld: held.parts,
    until: instantAt(Date.parse(one.touched) + UPLOAD_KEPT, "millisecond"),
  };
}

// ---- the acts ----

// canon:tyq3dm — Only a signed-in member uploads
export async function beginRun(
  state: State,
  ctx: CallContext,
  stated: C.FileStated,
): Promise<AnswerOf<typeof C.beginUpload>> {
  const refused = actRefused(state, ctx);
  if (refused !== null) return refuse(refused);
  // canon:63h1kb — Before a file is added, each kind's largest file read whole is stated, and a file over it is refused, never half-read
  if (stated.bytes > CAPTURE_LIMITS[LARGEST]) return refuse(`over_limit_${LARGEST}` as const);
  const why = reasonOf(stated.reason);
  if (!why.ok) return why;
  const reason = reasonBy(state, why.value, ctx.caller);
  const files = keptFiles(state.given.fileHold);
  const begun = await files.begin(stated.sha256 as Sha256Hex, stated.bytes);
  const upload = state.drawn(16) as C.UploadId;
  const made = state.transact(ctx, (tx) => {
    const now = actRefused(state, ctx);
    if (now !== null) return refuse(now);
    const filing = filingOf(state, tx, ctx, stated);
    if (!filing.ok) return filing;
    const judged = judgeFiling(state.given.captureHold, ctx, filing.value);
    if (!judged.ok) return only(judged, FILING_CODES, "what a member states of a file");
    const { bytes } = stated;
    runIn(
      tx,
      sql`INSERT INTO ${UPLOAD} (upload, member, begun, bytes, filing, state, touched, reason, reason_at, stated) VALUES (${upload}, ${ctx.caller}, ${begun}, ${bytes}, ${JSON.stringify(filing.value)}, 'open', ${state.instant()}, ${reason?.words ?? null}, ${reason?.at ?? null}, ${stated.sha256})`,
    );
    return accept(true);
  });
  if (!made.ok) {
    await files.drop(begun);
    return made;
  }
  return accept({
    upload,
    name: stated.name,
    bytes: stated.bytes,
    sha256: stated.sha256 as Sha256Hex,
    partsHeld: 0,
    until: state.from(UPLOAD_KEPT),
  });
}
/** What a filing that a member states in their own call can be refused for before its file is there. */
export const FILING_CODES = [
  "words_malformed",
  "observation_malformed",
  "capturer_as_source",
  "letter_malformed",
  "purpose_unknown",
  "public_not_limited",
  "restriction_malformed",
  "restriction_unseen",
  "restriction_not_project",
  "projects_unreadable",
] as const;

export async function partRun(
  state: State,
  ctx: CallContext,
  { upload, index, bytes }: { readonly upload: string; readonly index: number; readonly bytes: Uint8Array },
): Promise<AnswerOf<typeof C.putUploadPart>> {
  const refused = sessionRefused(ctx);
  if (refused !== null) return refuse(refused);
  const one = own(state, ctx, upload);
  if (one === null) return refuse("upload_unknown");
  const last = partsOf(one.bytes) - 1;
  const size = index === last ? one.bytes - last * UPLOAD_PART_BYTES : UPLOAD_PART_BYTES;
  if (index > last || bytes.length !== size) return refuse("part_malformed");
  const files = keptFiles(state.given.fileHold);
  const before = one.capture === null ? files.held(one.begun) : null;
  if (before === null) {
    // Its parts are one file already, where the last of them changes nothing; or they are held no more.
    const made = one.capture === null ? await whole(state, ctx, upload) : accept(null);
    if (!made.ok) return refuse(made.code === "files_unavailable" ? made.code : "upload_unknown");
    if (index !== last) return refuse("part_malformed");
    const ready = own(state, ctx, upload);
    const open = ready === null ? null : shown(state, ready);
    return open === null ? refuse("upload_unknown") : accept(open);
  }
  const put = await files.part(one.begun, index, bytes);
  if (put.ok && put.value !== null) {
    // The part last kept, given again, is nothing new.
    if (put.value.parts > before.parts)
      state.transact(ctx, (tx) => {
        runIn(tx, sql`UPDATE ${UPLOAD} SET touched = ${state.instant()} WHERE upload = ${upload}`);
        return accept(true);
      });
  } else if (put.ok ? files.held(one.begun) === null : put.code !== "files_unavailable") {
    // The file was refused with this part, or had been dropped before: nothing of the upload is held any more.
    state.transact(ctx, (tx) => accept(end(state, tx, upload)));
    if (put.ok) return refuse("upload_unknown");
  }
  if (!put.ok) return put;
  if (put.value === null) return refuse("part_malformed");
  const now = own(state, ctx, upload);
  const open = now === null ? null : shown(state, now);
  return open === null ? refuse("upload_unknown") : accept(open);
}

/** The whole of an upload whose parts have all come, kept and named by it; or why there is none. One whose bytes are not
 *  those stated, are over a limit or are held no more is ended. */
// canon:57kkxv — An upload is one capture under the digest of the whole file
async function whole(state: State, ctx: CallContext, upload: string) {
  const files = keptFiles(state.given.fileHold);
  const one = own(state, ctx, upload);
  if (one === null) return refuse("upload_unknown");
  const known = one.capture === null ? null : files.known(one.capture);
  if (known !== null) return accept({ one, file: known });
  const held = one.capture === null ? files.held(one.begun) : null;
  if (held !== null && held.bytes !== one.bytes) return refuse("upload_incomplete");
  // One of which nothing is held is asked for all the same: it answers for a file finished just before a call ended.
  const made = await files.finish(one.begun);
  if (!made.ok) {
    const { code } = made;
    if (code === "files_unavailable") return refuse(code);
    state.transact(ctx, (tx) => accept(end(state, tx, upload)));
    await armCapture(state.given.capturing);
    return refuse(code === "file_absent" ? "upload_unknown" : code);
  }
  const file = made.value;
  // Only a file begun without its digest takes more than one call.
  if (file === null) throw new TypeError("gathering: an upload's file was not made whole in one call");
  const named = state.transact(ctx, (tx) => {
    if (own(state, ctx, upload) === null) return refuse("upload_unknown");
    nameFile(state.given.fileHold, tx, file.capture, { as: "work", work: work(upload) });
    runIn(tx, sql`UPDATE ${UPLOAD} SET state = 'whole', capture = ${file.capture} WHERE upload = ${upload}`);
    return accept({ one, file });
  });
  return named;
}

// canon:d69vjg — Bytes the record already holds produce no new document; the upload is a second sighting
// canon:ep3cxn — Registering held bytes under a second document is refused by name
export async function finishRun(
  state: State,
  ctx: CallContext,
  { upload }: { readonly upload: string },
): Promise<AnswerOf<typeof C.finishUpload>> {
  const refused = actRefused(state, ctx);
  if (refused !== null) return refuse(refused);
  const made = await whole(state, ctx, upload);
  if (!made.ok) return made;
  const { one, file } = made.value;
  const { locator } = one.filing.observed as { readonly locator: { readonly address?: string } };
  const told = { base: locator.address ?? null, charset: null, request: null, rendered: null };
  const filed = await fileKept(
    state,
    ctx,
    file,
    told,
    one.filing,
    () => {
      const now = actRefused(state, ctx);
      if (now !== null) return refuse(now);
      return own(state, ctx, upload) === null ? refuse("upload_unknown") : accept(true);
    },
    (tx, { document }) => {
      handOn(state, tx, document, one.reason);
      end(state, tx, upload);
    },
  );
  // The rest was judged as the upload began, and nothing that happens since can change it.
  return filed.ok ? filed : only(filed, FINISH_CODES, "an upload's filing");
}
const FINISH_CODES = [
  "not_a_session",
  "capability_missing",
  "upload_unknown",
  "purpose_unknown",
  "public_not_limited",
  "restriction_malformed",
  "restriction_unseen",
  "restriction_not_project",
  "projects_unreadable",
  "held_openly",
  "letter_as_sent",
  "files_unavailable",
] as const;

export async function openRun(state: State, ctx: CallContext): Promise<AnswerOf<typeof C.openUploads>> {
  const refused = sessionRefused(ctx);
  if (refused !== null) return refuse(refused);
  const rows = state.rows(sql`SELECT * FROM ${UPLOAD} WHERE member = ${ctx.caller} ORDER BY touched DESC, upload`);
  return accept(rows.flatMap((row) => shown(state, uploadFrom(row)) ?? []));
}

/** Drops an upload and what has come of it, as it stands at the instant it is dropped: while `isDue` of that. */
async function drop(
  state: State,
  ctx: CallContext | null,
  { upload }: Pick<Upload, "upload">,
  isDue: (one: Upload) => boolean = () => true,
): Promise<void> {
  const dropped = state.transact(ctx, (tx) => {
    const [row] = runIn(tx, sql`SELECT * FROM ${UPLOAD} WHERE upload = ${upload}`);
    const one = row === undefined ? null : uploadFrom(row);
    if (one === null || !isDue(one)) return refuse("standing");
    end(state, tx, upload);
    return accept(one);
  });
  if (!dropped.ok) return;
  const one = dropped.value;
  if (one.capture === null) await keptFiles(state.given.fileHold).drop(one.begun);
  await armCapture(state.given.capturing);
}
export async function abandonRun(
  state: State,
  ctx: CallContext,
  { upload }: { readonly upload: string },
): Promise<AnswerOf<typeof C.abandonUpload>> {
  const refused = sessionRefused(ctx);
  if (refused !== null) return refuse(refused);
  const one = own(state, ctx, upload);
  if (one === null) return refuse("upload_unknown");
  await drop(state, ctx, one);
  return accept({ dropped: true });
}

/** The uploads nothing came of for seven days: when the first is due, and dropping those that are. */
export const staleUploads = {
  wake: (state: State): number | null => {
    const [first] = state.rows(sql`SELECT min(touched) AS touched FROM ${UPLOAD}`);
    return first?.touched == null ? null : Date.parse(String(first.touched)) + UPLOAD_KEPT;
  },
  run: async (state: State): Promise<boolean> => {
    const over = state.from(-UPLOAD_KEPT);
    const stale = state
      .rows(sql`SELECT * FROM ${UPLOAD} WHERE touched <= ${over} ORDER BY touched LIMIT 20`)
      .map(uploadFrom);
    // A part of one may have come while another was dropped.
    for (const one of stale) await drop(state, null, one, ({ touched }) => touched <= over);
    return stale.length > 0;
  },
};

// ---- for `intake/withholding` ----

export const uploadReady: typeof C.uploadReady = async (handle, ctx, upload) => {
  const made = await whole(State.of(handle), ctx, upload);
  return made.ok ? accept(made.value.file) : made;
};
export const spendUpload: typeof C.spendUpload = (handle, open, ctx, upload) => {
  const state = State.of(handle);
  const one = own(state, ctx, upload);
  if (one === null) return refuse("upload_unknown");
  end(state, state.join(open), upload);
  return accept(true);
};

// ---- a source that can't be captured ----

// canon:xvfx4f — Grade C is a capture through a web archive, or a citation with no archived bytes
export async function uncapturedRun(
  state: State,
  ctx: CallContext,
  { source, why, weighing, purpose }: ArgsOf<typeof C.recordUncaptured>,
): Promise<AnswerOf<typeof C.recordUncaptured>> {
  const refused = actRefused(state, ctx);
  if (refused !== null) return refuse(refused);
  let cited = source;
  if ("address" in source) {
    const address = addressOf(source.address);
    if (!address.ok) return address;
    cited = { address: address.value };
  }
  const { captureHold, capturing } = state.given;
  const filed = state.transact(ctx, (tx) => fileCitation(captureHold, tx, ctx, cited, why, weighing, purpose));
  if (filed.ok) await armCapture(capturing);
  return filed;
}
