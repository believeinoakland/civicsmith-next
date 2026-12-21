// The edges of the structure reads: a role's date bounds as civil time reads them, a read cut at the fan-out bound
// saying so, a roster's refusal beside the lines it stands by, what staffing takes, and a career's stable pages.
import assert from "node:assert/strict";
import { casesObject } from "@civicsmith/workers-test/cases";
import {
  careerOf,
  type HolderAt,
  holderAt,
  importSourceLines,
  type Line,
  type PersonAt,
  personAt,
  type Staffing,
  type Structure,
  staffingAt,
  structureAt,
} from "../../contract.ts";
import { act, days, entity, legistar, line, looked, refusedWith, world, wrote } from "./support.ts";

type Page<T> = { readonly items: readonly T[]; readonly next: string | null };

export const Cases = casesObject({
  // canon:s2den0 — Who held an office on a date is undetermined when no line covers the date or two overlap
  // canon:n8z056 — A line carries validity in the common form; a missing end date is "not stated", never "current"
  "a role's bounds are inclusive days in the town's zone: first and last day, a handover, a same-day overlap": async (
    s,
  ) => {
    const w = await world(s);
    const pat = await entity(w, "person", "Pat Lee");
    const kim = await entity(w, "person", "Kim Ray");
    const lee = await entity(w, "person", "Lee Chan");
    const office = await entity(w, "office", "Town Clerk");
    await line(w, pat, office, { valid: days("2018-01-01", "2020-12-31") });
    await line(w, kim, office, { valid: days("2021-01-01", "2022-12-31") });
    await line(w, lee, office, { valid: days("2022-12-31", "2023-06-30") });
    const at = async (date: unknown) => {
      const held = await looked<unknown, HolderAt, string>(w, holderAt, { office, at: date });
      return held.holder ?? held.undetermined;
    };
    assert.equal(await at("2017-12-31"), "no_line_covers", "the day before the first");
    assert.equal(await at("2018-01-01"), pat, "the first day");
    assert.equal(await at("2020-12-31"), pat, "the last day");
    assert.equal(await at("2021-01-01"), kim, "the next day, handed over");
    assert.equal(await at("2022-12-31"), "lines_overlap", "both lines hold that day");
    assert.equal(await at("2023-01-01"), lee);
    assert.equal(await at("2023-07-01"), "no_line_covers", "the day after the last");
    assert.equal(await at("2021-01-01T07:30:00Z"), pat, "still the last day of 2020 in the town's zone");
    assert.equal(await at("2021-01-01T08:30:00Z"), kim, "the first day of 2021 in the town's zone");
  },

  // canon:vdchws — Where the documents shown as concerning an office are capped, the truncation is stated
  "a read past the fan-out bound says it was cut: holder, structure, staffing and a person as of a date": async (s) => {
    const w = await world(s);
    const pat = await entity(w, "person", "Pat Lee");
    const office = await entity(w, "office", "Seat 1");
    const town = await entity(w, "body", "Town of Harbor");
    await line(w, office, town, { kind: "part_of", capacity: null, valid: days("2000-01-01", "2030-12-31") });
    await legistar(w, pat, "P-1");
    const row = (key: number) => ({
      kind: "holds",
      from: pat,
      to: office,
      role: null,
      capacity: "elected",
      valid: days("2020-01-01", "2025-12-31"),
      system: "person",
      key: `term-${key}`,
      identifier: "P-1",
    });
    for (let start = 0; start < 1001; start += 500)
      await wrote(
        w,
        importSourceLines,
        { rows: Array.from({ length: Math.min(500, 1001 - start) }, (_, i) => row(start + i)) },
        w.ctx.scheduler,
      );
    const at = "2022-06-01";
    const holder = await looked<unknown, HolderAt, string>(w, holderAt, { office, at });
    assert.equal(holder.holder === null ? holder.undetermined : holder.holder, "read_truncated");
    const structure = await looked<unknown, Structure, string>(w, structureAt, {
      entity: office,
      at,
      kinds: ["holds"],
    });
    assert.equal(structure.truncated, true);
    assert.equal(structure.held.length, 1000);
    const staffing = await looked<unknown, Staffing, string>(w, staffingAt, { organisation: town, at });
    assert.equal(staffing.truncated, true);
    assert.ok(staffing.staff.length < 1000, "every line read counts against the bound");
    const person = await looked<unknown, PersonAt, string>(w, personAt, { person: pat, at });
    assert.equal(person.truncated, true);
    assert.equal(person.lines.length, 1000);
  },

  // canon:q12cj6 — Staffing as of a date is read from rosters as tables, and an overlap read says so
  "staffing takes an organisation alone, and a roster's refusal stands beside the lines it read": async (s) => {
    const w = await world(s, {
      rosters: {
        broken: () => ({ ok: false, code: "table_unread" }),
        payroll: () => ({
          ok: true,
          value: [{ table: "a".repeat(64) as never, entries: [], more: false, level: "content" }],
        }),
      },
    });
    const pat = await entity(w, "person", "Pat Lee");
    const town = await entity(w, "body", "Town of Harbor");
    const office = await entity(w, "office", "Town Clerk");
    const post = await line(w, pat, town, { valid: days("2020-01-01", "2025-12-31") });
    const read = await looked<unknown, Staffing, string>(w, staffingAt, { organisation: town, at: "2022-06-01" });
    assert.deepEqual(
      read.staff.map((one) => one.id),
      [post],
    );
    assert.deepEqual(
      read.rosters.map((one) => [one.source, "refused" in one ? one.refused : "read"]),
      [
        ["broken", "table_unread"],
        ["payroll", "read"],
      ],
    );
    assert.equal(read.truncated, false);
    for (const other of [pat, office])
      refusedWith(await act(w, staffingAt, { organisation: other, at: "2022-06-01" }), "entity_refused");
  },

  // canon:rw0sg1 — Nothing in a dimension may slow members' everyday reads and acts
  "a career's position is its last line, so a line recorded between pages neither repeats nor skips another": async (
    s,
  ) => {
    const w = await world(s);
    const pat = await entity(w, "person", "Pat Lee");
    const kim = await entity(w, "person", "Kim Ray");
    const office = await entity(w, "office", "Town Clerk");
    const one = await line(w, pat, office, { valid: days("2010-01-01", "2011-12-31") });
    const two = await line(w, pat, office, { valid: days("2012-01-01", "2013-12-31") });
    const three = await line(w, pat, office, { valid: days("2014-01-01", "2015-12-31") });
    const page = (after: string | null) =>
      looked<unknown, Page<Line>, string>(w, careerOf, { person: pat, after, limit: 1 });
    const first = await page(null);
    assert.deepEqual(
      first.items.map((item) => item.id),
      [one],
    );
    assert.equal(first.next, one);
    await line(w, pat, office, { valid: days("2000-01-01", "2001-12-31") });
    const seen: string[] = [one];
    let next: string | null = first.next;
    while (next !== null) {
      const read = await page(next);
      seen.push(...read.items.map((item) => item.id));
      next = read.next;
    }
    assert.deepEqual(seen, [one, two, three], "the earlier line recorded later sorts before the position");
    const elsewhere = await line(w, kim, office);
    refusedWith(await act(w, careerOf, { person: pat, after: elsewhere, limit: 1 }), "position_malformed");
  },
});
