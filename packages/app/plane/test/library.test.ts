// That the program knows Civicsmith's own wizards by the text that the interface offers, which no type can hold: neither
// can import the other.
import assert from "node:assert/strict";
import { test } from "node:test";
import { canonicalJson, sha256 } from "@civicsmith/kernel-grammar";
import { libraryTexts } from "@civicsmith/ui-wizards";
import { LIBRARY } from "../src/library.ts";

// canon:6axazg — Two libraries of wizards, and three that are required
test("each of Civicsmith's own wizards is known by the digest of the text it is offered with", () => {
  const offered = libraryTexts().map(({ wizard, body }) => ({ wizard, digest: sha256(canonicalJson(body)) }));
  assert.deepEqual(LIBRARY, offered, `src/library.ts is to hold: ${JSON.stringify(offered)}`);
});
