// The day by which an order is said to ask something, held against the passage cited for it; and who can't be told to be
// outside government, since nobody recorded what they are.
import assert from "node:assert/strict";
import { casesObject } from "@civicsmith/workers-test/cases";
import {
  declareObligation,
  matchOccurrence,
  occurrencesOf,
  readObligation,
  registerDayReader,
  reviseObligation,
  transitionsFor,
} from "../../contract.ts";
import {
  act,
  at,
  captured,
  day,
  entity,
  event,
  fields,
  firePass,
  looked,
  norm,
  page,
  sector,
  value,
  world,
  wrote,
} from "./support.ts";

export const Cases = casesObject({
  // canon:8ghvb1 — Undetermined is a first-class answer
  // canon:f1g411 — Every due date carries its basis kind from the start
  "by a day that the order's passage doesn't give nobody is overdue, or in time; one that it gives, or that can't be told, stands":
    async (s) => {
      const given: { days: readonly string[] | null } = { days: ["2026-02-10"] };
      const w = await world(s, {
        before: (obligations) =>
          void value(
            registerDayReader(obligations, async (_ctx, _passage, date) => given.days?.includes(date.value) ?? null),
          ),
      });
      const clerk = await entity(w);
      const order = await norm(w, { kind: "court", citation: "In re Harbour, 2025" });
      const due = { basis: "rule", statedBy: "law", norm: null, date: null, cites: page(captured(w)) };
      const by = (date: string) => ({ trigger: { kind: "date", date: day(date) }, due });
      const source = { kind: "court", norm: order.id, path: null };
      const declare = async (date: string) =>
        (await wrote(w, declareObligation, { fields: fields(clerk, order, { source, ...by(date) }), clause: "¶ 2" }))
          .obligation;
      const told = async (obligation: string) => {
        const { versions } = await looked(w, readObligation, { obligation, at: "2026-03-01" });
        const ask = { obligation, asOf: "2026-03-20T00:00:00Z", from: "2025-06-01", to: "2026-12-31" };
        const [one] = (await looked(w, occurrencesOf, ask)).occurrences;
        return [versions.at(-1)?.dueInText, one?.state, one?.reason];
      };
      const revise = (obligation: string, changes: Record<string, unknown>) =>
        wrote(w, reviseObligation, { obligation, changes, reason: "Read again." });

      const mistyped = await declare("2026-02-20");
      assert.deepEqual(await told(mistyped), [false, "undetermined", "due_day_not_found"]);
      assert.deepEqual(await told(await declare("2026-04-20")), [false, "pending", null], "it hasn't come to that yet");
      assert.deepEqual(await told(await declare("2026-02-10")), [true, "overdue", null]);
      given.days = null;
      assert.deepEqual(await told(await declare("2026-02-20")), [null, "overdue", null], "it may be the paper's");

      // What can't be told now takes nothing back, and a day put right is asked anew.
      await revise(mistyped, { performance: { act: "file its answer", moneyFacts: [], reaches: [] } });
      assert.deepEqual(await told(mistyped), [false, "undetermined", "due_day_not_found"]);
      const [occurrence] = (
        await looked(w, occurrencesOf, { obligation: mistyped, asOf: "2026-03-20T00:00:00Z", from: null, to: null })
      ).occurrences;
      const filed = await event(w, "filing", "2026-02-15", [clerk]);
      const match = { event: filed.id, exception: null, payment: null, reason: "The answer." };
      await wrote(w, matchOccurrence, { obligation: mistyped, occurrence: occurrence?.key ?? "", ...match });
      assert.deepEqual(await told(mistyped), [false, "undetermined", "due_day_not_found"], "nor was it in time");
      given.days = ["2026-02-10"];
      await revise(mistyped, by("2026-02-10"));
      assert.deepEqual((await told(mistyped))[0], true);
    },

  // canon:5zj7n7 — Each change of an occurrence's state is recorded, append-only, the one stored exception to deriving occurrences on read
  "once a day that its passage doesn't give has passed, the change recorded says that the day it may have been due did":
    async (s) => {
      const w = await world(s, {
        before: (obligations) => void value(registerDayReader(obligations, async () => false)),
      });
      const n = await norm(w);
      const due = { basis: "rule", statedBy: "law", norm: null, date: day("2026-04-20"), cites: page(captured(w)) };
      const given = { fields: fields(await entity(w), n, { due }), clause: "§ 12" };
      const { obligation } = await wrote(w, declareObligation, given);
      await firePass(w);
      at(w, "2026-04-22T16:00:00Z");
      await firePass(w);
      const asked = { obligation, occurrence: null, knownOn: null, after: null, limit: 50 };
      const { items } = value(await transitionsFor(w.obligations, w.ctx.ann, asked));
      assert.deepEqual(
        items.map(({ state, cause }) => [state, cause]),
        [
          ["pending", "first_derived"],
          ["undetermined", "due_may_have_passed"],
        ],
      );
    },

  // canon:hq9mq7 — The obligor is an office or a body: a public body, or a body acting for one
  // canon:8ghvb1 — Undetermined is a first-class answer
  "an organization of which nobody recorded what it is isn't told to be outside government": async (s) => {
    const w = await world(s);
    const [city, clerk] = [await entity(w, "institution", "City of Port Ellery"), await entity(w)];
    const n = await norm(w);
    const declare = (over: Record<string, unknown>) =>
      act(w, declareObligation, { fields: fields(city, n, over), clause: "§ 12" });
    const refused = (code: string) => ({ ok: false, code: "obligor_refused", facts: [{ name: "reason", code }] });
    assert.deepEqual(await declare({}), refused("sector_not_recorded"));
    const company = await entity(w, "institution", "Harbour Waste Co.");
    await sector(w, company, "company");
    const acting = { obligor: company, actingFor: city, enforcer: clerk };
    assert.deepEqual(await declare(acting), refused("acting_for_not_recorded"));
    await sector(w, city, "government");
    assert.equal((await declare({})).ok, true);
  },
});
