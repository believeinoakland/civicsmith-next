// The reads of structure as of a date, and the dimension read the one exploration walks.
import assert from "node:assert/strict";
import { neighbours } from "@civicsmith/kernel-dimension";
import { setStatus } from "@civicsmith/substrate-time";
import { casesObject } from "@civicsmith/workers-test/cases";
import {
  careerOf,
  declareTie,
  holderAt,
  holderOf,
  type Line,
  lineKinds,
  type PersonAt,
  type ProceedingParties,
  partiesFor,
  partiesOf,
  personAt,
  proceedingLinks,
  readLine,
  recordPersonFact,
  type Staffing,
  staffingAt,
  structureAt,
} from "../../contract.ts";
import {
  act,
  days,
  document,
  entity,
  event,
  line,
  looked,
  onPage,
  pkg,
  refusedWith,
  value,
  world,
  wrote,
  ZONE,
} from "./support.ts";

type Holder = { readonly holder: string | null; readonly undetermined?: string; readonly lines?: readonly string[] };

export const Cases = casesObject({
  // canon:s2den0 — Who held an office on a date is undetermined when no line covers the date or two overlap
  // canon:1vfg70 — Only a "holds" line to an office counts when asking who held it
  // canon:qkn2ce — Holder
  "who held an office: the one covering line; undetermined on a gap, an overlap or an end not stated": async (s) => {
    const w = await world(s);
    const pat = await entity(w, "person", "Pat Lee");
    const kim = await entity(w, "person", "Kim Ray");
    const office = await entity(w, "office", "Town Clerk");
    const town = await entity(w, "body", "Town of Harbor");
    const first = await line(w, pat, office, { valid: days("2018-01-01", "2020-12-31") });
    await line(w, kim, office, { valid: days("2021-01-01", null) });
    await line(w, pat, office, { kind: "post_in", capacity: null, from: office, to: town });
    const at = (date: string) => looked<unknown, Holder, string>(w, holderAt, { office, at: date });
    const held = await at("2019-06-01");
    assert.equal(held.holder, pat);
    assert.equal((held as unknown as { line: Line }).line.id, first);
    assert.deepEqual(await at("2017-06-01"), { holder: null, undetermined: "no_line_covers", lines: [] });
    const open = await at("2022-06-01");
    assert.equal(open.holder, null);
    assert.equal(open.undetermined, "line_undetermined", "a missing end is not stated, never current, nor no line");
    await line(w, kim, office, { valid: days("2019-01-01", "2019-12-31") });
    assert.equal((await at("2019-06-01")).undetermined, "lines_overlap");
    refusedWith(await act(w, holderAt, { office: town, at: "2019-06-01" }), "entity_refused");
    refusedWith(await act(w, holderAt, { office, at: "2019-02-30" }), "date_malformed");
    const through = holderOf(w.organisations, w.ctx.ann, office, { value: "2018-06-01", precision: "day", zone: ZONE });
    assert.equal(value(through).holder, pat);
  },

  // canon:2ks885 — The organizations ladder
  "the structure around an entity as of a date: held lines, and those undetermined with why": async (s) => {
    const w = await world(s);
    const dept = await entity(w, "body", "Public Works");
    const town = await entity(w, "body", "Town of Harbor");
    const board = await entity(w, "body", "Works Board");
    await line(w, dept, town, { kind: "part_of", capacity: null, valid: days("2000-01-01", "2030-01-01") });
    await line(w, board, dept, { kind: "oversees", capacity: null, valid: days("2010-01-01", null) });
    const read = await looked<
      unknown,
      { held: readonly Line[]; undetermined: readonly { why: string }[]; truncated: boolean },
      string
    >(w, structureAt, { entity: dept, at: "2024-01-01", kinds: null });
    assert.equal(read.held.length, 1);
    assert.equal(read.undetermined.length, 1);
    assert.equal(read.undetermined[0]?.why, "end_unstated");
    assert.equal(read.truncated, false);
    refusedWith(
      await act(w, structureAt, { entity: dept, at: "2024-01-01", kinds: ["belongs_to"] }),
      "vocabulary_unknown",
    );
    refusedWith(await act(w, structureAt, { entity: dept, at: "soon", kinds: null }), "date_malformed");
  },

  // canon:p3dmzw — A proceeding is registered with its forum, number, kind and parties by role, and labeled neutrally
  "a proceeding's parties by role, on a date or ever; its links to other proceedings, each with direction": async (
    s,
  ) => {
    const w = await world(s);
    const caseOne = await entity(w, "proceeding", "Case 1");
    const appeal = await entity(w, "proceeding", "Appeal of Case 1");
    const town = await entity(w, "body", "Town of Harbor");
    const resident = await entity(w, "person", "Pat Lee");
    await line(w, resident, caseOne, {
      kind: "party_to",
      capacity: null,
      role: "plaintiff",
      valid: days("2020-01-01", "2021-01-01"),
    });
    await line(w, town, caseOne, {
      kind: "party_to",
      capacity: null,
      role: "defendant",
      valid: days("2020-01-01", null),
    });
    await line(w, appeal, caseOne, { kind: "appeal_of", capacity: null, valid: days(null, null) });
    const ever = await looked<unknown, ProceedingParties, string>(w, partiesOf, { proceeding: caseOne, at: null });
    assert.equal(ever.parties.length, 2);
    const then = await looked<unknown, ProceedingParties, string>(w, partiesOf, {
      proceeding: caseOne,
      at: "2020-06-01",
    });
    assert.deepEqual(
      then.parties.map((one) => one.role),
      ["plaintiff"],
    );
    assert.equal(then.undetermined.length, 1);
    refusedWith(await act(w, partiesOf, { proceeding: town, at: null }), "entity_refused");
    assert.equal(value(partiesFor(w.organisations, w.ctx.ann, caseOne, null)).parties.length, 2);
    const links = await looked<
      unknown,
      { links: readonly { kind: string; direction: string; other: string }[] },
      string
    >(w, proceedingLinks, { proceeding: caseOne });
    assert.deepEqual(
      links.links.map((one) => [one.kind, one.direction, one.other]),
      [["appeal_of", "in", appeal]],
    );
    refusedWith(await act(w, proceedingLinks, { proceeding: town }), "entity_refused");
  },

  // canon:f85s4t — Every fact about a person lives with its one owner
  "a career lists posts, memberships, schooling and credentials in validity order, undated last, never a tie": async (
    s,
  ) => {
    const w = await world(s);
    const pat = await entity(w, "person", "Pat Lee");
    const office = await entity(w, "office", "Town Clerk");
    const college = await entity(w, "institution", "Harbor College");
    const club = await entity(w, "institution", "Rotary");
    const late = await line(w, pat, office, { valid: days("2015-01-01", "2016-01-01") });
    const early = await line(w, pat, college, {
      kind: "educated_at",
      capacity: null,
      valid: days("1990-01-01", "1994-01-01"),
    });
    const undated = await line(w, pat, club, { kind: "belongs_to", capacity: null, valid: days(null, null) });
    await wrote(w, declareTie, {
      entity: office,
      kind: "holds",
      capacity: "employee",
      note: "I worked there.",
      attribution: "team",
    });
    const page = await looked<unknown, { items: readonly Line[]; next: string | null }, string>(w, careerOf, {
      person: pat,
      after: null,
      limit: 2,
    });
    assert.deepEqual(
      page.items.map((one) => one.id),
      [early, late],
    );
    const rest = await looked<unknown, { items: readonly Line[]; next: string | null }, string>(w, careerOf, {
      person: pat,
      after: page.next,
      limit: 2,
    });
    assert.deepEqual(
      rest.items.map((one) => one.id),
      [undated],
    );
    assert.equal(rest.next, null);
    refusedWith(await act(w, careerOf, { person: office, after: null, limit: 2 }), "entity_refused");
    refusedWith(await act(w, careerOf, { person: pat, after: "x", limit: 2 }), "position_malformed");
  },

  // canon:q12cj6 — Staffing as of a date is read from rosters as tables, and an overlap read says so
  // canon:6sesx5 — A payroll or staff roster stays a captured table, never copied into lines
  "staffing reads holds lines to an organisation and its parts, and each roster beside them, never copying one": async (
    s,
  ) => {
    let asked: unknown = null;
    const w = await world(s, {
      rosters: {
        payroll: (ask) => {
          asked = ask;
          return {
            ok: true,
            value: [
              {
                table: "a".repeat(64) as never,
                entries: [{ row: "1", name: "Jo", post: "Clerk", person: null }],
                more: false,
                level: "content",
              },
            ],
          };
        },
        directory: () => ({ ok: false, code: "table_unbound" }),
      },
    });
    const town = await entity(w, "body", "Town of Harbor");
    const dept = await entity(w, "body", "Public Works");
    const pat = await entity(w, "person", "Pat Lee");
    await line(w, dept, town, { kind: "part_of", capacity: null, valid: days("2000-01-01", "2030-01-01") });
    await line(w, pat, dept, { valid: days("2020-01-01", "2025-01-01") });
    const read = await looked<unknown, Staffing, string>(w, staffingAt, { organisation: town, at: "2022-01-01" });
    assert.deepEqual(read.units, [town, dept]);
    assert.equal(read.staff.length, 1);
    assert.equal(read.rostersRead, true);
    assert.deepEqual(
      read.rosters.map((one) => [one.source, "refused" in one ? one.refused : one.level]),
      [
        ["payroll", "content"],
        ["directory", "table_unbound"],
      ],
    );
    assert.deepEqual((asked as { units: readonly string[] }).units, [town, dept]);
    const bare = await world(s);
    const town2 = await entity(bare, "body", "Town of Harbor");
    const none = await looked<unknown, Staffing, string>(bare, staffingAt, { organisation: town2, at: "2022-01-01" });
    assert.equal(none.rostersRead, false, "the payroll is held as a table, not read");
    refusedWith(await act(bare, staffingAt, { organisation: town2, at: 5 }), "date_malformed");
    refusedWith(await act(bare, staffingAt, { organisation: "ENT-2026-9999", at: "2022-01-01" }), "entity_refused");
  },

  // canon:2g99j3 — A person's page gathers what each owner holds, copying nothing
  "a person as of a date gathers the posts held then, the facts valid then and what binds them, or why not": async (
    s,
  ) => {
    const w = await world(s);
    const doc = document(w);
    const pat = await entity(w, "person", "Pat Lee");
    const office = await entity(w, "office", "Town Clerk");
    await line(w, pat, office, { valid: days("2020-01-01", "2025-01-01") });
    await line(w, pat, office, { valid: days("2010-01-01", "2011-01-01") });
    await wrote(w, recordPersonFact, {
      person: pat,
      kind: "birth",
      value: "1970",
      valid: days("1970-05-01", "1970-05-01"),
      cites: onPage(doc),
    });
    await wrote(w, recordPersonFact, {
      person: pat,
      kind: "name",
      value: "Patricia Lee",
      valid: days("2000-01-01", "2010-01-01"),
      cites: onPage(doc),
    });
    w.bindings.set(pat, [{ obligation: "OBL-2026-0001" as never, as: "obligor" }]);
    const read = await looked<unknown, PersonAt, string>(w, personAt, { person: pat, at: "2022-01-01" });
    assert.equal(read.lines.length, 1);
    assert.deepEqual(
      read.facts.map((one) => one.kind),
      ["birth"],
    );
    assert.deepEqual(read.bound, [{ obligation: "OBL-2026-0001", as: "obligor" }]);
    const unbound = await world(s, { bindingReader: false });
    const kim = await entity(unbound, "person", "Kim Ray");
    const none = await looked<unknown, PersonAt, string>(unbound, personAt, { person: kim, at: "2022-01-01" });
    assert.deepEqual(none.bound, { undetermined: "obligations_unread" });
    refusedWith(await act(w, personAt, { person: office, at: "2022-01-01" }), "entity_refused");
    refusedWith(await act(w, personAt, { person: pat, at: "never" }), "date_malformed");
  },

  // canon:g7n2jv — Lines are not walked by this dimension; every chain is a preset of the one exploration
  // canon:ttfbje — A member's ties are seen by that member and by administrators
  "the dimension read answers standing lines and claims at a node, graded in two parts, and never a declared tie":
    async (s) => {
      const w = await world(s);
      const pat = await entity(w, "person", "Pat Lee");
      const office = await entity(w, "office", "Town Clerk");
      const id = await line(w, pat, office, { valid: days("2020-01-01", "2025-01-01") });
      await wrote(w, declareTie, {
        entity: office,
        kind: "holds",
        capacity: "employee",
        note: "Mine.",
        attribution: "team",
      });
      const kinds = lineKinds(w.organisations);
      const ask = { node: office, kinds: null, at: null, after: null, limit: 100 };
      const owner = pkg("substrate-organisations");
      const page = value(neighbours(w.reader, w.ctx.admin, owner, ask));
      assert.deepEqual(
        page.items.map((one) => one.id),
        [id],
      );
      assert.equal(page.items[0]?.kind, kinds.holds.employee);
      assert.equal(page.items[0]?.grounds.ends?.weaker.letter, "D");
      const at = value(neighbours(w.reader, w.ctx.admin, owner, { ...ask, at: "2030-01-01T00:00:00.000Z" as never }));
      assert.equal(at.items.length, 0, "out at a moment after its end");
    },

  // canon:0sqc31 — Nothing is owed for a meeting that did not happen
  // canon:8ghvb1 — Undetermined is a first-class answer
  "a post bounded by an event put off has no date there, so who holds it is undetermined": async (s) => {
    const w = await world(s);
    const pat = await entity(w, "person", "Pat Lee");
    const office = await entity(w, "office", "Town Clerk");
    const leaving = await event(w, "departure", "2021-01-01");
    const to = { event: leaving.id, edge: "end" };
    const held = await line(w, pat, office, {
      valid: { valid: { from: "2018-01-01", to, precision: "day", zone: ZONE } },
    });
    const at = (date: string) => looked<unknown, Holder, string>(w, holderAt, { office, at: date });
    assert.equal((await at("2020-06-01")).holder, pat);
    const said = { testimony: { basis: "The notice says so.", date: null } };
    await wrote(w, setStatus, { event: leaving.id, status: "postponed", attestation: said });
    assert.deepEqual((await looked<unknown, Line, string>(w, readLine, { line: held })).valid.valid.to, {
      ...to,
      at: null,
    });
    assert.deepEqual(
      [(await at("2022-06-01")).holder, (await at("2022-06-01")).undetermined],
      [null, "line_undetermined"],
    );
    // A bound that is put off is no date to be before the start.
    await line(w, pat, office, { valid: { valid: { from: "2023-01-01", to, precision: "day", zone: ZONE } } });
  },
});
