// Removing for good what may not be held, under each ground and a litigation hold; and that what a purge or a start does
// is what the contract says.
import assert from "node:assert/strict";
import { exportTombstones, nameExporter, parseStoreName, purge } from "@civicsmith/kernel-store";
import { casesObject } from "@civicsmith/workers-test/cases";
import * as C from "./both.ts";
import { newCase, publish } from "./editions.ts";
import { id, leftOut, MINUTE, says, TIPS, value, type World, world } from "./support.ts";

type Expunging = Parameters<World["done"]>[2];
const UNLAWFUL = { ground: "unlawful_to_hold" } as const;
const expunging = (draft: string, places: readonly object[], given: object = {}): never =>
  ({
    project: TIPS,
    draft,
    places,
    ground: UNLAWFUL,
    reason: "Nobody may hold it.",
    ...given,
  }) satisfies Expunging as never;

/** A draft with a reader's comment and acknowledgment, and a member's, all recorded. */
async function said(w: World) {
  const draft = await w.start({ title: "The harbor lease" });
  await w.write(draft, { left_out: leftOut("We left out the minutes.") });
  const link = await w.link(draft);
  const statement = (await w.shown(draft)).parts.left_out.stamp;
  const comment = await w.send(link, { is: "comment", on: null, text: "Her name is Vera Holt." });
  const ack = await w.send(link, { is: "acknowledgment", statement, words: "Vera Holt told me." });
  const recorded = await w.record(comment);
  await w.record(ack);
  w.clock.advance(MINUTE);
  await w.done("dee", C.acknowledgeStatement, { project: TIPS, draft, statement, words: "I know Vera Holt." });
  return { draft, link, statement, items: { comment, ack }, comment: String(recorded.comment) };
}

export const Cases = casesObject({
  // canon:9vk4q9 — Expunging is a named member's act on one of four grounds
  // canon:2tmbhk — Expunging reaches history and its manifest, leaving a tombstone
  // canon:d5kpaf — An expunging leaves a tombstone, never the content
  "each thing expunged is gone from every read, which says that it went, on what ground, by whom and when": async (
    state,
    env,
  ) => {
    const w = await world(state, env);
    const { draft, link, items, comment } = await said(w);
    const before = await w.copy(draft);
    const [outside, member] = before.readings.read;
    const removed = async (places: readonly object[]) =>
      (await w.done("bo", C.expungeFromDraft, expunging(draft, places))).stillInInbox.map(String);
    // The reader's words still wait to be expunged where they came in.
    assert.deepEqual(await removed([{ at: "comment", comment }]), [items.comment]);
    const by = { grant: link.grant };
    assert.deepEqual(await removed([{ at: "acknowledgment", by, when: outside?.at }]), [items.ack]);
    assert.deepEqual(await removed([{ at: "acknowledgment", by: { member: "dee" }, when: member?.at }]), []);
    assert.deepEqual(await removed([{ at: "recipient", grant: link.grant }]), []);

    const [held] = (await w.done("bo", C.commentsOnDraft, { project: TIPS, draft, after: null, limit: 10 })).items;
    assert.deepEqual([held?.text, held?.removed?.ground, held?.removed?.by], [null, UNLAWFUL, "bo"]);
    assert.deepEqual(held?.by, { recipient: null, grant: link.grant, recordedBy: "bo" });
    const { readings, copy } = await w.copy(draft);
    assert.deepEqual(
      readings.read.map(({ words, removed: gone }) => [words, gone?.ground]),
      [
        [null, UNLAWFUL],
        [null, UNLAWFUL],
      ],
    );
    assert.equal(copy.drawn.drawn, true);
    const [grant] = (await w.done("bo", C.grants, { project: TIPS, draft, after: null, limit: 10 })).items;
    assert.deepEqual([grant?.recipient, grant?.removed?.by, grant?.ended], [null, "bo", null]);
    const reader = await w.done("stranger", C.openReviewCopy, link);
    assert.deepEqual([reader.recipient, reader.comments, reader.acknowledged], [null, [], true]);
    // What is gone can't be named again, nor chosen for the case.
    for (const place of [
      { at: "comment", comment },
      { at: "recipient", grant: link.grant },
    ])
      assert.equal(await w.refused("bo", C.expungeFromDraft, expunging(draft, [place])), "nothing_there");
    assert.equal(await w.refusedWrite(draft, { comments: [comment] }), "comment_unknown");

    // No row and no tombstone holds a word of it.
    const { sql } = state.storage;
    for (const { name } of sql.exec(
      "SELECT name FROM sqlite_master WHERE type = 'table' AND name LIKE 'project\\_\\_slice\\_%' ESCAPE '\\'",
    ))
      for (const word of ["Vera Holt", "Rosa Lind"])
        assert.equal(JSON.stringify(sql.exec(`SELECT * FROM "${name}"`).toArray()).includes(word), false, String(name));
    const exporter = value(nameExporter(w.store, C.CASE_DRAFTS_PACKAGE.name));
    const left = value(exportTombstones(exporter, "project", 0, 100)).tombstones;
    assert.deepEqual(
      left.map((one) => [String(one.table), one.project, one.by]),
      Array(4).fill(["said", TIPS, "bo"]),
    );
  },

  // canon:7jqj2r — An expunging reaches live state and what comes after, not past editions
  "a part goes only once a case was published from the draft, and nothing of it is begun again": async (state, env) => {
    const w = await world(state, env);
    const draft = await w.start({ title: "The harbor lease" });
    const scope = "It covers one lease.";
    await w.write(draft, { scope: [says(scope, { as: "own_reason" })], left_out: leftOut("We left out Vera Holt.") });
    const part = (name: C.DraftPart) => expunging(draft, [{ at: "part", part: name }]);
    assert.equal(await w.refused("bo", C.expungeFromDraft, part("scope")), "changed_first");
    const as = { case: newCase(w), edition: 1 };
    value(await w.name(draft, as));
    const question = await w.question("Was it put to a vote?");
    await publish(w, { project: TIPS, question, papers: [id("INFO-2026-aaaaaaaaaaaaaaaa")] }, as.case);
    value(C.draftWasPublished(w.caseDrafts, TIPS, draft as C.CaseDraftId, as));
    const { stamp } = (await w.shown(draft)).parts.scope;
    await w.done("bo", C.expungeFromDraft, part("scope"));
    const { parts } = await w.shown(draft);
    assert.deepEqual([parts.scope.words, parts.scope.removed?.by, parts.scope.by], [null, "bo", "bo"]);
    assert.notEqual(parts.scope.stamp, stamp);
    assert.deepEqual((await w.copy(draft)).copy.removed, ["scope"]);
    assert.equal(await w.refused("bo", C.expungeFromDraft, part("scope")), "nothing_there");
    assert.equal(await w.refused("bo", C.expungeFromDraft, part("account")), "nothing_there");
    const next = await w.start({ case: as.case });
    assert.equal((await w.shown(next)).parts.scope.words, null);
  },

  // canon:9vk4q9 — Expunging is a named member's act on one of four grounds
  // canon:5qbxm3 — A litigation hold stops an expunging for confidentiality; one for the other three grounds proceeds, with the hold recorded on it
  "each ground is held to what it needs, and a litigation hold stops the confidential one alone": async (
    state,
    env,
  ) => {
    const w = await world(state, env);
    const { draft, comment, link } = await said(w);
    const place = { at: "comment", comment };
    const refused = (given: object, who: "bo" | "cy" = "bo", places: readonly object[] = [place]) =>
      w.refused(who, C.expungeFromDraft, expunging(draft, places, given));
    assert.equal(await refused({ ground: { ground: "court_order", order: " " } }), "ground_incomplete");
    const demand = { ground: "lawful_demand", demandKind: "records_act_order", demand: "No. 12" };
    assert.equal(await refused({ ground: { ...demand, demand: "" } }), "ground_incomplete");
    assert.equal(await refused({ ground: { ...demand, demandKind: "a_letter" } }), "demand_kind_unlisted");
    assert.equal(await refused({ reason: "" }), "text_malformed");
    assert.equal(await refused({}, "bo", []), "arguments_malformed");
    // Which of the places is at fault is told by its number among those given, wherever its words are held.
    for (const [wrong, code] of [
      [{ at: "comment", comment: "comment-0" }, "nothing_there"],
      [{ at: "kept_version", version: "none" }, "nothing_there"],
      [{ at: "proposals_of_gone" }, "nothing_there"],
      [{ at: "part", part: "left_out" }, "changed_first"],
    ] as const)
      assert.deepEqual(await w.ask("bo", C.expungeFromDraft, expunging(draft, [place, wrong])), {
        ok: false,
        code,
        facts: [{ name: "place", value: 1 }],
      });
    assert.equal(await refused({}, "cy"), "draft_unknown");
    w.here.idle.add("bo");
    assert.equal(await refused({}), "capability_missing");
    w.here.idle.clear();
    const confidential = { ground: { ground: "confidential" } };
    for (const [hold, code] of [
      [true, "hold_in_place"],
      [null, "hold_unknown"],
    ] as const) {
      w.here.hold = hold;
      assert.equal(await refused(confidential), code);
    }
    const [still] = (await w.done("bo", C.commentsOnDraft, { project: TIPS, draft, after: null, limit: 10 })).items;
    assert.equal(still?.text, "Her name is Vera Holt.");
    assert.equal(await refused({ ground: demand }), "accepted");
    w.here.hold = true;
    const order = { ground: "court_order", order: "No. 7" };
    assert.equal(await refused({ ground: order }, "bo", [{ at: "recipient", grant: link.grant }]), "accepted");
    w.here.hold = false;
    const { at } = await w.done("dee", C.commentOnDraft, { project: TIPS, draft, on: null, text: "So." });
    const [, last] = (await w.done("bo", C.commentsOnDraft, { project: TIPS, draft, after: null, limit: 10 })).items;
    assert.equal(last?.at, at);
    assert.equal(await refused(confidential, "bo", [{ at: "comment", comment: last?.comment }]), "accepted");
    // The package that keeps the holds is told of each that went on under one, in order, and of no other.
    const feed = C.draftsExpungedUnderHold(w.reviewCopies, TIPS, null, 1);
    assert.deepEqual(
      feed.expunged.map((one) => [one.draft, one.ground, one.by, one.hold]),
      [[draft, "lawful_demand", "bo", "unknown"]],
    );
    const more = C.draftsExpungedUnderHold(w.reviewCopies, TIPS, feed.next, 10);
    assert.deepEqual(
      more.expunged.map((one) => [one.ground, one.hold]),
      [["court_order", "in_place"]],
    );
    assert.deepEqual(C.draftsExpungedUnderHold(w.reviewCopies, TIPS, more.next, 10), { expunged: [], next: more.next });
    assert.deepEqual(
      C.draftsExpungedUnderHold(w.reviewCopies, id("PROJ-2026-bbbbbbbbbbbbbbbb"), null, 10).expunged,
      [],
    );
  },

  "what is expunged takes the evidence with it, which is drawn again for whoever did it": async (state, env) => {
    const w = await world(state, env);
    const { draft, comment } = await said(w);
    w.composing.ends = "not_composed";
    const before = w.composing.asked.length;
    await w.done("dee", C.expungeFromDraft, expunging(draft, [{ at: "comment", comment }]));
    assert.deepEqual((await w.copy(draft)).copy.drawn, { drawn: false, why: "not_drawn" });
    assert.deepEqual(
      w.composing.asked.slice(before).map(({ by }) => by),
      ["dee"],
    );
    assert.equal(w.composing.asked.at(-1)?.draft.comments.length, 0);
  },

  // canon:fef1ad — The outside reviewer
  "words written as something is expunged beside them are drawn for whoever wrote them, and never for who expunged":
    async (state, env) => {
      const w = await world(state, env);
      const expunged = (draft: string) =>
        state.storage.sql
          .exec("SELECT 1 FROM project__slice_review_copies__expunging WHERE draft = ?", draft)
          .toArray();
      let after = 0;
      for (let turns = 0; turns < 8; turns += 1) {
        const draft = await w.start({ title: "The lease" });
        const { comment } = await w.done("dee", C.commentOnDraft, {
          project: TIPS,
          draft,
          on: null,
          text: "Vera Holt.",
        });
        const parts = await w.puts(draft, { title: "The harbor lease" });
        let isLast = false;
        w.composing.asking = (what, by) => {
          if (what === "compose" && by === "bo") isLast = expunged(draft).length === 1;
        };
        const write = async () => {
          for (let turn = 0; turn < turns; turn += 1) await Promise.resolve();
          return w.done("bo", C.writeDraft, { project: TIPS, draft, parts });
        };
        await Promise.all([w.done("dee", C.expungeFromDraft, expunging(draft, [{ at: "comment", comment }])), write()]);
        if (!isLast) continue;
        after += 1;
        const { lastChange } = await w.shown(draft);
        assert.deepEqual([lastChange.what, lastChange.by], ["words", { member: "bo" }], `${turns} turns`);
      }
      assert.ok(after > 0, "no words were written after an expunging");
    },

  // canon:5qbxm3 — A litigation hold stops an expunging for confidentiality; one for the other three grounds proceeds, with the hold recorded on it
  "an AI's proposal is kept from an expunging as confidential while a hold stands anywhere in the team, and a member's words go":
    async (state, env) => {
      const w = await world(state, env);
      const { draft, comment } = await said(w);
      const sentences = [says("It was leased.", { as: "fact" })];
      const proposal = { project: TIPS, draft, is: "account", framing: "in_time", sentences };
      const made = await w.done("run", C.proposeDrafting, { request: null, proposal } as never);
      const [words, byAi] = [
        { at: "comment", comment },
        { at: "proposal", proposal: made.proposal },
      ];
      const removes = (place: object, ground: object) =>
        w.refused("bo", C.expungeFromDraft, expunging(draft, [place], { ground }));
      w.here.isElsewhere = true;
      assert.equal(await removes(byAi, { ground: "confidential" }), "hold_in_place");
      assert.equal(await removes(words, { ground: "confidential" }), "accepted");
      assert.equal(await removes(byAi, UNLAWFUL), "accepted");
      // Whoever placed the hold, wherever it stands, is told of the AI's alone.
      assert.deepEqual(
        C.draftsExpungedUnderHold(w.reviewCopies, TIPS, null, 9).expunged.map((one) => [
          one.over,
          one.ground,
          one.hold,
        ]),
        [[null, "unlawful_to_hold", "in_place"]],
      );
    },

  "what a member may see is asked before an expunging takes anything": async (state, env) => {
    const w = await world(state, env);
    const { draft, comment } = await said(w);
    const cites = [{ to: "material", document: "INFO-1", capture: null }];
    const sentences = [says("It was leased.", { as: "fact", cites })];
    const proposal = { project: TIPS, draft, is: "account", framing: "in_time", sentences };
    const made = await w.done("run", C.proposeDrafting, { request: null, proposal } as never);
    const held = () =>
      state.storage.sql.exec("SELECT 1 FROM project__slice_review_copies__said WHERE said = ?", comment).toArray();
    const stood: number[] = [];
    w.composing.asking = (what) => {
      if (what === "sees") stood.push(held().length);
    };
    const places = [
      { at: "comment", comment },
      { at: "proposal", proposal: made.proposal },
    ];
    await w.done("bo", C.expungeFromDraft, expunging(draft, places));
    assert.ok(stood.length > 0 && stood.every((one) => one === 1), JSON.stringify(stood));
    assert.equal(held().length, 0);
  },

  "a purge of one project leaves no draft of it, and every other project's": async (state, env) => {
    const w = await world(state, env);
    const { draft, link } = await said(w);
    const dues = id("PROJ-2026-bbbbbbbbbbbbbbbb");
    const other = (await w.done("cy", C.startDraft, { project: dues, case: null, title: "The dues" })).draft;
    const name = value(parseStoreName("oakland-team"));
    value(await purge(w.store, name, { form: "bundle", bundle: TIPS }));
    assert.equal(await w.refused("bo", C.readDraft, { project: TIPS, draft }), "draft_unknown");
    assert.equal(await w.refused("stranger", C.openReviewCopy, link), "link_unknown");
    assert.equal((await w.done("cy", C.readDraft, { project: dues, draft: other })).title, "The dues");
    await w.settle();
  },

  "it does not start where a package it registers with refuses, and says which": async (state, env) => {
    const w = await world(state, env);
    const again = C.startReviewCopies(w.copiesStart);
    assert.deepEqual(again, {
      ok: false,
      code: "registration_refused",
      package: "slice/case-drafts",
      packageCode: "copy_keeper_registered",
    });
  },
});
