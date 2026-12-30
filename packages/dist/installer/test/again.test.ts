// Work that is broken off, at whatever request, and taken up again.
import assert from "node:assert/strict";
import { test } from "node:test";
import { LOCK, TRIAL } from "../src/cloudflare/names.ts";
import { founder, inShort, MORE } from "./putting.ts";
import { planOf, released } from "./release.ts";

/** A release with fewer members, one of each kind, since the work is done over and over. */
const release = released("1.3.0", undefined, {
  ...MORE,
  ...{ "ai-tester": { calledAs: null }, "archive-worker": { calledAs: null } },
  ...{ "ocr-worker": { calledAs: null }, "pdf-worker": { calledAs: null } },
});
const ASKED = { release, plan: planOf({ aiPrograms: ["codex"] }) };

const isWrite = ({ method, url }: Request): boolean =>
  !["GET", "HEAD"].includes(method) &&
  url.includes("api.cloudflare.com") &&
  !url.includes(LOCK) &&
  !url.includes(TRIAL);

/** Has the work done until the write of the number given was done and its answer lost with the whole request; answers
 *  the account as it then is. */
async function brokenOff(at: number) {
  const { cloud, account, one, all, comesBack } = founder();
  let die = (): void => {};
  const dead = new Promise<"dead">((resolve) => {
    die = () => resolve("dead");
  });
  let writes = 0;
  const reach = {
    ...cloud.reach,
    fetch: async (request: Request) => {
      const isCounted = isWrite(request);
      const answer = await cloud.reach.fetch(request);
      if (!isCounted) return answer;
      writes += 1;
      if (writes !== at) return answer;
      die();
      return new Promise<Response>(() => {});
    },
  };
  for (let times = 0; times < 60; times += 1)
    if ((await Promise.race([one({ ...ASKED, reach }), dead])) === "dead") return { account, all, comesBack };
  throw new Error(`the work has no write ${at}`);
}

// The old installer's situations S4 and S8.
// canon:bs3rhx — An install resumes after a lost connection, completes or rolls back a partial state, and runs one at a time
// canon:p5p0rd — Every part of the system that runs unattended assumes it can be stopped at any instant
test("work lost at any write goes on, makes nothing twice and draws no secret again", async () => {
  const whole = founder();
  await whole.all(ASKED);
  const writes = whole.cloud.asked.filter(isWrite).length;
  assert.ok(writes > 30);
  const { stores, gateways, spaces, containers } = whole.account.holds;
  const secretsOf = ({ workers }: typeof whole.account) =>
    [workers.get("harbor"), workers.get("harbor-browser")].map((worker) => worker?.secrets);

  for (let at = 1; at <= writes; at += 1) {
    const { account, all, comesBack } = await brokenOff(at);
    const drawn = secretsOf(account);
    comesBack();
    // Cloudflare refuses to make again what is there, so a second making would stop the work.
    const { stopped } = await all(ASKED);
    assert.equal(stopped, null, `broken off at ${at}`);
    const { holds, workers } = account;
    assert.deepEqual(
      [holds.stores, holds.gateways, holds.spaces, holds.containers],
      [stores, gateways, spaces, containers],
    );
    assert.equal(holds.providers.length, 1);
    assert.deepEqual([...workers.keys()].sort(), [...whole.account.workers.keys()].sort());
    for (const [place, secrets] of secretsOf(account).entries())
      if (drawn[place] !== undefined) assert.deepEqual(secrets, drawn[place], `broken off at ${at}`);
  }
});

// The old installer's situation S4.
// canon:ttc9ca — A step is "already done" only when the whole deployed state matches the release
test("whoever comes back is told what is in place already, and nothing of it is put up again", async () => {
  const { cloud, account, all, comesBack } = founder();
  await all(ASKED);
  comesBack();
  // As though how far the work was had been lost, and one program was changed meanwhile by somebody else.
  const { workers } = account;
  const installing = workers.get("harbor-installing");
  assert.ok(installing);
  const bindings = installing.bindings.filter((one) => !JSON.stringify(one).includes('"STATE"'));
  workers.set("harbor-installing", { ...installing, bindings });
  const agent = workers.get("harbor-agent");
  assert.ok(agent);
  workers.set("harbor-agent", { ...agent, modules: new Map([["worker.js", new Uint8Array([1])]]), version: "theirs" });
  const from = cloud.asked.length;
  const said = await all(ASKED);
  assert.equal(said.stopped, null);
  assert.deepEqual(said.steps.map(inShort), [
    ...["check done", "file_stores already", "gateways already", "main_first already", "image browser done"],
    ...["image codex done", "member keyholder already", "member agent done", "member browser already"],
    ...["member file-scanner already", "main_bound already", "address already"],
  ]);
  const put = cloud.asked.slice(from).filter((request) => isWrite(request) && !request.url.includes("-installing"));
  assert.deepEqual(
    put.map(({ url }) => new URL(url).pathname.split("/").at(-1)),
    ["harbor-agent"],
  );
});
