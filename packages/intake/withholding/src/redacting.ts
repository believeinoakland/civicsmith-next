// A redacted copy: places flagged for it, the copy made and looked at, and its approval, by which it is a document.
import { canonicalExtent, type Extent, readExtent } from "@civicsmith/found-passages";
import {
  armCapture,
  type DocumentFiling,
  documentsSeen,
  fileDocument,
  readyFile,
  WORDS_MAX,
} from "@civicsmith/intake-capture";
import { type FileKept, keptFiles, letFilesGo, nameFile, whyOutOfUse } from "@civicsmith/intake-captured-files";
import { spendUpload, uploadReady } from "@civicsmith/intake-gathering";
import { canonicalJson, type Id, type Instant, type JsonValue, type Sha256Hex } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import { receiptsOf } from "@civicsmith/kernel-provenance";
import { type Actor, askHoldOf, expunge, type Row, sql, type Transaction } from "@civicsmith/kernel-store";
import {
  askedToForget,
  type FreeWords,
  keptByReads,
  proposalsTold,
  type WordsForgetter,
} from "@civicsmith/kernel-work";
import type * as C from "../contract.ts";
import { mayOpen } from "./confiding.ts";
import { removals as fits } from "./declare.ts";
import { itemsIn } from "./limiting.ts";
import { copyFiled } from "./remains.ts";
import { keepRemoval } from "./removing.ts";
import { actRefused, addressIn, isSeen, isSession, nextNumber, runIn, type State } from "./state.ts";
import { APPROVAL, CANDIDATE, COPY_REFUSED, REDACTION } from "./tables.ts";
import { accept, bytesIn, HIDDEN_FIELDS, isWords, refuse } from "./values.ts";

type Document = Id<string>;
type Seen = NonNullable<ReturnType<typeof documentsSeen>[number]>;
export const seenOf = (state: State, ctx: CallContext, document: string): Seen | null =>
  isSeen(state, ctx, document)
    ? (documentsSeen(state.given.captureHold, ctx, [document as Document])[0] ?? null)
    : null;

const isKept = (state: State, ctx: CallContext, document: string, reason: string): boolean =>
  isWords(reason, WORDS_MAX) && addressIn(state, ctx, document, reason) !== "cut";
const areReasons = (state: State, ctx: CallContext, document: string, removals: readonly C.Removal[]): boolean =>
  removals.every((one) => isKept(state, ctx, document, one.reason));
/** A machine's flags alone may have no reason. */
const isReasoned = ({ reason }: C.Removal): boolean => reason !== "";
/** A place as it is compared with another: a passage by its canonical form, whatever name it is told by. */
const placeOf = ({ place }: Pick<C.Removal, "place">): string =>
  canonicalJson(
    (place.at === "extent"
      ? { ...place, extent: canonicalExtent(place.extent as unknown as Extent) }
      : place) as unknown as JsonValue,
  );
/** A removal, a passage at its place as `found/passages` reads it, since whoever sees the document is told of it and the
 *  place's name may be no words of whoever sent it; `null` where that is no place. */
// canon:ca9j12 — An extent names its kind and carries a form a person can read
const removalRead = (one: C.Removal): C.Removal | null => {
  const { place } = one;
  if (place.at !== "extent") return one;
  const at = readExtent(place.extent);
  return at.ok ? { ...one, place: { ...place, extent: at.extent as unknown as JsonValue } } : null;
};
/** Removals, each as it is read; `null` where the place of one is none. */
export function removalsRead(sent: readonly C.Removal[]): readonly C.Removal[] | null {
  const read = sent.flatMap((one) => removalRead(one) ?? []);
  return read.length === sent.length ? read : null;
}

/** Whether the passage of any removal certainly lies outside its document, or names there what it doesn't have. */
// canon:5fyehr — An extent outside its document is refused by name, with the figure in the refusal
const areOutside = ({ places }: State, document: Document, removals: readonly C.Removal[]): boolean =>
  places !== null &&
  removals.some(({ place }) => place.at === "extent" && places(document, place.extent as unknown as Extent));

// ---- places flagged ----

type Candidate = { readonly candidate: number; readonly state: string; readonly removal: C.Removal; readonly row: Row };
const candidatesOf = (state: State, document: string): readonly Candidate[] =>
  state.rows(sql`SELECT * FROM ${CANDIDATE} WHERE document = ${document} ORDER BY candidate`).map((row) => ({
    candidate: Number(row.candidate),
    state: String(row.state),
    removal: JSON.parse(String(row.removal)),
    row,
  }));

/** Whether a machine may name a place so: a hidden field by one of the formats' own names alone, since any other would be
 *  words of its own, told to whoever sees the document. */
// canon:gkb9v6 — A check's or detector's result is answered only to a viewer who may see every input it cites
const isNamedByFormat = ({ place }: C.Removal): boolean =>
  place.at !== "metadata" || HIDDEN_FIELDS.includes(place.field);

/** A place as it is flagged for one kind of detail. */
const ofKind = (one: C.FlaggedPlace): string => canonicalJson([one.class, placeOf(one)]);

/** A place that stands flagged is not flagged twice, and one that a member covered is not brought up again by a machine.
 *  One that a member passed over is not brought up again for that kind, and may be for another, which that member may not
 *  have been told of. One that an AI flagged stops its own run alone while it is open, since not everybody who covers the
 *  document is told of it (`flaggedTold`): else what a member or another run found would be shown to none of those. */
// canon:jxjkb9 — A machine may flag candidates for redaction; carrying it out and approving it are a member's acts
export async function flagRun(
  state: State,
  ctx: CallContext,
  { document, removals: sent }: { readonly document: string; readonly removals: readonly C.Removal[] },
) {
  const removals = removalsRead(sent);
  if (removals === null || !fits(removals)) return refuse("arguments_malformed");
  const isMachine = ctx.class === "assistant";
  if (isMachine && !removals.every(isNamedByFormat)) return refuse("arguments_malformed");
  return state.transact(ctx, (tx) => {
    const seen = seenOf(state, ctx, document);
    if (seen === null) return refuse("document_unknown");
    if (seen.heldFrom !== null) return notInUse(seen);
    if (areOutside(state, seen.document, removals)) return refuse("arguments_malformed");
    if (!areReasons(state, ctx, document, isMachine ? removals.filter(isReasoned) : removals))
      return refuse("words_malformed");
    const held = candidatesOf(state, document);
    const isStanding = ({ state: stands, row }: Candidate): boolean =>
      stands === "open" ? row.by_assistant === 0 || row.by_actor === ctx.caller : isMachine && stands === "taken";
    const stands = new Set(held.filter(isStanding).map((one) => placeOf(one.removal)));
    const passed = new Set(
      held.flatMap(({ state: was, removal }) => (isMachine && was === "passed" ? [ofKind(removal)] : [])),
    );
    const last = held.at(-1)?.candidate ?? 0;
    const added = removals.filter((one) => {
      const isNew = !stands.has(placeOf(one)) && !passed.has(ofKind(one));
      if (isNew) stands.add(placeOf(one));
      return isNew;
    });
    added.forEach((removal, at) => {
      runIn(
        tx,
        sql`INSERT INTO ${CANDIDATE} (document, candidate, removal, by_actor, by_assistant, at, state) VALUES (${document}, ${last + 1 + at}, ${JSON.stringify(removal)}, ${ctx.caller}, ${isMachine ? 1 : 0}, ${state.instant()}, 'open')`,
      );
    });
    return accept({ flagged: added.length });
  });
}
const notInUse = (seen: Seen) =>
  refuse("document_not_in_use", {
    items: [seen.document],
    ...(seen.heldFrom === null ? {} : { heldFor: seen.heldFrom }),
  });

/** Ends what stands flagged in a document and is meant. What was passed over and is covered after all counts as covered,
 *  so that no machine brings that place up for another kind. */
function end(
  state: State,
  tx: Transaction,
  ctx: CallContext,
  document: string,
  isMeant: (one: Candidate) => boolean,
  as: "passed" | "taken",
): void {
  for (const one of candidatesOf(state, document))
    if (isMeant(one))
      runIn(
        tx,
        sql`UPDATE ${CANDIDATE} SET state = ${as}, ended_by = ${ctx.caller}, ended_at = ${state.instant()} WHERE document = ${document} AND candidate = ${one.candidate} AND (state = 'open' OR (state = 'passed' AND ${as} = 'taken'))`,
      );
}

// canon:jxjkb9 — A machine may flag candidates for redaction; carrying it out and approving it are a member's acts
export async function passOverRun(
  state: State,
  ctx: CallContext,
  { document, candidates }: { readonly document: string; readonly candidates: readonly number[] },
) {
  return state.transact(ctx, (tx) => {
    const refused = actRefused(state, ctx);
    if (refused !== null) return refuse(refused);
    if (!isSeen(state, ctx, document)) return refuse("document_unknown");
    const passed = flaggedTold(state, ctx, document).filter((one) => candidates.includes(one.candidate));
    // A flag there that is kept from the member stands for who can be told of it, one of the same kind too: the place comes
    // next whatever its kind is, for else whoever flags it as one kind after another and passes that over would find it out.
    const shown = new Set(passed.map(({ removal }) => ofKind(removal)));
    const whole = new Set(wholeTold(state, ctx, candidatesOf(state, document)).map(({ candidate }) => candidate));
    end(state, tx, ctx, document, (one) => whole.has(one.candidate) && shown.has(ofKind(one.removal)), "passed");
    // Only who was shown the place alone looked at what is kept from them: after a kind they were shown, the place comes next.
    const lines = passed.filter(({ removal }) => removal.class === null);
    lookedAt(state, tx, ctx, document, new Set(lines.map(({ removal }) => placeOf(removal))));
    return accept({ passed: passed.length });
  });
}

// ---- a machine's own words for a flagged place ----

export const FLAG_FREE_WORDS: FreeWords = Object.freeze({ whole: [], beside: ["reason"] });
/** The state of a row that says no more than that its member looked at a place where a flag of its kind is kept from them.
 *  The kind is told to nobody, them neither. */
const LOOKED_AT = "looked_at";
type Flagged = { readonly candidate: number; readonly byAssistant: boolean; readonly removal: C.FlaggedPlace };
/** The place of a flag, and nothing of what it is flagged for. */
const placeAlone = ({ place }: C.Removal): C.FlaggedPlace => ({ place, class: null, reason: "" });
/** What makes of an open flag that the call isn't told of the place alone: for whoever may cover the document and sees what
 *  the run was over, so that no detail is missed for what they may not see. `null` for any other. */
// canon:jxjkb9 — A machine may flag candidates for redaction; carrying it out and approving it are a member's acts
// canon:5cnh6y — A hidden project's run output keeps its bytes shared and its attribution withheld
function placesAlone(state: State, ctx: CallContext): (one: Candidate) => Flagged | null {
  const isKept = actRefused(state, ctx) === null ? keptByReads(state.given.work, ctx) : () => false;
  return ({ state: stands, removal, candidate, row }) =>
    stands === "open" && isKept(madeBy(row)) ? { candidate, byAssistant: true, removal: placeAlone(removal) } : null;
}
const madeBy = (row: Row) => ({
  by: String(row.by_actor),
  machine: row.by_assistant === 1,
  at: String(row.at) as Instant,
});
/** The places that stand flagged, as the call is told of them: each once, by the first flag on it that is there for the
 *  call, or, where none is, by its place alone, while a flag of a kind is kept from the member there for which they haven't
 *  looked at it. */
// canon:gkb9v6 — A check's or detector's result is answered only to a viewer who may see every input it cites
function flaggedTold(state: State, ctx: CallContext, document: string): readonly Flagged[] {
  const alone = placesAlone(state, ctx);
  const held = candidatesOf(state, document);
  const whole = wholeTold(state, ctx, held);
  const looked = lookedBy(ctx, held);
  const kept = held.flatMap((one) => (looked.has(ofKind(one.removal)) ? [] : (alone(one) ?? [])));
  const places = new Map<string, Flagged>();
  for (const one of [...whole, ...kept]) if (!places.has(placeOf(one.removal))) places.set(placeOf(one.removal), one);
  return [...places.values()].sort((a, b) => a.candidate - b.candidate);
}
/** The open flags that are there for the call, each with its kind, of several on one place too. */
// canon:gkb9v6 — A check's or detector's result is answered only to a viewer who may see every input it cites
function wholeTold(state: State, ctx: CallContext, held: readonly Candidate[]): readonly Flagged[] {
  const told = proposalsTold(state.given.work, ctx, FLAG_FREE_WORDS);
  return held.flatMap(({ state: stands, removal, candidate, row }): Flagged[] => {
    const one = stands === "open" ? told(madeBy(row), { proposal: removal as unknown as JsonValue }) : null;
    return one === null
      ? []
      : [{ candidate, byAssistant: row.by_assistant === 1, removal: one.proposal as unknown as C.Removal }];
  });
}
/** The places at which the caller looked so, each with the kind of a flag that was kept from them there. */
const lookedBy = (ctx: CallContext, held: readonly Candidate[]): ReadonlySet<string> =>
  new Set(
    held.flatMap(({ state: stands, removal, row }) =>
      stands === LOOKED_AT && row.by_actor === ctx.caller ? [ofKind(removal)] : [],
    ),
  );
/** Keeps that the member looked at places where flags still stand that are kept from them, once for each kind there, for
 *  them alone: it ends nothing, and stops no machine. */
function lookedAt(state: State, tx: Transaction, ctx: CallContext, document: string, at: ReadonlySet<string>): void {
  const alone = placesAlone(state, ctx);
  const held = candidatesOf(state, document);
  const before = lookedBy(ctx, held);
  const left = new Map(
    held.flatMap((one) => {
      const { place, class: kind } = one.removal;
      const isLeft = at.has(placeOf(one.removal)) && !before.has(ofKind(one.removal)) && alone(one) !== null;
      return isLeft ? [[ofKind(one.removal), { place, class: kind, reason: "" }] as const] : [];
    }),
  );
  // Numbered below the flags: a number left out among those would tell the member that more was there than they were told.
  const lowest = Math.min(1, held[0]?.candidate ?? 1);
  [...left.values()].forEach((looked, n) => {
    const now = state.instant();
    runIn(
      tx,
      sql`INSERT INTO ${CANDIDATE} (document, candidate, removal, by_actor, by_assistant, at, state, ended_by, ended_at) VALUES (${document}, ${lowest - 1 - n}, ${JSON.stringify(looked)}, ${ctx.caller}, 0, ${now}, ${LOOKED_AT}, ${ctx.caller}, ${now})`,
    );
  });
}

/** Removes why a run flagged each place that it did, from an instant on, wherever the place stands now; the place, its
 *  class and what a member did with it stay. A hold is asked of each document by itself, and one that keeps some stops
 *  no other. */
// canon:2fvj3r — Expunging
// canon:d5kpaf — An expunging leaves a tombstone, never the content
// canon:5qbxm3 — A litigation hold stops an expunging for confidentiality; one for the other three grounds proceeds, with the hold recorded on it
export const forgetFlagWords =
  (state: State): WordsForgetter =>
  async (of, on) => {
    const { ground, by } = on;
    const reasoned = (document: string | null) =>
      state
        .rows(
          sql`SELECT * FROM ${CANDIDATE} WHERE by_assistant = 1 AND by_actor = ${of.by} AND at >= ${of.from} AND (${document} IS NULL OR document = ${document})`,
        )
        .map((row) => ({ row, removal: JSON.parse(String(row.removal)) as C.Removal }))
        .filter(({ removal }) => isReasoned(removal));
    let went = false;
    let kept: Exclude<Awaited<ReturnType<WordsForgetter>>, { readonly ok: true }> | null = null;
    for (const document of new Set(reasoned(null).map(({ row }) => String(row.document) as Document))) {
      const removed = await askHoldOf(
        state.given.store,
        askedToForget(on, { form: "bundle", bundle: document }),
        (hold) =>
          state.transactAs(by, (tx) => {
            // Asked again here: while the hold was asked, the document may have gone by an act of its own.
            const flags = reasoned(document);
            if (flags.length === 0) return accept(false);
            for (const { row, removal } of flags) {
              const { candidate, by_actor, at, state: stands, ended_by = null, ended_at = null } = row;
              const left = expunge(tx, CANDIDATE, { document, candidate: Number(candidate) }, ground, by, hold);
              if (!left.ok) {
                const { code } = left;
                if (code === "ground_incomplete" || code === "hold_in_place" || code === "hold_unknown")
                  return refuse(code);
                throw new TypeError(`withholding: the words of a flagged place weren't expunged (${code})`);
              }
              runIn(
                tx,
                sql`INSERT INTO ${CANDIDATE} (document, candidate, removal, by_actor, by_assistant, at, state, ended_by, ended_at) VALUES (${document}, ${Number(candidate)}, ${JSON.stringify({ ...removal, reason: "" })}, ${String(by_actor)}, 1, ${String(at)}, ${String(stands)}, ${ended_by}, ${ended_at})`,
              );
            }
            if (hold.stands !== false) keepRemoval(tx, document, { ground, by }, hold, state.instant(), true);
            return accept(true);
          }),
      );
      if (removed.ok) went ||= removed.value;
      else kept = removed;
    }
    return kept ?? accept(went);
  };

// ---- what is told of redactions ----

/** The places of a PDF's words, of whose width nothing was told with a copy made before it was looked for. */
const perhapsFollowed = (removals: readonly C.Removal[]): readonly number[] =>
  removals.flatMap(({ place }, at) =>
    place.at === "extent" && (place.extent as { readonly kind?: unknown }).kind === "pdf-page" ? [at] : [],
  );

/** A redaction as the call may see it, whoever sees its document; `null` for one whose copy became a document that is
 *  held no more (`gone`, or with no approval once that was purged), or that the call may not see. */
// canon:ebkgzt — Redaction produces a derived document that removes data, logged by class and reason
function redactionSeen(state: State, ctx: CallContext, row: Row): C.Redaction | null {
  const document = String(row.document) as Document;
  if (!isSeen(state, ctx, document)) return null;
  const copy = String(row.copy) as Sha256Hex;
  const removals: readonly C.Removal[] = JSON.parse(String(row.removals));
  const told = {
    redaction: String(row.redaction),
    document,
    removals,
    made: String(row.made),
    told: row.told === null ? null : { followed: perhapsFollowed(removals), ...JSON.parse(String(row.told)) },
    copy,
    bytes: Number(row.bytes),
    by: String(row.by_actor),
    at: String(row.at),
  } as unknown as Omit<C.Redaction, "heldFrom" | "approved">;
  if (row.state === "waiting")
    return { ...told, heldFrom: whyOutOfUse(state.given.fileHold, document, copy), approved: null };
  const [given] = state.rows(sql`SELECT * FROM ${APPROVAL} WHERE redaction = ${row.redaction ?? null}`);
  const became = given === undefined ? null : seenOf(state, ctx, String(given.document));
  if (given === undefined || became === null) return null;
  const approved = {
    by: String(given.by_actor) as Actor,
    at: String(given.at) as Instant,
    document: became.document,
  };
  return { ...told, heldFrom: became.heldFrom, approved };
}

// canon:3m9ae9 — A passage to be removed that still stands elsewhere in the document stops the copy, unless the member lets it stand
export async function redactionsRun(state: State, ctx: CallContext, { document }: { readonly document: string }) {
  if (!isSession(ctx)) return refuse("not_a_session");
  if (!isSeen(state, ctx, document)) return refuse("document_unknown");
  const [last] = state.rows(sql`SELECT * FROM ${COPY_REFUSED} WHERE document = ${document} AND member = ${ctx.caller}`);
  return accept({
    candidates: flaggedTold(state, ctx, document).map(({ removal, ...one }) => ({ ...removal, ...one })),
    redactions: state
      .rows(sql`SELECT * FROM ${REDACTION} WHERE document = ${document} ORDER BY n DESC`)
      .flatMap((row) => redactionSeen(state, ctx, row) ?? []),
    refused: last === undefined ? null : refusedSaid(last),
  });
}
const refusedSaid = (row: Row): C.CopyRefused =>
  ({
    at: String(row.at),
    why: String(row.why),
    detail: String(row.detail),
    place: row.place === null ? null : Number(row.place),
    shownAt: JSON.parse(String(row.shown_at)),
    stands: JSON.parse(String(row.stands)),
  }) as unknown as C.CopyRefused;

// ---- a copy made ----

type Redacting = {
  readonly document: string;
  readonly removals: readonly C.Removal[];
  readonly copy:
    | { readonly made: "here"; readonly stays: readonly string[] }
    | { readonly made: "by_member"; readonly upload: string };
};
type Made = {
  readonly file: FileKept;
  readonly told: C.CopyTold | null;
  readonly name: string | null;
  readonly mediaType: string | null;
};

// canon:ebkgzt — Redaction produces a derived document that removes data, logged by class and reason
// canon:jxjkb9 — A machine may flag candidates for redaction; carrying it out and approving it are a member's acts
// canon:00hq97 — Lawful but confidential material found on examination may be redacted or expunged
export async function redactRun(state: State, ctx: CallContext, sent: Redacting) {
  const { given } = state;
  // Of a copy made here the redactor refuses what is no place; of one that a member brings nobody else would, nor
  // what lies outside the document (`judge`).
  if (sent.copy.made === "by_member" && removalsRead(sent.removals) === null) return refuse("arguments_malformed");
  const args = { ...sent, removals: sent.removals.map((one) => removalRead(one) ?? one) };
  if (!fits(args.removals)) return refuse("arguments_malformed");
  const judge = () => {
    const refused = actRefused(state, ctx);
    if (refused !== null) return refuse(refused);
    const seen = seenOf(state, ctx, args.document);
    if (seen === null) return refuse("document_unknown");
    if (seen.capture === null || seen.bytes === null) return refuse("nothing_captured");
    if (seen.heldFrom !== null) return notInUse(seen);
    if (args.copy.made === "by_member" && areOutside(state, seen.document, args.removals))
      return refuse("arguments_malformed");
    if (!areReasons(state, ctx, args.document, args.removals)) return refuse("words_malformed");
    return accept({
      seen,
      original: { document: seen.document, sha256: seen.capture, mediaType: seen.mediaType, bytes: seen.bytes },
    });
  };
  const first = judge();
  if (!first.ok) return first;
  const { seen, original } = first.value;
  const { copy } = args;
  // Whatever becomes of this try, an older one is the member's last no longer.
  if (copy.made === "here") state.transact(ctx, (tx) => accept(forgetRefusal(tx, ctx, args.document)));
  const made = copy.made === "here" ? await makeHere(copy.stays) : await broughtBy(copy.upload);
  if (!made.ok) return made;
  const { file, told, name, mediaType } = made.value;
  if (file.capture === original.sha256) return refuse("copy_unchanged");

  const done = state.transact(ctx, (tx) => {
    const judged = judge();
    if (!judged.ok) return judged;
    const redaction = drawn(state) as C.RedactionId;
    const as = {
      as: "waiting_copy",
      document: seen.document,
      copy: redaction,
      // On a device the two must be told apart, or the wrong one is sent on.
      name: name === null ? null : coveredName(name),
      mediaType,
      fetched: false,
    } as const;
    nameFile(given.fileHold, tx, file.capture, as);
    if (copy.made === "by_member") {
      const spent = spendUpload(given.gathering, tx, ctx, copy.upload);
      if (!spent.ok) return spent;
    }
    forgetRefusal(tx, ctx, args.document);
    runIn(
      tx,
      sql`INSERT INTO ${REDACTION} (redaction, n, document, state, removals, made, told, copy, bytes, media_type, by_actor, at) VALUES (${redaction}, ${nextNumber(tx, REDACTION.name)}, ${seen.document}, 'waiting', ${JSON.stringify(args.removals)}, ${copy.made}, ${told === null ? null : JSON.stringify(told)}, ${file.capture}, ${file.bytes}, ${mediaType}, ${ctx.caller}, ${state.instant()})`,
    );
    // What a member covers is covered whatever it was flagged for.
    const places = new Set(args.removals.map(placeOf));
    end(state, tx, ctx, args.document, ({ removal }) => places.has(placeOf(removal)), "taken");
    return accept(redactionHeld(state, ctx, redaction));
  });
  if (done.ok) await armCapture(given.capturing);
  return done;

  async function makeHere(stays: readonly string[]) {
    const files = keptFiles(given.fileHold);
    const read = async (offset: number, length: number) => {
      const bytes = await files.read(original.sha256, offset, length);
      return bytes.ok ? bytes.value : null;
    };
    const redacted =
      given.redactor === null
        ? refuse("kind_not_redacted", { detail: "format", place: null, shownAt: [], stands: [] } as const)
        : await given.redactor(original, read, args.removals, stays);
    if (!redacted.ok) {
      const { code, detail, place, shownAt, stands } = redacted;
      return keepRefusal({ why: code, detail, place, shownAt, stands });
    }
    const { bytes, mediaType: type, leftOut, unsought, stillShown, unread, followed } = redacted.value;
    // More than can be kept with a copy: the member couldn't be told where to look.
    if (bytesIn({ stillShown, unread, unsought, followed }) > TOLD_BYTES_MAX)
      return keepRefusal({ why: "file_unreadable", detail: "too_large", place: null, shownAt: [], stands: [] });
    const kept = await files.keep(only(bytes), null);
    if (!kept.ok) return refuse(notMismatched(kept.code));
    const said: C.CopyTold = { leftOut, unsought, stillShown, unread, followed };
    return accept<Made>({ file: kept.value, told: said, name: seen.name, mediaType: type });
  }
  /** Keeps why the copy was refused, for the member alone, unless the document has gone from them meanwhile. */
  function keepRefusal(refused: Omit<C.CopyRefused, "at">) {
    const { why, detail, place, shownAt, stands } = refused;
    const held = state.transact(ctx, (tx) => {
      const judged = judge();
      if (!judged.ok) return judged;
      forgetRefusal(tx, ctx, args.document);
      runIn(
        tx,
        sql`INSERT INTO ${COPY_REFUSED} (document, member, at, why, detail, place, shown_at, stands) VALUES (${args.document}, ${ctx.caller}, ${state.instant()}, ${why}, ${detail}, ${place}, ${JSON.stringify(shownAt)}, ${JSON.stringify(stands)})`,
      );
      return accept(true);
    });
    return held.ok ? refuse(why) : held;
  }
  /** The member's own copy goes by the original's name and type where it is of the same format, and else by none, since
   *  they would say of it what it is not. */
  async function broughtBy(upload: string) {
    const ready = await uploadReady(given.gathering, ctx, upload);
    if (!ready.ok) return refuse(ready.code);
    const { format } = ready.value;
    const isSame = format !== null && format === keptFiles(given.fileHold).known(original.sha256)?.format;
    const as = isSame ? { name: seen.name, mediaType: seen.mediaType } : { name: null, mediaType: null };
    return accept<Made>({ file: ready.value, told: null, ...as });
  }
}
/** What a copy with parts covered is called as a file: as the original is, and that it is one. */
// canon:ebkgzt — Redaction produces a derived document that removes data, logged by class and reason
const coveredName = (name: string): string => name.replace(/(\.[^.\s/\\]{1,8})?$/, " (parts covered)$1");

/** The most of what the redactor says of a copy that is kept with it. */
const TOLD_BYTES_MAX = 1_000_000;
const forgetRefusal = (tx: Transaction, ctx: CallContext, document: string): void =>
  void runIn(tx, sql`DELETE FROM ${COPY_REFUSED} WHERE document = ${document} AND member = ${ctx.caller}`);
async function* only(bytes: Uint8Array): AsyncIterable<Uint8Array> {
  yield bytes;
}
/** An id that tells nothing. */
function drawn(state: State): string {
  const bytes = new Uint8Array(16);
  state.given.randomness.fill(bytes);
  return [...bytes].map((byte) => byte.toString(16).padStart(2, "0")).join("");
}

const rowOf = (state: State, redaction: string): Row | undefined =>
  state.rows(sql`SELECT * FROM ${REDACTION} WHERE redaction = ${redaction}`)[0];
/** A redaction just written, as its writer sees it. */
function redactionHeld(state: State, ctx: CallContext, redaction: string): C.Redaction {
  const row = rowOf(state, redaction);
  const seen = row === undefined ? null : redactionSeen(state, ctx, row);
  if (seen === null) throw new TypeError("withholding: a redaction just written is not there");
  return seen;
}

// ---- a copy approved ----

/** Why a file given with no digest wasn't kept: never that it is another than it was said to be. */
export function notMismatched<K extends string>(code: K | "digest_mismatch"): Exclude<K, "digest_mismatch"> {
  if (code === "digest_mismatch") throw new TypeError("withholding: a file was held to a digest nobody gave");
  return code as Exclude<K, "digest_mismatch">;
}
/** What a filing of a redacted copy says that is the same whoever has it made. */
export const COPY_FILING = {
  note: null,
  transport: null,
  // Capture gives a copy the letter that its original has.
  letter: null,
  purpose: { question: null, project: null },
  asked: null,
  member: null,
  archiveSave: "declined",
  place: null,
} as const satisfies Partial<DocumentFiling>;
/** What kind of evidence a document is, as the first arrival of it that the call may see says. */
export const evidenceOf = (state: State, ctx: CallContext, document: string, capture: Sha256Hex) =>
  receiptsOf(state.given.provenance, ctx, capture).find((one) => one.document === document)?.evidence ?? "document";

// canon:8rmqvz — The unredacted original stays in the team as it is, and only the redacted copy leaves
// canon:72kdx3 — A member who receives material in confidence may limit the material itself to named projects, and may share it with more projects or open it to the team later
export async function approveRun(
  state: State,
  ctx: CallContext,
  args: { readonly redaction: string; readonly copyTo: "team" | "as_original"; readonly reason: string },
) {
  const { given } = state;
  const judge = () => {
    const refused = actRefused(state, ctx);
    if (refused !== null) return refuse(refused);
    const row = rowOf(state, args.redaction);
    const held = row === undefined ? null : redactionSeen(state, ctx, row);
    const original = held === null ? null : seenOf(state, ctx, held.document);
    if (row === undefined || held === null || original?.capture == null) return refuse("redaction_unknown");
    if (held.approved !== null) return refuse("redaction_approved");
    if (held.heldFrom !== null) return refuse("copy_not_in_use", { heldFor: held.heldFrom });
    const opens = args.copyTo === "team" && original.limitedTo !== null;
    if (opens && !mayOpen(state, ctx, held.document).caller) return refuse("not_the_receiver");
    if (!isKept(state, ctx, held.document, args.reason)) return refuse("words_malformed");
    return accept({ held, original, capture: original.capture, mediaType: row.media_type });
  };
  const first = judge();
  if (!first.ok) return first;
  const file = keptFiles(given.fileHold).known(first.value.held.copy);
  if (file === null) return refuse("files_unavailable");
  const ready = await readyFile(given.captureHold, file, null);
  if (!ready.ok) return refuse(ready.code);

  const done = state.transact(ctx, (tx) => {
    const judged = judge();
    if (!judged.ok) return judged;
    const { held, original, capture, mediaType } = judged.value;
    const { document, removals, made } = held;
    const withheld = removals.map((one) => ({ class: one.class, reason: one.reason }));
    const isLimited = original.limitedTo !== null;
    const filed = fileDocument(given.captureHold, tx, ctx, ready.value, {
      ...COPY_FILING,
      // The copy keeps no name of its own, which would outlive the original, or tell of it to who can't see it: capture
      // tells it by the original's name while a call sees that. Nor is it said who weighed what is limited.
      name: null,
      mediaType: mediaType === null || mediaType === undefined ? null : String(mediaType),
      observed: {
        route: "redacted",
        original: capture,
        originalDocument: document,
        made,
        madeBy: held.by,
        madeAt: held.at,
        removed: withheld,
      },
      evidence: evidenceOf(state, ctx, document, capture),
      weighing:
        isLimited && original.weighing.by !== null ? { ...original.weighing, by: ctx.caller } : original.weighing,
      limitedTo: args.copyTo === "team" ? null : "as_source",
      heldOpenly: "refuse",
      copy: { withheld, made, leftOut: held.told?.leftOut ?? [] },
    });
    if (!filed.ok) {
      if (filed.code === "held_openly" || filed.code === "letter_as_sent") return refuse(filed.code, itemsIn(filed));
      // Every arrival of the original is kept from the caller, so nothing of it can be stated to them.
      if (filed.code === "document_unknown") return refuse(filed.code);
      throw new TypeError(`withholding: an approved copy wasn't filed (${filed.code})`);
    }
    const became = filed.value.document;
    copyFiled(tx, args.redaction, became);
    letFilesGo(given.fileHold, tx, { document, as: "waiting_copy", copy: args.redaction }, null);
    runIn(tx, sql`UPDATE ${REDACTION} SET state = 'approved' WHERE redaction = ${args.redaction}`);
    runIn(
      tx,
      sql`INSERT INTO ${APPROVAL} (redaction, document, by_actor, at, reason) VALUES (${args.redaction}, ${became}, ${ctx.caller}, ${state.instant()}, ${args.reason})`,
    );
    return accept(redactionHeld(state, ctx, args.redaction));
  });
  if (done.ok) await armCapture(given.capturing);
  return done;
}
