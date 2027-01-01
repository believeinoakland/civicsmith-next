// What each thing that a source handed in is called on the source's page and beside another item of theirs in the inbox.
import assert from "node:assert/strict";
import test from "node:test";
import type { Reading } from "@civicsmith/ui-shell";
import { inbox } from "../src/inbox.ts";
import { source } from "../src/source.ts";
import { AT, drawn, yes } from "./drawing.ts";

const ITEM = {
  ...{ item: "INBX-1", kind: "knock", received: AT, status: "new", file: null, fileStayed: false, words: null },
  ...{ contact: null, source: "SRC-1", pseudonym: "heron", answer: null, about: null, handled: null, expunged: null },
  ...{ document: null, project: null, holdsPublication: false },
};
const file = { capture: "d", bytes: 1, name: "knock-boats.txt", mediaType: "text/plain" };
const BOATS = { ...ITEM, item: "INBX-2", file, words: "About the boats" };
const HELD = { document: "INFO-1", name: "Lease.pdf", address: null, uncaptured: null, bytes: 1 };
const given = {
  items: [
    { item: "INBX-2", document: null, at: AT },
    { item: null, document: "INFO-1", at: AT },
    { item: "INBX-3", document: null, at: AT },
  ],
  next: null,
};
const UNREAD: Reading<never> = { is: "unreached" };
const NAMED = yes({ given, each: [yes(BOATS), yes(HELD), UNREAD] });

// canon:tgj7tp — The doorbell's inbox, as members see it
// canon:8wv430 — A knocker's secret shows several knocks are one source's, and proves possession, never identity
test("each thing that came with one secret is called as the inbox or the record calls it, and one unread is said to be", () => {
  const page = drawn(source, { subject: "SRC-1", readings: { given: yes(given), givenNamed: NAMED } });
  const beside = drawn(inbox, {
    subject: "INBX-1",
    memory: { source: "SRC-1" },
    readings: { item: yes({ ...ITEM, standings: [] }), others: yes(given), othersNamed: NAMED },
  });
  for (const { text, keys } of [page, beside]) {
    for (const words of ["knock-boats.txt", "About the boats", "Lease.pdf"]) assert.ok(text.includes(words), words);
    assert.ok(keys.includes("screen.apart.given-unread"));
  }
});
