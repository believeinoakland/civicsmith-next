// That a question of the team's is found to be drawn on: it is asked of the lane that answers questions, and offered by its
// words. It needs no browser. No act is pressed here.
import assert from "node:assert/strict";
import test from "node:test";
import { keysIn, said } from "@civicsmith/ui-shell";
import { choosing, type Found, lookedFor } from "../src/looking.ts";
import { yes } from "./drawn.ts";

const LANE = { lane: "question_reading", searched: true, of: "records", looked: "whole", next: null };
const HIT = { record: "INQ-1", type: "inquiry", shown: [{ part: "words", value: "Was the fee past the limit?" }] };

// canon:h231mb — One search answers in lanes, each in its own order, with no ranking or total across them
test("a question from elsewhere is looked for among questions and offered by its words, but for one that is there already", () => {
  for (const what of ["question", "selected"] as const)
    assert.ok(JSON.stringify(lookedFor({ for: what, words: "fee" }, () => 0)).includes('"question_reading"'), what);
  const found = { lanes: [{ ...LANE, hits: [{ key: "k", found: HIT }] }], documents: [], observations: [] };
  const shown = (already: readonly string[]) => {
    const taken: string[] = [];
    const view = choosing({
      ...{ of: "question", label: "screen.find.look", looking: { for: "question", words: "fee" } },
      ...{ found: yes(found as unknown as Found), already, look: () => undefined },
      take: (id) => {
        taken.push(id);
        return said("screen.find.choose-it");
      },
    });
    assert.ok(JSON.stringify(view).includes("Was the fee past the limit?"));
    assert.ok((keysIn(view) as readonly string[]).includes("screen.find.kind-question"));
    return taken;
  };
  assert.deepEqual([shown([]), shown(["INQ-1"])], [["INQ-1"], []]);
});
