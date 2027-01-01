// What Anthropic's form sends back of an answer that has a text of nothing in it, which the provider won't take again,
// and thinking after that text, which is bound to it.
import assert from "node:assert/strict";
import { test } from "node:test";
import { ADAPTERS } from "../contract.ts";

const adapter = ADAPTERS.find(({ name }) => name === "anthropic-messages") ?? assert.fail("the form is not there");
/** What is sent back of an answer of these blocks. */
function kept(stop_reason: string, ...content: readonly object[]) {
  const got = adapter.read({
    by: "request",
    status: 200,
    headers: { date: "Fri, 01 Jan 2027 10:00:00 GMT" },
    body: JSON.stringify({ content, stop_reason }),
  });
  return "kept" in got ? got.kept : assert.fail(JSON.stringify(got));
}
const back = (...content: readonly object[]) => [{ role: "assistant", content }];

test("what was thought after a text of nothing isn't sent back, and what was thought before it is", () => {
  const first = { type: "thinking", thinking: "", signature: "s1" };
  const second = { type: "thinking", thinking: "", signature: "s2" };
  const hidden = { type: "redacted_thinking", data: "d" };
  const empty = { type: "text", text: "" };
  const hello = { type: "text", text: "Hello." };
  const use = { type: "tool_use", id: "toolu_1", name: "find_documents", input: {} };
  assert.deepEqual(kept("tool_use", first, empty, second, use), back(first, use));
  assert.deepEqual(kept("tool_use", first, hello, second, use), back(first, hello, second, use));
  assert.deepEqual(kept("end_turn", empty, hidden, hello), back(hello));
});
