// The page by which a lawyer opens a locked file, as a release has it.
import assert from "node:assert/strict";
import { rm } from "node:fs/promises";
import { join } from "node:path";
import { test } from "node:test";
import { LAWYERS_PAGE_WORDS } from "@civicsmith/edge-words";
import { lawyersPage } from "../src/lawyers-page.ts";
import { madeUp } from "./support.ts";

// canon:91ph0h — `found/lawyer-file`: the sealed file for a lawyer, and the page that opens it
test("the page has one place for the sealed pages and the whole licences of others' code, and isn't built without one", async () => {
  const packages = await madeUp();
  const made = await lawyersPage(packages);
  const page = made.ok ? new TextDecoder().decode(made.bytes) : assert.fail(JSON.stringify(made));
  assert.equal(page.split("<!--sealed-->").length, 2);
  assert.ok(page.includes("<script>/*\nmade-up-locks\n\nMay be given along\nwith “these” words alone.\n*/\n"));
  assert.ok(page.includes(JSON.stringify(LAWYERS_PAGE_WORDS.opening).slice(1, -1)));

  await rm(join(packages, "dist/bundler/node_modules/made-up-locks/LICENSE"));
  const refused = await lawyersPage(packages);
  assert.deepEqual(refused.ok ? null : [refused.code, refused.program], ["build_failed", "lawyers-page"]);
});
