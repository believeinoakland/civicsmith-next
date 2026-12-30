// The end of the work: the copy asked what it serves, and handed over.
import assert from "node:assert/strict";
import { test } from "node:test";
import type { Finished, StepTold } from "../contract.ts";
import { Permission } from "../src/cloudflare/call.ts";
import { LOCK, marksOf } from "../src/cloudflare/names.ts";
import { markOf } from "../src/form.ts";
import type { Worker } from "./platform.ts";
import { ADDRESS, boundIn, founder, inShort, MORE } from "./putting.ts";
import { planOf, released } from "./release.ts";
import { refuses, TOKEN, there } from "./world.ts";

const EACH_REQUEST = "workers_trace_events";
const MEMBERS = ["agent", "ai-tester", "archive-worker", "browser", "file-scanner", "keyholder"].concat([
  ...["ocr-worker", "pdf-worker"],
]);
const INSTALLED = [...MEMBERS, "interface", "main", "store"].sort();
const partsOf = ({ parts }: Finished, version: string) =>
  parts
    .filter((part) => part.version === version)
    .map(({ part }) => part)
    .sort();
const finishedOf = (workers: ReadonlyMap<string, Worker>) =>
  marksOf("harbor", there(workers.get("harbor")).tags)?.finished;

// The old installer's situation S5.
// canon:5msw7y — The installer says "done" only when it has read back that each part is serving the release
// canon:r39y0h — The final panel shows the address, the one-time password and the probe credential, once, and no credential appears anywhere else
// canon:memrfj — The installer checks that no logging job in the account records who opens which file
test("a new copy says of each part what it serves, and is handed over with what only its founder is shown", async () => {
  const { cloud, account, ends } = founder();
  const others = { where: { key: "ScriptName", operator: "in", value: ["newsletter"] } };
  account.holds.jobs.push({ dataset: EACH_REQUEST, filter: JSON.stringify(others) }, { dataset: "audit_logs" });
  const plan = planOf({ aiPrograms: ["codex"] });
  const { steps, stopped, finished } = await ends({ plan });
  assert.equal(stopped, null);
  assert.deepEqual(steps.map(inShort).slice(-3), ["address done", "serving done", "logging done"]);
  const { once, parts, ...rest } = there(finished);
  assert.deepEqual(rest, {
    ...{ whole: true, name: "harbor", address: ADDRESS, release: "1.3.0", before: null, aiProgramsWithout: [] },
    without: [{ member: "sheet-worker", why: "not_called_yet" }],
    unbound: [
      { program: "file-scanner", bindings: ["SECURITY_VPC"], why: "network" },
      { program: "keyholder", bindings: ["KEY_STORE", "KEY_STORE_TOKEN"], why: "key_store" },
    ],
    ...{ logging: "none", owesTeam: { known: true, value: false }, left: [] },
  });
  assert.equal(parts.length, INSTALLED.length);
  assert.deepEqual(partsOf(there(finished), "1.3.0"), INSTALLED);

  const { workers } = account;
  const main = there(workers.get("harbor"));
  const { CLAIM, PROBE_TOKEN, WORK_TOKEN } = main.secrets ?? {};
  assert.deepEqual(once, { password: CLAIM, probe: PROBE_TOKEN });
  assert.deepEqual([CLAIM?.length, PROBE_TOKEN?.length, WORK_TOKEN], [43, 43, undefined]);
  assert.ok(!Object.hasOwn(boundIn(main), "WORK_TOKEN"), "the work's own credential is taken from it");
  assert.equal(finishedOf(workers), await markOf(plan));
  assert.deepEqual([workers.has("harbor-installing"), workers.has(LOCK)], [false, false]);

  const told = JSON.stringify([steps, rest, parts, cloud.asked.map(({ url }) => url)]);
  for (const secret of [...Object.values(main.secrets ?? {}), TOKEN]) assert.ok(!told.includes(secret));
});

// The old installer's situation S9.
// canon:6hh8mt — Each member has its own version and rolls out on its own, so every verification establishes which build answered
test("a part that serves another release is waited for, and then named, and nothing is said to be done", async () => {
  const { cloud, account, copy, all, one } = founder();
  await all();
  copy.lags.add("harbor-agent");
  const progress = { waits_for: "answer", seconds: 0, most: 300 };
  const working: StepTold = {
    step: "serving",
    of: null,
    is: "working",
    progress: { ...progress, waits_for: "answer" },
  };
  assert.deepEqual(await one(), { ok: true, value: { told: working, resumed: false, next: "serving" } });
  cloud.passes(300_000);
  const lags = { ok: false, code: "parts_lag", step: "serving", made: true, detail: "agent" };
  assert.deepEqual(await one(), lags);
  assert.equal(finishedOf(account.workers), null);
  copy.lags.clear();
  const said = await one();
  assert.ok(said.ok && "told" in said.value);
  assert.equal(inShort(said.value.told), "serving done", "and the work goes on from there");
});

// The old installer's situations S7 and F12.
// canon:t3j48v — An update goes through the same steps as an install, and changes neither the team's credentials nor its record
// canon:462r48 — Where an older copy still owes recording which team produces its record, an update says so and never performs the act
test("an update says what ran before and what the copy owes, and gives nobody a new credential", async () => {
  const { cloud, account, copy, ends } = founder();
  await ends();
  const { CLAIM, PROBE_TOKEN } = there(account.workers.get("harbor")).secrets ?? {};
  copy.isClaimed = true;
  cloud.shows(ADDRESS, { format: "civicsmith-public/1", identity: { team: "team_unrecorded" } });
  account.holds.jobs.push({ dataset: EACH_REQUEST, enabled: false });
  const plan = planOf({ do: "update", version: "1.4.0" });
  const { finished } = await ends({ release: released("1.4.0", undefined, MORE), plan });
  const { whole, before, release, logging, owesTeam, once } = there(finished);
  assert.deepEqual([whole, release, before, once], [true, "1.4.0", { known: true, value: "1.3.0" }, null]);
  assert.deepEqual([logging, owesTeam], ["records_readers", { known: true, value: true }]);
  assert.deepEqual(partsOf(there(finished), "1.4.0"), INSTALLED);
  const { secrets } = there(account.workers.get("harbor"));
  assert.deepEqual(
    [secrets?.["CLAIM"], secrets?.["PROBE_TOKEN"], secrets?.["WORK_TOKEN"]],
    [CLAIM, PROBE_TOKEN, undefined],
  );
  assert.equal(finishedOf(account.workers), await markOf(plan));
});

// The old installer's situation S12.
// canon:r5n5sz — A member whose upload fails is left unbound, never bound to nothing, and no success is reported over it
test("a copy without a member that failed is not whole, and the same plan tries that member again", async () => {
  const { cloud, account, copy, ends } = founder();
  const reach = {
    ...cloud.reach,
    fetch: async (request: Request) =>
      request.method === "PUT" && request.url.includes("/harbor-agent?")
        ? refuses(400, 10021, "It won't start")
        : cloud.reach.fetch(request),
  };
  const first = there((await ends({ reach })).finished);
  assert.equal(first.whole, false);
  assert.ok(first.once !== null, "it runs with what it has, so its founder may claim it");
  assert.deepEqual(first.without.at(-1), { member: "agent", why: "refused" });
  const { workers } = account;
  assert.deepEqual([finishedOf(workers), workers.has("harbor-installing"), workers.has(LOCK)], [null, true, false]);

  // Claimed meanwhile, and leave to look at the logs was declined this time.
  copy.isClaimed = true;
  const granted = "account.programs.files.containers.gateways";
  const permission = there(Permission.ofCookie(`${granted}~${encodeURIComponent(TOKEN)}`));
  const { steps, finished } = await ends({ permission });
  assert.deepEqual(steps.map(inShort), [
    ...["check done", "member keyholder already", "member agent done", "member ai-tester already"],
    ...["member archive-worker already", "member browser already", "member file-scanner already"],
    ...["member ocr-worker already", "member pdf-worker already", "main_bound done", "address already"],
    ...["serving done", "logging done"],
  ]);
  const { whole, once, logging, without } = there(finished);
  assert.deepEqual([whole, once, logging, without.length], [true, null, "undetermined", 1]);
  assert.equal(there(workers.get("harbor")).secrets?.["CLAIM"], first.once.password);
  assert.ok(!workers.has("harbor-installing"));
});

// The old installer's situation F1.
// canon:hcz2z9 — No install overwrites another instance's fleet
test("a copy that was claimed is not handed over again", async () => {
  const { account, copy, ends } = founder();
  const { once } = there((await ends()).finished);
  copy.isClaimed = true;
  const taken = { ok: false, code: "name_taken", step: "hand_over", made: true, detail: null };
  assert.deepEqual((await ends()).stopped, taken);
  const { workers } = account;
  const { secrets } = there(workers.get("harbor"));
  assert.deepEqual(
    [secrets?.["CLAIM"], secrets?.["PROBE_TOKEN"], secrets?.["WORK_TOKEN"]],
    [once?.password, once?.probe, undefined],
  );
  assert.equal(finishedOf(workers), await markOf(planOf()));
  assert.deepEqual([workers.has("harbor-installing"), workers.has(LOCK)], [false, false]);
});
