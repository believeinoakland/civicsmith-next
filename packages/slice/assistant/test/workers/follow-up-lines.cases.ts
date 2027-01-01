// A question after one that was answered from a page with line breaks in its sentence, as the papers of an office have them.
import assert from "node:assert/strict";
import type { SaidBefore } from "@civicsmith/slice-run-kinds";
import { casesObject } from "@civicsmith/workers-test/cases";
import { TIPS } from "@civicsmith/world";
import { quoteRun } from "../../contract.ts";
import { names, onRecord } from "./on-record.ts";

// The second line goes on with the first, so that both are one sentence.
const COST = "Under contract C-7731 the vendor Bly is\npaid $189,500 in all.";
const ON_ONE_LINE = "Under contract C-7731 the vendor Bly is paid $189,500 in all.";
const END = "Contract C-7731 ended on 3 May 2051.";

export const Cases = casesObject({
  // canon:b7szx9 — Five jobs are asked through the exchange first: a rule beside the record, another account, two editions of a text, a table, and evidence for and against a claim
  "a quote with its page's line breaks goes along, and its line is told as shown before": async (state, env) => {
    const { w, how, begin, held, desk, ordered, did, result } = await onRecord(state, env, [
      { name: "Contract", pages: [COST] },
      { name: "Notice", pages: [END] },
    ]);
    const found = { "cost*": [0], [`"${ON_ONE_LINE}"`]: [0], '"C-7731"': [0, 1] };
    Object.assign(how, { total: 100, found });
    const asked = "What does it cost?";
    const run = await begin({ asked: { is: "ask", words: asked, before: [] } });
    assert.deepEqual(await desk.next(held(run), did(await ordered(run), names("all", ["P1.1"]))), { halt: true });

    // As the panel makes them out of the answer.
    const quotes = result(run).sentences.flatMap(({ rests }) =>
      rests.flatMap((one) => (one.on === "words" ? [{ document: String(one.document), quote: one.quote }] : [])),
    );
    assert.deepEqual(
      quotes.map(({ quote }) => quote),
      [COST],
    );
    const said: readonly SaidBefore[] = [
      { by: "member", words: asked, run },
      { by: "assistant", words: COST, run, quotes },
    ];
    const order = await ordered(await begin({ asked: { is: "ask", words: "And when did it end?", before: said } }));
    for (const line of ["The lines shown for it: P1.1.\n", `P1.1 ${ON_ONE_LINE}`, `P2.1 ${END}`])
      assert.ok(String(order.asked).includes(line), line);

    // A draft in parts is told with an empty line between them, and so goes along too.
    const parts: readonly SaidBefore[] = [{ by: "assistant", words: "Was it paid?\n\nWho paid it?", run }];
    const { cannot } = await w.done("ann", quoteRun, {
      ...{ over: { kind: "project", item: TIPS }, bounds: null, remakes: null, agreed: [] },
      asked: { is: "ask", words: "Which is clearer?", before: parts },
    });
    assert.equal(cannot, null);
  },
});
