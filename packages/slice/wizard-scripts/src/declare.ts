// What the package declares: itself, and its ops with the parsers their arguments enter by.
import { declareIdKind, type IdKind, type JsonValue, type Outcome } from "@civicsmith/kernel-grammar";
import { type AuthoredNature, declareOp, type LookNature, type Op, type Rung } from "@civicsmith/kernel-ops";
import { type MeaningScope, type PackageDeclaration, parsePackageName } from "@civicsmith/kernel-store";
import { parseDraftMark } from "@civicsmith/kernel-work";
import type * as C from "../contract.ts";
import { TABLES } from "./tables.ts";
import { accept, body, fields, isObject, listOf, must, number, oneOf, orNull, parser, refuse, text } from "./values.ts";

const nameOf = (words: string) => must(parsePackageName(`@civicsmith/${words}`), words);
export const PACKAGE_NAME = nameOf("slice-wizard-scripts");
/** What every write names as its producer. */
export const PRODUCED_BY = { component: PACKAGE_NAME, version: "0.1.0" } as const;
export const SCRIPT_ID: IdKind<"WIZ"> = must(declareIdKind("WIZ", "opaque", null, false), "the id kind of a script");

export const WIZARD_SCRIPTS_PACKAGE: PackageDeclaration<MeaningScope> = Object.freeze({
  name: PACKAGE_NAME,
  scope: "meaning",
  tables: TABLES,
  idKinds: Object.freeze([SCRIPT_ID]),
  dependsOn: Object.freeze(["kernel-store", "kernel-ops", "kernel-notice", "kernel-work"].map(nameOf)),
}) as PackageDeclaration<MeaningScope>;

type ArgsOf<O> = O extends Op<infer A, infer _T, infer _C, infer _N> ? A : never;
type Parser<A> = (input: unknown) => Outcome<A, string>;
const base = { owner: PACKAGE_NAME, classes: ["interface"], applies: "one" } as const;
const TARGET = "wizard_script";

/** An act of a member's own session, with its dry run. */
const act = <A, T extends JsonValue, K extends string>(
  name: string,
  parse: Parser<A>,
  rung: Rung,
  target: string | null = TARGET,
): Op<A, T, K, AuthoredNature> =>
  must(
    declareOp<A, "one", T, K, AuthoredNature>({
      ...base,
      name,
      target,
      dryRun: true,
      nature: "authored",
      weight: { rung, neverUndone: false, effectOutside: false },
      parse: parse as unknown as (input: unknown) => Outcome<A, K>,
    }),
    `the op ${name}`,
  );
const look = <A, T extends JsonValue, K extends string>(name: string, parse: Parser<A>): Op<A, T, K, LookNature> => {
  const parses = parse as unknown as (input: unknown) => Outcome<A, K>;
  const spec = { ...base, name, target: null, dryRun: false, nature: "look", parse: parses } as const;
  return must(declareOp<A, "one", T, K, LookNature>(spec), `the op ${name}`);
};

const revision = parser<ArgsOf<typeof C.reviseScript>>({ script: text, version: number, body, mark: () => true });
/** Each op's parser; the door uses it for a request, and `start.ts` for a call by another package. A recording's
 *  steps are let through as they came, for the act to say which of them carries more than it may. */
export const PARSE = {
  recordScript: parser<ArgsOf<typeof C.recordScript>>({ script: orNull(text), name: text, steps: listOf(isObject) }),
  reviseScript: (input: unknown): Outcome<ArgsOf<typeof C.reviseScript>, string> => {
    const args = revision(input);
    if (!args.ok) return args;
    const mark = parseDraftMark(args.value.mark);
    return mark.ok ? accept({ ...args.value, mark: mark.value }) : refuse(mark.code);
  },
  copyScript: parser<ArgsOf<typeof C.copyScript>>({
    from: (value) => fields({ script: text, version: number })(value) || fields({ wizard: text, body })(value),
    name: orNull(text),
  }),
  useScript: parser<ArgsOf<typeof C.useScript>>({ script: text, version: number }),
  retireScript: parser<ArgsOf<typeof C.retireScript>>({ script: text, reason: text }),
  listScripts: parser<ArgsOf<typeof C.listScripts>>({
    show: orNull(oneOf("in_use", "drafts", "awaiting", "retired")),
    after: orNull(text),
    limit: number,
  }),
  scriptsInUse: parser<ArgsOf<typeof C.scriptsInUse>>({ screen: orNull(text), after: orNull(text), limit: number }),
  readScript: parser<ArgsOf<typeof C.readScript>>({ script: text, version: orNull(number) }),
  scriptVersions: parser<ArgsOf<typeof C.scriptVersions>>({ script: text, after: orNull(number), limit: number }),
  scriptHistory: parser<ArgsOf<typeof C.scriptHistory>>({ script: text, after: orNull(number), limit: number }),
};

export const recordScript: typeof C.recordScript = act(
  "record_wizard_script",
  PARSE.recordScript,
  "reversible",
  // It may begin a script, and then there is nothing yet to act on.
  null,
);
export const reviseScript: typeof C.reviseScript = act("revise_wizard_script", PARSE.reviseScript, "reversible");
export const copyScript: typeof C.copyScript = act("copy_wizard_script", PARSE.copyScript, "reversible", null);
export const useScript: typeof C.useScript = act("use_wizard_script", PARSE.useScript, "reversible");
export const retireScript: typeof C.retireScript = act("retire_wizard_script", PARSE.retireScript, "reasoned");
export const SCRIPT_TARGET: typeof C.SCRIPT_TARGET = useScript.description.target as typeof C.SCRIPT_TARGET;

export const listScripts: typeof C.listScripts = look("list_wizard_scripts", PARSE.listScripts);
export const scriptsInUse: typeof C.scriptsInUse = look("wizard_scripts_in_use", PARSE.scriptsInUse);
export const readScript: typeof C.readScript = look("read_wizard_script", PARSE.readScript);
export const scriptVersions: typeof C.scriptVersions = look("wizard_script_versions", PARSE.scriptVersions);
export const scriptHistory: typeof C.scriptHistory = look("wizard_script_history", PARSE.scriptHistory);
