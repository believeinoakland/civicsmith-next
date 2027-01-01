// What a letter with Civicsmith's statement tells a member who withdrew the event of the act, as recorded by mistake: the same,
// that something of it is withheld, whether or not a paper that the member doesn't see still holds that event.
import assert from "node:assert/strict";
import { askForDate, attest, withdrawEvent } from "@civicsmith/substrate-time";
import { casesObject } from "@civicsmith/workers-test/cases";
import { DUES, SECOND, type World } from "@civicsmith/world";
import { bring, limit } from "@civicsmith/world/intake-capture";
import { paragraph } from "@civicsmith/world/slice-content";
import { stateInCase } from "@civicsmith/world/stated-cases";
import { oneOfEach } from "@civicsmith/world-actions/cases";
import { beforeApproving } from "../../contract.ts";
import { carrying, statementsOpened } from "./cited.ts";
import { prepare, readAs } from "./saying.ts";
import { opened, world } from "./world.ts";

const LETTER = "We write about the lease. {{statement}} Please answer us in writing.";
/** What bo is told of a letter: why its approval would be refused, and how it reads. */
async function toldBo(w: World, text: string) {
  const { refusedFor, otherwise } = await w.done("bo", beforeApproving, { text });
  const read = await readAs(w, text, "bo");
  return {
    codes: refusedFor.map(({ code }) => code),
    statements: read.statements.map(({ stands, now, withheld }) => [stands, now === null, withheld]),
    beside: [otherwise.length, read.basisMoved, read.withheld, read.exhibits.length, read.lines.length],
    blanks: read.blanks.map((one) => [one.name, one.value === null ? one.why : "filled"]),
  };
}

export const Cases = casesObject({
  // canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
  // canon:7tkt9r — That a rule was broken stands in a letter, a filing, a case or a counsel packet only as Civicsmith's own statement, taken whole from a live determination, or as a proposed determination that a member agreed to
  "a letter with a statement of an act whose event a member withdrew reads alike to them, whoever still holds the event":
    async (state, env) => {
      const w = world(state, env);
      const told = [];
      for (const isHeld of [false, true]) {
        const one = await oneOfEach(w);
        if (isHeld) {
          const { document } = await bring(w, "The office did it on 2026-05-01.");
          await limit(w, document, [DUES]);
          const passage = { document, extent: paragraph(0) };
          const value = { value: "2026-05-01", precision: "day", zone: "America/Halifax" };
          const read = { passage, kind: "meeting", value, method: "read" };
          const { id: datedFact } = await w.done("ann", askForDate, read as never);
          await w.done("ann", attest, { event: one.event, attestation: { datedFact, passage } } as never);
        }
        await statementsOpened(w, one, one.determination);
        stateInCase(w, one);
        const action = await opened(w, one.office, carrying(one, "not_followed"));
        const { text } = await prepare(w, action, LETTER);
        await w.pass(SECOND);
        await w.done("bo", withdrawEvent, { event: one.event, reason: "It was never done." });
        told.push(await toldBo(w, text));
      }
      const [alone, held] = told;
      assert.deepEqual(held, alone);
      assert.ok(alone?.codes.includes("statement_not_current"), JSON.stringify(alone));
      assert.deepEqual(alone?.statements, [[null, true, true]]);
      assert.equal(alone?.beside[2], true);
    },
});
