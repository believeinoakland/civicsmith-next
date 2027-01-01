// At whose request the assistant raised a question, as its page says it, drawn from given readings. It needs no browser.
import assert from "node:assert/strict";
import test from "node:test";
import type { Question } from "../src/seen.ts";
import { drawn, read } from "./given.ts";

type Raised = Extract<Question["origin"], { readonly from: "machine" }>;

// canon:0m0wv0 — A machine-surfaced question looks like one wherever it is shown
// canon:5cnh6y — A hidden project's run output keeps its bytes shared and its attribution withheld
test("a question raised says once at whose request where that is told, and where it isn't says nothing of it", () => {
  const raised = (member: string | null) => {
    const origin: Raised = {
      ...{ from: "machine", run: null, askedBy: member as Raised["askedBy"] },
      ...{ instances: [], more: false, why: null, takenUp: null },
    };
    return drawn({ readings: read({ state: "surfaced", askedBy: null, origin }) });
  };
  const [named, unnamed] = [raised("zoe"), raised(null)];
  const [AT_REQUEST, PLAIN] = ["screen.question.surfaced-at-request", "screen.question.surfaced"];
  assert.equal(named.text.split('"zoe"').length - 1, 1);
  assert.ok(named.says(AT_REQUEST) && !named.says(PLAIN));
  // But for that one sentence the two pages are the same.
  assert.deepEqual(
    named.keys.map((key) => (key === AT_REQUEST ? PLAIN : key)),
    unnamed.keys,
  );
});
