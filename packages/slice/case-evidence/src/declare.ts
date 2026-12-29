// What the package declares: itself, and its ops with the parsers their arguments enter by.
import type { JsonValue, Outcome } from "@civicsmith/kernel-grammar";
import { type AuthoredNature, declareOp, type LookNature, type Op, type Rung } from "@civicsmith/kernel-ops";
import { type PackageDeclaration, type ProjectScope, parsePackageName } from "@civicsmith/kernel-store";
import type * as C from "../contract.ts";
import { TABLES } from "./tables.ts";
import { either, fields, flag, isObject, listOf, must, number, oneOf, orNull, parser, text } from "./values.ts";

/** A package's declared name, from its words after `@civicsmith/`. */
export const nameOf = (words: string) => must(parsePackageName(`@civicsmith/${words}`), words);
export const PACKAGE_NAME = nameOf("slice-case-evidence");
/** What every write names as its producer. */
export const PRODUCED_BY = { component: PACKAGE_NAME, version: "0.1.0" } as const;

export const CASE_EVIDENCE_PACKAGE: PackageDeclaration<ProjectScope> = Object.freeze({
  name: PACKAGE_NAME,
  scope: "project",
  tables: TABLES,
  idKinds: Object.freeze([]),
  dependsOn: Object.freeze(
    [
      "kernel-notice",
      "kernel-ops",
      "kernel-scheduler",
      "kernel-store",
      "intake-attestations",
      "intake-review",
      "intake-text",
      "intake-withholding",
      "slice-content",
    ].map(nameOf),
  ),
}) as PackageDeclaration<ProjectScope>;

type ArgsOf<O> = O extends Op<infer A, infer _T, infer _C, infer _N> ? A : never;
type Parser<A> = (input: unknown) => Outcome<A, "arguments_malformed">;
const base = { owner: PACKAGE_NAME, applies: "one", target: null, dryRun: false } as const;

/** An act of a member's own session. `effectOutside` is an effect that leaves the team; `asksPassword` is stated of one
 *  that can never be undone. */
export const act = <A, T extends JsonValue, K extends string>(
  name: string,
  parse: Parser<A>,
  rung: Rung,
  more: { readonly effectOutside?: boolean; readonly forGood?: { readonly asksPassword: boolean } } = {},
): Op<A, T, K, AuthoredNature> =>
  must(
    declareOp<A, "one", T, K, AuthoredNature>({
      ...base,
      name,
      classes: ["interface"],
      nature: "authored",
      weight: { rung, neverUndone: more.forGood !== undefined, effectOutside: more.effectOutside ?? false },
      asksPassword: more.forGood?.asksPassword,
      parse: parse as unknown as (input: unknown) => Outcome<A, K>,
    }),
    `the op ${name}`,
  );
export const look = <A, T extends JsonValue, K extends string>(
  name: string,
  parse: Parser<A>,
): Op<A, T, K, LookNature> =>
  must(
    declareOp<A, "one", T, K, LookNature>({
      ...base,
      name,
      classes: ["interface"],
      nature: "look",
      parse: parse as unknown as (input: unknown) => Outcome<A, K>,
    }),
    `the op ${name}`,
  );

const named = { project: text, draft: text } as const;
/** The most of what a member says of one document in one act; more is no look a person made. */
const SAID_MAX = 5_000;
const placed = fields({ what: oneOf("home_address", "phone_number", "listed_person", "person_fact"), place: isObject });

const word = (value: unknown): boolean => typeof value === "string" && value.trim() !== "" && value.length <= WORD_CHARS;
/** The most characters of one name or word that a member gives of a list. */
const WORD_CHARS = 200;
const lists = either(
  fields({ is: oneOf("none") }),
  fields({
    is: oneOf("covered"),
    tables: listOf(
      fields({
        key: text,
        columns: orNull(listOf(fields({ key: text, is: oneOf("stays", "material", "everywhere") }), SAID_MAX)),
      }),
      SAID_MAX,
    ),
    names: listOf(word, LISTED_WORDS_MAX),
    visible: listOf(word, LISTED_WORDS_MAX),
    material: listOf(text, SAID_MAX),
  }),
);

const contribution = either(
  oneOf("publishing", "everything_else"),
  fields({ observation: text }),
  fields({ attested: text }),
);
/** A contribution as its own member names it. */
const mine = either(fields({ ask: text }), fields({ ...named, for: contribution }));
/** One of the four grounds, with what it names; whether that is blank, the act judges. */
const ground = either(
  fields({ ground: oneOf("unlawful_to_hold", "confidential") }),
  fields({ ground: oneOf("court_order"), order: text }),
  fields({ ground: oneOf("lawful_demand"), demandKind: text, demand: text }),
);
/** The most places one act of removal names. */
const PLACES_MAX = 200;
const place = either(
  fields({ at: oneOf("credit"), draft: text, for: contribution }),
  fields({ at: oneOf("how_they_know"), draft: text, material: text }),
);
const isSome = (value: unknown) => Array.isArray(value) && value.length > 0;

/** Each op's parser; the door uses it for a request, and `start.ts` for a call by another package. */
export const PARSE = {
  credits: parser<ArgsOf<typeof C.credits>>({ ...named, after: orNull(text), limit: number }),
  askForCredits: parser<ArgsOf<typeof C.askForCredits>>(named),
  creditAsked: parser<ArgsOf<typeof C.creditAsked>>({ ask: text }),
  chooseCredit: parser<ArgsOf<typeof C.chooseCredit>>({
    on: mine,
    credit: fields({ level: oneOf("team", "project", "cover", "name") }),
    reason: text,
  }),
  expungeFromEvidence: parser<ArgsOf<typeof C.expungeFromEvidence>>({
    project: text,
    places: (value) => isSome(value) && listOf(place, PLACES_MAX)(value),
    ground,
    reason: text,
  }),
  expungeMyCredit: parser<ArgsOf<typeof C.expungeMyCredit>>({ on: mine, ground, reason: text }),
  readyEvidence: parser<ArgsOf<typeof C.readyEvidence>>({ ...named, after: orNull(text) }),
  leaveOutOfCase: parser<ArgsOf<typeof C.leaveOutOfCase>>({
    ...named,
    document: text,
    what: oneOf("timestamp", "archived_copy", "signed_accounts"),
    leftOut: flag,
  }),
  sayHowTheyKnow: parser<ArgsOf<typeof C.sayHowTheyKnow>>({
    ...named,
    material: text,
    knows: either(fields({ words: text }), fields({ notSafeToSay: (value) => value === true })),
  }),
  homeDetails: parser<ArgsOf<typeof C.homeDetails>>({ ...named, document: text }),
  checkHomeDetails: parser<ArgsOf<typeof C.checkHomeDetails>>({
    ...named,
    document: text,
    shown: text,
    notPersonal: listOf(text, SAID_MAX),
    marked: listOf(placed, SAID_MAX),
    lists,
  }),
};

export const readyEvidence: typeof C.readyEvidence = act("ready_evidence", PARSE.readyEvidence, "reversible", {
  effectOutside: true,
});
export const leaveOutOfCase: typeof C.leaveOutOfCase = act("leave_out_of_case", PARSE.leaveOutOfCase, "reversible");
export const sayHowTheyKnow: typeof C.sayHowTheyKnow = act("say_how_they_know", PARSE.sayHowTheyKnow, "reversible");
export const homeDetails: typeof C.homeDetails = look("home_details", PARSE.homeDetails);
export const checkHomeDetails: typeof C.checkHomeDetails = act(
  "check_home_details",
  PARSE.checkHomeDetails,
  "reversible",
);

export const credits: typeof C.credits = look("credits", PARSE.credits);
export const askForCredits: typeof C.askForCredits = act("ask_for_credits", PARSE.askForCredits, "reversible");
export const creditAsked: typeof C.creditAsked = look("credit_asked", PARSE.creditAsked);
export const chooseCredit: typeof C.chooseCredit = act("choose_credit", PARSE.chooseCredit, "reasoned");
export const expungeFromEvidence: typeof C.expungeFromEvidence = act(
  "expunge_from_evidence",
  PARSE.expungeFromEvidence,
  "terminal",
  { forGood: { asksPassword: true } },
);
export const expungeMyCredit: typeof C.expungeMyCredit = act("expunge_my_credit", PARSE.expungeMyCredit, "terminal", {
  forGood: { asksPassword: true },
});
