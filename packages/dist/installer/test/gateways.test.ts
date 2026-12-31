// What a team set at its own AI gateway, as an update has the release's settings put there.
import assert from "node:assert/strict";
import { test } from "node:test";
import type { Set } from "./platform.ts";
import { ADDRESS, founder, MORE } from "./putting.ts";
import { planOf, released } from "./release.ts";
import { refuses, there } from "./world.ts";

const HEADER = "made-up-of-a-collector-0123456789";
const NEWER = "made-up-of-a-newer-setting-0123456789";

/** What stands at a gateway beside what the release of these tests says, by Cloudflare's page of it, and a setting that
 *  no page had as this was written. */
const THEIRS: Set = {
  ...{ internal_id: "59bbdef5-49fc-4cc1-a2bc-ea6c027dc7b9", created_at: "2045-12-01T00:00:00Z", store_id: "store-1" },
  ...{ is_default: false, fedramp_mode: "prefer", account_tag: "1".repeat(32) },
  ...{ authentication: true, cache_invalidate_on_update: false, rate_limiting_interval: 60, rate_limiting_limit: 100 },
  ...{ rate_limiting_technique: "sliding", byok_only: true, zdr: true, log_management: 100_000, retry_delay: null },
  spend_limits: { enabled: true, rules: [{ id: "monthly", limit: 50, limitType: "cost", window: 2_592_000 }] },
  guardrails: { prompt: { S1: "BLOCK" }, response: {} },
  otel: [{ url: "https://collector.example/v1", headers: { "x-key": HEADER }, content_type: "json" }],
  // Its first text is a piece of the other two that are secret, and takes neither apart in what is shown.
  a_newer_setting: { kind: "up", presents: [NEWER] },
};

/** A copy that is there and claimed, whose team set its gateway, and a release that sets one thing there otherwise. */
async function setByTeam() {
  const { cloud, account, copy, ends } = founder();
  assert.equal((await ends()).stopped, null);
  copy.isClaimed = true;
  cloud.shows(ADDRESS, { format: "civicsmith-public/1", identity: { team: "team_unrecorded" } });
  const { made } = account.holds;
  const before: Set = { ...made.get("harbor-ai"), ...THEIRS };
  made.set("harbor-ai", before);
  const its = there(MORE.keyholder);
  const gateways = there(its.gateways).map((one) => ({ ...one, settings: { ...one.settings, collect_logs: true } }));
  const release = released("1.4.0", undefined, { ...MORE, keyholder: { ...its, gateways } });
  return { cloud, made, before, ends, asked: { release, plan: planOf({ do: "update", version: "1.4.0" }) } };
}
const isOfGateway = ({ url }: Request): boolean => new URL(url).pathname.endsWith("/ai-gateway/gateways/harbor-ai");

// canon:t3j48v — An update goes through the same steps as an install, and changes neither the team's credentials nor its record
test("an update sets what its release says of a gateway, and all else there stays as the team has it", async () => {
  const { cloud, made, before, ends, asked } = await setByTeam();
  assert.equal(before["collect_logs"], false);
  // Somebody changes a setting there while the work is under way.
  const reach = {
    ...cloud.reach,
    fetch: async (request: Request) => {
      if (request.method === "GET" && isOfGateway(request)) made.set("harbor-ai", { ...before, retry_delay: 500 });
      return cloud.reach.fetch(request);
    },
  };
  const from = cloud.asked.length;
  assert.equal((await ends({ ...asked, reach })).stopped, null);
  assert.deepEqual(made.get("harbor-ai"), { ...before, retry_delay: 500, collect_logs: true });
  const put = cloud.asked.slice(from).filter((request) => request.method === "PUT" && isOfGateway(request));
  assert.equal(put.length, 1);
  const said: unknown = await there(put[0]).json();
  // It isn't told what is Cloudflare's to set, nor the store, which stays where it isn't said.
  for (const name of ["id", "internal_id", "created_at", "store_id", "is_default", "fedramp_mode", "account_tag"])
    assert.ok(!Object.hasOwn(Object(said), name), name);
});

// canon:r39y0h — The final panel shows the address, the one-time password and the probe credential, once, and no credential appears anywhere else
test("a refusal that repeats what the team has its gateway present to others doesn't show it", async () => {
  const { cloud, made, before, ends, asked } = await setByTeam();
  const reach = {
    ...cloud.reach,
    fetch: async (request: Request) =>
      request.method === "PUT" && isOfGateway(request)
        ? refuses(400, 7001, `Invalid: ${HEADER}, ${NEWER}`)
        : cloud.reach.fetch(request),
  };
  const { stopped } = await ends({ ...asked, reach });
  assert.ok(stopped !== null && "step" in stopped);
  const { code, step, detail } = stopped;
  assert.deepEqual([code, step, detail], ["cloudflare_refused", "gateways", "Invalid: …, …"]);
  assert.deepEqual(made.get("harbor-ai"), before);
});
