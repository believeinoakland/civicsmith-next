// The name of a need, which stays while the need says the same.
import assert from "node:assert/strict";
import { test } from "node:test";
import type { Need } from "../contract.ts";
import { inOrder, keyed } from "../src/needs.ts";

// canon:k57r2b — Condition
test("a need keeps its key though its flow was defined anew with its stages in another order", () => {
  const need = {
    ...{ needs: "flow", progression: "purchase", of: "ENT-2026-1", through: null, ofKind: null, amount: null },
    ...{ stages: ["award", "invoice"], letter: null, share: 100 },
  } as unknown as Extract<Need, { needs: "flow" }>;
  const under = (stages: readonly string[]) => keyed(inOrder(need, need.progression, need.of, stages));
  const [before, now] = [under(["award", "invoice"]), under(["invoice", "award"])];
  assert.deepEqual([now.key, "stages" in now && now.stages], [before.key, ["invoice", "award"]]);
});
