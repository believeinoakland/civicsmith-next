// The rules that a case's owners put into it, over a second slot filled by hand: whom the choice reaches, and that a
// case prepared keeps it; what they left out though it points the other way, judged, stated and told; and a review copy
// of a case that states a rule.
import assert from "node:assert/strict";
import { recordGiver } from "@civicsmith/intake-sources";
import { limitToProjects, openToTeam } from "@civicsmith/intake-withholding";
import { type Id, sha256 } from "@civicsmith/kernel-grammar";
import type { RuleOf } from "@civicsmith/slice-case-check-forms";
import { checkHomeDetails, homeDetails } from "@civicsmith/slice-case-evidence";
import { drawCaseId } from "@civicsmith/slice-publication";
import { casesObject } from "@civicsmith/workers-test/cases";
import { DUES, SECOND, TIPS, value, type World } from "@civicsmith/world";
import { placed, published } from "@civicsmith/world/editions";
import { arrivedAt, bring, capture } from "@civicsmith/world/intake-capture";
import { paragraph } from "@civicsmith/world/slice-content";
import { publicationOf } from "@civicsmith/world/slice-publication";
import * as C from "../../contract.ts";
import { composerOf } from "../../src/composer.ts";
import { pinsOf } from "../../src/pins.ts";
import type { State } from "../../src/state.ts";
import { byAnotherList, determinedOn, RULE } from "./ruled.ts";
import {
  CODE,
  choosing,
  composed,
  drafted,
  finding,
  judged,
  kept,
  normIn,
  pause,
  standard,
  wants,
  worded,
  written,
} from "./support.ts";
import { checksOf, NOTHING_DETERMINED, slotsOf, world } from "./world.ts";

const DETERMINED = "DETR-2026-2k7m2p9qa3xtn6bw" as Id<string>;
const [CHOSEN, LEFT] = [
  { determination: DETERMINED, norm: RULE, portion: null },
  { determination: "DETR-2026-other" as Id<string>, norm: "LAW-2026-0002-notice" as Id<string>, portion: "(b)" },
] as const satisfies readonly RuleOf[];
const pinned = (made: C.CaseComposed) => pinsOf(made.pins) ?? assert.fail("no pins");
const brought = (question: string, ...documents: readonly string[]) =>
  documents.map((document) => ({ document: document as Id<string>, findings: [question as never], rows: [] }));
/** A draft over one finding that rests on the lease. */
async function begun(w: World) {
  const { document: lease } = await capture(w, "https://port.example.gov/lease", "The lease runs for ten years.");
  const question = await finding(w, [lease]);
  return { lease, question, draft: await drafted(w, [question], [lease]) };
}
/** A paper that nobody gave, so that a member may limit it later. */
async function onTheCounter(w: World, words: string): Promise<string> {
  const { document } = await bring(w, `${words}\n`, {});
  const giver = { giver: "no_one", reason: "It lay on the counter." } as const;
  await w.done("ann", recordGiver, { document, arrived: arrivedAt(w, document), ...giver });
  return document;
}
const limit = async (w: World, document: string) =>
  await w.done("ann", limitToProjects, {
    ...{ documents: [document], projects: [DUES], reason: "It was given in confidence." },
  });
const asNew = (w: World) => ({ as: { case: value(drawCaseId(publicationOf(w))), edition: 1 } });
const part = { key: "notice", speaksOf: "when the notice went out", notLookedAt: ["what the notice says"] };
/** What a case says that its owners left out of it. */
const LEFT_OUT = {
  named: [{ at: 0, norm: LEFT.norm, title: "The notice act", citedAs: "NA 2(b)", portion: LEFT.portion, part }],
  others: true,
};
/** How the case says it, beside what else it may say was left out. */
const SAID_OF_IT = {
  rules: LEFT_OUT.named,
  evidence: [],
  suggestions: [],
  events: [],
  ends: [],
  others: true,
  othersAside: false,
};
const WITH_LEFT_OUT = { leftOut: LEFT_OUT, against: [{ ...LEFT, named: true, part }] };

export const Cases = casesObject({
  // canon:1vvs96 — A case may claim no broken rule: whether it sets an act beside a rule is its owners' choice, in every edition
  // canon:4v8k5m — A held check is void as soon as anything it covered changes
  "the rules that owners put into a draft reach whoever reads the record, and a case prepared goes by them whatever its draft says since":
    async (state, env) => {
      const w = world(state, env);
      const { lease, question, draft } = await begun(w);
      const slots = slotsOf(w);
      await composed(w, draft);
      const asked = () => Object.entries(slots.asked).sort();
      const by = (rules: readonly RuleOf[]) =>
        ["couldBring", "movedAfter", "offices", "read", "removed", "settles"].map((one) => [one, rules]);
      assert.deepEqual(asked(), by([]));
      await written(w, draft, { rules: [CHOSEN] });
      // Whoever looks through a document of the case is asked for those of these rules alone.
      slots.asked = {};
      await w.done("ann", homeDetails, { project: TIPS, draft, document: lease });
      assert.deepEqual(slots.asked, { couldBring: [CHOSEN] });
      const made = await composed(w, draft, asNew(w), "ann", worded(question));
      assert.deepEqual([asked(), pinned(made).rules], [by([CHOSEN]), [CHOSEN]]);

      const of = kept(made);
      const { faults: before } = await judged(w, of);
      await written(w, draft, { rules: [LEFT] });
      slots.asked = {};
      const { causes, untold } = C.whatMoved(checksOf(w), of, null);
      const { faults } = await judged(w, of);
      assert.deepEqual([causes, untold, faults], [[], false, before]);
      assert.deepEqual(asked(), by([CHOSEN]));
    },

  // canon:q0306b — Evidence that points the other way may be left out of a case only if the case says so, and no conclusion conflicts with it
  // canon:z2ae71 — A publication quotes no more of a copyrighted standard than the passages a finding relies on
  // canon:m8t6ry — What the team's record holds on a question counts, whether or not a member cited it
  "a paper of a rule left out that holds a text that is sold holds back that rule, as it would were the rule put in, and no other":
    async (state, env) => {
      const w = world(state, env);
      const { question, draft } = await begun(w);
      const code = await onTheCounter(w, CODE);
      await normIn(w, code, standard());
      const { document: open } = await capture(w, "https://port.example.gov/notice", "The Board gave notice.");
      const papers = [code as Id<string>, open];
      const slots = slotsOf(w);
      slots.could = (rules) => (rules.some(({ norm }) => norm === LEFT.norm) ? brought(question, ...papers) : []);
      const answers: (readonly boolean[])[] = [];
      // The code only shows how the chosen rule stood; the other's outcome is worked out from both.
      slots.settles = (can) => {
        answers.push([can.mayGo(code as Id<string>, CHOSEN), ...papers.map((one) => can.mayGo(one, LEFT))]);
        return { brings: [], holdBack: [] };
      };
      let why: readonly unknown[] = [];
      slots.stating = (stated) => {
        why = [CHOSEN, LEFT].map((rule) => stated.whyNot(code as Id<string>, rule));
        const passage = { document: open, extent: paragraph(0) as never };
        assert.ok(stated.asCarried({ passage, words: "The Board gave notice.", text: "own" }) !== null);
        return NOTHING_DETERMINED;
      };
      const made = await composed(w, draft, {}, "ann", choosing([CHOSEN]));
      assert.deepEqual(
        [answers[0], answers.at(-1)],
        [
          [true, true, true],
          [true, false, true],
        ],
      );
      assert.deepEqual(why, [null, "not_included"]);
      // Neither is carried or wanted, and the case is watched by both.
      const { heldBack, judgedAlone, givenAlone, materials } = pinned(made);
      assert.deepEqual(heldBack, [{ document: code, limited: false }]);
      assert.deepEqual([new Set(judgedAlone), givenAlone, materials.length], [new Set(papers), [], 1]);
      assert.ok(!wants(made).includes("readable determinations"));

      // Held back from one rule, it is what another rests on: a copy falls once it may go for that one no more.
      const composer = composerOf(checksOf(w) as unknown as State);
      const drawn = value(await composer.compose(await w.as("ann"), made.asked.draft));
      assert.equal(composer.stands(drawn.rests), true);
      // Of the words that only the rule left out was judged by it gives none.
      assert.ok(!JSON.stringify((drawn.rests as { readonly quoted: unknown }).quoted).includes(open));
      await limit(w, code);
      assert.equal(composer.stands(drawn.rests), false);
      await w.done("ann", openToTeam, { documents: [code], reason: "It may be read by all." });

      // Put in, the same rule is held back for the same reason.
      slots.settles = (can) => ({
        brings: papers.every((one) => can.mayGo(one, LEFT)) ? brought(question, ...papers) : [],
        holdBack: [],
      });
      await composed(w, draft, {}, "ann", choosing([LEFT]));
      assert.equal(why[1], "not_included");
      // What it could bring can't be told: then nothing is said of what was determined.
      slots.could = (rules) => (rules.some(({ norm }) => norm === LEFT.norm) ? null : []);
      const untold = await composed(w, draft, {}, "ann", choosing([CHOSEN]));
      assert.ok(wants(untold).includes("readable determinations"));
    },

  // canon:q0306b — Evidence that points the other way may be left out of a case only if the case says so, and no conclusion conflicts with it
  // canon:d35sdn — A case that cites a rule and can state no outcome gives the reason, and its owners are warned first
  // canon:m8t6ry — What the team's record holds on a question counts, whether or not a member cited it
  "what owners left out though it points the other way stands beside what was determined, goes with it, and is told to them":
    async (state, env) => {
      const w = world(state, env);
      const { question, draft } = await begun(w);
      const slots = slotsOf(w);
      const compose = (as: object = {}) => composed(w, draft, as, "ann", choosing([CHOSEN], worded(question)));
      const determinations = [determinedOn(question)];
      slots.determined = { ...NOTHING_DETERMINED, determinations, ...WITH_LEFT_OUT };
      const made = await compose(asNew(w));
      const { facts } = made.evidence;
      assert.deepEqual([made.document?.leftOut, facts.leftOut], [SAID_OF_IT, SAID_OF_IT]);
      assert.deepEqual([pinned(made).named, pinned(made).determinations], [[LEFT], [DETERMINED]]);
      // What went of these alone is asked after, so that nothing is told of a rule that the case says nothing of.
      assert.deepEqual(slots.asked.removed, [CHOSEN, LEFT]);
      const unseen = async () => C.seenOfCase(checksOf(w), await w.as("ann"), made.pins).unseen;
      assert.equal(await unseen(), false);
      // canon:d35sdn — A case that cites a rule and can state no outcome gives the reason, and its owners are warned first
      // Whether a call may see it is asked of what it has of these, and not of what they were worked out from.
      assert.deepEqual(slots.asked.sees, { rules: [CHOSEN, LEFT], rows: [], causes: [] });

      // canon:s4een1 — Wherever Civicsmith names a government act, it says exactly which one it is
      // An outcome of an act that what is said of it doesn't tell from another holds the case; without one it is only told.
      const alike = ["EVT-another" as Id<string>];
      const fits = { determination: DETERMINED as Id<string>, lacks: ["number"] as const, alike, mayBeMore: false };
      const acts = [
        { determination: DETERMINED as Id<string>, event: null, from: [], numbered: [], zone: "America/Halifax", fits },
      ];
      const toldApart = async (its: typeof determinations) => {
        slots.determined = { ...NOTHING_DETERMINED, determinations: its, acts };
        const now = await compose(asNew(w));
        const { notices, ready } = await judged(w, now);
        // canon:4v8k5m — A held check is void as soon as anything it covered changes
        // Whether it moved is asked by what the case told of the act, in which zone, and that it fitted another already.
        C.whatMoved(checksOf(w), kept(now), null);
        const [zone, fitted] = ["America/Halifax", true];
        const told = its.map(({ determination, act }) => ({ determination, told: act.named, zone, fitted }));
        assert.deepEqual(slots.acts, told);
        return [wants(now).includes("act_told_apart"), ready, notices.some((one) => one.notice === "act_fits_another")];
      };
      const [stated] = determinations;
      assert.ok(stated !== undefined);
      assert.deepEqual(await toldApart(determinations), [true, false, false]);
      assert.deepEqual((await toldApart([{ ...stated, rules: [] }])).toSpliced(1, 1), [false, true]);
      slots.determined = { ...NOTHING_DETERMINED, determinations, ...WITH_LEFT_OUT };

      // Judged again it is held to what comes out now, whichever of the two says something.
      const misstated = async () =>
        (await judged(w, kept(made))).faults.filter(({ check }) => check === "determination_misstated").length;
      assert.equal(await misstated(), 0);
      slots.determined = { ...NOTHING_DETERMINED, determinations };
      assert.equal(await misstated(), 1);
      const without = await compose();
      assert.ok(without.document !== null && !("leftOut" in without.document));
      assert.ok(!("leftOut" in without.evidence.facts));
      slots.determined = null;
      const unread = await compose();
      assert.ok(wants(unread).includes("readable determinations") && !("leftOut" in unread.evidence.facts));

      const why = { is: "not_publishable", cannotGo: [{ document: "INFO-1" as Id<string>, why: "covered" }] };
      const last = { case: "CASE-2026-1" as Id<"CASE">, edition: 1 };
      const other = { ...CHOSEN, portion: "(c)" };
      const lost = { determination: DETERMINED, what: "cause" } as const;
      slots.determined = {
        ...NOTHING_DETERMINED,
        determinations,
        ...{
          leftOut: LEFT_OUT,
          against: [
            { ...LEFT, named: true, part },
            { ...other, named: false, part: null },
          ],
        },
        unstated: [
          { ...CHOSEN, none: "held_back", why: why as never },
          { ...other, none: "unread", why: null },
        ],
        notGiven: [{ ...LEFT, why: "replaced" }],
        otherwise: [{ ...CHOSEN, last, part, read: "followed", reads: null }],
        unmentioned: ["INFO-1", "INFO-2"].map((document) => ({
          ...{ ...CHOSEN, question: "over_limit", document: document as Id<string> },
        })),
        ...{ causeless: [DETERMINED], shownNoMore: [lost] },
      };
      const { notices } = await judged(w, await compose());
      const OF_RULES = /^(?:rule_|left_out_|shown_no_more|cause_not_shown|brought_by_rules)/;
      const told = new Map<string, unknown[]>();
      for (const { notice, ...one } of notices)
        if (OF_RULES.test(notice)) told.set(notice, [...(told.get(notice) ?? []), one]);
      assert.deepEqual(Object.fromEntries(told), {
        // What stands behind a reason is told apart from the reason, which is the same for every owner.
        rule_not_stated: [
          { ...CHOSEN, none: "held_back" },
          { ...other, none: "unread" },
        ],
        rule_held_by: [{ ...CHOSEN, why }],
        rule_not_given: [{ ...LEFT, why: "replaced" }],
        left_out_others: [{}],
        left_out_against: [
          { ...LEFT, named: true, part },
          { ...other, named: false, part: null },
        ],
        rule_reads_otherwise: [{ ...CHOSEN, last, part, read: "followed", reads: null }],
        left_out_unmentioned: [
          {
            ...CHOSEN,
            documents: [
              { question: "over_limit", document: "INFO-1" },
              { question: "over_limit", document: "INFO-2" },
            ],
          },
        ],
        shown_no_more: [{ of: lost }],
        cause_not_shown: [{ determination: DETERMINED }],
      });
      // Of one that is only named an owner is told nothing they may not see.
      slots.hides = true;
      assert.equal(await unseen(), true);
    },

  // canon:4v8k5m — A held check is void as soon as anything it covered changes
  // canon:q0306b — Evidence that points the other way may be left out of a case only if the case says so, and no conclusion conflicts with it
  "a prepared case that names a rule as left out is judged again once a paper of that rule is found to hold a text that is sold":
    async (state, env) => {
      const w = world(state, env);
      const { question, draft } = await begun(w);
      const { document: code } = await capture(w, "https://port.example.gov/notice", CODE);
      const slots = slotsOf(w);
      slots.could = (rules) => (rules.some(({ norm }) => norm === LEFT.norm) ? brought(question, code) : []);
      slots.settles = (can) => {
        can.mayGo(code, LEFT);
        return { brings: [], holdBack: [] };
      };
      slots.determined = { ...NOTHING_DETERMINED, determinations: [determinedOn(question)], ...WITH_LEFT_OUT };
      const made = await composed(w, draft, asNew(w), "ann", choosing([CHOSEN], worded(question)));
      assert.deepEqual(pinned(made).judgedAlone, [code]);
      const look = () => {
        const { causes, untold } = C.whatMoved(checksOf(w), kept(made), null);
        return [causes, untold];
      };
      assert.deepEqual(look(), [[], false]);
      await normIn(w, code, standard());
      assert.deepEqual(look(), [[], true]);
    },

  // canon:4v8k5m — A held check is void as soon as anything it covered changes
  // canon:xxcn1b — A document deleted as unlawful to hold is refused when it is brought again, unless an owner records a reason
  "a prepared case is moved once a paper that it was only judged by is deleted for cause from another published case":
    async (state, env) => {
      const w = world(state, env);
      const { question, draft } = await begun(w);
      const { document: code, bytes } = await capture(w, "https://port.example.gov/notice", CODE);
      const slots = slotsOf(w);
      slots.settles = (can) => {
        assert.equal(can.mayGo(code, CHOSEN), true);
        return { brings: [], holdBack: [] };
      };
      slots.determined = { ...NOTHING_DETERMINED, determinations: [determinedOn(question)] };
      const made = await composed(w, draft, asNew(w), "ann", choosing([CHOSEN], worded(question)));
      assert.deepEqual(pinned(made).judgedAlone, [code]);
      const look = () => {
        const { causes, untold } = C.whatMoved(checksOf(w), kept(made), null);
        return [causes, untold];
      };
      const other = await finding(w, [code]);
      const elsewhere = await published(w, { project: TIPS, question: other, papers: [{ document: code, bytes }] });
      assert.deepEqual(look(), [[], false]);
      const deletion = {
        ...{ kind: "document_deletion", shelf: "listed", material: sha256(bytes) },
        ...{ ground: { is: "unlawful_to_hold" }, reason: "It names a child." },
      } as const;
      await placed(w, elsewhere, deletion as never, null);
      assert.deepEqual(look(), [["determination_changed"], true]);
    },

  // canon:877fx6 — Consent is obtained for any source identity a case would reveal
  // canon:q0306b — Evidence that points the other way may be left out of a case only if the case says so, and no conclusion conflicts with it
  "where its documents move each time a case is composed, nothing of what was determined or left out is given": async (
    state,
    env,
  ) => {
    const w = world(state, env);
    const { lease, question, draft } = await begun(w);
    const slots = slotsOf(w);
    const determined = { ...NOTHING_DETERMINED, determinations: [determinedOn(question)], ...WITH_LEFT_OUT };
    let looks = 0;
    slots.stating = (async () => {
      looks += 1;
      const on = { project: TIPS, draft, document: lease };
      const { shown } = await w.done("ann", homeDetails, on);
      await w.pass(SECOND);
      await w.done("ann", checkHomeDetails, {
        ...on,
        shown,
        notPersonal: [],
        marked: [],
        lists: false,
        publicAt: null,
      });
      return determined;
    }) as never;
    const made = await composed(w, draft, {}, "ann", choosing([CHOSEN]));
    const { document, evidence, wants: wanted } = made;
    assert.equal(looks, 3);
    assert.deepEqual([document, evidence.facts.materials, evidence.facts.determinations], [null, null, null]);
    assert.ok(!("leftOut" in evidence.facts));
    assert.ok(wanted.some((one) => one.want === "readable" && one.part === "materials"));
    const { notices } = await judged(w, made);
    assert.ok(!notices.some(({ notice }) => notice.startsWith("left_out_")), "nor told as though it were");
  },

  // canon:872ndz — A review copy is marked as what it is, as complete as a publication can be, and names what is missing
  // canon:72kdx3 — A member who receives material in confidence may limit the material itself to named projects, and may share it with more projects or open it to the team later
  // canon:e2accy — A determination is worked out anew when what it rests on changes, and reads "undetermined" while something it needs has fallen away
  "a review copy gives what a case states of a rule and what was left out, goes by the papers of these alone, and a list shipped no more voids the case":
    async (state, env) => {
      const w = world(state, env);
      const { lease, question, draft } = await begun(w);
      const { document: minutes } = await bring(w, "The Board met.\n", { limitedTo: [TIPS] });
      const slots = slotsOf(w);
      slots.could = brought(question, minutes);
      slots.settles = (can) => {
        can.mayGo(minutes as Id<string>, CHOSEN);
        return { brings: [], holdBack: [] };
      };
      // The second was held back as one limited to projects, of which the copy tells nothing.
      const letter = await onTheCounter(w, "The clerk's letter.");
      slots.restsOn = [lease, minutes, letter].map((document) => ({ document: document as Id<string> }));
      slots.determined = { ...NOTHING_DETERMINED, determinations: [determinedOn(question)], ...WITH_LEFT_OUT };
      const composer = composerOf(checksOf(w) as unknown as State);
      const { draft: whole } = (await composed(w, draft, {}, "ann", choosing([CHOSEN], worded(question)))).asked;
      const drawn = value(await composer.compose(await w.as("ann"), whole));
      const { determinations, leftOut } = drawn.evidence.facts;
      assert.deepEqual(determinations?.[0]?.rules, determinedOn(question).rules);
      assert.deepEqual(leftOut, SAID_OF_IT);
      assert.equal(composer.stands(drawn.rests), true);
      assert.deepEqual(slots.asked.restsOn, [CHOSEN, LEFT], "nothing else that a determination names is asked of");
      await limit(w, letter);
      assert.equal(composer.stands(drawn.rests), false);

      await pause();
      await w.pass(SECOND);
      const { question: another, draft: next } = await begun(w);
      const its = determinedOn(another, byAnotherList());
      slots.determined = { ...NOTHING_DETERMINED, determinations: [its] };
      const made = await composed(w, next, asNew(w), "ann", choosing([CHOSEN], worded(another)));
      const { faults } = await judged(w, made);
      const outdated = faults.filter(
        ({ check, determination }) => check === "determination_misstated" && determination === 0,
      );
      assert.deepEqual(
        outdated.map(({ about }) => about),
        outdated.map(() => ({ determination: DETERMINED, norm: null, portion: null })),
      );
      assert.ok(outdated.length > 0);
      // One at a rule names that too, by itself.
      assert.ok(
        faults.some(
          ({ about }) =>
            about !== null && about.determination === DETERMINED && about.norm === RULE && about.portion === null,
        ),
      );
      assert.deepEqual(C.whatMoved(checksOf(w), kept(made), null).causes, ["determination_changed"]);
    },
});
