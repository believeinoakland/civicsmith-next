// What a case carries for its rules, over a second slot filled by hand: what is held back, from every rule or from one,
// and leaves no trace; what is only judged; and what a leg on a standard and the opened thinking say of a rule.
import assert from "node:assert/strict";
import type { WordsRead } from "@civicsmith/found-rule-questions";
import { captureAddress } from "@civicsmith/intake-gathering";
import { recordGiver, recordShownGenuine } from "@civicsmith/intake-sources";
import { expungeDocument, limitToProjects } from "@civicsmith/intake-withholding";
import type { Id } from "@civicsmith/kernel-grammar";
import type { RuleOf } from "@civicsmith/slice-case-check-forms";
import { drawOn, setStance } from "@civicsmith/slice-project-stances";
import { drawCaseId } from "@civicsmith/slice-publication";
import { createEntity } from "@civicsmith/substrate-entities";
import { recordAdoption } from "@civicsmith/substrate-norm-binding";
import { casesObject } from "@civicsmith/workers-test/cases";
import { SECOND, TIPS, value, type World } from "@civicsmith/world";
import { arrivedAt, bring, capture } from "@civicsmith/world/intake-capture";
import { pagesOf } from "@civicsmith/world/intake-fetch";
import { givenBySomeone } from "@civicsmith/world/intake-sources";
import { paragraph } from "@civicsmith/world/slice-content";
import { opened } from "@civicsmith/world/slice-inquiry";
import { publicationOf } from "@civicsmith/world/slice-publication";
import * as C from "../../contract.ts";
import { compositionOf } from "../../src/compose.ts";
import { composerOf } from "../../src/composer.ts";
import { pinsOf } from "../../src/pins.ts";
import { carriedIn } from "../../src/settling.ts";
import type { State } from "../../src/state.ts";
import {
  choosing,
  composed,
  drafted,
  finding,
  judged,
  kept,
  normIn,
  pause,
  standard,
  tarred,
  wants,
  worded,
} from "./support.ts";
import { checksOf, NOTHING_DETERMINED, slotsOf, world } from "./world.ts";

const LEASE = "The lease of the berth runs for ten years.";
const rule = (norm: string): RuleOf => ({
  determination: "DETR-1" as Id<string>,
  norm: norm as Id<string>,
  portion: null,
});
const [VOTES, NOTICE] = [rule("STD-votes"), rule("STD-notice")];
const pinned = (made: C.CaseComposed) => pinsOf(made.pins) ?? assert.fail("no pins");
const reached = (made: C.CaseComposed) => pinned(made).materials.map(({ material }) => material);
const brought = (question: string, ...documents: readonly string[]) =>
  documents.map((document) => ({ document: document as Id<string>, findings: [question as never], rows: [] }));
/** A draft over one finding that rests on the lease. */
async function begun(w: World) {
  const { document: lease } = await capture(w, "https://port.example.gov/lease", LEASE);
  const question = await finding(w, [lease]);
  return { lease, question };
}

export const Cases = casesObject({
  // canon:m8t6ry — What the team's record holds on a question counts, whether or not a member cited it
  // canon:72kdx3 — A member who receives material in confidence may limit the material itself to named projects, and may share it with more projects or open it to the team later
  // canon:c9t9tb — A published case that relies on a withheld source says why, who vouches, how the source knows, and what independent evidence supports it
  "papers that only show how a rule stood are judged, carried by no case and wanted of nobody": async (state, env) => {
    const w = world(state, env);
    const { lease, question } = await begun(w);
    const { document: limited } = await bring(w, "The Board adopted the rule in private.\n", { limitedTo: [TIPS] });
    const { document: open } = await bring(w, "The Board adopted the rule.\n", {});
    const onTheCounter = { giver: "no_one", reason: "It lay on the counter." } as const;
    await w.done("ann", recordGiver, { document: open, arrived: arrivedAt(w, open), ...onTheCounter });
    const { document: leaked } = await bring(w, "A clerk says that the Board adopted the rule.\n", {});
    await givenBySomeone(w, leaked);
    const shown = { by: "issuer", who: "The Port", how: "The clerk confirmed it in writing." } as const;
    await w.done("ann", recordShownGenuine, { document: leaked, shown, reason: "I asked the clerk." });
    const draft = await drafted(w, [question], [lease]);
    const without = await composed(w, draft);

    const slots = slotsOf(w);
    const chosen = choosing([VOTES]);
    const papers = [limited, open, leaked] as readonly Id<string>[];
    const answers: (readonly boolean[])[] = [];
    slots.settles = (can) => {
      answers.push(papers.map((one) => can.mayGo(one, VOTES)));
      return { brings: [], holdBack: [] };
    };
    let why: readonly unknown[] = [];
    slots.stating = (stated) => {
      why = papers.map((one) => stated.whyNot(one, VOTES));
      return NOTHING_DETERMINED;
    };
    await pause();
    const made = await composed(w, draft, {}, "ann", chosen);
    // Nothing is held back for want of a round; then the limited one is, and the unnamed source's once it is known that
    // the case doesn't carry it. Asked again of what is composed, no round begins anew.
    assert.deepEqual(answers, [
      [true, true, true],
      [false, true, true],
      [false, true, true],
      [false, true, false],
      [false, true, false],
    ]);
    assert.deepEqual(why, ["limited_to_projects", null, "source_unnamed"]);
    assert.deepEqual([made.evidence, made.wants, made.files], [without.evidence, without.wants, without.files]);
    assert.deepEqual([reached(made), made.withheld], [[lease], []]);
    const { heldBack, judgedAlone } = pinned(made);
    assert.deepEqual(
      new Set(heldBack.map(({ document, limited }) => `${document} ${limited}`)),
      new Set([`${limited} true`, `${leaked} false`]),
    );
    assert.deepEqual(judgedAlone, [open]);
    // Why it is so its owner is told, and no reason where the slot gives none.
    const unstated = [{ ...VOTES, none: "held_back" as const, why: null }];
    slots.stating = () => ({ ...NOTHING_DETERMINED, unstated, unbroken: ["ACT-one"] });
    const { notices } = await judged(w, await composed(w, draft, {}, "ann", chosen));
    const told = notices.filter(({ notice }) => notice === "rule_not_stated" || notice === "outcome_left_out");
    assert.deepEqual(told, [
      {
        ...{ notice: "outcome_left_out", carried: "ACT-one", determination: null },
        ...{ why: "breach_not_stated", paper: null, cannotGo: null },
      },
      { notice: "rule_not_stated", ...VOTES, none: "held_back" },
    ]);
    slots.stating = null;
    await pause();
    await w.pass(SECOND);
    const as = { case: value(drawCaseId(publicationOf(w))), edition: 1 };
    const of = kept(await composed(w, draft, { as }, "ann", choosing([VOTES], worded(question))));
    const composer = composerOf(checksOf(w) as unknown as State);
    const whole = (await composed(w, draft, {}, "ann", chosen)).asked.draft;
    const drawn = value(await composer.compose(await w.as("ann"), whole));
    await w.pass(SECOND);
    const look = (after: C.MovedMark | null = null) => {
      const { causes, untold, expunged, mark } = C.whatMoved(checksOf(w), of, after);
      return { told: [causes, untold, expunged], mark };
    };
    const first = look();
    assert.deepEqual(first.told, [[], false, false]);
    const gone = async (document: string) => {
      const ground = { ground: "unlawful_to_hold" } as const;
      await w.done("ann", expungeDocument, { document, ground, reason: "It names a child." });
      await w.settle();
    };
    // What befalls one held back ends no case; that one which was only judged is gone does, and neither was stated.
    await gone(leaked);
    const second = look(first.mark);
    assert.deepEqual([second.told, composer.stands(drawn.rests)], [[[], true, false], true]);
    await w.done("ann", limitToProjects, {
      documents: [open],
      projects: [TIPS],
      reason: "It was given in confidence.",
    });
    const third = look(second.mark);
    assert.deepEqual(third.told, [["determination_changed"], true, false]);
    assert.equal(composer.stands(drawn.rests), false);
    await gone(open);
    assert.deepEqual(look(third.mark).told, [["determination_changed"], true, false]);
    // Another project can't take away what an outcome here rests on; of what is held back nothing is said.
    const states = (one: Id<string>) => C.caseStates(checksOf(w), made.pins, [one]);
    assert.deepEqual(papers.map(states), [false, true, false]);
  },

  // canon:vby91z — Other material crosses only as evidence a finding of a signed case rests on
  // canon:vkn739 — No import bulk-copies home addresses or phone numbers, and none of a person's is published but as a public document itself prints it
  "a cover that hides the words of one rule holds the minutes back from that rule alone, and where none is left from the case":
    async (state, env) => {
      const w = world(state, env);
      const { lease, question } = await begun(w);
      const said = ["The Board met without a notice.", "Mr. Dow of 510-555-0142 voted no."];
      const { document: minutes } = await capture(w, "https://port.example.gov/minutes?sig=1", said.join("\n\n"));
      const read = (n: 0 | 1): WordsRead<Id<string>> => ({
        passage: { document: minutes as Id<string>, extent: paragraph(n) as never },
        words: said[n] ?? "",
        text: "own",
      });
      const slots = slotsOf(w);
      slots.could = brought(question, minutes);
      let needed: readonly (readonly [RuleOf, 0 | 1])[] = [
        [NOTICE, 0],
        [VOTES, 1],
      ];
      const asked: string[] = [];
      slots.settles = (can) => {
        asked.push(needed.map(([of]) => (can.mayGo(minutes as Id<string>, of) ? "goes" : "held")).join());
        const goes = needed.filter(([of]) => can.mayGo(minutes as Id<string>, of));
        const changed = goes.filter(([, n]) => {
          const carried = can.asCarried(read(n));
          return carried !== "waits" && carried?.words !== said[n];
        });
        return {
          brings: goes.length > changed.length ? brought(question, minutes) : [],
          holdBack: changed.map(([of]) => ({ ...of, document: minutes as Id<string> })),
        };
      };
      // Nobody looked through them yet: that is wanted, and nothing is held back for it.
      const chosen = choosing([NOTICE, VOTES]);
      const early = await composed(w, await drafted(w, [question], [lease]), {}, "ann", chosen);
      assert.deepEqual([wants(early).includes("home_details_check"), pinned(early).heldBack], [true, []]);
      const draft = await drafted(w, [question], [lease, minutes], { covers: true });
      asked.length = 0;
      const made = await composed(w, draft, {}, "ann", chosen);
      assert.deepEqual(asked, ["goes,goes", "goes,held"]);
      const [, its] = made.evidence.facts.materials ?? assert.fail(wants(made).join());
      assert.deepEqual([reached(made), its?.travels.as], [[lease, minutes], "covered_copy"]);
      assert.deepEqual(pinned(made).heldBack, [{ document: minutes, limited: false }]);

      needed = [[VOTES, 1]];
      const none = await composed(w, draft, {}, "ann", chosen);
      assert.deepEqual([reached(none), none.evidence.facts.materials?.length], [[lease], 1]);
      // Nothing rests on what no rule was let have, so what befalls it later ends no case.
      assert.deepEqual([pinned(none).heldBack.length, pinned(none).judgedAlone], [1, []]);
    },

  // canon:8ghvb1 — Undetermined is a first-class answer
  // canon:m8t6ry — What the team's record holds on a question counts, whether or not a member cited it
  "an archive that a rule brings is waited for while it is only being scanned, and never goes as its fingerprint":
    async (state, env) => {
      const w = world(state, env);
      const { lease, question } = await begun(w);
      const draft = await drafted(w, [question], [lease]);
      const address = "https://port.example.gov/minutes.tar";
      const body = tarred({ "may.txt": "No vote was taken in May." });
      pagesOf(w).set(address, { type: "application/x-tar", body });
      const ended = await w.done("ann", captureAddress, {
        ...{ address, page: "as_served", archiveSave: "declined", signIn: null },
        weighing: { classification: "fact", criticality: "supporting" },
        purpose: { question: null, project: null },
      });
      assert.ok(ended.outcome === "captured");
      const slots = slotsOf(w);
      slots.could = brought(question, ended.document);
      slots.settles = (can) => ({
        brings: can.mayGo(ended.document, VOTES) ? brought(question, ended.document) : [],
        holdBack: [],
      });
      const made = await composed(w, draft, {}, "ann", choosing([VOTES]));
      const wanted = made.wants.flatMap((one) => (one.want === "copy" ? [one.document] : []));
      assert.deepEqual([wanted, made.evidence.facts.materials, pinned(made).heldBack], [[ended.document], null, []]);
    },

  // canon:vkn739 — No import bulk-copies home addresses or phone numbers, and none of a person's is published but as a public document itself prints it
  // canon:z2ae71 — A publication quotes no more of a copyrighted standard than the passages a finding relies on
  // canon:2tmbhk — Expunging reaches history and its manifest, leaving a tombstone
  "a rule's own words out of a paper that the case doesn't carry are given where they are free and show no number, until it is removed":
    async (state, env) => {
      const w = world(state, env);
      const { lease, question } = await begun(w);
      const held = async (n: number, words: string, given: object) => {
        const { document } =
          n === 2 ? await bring(w, words) : await capture(w, `https://port.example.gov/rule-${n}`, words);
        return { document, norm: await normIn(w, document, { citation: `Rule ${n}`, ...given }, 1) };
      };
      const norms = [
        await held(1, "Every lease is put to a vote.", {}),
        await held(2, "Every lease is announced at 510-555-0142.", {}),
        await held(3, "Every lamp is lit at dusk.", standard()),
      ];
      let given: readonly unknown[] = [];
      slotsOf(w).settles = (can) => {
        given = norms.map(({ norm }) => can.ruleWords(norm, null));
        return { brings: [], holdBack: [] };
      };
      slotsOf(w).stating = (stated) => {
        for (const { norm } of norms) stated.ruleWords(norm, null);
        return NOTHING_DETERMINED;
      };
      const draft = await drafted(w, [question], [lease]);
      const as = { case: value(drawCaseId(publicationOf(w))), edition: 1 };
      const chosen = choosing(
        norms.map(({ norm }) => rule(norm)),
        worded(question),
      );
      const made = await composed(w, draft, { as }, "ann", chosen);
      assert.deepEqual(given, [{ words: "Every lease is put to a vote.", heldIn: [] }, null, null]);
      assert.deepEqual([reached(made), wants(made)], [[lease], []]);
      const paper = norms[0]?.document ?? "";
      assert.deepEqual(pinned(made).givenAlone, [paper]);
      await w.pass(SECOND);
      const ground = { ground: "unlawful_to_hold" } as const;
      await w.done("ann", expungeDocument, { document: paper, ground, reason: "It names a child." });
      await w.settle();
      assert.equal(C.whatMoved(checksOf(w), kept(made), null).expunged, true, "its words stand in the text");
    },

  // canon:d35sdn — A case that cites a rule and can state no outcome gives the reason, and its owners are warned first
  // canon:14jzsa — Material only under supporting findings may travel as fingerprint, origin and archived copy, labeled as not included
  "a rule's words are waited for while somebody is asked for the copy they stand in, and not for a supporting finding alone":
    async (state, env) => {
      const w = world(state, env);
      const { document } = await capture(w, "https://port.example.gov/rule", "Every lease is put to a vote.");
      const norm = await normIn(w, document, { citation: "Rule 1" }, 1);
      const question = await finding(w, [document]);
      // Its copy is made at once here, so it is put as though that were still to come.
      const wordsOf = async (role: "supporting" | "relied_on") => {
        const draft = await drafted(w, [question], [document], { role });
        const { making } = compositionOf(await composed(w, draft, {}, "ann", choosing([rule(norm)])));
        const travels = { as: "waiting", is: "member_document", since: "" };
        const stated = (id: string) => ({ ...making.stated(id), travels });
        const waiting = Object.assign(Object.create(making), { stated }) as typeof making;
        return carriedIn(waiting, making.judged ?? assert.fail("nothing was settled")).ruleWords(norm, null);
      };
      assert.deepEqual([await wordsOf("supporting"), await wordsOf("relied_on")], [null, "waits"]);
    },

  // canon:np67qm — The binding answer is binds, benchmark or undetermined, each naming what it rests on
  // canon:72kdx3 — A member who receives material in confidence may limit the material itself to named projects, and may share it with more projects or open it to the team later
  "a leg says that a standard binds only by papers that may go, and else what it says where nothing is known": async (
    state,
    env,
  ) => {
    const w = world(state, env);
    const { entity } = await w.done("ann", createEntity, { kind: "office", label: "Port Office", aliases: [] });
    const { detail } = standard("free");
    /** In force through the years about today, as its own first paragraph says. */
    const inForce = (document: string) => {
      const day = (on: string) => ({
        ...{ stated: true, date: { value: on, precision: "day", zone: "America/Halifax" } },
        cites: { document, extent: paragraph(0) },
      });
      return { start: day("2019-01-01"), end: day("2090-01-01") };
    };
    const adopted = async (n: number, shown: "openly" | "in_confidence" | "by_nothing") => {
      const { document: code } = await capture(
        w,
        `https://port.example.gov/code-${n}`,
        `Pier code ${n}. Lamps are lit.`,
      );
      const norm = await normIn(
        w,
        code,
        {
          ...standard("free"),
          citation: `PC ${n}`,
          detail: { ...detail, designation: `PC ${n}` },
          period: inForce(code),
        },
        1,
      );
      if (shown === "by_nothing") return { norm, code };
      const words = `Resolution ${n}. The office adopts pier code ${n}.`;
      const { document } =
        shown === "openly"
          ? await capture(w, `https://port.example.gov/resolution-${n}`, words)
          : await bring(w, `${words}\n`, { limitedTo: [TIPS] });
      const by = await normIn(
        w,
        document,
        {
          citation: `Resolution ${n}`,
          period: inForce(document),
          kind: "policy",
          issuer: { entity },
          restrictedTo: shown === "openly" ? null : [TIPS],
        },
        1,
      );
      await w.done("ann", recordAdoption, {
        takes: { whole: true },
        ...{
          norm,
          body: null,
          act: { norm: by },
          cites: { document, extent: paragraph(0) },
          from: { date: "2020-01-01" },
        },
        ...{
          detail: { edition: "2020", localAmendments: [], mode: "by_reference" },
          reason: "The resolution says so.",
        },
      } as never);
      return { norm, code, document };
    };
    const [open, limited, unknown] = [
      await adopted(1, "openly"),
      await adopted(2, "in_confidence"),
      await adopted(3, "by_nothing"),
    ];
    const legs = [open, limited, unknown].map(
      ({ norm }) => ({ target: { kind: "standard", norm, portion: null } }) as never,
    );
    const question = await finding(w, legs, { about: [{ entity }] as never });
    const draft = await drafted(w, [question], [open.code, limited.code, unknown.code]);
    const made = await composed(w, draft);
    const said = (made.evidence.facts.chain ?? assert.fail(wants(made).join())).flatMap((one) =>
      one.legs.flatMap((leg) => ("standard" in leg ? [leg.standard.binding] : [])),
    );
    const [first, second, third] = said;
    assert.equal(first?.answer, "binds");
    assert.match(first?.because ?? "", /, the record holds that it adopted this$/);
    assert.equal(second?.answer, "undetermined");
    assert.deepEqual(second, third, "a confidential adoption reads as none does");
    const { heldBack, judgedAlone } = pinned(made);
    assert.deepEqual([heldBack, judgedAlone], [[{ document: limited.document, limited: true }], [open.document]]);
  },

  // canon:c02xkd — A member's own words never say whether an office or an official followed a rule
  "what is opened of the thinking leaves out a reason that says whether a rule was followed, and says so": async (
    state,
    env,
  ) => {
    const w = world(state, env);
    const { document: lease } = await capture(w, "https://port.example.gov/lease", LEASE);
    const question = await finding(w, [lease]);
    const other = await opened(w, "Was the charter kept to?");
    const { stance } = await w.done("ann", drawOn, { project: TIPS, question: other });
    const why = { to: "dismissed", reason: "The Harbor Board violated the charter.", was: stance.act } as const;
    await w.done("ann", setStance, { project: TIPS, question: other, ...why });
    await w.settle();
    const draft = await drafted(w, [question], [lease]);
    const made = await composed(w, draft, { opens: "public" });
    const thinking = (made.document ?? assert.fail(wants(made).join())).thinking;
    const said = thinking.flatMap((one) =>
      one.is === "concluded" || one.is === "ruled_out" ? [[one.is, one.text, one.why]] : [],
    );
    assert.deepEqual(
      new Set(said.map((one) => JSON.stringify(one))),
      new Set([
        JSON.stringify(["concluded", "The lease was approved without a vote", null]),
        JSON.stringify(["ruled_out", "Was the charter kept to?", { leftOut: "says_of_a_rule" }]),
      ]),
    );
  },
});
