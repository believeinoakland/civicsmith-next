// What the package declares: itself, and its ops with the parsers their arguments enter by.
import type { JsonValue, Outcome } from "@civicsmith/kernel-grammar";
import { type AuthoredNature, declareOp, type LookNature, type Op, shapes } from "@civicsmith/kernel-ops";
import type { CorpusScope, PackageDeclaration } from "@civicsmith/kernel-store";
import type * as C from "../contract.ts";
import { TABLES } from "./tables.ts";
import { must, number, orNull, packageNamed, parser, settled, text } from "./values.ts";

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
};

const base = { owner: PACKAGE_NAME, applies: "one", target: null, dryRun: false } as const;
/** An act of a member's own session, which another word of theirs takes back. */
const act = <A, T extends JsonValue, K extends string>(name: string, parse: Parser<A>): Op<A, T, K, AuthoredNature> =>
  must(
    declareOp<A, "one", T, K, AuthoredNature>({
      ...base,
      name,
      classes: ["interface"],
      nature: "authored",
      weight: { rung: "reversible", neverUndone: false, effectOutside: false },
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
