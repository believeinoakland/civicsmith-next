import assert from "node:assert/strict";
import { recordSourceStatus } from "@civicsmith/intake-capture";
import type { Id, Instant } from "@civicsmith/kernel-grammar";
import type { ReadItem } from "@civicsmith/kernel-notice";
import { transact } from "@civicsmith/kernel-store";
import { FOLLOWING_PACKAGE, stopFollow } from "@civicsmith/slice-following";
import { addIdentifier, resolve, testify } from "@civicsmith/substrate-entities";
import { casesObject } from "@civicsmith/workers-test/cases";
import {
  answerWatchQuestion,
  dutyTold,
  type MarkableChange,
  markWatched,
  registerMarkable,
  WATCHES_PACKAGE,
} from "../../contract.ts";
import { duty, follow, link, OTHER, PLAN, plan } from "./linked.ts";
import {
  at,
  bringLimited,
  bytesOf,
  capture,
  DAY,
  entity,
  HOUR,
  member,
  START,
  TIPS,
  type Who,
  type World,
  world,
} from "./world.ts";

const AGENDA = "https://board.example.gov/agenda";
const DATA = "https://data.example.gov/a.csv";
const LAST_DAY = "2027-03-31";

const told = (w: World, who: Who): Promise<readonly ReadItem[]> => w.items(who, WATCHES_PACKAGE);
/** What each item says: its code, how many changes, how it was found, and how many documents it names. */
const said = async (w: World, who: Who) =>
  (await told(w, who)).map(({ summary, basis, instances }) => {
    const { derivation } = basis;
    const how = derivation === null ? null : derivation.shown ? derivation.how.code : derivation.why;
    return [summary.code, summary.values.changes, how, instances.length];
  });
const mark = (w: World, who: Who, kind: string, id: string, on = true) =>
  w.done(who, markWatched, { item: { kind, id }, on });
/** Has the package that looks for changes say how a document's source stands, as of now. */
async function sourceStands(w: World, document: Id<string>, status: "modified" | "removed"): Promise<void> {
  const ctx = await w.as("ann");
  const { store } = w.holds(WATCHES_PACKAGE);
  const by = { producedBy: { component: "the-cases", version: "1" } as never, actor: ctx.caller };
  const done = transact(store, by, (tx) => recordSourceStatus(w.capturing, tx, ctx, document, status));
  assert.equal(done.ok, true);
}

export const Cases = casesObject({
  // canon:yjtmcf — Watch mark
  // canon:25nyjs — A watch mark is read back only to the member who set it
  "a document marked tells its member alone of a newer copy, and once that its source is gone": async (state, env) => {
    const w = world(state, env);
    const document = await capture(w, AGENDA, "The agenda of the board.\n");
    w.clock.advance(HOUR);
    await capture(w, AGENDA, "The agenda of the board, read before it was marked.\n");
    w.clock.advance(HOUR);
    await mark(w, "bo", "document", document);
    assert.deepEqual(await said(w, "bo"), []);
    w.clock.advance(DAY);
    const last = await capture(w, AGENDA, "The agenda of the board, with one more matter.\n");
    assert.deepEqual(await said(w, "bo"), [["newer_copy", 1, "by_comparison", 1]]);
    // Each version of an address is told that it is gone.
    w.clock.advance(3 * DAY);
    await sourceStands(w, document, "removed");
    w.clock.advance(DAY);
    await sourceStands(w, last, "removed");
    assert.deepEqual(await said(w, "bo"), [
      ["newer_copy", 1, "by_comparison", 1],
      ["source_gone", 1, "by_two_looks", 0],
    ]);
    const [first] = await told(w, "bo");
    assert.deepEqual([first?.subject.id, first?.addressed], [document, [{ to: "member", member: "bo" }]]);
    // Ann administers.
    for (const who of ["ann", "cy", { ai: "bo", over: { kind: "project", item: TIPS } } as const])
      assert.deepEqual(await told(w, who), []);
    await mark(w, "bo", "document", document, false);
    assert.deepEqual(await told(w, "bo"), []);
  },

  // canon:yjtmcf — Watch mark
  "each day on which a source changed is told once, as it goes back to what it served before too": async (
    state,
    env,
  ) => {
    const w = world(state, env);
    const document = await capture(w, AGENDA, "The first agenda.\n");
    await mark(w, "bo", "document", document);
    const days: [string | undefined, string | undefined][] = [];
    for (const text of ["second", "third", "second", "first", "first"]) {
      w.clock.advance(DAY);
      const served = await capture(w, AGENDA, `The ${text} agenda.\n`);
      days.push([at(w.clock.now()).slice(0, 10), served === document ? undefined : served]);
      const items = (await told(w, "bo")).map(({ raised, instances }) => [raised.at?.slice(0, 10), instances[0]?.id]);
      // Served once more, it is no change.
      assert.deepEqual(items, days.slice(0, 4));
    }
    const codes = (await told(w, "bo")).map(({ summary }) => summary.code);
    assert.deepEqual(codes, ["newer_copy", "newer_copy", "newer_copy", "source_changed"]);
  },

  // canon:yjtmcf — Watch mark
  "a source gone back to what it served before is told on that day, though another address served the same meanwhile":
    async (state, env) => {
      const w = world(state, env);
      const document = await capture(w, AGENDA, "The first agenda.\n");
      await mark(w, "bo", "document", document);
      w.clock.advance(DAY);
      await capture(w, AGENDA, "The second agenda.\n");
      w.clock.advance(DAY);
      assert.equal(await capture(w, `${AGENDA}/copy`, "The first agenda.\n"), document);
      assert.deepEqual(await said(w, "bo"), [["newer_copy", 1, "by_comparison", 1]]);
      w.clock.advance(DAY);
      await capture(w, AGENDA, "The first agenda.\n");
      const items = (await told(w, "bo")).map(({ summary, raised }) => [summary.code, raised.at?.slice(0, 10)]);
      assert.deepEqual(items.slice(1), [["source_changed", at(w.clock.now()).slice(0, 10)]]);
    },

  // canon:yjtmcf — Watch mark
  "a document that named somebody before they were marked doesn't newly name them as more of it is read": async (
    state,
    env,
  ) => {
    const w = world(state, env);
    const jane = await entity(w, "person", "Jane Roe");
    const document = await capture(w, AGENDA, "The chair spoke. Jane Roe answered.\n");
    const passage = { document, extent: { kind: "document", ref: "document" } };
    const chair = { passage, text: "The chair", key: null, name: null };
    await w.done("ann", resolve, { document, references: [chair] });
    await w.done("ann", testify, { document, reference: chair, entity: jane, basis: "She has chaired since May." });
    w.clock.advance(HOUR);
    await mark(w, "bo", "entity", jane);
    w.clock.advance(DAY);
    const named = { passage, text: "Jane Roe", key: null, name: "Jane Roe" };
    await w.done("ann", resolve, { document, references: [chair, named] });
    assert.deepEqual(await told(w, "bo"), []);
  },

  // canon:yjtmcf — Watch mark
  "a removal told again, and a connection made firmer, on a later day are each still the item of the first day": async (
    state,
    env,
  ) => {
    const w = world(state, env);
    const jane = await entity(w, "person", "Jane Roe");
    const document = await capture(w, AGENDA, "Jane Roe spoke.\n");
    for (const [kind, id] of [
      ["document", document],
      ["entity", jane],
    ] as const)
      await mark(w, "cy", kind, id);
    w.clock.advance(HOUR);
    const passage = { document, extent: { kind: "document", ref: "document" } };
    const reference = { passage, text: "Jane Roe", key: "P001", name: "Jane Roe" };
    const graded = async () => {
      const [one] = await w.done("ann", resolve, { document, references: [reference] });
      return one !== undefined && "entity" in one ? one.method : null;
    };
    const byName = await graded();
    await sourceStands(w, document, "removed");
    const items = async () =>
      (await told(w, "cy")).map(({ summary, raised }) => [summary.code, summary.values.changes, raised.at]);
    const first = [
      ["source_gone", 1, at(w.clock.now())],
      ["named_in", 1, at(w.clock.now())],
    ];
    assert.deepEqual(await items(), first);
    w.clock.advance(3 * DAY);
    // As the watch of a project that cy doesn't see would tell it.
    await sourceStands(w, document, "removed");
    await w.done("ann", addIdentifier, { entity: jane, space: "person", value: "P001", valid: null, basis: null });
    assert.deepEqual([byName, await graded()], ["correspondence", "source_identifier"]);
    assert.deepEqual(await items(), first);
  },

  // canon:yhdy2t — One check across many instances is one item with many instances
  // canon:mb132s — An item carries its basis, and one about a public body shows how it was derived or says it cannot
  "a day's changes of one thing are one item, in the team's zone, and what the member can't see isn't among them":
    async (state, env) => {
      const w = world(state, env);
      const jane = await entity(w, "person", "Jane Roe");
      await mark(w, "cy", "entity", jane);
      const named = async (document: string) => {
        w.clock.advance(HOUR);
        const passage = { document, extent: { kind: "document", ref: "document" } };
        const references = [{ passage, text: "Jane Roe", key: null, name: "Jane Roe" }];
        await w.done("ann", resolve, { document, references });
      };
      const first = await capture(w, AGENDA, "Jane Roe spoke.\n");
      await named(first);
      await named(await capture(w, `${AGENDA}/2`, "Jane Roe spoke twice.\n"));
      await named(await bringLimited(w, TIPS, "Jane Roe wrote.\n"));
      assert.deepEqual(await said(w, "cy"), [["named_in", 2, "by_the_record", 2]]);
      assert.equal((await told(w, "cy"))[0]?.subject.title, "Jane Roe");
      // Past midnight in UTC, and still the same day where the team is; then the next day there.
      w.clock.advance(Date.parse("2026-12-23T02:00:00Z") - HOUR - w.clock.now());
      await named(await capture(w, `${AGENDA}/3`, "Jane Roe spoke again.\n"));
      assert.deepEqual(await said(w, "cy"), [["named_in", 3, "by_the_record", 3]]);
      w.clock.advance(12 * HOUR);
      await named(await capture(w, `${AGENDA}/4`, "Jane Roe spoke once more.\n"));
      assert.deepEqual((await said(w, "cy")).length, 2);

      // Of several kinds, found in several ways.
      await mark(w, "bo", "document", first);
      w.clock.advance(HOUR);
      await sourceStands(w, await capture(w, AGENDA, "Nobody spoke.\n"), "removed");
      assert.deepEqual(await said(w, "bo"), [["marked_changed", 2, "found_in_several_ways", 1]]);
      const [item] = await told(w, "bo");
      assert.deepEqual([item?.detail.values.newer_copy, item?.detail.values.source_gone], [1, 1]);
    },

  "what the owner of another kind tells of a thing marked is told with its title": async (state, env) => {
    const w = world(state, env);
    const changes: { at: Instant; what: MarkableChange }[] = [];
    const asked: Instant[] = [];
    registerMarkable(w.watches, "plan", {
      titled: () => ({ ok: true, value: "The plan" }),
      changes: (_ctx, _id, since) => {
        asked.push(since);
        return changes;
      },
    });
    await mark(w, "bo", "plan", PLAN);
    w.clock.advance(HOUR);
    changes.push({ at: at(w.clock.now()), what: "state_moved" });
    assert.deepEqual(await said(w, "bo"), [["state_moved", 1, "by_the_record", 0]]);
    assert.deepEqual([(await told(w, "bo"))[0]?.subject.title, asked[0]], ["The plan", at(START)]);
  },

  // canon:k96jgc — Following watches and captures, and never says what a change means
  "nobody is told twice of a change in what is followed, nor at all of a dataset's difference": async (state, env) => {
    const w = world(state, env);
    // The version that the follow's first reading meets.
    const document = await capture(w, DATA, "id,name\n1,Roe\n2,Poe\n");
    const watch = await follow(w);
    await w.settle();
    for (const who of ["ann", "bo"]) {
      await mark(w, who, "follow", watch.id);
      await mark(w, who, "document", document);
    }
    await w.pass(2 * DAY);
    w.pages.set(DATA, bytesOf("id,name\n1,Roe\n2,Coe\n"));
    await w.pass(7 * DAY);
    assert.deepEqual([await said(w, "ann"), await said(w, "bo")], [[], []]);
    w.pages.set(DATA, null);
    await w.pass(16 * DAY);
    // Ann stands behind the follow, and is told of the removal by that.
    assert.equal((await w.items("ann", FOLLOWING_PACKAGE)).length, 1);
    assert.deepEqual(await said(w, "ann"), []);
    assert.deepEqual(await said(w, "bo"), [
      ["follow_changed", 1, "by_two_looks", 0],
      ["source_gone", 1, "by_two_looks", 0],
    ]);
  },

  // canon:xjs68v — When its plan closes or is met, the member is asked once whether to keep a watch until a date or stop it
  // canon:mwn6jz — A watch another open plan or project relies on is shown but not offered for stopping
  "whoever is asked about a watch has one to-do for all that one answer settles, and it leaves with the question":
    async (state, env) => {
      const w = world(state, env);
      const [of, other] = [plan(w, PLAN), plan(w, OTHER)];
      const watch = await follow(w);
      const made = await link(w, "bo", watch);
      await link(w, "bo", watch, OTHER);
      of.closed = at(START);
      const codes = async (who: Who) => (await told(w, who)).map(({ summary }) => summary.code);
      // The other plan relies on it still.
      assert.deepEqual(await codes("bo"), []);
      other.met = at(START);
      other.closed = at(START + HOUR);
      const [item, ...more] = await told(w, "bo");
      assert.deepEqual([more, await codes("ann")], [[], []]);
      assert.deepEqual(
        [item?.subject.id, item?.instances.map(({ id }) => id), item?.summary.code, item?.addressed],
        [watch.id, [PLAN, OTHER], "plan_closed", [{ to: "member", member: "bo" }]],
      );
      assert.deepEqual(item?.door === "general_resolve" ? null : item?.door?.[0]?.on, {
        kind: "watch_link",
        id: made.link,
      });

      // Once bo has left it is put to the owners.
      w.here.members.set("bo", member({ active: false }));
      assert.deepEqual((await told(w, "ann"))[0]?.addressed, [{ to: "owners", project: TIPS }]);
      w.here.members.set("bo", member());
      await w.done("ann", stopFollow, { follow: watch.id, reason: null });
      assert.deepEqual(await codes("bo"), []);
      await follow(w);
      assert.deepEqual(await codes("bo"), ["plan_closed"]);
      await w.done("bo", answerWatchQuestion, { link: made.link, answer: { keep: LAST_DAY } });
      assert.deepEqual(await codes("bo"), []);
    },

  // canon:xjs68v — When its plan closes or is met, the member is asked once whether to keep a watch until a date or stop it
  "a member's answer ends what they alone are told of a duty, until they link it once more": async (state, env) => {
    const w = world(state, env);
    const [of, other] = [plan(w, PLAN, { project: null }), plan(w, OTHER, { project: null })];
    const watch = await duty(w);
    const asked = (who: string) => dutyTold(w.watches, who as never, watch.id as Id<string>);
    const made = await link(w, "bo", watch);
    of.closed = at(START);
    assert.equal(asked("bo"), null);
    await w.done("bo", answerWatchQuestion, { link: made.link, answer: { keep: LAST_DAY } });
    assert.deepEqual([asked("bo"), asked("ann")], [{ until: LAST_DAY, since: at(w.clock.now()) }, null]);
    w.clock.advance(DAY);
    const again = await link(w, "bo", watch, OTHER);
    assert.equal(asked("bo"), null);
    w.clock.advance(100 * DAY);
    other.closed = at(w.clock.now());
    await w.done("bo", answerWatchQuestion, { link: again.link, answer: "stop" });
    assert.deepEqual(asked("bo"), { until: "2027-04-02", since: at(w.clock.now()) });
  },
});
