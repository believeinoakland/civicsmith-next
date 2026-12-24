// What time declares: its package and id kinds, its closed lists, its work kind, and its ops with the parsers their
// arguments enter by from outside. A parser checks only each argument's type; what each holds is judged by the op.
import { declareIdKind, type IdKind, type JsonValue, type Outcome } from "@civicsmith/kernel-grammar";
import {
  type AuthoredNature,
  type CallerClass,
  declareOp,
  type LookNature,
  type Op,
  type ProposeNature,
  type Weight,
} from "@civicsmith/kernel-ops";
import {
  type MeaningScope,
  type PackageDeclaration,
  type PackageName,
  parsePackageName,
} from "@civicsmith/kernel-store";
import {
  declareWorkKind,
  type Proposed,
  parseAcceptance,
  parseOpenProposalsAsked,
  parseProposed,
  parseSettingAside,
  type WorkKind,
  type WorkProposalId,
} from "@civicsmith/kernel-work";
import type { CitationRefused, Unchecked } from "@civicsmith/substrate-entities";
import type * as C from "../contract.ts";
import { modelUses } from "./model-uses.ts";
import { must } from "./outcome.ts";
import { isObject } from "./shapes.ts";
import { TABLES } from "./tables.ts";

const named = (name: string): PackageName => must(parsePackageName(name), `the package name ${name}`);

export const PACKAGE_NAME = named("@civicsmith/substrate-time");

/** The version every write names as its producer. */
// canon:m86wyg — A write names the version of the component that produced it
export const PRODUCED_BY = { component: PACKAGE_NAME, version: "0.1.0" } as const;

/** An event's id kind; an id written in the sequential form is still read. */
export const EVENT_ID: IdKind<"EVT"> = must(declareIdKind("EVT", "opaque", "sequential", false), "the event id kind");

/** A participant's id kind: a participant is a row a finding may cite, registered with `kernel/record`. */
export const PARTICIPANT_ID: IdKind<"PAR"> = must(
  declareIdKind("PAR", "opaque", null, false),
  "the participant id kind",
);

/** The id kinds of an attestation, a relation between events and a recurrence. Each may rest on a document some calls
 *  may not see, so none carries a count. An id in the earlier form, `att-`, `rel-` or `rec-` and a number, is read as
 *  it is held and never made. */
// canon:dcw5xt — An id carries no count and is never issued again
export const ATTESTATION_ID: IdKind<"ATT"> = must(
  declareIdKind("ATT", "opaque", null, false),
  "the attestation id kind",
);
// canon:dcw5xt — An id carries no count and is never issued again
export const RELATION_ID: IdKind<"EVR"> = must(declareIdKind("EVR", "opaque", null, false), "the relation id kind");
// canon:dcw5xt — An id carries no count and is never issued again
export const RECURRENCE_ID: IdKind<"RCR"> = must(declareIdKind("RCR", "opaque", null, false), "the recurrence id kind");

/** The id kind of what the overdue scan raised, by which a position in its feed tells nothing of what was raised
 *  before. */
// canon:m3nb22 — A count is a disclosure
export const RAISED_ID: IdKind<"OVD"> = must(declareIdKind("OVD", "opaque", null, false), "the raised id kind");

export const TIME_PACKAGE: PackageDeclaration<MeaningScope> = Object.freeze({
  name: PACKAGE_NAME,
  scope: "meaning",
  tables: TABLES,
  idKinds: Object.freeze([EVENT_ID, PARTICIPANT_ID, ATTESTATION_ID, RELATION_ID, RECURRENCE_ID, RAISED_ID]),
  dependsOn: Object.freeze([
    named("@civicsmith/kernel-grammar"),
    named("@civicsmith/kernel-store"),
    named("@civicsmith/kernel-ops"),
    named("@civicsmith/kernel-record"),
    named("@civicsmith/kernel-dimension"),
    named("@civicsmith/kernel-scheduler"),
    named("@civicsmith/kernel-work"),
    named("@civicsmith/substrate-entities"),
    named("@civicsmith/substrate-traverse"),
  ]),
}) as PackageDeclaration<MeaningScope>;

// ---- closed lists ----

// canon:gfac3f — A dated fact is one of a closed list of kinds
export const DATED_FACT_KINDS: readonly C.DatedFactKind[] = Object.freeze([
  "meeting",
  "adopted",
  "effective",
  "signed",
  "entered",
  "issued",
  "published",
  "received",
  "hearing",
  "period_covered",
  "edited",
]);

// canon:8mm5c3 — An event's kind is one of a closed list
export const EVENT_KINDS: readonly C.EventKind[] = Object.freeze([
  "meeting",
  "vote",
  "adoption",
  "enactment",
  "signing",
  "award",
  "payment",
  "transfer",
  "filing",
  "order",
  "hearing",
  "issuance",
  "publication",
  "statement",
  "communication",
  "appointment",
  "departure",
  "inspection",
  "discretion",
  "waiver",
  "assessment",
  "renewal",
  "termination",
  "expiry",
  "other",
]);

// canon:32j4h4 — A canceled meeting is one event with a status, never a missing event
export const EVENT_STATUSES: readonly C.EventStatus[] = Object.freeze([
  "scheduled",
  "canceled",
  "postponed",
  "rescheduled",
  "moved_online",
]);

// canon:d5zbg0 — A participant's role is one of a closed list
// canon:xp1dra — There is no payer or payee role
export const ROLES: readonly C.Role[] = Object.freeze([
  "actor",
  "organizer",
  "mover",
  "seconder",
  "voted",
  "present",
  "speaker",
  "sender",
  "recipient",
  "copied",
  "signatory",
  "decider",
  "author",
  "implementer",
  "party",
  "subject",
]);

// canon:cjj2j1 — Relations between events are a closed, cited list, with no generic "related"
export const RELATION_KINDS: readonly C.EventRelationKind[] = Object.freeze([
  "authorizes",
  "answers",
  "amends",
  "reverses",
  "stated_cause",
  "precedes",
  "within",
]);

// ---- parsers ----

/** How one argument is typed: text, a list of texts, either of those or `null`, a number, a number or `null`, a list
 *  of anything, or anything (an absent nullable or `unknown` argument reads `null`). */
type FieldType = "text" | "texts" | "text?" | "texts?" | "number" | "number?" | "list" | "any";

function fieldOk(value: unknown, type: FieldType): boolean {
  switch (type) {
    case "text":
      return typeof value === "string";
    case "texts":
      return Array.isArray(value) && value.every((item) => typeof item === "string");
    case "text?":
      return value === null || typeof value === "string";
    case "texts?":
      return value === null || (Array.isArray(value) && value.every((item) => typeof item === "string"));
    case "number":
      return typeof value === "number" && Number.isFinite(value);
    case "number?":
      return value === null || (typeof value === "number" && Number.isFinite(value));
    case "list":
      return Array.isArray(value);
    case "any":
      return true;
  }
}

/** A parser for arguments of the given fields: an object holding each, of its type, and nothing else. */
export function parser<A>(
  fields: Readonly<Record<string, FieldType>>,
): (input: unknown) => Outcome<A, C.ArgumentsMalformed> {
  return (input) => {
    if (!isObject(input)) return { ok: false, code: "arguments_malformed" };
    if (Object.keys(input).some((key) => !(key in fields))) return { ok: false, code: "arguments_malformed" };
    const out: Record<string, unknown> = {};
    for (const [key, type] of Object.entries(fields)) {
      const optional = type.endsWith("?") || type === "any";
      const given = input[key] === undefined && optional ? null : input[key];
      if (!fieldOk(given, type)) return { ok: false, code: "arguments_malformed" };
      out[key] = given;
    }
    return { ok: true, value: out as A };
  };
}

/** An act to which no rung is assigned. */
// canon:bw2r6f — An act whose rung is not yet assigned is treated as reasoned
const REASONED: Weight = { rung: "reasoned", neverUndone: false, effectOutside: false };
/** An act that another act of this package, or the same one again, takes back. */
// canon:21ce86 — The rungs, in order: reversible, reasoned, terminal, attested, irreversible
const REVERSIBLE: Weight = { rung: "reversible", neverUndone: false, effectOutside: false };
/** An act that ends in a state no act leads out of. */
// canon:21ce86 — The rungs, in order: reversible, reasoned, terminal, attested, irreversible
const TERMINAL: Weight = { rung: "terminal", neverUndone: false, effectOutside: false };
/** An act that records what was observed, and that no act takes back. */
// canon:fxwaxk — An act with no rung states one of four grounds: machinery, who may act, your own settings, or an observation
const OBSERVATION: Weight = { rung: null, ground: "observation", neverUndone: false, effectOutside: false };
/** An act by which a decided one lands, and no decision of its own. */
// canon:fxwaxk — An act with no rung states one of four grounds: machinery, who may act, your own settings, or an observation
const MACHINERY: Weight = { rung: null, ground: "machinery", neverUndone: false, effectOutside: false };

/** Declares an authored op, admitted to the classes given (a member's own session unless said otherwise). */
function authoredOp<A, T extends JsonValue, Codes extends string>(
  name: string,
  parse: (input: unknown) => Outcome<A, Codes>,
  weight: Weight = REASONED,
  classes: readonly CallerClass[] = ["interface"],
): Op<A, T, Codes, AuthoredNature> {
  return must(
    declareOp<A, "one", T, Codes, AuthoredNature>({
      owner: PACKAGE_NAME,
      name,
      classes,
      applies: "one",
      target: null,
      dryRun: false,
      nature: "authored",
      weight,
      parse,
    }),
    `the op ${name}`,
  );
}

const MODEL_USES = modelUses({
  eventKinds: EVENT_KINDS,
  datedFactKinds: DATED_FACT_KINDS,
  roles: ROLES,
  relationKinds: RELATION_KINDS,
});

/** Declares a look, which members in their session reach, and the assistant too unless the classes say otherwise. */
function lookOp<A, T extends JsonValue, Codes extends string>(
  name: string,
  parse: (input: unknown) => Outcome<A, Codes>,
  classes: readonly CallerClass[] = ["interface", "assistant"],
): Op<A, T, Codes, LookNature> {
  return must(
    declareOp<A, "one", T, Codes, LookNature>({
      owner: PACKAGE_NAME,
      name,
      classes,
      applies: "one",
      target: null,
      dryRun: false,
      nature: "look",
      parse,
      model: MODEL_USES[name],
    }),
    `the op ${name}`,
  );
}

type Args<O> = O extends Op<infer A, JsonValue, string, "look" | "authored" | "propose"> ? A : never;

// ---- dated facts ----

export const parseRecordDatedFacts = parser<Args<typeof C.recordDatedFacts>>({
  document: "text",
  requestedBy: "text",
  facts: "list",
});
// The scheduler's class is admitted as well: the slice that reads documents reads what a member cited or asked for in
// the background, and names that request.
// canon:f49wsh — A dated fact is drawn out only for a capture a member cites or requests
export const recordDatedFacts: typeof C.recordDatedFacts = authoredOp(
  "record_dated_facts",
  parseRecordDatedFacts,
  MACHINERY,
  ["interface", "scheduler"],
);

export const parseMarkStale = parser<Args<typeof C.markDatedFactsStale>>({ document: "text", facts: "list" });
export const markDatedFactsStale: typeof C.markDatedFactsStale = authoredOp(
  "mark_dated_facts_stale",
  parseMarkStale,
  MACHINERY,
  ["interface", "scheduler"],
);

export const parseDocumentArgs = parser<Args<typeof C.datedFactsFor>>({ document: "text" });
export const datedFactsFor: typeof C.datedFactsFor = lookOp("dated_facts_for", parseDocumentArgs);

// ---- events ----

export const parseHoldEvent = parser<Args<typeof C.holdEvent>>({
  kind: "text",
  status: "text",
  attestation: "any",
  where: "any",
  concerns: "texts",
  within: "text?",
});
export const holdEvent: typeof C.holdEvent = authoredOp("hold_event", parseHoldEvent, OBSERVATION);

export const parseAttest = parser<Args<typeof C.attest>>({ event: "text", attestation: "any" });
export const attest: typeof C.attest = authoredOp("attest_event", parseAttest, OBSERVATION);

export const parseSetWhere = parser<Args<typeof C.setWhere>>({ event: "text", where: "any", attestation: "any" });
export const setWhere: typeof C.setWhere = authoredOp("set_event_where", parseSetWhere, REVERSIBLE);

export const parseChooseGoverning = parser<Args<typeof C.chooseGoverning>>({
  event: "text",
  attestation: "text",
  reason: "text",
});
export const chooseGoverning: typeof C.chooseGoverning = authoredOp("choose_governing", parseChooseGoverning);

export const parseSetStatus = parser<Args<typeof C.setStatus>>({ event: "text", status: "text", attestation: "any" });
export const setStatus: typeof C.setStatus = authoredOp("set_event_status", parseSetStatus, REVERSIBLE);

export const parseAddParticipant = parser<Args<typeof C.addParticipant>>({
  event: "text",
  entity: "text",
  role: "text",
  attestation: "text",
  vote: "text?",
});
export const addParticipant: typeof C.addParticipant = authoredOp("add_participant", parseAddParticipant, OBSERVATION);

export const parseCorrectParticipant = parser<Args<typeof C.correctParticipant>>({
  participant: "text",
  entity: "text",
  reason: "text",
});
export const correctParticipant: typeof C.correctParticipant = authoredOp(
  "correct_participant",
  parseCorrectParticipant,
);

export const parseMerge = parser<Args<typeof C.mergeEvents>>({ keep: "text", absorb: "text", reason: "text" });
export const mergeEvents: typeof C.mergeEvents = authoredOp("merge_events", parseMerge);

export const parseSplit = parser<Args<typeof C.splitEvent>>({ event: "text", attestations: "texts", reason: "text" });
export const splitEvent: typeof C.splitEvent = authoredOp("split_event", parseSplit);

export const parseRelate = parser<Args<typeof C.relateEvents>>({
  from: "text",
  to: "text",
  kind: "text",
  attestation: "any",
});
export const relateEvents: typeof C.relateEvents = authoredOp("relate_events", parseRelate, REVERSIBLE);

export const parseWithdrawRelation = parser<Args<typeof C.withdrawEventRelation>>({ relation: "text", reason: "text" });
export const withdrawEventRelation: typeof C.withdrawEventRelation = authoredOp(
  "withdraw_event_relation",
  parseWithdrawRelation,
);

export const parseAliasAct = parser<Args<typeof C.aliasAct>>({ act: "text", event: "text" });
export const aliasAct: typeof C.aliasAct = authoredOp("alias_act", parseAliasAct, TERMINAL);

export const parseImport = parser<Args<typeof C.importSourceRows>>({
  body: "text",
  from: "text",
  to: "text",
  rows: "list",
});
// The scheduler's class is admitted as well: the slice that follows a body imports on its own schedule.
// canon:cfje48 — The machine writes events by itself only from a source's own rows, with the source's own identifiers, for a body and period a member follows
export const importSourceRows: typeof C.importSourceRows = authoredOp("import_source_rows", parseImport, MACHINERY, [
  "interface",
  "scheduler",
]);

// ---- reading events ----

export const parseEventArgs = parser<Args<typeof C.readEvent>>({ event: "text" });
export const readEvent: typeof C.readEvent = lookOp("read_event", parseEventArgs);

export const parseEventsFor = parser<Args<typeof C.eventsFor>>({
  entity: "text",
  kinds: "texts?",
  from: "text?",
  to: "text?",
  after: "text?",
  limit: "number",
});
export const eventsFor: typeof C.eventsFor = lookOp("events_for", parseEventsFor);

export const parseEventForAct = parser<Args<typeof C.eventForAct>>({ act: "text" });
export const eventForAct: typeof C.eventForAct = lookOp("event_for_act", parseEventForAct);

export const whoWasSent: typeof C.whoWasSent = lookOp("who_was_sent", parseEventArgs);

export const parseStatementsOf = parser<Args<typeof C.statementsOf>>({
  entity: "text",
  from: "text?",
  to: "text?",
  limit: "number",
});
export const statementsOf: typeof C.statementsOf = lookOp("statements_of", parseStatementsOf);

export const parseSequence = parser<Args<typeof C.sequence>>({ a: "text", b: "text" });
export const sequence: typeof C.sequence = lookOp("event_sequence", parseSequence);

export const parseTimeline = parser<Args<typeof C.timeline>>({
  over: "texts",
  from: "text?",
  to: "text?",
  limit: "number",
});
export const timeline: typeof C.timeline = lookOp("timeline", parseTimeline);

// ---- progressions ----

export const parseDeclareProgression = parser<Args<typeof C.declareProgression>>({
  key: "text",
  name: "text",
  follows: "texts",
  stages: "list",
  basis: "any",
  revises: "number?",
});
export const declareProgression: typeof C.declareProgression = authoredOp(
  "declare_progression",
  parseDeclareProgression,
  REVERSIBLE,
);

export const parseReadProgression = parser<Args<typeof C.readProgression>>({ key: "text", version: "number?" });
export const readProgression: typeof C.readProgression = lookOp("read_progression", parseReadProgression);

export const parsePlace = parser<Args<typeof C.placeInStage>>({
  progression: "text",
  entity: "text",
  stage: "text",
  item: "text",
});
export const placeInStage: typeof C.placeInStage = authoredOp("place_in_stage", parsePlace, TERMINAL);

export const parseDischarge = parser<Args<typeof C.dischargeStage>>({
  progression: "text",
  entity: "text",
  stage: "text",
  document: "any",
  reason: "text",
});
export const dischargeStage: typeof C.dischargeStage = authoredOp("discharge_stage", parseDischarge);

export const parseDecide = parser<Args<typeof C.decideQuestion>>({
  progression: "text",
  stage: "text",
  version: "number",
  decision: "text",
  reason: "text",
});
export const decideQuestion: typeof C.decideQuestion = authoredOp("decide_question", parseDecide);

export const parseReadInstance = parser<Args<typeof C.readInstance>>({ progression: "text", entity: "text" });
export const readInstance: typeof C.readInstance = lookOp("read_instance", parseReadInstance);

export const parseInstancesFor = parser<Args<typeof C.instancesFor>>({
  over: "texts",
  after: "text?",
  limit: "number",
});
export const instancesFor: typeof C.instancesFor = lookOp("instances_for", parseInstancesFor);

// ---- due dates ----

export const parseProposeDeadline = parser<Args<typeof C.proposeDeadline>>({ ask: "any" });
export const proposeDeadline: typeof C.proposeDeadline = lookOp("propose_deadline", parseProposeDeadline);

// ---- local facts ----

export const parseActOnLocalFact = parser<Args<typeof C.actOnLocalFact>>({
  path: "text",
  act: "text",
  value: "any",
  how: "text",
});
export const actOnLocalFact: typeof C.actOnLocalFact = authoredOp("act_on_local_fact", parseActOnLocalFact);

export const parseLocalFact = parser<Args<typeof C.localFact>>({ path: "text" });
export const localFact: typeof C.localFact = lookOp("local_fact", parseLocalFact);

export const parsePageArgs = parser<Args<typeof C.factsDue>>({ after: "text?", limit: "number" });
export const factsDue: typeof C.factsDue = lookOp("facts_due", parsePageArgs);
// It answers administrators only, and the assistant never administers.
// canon:74nses — An act the caller's class would be refused is not offered to that class
export const rulesDue: typeof C.rulesDue = lookOp("rules_due", parsePageArgs, ["interface"]);

// ---- recurrences ----

export const parseHoldRecurrence = parser<Args<typeof C.holdRecurrence>>({
  body: "text",
  rule: "text",
  start: "text",
  zone: "text",
  from: "any",
});
export const holdRecurrence: typeof C.holdRecurrence = authoredOp("hold_recurrence", parseHoldRecurrence, REVERSIBLE);

export const parseWithdrawRecurrence = parser<Args<typeof C.withdrawRecurrence>>({
  recurrence: "text",
  reason: "text",
});
export const withdrawRecurrence: typeof C.withdrawRecurrence = authoredOp(
  "withdraw_recurrence",
  parseWithdrawRecurrence,
);

export const parseExpectedMeetings = parser<Args<typeof C.expectedMeetings>>({
  sight: "text",
  body: "text",
  from: "text",
  to: "text",
});
export const expectedMeetings: typeof C.expectedMeetings = lookOp("expected_meetings", parseExpectedMeetings, [
  "interface",
  "assistant",
  "scheduler",
]);

// ---- what the assistant proposes ----

// canon:ab57jr — Machine words are labeled as the machine's until a member keeps them
export const proposeToTime: typeof C.proposeToTime = must(
  declareOp<
    Proposed<C.TimeProposal>,
    "one",
    { readonly proposal: WorkProposalId } & Unchecked,
    C.ArgumentsMalformed | CitationRefused | C.EventUnknown | C.EntityUnknown | C.PassageUnknown,
    ProposeNature
  >({
    owner: PACKAGE_NAME,
    name: "propose_to_time",
    classes: ["interface", "assistant"],
    applies: "one",
    target: null,
    dryRun: false,
    nature: "propose",
    parse: parseProposed,
    model: MODEL_USES.propose_to_time,
  }),
  "the op propose_to_time",
);

export const openTimeProposals: typeof C.openTimeProposals = lookOp("open_time_proposals", parseOpenProposalsAsked);

export const acceptTimeProposal: typeof C.acceptTimeProposal = authoredOp(
  "accept_time_proposal",
  parseAcceptance<C.TimeProposal>,
  OBSERVATION,
);

export const setAsideTimeProposal: typeof C.setAsideTimeProposal = authoredOp(
  "set_aside_time_proposal",
  parseSettingAside,
);

/** The one kind of work time asks for: a proposal in time, received by `proposeToTime`. Taking one up never has a
 *  member vouch for a legal or authored statement. */
export const TIME_WORK_KIND: WorkKind<JsonValue, C.TimeProposal> = must(
  declareWorkKind<JsonValue, C.TimeProposal>("time_proposal", proposeToTime, false),
  "the work kind time_proposal",
);
