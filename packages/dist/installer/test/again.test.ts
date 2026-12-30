// Work that is broken off, at whatever request, and taken up again.
import assert from "node:assert/strict";
import { test } from "node:test";
import type { Finished } from "../contract.ts";
import { LOCK, TRIAL } from "../src/cloudflare/names.ts";
import { founder, inShort, MORE } from "./putting.ts";
import { planOf, released } from "./release.ts";

/** A release with fewer members, one of each kind, since the work is broken off over and over. */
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

/** What a write asks for: where, and with what, but for what is drawn anew each time. An upload is told by what it says
 *  beside its files and by their names. */
async function askedBy(request: Request): Promise<string> {
  const { method, url, headers } = request;
  const isForm = headers.get("content-type")?.startsWith("multipart/form-data") === true;
  if (!isForm) return `${method} ${url} ${sameDrawn(await request.clone().text())}`;
  const parts = [...(await request.clone().formData())].map(async ([name, part]) =>
    part instanceof Blob && ["metadata", "settings"].includes(name) ? sameDrawn(await part.text()) : name,
  );
  return `${method} ${url} ${(await Promise.all(parts)).join(" ")}`;
}
/** Every secret and every digest is 43 characters of the same letters. */
const sameDrawn = (text: string): string => text.replaceAll(/[\w-]{43}/g, "…");

// The old installer's situations S4 and S8.
// canon:bs3rhx — An install resumes after a lost connection, completes or rolls back a partial state, and runs one at a time
// canon:p5p0rd — Every part of the system that runs unattended assumes it can be stopped at any instant
test("work lost at each of its writes goes on, makes nothing twice and draws no secret again", async () => {
  const whole = founder();
  await whole.ends(ASKED);
  // Those that seal what the copy keeps, which nothing may ever replace.
  const secretsOf = ({ workers }: typeof whole.account) => [
    workers.get("harbor")?.secrets?.["SEAL_KEY"],
    workers.get("harbor-browser")?.secrets?.["SEALING_KEY"],
  ];

  // Each write is done once with its answer lost, and the whole request with it; then whoever comes back goes on from
  // there, until the next. So one work is broken off everywhere.
  const { cloud, account, one, comesBack } = founder();
  const lost = new Set<string>();
  let die = (): void => {};
  const reach = {
    ...cloud.reach,
    fetch: async (request: Request) => {
      const what = isWrite(request) ? await askedBy(request) : null;
      const answer = await cloud.reach.fetch(request);
      if (what === null || lost.has(what)) return answer;
      lost.add(what);
      die();
      return new Promise<Response>(() => {});
    },
  };
  let drawn = secretsOf(account);
  let finished: Finished | null = null;
  for (let times = 0; times < 400; times += 1) {
    const dead = new Promise<"dead">((resolve) => {
      die = () => resolve("dead");
    });
    const said = await Promise.race([one({ ...ASKED, reach }), dead]);
    const last = [...lost].at(-1);
    if (said === "dead") {
      const now = secretsOf(account);
      for (const [place, secrets] of drawn.entries())
        if (secrets !== undefined) assert.equal(now[place], secrets, `broken off at ${last}`);
      drawn = now;
      comesBack();
      continue;
    }
    // Cloudflare refuses to make again what is there, so a second making would stop the work.
    assert.ok(said.ok, `after ${last}`);
    if ("told" in said.value) continue;
    finished = said.value.finished;
    break;
  }
  assert.ok(lost.size > 30);
  assert.ok(finished?.whole === true && finished.once !== null);
  const { CLAIM, PROBE_TOKEN, WORK_TOKEN } = account.workers.get("harbor")?.secrets ?? {};
  assert.deepEqual([CLAIM, PROBE_TOKEN], [finished.once.password, finished.once.probe], "the last that were drawn");
  assert.equal(WORK_TOKEN, undefined);
  const { holds, workers } = account;
  const { stores, gateways, spaces, containers } = whole.account.holds;
  assert.deepEqual(
    [holds.stores, holds.gateways, holds.spaces, holds.containers],
    [stores, gateways, spaces, containers],
  );
  assert.equal(holds.providers.length, 1);
  assert.deepEqual([...workers.keys()].sort(), [...whole.account.workers.keys()].sort());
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
