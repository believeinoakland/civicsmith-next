// A case that states of one rule that it was not followed, whole: the made-up rule and list of the place of tests, a
// contract, the calendar of the board's sittings and the minutes of the one sitting, each with its text.

import assert from "node:assert/strict";
import { get, profileId, ruleList } from "@civicsmith/found-jurisdictions";
import type {
  ActNamed,
  AnswerGiven,
  DocumentLaid,
  Laid,
  RecordLooked,
  WordsRead,
} from "@civicsmith/found-rule-questions";
import { canonicalJson, type Id, type JsonValue, type Sha256Hex } from "@civicsmith/kernel-grammar";
import type { CaseDetermination, CaseDocument, CaseRule } from "@civicsmith/slice-case-document";
import { actCalled, type RuleGiven, type RuleNamed, stateRule, thingCalled } from "@civicsmith/slice-case-facts";
import { readStatedParts, writeExtractedText } from "@civicsmith/slice-case-judging";
import {
  ANA,
  caseOf,
  determined,
  evidence,
  extent,
  inOrder,
  instant,
  keep,
  leaseDocument,
  material,
  minutes,
} from "./support.ts";

const held = ruleList("port-ellery-contracts-over-50000");
const id = profileId("test-port-ellery");
assert.ok(held !== null && id !== null);
export const LIST = held;
const jsonOf = (value: unknown): string => canonicalJson(value as JsonValue);
export const PLACE_TEXT = jsonOf(get(id));
export const PLACE = keep(PLACE_TEXT);
/** What a case carries for its rules: the list, and the profile of its place. */
export const FILES: ReadonlyMap<string, string> = new Map([
  [`lists/${keep(jsonOf(held.holds))}.json`, jsonOf(held.holds)],
  [`places/${PLACE}.json`, PLACE_TEXT],
]);

/** The words of each document, a page a unit. */
export const PAGES = {
  contract: [
    "Contract 24-118 between the Town and Dray and Sons, for the quay.",
    "The Supplier is a private company.",
    "The total price of the works is £72,000.",
    "Signed on 3 March 2026.",
  ],
  calendar: ["Calendar of sittings of the Selectboard from 1 January 2017, made on 1 April 2026.", "10 February 2026"],
  minutes: ["Minutes of the sitting of 10 February 2026, confirmed.", "Item 1. The harbour lights are mended."],
} as const;
export type Named = keyof typeof PAGES;
export type Pages = Readonly<Record<Named, readonly string[]>>;
export const SHAS: Readonly<Record<Named, Sha256Hex>> = {
  contract: keep("%PDF the contract"),
  calendar: keep("%PDF the calendar"),
  minutes: keep("%PDF the minutes of 10 February"),
};
const pageOf = (page: number) => extent({ kind: "pdf-page", ref: `page ${page + 1}`, page });
export const textOf = (pages: readonly string[]): string =>
  writeExtractedText(pages.map((text, page) => ({ extent: pageOf(page), text })));

export const read = (of: Named, page: number, words: string): WordsRead<Sha256Hex> => ({
  passage: { document: SHAS[of], extent: pageOf(page) },
  words,
  text: "own",
});
const laidOf = (of: Named, as: string, marks: readonly WordsRead<Sha256Hex>[], dated: string | null) =>
  ({ document: SHAS[of], as, marks, copy: "B", had: "from_body", dated }) satisfies DocumentLaid<Sha256Hex>;
export const contractLaid = (page: number, words: string, over: Partial<Laid<Sha256Hex>> = {}): Laid<Sha256Hex> => ({
  laid: "a",
  of: laidOf("contract", "signed_contract", [read("contract", 3, "Signed on 3 March 2026")], null),
  shows: read("contract", page, words),
  day: null,
  votes: null,
  elsewhere: [],
  through: "whole",
  sums: null,
  ...over,
});
/** Every sum of money in the contract. */
export const SUMS = { each: [{ read: read("contract", 2, "£72,000"), said: null }], through: "whole" } as const;
/** A look through the board's sittings, in which nothing names the contract. */
export const look = (over: Partial<RecordLooked<Sha256Hex>> = {}): RecordLooked<Sha256Hex> => ({
  looked: "a",
  listed: [
    {
      of: laidOf("calendar", "calendar_of_sittings", [read("calendar", 0, "Calendar of sittings")], "2026-04-01"),
      through: "whole",
      days: [
        { day: "2017-01-01", read: read("calendar", 0, "1 January 2017") },
        { day: "2026-04-01", read: read("calendar", 0, "1 April 2026") },
        { day: "2026-02-10", read: read("calendar", 1, "10 February 2026") },
      ],
      year: null,
      begins: "2017-01-01",
      reaches: "2026-04-01",
    },
  ],
  held: [
    {
      day: "2026-02-10",
      of: laidOf("minutes", "confirmed_minutes", [read("minutes", 0, PAGES.minutes[0])], null),
      through: "whole",
      named: [],
    },
  ],
  terms: [
    { term: "other_party", read: read("contract", 0, "Dray and Sons") },
    { term: "contract_number", read: read("contract", 0, "24-118") },
  ],
  ...over,
});
const answer = (question: string, over: Partial<AnswerGiven<Sha256Hex>>): AnswerGiven<Sha256Hex> => ({
  question,
  laid: [],
  looks: [],
  keeper: [],
  unread: [],
  removed: false,
  ...over,
});
export const ANSWERS: readonly AnswerGiven<Sha256Hex>[] = [
  answer("over_limit", {
    laid: [contractLaid(2, "The total price of the works is £72,000.", { sums: SUMS })],
  }),
  answer("approved_first", { looks: [look()] }),
  answer("named_in_order", { looks: [look()] }),
  answer("with_public_body", { laid: [contractLaid(1, "The Supplier is a private company.")] }),
];

const CONTRACT_NAMED = {
  name: "Contract 24-118",
  numbers: [{ scheme: "port-ellery/contract/##-###", value: "24-118" }],
};
/** The signing, as its details tell it, and as Civicsmith calls it by them. */
export const NAMED: ActNamed = {
  ...{ kind: "signing", days: { first: "2026-03-03", last: "2026-03-03" }, concerned: [CONTRACT_NAMED], parties: [] },
  office: { name: "the Town Clerk", numbers: [{ scheme: "port-ellery/office/word", value: "town-clerk" }] },
  ...{ within: null, rows: [], settles: true },
};
export const ACT = { what: actCalled(NAMED), office: "the Town Clerk" };
/** The act and the office as the statement of a rule names them. */
const SAID = { what: ACT.what, office: thingCalled(NAMED.office) };
const rule = held.holds as unknown as { readonly rule: { readonly text: string } };
/** The rule as a case states it, by the one way there is. */
export function stated(given: Partial<RuleGiven> = {}, act = SAID, named: Partial<RuleNamed> = {}): CaseRule {
  const made = stateRule(
    {
      norm: "LAW-2026-0001-contracts" as Id<string>,
      title: held?.title ?? "",
      citedAs: held?.citation ?? "",
      portion: null,
      words: rule.rule.text,
      heldIn: [],
      inForce: { answer: "in_force", because: "its own text" },
      binding: { answer: "binds", body: "Port Ellery", because: "it is the town's own bylaw" },
      ...named,
    },
    {
      asked: {
        list: held?.holds as never,
        stands: {
          inForce: { reads: "yes" },
          binds: { reads: "yes" },
          overriding: [],
          laws: { town_contracts_act: { reads: "yes" } },
        },
        answers: ANSWERS,
        by: { place: placeRead, corrected: [], level: "city", act: { first: "2026-03-03", last: "2026-03-03" } },
      },
      comes: "not_followed",
      list: held?.sha256 as Sha256Hex,
      place: { profile: "test-port-ellery", sha256: PLACE },
      actShownBy: [read("contract", 3, "Signed on 3 March 2026")],
      dated: [{ document: SHAS.calendar, read: read("calendar", 0, "made on 1 April 2026") }],
      leftOut: [],
      ...given,
    },
    act,
    (sha) => sha as Sha256Hex,
  );
  assert.ok(made !== null, "an outcome is stated");
  return { ...made, rows: [] };
}

/** The case that states these rules of one act on its finding on the lease. */
export function ruled(
  rules: readonly CaseRule[] = [STATED],
  over: Partial<CaseDetermination> = {},
  pages: Partial<Pages> = {},
): CaseDocument {
  const papers = (Object.keys(SHAS) as Named[]).map((of, i) =>
    material(SHAS[of], `INFO-2026-001${i}-${of}`, {
      title: `The ${of}`,
      text: keep(textOf(pages[of] ?? PAGES[of])),
      selfAttested: { by: ANA, at: instant(), reason: "The clerk's page is in no archive" },
    }),
  );
  const one = {
    ...determined,
    act: { ...ACT, named: NAMED, when: null, actedBy: [] },
    rests: [{ from: "this_case", finding: "lease" }],
    norms: [],
    rules,
    cause: "not_established",
    effect: null,
    ...over,
  } as unknown as CaseDetermination;
  return caseOf({ materials: inOrder(minutes(), leaseDocument(), ...papers), determinations: [one] });
}
const placeRead = placeOf(held.sha256 as Sha256Hex, PLACE);
/** A place as its profile's file gives it. */
export function placeOf(list: Sha256Hex, sha: Sha256Hex): RuleGiven["asked"]["by"]["place"] {
  const named = { determinations: [{ rules: [{ list: { sha256: list }, by: { place: { sha256: sha } } }] }] };
  const parts = readStatedParts(named as unknown as CaseDocument, (path) =>
    path.startsWith("places/") ? new TextDecoder().decode(evidence.get(sha)) : null,
  );
  return [...parts.places.values()][0] as RuleGiven["asked"]["by"]["place"];
}
export const STATED = stated();
/** The rule with something of it changed after it was stated, as somebody who alters a case would. */
export const altered = (over: object): CaseRule => ({ ...STATED, ...over }) as CaseRule;

/** The other rule of that place, by which a complaint is answered within ten business days: answered here on the
 *  eleventh, by the calendar of this profile. */
export function byCalendar(profile: string): CaseRule {
  const other = ruleList("port-ellery-answers-to-complaints");
  assert.ok(other !== null);
  const sha = keep(profile);
  keep(jsonOf(other.holds));
  const text = (other.holds as unknown as { readonly rule: { readonly text: string } }).rule.text;
  const shown = (words: string): Laid<Sha256Hex> => ({
    ...contractLaid(1, words),
    of: { ...laidOf("minutes", "complaints_register", [read("minutes", 1, REGISTER)], null) },
    shows: read("minutes", 1, words),
    through: null,
  });
  return stated(
    {
      asked: {
        list: other.holds as never,
        stands: { inForce: { reads: "yes" }, binds: { reads: "yes" }, overriding: [], laws: {} },
        answers: [
          answer("received", { laid: [shown("Complaint 14, received on 2 February 2026.")] }),
          {
            ...answer("answered_in_time", { laid: [shown("Complaint 14, answered on 14 February 2026.")] }),
          },
        ],
        by: { place: placeOf(other.sha256 as Sha256Hex, sha), corrected: [], level: "city", act: null },
      },
      comes: "undetermined",
      list: other.sha256 as Sha256Hex,
      place: { profile: "test-port-ellery", sha256: sha },
      actShownBy: [],
      dated: [],
    },
    SAID,
    { words: text, title: other.title, citedAs: other.citation },
  );
}
export const REGISTER =
  "Register of complaints. Complaint 14, received on 2 February 2026. Complaint 14, answered on 14 February 2026.";
