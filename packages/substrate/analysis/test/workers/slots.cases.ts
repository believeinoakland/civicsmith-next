// What analysis fills the slots of lower packages with: organisations' roster source and obligations' measured
// evidence; and the start's registrations.
import assert from "node:assert/strict";
import { casesObject } from "@civicsmith/workers-test/cases";
import {
  acceptCalculation,
  createCalculation,
  occurrenceEvidence,
  rosterSource,
  startAnalysis,
} from "../../contract.ts";
import {
  captured,
  column,
  day,
  entity,
  heldUses,
  identifier,
  page,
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

  // canon:kqg8pf — A measured occurrence may cite a calculation as its evidence
  // canon:wh3v52 — A calculation with any input the viewer may not see is withheld whole, answered as an absent one
  "an accepted calculation naming an occurrence is its measured evidence, to a caller who may see it whole": async (
    s,
  ) => {
    const w = await world(s);
    const obligation = (await heldUses(w, ["waiver"])).power;
    const occurrence = `OCC-${"a".repeat(32)}`;
    const make = (cites: string) =>
      wrote(w, createCalculation, {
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
        evidenceOf: [{ obligation, occurrence }],
        focus: null,
      });
    const open = await make(captured(w));
    const hidden = await make(captured(w, true));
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
