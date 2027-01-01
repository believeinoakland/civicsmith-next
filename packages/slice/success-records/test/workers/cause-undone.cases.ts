// What brought a change about, shown by a finding that rests on an event having met a duty, where a paper undoes that: one
// that only another project may see takes nothing from it, and one that the success's own project has does, though others
// derive the connection still. And by such a paper a case that carries a success isn't told that anything moved.
import assert from "node:assert/strict";
import { neighbours } from "@civicsmith/kernel-dimension";
import type { Id } from "@civicsmith/kernel-grammar";
import {
  declareObligation,
  matchOccurrence,
  OBLIGATIONS_PACKAGE,
  obligationKinds,
  occurrencesOf,
} from "@civicsmith/substrate-obligations";
import { askForDate } from "@civicsmith/substrate-time";
import { casesObject } from "@civicsmith/workers-test/cases";
import { at, DUES, SECOND, TIPS, value, type World } from "@civicsmith/world";
import { bring, limit } from "@civicsmith/world/intake-capture";
import { everyDimension } from "@civicsmith/world/kernel-dimension";
import { paragraph } from "@civicsmith/world/slice-content";
import { cited, opened } from "@civicsmith/world/slice-inquiry";
import { entity } from "@civicsmith/world/substrate-entities";
import { obligationsOf } from "@civicsmith/world/substrate-obligations";
import { carryOutcome, recordSuccess } from "../../contract.ts";
import { caseOf } from "./given.ts";
import { answers, breach, carrying, day, event, governs, piece, recorded, says, stating } from "./support.ts";
import { world } from "./world.ts";

/** A finding that an event met a duty, and how a paper gives that event another day. */
async function onPosting(w: World) {
  const port = await entity(w, "office", "Port Board");
  const { obligation } = await w.done("ann", declareObligation, {
    clause: "by the first of February",
    fields: {
      ...{ modality: "duty", obligor: port, obligee: null, actingFor: null, commitsTo: null },
      performance: { act: "Post the lease", moneyFacts: [], reaches: [] },
      source: { kind: "dependency", why: "The audit needs it." },
      trigger: { kind: "date", date: day("2026-11-01") },
      due: { basis: "window", date: day("2027-02-01") },
      ...{ exceptions: [], enforcer: null, observers: [], matter: null, reported: [] },
      ...{ delegation: null, reviews: null, focus: null },
    },
  } as never);
  const asOf = `${new Date(w.clock.now()).toISOString().slice(0, 19)}Z`;
  const { occurrences } = await w.done("ann", occurrencesOf, { obligation, asOf, from: null, to: null });
  const occurrence = occurrences[0]?.key ?? assert.fail("the duty has no occurrence");
  const posted = await event(w, day("2026-12-20"));
  const met = { obligation, occurrence, event: posted, exception: null, payment: null };
  await w.done("ann", matchOccurrence, { ...met, reason: "It is that posting." } as never);
  await w.pass(1000);
  const { metBy } = obligationKinds(obligationsOf(w));
  const ask = { node: obligation, kinds: [metBy], at: at(w.clock.now()), after: null, limit: 10 } as const;
  const { items } = value(neighbours(everyDimension(w), await w.as("ann"), OBLIGATIONS_PACKAGE.name, ask as never));
  const [{ from, to, id, derivation } = assert.fail("nothing is derived of it")] = items;
  const question = await opened(w, "Was the lease posted in time?");
  const target = { kind: "derived_connection", id, relationship: metBy, from, to, ...derivation };
  await cited(w, question, { target } as never);
  await answers(w, question);

  /** A paper that one project alone may see gives the event another day, of which the finding hears then, or later. */
  const given = async (on: string, only: Id<string>, later = 0) => {
    await w.pass(1000);
    const { document } = await bring(w, `It was posted on ${on}.`);
    await limit(w, document, [only]);
    const passage = { document, extent: paragraph(0) };
    const read = { passage, kind: "meeting", value: day(on), method: "typed" };
    const { id: datedFact } = await w.done("ann", askForDate, read as never);
    await governs(w, posted, { datedFact, passage } as never);
    w.clock.advance(later);
    await w.settle();
  };
  return { question, given };
}

export const Cases = casesObject({
  // canon:6zes3v — A success record says the team's action caused the change only on evidence other than the team's own act
  // canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
  "a connection undone by a hidden paper still shows a cause, and one that the project's own paper undoes shows none":
    async (state, env) => {
      const w = world(state, env);
      const { question, given } = await onPosting(w);
      const shown = await piece(w, "The minutes: the lease was put to a vote.");
      const act = await event(w, day("2024-06-03"));
      const shows = async () => {
        const cause = { says: says("The posting did."), shownBy: [{ question }] };
        const answer = await w.ask("ann", recordSuccess, stating({ event: act }, [shown.given], { cause }));
        return answer.ok ? "accepted" : [answer.code, answer.items];
      };
      assert.equal(await shows(), "accepted");

      // By the 22nd, as of which the connection was derived, an event of either day had not happened.
      await given("2026-12-27", DUES);
      assert.equal(await shows(), "accepted");
      await given("2026-12-29", TIPS);
      assert.deepEqual(await shows(), ["cause_own_act_only", [question]]);
    },

  // canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
  // canon:4v8k5m — A held check is void as soon as anything it covered changes
  "a case is told of a day under its success that an open paper moved, heard of seconds later too, and only judged again for a hidden one":
    async (state, env) => {
      const w = world(state, env);
      const its = await breach(w);
      const { slot, of } = caseOf(w, its.found);
      const { question, given } = await onPosting(w);
      const act = await event(w, day("2024-06-03"));
      const { success } = await recorded(w, stating({ event: act }, [{ question }]));
      await w.done("ann", carryOutcome, carrying({ success }, its));
      let last: string | null = null;
      const moved = () => {
        const now = slot.movedAfter(TIPS, of, last) ?? assert.fail("it can't be told");
        last = now.next;
        return [now.moved, now.again === true];
      };
      moved();
      assert.deepEqual(moved(), [false, false]);
      await given("2026-12-27", DUES, 5 * SECOND);
      assert.deepEqual(
        [moved(), moved()],
        [
          [false, true],
          [false, false],
        ],
      );
      await given("2026-12-29", TIPS, 5 * SECOND);
      assert.deepEqual([moved()[0], moved()], [true, [false, false]]);
    },
});
