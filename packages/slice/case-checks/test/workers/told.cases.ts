// A case whose every part can be stated, whole; and what it tells beside its findings: its timeline, what was searched,
// the conflicts that bear on it, and the public material its declared bias cites.
import assert from "node:assert/strict";
import type { Instant } from "@civicsmith/kernel-grammar";
import { adoptBiasSet, createBiasSet, moveBiasSet } from "@civicsmith/slice-bias";
import { checkCaseDocument } from "@civicsmith/slice-case-judging";
import { recordLead, recordLeadLook } from "@civicsmith/slice-looks";
import { declareBar } from "@civicsmith/slice-project-stances";
import { createEntity } from "@civicsmith/substrate-entities";
import { declareTie, discloseTie } from "@civicsmith/substrate-organisations";
import { holdEventFound } from "@civicsmith/substrate-time";
import { casesObject } from "@civicsmith/workers-test/cases";
import { at, DAY, MINE, SECOND, TIPS, type World } from "@civicsmith/world";
import { published } from "@civicsmith/world/editions";
import { bring, capture } from "@civicsmith/world/intake-capture";
import { givenBySomeone } from "@civicsmith/world/intake-sources";
import { paragraph } from "@civicsmith/world/slice-content";
import { conflict } from "@civicsmith/world/slice-contradiction";
import { accepted, cited, opened } from "@civicsmith/world/slice-inquiry";
import { checkedText } from "./checked-text.ts";
import { composed, drafted, finding, wants } from "./support.ts";
import { NOTHING_DETERMINED, slotsOf, world } from "./world.ts";

const MINUTES = "The Board met on December 1, 2026.\n\nNo vote was taken.";
/** Has a member find a meeting of a body in a document that states its day. */
const meetingIn = async (w: World, document: string, about: string, value: string, status = "scheduled") => {
  const passage = { document, extent: paragraph(0) };
  const date = {
    passage,
    kind: "meeting",
    value: { value, precision: "day", zone: "America/Los_Angeles" },
    method: "read",
  };
  return await w.done("ann", holdEventFound, {
    kind: "meeting",
    status,
    passage,
    date,
    directness: "direct",
    where: null,
    concerns: [about],
    within: null,
  });
};

export const Cases = casesObject({
  // canon:fzgj82 — The case document states its identity, its findings and their roles, the bar, the exclusions and what was searched
  // canon:wg1gr8 — The timeline of the case's findings is fixed at signing, and keeps what they did apart from what we did
  // canon:e54h9q — Its subjects are taken from the case downward, never from the log's own subjects
  // canon:711200 — A published case says, from the record, which of its parts the assistant drafted
  "a case with nothing wanted has a text that holds by itself, but for the words nobody has written yet": async (
    state,
    env,
  ) => {
    const w = world(state, env);
    const { entity } = await w.done("ann", createEntity, { kind: "office", label: "Harbor Board", aliases: [] });
    const { document } = await capture(w, "https://port.example.gov/minutes", MINUTES);
    const { document: other } = await capture(w, "https://port.example.gov/agenda", "The Board meets in May 2026.");
    const met = await meetingIn(w, document, entity, "2026-12-01");
    await meetingIn(w, other, entity, "2026-05-02");
    const { lead } = await w.done("ann", recordLead, { words: "Was there a public notice?", locator: null });
    const { look } = await w.done("ann", recordLeadLook, {
      lead,
      at: null,
      state: "looked_absent",
      result: null,
      words: "I asked the clerk.",
    });
    await checkedText(w, document, null);
    const question = await finding(w, [document], { about: [{ entity }] as never });
    const draft = await drafted(w, [question], [document]);
    const cites = [
      { to: "timeline", occurrence: met.id },
      { to: "look", look: look.id },
    ];
    const account = [{ text: "We found no notice of the meeting.", cites, as: "fact", framedBy: null }];
    slotsOf(w).determined = { ...NOTHING_DETERMINED, drafted: [{ part: "determinations", then: "revised" }] };
    await w.settle();
    await w.pass(SECOND);

    const made = await composed(w, draft, {}, "ann", { account });
    assert.deepEqual(wants(made), []);
    const { document: whole } = made;
    if (whole === null || made.text === null) assert.fail("no text");
    // The other meeting is stated by a document that no finding rests on.
    assert.deepEqual(whole.timeline.weDid, []);
    assert.deepEqual(
      whole.timeline.theyDid.map(({ when, what }) => [when?.value, what]),
      [["2026-12-01", "A meeting, concerning Harbor Board."]],
    );
    const { documents, content, internet, meaning } = whole.searched.levels;
    assert.deepEqual([documents.outcome, documents.subjects, documents.looked], ["searched", 1, 1]);
    assert.deepEqual([content.outcome, internet.outcome, meaning.subjects], ["searched", "searched", 1]);
    assert.deepEqual(
      whole.searched.looks.map(({ level, asked }) => [level, asked]),
      [["internet", "Was there a public notice?"]],
    );
    assert.deepEqual(whole.account[0]?.cites, [
      { to: "timeline", lane: "they_did", item: 0 },
      { to: "look", item: 0 },
    ]);
    assert.deepEqual(whole.machineDrafts, [{ part: "determinations", then: "revised" }]);
    // What is left is the draft's to say: its title and statements, and a finding that the case relies on.
    assert.deepEqual([...new Set(checkCaseDocument(whole).map(({ check }) => check))].sort(), [
      "metadata_missing",
      "no_relied_on_finding",
      "statement_missing",
    ]);
  },

  // canon:wg1gr8 — The timeline of the case's findings is fixed at signing, and keeps what they did apart from what we did
  // canon:mdzrps — A published case's record of actions holds the team's outward acts only
  // canon:a9zqec — The case document states an unset axis in words, never as a default and never by omitting it
  // canon:1ttscf — A case concerning the tied entity discloses the tie at the attribution level the member chooses
  "a next edition states the one before it, what the team did since, its bar, its stake, whom it names and what is opened":
    async (state, env) => {
      const w = world(state, env);
      const { entity } = await w.done("ann", createEntity, { kind: "office", label: "Harbor Board", aliases: [] });
      const { document, bytes } = await capture(w, "https://port.example.gov/minutes", MINUTES);
      await checkedText(w, document, null);
      const question = await finding(w, [document], { about: [{ entity }] as never });
      const first = await published(w, { project: TIPS, question, papers: [{ document, bytes }] });
      const bar = { capture: "B", connection: null };
      await w.done("ann", declareBar, { project: TIPS, bar, reason: "We hold to it.", was: null } as never);
      const since = at(w.clock.now()) as Instant;
      const slots = slotsOf(w);
      slots.stake = { stake: "We rent a berth there." as never, since };
      const action = "ACT-2026-aaaaaaaaaaaaaaaa" as never;
      const act = { is: "act", what: "The team wrote to the Board.", when: null } as const;
      slots.outward = { acts: [{ action, act }], risk: "undetermined" };
      const tie = { entity, kind: "holds", capacity: "employee", note: "I keep its books.", attribution: "team" };
      slots.concerns = [entity];
      const { line } = await w.done("bo", declareTie, tie);
      await w.done("bo", discloseTie, { tie: line, project: TIPS, attribution: "team" });
      const draft = await drafted(w, [question], [document], { of: first.case });
      await w.pass(SECOND);

      const people = [
        {
          key: "a",
          name: "Dana Ruiz",
          basis: "act",
          told: { is: "by_name" },
          beside: null,
          cites: [{ to: "finding", question }],
        },
      ];
      const account = [
        { text: "The team wrote to the Board.", cites: [{ to: "action", action }], as: "fact", framedBy: null },
      ];
      const as = { ...first, edition: 2 };
      const made = await composed(w, draft, { as, opens: "public" }, "ann", { people, account });
      const whole = made.document ?? assert.fail(wants(made).join(", "));
      assert.deepEqual([whole.case, whole.edition, whole.previous?.edition], [first.case, 2, 1]);
      assert.deepEqual(
        whole.timeline.weDid.map(({ when, what, source }) => [when?.precision, what, source]),
        [["day", "The team published edition 1 of this case.", "team_record"]],
      );
      assert.deepEqual([whole.actions, whole.account[0]?.cites], [[act], [{ to: "action", item: 0 }]]);
      assert.deepEqual([whole.bar?.capture, whole.bar?.connection, whole.bar?.reason], ["B", null, "We hold to it."]);
      assert.deepEqual(whole.stakes, { team: null, matter: { says: "We rent a berth there.", since } });
      const [key] = whole.findings.map((one) => one.key);
      assert.deepEqual(whole.people, [{ name: "Dana Ruiz", basis: "act", cites: [{ to: "finding", finding: key }] }]);
      assert.deepEqual(
        whole.ties.map(({ by, signs, ties }) => [by, signs, ties]),
        [
          [{ level: "team" }, true, []],
          [{ level: "team" }, false, ["Harbor Board"]],
        ],
      );
      assert.deepEqual(
        whole.thinking.map(({ is }) => is),
        ["question", "concluded"],
      );
      const faults = new Set(checkCaseDocument(whole).map(({ check }) => check));
      assert.deepEqual([...faults].sort(), ["no_relied_on_finding", "statement_missing"]);
    },

  // canon:1a89rd — A finding with an unresolved record contradiction may be published; publication discloses and never blocks
  // canon:kz6rn4 — The disclosure is stated and attributed
  "a conflict waits for an owner's word, with both sides in their words, and says so of one the case doesn't carry":
    async (state, env) => {
      const w = world(state, env);
      const { document } = await capture(w, "https://port.example.gov/minutes", MINUTES);
      const denied = "The lease was put to a vote";
      const [one, other] = [await finding(w, [document]), await finding(w, [document], {}, denied)];
      const claim = (question: string) => ({ claim: { question, version: "first" } });
      const candidate = await conflict(w, claim(one), claim(other));
      await w.pass(SECOND);

      const both = await composed(w, await drafted(w, [one, other], [document]));
      assert.equal(both.text, null);
      const wanted = both.wants.flatMap((want) => (want.want === "conflict_acknowledged" ? [want] : []));
      assert.deepEqual(
        wanted.map(({ finding: on, conflict: of, stated, unseen, told }) => [on, of, stated, unseen, told]),
        [one, other].map((on) => [on, candidate, "in_tension", false, "owners"]),
      );
      const stated = both.evidence.facts.contradictions ?? assert.fail(wants(both).join(", "));
      assert.deepEqual(
        stated.map(({ standing, acknowledged }) => [standing, acknowledged]),
        [
          ["in_tension", null],
          ["in_tension", null],
        ],
      );
      const [first, second] = both.evidence.facts.findings ?? [];
      assert.deepEqual(stated[0]?.sides, [
        { at: { to: "finding", finding: first?.key }, says: "The lease was approved without a vote" },
        { at: { to: "finding", finding: second?.key }, says: denied },
      ]);

      const alone = await composed(w, await drafted(w, [one], [document]));
      assert.deepEqual(alone.evidence.facts.contradictions?.[0]?.sides[1], { notCarried: true });
    },

  // canon:w6sevv — A conflict with a hidden project that remains at publication is stated and highlighted, never naming it
  // canon:pqp2ac — A conflict with a project the member may not see is told without anything about the other side
  "a conflict with what a hidden project asked for itself is one with a record not shown, whoever composes the case":
    async (state, env) => {
      const w = world(state, env);
      const { document } = await capture(w, "https://port.example.gov/minutes", MINUTES);
      const denied = "The lease was put to a vote";
      const one = await finding(w, [document]);
      const hidden = await opened(w, "What was said of it in private?", { project: MINE });
      await cited(w, hidden, { document, place: null });
      await accepted(w, hidden, denied);
      const claim = (question: string) => ({ claim: { question, version: "first" } });
      await conflict(w, claim(one), claim(hidden));
      await w.pass(SECOND);
      const draft = await drafted(w, [one], [document]);
      for (const [who, isUnseen] of [
        ["ann", false],
        ["bo", true],
      ] as const) {
        const made = await composed(w, draft, {}, who);
        const want = made.wants.find((each) => each.want === "conflict_acknowledged");
        assert.deepEqual(want?.want === "conflict_acknowledged" && [want.stated, want.unseen], [
          "record_not_shown",
          isUnseen,
        ]);
        const [stated] = made.evidence.facts.contradictions ?? assert.fail(wants(made).join(", "));
        assert.deepEqual([stated?.standing, stated?.sides.length], ["not_shown", 1]);
        for (const told of [MINE, hidden, denied]) assert.ok(!JSON.stringify([stated, want, made.pins]).includes(told));
      }
    },

  // canon:10edsg — A member's own matter with a public body is helped in a hidden project of their own, and nothing about the private person is ever published
  "in a member's own matter their word is wanted of the case as it reads, which another day doesn't change": async (
    state,
    env,
  ) => {
    const w = world(state, env);
    const { document } = await capture(w, "https://port.example.gov/minutes", MINUTES);
    const draft = await drafted(w, [await finding(w, [document])], [document]);
    const project = w.here.projects.get(TIPS) ?? assert.fail("no project");
    project.ownMatter = true;
    const shownOf = async (words = {}) => {
      const made = await composed(w, draft, {}, "ann", words);
      assert.deepEqual([wants(made), made.text === null], [["own_matter_stated"], false]);
      const [want] = made.wants;
      return want?.want === "own_matter_stated" ? want.shown : assert.fail("not wanted");
    };
    const shown = await shownOf();
    await w.pass(DAY);
    assert.equal(await shownOf(), shown);
    assert.notEqual(await shownOf({ title: "The lease of my neighbor" }), shown);
  },

  // canon:6n229v — The printed evidence cites only public material and counts what is withheld
  "a bias statement prints what the case carries and what its site serves to anyone, and counts what somebody gave":
    async (state, env) => {
      const w = world(state, env);
      const { entity } = await w.done("ann", createEntity, { kind: "office", label: "Harbor Board", aliases: [] });
      const { document } = await capture(w, "https://port.example.gov/minutes", MINUTES);
      const { document: served } = await capture(w, "https://port.example.gov/audit", "The Board lost its records.");
      const link = "https://www.dropbox.com/scl/audit.txt?rlkey=f7";
      const { document: shared } = await capture(w, link, "The Board lost its audit too.");
      const { document: given } = await bring(w, "The Board keeps two sets of minutes.");
      await givenBySomeone(w, given);
      const question = await finding(w, [document]);
      const { set, revision } = await w.done("ann", createBiasSet, {
        project: null,
        standsAt: "proposed",
        content: {
          title: "How we read the Harbor Board",
          opening: null,
          statements: [
            {
              id: null,
              kind: "scrutiny",
              effect: null,
              subject: entity,
              text: "Its minutes are checked against another source.",
              justification: "It has lost its records before.",
              citations: [document, served, shared, given].map((each) => ({ document: each, extent: paragraph(0) })),
              overrides: null,
              locked: false,
              measure: null,
              drafted: { text: null, justification: null },
            },
          ],
          doesNotEnforce: "Nothing is refused by it.",
          source: null,
          drafted: { title: null, opening: null, doesNotEnforce: null },
        },
      });
      await w.done("ann", moveBiasSet, { set, revision, to: "adopted", reason: "We read it together." });
      await w.done("ann", adoptBiasSet, { set, revision, project: null, reason: "It has earned it." });
      await w.settle();
      const made = await composed(w, await drafted(w, [question], [document]));
      const [statement] = made.evidence.facts.lens?.statements ?? assert.fail(wants(made).join(", "));
      const [material] = made.evidence.facts.materials ?? [];
      // Concluded before the set was adopted, the finding says so.
      // canon:mha29n — Hunch debt blocks ratification; bias debt is disclosed and blocks nothing
      assert.equal(made.evidence.facts.chain?.[0]?.concludedUnder, "another");
      assert.deepEqual(
        [statement?.citations, statement?.withheld],
        [[material?.sha256, "https://port.example.gov/audit"], 2],
      );
    },
});
