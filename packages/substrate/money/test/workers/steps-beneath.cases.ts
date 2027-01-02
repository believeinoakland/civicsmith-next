// A figure read from another rests on the one at the end of its chain, however many facts lie between.
import assert from "node:assert/strict";
import { casesObject } from "@civicsmith/workers-test/cases";
import { type FigureInText, readFact, registerFigureReader } from "../../contract.ts";
import { document, fact, looked, value, world } from "./support.ts";

const LACKS_AMOUNT: FigureInText = { amount: false, period: true };

export const Cases = casesObject({
  // canon:s9p9w3 — Words or a day that a member enters from a passage are held against its text, and told as the document's own only where they were found there
  // canon:qqjv86 — A money fact's grade has two parts: the reading and the parties
  "a figure 40 facts above a passage is told what was found there, by that reading's grade and with its words": async (
    s,
  ) => {
    const w = await world(s, { before: (money) => value(registerFigureReader(money, async () => LACKS_AMOUNT)) });
    const doc = document(w);
    let top = await fact(w, doc);
    for (let step = 0; step < 40; step++) top = await fact(w, doc, { source: { fact: top } });

    const { fact: told } = await looked(w, readFact, { fact: top }, w.ctx.assistant);
    assert.deepEqual(told.beneath, LACKS_AMOUNT);
    assert.deepEqual(told.grade.reading, { scale: "capture", letter: "C" });
    assert.deepEqual([told.membersOnly, told.figure.asRead], [undefined, "$1,000.00"]);
  },
});
