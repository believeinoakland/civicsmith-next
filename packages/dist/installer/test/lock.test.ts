// The lock on an account: one at a time, and nobody held up for good.
import assert from "node:assert/strict";
import { test } from "node:test";
import { check } from "../src/check/check.ts";
import { LOCK, LOCK_SECONDS } from "../src/cloudflare/names.ts";
import { putSmall } from "../src/cloudflare/small.ts";
import { giveUpLock, holderOf, takeLock } from "../src/lock.ts";
import { planOf, released } from "./release.ts";
import { HARBOR, permitted, world } from "./world.ts";

const [MINE, YOURS] = [await holderOf("mine"), await holderOf("yours")];
const takes = (cloud: ReturnType<typeof world>, holder: string) => takeLock(permitted(), cloud.reach, HARBOR, holder);
const ours = { ok: true, value: { is: "ours", checked: null } };
const held = (seconds: number) => ({ ok: true, value: { is: "held", seconds } });

// The old installer's situation F9.
// canon:bs3rhx — An install resumes after a lost connection, completes or rolls back a partial state, and runs one at a time
// canon:p5p0rd — Every part of the system that runs unattended assumes it can be stopped at any instant
test("one works in an account at a time, and a lock that was left ends by itself", async () => {
  const cloud = world();
  const { workers } = cloud.account(HARBOR, "Harbor");
  assert.deepEqual(await takes(cloud, MINE), ours);
  const taken = JSON.stringify(workers.get(LOCK));
  assert.ok(taken.includes(MINE) && !taken.includes('"mine"'), "it says whose it is by a digest");

  cloud.passes(100_000);
  const left = LOCK_SECONDS - 103;
  assert.deepEqual(await takes(cloud, YOURS), held(left), "the moment waited as it was taken counts too");
  assert.deepEqual(await takes(cloud, MINE), ours, "which renews it");
  assert.deepEqual(await takes(cloud, YOURS), held(LOCK_SECONDS));

  cloud.passes(LOCK_SECONDS * 1_000);
  assert.deepEqual(await takes(cloud, YOURS), ours);
  assert.deepEqual(await takes(cloud, MINE), held(LOCK_SECONDS - 3));
  await giveUpLock(permitted(), cloud.reach, HARBOR, MINE);
  assert.ok(workers.has(LOCK), "another's is not given up");
  assert.deepEqual(await giveUpLock(permitted(), cloud.reach, HARBOR, YOURS), { ok: true, value: null });
  assert.equal(workers.size, 0);
});

test("of two who take it at the same moment one has it", async () => {
  const cloud = world();
  cloud.account(HARBOR, "Harbor");
  // The other had looked before, too, and writes while this one waits.
  const told = { HOLDER: YOURS, SINCE: String(cloud.reach.now()) };
  const wait = async () => {
    await putSmall(permitted(), cloud.reach, HARBOR, { name: LOCK, told, tags: [] });
  };
  assert.deepEqual(await takeLock(permitted(), { ...cloud.reach, wait }, HARBOR, MINE), held(LOCK_SECONDS));
  assert.deepEqual(await takes(cloud, YOURS), ours);
});

test("whoever checks an account is told that another installs there, and the holder that all is ready", async () => {
  const cloud = world();
  const { put, workers } = cloud.account(HARBOR, "Harbor");
  cloud.images.add("civicsmith/scanner");
  await takes(cloud, MINE);
  const amissFor = async (holder: string | null) => {
    const said = await check(permitted(), cloud.reach, released("1.3.0"), planOf(), holder);
    assert.ok(said.ok);
    return said.value.lines.filter(({ is }) => is !== "ready").map(({ check, what }) => [check, what]);
  };
  assert.deepEqual(await amissFor(MINE), []);
  assert.deepEqual(await amissFor(YOURS), [["alone", null]]);
  assert.deepEqual(await amissFor(null), [["alone", null]]);
  put(LOCK, null);
  assert.deepEqual(await amissFor(MINE), [["alone", LOCK]], "a Worker of that name that is no lock");
  assert.deepEqual(await takes(cloud, MINE), { ok: true, value: { is: "foreign" } });
  assert.ok(!JSON.stringify(workers.get(LOCK)).includes("HOLDER"));
});
