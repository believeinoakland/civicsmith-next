// Sources that a project's objective or finding rests on, proposed to its owners; and the watches that stand for a
// watched investigation.
import assert from "node:assert/strict";
import { actHistory, registerProjectStanding, registerWorkOrder, stopAct } from "@civicsmith/slice-standing-acts";
import { casesObject } from "@civicsmith/workers-test/cases";
import {
  declineWatch,
  proposedWatches,
  readWatch,
  registerAlsoWatched,
  registerRestingSources,
  standAsked,
  type Watch,
  watchDocument,
  watchInvestigation,
} from "../../contract.ts";
import { askWatch, holding, list, looks, plant, watchOf } from "./acts.ts";
import { type CallerName, DAY, DUES, from, HUSH, id, MINUTE, SITE, TIPS, WEEK, type World, world } from "./support.ts";

const TEXT = "The council met on 4 May.\n";
const asked = { page: "as_served", archiveSave: "declined", until: null } as const;
const proposed = async (w: World, who: CallerName, project: string | null = null) =>
  await w.done(who, proposedWatches, { project, after: null, limit: 50 });
const source = (w: World, name: string) => w.fetched("ann", `${SITE}/${name}.txt`, `${TEXT}${name}\n`);
const unwatched = async (w: World, who: CallerName) =>
  (await w.items(who)).filter(({ kind }) => String(kind.name) === "source_unwatched");

export const Cases = casesObject({
  // canon:n7m2m0 — An unmonitored source that a live objective or published finding rests on is proposed for monitoring to its owners
  // canon:prrfbf — Watch the sources a finding rests on
  "a source something rests on is proposed to its project's owners until it is watched or they decline it": async (
    state,
    env,
  ) => {
    const w = await world(state, env);
    const [a, b, c] = [await source(w, "a"), await source(w, "b"), await source(w, "c")];
    const given = await w.read("A letter with no address.\n");
    w.here.objectives = [
      { document: a, project: TIPS },
      { document: b, project: TIPS },
      { document: given, project: TIPS },
    ];
    w.here.findings = [
      { document: a, project: TIPS },
      { document: c, project: HUSH },
    ];
    const both = await proposed(w, "ann");
    assert.deepEqual(both.unread, []);
    assert.deepEqual(
      both.items.map((one) => [one.document, one.project, [...one.rests]]).sort(),
      [
        [a, TIPS, ["objective", "finding"]],
        [b, TIPS, ["objective"]],
      ].sort(),
    );
    assert.deepEqual((await proposed(w, "cy")).items, []);
    assert.deepEqual(
      (await proposed(w, "sam")).items.map(({ document }) => document),
      [c],
    );
    assert.deepEqual(
      (await unwatched(w, "ann")).map((one) => [one.subject.id, one.summary.code, one.addressed]).sort(),
      [
        [a, "rests_finding", [{ to: "owners", project: TIPS }]],
        [b, "rests_objective", [{ to: "owners", project: TIPS }]],
      ].sort(),
    );
    const first = await w.done("ann", proposedWatches, { project: TIPS, after: null, limit: 1 });
    const rest = await w.done("ann", proposedWatches, { project: TIPS, after: first.next, limit: 5 });
    assert.deepEqual([...first.items, ...rest.items], both.items);
    assert.equal(await w.refused("ann", proposedWatches, { project: HUSH, after: null, limit: 5 }), "project_unknown");
    assert.equal(
      await w.refused("ann", proposedWatches, { project: null, after: "?", limit: 5 }),
      "position_malformed",
    );

    // Another project's watch of the address neither counts nor is told of.
    await watchOf(w, "sam", a, HUSH);
    assert.equal((await proposed(w, "ann")).items.length, 2);
    const { watch } = await askWatch(w, "ann", { document: a, project: TIPS, ...asked });
    assert.equal(watch.basis, "proposed");
    const decline = { document: b, project: TIPS, reason: "Whistlejack says it never changes." };
    assert.equal(await w.refused("bo", declineWatch, decline), "not_an_owner");
    assert.equal(await w.refused("ann", declineWatch, { ...decline, reason: " " }), "reason_malformed");
    assert.equal(await w.refused("ann", declineWatch, { ...decline, project: HUSH }), "project_unknown");
    assert.equal(await w.refused("ann", declineWatch, { ...decline, document: "INFO-1" }), "document_unknown");
    await w.done("ann", declineWatch, decline);
    assert.deepEqual((await proposed(w, "ann")).items, []);
    assert.deepEqual(await unwatched(w, "ann"), []);
    // It stands apart, for whoever sees the project, and may still be watched, both acts told.
    // canon:b386fv — One accepting act covers every kind of proposal, and the record keeps how it was taken up
    const apart = async (who: CallerName, project: string | null = null) =>
      (await w.done(who, proposedWatches, { project, aside: true, after: null, limit: 50 })).items.map((one) => [
        one.document,
        [...one.rests],
        one.declined?.by,
        one.declined?.reason,
        one.taken?.by,
      ]);
    const kept = [b, ["objective"], "ann", decline.reason];
    assert.deepEqual([await apart("ann", TIPS), await apart("cy")], [[[...kept, undefined]], []]);
    const again = await askWatch(w, "bo", { document: b, project: TIPS, ...asked });
    assert.deepEqual(await apart("ann"), [[...kept, "bo"]]);
    await w.done("bo", stopAct, { act: String(again.watch.watch), reason: null });
    assert.deepEqual(await apart("ann"), [[...kept, undefined]], "stopped, it is as declined as before");
    await w.expunge(b);
    assert.deepEqual(await apart("ann"), []);
    assert.deepEqual(holding(w, decline.reason), []);
    w.here.also.add(c);
    assert.deepEqual((await proposed(w, "sam")).items, []);
  },
  "what cannot be read is said to be unread, and an unfilled slot is": async (state, env) => {
    const w = await world(state, env, { bare: true });
    assert.deepEqual((await proposed(w, "ann")).unread, ["objective", "finding"]);
    const none = () => ({ sources: [], next: null });
    assert.deepEqual(registerRestingSources(w.operating, "objective", none), { ok: true, value: true });
    assert.deepEqual(registerRestingSources(w.operating, "objective", none), { ok: false, code: "slot_filled" });
    registerRestingSources(w.operating, "finding", () => {
      throw new Error("it cannot be read");
    });
    assert.deepEqual((await proposed(w, "ann")).unread, ["finding"]);
    for (const register of [
      () => registerAlsoWatched(w.operating, () => false),
      () => registerProjectStanding(w.acts, () => "open"),
      () => registerWorkOrder(w.acts, () => null),
    ]) {
      assert.deepEqual(register(), { ok: true, value: true });
      assert.deepEqual(register(), { ok: false, code: "slot_filled" });
    }
  },
  // canon:8gg67j — A watched investigation's sources are monitored, and it is told once for each look that finds something new
  // canon:0k5j2t — Only a member asks that a document be monitored, or no longer monitored
  "an investigation's sources are watched for as long as it names them, and what members did to a watch stands": async (
    state,
    env,
  ) => {
    const w = await world(state, env);
    const [a, b, c] = [await source(w, "a"), await source(w, "b"), await source(w, "c")];
    const given = await w.read("A letter with no address.\n");
    const own = await watchOf(w, "bo", a, TIPS);
    const ctx = await w.as("ann");
    const fit = (documents: readonly string[]) => {
      const done = watchInvestigation(w.operating, null, ctx, TIPS, documents.map(id));
      return done.ok ? done.value : assert.fail(done.code);
    };
    const first = fit([a, b, c, given]);
    assert.deepEqual(first[0], { document: a, watch: own.watch });
    assert.deepEqual(first[3], { document: given, why: "no_public_address" });
    assert.deepEqual(fit([a, b, c, given]), first, "asked again, it answers the same");
    const all = async (): Promise<ReadonlyMap<string, Watch>> =>
      new Map((await list(w, "ann", { project: TIPS })).items.map((one) => [String(one.against), one]));
    const made = await all();
    assert.deepEqual(
      [a, b, c].map((one) => made.get(one)?.basis),
      ["asked", "investigation", "investigation"],
    );
    assert.deepEqual([made.get(b)?.behind.member, made.get(b)?.archiveSave], ["ann", "team_setting"]);

    // It waits while its project is closed; a watch a member asked for does not.
    w.here.standing.set(TIPS, "closed");
    await w.settle();
    assert.equal((await looks(w, "ann", String(own.watch))).length, 1);
    const [closed] = [(await all()).get(b)];
    assert.ok(closed !== undefined && !closed.running.runs && closed.running.why.includes("project_closed"));
    w.here.standing.set(TIPS, "open");

    // One a member stopped stays stopped; one a member asked for since is theirs.
    const stopped = String(made.get(b)?.watch);
    await w.done("bo", stopAct, { act: stopped, reason: null });
    assert.deepEqual(fit([a, b, c])[1], { document: b, why: "stopped_by_member" });
    const { stood, watch } = await askWatch(w, "bo", { document: c, project: TIPS, ...asked });
    assert.deepEqual([stood, watch.basis, watch.behind.member], [true, "asked", "ann"]);
    const more = await source(w, "d");
    const [added] = fit([more]);
    assert.ok(added !== undefined && "watch" in added);
    fit([]);
    const left = await all();
    assert.equal(left.get(a)?.running.runs, true);
    assert.equal(left.get(c)?.running.runs, true);
    assert.equal(left.get(more)?.running.runs, false);
    const [entry] = (await w.done("ann", actHistory, { act: String(added.watch), after: null, limit: 1 })).items;
    assert.ok(entry?.did === "stopped" && entry.by === null && String(entry.code) === "no_longer_named");
    assert.deepEqual(fit([more]), [added], "named again, it stands again");

    for (const [who, project, code] of [
      ["scheduler", TIPS, "not_a_session"],
      ["away", TIPS, "not_a_session"],
      ["ann", HUSH, "project_unknown"],
      ["ada", TIPS, "not_joined"],
    ] as const)
      assert.deepEqual(watchInvestigation(w.operating, null, await w.as(who), project, []), { ok: false, code });
    const limited = await w.read("A page from the tip.\n", from(`${SITE}/tip.txt`));
    await w.limit("ann", limited, [DUES]);
    assert.deepEqual(fit([limited, "INFO-2026-aaaaaaaaaaaaaaaa"]), [
      { document: limited, why: "document_limited" },
      { document: "INFO-2026-aaaaaaaaaaaaaaaa", why: "document_unknown" },
    ]);
    const joined = w.transact((tx) => watchInvestigation(w.operating, tx, ctx, TIPS, [more]));
    assert.deepEqual(joined, { ok: true, value: [added] });
  },
  // canon:8gg67j — A watched investigation's sources are monitored, and it is told once for each look that finds something new
  // canon:m3nb22 — A count is a disclosure
  "a source the member may not see keeps the watch it has and gets none, and the answer doesn't tell which": async (
    state,
    env,
  ) => {
    const w = await world(state, env);
    const open = await source(w, "open");
    const [kept, never] = [
      await w.read("A page from the tip.\n", from(`${SITE}/kept.txt`)),
      await w.read("Another page from the tip.\n", from(`${SITE}/never.txt`)),
    ];
    for (const document of [kept, never]) await w.limit("ann", document, [TIPS, DUES]);
    const fit = async (who: CallerName, documents: readonly string[]) => {
      const done = watchInvestigation(w.operating, null, await w.as(who), TIPS, documents.map(id));
      return done.ok ? done.value : assert.fail(done.code);
    };
    const running = async (who: CallerName) =>
      (await list(w, who, { project: TIPS })).items
        .filter(({ running: { runs } }) => runs)
        .map(({ against }) => against);
    const [watch] = await fit("ann", [open, kept]);
    // Kit is kept away from what the other project holds, so that a document limited to both is out of Kit's sight.
    const absent = "INFO-2026-aaaaaaaaaaaaaaaa";
    assert.deepEqual(await fit("kit", [open, kept, never, absent]), [
      watch,
      ...[kept, never, absent].map((document) => ({ document, why: "document_unknown" })),
    ]);
    assert.deepEqual((await running("ann")).sort(), [open, kept].sort());
    assert.deepEqual(await running("kit"), [open]);
    await fit("kit", [open]);
    assert.deepEqual(await running("ann"), [open], "named no longer, it is stopped by a member who can't see it");

    // One limited away from this project has no watch here, and none is left standing on its account.
    const aside = await w.read("The same page, given in confidence.\n", from(`${SITE}/open.txt`));
    await w.limit("ann", aside, [DUES]);
    assert.deepEqual(await fit("bo", [aside]), [{ document: aside, why: "document_unknown" }]);
    assert.deepEqual(await running("ann"), []);
  },
  // canon:jkjtqp — A row of the log is shown only when the viewer may see every document it names, and rows about things mentioned are fenced alike
  // canon:72kdx3 — A member who receives material in confidence may limit the material itself to named projects, and may share it with more projects or open it to the team later
  "of a watch judged against a document the member may not see, they are told that the address is watched and no more, and it goes on":
    async (state, env) => {
      const w = await world(state, env);
      const address = `${SITE}/tip.txt`;
      const hidden = await w.read("A page from the tip.\n", from(address));
      await w.limit("ann", hidden, [TIPS, DUES]);
      const open = await w.fetched("ann", address, TEXT);
      const fit = async (who: CallerName, documents: readonly string[]) => {
        const done = watchInvestigation(w.operating, null, await w.as(who), TIPS, documents.map(id));
        return done.ok ? done.value : assert.fail(done.code);
      };
      const [made] = await fit("ann", [hidden]);
      assert.ok(made !== undefined && "watch" in made && made.watch !== null);
      const { watch: act } = made;
      assert.deepEqual(await fit("ann", [open]), [{ document: open, watch: act }]);
      assert.deepEqual(await fit("kit", [open]), [{ document: open, watch: null }]);
      assert.equal(await w.refused("kit", readWatch, { watch: act }), "act_unknown");

      const want = { document: open, project: TIPS, ...asked };
      const told = { watch: { watch: null, address, against: null }, stood: true };
      assert.deepEqual(await w.done("kit", watchDocument, want), told);
      const uptake = { proposal: "proposal-1" as never, uptake: "as_proposed", machine: false } as const;
      const ctx = await w.as("kit");
      const taken = w.transact((tx) =>
        standAsked(w.operating, tx, ctx, { of: "watch", ...want }, { from: uptake, machine: [] }),
      );
      assert.ok(taken.ok);
      const { items } = await w.done("ann", actHistory, { act, after: null, limit: 2 });
      assert.deepEqual(
        items.map((one) => [one.did, one.by, "from" in one ? one.from : null]),
        [
          ["changed", "kit", uptake],
          ["changed", "kit", null],
        ],
      );
      // Named no longer, it goes on because a member asked, for the withheld document as before.
      await fit("kit", []);
      const { watch, stood } = await askWatch(w, "ann", want);
      assert.ok(watch.watch === act && stood);
      assert.deepEqual([watch.against, watch.basis, watch.behind.member], [hidden, "asked", "ann"]);
      assert.equal(watch.running.runs, true);

      // Stopped, it is told of to nobody who may not see it, and stands again for the document they name.
      await w.done("ann", stopAct, { act, reason: null });
      assert.deepEqual(await fit("ann", [open]), [{ document: open, why: "stopped_by_member" }]);
      assert.deepEqual(await fit("kit", [open]), [{ document: open, watch: act }]);
      assert.equal((await w.done("kit", readWatch, { watch: act })).against, open);
    },
  // canon:pnt2q9 — Work beyond a consumer's batch is ordered by what it serves
  // canon:n8zqgv — Work that has waited longer than one whole cadence of its own goes first
  "past a batch, what is overdue goes first, then what serves a gap, then an aspiration, then what waited longest":
    async (state, env) => {
      const w = await world(state, env);
      w.here.left.add("cy");
      const late = await plant(w, "cy", { addresses: [`${SITE}/late.txt`], cadence: "hourly" });
      await w.pass(2 * DAY);
      const names: string[] = [];
      for (let n = 0; n < 27; n += 1) {
        names.push((await plant(w, "ann", { addresses: [`${SITE}/${n}.txt`], cadence: "weekly" })).request);
        w.clock.advance(MINUTE);
      }
      w.here.serves.set(String(names[26]), "objective_gap");
      w.here.serves.set(String(names[25]), "aspiration");
      w.here.left.delete("cy");
      const before = w.asked.length;
      // The same moment for all, however the alarm stands.
      while (w.asked.length === before) await w.fire();
      const order = w.asked
        .slice(before)
        .filter((address) => address.startsWith(SITE))
        .map((address) => address.slice(SITE.length + 1));
      assert.deepEqual(order.slice(0, 4), ["late.txt", "26.txt", "25.txt", "0.txt"]);
      assert.ok(order.length <= 25);
      assert.ok(late.request !== names[0]);
      await w.pass(WEEK);
    },
});
