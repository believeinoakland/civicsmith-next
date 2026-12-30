// The members of a copy: what is left out, what is waited for, and whose name is taken.
import assert from "node:assert/strict";
import { test } from "node:test";
import type { ImageMaker } from "../src/work/work.ts";
import { boundIn, declining, founder, inShort, makes } from "./putting.ts";
import { planOf } from "./release.ts";
import { refuses, there } from "./world.ts";

// The old installer's situations S13 and F8.
// canon:r5n5sz — A member whose upload fails is left unbound, never bound to nothing, and no success is reported over it
test("a member that can't be had is left out and unbound, and the work goes on without it", async () => {
  const { cloud, account, all } = founder();
  let isAsked = false;
  const makeImage: ImageMaker = async (asked) => {
    if (asked.image.name === "browser") return { is: "failed" };
    if (isAsked) return makes(asked);
    isAsked = true;
    return { is: "working", most: 900 };
  };
  const { made } = account.holds;
  const scanner = "harbor-file-scanner-scanner";
  const reach = {
    ...cloud.reach,
    fetch: async (request: Request) => {
      if (request.method === "PUT" && request.url.includes("/harbor-agent?"))
        return refuses(400, 10021, "It won't start");
      const answer = await cloud.reach.fetch(request);
      const put = made.get(scanner);
      if (put !== undefined) made.set(scanner, { ...put, health: { instances: { failed: 1, active: 0 } } });
      return answer;
    },
  };
  const { steps, stopped } = await all({ plan: planOf({ aiPrograms: ["codex"] }), makeImage, reach });
  assert.equal(stopped, null);
  assert.deepEqual(steps.map(inShort).slice(4), [
    ...["image browser without image", "image codex working", "image codex done", "member keyholder done"],
    ...["member agent without refused", "member ai-tester done", "member archive-worker done"],
    ...["member browser without image", "member file-scanner without image", "member ocr-worker done"],
    ...["member pdf-worker done", "main_bound done", "address done"],
  ]);
  const { AGENT, BROWSER, FILE_SCANNER, KEYHOLDER } = boundIn(account.workers.get("harbor"));
  assert.deepEqual([AGENT, BROWSER, FILE_SCANNER, KEYHOLDER], [undefined, undefined, undefined, "harbor-keyholder"]);
  assert.deepEqual([account.workers.has("harbor-agent"), account.workers.has("harbor-browser")], [false, false]);
});

// The old installer's situation F10.
// canon:hcz2z9 — No install overwrites another instance's fleet
test("what the team itself called by a name of the copy's is never taken for the copy's or changed", async () => {
  const { account, one, all } = founder();
  const { workers, holds } = account;
  holds.gateways.push("harbor-ai");
  holds.made.set("harbor-ai", { id: "harbor-ai", collect_logs: true });
  for (const step of ["check done", "file_stores done", "gateways without declined", "main_first done"]) {
    const said = await one({ permission: declining() });
    assert.ok(said.ok && "told" in said.value);
    assert.equal(inShort(said.value.told), step);
  }
  // Leave is given after all, under the same lock, for which nobody had looked whose that gateway is.
  const taken = { ok: false, code: "name_taken", made: true };
  assert.deepEqual((await all()).stopped, { ...taken, step: "gateways", detail: "harbor-ai" });
  assert.deepEqual(holds.made.get("harbor-ai"), { id: "harbor-ai", collect_logs: true });
  assert.deepEqual(holds.gateways, ["harbor-ai"], "nor was the other made");

  account.put("harbor-agent", null, { NOTE: "the team's own" });
  const own = there(workers.get("harbor-agent"));
  const { stopped } = await all({ permission: declining() });
  assert.deepEqual(stopped, { ...taken, step: "member", detail: "harbor-agent" });
  assert.equal(workers.get("harbor-agent"), own);
});
