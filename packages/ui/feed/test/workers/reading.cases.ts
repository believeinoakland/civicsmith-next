import assert from "node:assert/strict";
import type { SigningKey } from "@civicsmith/kernel-credentials";
import { casesObject } from "@civicsmith/workers-test/cases";
import { actor, at, id, MINE, START, TIPS } from "@civicsmith/world";
import { FEED_ITEMS, openItems, readFeed } from "../../contract.ts";
import { inProject, keys, question, to, world } from "./world.ts";

const first = { order: "usual", class: null, after: null, limit: 200 } as const;

export const Cases = casesObject({
  // canon:cdawe7 — The queue's default order, re-sorting and folding
  "the feed stands by case, to-dos before what was noticed and that before status, and is sorted as asked": async (
    state,
    env,
  ) => {
    const w = world(state, env);
    w.said.questions.set("INQ-1", { title: "Who voted?" });
    w.said.items = [
      { kind: "status", key: "a", case: question("INQ-1"), raised: at(START + 3) },
      { kind: "noticed", key: "b", raised: at(START + 4) },
      { kind: "noticed", key: "c", case: question("INQ-1"), deadline: { day: "2027-01-02" } },
      { kind: "toDo", key: "d", case: question("INQ-1"), addressed: to("bo"), raised: at(START + 1) },
      { kind: "status", key: "e", case: "installation", raised: at(START + 2) },
      { kind: "toDo", key: "f", addressed: "nobody_yet", deadline: { at: at(Date.parse("2027-01-02T07:00:00Z")) } },
      { kind: "toDo", key: "of another", addressed: to("cy") },
    ];
    assert.deepEqual(keys(await w.feed("bo")), ["d", "c", "a", "e", "f", "b"]);
    assert.deepEqual(keys(await w.feed("bo", "raised")), ["b", "a", "e", "d", "c", "f"]);
    // A day is due from its beginning in the team's zone, eight hours after midnight in UTC.
    assert.deepEqual(keys(await w.feed("bo", "due")).slice(0, 2), ["f", "c"]);
    assert.deepEqual(keys(await w.feed("bo", "kind")), ["d", "f", "c", "b", "a", "e"]);
    const [mine, shared] = [await w.feed("bo"), await w.feed("cy")];
    assert.deepEqual(
      [mine[0]?.whose, mine[4]?.whose, mine[1]?.whose],
      ["mine", "nobody_yet", null],
      "a to-do says whose it is",
    );
    assert.deepEqual([...keys(shared.filter((one) => one.class === "to_do"))].sort(), ["f", "of another"]);
  },

  // canon:09f9kk — A queue change reaches every ancestor question, and one member's resolution settles it for all
  // canon:s801ga — An ancestor a member may not see is stated only as an incompleteness
  // canon:kv0wer — An ancestor walk that cannot be completed is stated as undetermined, never silently shortened
  "an item is under all that stands above it, six steps up, and says what it could not tell": async (state, env) => {
    const w = world(state, env);
    for (let n = 1; n <= 7; n += 1) {
      w.said.questions.set(`INQ-${n}`, { title: `Question ${n}` });
      w.said.above.set(`INQ-${n}`, [`INQ-${n + 1}`]);
    }
    w.said.above.set("INQ-7", []);
    w.said.questions.set("INQ-90", { title: "Kept from bo", seenBy: ["ann"] });
    w.said.above.set("a", ["INQ-1", TIPS]);
    w.said.above.set("b", ["INQ-90"]);
    w.said.items = [
      { kind: "noticed", key: "a", case: inProject(TIPS) },
      { kind: "noticed", key: "b" },
      { kind: "noticed", key: "c" },
    ];
    const homes = async (who: string) => new Map((await w.feed(who)).map(({ id, homes }) => [id.slice(9), homes]));
    const bo = await homes("bo");
    assert.deepEqual(
      bo.get("a")?.cases.map(({ id, depth }) => [id, depth]),
      [[TIPS, 0], ...[1, 2, 3, 4, 5, 6].map((n) => [`INQ-${n}`, n])],
    );
    assert.deepEqual(bo.get("a")?.unknown, ["depth_reached"], "a seventh question stands above");
    assert.deepEqual(bo.get("b"), { cases: [], installation: false, unknown: ["out_of_sight"] });
    assert.deepEqual(bo.get("c"), { cases: [], installation: false, unknown: [] }, "nothing above, and that is known");
    assert.deepEqual((await homes("ann")).get("b")?.unknown, []);
    w.said.above.set("INQ-6", []);
    assert.deepEqual((await homes("bo")).get("a")?.unknown, [], "six steps with nothing above are all there are");
  },

  // canon:b0c12k — The feed says which of its sources answered, and a failed source never reads as "none"
  "a source that failed is named, takes nothing from the others, and is never read as none": async (state, env) => {
    const w = world(state, env);
    w.said.waiting.expertise = [{ member: actor("bo"), label: "surveying" as never, at: at(START) }];
    const read = () => w.done("ann", readFeed, first);
    assert.deepEqual((await read()).classes, { to_do: "read", noticed: "read", status: "read" });
    w.said.failing = "others_unreadable";
    const { items, sources, classes } = await read();
    assert.deepEqual(
      items.map(({ kind }) => kind),
      ["expertise_declared"],
    );
    assert.deepEqual(
      sources.filter(({ failure }) => failure !== null).map(({ producer, failure }) => [producer, failure]),
      [["others", "others_unreadable"]],
    );
    assert.deepEqual(classes, { to_do: "failed", noticed: "failed", status: "failed" });
    assert.deepEqual(await w.done("ann", openItems, {}), { count: 1, whole: false });
    assert.equal(w.said.waits, 0, "no wait outlasts its reading");
  },

  "a page is read on from its position until the feed changes, and by nobody else": async (state, env) => {
    const w = world(state, env);
    w.said.items = Array.from({ length: 450 }, (_, n) => ({ kind: "noticed", key: `n${String(n).padStart(3, "0")}` }));
    const page = async (after: string | null) => w.done("bo", readFeed, { ...first, after });
    const one = await page(null);
    const two = await page(one.next);
    const three = await page(two.next);
    assert.deepEqual(
      [one, two, three].flatMap(({ items }) => keys(items)),
      w.said.items.map(({ key }) => key),
    );
    assert.equal(three.next, null);
    assert.equal((await w.done("bo", openItems, {})).count, 450);
    assert.equal(await w.refused("ann", readFeed, { ...first, after: one.next }), "position_malformed");
    assert.equal(await w.refused("bo", readFeed, { ...first, order: "raised", after: one.next }), "position_malformed");
    w.said.items.pop();
    assert.equal(await w.refused("bo", readFeed, { ...first, after: one.next }), "position_malformed");
    assert.equal(await w.refused({ unsigned: "bo" }, readFeed, first), "not_a_session");
  },

  // canon:y7tt9b — A ballot shows its denominator, who must still act, and what happens at the boundary
  "what waits in the packages below is told to whom it waits for, with the act that answers it": async (state, env) => {
    const w = world(state, env);
    const waiting = { by: actor("cy"), at: at(START) };
    const tally = { acted: [actor("cy")], awaited: [actor("ann"), actor("bo")], needed: 3, eligible: 3 };
    const [tips, mine] = [id(TIPS), id(MINE)] as never[];
    const name = "Tips" as never;
    w.said.waiting = {
      requests: [
        { project: tips as never, name, member: actor("dee"), comment: "Please" as never, words: null, at: at(START) },
      ],
      invitations: [{ project: tips as never, name, by: actor("cy"), at: at(START) }],
      administrators: [
        {
          kind: "administrator_proposed",
          candidate: { cover: "The surveyor" as never },
          tally: { ...tally, acted: [] },
          ...waiting,
        },
        {
          kind: "administrator_removal",
          member: actor("bo"),
          reason: "Absent" as never,
          tally,
          ...waiting,
        },
      ],
      ownerAdditions: [{ project: tips as never, name, member: actor("bo"), tally, ...waiting }],
      ownerRemovals: [
        { project: tips as never, name, member: actor("bo"), reason: "Absent" as never, tally, ...waiting },
      ],
      expertise: [{ member: actor("bo"), label: "surveying" as never, at: at(START) }],
      ownerless: [{ project: mine as never, name: "Mine" as never, since: at(START) }],
      keys: [
        {
          key: "AAAAC3" as SigningKey,
          kind: "device" as never,
          member: actor("bo"),
          status: "pending",
          registeredBy: actor("bo"),
          at: at(START),
          accepted: false,
          why: null,
        },
      ],
    };
    const doors = (await w.feed("ann")).map((one) => [
      one.summary.code,
      one.class,
      Array.isArray(one.door) ? one.door.map(({ op }) => op.name).join() : one.door,
      one.homes.installation || one.homes.cases[0]?.id,
    ]);
    assert.deepEqual(
      new Map(doors.map(([code, ...more]) => [code, more])),
      new Map<unknown, unknown>([
        ["asks_to_join", ["to_do", "answer_request", TIPS]],
        ["invited", ["to_do", "join_project", TIPS]],
        ["administrator_proposed", ["to_do", "endorse_administrator", true]],
        ["administrator_removal", ["to_do", "vote_administrator_removal", true]],
        ["owner_proposed", ["to_do", "agree_owner", TIPS]],
        ["owner_removal", ["to_do", "vote_owner_removal", TIPS]],
        ["declared", ["status", "confirm_expertise", true]],
        ["no_active_owner", ["status", "rescue_project", MINE]],
        ["pending", ["status", "set_key_status", true]],
      ]),
    );
    const details = new Map(
      (await w.ofKind("ann", FEED_ITEMS.ballotOpen)).map(({ summary, detail }) => [summary.code, detail]),
    );
    assert.equal(details.get("administrator_proposed")?.code, "unacted");
    assert.deepEqual(details.get("owner_proposed"), {
      code: "standing",
      values: { acted: 1, needed: 3, eligible: 3, voted: "cy", awaited: "ann, bo" },
    });
    // One that has all it needs, since somebody left, is carried by any of them, and nobody is said to be missing.
    const [removal] = w.said.waiting.ownerRemovals;
    assert.ok(removal !== undefined);
    w.said.waiting = { ...w.said.waiting, ownerRemovals: [{ ...removal, tally: { ...tally, needed: 1 } }] };
    const enough = (await w.ofKind("ann", FEED_ITEMS.ballotOpen)).find(
      ({ summary: { code } }) => code === "owner_removal",
    );
    assert.equal(enough?.detail.code, "enough");
    w.said.waiting = { ...w.said.waiting, ownerRemovals: [removal] };
    // The one concerned is asked like the other owners, and each sees the reason; of an addition none is told.
    for (const who of ["ann", "bo"]) {
      const asked = new Map(
        (await w.ofKind(who, FEED_ITEMS.ballotOpen)).map(({ summary: { code, values } }) => [code, values]),
      );
      const standing = { who: "bo", by: "cy", project: "Tips", acted: 1, needed: 3 };
      assert.deepEqual(asked.get("owner_removal"), { ...standing, reason: "Absent" });
      assert.deepEqual(asked.get("owner_proposed"), standing);
    }
    w.here.projects.get(TIPS)?.owners.add("cy");
    assert.deepEqual(await w.ofKind("cy", FEED_ITEMS.ballotOpen), [], "one who has acted is asked no more");
  },
});
