// A refusal of a file for a lawyer, as the browser that followed the link to it shows it.
import assert from "node:assert/strict";
import { test } from "node:test";
import type { FileRefusedWords } from "../contract.ts";
import { inWords } from "../src/file-refused.ts";

const WORDS = {
  title: "No file",
  codes: { file_part_unknown: ["No such <part>.", "You have it all."], failed: ["It failed.", "Try again."] },
  back: "Back",
} as unknown as FileRefusedWords;
const refusalOf = (code: string) =>
  new Response(JSON.stringify({ ok: false, code }), {
    headers: { "content-type": "application/json; charset=utf-8", "set-cookie": "session=; Max-Age=0" },
  });
const asks = (kind: string, accept: string) =>
  new Request(`https://team.example.org/api/files/${kind}?asked=%7B%7D`, { headers: { accept } });
const PAGE = "text/html,application/xhtml+xml,*/*;q=0.8";

// canon:ktanx7 — Refusals teach: what is wrong, why, in the member's own terms
test("a refusal of either file is a page with what is so and a way back, and any other answer stays as it is", async () => {
  for (const kind of ["lawyers_file", "my_lawyers_file"]) {
    const said = await inWords(WORDS, asks(kind, PAGE), refusalOf("file_part_unknown"));
    const page = await said.text();
    assert.ok(page.includes("<p>No such &lt;part&gt;.</p><p>You have it all.</p>"));
    assert.ok(page.includes('<a href="/app/litigation-hold">Back</a>'));
    assert.match(said.headers.get("content-type") ?? "", /^text\/html/u);
    assert.equal(said.headers.get("set-cookie"), "session=; Max-Age=0");
  }
  const unworded = await inWords(WORDS, asks("lawyers_file", PAGE), refusalOf("toString"));
  assert.ok((await unworded.text()).includes("It failed."));

  const code = refusalOf("file_part_unknown");
  const file = new Response("sealed", { headers: { "content-type": "application/octet-stream" } });
  assert.equal(await inWords(WORDS, asks("lawyers_file", "*/*"), code), code);
  assert.equal(await inWords(WORDS, asks("original", PAGE), code), code);
  assert.equal(await inWords(null, asks("lawyers_file", PAGE), code), code);
  assert.equal(await inWords(WORDS, asks("lawyers_file", PAGE), file), file);
});
