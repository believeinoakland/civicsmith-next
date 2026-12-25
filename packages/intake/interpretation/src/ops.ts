// The ops this package declares, each with the parser its arguments enter by: the door uses it for a request, and
// `work.ts` for a call by another package.
import type { JsonValue, Outcome } from "@civicsmith/kernel-grammar";
import { type CallerClass, declareOp, type LookNature, type ModelUse, type Op, shapes } from "@civicsmith/kernel-ops";
import type * as C from "../contract.ts";
import { PACKAGE_NAME } from "./declare.ts";
import { wordsOf } from "./names.ts";
import { type Check, isObject, must, number, orNull, parser, text } from "./values.ts";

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

/** What a name is asked by: a key, or a label with a word in it. */
const names: Check = (value) => {
  if (!isObject(value) || Object.keys(value).length !== 1) return false;
  const { key, label } = value;
  if (key !== undefined) return text(key) && key !== "";
  return text(label) && wordsOf(label as string).length > 0;
};

export const PARSE = {
  contentOf: parser<ArgsOf<typeof C.contentOf>>({ document: text, after: orNull(text), limit: number }),
  documentsNaming: parser<ArgsOf<typeof C.documentsNaming>>({ names, after: orNull(text), limit: number }),
  compareCaptures: parser<ArgsOf<typeof C.compareCaptures>>({ before: text, after: text }),
};

const said = shapes.text;
const after = shapes.orNull(said("The position the page before answered as `next`, or null for the first page."));
export const contentOf: typeof C.contentOf = look("content_of", PARSE.contentOf, {
  purpose:
    "Reads what the reader of a document's kind found in it: the facts of the document, and the things it names, each with where it was read. None of it is a finding.",
  args: shapes.record("Which document, and which page of what it names.", {
    document: said("The document's id."),
    after,
    limit: shapes.whole("How many things named to answer at most.", { least: 1, most: 50 }),
  }),
});
export const documentsNaming: typeof C.documentsNaming = look("documents_naming", PARSE.documentsNaming, {
  purpose:
    "Finds the documents that name something, newest first, by the key its source gives it or by a name. A document not listed may be unread, so an empty answer says nothing about what other documents name.",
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
      "Compares two documents captured at one address, the earlier first, and answers what changed between them and how far that could be told.",
    args: shapes.record("Which two documents.", {
      before: said("The id of the earlier document."),
      after: said("The id of the later document."),
    }),
  },
  ["scheduler"],
);
