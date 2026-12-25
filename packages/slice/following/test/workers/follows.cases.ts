// Who may follow, who sees a follow, and how follows are listed.
import assert from "node:assert/strict";
import { readBundle } from "@civicsmith/kernel-record";
import { casesObject } from "@civicsmith/workers-test/cases";
import {
  changeFollow,
  FOLLOW_BUNDLE,
  FOLLOW_TEAM_TEXT,
  FOLLOWING_PACKAGE,
  followHistory,
  followSubject,
  follows,
  setFollowEnd,
  stopFollow,
  takeOverFollow,
} from "../../contract.ts";
import { DAY, DUES, entity, MINE, OPEN_DAILY, TIPS, type Who, type World, world } from "./world.ts";

const PERMITS = "https://records.example.gov/permits";
const LICENSES = "https://records.example.gov/licenses";
const NOBODYS = "FOLLOW-2026-aaaaaaaaaaaaaaaa";
const register = (address: string, project: string | null = null, about: string | null = null) => ({
  subject: { of: "register", address, about: about === null ? null : ({ of: "entity", id: about } as const) } as const,
  settings: OPEN_DAILY,
  project,
  until: null,
});
const followed = async (w: World, who: Who, ...asked: Parameters<typeof register>): Promise<string> =>
  (await w.done(who, followSubject, register(...asked))).follow.follow;
const ALL = { which: "all", of: null, project: null, about: null, after: null, limit: 50 } as const;
const listed = async (w: World, who: Who, more: Partial<{ [K in keyof typeof ALL]: unknown }> = {}) =>
  w.done(who, follows, { ...ALL, ...more } as never);
const idsOf = async (...asked: Parameters<typeof listed>) => (await listed(...asked)).items.map(({ follow }) => follow);

export const Cases = casesObject({
  // canon:9vkpjy — Every act on a project checks the actor's own position
  // canon:crkvxx — A session never plants a standing request: the assistant proposes one and a member writes it
  "only a member who contributes and has joined the project follows for it; whoever sees a follow may stop it": async (
    state,
    env,
  ) => {
    const w = world(state, env);
    w.here.members.get("cy")!.contributes = false;
    assert.equal(await w.refused("cy", followSubject, register(PERMITS)), "capability_missing");
    assert.equal(await w.refused({ ai: "ann", over: TIPS }, followSubject, register(PERMITS)), "assistant_fenced");
    assert.equal(await w.refused("dee", followSubject, register(PERMITS, MINE)), "project_unknown");
    assert.equal(
      await w.refused("dee", followSubject, register(PERMITS, "PROJ-2026-zzzzzzzzzzzzzzzz")),
      "project_unknown",
    );
    const follow = await followed(w, "ann", PERMITS);
    const { version } = (await listed(w, "cy")).items[0]!;
    const change = { follow, version, subject: register(PERMITS).subject, settings: OPEN_DAILY };
    assert.equal(await w.refused("cy", changeFollow, change), "capability_missing");
    assert.equal(await w.refused("cy", setFollowEnd, { follow, until: null }), "capability_missing");
    assert.equal(await w.refused("cy", takeOverFollow, { followed: follow }), "capability_missing");
    assert.equal(await w.refused("cy", stopFollow, { follow, reason: null }), "accepted");
  },

  // canon:yw3b6b — A hidden project answers as an id that names nothing
  // canon:m3nb22 — A count is a disclosure
  "a hidden project's follow changes no answer to somebody outside it": async (state, env) => {
    const w = world(state, env);
    const person = await entity(w, "person", "Ola Brandt");
    const own = await followed(w, "bo", PERMITS, TIPS);
    const told = async (who: Who) =>
      JSON.stringify([
        await listed(w, who),
        await listed(w, who, { about: person }),
        await listed(w, who, { limit: 1 }),
        await w.ask(who, follows, { ...ALL, project: MINE }),
        await w.ask(who, followHistory, { followed: own, after: null, limit: 9 }),
      ]);
    const before = await told("bo");
    const hidden = await followed(w, "ann", PERMITS, MINE, person);
    assert.equal(await told("bo"), before);
    for (const ask of [
      (follow: string) => w.ask("bo", followHistory, { followed: follow, after: null, limit: 9 }),
      (follow: string) => w.ask("bo", stopFollow, { follow, reason: null }),
      (follow: string) => w.ask("bo", setFollowEnd, { follow, until: null }),
      (follow: string) => w.ask("bo", takeOverFollow, { followed: follow }),
    ])
      assert.deepEqual(await ask(hidden), await ask(NOBODYS));
    assert.deepEqual(new Set(await idsOf(w, "ann")), new Set([own, hidden]));
    // Two projects follow one thing apart, and neither is told of the other.
    const same = await w.done("bo", followSubject, register(PERMITS, TIPS));
    assert.deepEqual([same.follow.follow, same.stood], [own, true]);
  },

  // canon:mz962p — A follow that is not being read says so, with the reason, wherever follows are listed
  "follows are listed by what they are, whose and whether they are read, those not read with why": async (
    state,
    env,
  ) => {
    const w = world(state, env);
    const person = await entity(w, "person", "Ola Brandt");
    const open = await followed(w, "ann", PERMITS, TIPS, person);
    const stopped = await followed(w, "ann", LICENSES, DUES);
    await w.done("ann", stopFollow, { follow: stopped, reason: null });
    const paid = await w.done("ann", followSubject, {
      ...register("https://courts.example.gov/register"),
      settings: { ...OPEN_DAILY, access: "fee" },
    });
    const dataset = await w.done("ann", followSubject, {
      ...register(PERMITS),
      subject: { of: "dataset", address: "https://data.example.gov/vendors.csv", key: "id" },
    });
    const [fee, data] = [paid.follow.follow, dataset.follow.follow];
    assert.deepEqual(new Set(await idsOf(w, "ann")), new Set([open, stopped, fee, data]));
    assert.equal((await idsOf(w, "ann")).at(-1), stopped);
    assert.deepEqual(new Set(await idsOf(w, "ann", { which: "running" })), new Set([open, data]));
    assert.deepEqual(new Set(await idsOf(w, "ann", { which: "due" })), new Set([open, data, fee]));
    const why = (await listed(w, "ann", { which: "not_running" })).items.map(({ follow, running }) => [
      follow,
      running.runs ? [] : running.why,
    ]);
    assert.deepEqual(why, [
      [fee, ["act_required"]],
      [stopped, ["stopped"]],
    ]);
    assert.deepEqual(await idsOf(w, "ann", { of: "dataset" }), [data]);
    assert.deepEqual(await idsOf(w, "ann", { project: TIPS }), [open]);
    assert.deepEqual(await idsOf(w, "ann", { about: person }), [open]);
    assert.deepEqual(await idsOf(w, "ann", { about: person, project: DUES }), []);
  },

  "a list and a history are read a page at a time, by positions they made": async (state, env) => {
    const w = world(state, env);
    const all = [await followed(w, "ann", PERMITS), await followed(w, "ann", LICENSES)];
    const first = await listed(w, "ann", { limit: 1 });
    const second = await listed(w, "ann", { limit: 1, after: first.next });
    assert.deepEqual(new Set([...first.items, ...second.items].map(({ follow }) => follow)), new Set(all));
    assert.equal(second.next, null);
    const [one = "", other = ""] = all;
    await w.done("ann", stopFollow, { follow: one, reason: null });
    const page = (followed: string, after: string | null) => ({ followed, after, limit: 1 });
    const newest = await w.done("ann", followHistory, page(one, null));
    const oldest = await w.done("ann", followHistory, page(one, newest.next));
    assert.deepEqual([newest.items[0]?.did, oldest.items[0]?.did, oldest.next], ["stopped", "made", null]);
    assert.equal(await w.refused("ann", followHistory, page(other, newest.next)), "position_malformed");
    assert.equal(await w.refused("ann", followHistory, page(one, "1")), "position_malformed");
    assert.equal(await w.refused("ann", follows, { ...ALL, after: "1" }), "position_malformed");
  },

  // canon:t6kyg6 — Outstanding conditions are re-derived from durable state at the next run
  "turns that passed with no reading enter the history once it is read again, with why": async (state, env) => {
    const w = world(state, env);
    await w.presents("bo");
    await w.presents("ann");
    const follow = await followed(w, "bo", PERMITS);
    await w.settle();
    w.here.members.get("bo")!.active = false;
    await w.pass(3 * DAY);
    await w.done("ann", takeOverFollow, { followed: follow });
    await w.settle();
    const { items } = await w.done("ann", followHistory, { followed: follow, after: null, limit: 9 });
    const passed = items.filter((one) => one.did === "not_read");
    assert.equal(passed.length, 1);
    const [one] = passed;
    assert.deepEqual(one?.did === "not_read" ? [one.by, one.why, one.turns >= 2] : null, [null, ["member_gone"], true]);
  },

  // canon:r8sy7g — The team's notes and what the documents say are searched by two arms, labeled apart
  "a search is told the identifier followed and whom it belongs to, and nothing else": async (state, env) => {
    const w = world(state, env);
    const person = await entity(w, "person", "Ola Brandt");
    const { follow } = (
      await w.done("ann", followSubject, {
        ...register(PERMITS),
        subject: {
          of: "register_query",
          address: "https://filings.example.gov/filer/A-1234",
          identifier: "A-1234",
          is: "filer",
          entity: person,
        },
      })
    ).follow;
    const record = w.holds(FOLLOWING_PACKAGE).record([FOLLOW_BUNDLE]);
    const view = readBundle(record, await w.as("ann"), follow);
    assert.ok(view.ok);
    assert.deepEqual(FOLLOW_TEAM_TEXT.read(view.value), {
      title: null,
      parts: [{ part: "identifier", text: "A-1234", machineWritten: false }],
      about: [person],
      values: {},
    });
  },
});
