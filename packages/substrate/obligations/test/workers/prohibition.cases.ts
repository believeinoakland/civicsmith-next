// A prohibition beside a duty of the same day: what set it off is told, and never that it is due, met, late or overdue.
import assert from "node:assert/strict";
import { occurrenceKeyOf } from "@civicsmith/substrate-obligation-forms";
import { casesObject } from "@civicsmith/workers-test/cases";
import {
  liveDeadlines,
  matchOccurrence,
  type ObligationId,
  occurrenceAt,
  overdueNoticed,
  overdueNow,
  startedByEvent,
  transitionsOf,
} from "../../contract.ts";
import { at, day, declared, entity, event, fields, firePass, looked, norm, value, world, wrote } from "./support.ts";

const NOW = "2026-03-20T12:00:00Z";

export const Cases = casesObject({
  // canon:8ghvb1 — Undetermined is a first-class answer
  // canon:6t0dsw — An overdue occurrence of an adopted obligation reaches members once
  "a prohibition is undetermined before its day, after it and matched, and no list of what is overdue has it": async (
    s,
  ) => {
    const w = await world(s);
    at(w, NOW);
    const { ann } = w.ctx;
    const clerk = await entity(w);
    const meeting = (await event(w, "meeting", "2026-02-02", [clerk])).id;
    const filing = (await event(w, "filing", "2026-02-16", [clerk])).id;
    const n = await norm(w);
    const held = (modality: string) =>
      declared(
        w,
        fields(clerk, n, {
          modality,
          trigger: { kind: "event", eventKind: "meeting", entity: clerk },
          due: { basis: "window", date: day("2026-02-20") },
        }),
      );
    const [duty, barred, matched] = [await held("duty"), await held("prohibition"), await held("prohibition")];
    const keyOf = (one: ObligationId) => occurrenceKeyOf(one, "event", meeting);
    await wrote(w, matchOccurrence, {
      ...{ obligation: matched, occurrence: keyOf(matched), event: filing, exception: null, payment: null },
      reason: "It was filed.",
    });
    const read = async (obligation: ObligationId, asOf: string) => {
      const ask = { obligation, occurrence: keyOf(obligation), asOf };
      const { state, reason, met, match } = value(await occurrenceAt(w.obligations, ann, ask)).occurrence;
      return [state, reason, met, match?.event ?? null];
    };
    const untold = ["undetermined", "kept_untold", null, null];
    const before = "2026-02-10T12:00:00Z";
    assert.deepEqual([await read(duty, before), await read(barred, before)], [["pending", null, null, null], untold]);
    assert.deepEqual([await read(duty, NOW), await read(barred, NOW)], [["overdue", null, null, null], untold]);
    assert.deepEqual(await read(matched, NOW), ["undetermined", "kept_untold", null, filing]);

    const started = await looked(w, startedByEvent, { event: meeting, asOf: NOW });
    assert.deepEqual(
      new Map(started.map(({ obligation, overdue }) => [obligation, overdue])),
      new Map([
        [duty, true],
        [barred, false],
        [matched, false],
      ]),
    );
    const now = value(await overdueNow(w.obligations, ann, { obligation: null, after: null, limit: 50 }));
    assert.deepEqual(
      now.items.map(({ obligation }) => obligation),
      [duty],
    );

    await firePass(w);
    const recorded = async (obligation: ObligationId) => {
      const asked = { obligation, occurrence: null, knownOn: null, after: null, limit: 500 };
      return (await looked(w, transitionsOf, asked)).items.map(({ state, cause }) => [state, cause]);
    };
    assert.deepEqual(await recorded(duty), [["overdue", "first_derived"]]);
    for (const one of [barred, matched]) assert.deepEqual(await recorded(one), [["undetermined", "first_derived"]]);
    const noticed = value(overdueNoticed(w.obligations, ann, null, 50)).items;
    assert.deepEqual(
      noticed.map(({ obligation }) => obligation),
      [duty],
    );
    assert.deepEqual(
      value(liveDeadlines(w.obligations)(ann)).map(({ deadline }) => deadline),
      [keyOf(duty)],
    );
  },
});
