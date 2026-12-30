// What the packages above read whole of obligations: the occurrences that stand overdue as they ask, and the feed of what
// was done to obligations, in a copy put back too.
import assert from "node:assert/strict";
import type { Id } from "@civicsmith/kernel-grammar";
import * as kernelStore from "@civicsmith/kernel-store";
import { run, sql } from "@civicsmith/kernel-store";
import { holdEvent } from "@civicsmith/substrate-time";
import { casesObject } from "@civicsmith/workers-test/cases";
import { putBack, takeCopy } from "@civicsmith/workers-test/copies";
import {
  matchOccurrence,
  OBLIGATIONS_PACKAGE,
  type ObligationId,
  type OverdueNow,
  obligationsChangedAfter,
  occurrencesOf,
  overdueNow,
  reviseObligation,
  withdrawObligation,
} from "../../contract.ts";
import { CHANGED } from "../../src/tables.ts";
import {
  at,
  declared,
  entity,
  event,
  fields,
  firePass,
  hiddenFact,
  looked,
  norm,
  RULE,
  refusedWith,
  value,
  type World,
  world,
  writing,
  wrote,
} from "./support.ts";

const NOW = "2026-03-20T16:00:00Z";

/** Everything the call is answered, page after page of two. */
async function overdue(w: World, obligation: ObligationId | null = null, ctx = w.ctx.ann) {
  const read: OverdueNow["items"][number][] = [];
  let after: string | null = null;
  do {
    const page: OverdueNow = value(await overdueNow(w.obligations, ctx, { obligation, after, limit: 2 }));
    assert.deepEqual([page.asOf, page.unread], [new Date(w.clock.now()).toISOString().replace(".000Z", "Z"), []]);
    read.push(...page.items);
    after = page.next;
  } while (after !== null);
  return read.map((one) => [one.obligation, one.occurrence.key, one.since]);
}

export const Cases = casesObject({
  // canon:0f52ww — Occurrences are derived on read, from the obligation's trigger, its source in force and the events that meet it
  // canon:p80hn5 — A fact from a public document follows that document's visibility
  "what stands overdue is worked out as it is asked, before anything is recorded, the latest first, a page at a time":
    async (s) => {
      const w = await world(s);
      at(w, NOW);
      const [council, n] = [await entity(w, "body", "Selectboard"), await norm(w)];
      const on = (eventKind: string) => ({ kind: "event", eventKind, entity: council });
      const reply = await declared(w, fields(council, n, { trigger: on("filing") }));
      const notice = await declared(
        w,
        fields(council, n, {
          source: { kind: "dependency", why: "the notice must precede the vote" },
          trigger: on("vote"),
          due: { basis: "dependency", lead: 3, why: "posted three days before the vote" },
        }),
      );
      // Filings over half a year, one matched, one a member may not see; a vote still to come, and one long gone.
      const days = ["2025-09-04", "2025-11-20", "2026-01-15", "2026-02-02", "2026-02-02", "2026-02-18", "2026-03-01"];
      const filings: string[] = [];
      for (const day of days) filings.push((await event(w, "filing", day, [council])).id);
      await wrote(w, holdEvent, {
        ...{ kind: "filing", status: "scheduled", where: null, concerns: [council], within: null },
        attestation: { datedFact: await hiddenFact(w, "2026-02-10"), passage: null },
      });
      for (const day of ["2026-03-22", "2025-10-01"]) await event(w, "vote", day, [council]);
      const derived = async (obligation: ObligationId, ctx = w.ctx.ann) =>
        (await looked(w, occurrencesOf, { obligation, asOf: NOW, from: null, to: "2026-04-30" }, ctx)).occurrences;
      const answered = (await derived(reply)).find((one) => one.trigger.ref === filings[2]);
      await wrote(w, matchOccurrence, {
        ...{ obligation: reply, occurrence: answered?.key, event: filings[4], exception: null, payment: null },
        reason: "the reply is on file",
      });
      const expected = async (over: readonly ObligationId[], ctx = w.ctx.ann) => {
        const all: [string, string, string][] = [];
        // Every date here is a day in Halifax, over at four in the morning, or at three in its summer.
        for (const id of over)
          for (const one of await derived(id, ctx))
            if (one.state === "overdue") {
              const due = String(one.derivation.dueDate?.value);
              const isSummer = due < "2025-11-02" || due >= "2026-03-08";
              const end = new Date(Date.parse(`${due}T0${isSummer ? 3 : 4}:00:00Z`) + 86_400_000);
              all.push([id, one.key, end.toISOString().replace(".000Z", "Z")]);
            }
        return all.sort((a, b) =>
          a[2] === b[2] ? (`${a[0]}${a[1]}` < `${b[0]}${b[1]}` ? -1 : 1) : a[2] > b[2] ? -1 : 1,
        );
      };
      const whole = await overdue(w);
      assert.deepEqual(whole, await expected([reply, notice]));
      assert.equal(whole.length, 8);
      assert.deepEqual(whole[0]?.[0], notice, "a notice due before a vote still to come");
      assert.deepEqual(await overdue(w, reply), await expected([reply]));
      assert.deepEqual(await overdue(w, null, w.ctx.bo), await expected([reply, notice], w.ctx.bo));
      assert.equal((await overdue(w, null, w.ctx.bo)).length, 7);

      // A position holds though what it was made of was met since, and one withdrawn stands no longer.
      const { next, items } = value(
        await overdueNow(w.obligations, w.ctx.ann, { obligation: null, after: null, limit: 2 }),
      );
      const last = items[1];
      await wrote(w, matchOccurrence, {
        ...{
          obligation: reply,
          occurrence: last?.occurrence.key,
          event: filings[4],
          exception: null,
          payment: null,
        },
        reason: "the reply is on file",
      });
      const rest = value(await overdueNow(w.obligations, w.ctx.ann, { obligation: null, after: next, limit: 500 }));
      assert.deepEqual(
        rest.items.map((one) => one.occurrence.key),
        whole.slice(2).map((one) => one[1]),
      );
      refusedWith(
        await overdueNow(w.obligations, w.ctx.ann, { obligation: notice, after: next, limit: 1 }),
        "position_malformed",
      );
      await wrote(w, withdrawObligation, { obligation: reply, reason: "adopted twice" });
      assert.deepEqual(await overdue(w), await expected([notice]));
      assert.deepEqual(await overdue(w, reply), []);
    },

  // canon:0f52ww — Occurrences are derived on read, from the obligation's trigger, its source in force and the events that meet it
  // canon:rw0sg1 — Nothing in a dimension may slow members' everyday reads and acts
  "under a rule whose later text is shorter, and past hundreds that are met, page after page misses none": async (
    s,
  ) => {
    const shortened = (rule: Record<string, unknown>) => ({
      ...rule,
      amount: 90,
      amended: { from: "2026-02-01", amount: 5, citation: "Test Stat., as amended", status: "ruled", basis: "TEST" },
    });
    const w = await world(s, {
      profile: (given) => {
        const deadlines = given.deadlines as unknown as readonly Record<string, unknown>[];
        return { ...given, deadlines: deadlines.map((one) => (one.rule === RULE ? shortened(one) : one)) } as never;
      },
    });
    at(w, NOW);
    const asked = { trigger: { kind: "source", source: "requests" } };
    const id = await declared(w, fields(await entity(w, "body", "Selectboard"), await norm(w), asked));
    const given = (days: readonly string[]) =>
      days.map((day, i) => ({
        ref: `REQ-${i}` as Id<string>,
        when: { value: day, precision: "day" as const, zone: "America/Halifax" },
        label: null,
      }));
    const derived = async () =>
      (await looked(w, occurrencesOf, { obligation: id, asOf: NOW, from: null, to: null })).occurrences;
    const late = async () => (await derived()).filter((one) => one.state === "overdue").map((one) => one.key);
    const starts = ["2025-10-01", "2026-01-10", "2026-01-28", "2026-02-03", "2026-02-20", "2026-03-01", "2026-03-12"];
    w.fakes.requests = given(starts);
    const read = await overdue(w);
    const since = read.map((one) => String(one[2]));
    assert.deepEqual([read.map((one) => one[1]).sort(), read.length], [[...(await late())].sort(), 5]);
    assert.deepEqual(since, [...since].sort().reverse());

    // One of October stands overdue, behind three hundred that are met.
    w.fakes.requests = given([
      "2025-10-01",
      ...Array.from({ length: 300 }, (_, i) => `2025-11-${String((i % 30) + 1).padStart(2, "0")}`),
    ]);
    const met = (await derived()).filter((one) => one.trigger.ref !== "REQ-0");
    w.fakes.evidence = new Map(
      met.map((one) => [
        one.key,
        [
          {
            calculation: "CALC-1" as Id<string>,
            when: one.trigger.when,
            grade: "A" as never,
            current: true,
            meets: true,
          },
        ],
      ]),
    );
    const first = value(await overdueNow(w.obligations, w.ctx.ann, { obligation: id, after: null, limit: 1 }));
    assert.deepEqual([first.items, first.next === null], [[], false], "a page that ends before it is full");
    assert.deepEqual(
      (await overdue(w)).map((one) => one[1]),
      await late(),
    );
  },

  // canon:ar2gpe — A recorded change is never rewritten by a later capture, correction or rule change
  // canon:h6t7f0 — Every change to a package's tables ships with its migration
  "the feed tells each revision, withdrawal and recorded change of state in order, past every position in a copy put back":
    async (s) => {
      const w = await world(s);
      at(w, NOW);
      const n = await norm(w);
      const id = await declared(w, fields(await entity(w), n));
      assert.deepEqual(obligationsChangedAfter(w.obligations, null, 10), { changes: [], next: null });
      await firePass(w);
      at(w, "2026-03-20T16:30:00Z");
      await wrote(w, reviseObligation, { obligation: id, changes: { observers: [] }, reason: "read again" });
      at(w, "2026-03-20T17:00:00Z");
      await wrote(w, withdrawObligation, { obligation: id, reason: "adopted twice" });
      const told = () => obligationsChangedAfter(w.obligations, null, 10);
      const { changes, next } = told();
      const [recorded] = changes;
      assert.deepEqual(
        changes.map(({ obligation, did, at }) => [obligation, did, at]),
        [
          [id, "state_recorded", NOW],
          [id, "revised", "2026-03-20T16:30:00Z"],
          [id, "withdrawn", "2026-03-20T17:00:00Z"],
        ],
      );
      assert.match(String(recorded?.occurrence), /^OCC-/);
      assert.deepEqual(obligationsChangedAfter(w.obligations, recorded?.position ?? null, 1).changes, [changes[1]]);

      // What was done before there was a feed comes into it in the order done, before all that follows.
      writing(s, (tx) => void run(tx, sql`DELETE FROM ${CHANGED}`));
      at(w, "2026-03-20T17:30:00Z");
      const later = await declared(w, fields(await entity(w), n));
      await firePass(w);
      const filled = told().changes;
      assert.deepEqual(
        filled.map(({ position: _position, ...one }) => one).slice(0, 3),
        changes.map(({ position: _position, ...one }) => one),
      );
      assert.deepEqual([filled.length, filled[3]?.obligation], [4, later]);

      const copy = takeCopy(kernelStore, s, w.store, OBLIGATIONS_PACKAGE.name);
      const read = told().next;
      assert.ok(read !== null && next !== null && read > next);
      await s.storage.deleteAll();
      const back = await world(s);
      putBack(kernelStore, back.store, OBLIGATIONS_PACKAGE.name, copy);
      at(back, "2026-03-20T18:00:00Z");
      assert.deepEqual(obligationsChangedAfter(back.obligations, null, 10).changes, filled);
      await wrote(back, withdrawObligation, { obligation: later, reason: "adopted twice" });
      assert.deepEqual(
        obligationsChangedAfter(back.obligations, read, 10).changes.map(({ did }) => did),
        ["withdrawn"],
      );
    },
});
