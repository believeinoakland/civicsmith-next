// A due date counted on the calendar of an office above is told to each by the lines between offices that they see: whoever
// doesn't see by which line the calendar was found is told, and recorded, the day that they would read themselves.
import assert from "node:assert/strict";
import type { CallContext } from "@civicsmith/kernel-ops";
import { withdrawLine } from "@civicsmith/substrate-organisations";
import { attest, chooseGoverning, datedFactOf } from "@civicsmith/substrate-time";
import { casesObject } from "@civicsmith/workers-test/cases";
import { changeLimits, occurrencesOf, standsOn, transitionsFor } from "../../contract.ts";
import { FRIDAY, inB, partOf, pass, rowsHeld, SATURDAY, SUNDAY, THURSDAY, tableOf, told, town } from "./lines-town.ts";
import {
  captured,
  entity,
  event,
  expunged,
  heldFact,
  limitedSince,
  looked,
  PROJECT_A,
  PROJECT_B,
  value,
  wrote,
} from "./support.ts";

/** What is told where the day is Friday, and where it is Saturday, once each was over. */
const BY_TOWN = [`pending ${FRIDAY}`, `overdue ${FRIDAY}`, "noticed 1"];
const BY_CLERK = [`pending ${SATURDAY}`, `overdue ${SATURDAY}`, "noticed 1"];

export const Cases = casesObject({
  // canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
  // canon:m3nb22 — A count is a disclosure
  // canon:6t0dsw — An overdue occurrence of an adopted obligation reaches members once
  "a line that one project alone sees moves the due date for them, whatever set the duty off, and each hears of it once":
    async (s) => {
      const { w, clerk, desk, duty, dutyOf } = await town(s);
      const letter = captured(w, true);
      await partOf(w, desk, clerk, letter);
      const met = await dutyOf({ trigger: { kind: "event", eventKind: "meeting", entity: desk } });
      await event(w, "meeting", THURSDAY, [desk]);
      await pass(w, THURSDAY);
      await pass(w, SATURDAY);
      for (const one of [duty, met]) {
        assert.deepEqual(await told(w, one, w.ctx.bo), BY_TOWN);
        assert.deepEqual(await told(w, one, w.ctx.ann), [`pending ${SATURDAY}`, "noticed 0"]);
      }
      await pass(w, SUNDAY);
      for (const one of [duty, met]) {
        assert.deepEqual(await told(w, one, w.ctx.bo), BY_TOWN);
        assert.deepEqual(await told(w, one, w.ctx.ann), BY_CLERK);
      }
      // Whoever asks to whom Ann's change may be told hears of nobody outside her project.
      const asked = { obligation: duty, occurrence: null, knownOn: null, after: null, limit: 50 };
      const last = value(await transitionsFor(w.obligations, w.ctx.ann, asked)).items.at(-1);
      assert.ok(last);
      const { limitedTo } = changeLimits(w.obligations, w.ctx.scheduler, last);
      assert.ok(limitedTo.length > 0 && limitedTo.every((one) => one.includes(PROJECT_A)), JSON.stringify(limitedTo));
      // A table that Ann makes of it says that it takes the letter to see how it stood.
      const days = { earliest: THURSDAY, latest: THURSDAY };
      const onLetter = async (ctx: CallContext) => {
        const at = { obligation: duty, asOf: `${SUNDAY}T16:00:00Z`, from: THURSDAY, to: SUNDAY };
        const [occurrence] = (await looked(w, occurrencesOf, at, ctx)).occurrences;
        assert.ok(occurrence);
        return standsOn(w.obligations, ctx, { obligation: duty, days, occurrence }).on.some((one) => one === letter);
      };
      assert.deepEqual([await onLetter(w.ctx.ann), await onLetter(w.ctx.bo)], [true, false]);
      const held = rowsHeld(s).length;
      await pass(w, SUNDAY, "18");
      assert.equal(rowsHeld(s).length, held, "a pass more adds nothing");
    },

  // canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
  // canon:p80hn5 — A fact from a public document follows that document's visibility
  "of a line limited afterwards what was told by it is told to its project alone, and the others their own; one that all see again moves theirs":
    async (s) => {
      const { w, clerk, desk, duty } = await town(s);
      const chart = captured(w);
      await partOf(w, desk, clerk, chart);
      await pass(w, THURSDAY);
      assert.equal(rowsHeld(s).length, 1, "one row, told to all");
      for (const ctx of [w.ctx.ann, w.ctx.bo])
        assert.deepEqual(await told(w, duty, ctx), [`pending ${SATURDAY}`, "noticed 0"]);
      limitedSince(w, [chart]);
      assert.deepEqual(await told(w, duty, w.ctx.bo), ["noticed 0"]);
      await pass(w, FRIDAY);
      assert.deepEqual(await told(w, duty, w.ctx.bo), [`pending ${FRIDAY}`, "noticed 0"]);
      assert.deepEqual(await told(w, duty, w.ctx.ann), [`pending ${SATURDAY}`, "noticed 0"]);
      await pass(w, SATURDAY);
      assert.deepEqual(await told(w, duty, w.ctx.bo), BY_TOWN);
      const open = await partOf(w, desk, clerk, captured(w));
      await pass(w, SATURDAY, "18");
      await pass(w, SUNDAY);
      const again = [`pending ${SATURDAY}`, `overdue ${SATURDAY}`, "noticed 2"];
      assert.deepEqual(await told(w, duty, w.ctx.bo), [...BY_TOWN.slice(0, 2), ...again]);
      assert.deepEqual(await told(w, duty, w.ctx.ann), BY_CLERK);
      // Withdrawn, it takes nothing from what was told by it.
      await wrote(w, withdrawLine, { line: open, reason: "It was of another desk." });
      assert.deepEqual(await told(w, duty, w.ctx.bo), [...BY_TOWN.slice(0, 2), ...again]);
    },

  // canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
  "where two projects each see another way up to one office, each is told by its own, and whoever sees neither by none":
    async (s) => {
      const { w, clerk, desk, duty } = await town(s);
      const bureau = await entity(w, "office", "Bureau");
      await partOf(w, desk, bureau, captured(w));
      await partOf(w, bureau, clerk, captured(w, PROJECT_B));
      await partOf(w, desk, clerk, captured(w, PROJECT_A));
      await pass(w, THURSDAY);
      await pass(w, SATURDAY);
      await pass(w, SUNDAY);
      assert.deepEqual(await told(w, duty, w.ctx.ann), BY_CLERK);
      assert.deepEqual(await told(w, duty, inB(w)), BY_CLERK);
      assert.deepEqual(await told(w, duty, w.ctx.bo), BY_TOWN);
    },

  // canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
  // canon:rxzg3q — An event's "when" is derived from its governing attestation, rebuilt with every change to its attestations, and refused when stale
  "a line that all see, whose end one project alone knows, counts for the others till the end that they see": async (
    s,
  ) => {
    const { w, clerk, desk, duty } = await town(s);
    const { id: left, attestations } = await event(w, "departure", "2026-12-31");
    const chart = captured(w);
    await partOf(w, desk, clerk, chart, { event: left, edge: "end" });
    // A letter of Ann's project says that the desk had left on 1 August, and is what the record goes by.
    const attestation = { datedFact: await heldFact(w, "2026-08-01", true), passage: null };
    const now = (await wrote(w, attest, { event: left, attestation })).attestations;
    const letter = now.find(({ id }) => !attestations.some((one) => one.id === id))?.id;
    await wrote(w, chooseGoverning, { event: left, attestation: letter, reason: "It tells the day." });
    await pass(w, THURSDAY);
    await pass(w, SATURDAY);
    await pass(w, SUNDAY);
    assert.deepEqual(await told(w, duty, w.ctx.ann), BY_TOWN);
    assert.deepEqual(await told(w, duty, w.ctx.bo), BY_CLERK);
    // Whoever sees the line, and not when it ended, would count by it.
    const at = { obligation: duty, asOf: `${SUNDAY}T16:00:00Z`, from: THURSDAY, to: SUNDAY };
    const [occurrence] = (await looked(w, occurrencesOf, at)).occurrences;
    assert.ok(occurrence);
    const days = { earliest: THURSDAY, latest: THURSDAY };
    const { on, beside } = standsOn(w.obligations, w.ctx.ann, { obligation: duty, days, occurrence });
    const paper = datedFactOf(w.time, w.ctx.ann, attestation.datedFact)?.passage.document;
    const its = beside.filter(({ needs }) => needs.some((one) => one === paper)).map(({ seeing }) => seeing);
    assert.deepEqual([on.some((one) => one === paper), its], [false, [[chart]]]);
  },

  // canon:xr88q9 — What Civicsmith filled into a letter from a document goes once that document is expunged
  // canon:2tmbhk — Expunging reaches history and its manifest, leaving a tombstone
  "a day counted by a line goes once the document that says the line is expunged, and what the others were told stays":
    async (s) => {
      const { w, clerk, desk, duty } = await town(s);
      const letter = captured(w, true);
      await partOf(w, desk, clerk, letter);
      await pass(w, THURSDAY);
      const daysHeld = () => rowsHeld(s).filter((row) => JSON.stringify(row).includes(SATURDAY)).length;
      assert.equal(daysHeld(), 1);
      const before = await told(w, duty, w.ctx.bo);
      await expunged(w, letter, { ground: "confidential" });
      assert.deepEqual(await told(w, duty, w.ctx.ann), ["noticed 0"]);
      await pass(w, FRIDAY);
      assert.equal(daysHeld(), 0);
      assert.deepEqual([await told(w, duty, w.ctx.ann), await told(w, duty, w.ctx.bo)], [before, before]);
      assert.deepEqual(before, [`pending ${FRIDAY}`, "noticed 0"]);
    },

  // canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
  // canon:ar2gpe — A recorded change is never rewritten by a later capture, correction or rule change
  "a change recorded before its lines were kept is told to whoever sees every line above the office, and to nobody else":
    async (s) => {
      const { w, clerk, desk, duty } = await town(s);
      const chart = captured(w);
      await partOf(w, desk, clerk, chart);
      await pass(w, THURSDAY);
      const [db, table] = [s.storage.sql, tableOf(s)];
      // Nothing in the product rewrites a row, so what forbids it is lifted here.
      const forbids =
        "SELECT name FROM sqlite_master WHERE type = 'trigger' AND tbl_name = ? AND name LIKE '%append_only%'";
      for (const { name } of db.exec(forbids, table).toArray()) db.exec(`DROP TRIGGER "${name}"`);
      db.exec(`UPDATE "${table}" SET rests = json_remove(rests, '$.lines'), documents = '[]'`);
      const first = [`pending ${SATURDAY}`, "noticed 0"];
      assert.deepEqual([await told(w, duty, w.ctx.ann), await told(w, duty, w.ctx.bo)], [first, first]);
      limitedSince(w, [chart]);
      assert.deepEqual([await told(w, duty, w.ctx.ann), await told(w, duty, w.ctx.bo)], [first, ["noticed 0"]]);
      await pass(w, FRIDAY);
      const own = [`pending ${FRIDAY}`, "noticed 0"];
      assert.deepEqual([await told(w, duty, w.ctx.ann), await told(w, duty, w.ctx.bo)], [first, own]);
      assert.equal(rowsHeld(s).length, 2);
    },
});
