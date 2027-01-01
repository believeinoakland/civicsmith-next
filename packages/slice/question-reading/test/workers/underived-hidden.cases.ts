// What a paper limited to another project does to a connection that a finding rests on, where by it the event hadn't met
// the duty yet: each is told of it by what they may see, and the letters are the same for all. Ann works in every project,
// Cy in the second alone, and Bo not in it.
import assert from "node:assert/strict";
import { neighbours } from "@civicsmith/kernel-dimension";
import type { Id } from "@civicsmith/kernel-grammar";
import type { LegTarget } from "@civicsmith/slice-basis";
import { matchOccurrence, OBLIGATIONS_PACKAGE, obligationKinds } from "@civicsmith/substrate-obligations";
import { askForDate, attest, chooseGoverning, holdEvent } from "@civicsmith/substrate-time";
import { casesObject } from "@civicsmith/workers-test/cases";
import { chainOf, underivedMoves } from "../../contract.ts";
import { at, type CallerName, DUES, value } from "./callers.ts";
import { begin } from "./duty.ts";
import { para } from "./support.ts";

const EACH = ["ann", "bo", "cy"] as const;
const day = (on: string) => ({ value: on, precision: "day", zone: "America/Los_Angeles" });

export const Cases = casesObject({
  // canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
  // canon:m3nb22 — A count is a disclosure
  // canon:2ydqg7 — A derived connection has a deterministic id from its kind, ends, as-of date and method
  "a connection that only a hidden paper undoes is undone to who may see that, may be cited by who can't, and counts the same for all":
    async (state, env) => {
      const t = await begin(state, env);
      const { id: event } = await t.done("ann", holdEvent, {
        ...{ kind: "meeting", status: "scheduled", where: null, concerns: [], within: null },
        attestation: { testimony: { basis: "The clerk said so.", date: day("2026-12-20") } },
      } as never);
      const { obligation, occurrence } = t.target as Extract<LegTarget, { readonly kind: "occurrence" }>;
      const met = { obligation, occurrence, event, exception: null, payment: null };
      await t.done("ann", matchOccurrence, { ...met, reason: "It is that posting." });
      await t.pass(1000);
      const { metBy } = obligationKinds(t.w.obligations);
      const ask = { node: obligation, kinds: [metBy], at: at(t.w.clock.now()), after: null, limit: 10 } as const;
      const derived = neighbours(t.w.dimensions, await t.w.as("ann"), OBLIGATIONS_PACKAGE.name, ask as never);
      const [one = assert.fail("nothing is derived of it")] = value(derived).items;
      const { from, to, id: name, derivation } = one;
      const target = { kind: "derived_connection", id: name, relationship: metBy, from, to, ...derivation } as never;
      const { id: question } = await t.asked("Was the lease posted?");
      const leg = await t.cited(question, t.cites(target));

      const says = async (on: string, limitedTo: Id<string> | null) => {
        await t.pass(1000);
        const paper = await t.paper(`It was on ${on}.\n`, `https://port.example.org/${on}`);
        if (limitedTo !== null) await t.limit(paper, [limitedTo]);
        const passage = { document: paper, extent: para(0) };
        const read = { passage, kind: "meeting", value: day(on), method: "typed" };
        const { id: datedFact } = await t.done("ann", askForDate, read as never);
        const { attestations } = await t.done("ann", attest, { event, attestation: { datedFact, passage } } as never);
        const attestation = String(attestations.at(-1)?.id);
        await t.done("ann", chooseGoverning, { event, attestation, reason: "It was written later." });
        await t.settle();
      };
      /** What a member is told became of the connection, and by which moves. */
      const told = async (who: CallerName) => {
        const { conditions } = await t.shown(question, leg, who);
        return { codes: conditions.map(({ what }) => what), moves: conditions.map(({ move }) => move) };
      };
      const counts = async () => {
        const all = [];
        for (const who of EACH) all.push((await t.shown(question, leg, who)).connection);
        return all;
      };
      const letters = async () => (await t.read({ id: question, leg })).map(([, , axes]) => axes);
      const isGoneToAll = async () => {
        const asked = { question, version: null, stands: new Map(), audience: "team", credits: [] } as const;
        const chain = value(await chainOf(t.w.reading, await t.w.as("scheduler"), asked));
        return chain.findings.get(question)?.legs[0]?.dutyGone;
      };
      const movesTold = async (who: CallerName) => underivedMoves(t.w.reading, await t.w.as(who), question, leg.target);
      const [before, graded] = [await counts(), await letters()];
      for (const who of EACH) assert.deepEqual((await told(who)).codes, [], who);

      // By the 22nd, as of which the connection was derived, an event of the 27th had not happened.
      await says("2026-12-27", DUES);
      const hidden = { ann: await told("ann"), bo: await told("bo"), cy: await told("cy") };
      assert.deepEqual([hidden.ann.codes, hidden.bo.codes, hidden.cy.codes], [["underived"], [], ["underived"]]);
      assert.deepEqual(hidden.ann.moves, hidden.cy.moves);
      assert.deepEqual([await counts(), await letters(), await isGoneToAll()], [before, graded, false]);
      assert.deepEqual([(await movesTold("cy")).length, (await movesTold("bo")).length], [2, 1]);
      assert.ok((await movesTold("cy")).includes(hidden.cy.moves[0] as never));
      const other = await t.held((await t.asked("Was the notice posted?")).id, "bo");
      const [ann, bo] = [
        await t.judged(other, t.cites(target), false, "ann"),
        await t.judged(other, t.cites(target), false, "bo"),
      ];
      assert.deepEqual([ann.ok ? null : ann.code, bo.ok], ["connection_underived", true]);

      await says("2026-12-29", null);
      const open = { ann: await told("ann"), bo: await told("bo"), cy: await told("cy") };
      for (const who of EACH) assert.deepEqual(open[who].codes, ["underived"], who);
      assert.deepEqual(open.bo.moves, open.ann.moves);
      assert.notDeepEqual(open.ann.moves, hidden.ann.moves, "undone to all it is another move than to some");
      assert.deepEqual([await movesTold("bo"), await isGoneToAll()], [open.bo.moves, true]);
      assert.deepEqual(
        (await counts()).map(({ state: is }) => is),
        ["undetermined", "undetermined", "undetermined"],
      );
    },
});
