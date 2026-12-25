// What members state of a document under their own name: every such reading, and taking one's own back; and saying what
// the figures it holds count, for which period and how settled they are, each with the words that say so.

import { codeWord } from "@civicsmith/edge-words";
import {
  act,
  called,
  day,
  facts,
  field,
  fold,
  type Given,
  layout,
  list,
  moment,
  origin,
  type Phrase,
  paragraph,
  press,
  type RowParts,
  row,
  said,
  state,
  strong,
  subsection,
  tag,
  together,
  type View,
  withIcon,
  written,
} from "@civicsmith/ui-shell";
import { mayCite, quoteOf } from "./citing.ts";
import { type Labels, subjectNamed } from "./naming.ts";
import { OPS } from "./ops.ts";
import { joined, line, type Placed, pageOf, placeOf, space, turning, WHOLE_DOCUMENT } from "./parts.ts";
import { chosenFor, finder } from "./picking.ts";
import {
  type Chosen,
  type DocumentView,
  type Reads,
  STATES_NOTHING,
  type Stating,
  type Text,
  turnedIn,
  turner,
  type WithSubjects,
} from "./seen.ts";

// ---- what a reading says ----

/** What a reading says, be it proposed or stated. */
export type ReadOfIt =
  Reads["proposals"]["items"][number]["proposal"]["proposes"] | Reads["stated"]["items"][number]["holds"];

type Cell = Extract<ReadOfIt, { readonly of: "table" }>["cells"][number];
/** Every cell of a proposed table, a line for each row, so that nobody takes up one they haven't seen. */
const rowsOf = (cells: readonly Cell[]): readonly string[] => {
  const rows = new Map<number, Cell[]>();
  for (const cell of cells) rows.set(cell.row, [...(rows.get(cell.row) ?? []), cell]);
  return [...rows]
    .toSorted(([one], [other]) => one - other)
    .map(([, all]) =>
      all
        .toSorted((one, other) => one.column - other.column)
        .map(({ text }) => text)
        .join(" | "),
    );
};

type Datum = Extract<ReadOfIt, { readonly of: "data" }>["data"][number];
/** What is said of figures the document holds, each with the words it rests on, or that the document doesn't say. */
// canon:qgypzy — A figure's standing is what its source says of it, and undetermined where the source says nothing
function datum(labels: Labels, { part, measures, period, standing }: Datum): View {
  const by = (quote: string, ...what: readonly View[]): View => line(together(...what), called(quoteOf(quote)));
  const unsaid = said(codeWord("interpretation", "not_stated"));
  const subjects = measures?.of.map((one) => ("name" in one ? called(one.name) : subjectNamed(one.entity, labels)));
  return facts([
    ...(part === null ? [] : [[codeWord("interpretation", "part"), placeOf(part as unknown as Placed)] as const]),
    [
      codeWord("interpretation", "measures"),
      measures === null ? unsaid : by(measures.quote, called(measures.what), called(", "), joined(subjects ?? [])),
    ],
    [
      codeWord("interpretation", "period"),
      period === null
        ? unsaid
        : by(
            period.quote,
            said(codeWord("civil-time.period-unit", period.unit)),
            called(": "),
            day(period.start),
            ...(period.start === period.end ? [] : [called(" – "), day(period.end)]),
          ),
    ],
    [
      codeWord("interpretation", "standing"),
      standing === null ? unsaid : by(standing.quote, said(codeWord("calc.standing", standing.is))),
    ],
  ]);
}

/** The entities of the registry that the figures of some readings are of. */
export const subjectsMeasured = (readings: readonly ReadOfIt[]): readonly string[] => [
  ...new Set(
    readings.flatMap((one) =>
      one.of === "data"
        ? one.data.flatMap(({ measures }) => measures?.of.flatMap((of) => ("entity" in of ? [of.entity] : [])) ?? [])
        : [],
    ),
  ),
];

/** Whether the document still has the words that something stated was held to, said where it doesn't, or where that can't
 *  be told. Of something proposed nothing is said: it is judged as it is taken up. */
function stillThere(stated: object): View | null {
  if (!("still" in stated) || stated.still === true) return null;
  return layout(
    "small",
    stated.still === false
      ? tag("screen.document.stated-gone", { as: "attention" })
      : said("screen.document.stated-unread"),
  );
}

/** All that a reading says of the document, be it proposed or stated. */
export function whatIsRead(what: ReadOfIt, named: WithSubjects<unknown>["called"]): View {
  switch (what.of) {
    case "names":
      return list(
        what.names.map((one) => {
          const { label, key, quote } = one;
          return together(line(called(label ?? key ?? quoteOf(quote)), called(quoteOf(quote))), stillThere(one));
        }),
      );
    case "data":
      return list(
        what.data.map((one) => together(datum(named?.is === "read" ? named.value : [], one), stillThere(one))),
      );
    case "table":
      return together(
        paragraph(said({ key: "screen.document.table-size", values: { rows: what.rows, columns: what.columns } })),
        list(rowsOf(what.cells).map(called)),
        stillThere(what),
      );
    case "cleaned":
      return together(
        paragraph(said("screen.document.proposes-cleaned")),
        layout("passage", called(what.text)),
        stillThere(what),
      );
    case "parts":
      return together(
        paragraph(said("screen.document.proposes-parts")),
        list(what.parts.map(({ quote }) => called(quoteOf(quote)))),
      );
  }
}

// ---- what members stated ----

type Stated = Reads["stated"]["items"][number];
/** How a proposal became a member's statement: that a machine proposed it, unless the words are the member's own. */
// canon:b386fv — One accepting act covers every kind of proposal, and the record keeps how it was taken up
// canon:0xnnfv — Machine work is labeled as machine work wherever it is shown
const takenUp = ({ machine, uptake }: NonNullable<Stated["from"]>): View => {
  const how =
    machine === null && uptake === "as_proposed"
      ? said("screen.document.stated-from-member")
      : said(codeWord("work", uptake));
  return machine === null || uptake === "own_words" ? how : together(origin({ by: "machine", facts: how }), space, how);
};
/** One reading a member stated: what it says, what it was taken up from, why they say so, and taking it back, for whoever
 *  stated it. */
function statedRow(
  view: DocumentView,
  named: WithSubjects<unknown>["called"],
  { stated, by, at, holds, from, justification, withdrawn }: Stated,
): RowParts {
  return {
    key: `stated-${stated}`,
    mark: withIcon(withdrawn === null ? "signed" : "sever"),
    words: together(said({ key: "screen.document.stated-by", values: { member: by } }), space, moment(at)),
    beneath: [
      from === null ? null : takenUp(from),
      withdrawn === null ? null : tag("screen.document.stated-back", { as: "attention" }),
    ],
    says: together(
      whatIsRead(holds, named),
      justification === null ? null : paragraph(written(justification)),
      withdrawn === null
        ? null
        : paragraph(
            said("screen.document.stated-back-on"),
            space,
            moment(withdrawn.at),
            called(": "),
            written(withdrawn.reason),
          ),
    ),
    ...(withdrawn === null &&
      by === view.me?.member && {
        end: act(OPS.withdrawStated, { key: stated, tone: "quiet", args: ({ reason }) => ({ stated, reason }) }),
      }),
  };
}
/** Every reading members stated of it, those taken back among them. */
// canon:62xrte — A reading a caller carries in is the caller's assertion, with the caller's standing
export const statedOf = (view: DocumentView): View =>
  state(view.readings.stated, ({ items, next, called: named }) => {
    const turned = turnedIn(view.memory, "stated");
    if (items.length === 0 && turned.length === 0) return together();
    return subsection(
      "screen.document.stated",
      layout("sheet", ...items.map((one) => row(statedRow(view, named, one)))),
      turning("stated", turned, next, turner(view, "stated")),
    );
  });

// ---- what its figures are ----

type Thing = "measures" | "period" | "standing";
const UNITS = ["day", "week", "month", "quarter", "year", "fiscal_year", "named"] as const;
const STANDINGS = ["partial", "preliminary", "final", "amended"] as const;
const among = <T extends string>(all: readonly T[], value: string | null): T | undefined =>
  all.find((one) => one === value);

/** The names of the form's fields. Each statement has its own, so that nothing said of one stands there for the next. */
const fieldsOf = (stated: number) =>
  ({
    what: `figures-what-${stated}`,
    unit: `figures-unit-${stated}`,
    start: `figures-start-${stated}`,
    end: `figures-end-${stated}`,
    standing: `figures-standing-${stated}`,
    // What of a passage says so is written of that one alone.
    words: (thing: Thing, { key }: Chosen) => `figures-words-${thing}-${key}-${stated}`,
  }) as const;

/** The words that say one thing: the passage the member chose on the page for it, or what of that they wrote out. */
function wordsFor({ memory, remember }: DocumentView, thing: Thing): View {
  const { passage, stating } = memory;
  const chosen = stating[thing];
  return together(
    layout(
      "acts",
      press({
        key: thing,
        label: "screen.document.figures-take",
        means: passage === null ? "screen.document.figures-choose" : "screen.document.figures-take-means",
        does: () => {
          if (passage !== null) remember({ stating: { ...stating, [thing]: passage } });
        },
      }),
    ),
    chosen === null
      ? layout("small", said("screen.document.figures-choose"))
      : together(
          layout(
            "small",
            said("screen.document.figures-chosen"),
            space,
            placeOf(chosen.place),
            called(": "),
            called(quoteOf(chosen.text)),
          ),
          field({
            name: fieldsOf(stating.stated).words(thing, chosen),
            label: "screen.document.figures-words",
            help: "screen.document.figures-words-help",
            takes: "line",
          }),
        ),
  );
}

/** What holds a passage: its page, or its table in a word-processing document; `null` where there is neither. */
function around(place: Placed): Placed | null {
  const page = pageOf(place);
  if (place.kind === "pdf-page" && page !== null) return { kind: place.kind, ref: `page ${page + 1}`, page };
  if (place.kind !== "doc-table" || !("table" in place) || typeof place.table !== "number") return null;
  const table = { kind: place.kind, ref: `table ${place.table + 1}`, table: place.table };
  return table;
}
/** Which of the document's figures these are: all of them, unless the member says which part holds them. */
// canon:qgypzy — A figure's standing is what its source says of it, and undetermined where the source says nothing
function whichFigures({ memory, remember }: DocumentView): View {
  const { passage, stating } = memory;
  const takes = (key: string, label: Phrase, part: Stating["part"]): View =>
    press({
      key,
      label,
      means: "screen.document.figures-part-means",
      does: () => remember({ stating: { ...stating, part } }),
    });
  const wider = passage === null ? null : around(passage.place);
  return together(
    layout(
      "small",
      said("screen.document.figures-part-stands"),
      space,
      placeOf(stating.part?.place ?? WHOLE_DOCUMENT),
      stating.part?.words == null ? null : called(`: ${quoteOf(stating.part.words)}`),
    ),
    layout("small", said("screen.document.figures-part-help")),
    layout(
      "acts",
      passage === null
        ? null
        : takes("part-passage", "screen.document.figures-part-passage", { place: passage.place, words: passage.text }),
      wider === null
        ? null
        : takes("part-around", "screen.document.figures-part-around", { place: wider, words: null }),
      stating.part === null ? null : takes("part-whole", "screen.document.figures-part-whole", null),
    ),
  );
}

/** What the member said of its figures, as it is to be stated, or what is still missing. A thing they said nothing of is
 *  left out, which is undetermined. */
export function figuresGiven(stating: Stating, { typed, chosen }: Pick<Given, "typed" | "chosen">) {
  const names = fieldsOf(stating.stated);
  const saidAt = (thing: Thing, words: Chosen) => ({
    place: words.place,
    quote: typed(names.words(thing, words)).trim() || words.own,
  });
  const [what, start, end] = [names.what, names.start, names.end].map((name) => typed(name).trim()) as [
    string,
    string,
    string,
  ];
  const unit = among(UNITS, chosen(names.unit));
  const is = among(STANDINGS, chosen(names.standing));
  const { measures, period, standing, part, of } = stating;
  if (measures !== null || what !== "" || of.length > 0)
    if (measures === null || what === "" || of.length === 0)
      return { missing: "screen.document.figures-what-needed" } as const;
  if (period !== null || unit !== undefined || start !== "" || end !== "")
    if (period === null || unit === undefined || start === "" || end === "")
      return { missing: "screen.document.figures-period-needed" } as const;
  if ((standing === null) !== (is === undefined))
    return { missing: "screen.document.figures-standing-needed" } as const;
  if (measures === null && period === null && standing === null)
    return { missing: "screen.document.figures-needed" } as const;
  const data = {
    part: part?.place ?? null,
    measures:
      measures === null ? null : { what, of: of.map(({ id }) => ({ entity: id })), ...saidAt("measures", measures) },
    period: period === null || unit === undefined ? null : { unit, start, end, ...saidAt("period", period) },
    standing: standing === null || is === undefined ? null : { is, ...saidAt("standing", standing) },
  };
  return { data };
}

/** Saying oneself what the document's figures count, of whom or where, for which period and how settled they are. It rests
 *  on the document's own words, so it is offered once there are any to choose. */
// canon:9pvqmf — A document less final than one already held is brought in with a reason, and never refused
// canon:qgypzy — A figure's standing is what its source says of it, and undetermined where the source says nothing
export function statesFigures(view: DocumentView, document: string, { state: { text } }: Text): View | null {
  const { memory, remember, offers, readings } = view;
  if (!offers(OPS.stateReading) || !mayCite(view) || (text !== "read" && text !== "reading")) return null;
  const { stating } = memory;
  const names = fieldsOf(stating.stated);
  const subject = chosenFor(memory, "figures");
  const part = (title: Phrase, ...body: readonly (View | null)[]): View => layout("box", strong(said(title)), ...body);
  return fold(
    "figures",
    "screen.document.figures",
    layout(
      "stack",
      layout("note", said("screen.document.figures-says")),
      part("screen.document.figures-part", whichFigures(view)),
      part(
        "screen.document.figures-measures",
        field({
          name: names.what,
          label: "screen.document.figures-what",
          help: "screen.document.figures-what-help",
          takes: "line",
        }),
        finder(view, {
          name: "figures",
          label: "screen.document.figures-of",
          found: readings.subjects,
          offers: ({ items }) => items.map(({ id, label }) => ({ id, name: label })),
        }),
        subject === null
          ? null
          : layout(
              "acts",
              press({
                label: "screen.document.figures-add",
                means: "screen.document.figures-add-means",
                does: () =>
                  remember({
                    finds: null,
                    stating: { ...stating, of: [...stating.of.filter(({ id }) => id !== subject.id), subject] },
                  }),
              }),
            ),
        stating.of.length === 0
          ? null
          : layout(
              "small",
              said("screen.document.figures-of-chosen"),
              space,
              joined(stating.of.map(({ name }) => called(name))),
            ),
        wordsFor(view, "measures"),
      ),
      part(
        "screen.document.figures-period",
        field({
          name: names.unit,
          label: "screen.document.figures-unit",
          takes: { one: UNITS.map((value) => ({ value, words: said(codeWord("civil-time.period-unit", value)) })) },
          choices: "menu",
        }),
        field({ name: names.start, label: "screen.document.figures-start", takes: "day" }),
        field({ name: names.end, label: "screen.document.figures-end", takes: "day" }),
        wordsFor(view, "period"),
      ),
      part(
        "screen.document.figures-standing",
        field({
          name: names.standing,
          label: "screen.document.figures-how",
          help: "screen.document.figures-how-help",
          takes: { one: STANDINGS.map((value) => ({ value, words: said(codeWord("calc.standing", value)) })) },
          choices: "plain",
        }),
        wordsFor(view, "standing"),
      ),
      act(OPS.stateReading, {
        key: "figures",
        label: "screen.document.figures-act",
        args: (given) => {
          const figures = figuresGiven(stating, given);
          return figures.data === undefined ? figures : { document, data: [figures.data], justification: given.reason };
        },
        then: () => remember({ stating: { ...STATES_NOTHING, stated: stating.stated + 1 } }),
      }),
    ),
  );
}
