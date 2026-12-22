import assert from "node:assert/strict";
import { test } from "node:test";
import { withhold } from "../src/withhold.ts";

async function through(secret: string, chunks: readonly string[]): Promise<string> {
  const source = new ReadableStream<Uint8Array>({
    start(controller) {
      for (const chunk of chunks) controller.enqueue(new TextEncoder().encode(chunk));
      controller.close();
    },
  });
  return new Response(source.pipeThrough(withhold(secret))).text();
}

// canon:mwzw51 — An AI token is a secret: a secrets manager holds and uses it, and Civicsmith's software never has access to it
test("a token is kept out of an answer wherever its chunks divide it, and every other byte is given on", async () => {
  // Its beginning comes again inside it, so a match that fails part of the way may still hold the start of a true one.
  const secret = "abcabcabd";
  const text = `é${secret}abcab${secret}abcabcabc${secret}${secret.slice(0, 8)}`;
  const expected = text.replaceAll(secret, "***");
  for (let one = 0; one <= text.length; one++) {
    for (let two = one; two <= text.length; two++) {
      const chunks = [text.slice(0, one), text.slice(one, two), text.slice(two)];
      assert.equal(await through(secret, chunks), expected, `${one}, ${two}`);
    }
  }
});
