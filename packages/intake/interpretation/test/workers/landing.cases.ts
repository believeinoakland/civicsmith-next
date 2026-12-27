import assert from "node:assert/strict";
import { voidText } from "@civicsmith/intake-text";
import { type FrontierLooked, type FrontierNotLooked, readFrontier } from "@civicsmith/slice-looks";
import { casesObject } from "@civicsmith/workers-test/cases";
import { kindReadersNewer, kindsTold, landKind, readAsKind, registerAbove, voidKind } from "../../contract.ts";
import { TIPS, world } from "./world.ts";

const AGENDA = ["CITY COUNCIL", "Meeting Agenda", "Subject: Street paving", "Recommendation: Receive", "25-0457"].join(
  "\n",
);
const NO_ITEM = "Nothing in particular is written here.";

export const Cases = casesObject({
  // canon:602wa6 — A list whose entries cannot be read falls back to a substance check and says it is degraded
  "what a document is, and whether a list's entries were read, is told once it is read": async (state, env) => {
    const w = await world(state, env, { text: true });
    const agenda = await w.bring(AGENDA);
    const plain = await w.bring(NO_ITEM);
    const told = async (who: "ann" | "scheduler" = "ann") =>
      kindsTold(w.interpreting, await w.as(who), [agenda, plain]);
    assert.deepEqual(await told(), ["waiting", "waiting"]);
    await w.read(agenda, "text", AGENDA);
    await w.read(plain, "text", NO_ITEM);
    const [list, other] = await told("scheduler");
    assert.ok(typeof list === "object" && list !== null && typeof other === "object" && other !== null);
    assert.deepEqual([list.kind.type, list.entries, list.format.format], ["meeting_agenda", "read", "text"]);
    assert.deepEqual([other.kind.type, other.kind.why, other.entries], [null, "no_type_recognised", null]);
  },
  // canon:2x4bv8 — Why the evidence is shared and the thinking is not
  "a document the call may not see is told as one that isn't held": async (state, env) => {
    const w = await world(state, env, { text: true });
    const agenda = await w.bring(AGENDA, { limitedTo: [TIPS] });
    await w.read(agenda, "text", AGENDA);
    assert.deepEqual(kindsTold(w.interpreting, await w.as("cy"), [agenda, "INFO-2026-aaaaaaaaaaaaaaaa" as never]), [
      null,
      null,
    ]);
    assert.notEqual(kindsTold(w.interpreting, await w.as("bo"), [agenda])[0], null);
  },
  // canon:arfq6z — What each level's looks record
  // canon:6wqsfr — "No reader exists" is recorded as a condition of its own, and never as a look that found nothing
  "each run of a kind's reader is a look, one with no reader too, and what a document names is known of": async (
    state,
    env,
  ) => {
    const w = await world(state, env, { text: true });
    for (const [words, how, condition] of [
      [AGENDA, "present", null],
      [NO_ITEM, "looked_indeterminate", "no_reader"],
    ] as const) {
      const document = await w.bring(words);
      await w.read(document, "text", words);
      const asked = { level: "meaning", part: "looked", after: null, limit: 9 };
      const { entries } = await w.done("ann", readFrontier, asked);
      const looked = (entries.items as readonly FrontierLooked[]).find(
        ({ latest }) => latest.subject.kind === "capture" && latest.subject.capture === w.digests.get(document),
      );
      assert.deepEqual([looked?.latest.state, looked?.latest.condition], [how, condition]);
      assert.deepEqual(looked?.latest.detail, { code: "content_read", values: { stands: "whole" } });
      assert.deepEqual(looked?.known, [{ channel: "held", foundIn: document, throughHunch: false }]);
    }
    const { entries } = await w.done("ann", readFrontier, {
      level: "meaning",
      part: "not_looked",
      after: null,
      limit: 9,
    });
    const named = (entries.items as readonly FrontierNotLooked[]).map(({ subject }) => subject);
    assert.deepEqual(
      named.map((subject) => subject.kind === "reference" && subject.reference),
      ["Street paving"],
    );
  },
  // canon:ksyp4z — A reader that cannot run or finds nothing yields a failed reading, never an emptied document
  "a kind whose reader was given up is told so, and no document is said to have newer readers than it had": async (
    state,
    env,
  ) => {
    const w = await world(state, env, { text: true });
    const agenda = await w.bring(AGENDA);
    assert.deepEqual(kindReadersNewer(w.kinds, w.whole, [agenda]), [false]);
    await w.read(agenda, "text", AGENDA);
    w.inTransaction((tx) => landKind(w.kinds, tx, w.whole, agenda, null, null));
    const [told] = kindsTold(w.interpreting, w.whole, [agenda]);
    assert.equal(typeof told === "object" && told?.entries, "reader_failed");
    assert.deepEqual(kindReadersNewer(w.kinds, w.whole, [agenda]), [false]);
  },
  // canon:vxxwb2 — A recognizer's version changes whenever its judgment could change
  "a document read before more was left out of what is kept is found for reading again": async (state, env) => {
    const w = await world(state, env, { text: true });
    const agenda = await w.bring(AGENDA);
    await w.read(agenda, "text", AGENDA);
    const { sql } = state.storage;
    const [found] = [...sql.exec("SELECT name FROM sqlite_master WHERE type = 'table' AND sql LIKE '%judges TEXT%'")];
    sql.exec(`UPDATE "${found?.name}" SET judges = replace(judges, ' left_out@', ' before@')`);
    assert.deepEqual(kindReadersNewer(w.kinds, w.whole, [agenda]), [true]);
  },
  "a text cleared leaves nothing told, and what was found of one document lands with no other": async (state, env) => {
    const w = await world(state, env, { text: true });
    const agenda = await w.bring(AGENDA);
    await w.read(agenda, "text", AGENDA);
    const profile = await w.judge(agenda, "text", AGENDA);
    const found = await readAsKind(w.kinds, w.whole, agenda, {
      profile,
      title: null,
      pages: null,
      units: [],
      whole: true,
      takes: true,
    });
    const plain = await w.bring(NO_ITEM);
    assert.throws(() => w.inTransaction((tx) => landKind(w.kinds, tx, w.whole, plain, found, null)), TypeError);
    w.inTransaction((tx) => {
      voidText(w.landing(), tx, agenda);
      voidKind(w.kinds, tx, agenda);
    });
    assert.deepEqual(kindsTold(w.interpreting, w.whole, [agenda]), ["waiting"]);
  },
  "what stands above is registered once": async (state, env) => {
    const w = await world(state, env, { text: false });
    const above = { measured: () => false, serves: () => null };
    assert.deepEqual(registerAbove(w.kinds, above), { ok: true, value: true });
    assert.deepEqual(registerAbove(w.kinds, above), { ok: false, code: "above_registered" });
  },
});
