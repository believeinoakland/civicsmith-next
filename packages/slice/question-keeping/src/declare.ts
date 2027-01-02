// What the package declares: itself, a question's id and its bundle types; and what a text may be.
import {
  declareIdKind,
  frontMatterCarries,
  type IdKind,
  type ObjectTypeName,
  parseObjectTypeName,
} from "@civicsmith/kernel-grammar";
import { type BundleType, declareBundleType } from "@civicsmith/kernel-record";
import { type MeaningScope, type PackageDeclaration, parseActor, parsePackageName } from "@civicsmith/kernel-store";
import type * as C from "../contract.ts";
import { STATES } from "./states.ts";
import { TABLES } from "./tables.ts";
import { accept, must, refuse } from "./values.ts";

const nameOf = (words: string) => must(parsePackageName(`@civicsmith/${words}`), words);
export const PACKAGE_NAME = nameOf("slice-question-keeping");
/** The package whose lines say who held which post. */
export const ORGANISATIONS_NAME = nameOf("substrate-organisations");
export const PRODUCED_BY = { component: PACKAGE_NAME, version: "0.1.0" } as const;
/** Who a write is attributed to that no call makes. */
export const ITSELF = must(parseActor("question-keeping"), "the package's own name as an actor");
/** Opaque, and one written with a sequence and a slug is still read. */
export const INQUIRY_ID: IdKind<"INQ"> = must(
  declareIdKind("INQ", "opaque", "sequential", false, true),
  "the id kind of a question",
);

const typeName = (name: string): ObjectTypeName => must(parseObjectTypeName(name), `the type ${name}`);
export const INQUIRY = typeName("inquiry");
export const STAMP = { type: INQUIRY, version: 1 } as const;

type Schema = Parameters<typeof declareBundleType>[2][number];
const moves = (from: string, to: readonly string[], free: readonly string[] = []) =>
  to.map((one) => ({ from, to: one, binds: !free.includes(one) }));
/** A question has no prose of its own beside its words, so it has no heading. */
const INQUIRY_SCHEMA: Schema = {
  version: 1,
  headings: [],
  machine: {
    states: ["surfaced", "open", "deferred", "dismissed", "concluded", "divided"],
    legacyStates: ["published"],
    transitions: [
      ...moves("surfaced", ["open", "deferred", "dismissed", "concluded", "divided"], ["deferred"]),
      ...moves("open", ["deferred", "dismissed", "concluded", "divided"]),
      ...moves("deferred", ["open", "dismissed"]),
      ...moves("dismissed", ["open", "deferred"]),
      ...moves("concluded", ["open", "divided"]),
    ],
    retired: (Object.keys(STATES) as C.QuestionState[]).filter((state) => STATES[state].retired),
    lowest: "surfaced",
  },
};
// canon:5w4jtp — A legacy `focus` document's states
const EARLIER_SCHEMA: Schema = {
  version: 1,
  headings: [],
  machine: {
    states: ["surfaced", "elevated", "deferred", "dismissed"],
    legacyStates: [],
    transitions: [
      ...moves("surfaced", ["elevated", "deferred", "dismissed"]),
      ...moves("deferred", ["surfaced", "elevated"]),
      ...moves("dismissed", ["surfaced", "elevated"]),
    ],
    retired: ["dismissed"],
    lowest: "surfaced",
  },
};
const type = (name: string, schema: Schema): BundleType =>
  must(declareBundleType(typeName(name), INQUIRY_ID, [schema], "own_work"), `the type ${name}`);
export const INQUIRY_TYPES: readonly BundleType[] = Object.freeze([
  type("inquiry", INQUIRY_SCHEMA),
  type("focus", EARLIER_SCHEMA),
  type("problem", EARLIER_SCHEMA),
]);
/** How a state is answered: as it stands, but for the two that are only read. */
export const stateAs = (held: string): C.QuestionState =>
  held === "published" ? "concluded" : held === "elevated" ? "open" : (held as C.QuestionState);

export const QUESTION_KEEPING_PACKAGE: PackageDeclaration<MeaningScope> = Object.freeze({
  name: PACKAGE_NAME,
  scope: "meaning",
  tables: TABLES,
  idKinds: Object.freeze([INQUIRY_ID]),
  dependsOn: Object.freeze(
    [
      "kernel-store",
      "kernel-record",
      "kernel-scheduler",
      "kernel-dimension",
      "kernel-work",
      "slice-publication",
      "substrate-entities",
    ].map(nameOf),
  ),
}) as PackageDeclaration<MeaningScope>;

export const TEXT_MAX: typeof C.TEXT_MAX = Object.freeze({
  question: 500,
  note: 500,
  statement: 500,
  description: 500,
  claim: 2000,
  falsifier: 2000,
  reason: 2000,
});
export const SUBJECTS_MAX: typeof C.SUBJECTS_MAX = 50;

/** Length is counted in characters as a reader counts them, so that no sign outside the first plane counts twice. */
export const textJudged: typeof C.textJudged = (text, field) => {
  const bound = TEXT_MAX[field];
  const size = [...text].length;
  // Three packages pass the refusal on as an act of theirs, so the code says whose it is.
  const which = { name: "field", code: field, owner: PACKAGE_NAME } as const;
  if (size > bound)
    return refuse("text_malformed", {
      facts: [which, { name: "size", value: size }, { name: "bound", value: bound }],
    });
  return text.trim() === "" || !frontMatterCarries(text) ? refuse("text_malformed", { facts: [which] }) : accept(text);
};
