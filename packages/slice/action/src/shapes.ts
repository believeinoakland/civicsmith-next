// The shapes action's arguments have, read from outside. A reader checks only what each argument is; what it holds is
// judged by the act itself.
import type { ArgumentsMalformed } from "@civicsmith/kernel-authority";
import type { Outcome } from "@civicsmith/kernel-grammar";
import type { ActionProposal } from "../contract.ts";
import { accept, refuse } from "./outcome.ts";
import { isObject, isText } from "./values.ts";

export type Check = (value: unknown) => boolean;
type Fields = Readonly<Record<string, Check>>;

export const text: Check = isText;
export const number: Check = (value) => typeof value === "number" && Number.isFinite(value);
export const flag: Check = (value) => typeof value === "boolean";
export const word =
  (...words: readonly string[]): Check =>
  (value) =>
    typeof value === "string" && words.includes(value);
export const orNull =
  (check: Check): Check =>
  (value) =>
    value === null || check(value);
export const list =
  (check: Check, least = 0): Check =>
  (value) =>
    Array.isArray(value) && value.length >= least && value.length <= 1000 && value.every(check);
export const either =
  (...checks: readonly Check[]): Check =>
  (value) =>
    checks.some((check) => check(value));
/** An object holding exactly the fields named. */
export const record =
  (fields: Fields): Check =>
  (value) =>
    isObject(value) &&
    Object.keys(value).every((key) => Object.hasOwn(fields, key)) &&
    Object.entries(fields).every(([key, check]) => Object.hasOwn(value, key) && check(value[key]));
/** Any JSON value, whose form its own reader judges. */
export const json: Check = (value) => value !== undefined;
const yes = word;
const some = orNull;

export const wording = record({
  words: text,
  drafted: (value) => value === null || (isObject(value) && isText(value.draft) && flag(value.edited)),
});
const day = text;
const when: Check = (value) => isText(value) || isObject(value);
export const ownedBy = word("them", "us", "undetermined");
export const tier = word("file_freely", "file_with_caution", "not_without_counsel", "undetermined");
export const kindOfPressure = word("legal", "retaliation", "discrediting", "other");
export const held = either(record({ document: text }), record({ account: wording }));
export const pressure = record({ kind: kindOfPressure, note: wording });

export const addressee = either(
  record({ is: yes("office"), office: text }),
  record({ is: yes("press"), role: text, outlet: text, name: some(text) }),
  record({ is: yes("organization", "civic_team"), role: text, of: text }),
  record({ is: yes("audience"), described: wording }),
  record({ is: yes("undetermined"), why: wording }),
);
export const rests = list(
  record({
    on: either(
      record({ determination: text }),
      record({ success: text }),
      record({ question: text }),
      record({ document: text }),
    ),
    as: yes("rests_on", "advances"),
  }),
);
const ground = either(
  record({ ground: yes("legal_deadline"), cites: wording, day }),
  record({ ground: yes("irreversible_act"), what: wording, when: wording }),
);
export const law = record({ level: text, citation: wording, norm: some(text) });
export const seeks = list(record({ progression: text, of: text, stage: text }));
export const countedFrom = either(record({ at: when }), record({ event: text }));

export const STATES: Fields = {
  project: some(text),
  kind: text,
  name: wording,
  asks: some(wording),
  to: addressee,
  rests,
  claimsBreach: flag,
  override: some(record({ ground, reason: wording })),
  replyOwed: some(flag),
  follows: some(record({ action: text, entry: some(text) })),
  forStep: some(text),
};
export const change = either(
  record({ set: yes("name"), name: wording }),
  record({ set: yes("asks"), asks: some(wording) }),
  record({ set: yes("to"), to: addressee }),
  record({ set: yes("copied"), copied: list(text) }),
  record({ set: yes("partners"), partners: list(record({ role: text, of: text })) }),
  record({ set: yes("contact"), contact: some(text) }),
  record({
    set: yes("press"),
    terms: some(
      record({
        record: yes("on_record", "background", "off_record"),
        embargoUntil: some(text),
        releaseAt: some(text),
      }),
    ),
  }),
  record({ set: yes("seeks"), seeks }),
  record({ set: yes("stake"), stake: some(wording) }),
  record({ set: yes("rests"), rests }),
);
export const reasonedChange = either(
  record({ set: yes("tier"), tier }),
  record({ set: yes("laws"), laws: list(law) }),
  record({ set: yes("claims_breach"), claims: flag, ground: some(ground) }),
  record({ set: yes("confidential"), confidential: flag }),
  record({ set: yes("reply_owed"), owed: flag }),
);
export const move = either(
  record({
    to: yes("resolved"),
    as: yes("complied", "denied", "escalated", "withdrawn", "completed"),
    outcome: some(wording),
  }),
  record({ to: yes("active", "awaiting", "abandoned") }),
);

export const receipt = record({ at: when, how: yes("received", "served"), means: text, on: some(text), held });
export const clock = record({ says: wording, basis: json, owedBy: ownedBy, law: some(text), proposed: some(text) });
export const SENT: Fields = {
  action: text,
  at: when,
  by: text,
  held,
  stage: some(yes("request", "fee_waiver_request", "reconsideration")),
  spokenBy: some(text),
  answers: some(text),
  receipt: some(receipt),
  next: some(clock),
};
export const RECEIVED: Fields = {
  action: text,
  at: when,
  saidBy: either(yes("addressee"), record({ other: text }), record({ undetermined: wording })),
  came: yes("to_us", "found_elsewhere"),
  held,
  answers: some(text),
  stage: some(
    yes(
      "acknowledgment",
      "fee_estimate",
      "fee_waiver_decision",
      "extension",
      "production",
      "denial",
      "reconsideration_decision",
    ),
  ),
  decided: some(
    record({
      outcome: yes("granted", "denied", "partial", "reversed", "affirmed", "none_stated"),
      officeSays: some(text),
      status: some(text),
      exemptions: some(text),
      noneExists: flag,
    }),
  ),
  fee: some(record({ amount: text, currency: text, basis: some(text), revises: some(text) })),
  pressure: some(pressure),
  next: some(clock),
};
const bearing = yes("new_evidence", "disputed_without_evidence", "not_addressed");
export const claims = list(record({ claim: text, bearing, note: some(wording) }));
export const settled = either(
  record({ met: day }),
  record({ waived: (value) => value === true }),
  record({ open: (value) => value === true }),
);
export const stands = yes(
  ...["pending", "possibly_overdue", "overdue", "met", "met_late", "waived", "nothing_owed", "taken_back"],
  "undetermined",
);

export const holdOn = either(
  record({ action: text }),
  record({ entry: text }),
  record({ case: text, project: text }),
  record({ project: text }),
);
export const holdFrom = either(record({ entry: text }), record({ filing: text }), record({ pressure: text }));
export const expunged = list(
  either(record({ act: text }), record({ proposal: text }), record({ entry: text }), record({ pressure: text })),
  1,
);
export const demandGround = either(
  record({ ground: yes("unlawful_to_hold", "confidential") }),
  record({ ground: yes("court_order"), order: text }),
  record({ ground: yes("lawful_demand"), demandKind: text, demand: text }),
);

export const PROPOSES = ["laws", "tier", "seeks", "clock", "layout"] as const;
const proposal = either(
  record({
    action: text,
    propose: yes("laws"),
    laws: list(record({ level: text, citation: text, norm: some(text) }), 1),
    why: text,
  }),
  record({
    action: text,
    propose: yes("tier"),
    tier: yes("file_freely", "file_with_caution", "not_without_counsel"),
    why: text,
  }),
  record({ action: text, propose: yes("seeks"), seeks, why: text }),
  record({
    action: text,
    propose: yes("clock"),
    entry: some(text),
    says: text,
    basis: json,
    owedBy: ownedBy,
    law: some(text),
  }),
  record({
    action: text,
    propose: yes("layout"),
    entry: text,
    claims: list(record({ claim: text, bearing, note: some(text) }), 1),
  }),
);
export const parseProposal = (value: unknown): value is ActionProposal => proposal(value);

/** A parser for arguments of the given fields: an object holding each and nothing else. A field left out that may be
 *  `null` reads `null`, but for one whose own reader judges it. */
export function parser<A>(fields: Fields): (input: unknown) => Outcome<A, ArgumentsMalformed> {
  return (input) => {
    if (!isObject(input) || Object.keys(input).some((key) => !Object.hasOwn(fields, key)))
      return refuse("arguments_malformed");
    const out: Record<string, unknown> = {};
    for (const [key, check] of Object.entries(fields)) {
      const given = input[key] === undefined && check !== json && check(null) ? null : input[key];
      if (given === undefined || !check(given)) return refuse("arguments_malformed");
      out[key] = given;
    }
    return accept(out as A);
  };
}
