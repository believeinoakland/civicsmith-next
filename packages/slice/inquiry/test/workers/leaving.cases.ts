// Removing for good what a question may not hold, with every state it had before; and what stands beside the question
// that goes with it.
import assert from "node:assert/strict";
import type { WorkProposalId } from "@civicsmith/kernel-work";
import { casesObject } from "@civicsmith/workers-test/cases";
import * as C from "../../contract.ts";
import { actor, DUES, inDocument, MINE, NONE, PARA, text, type World, world } from "./support.ts";

const LEASE = "Was the harbor lease put to a vote?";
const reason = "It may not be held.";
const UNLAWFUL = { ground: "unlawful_to_hold" } as const;
const SAID = "zebra-crossing";

async function asked(w: World) {
  const document = await w.read(text("The Board approved the lease.", "No vote was held."));
  const { question } = await w.open(`Did ${SAID} vote?`, { about: [{ document }] });
  const one = (await w.cite(question, inDocument(document, PARA(0)), { note: `${SAID} says so.` })).leg;
  const two = (await w.cite(question, inDocument(document, PARA(1)))).leg;
  return { document, question, one, two };
}
/** Every row of every table, and what the record keeps, as text. */
const everything = (w: World): string =>
  JSON.stringify(
    w.state.storage.sql
      .exec(
        "SELECT name FROM sqlite_master WHERE type = 'table' AND name NOT LIKE '%corpus%' AND name NOT LIKE '\\_%' ESCAPE '\\'",
      )
      .toArray()
      .map(({ name }) => [name, w.state.storage.sql.exec(`SELECT * FROM "${name}"`).toArray()]),
  );
const expunge = async (
  w: World,
  question: string,
  places: readonly C.ExpungedPlace[],
  given: object = {},
  who: "ann" | "run" = "ann",
) =>
  w.ask(who, C.expungeFromQuestion, {
    question,
    seen: await w.seen(question),
    places,
    ground: UNLAWFUL,
    reason,
    ...given,
  });
const code = async (...given: Parameters<typeof expunge>) => {
  const answer = await expunge(...given);
  return answer.ok ? "accepted" : answer.code;
};

export const Cases = casesObject({
  // canon:9vk4q9 — Expunging is a named member's act on one of four grounds
  // canon:2tmbhk — Expunging reaches history and its manifest, leaving a tombstone
  // canon:d5kpaf — An expunging leaves a tombstone, never the content
  "what a question said once is gone from every row, and the history says that something was expunged": async (
    state,
    env,
  ) => {
    const w = await world(state, env);
    const { question, one } = await asked(w);
    assert.equal(await code(w, question, [{ at: "words", instead: LEASE }]), "changed_first");
    const reword = {
      question,
      seen: await w.seen(question),
      words: LEASE,
      reason: `Not ${SAID}.`,
      acknowledged: [],
      drafted: null,
    };
    await w.done("ann", C.rewordQuestion, reword);
    const { at } = (await w.shown(question)).basis.legs[0] as C.LegShown;
    const change = {
      question,
      leg: one,
      was: at,
      role: "supports",
      stated: { capture: null, connection: null },
      hunch: false,
      note: null,
      drafted: null,
      reason,
    } as const;
    await w.done("ann", C.changeLeg, change);
    assert.ok(everything(w).includes(SAID));
    assert.equal(await code(w, question, [], {}, "run"), "assistant_fenced");
    assert.equal(await code(w, question, [], { seen: "old" }), "question_moved");
    assert.equal(await code(w, question, [], { ground: { ground: "court_order", order: " " } }), "ground_incomplete");
    const demand = { ground: "lawful_demand", demandKind: "whim", demand: "A letter" };
    assert.equal(await code(w, question, [], { ground: demand }), "demand_kind_unlisted");
    assert.equal(await code(w, question, [], { reason: "" }), "text_malformed");
    assert.equal(await code(w, question, [{ at: "wait", wait: "none" }]), "nothing_there");
    assert.equal(await code(w, question, []), "accepted");
    assert.ok(!everything(w).includes(SAID));
    const { items } = await w.done("bo", C.questionHistory, { question, after: null, limit: 20 });
    assert.deepEqual([items[0]?.did, items[0]?.by, items.at(-1)?.did], ["expunged", actor("ann"), "asked"]);
    assert.equal((await w.shown(question)).basis.legs.length, 2);
    assert.deepEqual(C.questionsExpungedUnderHold(w.inquiries, null, 10).expunged, []);
  },
  "an account goes whole: its name is not given again, and what came of it stands as derived from nothing": async (
    state,
    env,
  ) => {
    const w = await world(state, env);
    const { question, one } = await asked(w);
    await w.version(question, "first", { claim: `${SAID} voted.` });
    await w.version(question, "second", { derivedFrom: "first", legs: [one] });
    await w.version(question, "alone", { description: `What ${SAID} said.` });
    const goes = (version: string) => ({ at: "version", version }) as const;
    assert.equal(await code(w, question, [goes("none")]), "nothing_there");
    assert.equal(await code(w, question, [goes("first"), goes("alone")]), "accepted");
    assert.ok(!everything(w).includes(`${SAID} voted`) && !everything(w).includes(`What ${SAID}`));
    for (const version of ["first", "alone"]) {
      assert.equal(await w.refused("ann", C.readVersion, { question, version }), "version_unknown");
      const seen = await w.seen(question);
      const again = {
        question,
        seen,
        derivedFrom: null,
        name: version,
        description: "x",
        claim: null,
        legs: [one],
        grounds: [],
        regroupedWhy: null,
        drafted: null,
      };
      assert.equal(await w.refused("ann", C.writeVersion, again), "version_name_refused");
    }
    const { items } = await w.done("ann", C.versionsOf, { question, after: null, limit: 10 });
    assert.deepEqual(
      items.map((v) => [v.name, v.derivedFrom]),
      [["second", null]],
    );
    const feed = C.questionsChangedAfter(w.inquiries, null, 100).changes;
    assert.deepEqual(
      feed
        .filter((v) => v.what === "version_expunged")
        .map((v) => v.version)
        .sort(),
      // One an account still comes from is held by its name; the other's name went with it.
      ["first", null],
    );
    await w.audit();
    await w.version(question, "third", { claim: "x" });
    await w.conclude(question, "No vote was held");
    assert.equal(await code(w, question, [goes("on No vote was held")]), "version_concluded_on");
  },
  // canon:5qbxm3 — A litigation hold stops an expunging for confidentiality; one for the other three grounds proceeds, with the hold recorded on it
  "a hold stops one for confidentiality, and is told of beside any other": async (state, env) => {
    const w = await world(state, env);
    const { question } = await asked(w);
    w.here.hold = true;
    const confidential = { ground: { ground: "confidential" } };
    assert.equal(await code(w, question, [], confidential), "hold_in_place");
    w.here.hold = null;
    assert.equal(await code(w, question, [], confidential), "hold_unknown");
    assert.equal(await code(w, question, []), "accepted");
    w.here.hold = true;
    assert.equal(await code(w, question, []), "accepted");
    const { expunged, next } = C.questionsExpungedUnderHold(w.inquiries, null, 10);
    assert.deepEqual(
      expunged.map((one) => [one.question, one.ground, one.by, one.hold]),
      [
        [question, "unlawful_to_hold", actor("ann"), "unknown"],
        [question, "unlawful_to_hold", actor("ann"), "in_place"],
      ],
    );
    assert.deepEqual(C.questionsExpungedUnderHold(w.inquiries, next, 10).expunged, []);
  },
  "a divided question's words, notes and reasons are expunged where they stand, and so are a wait and why it was raised":
    async (state, env) => {
      const w = await world(state, env);
      const { document, question, one, two } = await asked(w);
      await w.done("ann", C.groupLegs, {
        question,
        seen: await w.seen(question),
        reason: null,
        grounds: [{ label: "a", legs: [one, two], statement: `Since ${SAID} was there.`, drafted: null }],
      });
      const parts = [one, two].map((leg) => ({ question: "What then?", drafted: null, about: [], legs: [leg] }));
      const { parts: made } = await w.done("ann", C.divideQuestion, {
        question,
        seen: await w.seen(question),
        reason,
        parts,
        acknowledged: [],
      });
      const child = made[0] ?? "";
      const places = [
        { at: "words", instead: LEASE },
        { at: "note", leg: one },
        { at: "ground", label: "a" },
      ] as const;
      assert.equal(await code(w, question, [{ at: "note", leg: two }]), "nothing_there");
      assert.equal(await code(w, question, places), "accepted");
      const shown = await w.shown(question);
      assert.deepEqual(
        [shown.state, shown.words, shown.basis.legs[0]?.note, shown.basis.grounds[0]?.statement],
        ["divided", LEASE, null, null],
      );
      const noted = (await w.shown(child)).basis.legs[0] as C.LegShown;
      assert.equal(noted.note, `${SAID} says so.`);

      const { wait } = await w.done("ann", C.setWait, {
        question: child,
        what: SAID,
        from: null,
        by: "2026-12-30",
        project: null,
      });
      assert.equal(await code(w, child, [{ at: "wait", wait: wait.wait }]), "accepted");
      assert.deepEqual((await w.shown(child)).waits, []);
      const from = { instances: [document], why: `${SAID} again.` };
      const raised = await w.done("run", C.surfaceQuestion, { question: "Why?", about: [], from });
      const why = [{ at: "surfaced_why" }] as const;
      assert.equal(await code(w, raised.question, why), "accepted");
      assert.equal(await code(w, raised.question, why), "nothing_there");
      const { origin } = await w.shown(raised.question);
      assert.ok(origin.from === "machine" && origin.why === null);
      await w.audit();
    },

  // canon:2tmbhk — Expunging reaches history and its manifest, leaving a tombstone
  "a claim concluded on and a reason once given are nowhere after, whatever moves they went with": async (
    state,
    env,
  ) => {
    const w = await world(state, env);
    const { question } = await w.open(LEASE, { project: MINE });
    await w.cite(question, inDocument(await w.read(text("The Board approved the lease."))));
    await w.version(question, "first", { claim: `${SAID} took a bribe.` });
    const conclude = { question, version: "first", falsifier: NONE, drafted: null };
    await w.done("ann", C.concludeQuestion, { ...conclude, seen: await w.seen(question) });
    const why = `${SAID} said so.`;
    await w.done("ann", C.reopenQuestion, { question, seen: await w.seen(question), reason: why, acknowledged: [] });
    const aside = { question, seen: await w.seen(question), to: "deferred", reason: why } as const;
    await w.done("ann", C.setQuestionAside, aside);
    await w.done("ann", C.reopenQuestion, { question, seen: await w.seen(question), reason, acknowledged: [] });
    await w.done("ann", C.makeTeamQuestion, { question, seen: await w.seen(question), reason: why });
    assert.ok(everything(w).includes(SAID));
    assert.equal(await code(w, question, [{ at: "version", version: "first" }]), "accepted");
    assert.ok(!everything(w).includes(SAID));
    await w.audit();
  },
  // canon:9vk4q9 — Expunging is a named member's act on one of four grounds
  "an expunged account's name goes from what came of it, a suggestion among them, and from the feed": async (
    state,
    env,
  ) => {
    const w = await world(state, env);
    const { document, question } = await asked(w);
    await w.version(question, SAID, { claim: "x" });
    const proposal = await w.suggest(question, [document], { derivedFrom: SAID });
    assert.equal(await code(w, question, [{ at: "version", version: SAID }]), "accepted");
    const { items } = await w.done("ann", C.versionsOf, { question, after: null, limit: 10 });
    assert.deepEqual(
      items.map((one) => one.derivedFrom),
      [null],
    );
    const { changes } = C.questionsChangedAfter(w.inquiries, null, 100);
    assert.deepEqual(
      changes.filter((one) => one.what.startsWith("version")).map((one) => [one.what, one.version]),
      [
        ["version", null],
        ["version_expunged", null],
      ],
    );
    const taken = { uptake: "as_proposed" } as const;
    const args = { proposal: proposal as WorkProposalId, taken };
    assert.equal((await w.done("ann", C.acceptSuggestedVersion, args)).version.derivedFrom, null);
  },
  // canon:2x4bv8 — Why the evidence is shared and the thinking is not
  "a member expunges nothing they may not see, and is told that nothing is there": async (state, env) => {
    const w = await world(state, env);
    w.here.ownMatters.clear();
    const raised = await w.surface("Why two copies?", await w.read(text("One.")), "hidden");
    const taking = { question: raised, seen: await w.seen(raised), words: null, reason, acknowledged: [] };
    await w.done("ann", C.takeUpForTeam, taking);
    const as = async (who: "ann" | "bo", question: string, places: readonly C.ExpungedPlace[]) =>
      w.refused(who, C.expungeFromQuestion, {
        question,
        seen: await w.seen(question, who),
        places,
        ground: UNLAWFUL,
        reason,
      });
    const why = [{ at: "surfaced_why" }] as const;
    assert.equal(await as("bo", raised, why), "nothing_there");
    assert.equal(await as("ann", raised, why), "accepted");

    const { question, one, two } = await asked(w);
    const secret = await w.read(text("Told in confidence."));
    await w.limit(secret, [DUES]);
    const { leg } = await w.cite(question, inDocument(secret), { limited: true });
    const grounds = [{ label: "a", legs: [leg], statement: `${SAID} told me.`, drafted: null }];
    await w.done("ann", C.groupLegs, { question, seen: await w.seen(question), grounds, reason });
    const parts = [
      { question: "One?", drafted: null, about: [], legs: [one, two] },
      { question: "Two?", drafted: null, about: [], legs: [leg] },
    ];
    await w.done("ann", C.divideQuestion, { question, seen: await w.seen(question), reason, parts, acknowledged: [] });
    const ground = [{ at: "ground", label: "a" }] as const;
    assert.equal(await as("bo", question, ground), "nothing_there");
    assert.equal(await as("ann", question, ground), "accepted");
  },
});
