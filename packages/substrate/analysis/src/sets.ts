// Frozen sets of the record's ids, draws from them recorded with their seed, members' visits to what was drawn, the
// estimate over the visits with its exact interval, and frozen tables of the held uses of powers.
import { decimalText, divide, draw, interval, multiply, parseDecimal, ratioDefault } from "@civicsmith/found-calc";
import type { DateTime } from "@civicsmith/found-civil-time";
import { type Grade, weakerGrade } from "@civicsmith/kernel-dimension";
import { canonicalJson, type Id, type Instant, type Outcome, sha256 } from "@civicsmith/kernel-grammar";
import type { CallContext, OffendingItems } from "@civicsmith/kernel-ops";
import { readBundle } from "@civicsmith/kernel-record";
import { append, type Row, sql } from "@civicsmith/kernel-store";
import type { AsJson, DocumentId, EntityId } from "@civicsmith/substrate-entities";
import { heldUses } from "@civicsmith/substrate-obligations";
import { dateGiven, type Event, eventOf } from "@civicsmith/substrate-time";
import type {
  CellUndetermined,
  Column,
  DrawKey,
  Estimate,
  Finding,
  FrozenSet,
  FrozenUses,
  RecordedDraw,
  SetKey,
  Visit,
} from "../contract.ts";
import { focusAllowed, focusSeen, hypothesisFence } from "./acts.ts";
import { heldOutOfUse, isBundle } from "./citations.ts";
import { dateTimeOf, HASHING } from "./compute.ts";
import {
  canonicalBytes,
  cellWhy,
  declarationsOf,
  repeated,
  tableOf,
  tableRow,
  UNDETERMINED_LISTED,
  type UsesRead,
} from "./datasets.ts";
import {
  FINDINGS,
  oneOf,
  parseFreezeSet,
  parseFreezeUses,
  parseRecordDraw,
  parseRecordVisit,
  parseSpotCheck,
} from "./declare.ts";
import { accountOf, drawRow, setRow, standingsOf, visitsSeen } from "./inputs.ts";
import { accept, must, refuse } from "./outcome.ts";
import { idText, json, memberText, PROSE_MAX, shaKey, text, textOrNull } from "./shapes.ts";
import { type AnalysisState, isMember, runIn } from "./state.ts";
import { governingOf, Stated } from "./stated.ts";
import { DATA_TABLE, DRAW, FROZEN_SET, TABLE_ROW, VISIT } from "./tables.ts";

type Answer<T, C extends string> = Promise<Outcome<T, C, OffendingItems>>;

/** The most ids one set takes. */
const IDS_MAX = 100_000;
/** The most uses one frozen table takes, as `heldUses` answers at most. */
const USES_MAX = 5_000;
/** The most judged items an interval is worked out for, as `found/calc`'s `interval` takes at most. */
const JUDGED_MAX = 2_000;

const setOf = (ctx: CallContext, row: Row): FrozenSet => ({
  key: text(row.key) as SetKey,
  query: text(row.query),
  ids: json<readonly Id<string>[]>(row.ids),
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
  state: AnalysisState,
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
  if (query === null) return refuse("text_malformed", { detail: "query" });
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
  if (held !== undefined) return accept(setOf(ctx, held));
  state.write(ctx, (tx) =>
    runIn(
      tx,
      sql`INSERT INTO ${FROZEN_SET} (key, query, ids, size, focus, author, made_at) VALUES (${key}, ${query}, ${JSON.stringify(ids)}, ${ids.length}, ${focus}, ${ctx.caller}, ${state.now()})`,
    ),
  );
  const [made] = state.rows(sql`SELECT * FROM ${FROZEN_SET} WHERE key = ${key} ORDER BY seq DESC LIMIT 1`);
  if (made === undefined) throw new TypeError("analysis: a frozen set was not held");
  return accept(setOf(ctx, made));
}

const drawOf = (ctx: CallContext, row: Row): RecordedDraw => ({
  key: text(row.key) as DrawKey,
  set: text(row.frame) as SetKey,
  frameHash: text(row.frame_hash),
  frameSize: Number(row.frame_size),
  seed: text(row.seed),
  n: Number(row.n),
  method: text(row.method),
  sample: json<readonly string[]>(row.sample),
  question: textOrNull(row.question),
  focus: focusSeen(ctx, row.focus),
  by: text(row.author) as RecordedDraw["by"],
  at: text(row.made_at) as Instant,
});

/** The keys a draw is made over: a frozen set's ids, or a frozen table of uses's acts, each its event. */
function frameOf(state: AnalysisState, ctx: CallContext, key: string): readonly string[] | null {
  const set = setRow(state, ctx, key);
  if (set !== null) return json<readonly string[]>(set.ids);
  const table = tableRow(state, ctx, key);
  if (table === null || table.uses === null) return null;
  return json<UsesRead>(table.uses).events;
}

/** Records a draw over a frozen set or a frozen table of uses, as the member's act: `found/calc`'s draw, which ranks
 *  every key on the SHA-256 of the seed and the key and reads no clock. */
// canon:mwxrgv — A draw is made over a frozen set and reproduces exactly from its seed, the set's fingerprint and the items drawn
// canon:k3jpex — A draw ranks every key on the SHA-256 of the seed and the key, takes the first n, and reads no clock
// canon:maxqyy — A draw is a mechanical selection, not the machine choosing what to look into
// canon:rg0c19 — A draw may carry the question each drawn item is judged by
export async function recordDrawRun(
  state: AnalysisState,
  ctx: CallContext,
  given: unknown,
): Answer<
  RecordedDraw,
  "arguments_malformed" | "text_malformed" | "not_a_member" | "set_unknown" | "draw_refused" | "focus_refused"
> {
  const args = parseRecordDraw(given);
  if (!args.ok) return args;
  if (!isMember(ctx)) return refuse("not_a_member");
  const question = args.value.question === null ? null : memberText(args.value.question, PROSE_MAX);
  if (args.value.question !== null && question === null) return refuse("text_malformed", { detail: "question" });
  if (!Number.isInteger(args.value.n)) return refuse("arguments_malformed");
  const key = shaKey(args.value.set);
  const frame = key === null ? null : frameOf(state, ctx, key);
  if (key === null || frame === null) return refuse("set_unknown");
  const focus = args.value.focus;
  if (focus !== null && (idText(focus) === null || !focusAllowed(state, ctx, focus))) return refuse("focus_refused");
  const drawn = draw(frame, args.value.n, args.value.seed, HASHING);
  if (!drawn.ok) return refuse("draw_refused", { calcCode: drawn.code });
  // The project is part of the key, so the same draw made outside it is another, and neither tells of the other or of
  // the visits made to it.
  // canon:yw3b6b — A hidden project answers as an id that names nothing
  const asked = { set: key, seed: args.value.seed, n: args.value.n, method: drawn.method, question };
  const drawKey = sha256(canonicalJson(focus === null ? asked : { ...asked, focus }));
  const [held] = state.rows(sql`SELECT * FROM ${DRAW} WHERE key = ${drawKey}`);
  if (held !== undefined) return accept(drawOf(ctx, held));
  state.write(ctx, (tx) =>
    must(
      append(tx, DRAW, {
        key: drawKey,
        frame: key,
        frame_hash: drawn.frameHash,
        frame_size: frame.length,
        seed: drawn.seed,
        n: args.value.n,
        method: drawn.method,
        sample: JSON.stringify(drawn.sample),
        question,
        focus,
        author: ctx.caller,
        made_at: state.now(),
      }),
      "a draw",
    ),
  );
  const [made] = state.rows(sql`SELECT * FROM ${DRAW} WHERE key = ${drawKey}`);
  if (made === undefined) throw new TypeError("analysis: a draw was not held");
  return accept(drawOf(ctx, made));
}

const visitOf = (row: Row): Visit => ({
  draw: text(row.draw) as DrawKey,
  item: text(row.item),
  testimony: text(row.testimony) as DocumentId,
  finding: text(row.finding) as Finding,
  exhibits: json<readonly DocumentId[]>(row.exhibits),
  observedAt: row.observed_at === null ? null : json<AsJson<DateTime>>(row.observed_at),
  by: text(row.author) as Visit["by"],
  at: text(row.made_at) as Instant,
});

/** Records a member's visit to a drawn item as their own testimony; a visit is never changed or removed. */
// canon:pygct7 — A visit is a member's own firsthand testimony about one drawn item, and is never changed or removed
// canon:ybe348 — A spot-check visit needs no photo
export async function recordVisitRun(
  state: AnalysisState,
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
  const row = drawRow(state, ctx, args.value.draw);
  if (row === null) return refuse("set_unknown");
  if (!json<readonly string[]>(row.sample).includes(args.value.item)) return refuse("item_not_drawn");
  const testimony = idText(args.value.testimony);
  if (testimony === null || !state.sees(ctx, testimony)) return refuse("document_unknown");
  const bundle = readBundle(state.record, ctx, testimony as Id<string>);
  if (!bundle.ok || bundle.value.fields.produced_by !== ctx.caller) return refuse("testimony_refused");
  const unseen = args.value.exhibits.filter((exhibit) => idText(exhibit) === null || !isBundle(state, ctx, exhibit));
  if (unseen.length > 0) return refuse("document_unknown", { items: unseen as Id<string>[] });
  const waiting = heldOutOfUse(state, ctx, [testimony, ...args.value.exhibits]);
  if (waiting !== null) return waiting;
  if (!oneOf(FINDINGS, args.value.finding)) return refuse("vocabulary_unknown", { detail: "findings" });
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
        item: args.value.item,
        testimony,
        finding: args.value.finding,
        exhibits: JSON.stringify(args.value.exhibits),
        observed_at: observed === null ? null : JSON.stringify(observed),
        author: ctx.caller,
        made_at: at,
      }),
      "a visit",
    );
    return next;
  });
  const [made] = state.rows(sql`SELECT * FROM ${VISIT} WHERE draw = ${draw} AND seq = ${seq}`);
  if (made === undefined) throw new TypeError("analysis: a visit was not held");
  return accept(visitOf(made));
}

/** An exact decimal's text from a figure `found/calc` answered, or `null`. */
const figureText = (figure: unknown): string | null => {
  if (typeof figure !== "object" || figure === null || !("value" in figure)) return null;
  const f = figure as { readonly value: string; readonly sign: string };
  const d = parseDecimal(`${f.sign === "-" ? "-" : ""}${f.value}`);
  return d === null ? null : decimalText(d);
};

const whole = (n: number) => ({ value: String(n), sign: "+" as const, precision: "exact" as const });

/** Answers the estimate over a draw's visits with the visits: the share of judged items found yes, the exact interval
 *  for the set at the confidence, the estimated count never rounded, what was counted apart by reason, the items in
 *  tension and the assumption, at testimony's grade. A draw the call may not see whole is answered as absent. */
// canon:5cz5s7 — A population estimate is answered only over a recorded draw, with its exact interval
// canon:5wzt0c — Items that could not be judged are counted apart by reason, never as no and never as zero
// canon:tzemsc — An estimate over visits states its assumption in words, takes testimony's grade, and is refused with no item judged
// canon:t6hk4d — The interval is exact for sampling without replacement, at 0.95 unless the terms state another, and the count is never rounded
// canon:mhz15q — A spot-check: freeze a set, draw with a recorded seed, visit, and estimate over the visits
// canon:77a2gt — A draw the viewer may not see, or with any visit's testimony or exhibit hidden, is answered as absent
export async function spotCheckRun(
  state: AnalysisState,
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
  if (row === null || !visitsSeen(state, ctx, args.value.draw)) return refuse("set_unknown");
  const key = text(row.key);
  const sample = json<readonly string[]>(row.sample);
  const standings = standingsOf(state, key, sample);
  const count = (standing: string) => sample.filter((item) => standings.get(item) === standing).length;
  const yes = count("yes");
  const judged = yes + count("no");
  if (judged === 0) return refuse("none_judged");
  if (judged > JUDGED_MAX) return refuse("estimate_over", { size: judged, bound: JUDGED_MAX });
  const setSize = Number(row.frame_size);
  const bounded = interval(setSize, judged, yes, confidence);
  if (!bounded.ok) return refuse("arguments_malformed");
  const share = divide(whole(yes), whole(judged), ratioDefault);
  const shareText = figureText(share) ?? "0";
  const lowShare = figureText(divide(whole(bounded.low), whole(setSize), ratioDefault)) ?? "0";
  const highShare = figureText(divide(whole(bounded.high), whole(setSize), ratioDefault)) ?? "0";
  const estimated = figureText(multiply(share as never, whole(setSize))) ?? "0";
  const visits = state.rows(sql`SELECT * FROM ${VISIT} WHERE draw = ${key} ORDER BY seq`).map(visitOf);
  const grade = accountOf(state, key, (item) => ["yes", "no"].includes(standings.get(item) ?? ""));
  if (grade === null) throw new TypeError("analysis: a judged item had no visit");
  const estimate: Estimate = {
    draw: key as DrawKey,
    setSize,
    drawn: sample.length,
    judged,
    yes,
    share: shareText,
    interval: { confidence, low: bounded.low, high: bounded.high, lowShare, highShare },
    estimated,
    apart: {
      couldNotTell: count("could_not_tell"),
      disagree: count("disagree"),
      notVisited: sample.filter((item) => !standings.has(item)).length,
    },
    inTension: sample.filter((item) => standings.get(item) === "disagree"),
    assumption: "simple_random_draw",
    grade,
  };
  return accept({ estimate, visits });
}

// ---- frozen tables of uses ----

/** The columns of a frozen table of uses: the event, its kind, the decider, the subject, the subject's class, the
 *  date, the stated reason, the outcome and the relationship. An empty relationship reads "none held". */
// canon:b0fwqj — A relationship column that is empty reads "none held", never "none"
const USES_COLUMNS: readonly Column[] = [
  "event",
  "kind",
  "decider",
  "subject",
  "subject_class",
  "date",
  "reason",
  "outcome",
  "relationship",
].map((name) => ({
  name,
  type: name === "date" ? ("date" as const) : ("string" as const),
  role: null,
  resolves: null,
  unit: null,
  combinedMeasure: false,
  locale: null,
}));

/** What an empty relationship cell reads: the record holds none, which is never "none". */
// canon:b0fwqj — A relationship column that is empty reads "none held", never "none"
const NONE_HELD = "none held";

/** The columns no provider answers yet, so nothing was looked up for them: undetermined in every row, never a finding
 *  that no reason was stated or no relationship is held. */
// canon:8ghvb1 — Undetermined is a first-class answer
const NOT_LOOKED_FOR: readonly string[] = ["subject_class", "reason", "outcome", "relationship"];

/** The entities taking part in an event in a role, each once, or `null` where none is stated to; each is held to rest
 *  on the attestations that state it. */
function takingPart(event: Event, role: Event["participants"][number]["role"], stated: Stated): string | null {
  const named = new Map<string, Event["participants"][number]["attestation"][]>();
  for (const { entity, attestation } of event.participants.filter((one) => one.role === role))
    named.set(entity, [...(named.get(entity) ?? []), attestation]);
  for (const by of named.values()) stated.attested(event, by);
  return named.size === 0 ? null : [...named.keys()].join("; ");
}

/** The day an act is dated, or a date less exact than a day as the record states it; `null` where it has none. */
// canon:0sqc31 — Nothing is owed for a meeting that did not happen
function dayOf(event: Event): string | null {
  const when = dateGiven(event);
  if (when === null) return null;
  return when.precision === "edtf" ? when.value : when.value.slice(0, 10);
}

/** Freezes the held uses of powers the member may see into a table, one row per act, read through obligations'
 *  `heldUses`; each row takes its act's governing attestation's grade and the table its weakest row's. What each row
 *  tells is kept with what states it, by which the table is seen. A machine never freezes one. */
// canon:2pb6vf — A member may freeze the held uses of powers they may see into a table, one row per act; a machine never does
// canon:4x1he7 — Each row of a frozen table of uses takes its act's governing attestation's grade, and the table its weakest row's
// canon:jxc94a — Policy against what an office does holds the provision at its version beside the measured rate, never storing practice as a norm
// canon:p80hn5 — A fact from a public document follows that document's visibility
// canon:9rdt90 — A source that cannot be read to its end is refused, and a short table is never made
export async function freezeUsesRun(
  state: AnalysisState,
  ctx: CallContext,
  given: unknown,
): Answer<
  FrozenUses,
  "arguments_malformed" | "not_a_member" | "entity_unknown" | "date_malformed" | "focus_refused" | "table_over"
> {
  const args = parseFreezeUses(given);
  if (!args.ok) return args;
  if (!isMember(ctx)) return refuse("not_a_member");
  const focus = args.value.focus;
  if (focus !== null && (idText(focus) === null || !focusAllowed(state, ctx, focus))) return refuse("focus_refused");
  const office = args.value.office === null ? null : (idText(args.value.office) as EntityId | null);
  if (args.value.office !== null && office === null) return refuse("entity_unknown");
  const held = heldUses(state.obligations, ctx, { office, from: args.value.from, to: args.value.to, limit: USES_MAX });
  if (!held.ok) return refuse(held.code);
  // More uses than one table takes are refused, naming the bound, never frozen short.
  if (held.value.more) return refuse("table_over", { size: USES_MAX + 1, bound: USES_MAX });
  const rows: (string | null)[][] = [];
  const grades: Grade[] = [];
  const events: string[] = [];
  const stated = new Stated(state, ctx);
  for (const use of held.value.uses) {
    const event = eventOf(state.time, ctx, use.event);
    if (!event.ok) continue;
    grades.push(governingOf(event.value)?.grade ?? { scale: "capture", letter: null });
    // The power says that the act is a use of it, and by which office; the day's statement gives the grade too.
    stated.by(use.power);
    stated.dated(event.value);
    rows.push([
      use.event,
      use.kind,
      takingPart(event.value, "decider", stated) ?? use.office,
      takingPart(event.value, "subject", stated),
      null,
      dayOf(event.value),
      null,
      null,
      NONE_HELD,
    ]);
    events.push(use.event);
  }
  const header = USES_COLUMNS.map((column) => column.name);
  // canon:s1s8ce — A value that does not parse as its column's declared type is undetermined, never coerced
  const undetermined: CellUndetermined[] = rows.flatMap((cells, seq) =>
    USES_COLUMNS.flatMap(({ name, type, locale }, i) => {
      const why = NOT_LOOKED_FOR.includes(name) ? "not_looked_for" : cellWhy(type, cells[i] ?? null, locale);
      return why === null ? [] : [{ row: seq + 1, column: name, why }];
    }),
  );
  const listed = JSON.stringify(undetermined.slice(0, UNDETERMINED_LISTED));
  const bytes = canonicalBytes(USES_COLUMNS, header, rows);
  const key = sha256(bytes);
  const grade = grades.reduce<Grade | null>((a, b) => (a === null ? b : weakerGrade(a, b)), null) ?? {
    scale: "capture",
    letter: null,
  };
  const read: UsesRead = { events, grades, rests: stated.all() };
  // The same cells stated by other documents are a declaration of their own, seen by who sees those.
  const already = repeated(
    state,
    ctx,
    key,
    (row) => row.focus === focus && JSON.stringify(json<UsesRead>(row.uses).rests) === JSON.stringify(read.rests),
  );
  const rowsHeld = declarationsOf(state, key).length > 0;
  if (already === null)
    state.write(ctx, (tx) => {
      runIn(
        tx,
        sql`INSERT INTO ${DATA_TABLE} (key, capture, extent, document, grade, columns, header, rows, bytes, undetermined_count, undetermined, vintage_key, vintage, uses, focus, author, made_at) VALUES (${key}, ${key}, ${canonicalJson({ whole: "export" })}, ${null}, ${JSON.stringify(grade)}, ${JSON.stringify(USES_COLUMNS)}, ${JSON.stringify(header)}, ${rows.length}, ${bytes.byteLength}, ${undetermined.length}, ${listed}, ${null}, ${null}, ${JSON.stringify(read)}, ${focus}, ${ctx.caller}, ${state.now()})`,
      );
      if (rowsHeld) return;
      for (const [seq, row] of rows.entries())
        must(append(tx, TABLE_ROW, { data_table: key, seq, row: seq + 1, cells: JSON.stringify(row) }), "a use's row");
    });
  const made = already ?? declarationsOf(state, key).at(-1);
  if (made === undefined) throw new TypeError("analysis: a frozen table of uses was not held");
  const uses = json<UsesRead>(made.uses);
  return accept({ table: tableOf(state, ctx, made), grade: json<Grade>(made.grade), rowGrades: uses.grades });
}
