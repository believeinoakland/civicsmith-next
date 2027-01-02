// That a question of the team's is found to begin from, by its words. It needs no browser. No act is pressed here.
import assert from "node:assert/strict";
import test from "node:test";
import { keysIn, type Reading } from "@civicsmith/ui-shell";
import { type Chosen, choosing, lookedFor } from "../src/choosing.ts";
import type { Answer } from "../src/ops.ts";

const LANE = { lane: "question_reading", searched: true, of: "records", looked: "whole", next: null };
const HIT = { record: "INQ-1", type: "inquiry", shown: [{ part: "words", value: "Was the fee past the limit?" }] };

// canon:h231mb — One search answers in lanes, each in its own order, with no ranking or total across them
test("a question is looked for among questions, and chosen by its id and its words", () => {
  const asked = JSON.stringify(lookedFor({ for: "from", words: "fee" }, ["question_reading"]));
  assert.ok(asked.includes('"lanes":["question_reading"]'), asked);
  const found = { lanes: [{ ...LANE, hits: [{ key: "k", found: HIT }] }], documents: [], observations: [] };
  const chosen: (Chosen | null)[] = [];
  const view = choosing({
    ...{ name: "from", label: "screen.find.look", chosen: null, looking: { for: "from", words: "fee" } },
    found: { is: "read", value: found as unknown as Answer<"search"> } satisfies Reading<Answer<"search">>,
    look: () => undefined,
    choose: (one) => void chosen.push(one),
  });
  assert.ok((keysIn(view) as readonly string[]).includes("screen.find.choose-it"));
  JSON.stringify(view, (_, at: unknown) => {
    const one = at as { is?: string; options?: { key?: string; does?: (given: object) => void } } | null;
    if (one?.is === "press" && one.options?.key?.startsWith("from-INQ-1")) one.options.does?.({});
    return at;
  });
  assert.deepEqual(chosen, [{ id: "INQ-1", name: "Was the fee past the limit?", place: null }]);
});
