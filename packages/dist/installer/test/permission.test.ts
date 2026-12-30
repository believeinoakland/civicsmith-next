// The permission: asked for, had, declined, and given back.
import assert from "node:assert/strict";
import { test } from "node:test";
import { begin, end, held, returned } from "../src/permission.ts";
import { BUILD, browser, refuses, TOKEN, there, world } from "./world.ts";

const PAGE = `${BUILD.address}/`;
const [PROOF, PERMISSION] = ["__Host-civicsmith-signing_in", "__Host-civicsmith-permission"];

/** A browser that has asked for the permission, and the address of Cloudflare's page. */
async function asking(cloud: ReturnType<typeof world>, what: "install" | "update" | "remove" = "install") {
  const mine = browser();
  const { address, cookies } = await begin(BUILD, cloud.reach, mine.asks(PAGE), { for: what });
  mine.takes(cookies);
  /** Cloudflare sends the browser back to the address given. */
  const back = async (to: string) => {
    const said = await returned(BUILD, cloud.reach, mine.asks(to, "elsewhere"));
    mine.takes(said.cookies);
    return said.to;
  };
  return { mine, address, back };
}

// The old installer's situation S4: every permission is asked for at once, before anything begins.
// canon:dcq61x — The installer works under a scoped, short-lived permission the founder grants on the provider's own page, and keeps nothing
// canon:c08514 — No credential travels in a URL
test("a permission is asked for on Cloudflare's page, and comes into this browser alone", async () => {
  const cloud = world();
  const { mine, address, back } = await asking(cloud);
  assert.deepEqual(new URL(address).searchParams.get("scope")?.split(" "), [
    ...["account-settings.read", "workers-scripts.write", "workers-r2.write", "containers.write"],
    ...["aig.write", "account-logs.read"],
  ]);
  const proof = there(mine.cookies.get(PROOF)?.value.split(".").at(-1));
  assert.ok(!address.includes(proof), "the proof stays here until the permission is had by it");

  assert.equal(await back(cloud.allows(address)), "/");
  assert.deepEqual([...mine.cookies.keys()], [PERMISSION], "the proof is used once");
  const permission = there(held(mine.asks(PAGE)));
  assert.deepEqual(permission.granted, ["account", "programs", "files", "containers", "gateways", "logs"]);
  assert.equal(held(mine.asks(PAGE, "elsewhere")), null, "no other site can have a request sent with it");
  assert.ok(!JSON.stringify(permission).includes(TOKEN));
  for (const { url } of cloud.asked) assert.ok(!url.includes(TOKEN) && !url.includes(encodeURIComponent(TOKEN)));
});

test("what was declined there is known afterward, and an update goes back to its own page", async () => {
  const cloud = world();
  const { mine, address, back } = await asking(cloud, "update");
  assert.equal(await back(cloud.allows(address, ["aig.write", "account-logs.read"])), "/update");
  assert.deepEqual(held(mine.asks(PAGE))?.granted, ["account", "programs", "files", "containers"]);
});

test("a permission that wasn't given is said to be declined, or not to be had", async () => {
  const cloud = world();
  const first = await asking(cloud, "update");
  const state = there(new URL(first.address).searchParams.get("state"));
  const declined = `${BUILD.address}/callback?${new URLSearchParams({ error: "access_denied", state })}`;
  assert.equal(await first.back(declined), "/update?permission=declined");
  assert.equal(first.mine.cookies.size, 0);

  const failed = "/?permission=failed";
  const second = await asking(cloud);
  const allowed = cloud.allows(second.address);
  const other = await asking(cloud);
  assert.equal(await other.back(allowed), failed, "another sign-in's answer");
  assert.equal(await other.back(cloud.allows(other.address)), "/", "which doesn't end the one that goes on here");
  assert.equal(await second.back(allowed), "/");
  assert.equal(await second.back(allowed), failed, "the same answer twice");

  const late = await asking(cloud);
  const answer = cloud.allows(late.address);
  cloud.passes(901_000);
  assert.equal(await late.back(answer), failed, "after a quarter of an hour");

  const refused = await asking(cloud);
  cloud.allows(refused.address);
  const { searchParams } = new URL(refused.address);
  const made = new URLSearchParams({ code: "made-up", state: there(searchParams.get("state")) });
  assert.equal(await refused.back(`${BUILD.address}/callback?${made}`), failed, "a code that Cloudflare never gave");
  assert.equal(refused.mine.cookies.size, 0);
});

test("a permission no browser would keep is given back at once", async () => {
  const cloud = world();
  cloud.signIn.token = "x".repeat(4_096);
  const { mine, address, back } = await asking(cloud);
  assert.equal(await back(cloud.allows(address)), "/?permission=failed");
  assert.equal(mine.cookies.size, 0);
  assert.deepEqual(cloud.signIn.revoked, [cloud.signIn.token]);
});

// canon:dcq61x — The installer works under a scoped, short-lived permission the founder grants on the provider's own page, and keeps nothing
test("a permission is given back at the end, and where another is asked for", async () => {
  const cloud = world();
  const { mine, address, back } = await asking(cloud);
  await back(cloud.allows(address));
  const again = await begin(BUILD, cloud.reach, mine.asks(PAGE), { for: "install" });
  mine.takes(again.cookies);
  assert.deepEqual(cloud.signIn.revoked, [TOKEN]);
  assert.deepEqual([...mine.cookies.keys()], [PROOF]);
  await back(cloud.allows(again.address));

  const ended = await end(BUILD, cloud.reach, mine.asks(PAGE));
  mine.takes(ended.cookies);
  assert.deepEqual(ended.value, { givenBack: true });
  assert.equal(mine.cookies.size, 0);
  assert.deepEqual((await end(BUILD, cloud.reach, mine.asks(PAGE))).value, { givenBack: false });
});

test("a browser forgets the permission even where Cloudflare doesn't take it back", async () => {
  const cloud = world();
  const { mine, address, back } = await asking(cloud);
  await back(cloud.allows(address));
  for (let one = 0; one < 20; one += 1) cloud.faults.push(() => refuses(503, 0, "Away"));
  const ended = await end(BUILD, cloud.reach, mine.asks(PAGE));
  mine.takes(ended.cookies);
  assert.deepEqual(ended.value, { givenBack: false });
  assert.equal(mine.cookies.size, 0);
});
