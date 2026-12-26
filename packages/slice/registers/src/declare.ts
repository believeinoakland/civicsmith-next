// What the package declares: itself, and its ops with the parsers their arguments enter by.
import type { JsonValue, Outcome } from "@civicsmith/kernel-grammar";
import { type AuthoredNature, declareOp, type LookNature, type Op, shapes } from "@civicsmith/kernel-ops";
import type { CorpusScope, PackageDeclaration } from "@civicsmith/kernel-store";
import type * as C from "../contract.ts";
import { TABLES } from "./tables.ts";
import {
  flag,
  ground,
  must,
  number,
  oneOf,
  orNull,
  packageNamed,
  parser,
  rowFilter,
  settled,
  text,
  texts,
} from "./values.ts";

export const PACKAGE_NAME = packageNamed("slice-registers");
/** What every write names as its producer. */
export const PRODUCED_BY = { component: PACKAGE_NAME, version: "0.1.0" } as const;

export const REGISTERS_PACKAGE: PackageDeclaration<CorpusScope> = Object.freeze({
  name: PACKAGE_NAME,
  scope: "corpus",
  tables: TABLES,
  idKinds: Object.freeze([]),
  // Every package of `dependencies` whose ops, tables or rows it reaches; a call to any other's op is refused.
  dependsOn: Object.freeze(
    [
      "found-civil-time",
      "found-jurisdictions",
      "found-passages",
      "found-register-files",
      "intake-capture",
      "intake-captured-files",
      "intake-fetch",
      "intake-file-safety",
      "intake-gathering",
      "intake-interpretation",
      "intake-review",
      "intake-withholding",
      "kernel-authority",
      "kernel-grammar",
      "kernel-ops",
      "kernel-passages",
      "kernel-provenance",
      "kernel-record",
      "kernel-scheduler",
      "kernel-store",
      "slice-content",
      "slice-follow-readings",
      "slice-looks",
      "slice-register-list",
      "slice-standing-acts",
      "substrate-entities",
    ].map(packageNamed),
  ),
}) as PackageDeclaration<CorpusScope>;

type ArgsOf<O> = O extends Op<infer A, infer _T, infer _C, infer _N> ? A : never;
type Parser<A> = (input: unknown) => Outcome<A, "arguments_malformed">;
export const PARSE = {
  filesOfRegister: parser<ArgsOf<typeof C.filesOfRegister>>({
    register: text,
    part: orNull(text),
    after: orNull(text),
    limit: number,
  }),
  settleFile: parser<ArgsOf<typeof C.settleFile>>({ file: text, said: settled, reason: orNull(text) }),
  searchRegisters: parser<ArgsOf<typeof C.searchRegisters>>({
    registers: orNull(texts),
    filter: rowFilter,
    standing: flag,
    order: oneOf("latest", "largest", "as_filed"),
    after: orNull(text),
    limit: number,
  }),
  readRow: parser<ArgsOf<typeof C.readRow>>({ row: text, after: orNull(text), limit: number }),
  rowsBetween: parser<ArgsOf<typeof C.rowsBetween>>({
    first: text,
    second: text,
    which: oneOf("added", "changed", "gone", "not_found"),
    after: orNull(text),
    limit: number,
  }),
  citeRow: parser<ArgsOf<typeof C.citeRow>>({ row: text, document: orNull(text) }),
  citeDifference: parser<ArgsOf<typeof C.citeDifference>>({ first: text, second: text, row: text }),
  matchRow: parser<ArgsOf<typeof C.matchRow>>({ row: text, heading: text, entity: text }),
  removeRow: parser<ArgsOf<typeof C.removeRow>>({ row: text, ground, reason: text }),
};

const base = { owner: PACKAGE_NAME, applies: "one", target: null, dryRun: false } as const;
/** An act of a member's own session, which another word of theirs takes back; or, `terminal`, one that destroys something
 *  for good, and asks for their password. */
const act = <A, T extends JsonValue, K extends string>(
  name: string,
  parse: Parser<A>,
  rung: "reversible" | "terminal" = "reversible",
): Op<A, T, K, AuthoredNature> =>
  must(
    declareOp<A, "one", T, K, AuthoredNature>({
      ...base,
      name,
      classes: ["interface"],
      nature: "authored",
      weight: { rung, neverUndone: rung === "terminal", effectOutside: false },
      asksPassword: rung === "terminal",
      parse: parse as unknown as (input: unknown) => Outcome<A, K>,
    }),
    `the op ${name}`,
  );
/** A read, which the assistant may ask for too, and is told why it waits. */
const look = <A, T extends JsonValue, K extends string>(
  name: string,
  parse: Parser<A>,
  purpose: string,
  args: ReturnType<typeof shapes.record>,
): Op<A, T, K, LookNature> =>
  must(
    declareOp<A, "one", T, K, LookNature>({
      ...base,
      name,
      classes: ["interface", "assistant"],
      nature: "look",
      parse: parse as unknown as (input: unknown) => Outcome<A, K>,
      model: { purpose, args },
    }),
    `the op ${name}`,
  );
const position = shapes.orNull(shapes.text("The position the page before answered as `next`, or null for the first."));
const howMany = shapes.whole("How many to answer at most.", { least: 1, most: 200 });

export const filesOfRegister: typeof C.filesOfRegister = look(
  "files_of_register",
  PARSE.filesOfRegister,
  "Lists the files read of a public register, by the part and the period each covers, with each one's own date and where it stands among the others.",
  shapes.record("Which files.", {
    register: shapes.text("The register's id."),
    part: shapes.orNull(shapes.text("One part of the register, or null for all.")),
    after: position,
    limit: howMany,
  }),
);
export const settleFile: typeof C.settleFile = act("settle_file", PARSE.settleFile);

const entries = (what: string) =>
  shapes.orNull(shapes.list(`${what}; a row meets the list where any entry holds.`, shapes.text("One entry.")));
const between = (what: string) =>
  shapes.orNull(
    shapes.record(`${what}, both bounds included.`, {
      from: shapes.orNull(shapes.text("The least, or null for no bound.")),
      to: shapes.orNull(shapes.text("The most, or null for no bound.")),
    }),
  );
export const searchRegisters: typeof C.searchRegisters = look(
  "search_registers",
  PARSE.searchRegisters,
  "Finds rows held of the public registers by the names, numbers, amounts, days, places and kinds of entry in them. Where membersOnly is given, rows were left out, whether or not they meet what was asked, since only members may read them.",
  shapes.record("Which rows, and in which order.", {
    registers: shapes.orNull(shapes.list("The registers' ids, or null for all that are held.", shapes.text("An id."))),
    filter: shapes.record("What must hold of a row, each field null where nothing is asked by it.", {
      names: entries("Names of people or organizations"),
      organizations: entries("Names of organizations"),
      identifiers: shapes.orNull(
        shapes.list(
          "Numbers as the register writes them.",
          shapes.record("One number.", {
            is: shapes.word("What the number is of.", ["filer", "license", "docket", "registration", "other"]),
            space: shapes.orNull(shapes.text("The identifier space, or null where one register alone is asked.")),
            value: shapes.text("The number."),
          }),
        ),
      ),
      amount: between("An amount as decimal text"),
      days: between("A day as YYYY-MM-DD"),
      places: entries("How a town, postal code, neighborhood or district begins"),
      entryKinds: entries("Kinds of entry, whole"),
    }),
    standing: shapes.flag("Whether to leave out rows not known to stand in their register now."),
    order: shapes.word("The latest day first, the largest amount first, or as the register has them.", [
      "latest",
      "largest",
      "as_filed",
    ]),
    after: position,
    limit: howMany,
  }),
);
export const readRow: typeof C.readRow = look(
  "read_row",
  PARSE.readRow,
  "Reads one row of a public register with its versions, in the order of the files they stand in. A version with membersOnly has no cells, since only members may read them.",
  shapes.record("Which row.", { row: shapes.text("The row's id."), after: position, limit: howMany }),
);
export const rowsBetween: typeof C.rowsBetween = look(
  "rows_between",
  PARSE.rowsBetween,
  "Sets two files of the same register data side by side, and lists the rows that differ between them. Where membersOnly is given, rows were left out, whether or not they differ, since only members may read them.",
  shapes.record("Which files and which rows.", {
    first: shapes.text("The first file's id."),
    second: shapes.text("The second file's id."),
    which: shapes.word("What the rows did from the first file to the second.", [
      "added",
      "changed",
      "gone",
      "not_found",
    ]),
    after: position,
    limit: howMany,
  }),
);
export const citeRow: typeof C.citeRow = act("cite_row", PARSE.citeRow);
export const citeDifference: typeof C.citeDifference = act("cite_difference", PARSE.citeDifference);
export const matchRow: typeof C.matchRow = act("match_row", PARSE.matchRow);
export const removeRow: typeof C.removeRow = act("remove_row", PARSE.removeRow, "terminal");
