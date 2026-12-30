// How a duty stood to an act, by what obligations derives of it; and how the events of its days are read to their end.
import assert from "node:assert/strict";
import { test } from "node:test";
import type { Occurrence } from "@civicsmith/substrate-obligations";
import type { Event, eventsConcerning } from "@civicsmith/substrate-time";
import { readThrough } from "../src/acts-table.ts";
import { coveredOf } from "../src/occurrence-acts.ts";

const [IN, OUT, UNTOLD] = ["in_force", "not_in_force", "undetermined"].map((answer) => ({ answer: { answer } }));
const of = (sourceInForce: unknown, more: object = {}) =>
  coveredOf({ derivation: { sourceInForce, ...more } as unknown as Occurrence["derivation"] });

// canon:xpbt1b — What would fall due after its source ended is no longer owed
// canon:af60xm — A table of a duty's occurrences gives their states, and never says whether the duty was followed
test("an act that nothing was asked of, or nothing any more, or of which that isn't known, is told from one that a rule covered", () => {
  const ended = { sourceEnded: OUT };
  const lies = (told: string) => ({ heldAgainst: { facts: [], lies: told } });
  assert.deepEqual(
    [
      coveredOf(null),
      of(IN),
      of({ source: "dependency" }),
      of(IN, lies("within")),
      of(UNTOLD),
      of(IN, lies("undetermined")),
      of(IN, ended),
      of(IN, { ...ended, ...lies("undetermined") }),
    ],
    ["no", "yes", "yes", "yes", "not_told", "not_told", "ended", "not_told"],
  );
});

// canon:9rdt90 — A source that cannot be read to its end is refused, and a short table is never made
test("events are read in parts to their end, and refused where one day has more than can be", () => {
  const zone = "America/New_York";
  const on = (id: string, day: string) => ({ id, when: { value: day, precision: "day", zone } }) as unknown as Event;
  const reading = (held: readonly Event[]) =>
    readThrough(
      ({ from }) => {
        const all = held.filter(({ when }) => from === null || (when?.value ?? "") >= from);
        const value = { events: all.slice(0, 2), truncated: all.length > 2 };
        return { ok: true, value } as unknown as ReturnType<typeof eventsConcerning>;
      },
      { from: null, to: null },
      zone,
    );
  const days = ["2026-01-05", "2026-01-06", "2026-01-07", "2026-01-07"].map((day, i) => on(`${i}`, day));
  const read = reading(days);
  assert.deepEqual(read.ok && read.value.map(({ id }) => id), ["0", "1", "2", "3"]);
  const crowded = reading([...days, on("4", "2026-01-07"), on("5", "2026-01-07")]);
  assert.deepEqual([crowded.ok, !crowded.ok && crowded.code], [false, "unread"]);
});
