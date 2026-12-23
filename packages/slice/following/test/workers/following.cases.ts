// Follows as members make, change, end, stop and take them over; what may be followed; and the refusals of each act.
import assert from "node:assert/strict";
import { casesObject } from "@civicsmith/workers-test/cases";
import {
  changeFollow,
  type FollowSubject,
  followHistory,
  followReadings,
  followSubject,
  follows,
  setFollowEnd,
  stopFollow,
  takeOverFollow,
} from "../../contract.ts";
import {
  type CallerName,
  DAY,
  DUES,
  entity,
  following,
  HOUR,
  HUSH,
  id,
  paged,
  SETTINGS,
  SITE,
  TIPS,
  WEEK,
  type World,
  world,
} from "./support.ts";

const DATA = `${SITE}/permits.csv`;
const permits: FollowSubject = { of: "dataset", address: DATA, key: "number" };
const dataset = (address: string, key = "number"): FollowSubject => ({ of: "dataset", address, key });
const every = { which: "all", of: null, project: null, about: null, ...paged } as const;
const csv = (body: string) => ({ type: "text/csv", body });
const did = async (w: World, follow: string) =>
  (await w.done("ann", followHistory, { followed: follow, ...paged })).items.map((one) => one.did).reverse();
const listed = async (
  w: World,
  who: CallerName,
  which: "all" | "running" | "due" | "not_running" | "changed" = "all",
) => (await w.done(who, follows, { ...every, which })).items;
const asks = (w: World, subject: FollowSubject, who: CallerName = "ann", project: string | null = null) =>
  w.refused(who, followSubject, { subject, settings: SETTINGS, project, until: null });

export const Cases = casesObject({
  // canon:c7fqcp — Standing intent takes two forms, both recorded state written by a member
  // canon:m3nb22 — A count is a disclosure
  "a member follows a dataset, which stands at once, is read, and stands but once for each project": async (
    state,
    env,
  ) => {
    const w = await world(state, env);
    w.pages.set(DATA, csv("number,kind\n1,roof\n2,porch\n"));
    const given = { subject: permits, settings: SETTINGS, until: null };
    const made = await w.done("ann", followSubject, { ...given, project: null });
    const name = made.follow.follow;
    const { running, behind, last } = made.follow;
    assert.deepEqual([made.stood, running.runs, running.due, behind.member, last], [false, true, true, "ann", null]);
    const again = await w.done("bo", followSubject, { ...given, project: null });
    assert.deepEqual([again.stood, again.follow.follow], [true, name]);
    const own = await w.done("ann", followSubject, { ...given, project: TIPS });
    assert.notEqual(own.follow.follow, name);

    await w.wake();
    await w.pass(HOUR);
    const [read] = (await w.done("ann", followReadings, { followed: name, ...paged })).items;
    assert.deepEqual([read?.whole, read?.asked, read?.brought, read?.because], [true, 1, 1, "due"]);
    assert.deepEqual(
      (await listed(w, "cy")).map(({ follow, last: read }) => [follow, read?.settled != null]),
      [[name, true]],
      "another project's follow is not shown",
    );
    assert.equal((await listed(w, "ann")).length, 2);
  },

  // canon:v4vvtc — What is followed, and how each is read
  // canon:wy6nt9 — A member may follow a register's query for one identifier they name, and nothing wider
  // canon:008bcy — There is never an unattended crawl of, or search for, a person
  "what may not be followed is refused with why": async (state, env) => {
    const w = await world(state, env);
    const person = await entity(w, "person", "Rosa Díaz-Lee");
    const body = await entity(w, "body", "The Port Board");
    const period = { from: "2026-01-01", until: null };
    const query = (address: string, identifier: string, whose: string | null = null): FollowSubject => ({
      of: "register_query",
      address,
      identifier,
      is: "filer",
      entity: whose,
    });
    const portal = (listings: readonly string[], under = [`${SITE}/policies/`]): FollowSubject => ({
      of: "policy_portal",
      listings,
      under,
    });
    const register = (about: { readonly of: "proceeding" | "standard" | "entity"; readonly id: string }) =>
      ({ of: "register", address: `${SITE}/docket`, about }) as FollowSubject;
    const refusals: readonly (readonly [FollowSubject, string])[] = [
      [dataset("ftp://city.example.org/a.csv"), "address_not_https"],
      [dataset("no address"), "address_malformed"],
      [dataset("https://localhost/a.csv"), "address_not_public"],
      [dataset("https://team.example.org/a.csv"), "own_host"],
      [dataset(DATA, " "), "key_malformed"],
      [dataset(DATA, "k".repeat(201)), "key_malformed"],
      [dataset(`${SITE}/rows?name=D%C3%ADaz%20Lee&first=rosa`), "asks_by_name"],
      [query(`${SITE}/filer?name=rosa+diaz+lee&id=1422`, "1422"), "asks_by_name"],
      [query(`${SITE}/filer/1422`, "14229"), "identifier_unnamed"],
      // Another filer's number that holds it, and one that stands in the host alone, are not it.
      [query(`${SITE}/filer/14229`, "1422"), "identifier_unnamed"],
      [query(`${SITE}/filer/A1422`, "1422"), "identifier_unnamed"],
      [query("https://s3.example.org/filers?all=1", "3"), "identifier_unnamed"],
      [query(`${SITE}/filer/all`, "all"), "identifier_unnamed"],
      [query(`${SITE}/filer/1422`, " "), "identifier_unnamed"],
      [query(`${SITE}/filer/1422`, "1422", "ENTITY-none"), "entity_unknown"],
      [portal([]), "portal_malformed"],
      [portal([`${SITE}/a`, "https://other.example.org/a"]), "portal_malformed"],
      [portal([`${SITE}/a`, `${SITE}/a`]), "portal_malformed"],
      [portal([`${SITE}/a`], []), "portal_malformed"],
      [{ of: "body", body: person, period }, "entity_unknown"],
      [{ of: "body", body, period }, "body_unread"],
      [register({ of: "proceeding", id: body }), "entity_unknown"],
      [register({ of: "standard", id: "NORM-2026-0001" }), "standard_unknown"],
    ];
    for (const [subject, code] of refusals) assert.equal(await asks(w, subject), code, JSON.stringify(subject));
    assert.equal(await asks(w, query(`${SITE}/filer/1422-rosa-diaz-lee`, "1422", person)), "accepted");
    assert.equal(await asks(w, query(`${SITE}/filer?id=C-1422&all=1`, "c-1422")), "accepted");
    const board = await entity(w, "body", "The Council", "1");
    const reversed = { from: "2026-02-01", until: "2026-01-01" };
    assert.equal(await asks(w, { of: "body", body: board, period: reversed }), "period_malformed");
    assert.equal(
      await asks(w, { of: "body", body: board, period: { from: "2026-02-31", until: null } }),
      "period_malformed",
    );
    assert.equal(await asks(w, { of: "body", body: board, period }), "accepted");
  },

  // canon:9vkpjy — Every act on a project checks the actor's own position
  // canon:crkvxx — A session never plants a standing request: the assistant proposes one and a member writes it
  "who may follow, and each act on a follow, are held to the caller's own standing": async (state, env) => {
    const w = await world(state, env);
    const follow = (await following(w, "ann", permits, { project: TIPS })).follow;
    const [subject, settings] = [permits, SETTINGS];
    assert.equal(await asks(w, permits, "away"), "session_required");
    assert.equal(await asks(w, permits, "run"), "assistant_fenced");
    assert.equal(await asks(w, permits, "cy", TIPS), "project_unknown");
    assert.equal(await asks(w, permits, "ada", TIPS), "not_joined");
    assert.equal(
      await w.refused("ann", followSubject, { subject, settings, project: null, until: "2026-12-01" }),
      "day_refused",
    );
    w.here.idle.add("bo");
    assert.equal(await asks(w, permits, "bo"), "capability_missing");
    for (const op of [setFollowEnd] as const) {
      assert.equal(await w.refused("bo", op, { follow, until: null }), "capability_missing");
      assert.equal(await w.refused("away", op, { follow, until: null }), "session_required");
      assert.equal(await w.refused("cy", op, { follow, until: null }), "follow_unknown");
      assert.equal(await w.refused("ada", op, { follow, until: null }), "not_joined");
    }
    assert.equal(await w.refused("bo", takeOverFollow, { followed: follow }), "capability_missing");
    assert.equal(await w.refused("cy", takeOverFollow, { followed: follow }), "follow_unknown");
    assert.equal(await w.refused("ada", takeOverFollow, { followed: follow }), "not_joined");
    assert.equal(await w.refused("ann", takeOverFollow, { followed: follow }), "follow_standing", "it has not paused");
    assert.equal(await w.refused("ann", stopFollow, { follow, reason: " " }), "reason_malformed");
    assert.equal(await w.refused("away", stopFollow, { follow, reason: null }), "session_required");
    assert.equal(await w.refused("cy", stopFollow, { follow, reason: null }), "follow_unknown");
    // Stopping needs no capability, since whoever it is read as must be able to end it.
    assert.equal((await w.done("bo", stopFollow, { follow, reason: "it is done" })).follow, follow);
    assert.equal(await w.refused("ann", stopFollow, { follow, reason: null }), "follow_standing");
    assert.equal(await w.refused("ann", setFollowEnd, { follow, until: null }), "follow_standing");
    assert.equal(await w.refused("ann", follows, { ...every, project: HUSH }), "project_unknown");
    assert.equal(await w.refused("ann", follows, { ...every, after: "nowhere" }), "position_malformed");
    assert.equal(await w.refused("cy", followHistory, { followed: follow, ...paged }), "follow_unknown");
    assert.equal(
      await w.refused("ann", followHistory, { followed: follow, after: "x", limit: 5 }),
      "position_malformed",
    );
    assert.equal(
      await w.atDoor("ann", "follow_subject", { subject: {}, settings, project: null, until: null }),
      "arguments_malformed",
    );
  },

  // canon:v4vvtc — What is followed, and how each is read
  "a change is written over the version read, keeps what is followed the same, and puts its member behind it": async (
    state,
    env,
  ) => {
    const w = await world(state, env);
    const made = await following(w, "ann", permits, { project: TIPS });
    const { follow, version } = made;
    const settings = { ...SETTINGS, every: "weekly" } as const;
    const given = { follow, version, subject: permits, settings };
    assert.equal(await w.refused("ann", changeFollow, { ...given, version: "0" }), "follow_moved_on");
    assert.equal(
      await w.refused("ann", changeFollow, { ...given, subject: dataset(`${SITE}/other.csv`) }),
      "other_subject",
    );
    assert.equal(await w.refused("ann", changeFollow, { ...given, subject: dataset(DATA, "") }), "key_malformed");
    assert.equal(await w.refused("cy", changeFollow, given), "follow_unknown");
    assert.equal(await w.refused("ada", changeFollow, given), "not_joined");
    assert.equal(await w.refused("away", changeFollow, given), "session_required");
    const changed = await w.done("bo", changeFollow, { ...given, subject: dataset(DATA, "kind") });
    assert.notEqual(changed.version, version);
    assert.deepEqual([changed.settings.every, changed.behind.member], ["weekly", "bo"]);
    assert.deepEqual(changed.subject, dataset(DATA, "kind"));
    w.here.idle.add("bo");
    assert.equal(await w.refused("bo", changeFollow, given), "capability_missing");
    assert.deepEqual(await did(w, follow), ["made", "changed"]);
  },

  // canon:7mrdfh — A follow may carry an end date, after which it ends by itself
  "a follow ends by itself after its last day, once, and stands again only as a member follows again": async (
    state,
    env,
  ) => {
    const w = await world(state, env);
    w.pages.set(DATA, csv("number,kind\n1,roof\n"));
    const { follow } = await following(w, "ann", permits, { until: "2026-12-24" });
    assert.equal(await w.refused("ann", setFollowEnd, { follow, until: "2026-12-21" }), "day_refused");
    assert.equal(await w.refused("ann", setFollowEnd, { follow, until: "2026-13-01" }), "day_refused");
    const later = await w.done("ann", setFollowEnd, { follow, until: "2026-12-25" });
    assert.equal(later.until?.day, "2026-12-25");
    await w.wake();
    await w.pass(WEEK);
    const [ended] = await listed(w, "ann");
    assert.deepEqual(
      [ended?.running.runs, ended?.running.next, ended?.running.due, "why" in (ended?.running ?? {})],
      [false, null, false, true],
    );
    assert.ok(ended?.running.runs === false && ended.running.why.includes("ended"));
    const readings = (await w.done("ann", followReadings, { followed: follow, ...paged })).items.length;
    assert.ok(readings >= 3 && readings <= 4, String(readings));
    assert.deepEqual(await did(w, follow), ["made", "end_set", "end_set", "ended"]);
    const back = await w.done("cy", followSubject, {
      subject: permits,
      settings: SETTINGS,
      project: null,
      until: null,
    });
    assert.deepEqual([back.stood, back.follow.follow, back.follow.until], [false, follow, null]);
    assert.equal(back.follow.running.runs, true);
    assert.deepEqual((await did(w, follow)).slice(-2), ["set_going", "end_set"]);
  },

  // canon:zk9t2b — When the member behind a watch or a sweep leaves the team, it pauses until another member takes it over
  "a follow whose member left pauses, and is read again only once another takes it over": async (state, env) => {
    const w = await world(state, env);
    w.pages.set(DATA, csv("number,kind\n1,roof\n"));
    const { follow } = await following(w, "bo", permits, { project: TIPS });
    await w.wake();
    await w.pass(HOUR);
    w.here.left.add("bo");
    await w.pass(3 * DAY);
    const [left] = await listed(w, "ann", "not_running");
    assert.ok(left?.running.runs === false && left.running.why.includes("member_gone"));
    assert.equal((await w.done("ann", followReadings, { followed: follow, ...paged })).items.length, 1);
    const taken = await w.done("ann", takeOverFollow, { followed: follow });
    assert.deepEqual([taken.followed, taken.behind.member], [follow, "ann"]);
    assert.equal(await w.refused("ann", takeOverFollow, { followed: follow }), "follow_standing");
    await w.wake();
    await w.pass(HOUR);
    const [read] = (await w.done("ann", followReadings, { followed: follow, ...paged })).items;
    assert.equal(read?.as, "ann");
    const history = (await w.done("ann", followHistory, { followed: follow, ...paged })).items;
    const missed = history.find((one) => one.did === "not_read");
    assert.ok(
      missed?.did === "not_read" && missed.why.includes("member_gone") && missed.turns >= 2,
      JSON.stringify(history),
    );
    assert.equal(history.filter(({ did: what }) => what === "taken_over").length, 1);
  },

  // canon:mz962p — A follow that is not being read says so, with the reason, wherever follows are listed
  // canon:r449qm — A register behind a member's account or a fee is read only at that member's act
  "follows are listed by when they are due, those that are not read with why": async (state, env) => {
    const w = await world(state, env);
    const at = (name: string) => `${SITE}/${name}.csv`;
    for (const name of ["a", "b"]) w.pages.set(at(name), csv("number\n1\n"));
    const daily = (await following(w, "ann", dataset(at("a")))).follow;
    const weekly = (await following(w, "ann", dataset(at("b")), { settings: { every: "weekly" }, project: DUES }))
      .follow;
    await w.wake();
    await w.pass(HOUR);
    const paid = (await following(w, "ann", dataset(at("c")), { settings: { access: "fee" } })).follow;
    const over = (await following(w, "ann", dataset(at("d")))).follow;
    await w.done("ann", stopFollow, { follow: over, reason: null });
    const all = await listed(w, "ann");
    assert.deepEqual(
      all.map(({ follow }) => follow),
      [paid, daily, weekly, over],
    );
    assert.ok(all[0]?.running.runs === false && all[0].running.why.includes("act_required"));
    assert.deepEqual(
      (await listed(w, "ann", "due")).map(({ follow }) => follow),
      [paid],
    );
    assert.deepEqual(
      (await listed(w, "ann", "not_running")).map(({ follow }) => follow),
      [paid, over],
    );
    assert.deepEqual(
      (await listed(w, "ann", "running")).map(({ follow }) => follow),
      [daily, weekly],
    );
    const [first] = [await w.done("ann", follows, { ...every, limit: 1 })];
    const second = await w.done("ann", follows, { ...every, limit: 9, after: first.next });
    assert.deepEqual(
      second.items.map(({ follow }) => follow),
      [daily, weekly, over],
    );
    assert.deepEqual(
      (await w.done("ann", follows, { ...every, project: DUES })).items.map(({ follow }) => follow),
      [weekly],
    );
    assert.equal((await w.done("ann", follows, { ...every, of: "register" })).items.length, 0);
    assert.equal(id(paid), paid);
  },
});
