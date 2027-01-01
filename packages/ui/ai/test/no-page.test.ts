// What is said of a proposal of the assistant's that no page takes up yet, or for a part alone. It needs no browser.
import assert from "node:assert/strict";
import test from "node:test";
import { codeWord } from "@civicsmith/edge-words";
import { keysIn } from "@civicsmith/ui-shell";
import { madeShown } from "../src/conversation.ts";
import type { Shown } from "../src/keeper.ts";
import { run } from "./given.ts";

const LEADS = "screen.assistant.a-question";
const SAID = ["no-page", "figures-says", "offices-says", "steps-says"].map((part) => `screen.assistant.${part}`);
const UNTOLD: string = codeWord("assistant", "not_known");
/** What is said of the proposals of one act, of work over a question: the kind's name, the way to the question, and why
 *  nobody can take them up. */
function told(by: string, ...as: readonly unknown[]): readonly string[] {
  const made = as.map((one) => ({ by, as: one })) as unknown as Shown["made"];
  const view = madeShown(
    { ...run("INQ-1", { state: "ended" }), made },
    { names: {}, known: { catalog: null, language: "en", projects: [] } },
  );
  assert.ok(view !== null);
  const keys: readonly string[] = keysIn(view);
  return [
    ...new Set(
      keys.filter(
        (key) => key.startsWith("screen.project-aside.") || key === LEADS || key === UNTOLD || SAID.includes(key),
      ),
    ),
  ].toSorted();
}

// canon:b386fv — One accepting act covers every kind of proposal, and the record keeps how it was taken up
test("a proposal that no page takes up is said to have none, and nobody is led to where it isn't shown", () => {
  const proposal = { proposal: "PRP-1" };
  assert.deepEqual(told("propose_to_time", proposal), ["screen.assistant.no-page", "screen.project-aside.dates"]);
  // One with a page for a part keeps the way there.
  assert.deepEqual(
    told("propose_to_money", proposal, "not_known"),
    [UNTOLD, LEADS, "screen.assistant.figures-says", "screen.project-aside.figures"].toSorted(),
  );
  assert.deepEqual(told("propose_for_action", proposal), [LEADS]);
});
