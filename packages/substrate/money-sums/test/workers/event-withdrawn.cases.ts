// When an amount of a debt is due once the event that gave its day was withdrawn, as recorded by mistake.
import assert from "node:assert/strict";
import { withdrawEvent } from "@civicsmith/substrate-time";
import { casesObject } from "@civicsmith/workers-test/cases";
import { contractMoneyReader } from "../../contract.ts";
import { document, entity, event, fact, value, world, wrote } from "./support.ts";

export const Cases = casesObject({
  // canon:1h6fmx — A debt-service schedule is money facts read over its debt instrument
  // canon:8ghvb1 — Undetermined is a first-class answer
  "an amount isn't said to be due on the day of a later event that it concerns, since the first was withdrawn": async (
    s,
  ) => {
    const w = await world(s);
    const bond = await entity(w, "contract", "2026 bonds");
    const july = (await event(w, "payment", "2026-07-01")).id;
    const january = (await event(w, "payment", "2027-01-01")).id;
    const debt = { kind: "debt", phase: "adopted", stage: null, figure: "$100", debtPart: "principal" };
    const amount = await fact(w, document(w), { ...debt, concerns: [bond, july, january] });
    const schedule = () => {
      const { rows, undated } = value(contractMoneyReader(w.sums).debtService(w.ctx.ann, bond as never, null));
      return [rows.map(({ due }) => due.value), undated];
    };
    assert.deepEqual(schedule(), [["2026-07-01"], []]);
    await wrote(w, withdrawEvent, { event: july, reason: "I read the wrong line." });
    assert.deepEqual(schedule(), [[], [{ fact: amount, why: "no_dated_event" }]]);
  },
});
