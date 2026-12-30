// The same case, stating beside that an office didn't follow a rule in one act: the made-up rule and list of the place of
// tests, the contract, the calendar of the board's sittings and the minutes of the one sitting, each with its text.
import assert from "node:assert/strict";
import { get, profileId, ruleList } from "@civicsmith/found-jurisdictions";
import { type Extent, readExtent } from "@civicsmith/found-passages";
import { canonicalJson, type Id, type JsonValue, type Sha256Hex } from "@civicsmith/kernel-grammar";
import type { CaseDocument } from "@civicsmith/slice-case-document";
import { actCalled, type RuleGiven, stateRule } from "@civicsmith/slice-case-facts";
import { readStatedParts, writeExtractedText } from "@civicsmith/slice-case-judging";
import { ANA, AT, caseOf, keep, material } from "./case.ts";

type Named = CaseDocument["determinations"][number]["act"]["named"];

const LIST = "port-ellery-contracts-over-50000";
const PLACE = "test-port-ellery";
const DAY = "2026-03-03";
const PAGES = {
  contract: [
    "Contract 2026-24 between the Town and Dray and Sons, for the quay.",
    "The Supplier is a private company.",
    "The total price of the works is £72,000.",
    "Awarded and signed on 3 March 2026.",
  ],
  calendar: ["Calendar of sittings of the Selectboard from 1 January 2017, made on 1 April 2026.", "10 February 2026"],
  minutes: ["Minutes of the sitting of 10 February 2026, confirmed.", "Item 1. The harbour lights are mended."],
} as const;
type Of = keyof typeof PAGES;
const pageOf = (page: number): Extent => {
  const made = readExtent({ kind: "pdf-page", ref: `page ${page + 1}`, page });
  return made.ok ? made.extent : assert.fail("no extent");
};

/** The case with one determination on its finding of the lease: that the office of `named` didn't follow the rule in that
 *  act, which is of 3 March 2026. */
export function ruledCase(named: Named): CaseDocument {
  const [held, profile] = [ruleList(LIST), profileId(PLACE)];
  assert.ok(held !== null && profile !== null);
  const jsonOf = (value: unknown): string => canonicalJson(value as JsonValue);
  const [listText, placeText] = [jsonOf(held.holds), jsonOf(get(profile))];
  const [list, place] = [keep(listText), keep(placeText)];
  assert.equal(list, held.sha256);
  const shas = Object.fromEntries((Object.keys(PAGES) as Of[]).map((of) => [of, keep(`the ${of}`)])) as Record<
    Of,
    Sha256Hex
  >;
  const read = (of: Of, page: number, words: string) =>
    ({ passage: { document: shas[of], extent: pageOf(page) }, words, text: "own" }) as const;
  const laidOf = (of: Of, as: string, marks: readonly ReturnType<typeof read>[], dated: string | null) =>
    ({ document: shas[of], as, marks, copy: "B", had: "from_body", dated }) as const;
  const signed = read("contract", 3, "signed on 3 March 2026");
  const laid = (page: number, words: string, sums: object | null) => ({
    ...{ laid: "a", of: laidOf("contract", "signed_contract", [signed], null), shows: read("contract", page, words) },
    ...{ day: null, votes: null, elsewhere: [], through: "whole", sums },
  });
  const look = {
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
        ...{ year: null, begins: "2017-01-01", reaches: "2026-04-01" },
      },
    ],
    held: [
      {
        day: "2026-02-10",
        of: laidOf("minutes", "confirmed_minutes", [read("minutes", 0, PAGES.minutes[0])], null),
        ...{ through: "whole", named: [] },
      },
    ],
    terms: [
      { term: "other_party", read: read("contract", 0, "Dray and Sons") },
      { term: "contract_number", read: read("contract", 0, "2026-24") },
    ],
  };
  const answer = (question: string, over: object) => ({
    ...{ question, laid: [], looks: [], keeper: [], unread: [], removed: false, ...over },
  });
  const sums = { each: [{ read: read("contract", 2, "£72,000"), said: null }], through: "whole" };
  const parts = readStatedParts(
    {
      determinations: [{ rules: [{ list: { sha256: list }, by: { place: { sha256: place } } }] }],
    } as unknown as CaseDocument,
    (path) => (path === `lists/${list}.json` ? listText : path === `places/${place}.json` ? placeText : null),
  );
  const act = { what: actCalled(named), office: named.office.name ?? "" };
  const rule = stateRule(
    {
      norm: "LAW-2026-0001-contracts" as Id<string>,
      ...{ title: held.title, citedAs: held.citation, portion: null, heldIn: [] },
      words: (held.holds as unknown as { readonly rule: { readonly text: string } }).rule.text,
      inForce: { answer: "in_force", because: "its own text" },
      binding: { answer: "binds", body: "Port Ellery", because: "it is the town's own bylaw" },
    },
    {
      asked: {
        list: held.holds,
        stands: {
          ...{ inForce: { reads: "yes" }, binds: { reads: "yes" }, overriding: [] },
          laws: { town_contracts_act: { reads: "yes" } },
        },
        answers: [
          answer("over_limit", { laid: [laid(2, "The total price of the works is £72,000.", sums)] }),
          answer("approved_first", { looks: [look] }),
          answer("named_in_order", { looks: [look] }),
          answer("with_public_body", { laid: [laid(1, "The Supplier is a private company.", null)] }),
        ],
        by: { place: [...parts.places.values()][0], corrected: [], level: "city", act: { first: DAY, last: DAY } },
      },
      ...{ comes: "not_followed", list, place: { profile: PLACE, sha256: place }, actShownBy: [signed] },
      dated: [{ document: shas.calendar, read: read("calendar", 0, "made on 1 April 2026") }],
      leftOut: [],
    } as unknown as RuleGiven,
    act,
    (sha) => sha as Sha256Hex,
  );
  assert.ok(rule !== null, "an outcome is stated");
  const plain = caseOf();
  const papers = (Object.keys(PAGES) as Of[]).map((of, place) => {
    const text = keep(writeExtractedText(PAGES[of].map((words, page) => ({ extent: pageOf(page), text: words }))));
    return material(shas[of], `INFO-2026-00${place + 11}-${of}`, `The ${of}`, text);
  });
  return {
    ...plain,
    materials: [...plain.materials, ...papers],
    determinations: [
      {
        determination: "DETR-2026-2k7m2p9qa3xtn6bw" as Id<"DETR">,
        act: { ...act, named, when: null, actedBy: [] },
        rests: [{ from: "this_case", finding: "lease" }],
        ...{ norms: [], rules: [{ ...rule, rows: [] }], cause: "not_established", effect: null, by: ANA, at: AT },
      },
    ],
  };
}
