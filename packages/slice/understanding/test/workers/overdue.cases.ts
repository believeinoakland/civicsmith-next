// What an item says of a duty past its date: what is owed, by whom and since when, to whoever may see the duty alone.
import assert from "node:assert/strict";
import { declareObligation } from "@civicsmith/substrate-obligations";
import { casesObject } from "@civicsmith/workers-test/cases";
import { DUES, type Who, type World } from "@civicsmith/world";
import { bring, limit } from "@civicsmith/world/intake-capture";
import { paragraph } from "@civicsmith/world/slice-content";
import { entity } from "@civicsmith/world/substrate-entities";
import { decideNoticed, noticedDecisions, noticedFindings, UNDERSTANDING_PACKAGE } from "../../contract.ts";
import { said, world } from "./world.ts";

const ZONE = "America/Los_Angeles";
const ACT = "Hand over the ledger.";
const CLERK = "Office of the Port Clerk";
/** A duty of the clerk's, due on the fifth of January 2026 where nothing else is given. */
async function owed(w: World, over: object = {}): Promise<string> {
  const obligor = await entity(w, "office", CLERK);
  const fields = {
    ...{ modality: "duty", obligor, obligee: null, actingFor: null, commitsTo: null, exceptions: [] },
    performance: { act: ACT, moneyFacts: [], reaches: [] },
    source: { kind: "dependency", why: "The audit needs it." },
    trigger: { kind: "date", date: { value: "2026-01-05", precision: "day", zone: ZONE } },
    due: { basis: "window", date: null },
    ...{ enforcer: null, observers: [], matter: null, reported: [], delegation: null, reviews: null, focus: null },
    ...over,
  };
  return (await w.done("ann", declareObligation, { clause: "the audit's deadline", fields })).obligation;
}
const items = (w: World, who: Who) => w.items(who, UNDERSTANDING_PACKAGE);
const ANY = { project: null, after: null, limit: 50 };

export const Cases = casesObject({
  // canon:6t0dsw — An overdue occurrence of an adopted obligation reaches members once
  "a duty past its date is told by its act, its office and its day, and nothing kept of it holds the act": async (
    state,
    env,
  ) => {
    const w = world(state, env);
    const obligation = await owed(w);
    const [item, ...others] = await items(w, "dee");
    assert.equal(others.length, 0);
    const summary = { code: "overdue_named", values: { act: ACT, who: CLERK, day: "2026-01-05" } };
    assert.deepEqual([item?.summary, item?.detail], [summary, summary]);
    assert.deepEqual(item?.basis.derivation, {
      shown: true,
      how: { code: "overdue_obligation", values: { check: obligation, count: 1 } },
    });
    assert.deepEqual(
      item?.instances.map(({ title }) => title),
      [ACT],
    );

    const finding = String(item?.subject.id);
    const reason = said("After the audit.");
    await w.done("dee", decideNoticed, { finding, project: null, decide: "deferred", reason });
    const read = [
      await w.done("dee", noticedFindings, { ...ANY, states: null }),
      await w.done("dee", noticedDecisions, { ...ANY, finding: null }),
    ];
    assert.deepEqual(
      read.map((one) => one.items.length),
      [1, 1],
    );
    assert.ok(!JSON.stringify(read).includes(ACT) && !JSON.stringify(read).includes(CLERK));
  },

  // canon:yhdy2t — One check across many instances is one item with many instances
  "a duty past its date several times is told once, by the last, with how many": async (state, env) => {
    const w = world(state, env);
    const start = { value: "2026-10-15", precision: "day", zone: ZONE };
    await owed(w, { trigger: { kind: "recurrence", rrule: "FREQ=MONTHLY;BYMONTHDAY=15", start, zone: ZONE } });
    const [item] = await items(w, "dee");
    // The world begins on December 22, 2026.
    const values = { act: ACT, who: CLERK, day: "2026-12-15", count: 3 };
    assert.deepEqual(item?.summary, { code: "overdue_named_times", values });
    assert.deepEqual(
      item?.instances.map(({ title }) => title),
      [ACT, null, null],
    );
  },

  // canon:7x50zn — Members see "obligation" for a duty or a prohibition, and "power" for what an office may do
  "of a prohibition past its date nobody is said to owe what it forbids": async (state, env) => {
    const w = world(state, env);
    await owed(w, { modality: "prohibition" });
    const [item] = await items(w, "dee");
    assert.equal(item?.summary.code, "overdue_obligation");
    assert.deepEqual(
      item?.instances.map(({ title }) => title),
      [null],
    );
  },

  // canon:2bsz3c — No answer names material the member may not see, and the bell counts the member's open items
  "of a duty that rests on a letter kept to a project the others are told nothing": async (state, env) => {
    const w = world(state, env);
    const { document } = await bring(w, "The clerk hands over the ledger each January.\n");
    const cites = [{ document, extent: paragraph(0) }];
    await owed(w, { source: { kind: "practice", statement: "The clerk hands it over.", cites } });
    await limit(w, document, [DUES]);
    const told = async (who: Who) => (await items(w, who)).map(({ summary }) => summary.code);
    assert.deepEqual([await told("cy"), await told("dee")], [["overdue_named"], []]);
    assert.deepEqual((await w.done("dee", noticedFindings, { ...ANY, states: null })).items, []);
  },
});
