// Check my account: what each line says of an account, and that nothing stays of the asking.
import assert from "node:assert/strict";
import { test } from "node:test";
import type { Checked, CheckLine, Plan } from "../contract.ts";
import { check, nameAddress } from "../src/check/check.ts";
import { Permission } from "../src/cloudflare/call.ts";
import { TRIAL } from "../src/cloudflare/names.ts";
import { markOf } from "../src/form.ts";
import { planOf, released } from "./release.ts";
import { HARBOR, permitted, refuses, TOKEN, there, world } from "./world.ts";

const UPDATE = { do: "update", version: "1.3.0" };
const PAGES = `https://dash.cloudflare.com/${HARBOR}`;

/** An account that is ready for a copy, with the image of the release in the public registry. */
function readyAccount() {
  const cloud = world();
  cloud.images.add("civicsmith/scanner");
  return { cloud, account: cloud.account(HARBOR, "Harbor Watch") };
}
type Cloud = ReturnType<typeof world>;
type Account = ReturnType<Cloud["account"]>;

const asks = (cloud: Cloud, plan = planOf(), permission = permitted(), release = released("1.3.0")) =>
  check(permission, cloud.reach, release, plan, null);
const checked = async (...given: Parameters<typeof asks>): Promise<Checked> => {
  const said = await asks(...given);
  assert.ok(said.ok, JSON.stringify(said));
  return said.value;
};
/** What isn't ready, each as its name, how it is and what it is about. */
const amiss = ({ lines }: Checked) =>
  lines.filter(({ is }) => is !== "ready").map(({ check, is, what }) => [check, is, what]);
const lineOf = ({ lines }: Checked, check: CheckLine["check"]) => lines.find((line) => line.check === check);

/** Puts a copy there that was finished by the plan given, with its stores, bound as an install binds them. */
async function finishedCopy({ put, workers, holds }: Account, plan: Plan, release = "1.3.0") {
  const { name } = plan;
  put(name, { finished: await markOf(plan), release }, { STORE_NAME: name, SEARCH_GATEWAY: `${name}-search` });
  const main = there(workers.get(name));
  const store = (binding: string, of: string) => ({ type: "r2_bucket", name: binding, bucket_name: `${name}-${of}` });
  workers.set(name, {
    ...main,
    bindings: [...main.bindings, store("CAPTURES", "captured"), store("PUBLISHED", "published")],
  });
  put(`${name}-agent`, { copy: name, part: "agent", release }, { GATEWAY_ID: `${name}-ai` });
  put(`${name}-file-scanner`, { copy: name, part: "file-scanner", release });
  holds.stores.push(`${name}-captured`, `${name}-published`);
  holds.gateways.push(`${name}-ai`, `${name}-search`);
  holds.spaces.push([`${name}-scanners`, `${name}-file-scanner`, "Scanner"]);
  holds.containers.push([`${name}-file-scanner-scanner`, `${name}-scanners`]);
}

// canon:qzd3j9 — Check my account: every check the install will make, run at once, creating nothing that stays
// canon:th776m — An absent member is stated, per member, at install and at update, never silently, with a named consequence
test("an account that is ready is said to be, with what a copy costs and lacks, and nothing stays there", async () => {
  const { cloud, account } = readyAccount();
  const said = await checked(cloud, planOf({ aiPrograms: ["codex"] }));
  assert.deepEqual(amiss(said), []);
  assert.ok(said.ready);
  assert.deepEqual(
    said.lines.map((line) => line.check),
    ["sign_in", "plan", "payment", "containers", "room", "name", "address", "parts", "alone"],
  );
  assert.deepEqual(said.without, [{ member: "sheet-worker", why: "not_called_yet" }]);
  assert.deepEqual(said.unbound, [
    { program: "file-scanner", bindings: ["SECURITY_VPC"], why: "network" },
    { program: "keyholder", bindings: ["KEY_STORE", "KEY_STORE_TOKEN"], why: "key_store" },
  ]);
  assert.deepEqual(
    said.costs.map(({ of, dollars, gigabytes }) => [of, dollars, gigabytes]),
    [
      ["paid_plan", 5, null],
      ["record", null, null],
      ["files", null, null],
      ["containers", null, null],
      ["images", null, 2],
    ],
  );
  assert.deepEqual([said.left, said.strange], [[], []]);
  assert.equal(account.workers.size, 0);
  const written = cloud.asked.filter(({ method, url }) => method !== "GET" && url.includes("api.cloudflare.com"));
  assert.deepEqual(
    written.map(({ method, url }) => [method, new URL(url).pathname.split("/").at(-1)]),
    [
      ["PUT", TRIAL],
      ["DELETE", TRIAL],
    ],
  );
});

// The old installer's situation F2.
// canon:3wfedb — An instance runs on the provider's paid plan, and the installer refuses a free account
// canon:r67dz0 — The installer handles every unready condition in its own interface
test("an account on the free plan, without storage or a name, is told each with its page, and nothing is tried", async () => {
  const { cloud, account } = readyAccount();
  Object.assign(account.holds, { isPaid: false, hasFiles: false, address: null });
  const { ready, lines } = await checked(cloud);
  assert.equal(ready, false);
  assert.deepEqual(
    lines.filter(({ is }) => is !== "ready"),
    [
      { check: "plan", is: "not_ready", what: null, at: `${PAGES}/workers/plans` },
      { check: "payment", is: "not_ready", what: null, at: `${PAGES}/r2/overview` },
      { check: "containers", is: "not_ready", what: null, at: `${PAGES}/workers/plans` },
      { check: "address", is: "not_ready", what: null, at: null },
    ],
  );
  assert.ok(cloud.asked.every(({ method }) => method === "GET" || method === "HEAD"));
});

test("a trial that can't be taken away is named, and taken away the next time", async () => {
  const { cloud, account } = readyAccount();
  const { fetch } = cloud.reach;
  const refusing = async (request: Request) =>
    request.method === "DELETE" ? refuses(403, 10000, "Not now") : fetch(request);
  const said = await check(permitted(), { ...cloud.reach, fetch: refusing }, released("1.3.0"), planOf(), null);
  assert.ok(said.ok);
  assert.deepEqual([said.value.left, lineOf(said.value, "plan")?.is], [[TRIAL], "ready"]);
  assert.deepEqual((await checked(cloud)).left, []);
  assert.equal(account.workers.size, 0);

  account.put(TRIAL, null);
  assert.deepEqual(amiss(await checked(cloud)), [["plan", "undetermined", TRIAL]], "a Worker of the team's own");
  assert.ok(account.workers.has(TRIAL));
});

// The old installer's situation F3.
test("a limit that a copy would pass is named, and what is the copy's own isn't counted twice", async () => {
  const { cloud, account } = readyAccount();
  for (let one = 0; one < 489; one += 1) account.put(`other-${one}`, null);
  for (let one = 0; one < 498; one += 1) account.holds.spaces.push([`class-${one}`, "other-0", `Class${one}`]);
  for (let one = 0; one < 18; one += 1) account.holds.gateways.push(`gateway-${one}`);
  assert.deepEqual(
    amiss(await checked(cloud)),
    [],
    "it just fits: 9 programs and 2 Workers of the installer's, 2 classes, 2 gateways",
  );

  account.workers.set("clock", { tags: [], bindings: [], isOpen: false, schedules: Array(250).fill("0 0 * * *") });
  account.holds.spaces.push(["one-more", "other-0", "OneMore"]);
  account.holds.gateways.push("one-more");
  const said = await checked(cloud);
  assert.deepEqual(
    said.lines.filter(({ check }) => check === "room").map(({ is, what }) => [is, what]),
    ["workers", "classes", "schedules", "gateways"].map((what) => ["not_ready", what]),
  );
});

// The old installer's situations F7 and F11.
// canon:nepd3v — The check that nothing already exists probes the instance's file stores and fleet members, not only its main program
// canon:hcz2z9 — No install overwrites another instance's fleet
test("whatever has a name that a new copy needs is in its way, and what is only called like it is named", async () => {
  const { cloud, account } = readyAccount();
  account.put("harbor-agent", null);
  account.put("harbor-newsletter", null);
  account.holds.stores.push("harbor-captured", "harbor-old", "my-harbor-photos");
  account.holds.gateways.push("harbor-ai");
  account.holds.containers.push(["harbor-file-scanner-scanner", "somebody's"]);
  await finishedCopy(account, planOf({ name: "harbor-watch" }));
  const said = await checked(cloud);
  assert.deepEqual(amiss(said), [
    ["name", "not_ready", "harbor-agent"],
    ["name", "not_ready", "harbor-captured"],
    ["name", "not_ready", "harbor-ai"],
    ["name", "not_ready", "harbor-file-scanner-scanner"],
  ]);
  assert.deepEqual(said.strange, ["harbor-newsletter", "harbor-old"], "and nothing of the copy harbor-watch");
});

// canon:hcz2z9 — No install overwrites another instance's fleet
test("a copy's name is taken for every install but the one that made it", async () => {
  const { cloud, account } = readyAccount();
  await finishedCopy(account, planOf());
  assert.deepEqual(amiss(await checked(cloud)), [], "the hand-over may have been lost");
  assert.deepEqual(amiss(await checked(cloud, planOf({ forCopy: true }))), [["name", "not_ready", null]]);
  const newer = await checked(cloud, planOf(), permitted(), released("1.4.0"));
  assert.deepEqual(
    amiss(newer),
    [["name", "not_ready", null]],
    "it may be claimed by now, and is no install's to update",
  );
  assert.deepEqual(await asks(cloud, planOf(), permitted(), released("1.2.0")), {
    ...{ ok: false, code: "version_older", step: null, made: false, detail: null },
  });
});

// canon:bs3rhx — An install resumes after a lost connection, completes or rolls back a partial state, and runs one at a time
test("work that was begun goes on by its own plan, and by no other", async () => {
  const { cloud, account } = readyAccount();
  const plan = planOf({ place: { near: "wnam" } });
  const told = { PLAN: JSON.stringify(plan), STATE: JSON.stringify({ made: ["harbor-captured"] }) };
  account.put("harbor-installing", { copy: "harbor", part: "installing" }, told);
  account.holds.stores.push("harbor-captured");
  assert.deepEqual(amiss(await checked(cloud, { ...plan, aiPrograms: ["codex"] })), []);
  // Leave for gateways may have been declined as the work began, and nobody then looked whether the names were free.
  account.holds.gateways.push("harbor-ai");
  assert.deepEqual(
    amiss(await checked(cloud, plan)),
    [["name", "not_ready", "harbor-ai"]],
    "a gateway of the team's own",
  );
  const other = { ok: false, code: "plan_other", step: null, made: false, detail: null };
  assert.deepEqual(await asks(cloud, planOf({ place: { near: "enam" } })), other);
  assert.deepEqual(await asks(cloud, planOf(UPDATE)), other);

  account.put("harbor-installing", { copy: "harbor", part: "installing" }, { PLAN: "{}" });
  assert.deepEqual(amiss(await checked(cloud, plan)), [["name", "not_ready", null]], "a plan that can't be read");
});

// canon:hz5wpf — An update installs exactly the release an administrator chose in the instance's settings, and no other
// canon:t3j48v — An update goes through the same steps as an install, and changes neither the team's credentials nor its record
test("an update is of a copy that is there, whose own things are not in its way", async () => {
  const { cloud, account } = readyAccount();
  assert.deepEqual(amiss(await checked(cloud, planOf(UPDATE))), [
    ["name", "not_ready", null],
    ["held", "undetermined", null],
  ]);
  await finishedCopy(account, planOf(), "1.2.0");
  assert.deepEqual(amiss(await checked(cloud, planOf(UPDATE))), []);
  const refused = await asks(cloud, planOf({ ...UPDATE, version: "1.2.9" }));
  assert.equal(refused.ok ? null : refused.code, "version_other");

  // A gateway that no program of the copy's is bound to is somebody else's, whatever it is called.
  account.put("harbor-agent", { copy: "harbor", part: "agent", release: "1.2.0" });
  assert.deepEqual(amiss(await checked(cloud, planOf(UPDATE))), [["name", "not_ready", "harbor-ai"]]);
  const declined = there(Permission.ofCookie(`account.programs.files.containers~${encodeURIComponent(TOKEN)}`));
  const said = await checked(cloud, planOf(UPDATE), declined);
  assert.deepEqual(amiss(said), []);
  assert.deepEqual(
    said.unbound.filter(({ why }) => why === "declined"),
    [{ program: "agent", bindings: ["GATEWAY_ID"], why: "declined" }],
    "the main program keeps the one it is bound to",
  );
});

// The old installer's situations F5 and F13.
// canon:fk45kv — The installer refuses to half-install: what is missing is found before anything is created
test("a part that can't be had is named before anything is made", async () => {
  const { cloud } = readyAccount();
  cloud.images.clear();
  const altered = released("1.3.0", "agent/worker.js");
  assert.deepEqual(amiss(await checked(cloud, planOf(), permitted(), altered)), [
    ["parts", "not_ready", "agent/worker.js"],
    ["parts", "not_ready", "scanner"],
  ]);
  const { fetch } = cloud.reach;
  const silent = async (request: Request) => {
    if (request.url.includes("docker.io")) throw new TypeError("nobody answers there");
    return fetch(request);
  };
  const said = await check(permitted(), { ...cloud.reach, fetch: silent }, released("1.3.0"), planOf(), null);
  assert.ok(said.ok);
  assert.deepEqual(amiss(said.value), [["parts", "undetermined", "scanner"]]);
});

// canon:tm90ze — Where a read-back cannot tell, the answer is "undetermined", never a match
test("what Cloudflare doesn't tell is not known, and a permission that lacks something says what", async () => {
  const { cloud } = readyAccount();
  const { fetch } = cloud.reach;
  const forbidding = async (request: Request) =>
    /r2\/buckets|namespaces|subdomain/.test(request.url) ? refuses(403, 10000, "Not allowed") : fetch(request);
  const lacking = there(Permission.ofCookie(`account.programs.containers.gateways~${encodeURIComponent(TOKEN)}`));
  const said = await check(lacking, { ...cloud.reach, fetch: forbidding }, released("1.3.0"), planOf(), null);
  assert.ok(said.ok);
  assert.deepEqual(amiss(said.value), [
    ["sign_in", "not_ready", "files"],
    ["payment", "undetermined", null],
    ["room", "undetermined", "classes"],
    ["name", "undetermined", null],
    ["address", "undetermined", null],
  ]);

  // Whose a copy's things are is told by its Workers alone.
  const other = readyAccount();
  await finishedCopy(other.account, planOf());
  const hiding = async (request: Request) =>
    request.url.endsWith("/workers/scripts") ? refuses(403, 10000, "Not allowed") : other.cloud.reach.fetch(request);
  const untold = await check(permitted(), { ...other.cloud.reach, fetch: hiding }, released("1.3.0"), planOf(), null);
  assert.ok(untold.ok);
  assert.deepEqual(
    untold.value.lines.filter((line) => line.check === "name").map(({ is, what }) => [is, what]),
    [["undetermined", null]],
    "and nothing of its own is said to be in the way",
  );

  cloud.signIn.revoked.push(TOKEN);
  assert.deepEqual(await asks(cloud), { ok: false, code: "permission_needed" });
});

test("a plan that names what isn't offered is none, and nothing is asked", async () => {
  const { cloud } = readyAccount();
  for (const over of [{ level: "enterprise" }, { place: { kept_in: "eu" } }, { aiPrograms: ["unheard-of"] }])
    assert.deepEqual(await asks(cloud, planOf(over)), { ok: false, code: "request_malformed" });
  assert.equal(cloud.asked.length, 0);
});

// canon:7n78m9 — Create your Civicsmith team
test("an account gets the name in addresses that was chosen, once", async () => {
  const { cloud, account } = readyAccount();
  account.holds.address = null;
  const names = (name: string) => nameAddress(permitted(), cloud.reach, { account: HARBOR, name });
  const refused = { ok: false, code: "address_name_refused", step: null, made: false };
  assert.deepEqual(await names("Harbor Watch"), { ...refused, detail: null });
  const detail = "Subdomain 'taken' is unavailable. Please try a different one.";
  assert.deepEqual(await names("taken"), { ...refused, detail });
  assert.deepEqual(await names("harbor"), { ok: true, value: { name: "harbor" } });
  assert.deepEqual(await names("another"), { ok: true, value: { name: "harbor" } });
  assert.equal(account.holds.address, "harbor");
});
