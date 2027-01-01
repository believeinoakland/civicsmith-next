// Whether an outcome that waits for a case holds, to a member who withdrew an event that it goes by as recorded by mistake:
// the same whether or not a paper of another project, which that member doesn't see, still holds that event.
import assert from "node:assert/strict";
import { linkCure } from "@civicsmith/slice-breach-effects";
import { addParticipant, attest, eventsConcerning, withdrawEvent } from "@civicsmith/substrate-time";
import { casesObject } from "@civicsmith/workers-test/cases";
import { DUES, SECOND, type Who } from "@civicsmith/world";
import { paragraph, passage } from "@civicsmith/world/slice-content";
import { timeOf } from "@civicsmith/world/substrate-time";
import { canceled } from "@civicsmith/world-determinations/cases";
import { carryOutcome, outcomesCarried, withdrawCarried } from "../../contract.ts";
import { breach, carrying, harm, piece, putRight, rested } from "./support.ts";
import { world } from "./world.ts";

export const Cases = casesObject({
  // canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
  "an outcome whose event was withdrawn holds no more to who withdrew it, nor can they carry it, whatever a hidden paper still holds":
    async (state, env) => {
      const w = world(state, env);
      const its = await breach(w);
      const letter = await canceled(w, { on: "2024-08-04", by: its.office });
      const undone = await passage(w, letter.document, 0);
      const linking = { breach: its.id, norm: its.norm, portion: null, cure: { undone }, why: null };
      const { cure } = (await w.done("ann", linkCure, linking)).cure;
      const addressed = await harm(w, its);
      await putRight(w, its, addressed);
      const { carried } = (await w.done("ann", carryOutcome, carrying({ cure }, its))).carried;
      await w.done("ann", carryOutcome, carrying({ addressed }, its));
      const told = async (who: Who) => {
        await rested();
        const waits = await w.done(who, outcomesCarried, { case: its.case });
        return waits.carried.map(({ holds, out }) => [holds, out?.why ?? null]);
      };
      const stands = [true, null];
      assert.deepEqual(await told("bo"), [stands, stands]);

      // That the office wrote the letter is told by its event; and, to ann alone, by a paper of her other project too.
      const days = { from: "2024-08-04", to: null };
      const read = eventsConcerning(timeOf(w), await w.as("ann"), its.office as never, ["termination"], 100, days);
      const own = (read.ok ? read.value.events : []).at(-1) ?? assert.fail("the letter tells of an event");
      const by = own.attestations[0]?.by;
      assert.ok(by !== undefined && "datedFact" in by);
      const paper = await piece(w, "The office wrote that letter.", DUES);
      const hidden = { document: paper.document, extent: paragraph(0) };
      const held = await w.done("ann", attest, {
        event: own.id,
        attestation: { datedFact: by.datedFact, passage: hidden },
      } as never);
      const known = new Set<string>(own.attestations.map(({ id }) => id));
      const added = held.attestations.find(({ id }) => !known.has(id))?.id ?? assert.fail("it isn't attested anew");
      const author = { event: own.id, entity: its.office, role: "author", attestation: added, vote: null };
      await w.done("ann", addParticipant, author as never);
      await w.pass(SECOND);
      await w.done("bo", withdrawEvent, { event: own.id, reason: "The office never wrote it." });
      // No case goes by the letter any more, nor states the breach without it, which each of them is told.
      const inNoCase = [true, "event_withdrawn"];
      const over = [false, "event_withdrawn"];
      assert.deepEqual(
        [await told("ann"), await told("bo")],
        [
          [inNoCase, inNoCase],
          [over, inNoCase],
        ],
      );
      // Carrying it tells him of no such paper either: it is refused to him, though ann, who sees the paper, may carry it.
      const refused = (what: Parameters<typeof carrying>[0]) => w.refused("bo", carryOutcome, carrying(what, its));
      await w.done("ann", withdrawCarried, { carried });
      assert.equal(await refused({ cure }), "nothing_to_carry");
      await w.done("ann", carryOutcome, carrying({ cure }, its));
      await w.pass(SECOND);
      await w.done("ann", withdrawEvent, { event: own.id, reason: "The paper is of another letter." });
      assert.deepEqual(await told("bo"), [inNoCase, over]);
      assert.equal(await refused({ cure }), "nothing_to_carry");

      await w.pass(SECOND);
      await w.done("bo", withdrawEvent, { event: its.act, reason: "It was never signed." });
      assert.deepEqual(await told("bo"), [over, over]);
      assert.deepEqual(
        [await refused({ cure }), await refused({ addressed })],
        ["nothing_to_carry", "nothing_to_carry"],
      );
    },
});
