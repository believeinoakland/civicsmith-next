// What the package declares: itself, and its ops with the parsers their arguments enter by.
import { declareIdKind, type IdKind, type JsonValue, type Outcome } from "@civicsmith/kernel-grammar";
import {
  type AuthoredNature,
  type CallerClass,
  declareOp,
  type LookNature,
  type ModelUse,
  type Op,
  type Rung,
  shapes,
} from "@civicsmith/kernel-ops";
import { type MeaningScope, type PackageDeclaration, parsePackageName } from "@civicsmith/kernel-store";
import type * as C from "../contract.ts";
import { TABLES } from "./tables.ts";
import { ground, must, number, orNull, parser, text } from "./values.ts";

const nameOf = (words: string) => must(parsePackageName(`@civicsmith/${words}`), words);
export const PACKAGE_NAME = nameOf("template");
/** What every write names as its producer. */
export const PRODUCED_BY = { component: PACKAGE_NAME, version: "0.1.0" } as const;
/** Opaque, with no slug: an id tells nothing, not even how many there are. */
export const NOTE_ID: IdKind<"NOTE"> = must(declareIdKind("NOTE", "opaque", null, false), "the id kind of a note");

export const NOTES_PACKAGE: PackageDeclaration<MeaningScope> = Object.freeze({
  name: PACKAGE_NAME,
  scope: "meaning",
  tables: TABLES,
  idKinds: Object.freeze([NOTE_ID]),
  // Every package of `dependencies` whose ops, tables or rows it reaches; a call to any other's op is refused.
  dependsOn: Object.freeze(
    ["kernel-store", "kernel-ops", "kernel-record", "kernel-scheduler", "kernel-notice", "intake-withholding"]
      .concat("slice-inquiry")
      .map(nameOf),
  ),
}) as PackageDeclaration<MeaningScope>;

type ArgsOf<O> = O extends Op<infer A, infer _T, infer _C, infer _N> ? A : never;
type Parser<A> = (input: unknown) => Outcome<A, "arguments_malformed">;
const base = { owner: PACKAGE_NAME, applies: "one", target: null, dryRun: false } as const;

/** An act of a member's own session. `neverUndone` with a rung of `terminal` is the irreversible act that is none of
 *  publishing's; such an act always says whether it asks for the password. */
const act = <A, T extends JsonValue, K extends string>(
  name: string,
  parse: Parser<A>,
  rung: Rung,
  irreversible: { readonly asksPassword: boolean } | null = null,
): Op<A, T, K, AuthoredNature> =>
  must(
    declareOp<A, "one", T, K, AuthoredNature>({
      ...base,
      name,
      classes: ["interface"],
      nature: "authored",
      weight: { rung, neverUndone: irreversible !== null, effectOutside: false },
      asksPassword: irreversible?.asksPassword,
      parse: parse as unknown as (input: unknown) => Outcome<A, K>,
    }),
    `the op ${name}`,
  );
/** A read. One that admits the assistant says what it is for and what it takes, in words for a model. */
const look = <A, T extends JsonValue, K extends string>(
  name: string,
  parse: Parser<A>,
  model: ModelUse | null,
): Op<A, T, K, LookNature> => {
  const classes: readonly CallerClass[] = model === null ? ["interface"] : ["interface", "assistant"];
  const parses = parse as unknown as (input: unknown) => Outcome<A, K>;
  const spec = { ...base, name, classes, nature: "look", parse: parses, model: model ?? undefined } as const;
  return must(declareOp<A, "one", T, K, LookNature>(spec), `the op ${name}`);
};

/** Each op's parser; the door uses it for a request, and `start.ts` for a call by another package. */
export const PARSE = {
  note: parser<ArgsOf<typeof C.note>>({ note: text }),
  notes: parser<ArgsOf<typeof C.notes>>({ document: text, after: orNull(text), limit: number }),
  writeNote: parser<ArgsOf<typeof C.writeNote>>({ document: text, project: orNull(text), words: text }),
  settleNote: parser<ArgsOf<typeof C.settleNote>>({ note: text, reason: text }),
  askAboutNote: parser<ArgsOf<typeof C.askAboutNote>>({ note: text, words: text }),
  expungeNote: parser<ArgsOf<typeof C.expungeNote>>({ note: text, ground }),
};

const said = shapes.text;
export const note: typeof C.note = look("note", PARSE.note, {
  purpose: "Reads one note a member wrote on a document.",
  args: shapes.record("Which note.", { note: said("The note's id.") }),
});
export const notes: typeof C.notes = look("notes", PARSE.notes, {
  purpose: "Lists the notes on a document, newest first.",
  args: shapes.record("Which notes.", {
    document: said("The document's id."),
    after: shapes.orNull(said("The position the page before answered as `next`, or null for the first page.")),
    limit: shapes.whole("How many to answer at most.", { least: 1, most: 50 }),
  }),
});
export const writeNote: typeof C.writeNote = act("write_note", PARSE.writeNote, "reversible");
export const settleNote: typeof C.settleNote = act("settle_note", PARSE.settleNote, "reasoned");
export const askAboutNote: typeof C.askAboutNote = act("ask_about_note", PARSE.askAboutNote, "reversible");
export const expungeNote: typeof C.expungeNote = act("expunge_note", PARSE.expungeNote, "terminal", {
  asksPassword: true,
});
