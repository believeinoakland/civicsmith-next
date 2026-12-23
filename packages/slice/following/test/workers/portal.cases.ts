// A policy portal: the policies its listing pages name, those the team holds no copy of, and those gone from it. A
// reading takes the listing pages and nothing they lead to.
import assert from "node:assert/strict";
import { casesObject } from "@civicsmith/workers-test/cases";
import { compareVersions, type FollowSubject, portalEntries, rowsLeftOut } from "../../contract.ts";
import { DAY, following, found, HOUR, linksPage, looksAt, paged, readings, SITE, TIPS, world } from "./support.ts";

const LIST = `${SITE}/policies/list`;
const MORE = `${SITE}/policies/more`;
const at = (name: string) => `${SITE}/policies/${name}`;
const portal: FollowSubject = { of: "policy_portal", listings: [LIST, MORE], under: [`${SITE}/policies/`] };
const page = (...links: readonly (readonly [string, string])[]) => ({ type: "text/html", body: linksPage(...links) });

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
});
