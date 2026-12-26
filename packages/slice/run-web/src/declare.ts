// What the package declares: itself, and its two ops with the parsers their arguments enter by.
import type { JsonValue, Outcome } from "@civicsmith/kernel-grammar";
import { declareOp, type LookNature, type ModelUse, type Op, shapes } from "@civicsmith/kernel-ops";
import {
  type HeadScope,
  type OwnerReadings,
  type PackageDeclaration,
  parsePackageName,
  SAYS_NOTHING,
} from "@civicsmith/kernel-store";
import type * as C from "../contract.ts";
import { SEARCH, TABLES } from "./tables.ts";
import { must, oneText } from "./values.ts";

const nameOf = (words: string) => must(parsePackageName(`@civicsmith/${words}`), words);
export const PACKAGE_NAME = nameOf("slice-run-web");
/** What every write names as its producer. */
export const PRODUCED_BY = { component: PACKAGE_NAME, version: "0.1.0" } as const;

export const RUN_WEB_PACKAGE: PackageDeclaration<HeadScope> = Object.freeze({
  name: PACKAGE_NAME,
  scope: "head",
  tables: TABLES,
  idKinds: Object.freeze([]),
  dependsOn: Object.freeze(["kernel-store", "kernel-ops"].map(nameOf)),
}) as PackageDeclaration<HeadScope>;

/** A search's row names its run and its look by ids of theirs, and no file, text or history. */
export const RUN_WEB_READINGS: OwnerReadings = Object.freeze({
  owner: PACKAGE_NAME,
  tables: Object.freeze({ [SEARCH.name]: SAYS_NOTHING }),
  accounts: () => ({ items: [], texts: [] }),
});

export const RUN_WEB_LIMITS: typeof C.RUN_WEB_LIMITS = Object.freeze({ search: 2_000, varied: 5 });

type ArgsOf<O> = O extends Op<infer A, infer _T, infer _C, infer _N> ? A : never;
type Parser<A> = (input: unknown) => Outcome<A, "arguments_malformed">;
/** Each op's parser; the door uses it for a request, and `start.ts` for a call by another package. */
export const PARSE = {
  searchWeb: oneText<ArgsOf<typeof C.searchWeb>>("words"),
  readWebPage: oneText<ArgsOf<typeof C.readWebPage>>("address"),
};

/** A look of the assistant's alone. */
const look = <A, T extends JsonValue, K extends string>(
  name: string,
  parse: Parser<A>,
  model: ModelUse,
): Op<A, T, K, LookNature> =>
  must(
    declareOp<A, "one", T, K, LookNature>({
      owner: PACKAGE_NAME,
      applies: "one",
      target: null,
      dryRun: false,
      name,
      classes: ["assistant"],
      nature: "look",
      parse: parse as unknown as (input: unknown) => Outcome<A, K>,
      model,
    }),
    `the op ${name}`,
  );

export const searchWeb: typeof C.searchWeb = look("search_web", PARSE.searchWeb, {
  purpose:
    "Searches the open web, and answers each result's address, title and words. Nothing it answers enters the record.",
  args: shapes.record("What to search for.", {
    words: shapes.text(
      "The words most likely to find it: a question, an exact phrase in quotation marks, or a few words. At most 75 words and 600 characters.",
    ),
  }),
});
export const readWebPage: typeof C.readWebPage = look("read_web_page", PARSE.readWebPage, {
  purpose:
    "Reads one public web page, and answers its title, its words and the addresses on it. Nothing it answers enters the record. A PDF file or another document is not read here: ask for its capture.",
  args: shapes.record("Which page.", {
    address: shapes.text(
      "The page's whole address, exactly as a search, a page, a document or the member gave it, or with only a date or a short number in it changed.",
    ),
  }),
});
