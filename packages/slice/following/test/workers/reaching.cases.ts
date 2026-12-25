// What a source that cannot be reached, or that our own pacing or a browser keeps from us, is told as; and what is
// asked elsewhere meanwhile.
import assert from "node:assert/strict";
import { heldDocument } from "@civicsmith/intake-review";
import { casesObject } from "@civicsmith/workers-test/cases";
import {
  compareVersions,
  type FollowSubject,
  follows,
  policyWatches,
  readFollowNow,
  stopFollow,
  takeOverFollow,
} from "../../contract.ts";
import {
  DAY,
  following,
  found,
  HOUR,
  looksAt,
  MINUTE,
  paged,
  policy,
  readings,
  SHELL,
  SITE,
  START,
  type World,
  world,
} from "./support.ts";

const PAGE = `${SITE}/fees.txt`;
const text = (fee: number) => `The council met on 4 May.\n\nThe fee is ${fee} dollars.\n`;
const page: FollowSubject = { of: "register", address: PAGE, about: null };
const serve = (w: World, fee: number) => void w.pages.set(PAGE, { type: "text/plain", body: text(fee) });
const status = async (w: World, document: unknown) =>
  (await w.done("ann", heldDocument, { document: String(document) })).source?.status ?? null;
const only = async (w: World) =>
  (await w.done("ann", follows, { which: "all", of: null, project: null, about: null, ...paged })).items[0];
const codes = async (w: World, kind: string) =>
  (await w.items("ann")).filter((one) => String(one.kind.name) === kind).map(({ summary }) => summary.code);

/** Has the team's own copy stop at a follow's page each time, and holds that it says so, and nothing of the source. */
async function stopsAt(w: World, stops: "browser stops" | "never ends", why: string): Promise<void> {
  w.pages.set(PAGE, stops);
  const { follow } = await following(w, "ann", page);
  await w.wake();
  await w.pass(3 * DAY);
  const [look] = await looksAt(w, follow);
  assert.deepEqual(look?.found, { found: "indeterminate", why });
  const stopped = await only(w);
  assert.deepEqual([stopped?.failing?.times, (stopped?.failing?.heldBack ?? 0) > 0], [0, true]);
  assert.deepEqual(await codes(w, "follow_unread"), ["stopped_here"]);
}

export const Cases = casesObject({
  // canon:g578c6 — The archive fallback fires only after sustained failure of the direct fetch
  // canon:0904w6 — A fetch from an alternative source counts as a re-fetch for monitoring
  "a source that refuses for long is read from an archive, whose older copy tells of no change": async (state, env) => {
    const w = await world(state, env);
    serve(w, 40);
    const { follow } = await following(w, "ann", page);
    await w.wake();
    await w.pass(HOUR);
    const [first] = await looksAt(w, follow);
    w.pages.set(PAGE, { status: 403 });
    w.archive(PAGE, text(10));
    await w.pass(5 * DAY);
    const older = (await looksAt(w, follow)).find(({ route }) => route === "archive");
    assert.deepEqual([older?.found.found, older?.wrote], ["changed", null], JSON.stringify(await found(w, follow)));
    assert.equal(await status(w, first?.document), null);
    assert.deepEqual(await codes(w, "follow_changed"), []);
    w.archive(PAGE, text(55), START + 3 * DAY);
    await w.pass(3 * DAY);
    assert.equal(await status(w, first?.document), "modified");
    assert.deepEqual(await codes(w, "follow_changed"), ["differs_untold"]);
  },

  // canon:9vj5qy — A pacing refusal is a fact about the team's copy, never about the source
  // canon:fyjjkw — The governor records capacity signals only, and its refusal is never counted as the source failing
  "a look our own pacing holds back says so and counts apart from the source's failures": async (state, env) => {
    const w = await world(state, env);
    serve(w, 40);
    const { follow } = await following(w, "ann", page);
    await w.done("ann", readFollowNow, { followed: follow });
    await w.pass(MINUTE);
    w.pages.set(PAGE, { status: 429 });
    await w.done("ann", readFollowNow, { followed: follow });
    serve(w, 40);
    await w.done("ann", readFollowNow, { followed: follow });
    assert.deepEqual((await found(w, follow)).slice(1), ["refused", "held_back"]);
    const held = await only(w);
    assert.deepEqual([held?.failing?.times, held?.failing?.heldBack], [1, 1]);
    assert.deepEqual(await codes(w, "follow_unread"), ["held_by_our_pacing"]);
    await w.wake();
    await w.pass(DAY + HOUR);
    assert.equal((await found(w, follow)).at(-1), "unchanged");
    assert.equal((await only(w))?.failing, null);
  },

  // canon:mz962p — A follow that is not being read says so, with the reason, wherever follows are listed
  // canon:9vj5qy — A pacing refusal is a fact about the team's copy, never about the source
  "a follow whose page the team's own browser stops at says so, apart from the source's failures": async (
    state,
    env,
  ) => {
    await stopsAt(await world(state, env), "browser stops", "browser_stopped");
  },
  // canon:9vj5qy — A pacing refusal is a fact about the team's copy, never about the source
  "a follow whose page the team's own copy stops at says the same": async (state, env) => {
    await stopsAt(await world(state, env), "never ends", "capture_stopped");
  },

  "a reading whose browser is away waits for its capture, and settles though the follow was stopped": async (
    state,
    env,
  ) => {
    const w = await world(state, env);
    w.pages.set(PAGE, "browser absent");
    const { follow } = await following(w, "ann", page);
    const { reading } = await w.done("bo", readFollowNow, { followed: follow });
    assert.deepEqual([reading.settled, await found(w, follow)], [null, ["waiting"]]);
    await w.done("ann", stopFollow, { follow, reason: null });
    serve(w, 40);
    await w.pass(2 * HOUR);
    assert.deepEqual(
      (await looksAt(w, follow)).map(({ as, found: { found: word } }) => [as, word]),
      [["bo", "first"]],
    );
    const [whole] = await readings(w, follow);
    assert.deepEqual([whole?.settled !== null, whole?.whole], [true, true]);
  },

  // canon:k02as2 — A shell's match never reads "unchanged"
  // canon:3mddxr — Only a clear verdict releases a captured document to acquisition
  "a page that is only an application's shell, and a file held out of use, say so": async (state, env) => {
    const w = await world(state, env);
    w.pages.set(PAGE, { type: "text/html", body: SHELL });
    const { follow } = await following(w, "ann", page);
    await w.wake();
    // The team's browser is asked for a shell three times, the last a day after the second.
    await w.pass(DAY + 3 * HOUR);
    const [look] = await looksAt(w, follow);
    assert.deepEqual(look?.found, { found: "indeterminate", why: "not_rendered" });
    assert.deepEqual(await codes(w, "follow_unread"), ["shell_only"]);
    w.verdicts.set(w.sha256(text(66)), ["Eicar-Signature"]);
    serve(w, 66);
    await w.pass(DAY + HOUR);
    const last = (await looksAt(w, follow)).at(-1);
    assert.deepEqual(last?.found, { found: "indeterminate", why: "held_from_use" });
    assert.deepEqual(await codes(w, "follow_unread"), ["held_from_use"]);
    serve(w, 67);
    await w.pass(DAY + HOUR);
    const later = (await looksAt(w, follow)).at(-1);
    const versions = { before: last?.document ?? "", after: later?.document ?? "", position: null, limit: 5 };
    assert.equal(await w.refused("ann", compareVersions, { follow, ...versions }), "not_readable");
  },

  // canon:m3nvka — The member's browser identification is read from the member's own browser, never composed
  // canon:7fvqxm — Every policy the team holds whose text came from a public address is watched with no member's act
  "a policy's watch whose member's browser was never read says so, and is read once another takes it over": async (
    state,
    env,
  ) => {
    const w = await world(state, env);
    serve(w, 40);
    const document = await w.fetched("ann", PAGE, text(40));
    await policy(w, document, {}, "cy");
    await w.wake();
    await w.pass(10 * DAY);
    const watch = async () => (await w.done("ann", policyWatches, { which: "all", policy: null, ...paged })).items[0];
    const unread = await watch();
    assert.ok(unread?.running.runs === false && unread.running.why.includes("browser_unread"), JSON.stringify(unread));
    assert.deepEqual(await codes(w, "follow_unread"), ["browser_unread"]);
    const { reading } = await w.done("ann", readFollowNow, { followed: unread.watch });
    assert.deepEqual([reading.as, reading.whole], ["ann", true]);
    await w.pass(3 * DAY);
    const still = await watch();
    assert.ok(still?.running.runs === false && still.running.why.includes("browser_unread"), "cy is still behind it");
    await w.done("ann", takeOverFollow, { followed: unread.watch });
    await w.wake();
    await w.pass(7 * DAY);
    const read = await watch();
    assert.deepEqual([read?.running.runs, read?.last?.as], [true, "ann"]);
  },
});
