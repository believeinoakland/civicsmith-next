// What following answers the packages it is started with: who stands behind what, which bodies are followed over which
// days, what rests on a document, what was watched without a break, and a publisher's other routes.
import assert from "node:assert/strict";
import { type PublicAddress, readPublicAddress } from "@civicsmith/intake-fetch";
import type { Instant } from "@civicsmith/kernel-grammar";
import { casesObject } from "@civicsmith/workers-test/cases";
import {
  type FollowSubject,
  followHistory,
  followLooks,
  followReader,
  followsResting,
  policyWatches,
  publisherRoutes,
  registerFollowOrder,
  setFollowEnd,
  standingBehind,
  watchedReader,
} from "../../contract.ts";
import {
  actor,
  at,
  DAY,
  DUES,
  entity,
  following,
  HOUR,
  id,
  paged,
  policy,
  SITE,
  TIPS,
  viewOf,
  WEEK,
  type World,
  world,
} from "./support.ts";

const DATA = `${SITE}/permits.csv`;
const permits: FollowSubject = { of: "dataset", address: DATA, key: "number" };
const csv = (body: string) => ({ type: "text/csv", body: `number,kind\n${body}` });
const address = (text: string): PublicAddress => {
  const read = readPublicAddress(text);
  return read.ok ? read.value : assert.fail(read.code);
};
const isWatched = (w: World, from: number, to: number) =>
  watchedReader(w.following)(address(DATA), at(from) as Instant, at(to) as Instant);

export const Cases = casesObject({
  // canon:c3bj1m — Contemporaneity is established by four routes, strongest first
  // canon:m3nb22 — A count is a disclosure
  "an address was watched without a break only where the whole team's own follow found it so": async (state, env) => {
    const w = await world(state, env);
    w.pages.set(DATA, csv("1,roof\n"));
    const start = w.clock.now();
    await following(w, "ann", permits, { project: TIPS });
    await w.wake();
    await w.pass(2 * DAY + HOUR);
    assert.equal(isWatched(w, start + HOUR, start + DAY), null, "a project's own follow says nothing here");
    await following(w, "ann", permits);
    const from = w.clock.now();
    await w.wake();
    await w.pass(3 * DAY + HOUR);
    assert.equal(isWatched(w, from + HOUR, from + 2 * DAY), true);
    assert.equal(isWatched(w, start, from + DAY), null);
    assert.equal(isWatched(w, from + HOUR, from + 9 * DAY), null);
    w.pages.set(DATA, csv("1,deck\n"));
    await w.pass(2 * DAY);
    assert.equal(isWatched(w, from + HOUR, from + 4 * DAY), false);
  },

  // canon:zk9t2b — When the member behind a watch or a sweep leaves the team, it pauses until another member takes it over
  // canon:72kdx3 — A member who receives material in confidence may limit the material itself to named projects, and may open it to the team later
  "what stands behind a member, and what rests on a document that is to be limited, are told whole": async (
    state,
    env,
  ) => {
    const w = await world(state, env);
    const order = `${SITE}/ai.txt`;
    const document = await w.fetched("ann", order, "Three quotes are needed.");
    await policy(w, document);
    w.pages.set(DATA, csv("1,roof\n"));
    const team = (await following(w, "ann", permits)).follow;
    const own = (await following(w, "ann", permits, { project: TIPS })).follow;
    const bos = (await following(w, "bo", { ...permits, address: `${SITE}/b.csv` }, { project: TIPS })).follow;
    await w.wake();
    await w.pass(DAY + 2 * HOUR);
    const [watch] = (await w.done("ann", policyWatches, { which: "all", policy: null, ...paged })).items;
    const behind = await standingBehind(w.following)(actor("ann"));
    assert.deepEqual(
      behind?.map(({ ref, project }) => [ref, project]),
      [
        [team, null],
        [own, TIPS],
        [watch?.watch, null],
      ],
    );
    assert.deepEqual(
      (await standingBehind(w.following)(actor("bo")))?.map(({ ref }) => ref),
      [bos],
    );
    const resting = followsResting(w.following);
    assert.deepEqual(resting([id(document) as never], [TIPS]), [watch?.watch]);
    const [met] = (await w.done("ann", followLooks, { followed: team, reading: null, ...paged })).items;
    const met_ = met?.document ?? assert.fail("nothing was met");
    assert.deepEqual(resting([met_], [TIPS]), [team]);
    assert.deepEqual(resting([met_], [DUES]), [team, own]);
  },

  // canon:cfje48 — The machine writes events by itself only from a source's own rows, with the source's own identifiers, for a body and period a member follows
  "a body is followed over the days of its period, joined where two follows meet, and none after a follow ends": async (
    state,
    env,
  ) => {
    const w = await world(state, env);
    const body = await entity(w, "body", "The Council", "1");
    const of = (from: string, until: string | null): FollowSubject => ({ of: "body", body, period: { from, until } });
    const reader = followReader(w.following);
    const covers = async (from: string, to: string, who: "ann" | "sam" | "scheduler" = "ann") => {
      const told = reader(await w.as(who), body as never, from, to);
      return told.ok ? told.value : told;
    };
    assert.equal(await covers("2026-01-01", "2026-01-31"), false);
    const { follow } = await following(w, "ann", of("2026-01-01", "2026-06-30"));
    await following(w, "ann", of("2026-07-01", null), { project: TIPS });
    assert.equal(await covers("2026-01-01", "2026-06-30"), true);
    assert.equal(await covers("2025-12-31", "2026-06-30"), false);
    assert.equal(await covers("2026-06-01", "2026-08-01"), true);
    assert.equal(await covers("2026-06-01", "2026-08-01", "sam"), false, "a project's follow is not told to others");
    assert.equal(await covers("2026-06-01", "2026-08-01", "scheduler"), true);
    await w.done("ann", setFollowEnd, { follow, until: "2026-12-23" });
    await w.pass(3 * DAY);
    assert.equal(await covers("2026-01-01", "2026-06-30"), true, "a past period was read before the follow ended");
  },

  // canon:0k1v7p — The public sources of any jurisdiction are reached with no setup by a member or administrator
  "a publisher's other routes are the same place on the other hosts of its own system, and none elsewhere":
    async () => {
      const routes = publisherRoutes(() => viewOf());
      const file = "/gateway.aspx?m=l&id=/matter.aspx?key=1";
      assert.deepEqual(routes(address(`https://oakland.legistar.com${file}`)), [
        address(`https://oakland.legistar1.com${file}`),
      ]);
      assert.deepEqual(routes(address(`${SITE}/budget.txt`)), []);
      assert.deepEqual(routes(address("https://data.oaklandca.gov/resource/c3xp-qcgn.json")), []);
    },

  // canon:mz962p — A follow that is not being read says so, with the reason, wherever follows are listed
  // canon:pnt2q9 — Work beyond a consumer's batch is ordered by what it serves
  "what is beyond a batch is read by what it serves, and a turn that passed unread is in the history once": async (
    state,
    env,
  ) => {
    const w = await world(state, env, { appetite: 600 });
    const made: string[] = [];
    for (let n = 0; n < 40; n += 1) {
      const one = `${SITE}/d/${n}.csv`;
      w.pages.set(one, csv(`${n},roof\n`));
      made.push((await following(w, "ann", { ...permits, address: one })).follow);
    }
    const last = made.at(-1) ?? "";
    w.here.serves.set(last, "objective_gap");
    await w.wake();
    await w.pass(DAY);
    const place = w.asked.indexOf(`${SITE}/d/39.csv`);
    assert.ok(place >= 0 && w.asked.filter((one) => one.startsWith(`${SITE}/d/`)).indexOf(`${SITE}/d/39.csv`) === 0);
    assert.equal(registerFollowOrder(w.following, () => null).ok, false);
    w.here.left.add("ann");
    await w.pass(WEEK);
    const history = (await w.done("bo", followHistory, { followed: last, ...paged })).items;
    assert.deepEqual(
      history.map(({ did }) => did),
      ["made"],
      "it is written once it is read again",
    );
  },
});
