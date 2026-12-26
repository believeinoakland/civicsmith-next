// What goes on by itself: watched imports under the pause, to a last day, by whoever stands behind them; and what
// members are told of it.
import assert from "node:assert/strict";
import { pauseFetching, resumeFetching } from "@civicsmith/slice-standing-acts";
import { casesObject } from "@civicsmith/workers-test/cases";
import {
  expungeRegisterWords,
  type ImportId,
  importReadings,
  importRegister,
  imports,
  interestSource,
  readImportAgain,
  registerInterestTurns,
  registerProjectFacts,
  registers,
  registersRebuild,
  setStandingEnd,
  setWatched,
  standingBehind,
  startRegisters,
  stopReading,
  takeOverStanding,
} from "../../contract.ts";
import {
  actor,
  brought,
  cellsOf,
  DAY,
  everyRow,
  FILE_AT,
  filed,
  HOUR,
  HUSH,
  importOf,
  listing,
  paged,
  plan,
  refusedCode,
  search,
  serve_,
  THREE,
  TIPS,
  value,
  WEEK,
  type World,
  world,
} from "./support.ts";

const times = (w: World): number => w.asked.filter((address) => address === FILE_AT).length;
const held = async (state: DurableObjectState, env: never, options = {}): Promise<World> => {
  const w = await world(state, env, options);
  w.here.listed.push(listing());
  serve_(w, filed(...THREE));
  return w;
};
const kinds = async (w: World, who: Parameters<World["items"]>[0]) =>
  (await w.items(who)).map((one) => `${one.kind.name}:${one.summary.code}`);

export const Cases = casesObject({
  // canon:v5vcb4 — Only an administrator pauses or resumes unattended fetching, and while paused every look says so
  // canon:mz962p — A follow that is not being read says so, with the reason, wherever follows are listed
  "a pause stops what is watched and not what a member asks for, and every list says so": async (state, env) => {
    const w = await held(state, env as never);
    const made = await brought(w, { project: TIPS });
    assert.ok(made.watched.watched && made.watched.turn.runs && made.watched.turn.next !== null);
    await w.done("ada", pauseFetching, { reason: "The city asked us to." } as never);
    const before = times(w);
    serve_(w, filed(...THREE.slice(1)), '"2"');
    await w.pass(2 * WEEK);
    assert.equal(times(w), before);
    const told = await w.done("ann", imports, { register: null, project: TIPS, watched: true, ...paged });
    assert.notEqual(told.paused, null);
    const [one] = told.items;
    assert.ok(one?.watched.watched && !one.watched.turn.runs && one.watched.turn.why.includes("fetching_paused"));
    await w.again(made.import);
    await w.settle();
    assert.equal((await importOf(w, made.import)).last.rows.gone, 1);
    await w.done("ada", resumeFetching, {} as never);
    serve_(w, filed(...THREE), '"3"');
    await w.pass(2 * WEEK);
    const { items } = await w.done("ann", importReadings, { import: made.import, ...paged });
    assert.equal(items[0]?.because, "watched");
  },

  // canon:7mrdfh — A follow may carry an end date, after which it ends by itself
  "a watched import is ended by a member or by its last day, and set going again by a member alone": async (
    state,
    env,
  ) => {
    const w = await held(state, env as never);
    const made = await brought(w, { project: TIPS });
    const standing = made.import;
    assert.equal(await w.refused("ann", setStandingEnd, { standing, until: "2026-01-01" }), "day_refused");
    assert.equal(await w.refused("ann", setStandingEnd, { standing: "RIMP-none", until: null }), "standing_unknown");
    assert.equal(await w.refused("cy", setStandingEnd, { standing, until: null }), "standing_unknown");
    const { until } = await w.done("bo", setStandingEnd, { standing, until: "2026-12-24" });
    assert.deepEqual([until?.day, until?.by], ["2026-12-24", "bo"]);
    await w.pass(WEEK + HOUR);
    assert.deepEqual((await importOf(w, standing)).watched, { watched: false, why: "ended" });
    assert.equal(await w.refused("ann", setStandingEnd, { standing, until: null }), "act_standing");
    // Beginning it again reads it, and does not watch it again.
    const again = await brought(w, { project: TIPS });
    assert.deepEqual([again.import, again.watched], [standing, { watched: false, why: "ended" }]);
    const set = await w.done("bo", setWatched, { import: standing, watched: true });
    assert.deepEqual([set.watched.watched, set.until, set.behind.member], [true, null, "bo"]);
    const off = await w.done("ann", setWatched, { import: standing, watched: false });
    assert.deepEqual(off.watched, { watched: false, why: "member_chose" });
    assert.deepEqual((await plan(w, { project: TIPS })).watched, { watched: false, why: "member_chose" });
    const team = await brought(w);
    assert.deepEqual(team.watched, { watched: false, why: "no_project" });
    assert.equal(await w.refused("ann", setWatched, { import: team.import, watched: true }), "unwatchable");
    assert.equal(await w.refused("ann", setWatched, { import: "RIMP-none", watched: true }), "import_unknown");
    w.here.idle.add("bo");
    assert.equal(await w.refused("bo", setWatched, { import: standing, watched: true }), "capability_missing");
    w.here.idle.delete("bo");
    assert.equal(await w.refused("ada", setWatched, { import: standing, watched: true }), "not_joined");
    assert.equal(await w.refused("run", setWatched, { import: standing, watched: true }), "assistant_fenced");
  },

  // canon:zk9t2b — When the member behind a watch or a sweep leaves the team, it pauses until another member takes it over
  "what a member who left stood behind waits, is put before the owners, and goes on as whoever takes it over": async (
    state,
    env,
  ) => {
    const w = await held(state, env as never);
    const made = await brought(w, { project: TIPS }, "bo");
    const behind = await standingBehind(w.registers)(actor("bo"));
    assert.deepEqual(behind, [{ ref: made.import, project: TIPS }]);
    assert.equal(await w.refused("ann", takeOverStanding, { standing: made.import }), "act_standing");
    w.here.left.add("bo");
    serve_(w, filed(...THREE.slice(1)), '"2"');
    const before = times(w);
    await w.pass(2 * WEEK);
    assert.equal(times(w), before);
    assert.deepEqual(await kinds(w, "ann"), ["register_standing_paused:import"]);
    assert.deepEqual(await kinds(w, "cy"), []);
    const taken = await w.done("ann", takeOverStanding, { standing: made.import });
    assert.equal(taken.behind.member, "ann");
    await w.pass(WEEK + HOUR);
    const { last } = await importOf(w, made.import);
    assert.deepEqual([last.as, last.rows.gone], ["ann", 1]);

    // So does a reading a member began and left.
    w.here.left.delete("bo");
    const { plan: id } = await plan(w, { project: TIPS, filter: { places: ["port"] } }, "bo");
    const { import: begun } = await w.done("bo", importRegister, { plan: id });
    w.here.left.add("bo");
    await w.settle();
    assert.equal((await importOf(w, begun.import)).last.doing, "waiting");
    await w.done("ann", takeOverStanding, { standing: begun.import });
    await w.settle();
    const now = await importOf(w, begun.import);
    assert.deepEqual([now.last.doing, now.last.as], ["done", "ann"]);
  },

  // canon:m3nvka — The member's browser identification is read from the member's own browser, never composed
  "a watched import whose member's browser was never read waits, and goes on as whoever takes it over": async (
    state,
    env,
  ) => {
    const w = await held(state, env as never);
    const made = await brought(w, { project: TIPS }, "bo");
    const [kept] = state.storage.sql
      .exec("SELECT name FROM sqlite_master WHERE type = 'table' AND name LIKE '%intake_fetch%browser'")
      .toArray();
    state.storage.sql.exec(`DELETE FROM "${String(kept?.name)}"`);
    assert.equal(await w.refused("ann", takeOverStanding, { standing: made.import }), "act_standing");
    await w.pass(WEEK + HOUR);
    const waiting = await importOf(w, made.import);
    assert.equal(waiting.last.doing, "reading");
    assert.deepEqual(waiting.watched.watched && !waiting.watched.turn.runs && waiting.watched.turn.why, [
      "browser_unread",
    ]);
    const taken = await w.done("ann", takeOverStanding, { standing: made.import });
    assert.equal(taken.behind.member, "ann");
    const { watched } = await importOf(w, made.import);
    assert.ok(watched.watched && watched.turn.runs);
    serve_(w, filed(...THREE.slice(1)), '"2"');
    await w.pass(HOUR);
    const { last } = await importOf(w, made.import);
    assert.deepEqual([last.as, last.doing], ["ann", "done"]);
    assert.equal((await search(w, {}, { standing: true })).items.length, 2);
  },

  // canon:13278s — A Status item is recorded, shown in place, or actionable, and only an actionable one reaches the queue
  "a reading or a count that ended is told to whoever began it, once, and what a watch found to its project": async (
    state,
    env,
  ) => {
    const w = await held(state, env as never);
    const made = await brought(w, { project: TIPS });
    await plan(w, { by: "count" });
    await w.settle();
    assert.deepEqual((await kinds(w, "ann")).sort(), ["register_import_ended:counted", "register_import_ended:ready"]);
    assert.deepEqual(await kinds(w, "bo"), []);
    serve_(w, "id,other\n1,2", '"2"');
    await w.again(made.import);
    await w.settle();
    const cut = (await w.items("ann")).find((one) => one.summary.code === "cut");
    assert.equal(cut?.detail.code, "headings_changed");
    serve_(w, filed(...THREE.slice(1)), '"3"');
    await w.pass(WEEK + HOUR);
    assert.deepEqual(await kinds(w, "bo"), ["follow_changed:rows_changed"]);
  },

  "an import begun twice is one, and is read once where a reading of it is under way": async (state, env) => {
    const w = await held(state, env as never);
    const one = await plan(w, { project: TIPS });
    const two = await plan(w, { project: TIPS });
    const first = await w.done("ann", importRegister, { plan: one.plan });
    const second = await w.done("ann", importRegister, { plan: two.plan });
    assert.deepEqual([second.stood, second.import.import], [true, first.import.import]);
    assert.equal(second.import.last.reading, first.import.last.reading);
    assert.equal(
      await w.refused("ann", readImportAgain, { import: first.import.import, from: { at: "source" } }),
      "reading_under_way",
    );
    const counting = await plan(w, { project: TIPS, by: "count" });
    assert.equal(await w.refused("ann", importRegister, { plan: counting.plan }), "plan_counting");
    assert.equal(await w.refused("bo", importRegister, { plan: one.plan }), "plan_unknown");
    w.here.listed[0] = listing({ keyed: ["id", "filer"] });
    assert.equal(await w.refused("ann", importRegister, { plan: one.plan }), "plan_stale");
    w.here.listed.length = 0;
    // A register the profiles list no longer is told of only while something of it is held or seen.
    assert.equal(await w.refused("ann", importRegister, { plan: one.plan }), "register_unknown");
    await w.settle();
    assert.equal(refusedCode(await w.planned({})), "no_longer_listed");
    assert.deepEqual((await importOf(w, first.import.import)).watched, { watched: false, why: "no_longer_listed" });
  },

  "company officers are listed and wait, and nothing is read of an import one can't see": async (state, env) => {
    const w = await held(state, env as never);
    w.here.listed[0] = listing({ kind: "company_officers" });
    assert.equal(refusedCode(await w.planned({})), "officers_wait");
    w.here.listed[0] = listing();
    const made = await brought(w, { project: HUSH }, "sam");
    const { import: id } = made;
    assert.equal(await w.refused("ann", readImportAgain, { import: id, from: { at: "source" } }), "import_unknown");
    assert.equal(await w.refused("ann", stopReading, { import: id }), "import_unknown");
    assert.equal(await w.refused("ann", importReadings, { import: id, ...paged }), "import_unknown");
    assert.equal(await w.refused("ann", takeOverStanding, { standing: id }), "standing_unknown");
    assert.equal(
      await w.refused("ann", imports, { register: null, project: HUSH, watched: false, ...paged }),
      "project_unknown",
    );
    assert.equal(
      await w.refused("ann", imports, { register: "none", project: null, watched: false, ...paged }),
      "register_unknown",
    );
    assert.equal(
      await w.refused("ann", imports, { register: null, project: null, watched: false, after: "x", limit: 1 }),
      "position_malformed",
    );
  },

  "a watched filter that asks a column no longer kept is cut, and asks its source nothing": async (state, env) => {
    const w = await held(state, env as never);
    const made = await brought(w, { project: TIPS, filter: { places: ["port"] } });
    const columns = listing().columns.filter(({ heading }) => heading !== "city");
    w.here.listed[0] = listing({ columns });
    const before = times(w);
    await w.pass(WEEK + HOUR);
    const { last } = await importOf(w, made.import);
    assert.deepEqual([last.cut, last.because, times(w)], [{ why: "register_changed" }, "watched", before]);
  },

  // canon:00hq97 — Lawful but confidential material found on examination may be redacted or expunged
  "an import is expunged with its filter and its history, and its rows stay": async (state, env) => {
    const w = await held(state, env as never);
    const rowsFor = [{ is: "filer", space: "person", address: "https://filings.example.gov/of/{value}" }] as const;
    w.here.listed[0] = listing({ rowsFor });
    serve_(w, filed(THREE[0] as never), '"77"', "https://filings.example.gov/of/7755");
    const numbered = { identifiers: [{ is: "filer", space: "person", value: "7755" } as const] };
    // A count whose source answers no more is logged with the address it asked, which says the number.
    const unread = await plan(w, { project: TIPS, filter: numbered, by: "count" });
    const page = w.pages.get("https://filings.example.gov/of/7755") ?? assert.fail("nothing is served there");
    w.pages.delete("https://filings.example.gov/of/7755");
    await w.pass(3 * HOUR);
    w.pages.set("https://filings.example.gov/of/7755", page);
    const one = await plan(w, { project: TIPS, filter: numbered, by: "count" });
    // What a plan counts is its maker's, and is in nothing that travels.
    const travels = () =>
      JSON.stringify(
        ["reading", "file"].map((name) => [...state.storage.sql.exec(`SELECT * FROM "${w.table(name)}"`)]),
      );
    assert.ok(!travels().includes("7755"));
    await w.settle();
    const { import: byNumber } = await w.done("ann", importRegister, { plan: one.plan });
    await w.settle();
    assert.ok(travels().includes("7755"));
    const two = await plan(w, { project: TIPS, filter: { organizations: ["harbor"] }, by: "count" });
    await w.settle();
    const { import: made } = await w.done("ann", importRegister, { plan: two.plan });
    await w.settle();
    const asked = {
      of: { import: made.import },
      ground: { ground: "confidential" },
      reason: "It names a source.",
    } as const;
    assert.equal(await w.refused("cy", expungeRegisterWords, asked), "nothing_to_expunge");
    assert.equal(await w.refused("ada", expungeRegisterWords, asked), "not_joined");
    w.here.hold = true;
    assert.equal(await w.refused("ann", expungeRegisterWords, asked), "hold_in_place");
    const done = await w.done("ann", expungeRegisterWords, { ...asked, ground: { ground: "unlawful_to_hold" } });
    assert.equal(done.underHold, true);
    const { items } = await w.done("ann", imports, { register: null, project: null, watched: false, ...paged });
    assert.deepEqual(
      [items.map((one) => one.import), cellsOf(await search(w), "first").sort()],
      [[byNumber.import], ["Jane", "Janet"]],
    );
    assert.ok(!everyRow(w).includes('"harbor"'));
    assert.deepEqual(
      [...state.storage.sql.exec(`SELECT * FROM "${w.table("counting")}" WHERE filter LIKE '%harbor%'`)],
      [],
    );
    // What was asked of the source stays in the log of looks, under the import and under a count whose plan is gone.
    const logged = () =>
      state.storage.sql
        .exec("SELECT name FROM sqlite_master WHERE type = 'table' AND name LIKE '%slice_looks%'")
        .toArray()
        .map(({ name }) => JSON.stringify(state.storage.sql.exec(`SELECT * FROM "${name}"`).toArray()))
        .join();
    await w.pass(WEEK + 2 * DAY);
    assert.deepEqual([...state.storage.sql.exec(`SELECT * FROM "${w.table("plan")}"`)], []);
    const before = logged();
    assert.ok(before.includes(unread.plan) && before.includes("7755"));
    await w.done("ann", expungeRegisterWords, {
      of: { import: byNumber.import },
      ground: { ground: "unlawful_to_hold" },
      reason: "It names a source.",
    });
    assert.ok(!travels().includes("7755"));
    assert.equal(logged(), before);
    assert.deepEqual([...state.storage.sql.exec(`SELECT * FROM "${w.table("counting_file")}"`)], []);
  },

  // canon:v0y95w — A team's copy is put back only into a new and empty Civicsmith, once, after the whole of it is checked there
  "a copy put back makes its indexes again, tells of nothing twice, and begins a reading's file anew": async (
    state,
    env,
  ) => {
    const w = await held(state, env as never);
    const made = await brought(w, { project: TIPS });
    const row = (await search(w)).items[1]?.row;
    serve_(w, filed(...THREE.slice(0, 2)), '"2"');
    await w.again(made.import);
    // Nothing made from files or kept for a while travels.
    for (const table of ["segment_index", "piece", "loose_file", "plan"])
      w.state.storage.sql.exec(`DELETE FROM "${w.table(table)}"`);
    const rebuild = registersRebuild(w.registers);
    assert.equal(rebuild.rebuild((await w.as("scheduler")) as never), null);
    assert.deepEqual((await search(w)).items, []);
    await w.wake();
    await w.pass(HOUR);
    const rows = await search(w);
    assert.deepEqual([cellsOf(rows, "first"), rows.items[1]?.row], [["Jane", "Edgar", "Janet"], row]);
    const { last } = await importOf(w, made.import);
    assert.deepEqual([last.doing, last.rows.held, last.rows.gone, last.rows.added], ["done", 2, 1, 0]);
  },

  // canon:8ghvb1 — Undetermined is a first-class answer
  "a copy put back in the middle of a file counts each of its rows once": async (state, env) => {
    const w = await held(state, env as never);
    const rows = Array.from({ length: 1_500 }, (_, i) => ({ id: i + 1, last: `Roe ${i}`, amount: "5" }));
    const text = `${filed(...rows)}\r\nfits,no,heading`;
    w.pages.set(FILE_AT, { type: "text/csv", body: text, etag: '"1"', breaks: 60_000 });
    const { plan: id } = await plan(w);
    const { import: begun } = await w.done("ann", importRegister, { plan: id });
    await w.fire();
    const midway = (await importOf(w, begun.import)).last;
    assert.ok(midway.doing === "reading" && midway.rowsRead > 0 && midway.rowsRead < 1_500, JSON.stringify(midway));
    for (const table of ["piece", "loose_file", "plan"]) state.storage.sql.exec(`DELETE FROM "${w.table(table)}"`);
    w.pages.set(FILE_AT, { type: "text/csv", body: text, etag: '"1"' });
    registersRebuild(w.registers).rebuild((await w.as("scheduler")) as never);
    await w.wake();
    await w.pass(HOUR);
    const { last } = await importOf(w, begun.import);
    assert.deepEqual([last.rowsRead, last.bytesRead], [1_501, text.length]);
    assert.deepEqual([last.rows.added, last.rows.undetermined], [1_500, 1]);
    const [listed] = (await w.done("ann", registers, { which: "all", ...paged })).items;
    assert.equal(listed?.rows.figure, 1_501);
  },

  // canon:c4p7nt — Overlapping executions are normal; an operation that can create something first takes a self-expiring claim
  "one reading is begun under a turn's instant, and is answered alike each time it is asked of again": async (
    state,
    env,
  ) => {
    const w = await held(state, env as never);
    const made = await brought(w, { project: TIPS });
    serve_(w, filed(...THREE.slice(1)), '"2"');
    const source = interestSource(w.registers);
    assert.deepEqual(source.standing(null, 10)[0]?.addresses, [FILE_AT]);
    const read = async () => source.read(await w.as("scheduler"), made.import, "2026-11-02T09:00:00Z" as never);
    let came = await read();
    for (let more = 0; came.came === "going_on" && more < 20; more += 1) came = await read();
    assert.deepEqual(came.came === "read" && [came.rows.added, came.rows.gone], [0, 1]);
    assert.deepEqual(await read(), came);
    const { items } = await w.done("ann", importReadings, { import: made.import, ...paged });
    assert.deepEqual(
      items.map(({ because }) => because),
      ["watched", "member_asked"],
    );
  },

  // canon:3gq50j — Public registers brought in whole or in part, mechanically, unassisted first
  "a turn that meets a member's own reading tells the project what that found, but nothing of an import's first":
    async (state, env) => {
      // Nothing else gives a turn here.
      const w = await held(state, env as never, { bare: true });
      const source = interestSource(w.registers);
      const read = async (id: ImportId, counted: string) => {
        const ask = async () => source.read(await w.as("scheduler"), id, counted as never);
        let came = await ask();
        for (let more = 0; came.came === "going_on" && more < 20; more += 1) {
          await w.settle();
          came = await ask();
        }
        return came;
      };
      serve_(w, filed(...THREE));
      const { plan: id } = await plan(w, { project: TIPS });
      const { import: made } = await w.done("ann", importRegister, { plan: id });
      assert.deepEqual(await read(made.import, "2026-11-02T09:00:00Z"), { came: "unchanged" });
      serve_(w, filed(...THREE.slice(1)), '"2"');
      await w.again(made.import);
      const came = await read(made.import, "2026-11-09T09:00:00Z");
      assert.deepEqual(came.came === "read" && [came.rows.added, came.rows.gone], [0, 1]);
      const { items } = await w.done("ann", importReadings, { import: made.import, ...paged });
      assert.deepEqual(
        items.map(({ because }) => because),
        ["member_asked", "member_asked"],
      );
    },

  "each slot is filled once, the package is started once, and until a turn is given nothing is watched": async (
    state,
    env,
  ) => {
    const w = await held(state, env as never, { bare: true });
    const made = await brought(w, { project: TIPS });
    assert.deepEqual(made.watched, { watched: true, turn: { next: null, runs: false, why: ["ended"] } });
    const turns = () => ({ next: null, runs: true }) as const;
    value(registerInterestTurns(w.registers, turns));
    value(registerProjectFacts(w.registers, () => null));
    assert.equal(refusedCode(registerInterestTurns(w.registers, turns)), "slot_filled");
    assert.equal(refusedCode(registerProjectFacts(w.registers, () => null)), "slot_filled");
    assert.equal(refusedCode(startRegisters(w.start)), "registration_refused");
    const source = interestSource(w.registers);
    assert.deepEqual(
      source.standing(null, 10).map(({ interest, project }) => [interest, project]),
      [[made.import, TIPS]],
    );
    assert.equal(source.covers(made.import, FILE_AT as never, "asked", "capture"), false);
  },
});
