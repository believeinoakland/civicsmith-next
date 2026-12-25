// The versions of a draft kept while a litigation hold covers its case: what is kept, who reads it, and that it goes.
import assert from "node:assert/strict";
import { casesObject } from "@civicsmith/workers-test/cases";
import * as C from "../../contract.ts";
import { newCase, publish } from "./editions.ts";
import { actor, id, leftOut, says, TIPS, value, type World, world } from "./support.ts";

const page = { project: TIPS, after: null, limit: 50 };
const kept = async (w: World, draft: string, who: "bo" | "dee" = "bo") =>
  w.done(who, C.keptVersions, { ...page, draft });
const titles = async (w: World, draft: string) => (await kept(w, draft)).items.map(({ words }) => words);
/** Every row of the package that holds a word. */
const holding = (state: DurableObjectState, word: string): readonly string[] => {
  const { sql } = state.storage;
  return [...sql.exec("SELECT name FROM sqlite_master WHERE type = 'table' AND name LIKE '%case_drafts%'")]
    .map(({ name }) => String(name))
    .filter((name) => JSON.stringify(sql.exec(`SELECT * FROM "${name}"`).toArray()).includes(word));
};
export const Cases = casesObject({
  // canon:6v3f9w — Nothing named in a litigation hold is purged
  "without a hold words written over are gone, and under one the draft as it stood and each version after it are kept":
    async (state, env) => {
      const w = await world(state, env);
      const draft = await w.start({ title: "First words" });
      await w.write(draft, { title: "Second words" });
      assert.deepEqual(await kept(w, draft), { items: [], next: null, keeping: false });
      assert.equal((await w.shown(draft)).keepsVersions, false);
      assert.deepEqual(holding(state, "First words"), []);

      w.here.hold = true;
      assert.equal((await w.shown(draft)).keepsVersions, true);
      const { stamp } = (await w.shown(draft)).parts.title;
      await w.write(draft, { title: "Third words" }, "dee");
      // The same words again are no version, and a part nobody wrote has nothing to keep.
      await w.write(draft, { title: "Third words", area: "The harbor" });
      await w.write(draft, { title: null });
      const { items, keeping } = await kept(w, draft);
      assert.equal(keeping, true);
      assert.deepEqual(
        items.map((one) => [one.part, one.words, one.by, one.kept.by]),
        [
          ["title", "Third words", "dee", "bo"],
          ["title", "Second words", "bo", "dee"],
        ],
      );
      assert.equal(items[1]?.version, stamp);
      const first = await w.done("bo", C.keptVersions, { ...page, draft, limit: 1 });
      const next = await w.done("bo", C.keptVersions, { ...page, draft, limit: 1, after: first.next });
      assert.deepEqual([...first.items, ...next.items], items);
      assert.equal(next.next, null);
      assert.equal(await w.refused("bo", C.keptVersions, { ...page, draft, after: "x-1" }), "position_malformed");
    },

  "whoever may see the draft reads its kept versions, with what they may not see said to be unseen, and nobody else":
    async (state, env) => {
      const w = await world(state, env);
      const draft = await w.start();
      const cites = [{ to: "calculation", calculation: "CALC-SECRET" }];
      await w.write(draft, { scope: [says("It was added up.", { as: "fact", cites } as never)] });
      w.here.hold = true;
      await w.write(draft, { scope: null });
      w.copies.hidden.add("CALC-SECRET");
      const [version] = (await kept(w, draft, "dee")).items;
      assert.deepEqual(version?.part === "scope" ? version.words[0]?.cites : null, [{ unseen: true }]);
      assert.equal(version?.part === "scope" ? version.words[0]?.text : null, "It was added up.");
      for (const who of ["cy", "eve"] as const)
        assert.equal(await w.refused(who, C.keptVersions, { ...page, draft }), "draft_unknown");
      assert.notEqual(await w.refused("run", C.keptVersions, { ...page, draft }), "accepted");
      // Nothing of it goes to whoever gives the copy.
      assert.equal(JSON.stringify(w.held(draft)).includes("added up"), false);
    },

  "kept versions go once no hold covers them, whether or not the release is told, and until then stay": async (
    state,
    env,
  ) => {
    const w = await world(state, env);
    const draft = await w.start({ title: "First words" });
    w.here.hold = true;
    await w.write(draft, { title: "Second words" });
    C.draftHoldReleased(w.caseDrafts, TIPS);
    assert.deepEqual(await titles(w, draft), ["First words"]);
    // Where it can't be told whether one stands, what is kept stays and more is kept.
    w.here.hold = null;
    await w.write(draft, { title: "Third words" });
    C.draftHoldReleased(w.caseDrafts, TIPS);
    assert.deepEqual(await titles(w, draft), ["Second words", "First words"]);
    w.here.hold = false;
    assert.deepEqual(await kept(w, draft), { items: [], next: null, keeping: false });
    C.draftHoldReleased(w.caseDrafts, TIPS);
    C.draftHoldReleased(w.caseDrafts, TIPS);
    assert.deepEqual(holding(state, "First words"), []);
    // A release nobody told of is found by the consumer.
    w.here.hold = true;
    await w.write(draft, { title: "Fourth words" });
    w.here.hold = false;
    assert.equal(holding(state, "Third words").length, 1);
    assert.equal(await w.settle(), true);
    assert.deepEqual(holding(state, "Third words"), []);
    assert.equal(await w.settle(), false);
  },

  // canon:mdtadz — The activity level is one of five worded steps, computed from members' real work in the last 13 weeks
  "which drafts a member worked on is told in order, once for each day, and reading one is no work": async (
    state,
    env,
  ) => {
    const w = await world(state, env);
    const [first, second] = [await w.start({ title: "First" }), await w.start({ title: "Second" })];
    const told = (after: number | null = null) => C.draftsWorkedAfter(w.caseDrafts, TIPS, after as never, 50);
    const { worked, next } = told();
    assert.deepEqual(worked.map(({ draft }) => draft).sort(), [first, second].sort());
    await w.write(first, { title: "First words" }, "dee");
    assert.deepEqual(
      told(next).worked.map(({ draft }) => draft),
      [first],
    );
    assert.equal(told().worked.length, 2);
    const since = told().next;
    await w.shown(first);
    assert.deepEqual(told(since), { worked: [], next: since });
    w.clock.advance(24 * 60 * 60_000);
    await w.done("bo", C.setDraftAside, { project: TIPS, draft: second } as never);
    assert.deepEqual(
      told(since).worked.map(({ draft }) => draft),
      [second],
    );
    assert.equal(told().worked.length, 3);
    // What joins a copy is work, and so is what a member does on it that joins nothing, though the date stays.
    const { change, lastChange } = w.held(first);
    const before = told().next;
    w.joined(first, { what: "nothing", by: actor("dee") });
    assert.deepEqual([w.held(first).change, w.held(first).lastChange], [change, lastChange]);
    assert.deepEqual(
      told(before).worked.map(({ draft }) => draft),
      [first],
    );
  },

  "until a reader of holds is registered every version is kept, and there is one reader": async (state, env) => {
    const w = await world(state, env, { holds: false });
    const draft = await w.start({ title: "First words" });
    await w.write(draft, { title: "Second words" });
    assert.deepEqual(await titles(w, draft), ["First words"]);
    value(C.registerDraftHolds(w.caseDrafts, () => false));
    const again = C.registerDraftHolds(w.caseDrafts, () => true);
    assert.deepEqual([again.ok, again.ok ? null : again.code], [false, "draft_holds_registered"]);
    assert.deepEqual(await titles(w, draft), []);
  },

  // canon:zvg7vw — Any member who can see an action, entry, case or project may place a litigation hold on it with a reason, and release it the same way
  "a hold on a case covers its draft alone, and a draft taken off that case leaves all it held behind": async (
    state,
    env,
  ) => {
    const w = await world(state, env);
    const as = { case: newCase(w), edition: 1 };
    const first = await w.start({ title: "The lease" });
    const other = await w.start({ title: "The dues" });
    value(await w.name(first, as));
    w.here.holdOn = (_, of) => of === as.case;
    await w.write(first, { title: "The harbor lease" });
    await w.write(other, { title: "The harbor dues" });
    assert.deepEqual([await titles(w, first), await titles(w, other)], [["The lease"], []]);
    // Another draft takes the name, so that no hold on the case reaches the first any more.
    value(await w.name(other, as));
    await w.write(first, { title: "Something else" });
    assert.deepEqual(await titles(w, first), ["The harbor lease", "The lease"]);

    const question = await w.question("Was it put to a vote?");
    await publish(w, { project: TIPS, question, papers: [id("INFO-2026-aaaaaaaaaaaaaaaa")] }, as.case);
    value(C.draftWasPublished(w.caseDrafts, TIPS, other as C.CaseDraftId, as));
    const next = await w.start({ case: as.case });
    await w.write(next, { title: "The lease, again", scope: [says("It covers one lease.", { as: "own_reason" })] });
    const before = (await w.shown(next)).stands;
    await w.done("ann", C.setDraftCase, { project: TIPS, draft: next, case: null, from: before });
    await w.write(next, { title: "Another case" });
    const words = (await kept(w, next)).items.map(({ part, words: held }) => [part, JSON.stringify(held)]);
    assert.ok(words.some(([part, held]) => part === "title" && held?.includes("The lease, again")));
    assert.ok(words.some(([part, held]) => part === "scope" && held?.includes("It covers one lease.")));
  },

  "a version kept as its draft left one case, and written over under a hold on another, stays until neither holds it":
    async (state, env) => {
      const w = await world(state, env);
      const question = await w.question("Was it put to a vote?");
      const { case: to } = await publish(w, { project: TIPS, question, papers: [id("INFO-2026-aaaaaaaaaaaaaaaa")] });
      const from = newCase(w);
      const draft = await w.start({ title: "The lease" });
      value(await w.name(draft, { case: from, edition: 1 }));
      const held = new Set<string>([from, to]);
      w.here.holdOn = (_, of) => of !== null && held.has(of);
      const move = { project: TIPS, draft, case: to, from: { as: "new_case" } } as const;
      await w.done("ann", C.setDraftCase, move);
      await w.write(draft, { title: "The harbor lease" });
      assert.deepEqual(await titles(w, draft), ["The lease"]);
      held.delete(from);
      C.draftHoldReleased(w.caseDrafts, TIPS);
      assert.deepEqual(await titles(w, draft), ["The lease"]);
      held.delete(to);
      assert.deepEqual(await titles(w, draft), []);
      C.draftHoldReleased(w.caseDrafts, TIPS);
      assert.deepEqual(holding(state, '"The lease'), []);
    },

  // canon:2tmbhk — Expunging reaches history and its manifest, leaving a tombstone
  // canon:5qbxm3 — A litigation hold stops an expunging for confidentiality; one for the other three grounds proceeds, with the hold recorded on it
  "an expunging that goes on under a hold reaches the versions kept, by themselves or with their part": async (
    state,
    env,
  ) => {
    const w = await world(state, env);
    w.here.hold = true;
    const draft = await w.start({ title: "The harbor lease" });
    await w.write(draft, { left_out: leftOut("We left out Vera Holt.") });
    await w.write(draft, { left_out: leftOut("We left out Rosa Lind.") });
    await w.write(draft, { left_out: leftOut("We left out the minutes.") });
    const [rosa, vera] = (await kept(w, draft)).items;
    assert.ok(rosa !== undefined && vera !== undefined);
    const one = [{ at: "kept_version", version: vera.version }] as const;
    assert.deepEqual(await w.takeOut(draft, one, "confidential"), { code: "hold_in_place" });
    const { change } = w.held(draft);
    assert.equal(await w.takeOut(draft, one), "gone");
    assert.deepEqual(holding(state, "Vera Holt"), []);
    assert.deepEqual(await w.takeOut(draft, one), { code: "nothing_there", place: 0 });
    assert.deepEqual(
      (await kept(w, draft)).items.map(({ version }) => version),
      [rosa.version],
    );
    // The date is the caller's to move: nothing of the draft as it stands went.
    assert.equal(w.held(draft).change, change);

    const as = { case: newCase(w), edition: 1 };
    value(await w.name(draft, as));
    const question = await w.question("Was it put to a vote?");
    await publish(w, { project: TIPS, question, papers: [id("INFO-2026-aaaaaaaaaaaaaaaa")] }, as.case);
    value(C.draftWasPublished(w.caseDrafts, TIPS, draft as C.CaseDraftId, as));
    assert.equal(await w.takeOut(draft, [{ at: "part", part: "left_out" }]), "gone");
    assert.deepEqual(holding(state, "Rosa Lind"), []);
    assert.deepEqual((await kept(w, draft)).items, []);
  },

  // canon:8rjp59 — Where no draft holds the published sentence, the publisher is named as its writer
  "each draft that states what was left out in the same words is told with who wrote it, and never from a version kept":
    async (state, env) => {
      const w = await world(state, env);
      w.here.hold = true;
      const [draft, other] = [await w.start(), await w.start()];
      await w.write(draft, { left_out: leftOut("We left out the minutes.") }, "dee");
      const cites = [{ to: "level", level: "internet" }];
      await w.write(other, { left_out: { sentences: [says("We left out the minutes.", { cites })], exclusions: [] } });
      const statement = (await w.shown(draft)).parts.left_out.words ?? assert.fail("nothing was left out");
      const stating = () => C.draftsStating(w.caseDrafts, TIPS, statement);
      const [mine, theirs] = [w.held(draft).parts.left_out.stamp, w.held(other).parts.left_out.stamp];
      const both = [
        { draft, stamp: mine, writer: "dee" },
        { draft: other, stamp: theirs, writer: "bo" },
      ];
      assert.deepEqual(new Set(stating()), new Set(both));
      await w.write(draft, { left_out: leftOut("We left out the ledger.") });
      assert.equal((await kept(w, draft)).items.length, 1);
      assert.deepEqual(stating(), [both[1]]);
    },
});
