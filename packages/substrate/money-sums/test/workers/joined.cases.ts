// What is counted over figures of two events that turned out to be one, and were joined.
import assert from "node:assert/strict";
import { mergeEvents, withdrawEvent } from "@civicsmith/substrate-time";
import { casesObject } from "@civicsmith/workers-test/cases";
import { contractMoneyReader, reconcile, summable } from "../../contract.ts";
import { document, entity, event, fact, looked, value, type World, world, wrote } from "./support.ts";

const join = (w: World, keep: string, absorb: string) =>
  wrote(w, mergeEvents, { keep, absorb, reason: "They are one." });

export const Cases = casesObject({
  // canon:2hwcny — Two amounts that two documents seem to state of one payment aren't added until a member says whether it is one or two
  "two sources of one payment, each naming one of two events, aren't counted twice once the events are one": async (
    s,
  ) => {
    const w = await world(s);
    const [twin, kept] = [(await event(w, "payment", "2026-03-01")).id, (await event(w, "payment", "2026-03-01")).id];
    const [a, b] = [await fact(w, document(w), { concerns: [twin] }), await fact(w, document(w), { concerns: [kept] })];
    const counted = async () => {
      const sum = await looked(w, summable, { facts: [a, b], chosen: null });
      const { related } = await looked(w, reconcile, { a, b });
      if (sum.summable === "undetermined") return [sum.waitsOn.map(({ why }) => why), related];
      return [sum.summable ? [...sum.counted].sort() : null, related];
    };
    assert.deepEqual(await counted(), [[a, b].sort(), { figure: "undetermined", why: "told_apart" }]);
    await join(w, kept, twin);
    assert.deepEqual(await counted(), [["one_or_two_unsaid"], { figure: "undetermined", why: "one_or_two_unsaid" }]);
  },

  // canon:g2kmmr — What was committed on a contract is the encumbered actual money facts concerning its award, and its change orders
  "what was committed by an award is counted still once that award is joined into another": async (s) => {
    const w = await world(s);
    const contract = await entity(w, "contract", "Paving contract");
    const [twin, kept] = [
      (await event(w, "award", "2026-01-20", [contract])).id,
      (await event(w, "award", "2026-01-20", [contract])).id,
    ];
    const encumbered = { kind: "expenditure", phase: "actual", stage: "encumbered", figure: "$2,000" };
    const amount = await fact(w, document(w), { ...encumbered, concerns: [twin] });
    const committed = () => value(contractMoneyReader(w.sums).money(w.ctx.ann, contract as never, null)).committed;
    assert.deepEqual(committed().facts, [amount]);
    await join(w, kept, twin);
    assert.deepEqual(committed(), {
      sum: { value: "2000", sign: "+", precision: "exact", currency: "USD" },
      facts: [amount],
      leftOut: [],
    });
  },

  // canon:1h6fmx — A debt-service schedule is money facts read over its debt instrument
  // canon:8ghvb1 — Undetermined is a first-class answer
  "an amount is due on the day of its first event, joined into another since, though a later one was withdrawn": async (
    s,
  ) => {
    const w = await world(s);
    const bond = await entity(w, "contract", "2026 bonds");
    const [july, kept, january] = [
      (await event(w, "payment", "2026-07-01")).id,
      (await event(w, "payment", "2026-07-01")).id,
      (await event(w, "payment", "2027-01-01")).id,
    ];
    const debt = { kind: "debt", phase: "adopted", stage: null, figure: "$100", debtPart: "principal" };
    await fact(w, document(w), { ...debt, concerns: [bond, july, january] });
    await join(w, kept, july);
    await wrote(w, withdrawEvent, { event: january, reason: "I read the wrong line." });
    const { rows, undated } = value(contractMoneyReader(w.sums).debtService(w.ctx.ann, bond as never, null));
    assert.deepEqual([rows.map(({ due }) => due.value), undated], [["2026-07-01"], []]);
  },
});
