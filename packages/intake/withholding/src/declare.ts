// What the package declares: itself, and its ops with the parsers their arguments enter by.
import { readExtent } from "@civicsmith/found-passages";
import type { JsonValue, Outcome } from "@civicsmith/kernel-grammar";
import {
  type AuthoredNature,
  declareOp,
  type LookNature,
  type Op,
  type ProposeNature,
  shapes,
  type Weight,
} from "@civicsmith/kernel-ops";
import { type CorpusScope, type PackageDeclaration, parsePackageName } from "@civicsmith/kernel-store";
import type * as C from "../contract.ts";
import { TABLES } from "./tables.ts";
import {
  accept,
  bytesIn,
  type Check,
  either,
  flag,
  ground,
  list,
  must,
  number,
  orNull,
  parser,
  REMOVAL_CLASSES,
  record,
  refuse,
  removal,
  text,
  word,
} from "./values.ts";

const nameOf = (words: string) => must(parsePackageName(`@civicsmith/${words}`), words);
export const PACKAGE_NAME = nameOf("intake-withholding");
/** What every write names as its producer. */
export const PRODUCED_BY = { component: PACKAGE_NAME, version: "0.1.0" } as const;

export const WITHHOLDING_PACKAGE: PackageDeclaration<CorpusScope> = Object.freeze({
  name: PACKAGE_NAME,
  scope: "corpus",
  tables: TABLES,
  idKinds: Object.freeze([]),
  dependsOn: Object.freeze(
    [
      "kernel-authority",
      "kernel-notice",
      "kernel-ops",
      "kernel-passages",
      "kernel-provenance",
      "kernel-record",
      "kernel-scheduler",
      "kernel-store",
      "kernel-work",
      "intake-captured-files",
      "intake-capture",
      "intake-gathering",
      "intake-review",
      "intake-attestations",
      "slice-looks",
    ].map(nameOf),
  ),
}) as PackageDeclaration<CorpusScope>;

type ArgsOf<O> = O extends Op<infer A, infer _T, infer _C, infer _N> ? A : never;
type Parser<A> = (input: unknown) => Outcome<A, "arguments_malformed">;

const base = { owner: PACKAGE_NAME, target: null, dryRun: false } as const;
type Weighs = Omit<Weight, "effectOutside">;
type Applying = "one" | "all_or_nothing" | "item_by_item";

/** An act of a member's own session. One that can never be undone says whether it asks for the password. */
const act = <A, T extends JsonValue, K extends string>(
  name: string,
  parse: Parser<A>,
  weight: Weighs,
  applies: Applying = "one",
  asksPassword?: boolean,
): Op<A, T, K, AuthoredNature> =>
  must(
    declareOp<A, Applying, never, K, AuthoredNature>({
      ...base,
      applies,
      name,
      classes: ["interface"],
      nature: "authored",
      weight: { ...weight, effectOutside: false } as Weight,
      asksPassword,
      parse: parse as unknown as (input: unknown) => Outcome<A, K>,
    }),
    `the op ${name}`,
  );
const look = <A, T extends JsonValue, K extends string>(name: string, parse: Parser<A>): Op<A, T, K, LookNature> =>
  must(
    declareOp<A, "one", T, K, LookNature>({
      ...base,
      applies: "one",
      name,
      classes: ["interface"],
      nature: "look",
      parse: parse as unknown as (input: unknown) => Outcome<A, K>,
    }),
    `the op ${name}`,
  );
const REASONED: Weighs = { rung: "reasoned", neverUndone: false };

/** The most documents one act takes. */
const DOCUMENTS_MAX = 200;
/** The most places one act names, and the most that they, with their reasons, take together as JSON in UTF-8: each act
 *  keeps them as one value, and so does the copy's record. */
const REMOVALS_MAX = 1000;
const REMOVALS_BYTES_MAX = 500_000;
const documents: Check = (value) =>
  list(text, 1, DOCUMENTS_MAX)(value) && new Set(value as readonly string[]).size === (value as unknown[]).length;
/** However many, or none, which the act refuses. */
const projects: Check = list(text, 0, Number.POSITIVE_INFINITY);
const removals: Check = (value) => list(removal, 1, REMOVALS_MAX)(value) && bytesIn(value) <= REMOVALS_BYTES_MAX;
const shownElsewhere = word("refuse", "allow");
type Flags = ArgsOf<typeof C.flagForRedaction>;
const flagsSent = parser<Flags>({ document: text, removals });
/** Places to be flagged, each passage named by its place as `found/passages` reads it: a machine flags too, and what it
 *  flags is told to whoever sees the document, so nothing of it may be words of its own but the reason. What is no place
 *  is refused. Where a removal is, is asked of the redactor, which judges its places itself. */
// canon:ca9j12 — An extent names its kind and carries a form a person can read
function flagsRead(input: unknown): Outcome<Flags, "arguments_malformed"> {
  const sent = flagsSent(input);
  if (!sent.ok) return sent;
  const read: C.Removal[] = [];
  for (const one of sent.value.removals) {
    const { place } = one;
    if (place.at !== "extent") {
      read.push(one);
      continue;
    }
    const at = readExtent(place.extent);
    if (!at.ok) return refuse("arguments_malformed");
    read.push({ ...one, place: { ...place, extent: at.extent as unknown as JsonValue } });
  }
  return removals(read) ? accept({ ...sent.value, removals: read }) : refuse("arguments_malformed");
}

/** Each op's parser; the door uses it for a request, and `start.ts` for a call by another package. */
export const PARSE = {
  limitedDocuments: parser<ArgsOf<typeof C.limitedDocuments>>({
    document: orNull(text),
    mine: flag,
    after: orNull(text),
    limit: number,
  }),
  shareWithProjects: parser<ArgsOf<typeof C.shareWithProjects>>({ documents, projects, reason: text }),
  openToTeam: parser<ArgsOf<typeof C.openToTeam>>({ documents, reason: text }),
  handOver: parser<ArgsOf<typeof C.handOver>>({ documents, to: text, reason: text }),
  limitToProjects: parser<ArgsOf<typeof C.limitToProjects>>({
    documents,
    projects,
    reason: text,
  }),
  flagForRedaction: flagsRead,
  redactionsOf: parser<ArgsOf<typeof C.redactionsOf>>({ document: text }),
  passOverCandidates: parser<ArgsOf<typeof C.passOverCandidates>>({
    document: text,
    candidates: list(number, 1, REMOVALS_MAX),
  }),
  redactDocument: parser<ArgsOf<typeof C.redactDocument>>({
    document: text,
    removals,
    copy: either(record({ made: word("here"), shownElsewhere }), record({ made: word("by_member"), upload: text })),
  }),
  approveRedaction: parser<ArgsOf<typeof C.approveRedaction>>({
    redaction: text,
    copyTo: word("team", "as_original"),
    reason: text,
  }),
  expungeDocument: parser<ArgsOf<typeof C.expungeDocument>>({ document: text, ground, reason: text }),
};

// ---- what was limited to named projects ----

export const limitedDocuments: typeof C.limitedDocuments = look("limited_documents", PARSE.limitedDocuments);
/** What more members have read can't be made unread, and nothing takes a project away again. */
export const shareWithProjects: typeof C.shareWithProjects = act(
  "share_with_projects",
  PARSE.shareWithProjects,
  { rung: "reasoned", neverUndone: true },
  "item_by_item",
  false,
);
/** What the team has read can't be made unread, though the document may be limited again. */
export const openToTeam: typeof C.openToTeam = act(
  "open_to_team",
  PARSE.openToTeam,
  { rung: "reasoned", neverUndone: true },
  "item_by_item",
  false,
);
export const handOver: typeof C.handOver = act("hand_over_material", PARSE.handOver, REASONED, "item_by_item");
export const limitToProjects: typeof C.limitToProjects = act(
  "limit_to_projects",
  PARSE.limitToProjects,
  REASONED,
  "all_or_nothing",
);

// ---- redaction ----

const said = shapes.text;
const whole = (what: string) => shapes.whole(what, { least: 0, most: Number.MAX_SAFE_INTEGER });
const inFile = (at: string, what: string, more: Parameters<typeof shapes.record>[1]) =>
  shapes.record(what, { at: shapes.word("What kind of place this is.", [at]), ...more });
const extentOf = shapes.json("The extent of the passage, exactly as reading the document gave it.");
// canon:jxjkb9 — A machine may flag candidates for redaction; carrying it out and approving it are a member's acts
export const flagForRedaction: typeof C.flagForRedaction = must(
  declareOp<
    ArgsOf<typeof C.flagForRedaction>,
    "one",
    { readonly flagged: number },
    "arguments_malformed",
    ProposeNature
  >({
    ...base,
    applies: "one",
    name: "flag_for_redaction",
    classes: ["interface", "assistant"],
    nature: "propose",
    parse: PARSE.flagForRedaction,
    model: {
      purpose:
        "Marks places in a document that may need to be covered before a copy of it leaves the team, for a member " +
        "to look at. Nothing is covered or removed by it.",
      args: shapes.record("What to mark.", {
        document: said("The document's id."),
        removals: shapes.list(
          "The places.",
          shapes.record("One place.", {
            place: shapes.either("Where it is.", [
              inFile("extent", "A whole passage.", { extent: extentOf }),
              inFile("extent", "A part of one passage.", {
                extent: extentOf,
                chars: shapes.list(
                  "The first character, counted from 0, and the one after the last.",
                  whole("A place."),
                  {
                    least: 2,
                    most: 2,
                  },
                ),
              }),
              inFile("area", "A rectangle on a page or a picture.", {
                page: whole("The page, counted from 0."),
                box: shapes.list(
                  "Left, top, right and bottom from the top left, in a picture's pixels or in points, 72 to the inch.",
                  shapes.number("One side."),
                  { least: 4, most: 4 },
                ),
              }),
              inFile("page", "A whole page.", { page: whole("The page, counted from 0.") }),
              inFile("metadata", "One of the file's own hidden fields.", { field: said("The field's name.") }),
            ]),
            class: shapes.word("What kind of thing stands there.", REMOVAL_CLASSES),
            reason: said("Why it may need to be covered. It never repeats what stands there."),
          }),
          { least: 1, most: REMOVALS_MAX },
        ),
      }),
    },
  }),
  "the op flag_for_redaction",
) as unknown as typeof C.flagForRedaction;
export const redactionsOf: typeof C.redactionsOf = look("redactions_of", PARSE.redactionsOf);
export const passOverCandidates: typeof C.passOverCandidates = act("pass_over_candidates", PARSE.passOverCandidates, {
  rung: "reversible",
  neverUndone: false,
});
export const redactDocument: typeof C.redactDocument = act("redact_document", PARSE.redactDocument, REASONED);
export const approveRedaction: typeof C.approveRedaction = act(
  "approve_redaction",
  PARSE.approveRedaction,
  { rung: "reasoned", neverUndone: true },
  "one",
  false,
);

// ---- expunging ----

export const expungeDocument: typeof C.expungeDocument = act(
  "expunge_document",
  PARSE.expungeDocument,
  { rung: "terminal", neverUndone: true },
  "one",
  true,
);
