// A rule as a case states it, by the made-up list of the place of tests, of which nothing was laid before any question:
// whole by its form and its files, and undetermined; and the determination of an act that states it.
import assert from "node:assert/strict";
import { get, profileId, ruleList } from "@civicsmith/found-jurisdictions";
import { canonicalJson, type Id, type JsonValue, type Sha256Hex, sha256 } from "@civicsmith/kernel-grammar";
import type { CaseDetermination, CaseRule } from "@civicsmith/slice-case-document";
import { stateRule } from "@civicsmith/slice-case-facts";
import { readStatedParts } from "@civicsmith/slice-case-judging";
import { findingKey } from "../../src/chain.ts";

const held = ruleList("port-ellery-contracts-over-50000");
const profile = profileId("test-port-ellery");
assert.ok(held !== null && profile !== null);
const place = canonicalJson(get(profile) as unknown as JsonValue);
const ACT = { what: "the signing of the harbor lease", office: "the Port Board" };
export const RULE = "LAW-2026-0001-contracts" as Id<string>;

const ruled = ((): CaseRule => {
  const at = { list: { sha256: held.sha256 }, by: { place: { sha256: sha256(place) } } };
  const files = new Map([
    [`lists/${held.sha256}.json`, canonicalJson(held.holds)],
    [`places/${sha256(place)}.json`, place],
  ]);
  const parts = readStatedParts({ determinations: [{ rules: [at] }] } as never, (path) => files.get(path) ?? null);
  const [[list], [by]] = [[...parts.lists.values()], [...parts.places.values()]];
  assert.ok(list !== undefined && by !== undefined);
  const made = stateRule(
    {
      ...{ norm: RULE, title: held.title, citedAs: held.citation, portion: null, words: list.rule.text, heldIn: [] },
      inForce: { answer: "in_force", because: "its own text" },
      binding: { answer: "binds", body: "Port Ellery", because: "it is the town's own bylaw" },
    },
    {
      asked: {
        list,
        stands: {
          inForce: { reads: "yes" },
          binds: { reads: "yes" },
          overriding: [],
          laws: { town_contracts_act: { reads: "yes" } },
        },
        answers: list.questions.map(({ question }) => ({
          ...{ question, laid: [], looks: [], keeper: [], unread: [], removed: false },
        })),
        by: { place: by, corrected: [], level: "city", act: null },
      },
      comes: "undetermined",
      ...{ list: held.sha256 as Sha256Hex, place: { profile, sha256: sha256(place) } },
      ...{ actShownBy: [], dated: [], leftOut: [] },
    },
    ACT,
    (sha) => sha as Sha256Hex,
  );
  assert.ok(made !== null);
  return { ...made, rows: [] };
})();
/** The rule by a list that no release ships as it is named. */
export const byAnotherList = (): CaseRule => {
  const other = sha256("a list that was corrected since");
  return { ...ruled, list: { ...(ruled as { readonly list: object }).list, sha256: other } } as CaseRule;
};
/** The same as stated of a norm that the record holds, by how that is cited. */
export const ruledBy = (norm: string, citedAs: string): CaseRule =>
  ({ ...ruled, norm, title: citedAs, citedAs }) as unknown as CaseRule;
/** What the case of a finding determines of the act by that rule. */
export const determinedOn = (question: string, rule: CaseRule = ruled): CaseDetermination =>
  ({
    determination: "DETR-2026-2k7m2p9qa3xtn6bw",
    act: {
      ...{ ...ACT, when: null, actedBy: [] },
      named: {
        ...{ kind: "signing", days: null, office: { name: ACT.office, numbers: [] }, concerned: [], parties: [] },
        ...{ within: null, rows: [], settles: false },
      },
    },
    rests: [{ from: "this_case", finding: findingKey(question) }],
    ...{ norms: [], rules: [rule], cause: "not_established", effect: null },
    ...{ by: { level: "team" }, at: "2026-01-01T00:00:00Z" },
  }) as unknown as CaseDetermination;
