// The events under the record's flag, each told by one cause: what the pure reading of them promises.
import assert from "node:assert/strict";
import { test } from "node:test";
import type { FlagEvent } from "@civicsmith/slice-question-reading";
import { type EventKey, eventKey, flagRead } from "../src/events.ts";
import { type HeldCause, held, type LegHeld } from "../src/found.ts";

const leg = {
  leg: "leg-1",
  version: null,
  role: "supports",
  target: { kind: "content", document: "DOC-1", address: "a" },
  seen: true,
} as unknown as LegHeld;
const event = (at: string): FlagEvent =>
  ({
    cause: "source_status",
    source: "DOC-1",
    at,
    edition: null,
    through: [{ leg: "leg-1", version: null }],
    seen: true,
  }) as never;
const since = "2026-01-01T10:00:00.000Z";
const outOfUse: HeldCause = held("INQ-1", "out_of_use", {
  thing: "DOC-1",
  move: since,
  since: since as never,
  says: {},
  legs: [leg],
});

// canon:z5zsfd — When something a finding rests on changes, the system says which findings are affected, and changes nothing
test("a change by the publisher is told beside its document's going out of use, however near the two lie", () => {
  const read = (events: readonly FlagEvent[], closed: readonly string[] = [], answered: readonly EventKey[] = []) =>
    flagRead("INQ-1", events, [outOfUse], [leg], {
      has: (cause) => closed.includes(cause),
      answered: new Set(answered),
      answering: new Set(answered.length === 0 ? [] : [outOfUse.cause]),
      flaggedBefore: () => 0,
      isFlaggedAlone: () => false,
      isSeenByNobody: () => false,
    });
  const [own, publisher] = [event("2026-01-01T10:00:01.000Z"), event("2026-01-01T10:20:00.000Z")];
  const both = read([own, publisher]);
  assert.deepEqual(
    both.causes.map(({ code, since: at }) => [code, at]),
    [["source_moved", publisher.at]],
  );
  assert.deepEqual(both.events[0]?.by, outOfUse.cause);
  // The first was answered as the document's going out of use was closed; the second comes under the flag after that.
  const later = read([publisher], [outOfUse.cause], [eventKey(own)]);
  assert.deepEqual(
    later.causes.map(({ code }) => code),
    ["source_moved"],
  );
});
