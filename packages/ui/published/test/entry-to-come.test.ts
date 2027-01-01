// An entry of a docket as an owner who is to sign it reads it, in the words of the docket's own page.
import assert from "node:assert/strict";
import test from "node:test";
import { codeWord } from "@civicsmith/edge-words";
import { sha256 } from "@civicsmith/kernel-grammar";
import { keysIn } from "@civicsmith/ui-shell";
import { entryToCome } from "../contract.ts";
import { fileAt } from "../src/addresses.ts";

const LETTER = sha256("a letter");
const ORIGIN = "https://city.example.org/letter";
const entry = {
  ...{ format: "civicsmith-docket/1", team: "harbor-watch", case: "CASE-2026-2k7m2p9qa3xtn6bw", entry: 8 },
  ...{ previous: null, date: "2026-10-05", edition: 2 },
  body: {
    ...{ kind: "disclosure", shelf: "listed", says: "The mayor is a cousin of ours." },
    captured: { sha256: LETTER, sealed: false, copy: null, origin: ORIGIN, grade: "B", archived: null, carried: true },
  },
};

// canon:bxjjh5 — An attested act's surface states what the signature asserts and what it does not
test("an entry to come says its kind, its edition, its words and what it carries, and leads to no file, which isn't public yet", () => {
  const view = entryToCome(entry as unknown as Parameters<typeof entryToCome>[0]);
  const [keys, text] = [keysIn(view) as readonly string[], JSON.stringify(view)];
  for (const key of [codeWord("public-docket.entry-body.kind", "disclosure"), "screen.published.edition"])
    assert.ok(keys.includes(key), key);
  for (const words of [entry.body.says, ORIGIN, LETTER]) assert.ok(text.includes(words), words);
  assert.ok(!text.includes(fileAt(LETTER)) && !keys.includes("screen.published.open-file"));
});
