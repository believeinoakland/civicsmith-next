import assert from "node:assert/strict";
import { test } from "node:test";
import { withheld, withhold } from "../src/withhold.ts";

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

// canon:mwzw51 — An AI token is a secret: a secrets manager holds and uses it, and Civicsmith's software never has access to it
test("a token written with its characters escaped, as JSON may, is kept out, and what stands beside it is given on", async () => {
  const secret = '/ab"cd+u00e';
  const quoted = JSON.stringify(secret).slice(1, -1);
  const slashed = quoted.replaceAll("/", "\\/");
  const coded = [...secret].map((c) => `\\u${c.charCodeAt(0).toString(16).padStart(4, "0")}`).join("");
  const nested = JSON.stringify(JSON.stringify(slashed).slice(1, -1)).slice(1, -1);
  for (const written of [secret, quoted, slashed, coded, coded.replaceAll("2f", "2F"), nested]) {
    const text = `{"message":"no \\\\ \\n${written}\\n${written.slice(0, -1)}"}`;
    // Of the nested form, the backslashes before the first character quote each other, and are the text's own.
    const before = written === nested ? "\\\\\\\\" : "";
    const expected = `{"message":"no \\\\ \\n${before}***\\n${written.slice(0, -1)}"}`;
    for (let at = 0; at <= text.length; at++) {
      assert.equal(await through(secret, [text.slice(0, at), text.slice(at)]), expected, `${at}`);
    }
  }
  // An escaped backslash before the token is the text's own.
  assert.equal(withheld("hf_token", "\\\\hf_token"), "\\\\***");
  assert.equal(withheld("u00abcdef", "\\\\u00abcdef"), "\\\\***");
});
