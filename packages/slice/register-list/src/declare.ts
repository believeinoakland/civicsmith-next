// What the package declares: itself, its bundle type, and its ops with the parsers their arguments enter by.
import type { JsonValue, ObjectTypeName, Outcome } from "@civicsmith/kernel-grammar";
import { type AuthoredNature, declareOp, type LookNature, type Op, shapes } from "@civicsmith/kernel-ops";
import { type BundleType, declareBundleType } from "@civicsmith/kernel-record";
import type { CorpusScope, PackageDeclaration } from "@civicsmith/kernel-store";
import type * as C from "../contract.ts";
import { NAMED_REGISTER_ID } from "./ids.ts";
import { TABLES } from "./tables.ts";
import { either, form, must, number, oneOf, orNull, packageNamed, parser, shape, stated, text } from "./values.ts";

export const PACKAGE_NAME = packageNamed("slice-register-list");
/** What every write names as its producer. */
export const PRODUCED_BY = { component: PACKAGE_NAME, version: "0.1.0" } as const;

export const REGISTER_LIST_PACKAGE: PackageDeclaration<CorpusScope> = Object.freeze({
  name: PACKAGE_NAME,
  scope: "corpus",
  tables: TABLES,
  idKinds: Object.freeze([NAMED_REGISTER_ID]),
  dependsOn: Object.freeze(["kernel-store", "kernel-ops", "kernel-record"].map(packageNamed)),
}) as PackageDeclaration<CorpusScope>;

export const NAMED_REGISTER = "named_register" as ObjectTypeName;
export const REGISTERS_BUNDLES: readonly [BundleType] = Object.freeze([
  must(
    declareBundleType(NAMED_REGISTER, NAMED_REGISTER_ID, [
      {
        version: 1,
        headings: [],
        machine: { states: ["named"], legacyStates: [], transitions: [], retired: [], lowest: "named" },
      },
    ]),
    "the type of a named register",
  ),
]) as readonly [BundleType];

export const REGISTERS_WAIT: typeof C.REGISTERS_WAIT = Object.freeze({
  companyOfficers: "until_beta",
  assisted: "until_providers_proven",
});

type ArgsOf<O> = O extends Op<infer A, infer _T, infer _C, infer _N> ? A : never;
export const PARSE = {
  registers: parser<ArgsOf<typeof C.registers>>({
    which: oneOf("all", "held", "not_held"),
    after: orNull(text),
    limit: number,
  }),
  measureRegister: parser<ArgsOf<typeof C.measureRegister>>({ register: text }),
  lookAtRegister: parser<ArgsOf<typeof C.lookAtRegister>>({
    file: either(shape({ address: text }), shape({ document: text })),
    inside: orNull(text),
    form: orNull(form),
  }),
  lookAtHeldRegister: parser<ArgsOf<typeof C.lookAtHeldRegister>>({ document: text, inside: orNull(text) }),
  nameRegister: (input: unknown): Outcome<C.RegisterStated, "arguments_malformed"> =>
    stated(input) ? { ok: true, value: input as C.RegisterStated } : { ok: false, code: "arguments_malformed" },
  correctRegister: parser<ArgsOf<typeof C.correctRegister>>({ register: text, stated }),
};

const base = { owner: PACKAGE_NAME, applies: "one", target: null, dryRun: false } as const;
/** An act of a member's own session. Each can be taken back in the record, by saying otherwise; a request made of a
 *  source can't be (`effectOutside`). */
const act = <A, T extends JsonValue, K extends string>(
  name: string,
  parse: (input: unknown) => Outcome<A, "arguments_malformed">,
  effectOutside: boolean,
): Op<A, T, K, AuthoredNature> =>
  must(
    declareOp<A, "one", T, K, AuthoredNature>({
      ...base,
      name,
      classes: ["interface"],
      nature: "authored",
      weight: { rung: "reversible", neverUndone: false, effectOutside },
      parse: parse as unknown as (input: unknown) => Outcome<A, K>,
    }),
    `the op ${name}`,
  );

type Look<O> = O extends Op<infer A, infer T, infer K, infer _N> ? Op<A, T, K, LookNature> : never;
export const registers: Look<typeof C.registers> = must(
  declareOp({
    ...base,
    name: "registers",
    classes: ["interface", "assistant"],
    nature: "look",
    parse: PARSE.registers,
    model: {
      purpose:
        "Lists the public registers there are: what each is, who publishes it, its size, its columns, the limit on its use, and what the team holds of it.",
      args: shapes.record("Which registers.", {
        which: shapes.word("All of them, those the team holds rows of, or those it holds none of.", [
          "all",
          "held",
          "not_held",
        ]),
        after: shapes.orNull(shapes.text("The position the page before answered as `next`, or null for the first.")),
        limit: shapes.whole("How many to answer at most.", { least: 1, most: 200 }),
      }),
    },
  }),
  "the op registers",
) as unknown as Look<typeof C.registers>;
export const measureRegister: typeof C.measureRegister = act("measure_register", PARSE.measureRegister, true);
export const lookAtRegister: typeof C.lookAtRegister = act("look_at_register", PARSE.lookAtRegister, true);
// A weight is an op's, whatever its arguments: what asks no site is an op of its own.
export const lookAtHeldRegister: typeof C.lookAtHeldRegister = act(
  "look_at_held_register",
  PARSE.lookAtHeldRegister,
  false,
);
export const nameRegister: typeof C.nameRegister = act("name_register", PARSE.nameRegister, false);
export const correctRegister: typeof C.correctRegister = act("correct_register", PARSE.correctRegister, false);
