// A case prepared in the form of the pins before this one is read still: it is judged again once, stands after that, and is
// void once something that it rests on moves.
import assert from "node:assert/strict";
import type { JsonValue } from "@civicsmith/kernel-grammar";
import { casesObject } from "@civicsmith/workers-test/cases";
import { capture } from "@civicsmith/world/intake-capture";
import * as C from "../../contract.ts";
import { judgedAct } from "./judged-act.ts";
import { bound, LAST, office, repeals, theirs } from "./rules-by.ts";
import { CODE, judged, kept, normIn, wants } from "./support.ts";
import { checksOf, world } from "./world.ts";

type Written = { readonly [part: string]: JsonValue };
/** The pins of a case as the form before kept them: of a rule a mark, and nothing by which days it is told; nothing of an
 *  act; and of a duty and a calculation nothing of what is told otherwise. */
function asBefore(pins: C.CasePins): C.CasePins {
  const { actsStood: _, ...rest } = pins as unknown as Written;
  const each = (part: string, over: (one: Written) => Written) => ({
    [part]: (rest[part] as readonly Written[]).map(over),
  });
  const mark = "0".repeat(64);
  const { bodies: _bodies, ...grounds } = (rest.grounds ?? {}) as Written;
  return {
    ...rest,
    form: 9,
    grounds: rest.grounds === null ? null : grounds,
    ...each("rulesStood", ({ norm, body, path }) => ({ norm, body, path, mark }) as Written),
    ...each("measured", (one) => ({ ...one, mark })),
    ...each("derived", ({ by: _by, apart: _apart, ...one }) => one),
    ...each("calculations", ({ here: _here, ...one }) => one),
  } as unknown as C.CasePins;
}

export const Cases = casesObject({
  // canon:4v8k5m — A held check is void as soon as anything it covered changes
  // canon:8ghvb1 — Undetermined is a first-class answer
  "a case prepared in the form before is judged again once and stands, and what then moves is told": async (
    state,
    env,
  ) => {
    const w = world(state, env);
    const board = await office(w);
    const { document: code } = await capture(w, "https://port.example.gov/code", CODE);
    const citation = "Harbour rules 42";
    const period = { start: bound("2019-01-01", code), end: bound(LAST, code) };
    const norm = await normIn(w, code, { kind: "policy", citation, issuer: { entity: board }, period });
    const target = { target: { kind: "standard", norm, portion: null } } as never;
    const rule = { norm, citedAs: citation, office: board };
    const { compose } = await judgedAct(w, rule, "2020-06-10", { rests: [target], looked: [code] });
    const made = await compose();
    assert.deepEqual(wants(made), []);
    const now = kept(made);
    const before = { ...now, pins: asBefore(now.pins) };
    const first = C.whatMoved(checksOf(w), before, null);
    assert.deepEqual([first.causes, first.untold], [[], true]);
    const faults = (await judged(w, before)).faults.map(({ check }) => check);
    assert.deepEqual(
      faults,
      (await judged(w, now)).faults.map(({ check }) => check),
    );
    const second = C.whatMoved(checksOf(w), before, first.mark);
    assert.deepEqual([second.causes, second.untold], [[], false]);

    // By which days it speaks of the rule it doesn't say, so any that a paper not shown tells of sends it back.
    await repeals(w, await theirs(w, "Order 1", "2031-01-01"), norm, "2031-01-01");
    await w.settle();
    const third = C.whatMoved(checksOf(w), before, first.mark);
    assert.deepEqual([third.causes, third.untold], [[], true]);
    const { document: open } = await capture(w, "https://port.example.gov/order", "Order 2 ends the harbour rules.");
    const over = { start: bound("2020-02-01", open), end: bound(LAST, open) };
    const by = await normIn(w, open, { kind: "policy", citation: "Order 2", period: over }, 1);
    await repeals(w, { norm: by, document: open }, norm, "2020-02-01");
    await w.settle();
    assert.ok(C.whatMoved(checksOf(w), before, first.mark).causes.includes("standard_changed"));
  },
});
