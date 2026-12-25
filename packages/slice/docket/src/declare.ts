// What the docket declares: itself, its ops with the parsers their arguments enter by from outside, and its kind of
// work. A parser checks only what each argument is; what it holds is judged by the act itself.
import type { ArgumentsMalformed } from "@civicsmith/kernel-authority";
import type { JsonValue, Outcome } from "@civicsmith/kernel-grammar";
import {
  type AuthoredNature,
  type CallerClass,
  declareOp,
  type LookNature,
  type Op,
  type Rung,
  type Weight,
} from "@civicsmith/kernel-ops";
import { type MeaningScope, type PackageDeclaration, parsePackageName } from "@civicsmith/kernel-store";
import {
  declareWorkKind,
  parseAcceptance,
  parseOpenProposalsAsked,
  parseProposed,
  parseSettingAside,
} from "@civicsmith/kernel-work";
import type * as C from "../contract.ts";
import { FILING_ID, PLACING_ID, STILL_ID } from "./ids.ts";
import { modelUse } from "./model-uses.ts";
import { PACKAGE_NAME } from "./names.ts";
import { accept, must, refuse } from "./outcome.ts";
import type { ArgsOf } from "./runs.ts";
import * as S from "./shapes.ts";
import { parser, parserOf } from "./shapes.ts";
import { TABLES } from "./tables.ts";
import { isObject } from "./values.ts";

const DEPENDENCIES = [
  ...["authority", "grammar", "notice", "ops", "record", "scheduler", "store", "work"].map((name) => `kernel-${name}`),
  ...["attestations", "capture", "file-safety", "inbox", "review", "sources", "withholding"].map(
    (name) => `intake-${name}`,
  ),
  ...["case-document", "content", "contradiction", "inquiry", "public-docket", "publication"].map(
    (name) => `slice-${name}`,
  ),
  "substrate-time",
];

// canon:x5344y — Every package declares its scope, and the store hands out handles by scope
export const DOCKET_PACKAGE: PackageDeclaration<MeaningScope> = Object.freeze({
  name: PACKAGE_NAME,
  scope: "meaning",
  tables: TABLES,
  idKinds: Object.freeze([FILING_ID, PLACING_ID, STILL_ID]),
  dependsOn: Object.freeze(DEPENDENCIES.map((name) => must(parsePackageName(`@civicsmith/${name}`), name))),
}) as PackageDeclaration<MeaningScope>;

// ---- the ops ----

/** The kinds of object an act names: a filing, and an item of the inbox, which is `intake/sources`' own name. */
export const FILING_TARGET = "docket_filing";
export const ITEM_TARGET = "inbox_item";

type Parser<A> = (input: unknown) => Outcome<A, ArgumentsMalformed>;

const LOOKERS: readonly CallerClass[] = ["interface", "assistant"];
const SESSION: readonly CallerClass[] = ["interface"];
/** Somebody outside comes with no credential, or signed in as a member. */
const OUTSIDE: readonly CallerClass[] = ["interface", "stranger"];

const rung = (one: Rung, more: Partial<Weight> = {}): Weight =>
  ({ rung: one, neverUndone: false, effectOutside: false, ...more }) as Weight;
// canon:1952m5 — An act whose effect cannot be taken back outside the record opens the full dialog, whatever its rung
const IN_PUBLIC = { effectOutside: true } as const;
const FOR_GOOD = { effectOutside: true, neverUndone: true } as const;

const base = (name: string, target: string | null) =>
  ({ owner: PACKAGE_NAME, name, applies: "one", target, dryRun: false }) as const;
const parsed = <A, Codes extends string>(parse: Parser<A>) => parse as (input: unknown) => Outcome<A, Codes>;

function authored<A, T extends JsonValue, Codes extends string>(
  name: string,
  weight: Weight,
  parse: Parser<A>,
  target: string | null = null,
  classes: readonly CallerClass[] = SESSION,
  asksPassword?: boolean,
): Op<A, T, Codes, AuthoredNature> {
  return must(
    declareOp<A, "one", T, Codes, AuthoredNature>({
      ...base(name, target),
      classes,
      nature: "authored",
      weight,
      asksPassword,
      parse: parsed(parse),
    }),
    `the op ${name}`,
  );
}
function look<A, T extends JsonValue, Codes extends string>(
  name: string,
  parse: Parser<A>,
  classes: readonly CallerClass[] = LOOKERS,
): Op<A, T, Codes, LookNature> {
  return must(
    declareOp<A, "one", T, Codes, LookNature>({
      ...base(name, null),
      classes,
      nature: "look",
      parse: parsed(parse),
      model: classes.includes("assistant") ? modelUse(name) : undefined,
    }),
    `the op ${name}`,
  );
}

const { list, orNull, record, text, word } = S;
const paged = { after: orNull(text), limit: S.number };
const onFiling = { filing: text, seen: text };

/** A suggestion as it was sent, or taken up edited. */
const suggested: Parser<ArgsOf<typeof C.suggestResponse>> = (input) => {
  const read = parseProposed<C.ResponseSuggestion>(input);
  if (!read.ok) return read;
  return S.suggestion(read.value.proposal) ? read : refuse("arguments_malformed");
};
const takenUp: Parser<ArgsOf<typeof C.takeUpResponse>> = (input) => {
  if (!isObject(input)) return refuse("arguments_malformed");
  const { states, ...rest } = input;
  const read = parseAcceptance<C.ResponseSuggestion>(rest);
  if (!read.ok) return read;
  const { taken } = read.value;
  const isFit = S.states(states) && (!("content" in taken) || S.suggestion(taken.content));
  return isFit ? accept({ ...read.value, states } as ArgsOf<typeof C.takeUpResponse>) : refuse("arguments_malformed");
};

/** The parser of each op's arguments, by the op. */
export const PARSE = {
  docketDoor: parser<ArgsOf<typeof C.docketDoor>>({ case: text }),
  sendToDocket: parser<ArgsOf<typeof C.sendToDocket>>({
    case: text,
    edition: S.number,
    as: S.claims,
    name: text,
    handed: S.handed,
    contact: orNull(text),
  }),
  setClaimAside: parser<ArgsOf<typeof C.setClaimAside>>({
    item: text,
    because: word("not_from_them", "no_response", "sent_before"),
    reason: text,
  }),
  fileToDocket: parser<ArgsOf<typeof C.fileToDocket>>({ states: S.states, rests: S.rests }),
  filings: parser<ArgsOf<typeof C.filings>>({
    case: orNull(text),
    stands: orNull(word("to_place", "record_only", "placing", "placed", "received", "declined", "taken_back")),
    ...paged,
  }),
  readFiling: parser<ArgsOf<typeof C.readFiling>>({ filing: text }),
  restateFiling: parser<ArgsOf<typeof C.restateFiling>>({ ...onFiling, states: S.states, why: text }),
  takeBackFiling: parser<ArgsOf<typeof C.takeBackFiling>>({ ...onFiling, reason: text }),
  declineFiling: parser<ArgsOf<typeof C.declineFiling>>({ ...onFiling, because: S.declinedFor, reason: text }),
  markPressure: parser<ArgsOf<typeof C.markPressure>>({ filing: text, pressure: orNull(S.pressure), note: text }),
  askForResponses: parser<ArgsOf<typeof C.askForResponses>>({ case: text }),
  suggestResponse: suggested,
  openSuggestedResponses: parseOpenProposalsAsked,
  takeUpResponse: takenUp,
  setResponseAside: parseSettingAside,
  subjectsOf: parser<ArgsOf<typeof C.subjectsOf>>({ case: text, edition: S.number }),
  standingOf: parser<ArgsOf<typeof C.standingOf>>({ case: text, ...paged }),
  docketOwes: parser<ArgsOf<typeof C.docketOwes>>({ case: orNull(text), ...paged }),
  prepareEntry: parserOf<ArgsOf<typeof C.prepareEntry>>(S.asked),
  placeEntry: parserOf<ArgsOf<typeof C.placeEntry>>(record(S.signed(S.listing))),
  withdrawEditions: parserOf<ArgsOf<typeof C.withdrawEditions>>(record(S.signed(S.withdrawal))),
  enterCourtOrder: parserOf<ArgsOf<typeof C.enterCourtOrder>>(record(S.signed(S.order))),
  placings: parser<ArgsOf<typeof C.placings>>({ case: text, ...paged }),
  beforeDeletion: parserOf<ArgsOf<typeof C.beforeDeletion>>(S.deletion),
  deleteForCause: parserOf<ArgsOf<typeof C.deleteForCause>>(record({ ...S.signed(S.deletion), seen: text })),
  citationsMoved: parser<ArgsOf<typeof C.citationsMoved>>({ case: text, ...paged }),
  expungeFromDocket: parser<ArgsOf<typeof C.expungeFromDocket>>({
    places: list(S.place, 1, 200),
    ground: S.ground,
    reason: text,
  }),
};

export const docketDoor: typeof C.docketDoor = look("docket_door", PARSE.docketDoor, OUTSIDE);
// canon:y34vs4 — Only an authenticated member's act writes record state
export const sendToDocket: typeof C.sendToDocket = authored(
  "send_to_docket",
  rung("reversible"),
  PARSE.sendToDocket,
  null,
  OUTSIDE,
);
export const setClaimAside: typeof C.setClaimAside = authored(
  "set_claim_aside",
  rung("reasoned"),
  PARSE.setClaimAside,
  ITEM_TARGET,
);
export const fileToDocket: typeof C.fileToDocket = authored("file_to_docket", rung("reasoned"), PARSE.fileToDocket);
export const filings: typeof C.filings = look("filings", PARSE.filings);
export const readFiling: typeof C.readFiling = look("read_filing", PARSE.readFiling);
export const restateFiling: typeof C.restateFiling = authored(
  "restate_filing",
  rung("reasoned"),
  PARSE.restateFiling,
  FILING_TARGET,
);
export const takeBackFiling: typeof C.takeBackFiling = authored(
  "take_back_filing",
  rung("reasoned"),
  PARSE.takeBackFiling,
  FILING_TARGET,
);
export const declineFiling: typeof C.declineFiling = authored(
  "decline_filing",
  rung("reasoned"),
  PARSE.declineFiling,
  FILING_TARGET,
);
export const markPressure: typeof C.markPressure = authored(
  "mark_pressure",
  rung("reasoned"),
  PARSE.markPressure,
  FILING_TARGET,
);
export const askForResponses: typeof C.askForResponses = authored(
  "ask_for_responses",
  rung("reversible"),
  PARSE.askForResponses,
);
// canon:fz5105 — Nothing the assistant sends becomes record state until a member acts
export const suggestResponse: typeof C.suggestResponse = must(
  declareOp({
    ...base("suggest_response", null),
    classes: LOOKERS,
    nature: "propose",
    parse: PARSE.suggestResponse as never,
    model: modelUse("suggest_response"),
  }),
  "the op suggest_response",
) as unknown as typeof C.suggestResponse;
export const openSuggestedResponses: typeof C.openSuggestedResponses = look(
  "open_suggested_responses",
  PARSE.openSuggestedResponses,
);
export const takeUpResponse: typeof C.takeUpResponse = authored(
  "take_up_response",
  rung("reasoned"),
  PARSE.takeUpResponse,
);
export const setResponseAside: typeof C.setResponseAside = authored(
  "set_response_aside",
  rung("terminal", { neverUndone: true }),
  PARSE.setResponseAside,
  null,
  SESSION,
  false,
);
export const subjectsOf: typeof C.subjectsOf = look("subjects_of", PARSE.subjectsOf);
export const standingOf: typeof C.standingOf = look("standing_of", PARSE.standingOf);
export const docketOwes: typeof C.docketOwes = look("docket_owes", PARSE.docketOwes, SESSION);
export const prepareEntry: typeof C.prepareEntry = look("prepare_entry", PARSE.prepareEntry, SESSION);
export const placeEntry: typeof C.placeEntry = authored(
  "place_entry",
  rung("attested", IN_PUBLIC),
  PARSE.placeEntry,
  null,
  SESSION,
  true,
);
export const withdrawEditions: typeof C.withdrawEditions = authored(
  "withdraw_editions",
  rung("attested", FOR_GOOD),
  PARSE.withdrawEditions,
  null,
  SESSION,
  true,
);
export const enterCourtOrder: typeof C.enterCourtOrder = authored(
  "enter_court_order",
  rung("attested", FOR_GOOD),
  PARSE.enterCourtOrder,
  null,
  SESSION,
  true,
);
export const placings: typeof C.placings = look("placings", PARSE.placings, SESSION);
export const beforeDeletion: typeof C.beforeDeletion = look("before_deletion", PARSE.beforeDeletion, SESSION);
// canon:jzwjqt — An act that can never be undone shows the Irreversible weight, and opens the full dialog where it is not a publication
export const deleteForCause: typeof C.deleteForCause = authored(
  "delete_for_cause",
  rung("irreversible", FOR_GOOD),
  PARSE.deleteForCause,
  null,
  SESSION,
  true,
);
export const citationsMoved: typeof C.citationsMoved = look("citations_moved", PARSE.citationsMoved, SESSION);
export const expungeFromDocket: typeof C.expungeFromDocket = authored(
  "expunge_from_docket",
  rung("terminal", { neverUndone: true }),
  PARSE.expungeFromDocket,
  null,
  SESSION,
  true,
);

// canon:72p2gr — Work a package asks for goes to a member first; the assistant takes it only in a run a member started
export const RESPONSE_WORK: typeof C.RESPONSE_WORK = must(
  declareWorkKind<{ readonly case: string }, C.ResponseSuggestion>("find_responses", suggestResponse, false),
  "the kind of work by which responses are looked for",
);
