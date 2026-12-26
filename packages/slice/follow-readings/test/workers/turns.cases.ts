import assert from "node:assert/strict";
import { fetchAddress, judgeOrder, keepBrowser, readPublicAddress } from "@civicsmith/intake-fetch";
import { expungeDocument } from "@civicsmith/intake-withholding";
import { proposedWatches, registerRestingSources } from "@civicsmith/slice-operations";
import { pauseFetching, resumeFetching } from "@civicsmith/slice-standing-acts";
import { addIdentifier, createEntity } from "@civicsmith/substrate-entities";
import { casesObject } from "@civicsmith/workers-test/cases";
import {
  covers,
  type DueAsked,
  dueAmong,
  type Followed,
  type FollowedId,
  type FollowMove,
  type FollowSubject,
  type NotRead,
  registerFollowed,
  runningOf,
  subjectKey,
  toldOf,
} from "../../contract.ts";
import {
  actor,
  at,
  captured,
  DAY,
  follow,
  HOUR,
  MINE,
  policy,
  registerOf,
  SCHEDULER,
  START,
  settings,
  TIPS,
  type World,
  world,
} from "./world.ts";

const one = follow(1);
const running = (w: World, id: FollowedId = one) => runningOf(w.readings, [id])[0] ?? assert.fail(`${id} isn't held`);
/** What fetch answers now to an order under something followed. */
async function ordered(w: World, who: string, id: FollowedId, address: string): Promise<string> {
  const read = readPublicAddress(address);
  if (!read.ok) return read.code;
  const directedBy = { directed: "act", kind: "follow", act: id } as const;
  const judged = judgeOrder(w.fetching, await w.as(who), { address: read.value, directedBy, signIn: null });
  return judged.ok ? "may" : judged.code;
}
const FETCH_SAYS: Partial<Record<NotRead, string>> = {
  fetching_paused: "unattended_paused",
  member_gone: "member_gone",
};
const list = (over: Partial<DueAsked> = {}): DueAsked => ({
  of: "follows",
  which: "all",
  among: null,
  after: null,
  limit: 50,
  ...over,
});
/** The ids a list answers, page after page, of so many each. */
async function listed(w: World, who: string, over: Partial<DueAsked> = {}): Promise<readonly FollowedId[]> {
  const ctx = await w.as(who);
  const all: FollowedId[] = [];
  for (let after: string | null = null; ; ) {
    const page: ReturnType<typeof dueAmong<FollowedId>> = dueAmong(
      w.readings,
      ctx,
      list({ ...over, after }),
      (followed) => followed,
    );
    if (!page.ok) return assert.fail(page.code);
    all.push(...page.value.items);
    after = page.value.next;
    if (after === null) return all;
  }
}
export const Cases = casesObject({
  // canon:7mrdfh — A follow may carry an end date, after which it ends by itself
  "each move leaves the next turn its table says, from every standing": async (state, env) => {
    const w = world(state, env);
    w.fill();
    const row = registerOf(one);
    const stood: Record<FollowMove, Followed> = {
      made: row,
      set_going: row,
      changed: { ...row, settings: settings({ every: "weekly" }) },
      end_set: { ...row, until: "2026-12-24" },
      taken_over: { ...row, behind: { ...row.behind, member: actor("bo") } },
      stopped: { ...row, stands: "stopped" },
      ended: { ...row, stands: "ended", until: "2026-12-20" },
      over: { ...row, stands: "over" },
    };
    const ends = ["stopped", "ended", "over"] as const;
    const goes = ["made", "set_going", "changed", "end_set", "taken_over"] as const;
    for (const before of [...goes, ...ends]) {
      for (const move of [...goes, ...ends]) {
        w.moves(before, stood[before]);
        const kept = running(w).next;
        w.clock.advance(1000);
        w.moves(move, stood[move]);
        const said = running(w);
        const isOver = ends.some((end) => end === move);
        assert.equal(said.next === null, isOver, `${before}, then ${move}`);
        assert.equal(said.due, !isOver);
        // What only changes who is behind, or the last day, leaves a turn that stood where it was.
        if ((move === "end_set" || move === "taken_over") && kept !== null) assert.equal(said.next, kept);
        // Never read yet, it is read at once by every other move.
        else if (!isOver) assert.equal(said.next, at(w.clock.now()));
      }
    }
  },

  // canon:mz962p — A follow that is not being read says so, with the reason, wherever follows are listed
  // canon:r449qm — A register behind a member's account or a fee is read only at that member's act
  "every reason holds in the list, in the turn and before fetch alike, alone and two together": async (state, env) => {
    const w = world(state, env);
    w.fill();
    for (const who of ["ann", "bo"]) keepBrowser(w.fetching, await w.as(who));
    const row = registerOf(one, { project: TIPS, behind: { member: actor("bo"), since: at(START), active: true } });
    const address = `https://records.example.org/${one}`;
    type Circumstance = {
      readonly why: NotRead;
      readonly over?: Partial<Followed>;
      readonly paused?: true;
      readonly closed?: true;
    };
    const circumstances: readonly Circumstance[] = [
      { why: "stopped", over: { stands: "stopped" } },
      { why: "ended", over: { stands: "ended" } },
      { why: "policy_over", over: { stands: "over" } },
      { why: "act_required", over: { settings: settings({ access: "fee" }) } },
      { why: "member_gone", over: { behind: { ...row.behind, active: null } } },
      { why: "fetching_paused", paused: true },
      { why: "project_deactivated", closed: true },
    ];
    for (const [i, first] of circumstances.entries()) {
      for (const second of circumstances.slice(i)) {
        const both = [first, second];
        // One thing stands in one way at a time.
        if (first !== second && first.over?.stands !== undefined && second.over?.stands !== undefined) continue;
        const paused = both.some((circumstance) => circumstance.paused);
        if (paused) await w.done("ann", pauseFetching, { reason: null });
        const project = w.here.projects.get(TIPS) ?? assert.fail();
        project.active = !both.some((circumstance) => circumstance.closed);
        const now = { ...row, ...first.over, ...second.over };
        if (now.behind.active === true) w.here.members.add("bo");
        else w.here.members.delete("bo");
        w.moves("made", now);
        const whys = new Set(both.map(({ why }) => why));
        // A pause stops nothing that a member does.
        if (whys.has("act_required")) whys.delete("fetching_paused");
        const said = running(w);
        assert.deepEqual(said.runs ? [] : [...said.why].sort(), [...whys].sort());
        // What fetch judges itself it says itself, so that what was asked for before then waits, and isn't over.
        const code = await ordered(w, SCHEDULER, one, address);
        const codes = both.map(({ why }) => FETCH_SAYS[why] ?? "act_not_in_force");
        if (codes.includes("act_not_in_force")) assert.equal(code, "act_not_in_force");
        else assert.ok(codes.includes(code), `${code} of ${codes}`);
        assert.deepEqual(await listed(w, "ann", { which: "running" }), []);
        assert.deepEqual(await listed(w, "ann", { which: "not_running" }), [one]);
        // The turn is told though it isn't taken, but where none is to come.
        const hasTurn = now.stands === "standing";
        assert.deepEqual([said.next !== null, said.due], [hasTurn, hasTurn]);
        assert.deepEqual(await listed(w, "ann", { which: "due" }), hasTurn ? [one] : []);
        const theirs = now.stands !== "ended" && now.stands !== "over" && now.settings.access === "open";
        assert.equal(await ordered(w, "ann", one, address), theirs ? "may" : "act_not_in_force", [...whys].join());
        if (paused) await w.done("ann", resumeFetching, {});
        project.active = true;
      }
    }
    w.here.members.add("bo");
    w.moves("made", row);
    assert.deepEqual([running(w).runs, await ordered(w, SCHEDULER, one, address)], [true, "may"]);
    w.clock.advance(DAY);
    assert.equal(running(w).overdue, false);
    w.clock.advance(1);
    assert.equal(running(w).overdue, true);
  },

  // canon:rsmtt6 — The instance fetches only what the record's own state authorizes
  // canon:wy6nt9 — A member may follow a register's query for one identifier they name, and nothing wider
  "what is followed covers its own addresses, and by a redirect their hosts; a policy's, whatever it leads to": async (
    state,
    env,
  ) => {
    const w = world(state, env);
    w.fill();
    keepBrowser(w.fetching, await w.as("ann"));
    const query = {
      of: "register_query",
      address: "https://filings.example.org/filers?id=1444",
      identifier: "1444",
      is: "filer",
      entity: null,
    } as const;
    const portal = {
      of: "policy_portal",
      listings: ["https://city.example.org/policies", "https://city.example.org/rules"],
      under: ["https://city.example.org/docs/"],
    } as const;
    w.moves("made", registerOf(one, { reads: query }), registerOf(follow(2), { reads: portal }));
    assert.equal(await ordered(w, SCHEDULER, one, query.address), "may");
    assert.equal(await ordered(w, SCHEDULER, one, "https://filings.example.org/filers?id=1445"), "address_not_covered");
    assert.equal(await ordered(w, SCHEDULER, follow(2), portal.listings[1]), "may");
    assert.equal(await ordered(w, SCHEDULER, follow(2), "https://city.example.org/docs/a.pdf"), "address_not_covered");
    // What a redirect leads to is asked only on the same host, but for a policy's.
    const scheduled = await w.as(SCHEDULER);
    const led = async (id: FollowedId, from: string, to: string): Promise<string> => {
      w.here.pages.set(from, { status: 302, to }).set(to, { body: "The record." });
      const address = readPublicAddress(from);
      if (!address.ok) return address.code;
      const order = {
        address: address.value,
        directedBy: { directed: "act", kind: "follow", act: id },
        signIn: null,
      } as const;
      const bounds = {
        routes: "publisher",
        mostBytes: 1e6,
        answerWithinMs: 1e4,
        unlessChanged: null,
        from: null,
      } as const;
      const came = await fetchAddress(w.fetching, scheduled, order, bounds);
      return came.ok ? "served" : came.code;
    };
    const watched = "https://codes.example.org/ethics";
    const reads = {
      of: "policy",
      policy: "NORM-2026-0001" as never,
      address: watched,
      text: "INFO-1" as never,
    } as const;
    w.moves("made", registerOf(policy(1), { reads }));
    assert.equal(await led(one, query.address, "https://filings.example.org/filer/1444"), "served");
    assert.equal(await led(one, query.address, "https://people.example.org/1444"), "redirect_refused");
    assert.equal(await led(policy(1), watched, "https://library.example.org/ethics"), "served");
    // Nothing is fetched under an id that isn't held.
    assert.equal(await ordered(w, SCHEDULER, follow(3), query.address), "act_not_in_force");
  },

  // canon:gadwf3 — The machine writes lines by itself only where an identifier backs the row
  "a body is read at its lists in the one system it has a number in, for the days followed": async (state, env) => {
    const w = world(state, env);
    w.fill();
    keepBrowser(w.fetching, await w.as("ann"));
    const { entity } = await w.done("ann", createEntity, {
      kind: "body",
      label: "Port Ellery Selectboard",
      aliases: [],
    });
    const subject = { of: "body", body: entity, period: { from: "2026-01-01", until: "2026-12-31" } } as const;
    assert.deepEqual(covers(w.readings, subject), { ok: false, code: "body_unread" });
    w.moves("made", registerOf(one, { reads: subject }));
    assert.deepEqual(running(w).runs ? [] : (running(w) as { why: unknown }).why, ["body_unread"]);
    await w.done("ann", addIdentifier, { entity, space: "body", value: "B-01", valid: null, basis: null });
    const read = covers(w.readings, subject);
    if (!read.ok) return assert.fail(read.code);
    assert.equal(read.value.closed, false);
    assert.equal(read.value.addresses.length, 3);
    assert.equal(running(w).runs, true);
    const [meetings] = read.value.addresses;
    assert.match(decodeURIComponent(meetings), /\/v1\/ellery\/events\?.*EventBodyId eq 1 .*'2026-01-01'.*'2027-01-01'/);
    assert.equal(await ordered(w, SCHEDULER, one, meetings), "may");
    // Each page of a list is the list; another body's list, or a record that no list gave, is not.
    assert.equal(await ordered(w, SCHEDULER, one, `${meetings}&$skip=1000`), "may");
    const other = meetings.replace("EventBodyId%20eq%201", "EventBodyId%20eq%202");
    assert.equal(await ordered(w, SCHEDULER, one, other), "address_not_covered");
    const record = "https://webapi.legistar.com/v1/ellery/events/77/eventitems";
    assert.equal(await ordered(w, SCHEDULER, one, record), "address_not_covered");
  },

  "a subject is told which of its addresses can't be asked": async (state, env) => {
    const w = world(state, env);
    const at = (address: string): FollowSubject => ({ of: "register", address, about: null });
    const answer = (address: string) => {
      const said = covers(w.readings, at(address));
      return said.ok ? said.value : said.code;
    };
    assert.equal(answer("https://team.example.org/a"), "own_host");
    assert.equal(answer("https://localhost/a"), "address_not_public");
    assert.equal(answer("not an address"), "address_malformed");
    assert.deepEqual(answer("https://a.example.org/r"), { addresses: ["https://a.example.org/r"], closed: false });
  },

  // canon:e7asd4 — How a follow's reads are taken and handed on
  "two subjects have one key exactly where they are one": () => {
    const key = (subject: FollowSubject) => subjectKey(subject);
    const register = (address: string): FollowSubject => ({ of: "register", address, about: null });
    const query = (identifier: string): FollowSubject => ({
      of: "register_query",
      address: "https://a.example.org/q",
      identifier,
      is: "filer",
      entity: null,
    });
    const body = (id: string, from: string): FollowSubject => ({ of: "body", body: id, period: { from, until: null } });
    const portal = (...listings: string[]): FollowSubject => ({ of: "policy_portal", listings, under: [] });
    const same: readonly (readonly [FollowSubject, FollowSubject])[] = [
      [register("http://A.example.org/r"), register("https://a.example.org/r")],
      [query(" AB%2D12 "), query("ab-12")],
      [query("100%"), query("100% ")],
      [body("ENT-1", "2026-01-01"), body("ENT-1", "2025-01-01")],
      [portal("https://a.example.org/p"), portal("https://a.example.org/p", "https://a.example.org/more")],
    ];
    for (const [a, b] of same) assert.equal(key(a), key(b));
    const each = [
      register("https://a.example.org/r"),
      register("https://a.example.org/R"),
      { of: "dataset", address: "https://a.example.org/r", key: "id" } as const,
      query("ab-12"),
      query("ab-13"),
      body("ENT-1", "2026-01-01"),
      body("ENT-2", "2026-01-01"),
      portal("https://a.example.org/r"),
    ].map(key);
    assert.equal(new Set(each).size, each.length);
  },

  // canon:2tmbhk — Expunging reaches history and its manifest, leaving a tombstone
  "an address closed with its document is read no more, by the follow or by a member": async (state, env) => {
    const w = world(state, env);
    w.fill();
    const row = registerOf(one);
    const address = `https://records.example.org/${one}`;
    w.moves(
      "made",
      row,
      registerOf(follow(2), { reads: { of: "policy_portal", listings: [address, `${address}/b`], under: [] } }),
    );
    const document = await captured(w, address, "The register of the board.");
    await w.done("ann", expungeDocument, {
      document,
      ground: { ground: "unlawful_to_hold" },
      reason: "It names a child.",
    } as never);
    const said = running(w);
    assert.deepEqual(said.runs ? [] : said.why, ["address_closed"]);
    assert.equal(await ordered(w, "ann", one, address), "address_not_covered");
    // A portal is read on while a page of it is open.
    assert.equal(running(w, follow(2)).runs, true);
    assert.equal(await ordered(w, SCHEDULER, follow(2), address), "address_not_covered");
    assert.equal(await ordered(w, SCHEDULER, follow(2), `${address}/b`), "may");
  },

  // canon:m3nb22 — A count is a disclosure
  // canon:yw3b6b — A hidden project answers as an id that names nothing
  "a list goes by the turns, and a hidden follow changes nothing of it for whoever can't see it": async (
    state,
    env,
  ) => {
    const w = world(state, env);
    w.fill();
    const hidden = [2, 5, 7].map(follow);
    const open = [1, 3, 4, 6].map(follow);
    const [first, second, stopped, last] = open as [FollowedId, FollowedId, FollowedId, FollowedId];
    for (const id of [first, second, last]) {
      w.moves("made", registerOf(id));
      w.clock.advance(HOUR);
    }
    w.moves("made", registerOf(stopped));
    w.moves("stopped", registerOf(stopped, { stands: "stopped" }));
    w.moves("made", registerOf(policy(1)));
    const order = [first, second, last, stopped];
    const pages = async (who: string) => {
      const ctx = await w.as(who);
      const page = dueAmong(w.readings, ctx, list({ limit: 2 }), (followed, told) => ({ followed, told }));
      return page.ok ? page.value : assert.fail(page.code);
    };
    const without = await pages("dee");
    for (const id of hidden) w.moves("made", registerOf(id, { project: MINE }));
    for (const limit of [1, 2, 50]) assert.deepEqual(await listed(w, "dee", { limit }), order);
    assert.deepEqual(await pages("dee"), without);
    assert.deepEqual(new Set(await listed(w, "ann", { limit: 3 })), new Set([...order, ...hidden]));
    assert.deepEqual(await listed(w, "dee", { among: [stopped, ...hidden, first] }), [first, stopped]);
    assert.deepEqual(await listed(w, "dee", { of: "policies" }), [policy(1)]);
    const dee = await w.as("dee");
    assert.deepEqual(toldOf(w.readings, dee, [...hidden, follow(9)]), [null, null, null, null]);
    // A function that asks for none leaves the page to go on to the next.
    const page = dueAmong(w.readings, dee, list({ limit: 1 }), (followed) => (followed === first ? null : followed));
    assert.deepEqual(page.ok && page.value.items, [second]);
    // A turn that moves meanwhile leaves the place where it was.
    const next = without.next ?? assert.fail("more follows");
    w.moves("stopped", registerOf(second, { stands: "stopped" }));
    const rest = dueAmong(w.readings, dee, list({ after: next }), (followed) => followed);
    assert.deepEqual(rest.ok && rest.value.items, [last, second, stopped]);
    for (const [after, which] of [
      [`${next}00`, "all"],
      ["", "all"],
      [next, "due"],
    ] as const)
      assert.deepEqual(
        dueAmong(w.readings, dee, list({ after, which }), () => null),
        {
          ok: false,
          code: "position_malformed",
        },
      );
  },

  // canon:7mrdfh — A follow may carry an end date, after which it ends by itself
  "a last day ends by the zone the team states now, and a policy over at once stands last in the list": async (
    state,
    env,
  ) => {
    const w = world(state, env);
    w.fill();
    const other = follow(2);
    w.here.zone = null;
    w.moves("made", registerOf(one, { until: at(START).slice(0, 10) }));
    w.clock.advance(HOUR);
    w.moves("made", registerOf(other));
    // Half past three in the night, by UTC.
    w.clock.advance(17 * HOUR);
    assert.deepEqual([running(w).next, running(w).runs, await listed(w, "dee")], [null, false, [other, one]]);
    // Where the zone turns out to lie further west, that day goes on for some hours more.
    w.here.zone = "America/Los_Angeles";
    assert.deepEqual([running(w).next, running(w).runs], [at(START), true]);
    assert.deepEqual(await listed(w, "dee", { which: "due" }), [one, other]);

    const over = { ...registerOf(policy(1)) } as { -readonly [K in keyof Followed]: Followed[K] };
    w.moves("made", over, registerOf(policy(2)));
    over.stands = "over";
    for (const limit of [1, 50])
      assert.deepEqual(await listed(w, "dee", { of: "policies", limit }), [policy(2), policy(1)]);
  },

  // canon:7fvqxm — Every policy the team holds whose text came from a public address is watched with no member's act
  "only what is read for the whole team counts as looking at an address for it": async (state, env) => {
    const w = world(state, env);
    w.fill();
    const row = registerOf(one);
    const document = await captured(w, `https://records.example.org/${one}`, "The register of the board.");
    const sources = [{ document, project: TIPS }];
    assert.equal(registerRestingSources(w.operating, "objective", () => ({ sources, next: null })).ok, true);
    const unwatched = async () =>
      (await w.done("ann", proposedWatches, { project: TIPS, after: null, limit: 10 })).items.length === 1;
    assert.equal(await unwatched(), true);
    w.moves("made", row);
    assert.equal(await unwatched(), false);
    // It goes on by itself once the pause ends, as a watch would.
    await w.done("ann", pauseFetching, { reason: null });
    assert.equal(await unwatched(), false);
    const others: readonly Partial<Followed>[] = [
      { project: TIPS },
      { seenBy: [TIPS] },
      { stands: "stopped" },
      { settings: settings({ access: "account" }) },
      { reads: { of: "register", address: "https://records.example.org/another", about: null } },
    ];
    for (const over of others) {
      w.moves(over.stands === "stopped" ? "stopped" : "changed", { ...row, ...over });
      assert.equal(await unwatched(), true, JSON.stringify(over));
    }
  },

  "what was never read is told so, with its turn alone": async (state, env) => {
    const w = world(state, env);
    w.fill();
    w.moves("made", registerOf(one));
    assert.deepEqual(toldOf(w.readings, await w.as("dee"), [one]), [
      {
        running: { runs: true, next: at(START), due: true, overdue: false },
        last: null,
        lastReached: null,
        foundChange: false,
        versions: 0,
        progress: null,
        failing: null,
      },
    ]);
  },

  "until its slot is filled nothing is followed, and what throws there counts alone as not held": async (
    state,
    env,
  ) => {
    const w = world(state, env);
    assert.deepEqual(runningOf(w.readings, [one]), [null]);
    assert.deepEqual(toldOf(w.readings, await w.as("ann"), [one]), [null]);
    w.fill();
    assert.deepEqual(registerFollowed(w.readings, w.source), { ok: false, code: "slot_filled" });
    const many = Array.from({ length: 201 }, (_, i) => registerOf(follow(i + 1)));
    w.moves("made", ...many);
    assert.equal((await listed(w, "ann")).length, 201);
    assert.equal(w.most(), 200);
    w.faulty.add(follow(2));
    assert.equal((await listed(w, "ann")).length, 200);
    // In a write it is no answer: nothing of the write stands.
    const before = running(w);
    w.clock.advance(1000);
    assert.throws(() => w.moves("set_going", registerOf(one), registerOf(follow(2))));
    assert.deepEqual(running(w), before);
  },
});
