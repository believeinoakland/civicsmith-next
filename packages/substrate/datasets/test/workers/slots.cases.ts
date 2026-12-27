// What datasets fills organisations' slot of rosters with, and the start's registration.
import assert from "node:assert/strict";
import { casesObject } from "@civicsmith/workers-test/cases";
import { rosterSource, startDatasets } from "../../contract.ts";
import { capture, column, day, entity, identifier, table, value, world } from "./support.ts";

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
      const source = rosterSource(w.datasets);
      const ask = (at: string) => ({ organisation: office, units: [], at: day(at) as never });
      assert.deepEqual(value(source(w.ctx.ann, ask("2025-06-01"))).rosters, [
        {
          table: t.key,
          entries: [{ row: "2", name: "V-501", post: "Deputy Clerk", person }],
          more: false,
          level: "content",
        },
      ]);
      assert.deepEqual(value(source(w.ctx.ann, ask("2026-06-01"))).rosters, []);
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
    const source = rosterSource(w.datasets);
    const ask = (at: unknown) => ({ organisation: office, units: [], at: at as never });
    assert.deepEqual(
      value(source(w.ctx.ann, ask({ value: "2025", precision: "edtf", zone: "America/Halifax" }))).rosters,
      [{ table: t.key, entries: [], more: false, level: "content", notRead: "vintage_undetermined" }],
    );
    assert.deepEqual(value(source(w.ctx.ann, ask(day("2025-07-01")))).rosters, [
      {
        table: t.key,
        entries: [{ row: "2", name: "V-501", post: "Deputy Clerk", person }],
        more: false,
        level: "content",
      },
    ]);
    assert.deepEqual(value(source(w.ctx.ann, ask(day("2025-01-01")))).rosters, []);
    // canon:5cajqx — A reading-room or paywalled standard's text is kept inside the team
    w.fakes.keptIn.set(w.fakes.captures.get(t.capture as string)?.document as string, () => true);
    // It is said whatever body and day are asked for, so that no asking tells whom the roster names, or when.
    const harbour = await entity(w, "office", "Harbour Office");
    const kept = [{ table: t.key, entries: [], more: false, level: "content", notRead: "members_only" }];
    for (const organisation of [office, harbour])
      for (const at of ["2025-07-01", "2025-01-01"]) {
        const asked = { organisation, units: [], at: day(at) as never };
        assert.deepEqual(value(source(w.ctx.assistant, asked)).rosters, kept, `${organisation} on ${at}`);
      }
    assert.deepEqual(value(source(w.ctx.ann, { ...ask(day("2025-07-01")), organisation: harbour })).rosters, []);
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
      const source = rosterSource(w.datasets);
      const ask = { organisation: office, units: [], at: day("2025-06-01") as never };
      const notRead = {
        table: undated.key,
        entries: [],
        more: false,
        level: "content",
        notRead: "vintage_undetermined",
      };
      assert.deepEqual(value(source(w.ctx.ann, ask)).rosters, [
        {
          table: walked.key,
          entries: [{ row: "2", name: "", post: "Deputy Clerk", person: null }],
          more: false,
          level: "content",
        },
        notRead,
      ]);
      assert.deepEqual(value(source(w.ctx.bo, ask)).rosters, [notRead]);
    },

  "a start whose registration a kernel refuses names the kernel and its code": async (s) => {
    let refused: unknown = null;
    await world(s, {
      before: (_datasets, start) => {
        refused = startDatasets(start);
      },
    });
    assert.deepEqual(refused, {
      ok: false,
      code: "registration_refused",
      kernel: "scheduler",
      kernelCode: "consumer_name_taken",
    });
  },
});
