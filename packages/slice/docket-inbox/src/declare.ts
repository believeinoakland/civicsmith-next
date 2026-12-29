// What the package declares: itself, the values its contract states, and its ops with the parsers their arguments enter
// by.
import type { JsonValue, Outcome } from "@civicsmith/kernel-grammar";
import {
  type AuthoredNature,
  type CallerClass,
  declareOp,
  type LookNature,
  type ModelUse,
  type OffendingItems,
  type Op,
  type ProposeNature,
  type Rung,
  shapes,
} from "@civicsmith/kernel-ops";
import { type MeaningScope, type PackageDeclaration, parsePackageName } from "@civicsmith/kernel-store";
import {
  declareWorkKind,
  openProposalsShape,
  parseAcceptance,
  parseOpenProposalsAsked,
  parseProposed,
  parseSettingAside,
  proposedShape,
} from "@civicsmith/kernel-work";
import type * as C from "../contract.ts";
import { cameNamed, fileStated, filingStated, groundStated, SUGGESTED, suggestion } from "./stated.ts";
import { TABLES } from "./tables.ts";
import {
  accept,
  bytes,
  either,
  must,
  number,
  oneOf,
  orNull,
  parser,
  record,
  refuse,
  said,
  some,
  text,
} from "./values.ts";

const nameOf = (words: string) => must(parsePackageName(`@civicsmith/${words}`), words);
export const PACKAGE_NAME = nameOf("slice-docket-inbox");
/** What every write names as its producer. */
export const PRODUCED_BY = { component: PACKAGE_NAME, version: "0.1.0" } as const;

export const DOCKET_INBOX_PACKAGE: PackageDeclaration<MeaningScope> = Object.freeze({
  name: PACKAGE_NAME,
  scope: "meaning",
  tables: TABLES,
  idKinds: Object.freeze([]),
  dependsOn: Object.freeze(
    [
      "kernel-store",
      "kernel-ops",
      "kernel-passages",
      "kernel-record",
      "kernel-notice",
      "kernel-scheduler",
      "kernel-work",
      "intake-capture",
      "intake-inbox",
      "intake-withholding",
      "slice-docket",
      "slice-public-docket",
      "slice-publication",
    ].map(nameOf),
  ),
}) as PackageDeclaration<MeaningScope>;

export const SUBMISSION_BOUNDS: typeof C.SUBMISSION_BOUNDS = Object.freeze({ perSender: 5, inAll: 60, minutes: 60 });
export const SUBMISSION_BYTES_MAX: typeof C.SUBMISSION_BYTES_MAX = 8_388_608;

// ---- the ops ----

export type ArgsOf<O> = O extends Op<infer A, infer _T, infer _C, infer _N> ? A : never;
/** What an op's handler answers. */
export type Result<O> = O extends Op<infer _A, infer T, infer K, infer _N> ? Outcome<T, K, OffendingItems> : never;
type Told<O> = O extends Op<infer _A, infer T, infer _C, infer _N> ? T : never;
type Refusing = typeof C.suggestResponse extends Op<infer _A, infer _T, infer K, infer _N> ? K : never;
type Parser<A> = (input: unknown) => Outcome<A, "arguments_malformed">;
const base = { owner: PACKAGE_NAME, applies: "one", target: null, dryRun: false } as const;

const MEMBER: readonly CallerClass[] = ["interface"];
const ANYONE: readonly CallerClass[] = ["interface", "stranger"];

type ActMore = {
  readonly classes?: readonly CallerClass[];
  /** An act that nothing can ever undo says whether it asks for the password. */
  readonly irreversible?: { readonly asksPassword: boolean } | null;
};
const act = <A, T extends JsonValue, K extends string>(
  name: string,
  parse: Parser<A>,
  rung: Rung,
  { classes = MEMBER, irreversible = null }: ActMore = {},
): Op<A, T, K, AuthoredNature> =>
  must(
    declareOp<A, "one", T, K, AuthoredNature>({
      ...base,
      name,
      classes,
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
  admits = MEMBER,
): Op<A, T, K, LookNature> => {
  const classes: readonly CallerClass[] = model === null ? admits : [...admits, "assistant"];
  const parses = parse as unknown as (input: unknown) => Outcome<A, K>;
  const spec = { ...base, name, classes, nature: "look", parse: parses, model: model ?? undefined } as const;
  return must(declareOp<A, "one", T, K, LookNature>(spec), `the op ${name}`);
};

/** A parser over one of work's, which reads the envelope; what it carries is read here. */
const carrying =
  <A>(parse: (input: unknown) => Outcome<A, "arguments_malformed">, carried: (args: A) => boolean): Parser<A> =>
  (input) => {
    const args = parse(input);
    return !args.ok || carried(args.value) ? args : refuse("arguments_malformed");
  };
type TakingUp = ArgsOf<typeof C.takeUpResponse>;
/** Taking up is work's envelope with two fields beside it. */
const takingUp: Parser<TakingUp> = (input) => {
  const { states, came, ...envelope } = (typeof input === "object" && input !== null ? input : {}) as {
    readonly [field: string]: unknown;
  };
  if (!filingStated(states) || !cameNamed(came)) return refuse("arguments_malformed");
  const taken = carrying(
    parseAcceptance<C.ResponseSuggestion>,
    (args) => args.taken.uptake === "as_proposed" || suggestion(args.taken.content),
  )(envelope);
  return taken.ok ? accept({ ...taken.value, states, came } as TakingUp) : taken;
};

const page = { case: text, after: orNull(text), limit: number };
const handed = either(record({ file: bytes, name: orNull(text), mediaType: orNull(text) }), record({ text }));
/** Each op's parser; the door uses it for a request, and `start.ts` for a call by another package. */
export const PARSE = {
  subjectsOf: parser<ArgsOf<typeof C.subjectsOf>>({ case: text, edition: number }),
  standingOf: parser<ArgsOf<typeof C.standingOf>>(page),
  docketDoor: parser<ArgsOf<typeof C.docketDoor>>({ case: text }),
  sendToDocket: parser<ArgsOf<typeof C.sendToDocket>>({
    case: text,
    edition: number,
    as: oneOf(["subject", "holder", "other"] satisfies C.SenderClaims[]),
    name: text,
    handed,
    contact: orNull(text),
  }),
  sentToCase: parser<ArgsOf<typeof C.sentToCase>>(page),
  fileSubmission: parser<ArgsOf<typeof C.fileSubmission>>({ item: text, stated: fileStated, states: filingStated }),
  setClaimAside: parser<ArgsOf<typeof C.setClaimAside>>({
    item: text,
    because: oneOf(["not_from_them", "no_response", "file_stayed", "sent_before"] satisfies C.ClaimSetAsideFor[]),
    reason: text,
  }),
  claimsSetAside: parser<ArgsOf<typeof C.claimsSetAside>>(page),
  askForResponses: parser<ArgsOf<typeof C.askForResponses>>({ case: text }),
  suggestResponse: carrying(parseProposed<C.ResponseSuggestion>, ({ proposal }) => suggestion(proposal)),
  openSuggestedResponses: parseOpenProposalsAsked,
  takeUpResponse: takingUp,
  setResponseAside: parseSettingAside,
  expungeFromDocketInbox: parser<ArgsOf<typeof C.expungeFromDocketInbox>>({
    places: some(
      either(record({ at: oneOf(["suggestion"]), suggestion: text }), record({ at: oneOf(["claim"]), item: text })),
    ),
    ground: groundStated,
    reason: text,
  }),
};

export const subjectsOf: typeof C.subjectsOf = look("subjects_of", PARSE.subjectsOf, {
  purpose:
    "Answers whom an edition of a published case names that a response can be from as its subject, and what whoever gives a response is told first.",
  args: shapes.record("Which edition.", {
    case: said("The published case's id."),
    edition: shapes.whole("The edition's number.", { least: 1 }),
  }),
});
export const standingOf: typeof C.standingOf = look("standing_of", PARSE.standingOf, null);
export const docketDoor: typeof C.docketDoor = look("docket_door", PARSE.docketDoor, null, ANYONE);
export const sendToDocket: typeof C.sendToDocket = act("send_to_docket", PARSE.sendToDocket, "reversible", {
  classes: ANYONE,
});
export const sentToCase: typeof C.sentToCase = look("sent_to_case", PARSE.sentToCase, null);
export const fileSubmission: typeof C.fileSubmission = act("file_submission", PARSE.fileSubmission, "reasoned");
export const setClaimAside: typeof C.setClaimAside = act("set_claim_aside", PARSE.setClaimAside, "reasoned");
export const claimsSetAside: typeof C.claimsSetAside = look("claims_set_aside", PARSE.claimsSetAside, null);

export const askForResponses: typeof C.askForResponses = act("ask_for_responses", PARSE.askForResponses, "reversible");
export const suggestResponse: typeof C.suggestResponse = must(
  declareOp<ArgsOf<typeof C.suggestResponse>, "one", Told<typeof C.suggestResponse>, Refusing, ProposeNature>({
    ...base,
    name: "suggest_response",
    classes: ["interface", "assistant"],
    nature: "propose",
    parse: PARSE.suggestResponse as unknown as (input: unknown) => Outcome<ArgsOf<typeof C.suggestResponse>, Refusing>,
    model: {
      purpose:
        "Suggests that a document the record holds is a response, a statement or a reaction to an edition of a published case. It files nothing: a member decides.",
      args: proposedShape(SUGGESTED),
    },
  }),
  "the op suggest_response",
);
export const openSuggestedResponses: typeof C.openSuggestedResponses = look(
  "open_suggested_responses",
  PARSE.openSuggestedResponses,
  {
    purpose:
      "Lists the responses to published cases that were suggested and that no member has decided on, oldest first.",
    args: openProposalsShape,
  },
);
export const takeUpResponse: typeof C.takeUpResponse = act("take_up_response", PARSE.takeUpResponse, "reasoned");
export const setResponseAside: typeof C.setResponseAside = act(
  "set_response_aside",
  PARSE.setResponseAside,
  "terminal",
);
export const expungeFromDocketInbox: typeof C.expungeFromDocketInbox = act(
  "expunge_from_docket_inbox",
  PARSE.expungeFromDocketInbox,
  "terminal",
  { irreversible: { asksPassword: true } },
);

/** What is suggested is no legal or authored statement of a member's: they state the filing themselves. */
export const RESPONSE_WORK: typeof C.RESPONSE_WORK = must(
  declareWorkKind<{ readonly case: string }, C.ResponseSuggestion>("responses_to_a_case", suggestResponse, false),
  "the kind of work by which responses are looked for",
);
