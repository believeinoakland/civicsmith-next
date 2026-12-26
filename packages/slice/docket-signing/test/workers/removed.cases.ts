import assert from "node:assert/strict";
import { expungeDocument } from "@civicsmith/intake-withholding";
import { casesObject } from "@civicsmith/workers-test/cases";
import { TIPS } from "@civicsmith/world-docket";
import { fileOf, MINUTES, publish, published } from "@civicsmith/world-docket/cases";
import { held } from "@civicsmith/world-published/publishers";
import { codesTold, filesOf, placedAlone, prepared, told, zipOf } from "./support.ts";
import { type World, world } from "./world.ts";

const DAY = 86_400_000;
/** An hour after midnight by the world's clock. */
const EVENING = DAY / 24;
const reason = "Nobody may hold it.";
const deleting = (w: World, of: string) =>
  prepared(w, {
    place: "deletion",
    case: of,
    what: { material: fileOf(MINUTES), from: 1 },
    ground: { is: "unlawful_to_hold" },
    reason,
  });

export const Cases = casesObject({
  // canon:25dvvb — Material unlawful to possess is met by discovery and action, never by pre-screening
  // canon:3d7khy — When bytes are removed from one home, what another home's readers are told depends on the ground
  "the owners of a case are told that it still carries what the record gave up, on every ground but a confidence":
    async (state, env) => {
      const w = await world(state, env);
      const { case: of, finding } = await published(w);
      const document = finding.papers[0]?.document ?? assert.fail("no paper");
      // Late in the evening, when the day has ended already where days are counted by the world's clock.
      w.clock.advance(EVENING - (w.clock.now() % DAY) + DAY);
      const day = new Date(w.clock.now() - DAY).toISOString().slice(0, 10);
      await w.done("ann", expungeDocument, { document, ground: { ground: "unlawful_to_hold" }, reason });
      await w.settle();
      const [item, ...more] = await told(w, "bo");
      assert.equal(more.length, 0);
      assert.equal(item?.summary.code, "unlawful_still_published");
      assert.deepEqual([item?.summary.values.edition, item?.summary.values.on], [1, day]);
      assert.deepEqual(
        item?.options.map((one) => one.op.name),
        ["before_deletion"],
      );
      assert.ok(!JSON.stringify(item).includes(document), "of what was removed nothing else is named");
      assert.deepEqual(await codesTold(w, "cy"), []);
      await placedAlone(w, await deleting(w, of));
      assert.deepEqual(await codesTold(w, "bo"), [], "and no more once it was deleted there");

      const kept = "The Board approved the lease of pier two, a tenant writes in confidence.\n";
      const other = await w.claimed("letter", "The letter names the tenants", kept);
      await publish(w, { project: TIPS, findings: [other] });
      await w.settle();
      const given = other.papers[0]?.document ?? assert.fail("no paper");
      await w.done("ann", expungeDocument, { document: given, ground: { ground: "confidential" }, reason });
      await w.settle();
      assert.deepEqual(await codesTold(w, "bo"), []);
    },

  // canon:3d7khy — When bytes are removed from one home, what another home's readers are told depends on the ground
  "a deletion is told to whoever may act where the same still stands: in another edition, and in the record": async (
    state,
    env,
  ) => {
    const w = await world(state, env);
    const { case: of, finding } = await published(w);
    await publish(w, { project: TIPS, findings: [finding] }, of);
    await w.settle();
    await placedAlone(w, await deleting(w, of));
    await w.settle();
    const items = (await told(w, "bo")).filter((one) => one.summary.code !== "edition_owed");
    assert.deepEqual(
      items.map((one) => [one.summary.code, one.summary.values.edition ?? null]),
      [
        ["unlawful_still_published", 2],
        ["unlawful_still_held", null],
      ],
    );
    const document = finding.papers[0]?.document ?? assert.fail("no paper");
    assert.deepEqual(items[1]?.addressed, [{ to: "member", member: "ann" }]);
    await w.done("ann", expungeDocument, { document, ground: { ground: "unlawful_to_hold" }, reason });
    await w.settle();
    // The edition carries it still, and what the record gave up raises its own.
    assert.deepEqual(
      (await codesTold(w, "bo")).filter((code) => code !== "edition_owed"),
      ["unlawful_still_published", "unlawful_still_published"],
    );
    assert.deepEqual(await codesTold(w, "ann"), []);
  },

  // canon:25dvvb — Material unlawful to possess is met by discovery and action, never by pre-screening
  "an archive that the record learns only later to hold what it gave up is told of where it is published": async (
    state,
    env,
  ) => {
    const w = await world(state, env);
    const inner = zipOf({ "roll.txt": "Pat lives at 12 Elm Street.\n" });
    const outer = zipOf({ "roll.zip": inner, "same.txt": "Ten votes.\n" });
    const archive = await w.brought(inner, { name: "roll.zip" });
    await w.settle();
    const roll = (await filesOf(w, archive))["roll.txt"] ?? assert.fail("no roll");
    const finding = await w.claimed("lease", "The lease was approved without a vote", MINUTES);
    await publish(w, {
      project: TIPS,
      findings: [finding],
      over: ({ materials }) => ({
        materials: materials.map((one) => ({ ...one, travels: { as: "whole", container: held(outer) } })) as never,
      }),
    });
    // It is the last of more removals than a firing looks at.
    for (let i = 1; i <= 11; i += 1) {
      const other = await w.read(`Paper ${i} of the tenants.\n`);
      await w.done("ann", expungeDocument, { document: other, ground: { ground: "unlawful_to_hold" }, reason });
    }
    await w.done("ann", expungeDocument, { document: roll, ground: { ground: "unlawful_to_hold" }, reason });
    await w.settle();
    assert.deepEqual(await codesTold(w, "bo"), []);
    await w.brought(outer, { name: "all.zip" });
    await w.settle();
    assert.deepEqual(await codesTold(w, "bo"), ["unlawful_still_published"]);
  },
});
