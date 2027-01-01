// Recording what was found: each kind of fact by its own act, from the passage it was found in. What a passage says is
// shown beside the fields and never put in them as a member's reading of it.

import { codeWord } from "@civicsmith/edge-words";
import type { StandingAsked } from "@civicsmith/substrate-money";
import {
  act,
  field,
  form,
  type Given,
  layout,
  type Missing,
  type Phrase,
  said,
  state,
  together,
  undetermined,
  type View,
} from "@civicsmith/ui-shell";
import { type Chosen, choosing } from "./choosing.ts";
import { type Doing, type FindInView, type Match, tableAt, tableKey } from "./find-in-seen.ts";
import { OPS } from "./ops.ts";
import { asked, cited, isProject, orNull, questionField, roleField, type Told } from "./parts.ts";

/** What is called once a match is recorded; of a date or a fact about a person, with whether the passage was found to
 *  state it as it was entered, `null` where that can't be told; and, of a date, that it isn't kept with the question
 *  that was chosen. */
type Done = (inText?: boolean | null, apart?: true) => void;
/** An act that records a match: its op, by which it is offered at all, and the form for it. */
type Recording = {
  readonly op: { readonly name: string };
  readonly form: (view: FindInView, match: Match, held: Told | undefined, done: Done) => View;
};

const missing = (what: Phrase): Missing => ({ missing: what });
/** The passage a match stands at, as an act that cites one takes it. */
const passageOf = ({ document, place }: Match) => ({ document, extent: place });
/** The question that is chosen above, for which everything here is recorded. */
const forWhich = ({ chosen }: Given): string | null => chosen("for");

/** Several to choose from in a list that opens, each by its owner's word. */
const chooseOf = <Code extends string>(
  name: string,
  label: Phrase,
  codes: readonly Code[],
  word: (code: Code) => Phrase,
  help?: Phrase,
): View =>
  field({
    name,
    label,
    ...(help !== undefined && { help }),
    takes: { one: codes.map((code) => ({ value: code, words: said(word(code)) })) },
    choices: "menu",
  });
const lineOf = (name: string, label: Phrase, help?: Phrase): View =>
  field({ name, label, takes: "line", ...(help !== undefined && { help }) });

/** A date as a source gives it: a whole day, a month, a year, or a span of them. */
const WHOLE_DAY = /^\d{4}-\d{2}-\d{2}$/;
export const dated = (value: string, zone: string) => ({
  value,
  precision: WHOLE_DAY.test(value) ? ("day" as const) : ("edtf" as const),
  zone,
});

/** What is drawn once the team's own time zone is known, since a day begins and ends by it. */
const inZone = ({ readings: { zone } }: FindInView, draw: (zone: string) => View): View =>
  state(zone, ({ zone: stated }) =>
    stated === null ? layout("note", said("screen.find-in.zone-needed")) : draw(stated),
  );

// ---- a fact about a person ----

const PERSON_FACTS = ["name", "birth", "death", "locality", "contact"] as const;
const person: Recording = {
  op: OPS.recordPersonFact,
  form: (view, match, _held, done) => {
    const { key, read } = match;
    if (read.as !== "people") return together();
    const of = (name: string): string => `person-${name}-${key}`;
    let inText: boolean | null = null;
    return inZone(view, (zone) =>
      form(
        chooseOf(of("kind"), "screen.find-in.fact-kind", PERSON_FACTS, (kind) =>
          codeWord("people.person-fact-kind", kind),
        ),
        lineOf(of("value"), "screen.find-in.fact-value", "screen.find-in.fact-value-help"),
        layout("small", said("screen.find-in.fact-not-office")),
        lineOf(of("from"), "screen.find-in.fact-from", "screen.find-in.date-help"),
        lineOf(of("to"), "screen.find-in.fact-to", "screen.find-in.bound-help"),
        layout(
          "acts",
          act(OPS.recordPersonFact, {
            key,
            label: "screen.find-in.add-fact",
            tone: "primary",
            args: ({ chosen, typed }) => {
              const kind = chosen(of("kind"));
              const value = orNull(typed(of("value")));
              if (kind === null) return missing("screen.find-in.fact-kind-needed");
              if (value === null) return missing("screen.find-in.fact-value-needed");
              const bound = (name: string) => {
                const given = orNull(typed(of(name)));
                return given === null ? null : dated(given, zone);
              };
              return {
                person: read.entity,
                kind,
                value,
                valid: { valid: { from: bound("from"), to: bound("to"), zone } },
                cites: passageOf(match),
              };
            },
            // The act answers the fact's id alone. Where the fact can't be read then, it stays untold.
            next: async ({ written: { fact } }, _given, send) => {
              inText = null;
              const facts = await send(OPS.personFactsOf, { person: read.entity });
              inText = facts.find(({ id }) => id === fact)?.inText ?? null;
            },
            then: () => done(inText),
          }),
        ),
      ),
    );
  },
};

// ---- a date the document states ----

const DATED_FACTS = [
  "meeting",
  "adopted",
  "effective",
  "signed",
  "entered",
  "issued",
  "published",
  "received",
  "filed",
  "hearing",
  "period_covered",
  "edited",
] as const;
/** A date is drawn from a document because a member asks for it, which is enough by itself. Where they chose a question,
 *  it is then kept with that too, if it cites the document: the same press gives the same date for it. */
// canon:f49wsh — A dated fact is drawn out only for a capture a member cites or requests
const dateStated: Recording = {
  op: OPS.askForDate,
  form: ({ readings: { zone } }, match, held, done) => {
    const { key, read, document } = match;
    const of = (name: string): string => `dated-${name}-${key}`;
    /** The date as the fields have it, or what is missing of it. */
    const fact = (given: Given) => {
      const kind = given.chosen(of("kind"));
      const value = orNull(given.typed(of("value")));
      if (kind === null) return missing("screen.find-in.dated-kind-needed");
      if (value === null) return missing("screen.find-in.dated-value-needed");
      // A whole day is read in the zone of the team's place by the op itself; a month or a year comes with one.
      if (!WHOLE_DAY.test(value) && zone.is !== "read") return missing("screen.find-in.zone-unread");
      const at = WHOLE_DAY.test(value) || zone.is !== "read" ? "" : zone.value.zone;
      if (at === null) return missing("screen.find-in.zone-needed");
      return { passage: passageOf(match), kind, value: at === "" ? value : dated(value, at), method: "typed" };
    };
    let isApart = false;
    return form(
      layout("small", said("screen.find-in.dated-says")),
      chooseOf(of("kind"), "screen.find-in.dated-kind", DATED_FACTS, (kind) => codeWord("time", kind)),
      field({
        name: of("value"),
        label: "screen.find-in.dated-value",
        help: "screen.find-in.date-help",
        takes: "line",
        ...(read.as === "date" && read.date !== null && { starts: read.date }),
      }),
      layout(
        "acts",
        act(OPS.askForDate, {
          key,
          label: "screen.find-in.record-date",
          tone: "primary",
          args: fact,
          // Where the question can't have it, as one that doesn't cite the document, the date stands by itself.
          next: async (_answer, given, send) => {
            const [question, read] = [forWhich(given), fact(given)];
            isApart = question !== null;
            if (question === null || "missing" in read) return;
            const facts = [{ ...read, grade: held?.grade.letter ?? null }];
            await send(OPS.recordDatedFacts, { document, requestedBy: question, facts });
            isApart = false;
          },
          then: ({ written: { inText } }) => done(inText, isApart || undefined),
        }),
      ),
    );
  },
};

// ---- a requirement, held as what an office is measured against ----

const NORMS = ["statute", "regulation", "ordinance", "policy", "commitment", "standard"] as const;
const COPIES = ["official", "codifier", "in_force", "draft", "superseded", "production", "undetermined"] as const;
/** The rule a passage states, with the passage as its text. When it was in force is not said here, and reads as not
 *  stated; what more there is to say of it is said on its own page. */
const norm: Recording = {
  op: OPS.declareNorm,
  form: (_view, match, _held, done) => {
    const { key } = match;
    const of = (name: string): string => `norm-${name}-${key}`;
    return form(
      layout("small", said("screen.find-in.norm-says")),
      chooseOf(of("kind"), "screen.find-in.norm-kind", NORMS, (kind) => `screen.find-in.norm-${kind}`),
      lineOf(of("citation"), "screen.find-in.norm-citation", "screen.find-in.norm-citation-help"),
      lineOf(of("issuer"), "screen.find-in.norm-issuer", "screen.find-in.norm-issuer-help"),
      chooseOf(of("copy"), "screen.find-in.norm-copy", COPIES, (copy) => codeWord("norms", copy)),
      lineOf(of("edition"), "screen.find-in.norm-edition", "screen.find-in.norm-edition-help"),
      layout(
        "acts",
        act(OPS.declareNorm, {
          key,
          label: "screen.find-in.hold-standard",
          tone: "primary",
          args: (given) => {
            const [kind, copy] = [given.chosen(of("kind")), given.chosen(of("copy"))];
            const [citation, name] = [orNull(given.typed(of("citation"))), orNull(given.typed(of("issuer")))];
            const edition = orNull(given.typed(of("edition")));
            if (kind === null) return missing("screen.find-in.norm-kind-needed");
            if (citation === null) return missing("screen.find-in.norm-citation-needed");
            if (name === null) return missing("screen.find-in.norm-issuer-needed");
            if (copy === null) return missing("screen.find-in.norm-copy-needed");
            if (kind === "standard" && edition === null) return missing("screen.find-in.norm-edition-needed");
            return {
              citation,
              kind,
              issuer: { name },
              held: { state: "text", text: [passageOf(match)] },
              copy: { declared: copy, saysOfItself: [], currentThrough: null },
              period: { start: { stated: false }, end: { stated: false } },
              basis: null,
              supersedes: null,
              corrects: null,
              reason: given.reason,
              inquiry: forWhich(given),
              restrictedTo: null,
              detail:
                kind === "standard"
                  ? { designation: citation, edition, editionDate: null, access: null, target: null }
                  : null,
            };
          },
          then: () => done(),
        }),
      ),
    );
  },
};

// ---- a money figure ----

const MONEY = [
  "revenue",
  "expenditure",
  "transfer",
  "allocation",
  "payment",
  "contribution",
  "gift",
  "income",
  "behested",
  "settlement",
  "debt",
  "balance",
  "fee_charged",
  "other",
] as const;
const PHASES = ["proposed", "adopted", "adjusted", "actual"] as const;
const STAGES = ["encumbered", "incurred", "paid", "assessed", "collected"] as const;
const BASES = ["budgetary", "cash", "modified_accrual", "accrual", "undetermined"] as const;
const STANDINGS = ["partial", "preliminary", "final", "amended", "undetermined"] as const;
/** What a member chooses to say that they haven't looked, so that a choice made by mistake can be taken back. */
const NOT_LOOKED = "not_looked";
/** How settled the document says that a figure is, `null` where nothing was chosen or they haven't looked; or what
 *  is missing of it. Its words stand in the passage of the match, unless another was chosen (`elsewhere`). */
// canon:qgypzy — A figure's standing is what its source says of it, and undetermined where the source says nothing
function standingOf(
  standing: string | null,
  words: string | null,
  match: Match,
  elsewhere: Chosen | null,
): { readonly standing: StandingAsked | null } | Missing {
  if (standing === null || standing === NOT_LOOKED)
    return words === null ? { standing: null } : missing("screen.find-in.money-standing-needed");
  if (standing === "undetermined")
    return words === null ? { standing: { standing } } : missing("screen.find-in.money-standing-needed");
  if (words === null) return missing("screen.find-in.money-standing-words-needed");
  const place = elsewhere?.place ?? null;
  const passage = elsewhere === null || place === null ? passageOf(match) : { document: elsewhere.id, extent: place };
  return { standing: { standing, words, passage: passage as NonNullable<StandingAsked["passage"]> } };
}
const money: Recording = {
  op: OPS.recordFact,
  form: (view, match, _held, done) => {
    const { key, words } = match;
    const { memory, remember, readings } = view;
    const { looking, chosen: elsewhere } =
      memory.settledBy?.key === key ? memory.settledBy : { looking: null, chosen: null };
    const of = (name: string): string => `money-${name}-${key}`;
    return inZone(view, (zone) =>
      form(
        field({
          name: of("figure"),
          label: "screen.find-in.money-figure",
          help: "screen.find-in.money-figure-help",
          takes: "line",
          // Where the words found are the figure alone they are what the source printed; a member checks them.
          ...(words.length <= 60 && match.read.as === "money" && match.read.figure !== null && { starts: words }),
        }),
        chooseOf(of("kind"), "screen.find-in.money-kind", MONEY, (kind) => codeWord("money", kind)),
        chooseOf(of("phase"), "screen.find-in.money-phase", PHASES, (phase) => codeWord("money", phase)),
        chooseOf(
          of("stage"),
          "screen.find-in.money-stage",
          STAGES,
          (stage) => codeWord("money", stage),
          "screen.find-in.money-stage-help",
        ),
        chooseOf(
          of("basis"),
          "screen.find-in.money-basis",
          BASES,
          (basis) => codeWord("money", basis),
          "screen.find-in.money-basis-help",
        ),
        chooseOf(
          of("standing"),
          "screen.find-in.money-standing",
          [...STANDINGS, NOT_LOOKED],
          (standing) =>
            standing === NOT_LOOKED ? "screen.find-in.money-standing-not-looked" : codeWord("calc.standing", standing),
          "screen.find-in.money-standing-help",
        ),
        lineOf(of("standing-words"), "screen.find-in.money-standing-words", "screen.find-in.money-standing-words-help"),
        choosing({
          name: of("standing-passage"),
          label: "screen.find-in.money-standing-elsewhere",
          help: "screen.find-in.money-standing-elsewhere-help",
          chosen: elsewhere,
          looking,
          found: readings.passages,
          look: (next) => remember({ settledBy: { key, looking: next, chosen: elsewhere } }),
          choose: (next) => remember({ settledBy: { key, looking: null, chosen: next } }),
        }),
        lineOf(of("period"), "screen.find-in.money-period", "screen.find-in.date-help"),
        lineOf(of("fiscal"), "screen.find-in.money-fiscal", "screen.find-in.money-fiscal-help"),
        lineOf(of("payer"), "screen.find-in.money-payer", "screen.find-in.money-party-help"),
        lineOf(of("payee"), "screen.find-in.money-payee", "screen.find-in.money-party-help"),
        layout(
          "acts",
          act(OPS.recordFact, {
            key,
            label: "screen.find-in.read-money",
            tone: "primary",
            args: (given) => {
              const { chosen, typed } = given;
              const [kind, phase, stage] = [chosen(of("kind")), chosen(of("phase")), chosen(of("stage"))];
              const [printed, basis] = [orNull(typed(of("figure"))), chosen(of("basis"))];
              const [period, label] = [orNull(typed(of("period"))), orNull(typed(of("fiscal")))];
              if (printed === null) return missing("screen.find-in.money-figure-needed");
              if (kind === null) return missing("screen.find-in.money-kind-needed");
              if (phase === null) return missing("screen.find-in.money-phase-needed");
              if (phase === "actual" && stage === null) return missing("screen.find-in.money-stage-needed");
              if (basis === null) return missing("screen.find-in.money-basis-needed");
              if (period === null && label === null) return missing("screen.find-in.money-period-needed");
              const settled = standingOf(chosen(of("standing")), orNull(typed(of("standing-words"))), match, elsewhere);
              if ("missing" in settled) return settled;
              const party = (name: string) => {
                const asWritten = orNull(typed(of(name)));
                return asWritten === null
                  ? { stated: false }
                  : { stated: true, entity: null, fund: null, account: null, asWritten, identifier: null };
              };
              return {
                figure: printed,
                kind,
                phase,
                stage: phase === "actual" ? stage : null,
                adjusts: null,
                standing: settled.standing,
                basis,
                period: {
                  period: period === null ? null : dated(period, zone),
                  fiscal: label === null ? null : { label, body: null },
                },
                debtPart: null,
                payer: party("payer"),
                payee: party("payee"),
                balanceClass: null,
                buys: null,
                concerns: [],
                source: { passage: passageOf(match) },
                method: "typed",
                inquiry: forWhich(given),
              };
            },
            then: () => done(),
          }),
        ),
      ),
    );
  },
};

// ---- a table ----

const TYPES = ["string", "number", "integer", "date", "datetime", "boolean"] as const;
/** Declaring the table a column stands in: its first row is its header, and the member says what each column holds. The
 *  cells are read only once somebody asked for them. */
const table: Recording = {
  op: OPS.declareTable,
  form: (view, match, held, done) => {
    const { document } = match;
    const { part } = tableAt(tableKey(match));
    const { key } = match;
    const reading = asked(view.readings.cells);
    if (reading.is === "refused" && reading.refusal.code === "part_not_interpreted")
      return layout(
        "stack",
        layout("small", said("screen.find-in.table-unread")),
        layout(
          "acts",
          act(OPS.interpretPart, {
            on: document,
            key,
            label: "screen.find-in.table-read",
            args: () => ({ document, part, for: { question: null, project: null } }),
          }),
        ),
      );
    return state(reading, ({ cells }) => {
      const first = Math.min(...cells.map((cell) => cell.row));
      const header = cells.filter((cell) => cell.row === first).map(({ text }) => text ?? "");
      const capture = held?.capture ?? null;
      if (header.length === 0 || capture === null) return undetermined(said("screen.find-in.table-no-header"));
      const of = (name: string, at: number): string => `table-${name}-${at}-${key}`;
      return form(
        layout("small", said("screen.find-in.table-says")),
        ...header.map((name, at) =>
          chooseOf(
            of("type", at),
            { key: "screen.find-in.table-column", values: { column: name } },
            TYPES,
            (type) => `screen.find-in.type-${type}`,
          ),
        ),
        lineOf(`table-unit-${key}`, "screen.find-in.table-unit", "screen.find-in.table-unit-help"),
        layout(
          "acts",
          act(OPS.declareTable, {
            key,
            label: "screen.find-in.declare-table",
            tone: "primary",
            args: ({ chosen, typed }) => {
              const types = header.map((_, at) => chosen(of("type", at)));
              if (types.some((type) => type === null)) return missing("screen.find-in.table-types-needed");
              const unit = orNull(typed(`table-unit-${key}`));
              const { within } = view.address;
              return {
                capture,
                extent: extentOf(match, held),
                columns: header.map((name, at) => ({
                  name,
                  type: types[at],
                  role: null,
                  resolves: null,
                  unit: types[at] === "number" || types[at] === "integer" ? unit : null,
                  combinedMeasure: false,
                  locale: null,
                })),
                header,
                vintage: null,
                focus: within !== null && isProject(within) ? within : null,
              };
            },
            then: () => done(),
          }),
        ),
      );
    });
  },
};
/** Where a table is read from: the whole of a file that is one table, else the sheet's own range. */
const extentOf = ({ place }: Match, held: Told | undefined) => {
  const { sheet, range } = place as unknown as { readonly sheet?: string; readonly range?: string };
  const flat = held?.mediaType?.startsWith("text/") ?? false;
  return flat || sheet === undefined ? { whole: "file" } : { sheet, range: range ?? null };
};

// ---- a passage cited ----

/** Citing the passage in the question chosen above, or in one chosen here. How it bears is the member's to say. */
const cite: Recording = {
  op: OPS.citeLeg,
  form: (view, match, _held, done) => {
    const { key, document, place } = match;
    const of = (name: string): string => `cite-${name}-${key}`;
    return state(view.readings.questions, (open) =>
      form(
        questionField(of("in"), "screen.document.cite-in", open, "screen.find-in.cite-in-help"),
        roleField(of("role")),
        layout(
          "acts",
          act(OPS.citeLeg, {
            key,
            label: "screen.find-in.cite",
            tone: "primary",
            args: (given) =>
              cited({ document, place }, given.chosen(of("in")) ?? forWhich(given), given.chosen(of("role"))),
            then: () => done(),
          }),
        ),
      ),
    );
  },
};

export const recording: Readonly<Record<Doing, Recording>> = { person, dated: dateStated, norm, money, table, cite };
