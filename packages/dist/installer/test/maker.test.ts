// An image made in the account, a request at a time; and what a removal is told of images. What only a real account shows,
// that Cloudflare's container does all this, isn't here.
import assert from "node:assert/strict";
import { test } from "node:test";
import { MAKER } from "../src/cloudflare/names.ts";
import { imagesKept } from "../src/images/kept.ts";
import { makerOf } from "../src/images/maker.ts";
import type { MadeImage } from "../src/work/work.ts";
import { LEAVE, makingWorld, releaseWith } from "./making.ts";
import { planOf } from "./release.ts";
import { HARBOR, permitted, TOKEN, there } from "./world.ts";

const NAME = "harbor-browser-browser";
const WORKING = { is: "working", most: 2_700 };

function opened() {
  const making = makingWorld();
  const makes = makerOf(making.read);
  const once = (waited: number, release = releaseWith(), credential = "the work's own") => {
    const image = there(release.programs.browser.settings.images[0]) as MadeImage;
    const by = { permission: permitted(), reach: making.reach, release, plan: planOf(), program: "browser" as const };
    return makes({ ...by, image, waited, credential });
  };
  const isGone = () => {
    assert.equal(making.account.workers.has(MAKER), false);
    assert.deepEqual(making.account.holds.containers, []);
  };
  return { ...making, once, isGone };
}

// canon:bs3rhx — An install resumes after a lost connection, completes or rolls back a partial state, and runs one at a time
// canon:ef9gr8 — Each member reaches a team as one bundled, hashed, signed artifact, and the installer never skips its verification
test("an image is made by a Worker that is there for it alone, and stands by its digest", async () => {
  const { account, images, state, asked, once, isGone } = opened();
  assert.deepEqual(await once(0), WORKING);
  const maker = there(account.workers.get(MAKER));
  assert.equal(maker.isOpen, true);
  assert.deepEqual(account.holds.containers, [[MAKER, `${MAKER}/Maker`]]);
  // A new address takes a moment, and nothing is put up again meanwhile.
  state.isReached = false;
  assert.deepEqual(await once(5), WORKING);
  state.isReached = true;
  assert.equal(there(account.workers.get(MAKER)).version, maker.version);

  assert.deepEqual(await once(10), WORKING);
  const sent = there(asked.at(-1));
  assert.ok(sent.do === "make");
  const { job, program } = sent;
  assert.deepEqual([program, job.repository], ["// the container's program", `${HARBOR}/${NAME}`]);
  assert.deepEqual(Object.keys(job.files), ["container/Dockerfile", "src/a.ts"], "what the image needs, and no more");
  state.told = { is: "making" };
  assert.deepEqual(await once(15), WORKING);
  state.told = { is: "made" };
  assert.deepEqual(await once(600), WORKING);
  assert.deepEqual(asked.at(-1), {
    ...{ do: "send", leave: { registry: "registry.cloudflare.com", user: "v1", password: LEAVE } },
  });
  assert.ok(!JSON.stringify([...asked, maker]).includes(TOKEN), "the permission itself is given to nobody");

  // Another copy of the same name in the registry isn't this one's.
  images.set(`${NAME}:older`, "{}");
  state.told = { is: "sent", digest: "sha256:whatever" };
  assert.deepEqual(await once(620), WORKING, "not before the registry shows it");
  images.set(`${NAME}:${job.tag}`, "the manifest");
  state.ready = "pending";
  assert.deepEqual(await once(625), WORKING);
  state.ready = "ready";
  const made = await once(630);
  assert.ok("address" in made);
  assert.match(made.address, new RegExp(`^registry\\.cloudflare\\.com/${HARBOR}/${NAME}@sha256:[0-9a-f]{64}$`));
  isGone();

  // The same files are the same image, and one of another file is another.
  assert.deepEqual(await once(0), { is: "already", address: made.address });
  isGone();
  assert.deepEqual(await once(0, releaseWith("let b;")), WORKING);
});

// canon:r5n5sz — A member whose upload fails is left unbound, never bound to nothing, and no success is reported over it
test("an image that can't be made leaves nothing of the maker's behind, and somebody else's Worker is left alone", async () => {
  const { account, state, once, isGone } = opened();
  assert.deepEqual(await once(0, releaseWith("let a;", "FROM node:22\n")), { is: "failed" });
  isGone();
  assert.deepEqual(await once(0), WORKING);
  state.told = { is: "failed", code: "command_failed" };
  assert.deepEqual(await once(5), { is: "failed" });
  isGone();
  state.told = { is: "making" };
  assert.deepEqual(await once(0), WORKING);
  assert.deepEqual(await once(2_700), { is: "failed" }, "nor is it waited for without end");
  isGone();

  // Work gone on with in another browser can't ask what an earlier one put up, and has one of its own.
  assert.deepEqual(await once(0), WORKING);
  const before = there(account.workers.get(MAKER)).secrets?.["KEY"];
  assert.deepEqual(await once(5, releaseWith(), "another's"), WORKING);
  const { secrets } = there(account.workers.get(MAKER));
  assert.ok(secrets?.["KEY"] !== undefined && secrets["KEY"] !== before);

  account.workers.delete(MAKER);
  account.holds.containers.splice(0);
  account.put(MAKER, null);
  const theirs = account.workers.get(MAKER);
  assert.deepEqual(await once(0), { is: "failed" });
  assert.equal(account.workers.get(MAKER), theirs);
});

// canon:3xrp5p — What the founder is told and offered when the account already holds a copy
test("a removal reads every page of the registry, and takes an image with all its tags", async () => {
  const { account, images, state, reach, once, isGone } = opened();
  const asks = { permission: permitted(), reach, account: HARBOR };
  assert.deepEqual(await imagesKept.names(asks), { ok: true, value: [] });
  for (const one of [`${NAME}:one`, "river-browser-browser:one", `${NAME}:two`]) images.set(one, "{}");
  assert.deepEqual(await imagesKept.names(asks), { ok: true, value: [NAME, "river-browser-browser"] });
  assert.deepEqual(await imagesKept.takeAway(asks, NAME), { ok: true, value: null });
  assert.deepEqual([[...images.keys()], state.collected], [["river-browser-browser:one"], 1]);
  assert.deepEqual(await imagesKept.takeAway(asks, NAME), { ok: true, value: null }, "one that is gone already");

  assert.deepEqual(await once(0), WORKING);
  assert.ok(account.workers.has(MAKER));
  assert.deepEqual(await imagesKept.clear(asks), { ok: true, value: null });
  isGone();
});
