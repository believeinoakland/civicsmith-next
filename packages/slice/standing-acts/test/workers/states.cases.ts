// Where an act stands: every move tried from every state, by each hold and each op; what each write refuses; and what
// became of a turn, noted only of the standing it was of.
import assert from "node:assert/strict";
import { readBundle } from "@civicsmith/kernel-record";
import { casesObject } from "@civicsmith/workers-test/cases";
import {
  type ActKind,
  actHistory,
  actRunning,
  actSeen,
  dueActs,
  haltAct,
  noteOn,
  noteTurn,
  reviseAct,
  reviseActUnseen,
  type StandingAct,
  setGoing,
  stopAct,
  takeOverAct,
} from "../../contract.ts";
import {
  at,
  code,
  DAY,
  DUES,
  every,
  FIELDS,
  HOUR,
  HUSH,
  id,
  MINUTE,
  own,
  SITE,
  START,
  TIPS,
  value,
  WEEK,
  type World,
  world,
} from "./support.ts";

const did = async (w: World, act: string) =>
  (await w.done("ann", actHistory, { act, after: null, limit: 50 })).items.map((one) => one.did);
const seen = async (w: World, act: string): Promise<StandingAct> =>
  actSeen(w.acts, await w.as("ann"), act) ?? assert.fail("the act is not seen");

/** Every move there is, each answering the code it was refused with. An act is taken over while its member is away. */
const MOVES: Readonly<Record<string, (w: World, act: StandingAct) => Promise<string>>> = {
  setGoing: async (w, { kind, act }) => code(await w.go("ann", kind, act)),
  stopAct: (w, { act }) => w.refused("bo", stopAct, { act, reason: null }),
  haltAct: async (w, { kind, act }) =>
    code(await w.through("bo", (tx, ctx) => haltAct(w.holds[kind], tx, ctx, act, "gone" as never))),
  haltActUnseen: async (w, { kind, act }) =>
    code(await w.through("bo", (tx) => haltAct(w.holds[kind], tx, null, act, "gone" as never))),
  reviseAct: async (w, { kind, act }) => {
    const change = { fields: FIELDS[kind], version: null, from: null, behind: "caller" } as const;
    return code(await w.through("ann", (tx, ctx) => reviseAct(w.holds[kind], tx, ctx, act, change)));
  },
  reviseActUnseen: async (w, { kind, act }) => {
    const change = { fields: FIELDS[kind], from: null };
    return code(await w.through("ann", (tx, ctx) => reviseActUnseen(w.holds[kind], tx, ctx, act, change)));
  },
  takeOverAct: async (w, { act }) => {
    const isAnns = actSeen(w.acts, await w.as("ann"), act)?.behind.member === "ann";
    w.here.left.add(isAnns ? "ann" : "bo");
    const answer = await w.refused(isAnns ? "bo" : "ann", takeOverAct, { act });
    w.here.left.clear();
    return answer;
  },
};

/** What each comes to: the state after it, and what it wrote in the act's history; or the code that refused it. */
type Comes = Readonly<Record<keyof typeof MOVES, string>>;
const STANDING: Comes = {
  setGoing: "act_standing",
  stopAct: "stopped: stopped",
  haltAct: "stopped: stopped",
  haltActUnseen: "stopped: stopped",
  reviseAct: "standing: changed",
  reviseActUnseen: "standing: changed",
  takeOverAct: "standing: taken_over",
};
const HALTED: Comes = {
  setGoing: "standing: set_going",
  stopAct: "act_standing",
  haltAct: "act_standing",
  haltActUnseen: "act_standing",
  reviseAct: "stopped: changed",
  reviseActUnseen: "stopped: changed",
  takeOverAct: "act_standing",
};
const TABLE: readonly (readonly [readonly ActKind[], string, Comes])[] = [
  [["watch", "request"], "standing", STANDING],
  [["watch", "request"], "stopped", HALTED],
  [
    ["watch", "request"],
    "ended",
    { ...STANDING, setGoing: "standing: set_going", takeOverAct: "standing: taken_over" },
  ],
  [
    ["sweep"],
    "unratified",
    {
      ...HALTED,
      setGoing: "in_force: ratified",
      reviseAct: "unratified: changed",
      reviseActUnseen: "unratified: changed",
      takeOverAct: "unratified: taken_over",
    },
  ],
  [
    ["sweep"],
    "in_force",
    {
      setGoing: "act_standing",
      stopAct: "out_of_force: stopped",
      haltAct: "out_of_force: stopped",
      haltActUnseen: "out_of_force: stopped",
      reviseAct: "in_force: ratified changed",
      reviseActUnseen: "in_force: ratified changed",
      takeOverAct: "in_force: taken_over",
    },
  ],
  [
    ["sweep"],
    "out_of_force",
    {
      ...HALTED,
      setGoing: "in_force: ratified",
      reviseAct: "out_of_force: changed",
      reviseActUnseen: "out_of_force: changed",
    },
  ],
];

/** An act of bo's, brought to a state. */
async function broughtTo(w: World, kind: ActKind, state: string): Promise<StandingAct> {
  const ends = state === "ended" ? at(w.clock.now()) : null;
  const act = await w.make("bo", kind, { project: TIPS, pace: every(24, ends) });
  if (state === "in_force" || state === "out_of_force") value(await w.go("ann", kind, act.act));
  if (state === "stopped" || state === "out_of_force")
    assert.equal(await w.refused("bo", stopAct, { act: act.act, reason: null }), "accepted");
  return act;
}

export const Cases = casesObject({
  // canon:s58bp3 — A member who may write its record adds or changes an unratified sweep, and only a project owner ratifies one
  // canon:0fbxqg — Anyone, the instance included, may take a sweep out of force, and stopping breadth is never refused
  // canon:97q32s — A member authors every transition that binds
  "every move from every state comes to what the table of states says, and to nothing else": async (state, env) => {
    const w = await world(state, env);
    for (const [kinds, from, comes] of TABLE)
      for (const kind of kinds) {
        const came: Record<string, string> = {};
        for (const [name, move] of Object.entries(MOVES)) {
          const act = await broughtTo(w, kind, from);
          const before = await did(w, act.act);
          const stood = actSeen(w.acts, await w.as("ann"), act.act)?.state;
          const answer = await move(w, act);
          const after = await did(w, act.act);
          const wrote = after.slice(0, after.length - before.length).join(" ");
          assert.equal(answer === "accepted", wrote !== "", `${name} of a ${kind} ${from}: ${answer}, ${wrote}`);
          const now = actSeen(w.acts, await w.as("ann"), act.act);
          came[name] = answer === "accepted" ? `${now?.state}: ${wrote}` : answer;
          // The record says it as the row does, but for a stop that waits for the next run.
          const held = readBundle(w.aboveRecord, await w.as("ann"), act.act);
          assert.equal(
            held.ok && String(held.value.state),
            name === "haltActUnseen" && wrote !== "" ? stood : now?.state,
          );
        }
        assert.deepEqual(came, comes, `a ${kind} ${from}`);
      }
    // Every stop is told to the kind, and nothing of another kind is reached by its hold.
    const [act, move] = w.moves.findLast(([, move]) => move === "stopped") ?? [];
    assert.ok(act !== undefined && move === "stopped");
    const watch = await w.make("bo", "watch", { project: TIPS });
    const wrong = await w.through("bo", (tx, ctx) => haltAct(w.holds.request, tx, ctx, watch.act, "gone" as never));
    assert.equal(code(wrong), "act_unknown");
  },
  // canon:3ztv17 — The system creates a capture record only from named standing intent, and only as held
  // canon:crkvxx — A session never plants a standing request: the assistant proposes one and a member writes it
  // canon:9vkpjy — Every act on a project checks the actor's own position
  "a hold makes and changes nothing that the member could not, and a refusal writes nothing": async (state, env) => {
    const w = await world(state, env);
    const refused = async (...given: Parameters<World["made"]>) => code(await w.made(...given));
    for (const who of ["run", "away", "scheduler"] as const) assert.equal(await refused(who, "watch"), "not_a_session");
    w.here.idle.add("bo");
    assert.equal(await refused("bo", "watch"), "capability_missing");
    w.here.idle.clear();
    assert.equal(await refused("bo", "request", { fields: { title: " " } }), "fields_refused");
    assert.equal(await refused("bo", "request", { project: HUSH }), "project_unknown");
    assert.equal(await refused("ada", "request", { project: TIPS }), "not_joined");
    await assert.rejects(w.made("bo", "sweep", { project: null }));
    assert.deepEqual(w.state.storage.sql.exec(`SELECT act FROM ${own("act")}`).toArray(), []);

    const { act, version } = await w.make("bo", "request", { project: TIPS });
    const change = { fields: FIELDS.request, version, from: null, behind: "caller" } as const;
    const revised = async (who: "ann" | "bo" | "cy" | "ada", given: Partial<Parameters<typeof reviseAct>[4]> = {}) =>
      code(await w.through(who, (tx, ctx) => reviseAct(w.holds.request, tx, ctx, act, { ...change, ...given })));
    assert.equal(await revised("cy"), "act_unknown");
    assert.equal(await revised("ada"), "not_joined");
    assert.equal(await revised("ann", { fields: { title: "Two\nlines" } }), "fields_refused");
    assert.equal(await revised("ann", { version: "another" }), "act_moved_on");
    const elsewhere = { ...FIELDS.request, addresses: [`${SITE}/other.txt`] };
    await assert.rejects(revised("ann", { fields: elsewhere, behind: "as_it_was" }));
    assert.deepEqual(await did(w, act), ["made"]);
    assert.equal(await revised("ann", { behind: "as_it_was" }), "accepted");
    const still = await seen(w, act);
    assert.equal(still.behind.member, "bo");
    // canon:m3nvka — The member's browser identification is read from the member's own browser, never composed
    // Another's change leaves their browser unread; it is read at their own.
    w.did((tx) => noteTurn(w.holds.request, tx, still, { turn: "unsent" }));
    assert.equal(await revised("ann", { version: null, behind: "as_it_was" }), "accepted");
    assert.equal(actRunning(w.acts, still).runs, false);
    assert.equal(await revised("bo", { version: null, behind: "as_it_was" }), "accepted");
    assert.equal(actRunning(w.acts, still).runs, true);

    // A sweep in force is an owner's to change, and setting one going is theirs alone.
    const sweep = await w.make("bo", "sweep");
    assert.equal(code(await w.go("bo", "sweep", sweep.act)), "not_an_owner");
    w.here.idle.add("ann");
    const going = { fields: null, version: sweep.version, from: null };
    const set = await w.through("ann", (tx, ctx) => setGoing(w.holds.sweep, tx, ctx, sweep.act, going));
    assert.equal(value(set).set?.by, "ann", "it asks for no capability besides");
    w.here.idle.clear();
    const fields = { ...FIELDS.sweep, title: "Agendas" };
    // Its pages are no addresses that one by one must be open, and yet are what it fetches.
    const pages = { ...FIELDS.sweep, pages: [`${SITE}/other`] };
    const asItWas = { fields: pages, version: null, from: null, behind: "as_it_was" } as const;
    await assert.rejects(w.through("ann", (tx, ctx) => reviseAct(w.holds.sweep, tx, ctx, sweep.act, asItWas)));
    const theirs = await w.through("bo", (tx, ctx) =>
      reviseAct(w.holds.sweep, tx, ctx, sweep.act, { ...change, version: null, fields }),
    );
    assert.equal(code(theirs), "not_an_owner");
    await assert.rejects(async () =>
      w.did((tx) => noteOn(w.holds.sweep, tx, null as never, id("SWEEP-1") as never, { did: "end_set", day: null })),
    );
  },
  // canon:b386fv — One accepting act covers every kind of proposal, and the record keeps how it was taken up
  // canon:0xnnfv — Machine work is labeled as machine work wherever it is shown
  "how an act was taken up is told with it while it says what it said, and no longer once a member says it anew":
    async (state, env) => {
      const w = await world(state, env);
      const from = {
        from: { proposal: "proposal-1" as never, uptake: "as_proposed", machine: true },
        machine: ["title"],
      } as const;
      const { act } = await w.make("ann", "request", { from });
      const stop = () => w.done("ann", stopAct, { act, reason: null });
      await stop();
      assert.deepEqual(value(await w.go("ann", "request", act)).from, from.from);
      await stop();
      const going = { fields: FIELDS.request, version: null, from: null };
      const anew = value(await w.through("ann", (tx, ctx) => setGoing(w.holds.request, tx, ctx, act, going)));
      assert.deepEqual([anew.from, anew.standing], [null, 3]);
      const { items } = await w.done("ann", actHistory, { act, after: null, limit: 1 });
      assert.ok(items[0]?.did === "set_going" && items[0].from === null && items[0].version === anew.version);
    },
  // canon:5x3e2t — Check a source now
  "what became of a turn is noted of the standing it was of, and of the member it was sent as, alone": async (
    state,
    env,
  ) => {
    const w = await world(state, env);
    const act = await w.make("bo", "watch", { project: TIPS, pace: every(24 * 7) });
    const { watch } = w.holds;
    const running = async () => actRunning(w.acts, await seen(w, act.act));
    const why = async () => {
      const now = await running();
      return now.runs ? [] : [...now.why];
    };
    // Its browser is said to be unread only while the same member stands behind it since the same instant.
    w.clock.advance(MINUTE);
    w.here.left.add("bo");
    await w.done("ann", takeOverAct, { act: act.act });
    w.here.left.clear();
    w.did((tx) => noteTurn(watch, tx, act, { turn: "unsent" }));
    assert.deepEqual(await why(), []);
    const taken = await seen(w, act.act);
    w.did((tx) => noteTurn(watch, tx, taken, { turn: "unsent" }));
    assert.deepEqual(await why(), ["browser_unread"]);
    // Another's look leaves that as it was; one as the member behind it had their browser read.
    w.did((tx) => noteTurn(watch, tx, taken, { turn: "taken", next: null, by: "bo" as never }));
    assert.deepEqual(await why(), ["browser_unread"]);
    w.did((tx) => noteTurn(watch, tx, taken, { turn: "taken", next: null, by: "ann" as never }));
    assert.deepEqual(await why(), []);
    assert.equal((await running()).next, at(w.clock.now() + WEEK));

    // Stopped and set going again meanwhile, the first turn of the new standing stays due at once.
    await w.done("ann", stopAct, { act: act.act, reason: null });
    value(await w.go("ann", "watch", act.act));
    const later = at(w.clock.now() + WEEK);
    for (const turn of [
      { turn: "taken", next: null, by: "ann" as never },
      { turn: "put_off", next: later },
      { turn: "unsent" },
    ] as const)
      w.did((tx) => noteTurn(watch, tx, taken, turn));
    assert.deepEqual(await running(), { next: at(w.clock.now()), due: true, overdue: false, runs: true });
    const now = await seen(w, act.act);
    assert.deepEqual([now.standing, now.turned], [2, null]);
    w.did((tx) => noteTurn(watch, tx, now, { turn: "put_off", next: later }));
    assert.equal((await running()).next, later);
    // Our own pacing may have ended by the time it is noted.
    const ended = at(w.clock.now() - 1);
    w.did((tx) => noteTurn(watch, tx, now, { turn: "taken", next: ended, by: "ann" as never }));
    assert.deepEqual(await running(), { next: ended, due: true, overdue: false, runs: true });
  },
  // canon:pnt2q9 — Work beyond a consumer's batch is ordered by what it serves
  // canon:n8zqgv — Work that has waited longer than one whole cadence of its own goes first
  "of all that is due, however much, what is overdue goes first, then what serves a gap, then an aspiration": async (
    state,
    env,
  ) => {
    const w = await world(state, env);
    w.here.batch = 0;
    const { sql } = w.state.storage;
    const name = (n: number) => `NREQ-2026-${String(n).padStart(16, "a")}`;
    const [kept, act] = ["corpus__slice_above__kept", own("act")];
    const COUNT = 250;
    for (let n = 0; n < COUNT; n += 1) {
      sql.exec(
        `INSERT INTO ${act} (act, kind, state, version, fields, behind, behind_at, set_by, set_at, standing, set_ms, due, every_ms) VALUES (?, 'request', 'standing', 'v', ?, 'ann', ?, 'ann', ?, 1, ?, ?, ?)`,
        ...[name(n), JSON.stringify(FIELDS.request), at(START), at(START), START, START - HOUR + n, DAY],
      );
      sql.exec(`INSERT INTO ${kept} (act, pace, waits) VALUES (?, ?, 0)`, name(n), JSON.stringify(every(24)));
    }
    w.here.serves.set(name(COUNT - 1), "aspiration").set(name(COUNT - 2), "objective_gap");
    sql.exec(`UPDATE ${act} SET every_ms = 1000 WHERE act = ?`, name(COUNT - 3));
    const { due, next } = dueActs(w.holds.request, 5);
    assert.deepEqual(
      due.map((one) => String(one.act)),
      [COUNT - 3, COUNT - 2, COUNT - 1, 0, 1].map(name),
    );
    assert.deepEqual([next, dueActs(w.holds.request, 0).due], [at(w.clock.now()), []]);
    assert.deepEqual(dueActs(w.holds.watch, 5), { due: [], next: null });
  },
  // canon:d43k4p — A sweep does not run while unratified, paused, its project closed, or held
  // canon:4r17eb — A sweep at or over its backlog ceiling is held, and an unreadable backlog counts as over it
  "what keeps an act from running, by its project, its kind and its pace, is each said by its word": async (
    state,
    env,
  ) => {
    const w = await world(state, env);
    w.here.batch = 0;
    const sweep = await w.inForce();
    const why = async (act: StandingAct) => {
      const now = actRunning(w.acts, await seen(w, act.act));
      return now.runs ? [] : [...now.why];
    };
    assert.deepEqual(await why(sweep), []);
    for (const [standing, said] of [
      ["closed", "project_closed"],
      ["deactivated", "project_deactivated"],
      [null, "project_unread"],
    ] as const) {
      w.here.standing.set(TIPS, standing);
      assert.deepEqual(await why(sweep), [said]);
      assert.deepEqual(dueActs(w.holds.sweep, 5), { due: [], next: null });
    }
    w.here.standing.clear();
    await w.keeps(sweep, { holds: "backlog_full" });
    assert.deepEqual(await why(sweep), ["backlog_full"]);
    const { act: draft } = await w.make("ann", "sweep");
    assert.deepEqual(await why({ ...sweep, act: draft }), ["not_in_force"]);

    // A request waits with no project, unless its kind says so.
    const request = await w.make("ann", "request", { project: DUES });
    w.here.standing.set(DUES, "closed");
    assert.deepEqual(await why(request), []);
    await w.keeps(request, { waits: 1 });
    assert.deepEqual(await why(request), ["project_closed"]);
    w.here.standing.clear();
    for (const [pace, said] of [
      [{ turns: "never", why: "done", ends: null }, "done"],
      [{ turns: "never", why: "unwatchable", ends: null }, "unwatchable"],
      [{ turns: "untold", ends: null }, "meetings_unread"],
      [every(24, at(w.clock.now())), "ended"],
    ] as const) {
      await w.keeps(request, { pace: JSON.stringify(pace) });
      assert.deepEqual(await why(request), [said]);
      assert.deepEqual(actRunning(w.acts, await seen(w, request.act)).next, null);
    }
    await w.keeps(request, { pace: JSON.stringify({ turns: "at", next: at(START + WEEK), hours: 48, ends: null }) });
    const first = await seen(w, request.act);
    assert.equal(actRunning(w.acts, first).due, true, "the first turn is due at once");
    w.did((tx) => noteTurn(w.holds.request, tx, first, { turn: "taken", next: null, by: "ann" as never }));
    assert.equal(actRunning(w.acts, first).next, at(START + WEEK));
  },
  // canon:0k5j2t — Only a member asks that a document be monitored, or no longer monitored
  "an act of a kind that no package supplies is held by nobody": async (state, env) => {
    const w = await world(state, env);
    const { act } = await w.make("ann", "watch");
    w.state.storage.sql.exec(`UPDATE ${own("act")} SET kind = 'another'`);
    for (const [op, args] of [
      [stopAct, { act, reason: null }],
      [actHistory, { act, after: null, limit: 1 }],
    ] as const)
      assert.equal(await w.refused("ann", op as never, args as never), "act_unknown");
    assert.equal(actSeen(w.acts, await w.as("ann"), act), null);
    await w.pass(DAY);
    assert.deepEqual(w.turns, []);
  },
});
