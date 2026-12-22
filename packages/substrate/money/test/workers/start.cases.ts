// Starting money, its slots and what it registers with the kernel.
import assert from "node:assert/strict";
import { dimensions } from "@civicsmith/kernel-dimension";
import { registry } from "@civicsmith/kernel-scheduler";
import { casesObject } from "@civicsmith/workers-test/cases";
import {
  flowKind,
  readFact,
  recordFact,
  registerBindingResolver,
  registerHypothesisTest,
  registerLineReader,
  registerPositionReader,
  startMoney,
} from "../../contract.ts";
import { act, document, factArgs, refusedWith, world } from "./support.ts";

export const Cases = casesObject({
  // canon:3xddsj — Periodic work runs on the one scheduler alarm, and what it marks is idempotent
  // canon:qyacpe — Following a flow is a preset of the one exploration, each hop cited and graded
  "money registers its flow kind graded and evidenced with a hub bound of 1,000, and its detectors' consumer": async (
    s,
  ) => {
    const w = await world(s);
    const entry = dimensions(w.reader).find((one) => one.owner === "@civicsmith/substrate-money");
    assert.deepEqual(entry?.relationshipKinds, [
      { name: flowKind(w.money), graded: true, hubBound: 1000, class: "evidenced" },
    ]);
    assert.equal(flowKind(w.money), "money_flow");
    assert.ok(registry(w.scheduler).some((one) => one.name === "money-detectors"));
  },

  "a second start over the same holds is refused, naming the kernel and its code": async (s) => {
    let detail: unknown = null;
    await world(s, {
      before: (_money, start) => {
        const again = startMoney(start);
        assert.equal(again.ok, false);
        if (!again.ok) detail = { code: again.code, kernel: again.kernel, kernelCode: again.kernelCode };
      },
    });
    assert.deepEqual(detail, { code: "registration_refused", kernel: "record", kernelCode: "row_kind_taken" });
  },

  "each slot takes one filler, and none once money has served a call": async (s) => {
    const w = await world(s);
    refusedWith(
      registerHypothesisTest(w.money, () => false),
      "slot_closed",
    );
    const fresh = await world(s, {
      hypothesisTest: false,
      lineReader: false,
      bindingResolver: false,
      positionReader: false,
    });
    await act(fresh, readFact, { fact: "MNY-2026-0001" });
    refusedWith(
      registerHypothesisTest(fresh.money, () => false),
      "slot_closed",
    );
    refusedWith(
      registerLineReader(fresh.money, () => false),
      "slot_closed",
    );
    refusedWith(
      registerBindingResolver(fresh.money, () => ({ ok: true, value: null })),
      "slot_closed",
    );
    refusedWith(
      registerPositionReader(fresh.money, () => null),
      "slot_closed",
    );
  },

  // canon:zz9akh — No hypothesis appears in a money fact, or in a check or detector
  "until the hypothesis test is registered every fact is refused hypotheses_unreadable": async (s) => {
    const w = await world(s, { hypothesisTest: false });
    const doc = document(w);
    refusedWith(await act(w, recordFact, factArgs(doc)), "hypotheses_unreadable");
  },
});
