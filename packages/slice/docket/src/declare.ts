// What the package declares: itself, its kind of work, and its ops with the parsers their arguments enter by.
import type { JsonValue, Outcome } from "@civicsmith/kernel-grammar";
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
import {
  declareWorkKind,
  parseAcceptance,
  parseDraftMark,
  parseOpenProposalsAsked,
  parseProposed,
  parseSettingAside,
  proposedShape,
} from "@civicsmith/kernel-work";
import type * as C from "../contract.ts";
import { FILING_ID, PLACING_ID } from "./ids.ts";
import { DOCKET_PAGE_MAX } from "./limits.ts";
import { TABLES } from "./tables.ts";
import {
  accept,
  type Check,
  count,
  either,
  exactly,
  flag,
  isObject,
  must,
  number,
  orNull,
  type Parser,
  parserOf,
  refuse,
  some,
  text,
  word,
} from "./values.ts";

const nameOf = (words: string) => must(parsePackageName(`@civicsmith/${words}`), words);
export const PACKAGE_NAME = nameOf("slice-docket");
/** What every write names as its producer. */
export const PRODUCED_BY = { component: PACKAGE_NAME, version: "1.0.0" } as const;

export const DOCKET_PACKAGE: PackageDeclaration<MeaningScope> = Object.freeze({
  name: PACKAGE_NAME,
  scope: "meaning",
  tables: TABLES,
  idKinds: Object.freeze([FILING_ID, PLACING_ID]),
  dependsOn: Object.freeze(
    [
      "kernel-store",
      "kernel-ops",
      "kernel-record",
      "kernel-scheduler",
      "kernel-notice",
      "kernel-work",
      "intake-capture",
      "intake-fetch",
      "intake-file-safety",
      "intake-sources",
      "slice-content",
      "slice-contradiction",
      "slice-inquiry",
      "slice-publication",
    ].map(nameOf),
  ),
}) as PackageDeclaration<MeaningScope>;

type ArgsOf<O> = O extends Op<infer A, infer _T, infer _C, infer _N> ? A : never;
const base = { owner: PACKAGE_NAME, applies: "one", target: null, dryRun: false } as const;
type Parsing<A, K extends string> = (input: unknown) => Outcome<A, K>;

type Weighed = {
  /** It can never be undone. */
  readonly forGood?: true;
  /** What is public is not unsaid by taking it back. */
  readonly effectOutside?: true;
  /** Stated for every act that can't be undone, `false` too. */
  readonly asksPassword?: boolean;
  readonly classes?: readonly CallerClass[];
};
const act = <A, T extends JsonValue, K extends string>(
  name: string,
  parse: Parser<A>,
  rung: Rung,
  { forGood, effectOutside, asksPassword, classes = ["interface"] }: Weighed = {},
): Op<A, T, K, AuthoredNature> =>
  must(
    declareOp<A, "one", T, K, AuthoredNature>({
      ...base,
      name,
      classes,
      nature: "authored",
      weight: { rung, neverUndone: forGood === true, effectOutside: effectOutside === true },
      asksPassword,
      parse: parse as unknown as Parsing<A, K>,
    }),
    `the op ${name}`,
  );
/** A read. One that admits the assistant says what it is for and what it takes, in words for a model. */
const look = <A, T extends JsonValue, K extends string>(
  name: string,
  parse: Parser<A>,
  model: ModelUse | null = null,
  classes: readonly CallerClass[] = model === null ? ["interface"] : ["interface", "assistant"],
): Op<A, T, K, LookNature> =>
  must(
    declareOp<A, "one", T, K, LookNature>({
      ...base,
      name,
      classes,
      nature: "look",
      parse: parse as unknown as Parsing<A, K>,
      model: model ?? undefined,
    }),
    `the op ${name}`,
  );

// ---- what arguments are made of ----

const digest: Check = (value) => typeof value === "string" && /^[0-9a-f]{64}$/.test(value);
const draftMark: Check = (value) => parseDraftMark(value).ok;
const editions = either(count, exactly({ through: count }));
const page = { after: orNull(text), limit: number };

const subject = exactly({ who: word("subject"), name: text });
const holder = exactly({ who: word("holder"), name: text, grant: count });
const other = exactly({ who: word("other"), name: text });
const from = either(subject, holder, other);

const where = either(exactly({ on: word("record_only", "public") }), exactly({ on: word("both"), note: text }));
const homeDetails = word("none", "own_agreed", "own_unasked", "not_to_show");
const printed = orNull(
  either(exactly({ is: word("none", "covered", "to_cover") }), exactly({ is: word("left_visible"), reason: text })),
);
const stated = { case: text, edition: count, reason: text };
const outside = { received: text, origin: orNull(text), contests: flag, namesPrivatePerson: flag, where };
const states = either(
  exactly({ ...stated, ...outside, kind: word("response"), from, inPlaceOf: orNull(text), homeDetails }),
  exactly({ ...stated, ...outside, kind: word("statement"), from: either(subject, holder), homeDetails }),
  exactly({
    ...stated,
    ...outside,
    kind: word("reaction"),
    from: other,
    summary: orNull(exactly({ words: text, drafted: draftMark })),
  }),
  exactly({
    ...stated,
    kind: word("outcome"),
    outcome: word("success", "harm_addressed", "cure"),
    on: text,
    says: text,
    drafted: draftMark,
    origin: orNull(text),
    printed,
  }),
  exactly({
    ...stated,
    kind: word("disclosure"),
    says: text,
    drafted: draftMark,
    origin: orNull(text),
    printed,
  }),
  exactly({ ...stated, kind: word("court_order"), received: text, origin: orNull(text), printed }),
);
/** Whether a package of the meaning scope states a filing in its whole shape. */
export const isStated = (value: unknown): value is C.FilingStated => states(value);

const rests = orNull(
  either(
    exactly({ document: text }),
    exactly({
      item: text,
      stated: exactly({
        evidence: word("recording", "witness_account", "document"),
        letter: word("B", "C"),
        weighing: exactly({
          classification: word("fact", "analysis", "judgment"),
          criticality: word("crucial", "supporting"),
        }),
      }),
    }),
  ),
);
const handed = either(
  exactly({ file: (value) => value instanceof Uint8Array, name: orNull(text), mediaType: orNull(text) }),
  exactly({ text }),
);

const suggestion = exactly({
  case: text,
  edition: count,
  document: text,
  kind: word("response", "statement", "reaction"),
  from,
  why: text,
  summary: orNull(text),
});

const orderedPart = either(
  exactly({ part: word("edition") }),
  exactly({ part: word("material"), material: digest }),
  exactly({ part: word("file"), edition: count, path: text }),
  exactly({ part: word("field"), edition: count, at: text }),
  exactly({ part: word("entry"), entry: count }),
);
const courtOrder = either(
  exactly({ effect: word("remove", "redact", "seal", "delete"), parts: some(orderedPart) }),
  exactly({ effect: word("unseal"), order: count, parts: orNull(some(orderedPart)) }),
);
const listing = either(
  exactly({ place: word("filing"), filing: text }),
  exactly({ place: word("receipt"), filing: text, reason: text }),
  exactly({ place: word("new_edition"), case: text, newer: count }),
  exactly({
    place: word("disclosure"),
    case: text,
    edition: count,
    says: text,
    drafted: draftMark,
    document: orNull(exactly({ document: text, origin: orNull(text), printed })),
    answers: orNull(either(exactly({ finding: text, candidate: orNull(text) }), exactly({ late: text }))),
  }),
  exactly({ place: word("standing_granted"), case: text, edition: count, holder: text, reason: text }),
  exactly({ place: word("standing_withdrawn"), case: text, grant: count, reason: text }),
  exactly({ place: word("take_back"), case: text, entry: count, reason: text }),
);
const withdrawal = exactly({ place: word("withdrawal"), case: text, editions, reason: text });
const order = exactly({
  place: word("court_order"),
  case: text,
  editions,
  document: text,
  origin: orNull(text),
  carries: flag,
  printed,
  order: courtOrder,
  says: text,
  drafted: draftMark,
  filing: orNull(text),
});
const deletion = exactly({
  place: word("deletion"),
  case: text,
  what: either(exactly({ edition: count }), exactly({ copyOf: count })),
  ground: either(exactly({ courtOrder: exactly({ case: text, entry: count }) }), exactly({ unlawful: some(digest) })),
  reason: text,
});
const signed = (asked: Check) => ({ asked, text, signature: text });

const expungeGround = either(
  exactly({ ground: word("unlawful_to_hold", "confidential") }),
  exactly({ ground: word("court_order"), order: text }),
  exactly({ ground: word("lawful_demand"), demandKind: text, demand: text }),
);

type Suggested = C.ResponseSuggestion;
type TakingUp = ArgsOf<typeof C.takeUpResponse>;
const parsesTakingUp: Parser<TakingUp> = (input) => {
  if (!isObject(input)) return refuse("arguments_malformed");
  const { states: its, ...taking } = input;
  const taken = parseAcceptance<Suggested>(taking);
  if (!taken.ok) return taken;
  const content = taken.value.taken;
  const isWhole = states(its) && (content.uptake === "as_proposed" || suggestion(content.content));
  return isWhole ? accept({ ...taken.value, states: its } as TakingUp) : refuse("arguments_malformed");
};
const parsesSuggesting: Parser<ArgsOf<typeof C.suggestResponse>> = (input) => {
  const sent = parseProposed<Suggested>(input);
  return !sent.ok || suggestion(sent.value.proposal) ? sent : refuse("arguments_malformed");
};
const args = <O>(fields: Readonly<Record<string, Check>>): Parser<ArgsOf<O>> => parserOf(exactly(fields));

/** Each op's parser; the door uses it for a request, and `start.ts` for a call by another package. */
export const PARSE = {
  docketDoor: args<typeof C.docketDoor>({ case: text }),
  sendToDocket: args<typeof C.sendToDocket>({
    case: text,
    edition: count,
    as: word("subject", "holder", "other"),
    name: text,
    handed,
    contact: orNull(text),
  }),
  setClaimAside: args<typeof C.setClaimAside>({
    item: text,
    because: word("not_from_them", "no_response", "sent_before"),
    reason: text,
  }),
  fileToDocket: args<typeof C.fileToDocket>({ states, rests }),
  filings: args<typeof C.filings>({
    ...page,
    case: orNull(text),
    stands: orNull(word("to_place", "record_only", "placing", "placed", "received", "declined", "taken_back")),
  }),
  readFiling: args<typeof C.readFiling>({ filing: text }),
  restateFiling: args<typeof C.restateFiling>({ filing: text, seen: text, states, why: text, copy: orNull(text) }),
  takeBackFiling: args<typeof C.takeBackFiling>({ filing: text, seen: text, reason: text }),
  declineFiling: args<typeof C.declineFiling>({
    filing: text,
    seen: text,
    because: word("redacted", "withdrawn", "nothing_to_disclose", "expunged", "not_listed"),
    reason: text,
  }),
  markPressure: args<typeof C.markPressure>({
    filing: text,
    pressure: orNull(word("legal", "retaliation", "discrediting", "other")),
    note: text,
  }),
  askForResponses: args<typeof C.askForResponses>({ case: text }),
  suggestResponse: parsesSuggesting,
  openSuggestedResponses: parseOpenProposalsAsked as Parser<ArgsOf<typeof C.openSuggestedResponses>>,
  takeUpResponse: parsesTakingUp,
  setResponseAside: parseSettingAside as Parser<ArgsOf<typeof C.setResponseAside>>,
  subjectsOf: args<typeof C.subjectsOf>({ case: text, edition: count }),
  standingOf: args<typeof C.standingOf>({ ...page, case: text }),
  docketOwes: args<typeof C.docketOwes>({ ...page, case: orNull(text) }),
  prepareEntry: parserOf<C.EntryAsked>(either(listing, withdrawal, order, deletion)),
  placeEntry: args<typeof C.placeEntry>(signed(listing)),
  withdrawEditions: args<typeof C.withdrawEditions>(signed(withdrawal)),
  enterCourtOrder: args<typeof C.enterCourtOrder>(signed(order)),
  placings: args<typeof C.placings>({ ...page, case: text }),
  beforeDeletion: parserOf<C.DeletionAsked>(deletion),
  deleteForCause: args<typeof C.deleteForCause>({ ...signed(deletion), seen: text }),
  citationsMoved: args<typeof C.citationsMoved>({ ...page, case: text }),
  expungeFromDocket: args<typeof C.expungeFromDocket>({
    places: some(
      either(
        exactly({ at: word("filing", "pressure"), filing: text }),
        exactly({ at: word("suggestion"), suggestion: text }),
        exactly({ at: word("claim"), item: text }),
        exactly({ at: word("address_left_visible"), placing: text }),
      ),
    ),
    ground: expungeGround,
    reason: text,
  }),
};

// ---- the ops ----

const OUTSIDE: readonly CallerClass[] = ["stranger", "interface"];
const said = shapes.text;
const ofCase = said("The case's id.");
const ofEdition = shapes.whole("The edition's number.", { least: 1 });

export const docketDoor: typeof C.docketDoor = look("docket_door", PARSE.docketDoor, null, OUTSIDE);
export const sendToDocket: typeof C.sendToDocket = act("send_to_docket", PARSE.sendToDocket, "reasoned", {
  classes: OUTSIDE,
});
export const setClaimAside: typeof C.setClaimAside = act("set_claim_aside", PARSE.setClaimAside, "reasoned");

export const fileToDocket: typeof C.fileToDocket = act("file_to_docket", PARSE.fileToDocket, "reasoned");
export const filings: typeof C.filings = look("filings", PARSE.filings, {
  purpose: "Lists what members filed about published cases on the team's own record, newest first.",
  args: shapes.record("Which filings.", {
    case: shapes.orNull(said("The id of the case they are about, or null for every case.")),
    stands: shapes.orNull(
      shapes.word("Only those that stand so, or null for all.", [
        "to_place",
        "record_only",
        "placing",
        "placed",
        "received",
        "declined",
        "taken_back",
      ]),
    ),
    after: shapes.orNull(said("The position the page before answered as `next`, or null for the first page.")),
    limit: shapes.whole("How many to answer at most.", { least: 1, most: DOCKET_PAGE_MAX }),
  }),
});
export const readFiling: typeof C.readFiling = look("read_filing", PARSE.readFiling, {
  purpose: "Reads one filing about a published case, with everything done on it.",
  args: shapes.record("Which filing.", { filing: said("The filing's id.") }),
});
export const restateFiling: typeof C.restateFiling = act("restate_filing", PARSE.restateFiling, "reasoned");
export const takeBackFiling: typeof C.takeBackFiling = act("take_back_filing", PARSE.takeBackFiling, "reasoned");
export const declineFiling: typeof C.declineFiling = act("decline_filing", PARSE.declineFiling, "reasoned");
export const markPressure: typeof C.markPressure = act("mark_pressure", PARSE.markPressure, "reasoned");

export const askForResponses: typeof C.askForResponses = act("ask_for_responses", PARSE.askForResponses, "reversible");
const party = (who: string, name: string, more = {}) =>
  shapes.record(name, { who: shapes.word("Which of the three it is.", [who]), name: said("The name."), ...more });
export const suggestResponse: typeof C.suggestResponse = must(
  declareOp({
    ...base,
    name: "suggest_response",
    classes: ["interface", "assistant"],
    nature: "propose",
    parse: PARSE.suggestResponse as never,
    model: {
      purpose:
        "Suggests that a document the record holds is a response, a statement or a reaction to a published case. A member decides whether to file it.",
      args: proposedShape(
        shapes.record("What the document is taken to be.", {
          case: ofCase,
          edition: ofEdition,
          document: said("The document's id."),
          kind: shapes.word(
            "`response`: its author sent it to the team. `statement`: the case's subject, or someone given the subject's rights, said it in public elsewhere. `reaction`: anyone else said it elsewhere.",
            ["response", "statement", "reaction"],
          ),
          from: shapes.either("Whom it is from.", [
            party("subject", "The subject, by the name the case gives."),
            party("holder", "Someone the team gave the subject's rights.", {
              grant: shapes.whole("The number of the docket entry that gave them.", { least: 1 }),
            }),
            party("other", "Anyone else."),
          ]),
          why: said("Why you take it to be so."),
          summary: shapes.orNull(said("For a reaction, a short summary of it; else null.")),
        }),
      ),
    },
  }),
  "the op suggest_response",
) as never;
export const RESPONSE_WORK: typeof C.RESPONSE_WORK = must(
  declareWorkKind<{ readonly case: string }, Suggested>("docket_responses", suggestResponse, false),
  "the kind of work",
);
export const openSuggestedResponses: typeof C.openSuggestedResponses = look(
  "open_suggested_responses",
  PARSE.openSuggestedResponses,
);
export const takeUpResponse: typeof C.takeUpResponse = act("take_up_response", PARSE.takeUpResponse, "reasoned");
export const setResponseAside: typeof C.setResponseAside = act(
  "set_response_aside",
  PARSE.setResponseAside,
  "terminal",
  { forGood: true, asksPassword: false },
);

export const subjectsOf: typeof C.subjectsOf = look("subjects_of", PARSE.subjectsOf, {
  purpose: "Answers whom an edition of a published case names as its subject.",
  args: shapes.record("Which edition.", { case: ofCase, edition: ofEdition }),
});
export const standingOf: typeof C.standingOf = look("standing_of", PARSE.standingOf);
export const docketOwes: typeof C.docketOwes = look("docket_owes", PARSE.docketOwes);

export const prepareEntry: typeof C.prepareEntry = look("prepare_entry", PARSE.prepareEntry);
export const placeEntry: typeof C.placeEntry = act("place_entry", PARSE.placeEntry, "attested", {
  effectOutside: true,
  asksPassword: true,
});
const PUBLIC_FOR_GOOD = { forGood: true, effectOutside: true, asksPassword: true } as const;
export const withdrawEditions: typeof C.withdrawEditions = act(
  "withdraw_editions",
  PARSE.withdrawEditions,
  "attested",
  PUBLIC_FOR_GOOD,
);
export const enterCourtOrder: typeof C.enterCourtOrder = act(
  "enter_court_order",
  PARSE.enterCourtOrder,
  "attested",
  PUBLIC_FOR_GOOD,
);
export const placings: typeof C.placings = look("placings", PARSE.placings);
export const beforeDeletion: typeof C.beforeDeletion = look("before_deletion", PARSE.beforeDeletion);
export const deleteForCause: typeof C.deleteForCause = act(
  "delete_for_cause",
  PARSE.deleteForCause,
  "irreversible",
  PUBLIC_FOR_GOOD,
);
export const citationsMoved: typeof C.citationsMoved = look("citations_moved", PARSE.citationsMoved);
export const expungeFromDocket: typeof C.expungeFromDocket = act(
  "expunge_from_docket",
  PARSE.expungeFromDocket,
  "irreversible",
  { forGood: true, asksPassword: true },
);
