// One rule of a determination in each of its forms, with everything a rule may state in it somewhere.
import type { QuestionRead, WordsRead } from "@civicsmith/found-rule-questions";
import type { Id, Sha256Hex } from "@civicsmith/kernel-grammar";
import type { OutcomeTold, RuleNamed, WhyNoneStated } from "@civicsmith/slice-case-facts";
import type { CaseDetermination, CaseRule } from "../contract.ts";
import { determination, digest, MINUTES } from "./support.ts";

export const CONTRACT = digest("the contract");
const read = (document: Sha256Hex, words: string, text: WordsRead["text"] = "own"): WordsRead<Sha256Hex> => ({
  passage: { document, extent: { kind: "document", ref: "all of it" } },
  words,
  text,
});
const laid = { day: null, votes: null, elsewhere: [], through: null, sums: null } as const;
const of = (document: Sha256Hex, as: string) =>
  ({ document, as, marks: [], copy: "B", had: "otherwise", dated: null }) as const;
const reads = (question: string, over: Partial<QuestionRead>): QuestionRead => ({
  question,
  reads: "not_known",
  shown: [],
  why: [],
  missing: [],
  gave: [],
  outranked: [],
  brought: [],
  handed: [],
  ...over,
});
const asked = (question: string, asks: string, over: Partial<OutcomeTold["questions"][number]> = {}) => ({
  question,
  asks,
  quotes: [],
  kinds: [{ document: "minutes", calls: "the approved minutes" }],
  record: null,
  ways: [],
  ...over,
});

export const named: RuleNamed = {
  norm: "LAW-2026-0001-contracts" as Id<string>,
  title: "Contracts",
  citedAs: "Code, section 12",
  portion: null,
  words: "No contract over $50,000 is signed before the council approves it.",
  heldIn: [{ document: MINUTES, extent: read(MINUTES, "").passage.extent }],
  inForce: { answer: "in_force", because: "its own text" },
  binding: { answer: "binds", body: "the city", because: "it is the city's own law" },
};
export const none = (code: Exclude<WhyNoneStated, "overridden">, over: Partial<CaseRule> = {}): CaseRule =>
  ({ ...named, none: code, rows: [], ...over }) as CaseRule;

export const VOTE = { key: "vote", speaksOf: "the vote", notLookedAt: ["who signed", "whether it was filed"] } as const;
type States = OutcomeTold["worked"]["states"];
const base = { restsOn: ["in_force", { question: "amount" }], bothWays: [], compares: null } as const;
export const told = (
  states: Partial<States> = { is: "not_followed" },
  over: Partial<OutcomeTold> & Partial<RuleNamed> & Pick<CaseRule, "before"> = {},
): CaseRule =>
  ({
    ...named,
    list: { list: "contracts", version: 3, sha256: digest("the list") },
    part: VOTE,
    questions: [
      asked("amount", "Is it over $50,000?", {
        quotes: ["contract over $50,000"],
        kinds: [{ document: "contract", calls: "the signed contract" }],
      }),
      asked("vote", "Did the council approve it?", { record: "the approved minutes" }),
      asked("hour", "Was it by noon?", { kinds: [], ways: ["by the clock of the clerk", "by the seal"] }),
      asked("notice", "Was notice given?"),
    ],
    stands: {
      inForce: { reads: "yes" },
      binds: { reads: "not_known", why: "rule_untold" },
      overriding: [{ law: "charter", citation: "Charter, section 3" }],
      laws: { charter: { reads: "no" } },
    },
    answers: [
      {
        question: "amount",
        laid: [
          {
            ...laid,
            laid: "laid-1",
            of: { ...of(CONTRACT, "contract"), marks: [read(CONTRACT, "This agreement")], dated: "2026-03-03" },
            shows: read(CONTRACT, "not to exceed $72,000"),
            elsewhere: [read(CONTRACT, "a total of $72,000", "machine")],
            through: "part",
            sums: {
              each: [
                { read: read(CONTRACT, "$72,000"), said: null },
                { read: read(CONTRACT, "$90,000"), said: "The price of another contract" },
              ],
              through: "part",
            },
          },
          { ...laid, laid: "laid-2", of: of(MINUTES, "report"), shows: read(MINUTES, "some $70,000") },
        ],
        looks: [],
        keeper: [],
      },
      {
        question: "vote",
        laid: [
          {
            ...laid,
            laid: "laid-3",
            of: { ...of(MINUTES, "minutes"), dated: "2026-02-10" },
            shows: read(MINUTES, "the motion"),
            day: read(MINUTES, "10 February 2026"),
            votes: {
              inFavor: read(MINUTES, "ayes 5"),
              against: read(MINUTES, "noes 4"),
              present: read(MINUTES, "nine present"),
            },
          },
        ],
        looks: [
          {
            looked: "looked-1",
            listed: [
              {
                of: of(CONTRACT, "minutes"),
                through: "unchecked",
                days: [
                  { day: "2026-02-10", read: read(CONTRACT, "meets on the 10th") },
                  { day: "2026-02-24", read: read(CONTRACT, "meets on the 24th") },
                ],
                year: read(CONTRACT, "Calendar for 2026"),
                begins: "2026-01-01",
                reaches: "2026-03-31",
              },
            ],
            held: [
              {
                day: "2026-02-10",
                of: of(MINUTES, "minutes"),
                through: "whole",
                named: [read(MINUTES, "item 7, 24-118")],
              },
            ],
            terms: [{ term: "number", read: read(CONTRACT, "24-118") }],
          },
        ],
        keeper: [{ ...laid, laid: "laid-4", of: of(MINUTES, "minutes"), shows: read(MINUTES, "no vote was taken") }],
      },
    ],
    leftOut: [{ question: "vote", document: CONTRACT, why: "another_act", says: "it is on another berth" }],
    by: {
      place: { profile: "port-ellery", sha256: digest("the place") },
      corrected: ["2026-02-16"],
      level: "city",
      act: { first: "2026-03-03", last: "2026-03-04" },
      actShownBy: [read(CONTRACT, "signed on the third")],
      dated: [{ document: CONTRACT, read: read(CONTRACT, "dated March 3, 2026") }],
    },
    worked: {
      method: "civicsmith-outcome/1",
      list: "contracts",
      version: 3,
      states: { ...base, ...states },
      stood: [
        { needs: "in_force", reads: "yes" },
        { needs: { law: "charter" }, reads: "no" },
      ],
      reads: [
        reads("amount", {
          reads: "yes",
          shown: [
            {
              reads: "yes",
              value: { figure: { value: "72000", sign: "+", precision: "exact", currency: "USD" } },
              day: null,
              against: { limit: { value: "50000", sign: "+", precision: "exact", currency: "USD" } },
              by: { laid: ["laid-1"] },
            },
          ],
          outranked: ["laid-2"],
        }),
        reads("vote", {
          reads: "no",
          shown: [
            {
              reads: "no",
              value: null,
              day: null,
              against: { day: "2026-03-03" },
              by: { looked: "looked-1", from: "2026-01-03", to: "2026-03-03", held: 1 },
            },
            {
              reads: "no",
              value: { votes: { inFavor: 5, against: 4, outOf: 9 } },
              day: "2026-02-10",
              against: null,
              by: { keeper: "laid-4" },
            },
          ],
          missing: ["2026-02-24"],
          gave: [
            { by: "laid-3", why: "says_nothing", sentences: [] },
            { by: "looked-1", why: "record_incomplete", sentences: [] },
          ],
        }),
        reads("hour", { why: ["left_open"] }),
        reads("notice", { why: ["nothing_laid"] }),
      ],
    },
    reaches: [{ record: "the approved minutes", to: "2026-03-31" }],
    says: "The contract is for $72,000. The rule was not followed.",
    rows: [],
    ...over,
  }) as CaseRule;

export const byRules = (rules: readonly CaseRule[], over: Partial<CaseDetermination> = {}): CaseDetermination =>
  determination({ norms: [], rules, effect: null, ...over });
