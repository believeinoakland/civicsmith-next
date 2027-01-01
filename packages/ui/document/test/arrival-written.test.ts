// What the page of a document shows of each time it came in: what was written of it then, and who gave it; and what a
// member may say of that. It needs no browser.
import assert from "node:assert/strict";
import test from "node:test";
import { AT, BROUGHT, drawn, yes } from "./drawing.ts";

const CLERK = "the Town Clerk's office";
const WROTE = { gave: null, from: CLERK, custody: "only me", made: null };
const ARRIVED = {
  ...{ document: BROUGHT.document, arrived: AT, own: true },
  ...{ gave: "unstated", source: null, office: null, wrote: WROTE },
};
const shown = (arrival: object, memory: object = {}) =>
  drawn(BROUGHT, {
    readings: {
      arrivals: yes({ arrivals: [{ ...ARRIVED, ...arrival }], originUnseen: false }),
      sourceParts: yes({ copies: [] }),
    },
    memory,
  });

// canon:170x29 — An upload requires the member's statement of where the file came from
// canon:y8kt8x — A record a member makes or obtains in person is original evidence, with a chain of custody
test("whoever sees a document reads what was written as it came in, and who gave it, in words that are true of an office", () => {
  const unsaid = shown({ own: false });
  assert.ok(unsaid.text.includes(CLERK) && unsaid.text.includes("only me"));
  assert.ok(unsaid.keys.includes("screen.document.giver-unstated") && !unsaid.acts.has("record_giver"));
  const person = shown({ wrote: { ...WROTE, gave: "person" } });
  assert.ok(person.keys.includes("screen.document.giver-a-person"));
  assert.ok(!person.keys.includes("screen.document.giver-unstated"));
  const office = shown({ gave: "office", office: "the County Recorder", wrote: null });
  assert.ok(office.keys.includes("screen.document.given-by-office") && office.text.includes("the County Recorder"));
  assert.ok(!office.keys.includes("screen.document.wrote-then"));

  const made = { at: AT, deviceOrSetting: "my phone", attestation: "I took it at the pier." };
  const photo = shown({ gave: "no_one", wrote: { ...WROTE, from: null, made } });
  assert.ok(photo.text.includes("my phone") && photo.text.includes("I took it at the pier."));
  assert.ok(!photo.keys.includes("screen.document.wrote-from"));
  // canon:j3d8gp — A copy is put back without its source part where nobody opens it, and members are told what is missing
  const stayed = shown({ wrote: "not_carried" });
  assert.ok(stayed.keys.includes("sources.not_carried") && !stayed.keys.includes("screen.document.wrote-then"));
});

// canon:d5fzkw — Source and disclosure
// canon:jszacq — Nothing is preselected, and no reason or justification is ever prefilled
test("who gave it is said in one of four answers, of the document that it is an arrival of, and a source by its whole id", () => {
  const open = { open: { is: "arrival" as const, at: AT } };
  const { acts, keys } = shown({ document: "INFO-2" }, open);
  assert.ok(keys.includes("screen.document.came-in-another") && !acts.has("mark_paid_result"));
  const said = (giver: string | null, typed: Readonly<Record<string, string>> = {}) =>
    acts.get("record_giver")?.args({
      chosen: () => giver,
      typed: (name: string) => typed[name] ?? "",
      reason: "I was there",
    });
  const as = (giver: unknown) => ({ document: "INFO-2", arrived: AT, giver, reason: "I was there" });
  assert.deepEqual(said(null), { missing: "screen.document.giver-needed" });
  assert.deepEqual(said("office"), { missing: "screen.document.giver-office-needed" });
  assert.deepEqual(said("office", { "giver-office": ` ${CLERK} ` }), as({ office: CLERK }));
  assert.deepEqual(said("no_one"), as("no_one"));
  assert.deepEqual(said("someone_new"), as("someone_new"));
  assert.deepEqual(said("source"), { missing: "screen.document.giver-page-needed" });
  const source = "SRC-2027-sxdlobgi7ox88hli";
  for (const given of [source, `https://team.example.org/app/source/${source}`, `/app/source/${source}?x=1`])
    assert.deepEqual(said("source", { "giver-page": given }), as({ source }));
});
