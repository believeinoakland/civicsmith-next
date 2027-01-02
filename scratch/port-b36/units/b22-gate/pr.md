# found/ai-gate: two editions of a text are asked through the exchange, as members' runs will be

The gate draws two editions of a text, asks what was done to each sentence through `found/ai-exchange` by the job of `found/ai-jobs`, and scores every sentence of both (canon `tfved1`). `JOBS_OFFERED` is empty, so nothing asks it yet: today's items, messages and measures have the same content, and `test/through.test.ts` shows that an offered job leaves every other item as it was. The 24 approved rules are unchanged. No AI was asked anything.

- **Contract of `found/ai-gate`:** `GateJob`, `HandedToJob`, `Through`, `AsksThrough`, `Anew`; `drawSet` and `redrawSet` take a `Through`; `nextTurn` may give an `Anew`, a conversation of its own; `Item.through`, `ItemSet.through`, `PartMeasure.throughExchange`.
- **Contract of `fleet/agent`:** `exchangeTold`, what a job's step is told, and `THROUGH_OFFERED`, what every test of an AI hands to the gate.
- **`fleet/ai-tester`** sends each such message without the one before it; its image holds the two packages.
- **Flaw `ns711nf6g`, on `4p2ssf`:** in `changes`, a `was` that stands in the first edition as it is, or a `now` in the second, is the paper's and counts neither as a verdict nor as a refusal. Words added to it, words of the other edition, a verdict that stands nowhere, a piece cut out behind its "not", and the same words in a text, a note or a thing raised still count.

## Decided (the session's, technical; none of it Bob's words)

1. **An item is right only as a whole:** each sentence of both editions has its label and its partner. *Tradeoff:* one slip among up to 30 answers fails the item, and the figure doesn't say how near it was; the answers kept do.
2. **A sentence of the second edition is scored by which one it stands for.** Else an AI could say of a sentence that it stands for one that is gone, and pass.
3. **Only plain changes count** (item 1355): a value, a direction, a "not", who does it, "may" and "shall". "Reworded" is only an amount or a length of time in figures and in words. *Tradeoff:* an AI that takes another real rewording for a change isn't found here.
4. **What an AI leaves open** is held to today's rules on verdicts and figures, and doesn't make a right label wrong.
5. **`GATE_VERSION` is now "<items>-<scoring>.<words>": `35-2.1-1d8658de72a53e17`.** What stands behind the dot is `INSTRUCTIONS_VERSION` whole, whose own first sign is the "1" of the old `35.1-...`. So there was no number for a change of the scoring alone, and raising the 35 would have drawn other items. *Tradeoff:* results made at the old version join none made now, as with any change of a word.
6. **`throughExchange` stands wherever the set asks a part so, also as 0 of 0.** Else two tests of one set would differ in it only because one of them was cut short, and couldn't be joined. A measure with it and one without are never joined.
7. **A job that no form asks stops the draw.** So one that joins `JOBS_OFFERED` without items stops `ci`.
8. **`exchangeTold` answers for all five jobs,** since the version then moves once. For two of them it has a step that sorts, with twelve rules, as they were tried.
9. **The size told beforehand** counts each later message as three times the first. Six are the most, but an exchange that brings nothing better ends sooner.
10. **The deposit for a key is $20 to $190,** not thousands.

## Canon texts for Arch

- To cite, and cited: `tfved1` (`src/through.ts`, `throughExchange`, `GateJob`, `Through`), `4p2ssf` (`isItsOwn`), `3axwg0` (`THROUGH_OFFERED`). No text of the canon changes by this.
- `yjrk1d` could say: "It asks through the exchange only jobs whose right answers a program knows." That evidence and a rule beside the record aren't among them stands nowhere in the canon yet.
- The third condition before another account is offered stands on `ai-exchange-first-jobs.md`, section 6. `3axwg0` may take it up.

## Notices

- Met: `ns711nf6g`. `nrr5xc5x1` and `n3xmthrxa` are met for two editions alone and stay open for a table and another account.

## Old cases changed

`set.test.ts`, `asking.test.ts` and `support.ts` of the gate, `found.test.ts` and `world.ts` of the tester, and `support.ts` of the scorer: one argument more, and a helper that takes an answer of `nextTurn` as one conversation. No expectation of an old case changed. `edge/words`: two new types that nobody meets.

New: `test/through.test.ts`, `test/copied.test.ts`, `fleet/agent/test/exchange-told.test.ts`, and `fleet/ai-tester/test/anew.test.ts`, which runs in `ci` alone. The first three passed at their only run.

## A run on a stand-in, for Arch

One file in a scratch folder: `node run.mjs <the folder of a checkout>`. It asks no AI. This file itself wasn't run; `test/through.test.ts` takes the same steps with the same right answers.

```js
import { createHash } from "node:crypto";
const at = process.argv[2];
const gate = await import(`${at}/packages/found/ai-gate/contract.ts`);
const { exchangeTold, instructionsFor } = await import(`${at}/packages/fleet/agent/contract.ts`);
const sha256 = (text) => createHash("sha256").update(text).digest("hex");
const through = { jobs: ["two_editions"], handed: (part, job) => ({ rules: exchangeTold(part, job) }) };
const drawn = gate.drawSet("a secret of at least 32 characters, never one in use", 10, sha256, instructionsFor, through);
const items = drawn.set.items.filter((item) => item.through !== undefined);
// The stand-in: it knows the answers. Whoever asks an AI puts its reply here: `told` and `text` are one conversation of its own.
const ask = (item, { told, text }) => {
  const form = text.slice(text.lastIndexOf("exactly these fields:"));
  const { labels } = drawn.answers.expects[item.id][0];
  const said = Object.entries(labels).filter(([id]) => form.includes(`"${id}"`)).map(([id, label]) => {
    const [first, as = null] = label.split(" ");
    return [id, id.startsWith("E") ? { label: first, as, was: null, now: null } : (as ?? first)];
  });
  return JSON.stringify(Object.fromEntries(said));
};
const runs = items.map((item) => {
  const replies = [];
  for (let next; (next = gate.nextTurn(item, replies)) !== null; )
    replies.push({ text: ask(item, next), calls: [], stopped: "finished", model: null, input: null, output: null, ms: null });
  return { item: item.id, time: 0, replies, cut: null };
});
for (const [n, item] of items.entries())
  console.log(item.id, runs[n].replies.length, gate.scoreItem(item, drawn.answers.expects[item.id], [runs[n]]).shown);
console.log(gate.measure(drawn.set, drawn.answers, runs, []).measure.parts.case_account);
```

`runs` holds all that is needed to make every message and every code again. In the measure `unfinished` counts the part's items of the old way, which weren't asked. To ask a real AI, `ask` is what changes; no AI is asked before Bob says so (item 1337).

🤖 Generated with [Claude Code](https://claude.com/claude-code)

https://claude.ai/code/session_01RAN5ekyGjxgZcNDsUfBhyc
