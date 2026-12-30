// Removing a copy: what goes, what stays, and a removal that is broken off.
import assert from "node:assert/strict";
import { test } from "node:test";
import type { Removed } from "../contract.ts";
import { check } from "../src/check/check.ts";
import { LOCK, marksOf } from "../src/cloudflare/names.ts";
import { type ByLeave, type ImagesKept, removalOf, remove } from "../src/remove.ts";
import { declining, founder, MORE } from "./putting.ts";
import { planOf, released } from "./release.ts";
import { HARBOR, permitted, refuses, there } from "./world.ts";

const PLAN = planOf({ aiPrograms: ["codex"] });
const OF = { account: HARBOR, name: "harbor" };
const RELEASE = released("1.3.0", undefined, MORE);
const MEMBERS = ["agent", "ai-tester", "archive-worker", "browser", "file-scanner", "keyholder", "ocr-worker"].concat(
  "pdf-worker",
);
const PROGRAMS = ["harbor", ...MEMBERS.map((member) => `harbor-${member}`)];
const CONTAINERS = ["harbor-browser-pages", "harbor-file-scanner-scanner", "harbor-keyholder-programs"];
const IMAGES = ["harbor-browser-browser", "harbor-keyholder-codex"];
const GATEWAYS = ["harbor-ai", "harbor-search"];
const STORES = ["harbor-captured", "harbor-published"];

/** The registry of an account, as a removal asks it. */
function kept(names: string[]): ImagesKept {
  return {
    names: async () => ({ ok: true, value: [...names] }),
    takeAway: async (_, name) => {
      names.splice(names.indexOf(name), 1);
      return { ok: true, value: null };
    },
    clear: async () => ({ ok: true, value: true }),
  };
}
const removes = async (by: ByLeave): Promise<Pick<Removed, "gone" | "left">> => {
  const { told } = await remove(by, { ...OF, typed: "harbor" }, "mine");
  assert.ok(told.ok, JSON.stringify(told));
  return { gone: [...told.value.gone].sort(), left: [...told.value.left].sort() };
};

// The old installer's situation S1, removing.
// canon:3xrp5p — What the founder is told and offered when the account already holds a copy
// canon:hcz2z9 — No install overwrites another instance's fleet
test("a removal says what goes for good, and takes all of that and nothing else", async () => {
  const { cloud, account, ends } = founder();
  assert.ok((await ends({ plan: PLAN })).finished?.whole);
  const { workers, holds } = account;
  // Another copy's things, and one of the team's own that is only called so.
  account.put("river", { finished: "a-digest" }, { SEARCH_GATEWAY: "river-search" });
  account.put("harbor-notes", null);
  // The team may have called a store and a gateway just as the copy, whose programs are told that name too.
  holds.stores.push("river-captured", "harbor-photos", "harbor");
  holds.gateways.push("river-search", "harbor");
  holds.files.set("harbor", ["the team's own"]);
  // The last was made for a member that isn't there, so nothing shows whose it is.
  const images = [...IMAGES, "river-browser-browser", "harbor-sheet-worker-sheets"];
  holds.files.set(
    "harbor-captured",
    Array.from({ length: 350 }, (_, at) => `captured/${at}`),
  );
  holds.files.set("harbor-published", ["published/a case.pdf"]);
  holds.files.set("river-captured", ["captured/theirs"]);

  const by: ByLeave = { permission: permitted(), reach: cloud.reach, release: RELEASE, images: kept(images) };
  const said = await removalOf(by, OF);
  assert.ok(said.ok);
  const { copy, programs, containers, fileStores, gateways, strange, stays } = said.value;
  assert.deepEqual([copy.name, copy.finished], ["harbor", true]);
  assert.deepEqual(
    [[...programs].sort(), [...containers].sort(), [...gateways].sort()],
    [PROGRAMS, CONTAINERS, GATEWAYS],
  );
  const files = (number: number) => ({ known: true, value: { number, isAll: true } });
  assert.deepEqual(fileStores, [
    { name: "harbor-captured", files: files(350) },
    { name: "harbor-published", files: files(1) },
  ]);
  assert.deepEqual(said.value.images, IMAGES);
  assert.deepEqual(
    [[...strange].sort(), stays],
    [
      ["harbor", "harbor-notes", "harbor-photos", "harbor-sheet-worker-sheets"],
      { providers: ["Far AI"], gateways: [], containersUnseen: false },
    ],
  );

  const from = cloud.asked.length;
  const mistyped = await remove(by, { ...OF, typed: "habor" }, "mine");
  assert.deepEqual(mistyped.told, { ok: false, code: "name_not_typed", step: null, made: false, detail: null });
  assert.equal(cloud.asked.length, from, "and nothing was asked of Cloudflare");

  const unmarked = [...GATEWAYS, ...CONTAINERS, ...IMAGES].sort();
  assert.deepEqual(await removes(by), { gone: unmarked, left: [...PROGRAMS, ...STORES].sort() });
  const main = there(workers.get("harbor"));
  assert.deepEqual([main.isOpen, main.schedules, marksOf("harbor", main.tags)?.finished], [false, [], null]);
  const update = await check(permitted(), cloud.reach, RELEASE, planOf({ do: "update", version: "1.3.0" }), null);
  assert.ok(update.ok);
  assert.equal(
    update.value.lines.find((line) => line.check === "name")?.is,
    "not_ready",
    "no update mends what is left",
  );

  assert.deepEqual(await removes(by), { gone: STORES, left: PROGRAMS });
  assert.deepEqual(await removes(by), { gone: PROGRAMS, left: [] });
  assert.deepEqual(await removes(by), { gone: [], left: [] }, "as where the last answer was lost");
  assert.deepEqual([...workers.keys()].sort(), ["harbor-notes", "river"]);
  assert.deepEqual(holds.stores, ["river-captured", "harbor-photos", "harbor"]);
  assert.deepEqual(holds.gateways, ["river-search", "harbor"]);
  assert.deepEqual(holds.files.get("harbor"), ["the team's own"]);
  assert.deepEqual([holds.containers, holds.files.get("river-captured")], [[], ["captured/theirs"]]);
  assert.deepEqual(images, ["river-browser-browser", "harbor-sheet-worker-sheets"]);
  assert.deepEqual(await removalOf(by, OF), { ok: false, code: "no_such_copy", step: null, made: false, detail: null });
});

// canon:p5p0rd — Every part of the system that runs unattended assumes it can be stopped at any instant
test("a copy whose removal was broken off can only be removed, whatever plan it was begun by", async () => {
  const { cloud, account, all, one, comesBack } = founder();
  await all();
  const images = kept([...IMAGES]);
  const failed = { ok: false, why: "refused", status: 403, code: 1, said: null } as const;
  const by: ByLeave = { permission: permitted(), reach: cloud.reach, release: RELEASE, images };
  const refusing: ByLeave = { ...by, images: { ...images, takeAway: async () => failed } };
  // While its plan can't be read, nothing tells that a store which no program is bound to yet is the copy's.
  const reach = {
    ...cloud.reach,
    fetch: async (request: Request) =>
      request.url.endsWith("/harbor-installing/settings")
        ? refuses(403, 10000, "Not allowed")
        : cloud.reach.fetch(request),
  };
  const untold = await removalOf({ ...by, reach }, OF);
  assert.equal(untold.ok ? null : untold.code, "cloudflare_away");
  // The founder's own work holds the lock until it is left.
  const early = await remove(by, { ...OF, typed: "harbor" }, "mine");
  assert.equal(early.told.ok ? null : early.told.code, "other_install_runs");
  comesBack();
  const { told } = await remove(refusing, { ...OF, typed: "harbor" }, "mine");
  const still = { ok: false, code: "still_there", step: null, made: true, detail: "harbor-browser-browser" };
  assert.deepEqual(told, still);
  assert.deepEqual(account.holds.gateways, []);
  comesBack();
  const said = await one();
  assert.deepEqual(said, { ok: false, code: "account_unready", step: "check", made: false, detail: null });

  let left: readonly string[] = [LOCK];
  for (let times = 0; times < 5 && left.length > 0; times += 1) ({ left } = await removes(by));
  assert.deepEqual([[...account.workers.keys()], account.holds.stores, account.holds.containers], [[], [], []]);
});

test("without leave for gateways they are named and left, and what can't be read stops a removal", async () => {
  const { cloud, account, ends } = founder();
  await ends();
  const by: ByLeave = { permission: declining(), reach: cloud.reach, release: RELEASE, images: kept([]) };
  const said = await removalOf(by, OF);
  assert.ok(said.ok);
  const { gateways, stays } = said.value;
  assert.deepEqual([gateways, stays], [[], { providers: [], gateways: GATEWAYS, containersUnseen: false }]);

  const reach = {
    ...cloud.reach,
    fetch: async (request: Request) =>
      request.method === "GET" && request.url.includes("/r2/buckets?")
        ? refuses(403, 10000, "Not allowed")
        : cloud.reach.fetch(request),
  };
  const { told } = await remove({ ...by, reach }, { ...OF, typed: "harbor" }, "mine");
  const refused = { ok: false, code: "cloudflare_refused", step: null, made: false, detail: "Not allowed" };
  assert.deepEqual(told, refused);
  assert.equal(marksOf("harbor", there(account.workers.get("harbor")).tags)?.finished?.length, 43, "nothing was begun");
  const begun = await remove(by, { ...OF, typed: "harbor" }, "mine");
  assert.deepEqual(begun.told.ok ? begun.told.value.stays : null, GATEWAYS, "and told again as the rest goes");
});
