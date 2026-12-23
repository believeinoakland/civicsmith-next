// The standing watch of each policy the team holds from a public address: made with no member's act, read weekly, taken
// over, ended with its policy alone, and seen by whoever sees the policy.
import assert from "node:assert/strict";
import { casesObject } from "@civicsmith/workers-test/cases";
import {
  changeFollow,
  followHistory,
  giveReading,
  type PolicyWatch,
  policyVersions,
  policyWatches,
  readFollowNow,
  setFollowEnd,
  stopFollow,
  takeOverFollow,
} from "../../contract.ts";
import {
  DAY,
  following,
  found,
  HOUR,
  looksAt,
  paged,
  policy,
  SETTINGS,
  SITE,
  TIPS,
  WEEK,
  type World,
  whole,
  world,
} from "./support.ts";

const ORDER = `${SITE}/ai-4101.txt`;
const text = (clause: string) => `Administrative Instruction 4101.\n\n${clause}\n\nIt is owed by every department.\n`;
const THREE = text("A purchase over $50,000 needs three written quotes.");
const FIVE = text("A purchase over $75,000 needs five written quotes.");

const watches = async (w: World, who: "ann" | "cy" | "bo" = "ann", about: string | null = null) =>
  await w.done(who, policyWatches, { which: "all", policy: about, ...paged });
const only = async (w: World): Promise<PolicyWatch> => {
  const { items } = await watches(w);
  assert.equal(items.length, 1);
  return items[0] as PolicyWatch;
};

export const Cases = casesObject({
  // canon:7fvqxm — Every policy the team holds whose text came from a public address is watched with no member's act
  // canon:ksnvxc — Each held policy's published copy is watched on a schedule, and a change is shown "Noticed" for a member to review
  "a policy held from a public address is watched weekly with no member's act, and each other copy is a version":
    async (state, env) => {
      const w = await world(state, env);
      const document = await w.fetched("ann", ORDER, THREE);
      const norm = await policy(w, document);
      assert.equal((await watches(w, "ann", norm.id)).none, "not_yet_made");
      await w.wake();
      await w.pass(DAY + HOUR);
      const watch = await only(w);
      assert.deepEqual(
        [watch.policy, watch.address, watch.text, watch.behind.member, watch.running.runs, watch.versions, watch.last],
        [norm.id, ORDER, document, "ann", true, 1, null],
      );
      assert.ok(watch.watch.startsWith("PWATCH-2026-"), watch.watch);
      assert.equal((await watches(w, "ann", norm.id)).none, null);
      await w.pass(WEEK);
      assert.deepEqual(await found(w, watch.watch), ["unchanged"]);
      w.pages.set(ORDER, { type: "text/plain", body: FIVE });
      await w.pass(WEEK);
      assert.deepEqual(await found(w, watch.watch), ["unchanged", "changed changed"]);
      const [version, ...others] = (await w.done("ann", policyVersions, { policy: norm.id, ...paged })).items;
      const [, look] = await looksAt(w, watch.watch);
      assert.equal(others.length, 0);
      assert.deepEqual(
        [version?.before.document, version?.now.document, version?.judged, version?.heldChange],
        [document, look?.document, "changed", false],
      );
      assert.equal((await only(w)).versions, 2);
      assert.equal(
        await w.refused("ann", policyVersions, { policy: norm.id, after: "x", limit: 1 }),
        "position_malformed",
      );
      assert.equal(await w.refused("ann", policyVersions, { policy: "NORM-none", ...paged }), "policy_unknown");
      assert.equal(
        await w.refused("ann", policyWatches, { which: "all", policy: "NORM-none", ...paged }),
        "policy_unknown",
      );
      assert.equal(
        await w.refused("ann", policyWatches, { which: "all", policy: null, after: "x", limit: 1 }),
        "position_malformed",
      );
      assert.deepEqual(
        (await w.done("ann", policyWatches, { which: "changed", policy: null, ...paged })).items.map(
          (one) => one.watch,
        ),
        [watch.watch],
      );
    },

  // canon:7fvqxm — Every policy the team holds whose text came from a public address is watched with no member's act
  // canon:zk9t2b — When the member behind a watch or a sweep leaves the team, it pauses until another member takes it over
  "no member stops, changes or dates a policy's watch, which ends with the policy, and pauses with its member": async (
    state,
    env,
  ) => {
    const w = await world(state, env);
    const document = await w.fetched("ann", ORDER, THREE);
    const norm = await policy(w, document);
    await w.wake();
    await w.pass(DAY + HOUR);
    const { watch } = await only(w);
    assert.equal(await w.refused("ann", stopFollow, { follow: watch, reason: null }), "policy_stands");
    assert.equal(await w.refused("ann", setFollowEnd, { follow: watch, until: null }), "policy_stands");
    const subject = { of: "dataset", address: ORDER, key: "k" } as const;
    assert.equal(
      await w.refused("ann", changeFollow, { follow: watch, version: "1", subject, settings: SETTINGS }),
      "policy_stands",
    );
    w.here.left.add("ann");
    await w.pass(WEEK);
    const paused = await only(w);
    assert.ok(paused.running.runs === false && paused.running.why.includes("member_gone"), JSON.stringify(paused));
    assert.equal((await w.done("bo", takeOverFollow, { followed: watch })).behind.member, "bo");
    await w.wake();
    await w.pass(HOUR);
    assert.equal((await looksAt(w, watch)).at(-1)?.as, "bo");
    w.here.left.delete("ann");
    const { reading } = await w.done("ann", readFollowNow, { followed: watch });
    assert.deepEqual([reading.as, reading.whole], ["ann", true]);

    // A later version of the policy, held from another copy, ends the watch of the one before.
    w.pages.set(ORDER, { type: "text/plain", body: FIVE });
    await w.pass(WEEK);
    const now = (await looksAt(w, watch)).at(-1)?.document ?? "";
    const next = await policy(w, now, { supersedes: norm.id });
    await w.pass(DAY + HOUR);
    const all = (await watches(w)).items;
    assert.equal(all.length, 2);
    const [old] = all.filter((one) => one.policy === norm.id);
    assert.ok(old?.running.runs === false && old.running.why.includes("policy_over"), JSON.stringify(old));
    assert.equal((await watches(w, "ann", norm.id)).none, null);
    assert.equal(await w.refused("ann", readFollowNow, { followed: watch }), "policy_over");
    assert.equal(await w.refused("ann", giveReading, { followed: watch, document: now, taken: null }), "policy_over");
    const did = (await w.done("ann", followHistory, { followed: watch, ...paged })).items.map((one) => one.did);
    assert.deepEqual([did[0], did.at(-1)], ["ended", "made"]);
    assert.ok(all.some((one) => one.policy === next.id && one.running.runs));
  },

  // canon:jppjc8 — A policy captured from confidential material keeps that material's sight, and to others is answered as absent
  "a policy limited to a project is watched where only that project sees it, and one from no public address is not":
    async (state, env) => {
      const w = await world(state, env);
      const document = await w.fetched("ann", ORDER, THREE);
      await w.limit("ann", document, [TIPS]);
      const secret = await policy(w, document, { restrictedTo: [TIPS] });
      const given = await w.read("The clerk's own handbook, which was never published.\n");
      const handbook = await policy(w, given, { citation: "AI 9" });
      await w.wake();
      await w.pass(DAY + HOUR);
      const seen = await watches(w, "bo");
      assert.deepEqual(
        seen.items.map((one) => one.policy),
        [secret.id],
      );
      const { watch } = seen.items[0] as PolicyWatch;
      assert.deepEqual((await watches(w, "cy")).items, []);
      assert.equal(await w.refused("cy", policyVersions, { policy: secret.id, ...paged }), "policy_unknown");
      assert.equal(await w.refused("cy", followHistory, { followed: watch, ...paged }), "follow_unknown");
      assert.equal(await w.refused("cy", readFollowNow, { followed: watch }), "follow_unknown");
      assert.equal((await watches(w, "cy", handbook.id)).none, "no_public_address");
      void following;
    },

  // canon:jppjc8 — A policy captured from confidential material keeps that material's sight, and to others is answered as absent
  // canon:aqwmm5 — A policy's history is rebuilt from captures and productions, and a changed text between two captures of one address is a version
  "beside each version stands whether a later one is held in force from between the two, or that its day is not stated":
    async (state, env) => {
      const w = await world(state, env);
      const document = await w.fetched("ann", ORDER, THREE);
      const norm = await policy(w, document);
      await w.wake();
      await w.pass(DAY + HOUR);
      w.pages.set(ORDER, { type: "text/plain", body: FIVE });
      await w.pass(WEEK);
      const now = (await looksAt(w, (await only(w)).watch)).at(-1)?.document ?? "";
      const held = async (who: "ann" | "cy") =>
        (await w.done(who, policyVersions, { policy: norm.id, ...paged })).items.map(({ heldChange }) => heldChange);
      assert.deepEqual(await held("ann"), [false]);
      const later = await policy(w, now, { supersedes: norm.id });
      assert.deepEqual(await held("ann"), [null], "the later one states no day");
      const start = {
        stated: true,
        date: { value: "2026-12-26", precision: "day", zone: "America/Los_Angeles" },
        cites: whole(now),
      };
      await policy(w, now, { supersedes: later.id, period: { start, end: { stated: false } } });
      assert.deepEqual(await held("ann"), [true]);
    },
});
