// Redaction: places flagged, a copy made without them, and its approval, by which the copy becomes a document of its own.
// The original stays as it is.
import type { LeftOut } from "@civicsmith/found-redaction";
import { armAttestations } from "@civicsmith/intake-attestations";
import { type Id, type Instant, type JsonValue, type Outcome, type Sha256Hex } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import { type Actor, type Row, sql, type Transaction } from "@civicsmith/kernel-store";
import type {
  CopyNotInUse,
  CopyRefused,
  CopyTold,
  CopyUnchanged,
  DigestMismatch,
  DocumentUnknown,
  FilesUnavailable,
  HeldOpenly,
  InformationId,
  NothingCaptured,
  NotTheReceiver,
  Redaction,
  RedactionApproved,
  RedactionId,
  RedactionUnknown,
  RedactorCode,
  Removal,
  ShownElsewhere,
  UploadIncomplete,
  UploadUnknown,
} from "../contract.ts";
import { type Filing, fileArrival, weigh } from "./filing.ts";
import { strongest } from "./grade.ts";
import { fileHeldFrom, weighingOf } from "./held.ts";
import { fileFor, hold, keep, loosen, type Piece, readHeld, unname } from "./keep.ts";
import { shownBy } from "./kinds.ts";
import { mayOpen } from "./limited.ts";
import { accept, refuse } from "./outcome.ts";
import { documentRow, limitedTo, sees } from "./sight.ts";
import { type CaptureState, idOf, nextTurn, runIn } from "./state.ts";
import { CANDIDATE, COPY_REFUSED, HELD_FILE, REDACTION } from "./tables.ts";
import { drop, wholeUpload } from "./uploads.ts";
import { json, jsonOrNull, textOrNull, written } from "./values.ts";

/** Who approved a copy, when and why, and the document it became. The reason is kept in the team's record and exported
 *  with it, as those of the other acts on a document are. */
type Approved = {
  readonly by: Actor;
  readonly at: Instant;
  readonly document: InformationId;
  readonly reason: string;
};

// canon:jxjkb9 — A machine may flag candidates for redaction; carrying it out and approving it are a member's acts
export function flag(state: CaptureState, ctx: CallContext, document: string, removals: readonly Removal[]): number {
  state.write(ctx.caller, (tx) => {
    for (const removal of removals)
      runIn(
        tx,
        sql`INSERT INTO ${CANDIDATE} (document, turn, removal, by_assistant, by_actor, at) VALUES (${document}, ${nextTurn(tx, CANDIDATE, document)}, ${written(removal)}, ${ctx.class === "assistant" ? 1 : 0}, ${ctx.caller}, ${state.instant()})`,
      );
  });
  return removals.length;
}

/** Ends the candidates given, or those a redaction took up, as looked at by a member. */
export function endCandidates(
  state: CaptureState,
  ctx: CallContext,
  document: string,
  turns: readonly number[],
): number {
  return state.write(
    ctx.caller,
    (tx) =>
      turns.filter(
        (turn) =>
          runIn(
            tx,
            sql`UPDATE ${CANDIDATE} SET ended = 1 WHERE document = ${document} AND turn = ${turn} AND ended = 0 RETURNING turn`,
          ).length > 0,
      ).length,
  );
}

const redactionRow = (state: CaptureState, redaction: string): Row | null =>
  state.row(sql`SELECT * FROM ${REDACTION} WHERE redaction = ${redaction}`);

/** A redaction as the call may be told it. */
export function redactionTold(state: CaptureState, ctx: CallContext, row: Row): Redaction {
  const document = String(row.document);
  const copy = String(row.copy) as Sha256Hex;
  const approved = jsonOrNull<Approved>(row.approved);
  const isDocument = approved !== null;
  return {
    redaction: String(row.redaction) as RedactionId,
    document: idOf<"INFO">(document),
    removals: json<Removal[]>(row.removals),
    made: String(row.made) as Redaction["made"],
    told: jsonOrNull<CopyTold>(row.told),
    copy,
    bytes: Number(row.bytes),
    heldFrom: fileHeldFrom(state, isDocument ? approved.document : document, copy),
    by: String(row.by_member) as Actor,
    at: String(row.at) as Instant,
    approved: approved === null ? null : { by: approved.by, at: approved.at, document: approved.document },
  };
}

type Redactions = {
  readonly candidates: readonly (Removal & { readonly candidate: number; readonly byAssistant: boolean })[];
  readonly redactions: readonly Redaction[];
  readonly refused: CopyRefused | null;
};

export function redactionsOf(state: CaptureState, ctx: CallContext, document: string): Redactions {
  return {
    candidates: state
      .rows(sql`SELECT * FROM ${CANDIDATE} WHERE document = ${document} AND ended = 0 ORDER BY turn`)
      .map((row) => ({
        ...json<Removal>(row.removal),
        candidate: Number(row.turn),
        byAssistant: Number(row.by_assistant) === 1,
      })),
    redactions: state
      .rows(sql`SELECT * FROM ${REDACTION} WHERE document = ${document} ORDER BY turn DESC`)
      .map((row) => redactionTold(state, ctx, row)),
    refused: jsonOrNull<CopyRefused>(
      state.row(sql`SELECT refused FROM ${COPY_REFUSED} WHERE document = ${document} AND member = ${ctx.caller}`)
        ?.refused ?? null,
    ),
  };
}

type Copied = {
  readonly file: { readonly capture: Sha256Hex; readonly bytes: number; readonly parts: readonly Piece[] };
  readonly mediaType: string | null;
  readonly told: CopyTold | null;
  readonly upload: string | null;
  /** What the copy's file is kept for until the redaction names it. */
  readonly holder: string | null;
};

type CopyCode =
  | DocumentUnknown
  | NothingCaptured
  | RedactorCode
  | UploadUnknown
  | UploadIncomplete
  | DigestMismatch
  | CopyUnchanged
  | FilesUnavailable;

/** Carries a redaction out: the copy is made, waits under the original's sight, and is judged for safety as any file
 *  is. Nothing happens to the original. */
// canon:ebkgzt — Redaction produces a derived document that removes data, logged by class and reason
// canon:3m9ae9 — A passage to be removed that still stands elsewhere in the document stops the copy, unless the member lets it stand
export async function redact(
  state: CaptureState,
  ctx: CallContext,
  document: string,
  removals: readonly Removal[],
  how:
    | { readonly made: "here"; readonly shownElsewhere: ShownElsewhere }
    | { readonly made: "by_member"; readonly upload: string },
): Promise<Outcome<Redaction, CopyCode>> {
  const row = documentRow(state, document);
  const capture = textOrNull<Sha256Hex>(row?.capture);
  if (row === null || capture === null) return refuse("nothing_captured");
  const made =
    how.made === "here"
      ? await copyHere(state, ctx, row, capture, removals, how.shownElsewhere)
      : await copyGiven(state, ctx, how.upload);
  if (!made.ok) return made;
  const { file, mediaType, told, upload, holder } = made.value;
  if (file.capture === capture) {
    if (holder !== null) state.write(null, (tx) => unname(tx, holder));
    return refuse("copy_unchanged");
  }
  const redaction = `redaction-${state.drawn()}`;
  const at = state.instant();
  const kept = state.commit(ctx.caller, (tx) => {
    // The original may have been removed, or limited, while the copy was made.
    if (documentRow(state, document) === null) return refuse("nothing_captured");
    if (!sees(state, ctx, document)) return refuse("document_unknown");
    hold(state, tx, file.capture, file.bytes, file.parts);
    runIn(
      tx,
      sql`INSERT INTO ${REDACTION} (redaction, document, turn, removals, made, told, copy, bytes, media_type, by_member, at) VALUES (${redaction}, ${document}, ${nextTurn(tx, REDACTION, document)}, ${written(removals)}, ${how.made}, ${told === null ? null : written(told)}, ${file.capture}, ${file.bytes}, ${mediaType}, ${ctx.caller}, ${at})`,
    );
    fileFor(tx, {
      document,
      holds: "waiting_copy",
      capture: file.capture,
      bytes: file.bytes,
      name: null,
      mediaType,
      fetched: false,
      at,
    });
    if (upload !== null) drop(tx, upload);
    if (holder !== null) unname(tx, holder);
    runIn(tx, sql`DELETE FROM ${COPY_REFUSED} WHERE document = ${document} AND member = ${ctx.caller}`);
    // A place flagged that this copy takes out is taken up by it.
    for (const flagged of runIn(
      tx,
      sql`SELECT turn, removal FROM ${CANDIDATE} WHERE document = ${document} AND ended = 0`,
    )) {
      const place = JSON.stringify(json<Removal>(flagged.removal).place);
      if (removals.some((removal) => JSON.stringify(removal.place) === place))
        runIn(
          tx,
          sql`UPDATE ${CANDIDATE} SET ended = 1 WHERE document = ${document} AND turn = ${Number(flagged.turn)}`,
        );
    }
    return accept(true);
  });
  if (!kept.ok) return kept;
  return accept(redactionTold(state, ctx, redactionRow(state, redaction) as Row));
}

/** Has the redactor make the copy; why it could not is kept for the member who asked. */
async function copyHere(
  state: CaptureState,
  ctx: CallContext,
  row: Row,
  capture: Sha256Hex,
  removals: readonly Removal[],
  shownElsewhere: ShownElsewhere,
): Promise<Outcome<Copied, RedactorCode | FilesUnavailable>> {
  const document = String(row.document);
  const { redactor } = state.given;
  const refusedAs = (refused: Omit<CopyRefused, "at">): Outcome<never, RedactorCode> => {
    state.write(ctx.caller, (tx) =>
      runIn(
        tx,
        sql`INSERT INTO ${COPY_REFUSED} (document, member, refused) VALUES (${document}, ${ctx.caller}, ${written({ at: state.instant(), ...refused })}) ON CONFLICT (document, member) DO UPDATE SET refused = excluded.refused`,
      ),
    );
    return refuse(refused.why);
  };
  if (redactor === null) return refusedAs({ why: "kind_not_redacted", detail: "format", place: null, shownAt: [] });
  const answer = await redactor(
    { sha256: capture, mediaType: textOrNull(row.media_type), bytes: Number(row.bytes) },
    (offset, length) => readHeld(state, capture, offset, length),
    removals,
    shownElsewhere,
  );
  if (!answer.ok) {
    const { code: why, detail, place, shownAt } = answer;
    return refusedAs({ why, detail, place, shownAt });
  }
  const { bytes, mediaType, leftOut, unsought, stillShown, unread } = answer.value;
  const holder = `copy:${state.drawn()}`;
  const held = await keep(state, bytes, holder);
  if (held === "files_unavailable") return refuse(held);
  return accept({
    file: { capture: held, bytes: bytes.length, parts: [] },
    mediaType,
    told: { leftOut, unsought, stillShown, unread },
    upload: null,
    holder,
  });
}

async function copyGiven(
  state: CaptureState,
  ctx: CallContext,
  upload: string,
): Promise<Outcome<Copied, UploadUnknown | UploadIncomplete | DigestMismatch | FilesUnavailable>> {
  const whole = await wholeUpload(state, ctx, upload);
  if (!whole.ok) return whole;
  const { file, stated } = whole.value;
  return accept({ file, mediaType: stated.mediaType, told: null, upload, holder: null });
}

type ApproveCode = RedactionUnknown | RedactionApproved | CopyNotInUse | NotTheReceiver | HeldOpenly | FilesUnavailable;

type Approving = {
  readonly redaction: string;
  readonly copyTo: "team" | "as_original";
  readonly reason: string;
};

/** The redaction, where the call may approve it as things stand. */
// canon:72kdx3 — A member who receives material in confidence may limit the material itself to named projects, and may open it to the team later
function approvable(
  state: CaptureState,
  ctx: CallContext,
  { redaction, copyTo }: Approving,
): Outcome<Row, RedactionUnknown | RedactionApproved | CopyNotInUse | NotTheReceiver> {
  const row = redactionRow(state, redaction);
  if (row === null || !sees(state, ctx, String(row.document))) return refuse("redaction_unknown");
  if (row.approved !== null) return refuse("redaction_approved");
  const document = String(row.document);
  if (fileHeldFrom(state, document, String(row.copy) as Sha256Hex) !== null) return refuse("copy_not_in_use");
  if (copyTo === "team" && limitedTo(state, document) !== null && !mayOpen(state, ctx, document))
    return refuse("not_the_receiver");
  return accept(row);
}

/** Approves a copy: it is a document of its own at the original's letter and weighing, opened where it is an archive,
 *  and the original stays as it is. One that is to stay limited is refused where the team holds the same bytes openly. */
// canon:8rmqvz — The unredacted original stays in the team as it is, and only the redacted copy leaves
// canon:jxjkb9 — A machine may flag candidates for redaction; carrying it out and approving it are a member's acts
// canon:72kdx3 — A member who receives material in confidence may limit the material itself to named projects, and may open it to the team later
export async function approve(
  state: CaptureState,
  ctx: CallContext,
  given: Approving,
): Promise<Outcome<Redaction, ApproveCode, { readonly items?: readonly Id<string>[] }>> {
  const { copyTo } = given;
  const asked = approvable(state, ctx, given);
  if (!asked.ok) return asked;
  const row = asked.value;
  const document = String(row.document);
  const copy = String(row.copy) as Sha256Hex;
  const bytes = Number(row.bytes);
  const mediaType = textOrNull(row.media_type);
  const read = async (offset: number, length: number) =>
    (await readHeld(state, copy, offset, length)) ?? new Uint8Array(0);
  const shown = await shownBy({ size: bytes, read }, mediaType, bytes);
  if (shown === "unreadable") return refuse("files_unavailable");
  const { sized, archive } = shown;
  const page = shown.page ? { charset: "utf-8", shell: false } : null;

  const land = (tx: Transaction): Outcome<true, HeldOpenly, { readonly items?: readonly Id<string>[] }> => {
    const source = documentRow(state, document) as Row;
    const removals = json<Removal[]>(row.removals);
    const withheld = removals.map(({ class: one, reason: why }) => ({ class: one, reason: why }));
    const told = jsonOrNull<CopyTold>(row.told);
    const leftOut: readonly LeftOut[] = told?.leftOut ?? [];
    const weighing = weighingOf(state, document);
    const { letter, unprotected } = strongest(state, document);
    const landing = fileArrival(state, tx, ctx, {
      // Whether a redacted page is a shell was the original's to say.
      taken: { capture: copy, bytes, parts: [], sized, archive, page },
      name: null,
      mediaType,
      note: null,
      address: null,
      served: { by: "no_address", at: null },
      observed: () => ({
        route: "redacted",
        original: String(source.capture) as Sha256Hex,
        originalDocument: idOf(document),
        made: String(row.made) as Redaction["made"],
        madeBy: String(row.by_member) as Actor,
        madeAt: String(row.at) as Instant,
        removed: withheld,
      }),
      route: "redacted",
      came: "redacted",
      parent: { document: idOf<"INFO">(document), made: "redacted", at: null, limits: copyTo === "as_original" },
      signedIn: null,
      place: null,
      unprotected,
      // A copy that stays limited is opened by whoever could open the material.
      member: copyTo === "as_original" ? (String(source.brought_by) as Actor) : ctx.caller,
      evidence: String(source.evidence) as Filing["evidence"],
      letter: { letter, by: null, rests: "original" },
      weighing: null,
      purpose: { question: null, project: null },
      asker: ctx.caller,
      limitedTo: null,
      archiveSave: "declined",
      fetched: false,
      transport: null,
      validators: null,
      rendered: null,
      redacted: { withheld, made: String(row.made), leftOut } as unknown as JsonValue,
    });
    if (!landing.ok) {
      if (landing.code === "held_openly") return refuse(landing.code, { items: landing.items ?? [] });
      throw new TypeError(`capture: an approved copy was refused (${landing.code})`);
    }
    const filed = landing.value;
    const at = state.instant();
    if (weighing.by !== null) weigh(tx, filed.document, weighing, at, null);
    const approved: Approved = { by: ctx.caller, at, document: filed.document, reason: given.reason };
    runIn(tx, sql`UPDATE ${REDACTION} SET approved = ${written(approved)} WHERE redaction = ${given.redaction}`);
    // The copy is no longer one that waits: it is judged as the document it is.
    runIn(
      tx,
      sql`DELETE FROM ${HELD_FILE} WHERE document = ${document} AND holds = 'waiting_copy' AND capture = ${copy}`,
    );
    loosen(tx, copy);
    return accept(true);
  };

  const landed = state.commit(ctx.caller, (tx) => {
    // While the copy was read it may have been approved, and its original removed, limited or handed on.
    const still = approvable(state, ctx, given);
    return still.ok ? land(tx) : still;
  });
  if (!landed.ok) return landed;
  await armAttestations(state.given.attesting);
  return accept(redactionTold(state, ctx, redactionRow(state, given.redaction) as Row));
}
