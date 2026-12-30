// The two files by which what a case states of a rule is worked out again: held with the edition for good, read from what
// is shipped and from nobody else; and what refuses a case by what it states of a rule or in its members' own words.
import assert from "node:assert/strict";
import { get, profileId, ruleList } from "@civicsmith/found-jurisdictions";
import { canonicalJson, type JsonValue, type Sha256Hex, sha256 } from "@civicsmith/kernel-grammar";
import { type CaseDocument, type CaseRule, writeCaseDocument } from "@civicsmith/slice-case-document";
import { stateRule } from "@civicsmith/slice-case-facts";
import { readStatedParts } from "@civicsmith/slice-case-judging";
import { casesObject } from "@civicsmith/workers-test/cases";
import { caseFileOf, foreseeEdition, nextEdition, ruleFiles, verifyEdition } from "../../contract.ts";
import { restsOf } from "../../src/contents.ts";
import {
  ANA_M,
  at,
  bytesAt,
  caseOf,
  everyRow,
  id,
  newCase,
  PREPARED,
  publish,
  refused,
  revised,
  signed,
  value,
  world,
} from "./support.ts";

const held = ruleList("port-ellery-contracts-over-50000");
const profile = profileId("test-port-ellery");
assert.ok(held !== null && profile !== null);
const LIST = { sha256: held.sha256 as Sha256Hex, text: canonicalJson(held.holds) };
const place = canonicalJson(get(profile) as unknown as JsonValue);
const PLACE = { sha256: sha256(place), text: place };
const PATHS = [`lists/${LIST.sha256}.json`, `places/${PLACE.sha256}.json`] as const;

const ACT = { what: "the signing of the harbor lease", office: "the Port Board" };
const NAMED: CaseDocument["determinations"][number]["act"]["named"] = {
  ...{ kind: "signing", days: null, office: { name: ACT.office, numbers: [] }, concerned: [], parties: [] },
  ...{ within: null, rows: [], settles: false },
};
/** The rule as a case states it where nothing was laid before its questions. */
const RULE: CaseRule = (() => {
  const named = { rules: [{ list: { sha256: LIST.sha256 }, by: { place: { sha256: PLACE.sha256 } } }] };
  const files = new Map<string, string>([
    [PATHS[0], LIST.text],
    [PATHS[1], PLACE.text],
  ]);
  const parts = readStatedParts(
    { determinations: [named] } as unknown as CaseDocument,
    (path) => files.get(path) ?? null,
  );
  const [list] = parts.lists.values();
  const [by] = parts.places.values();
  assert.ok(list !== undefined && by !== undefined);
  const made = stateRule(
    {
      norm: id<string>("LAW-2026-0001-contracts"),
      title: held.title,
      citedAs: held.citation,
      portion: null,
      words: list.rule.text,
      heldIn: [],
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
          question,
          laid: [],
          looks: [],
          keeper: [],
          unread: [],
          removed: false,
        })),
        by: { place: by, corrected: [], level: "city", act: null },
      },
      comes: "undetermined",
      list: LIST.sha256,
      place: { profile, sha256: PLACE.sha256 },
      actShownBy: [],
      dated: [],
      leftOut: [],
    },
    ACT,
    (sha) => sha as Sha256Hex,
  );
  assert.ok(made !== null);
  return { ...made, rows: [] };
})();
type WithOutcome = Exclude<CaseRule, { readonly none: unknown }>;
const altered = (over: Partial<WithOutcome>): CaseRule => ({ ...RULE, ...over }) as CaseRule;

const ruled = (rules: readonly CaseRule[]): Partial<CaseDocument> => ({
  determinations: [
    {
      determination: id<"DETR">("DETR-2026-2k7m2p9qa3xtn6bw"),
      act: { ...ACT, named: NAMED, when: null, actedBy: [] },
      rests: [{ from: "this_case", finding: "lease" }],
      norms: [],
      rules,
      cause: "not_established",
      effect: null,
      by: { level: "name", name: "ana-ruiz" },
      at: PREPARED,
    } as unknown as CaseDocument["determinations"][number],
  ],
});
const AT = { determination: 0, norm: 0 };
/** The rule by a list that is named otherwise, whole as a case of another release has it. */
const list = (over: { readonly list?: string; readonly version?: number; readonly sha256?: Sha256Hex }): CaseRule => {
  const its = RULE as WithOutcome;
  const { sha256: _, ...named } = over;
  return altered({ list: { ...its.list, ...over }, worked: { ...its.worked, ...named } });
};

export const Cases = casesObject({
  // canon:fp4kz9 — What the case file holds
  // canon:k08bds — There is one open checker, built from the same check code Civicsmith runs
  "a case file holds the list and the profile its rule is worked out by, once each, and is the one it was without a rule":
    async (state, env) => {
      const w = await world(state, env);
      const of = newCase(w);
      await publish(w, caseOf(of, ruled([RULE, altered({ portion: "(b)" })])));
      const { manifest } = value(caseFileOf(w.publication, at(of)));
      const listed = manifest.files.filter(({ path }) => /^(?:lists|places)\//.test(path));
      assert.deepEqual(
        listed.map(({ path, sha256: digest }) => [path, digest]),
        [
          [PATHS[0], LIST.sha256],
          [PATHS[1], PLACE.sha256],
        ],
      );
      for (const { sha256: digest, text } of [LIST, PLACE])
        assert.equal(new TextDecoder().decode(await bytesAt(w, digest)), text);
      const plain = newCase(w);
      await publish(w, caseOf(plain));
      const { manifest: without } = value(caseFileOf(w.publication, at(plain)));
      assert.ok(!without.files.some(({ path }) => /^(?:lists|places)\//.test(path)));
    },

  // canon:4v8k5m — A held check is void as soon as anything it covered changes
  // canon:rk77wf — Before a norm's list is published, every sentence of the norm is accounted for, and a second person reads it
  "a list or a profile that isn't shipped now as the case names it refuses it before a signature is read, and nothing is stored":
    async (state, env) => {
      const w = await world(state, env);
      const of = newCase(w);
      const before = everyRow(w);
      const other = sha256("another");
      const elsewhere = altered({
        by: { ...(RULE as WithOutcome).by, place: { ...(RULE as WithOutcome).by.place, sha256: other } },
      });
      for (const [rule, what] of [
        [list({ sha256: other }), "list"],
        [list({ version: 9 }), "list"],
        [list({ list: "no-such-list" }), "list"],
        [elsewhere, "place"],
      ] as const) {
        const doc = caseOf(of, ruled([RULE, { ...rule, portion: "(b)" }]));
        const outdated = [{ at: { determination: 0, norm: 1 }, what }];
        assert.deepEqual(ruleFiles(doc).outdated, outdated);
        const unsigned = { ...(await signed(w, doc)), signature: "" };
        refused(await verifyEdition(w.publication, w.ctx, unsigned, ANA_M), "rule_files_outdated", { outdated });
        refused(foreseeEdition(w.publication, writeCaseDocument(doc), ANA_M), "rule_files_outdated", { outdated });
      }
      assert.deepEqual(everyRow(w), before);
    },

  // canon:mc3h9x — The evidence decides whether a norm was followed; Civicsmith states what it shows, and neither a member nor an AI decides it
  // canon:c02xkd — A member's own words never say whether an office or an official followed a rule
  "an outcome that isn't what the list gives, a list read by another place, and a member's words that accuse refuse it":
    async (state, env) => {
      const w = await world(state, env);
      const of = newCase(w);
      const forged = altered({ says: "The rule was not followed." });
      const oakland = canonicalJson(get(profileId("oakland-alameda") as never) as unknown as JsonValue);
      const misplaced = altered({
        by: { ...(RULE as WithOutcome).by, place: { profile: "oakland-alameda", sha256: sha256(oakland) } },
      });
      const accusing = { ...ruled([RULE]), area: "How the Port Board violated its charter" };
      const cases: readonly (readonly [Partial<CaseDocument>, string, string | null])[] = [
        [ruled([forged]), "determination_overstated", null],
        [ruled([misplaced]), "determination_overstated", null],
        [accusing, "words_accuse", "violated"],
        [{ area: accusing.area }, "words_accuse", "violated"],
      ];
      // One that is misplaced hides nothing else that is wrong, of the rule beside it or of a member's words.
      const all = { ...ruled([misplaced, { ...forged, portion: "(b)" }]), area: accusing.area };
      const every = foreseeEdition(w.publication, writeCaseDocument(caseOf(of, all)), ANA_M);
      assert.ok(!every.ok && every.code === "case_checks_failed", JSON.stringify(every));
      assert.deepEqual(
        (every.faults ?? []).map((one) => [one.check, "rule" in one ? one.rule : undefined]),
        [
          ["determination_overstated", 0],
          ["determination_overstated", 1],
          ["words_accuse", null],
        ],
      );
      for (const [over, check, words] of cases) {
        const told = foreseeEdition(w.publication, writeCaseDocument(caseOf(of, over)), ANA_M);
        assert.ok(!told.ok && told.code === "case_checks_failed", JSON.stringify(told));
        assert.deepEqual(
          (told.faults ?? []).map((one) => [one.check, "words" in one ? one.words : undefined]),
          [[check, words]],
        );
      }
    },

  // canon:n7m2m0 — An unmonitored source that a live objective or published finding rests on is proposed for monitoring to its owners
  // canon:vby91z — Other material crosses only as evidence a finding of a signed case rests on
  "a document that an outcome alone was worked out from is one that its finding rests on, and one left out is none":
    () => {
      const document = caseOf(id<"CASE">("CASE-2026-2k7m2p9qa3xtn6bw"));
      const [first] = document.materials;
      assert.ok(first !== undefined);
      const extra = (name: string) => ({ ...first, document: id<string>(name), sha256: sha256(name) });
      const [looked, leftOut] = [extra("INFO-2026-0008-looked"), extra("INFO-2026-0009-left")];
      const its = RULE as WithOutcome;
      const held = [{ of: { document: looked.sha256 } }];
      const looks = [{ looked: "minutes", listed: [], held }];
      const answers = [...its.answers, { question: "q", laid: [], looks, keeper: [] }] as unknown as typeof its.answers;
      const left = [{ question: "q", document: leftOut.sha256 }] as unknown as WithOutcome["leftOut"];
      const rests = (rule: CaseRule) =>
        restsOf({ ...document, ...ruled([rule]), materials: [...document.materials, looked, leftOut] })
          .map((one) => one.document as string)
          .sort();
      assert.deepEqual(rests(altered({ answers, leftOut: left })), [...rests(RULE), looked.document].sort());
    },

  // canon:4tm890 — Publication cannot be undone, and below it nothing is undone silently
  "an edition that is out is answered as it stands, and keeps its files, though a release has corrected its list since":
    async (state, env) => {
      let isCorrected = false;
      const w = await world(state, env, undefined, undefined, (document) => {
        const files = ruleFiles(document);
        return isCorrected && files.files.length > 0
          ? { files: files.files.slice(1), outdated: [{ at: AT, what: "list" }] }
          : files;
      });
      const of = newCase(w);
      const doc = caseOf(of, ruled([RULE]));
      const first = await publish(w, doc);
      isCorrected = true;
      assert.deepEqual(await publish(w, doc), { ...first, published: "before" });
      assert.deepEqual(foreseeEdition(w.publication, writeCaseDocument(doc), ANA_M), { ok: true, value: [] });
      assert.equal(new TextDecoder().decode(await bytesAt(w, LIST.sha256)), LIST.text);
      // The same rule in a text of its own is refused.
      refused(
        foreseeEdition(w.publication, writeCaseDocument(caseOf(newCase(w), ruled([RULE]))), ANA_M),
        "rule_files_outdated",
        {
          outdated: [{ at: AT, what: "list" }],
        },
      );
    },

  // canon:kjhgd2 — Every edition after the first states what changed in it, and why
  "what an edition says that an earlier one read of a rule is asked of that one": async (state, env) => {
    const w = await world(state, env);
    const of = newCase(w);
    await publish(w, caseOf(of, ruled([RULE])));
    assert.equal(nextEdition(w.publication, of).edition, 2);
    const next = (rule: CaseRule) =>
      value(
        foreseeEdition(
          w.publication,
          writeCaseDocument(revised(w, of, ruled([rule]), [{ key: "lease", edition: 1 }])),
          ANA_M,
        ),
      ).map((one) => one.refused);
    assert.deepEqual(next(RULE), []);
    // It gave no such outcome: the first read undetermined.
    const before = { edition: 1, at: AT, reads: "followed" } as const;
    assert.deepEqual(next(altered({ before })), ["edition_stale"]);
  },
});
