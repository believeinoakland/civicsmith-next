// Frozen sets of the record's ids, draws from them or from a table's rows recorded with their seed, members' visits to
// what was drawn, the reads of a draw and of the draws from a set or a table, and the estimate over the visits with its
// exact interval.
import { decimalText, divide, draw, type Hashing, interval, parseDecimal, ratioDefault } from "@civicsmith/found-calc";
import type { DateTime } from "@civicsmith/found-civil-time";
import {
  canonicalJson,
  type Id,
  type Instant,
  type JsonValue,
  type Outcome,
  sha256,
  startSha256,
} from "@civicsmith/kernel-grammar";
import type { CallContext, OffendingItems } from "@civicsmith/kernel-ops";
import { readBundle } from "@civicsmith/kernel-record";
import { allocateId, append, type Row, sql } from "@civicsmith/kernel-store";
import type { AsJson, DocumentId, Page } from "@civicsmith/substrate-entities";
import type {
  DrawKey,
  DrawMade,
  DrawnThing,
  Estimate,
  Finding,
  FrozenSet,
  RecordedDraw,
  SetKey,
  Visit,
} from "../contract.ts";
import { focusAllowed, focusSeen, hypothesisFence } from "./acts.ts";
import { heldOutOfUse, isBundle } from "./citations.ts";
import { isTableKept, rowFrom, rowNumbersOf, tableRow, usesOf } from "./datasets.ts";
import {
  DRAW_ID,
  FINDINGS,
  oneOf,
  parseDrawsFrom,
  parseDrawsHeld,
  parseFreezeSet,
  parseReadDraw,
  parseRecordDraw,
  parseRecordVisit,
  parseSpotCheck,
} from "./declare.ts";
import {
  accountOf,
  drawnOf,
  drawRow,
  drawSeen,
  frameSeen,
  idsOf,
  rowName,
  sampleOf,
  setRow,
  standingsOf,
  visitedOf,
} from "./drawing.ts";
import { holdList, listOf } from "./lists.ts";
import { accept, must, refuse } from "./outcome.ts";
import { about, CODES_OF, over, passedOn, textRefused } from "./refusals.ts";
import {
  dateTimeOf,
  idText,
  json,
  memberText,
  NAME_MAX,
  PROSE_MAX,
  shaKey,
  text,
  textOrNull,
  wholeIn,
} from "./shapes.ts";
import { standInOf } from "./stand-in.ts";
import { type DatasetsState, isMember, runIn } from "./state.ts";
import { DRAW, FROZEN_SET, TABLE_ROW, VISIT } from "./tables.ts";

type Answer<T, C extends string> = Promise<Outcome<T, C, OffendingItems>>;

/** The most ids one set takes. */
const IDS_MAX = 100_000;
/** The most things or draws one page answers. */
const PAGE_MAX = 500;
/** The most draws on a page of all that are held. */
const DRAWS_MAX = 100;
/** The most judged items an interval is worked out for, as `found/calc`'s `interval` takes at most. */
const JUDGED_MAX = 2_000;
/** The most exhibits one visit names. */
const EXHIBITS_MAX = 500;

/** The one hash and canonical JSON of the record, given to the draw. */
const HASHING: Hashing = {
  sha256: (given) => sha256(given),
  startSha256: () => {
    const stream = startSha256();
    return { update: (chunk: Uint8Array) => stream.update(chunk), digest: () => stream.digest() };
  },
  canonicalJson: (value) => canonicalJson(value as JsonValue),
};

/** A freezing of a set as the call reads it, with its ids. */
export const setOf = (state: DatasetsState, ctx: CallContext, row: Row): FrozenSet => ({
  key: text(row.key) as SetKey,
  query: text(row.query),
  ids: idsOf(state, text(row.key)) as readonly Id<string>[],
  size: Number(row.size),
  focus: focusSeen(ctx, row.focus),
  by: text(row.author) as FrozenSet["by"],
  at: text(row.made_at) as Instant,
});

/** Freezes the ids a saved query answered, as the member's act; the same ids again, with the same words and focus,
 *  answer the freezing held, and with other words or a focus answer a freezing of their own, so no act answers
 *  another member's words made in a project the caller has not joined. */
// canon:j5jjrt — Calculations, tables, frozen sets, draws and workbooks are records of the team, with the project they were made in as focus
// canon:vja5dn — A count over the team's own record is a recipe over a frozen set, with its denominator
export async function freezeSetRun(
  state: DatasetsState,
  ctx: CallContext,
  given: unknown,
): Answer<
  FrozenSet,
  | "arguments_malformed"
  | "text_malformed"
  | "not_a_member"
  | "ids_refused"
  | "ids_over"
  | "document_not_in_use"
  | "focus_refused"
  | "hypothesis_cited"
  | "hypotheses_unreadable"
> {
  const args = parseFreezeSet(given);
  if (!args.ok) return args;
  if (!isMember(ctx)) return refuse("not_a_member");
  const fence = hypothesisFence(state, [args.value.ids]);
  if (fence !== null) return fence;
  const query = memberText(args.value.query, PROSE_MAX);
  if (query === null) return textRefused("query", args.value.query, PROSE_MAX);
  if (args.value.ids.length > IDS_MAX) return refuse("ids_over");
  const ids = [...args.value.ids].sort();
  if (ids.length === 0 || new Set(ids).size !== ids.length) return refuse("ids_refused");
  const unseen = ids.filter((id) => idText(id) === null || !state.sees(ctx, id));
  if (unseen.length > 0) return refuse("ids_refused", { items: unseen.slice(0, 50) as Id<string>[] });
  const waiting = heldOutOfUse(state, ctx, ids);
  if (waiting !== null) return waiting;
  const focus = args.value.focus;
  if (focus !== null && (idText(focus) === null || !focusAllowed(state, ctx, focus))) return refuse("focus_refused");
  const key = sha256(ids.join("\n"));
  const [held] = state.rows(
    sql`SELECT * FROM ${FROZEN_SET} WHERE key = ${key} AND query = ${query} AND focus IS ${focus} ORDER BY seq LIMIT 1`,
  );
  if (held !== undefined) return accept(setOf(state, ctx, held));
  state.write(ctx, (tx) => {
    holdList(tx, listOf.ids(key), ids);
    runIn(
      tx,
      sql`INSERT INTO ${FROZEN_SET} (key, query, size, focus, author, made_at) VALUES (${key}, ${query}, ${ids.length}, ${focus}, ${ctx.caller}, ${state.now()})`,
    );
  });
  const [made] = state.rows(sql`SELECT * FROM ${FROZEN_SET} WHERE key = ${key} ORDER BY seq DESC LIMIT 1`);
  if (made === undefined) throw new TypeError("datasets: a frozen set was not held");
  return accept(setOf(state, ctx, made));
}

/** A draw as the call reads it, without what it drew. */
const drawMade = (ctx: CallContext, row: Row): DrawMade => ({
  key: text(row.key) as DrawKey,
  set: text(row.frame) as SetKey,
  frameHash: text(row.frame_hash),
  frameSize: Number(row.frame_size),
  seed: text(row.seed),
  n: Number(row.n),
  method: text(row.method),
  question: textOrNull(row.question),
  focus: focusSeen(ctx, row.focus),
  by: text(row.author) as RecordedDraw["by"],
  at: text(row.made_at) as Instant,
});

/** A draw as the call reads it, with the names of what it drew. */
export const drawOf = (state: DatasetsState, ctx: CallContext, row: Row): RecordedDraw => ({
  ...drawMade(ctx, row),
  sample: sampleOf(state, row),
});

/** The names a draw is made over: a frozen set's ids; a frozen table of uses's acts, each its event; or a declared
 *  table's rows, each by its table and its number, with `held` by which one drawn is kept. */
// canon:h1g4tx — Members spot-check a sample picked by a recorded random draw
function frameOf(
  state: DatasetsState,
  ctx: CallContext,
  key: string,
): { readonly names: readonly string[]; readonly held: (name: string) => string | number } | null {
  if (setRow(state, ctx, key) !== null) return { names: idsOf(state, key), held: (name) => name };
  const table = tableRow(state, ctx, key);
  if (table === null) return null;
  if (table.document === null) return { names: usesOf(state, table).events, held: (name) => name };
  const names = rowNumbersOf(state, key).map((row) => rowName(key, row));
  return { names, held: (name) => Number(name.slice(key.length + 1)) };
}

/** Records a draw over a frozen set, a frozen table of uses or a declared table, as the member's act: `found/calc`'s
 *  draw, which ranks every key on the SHA-256 of the seed and the key and reads no clock. The same draw is looked for
 *  by what was asked, among those the call sees, and never by its key, which nobody can work out. */
// canon:mwxrgv — A draw is made over a frozen set and reproduces exactly from its seed, the set's fingerprint and the items drawn
// canon:k3jpex — A draw ranks every key on the SHA-256 of the seed and the key, takes the first n, and reads no clock
// canon:maxqyy — A draw is a mechanical selection, not the machine choosing what to look into
// canon:rg0c19 — A draw may carry the question each drawn item is judged by
// canon:77a2gt — A draw the viewer may not see, or with any visit's testimony or exhibit hidden, is answered as absent
export async function recordDrawRun(
  state: DatasetsState,
  ctx: CallContext,
  given: unknown,
): Answer<
  RecordedDraw,
  "arguments_malformed" | "text_malformed" | "not_a_member" | "set_unknown" | "draw_refused" | "focus_refused"
> {
  const args = parseRecordDraw(given);
  if (!args.ok) return args;
  if (!isMember(ctx)) return refuse("not_a_member");
  const { n, seed, focus } = args.value;
  const question = args.value.question === null ? null : memberText(args.value.question, PROSE_MAX);
  if (args.value.question !== null && question === null) return textRefused("question", args.value.question, PROSE_MAX);
  if (!Number.isInteger(n)) return refuse("arguments_malformed");
  if (seed.length > NAME_MAX) return textRefused("seed", seed, NAME_MAX);
  const key = shaKey(args.value.set);
  const frame = key === null ? null : frameOf(state, ctx, key);
  if (key === null || frame === null) return refuse("set_unknown");
  if (focus !== null && (idText(focus) === null || !focusAllowed(state, ctx, focus))) return refuse("focus_refused");
  const drawn = draw(frame.names, n, seed, HASHING);
  if (!drawn.ok) return passedOn("draw_refused", drawn.code, CODES_OF.calc);
  const { method, frameHash } = drawn;
  const held = state
    .rows(
      sql`SELECT * FROM ${DRAW} WHERE frame = ${key} AND seed = ${seed} AND n = ${n} AND method = ${method} AND question IS ${question} AND focus IS ${focus} ORDER BY write_order`,
    )
    .find((row) => drawSeen(state, ctx, row));
  if (held !== undefined) return accept(drawOf(state, ctx, held));
  const drawKey = state.write(ctx, (tx) => {
    const id = must(allocateId(tx, DRAW_ID, state.year(), null), "a draw's id");
    const made = sha256(canonicalJson({ set: standInOf(state, key) ?? key, seed, n, method, question, focus, id }));
    must(
      append(tx, DRAW, {
        key: made,
        frame: key,
        frame_hash: frameHash,
        frame_size: frame.names.length,
        seed,
        n,
        method,
        question,
        focus,
        author: ctx.caller,
        made_at: state.now(),
      }),
      "a draw",
    );
    holdList(tx, listOf.drawn(made), drawn.sample.map(frame.held));
    return made;
  });
  const [made] = state.rows(sql`SELECT * FROM ${DRAW} WHERE key = ${drawKey}`);
  if (made === undefined) throw new TypeError("datasets: a draw was not held");
  return accept(drawOf(state, ctx, made));
}

/** Answers a page of the things a draw drew, in rank order, each with its row and every visit to it. */
// canon:77a2gt — A draw the viewer may not see, or with any visit's testimony or exhibit hidden, is answered as absent
export async function readDrawRun(
  state: DatasetsState,
  ctx: CallContext,
  given: unknown,
): Answer<
  { readonly draw: DrawMade; readonly things: Page<DrawnThing>; readonly membersOnly?: true },
  "arguments_malformed" | "set_unknown" | "position_malformed"
> {
  const args = parseReadDraw(given);
  if (!args.ok) return args;
  const limit = wholeIn(args.value.limit, 1, PAGE_MAX);
  if (limit === null) return refuse("arguments_malformed");
  const row = drawRow(state, ctx, args.value.draw);
  if (row === null) return refuse("set_unknown");
  const drawn = drawnOf(state, row);
  const from = args.value.after === null ? 0 : drawn.findIndex(({ item }) => item === args.value.after) + 1;
  if (args.value.after !== null && from === 0) return refuse("position_malformed");
  const page = drawn.slice(from, from + limit);
  const visits = visitsTo(state, row);
  // canon:5cajqx — A reading-room or paywalled standard's text is kept inside the team
  const isKept = isTableKept(state, ctx, text(row.frame));
  const items = page.map(({ item, row: number }): DrawnThing => {
    const [held] =
      number === null || isKept
        ? []
        : state.rows(
            sql`SELECT row, cells FROM ${TABLE_ROW} WHERE data_table = ${text(row.frame)} AND row = ${number}`,
          );
    return {
      item,
      row: held === undefined ? null : rowFrom(held),
      visits: visits.filter((visit) => visit.item === item),
    };
  });
  const next = from + limit < drawn.length ? (page.at(-1)?.item ?? null) : null;
  return accept({
    draw: drawMade(ctx, row),
    things: { items, next },
    ...(isKept ? { membersOnly: true as const } : {}),
  });
}

/** Answers a page of the draws from a set or a table that the call may see, in the order they were made. */
// canon:77a2gt — A draw the viewer may not see, or with any visit's testimony or exhibit hidden, is answered as absent
// canon:m3nb22 — A count is a disclosure
export async function drawsFromRun(
  state: DatasetsState,
  ctx: CallContext,
  given: unknown,
): Answer<Page<DrawMade>, "arguments_malformed" | "set_unknown" | "position_malformed"> {
  const args = parseDrawsFrom(given);
  if (!args.ok) return args;
  const limit = wholeIn(args.value.limit, 1, PAGE_MAX);
  if (limit === null) return refuse("arguments_malformed");
  const { set, after } = args.value;
  if (!frameSeen(state, ctx, set)) return refuse("set_unknown");
  const seen = state
    .rows(sql`SELECT * FROM ${DRAW} WHERE frame = ${set} ORDER BY write_order`)
    .filter((row) => drawSeen(state, ctx, row));
  const from = after === null ? 0 : seen.findIndex((row) => row.key === after) + 1;
  if (after !== null && from === 0) return refuse("position_malformed");
  const items = seen.slice(from, from + limit).map((row) => drawMade(ctx, row));
  return accept({ items, next: from + limit < seen.length ? (items.at(-1)?.key ?? null) : null });
}

/** Answers a page of the draws the call may see, whatever each was drawn from, the last made first. */
// canon:77a2gt — A draw the viewer may not see, or with any visit's testimony or exhibit hidden, is answered as absent
// canon:m3nb22 — A count is a disclosure
export async function drawsHeldRun(
  state: DatasetsState,
  ctx: CallContext,
  given: unknown,
): Answer<Page<DrawMade>, "arguments_malformed" | "position_malformed"> {
  const args = parseDrawsHeld(given);
  if (!args.ok) return args;
  const limit = wholeIn(args.value.limit, 1, DRAWS_MAX);
  if (limit === null) return refuse("arguments_malformed");
  const from = args.value.after === null ? null : drawRow(state, ctx, args.value.after);
  if (args.value.after !== null && from === null) return refuse("position_malformed");
  let before = from === null ? Number.MAX_SAFE_INTEGER : Number(from.write_order);
  const found: Row[] = [];
  // Many draws may be made from one set or table, whose every id is judged, so each is judged once.
  const frames = new Map<string, boolean>();
  const isFrameSeen = (frame: string): boolean => {
    const isSeen = frames.get(frame) ?? frameSeen(state, ctx, frame);
    frames.set(frame, isSeen);
    return isSeen;
  };
  // One more than the page is looked for, so that a next page is told of only where the call sees something on it.
  while (found.length <= limit) {
    const rows = state.rows(
      sql`SELECT * FROM ${DRAW} WHERE write_order < ${before} ORDER BY write_order DESC LIMIT ${DRAWS_MAX}`,
    );
    for (const row of rows)
      if (found.length <= limit && drawSeen(state, ctx, row) && isFrameSeen(text(row.frame))) found.push(row);
    const last = rows.at(-1);
    if (last === undefined) break;
    before = Number(last.write_order);
  }
  const items = found.slice(0, limit).map((row) => drawMade(ctx, row));
  return accept({ items, next: found.length > limit ? (items.at(-1)?.key ?? null) : null });
}

const visitOf = (draw: Row, row: Row): Visit => ({
  draw: text(row.draw) as DrawKey,
  item: visitedOf(draw, row.item),
  testimony: text(row.testimony) as DocumentId,
  finding: text(row.finding) as Finding,
  exhibits: json<readonly DocumentId[]>(row.exhibits),
  observedAt: row.observed_at === null ? null : json<AsJson<DateTime>>(row.observed_at),
  by: text(row.author) as Visit["by"],
  at: text(row.made_at) as Instant,
});

/** Every visit to what a draw drew, in the order recorded. */
const visitsTo = (state: DatasetsState, draw: Row): readonly Visit[] =>
  state.rows(sql`SELECT * FROM ${VISIT} WHERE draw = ${text(draw.key)} ORDER BY seq`).map((row) => visitOf(draw, row));

/** Records a member's visit to a drawn item as their own testimony; a visit is never changed or removed. */
// canon:pygct7 — A visit is a member's own firsthand testimony about one drawn item, and is never changed or removed
// canon:ybe348 — A spot-check visit needs no photo
export async function recordVisitRun(
  state: DatasetsState,
  ctx: CallContext,
  given: unknown,
): Answer<
  Visit,
  | "arguments_malformed"
  | "not_a_member"
  | "set_unknown"
  | "item_not_drawn"
  | "testimony_refused"
  | "document_unknown"
  | "document_not_in_use"
  | "vocabulary_unknown"
  | "date_malformed"
> {
  const args = parseRecordVisit(given);
  if (!args.ok) return args;
  if (!isMember(ctx)) return refuse("not_a_member");
  const { exhibits } = args.value;
  if (exhibits.length > EXHIBITS_MAX || new Set(exhibits).size < exhibits.length) return refuse("arguments_malformed");
  const row = drawRow(state, ctx, args.value.draw);
  if (row === null) return refuse("set_unknown");
  const drawn = drawnOf(state, row).find(({ item }) => item === args.value.item);
  if (drawn === undefined) return refuse("item_not_drawn");
  const testimony = idText(args.value.testimony);
  if (testimony === null || !state.sees(ctx, testimony)) return refuse("document_unknown");
  const bundle = readBundle(state.record, ctx, testimony as Id<string>);
  if (!bundle.ok || bundle.value.fields.produced_by !== ctx.caller) return refuse("testimony_refused");
  const unseen = exhibits.filter((exhibit) => idText(exhibit) === null || !isBundle(state, ctx, exhibit));
  if (unseen.length > 0) return refuse("document_unknown", { items: unseen as Id<string>[] });
  const waiting = heldOutOfUse(state, ctx, [testimony, ...exhibits]);
  if (waiting !== null) return waiting;
  if (!oneOf(FINDINGS, args.value.finding)) return about("vocabulary_unknown", "findings");
  const observed = args.value.observedAt === null ? null : dateTimeOf(args.value.observedAt);
  if (args.value.observedAt !== null && observed === null) return refuse("date_malformed");
  const draw = text(row.key);
  const at = state.now();
  const seq = state.write(ctx, (tx) => {
    const [count] = runIn(tx, sql`SELECT COUNT(*) AS n FROM ${VISIT} WHERE draw = ${draw}`);
    const next = Number(count?.n ?? 0);
    must(
      append(tx, VISIT, {
        draw,
        seq: next,
        item: drawn.row === null ? drawn.item : String(drawn.row),
        testimony,
        finding: args.value.finding,
        exhibits: JSON.stringify(exhibits),
        observed_at: observed === null ? null : JSON.stringify(observed),
        author: ctx.caller,
        made_at: at,
      }),
      "a visit",
    );
    return next;
  });
  const [made] = state.rows(sql`SELECT * FROM ${VISIT} WHERE draw = ${draw} AND seq = ${seq}`);
  if (made === undefined) throw new TypeError("datasets: a visit was not held");
  return accept(visitOf(row, made));
}

const whole = (n: number) => ({ value: String(n), sign: "+" as const, precision: "exact" as const });

/** The decimal text of one count over another, to the places a ratio is taken to where it doesn't end. */
function quotient(count: number, of: number): string {
  const figure = divide(whole(count), whole(of), ratioDefault);
  const decimal = "value" in figure ? parseDecimal(figure.value) : null;
  if (decimal === null) throw new TypeError("datasets: a count over another gave no figure");
  return decimalText(decimal);
}

/** Answers the estimate over a draw's visits with the visits: the share of judged items found yes, the exact interval
 *  for the set at the confidence, the estimated count never rounded to a whole one, what was counted apart by reason,
 *  the items in tension and the assumption, at testimony's grade. A draw the call may not see whole is answered as
 *  absent. */
// canon:5cz5s7 — A population estimate is answered only over a recorded draw, with its exact interval
// canon:5wzt0c — Items that could not be judged are counted apart by reason, never as no and never as zero
// canon:tzemsc — An estimate over visits states its assumption in words, takes testimony's grade, and is refused with no item judged
// canon:t6hk4d — The interval is exact for sampling without replacement, at 0.95 unless the terms state another, and the count is never rounded to a whole one
// canon:mhz15q — A spot-check: freeze a set, draw with a recorded seed, visit, and estimate over the visits
// canon:77a2gt — A draw the viewer may not see, or with any visit's testimony or exhibit hidden, is answered as absent
export async function spotCheckRun(
  state: DatasetsState,
  ctx: CallContext,
  given: unknown,
): Answer<
  { readonly estimate: Estimate; readonly visits: readonly Visit[] },
  "arguments_malformed" | "set_unknown" | "none_judged" | "estimate_over"
> {
  const args = parseSpotCheck(given);
  if (!args.ok) return args;
  const confidence = args.value.confidence ?? "0.95";
  if (!/^0\.\d{1,20}$/.test(confidence)) return refuse("arguments_malformed");
  const row = drawRow(state, ctx, args.value.draw);
  if (row === null) return refuse("set_unknown");
  const key = text(row.key);
  const standings = standingsOf(state, row, sampleOf(state, row));
  const itemsOf = (standing: string) => standings.filter((one) => one.standing === standing).map(({ item }) => item);
  const count = (standing: string) => itemsOf(standing).length;
  const yes = count("yes");
  const judged = yes + count("no");
  if (judged === 0) return refuse("none_judged");
  if (judged > JUDGED_MAX) return over("estimate_over", judged, JUDGED_MAX);
  const setSize = Number(row.frame_size);
  const bounded = interval(setSize, judged, yes, confidence);
  if (!bounded.ok) return refuse("arguments_malformed");
  const visits = visitsTo(state, row);
  const counted = new Set([...itemsOf("yes"), ...itemsOf("no")]);
  const grade = accountOf(state, row, (item) => counted.has(item));
  if (grade === null) throw new TypeError("datasets: a judged item had no visit");
  const estimate: Estimate = {
    draw: key as DrawKey,
    setSize,
    drawn: standings.length,
    judged,
    yes,
    share: quotient(yes, judged),
    interval: {
      confidence,
      low: bounded.low,
      high: bounded.high,
      lowShare: quotient(bounded.low, setSize),
      highShare: quotient(bounded.high, setSize),
    },
    // The size is taken first, so that a share that doesn't end is not rounded before the count is worked out.
    estimated: quotient(yes * setSize, judged),
    apart: {
      couldNotTell: count("could_not_tell"),
      disagree: count("disagree"),
      notVisited: count("not_visited"),
    },
    inTension: itemsOf("disagree"),
    assumption: "simple_random_draw",
    grade,
  };
  return accept({ estimate, visits });
}
