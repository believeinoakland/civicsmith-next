// Sweeps: who puts one in force, what a run does with its listing pages and their links, and what may need a look.
import assert from "node:assert/strict";
import { registerHeldLater } from "@civicsmith/intake-gathering";
import { heldDocument, setAsideDocuments } from "@civicsmith/intake-review";
import { registerSentLetters, removePassage } from "@civicsmith/intake-withholding";
import { receiptsOf } from "@civicsmith/kernel-provenance";
import { stopAct } from "@civicsmith/slice-standing-acts";
import { casesObject } from "@civicsmith/workers-test/cases";
import {
  changeSweep,
  draftSweep,
  ratifySweep,
  type SweepRun,
  sweepPassedOver,
  sweepRuns,
  sweeps,
  takeOutOfForce,
} from "../../contract.ts";
import { draft, inForce, now, runs } from "./acts.ts";
import {
  type CallerName,
  DAY,
  DUES,
  HOUR,
  HUSH,
  id,
  linksPage,
  MINUTE,
  page,
  SITE,
  sweep,
  TIPS,
  value,
  WEEK,
  type World,
  world,
} from "./support.ts";

const LIST = `${SITE}/council/list`;
const at = (name: string) => `${SITE}/council/${name}`;

/** Has the site list documents, each serving a text of its own. */
const serve = (w: World, ...names: readonly string[]): void => {
  for (const name of names) w.pages.set(at(name), { type: "text/plain", body: `The agenda named ${name}.\n` });
  w.pages.set(LIST, { type: "text/html", body: linksPage(...names.map((name) => [at(name), name] as const)) });
};
const fetched = (run: SweepRun | undefined) =>
  run?.fetched.map(({ address, found, filed }) => [address.replace(`${SITE}/council/`, ""), found.found, filed]);

export const Cases = casesObject({
  // canon:s58bp3 — A member who may write its record adds or changes an unratified sweep, and only a project owner ratifies one
  // canon:st3efy — Ratify
  "a sweep is drafted by who has joined, runs once an owner ratifies it, and an owner's change ratifies it again":
    async (state, env) => {
      const w = await world(state, env);
      serve(w, "a.txt");
      const drafted = await draft(w, "bo");
      const { sweep: name, version } = drafted;
      assert.deepEqual([drafted.state, drafted.ratified, drafted.last], ["unratified", null, null]);
      assert.ok(!drafted.running.runs && drafted.running.why.includes("not_in_force"));
      await w.pass(WEEK);
      assert.equal(w.asked.length, 0);
      assert.equal(await w.refused("bo", ratifySweep, { sweep: name, version }), "not_an_owner");
      assert.equal(await w.refused("cy", ratifySweep, { sweep: name, version }), "act_unknown");
      assert.equal(await w.refused("ann", ratifySweep, { sweep: name, version: "no" }), "act_moved_on");
      const ratified = await w.done("ann", ratifySweep, { sweep: name, version });
      assert.deepEqual(
        [ratified.state, ratified.ratified?.by, ratified.ratified?.stillOwner, ratified.behind.member],
        ["in_force", "ann", true, "ann"],
      );
      assert.equal(await w.refused("ann", ratifySweep, { sweep: name, version: ratified.version }), "act_standing");
      const change = { sweep: name, version: ratified.version, fields: sweep({ title: "Agendas" }) };
      assert.equal(await w.refused("bo", changeSweep, change), "not_an_owner");
      assert.equal(await w.refused("ada", changeSweep, change), "not_joined");
      assert.equal(await w.refused("ann", changeSweep, { ...change, version }), "act_moved_on");
      assert.equal(await w.refused("ann", changeSweep, { ...change, fields: sweep({ pages: [] }) }), "fields_refused");
      const changed = await w.done("ann", changeSweep, change);
      assert.deepEqual([changed.state, changed.fields.title], ["in_force", "Agendas"]);
      assert.ok(String(changed.ratified?.at) >= String(ratified.ratified?.at));

      // canon:0fbxqg — Anyone, the instance included, may take a sweep out of force, and stopping breadth is never refused
      await w.done("ada", stopAct, { act: name, reason: "Too wide." });
      const out = await now(w, name);
      assert.deepEqual([out.state, out.ratified, out.takenOut?.reason], ["out_of_force", null, "Too wide."]);
      const again = { sweep: name, version: out.version, fields: sweep({ title: "Council agendas" }) };
      const edited = await w.done("bo", changeSweep, again);
      assert.equal(edited.state, "out_of_force");
      const back = await w.done("ann", ratifySweep, { sweep: name, version: edited.version });
      assert.deepEqual([back.state, back.takenOut], ["in_force", null]);

      const ctx = await w.as("scheduler");
      const take = (one: string) =>
        w.transact((tx) => takeOutOfForce(w.sweeping, tx, ctx, id(one), "found_wide" as never));
      assert.deepEqual(take(name), { ok: true, value: true });
      assert.deepEqual(take(name), { ok: false, code: "act_standing" });
      assert.deepEqual(take("SWEEP-2026-aaaaaaaaaaaaaaaa"), { ok: false, code: "act_unknown" });
      const taken = await now(w, name);
      assert.deepEqual([taken.takenOut?.by, taken.takenOut?.code], [null, "found_wide"]);
      for (const [who, project, code] of [
        ["ann", HUSH, "project_unknown"],
        ["ada", TIPS, "not_joined"],
        ["run", TIPS, "assistant_fenced"],
      ] as const)
        assert.equal(await w.refused(who, draftSweep, { fields: sweep(), project }), code);
      assert.equal(
        await w.refused("ann", draftSweep, { fields: sweep({ terms: ["/(/"] }), project: TIPS }),
        "fields_refused",
      );
    },
  // canon:1g9bz7 — What a sweep's run does
  // canon:vvbs2x — A sweep follows one hop from its listing pages, stays in scope, and only the instance fetches for it
  // canon:dq6gmy — What a sweep brings in always lands at collected, never higher
  // canon:y1p6hn — Each document a sweep brings in records the sweep that matched it and the actor that fetched it
  "a run files what matches in scope, one hop from its pages, and says what it skipped": async (state, env) => {
    const w = await world(state, env);
    serve(w, "agenda-1.txt", "agenda-2.txt", "minutes-1.txt");
    w.pages.set(LIST, {
      type: "text/html",
      body: linksPage(
        [at("agenda-1.txt"), "One"],
        ["agenda-2.txt#top", "Two"],
        [at("agenda-1.txt"), "One again"],
        [at("minutes-1.txt"), "Minutes"],
        [`${SITE}/other/agenda.txt`, "Agenda elsewhere"],
        ["https://other.example.org/council/agenda.txt", "Agenda of another"],
      ),
    });
    const held = await w.fetched("ann", at("agenda-2.txt"), "The agenda named agenda-2.txt.\n");
    const { sweep: name } = await inForce(w, { terms: ["/^.*agenda-\\d/"] });
    await w.settle();
    const [run, ...more] = await runs(w, name);
    assert.deepEqual(more, []);
    assert.ok(run?.ended !== null && run?.ended.cut === null, JSON.stringify(run));
    assert.deepEqual([run.as, run.links, run.matched, run.cut, run.filed], ["ann", 6, 2, 0, 1]);
    assert.deepEqual(
      run.pages.map(({ address, read, links, found }) => [address, read, links, found?.found]),
      [[LIST, "read", 6, "first"]],
    );
    assert.deepEqual(fetched(run), [["agenda-1.txt", "first", true]]);
    assert.equal(run.skipped.already_held, 1);
    const passed = await w.done("ann", sweepPassedOver, { sweep: name, run: 1, after: null, limit: 5 });
    assert.deepEqual(passed.items, [{ address: at("agenda-2.txt"), from: LIST, why: "already_held", held: null }]);
    const filed = String(run.fetched[0]?.document);
    const document = await w.done("ann", heldDocument, { document: filed });
    assert.deepEqual([document.state, document.limitedTo], ["collected", null]);
    const by = async (who: CallerName) => {
      const receipts = receiptsOf(w.provenance, await w.as(who), String(document.capture) as never);
      return receipts.at(-1)?.fetch?.directedBy;
    };
    assert.deepEqual(await by("bo"), { directed: "act", kind: "sweep", act: name });
    assert.deepEqual(await by("cy"), { directed: "withheld", under: "standing_intent" });
    assert.ok(!w.asked.some((address) => address.includes("other")));
    assert.notEqual(held, filed);

    // The next run asks for what is new alone.
    serve(w, "agenda-1.txt", "agenda-2.txt", "agenda-3.txt");
    await w.pass(DAY + HOUR);
    const [next] = await runs(w, name);
    assert.deepEqual(fetched(next), [["agenda-3.txt", "first", true]]);
    assert.deepEqual([next?.skipped.already_filed, next?.skipped.already_held], [1, 1]);
    assert.equal(next?.pages[0]?.found?.found, "changed");
    const sweepNow = await now(w, name);
    assert.deepEqual([sweepNow.waiting, sweepNow.last?.run], [2, 2]);
    assert.equal(
      await w.refused("ann", sweepPassedOver, { sweep: name, run: 9, after: null, limit: 5 }),
      "run_unknown",
    );
    assert.equal(
      await w.refused("ann", sweepPassedOver, { sweep: name, run: 1, after: "?", limit: 5 }),
      "position_malformed",
    );
    assert.equal(await w.refused("cy", sweepPassedOver, { sweep: name, run: 1, after: null, limit: 5 }), "act_unknown");
    assert.equal(await w.refused("ann", sweepRuns, { sweep: name, after: "?", limit: 5 }), "position_malformed");
    assert.equal(await w.refused("cy", sweepRuns, { sweep: name, after: null, limit: 5 }), "act_unknown");
  },
  // canon:b7098j — What a search or a standing request finds is listed, not brought in, where the team holds the same data in a later or more final state
  // canon:m3nb22 — A count is a disclosure
  "a link is passed over for a better document that the whole team may see, and fetched where only some may": async (
    state,
    env,
  ) => {
    const w = await world(state, env);
    serve(w, "count.txt", "tally.txt");
    // An icon may come before the words that say what a link leads to.
    const links = [
      [at("count.txt"), "PDF"],
      [at("count.txt"), "count.txt"],
      [at("tally.txt"), "tally.txt"],
    ] as const;
    w.pages.set(LIST, { type: "text/html", body: linksPage(...links) });
    const [open, limited] = [await w.read("Certified results."), await w.read("Certified tally.")];
    await w.limit("ann", limited, [TIPS]);
    const later: Readonly<Record<string, string>> = { "count.txt": open, "tally.txt": limited };
    value(
      registerHeldLater(w.start.gathering, async (whom, words) => {
        const document = whom === "ann" ? later[words] : undefined;
        return document === undefined ? [] : [{ document: document as never, standing: "final", words: "Certified" }];
      }),
    );
    // Its listing page and one link: the one passed over takes nothing of the budget.
    const { sweep: name } = await inForce(w, { budget: { perRun: 2, backlog: 100 } });
    await w.settle();
    const [run] = await runs(w, name);
    assert.deepEqual(fetched(run), [["tally.txt", "first", true]]);
    assert.deepEqual([run?.skipped.later_held, run?.skipped.budget_spent], [1, 0]);
    const passed = async () =>
      (await w.done("bo", sweepPassedOver, { sweep: name, run: 1, after: null, limit: 5 })).items;
    const link = { address: at("count.txt"), from: LIST, why: "later_held" };
    assert.deepEqual(await passed(), [{ ...link, held: { document: open, standing: "final", words: "Certified" } }]);
    // canon:5cajqx — A reading-room or paywalled standard's text is kept inside the team
    w.here.kept.add(open);
    const { items } = await w.done("run", sweepPassedOver, { sweep: name, run: 1, after: null, limit: 5 });
    assert.deepEqual(items, [{ ...link, held: { document: open, standing: "final", words: null } }]);
    assert.deepEqual((await passed())[0]?.held?.words, "Certified");
    // What its file said goes with that file, though the document stays.
    const lease = await w.read("The secret line of a lease.");
    await w.expunge(lease);
    const words = ["Certified ", { of: lease as never }] as const;
    const scheduler = await w.as("scheduler");
    value(registerSentLetters(w.start.withholding, (document) => document === open));
    value(await removePassage(w.start.withholding, scheduler, { document: open as never, words }));
    assert.deepEqual(await passed(), [{ ...link, held: null }]);
    // It is told no more to whoever may see it no longer; and since it isn't the whole team's any more, the next run fetches.
    await w.limit("ann", open, [DUES]);
    assert.deepEqual(await passed(), [{ ...link, held: null }]);
    await w.pass(DAY + HOUR);
    assert.deepEqual(fetched((await runs(w, name))[0]), [["count.txt", "first", true]]);
  },
  // canon:53wxrc — A sweep's breadth budget is part of its ratified definition and has three parts
  // canon:n8zqgv — Work that has waited longer than one whole cadence of its own goes first
  "what the budget leaves is come to by later runs, those never asked for first": async (state, env) => {
    const w = await world(state, env);
    serve(w, "a.txt", "b.txt", "c.txt", "d.txt");
    w.pages.set(at("a.txt"), { status: 403 });
    const { sweep: name } = await inForce(w, { budget: { perRun: 3, backlog: 100 } });
    await w.settle();
    await w.pass(DAY + HOUR);
    const [second, first] = await runs(w, name);
    assert.deepEqual(fetched(first), [
      ["a.txt", "refused", false],
      ["b.txt", "first", true],
    ]);
    assert.equal(first?.skipped.budget_spent, 2);
    assert.deepEqual(fetched(second), [
      ["c.txt", "first", true],
      ["d.txt", "first", true],
    ]);
    assert.deepEqual([second?.skipped.budget_spent, second?.skipped.already_filed], [1, 1]);
  },
  // canon:jzd4tr — A sweep names a scope, source constraints, a cadence and a breadth budget
  "a file of a format not taken is let go, counts, and is not asked for again until the sweep is changed": async (
    state,
    env,
  ) => {
    const w = await world(state, env);
    serve(w, "a.txt");
    const { sweep: name } = await inForce(w, { formats: ["pdf"] });
    await w.settle();
    await w.pass(DAY + HOUR);
    const [second, first] = await runs(w, name);
    assert.deepEqual(first?.fetched[0]?.found, { found: "not_taken", why: "format_not_taken" });
    assert.equal(first?.filed, 0);
    assert.deepEqual([second?.fetched, second?.skipped.format_not_taken_before], [[], 1]);
    const { version } = await now(w, name);
    await w.done("ann", changeSweep, { sweep: name, version, fields: sweep({ formats: ["text"] }) });
    await w.pass(DAY);
    const [third] = await runs(w, name);
    assert.deepEqual(fetched(third), [["a.txt", "first", true]]);
  },
  // canon:4r17eb — A sweep at or over its backlog ceiling is held, and an unreadable backlog counts as over it
  "a sweep at its ceiling is held, says so, and goes on once members have looked": async (state, env) => {
    const w = await world(state, env);
    serve(w, "a.txt", "b.txt", "c.txt");
    const { sweep: name } = await inForce(w, { budget: { perRun: 20, backlog: 2 } });
    await w.settle();
    const [run] = await runs(w, name);
    assert.deepEqual([run?.filed, run?.ended?.cut], [2, "backlog_full"]);
    await w.pass(3 * DAY);
    const held = await now(w, name);
    assert.equal((await runs(w, name)).length, 1);
    assert.ok(!held.running.runs && held.running.why.includes("backlog_full"));
    assert.deepEqual(
      held.conditions.map((one) => [one.condition, "waiting" in one ? one.waiting : null]),
      [["held_at_ceiling", 2]],
    );
    assert.equal((await w.done("ann", sweeps, { ...page(), which: "conditions" as const })).items.length, 1);
    await w.done("ann", setAsideDocuments, {
      documents: run?.fetched.map(({ document }) => String(document)) ?? [],
      reason: "Seen.",
    });
    await w.pass(DAY + HOUR);
    const later = (await runs(w, name)).slice(0, -1).flatMap((one) => fetched(one) ?? []);
    assert.deepEqual(later, [["c.txt", "first", true]]);
    assert.deepEqual((await now(w, name)).conditions, []);
  },
  // canon:d43k4p — A sweep does not run while unratified, paused, its project closed, or held
  "no sweep runs while its project is closed, deactivated or cannot be told, and each says which": async (
    state,
    env,
  ) => {
    const w = await world(state, env);
    serve(w, "a.txt");
    const why = async (name: string) => {
      const { running } = await now(w, name);
      return running.runs ? [] : running.why;
    };
    w.here.standing.set(TIPS, "closed");
    const { sweep: name } = await inForce(w);
    await w.pass(2 * DAY);
    assert.deepEqual([await why(name), w.asked.length], [["project_closed"], 0]);
    w.here.standing.set(TIPS, "deactivated");
    assert.deepEqual(await why(name), ["project_deactivated"]);
    w.here.standing.set(TIPS, null);
    assert.deepEqual(await why(name), ["project_unread"]);
    w.here.standing.set(TIPS, "open");
    await w.pass(DAY + HOUR);
    assert.equal((await runs(w, name)).length, 1);
  },
  "an unfilled slot lets no sweep run": async (state, env) => {
    const w = await world(state, env, { bare: true });
    serve(w, "a.txt");
    const { running } = await inForce(w);
    assert.ok(!running.runs && running.why.includes("project_unread"));
    await w.pass(2 * DAY);
    assert.equal(w.asked.length, 0);
  },
  // canon:2kmeh7 — Digests beyond the identity hash wait for a clear file safety verdict, as profiling and reading do
  // canon:phyj1j — What a sweep keeps of its runs, and five conditions that may need a member's look
  "a run waits for its page's check no longer than one turn, and says what it could not read or follow": async (
    state,
    env,
  ) => {
    const w = await world(state, env);
    serve(w, "a.txt", "b.txt");
    const outside = "https://other.example.org/b.txt";
    w.pages.set(at("b.txt"), { to: outside });
    w.pages.set(at("gone"), { status: 500 });
    w.here.scanning = false;
    const { sweep: name } = await inForce(w, { pages: [LIST, at("gone")] });
    await w.pass(HOUR);
    const [waits] = await runs(w, name);
    assert.deepEqual([waits?.ended, waits?.pages[0]?.read], [null, "waiting"]);
    await w.pass(DAY);
    const [, first] = await runs(w, name);
    assert.equal(first?.ended?.cut, "next_turn_came");
    w.here.scanning = true;
    await w.pass(2 * HOUR);
    const [run] = await runs(w, name);
    assert.equal(run?.ended?.cut, null, JSON.stringify(run));
    assert.deepEqual(fetched(run), [
      ["a.txt", "first", true],
      ["b.txt", "not_followed", false],
    ]);
    assert.ok(!w.asked.includes(outside));
    const { conditions } = await now(w, name);
    assert.deepEqual(
      conditions.map(({ since: _, ...one }) => one),
      [
        { condition: "pages_unreachable", pages: [at("gone")] },
        { condition: "redirected_out", redirects: [{ from: at("b.txt"), to: outside }] },
      ],
    );
  },
  // canon:9vj5qy — A pacing refusal is a fact about the team's copy, never about the source
  "a listing page the team's own browser stops at is not said to be out of reach": async (state, env) => {
    const w = await world(state, env);
    serve(w, "a.txt");
    w.pages.set(at("more"), "browser stops");
    const { sweep: name } = await inForce(w, { cadence: "weekly", pages: [LIST, at("more")] });
    await w.pass(3 * DAY);
    const [run] = await runs(w, name);
    assert.deepEqual(run?.pages[1]?.found, { found: "indeterminate", why: "browser_stopped" });
    assert.ok(run?.ended != null);
    assert.deepEqual((await now(w, name)).conditions, []);
  },
  // canon:53wxrc — A sweep's breadth budget is part of its ratified definition and has three parts
  // canon:phyj1j — What a sweep keeps of its runs, and five conditions that may need a member's look
  "far more than usual is an anomaly once four runs were made, and four runs with nothing are silence": async (
    state,
    env,
  ) => {
    const w = await world(state, env);
    serve(w);
    w.pages.set(LIST, { type: "text/html", body: linksPage([`${SITE}/other`, "Elsewhere"]) });
    const { sweep: name } = await inForce(w);
    await w.pass(2 * DAY + HOUR);
    assert.deepEqual((await now(w, name)).conditions, [], "three runs are not silence yet");
    await w.pass(DAY);
    const [silent] = (await now(w, name)).conditions;
    assert.deepEqual([silent?.condition, silent?.condition === "silent" && silent.runs], ["silent", 4]);
    serve(w, "1.txt", "2.txt", "3.txt", "4.txt", "5.txt", "6.txt");
    await w.pass(DAY);
    const { conditions, last } = await now(w, name);
    assert.deepEqual(last?.anomaly, { filed: 6, usual: 0 });
    assert.deepEqual(
      conditions.map(({ condition }) => condition),
      ["yield_anomaly"],
    );
  },
  // canon:c68ta4 — A sweep is a team-scoped record that names a project as its focus
  "sweeps are listed newest first, each to its own project alone": async (state, env) => {
    const w = await world(state, env);
    const first = await draft(w, "ann");
    await w.pass(MINUTE);
    const second = await draft(w, "ann", {}, DUES);
    const names = async (who: CallerName, given: object = {}) =>
      (await w.done(who, sweeps, { ...page(), ...given })).items.map((one) => one.sweep);
    assert.deepEqual(await names("ann"), [second.sweep, first.sweep]);
    assert.deepEqual(await names("bo"), [first.sweep]);
    assert.deepEqual(await names("sam"), []);
    assert.deepEqual(await names("ann", { project: DUES }), [second.sweep]);
    assert.deepEqual(await names("ann", { which: "in_force" }), []);
    assert.deepEqual(await names("ann", { which: "due" }), []);
    const one = await w.done("ann", sweeps, { ...page(), limit: 1 });
    assert.deepEqual(await names("ann", { after: one.next }), [first.sweep]);
    assert.equal(await w.refused("ann", sweeps, { ...page(), after: "?" }), "position_malformed");
    assert.equal(await w.refused("ann", sweeps, { ...page(), project: HUSH }), "project_unknown");
  },
});
