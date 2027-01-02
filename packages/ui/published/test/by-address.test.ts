// What the public page calls a document that came without a title, as a page fetched from a site does.
import assert from "node:assert/strict";
import test from "node:test";
import { say } from "@civicsmith/edge-words";
import { type Phrase, together } from "@civicsmith/ui-shell";
import { materialTitle } from "../contract.ts";
import { documentCalled } from "../src/cites.ts";
import { readAlone } from "../src/rules.ts";

const ORIGIN = "https://port.example.gov/notice";
const took = { who: { named: "Civicsmith" }, did: "took it in", at: "2026-12-14T21:30:00.000Z" };
const SHA = "a".repeat(64);
type Held = Parameters<typeof materialTitle>[0];
const held = (some: object = {}): Held =>
  ({ sha256: SHA, title: null, origin: ORIGIN, custody: [took], ...some }) as unknown as Held;
const inWords = (one: Held): string => {
  const title = materialTitle(one);
  return typeof title === "string" ? title : say(title as Exclude<Phrase, string>, null);
};

// canon:bas156 — Published case
// canon:yt47r5 — A detail about a source is shown only by consent or if already public
test("a document with no title is called by the address that the case gives and the day it was taken in, and no other is", () => {
  const byDay = `${ORIGIN}, as the team took it in on December 14, 2026 (UTC)`;
  assert.equal(inWords(held()), byDay);
  assert.equal(inWords(held({ custody: [{ ...took, at: "2026-12-14" }] })), byDay);
  assert.equal(inWords(held({ custody: [{ ...took, at: null }] })), ORIGIN);
  assert.equal(inWords(held({ title: "Minutes" })), "Minutes");
  // An unnamed source's paper: the case gives no address, and its day isn't told here.
  const unnamed = { origin: null, custody: [{ who: "unrecorded", did: "handed it over", day: "2026-12-14" }] };
  assert.equal(inWords(held(unnamed)), say("screen.published.untitled"));
});

test("it is called so where a sentence rests on it and where its words are read", () => {
  const facts = { findings: [], chain: [], materials: [held({ source: { named: "The Port" } })] };
  assert.ok(JSON.stringify(documentCalled(facts as never, SHA)).includes(ORIGIN));
  const passage = { document: SHA, extent: { kind: "pdf-page", ref: "page 1", page: 0 } };
  const read = { passage, words: "I cancel the contract.", text: "own" };
  const view = readAlone({ facts, gone: new Set(), published: false } as never, read as never);
  assert.ok(JSON.stringify(together(view)).includes(ORIGIN));
});
