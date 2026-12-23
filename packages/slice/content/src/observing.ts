// A member's own account of what they saw or heard: recorded, read, opened to the team, taken back, and expunged.
import { bounds, type DateTime, isCalendarDate, parseEdtf } from "@civicsmith/found-civil-time";
import type { ContentAddress } from "@civicsmith/found-passages";
import type { PositionMalformed, WordsMalformed } from "@civicsmith/intake-capture";
import {
  type Id,
  type Instant,
  instantAt,
  type JsonValue,
  type Outcome,
  type Sha256Hex,
  writeDocument,
} from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import {
  type BundleView,
  cascade,
  deleteBundle,
  expungeHistory,
  type GivenFile,
  promote,
  type ReleaseJudge,
  readBundle,
  releaseRestriction,
} from "@civicsmith/kernel-record";
import {
  type Actor,
  askHold,
  type ExpungeGround,
  type GroundIncomplete,
  type HoldAnswer,
  type HoldInPlace,
  type HoldUnknown,
  type Row,
  sql,
  type Transaction,
} from "@civicsmith/kernel-store";
import type { DraftMark } from "@civicsmith/kernel-work";
import type {
  AccountMalformed,
  ContentPage,
  Contents,
  DemandKindUnlisted,
  ExpungedPosition,
  NotAnOwner,
  NotTheAuthor,
  ObservationExpunged,
  ObservationId,
  ObservationShown,
  ObservationStated,
  ObservationText,
  ObservationUnknown,
  ObservedAtAhead,
  ObservedAtUnreadable,
  OpenAlready,
  ProjectNotJoined,
  Relays,
  WithdrawnAlready,
} from "../contract.ts";
import { wordsKept } from "./content.ts";
import { forgetRows } from "./forget.ts";
import { OBSERVATION_TYPE } from "./ids.ts";
import { accept, refuse } from "./outcome.ts";
import { type Making, makePiece } from "./pieces.ts";
import { accountParts, NO_FACTS, orderOf, WHOLE } from "./places.ts";
import { withdrawnOf } from "./standing.ts";
import { add, ContentState, nextPosition } from "./state.ts";
import { EXPUNGED, OBSERVED, OBSERVED_OPENED, OBSERVED_WITHDRAWN } from "./tables.ts";
import {
  CONTENT_PAGE_MAX,
  FEED_MOST,
  headOf,
  isKeepable,
  json,
  jsonOrNull,
  limitOf,
  OBSERVATION_MAX,
  pageOf,
  plain,
  said,
  textOrNull,
  written,
  writtenOrNull,
} from "./values.ts";
import { observedRow, Viewer } from "./viewer.ts";
import { gather } from "./words.ts";

/** The path of the file an account's words are kept in, which is its capture. */
const ACCOUNT_PATH = "account.txt";

// ---- when it was ----

const FORMS: readonly (readonly [DateTime["precision"], RegExp])[] = [
  ["day", /^\d{4}-\d{2}-\d{2}$/],
  ["minute", /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}$/],
  ["second", /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}$/],
];

/** The zone the team's jurisdiction keeps, or `null` where it states none. */
function zoneOf(state: ContentState): string | null {
  const zone = state.given.jurisdiction().view.time_zone as { readonly value?: unknown } | null | undefined;
  return typeof zone?.value === "string" ? zone.value : null;
}

/** A date from outside, to the precision it is written at: a day, a minute or a second, or a span of dates as EDTF
 *  writes one, read in the team's own zone where it states none; or `null` where it is none. */
function dateOf(value: JsonValue, zone: string | null): DateTime | null {
  const given = typeof value === "string" ? { value } : value;
  if (typeof given !== "object" || given === null || Array.isArray(given)) return null;
  const { value: text, precision = null, zone: own = zone, ...more } = given as { readonly [key: string]: JsonValue };
  if (typeof text !== "string" || typeof own !== "string" || Object.keys(more).length > 0) return null;
  const read = FORMS.find(([, form]) => form.test(text))?.[0] ?? "edtf";
  if (precision !== null && precision !== read && precision !== "edtf") return null;
  const date: DateTime = { value: text, precision: precision === "edtf" ? "edtf" : read, zone: own };
  if (date.precision === "edtf" ? "refused" in parseEdtf(text) : !isCalendarDate(text.slice(0, 10))) return null;
  return "refused" in bounds(date) ? null : date;
}

/** Whether a date begins after the present. One with no known beginning does not. */
function isAhead(date: DateTime, now: number): boolean {
  const span = bounds(date);
  return !("refused" in span) && span.earliest !== null && Date.parse(span.earliest) > now;
}

// ---- recording ----

const front = (at: Instant, author: Actor, references: readonly never[] = []): string =>
  writeDocument(
    {
      id: "OBS-0000",
      object_type: OBSERVATION_TYPE,
      schema: `${OBSERVATION_TYPE}@1`,
      title: "observation",
      current_state: "recorded",
      prior_state: null,
      created: at,
      last_updated: at,
      // canon:zqz560 — A member's firsthand observation is evidence, graded as testimony at D
      produced_by: author,
      group: null,
      references,
      state_history: [],
      annotations_open: 0,
      reeval_pending: false,
      visuals: [],
    } as Parameters<typeof writeDocument>[0],
    "",
  );

/** The file an account is kept in: its id and when it was observed, a blank line, and its words as they were written. */
const accountFile = (observation: string, date: DateTime, words: string): string =>
  `${observation}\n${date.value} (${date.precision}, ${date.zone})\n\n${words}`;

type RecordRefused = ProjectNotJoined | AccountMalformed | ObservedAtUnreadable | ObservedAtAhead | WordsMalformed;

const relaysHold = (relays: Relays): boolean => relays === null || relays === "unnamed" || said(relays.named);

// canon:zqz560 — A member's firsthand observation is evidence, graded as testimony at D
// canon:wtjztg — The evidence stays shared, with named exceptions
export function recordObservation(
  state: ContentState,
  ctx: CallContext,
  stated: ObservationStated,
): Outcome<ObservationShown, RecordRefused> {
  const { words, where, basis, relays, project, draft } = stated;
  if (project !== null && !isJoined(state, ctx, project)) return refuse("project_not_joined");
  if (!isKeepable(words, OBSERVATION_MAX)) return refuse("account_malformed");
  const date = dateOf(stated.observedAt, zoneOf(state));
  if (date === null) return refuse("observed_at_unreadable");
  if (isAhead(date, state.now())) return refuse("observed_at_ahead");
  if (!said(basis) || (where !== null && !said(where)) || !relaysHold(relays)) return refuse("words_malformed");
  const observation = state.write(ctx.caller, (tx) => {
    const { bundle, capture } = keepAccount(state, tx, ctx, stated, date);
    const making: Making = {
      document: bundle,
      capture,
      place: WHOLE,
      rests: "own",
      chain: null,
      unchecked: null,
      order: orderOf(WHOLE, NO_FACTS),
      reading: null,
    };
    // canon:rg6180 — Content comes into being on the first reference to it; searching creates none
    const address = makePiece(tx, making, gather(accountParts(words, WHOLE, draft !== null), WHOLE), "system");
    add(tx, OBSERVED, {
      document: bundle,
      author: ctx.caller,
      at: state.instant(),
      ms: state.now(),
      observed_at: written(date),
      seen_where: where,
      basis,
      relays: writtenOrNull(relays),
      draft: writtenOrNull(draft),
      capture,
      address,
    });
    return bundle;
  });
  return accept(shownObservation(state, ctx, observation));
}

/** Whether the caller takes part in a project. */
export function isJoined(state: ContentState, ctx: CallContext, project: string): boolean {
  const position = state.given.position(ctx, project as Id<string>);
  return position === "joined" || position === "owner";
}

/** Writes an account's bundle, limited to its project where it has one, and then its file, which holds the id the
 *  record gave it. */
function keepAccount(
  state: ContentState,
  tx: Transaction,
  ctx: CallContext,
  { words, project }: ObservationStated,
  date: DateTime,
): { readonly bundle: Id<string>; readonly capture: Sha256Hex } {
  const { record } = state.given;
  const file = (path: string, text: string): GivenFile => ({ held: "inline", path, text, sha256: null });
  const document = file("bundle.md", front(instantAt(state.now(), "second"), ctx.caller));
  const made = promote(record, tx, ctx, {
    target: {
      create: OBSERVATION_TYPE,
      year: new Date(state.now()).getUTCFullYear(),
      slug: null,
      ...(project === null ? {} : { restrictedTo: [project as Id<string>] }),
    },
    writer: { writer: "authored" },
    files: [document],
    resolves: [],
  });
  if (!made.ok || made.value.landed !== "promoted") throw refusedBy(made);
  const { bundle, version } = made.value;
  const view = readBundle(record, ctx, bundle);
  if (!view.ok) throw new TypeError(`content: an observation just made is not held (${view.code})`);
  const kept = promote(record, tx, ctx, {
    target: { bundle, base: version },
    writer: { writer: "authored" },
    files: [file("bundle.md", rewritten(view.value)), file(ACCOUNT_PATH, accountFile(bundle, date, words))],
    resolves: [],
  });
  if (!kept.ok || kept.value.landed !== "promoted") throw refusedBy(kept);
  const account = kept.value.files.find(({ path }) => path === ACCOUNT_PATH);
  if (account === undefined) throw new TypeError("content: an account's file was not kept");
  return { bundle, capture: account.sha256 };
}

const rewritten = ({ fields, body }: BundleView): string =>
  writeDocument(fields as Parameters<typeof writeDocument>[0], body);

const refusedBy = (outcome: { readonly ok: boolean; readonly code?: string; readonly findings?: unknown }): TypeError =>
  new TypeError(
    `content: the record refused an observation (${outcome.ok ? "diverged" : outcome.code} ${written(outcome.findings ?? [])})`,
  );

// ---- reading ----

/** An observation as it is told to a call that sees it. */
function shownObservation(state: ContentState, ctx: CallContext, observation: Id<string>): ObservationShown {
  const row = observedRow(state, observation);
  const view = readBundle(state.given.record, ctx, observation);
  if (row === null || !view.ok) throw new TypeError("content: an observation that was judged is not held");
  return shownRow(state, row, view.value);
}

function shownRow(state: ContentState, row: Row, view: BundleView): ObservationShown {
  return {
    observation: String(row.document) as ObservationId,
    by: String(row.author) as Actor,
    at: String(row.at) as Instant,
    words: wordsKept(state, row.document as Id<string>, String(row.address)),
    observedAt: plain(json<DateTime>(row.observed_at)),
    where: textOrNull(row.seen_where),
    basis: String(row.basis),
    relays: jsonOrNull<Relays>(row.relays),
    draft: jsonOrNull<DraftMark>(row.draft),
    keptTo: view.restrictedTo?.[0] ?? null,
    capture: String(row.capture) as Sha256Hex,
    address: String(row.address) as ContentAddress,
    // canon:6dyrxm — Testimony is the lowest grade and no other
    grade: "D",
    withdrawn: withdrawnOf(row),
  };
}

export function readObservation(
  state: ContentState,
  ctx: CallContext,
  { observation }: { readonly observation: string },
): Outcome<ObservationShown, ObservationUnknown> {
  const seen = new Viewer(state, ctx).observation(observation);
  return seen === null ? refuse("observation_unknown") : accept(shownObservation(state, ctx, seen.document));
}

export function observationsNamed(
  contents: Contents,
  ctx: CallContext,
  observations: readonly Id<string>[],
): readonly (Omit<ObservationShown, "words"> | null)[] {
  if (observations.length > CONTENT_PAGE_MAX) throw new TypeError("content: too many observations are named at once");
  const state = ContentState.of(contents);
  return observations.map((observation) => {
    const read = readObservation(state, ctx, { observation });
    if (!read.ok) return null;
    const { words: _, ...told } = read.value;
    return told;
  });
}

const ROWS_AT_ONCE = 100;

function* ownRows(state: ContentState, author: Actor, after: readonly [ms: number, order: number]): Generator<Row> {
  for (let from = after; ; ) {
    const rows = state.rows(
      sql`SELECT o.*, w.at AS withdrawn_at, w.reason AS withdrawn_reason FROM ${OBSERVED} o LEFT JOIN ${OBSERVED_WITHDRAWN} w ON w.document = o.document WHERE o.author = ${author} AND (o.ms, o.write_order) < (${from[0]}, ${from[1]}) ORDER BY o.ms DESC, o.write_order DESC LIMIT ${ROWS_AT_ONCE}`,
    );
    yield* rows;
    const last = rows.at(-1);
    if (last === undefined || rows.length < ROWS_AT_ONCE) return;
    from = [Number(last.ms), Number(last.write_order)];
  }
}

/** The caller's own accounts. One kept to a project they no longer see is not among them. */
export function myObservations(
  state: ContentState,
  ctx: CallContext,
  { after, limit }: { readonly after: string | null; readonly limit: number },
): Outcome<ContentPage<ObservationShown>, PositionMalformed> {
  let from: readonly [number, number] = [Number.MAX_SAFE_INTEGER, 0];
  if (after !== null) {
    const row = observedRow(state, after);
    if (row === null || row.author !== ctx.caller) return refuse("position_malformed");
    from = [Number(row.ms), Number(row.write_order)];
  }
  return accept(
    pageOf(
      ownRows(state, ctx.caller, from),
      limit,
      (row) => {
        const view = readBundle(state.given.record, ctx, row.document as Id<string>);
        return view.ok ? shownRow(state, row, view.value) : null;
      },
      (row) => String(row.document),
    ),
  );
}

// ---- opening, and taking back ----

/** The projects' owners may open an account whose author has left; until then its author alone. */
// canon:wtjztg — The evidence stays shared, with named exceptions
function mayNotOpen(
  state: ContentState,
  caller: Actor,
  author: Actor,
  keptTo: readonly Id<string>[],
): NotTheAuthor | NotAnOwner | null {
  if (caller === author) return null;
  if (state.given.activeMember(author)) return "not_the_author";
  return keptTo.some((project) => state.given.owners(project)?.active.includes(caller) === true)
    ? null
    : "not_an_owner";
}

export const releaseJudge =
  (state: ContentState): ReleaseJudge =>
  (ctx, bundle, restrictedTo) => {
    const row = observedRow(state, bundle);
    return row !== null && mayNotOpen(state, ctx.caller, String(row.author) as Actor, restrictedTo) === null;
  };

/** The longest line the record takes for a reason; the words themselves are kept here whole. */
const LINE_MAX = 500;
function lineOf(reason: string): string {
  const line = reason.trim().replace(/\s+/gu, " ");
  return line.length <= LINE_MAX ? line : `${headOf(line, LINE_MAX - 1)}…`;
}

export function openObservation(
  state: ContentState,
  ctx: CallContext,
  { observation, reason }: { readonly observation: string; readonly reason: string },
): Outcome<ObservationShown, ObservationUnknown | NotTheAuthor | NotAnOwner | OpenAlready | WordsMalformed> {
  const refused = whyNotOpened(state, ctx, observation);
  if (refused !== null) return refuse(refused);
  if (!said(reason)) return refuse("words_malformed");
  const id = observation as Id<string>;
  state.write(ctx.caller, (tx) => {
    const opened = releaseRestriction(state.given.record, tx, ctx, { bundle: id, reason: lineOf(reason) });
    if (!opened.ok) throw new TypeError(`content: the opening of an observation was refused (${opened.code})`);
    add(tx, OBSERVED_OPENED, { document: id, by_member: ctx.caller, at: state.instant(), reason });
  });
  return accept(shownObservation(state, ctx, id));
}

/** Why the caller may not open an account, or `null` where they may. */
export function whyNotOpened(
  state: ContentState,
  ctx: CallContext,
  observation: string,
): ObservationUnknown | NotTheAuthor | NotAnOwner | OpenAlready | null {
  const seen = new Viewer(state, ctx).observation(observation);
  if (seen === null) return "observation_unknown";
  const view = readBundle(state.given.record, ctx, seen.document);
  const keptTo = view.ok ? view.value.restrictedTo : null;
  if (keptTo === null) {
    const author = String(seen.row.author) as Actor;
    return author === ctx.caller || !state.given.activeMember(author) ? "open_already" : "not_the_author";
  }
  return mayNotOpen(state, ctx.caller, String(seen.row.author) as Actor, keptTo);
}

/** Why the caller may not take an account back, or `null` where they may. */
export function whyNotWithdrawn(
  state: ContentState,
  ctx: CallContext,
  observation: string,
): ObservationUnknown | NotTheAuthor | WithdrawnAlready | null {
  const seen = new Viewer(state, ctx).observation(observation);
  if (seen === null) return "observation_unknown";
  if (seen.row.author !== ctx.caller) return "not_the_author";
  return seen.withdrawn ? "withdrawn_already" : null;
}

// canon:tnxf4b — The removal of cited material is never silent
// canon:aef3q8 — What sets off a cascade
export function withdrawObservation(
  state: ContentState,
  ctx: CallContext,
  { observation, reason }: { readonly observation: string; readonly reason: string },
): Outcome<ObservationShown, ObservationUnknown | NotTheAuthor | WithdrawnAlready | WordsMalformed> {
  const refused = whyNotWithdrawn(state, ctx, observation);
  if (refused !== null) return refuse(refused);
  if (!said(reason)) return refuse("words_malformed");
  const source = observation as Id<string>;
  state.write(ctx.caller, (tx) => {
    add(tx, OBSERVED_WITHDRAWN, { document: source, at: state.instant(), reason });
    const flagged = cascade(state.given.record, tx, ctx, { cause: "source_status", source });
    if (!flagged.ok) throw new TypeError(`content: what cites an observation was not flagged (${flagged.code})`);
  });
  return accept(shownObservation(state, ctx, source));
}

// ---- expunging ----

/** What is wrong with the ground by itself: it doesn't name the order or the demand it rests on, or no active profile
 *  lists a demand of its kind. */
// canon:9vk4q9 — Expunging is a named member's act on one of four grounds
function groundRefused(state: ContentState, ground: ExpungeGround): GroundIncomplete | DemandKindUnlisted | null {
  if (!Object.values(ground).every((value) => value.trim() !== "")) return "ground_incomplete";
  return ground.ground === "lawful_demand" && !state.given.demandKnown(ground.demandKind)
    ? "demand_kind_unlisted"
    : null;
}

type ExpungeRefused =
  ObservationUnknown | GroundIncomplete | DemandKindUnlisted | WordsMalformed | HoldInPlace | HoldUnknown;

// canon:9vk4q9 — Expunging is a named member's act on one of four grounds
// canon:5qbxm3 — A litigation hold stops an expunging for confidentiality; one for the other three grounds proceeds, with the hold recorded on it
export async function expungeObservation(
  state: ContentState,
  ctx: CallContext,
  asked: { readonly observation: string; readonly ground: ExpungeGround; readonly reason: string },
): Promise<Outcome<ObservationExpunged, ExpungeRefused>> {
  const { observation, ground, reason } = asked;
  const refused = groundRefused(state, ground);
  if (refused !== null) return refuse(refused);
  if (!said(reason)) return refuse("words_malformed");
  const id = observation as ObservationId;
  return askHold(state.given.store, { form: "bundle", bundle: id }, (hold) =>
    state.commit(ctx.caller, (tx) => expungeIn(state, tx, ctx, { id, ground, reason, hold })),
  );
}

// canon:2tmbhk — Expunging reaches history and its manifest, leaving a tombstone
// canon:tnxf4b — The removal of cited material is never silent
function expungeIn(
  state: ContentState,
  tx: Transaction,
  ctx: CallContext,
  asked: {
    readonly id: ObservationId;
    readonly ground: ExpungeGround;
    readonly reason: string;
    readonly hold: HoldAnswer;
  },
): Outcome<ObservationExpunged, ExpungeRefused> {
  const { id, ground, reason, hold } = asked;
  const { record } = state.given;
  if (ground.ground === "confidential" && hold.stands !== false)
    return refuse(hold.stands === true ? "hold_in_place" : "hold_unknown");
  const view = readBundle(record, ctx, id);
  // Another call may have removed it while this one waited for the hold to be asked.
  if (!view.ok) return refuse("observation_unknown");
  const deleted = deleteBundle(record, tx, ctx, { bundle: id, base: view.value.version, reason });
  if (!deleted.ok) throw new TypeError(`content: an observation's deletion was refused (${deleted.code})`);
  const history = expungeHistory(record, tx, ctx, { bundle: id, versions: "every", ground, hold });
  if (!history.ok) {
    if (history.code === "ground_incomplete") return refuse(history.code);
    throw new TypeError(`content: the expunging of an observation's history was refused (${history.code})`);
  }
  const gone = forgetRows(tx, id, ground, ctx.caller, hold);
  if (!gone.ok) return gone;
  const underHold = hold.stands !== false;
  if (underHold)
    add(tx, EXPUNGED, {
      observation: id,
      position: nextPosition(state, tx, "expunged"),
      ground: ground.ground,
      by_member: ctx.caller,
      at: state.instant(),
      hold: hold.stands === true ? "in_place" : "unknown",
    });
  return accept({ expunged: id, ground, underHold });
}

export function observationsExpungedUnderHold(contents: Contents, after: ExpungedPosition | null, limit: number) {
  const rows = ContentState.of(contents).rows(
    sql`SELECT * FROM ${EXPUNGED} WHERE position > ${after ?? 0} ORDER BY position LIMIT ${limitOf(limit, FEED_MOST)}`,
  );
  const expunged = rows.map((row) => ({
    position: Number(row.position) as ExpungedPosition,
    observation: String(row.observation) as ObservationId,
    ground: String(row.ground) as ExpungeGround["ground"],
    by: String(row.by_member) as Actor,
    at: String(row.at) as Instant,
    hold: String(row.hold) as "in_place" | "unknown",
  }));
  return { expunged, next: expunged.at(-1)?.position ?? after };
}

// ---- for a search ----

// canon:r8sy7g — The team's notes and what the documents say are searched by two arms, labeled apart
// canon:0xnnfv — Machine work is labeled as machine work wherever it is shown
export function observationText(contents: Contents): ObservationText {
  const state = ContentState.of(contents);
  return Object.freeze({
    type: OBSERVATION_TYPE,
    fields: Object.freeze([]) as readonly [],
    awaitsReview: Object.freeze([]) as readonly [],
    read: ({ id }: BundleView) => {
      const row = observedRow(state, id);
      if (row === null) return null;
      const where = textOrNull(row.seen_where);
      const machineWritten = row.draft !== null;
      return {
        title: null,
        parts: [
          { part: "words" as const, text: wordsKept(state, id, String(row.address)), machineWritten },
          ...(where === null ? [] : [{ part: "where" as const, text: where, machineWritten: false }]),
        ],
        about: [] as const,
        values: {},
      };
    },
  });
}
