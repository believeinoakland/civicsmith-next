// What the package declares: itself, the fixed values of its contract, and its ops with the parsers their arguments
// enter by.
import type { JsonValue, Outcome } from "@civicsmith/kernel-grammar";
import { type ArgumentShape, declareOp, type LookNature, type Op, shapes } from "@civicsmith/kernel-ops";
import { type CorpusScope, type PackageDeclaration, parsePackageName } from "@civicsmith/kernel-store";
import type * as C from "../contract.ts";
import { TABLES } from "./tables.ts";
import { json, must, number, oneOf, orNull, parser, text, word } from "./values.ts";

const nameOf = (words: string) => must(parsePackageName(`@civicsmith/${words}`), words);
export const PACKAGE_NAME = nameOf("intake-text");
/** What every write names as its producer. */
export const PRODUCED_BY = { component: PACKAGE_NAME, version: "0.1.0" } as const;

export const TEXT_PACKAGE: PackageDeclaration<CorpusScope> = Object.freeze({
  name: PACKAGE_NAME,
  scope: "corpus",
  tables: TABLES,
  idKinds: Object.freeze([]),
  // Every package of `dependencies` whose handle, ops or rows it reaches; a call to any other's op is refused.
  dependsOn: Object.freeze(
    ["kernel-store", "kernel-ops", "kernel-record", "intake-capture", "intake-file-safety", "intake-withholding"].map(
      nameOf,
    ),
  ),
}) as PackageDeclaration<CorpusScope>;

export const ACQUISITION_PAGE_MAX: typeof C.ACQUISITION_PAGE_MAX = 200;
export const ASSISTANT_READS: typeof C.ASSISTANT_READS = Object.freeze({
  pages: 5,
  units: 200,
  cells: 2_000,
  items: 50,
  characters: 30_000,
});

type ArgsOf<O> = O extends Op<infer A, infer _T, infer _C, infer _N> ? A : never;
type Parser<A> = (input: unknown) => Outcome<A, "arguments_malformed">;
/** A read, which a member's session and the assistant may ask, with what it is for and what it takes in words for a
 *  model. */
const look = <A, T extends JsonValue, K extends string>(
  name: string,
  parse: Parser<A>,
  purpose: string,
  args: Readonly<Record<string, ArgumentShape>>,
): Op<A, T, K, LookNature> =>
  must(
    declareOp<A, "one", T, K, LookNature>({
      owner: PACKAGE_NAME,
      name,
      classes: ["interface", "assistant"],
      applies: "one",
      target: null,
      dryRun: false,
      nature: "look",
      parse: parse as unknown as (input: unknown) => Outcome<A, K>,
      model: { purpose, args: shapes.record("Which document, and which page of the answer.", args) },
    }),
    `the op ${name}`,
  );

const BESIDE = [
  "table",
  "image",
  "name",
  "link",
  "envelope",
  "active",
] as const satisfies readonly C.BesideItem["of"][];
const PAGE = { document: text, after: orNull(text), limit: number };
/** Each op's parser; the door uses it for a request, and `start.ts` for a call by another package. */
export const PARSE = {
  unreadOf: parser<ArgsOf<typeof C.unreadOf>>(PAGE),
  picturesOf: parser<ArgsOf<typeof C.picturesOf>>(PAGE),
  pictureTriesOf: parser<ArgsOf<typeof C.pictureTriesOf>>({ ...PAGE, picture: json }),
  pagesOf: parser<ArgsOf<typeof C.pagesOf>>(PAGE),
  readingsOf: parser<ArgsOf<typeof C.readingsOf>>(PAGE),
  readText: parser<ArgsOf<typeof C.readText>>({
    document: text,
    from: orNull(oneOf({ after: text }, { place: json })),
    limit: number,
  }),
  linesOf: parser<ArgsOf<typeof C.linesOf>>({ ...PAGE, of: oneOf({ page: number }, { picture: json }) }),
  besideText: parser<ArgsOf<typeof C.besideText>>({ ...PAGE, what: word(BESIDE) }),
};

const pageShape = {
  document: shapes.text("The document's id."),
  after: shapes.orNull(shapes.text("The position the page before answered as `next`, or null for the first page.")),
  limit: shapes.whole("How many to answer at most.", { least: 1, most: ASSISTANT_READS.items }),
};
export const unreadOf: typeof C.unreadOf = look(
  "unread_of",
  PARSE.unreadOf,
  "Lists what of a document's text was not read, or was read in part, where it stands and why.",
  pageShape,
);
export const picturesOf: typeof C.picturesOf = look(
  "pictures_of",
  PARSE.picturesOf,
  "Lists the pictures that stand beside a document's text, and whether the words in each were read.",
  pageShape,
);
export const pictureTriesOf: typeof C.pictureTriesOf = look(
  "picture_tries_of",
  PARSE.pictureTriesOf,
  "Lists each request that was made to read the words of one picture in a document, and what it gave.",
  { ...pageShape, picture: shapes.json("The picture's place, as `pictures_of` answered it in `picture`.") },
);
export const pagesOf: typeof C.pagesOf = look(
  "pages_of",
  PARSE.pagesOf,
  "Lists the pages of a document: who read each, how much text it has and how legible it was.",
  pageShape,
);
export const readingsOf: typeof C.readingsOf = look(
  "readings_of",
  PARSE.readingsOf,
  "Lists the readings a document has had, newest first, with how each was made and how whole it was.",
  pageShape,
);
export const readText: typeof C.readText = look(
  "read_text",
  PARSE.readText,
  "Reads a document's extracted text in order, unit by unit, each with its place, and whether a machine read it from a picture. Where `membersOnly` is given, some units were left out, being of a text that only members may read.",
  {
    document: pageShape.document,
    from: shapes.orNull(
      shapes.either("Where to begin; null for the start.", [
        shapes.record("After a position.", { after: shapes.text("The position the page before answered as `next`.") }),
        shapes.record("At a place in the document.", { place: shapes.json("A place, as an earlier answer gave it.") }),
      ]),
    ),
    limit: shapes.whole("How many units to answer at most.", { least: 1, most: ASSISTANT_READS.units }),
  },
);
export const linesOf: typeof C.linesOf = look(
  "lines_of",
  PARSE.linesOf,
  "Lists the lines of a page or of a picture, each with where it stands and, where an OCR engine read it, with its confidence; none where nobody knows where they stand.",
  {
    ...pageShape,
    of: shapes.either("What the lines were read of.", [
      shapes.record("A page.", { page: shapes.whole("The page's index, the first being 0.", { least: 0 }) }),
      shapes.record("A picture beside the text.", {
        picture: shapes.json("The picture's place, as `pictures_of` answered it in `picture`."),
      }),
    ]),
  },
);
export const besideText: typeof C.besideText = look(
  "beside_text",
  PARSE.besideText,
  "Lists what a document holds beside its text, one kind of thing at a time, with what the file says of itself. Where `membersOnly` is given, some were left out, being of a text that only members may read.",
  { ...pageShape, what: shapes.word("Which kind of thing to list.", BESIDE) },
);
