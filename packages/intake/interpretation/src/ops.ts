// The ops this package declares, each with the parser its arguments enter by: the door uses it for a request, and
// `work.ts` for a call by another package.
import type { JsonValue, Outcome } from "@civicsmith/kernel-grammar";
import {
  type AuthoredNature,
  type CallerClass,
  declareOp,
  type LookNature,
  type ModelUse,
  type Op,
  type ProposeNature,
  type RungOrGround,
  shapes,
} from "@civicsmith/kernel-ops";
import {
  declareWorkKind,
  freeWordsOf,
  openProposalsShape,
  parseAcceptance,
  parseProposalsAsked,
  parseProposed,
  parseSettingAside,
  proposedShape,
} from "@civicsmith/kernel-work";
import type * as C from "../contract.ts";
import { CLEANED_MAX, DATA_MAX, NAMES_MAX, PACKAGE_NAME, PARTS_MAX, TABLE_CELLS_MAX } from "./declare.ts";
import { wordsOf } from "./names.ts";
import { isPurposed, PERIOD_UNITS, purpose, STANDINGS, SUBJECTS_MAX } from "./proposed.ts";
import { type Check, isObject, json, must, number, orNull, parser, text } from "./values.ts";

type ArgsOf<O> = O extends Op<infer A, infer _T, infer _C, infer _N> ? A : never;
type Parser<A> = (input: unknown) => Outcome<A, "arguments_malformed">;
const base = { owner: PACKAGE_NAME, applies: "one", target: null, dryRun: false } as const;

/** A read of a member's session, and of the assistant where `model` says in words for it what the read is for. */
const look = <A, T extends JsonValue, K extends string>(
  name: string,
  parse: Parser<A>,
  model: ModelUse | null,
  also: readonly CallerClass[] = [],
): Op<A, T, K, LookNature> => {
  const classes: readonly CallerClass[] = ["interface", ...(model === null ? [] : (["assistant"] as const)), ...also];
  const parses = parse as unknown as (input: unknown) => Outcome<A, K>;
  const spec = { ...base, name, classes, nature: "look", parse: parses, model: model ?? undefined } as const;
  return must(declareOp<A, "one", T, K, LookNature>(spec), `the op ${name}`);
};

/** An act of a member's own session. */
const act = <A, T extends JsonValue, K extends string>(
  name: string,
  parse: Parser<A>,
  weight: RungOrGround,
): Op<A, T, K, AuthoredNature> => {
  const spec = {
    ...base,
    name,
    classes: ["interface"] as const,
    nature: "authored",
    weight: { ...weight, neverUndone: false, effectOutside: false },
    parse: parse as unknown as (input: unknown) => Outcome<A, K>,
  } as const;
  return must(declareOp<A, "one", T, K, AuthoredNature>(spec), `the op ${name}`);
};

/** What a member proposes, or the assistant, for whom `model` says what it may. */
const propose = <A, T extends JsonValue, K extends string>(
  name: string,
  parse: Parser<A>,
  model: ModelUse,
): Op<A, T, K, ProposeNature> => {
  const parses = parse as unknown as (input: unknown) => Outcome<A, K>;
  const spec = { ...base, name, classes: ["interface", "assistant"], nature: "propose", parse: parses, model } as const;
  return must(declareOp<A, "one", T, K, ProposeNature>(spec), `the op ${name}`);
};

/** What a name is asked by: a key, or a label with a word in it. */
const names: Check = (value) => {
  if (!isObject(value) || Object.keys(value).length !== 1) return false;
  const { key, label } = value;
  if (key !== undefined) return text(key) && key !== "";
  return text(label) && wordsOf(label as string).length > 0;
};

const SEEKS: readonly unknown[] = ["names", "data", "table", "cleaned", "parts"] satisfies C.ReadingWork["seeks"][];
/** What an ask for work holds, what parts to interpret are for among it. */
const parseWork = (input: unknown): Outcome<C.ReadingWork, "arguments_malformed"> => {
  const seeks: Check = (value) => SEEKS.includes(value);
  const work = parser<C.ReadingWork>({ document: text, part: json, seeks, for: orNull(purpose) })(input);
  return work.ok && !isPurposed(work.value) ? { ok: false, code: "arguments_malformed" } : work;
};
/** What a member states of a document: what it names, or what it says of its data. */
const parseStated = (input: unknown): Outcome<ArgsOf<typeof C.stateReading>, "arguments_malformed"> => {
  const says = isObject(input) && "data" in input ? "data" : "names";
  return parser<ArgsOf<typeof C.stateReading>>({ document: text, [says]: json, justification: text })(input);
};
/** What a read of proposals is asked: what the work kernel's shape holds, with a document beside it. */
const parseOpen = (input: unknown): Outcome<ArgsOf<typeof C.openReadingProposals>, "arguments_malformed"> => {
  const { document, ...rest } = isObject(input) ? input : {};
  if (!orNull(text)(document)) return { ok: false, code: "arguments_malformed" };
  const asked = parseProposalsAsked(rest);
  return asked.ok ? { ok: true, value: { ...asked.value, document: document as string | null } } : asked;
};

export const PARSE = {
  contentOf: parser<ArgsOf<typeof C.contentOf>>({ document: text, after: orNull(text), limit: number }),
  documentsNaming: parser<ArgsOf<typeof C.documentsNaming>>({ names, after: orNull(text), limit: number }),
  compareCaptures: parser<ArgsOf<typeof C.compareCaptures>>({ before: text, after: text }),
  interpretedParts: parser<ArgsOf<typeof C.interpretedParts>>({ document: text, after: orNull(text), limit: number }),
  openPart: parser<ArgsOf<typeof C.openPart>>({ document: text, part: json }),
  interpretPart: parser<ArgsOf<typeof C.interpretPart>>({ document: text, part: json, for: purpose }),
  proposedParts: parser<ArgsOf<typeof C.proposedParts>>({
    document: text,
    for: purpose,
    after: orNull(text),
    limit: number,
  }),
  cellsIn: parser<ArgsOf<typeof C.cellsIn>>({ document: text, part: json, fromRow: orNull(number) }),
  askForReading: parseWork,
  proposeReading: parseProposed<C.ReadingProposal>,
  openReadingProposals: parseOpen,
  acceptReading: parseAcceptance<C.ReadingProposal>,
  declineReading: parseSettingAside,
  stateReading: parseStated,
  withdrawStated: parser<ArgsOf<typeof C.withdrawStated>>({ stated: text, reason: text }),
  statedReadings: parser<ArgsOf<typeof C.statedReadings>>({ document: text, after: orNull(text), limit: number }),
};

const said = shapes.text;
const after = shapes.orNull(said("The position the page before answered as `next`, or null for the first page."));
export const contentOf: typeof C.contentOf = look("content_of", PARSE.contentOf, {
  purpose:
    "Reads what the reader of a document's kind found in it: the facts of the document, and the things it names, each with where it was read. None of it is a finding. Where `membersOnly` is given, some were left out, being of a text that only members may read.",
  args: shapes.record("Which document, and which page of what it names.", {
    document: said("The document's id."),
    after,
    limit: shapes.whole("How many things named to answer at most.", { least: 1, most: 50 }),
  }),
});
export const documentsNaming: typeof C.documentsNaming = look("find_documents_naming", PARSE.documentsNaming, {
  purpose:
    "Finds the documents that name something, newest first, by the key its source gives it or by a name. A document not listed may be unread, so an empty answer says nothing about what other documents name. Nothing here names a document by a text that only members may read.",
  args: shapes.record("What is named.", {
    names: shapes.either("The key or the name to look for.", [
      shapes.record("By the key its source gives it.", {
        key: said("The key exactly as the source writes it, such as a file number."),
      }),
      shapes.record("By a name.", { label: said("The name. Every word of it must stand in one name.") }),
    ]),
    after,
    limit: shapes.whole("How many documents to answer at most.", { least: 1, most: 200 }),
  }),
});
export const compareCaptures: typeof C.compareCaptures = look(
  "compare_captures",
  PARSE.compareCaptures,
  {
    purpose:
      "Compares two documents captured at one address, the earlier first, and answers what changed between them and how far that could be told. Where `membersOnly` is given, the words of what changed are left out, since only members may read them.",
    args: shapes.record("Which two documents.", {
      before: said("The id of the earlier document."),
      after: said("The id of the later document."),
    }),
  },
  ["scheduler"],
);

// ---- parts ----

export const interpretedParts: typeof C.interpretedParts = look("interpreted_parts", PARSE.interpretedParts, {
  purpose:
    "Lists the parts of a document that are interpreted, or are to be, and how each kind of interpretation stands. What is not listed is whole and searchable, and is not late.",
  args: shapes.record("Which document, and which page of its parts.", {
    document: said("The document's id."),
    after,
    limit: shapes.whole("How many parts to answer at most.", { least: 1, most: 50 }),
  }),
});
// canon:fxwaxk — An act with no rung states one of four grounds: machinery, who may act, your own settings, or an observation
export const openPart: typeof C.openPart = act("open_part", PARSE.openPart, { rung: null, ground: "machinery" });
export const interpretPart: typeof C.interpretPart = act("interpret_part", PARSE.interpretPart, { rung: "reversible" });
export const proposedParts: typeof C.proposedParts = look("proposed_parts", PARSE.proposedParts, null);
export const cellsIn: typeof C.cellsIn = look("cells_in", PARSE.cellsIn, {
  purpose:
    "Reads the cells of an interpreted range of a sheet, or table of a word-processing document, row by row. No row is taken for a header, and no formula is worked out. Where `membersOnly` is given, some cells were left out, being of a text that only members may read.",
  args: shapes.record("Which cells.", {
    document: said("The document's id."),
    part: shapes.json("The place of the range or the table, exactly as `interpreted_parts` answered it."),
    fromRow: shapes.orNull(shapes.whole("The row to begin at, which the answer before gave as `nextRow`, or null.")),
  }),
});

// ---- proposals and stated readings ----

const REVERSIBLE = { rung: "reversible" } as const;
const REASONED = { rung: "reasoned" } as const;
const place = (what: string) => shapes.json(`The place of ${what}, exactly as a read of the document answered it.`);
const SAID_AT = {
  place: place("the words that say so"),
  quote: said("The words there, letter for letter as the document has them."),
};
const PROPOSES = shapes.either("What the document says beyond what its readers found, or which parts to interpret.", [
  shapes.record("Things it names.", {
    of: shapes.word("Always names.", ["names"]),
    names: shapes.list(
      "The things named, each held to the document's words.",
      shapes.record("One thing named.", {
        kind: said("What it is, such as person, organization, place or contract."),
        key: shapes.orNull(said("The identifier the quote gives for it, letter for letter, or null for none.")),
        label: shapes.orNull(said("Its name, or null. A key or a label is needed.")),
        place: place("the words that name it"),
        quote: said("The words there, letter for letter as the document has them."),
        facts: shapes.json(
          "Named facts of it, an object, empty for none. No telephone number, and no person's street.",
        ),
      }),
      { least: 1, most: NAMES_MAX },
    ),
  }),
  shapes.record("What it says of the data it holds, such as a table of results.", {
    of: shapes.word("Always data.", ["data"]),
    data: shapes.list(
      "The data, each thing measured of each period by itself.",
      shapes.record("One of them. What the document doesn't say is null, and is never guessed.", {
        part: shapes.json("The place of the part that holds it, or null for the whole document."),
        measures: shapes.orNull(
          shapes.record("What it measures, or null.", {
            what: said("What is counted, in a few words, such as votes cast. Use the same words for the same thing."),
            of: shapes.list(
              "Whom or what it is of, or where.",
              shapes.either("One of them.", [
                shapes.record("By its id.", { entity: said("The id of the entity in the registry.") }),
                shapes.record("By its name.", { name: said("A name it goes by in the registry.") }),
              ]),
              { least: 1, most: SUBJECTS_MAX },
            ),
            ...SAID_AT,
          }),
        ),
        period: shapes.orNull(
          shapes.record("Its period, by whole days, or null.", {
            unit: shapes.word("What it is a period of; named for one known by its two days alone.", PERIOD_UNITS),
            start: said("Its first day, as YYYY-MM-DD."),
            end: said("Its last day, as YYYY-MM-DD."),
            ...SAID_AT,
          }),
        ),
        standing: shapes.orNull(
          shapes.record("How settled the document says it is, or null where it doesn't say.", {
            is: shapes.word("What its words come to.", STANDINGS),
            ...SAID_AT,
          }),
        ),
      }),
      { least: 1, most: DATA_MAX },
    ),
  }),
  shapes.record("How the text in a rectangle of a page stands as a table.", {
    of: shapes.word("Always table.", ["table"]),
    place: place("the rectangle, on a page of a PDF"),
    rows: shapes.whole("How many rows the table has.", { least: 1 }),
    columns: shapes.whole("How many columns.", { least: 1 }),
    cells: shapes.list(
      "Its cells, none over another.",
      shapes.record("One cell.", {
        row: shapes.whole("Its first row, from 1.", { least: 1 }),
        column: shapes.whole("Its first column, from 1.", { least: 1 }),
        rows: shapes.whole("How many rows it spans.", { least: 1 }),
        columns: shapes.whole("How many columns it spans.", { least: 1 }),
        text: said("Its words, letter for letter as the page has them."),
      }),
      { least: 1, most: TABLE_CELLS_MAX },
    ),
  }),
  shapes.record("The text of a place, cleaned. It is never shown as the document's words.", {
    of: shapes.word("Always cleaned.", ["cleaned"]),
    place: place("the text that was cleaned"),
    text: said(`The cleaned text, of at most ${CLEANED_MAX} characters.`),
  }),
  shapes.record("Parts of the document worth interpreting for a question or project.", {
    of: shapes.word("Always parts.", ["parts"]),
    for: shapes.record("What they are for. One of the two is needed.", {
      question: shapes.orNull(said("The question's id, or null.")),
      project: shapes.orNull(said("The project's id, or null.")),
    }),
    parts: shapes.list(
      "The parts.",
      shapes.record("One part.", {
        part: place("the part"),
        quote: said("The words there that bear on it, letter for letter as the document has them."),
      }),
      { least: 1, most: PARTS_MAX },
    ),
  }),
]);

export const askForReading: typeof C.askForReading = act("ask_for_reading", PARSE.askForReading, REVERSIBLE);
export const proposeReading: typeof C.proposeReading = propose("propose_reading", PARSE.proposeReading, {
  purpose:
    "Proposes what a document says beyond what its readers found, or parts of it to interpret. It is held apart, labeled as machine work, until a member takes it up. No grade is offered: what each name earns is worked out. In a text that only members may read, propose only what a member asked for.",
  args: proposedShape(
    shapes.record("What is proposed.", {
      document: said("The document's id."),
      machine: shapes.record("The program that read the document.", {
        function: said("Its name, such as the model's."),
        version: said("Its version."),
      }),
      proposes: PROPOSES,
    }),
  ),
});
export const openReadingProposals: typeof C.openReadingProposals = look(
  "open_reading_proposals",
  PARSE.openReadingProposals,
  {
    purpose:
      "Lists the proposed readings of documents that no member has decided, newest first. Where `membersOnly` is given, some were left out, being of a text that only members may read.",
    args: shapes.record("Which proposals.", {
      ...openProposalsShape.properties,
      document: shapes.orNull(said("The document's id, or null for every document.")),
    }),
  },
);
export const acceptReading: typeof C.acceptReading = act("accept_reading", PARSE.acceptReading, REVERSIBLE);
export const declineReading: typeof C.declineReading = act("decline_reading", PARSE.declineReading, REASONED);
export const stateReading: typeof C.stateReading = act("state_reading", PARSE.stateReading, REASONED);
export const withdrawStated: typeof C.withdrawStated = act("withdraw_stated_reading", PARSE.withdrawStated, REASONED);
export const statedReadings: typeof C.statedReadings = look("stated_readings", PARSE.statedReadings, {
  purpose:
    "Lists the readings of a document that members stated or took up from a proposal, newest first, each with what stands behind it and whether the document still has its words. They are the members' assertions. Where `membersOnly` is given, some were left out, being of a text that only members may read.",
  args: shapes.record("Which document, and which page of its stated readings.", {
    document: said("The document's id."),
    after,
    limit: shapes.whole("How many readings to answer at most.", { least: 1, most: 50 }),
  }),
});

/** Its proposals are decided by the ops above, and accepting one vouches for no statement. */
export const READING_WORK: typeof C.READING_WORK = must(
  declareWorkKind<C.ReadingWork, C.ReadingProposal>("reading", proposeReading, false),
  "the kind of work that brings a reading",
);
/** Where a machine's own words stand in what it proposes: a cleaned text, what a name is called and what is said of it, and
 *  what data measures and of whom. A quotation, a name's key, a cell and the words of a part are the document's own, and are
 *  held to it; a table is so told by what it names, as is a period or a standing with the words that state it. Which program
 *  read the document is put in by the run, whatever its AI says (`byAi` of `slice/run-kinds`). */
export const READING_FREE_WORDS: typeof C.READING_FREE_WORDS = freeWordsOf<C.ReadingProposal>({
  document: null,
  "machine.function": null,
  "machine.version": null,
  "proposes.of": null,
  "proposes.names.*.kind": "whole",
  "proposes.names.*.key": null,
  "proposes.names.*.label": "whole",
  "proposes.names.*.place": null,
  "proposes.names.*.quote": null,
  "proposes.names.*.facts.*": "whole",
  "proposes.data.*.part": null,
  "proposes.data.*.measures.what": "whole",
  "proposes.data.*.measures.of.*.entity": null,
  "proposes.data.*.measures.of.*.name": "whole",
  "proposes.data.*.measures.place": null,
  "proposes.data.*.measures.quote": null,
  "proposes.data.*.period.unit": null,
  "proposes.data.*.period.start": null,
  "proposes.data.*.period.end": null,
  "proposes.data.*.period.place": null,
  "proposes.data.*.period.quote": null,
  "proposes.data.*.standing.is": null,
  "proposes.data.*.standing.place": null,
  "proposes.data.*.standing.quote": null,
  "proposes.place": null,
  "proposes.cells.*.text": null,
  "proposes.text": "whole",
  "proposes.for.question": null,
  "proposes.for.project": null,
  "proposes.parts.*.part": null,
  "proposes.parts.*.quote": null,
});
