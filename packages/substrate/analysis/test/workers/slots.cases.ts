// What analysis fills the slots of lower packages with: organisations' roster source and obligations' measured
// evidence; and the start's registrations.
import assert from "node:assert/strict";
import { casesObject } from "@civicsmith/workers-test/cases";
import {
  acceptCalculation,
  createCalculation,
  occurrenceEvidence,
  readCalculation,
  rosterSource,
  startAnalysis,
} from "../../contract.ts";
import {
  act,
  attested,
  capture,
  captured,
  column,
  day,
  entity,
  heldUses,
  hiddenEvent,
  identifier,
  looked,
  occurrenceOf,
  page,
  refusedWith,
  table,
  value,
  world,
  wrote,
  YEAR,
} from "./support.ts";

const ROSTER = [
  column("unit", "string", { role: "roster_organisation", resolves: { space: "vendor" } }),
  column("staff", "string", { role: "roster_person", resolves: { space: "vendor" } }),
  column("post", "string", { role: "roster_post" }),
];

export const Cases = casesObject({
  // canon:6sesx5 — A payroll or staff roster stays a captured table, never copied into lines
  // canon:q12cj6 — Staffing as of a date is read from rosters as tables, and an overlap read says so
  "a roster valid on the day is read for an organisation's units, each row as written with the person it resolved to":
    async (s) => {
      const w = await world(s);
      const office = await entity(w, "office", "Town Clerk");
      const person = await entity(w, "person", "Dana Reyes");
      await identifier(w, office, "vendor", "V-500");
      await identifier(w, person, "vendor", "V-501");
      const vintage = {
        key: "staff",
        valid: { valid: { from: "2025-01-01", to: "2025-12-31", precision: "day", zone: "America/Halifax" } },
      };
      const t = value(
        await table(w, "unit,staff,post\r\nV-500,V-501,Deputy Clerk\r\nV-600,V-502,Harbour Master\r\n", ROSTER, {
          vintage,
        }),
      ).written;
      const source = rosterSource(w.analysis);
      const ask = (at: string) => ({ organisation: office, units: [], at: day(at) as never });
      assert.deepEqual(value(source(w.ctx.ann, ask("2025-06-01"))), [
        {
          table: t.key,
          entries: [{ row: "2", name: "V-501", post: "Deputy Clerk", person }],
          more: false,
          level: "content",
        },
      ]);
      assert.deepEqual(value(source(w.ctx.ann, ask("2026-06-01"))), []);
    },

  // canon:q12cj6 — Staffing as of a date is read from rosters as tables, and an overlap read says so
  "a roster whose vintage does not settle the date is not read, and the answer says why": async (s) => {
    const w = await world(s);
    const office = await entity(w, "office", "Town Clerk");
    const person = await entity(w, "person", "Dana Reyes");
    await identifier(w, office, "vendor", "V-500");
    await identifier(w, person, "vendor", "V-501");
    const vintage = {
      key: "staff",
      valid: { valid: { from: "2025-06-01", to: "2025-12-31", precision: "day", zone: "America/Halifax" } },
    };
    const t = value(await table(w, "unit,staff,post\r\nV-500,V-501,Deputy Clerk\r\n", ROSTER, { vintage })).written;
    const source = rosterSource(w.analysis);
    const ask = (at: unknown) => ({ organisation: office, units: [], at: at as never });
    assert.deepEqual(value(source(w.ctx.ann, ask({ value: "2025", precision: "edtf", zone: "America/Halifax" }))), [
      { table: t.key, entries: [], more: false, level: "content", notRead: "vintage_undetermined" },
    ]);
    assert.deepEqual(value(source(w.ctx.ann, ask(day("2025-07-01")))), [
      {
        table: t.key,
        entries: [{ row: "2", name: "V-501", post: "Deputy Clerk", person }],
        more: false,
        level: "content",
      },
    ]);
    assert.deepEqual(value(source(w.ctx.ann, ask(day("2025-01-01")))), []);
  },

  // canon:q12cj6 — Staffing as of a date is read from rosters as tables, and an overlap read says so
  // canon:3r1jr9 — Rows may be keyed by person, and joined to registered people only through an identifier or a captured crosswalk
  "a roster resolved through a crosswalk is read for who may see the crosswalk, and one of no stated vintage is not read, with why":
    async (s) => {
      const w = await world(s);
      const office = await entity(w, "office", "Town Clerk");
      await identifier(w, office, "vendor", "V-500");
      const pairs = "local,official\r\nClerk,V-500\r\n";
      const walk = value(
        await table(
          w,
          pairs,
          [
            column("local", "string", { role: "crosswalk_from" }),
            column("official", "string", { role: "crosswalk_to", resolves: { space: "vendor" } }),
          ],
          { capture: capture(w, pairs, true) },
        ),
      ).written;
      const crossed = [
        column("unit", "string", { role: "roster_organisation", resolves: { crosswalk: walk.key } }),
        column("staff"),
        column("post", "string", { role: "roster_post" }),
      ];
      const vintage = {
        key: "staff",
        valid: { valid: { from: "2025-01-01", to: "2025-12-31", precision: "day", zone: "America/Halifax" } },
      };
      const walked = value(
        await table(w, "unit,staff,post\r\nClerk,V-501,Deputy Clerk\r\n", crossed, { vintage }),
      ).written;
      const undated = value(await table(w, "unit,staff,post\r\nV-500,V-501,Deputy Clerk\r\n", ROSTER)).written;
      const source = rosterSource(w.analysis);
      const ask = { organisation: office, units: [], at: day("2025-06-01") as never };
      const notRead = {
        table: undated.key,
        entries: [],
        more: false,
        level: "content",
        notRead: "vintage_undetermined",
      };
      assert.deepEqual(value(source(w.ctx.ann, ask)), [
        {
          table: walked.key,
          entries: [{ row: "2", name: "", post: "Deputy Clerk", person: null }],
          more: false,
          level: "content",
        },
        notRead,
      ]);
      assert.deepEqual(value(source(w.ctx.bo, ask)), [notRead]);
    },

  // canon:kqg8pf — A measured occurrence may cite a calculation as its evidence
  // canon:wh3v52 — A calculation with any input the viewer may not see is withheld whole, answered as an absent one
  "an accepted calculation naming an occurrence is its measured evidence, to a caller who may see it whole": async (
    s,
  ) => {
    const w = await world(s);
    const obligation = (await heldUses(w, ["waiver"])).power;
    const occurrence = await occurrenceOf(w, obligation);
    const make = (cites: string, named = occurrence) =>
      act(w, createCalculation, {
        question: "When was the reply sent?",
        terms: { counts: "the reply", population: null, definition: null, measuresOn: day("2026-02-20") },
        period: YEAR,
        kind: "count",
        inputs: [{ name: "n", ref: { figure: { value: "1", sign: "+", precision: "exact" }, cites: page(cites) } }],
        recipe: {
          method: "bio-calc/1",
          inputs: [{ name: "n", kind: "figure" }],
          steps: [{ as: "m", op: "round", of: "n", places: 0, mode: "half_even" }],
          output: "m",
        },
        threshold: null,
        methodNote: null,
        evidenceOf: [{ obligation, occurrence: named }],
        focus: null,
      });
    const open = value(await make(captured(w))).written;
    const hidden = value(await make(captured(w, true))).written;
    refusedWith(await make(captured(w), `OCC-${"a".repeat(32)}`), "evidence_refused");
    assert.deepEqual(open.evidenceOf, [{ obligation, occurrence }]);
    assert.deepEqual((await looked(w, readCalculation, { calculation: open.id })).evidenceOf, open.evidenceOf);
    const source = occurrenceEvidence(w.analysis);
    const ask = { obligation, version: 1, occurrence, trigger: {} as never, due: {} as never } as never;
    assert.deepEqual(value(source(w.ctx.ann, ask)), []);
    await wrote(w, acceptCalculation, { calculation: open.id, reason: "It is so." });
    await wrote(w, acceptCalculation, { calculation: hidden.id, reason: "It is so." });
    assert.deepEqual(
      value(source(w.ctx.ann, ask)).map((one) => one.calculation),
      [open.id, hidden.id],
    );
    assert.deepEqual(value(source(w.ctx.bo, ask)), [
      { calculation: open.id, when: day("2026-02-20"), grade: { scale: "capture", letter: "C" }, current: true },
    ]);
  },

  // canon:kqg8pf — A measured occurrence may cite a calculation as its evidence
  // canon:p80hn5 — A fact from a public document follows that document's visibility
  "what a calculation is evidence of is named only to who may see the event that set the occurrence running": async (
    s,
  ) => {
    const w = await world(s);
    const hearings = (entity: string) => ({ kind: "event", eventKind: "hearing", entity });
    const { clerk, power: obligation } = await heldUses(w, [], false, hearings);
    const key = value(await table(w, "a\r\n1\r\n", [column("a")])).written.key;
    const measuring = (occurrence: string) =>
      wrote(w, createCalculation, {
        question: "How many replies were sent?",
        terms: { counts: "replies", population: null, definition: null, measuresOn: null },
        period: YEAR,
        kind: "count",
        inputs: [{ name: "all", ref: { table: key } }],
        recipe: null,
        threshold: null,
        methodNote: null,
        evidenceOf: [{ obligation, occurrence }],
        focus: null,
      });
    const heard = await hiddenEvent(w, "hearing", "2026-02-10", [clerk]);
    const occurrence = await occurrenceOf(w, obligation);
    const { id: calculation, evidenceOf } = await measuring(occurrence);
    const readBy = async (ctx = w.ctx.ann) => (await looked(w, readCalculation, { calculation }, ctx)).evidenceOf;
    assert.deepEqual(evidenceOf, [{ obligation, occurrence }]);
    assert.deepEqual([await readBy(), await readBy(w.ctx.bo)], [evidenceOf, []]);
    // Told to Bo once a document he sees attests the hearing, though not that it concerned the clerk.
    await attested(w, heard.id, "2026-02-10");
    assert.deepEqual(await readBy(w.ctx.bo), []);
  },

  "a start whose registration a kernel refuses names the kernel and its code": async (s) => {
    let refused: unknown = null;
    await world(s, {
      before: (_analysis, start) => {
        refused = startAnalysis(start);
      },
    });
    assert.deepEqual(refused, {
      ok: false,
      code: "registration_refused",
      kernel: "record",
      kernelCode: "row_kind_taken",
    });
  },
});
