// The rows that sum a run up: written once, one for each level, and read each time from the looks the caller may see.
import assert from "node:assert/strict";
import { casesObject } from "@civicsmith/workers-test/cases";
import {
  endRunLooks,
  type Look,
  type LookBound,
  looksUnder,
  readFrontier,
  readLook,
  subjectsLooked,
} from "../../contract.ts";
import {
  absent,
  ask,
  byRun,
  type CallerName,
  capture,
  code,
  id,
  instant,
  logged,
  MINUTE,
  OPENED,
  present,
  refusedWith,
  searched,
  show,
  TIPS,
  value,
  type World,
  world,
} from "./support.ts";

const RUN = { kind: "run", act: id("RUN-1") } as const;
const BOUND: LookBound = { bound: code("run_minutes"), limit: 20 };

const at = (n: number) =>
  ({ authority: RUN, subject: { kind: "address", address: `https://clerk.example.gov/${n}` } }) as const;

const end = (w: World, bound: LookBound | null = null) =>
  endRunLooks(w.looks, RUN.act, byRun(w), instant(w.clock.now()), bound);

const summaries = (w: World, who: CallerName): readonly Look[] =>
  value(looksUnder(w.looks, w.ctx[who], RUN, null, 50)).items.filter((look) => look.endsRun);

export const Cases = casesObject({
  // canon:qxbc6a — A summary row over a run's looks reads present only if one of them did, and points at that look
  // canon:weerrh — A run is bounded, and its bounds are recorded as allowed and consumed
  "a run is summed up in one row for each level it looked at, each with the bound, and once": async (s) => {
    const w = await world(s);
    show(w, "run RUN-1", "ann");
    const held = capture(w, "minutes");
    logged(w, present(w, held, at(1)), "run1");
    w.clock.advance(MINUTE);
    const latest = logged(w, present(w, held, at(2)), "run1");
    logged(w, absent(w, at(3)), "run1");
    logged(w, absent(w, { ...at(4), level: "internet" }), "run1");
    const summed = value(end(w, BOUND));
    assert.equal(summed.boundUnkept, null);
    const rows = summaries(w, "ann");
    assert.deepEqual(new Set(rows.map((row) => row.id)), new Set(summed.rows));
    assert.deepEqual(
      rows.map((row) => [row.level, row.state, row.result, row.bound, row.subject]),
      [
        ["documents", "present", { kind: "look", look: latest }, BOUND, { kind: "run", run: RUN.act }],
        ["internet", "looked_absent", null, BOUND, { kind: "run", run: RUN.act }],
      ],
    );
    w.clock.advance(MINUTE);
    assert.deepEqual(value(end(w)), summed);
    assert.equal(summaries(w, "ann").length, 2);
  },

  // canon:qxbc6a — A summary row over a run's looks reads present only if one of them did, and points at that look
  "a summary is present, else in part, else could not tell, else absent": async (s) => {
    const w = await world(s);
    show(w, "run RUN-1", "ann");
    logged(w, absent(w, at(1)), "run1");
    const [row] = value(end(w)).rows;
    assert.ok(row !== undefined);
    const state = () => value(readLook(w.looks, w.ctx.ann, row)).state;
    assert.equal(state(), "looked_absent");
    // A look a run asked for may be made after the run ended.
    logged(w, absent(w, { ...at(2), state: "looked_indeterminate" }), "scheduler");
    assert.equal(state(), "looked_indeterminate");
    logged(w, absent(w, { ...at(3), state: "partial" }), "scheduler");
    assert.equal(state(), "partial");
    logged(w, present(w, capture(w, "minutes"), at(4)), "scheduler");
    assert.equal(state(), "present");
  },

  // canon:qxbc6a — A summary row over a run's looks reads present only if one of them did, and points at that look
  // canon:arfq6z — What each level's looks record
  "a run whose searches of the open web found something reads in part there, since none names what it found": async (
    s,
  ) => {
    const w = await world(s);
    show(w, "run RUN-1", "ann");
    logged(w, searched(w, { state: "partial" }), "run1");
    logged(w, searched(w), "run1");
    value(end(w));
    assert.deepEqual(
      summaries(w, "ann").map((row) => [row.level, row.state, row.result]),
      [["internet", "partial", null]],
    );
  },

  // canon:jkjtqp — A row of the log is shown only when the viewer may see every document it names, and rows about things mentioned are fenced alike
  // canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
  "a summary is read from the looks the caller may see, and not at all where there are none": async (s) => {
    const w = await world(s);
    show(w, "run RUN-1", "ann", "bo");
    const shut = capture(w, "shut", TIPS);
    logged(w, absent(w, at(1)), "run1");
    const hidden = logged(w, present(w, shut, at(2)), "run1");
    logged(w, absent(w, { ...at(3), level: "content", subject: { kind: "capture", capture: shut.capture } }), "run1");
    value(end(w));
    assert.deepEqual(
      summaries(w, "bo").map((row) => [row.level, row.state, row.result]),
      [["documents", "looked_absent", null]],
    );
    assert.deepEqual(
      new Set(summaries(w, "ann").map((row) => [row.level, row.state].join())),
      new Set(["content,looked_absent", "documents,present"]),
    );
    assert.deepEqual(summaries(w, "ann").find((row) => row.level === "documents")?.result, {
      kind: "look",
      look: hidden,
    });
    assert.deepEqual(summaries(w, "cy"), [], "nor by a caller who may not see the run");
  },

  // canon:rrzspw — "Never looked" is never stored; it is read
  // canon:weerrh — A run is bounded, and its bounds are recorded as allowed and consumed
  "a run that looked nowhere writes no row, and its bound is given back": async (s) => {
    const w = await world(s);
    show(w, "run RUN-1", "ann");
    assert.deepEqual(value(end(w, BOUND)), { rows: [], boundUnkept: BOUND });
    logged(w, absent(w, at(1)), "run1");
    assert.deepEqual(value(end(w)), { rows: [], boundUnkept: BOUND });
    assert.deepEqual(summaries(w, "ann"), []);
  },

  "a summary is no look at a subject": async (s) => {
    const w = await world(s);
    show(w, "run RUN-1", "ann");
    const look = logged(w, absent(w, at(1)), "run1");
    w.clock.advance(MINUTE);
    value(end(w));
    const args = { level: "documents", part: "looked", after: null, limit: 10 };
    const page = value(await ask(w, "ann", readFrontier, args));
    assert.deepEqual(
      page.entries.items.map((entry) => ("latest" in entry ? entry.latest.id : null)),
      [look],
    );
    assert.equal(page.tally?.looked_absent, 1);
    const asked = [{ subject: at(1).subject, entered: null, trace: "none" }] as const;
    const [found] = subjectsLooked(w.looks, w.ctx.ann, "documents", asked);
    assert.equal(found?.looked === true ? found.latest.id : null, look);
  },

  "an end later than now, a blank run and a bound that is none are refused": async (s) => {
    const w = await world(s);
    logged(w, absent(w, at(1)), "run1");
    const now = instant(OPENED);
    refusedWith(endRunLooks(w.looks, RUN.act, byRun(w), instant(OPENED + 1), null), "look_malformed");
    refusedWith(endRunLooks(w.looks, id(" "), byRun(w), now, null), "look_malformed");
    refusedWith(endRunLooks(w.looks, RUN.act, byRun(w), now, { ...BOUND, limit: -1 }), "look_malformed");
    refusedWith(
      endRunLooks(w.looks, RUN.act, byRun(w), now, { ...BOUND, bound: code("Twenty minutes") }),
      "look_malformed",
    );
    assert.equal(value(end(w)).rows.length, 1);
  },
});
