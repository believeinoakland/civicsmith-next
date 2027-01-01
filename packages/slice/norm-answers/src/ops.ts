// The ops, as each is declared: what it takes, whom it admits, and what a model is told of it. The work of each stands in
// the file of its section, and `start.ts` joins the two.
import type { JsonValue, Outcome } from "@civicsmith/kernel-grammar";
import {
  type ArgumentShape,
  type AuthoredNature,
  declareOp,
  type LookNature,
  type ModelUse,
  type Op,
  type RecordShape,
  type Rung,
} from "@civicsmith/kernel-ops";
import type * as C from "../contract.ts";
import { PACKAGE_NAME } from "./declare.ts";
import {
  type Check,
  either,
  lays as laysCheck,
  listOf,
  must,
  oneOf,
  orNull,
  parser,
  piece,
  shape,
  text,
  wording,
} from "./values.ts";

type ArgsOf<O> = O extends Op<infer A, infer _T, infer _C, infer _N> ? A : never;
type Parser<A> = (input: unknown) => Outcome<A, "arguments_malformed">;
const base = { owner: PACKAGE_NAME, applies: "one", target: null, dryRun: false } as const;
/** An act of a member's own session, each of which can be answered by another. */
const act = <A, T extends JsonValue, K extends string>(
  name: string,
  parse: Parser<A>,
  rung: Rung,
): Op<A, T, K, AuthoredNature> =>
  must(
    declareOp<A, "one", T, K, AuthoredNature>({
      ...base,
      name,
      classes: ["interface"],
      nature: "authored",
      weight: { rung, neverUndone: false, effectOutside: false },
      parse: parse as unknown as (input: unknown) => Outcome<A, K>,
    }),
    `the op ${name}`,
  );
/** A read, by a member's session or the assistant. */
const look = <A, T extends JsonValue, K extends string>(
  name: string,
  parse: Parser<A>,
  model: ModelUse,
): Op<A, T, K, LookNature> =>
  must(
    declareOp<A, "one", T, K, LookNature>({
      ...base,
      name,
      classes: ["interface", "assistant"],
      nature: "look",
      parse: parse as unknown as (input: unknown) => Outcome<A, K>,
      model,
    }),
    `the op ${name}`,
  );

// ---- arguments ----

const OF = { project: text, event: text, office: text, norm: text, portion: orNull(text) } as const;
const ASKED = { ...OF, question: text } as const;
/** One thing missing, as `Needed` of `found/rule-questions` names it. */
const needs: Check = either(oneOf("in_force", "binds", "overridden"), shape({ question: text }), shape({ law: text }));
export const PARSE = {
  read: parser<ArgsOf<typeof C.readNormAnswers>>(OF),
  before: parser<ArgsOf<typeof C.readBeforeLaying>>({ ...ASKED, lays: laysCheck }),
  // The draft's mark is judged by its owner (`parseDraftMark`), whatever stands there.
  lay: parser<ArgsOf<typeof C.lay>>({ ...ASKED, lays: laysCheck, drafted: () => true }),
  leave: parser<ArgsOf<typeof C.leaveOut>>({
    ...ASKED,
    what: either(shape({ laid: text }), shape({ document: text })),
    why: oneOf("another_act", "other_kind", "says_nothing"),
    says: wording,
    shownBy: listOf(piece),
  }),
  sums: parser<ArgsOf<typeof C.sayOfSums>>({ ...ASKED, document: text, sums: listOf(text), is: wording }),
  sayHanded: parser<ArgsOf<typeof C.sayHanded>>({ ...OF, document: text, from: text, on: text }),
  ofHanded: parser<ArgsOf<typeof C.agreeHanded>>({ ...OF, document: text, word: text }),
  ask: parser<ArgsOf<typeof C.askForMissing>>({
    ...OF,
    needs,
    by: either(shape({ question: text }), shape({ ask: wording, acknowledged: listOf(text) })),
  }),
} as const;

const word = (description: string): ArgumentShape => ({ type: "string", description });
const taking = (description: string, properties: RecordShape["properties"]): RecordShape => ({
  type: "object",
  description,
  properties,
  required: Object.keys(properties),
  additionalProperties: false,
});
const orNone = (one: ArgumentShape, description: string): ArgumentShape => ({
  anyOf: [one, { type: "null" }],
  description,
});
const OF_SHAPE = {
  project: word("The project's id."),
  event: word("The id of the event that is the act."),
  office: word("The office's id."),
  norm: word("The norm's id."),
  portion: orNone(word("The portion's path."), "The portion at issue, or null for the whole norm."),
} as const;
const pieceShape = (description: string): ArgumentShape =>
  taking(description, {
    document: word("The document's id."),
    address: word("The passage's address, as the read or search that found it gave it."),
  });
const documentShape = (description: string): ArgumentShape =>
  taking(description, {
    document: word("The document's id."),
    as: word("The key of the kind of document it is, one that the list names for the question."),
    marks: {
      type: "array",
      description: "The passages that hold the words such a document must hold; empty where there are none.",
      items: pieceShape("A passage of the document."),
    },
    dated: orNone(pieceShape("A passage of the document."), "The passage that gives the document's own day, or null."),
  });
const LAYS_SHAPE: ArgumentShape = {
  description:
    "What would be laid: a passage of a document, a look through a record, or what the record's keeper wrote. It never says yes or no.",
  anyOf: [
    taking("A passage, or the keeper's writing.", {
      lays: { type: "string", description: "Which of the two.", enum: ["passage", "keeper"] },
      of: documentShape("The document."),
      shows: pieceShape("The passage that shows it."),
      day: orNone(pieceShape("A passage."), "The passage that gives the day a thing was done, or null."),
      votes: orNone(
        taking("The passages that give a vote's counts.", {
          inFavor: pieceShape("Those in favor."),
          against: pieceShape("Those against."),
          present: orNone(pieceShape("Those present."), "Those present, or null."),
        }),
        "A vote's counts, where the question asks for them, or null.",
      ),
    }),
    taking("A look through a record.", {
      lays: { type: "string", description: "A look.", enum: ["look"] },
      listed: {
        type: "array",
        description: "The documents that list the record's days.",
        items: documentShape("Such a document."),
      },
      held: {
        type: "array",
        description: "The document held for each day listed.",
        items: taking("One day.", {
          day: word("The day, YYYY-MM-DD."),
          of: documentShape("The document held for it."),
        }),
      },
      terms: {
        type: "array",
        description:
          "What the act's own documents call it, for each term that the question names without words of its own.",
        items: taking("One term.", {
          term: word("The term's key."),
          piece: pieceShape("The passage that is the term, in a document of the act."),
        }),
      },
    }),
  ],
};

// ---- the ops ----

export const readNormAnswers: typeof C.readNormAnswers = look("read_norm_answers", PARSE.read, {
  purpose:
    "Reads what the evidence shows of one act of an office and one norm, in a project. `shows` is what Civicsmith states and by which published list of questions, or why it states nothing; `answers`, how each question reads, what was laid before it and what was left out, and the documents that nobody has read for it, and what it takes (`form`); `had`, the outcomes before. An outcome speaks of the `part` of the norm that is named beside it, or of all of it where that is null: never tell one without its part and what wasn't looked at. No member and no assistant decides the outcome. Where `withheld` is true something of it is kept from you: say so.",
  args: taking("Which act, office and norm.", OF_SHAPE),
});
export const readBeforeLaying: typeof C.readBeforeLaying = look("read_before_laying", PARSE.before, {
  purpose:
    "Tries what a passage or a look would read as before one question of a norm's list. It never says what the norm would then come to. `sums` holds every other sum of money in the document, each of which a member lays too or says what it is. `notReadWhole` holds the documents of a look that weren't read whole, and `notChecked` those whose words a machine read and nobody checked: say which. It writes nothing: a member lays it.",
  args: taking("The question, and what would be laid before it.", {
    ...OF_SHAPE,
    question: word("The question's key in the list."),
    lays: LAYS_SHAPE,
  }),
});
export const lay: typeof C.lay = act("lay", PARSE.lay, "reversible");
export const leaveOut: typeof C.leaveOut = act("leave_out", PARSE.leave, "reasoned");
export const sayOfSums: typeof C.sayOfSums = act("say_of_sums", PARSE.sums, "reversible");
export const sayHanded: typeof C.sayHanded = act("say_handed", PARSE.sayHanded, "reversible");
export const agreeHanded: typeof C.agreeHanded = act("agree_handed", PARSE.ofHanded, "reversible");
export const takeBackHanded: typeof C.takeBackHanded = act("take_back_handed", PARSE.ofHanded, "reversible");
export const askForMissing: typeof C.askForMissing = act("ask_for_missing", PARSE.ask, "reversible");
