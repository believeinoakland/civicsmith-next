// A filing whose entry was taken back, an entry an owner is to sign in plain words, and what things on a docket are called.
import assert from "node:assert/strict";
import test from "node:test";
import { codeWord } from "@civicsmith/edge-words";
import { docket } from "../src/docket.ts";
import { heldCalled, materialCalled } from "../src/parts.ts";
import { AT, drawn, yes } from "./drawn.ts";

const CASE = "CASE-2026-2k7m2p9qa3xtn6bw";
const states = {
  ...{ case: CASE, edition: 1, kind: "disclosure", says: "The mayor is a cousin of ours.", drafted: null },
  ...{ origin: null, printed: null, reason: "It was found since." },
};
const filing = (some: object = {}) => ({
  ...{ filing: "DFIL-1", kind: "disclosure", case: CASE, edition: 1, states, removed: null, kept: null },
  ...{ document: null, item: null, grade: null, archived: null, found: "member", by: "dev", at: AT },
  ...{ stands: { is: "to_place" }, withdrawn: null, senderUntold: false, withdrawnOnce: false, owed: true },
  ...{ lookWith: [], lookLacking: null, lookTold: [], pressure: null, project: "PROJ-1", seen: "s", history: [] },
  ...{ bars: [], contacts: null, ...some },
});
const one = (position: string, some: object = {}, memory: object = {}, readings: object = {}) =>
  drawn(docket, {
    ...{ subject: "DFIL-1", memory },
    readings: {
      filing: yes({ given: filing(some), each: [] }),
      filingStanding: yes({ given: null, each: [yes({ name: "The lease", position })] }),
      ...readings,
    },
  });
const key = (name: string): string => `screen.docket.${name}`;
const back = (by: number | null) => ({ stands: { is: "placed", entry: 4, takenBackBy: by }, owed: by !== null });

// canon:8p0q9n — The first shelf has a required core, each item a task for the project's owner until done
// canon:5zc3q9 — A docket entry is taken back by a later entry with a reason, never deleted
test("a filing whose entry was taken back is listed again, declined, changed or taken back, and one that stands isn't", () => {
  const ACTS = ["prepare", "decline", "restate", "take-back-filing", "listed-back"].map(key);
  const owner = one("owner", back(7));
  for (const act of ACTS) assert.ok(owner.says(act), act);
  const listed = one("owner", back(null));
  for (const act of ACTS) assert.ok(!listed.says(act), act);
  // canon:x05w58 — Any member files to the team's record; only an owner places an entry in public, with their registered key
  const member = one("joined", back(7));
  assert.ok(member.says(key("restate")) && !member.says(key("prepare")) && !member.says(key("decline")));
});

// canon:bxjjh5 — An attested act's surface states what the signature asserts and what it does not
test("an entry that an owner is to sign stands in plain words above its exact text", () => {
  const entry = {
    ...{ format: "civicsmith-docket/1", team: "harbor-watch", case: CASE, entry: 8, previous: null },
    ...{ date: "2026-10-05", edition: 1 },
    body: { kind: "disclosure", shelf: "listed", says: states.says, captured: null },
  };
  const told = {
    ...{ stamps: [], final: false, lacksTarget: false, otherLimited: false, senderUntold: false, withdrawnOnce: false },
    ...{ mayBeListedAs: [], notAllNamed: false, before: null, persons: [], truncated: false, copy: null },
    ...{ pointsToOriginal: false },
    ...{ contacts: { found: [], readsStreets: true }, otherForms: [], messages: [] },
  };
  const prepared = yes({ text: JSON.stringify(entry), sha256: "a".repeat(64), statement: "s", told });
  const doing = { at: "filing", asked: { place: "filing", filing: "DFIL-1" } };
  const { keys } = one("owner", back(7), { doing }, { prepared });
  const [read, kind, exact] = [
    keys.indexOf(key("entry-read")),
    keys.indexOf(codeWord("public-docket.entry-body.kind", "disclosure")),
    keys.indexOf(key("entry-text")),
  ];
  assert.ok(read >= 0 && read < kind && kind < exact);
});

test("a filing from nobody is called by its kind once, with its own words, and one from somebody by both", () => {
  const facts = JSON.stringify({ title: "The lease", chain: [], materials: [] });
  const edition = { case: CASE, edition: 1, project: "PROJ-1", document: { text: `words\n${facts}` } };
  const listed = (...items: readonly object[]) => {
    const { keys, view } = drawn(docket, {
      subject: CASE,
      readings: {
        page: yes({ given: { editions: [], laterMissing: null, edition }, each: [] }),
        filed: yes({ given: { items, next: null }, each: [] }),
      },
    });
    return { keys, text: JSON.stringify(view) };
  };
  const count = (kind: "disclosure" | "response", ...items: readonly object[]) =>
    listed(...items).keys.filter((one) => one === codeWord("docket", kind)).length;
  assert.equal(count("disclosure", filing()) - count("disclosure"), 1);
  assert.ok(listed(filing()).text.includes(states.says));
  const from = { who: "subject", name: "The mayor" };
  const response = { kind: "response", states: { edition: 1, kind: "response", from, received: "2026-10-01" } };
  assert.equal(count("response", filing(response)) - count("response"), 1);
  assert.ok(listed(filing(response)).text.includes(from.name));
});

test("two documents fetched from one address are told apart by when each came in", () => {
  const address = "https://port.example.gov/closings";
  const named = (entered: string, name: string | null = null) =>
    JSON.stringify(heldCalled({ name, address, entered, uncaptured: null } as Parameters<typeof heldCalled>[0]));
  const [first, second] = ["2026-10-01T09:00:00.000Z", "2026-10-04T09:00:00.000Z"];
  assert.ok(named(first).includes(address) && named(first).includes(first));
  assert.notEqual(named(first), named(second));
  assert.equal(named(first, "Closings"), named(second, "Closings"));

  const stated = (origin: string | null, custody: readonly object[]) =>
    JSON.stringify(materialCalled({ title: null, origin, custody } as Parameters<typeof materialCalled>[0]));
  assert.ok(stated(address, [{ who: "unrecorded", did: "took it in", at: first }]).includes(first));
  // Of an unnamed source's paper the case has no address, and no more is told here.
  assert.ok(!stated(null, [{ who: "unrecorded", did: "took it in", day: "2026-10-01" }]).includes("2026-10-01"));
});
