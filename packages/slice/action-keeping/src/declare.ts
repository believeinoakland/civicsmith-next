// What the package declares: itself, its bundle's type, and its ops with the parsers their arguments enter by.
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
import { declareOp, type LookNature, type ModelUse, type Op, shapes } from "@civicsmith/kernel-ops";
import { type BundleType, declareBundleType } from "@civicsmith/kernel-record";
import { type MeaningScope, type PackageDeclaration, parsePackageName } from "@civicsmith/kernel-store";
import type * as C from "../contract.ts";
import { ended, everyMove, STATES } from "./fold.ts";
import { TABLES } from "./tables.ts";
import { must, number, orNull, parser, text } from "./values.ts";

const nameOf = (words: string) => must(parsePackageName(`@civicsmith/${words}`), words);
export const PACKAGE_NAME = nameOf("slice-action-keeping");
/** What every write names as its producer. */
export const PRODUCED_BY = { component: PACKAGE_NAME, version: "0.1.0" } as const;
export const PAGE_MAX = 200 as const;

export const ACTION_ID: IdKind<"ACTN"> = must(declareIdKind("ACTN", "opaque", null, false), "the id kind of an action");
export const ENTRY_ID: IdKind<"CORR"> = must(declareIdKind("CORR", "opaque", null, false), "the id kind of an entry");

export const ACTION_KEEPING_PACKAGE: PackageDeclaration<MeaningScope> = Object.freeze({
  name: PACKAGE_NAME,
  scope: "meaning",
  tables: TABLES,
  idKinds: Object.freeze([ACTION_ID, ENTRY_ID]),
  dependsOn: Object.freeze(
    ["kernel-store", "kernel-ops", "kernel-record"]
      .concat("slice-determinations", "slice-project-stances", "slice-steps", "slice-success-records")
      .concat("substrate-entities", "substrate-obligations", "substrate-organisations")
      .map(nameOf),
  ),
}) as PackageDeclaration<MeaningScope>;

// ---- the bundle's type ----

export const TYPE_NAME: ObjectTypeName = must(parseObjectTypeName("action"), "the type of an action");
const heading = (words: string): Heading => must(parseHeading(`## ${words}`), words);
/** The sections of an action's bundle, which hold what a search may find (`bundle.ts`). */
export const SECTIONS = Object.freeze({
  name: heading("Name"),
  asks: heading("What it asks"),
  outcome: heading("What came of it"),
});
export const VERSION = 1;
// canon:c9dcdt — State and its transitions are legal for the type
export const ACTION_TYPES: readonly BundleType[] = Object.freeze([
  must(
    declareBundleType(
      TYPE_NAME,
      ACTION_ID,
      [
        {
          version: VERSION,
          headings: Object.values(SECTIONS),
          machine: {
            states: STATES,
            legacyStates: [],
            // An end is a member's own act; every other move may follow from what was recorded.
            transitions: everyMove().map((move) => ({ ...move, binds: ended(move.to) })),
            retired: [],
            lowest: "planned",
          },
        },
      ],
      "own_work",
    ),
    "the type of an action",
  ),
]);

// ---- the ops ----

type ArgsOf<O> = O extends Op<infer A, infer _T, infer _C, infer _N> ? A : never;
/** A read, for a member's session and the assistant, with what a model is told of it. */
const look = <A, T extends JsonValue, K extends string>(
  name: string,
  parse: (input: unknown) => Outcome<A, "arguments_malformed">,
  model: ModelUse,
): Op<A, T, K, LookNature> =>
  must(
    declareOp<A, "one", T, K, LookNature>({
      owner: PACKAGE_NAME,
      name,
      applies: "one",
      target: null,
      dryRun: false,
      classes: ["interface", "assistant"],
      nature: "look",
      parse: parse as unknown as (input: unknown) => Outcome<A, K>,
      model,
    }),
    `the op ${name}`,
  );
/** Each op's parser; the door uses it for a request, and `start.ts` for a call by another package. */
export const PARSE = {
  correspondence: parser<ArgsOf<typeof C.correspondence>>({ action: text, after: orNull(text), limit: number }),
  responsesOf: parser<ArgsOf<typeof C.responsesOf>>({ office: text, after: orNull(text), limit: number }),
  projectActions: parser<ArgsOf<typeof C.projectActions>>({ project: text, after: orNull(text), limit: number }),
};
const { orNull: or, record, text: said, whole } = shapes;
/** What every page of a read takes beside what it is of. */
export const PAGE_SHAPE = {
  after: or(said("The position the page before answered as `next`, or null for the first page.")),
  limit: whole("How many to answer at most.", { least: 1, most: PAGE_MAX }),
};

export const correspondence: typeof C.correspondence = look("correspondence", PARSE.correspondence, {
  purpose:
    "Lists what the team sent under one action, what came back and what never came, in the order it happened. An entry taken back is listed and counts for nothing.",
  args: record("Which action.", { action: said("The action's id."), ...PAGE_SHAPE }),
});
export const responsesOf: typeof C.responsesOf = look("responses_of", PARSE.responsesOf, {
  purpose:
    "Lists every reply the team had in one office's own words, newest first, with how many there are, how many of the team's sendings still wait and how many went unanswered. These are facts, and no pattern is drawn from them.",
  args: record("Which office.", { office: said("The office's id."), ...PAGE_SHAPE }),
});
export const projectActions: typeof C.projectActions = look("project_actions", PARSE.projectActions, {
  purpose:
    "Lists what one project sent out, newest first, in short: the kind of each action, whom it speaks to and how it stands. `holderRemoved` names a document from which something was removed that said who held the office, and the day: say so. Nothing planned, confidential or of a counsel matter is in it. It is what somebody invited to the project may see of its actions.",
  args: record("Which project.", { project: said("The project's id."), ...PAGE_SHAPE }),
});
