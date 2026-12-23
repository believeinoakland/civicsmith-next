// A policy portal: the policies its listing pages name, those the team holds no copy of, and those gone from it. A
// reading takes the listing pages and nothing they lead to.
import assert from "node:assert/strict";
import { casesObject } from "@civicsmith/workers-test/cases";
import {
  changeFollow,
  compareVersions,
  type FollowSubject,
  follows,
  portalEntries,
  readFollowNow,
  rowsLeftOut,
} from "../../contract.ts";
import {
  DAY,
  following,
  found,
  HOUR,
  linksPage,
  looksAt,
  paged,
  readings,
  SETTINGS,
  SITE,
  TIPS,
  type World,
  world,
} from "./support.ts";

const LIST = `${SITE}/policies/list`;
const MORE = `${SITE}/policies/more`;
const at = (name: string) => `${SITE}/policies/${name}`;
const portal: FollowSubject = { of: "policy_portal", listings: [LIST, MORE], under: [`${SITE}/policies/`] };
const page = (...links: readonly (readonly [string, string])[]) => ({ type: "text/html", body: linksPage(...links) });

const names = async (w: World, follow: string, which: "listed" | "gone") =>
  (await w.done("ann", portalEntries, { follow, which, ...paged })).items
    .map(({ address }) => address.slice(`${SITE}/policies/`.length))
    .sort();
const newlyTold = async (w: World) =>
  (await w.items("ann")).filter(({ summary }) => summary.code === "newly_listed").map(({ summary }) => summary.values);

export const Cases = casesObject({
  // canon:b3kt11 — A member may follow a whole policy portal, within each site's terms
  // canon:q9qeww — Fetching follows from the research being a person's
  // canon:m3nb22 — A count is a disclosure
  "a portal's listings are read and nothing they lead to, and each policy is listed, not held, or gone": async (
    state,
    env,
  ) => {
    const w = await world(state, env);
    w.pages.set(LIST, page([at("a.txt"), "Purchasing"], [at("b.txt"), "Travel"], [`${SITE}/news`, "News"]));
    w.pages.set(MORE, page([at("c.txt"), "Records"], [at("a.txt"), "Purchasing"]));
    const held = await w.fetched("ann", at("a.txt"), "How the city buys.");
    const secret = await w.fetched("ann", at("b.txt"), "How staff travel.");
    await w.limit("ann", secret, [TIPS]);
    const { follow } = await following(w, "ann", portal);
    await w.wake();
    await w.pass(HOUR);
    assert.deepEqual(await found(w, follow), ["first", "first"]);
    const [first] = await readings(w, follow);
    assert.deepEqual([first?.whole, first?.asked, first?.brought], [true, 2, 2]);
    const entries = async (which: "listed" | "not_held" | "gone", who: "ann" | "cy" = "ann") =>
      (await w.done(who, portalEntries, { follow, which, ...paged })).items
        .map((one) => [one.address.slice(`${SITE}/policies/`.length), one.words, one.held])
        .sort();
    assert.deepEqual(await entries("listed"), [
      ["a.txt", "Purchasing", held],
      ["b.txt", "Travel", secret],
      ["c.txt", "Records", null],
    ]);
    assert.deepEqual(await entries("not_held"), [["c.txt", "Records", null]]);
    assert.deepEqual(
      (await entries("not_held", "cy")).map(([name]) => name),
      ["b.txt", "c.txt"],
      "one held where the reader may not see is told as not held",
    );
    assert.deepEqual(await entries("gone"), []);
    assert.equal(w.asked.includes(at("c.txt")), false);

    w.pages.set(MORE, page([at("d.txt"), "Parking"]));
    await w.pass(DAY);
    await w.pass(HOUR);
    assert.deepEqual((await found(w, follow)).slice(2), ["unchanged", "changed changed"]);
    assert.deepEqual((await readings(w, follow)).at(-1)?.rows, { added: 1, removed: 2, changed: 0, undetermined: 0 });
    assert.deepEqual(
      (await entries("gone")).map(([name]) => name),
      ["c.txt"],
      "one still listed on another page is not gone",
    );
    const [, before, , after] = await looksAt(w, follow);
    const compared = await w.done("ann", compareVersions, {
      follow,
      before: before?.document ?? "",
      after: after?.document ?? "",
      position: null,
      limit: 9,
    });
    assert.deepEqual(compared.items.map(({ key, became }) => [key, became]).sort(), [
      [at("a.txt"), "removed"],
      [at("c.txt"), "removed"],
      [at("d.txt"), "added"],
    ]);

    const asked = { follow, which: "listed", after: null, limit: 1 } as const;
    const one = await w.done("ann", portalEntries, asked);
    const rest = await w.done("ann", portalEntries, { ...asked, after: one.next, limit: 9 });
    assert.deepEqual([one.items.length, rest.items.length, rest.next], [1, 2, null]);
    assert.equal(await w.refused("ann", portalEntries, { ...asked, after: "x y" }), "position_malformed");
    assert.equal(await w.refused("ann", portalEntries, { ...asked, follow: "FOLLOW-none" }), "follow_unknown");
    const other = await following(w, "ann", { of: "register", address: `${SITE}/r`, about: null });
    assert.equal(await w.refused("ann", portalEntries, { ...asked, follow: other.follow }), "not_of_that_kind");
    assert.equal(await w.refused("ann", rowsLeftOut, { follow, ...paged }), "not_of_that_kind");
    assert.equal(await w.refused("ann", rowsLeftOut, { follow: "FOLLOW-none", ...paged }), "follow_unknown");
  },

  // canon:8ghvb1 — Undetermined is a first-class answer
  // canon:yhdy2t — One check across many instances is one item with many instances
  "a listing whose place an outage takes tells of no policy as gone, and of none anew once it is back": async (
    state,
    env,
  ) => {
    const w = await world(state, env);
    const listing = page([at("a.txt"), "Purchasing"], [at("b.txt"), "Travel"]);
    w.pages.set(LIST, listing);
    const { follow } = await following(w, "ann", { ...portal, listings: [LIST] } as FollowSubject);
    await w.wake();
    await w.pass(HOUR);
    assert.deepEqual(await newlyTold(w), [{ count: 2 }]);
    const down = "<!doctype html><html><body><main><p>The service is unavailable.</p></main></body></html>";
    w.pages.set(LIST, { type: "text/html", body: down });
    await w.pass(DAY);
    assert.deepEqual(await found(w, follow), ["first", "changed undetermined"]);
    const out = (await readings(w, follow)).at(-1);
    assert.deepEqual([out?.whole, out?.rows], [false, { why: "no_rows" }]);
    assert.deepEqual([await names(w, follow, "listed"), await names(w, follow, "gone")], [["a.txt", "b.txt"], []]);
    w.pages.set(LIST, listing);
    await w.pass(DAY);
    assert.equal((await readings(w, follow)).at(-1)?.whole, true);
    assert.deepEqual([await names(w, follow, "gone"), await newlyTold(w)], [[], [{ count: 2 }]]);
  },

  // canon:b3kt11 — A member may follow a whole policy portal, within each site's terms
  // canon:jkjtqp — A row of the log is shown only when the viewer may see every document it names, and rows about things mentioned are fenced alike
  "a listing page taken out of a portal, or a prefix, lists nothing any longer, and figures are of what the reader sees":
    async (state, env) => {
      // One request a minute, so that the second page is still to be asked as the portal changes.
      const w = await world(state, env, { appetite: 1 });
      w.pages.set(LIST, page([at("a.txt"), "Purchasing"], [at("old/b.txt"), "Travel"]));
      w.pages.set(MORE, page([at("c.txt"), "Records"]));
      const { follow } = await following(w, "ann", portal);
      await w.wake();
      await w.pass(HOUR);
      assert.deepEqual(await names(w, follow, "listed"), ["a.txt", "c.txt", "old/b.txt"]);
      const [, second] = await looksAt(w, follow);
      await w.limit("ann", second?.document ?? "", [TIPS]);
      const told = async (who: "ann" | "cy") => {
        const [one] = await readings(w, follow, who);
        return [one?.asked, one?.brought];
      };
      assert.deepEqual(
        [await told("ann"), await told("cy")],
        [
          [2, 2],
          [1, 1],
        ],
      );

      const change = async (subject: FollowSubject) => {
        const [held] = (await w.done("ann", follows, { which: "all", of: null, project: null, about: null, ...paged }))
          .items;
        await w.done("ann", changeFollow, { follow, version: held?.version ?? "", subject, settings: SETTINGS });
      };
      await w.pass(HOUR);
      await w.done("ann", readFollowNow, { followed: follow });
      const asked = w.asked.filter((one) => one === MORE).length;
      await change({ ...portal, listings: [LIST] } as FollowSubject);
      assert.deepEqual(await names(w, follow, "listed"), ["a.txt", "old/b.txt"]);
      assert.deepEqual(await names(w, follow, "gone"), ["c.txt"]);
      await w.pass(2 * DAY);
      assert.equal(w.asked.filter((one) => one === MORE).length, asked, "the page taken out is asked no more");
      assert.deepEqual(await names(w, follow, "listed"), ["a.txt", "old/b.txt"]);
      assert.ok((await readings(w, follow)).every(({ settled }) => settled !== null));
      await change({ ...portal, listings: [LIST], under: [`${SITE}/policies/old/`] } as FollowSubject);
      assert.deepEqual(await names(w, follow, "listed"), ["old/b.txt"]);
    },
});
