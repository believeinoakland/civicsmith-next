// What the package declares: itself, its two id kinds, and its ops with the parsers their arguments enter by.
import { declareIdKind, type IdKind, type JsonValue, type Outcome } from "@civicsmith/kernel-grammar";
import {
  type ArgumentShape,
  type AuthoredNature,
  type CallerClass,
  declareOp,
  type LookNature,
  type ModelUse,
  type Op,
  type ProposeNature,
  type RecordShape,
  type Rung,
  shapes,
} from "@civicsmith/kernel-ops";
import {
  type CorpusScope,
  type PackageDeclaration,
  type PackageName,
  parsePackageName,
} from "@civicsmith/kernel-store";
import {
  openProposalsShape,
  type Proposed,
  parseAcceptance,
  parseOpenProposalsAsked,
  parseProposed,
  parseSettingAside,
  proposedShape,
} from "@civicsmith/kernel-work";
import { OPERATIONS_PAGE_MAX, REASON_MAX } from "@civicsmith/slice-standing-acts";
import type * as C from "../contract.ts";
import { TABLES } from "./tables.ts";
import {
  type Check,
  either,
  listOf,
  must,
  number,
  oneOf,
  orNull,
  parser,
  record,
  refuse,
  text,
  word,
} from "./values.ts";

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

/** An act of a member's own session. One that destroys something for good asks for the password. */
const act = <A, T extends JsonValue, K extends string>(
  name: string,
  parse: Parser<A>,
  rung: Rung,
  destroys = false,
): Op<A, T, K, AuthoredNature> =>
  must(
    declareOp<A, "one", T, K, AuthoredNature>({
      ...base,
      name,
      classes: ["interface"],
      nature: "authored",
      weight: { rung, neverUndone: destroys, effectOutside: false },
      asksPassword: destroys ? true : undefined,
      parse: parse as unknown as (input: unknown) => Outcome<A, K>,
    }),
    `the op ${name}`,
  );
/** An act that holds a proposal apart, a member's or the assistant's. */
const propose = <A, T extends JsonValue, K extends string>(
  name: string,
  parse: Parser<A>,
  model: ModelUse,
): Op<A, T, K, ProposeNature> => {
  const classes: readonly CallerClass[] = ["interface", "assistant"];
  const parses = parse as unknown as (input: unknown) => Outcome<A, K>;
  const spec = { ...base, name, classes, nature: "propose", parse: parses, model } as const;
  return must(declareOp<A, "one", T, K, ProposeNature>(spec), `the op ${name}`);
};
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
const CADENCES = ["daily", "weekly", "monthly"] as const;
const PAGES = ["as_served", "as_seen"] as const;
const ACCESSES = ["open", "account", "fee"] as const;
const SAVES = ["ask", "declined", "team_setting"] as const;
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
  every: word(CADENCES),
  page: word(PAGES),
  access: word(ACCESSES),
  archiveSave: word(SAVES),
});

/** A follow as it is proposed, and as it is taken up in a member's words. */
const isProposal: Check = record({ subject, settings, project: orNull(text), until: orNull(text), why: text });
const proposedParser: Parser<Proposed<C.FollowProposal>> = (input) => {
  const sent = parseProposed<C.FollowProposal>(input);
  return !sent.ok || isProposal(sent.value.proposal) ? sent : refuse("arguments_malformed");
};
const acceptanceParser: Parser<ArgsOf<typeof C.acceptFollow>> = (input) => {
  const sent = parseAcceptance<C.FollowProposal>(input);
  if (!sent.ok) return sent;
  const { taken } = sent.value;
  return taken.uptake === "as_proposed" || isProposal(taken.content) ? sent : refuse("arguments_malformed");
};
const ground: Check = either(
  record({ ground: word(["unlawful_to_hold", "confidential"]) }),
  record({ ground: word(["court_order"]), order: text }),
  record({ ground: word(["lawful_demand"]), demandKind: text, demand: text }),
);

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
  expungeFollowWords: parser<ArgsOf<typeof C.expungeFollowWords>>({
    item: either(record({ follow: text }), record({ proposal: text })),
    ground,
  }),
  policyWatches: parser<ArgsOf<typeof C.policyWatches>>({
    which: word(WHICH),
    policy: orNull(text),
    after: orNull(text),
    limit: number,
  }),
  policyVersions: parser<ArgsOf<typeof C.policyVersions>>({ policy: text, after: orNull(text), limit: number }),
  askForFollow: parser<ArgsOf<typeof C.askForFollow>>({ want: text, project: orNull(text) }),
  proposeFollow: proposedParser,
  openFollowProposals: parseOpenProposalsAsked,
  acceptFollow: acceptanceParser,
  declineFollow: parseSettingAside,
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
export const expungeFollowWords: typeof C.expungeFollowWords = act(
  "expunge_follow_words",
  PARSE.expungeFollowWords,
  "terminal",
  true,
);

export const policyWatches: typeof C.policyWatches = look("policy_watches", PARSE.policyWatches, {
  purpose:
    "Lists the standing watches of the policies the team holds from public addresses, each with whether it is being read, or why not; of one policy that has none, it says why.",
  args: shapes.record("Which watches.", {
    which: shapes.word(
      "All of them; those being read; those whose turn has come though they are not read; those not being read; or those whose last whole reading found a change.",
      WHICH,
    ),
    policy: shapes.orNull(said("The policy's id, or null for any.")),
    ...paged,
  }),
});
export const policyVersions: typeof C.policyVersions = look("policy_versions", PARSE.policyVersions, {
  purpose:
    "Lists each version of a policy's published copy that differed from the one served before it, newest first. `removed` names a document from which something that bore on whether a change is held was removed, and the day: say so, and that the answer is what is left.",
  args: shapes.record("Whose versions.", { policy: said("The policy's id."), ...paged }),
});

// ---- proposals ----

const thing = (description: string, of: string, fields: Readonly<Record<string, ArgumentShape>>): RecordShape =>
  shapes.record(description, { of: shapes.word("The kind of thing.", [of]), ...fields });
const subjectShape: ArgumentShape = shapes.either("What to follow, exactly one of these.", [
  thing("A public body: its meetings, votes, matters and seats.", "body", {
    body: said("The body's id."),
    period: shapes.record("The days of its records to read, both included.", {
      from: said("The first day, YYYY-MM-DD."),
      until: shapes.orNull(said("The last day, YYYY-MM-DD, or null for a period that goes on.")),
    }),
  }),
  thing("A public register at one address, read as a whole.", "register", {
    address: said("Its public address."),
    about: shapes.orNull(
      shapes.either("What the register is about.", [
        thing("A proceeding whose register it is.", "proceeding", { id: said("The proceeding's id.") }),
        thing("A standard whose issuer publishes it there.", "standard", { id: said("The standard's id.") }),
        thing("Anything else the registry holds.", "entity", { id: said("Its id.") }),
      ]),
    ),
  }),
  thing("A register's own answer for one identifier. Never a query by a name.", "register_query", {
    address: said("The address at which the register gives that answer, with the identifier in it."),
    identifier: said("The identifier, as the register writes it."),
    is: shapes.word("What kind of number it is.", IDENTIFIERS),
    entity: shapes.orNull(said("The id of whom or what it belongs to, or null.")),
  }),
  thing("A data portal's dataset.", "dataset", {
    address: said("The address of its rows."),
    key: said("The field that tells one row from another."),
  }),
  thing("A policy portal.", "policy_portal", {
    listings: shapes.list("The addresses of the pages that list its policies.", said("An address."), { least: 1 }),
    under: shapes.list("The address prefixes its policies lie under.", said("A prefix."), { least: 1 }),
  }),
]);
const proposalShape = shapes.record("The follow proposed.", {
  subject: subjectShape,
  settings: shapes.record("How it is read.", {
    every: shapes.word("How often.", CADENCES),
    page: shapes.word("A page as the source serves it, or as a visitor's browser shows it.", PAGES),
    access: shapes.word("Who may read the address: anyone, or only whoever has an account there or pays.", ACCESSES),
    archiveSave: shapes.word("Whether a public archive is asked to save each version too.", SAVES),
  }),
  project: shapes.orNull(said("The id of the project it is for, or null for the team at large.")),
  until: shapes.orNull(said("The last day it is read, YYYY-MM-DD, or null for none.")),
  why: said(`Why it is worth following, in at most ${REASON_MAX} characters.`),
});

export const askForFollow: typeof C.askForFollow = act("ask_for_follow", PARSE.askForFollow, "reversible");
export const proposeFollow: typeof C.proposeFollow = propose("propose_follow", PARSE.proposeFollow, {
  purpose:
    "Proposes that the team follow a public body, a register, a register's answer for one identifier, a dataset or a policy portal. Nothing is fetched, and nothing is followed until a member takes it up.",
  args: proposedShape(proposalShape),
});
export const openFollowProposals: typeof C.openFollowProposals = look(
  "open_follow_proposals",
  PARSE.openFollowProposals,
  { purpose: "Lists the follows proposed and not yet taken up or set aside, newest first.", args: openProposalsShape },
);
export const acceptFollow: typeof C.acceptFollow = act("accept_follow", PARSE.acceptFollow, "reversible");
export const declineFollow: typeof C.declineFollow = act("decline_follow", PARSE.declineFollow, "reasoned");
