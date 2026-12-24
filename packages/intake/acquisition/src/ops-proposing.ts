// The ops of `proposing/`: what a machine or a member proposes of a document, and what members state of one; and the kind
// of work whose results come to `proposeReading`.
import { shapes } from "@civicsmith/kernel-ops";
import {
  declareWorkKind,
  openProposalsShape,
  parseAcceptance,
  parseOpenProposalsAsked,
  parseProposed,
  parseSettingAside,
  proposedShape,
} from "@civicsmith/kernel-work";
import type * as C from "../contract.ts";
import { type ArgsOf, act, aPlace, declared, look, ofDocument, paged, pagedOfDocument, propose } from "./ops.ts";
import {
  ASSISTANT_READS,
  accept,
  CLEANED_MAX,
  either,
  fields,
  isObject,
  json,
  jsonObject,
  listOf,
  must,
  NAMES_MAX,
  number,
  oneOf,
  orNull,
  PARTS_MAX,
  type Parser,
  parser,
  purpose,
  refuse,
  TABLE_CELLS_MAX,
  text,
} from "./values.ts";

/** A grade may be offered with a name, a content or a proposal, so that the act can refuse it by its own code. */
const OFFERED = { grade: json };
const name = fields(
  { kind: text, key: orNull(text), label: orNull(text), place: json, quote: text, facts: jsonObject },
  OFFERED,
);
const cell = fields({ row: number, column: number, rows: number, columns: number, text });
const proposes = either(
  fields({ of: oneOf("names"), names: listOf(name) }, OFFERED),
  fields({ of: oneOf("table"), place: json, rows: number, columns: number, cells: listOf(cell) }, OFFERED),
  fields({ of: oneOf("cleaned"), place: json, text }, OFFERED),
  fields({ of: oneOf("parts"), for: purpose, parts: listOf(fields({ part: json, quote: text })) }, OFFERED),
);
const proposal = fields(
  { document: text, machine: orNull(fields({ function: text, version: text })), proposes },
  OFFERED,
);
/** A proposal as sent, in form: `kernel/work` reads the envelope alone, of a proposal and of a member's edited one. */
export const isProposal = (value: unknown): value is C.ReadingProposal => proposal(value);
/** Whether a grade is offered anywhere in what was sent, which is computed and never taken. */
export function offersGrade(value: unknown): boolean {
  if (!isObject(value)) return false;
  if (Object.hasOwn(value, "grade")) return true;
  const { proposes: held, names } = value;
  return offersGrade(held) || (Array.isArray(names) && names.some(offersGrade));
}

const page = { document: text, after: orNull(text), limit: number };
const seeks = ["names", "table", "cleaned", "parts"] as const;
const work = parser<C.ReadingWork>({
  document: text,
  part: json,
  seeks: oneOf(...seeks),
  for: orNull(purpose),
});
const PARSE = {
  /** Parts to interpret are sought for something. */
  askForReading: ((input) => {
    const asked = work(input);
    if (!asked.ok || asked.value.seeks !== "parts") return asked;
    const { for: of } = asked.value;
    return of === null || (of.question === null && of.project === null) ? refuse("arguments_malformed") : asked;
  }) as Parser<C.ReadingWork>,
  proposeReading: ((input) => {
    const sent = parseProposed<C.ReadingProposal>(input);
    return !sent.ok || isProposal(sent.value.proposal) ? sent : refuse("arguments_malformed");
  }) as Parser<ArgsOf<typeof C.proposeReading>>,
  openReadingProposals: ((input) => {
    if (!isObject(input) || !Object.hasOwn(input, "document") || !orNull(text)(input.document))
      return refuse("arguments_malformed");
    const { document, ...rest } = input;
    const asked = parseOpenProposalsAsked(rest);
    return asked.ok ? accept({ ...asked.value, document: document as string | null }) : asked;
  }) as Parser<ArgsOf<typeof C.openReadingProposals>>,
  acceptReading: ((input) => {
    const taken = parseAcceptance<C.ReadingProposal>(input);
    if (!taken.ok) return taken;
    const how: unknown = taken.value.taken;
    const written = isObject(how) ? (how.content ?? null) : null;
    return written === null || isProposal(written) ? taken : refuse("arguments_malformed");
  }) as Parser<ArgsOf<typeof C.acceptReading>>,
  declineReading: parseSettingAside as Parser<ArgsOf<typeof C.declineReading>>,
  stateReading: parser<ArgsOf<typeof C.stateReading>>({ document: text, names: listOf(name), justification: text }),
  withdrawStated: parser<ArgsOf<typeof C.withdrawStated>>({ stated: text, reason: text }),
  statedReadings: parser<ArgsOf<typeof C.statedReadings>>(page),
  documentsNaming: parser<ArgsOf<typeof C.documentsNaming>>({
    names: either(fields({ key: text }), fields({ label: text })),
    after: orNull(text),
    limit: number,
  }),
};

const quote = shapes.text("The words at that place, copied from the document letter for letter.");
const places = (which: string) => aPlace(which);
const proposalShape = shapes.record("What is proposed of one document.", {
  document: ofDocument,
  machine: shapes.record("The program that read the document.", {
    function: shapes.text("Its name."),
    version: shapes.text("Its version."),
  }),
  proposes: shapes.either("What the document is proposed to say. No grade is given: it is worked out.", [
    shapes.record("Things the document names.", {
      of: shapes.word("This form.", ["names"]),
      names: shapes.list(
        "The things named.",
        shapes.record("One thing named.", {
          kind: shapes.text("What kind of thing it is, in a word or two."),
          key: shapes.orNull(shapes.text("An identifier the quoted words themselves state; null where there is none.")),
          label: shapes.orNull(shapes.text("The name as the document writes it; null where there is none.")),
          place: places("Where it is named"),
          quote,
          facts: shapes.json("What the document says of it, as named values; an empty object for nothing."),
        }),
        { least: 1, most: NAMES_MAX },
      ),
    }),
    shapes.record("How the text in a rectangle of a page stands as a table.", {
      of: shapes.word("This form.", ["table"]),
      place: places("The rectangle of the page"),
      rows: shapes.whole("How many rows it has.", { least: 1 }),
      columns: shapes.whole("How many columns it has.", { least: 1 }),
      cells: shapes.list(
        "Its cells, none overlapping.",
        shapes.record("One cell.", {
          row: shapes.whole("Its first row, from 1.", { least: 1 }),
          column: shapes.whole("Its first column, from 1.", { least: 1 }),
          rows: shapes.whole("How many rows it spans.", { least: 1 }),
          columns: shapes.whole("How many columns it spans.", { least: 1 }),
          text: shapes.text("The page's own words in it."),
        }),
        { least: 1, most: TABLE_CELLS_MAX },
      ),
    }),
    shapes.record("The text of a place, cleaned. It is never shown as the document's words.", {
      of: shapes.word("This form.", ["cleaned"]),
      place: places("Whose text it is"),
      text: shapes.text(`The cleaned text, ${CLEANED_MAX} characters at most.`),
    }),
    shapes.record("Parts worth reading closely for a question or a project.", {
      of: shapes.word("This form.", ["parts"]),
      for: shapes.record("What they are for: one of the two at least.", {
        question: shapes.orNull(shapes.text("The question's id.")),
        project: shapes.orNull(shapes.text("The project's id.")),
      }),
      parts: shapes.list("The parts.", shapes.record("One part.", { part: places("The part"), quote }), {
        least: 1,
        most: PARTS_MAX,
      }),
    }),
  ]),
});

export const askForReading: typeof C.askForReading = act("ask_for_reading", PARSE.askForReading, {
  rung: "reversible",
});
export const proposeReading: typeof C.proposeReading = propose("propose_reading", PARSE.proposeReading, {
  purpose:
    "Proposes what a document says beyond what its readers found: things it names, a table on a page, a cleaned text, or parts worth reading closely. It waits beside the document until a member decides, and nothing counts it before.",
  args: proposedShape(proposalShape),
});
/** After `proposeReading`, which it names as its receiver. Accepting one vouches for no statement. */
export const READING_WORK: typeof C.READING_WORK = must(
  declareWorkKind<C.ReadingWork, C.ReadingProposal>("reading", proposeReading as never, false),
  "the kind of work of a reading",
);
export const openReadingProposals: typeof C.openReadingProposals = look(
  "open_reading_proposals",
  PARSE.openReadingProposals,
  {
    purpose: "Lists what was proposed of documents and is not decided yet, newest first.",
    args: {
      ...openProposalsShape,
      properties: {
        ...openProposalsShape.properties,
        document: shapes.orNull(shapes.text("The id of the document they are of; null for any.")),
      },
      required: [...openProposalsShape.required, "document"],
    },
  },
);
export const acceptReading: typeof C.acceptReading = act("accept_reading", PARSE.acceptReading, {
  rung: "reversible",
});
export const declineReading: typeof C.declineReading = act("decline_reading", PARSE.declineReading, {
  rung: "reasoned",
});
export const stateReading: typeof C.stateReading = act("state_reading", PARSE.stateReading, { rung: "reasoned" });
export const withdrawStated: typeof C.withdrawStated = act("withdraw_stated", PARSE.withdrawStated, {
  rung: "reasoned",
});
export const statedReadings: typeof C.statedReadings = look("stated_readings", PARSE.statedReadings, {
  purpose:
    "Lists what members stated a document says, newest first, each under its member's name, with whether the document still has the words it rests on. It is their word, never the document's reading.",
  args: pagedOfDocument("Which document, and which page of the list.", ASSISTANT_READS.items),
});
export const documentsNaming: typeof C.documentsNaming = look("documents_that_name", PARSE.documentsNaming, {
  purpose:
    "Finds the documents that name something, newest first: by an identifier exactly as a source gives it, or by all the words of a name. A document not listed may still name it, in a part that was not read or in the words of a picture.",
  args: shapes.record("What is named.", {
    names: shapes.either("An identifier or a name.", [
      shapes.record("By identifier.", { key: shapes.text("The identifier, exactly.") }),
      shapes.record("By name.", { label: shapes.text("The name, or some of its words.") }),
    ]),
    ...paged(ASSISTANT_READS.items),
  }),
});

export const PROPOSING_OPS = {
  askForReading: declared(askForReading, PARSE.askForReading),
  proposeReading: declared(proposeReading, PARSE.proposeReading),
  openReadingProposals: declared(openReadingProposals, PARSE.openReadingProposals),
  acceptReading: declared(acceptReading, PARSE.acceptReading),
  declineReading: declared(declineReading, PARSE.declineReading),
  stateReading: declared(stateReading, PARSE.stateReading),
  withdrawStated: declared(withdrawStated, PARSE.withdrawStated),
  statedReadings: declared(statedReadings, PARSE.statedReadings),
  documentsNaming: declared(documentsNaming, PARSE.documentsNaming),
};
