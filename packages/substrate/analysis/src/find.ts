// What analysis answers to a search: each calculation the call may see whole, with the words it shows, the parties and
// the body it measures, the documents it rests on, its grade and the period it covers; and which calculations cite a
// passage in their own right.
import type { Figure } from "@civicsmith/found-calc";
import { bounds, type DateTime, localDay, type Validity } from "@civicsmith/found-civil-time";
import { canonicalExtent, type Extent, extentCovers, readExtent } from "@civicsmith/found-passages";
import type {
  FindDeclaration,
  FindField,
  FindPart,
  CitedPassage as FoundPassage,
  Grade,
  RecordedAt,
  RecordedAtAnswer,
  RecordedAtAsk,
} from "@civicsmith/kernel-dimension";
import { canonicalJson, type Id, type JsonValue, type ObjectTypeName, type Outcome } from "@civicsmith/kernel-grammar";
import type { CallContext, ForeignCode } from "@civicsmith/kernel-ops";
import { type Row, sql } from "@civicsmith/kernel-store";
import type { AsJson, CitedPassage } from "@civicsmith/substrate-entities";
import { factOf, type MoneyFact } from "@civicsmith/substrate-money";
import type { Input, Results, TargetReading, Terms, Threshold, WorkbookBinding } from "../contract.ts";
import { statusSeen } from "./calculations.ts";
import { lastDay } from "./compute.ts";
import { tableRow } from "./datasets.ts";
import { CALCULATION_KINDS } from "./declare.ts";
import { calculationRow, gradeSeen } from "./inputs.ts";
import { accept } from "./outcome.ts";
import { type FieldValue, type Found, type Holds, LOOK_MAX, type Records, searchCount, searchPage } from "./search.ts";
import { json, text, textOrNull } from "./shapes.ts";
import type { AnalysisState } from "./state.ts";
import { CALC_INPUT, CALCULATION, WORKBOOK, WORKBOOK_BINDING } from "./tables.ts";

/** The record type a calculation is cited, graded and searched as. */
export const CALCULATION_TYPE = "calculation" as ObjectTypeName;

const field = (name: string, holds: FindField["holds"], values?: readonly string[]): FindField =>
  values === undefined ? { name, holds, sortable: true } : { name, holds, values, sortable: true };

/** What may be asked of a calculation: its engine, what it computes and where it stands; its grade, and its parties'
 *  beside it; its question; and when it was made and accepted. */
const FIELDS: readonly FindField[] = Object.freeze([
  field("engine", "closed", ["recipe", "workbook"]),
  field("kind", "closed", CALCULATION_KINDS),
  field("status", "closed", ["unchecked", "agrees", "differs", "stale"]),
  field("grade", "grade"),
  field("parties", "grade"),
  field("question", "text"),
  field("made", "date"),
  field("accepted", "date"),
]);

/** A passage a calculation or a binding of its workbook cites in its own right, with who cited it. */
type Own = { readonly passage: CitedPassage; readonly by: string };

/** The passages a calculation cites in its own right: its cited figures', its threshold value's, and those of its
 *  workbook's standing bindings. */
function ownPassages(state: AnalysisState, row: Row): readonly Own[] {
  const by = text(row.author);
  const out: Own[] = json<readonly Input[]>(row.inputs).flatMap(({ ref }) =>
    "figure" in ref ? [{ passage: ref.cites, by }] : [],
  );
  const threshold = row.threshold === null ? null : json<Threshold>(row.threshold);
  if (threshold !== null && "value" in threshold) out.push({ passage: threshold.cites, by });
  for (const { source, author } of bindingsOf(state, row))
    if ("figure" in source) out.push({ passage: source.cites, by: author });
  return out;
}

/** The sources of a workbook's standing bindings, each with who bound it; none for a recipe. */
const bindingsOf = (state: AnalysisState, row: Row) =>
  row.workbook === null
    ? []
    : state
        .rows(
          sql`SELECT source, author FROM ${WORKBOOK_BINDING} WHERE calculation = ${text(row.id)} AND withdrawn IS NULL ORDER BY seq`,
        )
        .map((one) => ({ source: json<WorkbookBinding["source"]>(one.source), author: text(one.author) }));

/** A document cited whole. */
// canon:twyb3n — A citation that names no part means the whole document; an extent is never empty
const whole = (document: string): CitedPassage =>
  ({ document, extent: { kind: "document", ref: "the whole document" } }) as unknown as CitedPassage;

/** The passages a calculation rests on, as the call sees them: its own; its tables' and its workbook's captures, whole;
 *  and what its money inputs were read from. What rests on another calculation, a set or a draw is found through that. */
function restsOn(
  state: AnalysisState,
  ctx: CallContext,
  row: Row,
  facts: readonly MoneyFact[],
): readonly FoundPassage[] {
  const out: CitedPassage[] = ownPassages(state, row).map((one) => one.passage);
  const table = (key: string): void => {
    const document = tableRow(state, ctx, key)?.document ?? null;
    if (document !== null) out.push(whole(text(document)));
  };
  for (const { ref } of json<readonly Input[]>(row.inputs)) if ("table" in ref) table(ref.table);
  for (const { source } of bindingsOf(state, row)) if ("table" in source) table(source.table);
  if (row.workbook !== null)
    for (const one of state.rows(sql`SELECT document FROM ${WORKBOOK} WHERE calculation = ${text(row.id)}`))
      out.push(whole(text(one.document)));
  for (const { source } of facts) {
    if ("passage" in source) out.push(source.passage);
    if ("tableRow" in source) table(source.tableRow.table);
  }
  const keyed = out.map((one) => [canonicalJson(one as unknown as JsonValue), one] as const);
  return [...new Map(keyed).values()] as unknown as readonly FoundPassage[];
}

/** What a calculation's own inputs name, each once: a recipe's as indexed when it was made; a workbook's standing
 *  bindings', since the index keeps those withdrawn, which it rests on no longer. */
// canon:3h8fv8 — Every fact carries its basis and a grade that says how it was established, never truth
function basisOf(state: AnalysisState, row: Row): readonly Id<string>[] {
  const refs =
    row.workbook === null
      ? state.rows(sql`SELECT ref FROM ${CALC_INPUT} WHERE calculation = ${text(row.id)}`).map((one) => text(one.ref))
      : bindingsOf(state, row).map(({ source }) => ("table" in source ? source.table : source.cites.document));
  return [...new Set<string>(refs)].sort() as Id<string>[];
}

/** The entities a calculation concerns: the body its target is read for, and the parties and funds of its money. */
function concerns(row: Row, facts: readonly MoneyFact[]): readonly Id<string>[] {
  const out = new Set<string>();
  if (row.target !== null) out.add(json<TargetReading>(row.target).body);
  for (const { payer, payee } of facts)
    for (const party of [payer, payee])
      if (party.stated) for (const id of [party.entity, party.fund]) if (id !== null) out.add(id);
  return [...out] as Id<string>[];
}

/** The calculation's value as parts: a figure's exact text or its bounds, with its unit and currency; a comparison; a
 *  count of rows; or a value that is undetermined. */
function valueParts(results: Results): readonly FindPart[] {
  const { value } = results;
  if ("comparison" in value) return [{ part: "comparison", value: value.comparison }];
  if ("rows" in value) return [{ part: "rows", value: value.rows }];
  if ("undetermined" in value) return [{ part: "value", value: null }];
  const figure = value.figure as unknown as Figure;
  const signed = (one: string): string => `${figure.sign === "-" ? "-" : ""}${one}`;
  return [
    ...("value" in figure
      ? [{ part: "value", value: signed(figure.value) }]
      : [
          { part: "low", value: signed(figure.low) },
          { part: "high", value: signed(figure.high) },
        ]),
    ...(figure.unit === undefined ? [] : [{ part: "unit", value: figure.unit }]),
    ...(figure.currency === undefined ? [] : [{ part: "currency", value: figure.currency }]),
  ];
}

/** The first and last local days a period covers, in its own zone, each `null` where the period leaves it open. */
function daysOf(period: AsJson<DateTime>): { readonly first: string | null; readonly last: string | null } {
  const read = bounds(period as unknown as DateTime);
  const first = "refused" in read || read.earliest === null ? null : localDay(read.earliest, period.zone);
  return { first: typeof first === "string" ? first : null, last: lastDay(period) };
}

/** Whether a period shares a day with those asked: undetermined where only an end it leaves open could settle it. */
function sharesDay({ first, last }: ReturnType<typeof daysOf>, from: string, to: string): Holds {
  if ((last !== null && last < from) || (first !== null && first > to)) return false;
  const known = (day: string | null) => day !== null && day >= from && day <= to;
  return (first !== null && last !== null) || known(first) || known(last) ? true : null;
}

/** A grade as a field holds it: its letter, or `undefined` where it is undetermined. */
const letterOf = (grade: Grade): FieldValue => grade.letter ?? undefined;

/** A calculation as a search reads it, or `null` where the call may not see it whole. */
// canon:v2aghh — A dimension answers a search by a typed read under its own sight, and find keeps no copy of its rows
// canon:wh3v52 — A calculation with any input the viewer may not see is withheld whole, answered as an absent one
function foundOf(state: AnalysisState, ctx: CallContext, id: string): Found | null {
  const row = calculationRow(state, ctx, id);
  if (row === null) return null;
  const facts = json<readonly Input[]>(row.inputs).flatMap(({ ref }) =>
    "moneyFacts" in ref
      ? ref.moneyFacts.flatMap((fact) => {
          const read = factOf(state.money, ctx, fact);
          return read.ok ? [read.value] : [];
        })
      : [],
  );
  const terms = json<Terms>(row.terms);
  const grade = gradeSeen(state, ctx, row);
  const period = json<AsJson<DateTime>>(row.period);
  const days = daysOf(period);
  const question = text(row.question);
  const words = (
    [
      ["question", question],
      // A workbook's terms are its question again.
      ["counts", terms.counts === question ? null : terms.counts],
      ["population", terms.population],
      ["definition", terms.definition],
      ["method_note", textOrNull(row.method_note)],
    ] as const
  ).flatMap(([part, value]) => (value === null ? [] : [{ part, value }]));
  const values: Readonly<Record<string, FieldValue>> = {
    engine: text(row.engine),
    kind: textOrNull(row.kind),
    status: statusSeen(state, ctx, row),
    grade: letterOf(grade.grade),
    parties: grade.parties === null ? null : letterOf(grade.parties),
    question,
    made: text(row.made_at),
    accepted: textOrNull(row.accepted_at),
  };
  const valid: Validity = {
    valid: { from: days.first, to: days.last, precision: "day", zone: period.zone },
  };
  return {
    item: {
      record: id as Id<string>,
      type: CALCULATION_TYPE,
      shown: [
        ...words,
        ...valueParts(json<Results>(row.results)),
        // A part no value is held for is not shown; one held undetermined is, as `null`.
        ...Object.entries(values).flatMap(([part, value]) =>
          part === "question" || value === null ? [] : [{ part, value: value ?? null }],
        ),
      ],
      concerns: concerns(row, facts),
      cites: restsOn(state, ctx, row, facts),
      grounds: { basis: { cites: basisOf(state, row) }, grade: grade.grade },
      valid,
    },
    fields: values,
    texts: words.map((one) => one.value),
    within: (from, to) => sharesDay(days, from, to),
  };
}

const records = (state: AnalysisState, ctx: CallContext): Records => ({
  ids: (after) =>
    state.rows(sql`SELECT id FROM ${CALCULATION} WHERE id > ${after ?? ""} ORDER BY id`).map((row) => text(row.id)),
  read: (id) => foundOf(state, ctx, id),
});

/** The calculations citing one of the passages or a part of one in their own right, each with who cited it, in the
 *  order of their ids. */
function recordedAt(
  state: AnalysisState,
  ctx: CallContext,
  ask: RecordedAtAsk,
): Outcome<RecordedAtAnswer, ForeignCode> {
  const items: RecordedAt[] = [];
  let looked = 0;
  // Only what names the document is read: an input's or a binding's is indexed, a threshold's stands in its row.
  for (const { id } of state.rows(
    sql`SELECT id FROM ${CALCULATION} WHERE id IN (SELECT calculation FROM ${CALC_INPUT} WHERE ref = ${ask.document}) OR instr(COALESCE(threshold, ''), ${JSON.stringify(ask.document)}) > 0 ORDER BY id`,
  )) {
    const row = calculationRow(state, ctx, text(id));
    if (row === null) continue;
    if (looked === LOOK_MAX) return accept({ items, bounded: true });
    looked++;
    const at = new Map<string, { readonly extent: Extent; readonly by: string }>();
    for (const { passage, by } of ownPassages(state, row)) {
      const read = (passage.document as string) === ask.document ? readExtent(passage.extent) : null;
      if (!read?.ok || !ask.extents.some((extent) => extentCovers(extent, read.extent))) continue;
      const key = canonicalExtent(read.extent);
      if (!at.has(key)) at.set(key, { extent: read.extent, by });
    }
    for (const { extent, by } of at.values()) {
      if (items.length === ask.limit) return accept({ items, bounded: true });
      items.push({
        record: text(id) as Id<string>,
        type: CALCULATION_TYPE,
        extent: extent as unknown as JsonValue,
        recordedBy: by as RecordedAt["recordedBy"],
      });
    }
  }
  return accept({ items, bounded: false });
}

/** What analysis declares of itself to a search. */
// canon:v2aghh — A dimension answers a search by a typed read under its own sight, and find keeps no copy of its rows
export const findDeclaration = (state: AnalysisState): FindDeclaration => ({
  fields: FIELDS,
  find: (ctx, ask) => searchPage(records(state.serve(), ctx), ask, FIELDS, state.zone()),
  count: (ctx, ask) => searchCount(records(state.serve(), ctx), ask, FIELDS, state.zone()),
  recordedAt: (ctx, ask) => recordedAt(state.serve(), ctx, ask),
});
