// What a document is called in the file of a letter and of a packet: as it may be told outside the team, and never as the
// page inside names it. It needs no browser.
import assert from "node:assert/strict";
import test from "node:test";
import { say } from "@civicsmith/edge-words";
import { packetFile } from "../src/counsel-file.ts";
import type { Holds, More, Packet } from "../src/counsel-seen.ts";
import { askOutside } from "../src/outgoing.ts";
import { documentWords, nameToCome } from "../src/text-parts.ts";
import type { TextView } from "../src/text-seen.ts";
import { page, UNREAD, words, yes } from "./drawn.ts";

const AT = "2026-10-09T17:00:00.000Z";
const LINK = "https://files.example/from-jane/7";
const SITE = "https://www.dropbox.com";
const [LINKED, NAMED, SHARED] = ["INFO-1", "INFO-2", "INFO-3"];
const ALL = [LINKED, NAMED, SHARED];
const called = (document: string, name: string | null, address: string | null, linkKept = false) => ({
  ...{ document, name, address, linkKept, leftOut: false },
});
/** What the page inside calls each, and what each is called outside. */
const INSIDE = Object.fromEntries(
  ALL.map((id) => [`document:${id}`, yes({ name: null, address: LINK, uncaptured: null })]),
);
const OUTSIDE = yes([called(LINKED, null, null), called(NAMED, "map.txt", null), called(SHARED, null, SITE, true)]);
const KEPT = say({ key: "screen.letter.link-kept", values: { site: SITE } });

// canon:877fx6 — Consent is obtained for any source identity a case would reveal
test("a letter calls a document as it may be told outside, and waits for that", () => {
  const view = (more: object) => {
    const texts = yes({ given: page(), more: { text: yes({ given: { text: {} }, more: { ...INSIDE, ...more } }) } });
    return { readings: { texts }, memory: { anew: false } } as unknown as TextView;
  };
  const read = view({ "outside:0": OUTSIDE });
  assert.deepEqual(ALL.map(documentWords(read)), [say({ key: "screen.document.a-document" }), "map.txt", KEPT]);
  assert.equal(nameToCome(read, [LINKED]), undefined);
  assert.equal(nameToCome(view({}), [LINKED])?.is, "waiting");
  assert.equal(nameToCome(view({ "outside:0": OUTSIDE, "outside:1": UNREAD }), [LINKED])?.is, "refused");
  assert.equal(nameToCome(view({}), []), undefined);
  // On the page one that couldn't be read is said so, and one that may be called nothing is not.
  const inPart = documentWords(view({ "outside:0": OUTSIDE, "outside:1": UNREAD }));
  assert.equal(inPart(LINKED), say({ key: "screen.document.a-document" }));
  assert.equal(inPart("INFO-4"), say({ key: "screen.action.name-unread" }));
});

// canon:877fx6 — Consent is obtained for any source identity a case would reveal
// canon:9yzbj1 — A screen that cannot tell "could not read" from "none" says "could not read"
test("a packet's file calls its documents so wherever it names one, and says which name couldn't be read", () => {
  const exhibit = (document: string) => ({
    ...{ piece: { document, address: "p1" }, grade: null, borneOut: false, atVenue: "undetermined" },
  });
  const holds = {
    ...{ matters: [], challenged: [], standard: null, norms: [], theories: [], deadlines: [], organizations: [] },
    ...{ stake: null, discloses: [], removed: [], gone: false, withheld: false },
    exhibits: [exhibit(LINKED), exhibit(NAMED)],
    chronology: {
      whatTheyDid: [
        { id: "EVT-1", kind: "paid", source: "money", when: null, concerns: [], cites: [exhibit(SHARED).piece] },
      ],
      ...{ whatWeDid: [], refused: [], cut: false },
    },
    pressure: [{ held: { document: NAMED } }],
    brief: {
      ...{ template: "TMPL-1", version: 1, words: "To" },
      blanks: [{ name: "venue", value: "The court", from: [LINKED] }],
    },
  } as unknown as Holds;
  const packet = {
    ...{ packet: "BRIEF-1", version: 1, action: null, project: "PRJ-1", for: "defense", tier: "undetermined" },
    ...{ marked: ["not_for_filing"], counsel: null, why: words("They threatened to sue."), at: AT, holds },
  } as unknown as Packet;
  const stamp = {
    ...{ identity: { team: "undetermined", domain: null, stake: null }, matterStake: null, bar: null },
    ...{ author: { level: "team" }, date: AT, sha256: "9f", bytes: 2 },
  };
  const file = (outside: unknown) =>
    packetFile({ text: "{}", stamp } as never, packet, holds, { ...INSIDE, "outside:0": outside } as unknown as More);
  const told = file(OUTSIDE);
  assert.ok(!told.includes(LINK));
  // Each of the two stands twice: as an exhibit, and as what came from outside or filled a blank.
  assert.deepEqual([told.split("map.txt").length, told.split(LINKED).length], [3, 3]);
  assert.ok(told.includes(`[${KEPT}]`));
  const unread = file(UNREAD);
  assert.ok(!unread.includes(LINK));
  assert.ok(unread.includes(`${NAMED} (${say({ key: "screen.brief-counsel.name-unread" })})`));
});

test("what documents are called outside is asked once for each, and of no more at once than is answered", () => {
  const ids = Array.from({ length: 201 }, (_, nth) => `INFO-${nth}`);
  assert.deepEqual(Object.keys(askOutside([...ids, ...ids])), ["outside:0", "outside:1"]);
  assert.deepEqual(askOutside([]), {});
});
