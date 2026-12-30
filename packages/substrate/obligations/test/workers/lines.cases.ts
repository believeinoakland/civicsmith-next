// A due date counted on the calendar of an office above is told to each by the lines between offices that they see: whoever
// doesn't see by which line the calendar was found is told, and recorded, the day that they would read themselves.
import assert from "node:assert/strict";
import type { CallContext } from "@civicsmith/kernel-ops";
import { registerGoverningLines, registerOfficeReader } from "@civicsmith/substrate-calendar";
import type { EntityId } from "@civicsmith/substrate-entities";
import {
  lineKinds,
  officeReadAs,
  recordLine,
  seededOffice,
  seedOffices,
  withdrawLine,
} from "@civicsmith/substrate-organisations";
import { attest, chooseGoverning, datedFactOf } from "@civicsmith/substrate-time";
import { casesObject } from "@civicsmith/workers-test/cases";
import {
  changeLimits,
  type ObligationId,
  occurrencesOf,
  overdueNoticed,
  standsOn,
  transitionsFor,
} from "../../contract.ts";
import {
  at,
  captured,
  day,
  declared,
  entity,
  event,
  expunged,
  fields,
  firePass,
  heldFact,
  limitedSince,
  looked,
  norm,
  PROJECT_A,
  PROJECT_B,
  page,
  value,
  type World,
  world,
  wrote,
  ZONE,
} from "./support.ts";

// The desk's own calendar is the town's, open on Friday 14 August 2026; the town clerk's isn't, and nobody works on Sunday.
const [THURSDAY, FRIDAY, SATURDAY, SUNDAY] = ["2026-08-13", "2026-08-14", "2026-08-15", "2026-08-16"] as const;

/** The town, whose offices' calendars are found as in the product, its clerk, and a desk; and a duty of the desk that is due
 *  one business day after Thursday, a date that the duty states. */
async function town(s: DurableObjectState) {
  const w = await world(s, {
    before: (_, { calendar, organisations }) => {
      value(registerGoverningLines(calendar, [lineKinds(organisations).lines.part_of]));
      value(
        registerOfficeReader(calendar, (ctx, named) => {
          const office = officeReadAs(organisations, named);
          return { office, rule: seededOffice(organisations, ctx, office)?.rule ?? null };
        }),
      );
    },
  });
  at(w, `${THURSDAY}T16:00:00Z`);
  const { created } = await wrote(w, seedOffices, {}, w.ctx.ada);
  const clerk = created.find(({ rule }) => rule.entry.startsWith("counterparties/Town Clerk/"))?.office;
  assert.ok(clerk);
  const desk = await entity(w, "office", "Records Desk");
  const n = await norm(w);
  const due = {
    ...{ basis: "rule", statedBy: "law", norm: null, after: { days: 1, count: "business" } },
    cites: page(captured(w)),
  };
  const dutyOf = (over: Record<string, unknown> = {}) => declared(w, fields(desk, n, { due, ...over }));
  const duty = await dutyOf({ trigger: { kind: "date", date: day(THURSDAY) } });
  return { w, clerk, desk, duty, dutyOf };
}

/** Records, as who sees every project, that an office is part of another, as a document says; answers the line. */
async function partOf(w: World, from: EntityId, to: EntityId, document: string, end: unknown = null): Promise<string> {
  const said = { kind: "part_of", from, to, role: null, capacity: null, title: null };
  const valid = { valid: { from: "2020-01-01", to: end, precision: "day", zone: ZONE } };
  return (await wrote(w, recordLine, { ...said, valid, basis: { passage: page(document) } }, w.ctx.ada)).line;
}

const inB = (w: World): CallContext => ({ ...w.ctx.bo, sight: { ...w.ctx.bo.sight, projects: [PROJECT_B] } });

/** What a duty's changes say to a call: each state with its due day, and how often it was noticed as overdue. */
async function told(w: World, obligation: ObligationId, ctx: CallContext): Promise<readonly string[]> {
  const asked = { obligation, occurrence: null, knownOn: null, after: null, limit: 50 };
  const { items } = value(await transitionsFor(w.obligations, ctx, asked));
  const noticed = value(overdueNoticed(w.obligations, ctx, null, 500)).items.filter(
    (one) => one.obligation === obligation,
  );
  return [...items.map((one) => `${one.state} ${one.derivation.dueDate?.value}`), `noticed ${noticed.length}`];
}

/** Runs the consumers on a day at an hour, and in the two minutes after it: of one state recorded for several, each waits
 *  a second for the one before it. */
async function pass(w: World, on: string, hour = "16"): Promise<void> {
  for (const minute of ["00", "01", "02"]) {
    at(w, `${on}T${hour}:${minute}:00Z`);
    await firePass(w);
  }
}

const tableOf = (s: DurableObjectState): string => {
  const [table] = s.storage.sql
    .exec(`SELECT name FROM sqlite_master WHERE type = 'table' AND name LIKE '%obligations%transition'`)
    .toArray();
  return String(table?.name ?? assert.fail("no table of transitions is held"));
};
const rowsHeld = (s: DurableObjectState) => s.storage.sql.exec(`SELECT * FROM "${tableOf(s)}"`).toArray();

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
    await partOf(w, desk, clerk, captured(w), { event: left, edge: "end" });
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
    const { on } = standsOn(w.obligations, w.ctx.ann, { obligation: duty, days, occurrence });
    const paper = datedFactOf(w.time, w.ctx.ann, attestation.datedFact)?.passage.document;
    assert.ok(paper !== undefined && on.some((one) => one === paper));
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
