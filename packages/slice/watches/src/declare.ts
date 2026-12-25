// What the package declares: itself and its bound, and its ops with the parsers their arguments enter by.
import type { JsonValue, Outcome } from "@civicsmith/kernel-grammar";
import {
  type AuthoredNature,
  type CallerClass,
  declareOp,
  type LookNature,
  type ModelUse,
  type Op,
  type Rung,
  shapes,
} from "@civicsmith/kernel-ops";
import {
  type CorpusScope,
  type PackageDeclaration,
  type PackageName,
  parsePackageName,
} from "@civicsmith/kernel-store";
import { OPERATIONS_PAGE_MAX } from "@civicsmith/slice-standing-acts";
import type * as C from "../contract.ts";
import { TABLES } from "./tables.ts";
import { either, fieldsOf, listOf, must, number, orNull, parser, text, word } from "./values.ts";

/** A package's name, from the words after `@civicsmith/`. */
export const nameOf = (words: string): PackageName => must(parsePackageName(`@civicsmith/${words}`), words);
export const PACKAGE_NAME: PackageName = nameOf("slice-watches");
/** What every write names as its producer. */
export const PRODUCED_BY = { component: PACKAGE_NAME, version: "0.1.0" } as const;

export const WATCHES_PACKAGE: PackageDeclaration<CorpusScope> = Object.freeze({
  name: PACKAGE_NAME,
  scope: "corpus",
  tables: TABLES,
  idKinds: Object.freeze([]),
  dependsOn: Object.freeze(
    [
      "intake-capture",
      "intake-interpretation",
      "intake-review",
      "intake-withholding",
      "kernel-authority",
      "kernel-grammar",
      "kernel-notice",
      "kernel-ops",
      "kernel-record",
      "kernel-scheduler",
      "kernel-store",
      "slice-follow-readings",
      "slice-following",
      "slice-looks",
      "slice-operations",
      "slice-standing-acts",
      "substrate-calendar",
      "substrate-entities",
      "substrate-obligations",
      "substrate-time",
    ].map(nameOf),
  ),
}) as PackageDeclaration<CorpusScope>;

export const SECOND_LOOK_NOTE_MAX: 500 = 500;

type ArgsOf<O> = O extends Op<infer A, infer _T, infer _C, infer _N> ? A : never;
type Parser<A> = (input: unknown) => Outcome<A, "arguments_malformed">;
const base = { owner: PACKAGE_NAME, applies: "one", target: null, dryRun: false } as const;

/** An act of a member's own session. One of the rung `terminal` can never be undone, and asks for the password. */
const act = <A, T extends JsonValue, K extends string>(
  name: string,
  parse: Parser<A>,
  rung: Extract<Rung, "reversible" | "terminal">,
): Op<A, T, K, AuthoredNature> =>
  must(
    declareOp<A, "one", T, K, AuthoredNature>({
      ...base,
      name,
      classes: ["interface"],
      nature: "authored",
      weight: { rung, neverUndone: rung === "terminal", effectOutside: false },
      asksPassword: rung === "terminal" ? true : undefined,
      parse: parse as unknown as (input: unknown) => Outcome<A, K>,
    }),
    `the op ${name}`,
  );
/** A read. One that admits the assistant says what it is for and what it takes, in words for a model. */
const look = <A, T extends JsonValue, K extends string>(
  name: string,
  parse: Parser<A>,
  model: ModelUse | null,
): Op<A, T, K, LookNature> => {
  const classes: readonly CallerClass[] = model === null ? ["interface"] : ["interface", "assistant"];
  const parses = parse as unknown as (input: unknown) => Outcome<A, K>;
  const spec = { ...base, name, classes, nature: "look", parse: parses, model: model ?? undefined } as const;
  return must(declareOp<A, "one", T, K, LookNature>(spec), `the op ${name}`);
};

const watchRef = fieldsOf({ of: word("follow", "address", "duty", "question"), id: text });

/** Each op's parser; the door uses it for a request, and `start.ts` for a call by another package. */
export const PARSE = {
  nameMeetings: parser<ArgsOf<typeof C.nameMeetings>>({
    document: text,
    meetings: orNull(fieldsOf({ body: text, notice: text })),
  }),
  meetingsNamed: parser<ArgsOf<typeof C.meetingsNamed>>({ document: text }),
  linkWatch: parser<ArgsOf<typeof C.linkWatch>>({ plan: text, matters: orNull(listOf(text)), watch: watchRef }),
  unlinkWatch: parser<ArgsOf<typeof C.unlinkWatch>>({ link: text }),
  planWatches: parser<ArgsOf<typeof C.planWatches>>({ plan: text, after: orNull(text), limit: number }),
  answerWatchQuestion: parser<ArgsOf<typeof C.answerWatchQuestion>>({
    link: text,
    answer: either(word("stop"), fieldsOf({ keep: text })),
  }),
};

const said = shapes.text;
const paged = {
  after: shapes.orNull(said("The position the page before answered as `next`, or null for the first page.")),
  limit: shapes.whole("How many to answer at most.", { least: 1, most: OPERATIONS_PAGE_MAX }),
};

export const nameMeetings: typeof C.nameMeetings = act("name_meetings", PARSE.nameMeetings, "reversible");
export const meetingsNamed: typeof C.meetingsNamed = look("meetings_named", PARSE.meetingsNamed, {
  purpose:
    "Reads which public body's meetings a document is about, and when the next is, as a member said. Null where no one did.",
  args: shapes.record("Which document.", { document: said("The document's id.") }),
});
export const linkWatch: typeof C.linkWatch = act("link_watch", PARSE.linkWatch, "reversible");
export const unlinkWatch: typeof C.unlinkWatch = act("unlink_watch", PARSE.unlinkWatch, "reversible");
export const planWatches: typeof C.planWatches = look("plan_watches", PARSE.planWatches, {
  purpose:
    "Lists the follows, watched addresses, duties and standing questions that serve a plan, latest linked first.",
  args: shapes.record("Which plan.", { plan: said("The plan's id."), ...paged }),
});
export const answerWatchQuestion: typeof C.answerWatchQuestion = act(
  "answer_watch_question",
  PARSE.answerWatchQuestion,
  "reversible",
);
