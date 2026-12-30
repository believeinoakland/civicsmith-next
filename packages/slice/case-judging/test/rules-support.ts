// A case that states of one rule that it was not followed, whole: the made-up rule and list of the place of tests, a
// contract, the calendar of the board's sittings and the minutes of the one sitting, each with its text.

import assert from "node:assert/strict";
import { get, profileId, ruleList } from "@civicsmith/found-jurisdictions";
import type { AnswerGiven, DocumentLaid, Laid, RecordLooked, WordsRead } from "@civicsmith/found-rule-questions";
import { canonicalJson, type Id, type JsonValue, type Sha256Hex } from "@civicsmith/kernel-grammar";
import type { CaseDetermination, CaseDocument, CaseRule } from "@civicsmith/slice-case-document";
import { type Material, type RuleGiven, stateRule } from "@civicsmith/slice-case-facts";
import { readStatedParts, type StatedParts, writeExtractedText } from "../contract.ts";
import { caseOf, determination, digest, document, extent, inOrder, namedOf } from "./support.ts";

const held = ruleList("port-ellery-contracts-over-50000");
const id = profileId("test-port-ellery");
assert.ok(held !== null && id !== null);
export const LIST = held;
const jsonOf = (value: unknown): string => canonicalJson(value as JsonValue);
export const PLACE_TEXT = jsonOf(get(id));
export const PLACE = digest(PLACE_TEXT);
export const LIST_AT = `lists/${held.sha256}.json`;
export const PLACE_AT = `places/${PLACE}.json`;
/** The files a case carries for its rules. */
export const FILES: ReadonlyMap<string, string> = new Map([
  [LIST_AT, jsonOf(held.holds)],
  [PLACE_AT, PLACE_TEXT],
]);
const readParts = (doc: CaseDocument, files: ReadonlyMap<string, string>): StatedParts =>
  readStatedParts(doc, (path) => files.get(path) ?? null);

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
  contract: digest("the contract"),
  calendar: digest("the calendar"),
  minutes: digest("the minutes of 10 February"),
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

export const ACT = { what: "the signing of contract 24-118", office: "the Town Clerk" };
const rule = held.holds as unknown as { readonly rule: { readonly text: string } };
/** The rule as a case states it, by the one way there is. */
export function stated(given: Partial<RuleGiven> = {}, act = ACT): CaseRule {
  const made = statedIfSo(given, act);
  assert.ok(made !== null, "an outcome is stated");
  return made;
}
/** The same, and `null` where the outcome given isn't what comes out. */
export function statedIfSo(given: Partial<RuleGiven> = {}, act = ACT): CaseRule | null {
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
  return made === null ? null : { ...made, rows: [] };
}

const paper = (of: Named, over: Parameters<typeof document>[2] = {}): Material =>
  document(SHAS[of], `INFO-2026-00${11 + Object.keys(SHAS).indexOf(of)}-${of}`, {
    title: `The ${of}`,
    text: digest(textOf(PAGES[of])),
    ...over,
  });
/** The case that states these rules of one act on its finding. */
export function ruled(
  rules: readonly CaseRule[] = [STATED],
  over: Partial<CaseDetermination> = {},
  papers: Partial<Record<Named, Parameters<typeof document>[2]>> = {},
): CaseDocument {
  const plain = caseOf();
  const all = (Object.keys(SHAS) as Named[]).map((of) => paper(of, papers[of]));
  return {
    ...plain,
    materials: inOrder([...plain.materials, ...all]),
    determinations: [
      determination({
        act: { ...ACT, named: namedOf(ACT.office), when: null, actedBy: [] },
        norms: [],
        rules,
        cause: "not_established",
        effect: null,
        ...over,
      }),
    ],
  };
}
const placeRead = [
  ...readParts(
    {
      determinations: [{ rules: [{ list: { sha256: held.sha256 }, by: { place: { sha256: PLACE } } }] }],
    } as unknown as CaseDocument,
    FILES,
  ).places.values(),
][0] as RuleGiven["asked"]["by"]["place"];
export const STATED = stated();
export const partsOf = (doc: CaseDocument, files = FILES): StatedParts => readParts(doc, files);
/** The rule with something of it changed after it was stated, as somebody who alters a case would. */
export const altered = (over: object): CaseRule => ({ ...STATED, ...over }) as CaseRule;
