// What is told of sweeps, and of all that is due: the items of a sweep's conditions, the log of its looks, the slate, what
// is wrong with a sweep's fields, and what a run says of a document that was removed.
import assert from "node:assert/strict";
import { looksUnder } from "@civicsmith/slice-looks";
import { plantRequest, watchDocument } from "@civicsmith/slice-operations";
import { pauseFetching } from "@civicsmith/slice-standing-acts";
import { casesObject } from "@civicsmith/workers-test/cases";
import { checkStanding, dueSlate, ratifySweep, readSweep } from "../../contract.ts";
import { draft, inForce, now, runs } from "./acts.ts";
import {
  type CallerName,
  DAY,
  HUSH,
  id,
  linksPage,
  request,
  SITE,
  sweep as sweepFields,
  TIPS,
  type World,
  world,
} from "./support.ts";

const MINUTES = `${SITE}/council/minutes.txt`;
const TEXT = "The council met on 4 May.\n\nThe fee is 40 dollars.\n";
const items = async (w: World, who: CallerName, name: string) =>
  (await w.items(who)).filter(({ kind }) => String(kind.name) === name);
const ops = (one: { readonly options: readonly { readonly op: { readonly name: string } }[] } | undefined) =>
  one?.options.map(({ op }) => String(op.name));
const faults = async (w: World, of: "request" | "sweep", fields: unknown) =>
  (await w.done("run", checkStanding, { of, fields })).map(({ field, at, fault }) => [field, at, fault]);
const slate = async (w: World, who: CallerName = "ann", project: string | null = null) =>
  await w.done(who, dueSlate, { project, after: null, limit: 50 });

export const Cases = casesObject({
  // canon:phyj1j — What a sweep keeps of its runs, and five conditions that may need a member's look
  "each condition of a sweep is told, and what is overdue, but nothing of what is owed while fetching is paused":
    async (state, env) => {
      const w = await world(state, env);
      w.pages.set(`${SITE}/council/list`, { status: 404 });
      const { sweep, version } = await draft(w, "ann");
      await w.done("ann", ratifySweep, { sweep, version });
      await w.settle();
      const told = await items(w, "bo", "sweep_condition");
      assert.deepEqual(
        told.map((one) => [one.subject.id, one.summary.code]),
        [[sweep, "pages_unreachable"]],
      );
      assert.deepEqual(ops(told[0]), ["sweep_runs", "stop_act"]);
      assert.deepEqual(await items(w, "cy", "sweep_condition"), []);
      assert.deepEqual(await items(w, "bo", "look_owed"), []);
      w.clock.advance(3 * DAY);
      const [owed] = await items(w, "bo", "look_owed");
      assert.deepEqual([owed?.summary.code, owed?.detail.code], ["sweep", "overdue"]);
      await w.done("ada", pauseFetching, { reason: null });
      assert.deepEqual(await items(w, "bo", "look_owed"), []);
      assert.deepEqual((await w.items("run")).length, 0);
    },
  // canon:yw3b6b — A hidden project answers as an id that names nothing
  "a sweep is read by its id as the list has it, one unseen answering as one not held": async (state, env) => {
    const w = await world(state, env);
    const { sweep } = await inForce(w);
    const { sweep: hidden } = await draft(w, "sam", {}, HUSH);
    await w.settle();
    const listed = await now(w, sweep);
    for (const who of ["ann", "run"] as const) assert.deepEqual(await w.done(who, readSweep, { sweep }), listed);
    for (const other of [hidden, `${sweep.slice(0, -4)}aaaa`, "x"])
      assert.deepEqual(await w.ask("ann", readSweep, { sweep: other }), { ok: false, code: "act_unknown" });
  },
  // canon:5cnh6y — A hidden project's run output keeps its bytes shared and its attribution withheld
  // canon:jkjtqp — A row of the log is shown only when the viewer may see every document it names, and rows about things mentioned are fenced alike
  "the log shows a look of a run only to who may see its sweep": async (state, env) => {
    const w = await world(state, env);
    const { sweep } = await inForce(w);
    await w.settle();
    const seen = async (who: CallerName) => {
      const answer = looksUnder(w.looks, await w.as(who), { kind: "sweep", act: id(sweep) }, null, 10);
      return answer.ok ? answer.value.items.length : assert.fail(answer.code);
    };
    assert.deepEqual([await seen("bo"), await seen("cy")], [1, 0]);
  },
  // canon:t39epn — Due slate
  // canon:4ser98 — Unattended fetching can be paused, and the due slate exported to run by hand
  "while paused what is due of every kind is listed, for the team or one project, with all it takes to do it by hand, to who may see it":
    async (state, env) => {
      const w = await world(state, env);
      const document = await w.fetched("ann", MINUTES, TEXT);
      const paused = await w.done("ada", pauseFetching, { reason: "The bill." });
      const asked = { document, project: null, page: "as_served", archiveSave: "declined", until: null } as const;
      const { watch } = (await w.done("ann", watchDocument, asked)).watch;
      w.clock.advance(1);
      const { request: planted } = await w.done("ann", plantRequest, { fields: request(), project: TIPS });
      w.clock.advance(1);
      const { sweep } = await inForce(w);
      const due = await slate(w);
      assert.deepEqual(due.paused, paused);
      assert.deepEqual(
        due.items.map(({ due: _, ...one }) => one),
        [
          { of: "watch", act: watch, project: null, address: MINUTES, against: document },
          { of: "request", act: planted, project: TIPS, fields: request() },
          { of: "sweep", act: sweep, project: TIPS, fields: sweepFields() },
        ],
      );
      assert.deepEqual(
        (await slate(w, "sam")).items.map(({ act }) => act),
        [watch],
      );
      assert.deepEqual(
        (await slate(w, "ann", TIPS)).items.map(({ act }) => act),
        [planted, sweep],
      );
      const page = { after: null, limit: 1 };
      assert.equal(await w.refused("ann", dueSlate, { project: HUSH, ...page }), "project_unknown");
      assert.equal(await w.refused("ann", dueSlate, { project: null, ...page, after: "x" }), "position_malformed");
    },
  // canon:tc3xdf — Every field of a request or sweep has a bounded grammar, and a field a member reads is shown only as quoted data
  // canon:1080ds — A sweep's term is one bounded line, a literal or a safe regular expression, matched in linear time
  // canon:53wxrc — A sweep's breadth budget is part of its ratified definition and has three parts
  "every fault of a sweep's fields is told, and a request's as its own package judges it": async (state, env) => {
    const w = await world(state, env);
    assert.deepEqual(await faults(w, "request", request({ addresses: ["no"] })), [
      ["addresses", 0, "address_malformed"],
    ]);
    assert.deepEqual(await faults(w, "sweep", sweepFields()), []);
    const bad = {
      title: "",
      scope: [`${SITE}/council`, `${SITE}/council?a=1`, "https://city.example.org/council/"],
      pages: [`${SITE}/council/list`, `${SITE}/councils`],
      terms: ["agenda", "AGENDA", "/(a)\\1/", "/(/", "/a{999}/", "x".repeat(201), "two\nlines"],
      paths: ["https://other.example.org/"],
      formats: ["pdf", "pdf", "wpd", 1],
      cadence: "hourly",
      budget: { perRun: 2, backlog: 1001 },
      archiveSave: "ask",
    };
    assert.deepEqual(await faults(w, "sweep", bad), [
      ["title", null, "blank_or_lines"],
      ["scope", 1, "prefix_has_query"],
      ["pages", 1, "out_of_scope"],
      ["terms", 1, "repeated"],
      ["terms", 2, "term_construct"],
      ["terms", 3, "term_unreadable"],
      ["terms", 4, "term_too_large"],
      ["terms", 5, "out_of_bounds"],
      ["terms", 6, "blank_or_lines"],
      ["paths", 0, "out_of_scope"],
      ["formats", 1, "repeated"],
      ["formats", 2, "format_unknown"],
      ["formats", 3, "malformed"],
      ["cadence", null, "malformed"],
      ["budget.backlog", null, "out_of_bounds"],
      ["budget.perRun", null, "budget_below_pages"],
    ]);
  },
  // canon:2tmbhk — Expunging reaches history and its manifest, leaving a tombstone
  "a run names a document that was expunged no longer, and the next passes its address over": async (state, env) => {
    const w = await world(state, env);
    w.pages.set(MINUTES, { type: "text/plain", body: TEXT });
    w.pages.set(`${SITE}/council/list`, { type: "text/html", body: linksPage([MINUTES, "Minutes"]) });
    const { sweep } = await inForce(w);
    await w.settle();
    const document = (await runs(w, sweep))[0]?.fetched[0]?.document ?? assert.fail("it filed nothing");
    assert.equal((await now(w, sweep)).waiting, 1);
    await w.expunge(document);
    const made = w.asked.length;
    assert.deepEqual([(await runs(w, sweep))[0]?.fetched[0]?.document, (await now(w, sweep)).waiting], [null, 0]);
    await w.pass(DAY);
    const [run] = await runs(w, sweep);
    assert.deepEqual([run?.run, run?.skipped.address_closed, run?.fetched], [2, 1, []]);
    assert.ok(!w.asked.slice(made).includes(MINUTES));
  },
});
