// What both freezings of acts share: the columns, how one act becomes a row with why a cell of it is empty, and how the
// table is held. What each cell rests on is gathered as the cell is filled (`Stated`), so none is told without it.
import { bounds, isCalendarDate, localDay, parseEdtf } from "@civicsmith/found-civil-time";
import type { Extent } from "@civicsmith/found-passages";
import type { Grade } from "@civicsmith/kernel-dimension";
import { canonicalJson, type Instant, type JsonValue, type Outcome, sha256 } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import { append, sql } from "@civicsmith/kernel-store";
import type { EntityId } from "@civicsmith/substrate-entities";
import type { InForceRead, ObligationSource } from "@civicsmith/substrate-obligations";
import {
  type ActHeld,
  type ActRead,
  type SourceWords,
  type StatementId,
  saidOfActs,
  statementKnownBy,
} from "@civicsmith/substrate-office-acts";
import { dateGiven, type Event, type eventsConcerning } from "@civicsmith/substrate-time";
import type { CellUndetermined, CellWhy, ClassBy, Column, FrozenOf, FrozenUses, TableRow } from "../contract.ts";
import {
  canonicalBytes,
  cellWhy,
  frozenOf,
  holdUses,
  isRead,
  type Place,
  repeated,
  tableOf,
  UNDETERMINED_LISTED,
  type UsesRead,
  usesOf,
} from "./datasets.ts";
import { weakest } from "./drawing.ts";
import { accept, must, refuse } from "./outcome.ts";
import { json } from "./shapes.ts";
import { holdStandIn, secretOf, standInOf } from "./stand-in.ts";
import { type DatasetsState, runIn } from "./state.ts";
import { governingOf, idsOfRests, Stated } from "./stated.ts";
import { DATA_TABLE, TABLE_ROW } from "./tables.ts";

/** The most acts one frozen table takes, those told beside its rows among them. */
export const ACTS_MAX = 5_000;

// canon:7xt021 — People of whom no group is stated are counted, as "not stated"
export const NOT_STATED = "not stated";
// canon:b0fwqj — A relationship column that is empty reads "none held", never "none"
export const NONE_HELD = "none held";

/** A cell as it is filled: its text, or why it has none. */
export type Cell = string | { readonly why: CellWhy } | null;
/** The cells of one act, by column. */
export type Cells = Readonly<Record<string, Cell>>;

const SHARED = [
  "event",
  "act",
  "provision",
  "covered",
  "decider",
  "subject",
  "subject_class",
  "relationship",
  "date",
  "month",
  "year",
  "reason_said",
  "reason",
] as const;

/** The columns of a table of uses, or of a duty's acts: what an office decided and how a duty stands are never in one. */
// canon:xp48ts — What an office decided in a case is never told as whether a rule was followed
export const columnsOf = (of: FrozenOf["of"], classBy: ClassBy | null): readonly Column[] =>
  [...SHARED, ...(of === "uses" ? ["decision_said", "decision"] : ["state"])].map((name) => ({
    name,
    type: name === "date" ? "date" : "string",
    role: null,
    resolves: null,
    unit: null,
    combinedMeasure: false,
    locale: null,
    ...(name === "reason" || (name === "subject_class" && classBy?.by === "table" && classBy.ofPeople)
      ? { ofPeople: true as const }
      : {}),
  }));

/** Several values as one cell has them. */
export const joined = (values: Iterable<string>): string => [...new Set(values)].sort().join("; ");

const NOT_SETTLED = { why: "not_settled" } as const;

/** The local days an event's date may be, in its own zone, each `null` where it is open: days, as a source is asked of
 *  them, and never the instants that they begin and end with. */
export function daysOf(event: Event): { readonly earliest: string | null; readonly latest: string | null } {
  const when = dateGiven(event);
  if (when === null) return { earliest: null, latest: null };
  if (when.precision === "edtf") {
    const band = parseEdtf(when.value);
    return "refused" in band ? { earliest: null, latest: null } : { earliest: band.earliest, latest: band.latest };
  }
  const day = when.value.slice(0, 10);
  return isCalendarDate(day) ? { earliest: day, latest: day } : { earliest: null, latest: null };
}

/** Whether an event's date may be one of the inclusive days, in the date's own zone, as `heldUses` and `occurrencesFor`
 *  ask it. */
export function mayLieIn(event: Event, from: string | null, to: string | null): boolean {
  const { earliest, latest } = daysOf(event);
  return (from === null || latest === null || latest >= from) && (to === null || earliest === null || earliest <= to);
}

/** Every event of a window that `eventsConcerning` reads in parts: each part takes up from the day that the last event
 *  answered begins. Where one day has as many as it answers at once, and more follow, they can't all be read. */
// canon:9rdt90 — A source that cannot be read to its end is refused, and a short table is never made
export function readThrough(
  read: (window: { readonly from: string | null; readonly to: string | null }) => ReturnType<typeof eventsConcerning>,
  { from, to }: { readonly from: string | null; readonly to: string | null },
  zone: string,
): Outcome<readonly Event[], "date_malformed" | "unread" | "over"> {
  const found = new Map<string, Event>();
  for (let start = from; ; ) {
    const part = read({ from: start, to });
    if (!part.ok) return refuse(part.code === "date_malformed" ? "date_malformed" : "unread");
    for (const event of part.value.events) found.set(event.id, event);
    if (found.size > ACTS_MAX) return refuse("over");
    // Those with no day come last, so all that have one were read.
    const last = part.value.events.at(-1)?.when ?? null;
    if (!part.value.truncated || last === null) return accept([...found.values()]);
    const span = bounds(last);
    const day = "refused" in span || span.earliest === null ? null : localDay(span.earliest, zone);
    if (typeof day !== "string" || (start !== null && day <= start)) return refuse("unread");
    start = day;
  }
}

/** The id of what a provision is, at its version. */
export function provisionOf(id: string, source: ObligationSource): string {
  switch (source.kind) {
    case "norm":
    case "court":
      return source.path === null
        ? source.norm
        : `${source.norm}#${canonicalJson(source.path as unknown as JsonValue)}`;
    case "clause":
      return canonicalJson(source.clause as unknown as JsonValue);
    case "recommendation":
      return source.cites.document;
    default:
      return id;
  }
}

/** How a source stood on the days asked, by its answer. */
export const forceOf = (read: InForceRead): "yes" | "no" | "not_told" =>
  !("answer" in read)
    ? "yes"
    : read.answer.answer === "in_force"
      ? "yes"
      : read.answer.answer === "undetermined"
        ? "not_told"
        : "no";

/** Those taking part in an event in a role, each once; each is held to rest on the attestations that state it. */
export function takingPart(event: Event, role: "decider" | "subject", stated: Stated): readonly EntityId[] {
  const named = new Map<EntityId, Event["participants"][number]["attestation"][]>();
  for (const { entity, attestation } of event.participants.filter((one) => one.role === role))
    named.set(entity, [...(named.get(entity) ?? []), attestation]);
  for (const by of named.values()) stated.attested(event, by);
  return [...named.keys()];
}

/** What of an act its event alone says: its id and kind, who took part, and its day, month and year. */
export function eventCells(event: Event, offices: readonly EntityId[], stated: Stated) {
  stated.named(event.id);
  stated.dated(event);
  if (event.kindBy !== null) stated.attested(event, [event.kindBy]);
  const named = takingPart(event, "decider", stated);
  const deciders = named.length === 0 ? [...new Set(offices)] : named;
  const subjects = takingPart(event, "subject", stated);
  const when = dateGiven(event);
  const { earliest, latest } = daysOf(event);
  const within = (length: number): Cell =>
    earliest !== null && latest !== null && earliest.slice(0, length) === latest.slice(0, length)
      ? earliest.slice(0, length)
      : NOT_SETTLED;
  const cells: Cells = {
    event: event.id,
    act: event.kind,
    decider: joined(deciders),
    subject: subjects.length === 0 ? null : joined(subjects),
    date: when === null ? null : when.precision === "edtf" ? when.value : when.value.slice(0, 10),
    month: within(7),
    year: within(4),
  };
  return { deciders, subjects, cells };
}

// ---- what is stated of an act ----

/** One office's reason or decision: whose words are held, the value, and what tells each. */
type OfficeSaid = { readonly said: string; readonly value: Cell };

const documentOf = (words: SourceWords): string => (words.cites === null ? words.document : words.cites.document);

type Said = SourceWords & { readonly id: StatementId; readonly said: string };
/** The statements that tell what an office said, and how: its own whose words their document's text holds, else those of
 *  others; or that none was found there, or that it can't be told of one (`not_checked`). */
// canon:8ghvb1 — Undetermined is a first-class answer
export function tellingOf(all: readonly Said[]): {
  readonly said: string;
  readonly told: readonly Said[];
  readonly isTold: boolean;
} {
  const inText = (one: Said): boolean | null => (one.words === null ? null : one.inText);
  for (const [by, said] of [
    ["by_office", "stated"],
    ["reported", "reported"],
  ] as const) {
    const its = all.filter((one) => one.said === by);
    const found = its.filter((one) => inText(one) === true);
    if (found.length > 0) return { said, told: found, isTold: true };
    const unsure = its.filter((one) => inText(one) === null);
    if (unsure.length > 0) return { said: "not_checked", told: unsure, isTold: false };
  }
  return { said: "not_found", told: all, isTold: false };
}

/** The ways to see a statement, or word that none is there, each the ids it takes: its document, and with it, where its
 *  event was joined to another, the documents by which the call knew that event as it was said. */
type WaysOf = (one: { readonly id: StatementId }, document: string) => readonly (readonly string[])[];

/** What one office said of a part, holding what each statement that a cell is made of was read in. */
function officeSaid(
  part: ActRead["reason"] | NonNullable<ActRead["decision"]>,
  waysOf: WaysOf,
  stated: Stated,
  places: Place[],
): OfficeSaid {
  if (part.is === "not_looked_for") return { said: "not_looked_for", value: { why: "not_looked_for" } };
  if (part.is === "none_stated") {
    stated.byAny(part.read.flatMap((one) => waysOf(one, one.document)));
    return { said: "none_stated", value: { why: "none_stated" } };
  }
  const { said, told, isTold } = tellingOf(part.statements);
  stated.byAny(told.flatMap((one) => waysOf(one, documentOf(one))));
  if (!isTold) return { said, value: NOT_SETTLED };
  if ("decided" in part) {
    // Whether the statements agree is told by every one of them, a reported one too.
    const by = new Map<string, (readonly string[])[]>();
    for (const one of part.statements)
      by.set(one.decided, [...(by.get(one.decided) ?? []), ...waysOf(one, documentOf(one))]);
    for (const documents of by.values()) stated.byAny(documents);
    // What is made of a text kept inside the team stays there, a decision's code too.
    for (const { cites } of part.statements)
      if (cites !== null) places.push({ document: cites.document, extent: cites.extent as unknown as Extent });
    return { said, value: part.decided === null || part.decided === "differ" ? NOT_SETTLED : part.decided };
  }
  const by = new Map<string, (readonly string[])[]>();
  for (const one of told) {
    if (one.words === null) continue;
    by.set(one.words, [...(by.get(one.words) ?? []), ...waysOf(one, documentOf(one))]);
    places.push({ document: one.cites.document, extent: one.cites.extent as unknown as Extent });
  }
  for (const documents of by.values()) stated.byAny(documents);
  return { said, value: by.size === 0 ? NOT_SETTLED : joined(by.keys()) };
}

const sameCell = (one: Cell, other: Cell | undefined): boolean => JSON.stringify(one) === JSON.stringify(other);

/** What several offices said, where all said the same: what one said is never another's. */
function ofAll(each: readonly OfficeSaid[]): readonly [said: Cell, value: Cell] {
  const [first] = each;
  if (first === undefined || each.some(({ said }) => said !== first.said)) return [NOT_SETTLED, NOT_SETTLED];
  return [first.said, each.every(({ value }) => sameCell(value, first.value)) ? first.value : NOT_SETTLED];
}

const idsSaid = (part: ActRead["reason"] | NonNullable<ActRead["decision"]>): readonly StatementId[] =>
  (part.is === "stated" ? part.statements : part.is === "none_stated" ? part.read : []).map(({ id }) => id);

/** Reads what is stated of acts, and answers for each of them, by the places its askings have in the list, its cells. */
// canon:0qkhff — That an office stated no reason is a member's word on a document they read
// canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
export function saidReader(
  state: DatasetsState,
  ctx: CallContext,
  acts: readonly ActHeld[],
  stated: Stated,
  places: Place[],
): (at: readonly number[], withDecision: boolean) => Cells {
  const read: ActRead[] = [];
  for (let from = 0; from < acts.length; from += ACTS_MAX)
    read.push(...saidOfActs(state.officeActs, ctx, acts.slice(from, from + ACTS_MAX)));
  const ids = read.flatMap(({ reason, decision }) => [
    ...idsSaid(reason),
    ...(decision === null ? [] : idsSaid(decision)),
  ]);
  const known = statementKnownBy(state.officeActs, ctx, ids);
  const waysOf: WaysOf = ({ id }, document) =>
    known.get(id)?.map((documents) => [document, ...documents]) ?? [[document]];
  return (at, withDecision) => {
    const of = at.flatMap((i) => read[i] ?? []);
    const [reasonSaid, reason] = ofAll(of.map((one) => officeSaid(one.reason, waysOf, stated, places)));
    if (!withDecision) return { reason_said: reasonSaid, reason };
    const [decisionSaid, decision] = ofAll(
      of.flatMap((one) => (one.decision === null ? [] : [officeSaid(one.decision, waysOf, stated, places)])),
    );
    return { reason_said: reasonSaid, reason, decision_said: decisionSaid, decision };
  };
}

// ---- the table ----

/** A table worked out and not yet held. */
export type Composed = {
  readonly frozen: FrozenOf;
  readonly acts: readonly { readonly event: Event; readonly cells: Cells }[];
  readonly places: readonly Place[];
} & Pick<UsesRead, "rests" | "powers" | "gone">;

/** A table worked out, as its canonical bytes and the parts that a row of it is held by. */
export function bytesOf(state: DatasetsState, { frozen, acts }: Composed) {
  const columns = columnsOf(frozen.of, frozen.classBy);
  const header = columns.map(({ name }) => name);
  const undetermined: CellUndetermined[] = [];
  const rows: readonly TableRow[] = acts.map(({ cells }, i) => ({
    // Its rows are numbered from 1, having no sheet to number them.
    row: i + 1,
    cells: columns.map(({ name, type, locale }) => {
      const cell = cells[name] ?? null;
      const text = cell === null || typeof cell === "string" ? cell : null;
      const why = cell !== null && typeof cell !== "string" ? cell.why : cellWhy(type, text, locale);
      if (why !== null) undetermined.push({ row: i + 1, column: name, why });
      return text;
    }),
  }));
  // What was asked for is part of what the table is: two duties whose acts read alike are two tables. A table that the
  // class came from stands in it by its stand-in, since that one's key goes with its document.
  // canon:d5kpaf — An expunging leaves a tombstone, never the content
  const by = frozen.classBy;
  const through: FrozenOf =
    by?.by === "table" ? { ...frozen, classBy: { ...by, table: standInOf(state, by.table) ?? by.table } } : frozen;
  return { columns, header, rows, undetermined, bytes: canonicalBytes(columns, header, rows, through) };
}

/** Holds a table worked out, or finds the same one held already: the same cells, stated by the same documents. */
// canon:2pb6vf — A member may freeze the held uses of powers they may see, or the acts that a duty covers, into a table, one row per act; a machine never does
// canon:4x1he7 — Each row of a frozen table of acts takes its act's governing attestation's grade, and the table its weakest row's
export function holdActs(state: DatasetsState, ctx: CallContext, composed: Composed, focus: string | null): FrozenUses {
  // The secret is there before a class table's stand-in is asked for.
  secretOf(state, ctx);
  const { columns, header, rows, undetermined, bytes } = bytesOf(state, composed);
  const key = sha256(bytes);
  const grades = composed.acts.map(
    ({ event }): Grade => governingOf(event)?.grade ?? { scale: "capture", letter: null },
  );
  const read: UsesRead = {
    events: composed.acts.map(({ event }) => event.id),
    grades,
    rests: composed.rests,
    powers: composed.powers,
    gone: composed.gone,
    places: composed.places,
  };
  // The same cells stated by other documents, or graded otherwise, are a declaration of their own, seen by who sees
  // those.
  const same = (one: UsesRead) =>
    canonicalJson({ grades: one.grades, rests: one.rests, places: one.places } as unknown as JsonValue);
  const already = repeated(
    state,
    ctx,
    key,
    (row) => row.document === null && row.focus === focus && same(usesOf(state, row)) === same(read),
  );
  const rowsHeld = isRead(state, key);
  const made: Instant = state.nowOf([
    ...new Set([
      ...idsOfRests(read.rests),
      ...read.powers.flatMap(({ on }) => on),
      ...read.places.map((one) => one.document),
    ]),
  ]);
  const seq =
    already !== null
      ? Number(already.seq)
      : state.write(ctx, (tx) => {
          const [inserted] = runIn(
            tx,
            sql`INSERT INTO ${DATA_TABLE} (key, capture, extent, document, grade, columns, header, rows, bytes, undetermined_count, undetermined, vintage_key, vintage, focus, author, made_at, frozen) VALUES (${key}, ${key}, ${canonicalJson({ whole: "export" })}, ${null}, ${JSON.stringify(weakest(grades))}, ${JSON.stringify(columns)}, ${JSON.stringify(header)}, ${rows.length}, ${bytes.byteLength}, ${undetermined.length}, ${JSON.stringify(undetermined.slice(0, UNDETERMINED_LISTED))}, ${null}, ${null}, ${focus}, ${ctx.caller}, ${made}, ${canonicalJson(composed.frozen as unknown as JsonValue)}) RETURNING seq`,
          );
          const declaration = Number(inserted?.seq);
          holdStandIn(state, tx, key);
          holdUses(tx, declaration, read);
          if (!rowsHeld)
            for (const [at, { row, cells }] of rows.entries())
              must(
                append(tx, TABLE_ROW, { data_table: key, declaration, seq: at, row, cells: JSON.stringify(cells) }),
                "an act's row",
              );
          return declaration;
        });
  const [held] = state.rows(sql`SELECT * FROM ${DATA_TABLE} WHERE seq = ${seq}`);
  if (held === undefined || frozenOf(held) === null)
    throw new TypeError("datasets: a frozen table of acts was not held");
  return { table: tableOf(state, ctx, held), grade: json<Grade>(held.grade), rowGrades: usesOf(state, held).grades };
}

/** What works a table out, or refuses. */
export type Composing<C extends string> = Outcome<Composed, C>;
