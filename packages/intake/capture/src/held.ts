// What the record holds of a document, as the call may see it: the document, what repeats it, its versions, how it
// came, its parts and an archive's files, and the captures still held.
import type { Id, Instant, Outcome, Sha256Hex } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import { type Actor, type Row, sql } from "@civicsmith/kernel-store";
import type {
  AddressVersion,
  ArchiveEntry,
  ArchiveRefused,
  ArchiveWaits,
  Arrived,
  CaptureFeedPosition,
  CapturePage,
  Capturing,
  DocumentFacts,
  DocumentUnknown,
  EntryState,
  HeldCapture,
  HeldDocument,
  HeldFrom,
  InformationId,
  InformationState,
  NotAnArchive,
  NotInABatch,
  ObservationNoted,
  PagePart,
  PartNotHeld,
  PositionMalformed,
  PurposeUnknown,
  SetAside,
  SourceStatus,
  Transport,
  WeighingHeld,
} from "../contract.ts";
import { arrivalsAt, keyOf, versionsOf } from "./address.ts";
import { viewOf } from "./bundle.ts";
import { noteOf } from "./grade.ts";
import { accept, refuse } from "./outcome.ts";
import { completenessOf } from "./parts.ts";
import {
  documentRow,
  limitedTo,
  purposeTold,
  seenByAllWhoSee,
  seenId,
  seenRow,
  sees,
  seesProject,
  seesQuestion,
  useOf,
} from "./sight.ts";
import { CaptureState, idOf } from "./state.ts";
import {
  ARCHIVE,
  ARRIVAL,
  ASIDE,
  ASKED_FOR,
  CHANGED,
  DIGEST,
  DOCUMENT,
  ENTRY,
  JUDGED,
  PART,
  REQUEST,
  WEIGHING,
} from "./tables.ts";
import { flagOf, json, jsonOrNull, numberOrNull, pageOf, textOrNull } from "./values.ts";

type Read<T, C extends string> = Outcome<T, C>;

// ---- a document ----

/** Why a file that is no document's own capture is out of use, or `null` where it is in use. */
// canon:81qzj2 — Nothing captured is read, searched, cited or published until it has a file safety verdict
export function fileHeldFrom(state: CaptureState, document: string, capture: Sha256Hex): HeldFrom | null {
  const reader = state.slots.use;
  if (reader === null) return "uses_unreadable";
  try {
    const answer = reader(document as Id<string>, [capture]);
    if (answer.use === "released") return null;
    return answer.use === "held" && typeof answer.code === "string" ? answer.code : "uses_unreadable";
  } catch {
    return "uses_unreadable";
  }
}

/** The weighing a document carries: the latest given, or a supporting fact by nobody. */
// canon:rwrmga — Every submission carries its classification and its criticality
export function weighingOf(state: CaptureState, document: string): WeighingHeld {
  const row = state.row(sql`SELECT * FROM ${WEIGHING} WHERE document = ${document} ORDER BY turn DESC LIMIT 1`);
  if (row === null) return { classification: "fact", criticality: "supporting", by: null };
  return {
    classification: String(row.classification) as WeighingHeld["classification"],
    criticality: String(row.criticality) as WeighingHeld["criticality"],
    by: textOrNull<Actor>(row.by_member),
  };
}

/** That a document is set aside, or `null`. */
export function asideOf(state: CaptureState, document: string): SetAside | null {
  const row = state.row(sql`SELECT * FROM ${ASIDE} WHERE document = ${document} ORDER BY turn DESC LIMIT 1`);
  if (row === null || row.act !== "set_aside") return null;
  return { by: String(row.by_member) as Actor, at: String(row.at) as Instant, reason: String(row.reason) };
}

/** The earliest document one repeats: the same but for what is rebuilt on every response, and seen by everyone who
 *  sees this one. */
// canon:s4ekap — Byte-identical content is corroboration on the one entry, never a second review item
// canon:0khz0t — Duplicate detection and change comparison use the stable digest, not the raw hash
export function repeated(state: CaptureState, document: string): string | null {
  const own = state.row(
    sql`SELECT g.rendition, g.method, d.seq FROM ${DIGEST} g JOIN ${DOCUMENT} d ON d.document = g.document WHERE g.document = ${document}`,
  );
  if (own === null) return null;
  const earlier = state.rows(
    sql`SELECT d.document FROM ${DIGEST} g JOIN ${DOCUMENT} d ON d.document = g.document WHERE g.rendition = ${String(own.rendition)} AND g.method = ${String(own.method)} AND d.seq < ${Number(own.seq)} ORDER BY d.seq`,
  );
  for (const row of earlier) if (seenByAllWhoSee(state, document, String(row.document))) return String(row.document);
  return null;
}

/** The words a stranger sent with a document first, or `null`. */
// canon:jgsbj4 — The knocker's note travels with the capture as their words; their contact detail never leaves the inbox
export const noteWith = (state: CaptureState, document: string): string | null =>
  textOrNull(
    state.row(sql`SELECT note FROM ${ARRIVAL} WHERE document = ${document} AND note IS NOT NULL ORDER BY turn LIMIT 1`)
      ?.note,
  );

/** The documents that repeat one, newest first, whoever may see them. */
function repeating(state: CaptureState, document: string): readonly string[] {
  const own = state.row(sql`SELECT rendition, method FROM ${DIGEST} WHERE document = ${document}`);
  if (own === null) return [];
  return state
    .rows(
      sql`SELECT d.document FROM ${DIGEST} g JOIN ${DOCUMENT} d ON d.document = g.document WHERE g.rendition = ${String(own.rendition)} AND g.method = ${String(own.method)} AND g.document <> ${document} ORDER BY d.seq DESC`,
    )
    .map((row) => String(row.document))
    .filter((other) => repeated(state, other) === document);
}

/** A document as the call, which was found to see it, is told it. */
export function heldOf(state: CaptureState, ctx: CallContext, row: Row): HeldDocument {
  const document = idOf<"INFO">(row.document);
  const view = viewOf(state, ctx, document);
  if (view === null) throw new TypeError("capture: a document the call sees has no bundle it may read");
  const parent = textOrNull(row.parent);
  const madeFrom = (made: string): InformationId | null =>
    parent !== null && row.made === made ? seenId(state, ctx, parent) : null;
  const earlier = repeated(state, document);
  const status = textOrNull<SourceStatus["status"]>(row.source_status);
  return {
    document,
    capture: textOrNull<Sha256Hex>(row.capture),
    bytes: numberOrNull(row.bytes),
    uncaptured: textOrNull(row.uncaptured),
    name: textOrNull(row.name),
    mediaType: textOrNull(row.media_type),
    note: noteWith(state, document),
    address: textOrNull(row.address),
    addressCut: Number(row.address_cut) === 1,
    entered: String(row.entered) as Instant,
    state: String(view.state) as InformationState,
    setAside: asideOf(state, document),
    weighing: weighingOf(state, document),
    grade: noteOf(state, ctx, document),
    page: completenessOf(state, row),
    source: status === null ? null : { status, at: String(row.source_at) as Instant },
    heldFrom: useOf(state, ctx, document)?.heldFor ?? null,
    limitedTo: view.restrictedTo,
    cutFrom: madeFrom("container"),
    servedWith: madeFrom("page"),
    redactedFrom: madeFrom("redacted"),
    redacted: jsonOrNull<NonNullable<HeldDocument["redacted"]>>(row.redacted),
    repeats: earlier === null ? null : seenId(state, ctx, earlier),
    repeatedBy: repeating(state, document).filter((other) => sees(state, ctx, other)).length,
  };
}

/** The most documents one internal read is asked of. */
const DOCUMENTS_MAX = 200;

function mustFit(documents: readonly unknown[]): void {
  if (documents.length > DOCUMENTS_MAX) throw new TypeError(`capture: a read is of ${DOCUMENTS_MAX} documents at most`);
}

export function heldDocuments(
  capturing: Capturing,
  ctx: CallContext,
  documents: readonly Id<string>[],
): readonly (HeldDocument | null)[] {
  mustFit(documents);
  const state = CaptureState.of(capturing);
  return documents.map((document) => {
    const row = seenRow(state, ctx, document);
    return row === null ? null : heldOf(state, ctx, row);
  });
}

/** The state a document stands in, by the acts that moved it, which are here whoever asks and while it is removed. */
// canon:p8n46s — Verifying a captured item is a named member's act
function standingOf(state: CaptureState, document: string): InformationState {
  const acts = state.rows(sql`SELECT act FROM ${JUDGED} WHERE document = ${document}`).map(({ act }) => String(act));
  return acts.includes("retired") ? "retired" : acts.includes("released") ? "verified" : "collected";
}

export function documentFacts(
  capturing: Capturing,
  documents: readonly Id<string>[],
): readonly (DocumentFacts | null)[] {
  mustFit(documents);
  const state = CaptureState.of(capturing);
  return documents.map((document) => {
    const row = documentRow(state, document);
    return row === null
      ? null
      : {
          document: idOf<"INFO">(document),
          name: textOrNull(row.name),
          address: textOrNull(row.address),
          addressCut: Number(row.address_cut) === 1,
          state: standingOf(state, document),
          setAside: asideOf(state, document) !== null,
          entered: String(row.entered) as Instant,
          limitedTo: limitedTo(state, document),
        };
  });
}

export const documentsAt = (capturing: Capturing, address: string): readonly InformationId[] =>
  versionsOf(arrivalsAt(CaptureState.of(capturing), keyOf(address))).map(({ document }) => idOf<"INFO">(document));

export function factsChanged(capturing: Capturing, after: CaptureFeedPosition | null, limit: number) {
  const most = Number.isInteger(limit) && limit > 0 ? Math.min(limit, 1000) : 1;
  const changed = CaptureState.of(capturing)
    .rows(sql`SELECT * FROM ${CHANGED} WHERE position > ${after ?? 0} ORDER BY position LIMIT ${most}`)
    .map((row) => ({
      position: Number(row.position) as CaptureFeedPosition,
      document: idOf<"INFO">(row.document),
    }));
  return { changed, next: changed.at(-1)?.position ?? after };
}

// canon:53wxrc — A sweep's breadth budget is part of its ratified definition and has three parts
export function stillWaiting(capturing: Capturing, documents: readonly Id<string>[]): number | null {
  mustFit(documents);
  const state = CaptureState.of(capturing);
  try {
    return [...new Set(documents)].filter(
      (document) =>
        documentRow(state, document) !== null &&
        standingOf(state, document) === "collected" &&
        asideOf(state, document) === null &&
        repeated(state, document) === null,
    ).length;
  } catch {
    return null;
  }
}

/** Whether a document held at an address came by a member's own act made since an instant. An act is dated by its asking,
 *  so a capture asked for before then and made since is none. */
export function broughtByMember(capturing: Capturing, address: string, since: Instant): boolean {
  const state = CaptureState.of(capturing);
  const key = keyOf(address);
  // Every instant kept here is written to the millisecond.
  const from = new Date(since).toISOString();
  const [asked] = state.rows(
    sql`SELECT r.request FROM ${REQUEST} r JOIN ${DOCUMENT} d ON d.document = r.document WHERE r.address_key = ${key} AND r.asker = 'member' AND r.asked >= ${from} LIMIT 1`,
  );
  if (asked !== undefined) return true;
  const [brought] = state.rows(
    sql`SELECT arrival FROM ${ARRIVAL} WHERE address_key = ${key} AND came IN ('given', 'own_browser') AND at >= ${from} LIMIT 1`,
  );
  return brought !== undefined;
}

/** Where a page of documents goes on from: after the one last told, which is one the call may see. */
// canon:m3nb22 — A count is a disclosure
const placeOf = (state: CaptureState, ctx: CallContext, after: string | null, start: number): number | null => {
  if (after === null) return start;
  const row = seenRow(state, ctx, after);
  return row === null ? null : Number(row.seq);
};

export function repeatsOf(
  state: CaptureState,
  ctx: CallContext,
  document: string,
  after: string | null,
  limit: number,
): Read<CapturePage<InformationId>, DocumentUnknown | PositionMalformed> {
  if (seenRow(state, ctx, document) === null) return refuse("document_unknown");
  const from = placeOf(state, ctx, after, Number.MAX_SAFE_INTEGER);
  if (from === null) return refuse("position_malformed");
  const later = repeating(state, document).filter((other) => Number(documentRow(state, other)?.seq) < from);
  return accept(
    pageOf(
      later,
      limit,
      (other) => seenId(state, ctx, other),
      (other) => other,
    ),
  );
}

// canon:02fp31 — See the versions the record holds of one address
// canon:m3nb22 — A count is a disclosure
export function heldAt(
  state: CaptureState,
  ctx: CallContext,
  at: { readonly address: string } | { readonly capture: string },
  after: string | null,
  limit: number,
): Read<CapturePage<AddressVersion>, PositionMalformed> {
  const rows =
    "address" in at
      ? arrivalsAt(state, keyOf(at.address))
      : state.rows(
          sql`SELECT a.*, d.capture, d.seq FROM ${ARRIVAL} a JOIN ${DOCUMENT} d ON d.document = a.document WHERE d.capture = ${at.capture} ORDER BY a.arrival`,
        );
  const versions = versionsOf(rows);
  const start = after === null ? 0 : versions.findIndex(({ document }) => document === after) + 1;
  if (after !== null && (start === 0 || !sees(state, ctx, after))) return refuse("position_malformed");
  return accept(
    pageOf(
      versions.slice(start),
      limit,
      ({ document, capture, by, first, last }): AddressVersion | null => {
        const id = seenId(state, ctx, document);
        if (id === null) return null;
        const earlier = repeated(state, document);
        return {
          document: id,
          capture: capture as Sha256Hex,
          at: first as Instant,
          last: last as Instant,
          by,
          cut: Number(documentRow(state, document)?.address_cut) === 1,
          repeats: earlier === null ? null : seenId(state, ctx, earlier),
        };
      },
      ({ document }) => document,
    ),
  );
}

/** Where a page of a document's own numbered rows goes on from. */
const turnOf = (after: string | null, start: number): number | null => {
  if (after === null) return start;
  return /^\d{1,15}$/.test(after) ? Number(after) : null;
};

// canon:wb1a0r — Observation
export function observationsOf(
  state: CaptureState,
  ctx: CallContext,
  document: string,
  after: string | null,
  limit: number,
): Read<CapturePage<ObservationNoted>, DocumentUnknown | PositionMalformed> {
  if (seenRow(state, ctx, document) === null) return refuse("document_unknown");
  const from = turnOf(after, Number.MAX_SAFE_INTEGER);
  if (from === null) return refuse("position_malformed");
  const rows = state.rows(
    sql`SELECT turn, at, route, note, confirmed FROM ${ARRIVAL} WHERE document = ${document} AND turn > 1 AND turn < ${from} ORDER BY turn DESC`,
  );
  return accept(
    pageOf(
      rows,
      limit,
      (row) => ({
        at: String(row.at) as Instant,
        route: String(row.route) as ObservationNoted["route"],
        note: textOrNull(row.note),
        confirmed: String(row.confirmed) as ObservationNoted["confirmed"],
      }),
      (row) => String(row.turn),
    ),
  );
}

export function transportOf(
  capturing: Capturing,
  ctx: CallContext,
  document: Id<string>,
): Read<readonly Transport[], DocumentUnknown> {
  const state = CaptureState.of(capturing);
  if (seenRow(state, ctx, document) === null) return refuse("document_unknown");
  return accept(
    state
      .rows(
        sql`SELECT transport FROM ${ARRIVAL} WHERE document = ${document} AND receipt = 1 AND transport IS NOT NULL ORDER BY turn`,
      )
      .map((row) => json<Transport>(row.transport)),
  );
}

// canon:d5fzkw — Source and disclosure
export const arrivalsOf = (capturing: Capturing, document: Id<string>): readonly Arrived[] =>
  CaptureState.of(capturing)
    .rows(sql`SELECT * FROM ${ARRIVAL} WHERE document = ${document} ORDER BY turn`)
    .map((row) => ({
      at: String(row.at) as Instant,
      by: textOrNull<Actor>(row.by_member),
      came: String(row.came) as Arrived["came"],
      from: textOrNull(row.from_document) as Arrived["from"],
      signedIn: flagOf(row.signed_in),
    }));

// ---- a page's parts ----

export function partsOf(
  state: CaptureState,
  ctx: CallContext,
  document: string,
  after: string | null,
  limit: number,
): Read<CapturePage<PagePart>, DocumentUnknown | PositionMalformed> {
  if (seenRow(state, ctx, document) === null) return refuse("document_unknown");
  const from = turnOf(after, -1);
  if (from === null) return refuse("position_malformed");
  const rows = state.rows(sql`SELECT * FROM ${PART} WHERE document = ${document} AND place > ${from} ORDER BY place`);
  return accept(
    pageOf(
      rows,
      limit,
      (row): PagePart => {
        const capture = textOrNull<Sha256Hex>(row.capture);
        const filed = textOrNull(row.filed);
        return {
          address: String(row.address),
          kind: String(row.kind) as PagePart["kind"],
          held: capture === null ? null : { capture, bytes: Number(row.bytes), mediaType: textOrNull(row.media_type) },
          why: textOrNull<PartNotHeld>(row.why),
          reused: Number(row.reused) === 1,
          document: filed === null ? null : seenId(state, ctx, filed),
          heldFrom: capture === null ? null : fileHeldFrom(state, document, capture),
        };
      },
      (row) => String(row.place),
    ),
  );
}

// ---- an archive's files ----

const ENTRY_STATES: readonly EntryState["entry"][] = ["filed", "already_held", "not_filed", "no_file", "waiting"];

type Entries = {
  readonly counts: Readonly<Record<EntryState["entry"], number>>;
  readonly refused: { readonly why: ArchiveRefused; readonly limit: number | null } | null;
  readonly waits: ArchiveWaits | null;
  readonly entries: CapturePage<ArchiveEntry>;
};

/** Where an entry stands, as the call may see it. A file whose document is gone, or is one the call may not see, is told
 *  as its archive told it: the entry is the archive's own statement, and names no document. */
function entryState(state: CaptureState, ctx: CallContext, row: Row): EntryState {
  switch (row.state) {
    case "filed":
    case "already_held":
      return { entry: row.state, document: seenId(state, ctx, row.filed) };
    case "not_filed":
      return {
        entry: "not_filed",
        why: String(row.why) as Extract<EntryState, { readonly entry: "not_filed" }>["why"],
        limit: numberOrNull(row.limit_is),
      };
    case "no_file":
      return {
        entry: "no_file",
        what: String(row.why) as Extract<EntryState, { readonly entry: "no_file" }>["what"],
      };
    default:
      return { entry: "waiting" };
  }
}

// canon:2r9zeb — Archive
// canon:k2b07q — An archive that needs more memory than the main program has is read in a container, and until then waits and says so
export function archiveEntries(
  state: CaptureState,
  ctx: CallContext,
  document: string,
  which: EntryState["entry"] | null,
  after: string | null,
  limit: number,
): Read<Entries, DocumentUnknown | NotAnArchive | PositionMalformed> {
  if (seenRow(state, ctx, document) === null) return refuse("document_unknown");
  const archive = state.row(sql`SELECT * FROM ${ARCHIVE} WHERE document = ${document}`);
  if (archive === null) return refuse("not_an_archive");
  const from = turnOf(after, -1);
  if (from === null) return refuse("position_malformed");
  const rows = state.rows(sql`SELECT * FROM ${ENTRY} WHERE document = ${document} ORDER BY place`);
  const told = rows.map((row) => ({ row, stands: entryState(state, ctx, row) }));
  const counts = Object.fromEntries(
    ENTRY_STATES.map((one) => [one, told.filter(({ stands }) => stands.entry === one).length]),
  ) as Entries["counts"];
  const since = String(archive.since) as Instant;
  return accept({
    counts,
    refused:
      archive.state === "refused"
        ? { why: String(archive.why) as ArchiveRefused, limit: numberOrNull(archive.limit_is) }
        : null,
    waits:
      archive.state === "waiting"
        ? { why: "not_opened", since }
        : archive.state === "memory"
          ? { why: "needs_memory", since }
          : null,
    entries: pageOf(
      told.filter(({ row, stands }) => Number(row.place) > from && (which === null || stands.entry === which)),
      limit,
      ({ row, stands }): ArchiveEntry => ({
        index: Number(row.place),
        name: String(row.name),
        bytes: Number(row.bytes),
        state: stands,
      }),
      ({ row }) => String(row.place),
    ),
  });
}

// ---- captures still held ----

/** Why a document may not be released with others. */
// canon:g4rm4t — Crucial or contested material is never released in a batch, and is shown as not eligible with the reason
export function notInABatch(state: CaptureState, ctx: CallContext, document: string): readonly NotInABatch[] {
  const why: NotInABatch[] = [];
  if (weighingOf(state, document).criticality === "crucial") why.push("crucial");
  let contested: boolean | null = null;
  try {
    contested = state.slots.contested?.(ctx, document as Id<string>) ?? null;
  } catch {
    contested = null;
  }
  if (contested === null) why.push("contested_unread");
  else if (contested) why.push("contested");
  return why;
}

/** The documents a document was made from by cutting, the nearest first, itself before them. */
function* outward(state: CaptureState, row: Row): Generator<Row> {
  let at: Row | null = row;
  for (let depth = 0; at !== null && depth < 10; depth += 1) {
    yield at;
    at = at.made === "container" && at.parent !== null ? documentRow(state, String(at.parent)) : null;
  }
}

type Whose = { readonly member: Actor } | { readonly project: string } | { readonly question: string } | null;

/** Whether a document is among those listed for a member, a project or a question: it was captured for it, or the
 *  archive it was cut from was. */
function isFor(state: CaptureState, row: Row, whose: Whose): boolean {
  if (whose === null) return true;
  if ("member" in whose) return row.brought_by === whose.member;
  for (const outer of outward(state, row)) {
    const document = String(outer.document);
    const asked = state.row(
      "project" in whose
        ? sql`SELECT turn FROM ${ASKED_FOR} WHERE document = ${document} AND project = ${whose.project}`
        : sql`SELECT turn FROM ${ASKED_FOR} WHERE document = ${document} AND question = ${whose.question}`,
    );
    if (asked !== null) return true;
  }
  return false;
}

// canon:1zj258 — Captures still held are listed per member and per project, each with its age, and never notified
// canon:ceh9dm — A question the viewer may not see is withheld whole from the list
// canon:c6h4j6 — From the list a member acts on several captures together, and nothing is ticked in advance
export function heldCaptures(
  state: CaptureState,
  ctx: CallContext,
  whose: Whose,
  which: "held" | "set_aside",
  after: string | null,
  limit: number,
): Read<CapturePage<HeldCapture>, PurposeUnknown | PositionMalformed> {
  if (whose !== null && "project" in whose && !seesProject(state, ctx, whose.project)) return refuse("purpose_unknown");
  if (whose !== null && "question" in whose && !seesQuestion(state, ctx, whose.question))
    return refuse("purpose_unknown");
  const from = placeOf(state, ctx, after, 0);
  if (from === null) return refuse("position_malformed");
  /** Whether a document is an item of this list by itself. */
  const isListed = (row: Row): boolean => {
    const document = String(row.document);
    if (!isFor(state, row, whose)) return false;
    const view = viewOf(state, ctx, document);
    if (view === null || String(view.state) !== "collected") return false;
    if ((asideOf(state, document) !== null) !== (which === "set_aside")) return false;
    return repeated(state, document) === null;
  };
  const stands = (row: Row): boolean => {
    if (!isListed(row)) return false;
    const [, ...outer] = outward(state, row);
    return !outer.some((one) => isListed(one));
  };
  const rows = eachDocument(state, from);
  return accept(
    pageOf(
      rows,
      limit,
      (row) => (stands(row) ? captureHeld(state, ctx, row, isListed) : null),
      (row) => String(row.document),
    ),
  );
}

/** Every document after a place, the longest held first, read a few at a time. */
function* eachDocument(state: CaptureState, from: number): Generator<Row> {
  for (let at = from; ; ) {
    const rows = state.rows(sql`SELECT * FROM ${DOCUMENT} WHERE seq > ${at} ORDER BY seq LIMIT 100`);
    yield* rows;
    const last = rows.at(-1);
    if (last === undefined || rows.length < 100) return;
    at = Number(last.seq);
  }
}

function captureHeld(state: CaptureState, ctx: CallContext, row: Row, isListed: (row: Row) => boolean): HeldCapture {
  const document = String(row.document);
  const by = String(row.captured_by) as Actor;
  const member = String(row.brought_by) as Actor;
  const askedFor = state
    .rows(sql`SELECT * FROM ${ASKED_FOR} WHERE document = ${document} ORDER BY turn`)
    .flatMap((asked) => {
      const purpose = purposeTold(state, ctx, asked);
      return purpose.question === null && purpose.project === null
        ? []
        : [{ ...purpose, asker: String(asked.asker) as Actor }];
    });
  const inside = (outer: string): number =>
    state
      .rows(sql`SELECT * FROM ${DOCUMENT} WHERE parent = ${outer} AND made = 'container'`)
      .reduce((sum, one) => sum + (isListed(one) ? 1 : 0) + inside(String(one.document)), 0);
  return {
    held: heldOf(state, ctx, row),
    by,
    onBehalfOf: by === member ? null : member,
    askedFor,
    notInABatch: notInABatch(state, ctx, document),
    filesHeld: inside(document),
  };
}
