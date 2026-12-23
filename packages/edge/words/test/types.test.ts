// What the compiler refuses. Each line marked as an error is one: were it not, the type-check would fail.

import assert from "node:assert/strict";
import { test } from "node:test";
import { type CodeIn, codeWord, say } from "../contract.ts";
import { type Codes, vocabulary } from "../src/bind.ts";

type State = "open" | "closed" | "row";

// canon:19f91f — Packages return codes; words are bound only at the edge, and a refusal is a code, never an exception
test("a code with no words, and words for no code, do not compile", () => {
  const whole = vocabulary<State, { row: "shape" }>()({ open: "Open", closed: "Closed" });
  assert.deepEqual(Object.keys(whole.words), ["open", "closed"]);
  // @ts-expect-error A code of the package has no words.
  vocabulary<State, { row: "shape" }>()({ open: "Open" });
  // @ts-expect-error The package has no such code.
  vocabulary<State, { row: "shape" }>()({ open: "Open", closed: "Closed", ajar: "Ajar" });
  // @ts-expect-error A code whose words stand elsewhere is not said to be there.
  vocabulary<State, { row: "shape" }, { looks: readonly ["closed"] }>()({ open: "Open" });
  const shared = vocabulary<State, { row: "shape" }, { looks: readonly ["closed"] }>()(
    { open: "Open" },
    { looks: ["closed"] },
  );
  assert.deepEqual(shared.elsewhere, { looks: ["closed"] });
});

test("text that is not listed is no code, and a list's items are", () => {
  type Name = string & { readonly brand: "Name" };
  const codes: Record<Codes<Name | "one" | readonly ("two" | Name)[] | number | null>, true> = { one: true, two: true };
  assert.deepEqual(Object.keys(codes), ["one", "two"]);
});

test("a screen asks only for a code its vocabulary has, and for a sentence by a key that is held", () => {
  const state: CodeIn<"standing"> = "running";
  assert.equal(codeWord("standing", state), "standing.running");
  // @ts-expect-error No such code.
  assert.throws(() => codeWord("standing", "asleep"));
  // @ts-expect-error No such vocabulary.
  assert.throws(() => codeWord("sitting", "running"));
  // @ts-expect-error No such sentence.
  assert.throws(() => say("screen.no.such"));
});
