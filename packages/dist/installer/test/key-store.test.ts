// Where the keyholder keeps the AI keys that a team pastes: the installer tells it the account and the gateway, and has
// nothing to do with the key that it needs besides.
import assert from "node:assert/strict";
import { test } from "node:test";
import { ADDRESS, boundIn, declining, founder, MORE } from "./putting.ts";
import { planOf, released } from "./release.ts";
import { HARBOR, there } from "./world.ts";

const AT = JSON.stringify({ account: HARBOR, gateway: "harbor-ai" });

// canon:t2p8sy — A binding names the instance being installed, never a name fixed in a file
test("a new copy's keyholder is told the account and its gateway, and no key is made or asked for", async () => {
  const { cloud, account, all } = founder();
  assert.equal((await all()).stopped, null);
  const keyholder = there(account.workers.get("harbor-keyholder"));
  assert.equal(boundIn(keyholder)["KEY_STORE"], AT);
  assert.deepEqual(Object.keys(keyholder.secrets ?? {}), []);
  const asked = cloud.asked.map(({ url }) => new URL(url).pathname);
  assert.deepEqual(
    asked.filter((path) => path.includes("secrets_store") || /\/accounts\/[^/]+\/tokens/.test(path)),
    [],
  );
});

// canon:th776m — An absent member is stated, per member, at install and at update, never silently, with a named consequence
test("without leave for gateways the keyholder is told of none, and that is said as declined", async () => {
  const { account, ends } = founder();
  const { finished } = await ends({ permission: declining() });
  assert.equal(boundIn(account.workers.get("harbor-keyholder"))["KEY_STORE"], undefined);
  assert.deepEqual(
    there(finished).unbound.filter(({ program }) => program === "keyholder"),
    [{ program: "keyholder", bindings: ["KEY_STORE"], why: "declined" }],
  );
});

// canon:t3j48v — An update goes through the same steps as an install, and changes neither the team's credentials nor its record
test("an update tells an older copy's keyholder, which was told of none", async () => {
  const { cloud, account, copy, ends } = founder();
  const its = there(MORE.keyholder);
  const older = { ...its, bindings: (its.bindings ?? []).filter(({ name }) => name !== "KEY_STORE") };
  await ends({ release: released("1.3.0", undefined, { ...MORE, keyholder: older }) });
  assert.equal(boundIn(account.workers.get("harbor-keyholder"))["KEY_STORE"], undefined);
  copy.isClaimed = true;
  cloud.shows(ADDRESS, { format: "civicsmith-public/1", identity: { team: "team_unrecorded" } });
  const plan = planOf({ do: "update", version: "1.4.0" });
  const { stopped } = await ends({ release: released("1.4.0", undefined, MORE), plan });
  assert.equal(stopped, null);
  assert.equal(boundIn(account.workers.get("harbor-keyholder"))["KEY_STORE"], AT);
});
