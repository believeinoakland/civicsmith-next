// What the package declares: itself, its bundles' type, and its ops with the parsers their arguments enter by.
import { profileId } from "@civicsmith/found-jurisdictions";
import {
  declareIdKind,
  type Heading,
  type IdKind,
  type JsonValue,
  type ObjectTypeName,
  type Outcome,
  parseHeading,
  parseObjectTypeName,
} from "@civicsmith/kernel-grammar";
import {
  type AuthoredNature,
  declareOp,
  type LookNature,
  type ModelUse,
  type Op,
  type Rung,
  shapes,
} from "@civicsmith/kernel-ops";
import { type BundleType, declareBundleType } from "@civicsmith/kernel-record";
import { type MeaningScope, type PackageDeclaration, parsePackageName } from "@civicsmith/kernel-store";
import type * as C from "../contract.ts";
import { TEMPLATE_MOVES, type TemplateState } from "./stands.ts";
import { TABLES } from "./tables.ts";
import { among, either, fields, flag, must, number, orNull, parser, reasonGiven, text, wording } from "./values.ts";

const nameOf = (words: string) => must(parsePackageName(`@civicsmith/${words}`), words);
const PACKAGE_NAME = nameOf("slice-filing-templates");
/** What every write names as its producer. */
export const PRODUCED_BY = { component: PACKAGE_NAME, version: "0.1.0" } as const;

export const FILING_TEMPLATES_PAGE_MAX = 200 as const;
export const FILING_TEMPLATES_MAX = Object.freeze({ words: 65_536 } as const);

export const TEMPLATE_ID: IdKind<"TMPL"> = must(
  declareIdKind("TMPL", "opaque", null, false),
  "the id kind of a template",
);

export const FILING_TEMPLATES_PACKAGE: PackageDeclaration<MeaningScope> = Object.freeze({
  name: PACKAGE_NAME,
  scope: "meaning",
  tables: TABLES,
  idKinds: Object.freeze([TEMPLATE_ID]),
  dependsOn: Object.freeze(["kernel-store", "kernel-ops", "kernel-record", "slice-action"].map(nameOf)),
}) as PackageDeclaration<MeaningScope>;

// ---- the type of its bundles ----

const heading = (words: string): Heading => must(parseHeading(`## ${words}`), words);
const typeName = (words: string): ObjectTypeName => must(parseObjectTypeName(words), `the type ${words}`);
export const SCHEMA_VERSION = 1;
/** Its bundles' type: its name, and the sections that hold what a search may find (`bundle.ts`). */
export const TYPE = Object.freeze({
  ...{ name: typeName("filing_template"), lowest: "in_use" },
  sections: { title: heading("Title"), words: heading("Words"), notes: heading("Notes") },
} as const);
const STATES = Object.keys(TEMPLATE_MOVES) as readonly TemplateState[];
// canon:c9dcdt — State and its transitions are legal for the type
export const FILING_TEMPLATES_TYPES: readonly BundleType[] = Object.freeze([
  must(
    declareBundleType(TYPE.name, TEMPLATE_ID, [
      {
        version: SCHEMA_VERSION,
        headings: Object.values(TYPE.sections),
        machine: {
          states: STATES,
          legacyStates: [],
          // Every move of a template is a member's own act.
          transitions: STATES.flatMap((from) =>
            Object.values(TEMPLATE_MOVES[from]).map((to) => ({ from, to, binds: true })),
          ),
          retired: ["retired"],
          lowest: TYPE.lowest,
        },
      },
    ]),
    "the type of a template",
  ),
]);

// ---- the ops ----

export type ArgsOf<O> = O extends Op<infer A, infer _T, infer _C, infer _N> ? A : never;
type Parser<A> = (input: unknown) => Outcome<A, "arguments_malformed">;
const base = { owner: PACKAGE_NAME, applies: "one", target: null, dryRun: false } as const;

/** An act of a member's own session. `neverUndone` is what can't be taken back at all, and says whether it asks for the
 *  password. */
// canon:6yerxn — A member takes every act that commits the team
const act = <A, T extends JsonValue, K extends string>(
  name: string,
  parse: Parser<A>,
  rung: Rung,
  neverUndone: { readonly asksPassword: boolean } | null = null,
): Op<A, T, K, AuthoredNature> =>
  must(
    declareOp<A, "one", T, K, AuthoredNature>({
      ...base,
      name,
      classes: ["interface"],
      nature: "authored",
      weight: { rung, neverUndone: neverUndone !== null, effectOutside: false },
      asksPassword: neverUndone?.asksPassword,
      parse: parse as unknown as (input: unknown) => Outcome<A, K>,
    }),
    `the op ${name}`,
  );
/** A read, by the assistant too: what it is for and what it takes, in words for a model. */
const look = <A, T extends JsonValue, K extends string>(
  name: string,
  parse: Parser<A>,
  model: ModelUse,
): Op<A, T, K, LookNature> => {
  const parses = parse as unknown as (input: unknown) => Outcome<A, K>;
  const spec = { ...base, name, classes: ["interface", "assistant"], nature: "look", parse: parses, model } as const;
  return must(declareOp<A, "one", T, K, LookNature>(spec), `the op ${name}`);
};

/** The profiles a template is written for: some, each one that is held. */
const profilesNamed = (value: unknown): boolean =>
  Array.isArray(value) && value.length > 0 && value.every((one) => profileId(one) !== null);
/** What a new template states of itself. A briefing is for no text, so none states a purpose for one. */
const newTemplate = {
  ...{ title: text, kind: text, profiles: orNull(profilesNamed) },
} as const;

/** Each op's parser; the door uses it for a request, and `start.ts` for a call by another package. */
export const PARSE = {
  writeTemplate: parser<ArgsOf<typeof C.writeTemplate>>({
    of: either(
      fields({ template: text }),
      fields({ ...newTemplate, use: among("send"), purpose: orNull(among("action", "account", "chance_to_fix")) }),
      fields({ ...newTemplate, use: among("brief"), purpose: orNull(among()) }),
    ),
    ...{ words: wording, notes: orNull(wording), inUse: flag },
    from: orNull(either(fields({ template: text, version: number }), fields({ text }))),
  }),
  useTemplate: parser<ArgsOf<typeof C.useTemplate>>({ template: text, version: number, inUse: flag }),
  retireTemplate: parser<ArgsOf<typeof C.retireTemplate>>({ template: text, reason: reasonGiven }),
  reviewTemplate: parser<ArgsOf<typeof C.reviewTemplate>>({
    ...{ template: text, version: number, asLawyer: flag, whole: flag, looked: wording, says: orNull(wording) },
    by: either(among("me"), fields({ named: text, of: orNull(text), credential: orNull(text) })),
    found: among("no_concerns", "concerns", "changes_asked", "comment"),
  }),
  templates: parser<ArgsOf<typeof C.templates>>({
    ...{ kind: orNull(text), retired: flag, after: orNull(text), limit: number },
  }),
  readTemplate: parser<ArgsOf<typeof C.readTemplate>>({ template: text }),
};

export const writeTemplate: typeof C.writeTemplate = act("write_template", PARSE.writeTemplate, "reversible");
export const useTemplate: typeof C.useTemplate = act("use_template", PARSE.useTemplate, "reversible");
export const retireTemplate: typeof C.retireTemplate = act("retire_template", PARSE.retireTemplate, "terminal", {
  asksPassword: false,
});
export const reviewTemplate: typeof C.reviewTemplate = act("review_template", PARSE.reviewTemplate, "reversible");
const said = shapes.text;
export const templates: typeof C.templates = look("templates", PARSE.templates, {
  purpose: "Lists the templates of letters and briefings, the team's and the starter ones, by kind and title.",
  args: shapes.record("Which templates.", {
    kind: shapes.orNull(said("The key of the kind of action they are for, or null for every kind.")),
    retired: shapes.flag("Whether to list the retired ones too."),
    after: shapes.orNull(said("The position the page before answered as `next`, or null for the first page.")),
    limit: shapes.whole("How many to answer at most.", { least: 1, most: FILING_TEMPLATES_PAGE_MAX }),
  }),
});
export const readTemplate: typeof C.readTemplate = look("read_template", PARSE.readTemplate, {
  purpose: "Reads one template with every version of it: its words, notes, who wrote and reviewed it, and its sources.",
  args: shapes.record("Which template.", { template: said("Its id, or a starter one's name.") }),
});
