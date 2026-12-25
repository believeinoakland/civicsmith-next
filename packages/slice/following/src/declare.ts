// What the package declares: itself, its two id kinds, and its ops with the parsers their arguments enter by.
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
import {
  type CorpusScope,
  type PackageDeclaration,
  type PackageName,
  parsePackageName,
} from "@civicsmith/kernel-store";
import { OPERATIONS_PAGE_MAX } from "@civicsmith/slice-standing-acts";
import type * as C from "../contract.ts";
import { TABLES } from "./tables.ts";
import { type Check, listOf, must, number, oneOf, orNull, parser, record, text, word } from "./values.ts";

const nameOf = (words: string): PackageName => must(parsePackageName(`@civicsmith/${words}`), words);
export const PACKAGE_NAME: PackageName = nameOf("slice-following");
/** What every write names as its producer. */
export const PRODUCED_BY = { component: PACKAGE_NAME, version: "0.1.0" } as const;

export const FOLLOW_ID: IdKind<"FOLLOW"> = must(declareIdKind("FOLLOW", "opaque", null, false), "a follow's id kind");
export const POLICY_WATCH_ID: IdKind<"PWATCH"> = must(
  declareIdKind("PWATCH", "opaque", null, false),
  "the id kind of a policy's watch",
);

export const FOLLOWING_PACKAGE: PackageDeclaration<CorpusScope> = Object.freeze({
  name: PACKAGE_NAME,
  scope: "corpus",
  tables: TABLES,
  idKinds: Object.freeze([FOLLOW_ID, POLICY_WATCH_ID]),
  dependsOn: Object.freeze(
    [
      "intake-capture",
      "intake-fetch",
      "intake-gathering",
      "intake-interpretation",
      "kernel-authority",
      "kernel-grammar",
      "kernel-notice",
      "kernel-ops",
      "kernel-record",
      "kernel-scheduler",
      "kernel-store",
      "kernel-work",
      "slice-follow-readings",
      "slice-looks",
      "slice-operations",
      "slice-standing-acts",
      "substrate-entities",
      "substrate-norms",
      "substrate-time",
    ].map(nameOf),
  ),
}) as PackageDeclaration<CorpusScope>;

type ArgsOf<O> = O extends Op<infer A, infer _T, infer _C, infer _N> ? A : never;
type Parser<A> = (input: unknown) => Outcome<A, "arguments_malformed">;
const base = { owner: PACKAGE_NAME, applies: "one", target: null, dryRun: false } as const;

/** An act of a member's own session. */
const act = <A, T extends JsonValue, K extends string>(
  name: string,
  parse: Parser<A>,
  rung: Rung,
): Op<A, T, K, AuthoredNature> =>
  must(
    declareOp<A, "one", T, K, AuthoredNature>({
      ...base,
      name,
      classes: ["interface"],
      nature: "authored",
      weight: { rung, neverUndone: false, effectOutside: false },
      parse: parse as unknown as (input: unknown) => Outcome<A, K>,
    }),
    `the op ${name}`,
  );
/** A read of a member's and of the assistant's. */
const look = <A, T extends JsonValue, K extends string>(
  name: string,
  parse: Parser<A>,
  model: ModelUse,
): Op<A, T, K, LookNature> => {
  const classes: readonly CallerClass[] = ["interface", "assistant"];
  const parses = parse as unknown as (input: unknown) => Outcome<A, K>;
  const spec = { ...base, name, classes, nature: "look", parse: parses, model } as const;
  return must(declareOp<A, "one", T, K, LookNature>(spec), `the op ${name}`);
};

// ---- what a subject and its settings are made of ----

const IDENTIFIERS = ["filer", "license", "docket", "registration", "other"] as const;
export const SUBJECTS = ["body", "register", "register_query", "dataset", "policy_portal"] as const;
const WHICH = ["all", "running", "due", "not_running", "changed"] as const;

const about: Check = oneOf({ proceeding: { id: text }, standard: { id: text }, entity: { id: text } });
export const subject: Check = oneOf({
  body: { body: text, period: record({ from: text, until: orNull(text) }) },
  register: { address: text, about: orNull(about) },
  register_query: { address: text, identifier: text, is: word(IDENTIFIERS), entity: orNull(text) },
  dataset: { address: text, key: text },
  policy_portal: { listings: listOf(text), under: listOf(text) },
});
export const settings: Check = record({
  every: word(["daily", "weekly", "monthly"]),
  page: word(["as_served", "as_seen"]),
  access: word(["open", "account", "fee"]),
  archiveSave: word(["ask", "declined", "team_setting"]),
});

/** Each op's parser; the door uses it for a request, and `start.ts` for a call by another package. */
export const PARSE = {
  followSubject: parser<ArgsOf<typeof C.followSubject>>({
    subject,
    settings,
    project: orNull(text),
    until: orNull(text),
  }),
  changeFollow: parser<ArgsOf<typeof C.changeFollow>>({ follow: text, version: text, subject, settings }),
  setFollowEnd: parser<ArgsOf<typeof C.setFollowEnd>>({ follow: text, until: orNull(text) }),
  stopFollow: parser<ArgsOf<typeof C.stopFollow>>({ follow: text, reason: orNull(text) }),
  takeOverFollow: parser<ArgsOf<typeof C.takeOverFollow>>({ followed: text }),
  follows: parser<ArgsOf<typeof C.follows>>({
    which: word(WHICH),
    of: orNull(word(SUBJECTS)),
    project: orNull(text),
    about: orNull(text),
    after: orNull(text),
    limit: number,
  }),
  followHistory: parser<ArgsOf<typeof C.followHistory>>({ followed: text, after: orNull(text), limit: number }),
};

const said = shapes.text;
/** The two fields by which any list is read a page at a time. */
const paged = {
  after: shapes.orNull(said("The position the page before answered as `next`, or null for the first page.")),
  limit: shapes.whole("How many to answer at most.", { least: 1, most: OPERATIONS_PAGE_MAX }),
};

export const followSubject: typeof C.followSubject = act("follow_subject", PARSE.followSubject, "reversible");
export const changeFollow: typeof C.changeFollow = act("change_follow", PARSE.changeFollow, "reversible");
export const setFollowEnd: typeof C.setFollowEnd = act("set_follow_end", PARSE.setFollowEnd, "reversible");
export const stopFollow: typeof C.stopFollow = act("stop_follow", PARSE.stopFollow, "reversible");
export const takeOverFollow: typeof C.takeOverFollow = act("take_over_follow", PARSE.takeOverFollow, "reversible");
export const follows: typeof C.follows = look("follows", PARSE.follows, {
  purpose:
    "Lists what the team's members follow: public bodies, registers, a register's answers for one identifier, datasets and policy portals. Each is told with whether it is being read, or why not.",
  args: shapes.record("Which follows.", {
    which: shapes.word(
      "All of them; those being read; those whose turn has come though they are not read; those not being read; or those whose last whole reading found a change.",
      WHICH,
    ),
    of: shapes.orNull(shapes.word("The kind of thing followed, or null for any.", SUBJECTS)),
    project: shapes.orNull(said("The id of the project they are followed for, or null for any.")),
    about: shapes.orNull(said("The id of the body, proceeding, standard or other thing they are about, or null.")),
    ...paged,
  }),
});
export const followHistory: typeof C.followHistory = look("follow_history", PARSE.followHistory, {
  purpose: "Lists what was done to one follow, or to the standing watch of one policy, newest first.",
  args: shapes.record("Whose history.", { followed: said("The follow's or the policy watch's id."), ...paged }),
});
