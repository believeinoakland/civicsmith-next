// What the package declares: itself and its bounds, and its ops with the parsers their arguments enter by.
import type { JsonValue, Outcome } from "@civicsmith/kernel-grammar";
import {
  type AuthoredNature,
  declareOp,
  type LookNature,
  type ModelUse,
  type Op,
  shapes,
} from "@civicsmith/kernel-ops";
import {
  type CorpusScope,
  type PackageDeclaration,
  type PackageName,
  parsePackageName,
} from "@civicsmith/kernel-store";
import type * as C from "../contract.ts";
import { TABLES } from "./tables.ts";
import { must, number, oneOf, orNull, parser, text } from "./values.ts";

const nameOf = (words: string): PackageName => {
  const parsed = parsePackageName(`@civicsmith/${words}`);
  if (!parsed.ok) throw new Error(`${words} is no package's name`);
  return parsed.value;
};
export const PACKAGE_NAME: PackageName = nameOf("slice-follow-readings");
/** What every write names as its producer. */
export const PRODUCED_BY = { component: PACKAGE_NAME, version: "0.1.0" } as const;

export const FOLLOW_READINGS_PACKAGE: PackageDeclaration<CorpusScope> = Object.freeze({
  name: PACKAGE_NAME,
  scope: "corpus",
  tables: TABLES,
  idKinds: Object.freeze([]),
  dependsOn: Object.freeze(
    [
      "intake-acquisition",
      "intake-capture",
      "intake-fetch",
      "intake-file-safety",
      "intake-gathering",
      "intake-interpretation",
      "intake-review",
      "intake-text",
      "intake-withholding",
      "kernel-authority",
      "kernel-grammar",
      "kernel-notice",
      "kernel-ops",
      "kernel-provenance",
      "kernel-record",
      "kernel-scheduler",
      "kernel-store",
      "slice-looks",
      "slice-operations",
      "slice-standing-acts",
      "substrate-entities",
      "substrate-norms",
      "substrate-organisations",
      "substrate-time",
    ].map(nameOf),
  ),
}) as PackageDeclaration<CorpusScope>;

export const FOLLOW_LIMITS = Object.freeze({
  identifierChars: 100,
  keyChars: 200,
  listings: 10,
  prefixes: 20,
} as const);

// ---- the ops ----

type ArgsOf<O> = O extends Op<infer A, infer _T, infer _C, infer _N> ? A : never;
type Parser<A> = (input: unknown) => Outcome<A, "arguments_malformed">;
const base = { owner: PACKAGE_NAME, applies: "one", target: null, dryRun: false } as const;

/** An act of a member's own session by which something was observed of a source. */
const observes = <A, T extends JsonValue, K extends string>(
  name: string,
  parse: Parser<A>,
  effectOutside: boolean,
): Op<A, T, K, AuthoredNature> =>
  must(
    declareOp<A, "one", T, K, AuthoredNature>({
      ...base,
      name,
      classes: ["interface"],
      nature: "authored",
      weight: { rung: null, ground: "observation", neverUndone: false, effectOutside },
      parse: parse as unknown as (input: unknown) => Outcome<A, K>,
    }),
    `the op ${name}`,
  );
/** A read, which the assistant may make too. */
const look = <A, T extends JsonValue, K extends string>(
  name: string,
  parse: Parser<A>,
  model: ModelUse,
): Op<A, T, K, LookNature> =>
  must(
    declareOp<A, "one", T, K, LookNature>({
      ...base,
      name,
      classes: ["interface", "assistant"],
      nature: "look",
      parse: parse as unknown as (input: unknown) => Outcome<A, K>,
      model,
    }),
    `the op ${name}`,
  );

/** Each op's parser; the door uses it for a request, and `start.ts` for a call by another package. */
export const PARSE = {
  followReadings: parser<ArgsOf<typeof C.followReadings>>({ followed: text, after: orNull(text), limit: number }),
  followLooks: parser<ArgsOf<typeof C.followLooks>>({
    followed: text,
    reading: orNull(text),
    after: orNull(text),
    limit: number,
  }),
  readFollowNow: parser<ArgsOf<typeof C.readFollowNow>>({ followed: text }),
  giveReading: parser<ArgsOf<typeof C.giveReading>>({ followed: text, document: text, taken: orNull(text) }),
  compareVersions: parser<ArgsOf<typeof C.compareVersions>>({
    follow: text,
    before: text,
    after: text,
    position: orNull(text),
    limit: number,
  }),
  rowsLeftOut: parser<ArgsOf<typeof C.rowsLeftOut>>({ follow: text, after: orNull(text), limit: number }),
  portalEntries: parser<ArgsOf<typeof C.portalEntries>>({
    follow: text,
    which: oneOf("listed", "not_held", "gone"),
    after: orNull(text),
    limit: number,
  }),
};

const said = shapes.text;
const FOLLOWED = said("The id of a follow, or of a policy's standing watch.");
const PAGE = {
  after: shapes.orNull(said("The position the page before answered as `next`, or null for the first page.")),
  limit: shapes.whole("How many to answer at most.", { least: 1, most: 100 }),
};
export const followReadings: typeof C.followReadings = look("follow_readings", PARSE.followReadings, {
  purpose:
    "Lists each time the sources of something followed were read, newest first: when, what was asked, how much was new, and what its rows show against the reading before.",
  args: shapes.record("Whose readings.", { followed: FOLLOWED, ...PAGE }),
});
export const followLooks: typeof C.followLooks = look("follow_looks", PARSE.followLooks, {
  purpose:
    "Lists each look at an address made for something followed, newest first: when, what it found, the version served before it and the one it met. A change found is never said to mean anything.",
  args: shapes.record("Which looks.", {
    followed: FOLLOWED,
    reading: shapes.orNull(said("The id of one reading, as follow_readings answers it, or null for every reading.")),
    ...PAGE,
  }),
});
const FOLLOW = said("The id of a follow.");
export const compareVersions: typeof C.compareVersions = look("compare_followed_versions", PARSE.compareVersions, {
  purpose:
    "Shows, row by row, what differs between two versions that a followed register, dataset or listing page was served, with counts over all of them. It says what each version reads, and nothing of what that means. Where membersOnly is given, the rows are left out, since only members may read them.",
  args: shapes.record("Which two versions, the earlier first.", {
    follow: FOLLOW,
    before: said("The id of the document of the earlier version, as follow_looks answers it."),
    after: said("The id of the document of the later version, as follow_looks answers it."),
    position: PAGE.after,
    limit: PAGE.limit,
  }),
});
export const rowsLeftOut: typeof C.rowsLeftOut = look("rows_left_out", PARSE.rowsLeftOut, {
  purpose:
    "Lists the rows of a followed body, or of a proceeding's register, that the last whole reading could not write as an event or a seat, each with why, such as an identifier that nobody in the registry holds. Where membersOnly is given, keys and identifiers are left out, since only members may read them.",
  args: shapes.record("Of which follow.", { follow: FOLLOW, ...PAGE }),
});
export const portalEntries: typeof C.portalEntries = look("portal_entries", PARSE.portalEntries, {
  purpose:
    "Lists the policies that a followed portal links to, the latest listed first, each with the words of its link, since when it has been listed, and the copy held of it. Where membersOnly is given, the words of links are left out, since only members may read them.",
  args: shapes.record("Which entries of which portal.", {
    follow: FOLLOW,
    which: shapes.word("All listed now, those listed now of which no copy is held, or those listed no longer.", [
      "listed",
      "not_held",
      "gone",
    ]),
    ...PAGE,
  }),
});
export const readFollowNow: typeof C.readFollowNow = observes("read_follow_now", PARSE.readFollowNow, true);
export const giveReading: typeof C.giveReading = observes("give_reading", PARSE.giveReading, false);
