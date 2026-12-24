// Redaction: the places flagged, the copies made, and the approval by which a copy becomes a document. A copy waits as
// one of its original's rows, seen by whoever sees that, and has no place of its own in the record until then.
import type { Id, Outcome } from "@civicsmith/kernel-grammar";
import { canonicalJson, sha256 } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import { sql, type Transaction } from "@civicsmith/kernel-store";
import type * as C from "../contract.ts";
import { weighingOf } from "./acts.ts";
import { copyIsDocument } from "./expunge.ts";
import { giveFile } from "./feed.ts";
import type { Filed, FileRefused } from "./filing.ts";
import { fileRow, giveUp, intended, type Kept, kindOf, putWhole, readBytes } from "./keep.ts";
import type { FileKind } from "./kinds.ts";
import { mayOpen } from "./limited.ts";
import { pageOf } from "./pages.ts";
import { insert, remove, rowOf, update } from "./rows.ts";
import { docRow, documentStanding, inUse, limitsOf, mayContribute, ownSession, partInUse, seenDoc } from "./sight.ts";
import { armAll, type Named, nextNumber, type Run, type Standing, type State, writeAct } from "./state.ts";
import {
  CANDIDATE,
  type CandidateRow,
  COPY_REFUSED,
  COPY_TOLD,
  type DocRow,
  FILE_GIVEN,
  REDACTION,
  type RedactionRow,
} from "./tables.ts";
import { fileRead, type Read } from "./taken.ts";
import { spendUpload, uploadHeld } from "./uploads.ts";
import { accept, must, refuse, wordsOf } from "./values.ts";

// ---- the places flagged ----

/** The places flagged on a document, each with its number there, the first being 1: a number of the whole table's would
 *  tell how many there are elsewhere. No row is ever taken away by itself, so a place keeps its number. */
// canon:m3nb22 — A count is a disclosure
const flagged = (state: State, document: C.InformationId): readonly (CandidateRow & { readonly place_n: number })[] =>
  state
    .rows(sql`SELECT * FROM ${CANDIDATE} WHERE document = ${document} ORDER BY n`)
    .map((row, at) => ({ ...rowOf(CANDIDATE, row), place_n: at + 1 }));
/** The removals as they are kept, their reasons without the space around them; `null` where one gives no reason. */
function removalsOf(given: readonly C.Removal[]): readonly C.Removal[] | null {
  const read = given.map((one) => ({ ...one, reason: wordsOf(one.reason) }));
  return read.every((one): one is C.Removal => one.reason !== null) ? read : null;
}
/** Whether two places are one, in whichever order the parts of each are written. */
const samePlace = (a: C.RemovalPlace, b: C.RemovalPlace): boolean => canonicalJson(a) === canonicalJson(b);

export const flagStanding: Standing<typeof C.flagForRedaction> = (state, ctx, target) => {
  const row = seenDoc(state, ctx, target);
  if (row === null) return [{ code: "document_unknown" }];
  return inUse(state, ctx, row.document) === null ? [] : [{ code: "document_not_in_use" }];
};
// canon:jxjkb9 — A machine may flag candidates for redaction; carrying it out and approving it are a member's acts
export const flagRun: Run<typeof C.flagForRedaction> = async (state, ctx, { document, removals: given }) => {
  const [refused] = flagStanding(state, ctx, document as Id<string>);
  if (refused !== undefined) return refuse(refused.code);
  if (given.length === 0) return refuse("arguments_malformed");
  const removals = removalsOf(given);
  if (removals === null) return refuse("words_malformed");
  return state.transact(ctx, (tx) => {
    const row = seenDoc(state, ctx, document);
    if (row === null) return refuse("document_unknown");
    // A run that reads the document again flags the same places again.
    const standing = flagged(state, row.document).filter((one) => one.state === "standing");
    const anew = removals.filter(
      (one) => !standing.some((held) => held.class === one.class && samePlace(held.place, one.place)),
    );
    for (const one of anew)
      insert(tx, CANDIDATE, {
        n: nextNumber(tx, "candidate"),
        document: row.document,
        ...one,
        by_assistant: ctx.class === "assistant",
        state: "standing",
      });
    return accept({ flagged: anew.length });
  });
};

export const passOverStanding: Standing<typeof C.passOverCandidates> = (state, ctx, target) =>
  documentStanding(state, ctx, target, "contribute");
// canon:jxjkb9 — A machine may flag candidates for redaction; carrying it out and approving it are a member's acts
export const passOverRun: Run<typeof C.passOverCandidates> = async (state, ctx, { document, candidates }) =>
  state.transact(ctx, (tx) => {
    const original = judged(state, ctx, document);
    if (!original.ok) return original;
    const passed = flagged(state, original.value.document).filter(
      (one) => one.state === "standing" && candidates.includes(one.place_n),
    );
    for (const { n } of passed) update(tx, CANDIDATE, { n }, { state: "passed_over" });
    if (passed.length > 0)
      writeAct(tx, state, {
        document: original.value.document,
        act: "passed_over",
        by: ctx.caller,
        reason: null,
        detail: { candidates: passed.map((one) => one.place_n) },
      });
    return accept({ passed: passed.length });
  });

/** The document an act of a member's is on, or why it may not be done. */
function judged(state: State, ctx: CallContext, document: string) {
  const refused = mayContribute(state, ctx);
  if (refused !== null) return refuse(refused);
  const row = seenDoc(state, ctx, document);
  return row === null ? refuse("document_unknown") : accept(row);
}

// ---- the redactions of a document ----

/** A redaction as whoever sees its original is told it; `null` where the copy became a document that is gone, or that
 *  the call may not see, of which nothing here may tell. */
function shown(state: State, ctx: CallContext, row: RedactionRow): C.Redaction | null {
  const { redaction, document, removals, made, told, by_actor: by, at, bytes } = row;
  const as = row.approved_as === null ? null : seenDoc(state, ctx, row.approved_as);
  const copy = row.copy ?? as?.capture ?? null;
  if (copy === null || bytes === null) return null;
  const heldFrom = as === null ? partInUse(state, document, copy) : inUse(state, ctx, as.document);
  const approved =
    as === null || row.approved_by === null || row.approved_at === null
      ? null
      : { by: row.approved_by, at: row.approved_at, document: as.document };
  return { redaction, document, removals, made, told, copy, bytes, heldFrom, by, at, approved };
}
export const redactionsOfStanding: Standing<typeof C.redactionsOf> = (state, ctx, target) =>
  !ownSession(ctx)
    ? [{ code: "not_a_session" }]
    : seenDoc(state, ctx, target) === null
      ? [{ code: "document_unknown" }]
      : [];
// canon:3m9ae9 — A passage to be removed that still stands elsewhere in the document stops the copy, unless the member lets it stand
// canon:jxjkb9 — A machine may flag candidates for redaction; carrying it out and approving it are a member's acts
export const redactionsOfRun: Run<typeof C.redactionsOf> = async (state, ctx, args) => {
  if (!ownSession(ctx)) return refuse("not_a_session");
  const row = seenDoc(state, ctx, args.document);
  if (row === null) return refuse("document_unknown");
  const { document } = row;
  const [last] = state.rows(
    sql`SELECT * FROM ${COPY_REFUSED} WHERE document = ${document} AND by_actor = ${ctx.caller}`,
  );
  return accept({
    candidates: flagged(state, document)
      .filter((one) => one.state === "standing")
      .map(({ place_n: candidate, place, class: kind, reason, by_assistant: byAssistant }) => ({
        candidate,
        place,
        class: kind,
        reason,
        byAssistant,
      })),
    redactions: state
      .rows(sql`SELECT * FROM ${REDACTION} WHERE document = ${document} ORDER BY n DESC`)
      .flatMap((one) => shown(state, ctx, rowOf(REDACTION, one)) ?? []),
    refused: last === undefined ? null : rowOf(COPY_REFUSED, last).refusal,
  });
};

// ---- making a copy ----

type Redactable = DocRow & { readonly capture: NonNullable<DocRow["capture"]>; readonly bytes: number };
/** The original of a copy to be made, or why none can be. */
function redactable(state: State, ctx: CallContext, document: string) {
  const row = judged(state, ctx, document);
  if (!row.ok) return row;
  const { capture, bytes } = row.value;
  if (capture === null || bytes === null) return refuse("nothing_captured");
  // canon:81qzj2 — Nothing captured is read, searched, cited or published until it has a file safety verdict
  if (inUse(state, ctx, row.value.document) !== null) return refuse("document_not_in_use");
  return accept<Redactable>({ ...row.value, capture, bytes });
}
export const redactStanding: Standing<typeof C.redactDocument> = (state, ctx, target) => {
  const row = redactable(state, ctx, target);
  return row.ok ? [] : [{ code: row.code }];
};

/** Has the redactor make a copy and puts its bytes; or refuses, having kept why for the member who asked. */
// canon:ebkgzt — Redaction produces a derived document that removes data, logged by class and reason
// canon:3m9ae9 — A passage to be removed that still stands elsewhere in the document stops the copy, unless the member lets it stand
async function madeHere(
  state: State,
  ctx: CallContext,
  row: Redactable,
  removals: readonly C.Removal[],
  shownElsewhere: C.ShownElsewhere,
) {
  const { redactor } = state.given;
  const { document, capture, bytes, media_type: mediaType } = row;
  const read = async (offset: number, length: number) => {
    const found = await readBytes(state, capture, offset, length);
    return found.ok ? found.value : null;
  };
  const made =
    redactor === null
      ? refuse("kind_not_redacted", { detail: "format", place: null, shownAt: [] } as const)
      : await redactor({ sha256: capture, mediaType, bytes }, read, removals, shownElsewhere);
  if (!made.ok) {
    const { code: why, detail, place, shownAt } = made;
    // The document may have gone meanwhile, and then nothing of it is kept.
    const kept = state.transact(ctx, (tx) => {
      const still = judged(state, ctx, document);
      if (!still.ok) return still;
      const refusal = { at: state.instant(), why, detail, place, shownAt };
      return accept(insert(tx, COPY_REFUSED, { document, by_actor: ctx.caller, refusal }, "replace"));
    });
    return kept.ok ? refuse(why) : kept;
  }
  const { leftOut, unsought, stillShown, unread } = made.value;
  if (sha256(made.value.bytes) === capture) return refuse("copy_unchanged");
  const kept = await putWhole(state, made.value.bytes);
  if (!kept.ok) return kept;
  const told: C.CopyTold = { leftOut, unsought, stillShown, unread };
  return accept({ kept: kept.value, mediaType: made.value.mediaType, told, upload: null });
}
/** Takes the copy a member made, from an upload of theirs, which is spent as the copy is written. */
async function broughtCopy(state: State, ctx: CallContext, row: Redactable, upload: string) {
  const held = await uploadHeld(state, ctx, upload);
  if (!held.ok) return held;
  const { kept, row: from } = held.value;
  if (kept.digest === row.capture) {
    giveUp(state, kept);
    return refuse("copy_unchanged");
  }
  return accept({ kept, mediaType: from.stated.mediaType, told: null, upload: from.upload });
}

// canon:ebkgzt — Redaction produces a derived document that removes data, logged by class and reason
// canon:jxjkb9 — A machine may flag candidates for redaction; carrying it out and approving it are a member's acts
// canon:00hq97 — Lawful but confidential material found on examination may be redacted or expunged
export const redactRun: Run<typeof C.redactDocument> = async (state, ctx, args) => {
  const first = redactable(state, ctx, args.document);
  if (!first.ok) return first;
  // A copy with nothing removed is no redaction, and its receipt could not say what was.
  if (args.removals.length === 0) return refuse("arguments_malformed");
  const removals = removalsOf(args.removals);
  if (removals === null) return refuse("words_malformed");
  const { document } = first.value;
  const made =
    args.copy.made === "here"
      ? await madeHere(state, ctx, first.value, removals, args.copy.shownElsewhere)
      : await broughtCopy(state, ctx, first.value, args.copy.upload);
  if (!made.ok) return made;
  const { kept, mediaType, told, upload } = made.value;
  const { digest, bytes } = kept;
  const redaction = state.word() as C.RedactionId;
  let landed = false;
  try {
    const done = state.transact(ctx, (tx) => {
      // The original may have been expunged, limited or taken out of use while the copy was made.
      const now = redactable(state, ctx, document);
      if (!now.ok) return now;
      const at = state.instant();
      const fed = {
        is: "waiting_copy",
        document,
        capture: digest,
        bytes,
        name: null,
        mediaType,
        fetched: false,
      } as const;
      if (!giveFile(tx, state, { ...fed, at })) return refuse("files_unavailable");
      insert(tx, REDACTION, {
        n: nextNumber(tx, "redaction"),
        redaction,
        document,
        removals,
        made: args.copy.made,
        told,
        copy: digest,
        bytes,
        media_type: mediaType,
        by_actor: ctx.caller,
        at,
      });
      if (upload !== null && !spendUpload(tx, state, upload)) return refuse("upload_unknown");
      intended(tx, [digest]);
      remove(tx, COPY_REFUSED, { document, by_actor: ctx.caller });
      for (const one of flagged(state, document))
        if (one.state === "standing" && removals.some((removal) => samePlace(removal.place, one.place)))
          update(tx, CANDIDATE, { n: one.n }, { state: "taken_up" });
      return accept(standing(state, ctx, redaction));
    });
    landed = done.ok;
    if (landed) await armAll(state);
    return done;
  } finally {
    if (!landed) giveUp(state, kept);
  }
};
/** A redaction as it was just written, answered in the transaction that wrote it: it may be gone, or gone from the
 *  member's sight, by the time the alarm is set. */
function standing(state: State, ctx: CallContext, redaction: string): C.Redaction {
  const row = redactionRow(state, redaction);
  const answer = row === null ? null : shown(state, ctx, row);
  if (answer === null) throw new TypeError("capture: a redaction just written is not seen by who wrote it");
  return answer;
}

// ---- approving a copy ----

function redactionRow(state: State, redaction: string): RedactionRow | null {
  const [row] = state.rows(sql`SELECT * FROM ${REDACTION} WHERE redaction = ${redaction}`);
  return row === undefined ? null : rowOf(REDACTION, row);
}
/** A copy that waits and may be approved by the call, or why not. */
function approvable(state: State, ctx: CallContext, redaction: string) {
  const refused = mayContribute(state, ctx);
  if (refused !== null) return refuse(refused);
  const row = redactionRow(state, redaction);
  if (row === null || seenDoc(state, ctx, row.document) === null || shown(state, ctx, row) === null)
    return refuse("redaction_unknown");
  const { copy, bytes } = row;
  if (copy === null || bytes === null) return refuse("redaction_approved");
  // canon:81qzj2 — Nothing captured is read, searched, cited or published until it has a file safety verdict
  if (partInUse(state, row.document, copy) !== null) return refuse("copy_not_in_use");
  return accept({ row, kept: { digest: copy, bytes, spool: fileRow(state, copy)?.spool ?? null } satisfies Kept });
}
/** The target is the redaction. */
export const approveStanding: Standing<typeof C.approveRedaction> = (state, ctx, target) => {
  const found = approvable(state, ctx, target);
  return found.ok ? [] : [{ code: found.code }];
};

// canon:8rmqvz — The unredacted original stays in the team as it is, and only the redacted copy leaves
// canon:jxjkb9 — A machine may flag candidates for redaction; carrying it out and approving it are a member's acts
// canon:72kdx3 — A member who receives material in confidence may limit the material itself to named projects, and may open it to the team later
export const approveRun: Run<typeof C.approveRedaction> = async (state, ctx, { redaction, copyTo, reason: given }) => {
  const first = approvable(state, ctx, redaction);
  if (!first.ok) return first;
  const opens = (document: C.InformationId) => copyTo !== "team" || mayOpen(state, ctx, document);
  if (!opens(first.value.row.document)) return refuse("not_the_receiver");
  const reason = wordsOf(given);
  if (reason === null) return refuse("words_malformed");
  const { kept, row: before } = first.value;
  const read = await copyRead(state, kept, before.media_type);
  if (!read.ok) return read;
  const done = state.transact(ctx, (tx) => {
    // Its original may have gone, or been limited or handed on, while the copy was read.
    const now = approvable(state, ctx, redaction);
    if (!now.ok) return now;
    const { row } = now.value;
    const { n, document, made, by_actor: madeBy, at: madeAt, removals: withheld, told, media_type: mediaType } = row;
    if (!opens(document)) return refuse("not_the_receiver");
    const filed = fileCopy(state, tx, ctx, {
      original: document,
      kept,
      ...read.value,
      mediaType,
      made,
      madeBy,
      madeAt,
      withheld,
      leftOut: told?.leftOut ?? [],
      to: copyTo,
    });
    if (!filed.ok)
      return filed.code === "held_openly" || filed.code === "files_unavailable"
        ? (filed as { readonly ok: false; readonly code: "held_openly" | "files_unavailable" } & Named)
        : must<never>(filed, "a redacted copy");
    const at = state.instant();
    // The digest is the copy's own document's now, and stands in no row of its original's.
    const approved = { copy: null, approved_by: ctx.caller, approved_at: at, approved_as: filed.value.document };
    update(tx, REDACTION, { n }, approved);
    copyIsDocument(tx, state, n, filed.value.document);
    const more = state.rows(
      sql`SELECT 1 AS held FROM ${REDACTION} WHERE document = ${document} AND copy = ${kept.digest}`,
    );
    if (more.length === 0) remove(tx, FILE_GIVEN, { document, capture: kept.digest, is_what: "waiting_copy" });
    writeAct(tx, state, {
      document,
      act: "approved",
      by: ctx.caller,
      reason,
      detail: { redaction: row.redaction },
      at,
    });
    return accept(standing(state, ctx, redaction));
  });
  if (done.ok) await armAll(state);
  return done;
};
/** What a copy's bytes show, so that one that is a page or an archive is treated as one. */
async function copyRead(
  state: State,
  kept: Kept,
  mediaType: string | null,
): Promise<Outcome<Read, C.FilesUnavailable>> {
  const kind = await kindOf(state, kept, mediaType, null);
  if (!kind.ok) return kind;
  if (!kind.value.page) return accept({ kind: kind.value, page: null });
  const page = await pageOf(state, kept, { address: null, mediaType });
  return page.ok ? accept({ kind: kind.value, page: page.value }) : page;
}

/** Files a redacted copy of a document in the open transaction, at the original's letter and weighing, with what its
 *  readers are told of it; limited as the original is, or open to the team. For an approval, and for a document that
 *  gives way to its copy. `page` is what a copy that is a page names (`readKept`). */
// canon:ebkgzt — Redaction produces a derived document that removes data, logged by class and reason
// canon:8rmqvz — The unredacted original stays in the team as it is, and only the redacted copy leaves
export function fileCopy(
  state: State,
  tx: Transaction,
  ctx: CallContext,
  given: {
    readonly original: C.InformationId;
    readonly kept: Kept;
    readonly kind: FileKind;
    readonly page?: Read["page"];
    readonly mediaType: string | null;
    readonly made: C.Redaction["made"];
    readonly madeBy: C.Redaction["by"];
    readonly madeAt: C.Redaction["at"];
    readonly withheld: readonly Pick<C.Removal, "class" | "reason">[];
    readonly leftOut: C.CopyTold["leftOut"];
    readonly to: "team" | "as_original";
  },
): Outcome<Filed, FileRefused, Named> {
  const { original, kept, kind, page = null, mediaType, made, madeBy, madeAt, leftOut, to } = given;
  const row = docRow(state, original);
  if (row === null || row.capture === null) throw new TypeError("capture: a copy was filed of nothing that is held");
  if (row.capture === kept.digest) throw new TypeError("capture: a redacted copy is the original's own bytes");
  const withheld = [...new Map(given.withheld.map((one) => [`${one.class} ${one.reason}`, one])).values()].map(
    ({ class: kind, reason }) => ({ class: kind, reason }),
  );
  const { by, ...weighing } = weighingOf(state, original);
  // Who weighed what is limited, and what they had it for, would tell the copy's readers who gave it: a limited copy may
  // be opened by itself too.
  // canon:72kdx3 — A member who receives material in confidence may limit the material itself to named projects, and may open it to the team later
  const confided = limitsOf(state, original) !== null;
  // Provenance has the member whose call this is as its bringer; who holds the original holds a limited copy of it.
  const limited = to === "as_original" && confided;
  const filed = fileRead(
    state,
    tx,
    ctx,
    {
      kept,
      kind,
      name: null,
      mediaType,
      by: madeBy,
      receivedBy: ctx.caller,
      holder: limited ? row.holder : ctx.caller,
      limitedTo: null,
      opensToTeam: to === "team",
      observed: {
        route: "redacted",
        original: row.capture,
        originalDocument: original,
        made,
        madeBy,
        madeAt,
        removed: withheld,
      },
      evidence: null,
      letter: null,
      fetched: null,
      weighing: { weighing, by: confided && by !== null ? ctx.caller : by },
      askedFor: confided ? [] : "as_its_source",
      asked: null,
      ownAct: true,
      archiveSave: "team_setting",
      place: null,
    },
    page,
  );
  if (!filed.ok) return filed;
  const { document } = filed.value;
  const told = state.rows(sql`SELECT 1 AS held FROM ${COPY_TOLD} WHERE document = ${document}`);
  // A second original of the same copy says nothing new of what the copy leaves out.
  if (told.length === 0)
    insert(tx, COPY_TOLD, { document, withheld, made, left_out: leftOut, from_document: original });
  return filed;
}
