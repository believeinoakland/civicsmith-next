// What is shown beside the state of a duty that arises in a matter: whether the paper gives the day it goes by, why it is
// undetermined, and whether what it rests on was in force. Each is what the duty's own reads tell the same caller.
import assert from "node:assert/strict";
import { holdEvent } from "@civicsmith/substrate-time";
import { casesObject } from "@civicsmith/workers-test/cases";
import { arisingIn, occurrencesOf, readObligation, registerDayReader, reviseObligation } from "../../contract.ts";
import {
  at,
  captured,
  day,
  declared,
  entity,
  fields,
  heldFact,
  inForceNorm,
  looked,
  norm,
  page,
  value,
  type World,
  world,
  wrote,
} from "./support.ts";

const PAST = "2026-03-20T12:00:00Z";

/** A duty as the document it concerns tells it, with its one occurrence, held against the duty's own reads. */
async function arisen(w: World, document: string, obligation: string, asOf: string) {
  const { obligations } = await looked(w, arisingIn, { matters: [{ document }], asOf });
  const duty = obligations.find((one) => one.obligation === obligation) ?? assert.fail("it isn't told");
  const { occurrences } = await looked(w, occurrencesOf, { obligation, asOf, from: null, to: null });
  const own = occurrences.map(({ key, trigger, triggerRemoved, matchRemoved, due, state, reason, ...more }) => ({
    ...{ key, trigger, triggerRemoved, matchRemoved, due, state, reason },
    ...(more.isDueUnfound === undefined ? {} : { isDueUnfound: more.isDueUnfound }),
    sourceInForce: more.derivation.sourceInForce,
    ...(more.derivation.sourceEnded === undefined ? {} : { sourceEnded: more.derivation.sourceEnded }),
  }));
  assert.deepEqual(
    duty.occurrences.map((one) => ({ ...one })),
    own,
  );
  const { versions } = await looked(w, readObligation, { obligation, at: asOf.slice(0, 10) });
  assert.equal(duty.dueInText, versions.at(-1)?.dueInText);
  const [one = assert.fail("it has no occurrence")] = duty.occurrences;
  return { duty, one };
}

export const Cases = casesObject({
  // canon:8ghvb1 — Undetermined is a first-class answer
  "a duty of a matter says whether the words cited give its day, by its last version, and why it is undetermined":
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
      const document = captured(w);
      const of = { source: { kind: "court", norm: order.id, path: null }, matter: { document } };
      const due = { basis: "rule", statedBy: "law", norm: null, date: null, cites: page(captured(w)) };
      const by = (date: string) => ({ trigger: { kind: "date", date: day(date) }, due });
      const declare = (date: string) => declared(w, fields(clerk, order, { ...of, ...by(date) }));
      const told = async (obligation: string) => {
        const { duty, one } = await arisen(w, document, obligation, PAST);
        return ["dueInText" in duty, duty.dueInText, one.state, one.reason];
      };

      const mistyped = await declare("2026-02-20");
      assert.deepEqual(await told(mistyped), [true, false, "undetermined", "due_day_not_found"]);
      assert.deepEqual(await told(await declare("2026-02-10")), [true, true, "overdue", null]);
      given.days = null;
      assert.deepEqual(await told(await declare("2026-02-20")), [true, null, "overdue", null]);
      given.days = ["2026-02-10"];
      await wrote(w, reviseObligation, { obligation: mistyped, changes: by("2026-02-10"), reason: "Read again." });
      assert.deepEqual(await told(mistyped), [true, true, "overdue", null]);
      assert.equal((await told(await declared(w, fields(clerk, order, of))))[0], false, "it states no day itself");
    },

  // canon:8ghvb1 — Undetermined is a first-class answer
  "a duty of a matter that is counted from an event whose paper doesn't give its day says so before it is due": async (
    s,
  ) => {
    const w = await world(s, { days: async () => false });
    const clerk = await entity(w);
    const document = captured(w);
    const trigger = { kind: "event", eventKind: "communication", entity: clerk };
    const obligation = await declared(w, fields(clerk, await inForceNorm(w), { trigger, matter: { document } }));
    await wrote(w, holdEvent, {
      ...{ kind: "communication", status: "scheduled", where: null, concerns: [clerk], within: null },
      attestation: { datedFact: await heldFact(w, "2026-03-20"), passage: null },
    });
    const asOf = "2026-03-25T12:00:00Z";
    at(w, asOf);
    const { duty, one } = await arisen(w, document, obligation, asOf);
    assert.deepEqual(["dueInText" in duty, one.isDueUnfound, one.state, one.reason], [false, true, "pending", null]);
  },

  // canon:dcj59h — The derivation shown names the source in force, the trigger date, the due date and the search level, for a met occurrence too
  // canon:8ghvb1 — Undetermined is a first-class answer
  "a duty of a matter that is overdue says beside it that its rule isn't known to have been in force, and why": async (
    s,
  ) => {
    const w = await world(s);
    const document = captured(w);
    const start = { stated: true, date: day("2020-01-01"), cites: page(captured(w)) };
    const rule = await norm(w, { period: { start, end: { stated: false } } });
    const due = { basis: "window", date: day("2026-02-20") };
    const obligation = await declared(w, fields(await entity(w), rule, { due, matter: { document } }));
    const { one } = await arisen(w, document, obligation, PAST);
    assert.deepEqual(
      [one.state, "answer" in one.sourceInForce && { ...one.sourceInForce.answer }],
      ["overdue", { answer: "undetermined", reason: { boundNotStated: "end" }, version: null }],
    );
  },
});
