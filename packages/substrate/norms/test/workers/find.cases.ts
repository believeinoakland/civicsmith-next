// What the norms answer to a search, asked through the registry as find asks it, which judges every answer's shape: the
// norms of every layer matched by words, entities, documents, fields and days; what is undetermined said and counted
// apart; the orders and pages; the bound of one look; what is recorded at a passage; and nothing in any of them told of
// a norm resting on what the caller may not see.
import assert from "node:assert/strict";
import {
  type CountAsk,
  countIn,
  dimensions,
  type FindAsk,
  type FindItem,
  type FindPage,
  findIn,
  recordedAtIn,
} from "@civicsmith/kernel-dimension";
import type { Id } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import { casesObject } from "@civicsmith/workers-test/cases";
import {
  declareBenchmark,
  declareNorm,
  FIND_SCAN_MAX,
  holdPortion,
  inForce,
  NORMS_PACKAGE,
  openNorms,
  recordForce,
  recordImposition,
  recordKnownThrough,
  roleKinds,
  withdrawFact,
  writeOverride,
  writeRelation,
} from "../../contract.ts";
import {
  attestedEvent,
  captured,
  declaration,
  entity,
  event,
  hiddenEvent,
  norm,
  on,
  PROJECT_A,
  page,
  portion,
  refusedWith,
  released,
  stated,
  UNSTATED,
  value,
  type World,
  whole,
  world,
  wrote,
} from "./support.ts";

const OWNER = NORMS_PACKAGE.name;
const NOTHING: CountAsk = { types: null, terms: null, entities: null, documents: null, fields: [], on: null };
const word = (text: string) => ({ op: "term", text, prefix: false }) as const;

const find = (w: World, over: Partial<FindAsk> = {}, ctx: CallContext = w.ctx.ann) =>
  findIn(w.reader, ctx, OWNER, { ...NOTHING, order: null, after: null, limit: 50, ...over });
const count = (w: World, over: Partial<CountAsk> = {}, ctx: CallContext = w.ctx.ann) =>
  value(countIn(w.reader, ctx, OWNER, { ...NOTHING, ...over }));

/** The citations found, each undetermined one with what is undetermined for it (`on` for the days). */
const found = (w: World, over: Partial<FindAsk> = {}, ctx: CallContext = w.ctx.ann) =>
  value(find(w, over, ctx)).items.map((one) => {
    const unsure = [...one.undetermined, ...(one.undeterminedAt ? ["on"] : [])];
    const citation = part(one, "citation");
    return unsure.length === 0 ? citation : `${citation} ? ${unsure.join(" ")}`;
  });
const part = (one: FindItem, name: string) => one.shown.find((shown) => shown.part === name)?.value;

const period = (doc: string, start: string | null, end: string | null) => ({
  start: start === null ? UNSTATED : on(start, page(doc, 0)),
  end: end === null ? UNSTATED : on(end, page(doc, 0)),
});

const UNDECLARED = { declared: "undetermined", saysOfItself: [], currentThrough: null } as const;

export const Cases = casesObject({
  // canon:v2aghh — A dimension answers a search by a typed read under its own sight, and find keeps no copy of its rows
  "the core declares what may be asked of every layer's norms, and nothing while no layer holds a kind": async (s) => {
    const w = await world(s);
    const declared = dimensions(w.reader).find((one) => one.owner === OWNER)?.find;
    assert.deepEqual(
      declared?.fields.map((one) => [one.name, one.holds, one.sortable]),
      [
        ["kind", "closed", true],
        ["held", "closed", true],
        ["copy", "closed", true],
        ["citation", "text", true],
        ["issuer", "text", true],
        ["instrument", "id", true],
        ["starts", "date", true],
        ["ends", "date", true],
        ["declared", "date", true],
      ],
    );
    assert.deepEqual(declared?.fields[0]?.values, [
      "statute",
      "regulation",
      "ordinance",
      "court",
      "policy",
      "commitment",
      "standard",
      "agency",
    ]);
    assert.equal(declared?.recordedAt, true);
  },

  "a core opened with no layer answers no search": async (s) => {
    const w = await world(s, { unopened: true });
    value(openNorms(w.norms));
    refusedWith(find(w), "find_undeclared");
  },

  // canon:v2aghh — A dimension answers a search by a typed read under its own sight, and find keeps no copy of its rows
  // canon:3h8fv8 — Every fact carries its basis and a grade that says how it was established, never truth
  "a norm is answered with what it shows, whom it concerns, what it rests on, its grounds and its period": async (
    s,
  ) => {
    const w = await world(s);
    const board = await entity(w);
    const school = await entity(w, "institution", "Port Ellery School Committee");
    const doc = captured(w);
    const enacted = await attestedEvent(w, captured(w), "2020-03-01");
    const n = await norm(
      w,
      {
        issuer: { entity: board },
        period: { start: { stated: true, event: enacted.id }, end: on("2030-12-31", page(doc, 1)) },
      },
      doc,
    );
    await wrote(w, declareBenchmark, { norm: n.id, body: school, reason: "Compared against it." });
    const [item, ...rest] = value(find(w)).items;
    assert.deepEqual(rest, []);
    assert.deepEqual(item, {
      record: n.id,
      type: "norm",
      shown: [
        { part: "kind", value: "ordinance" },
        { part: "citation", value: "P.E.B.L. § 12" },
        { part: "issuer", value: "Port Ellery Selectboard" },
        { part: "held", value: "text" },
        { part: "copy", value: "official" },
        { part: "instrument", value: "key" in n.instrument ? n.instrument.key : null },
        { part: "starts", value: "2020-03-01" },
        { part: "ends", value: "2030-12-31" },
        { part: "declared", value: n.at },
        { part: "reason", value: n.reason },
      ],
      concerns: [board, school],
      cites: [whole(doc), page(doc, 1)],
      grounds: { basis: { cites: [doc] }, grade: { scale: "capture", letter: null } },
      valid: {
        valid: {
          from: { event: enacted.id, at: enacted.when },
          to: { value: "2030-12-31", precision: "day", zone: "America/Halifax" },
        },
      },
      undeterminedAt: false,
      undetermined: [],
    });
    await wrote(
      w,
      declareNorm,
      declaration([], {
        citation: "Harbour notice 9",
        held: { state: "not_found", search: { places: ["the clerk's index"], request: null, answer: null } },
      }),
    );
    const looked = value(find(w, { terms: word("notice") })).items[0];
    assert.deepEqual(looked?.grounds, {
      basis: { cites: [] },
      grade: { scale: "testimony", letter: "D", author: w.ctx.ann.caller },
    });
  },

  // canon:v2aghh — A dimension answers a search by a typed read under its own sight, and find keeps no copy of its rows
  "a search matches words, entities, documents and fields, each narrowing it, and the count agrees": async (s) => {
    const w = await world(s);
    const [board, school] = [await entity(w), await entity(w, "institution", "Port Ellery School Committee")];
    const [one, two] = [captured(w), captured(w)];
    const law = await norm(w, { issuer: { entity: board } }, one);
    await norm(w, { kind: "policy", citation: "HSO 4/21", detail: { lone: page(two, 0) } }, one);
    await norm(w, { kind: "standard", citation: "MHS 101", issuer: { entity: school } }, two);
    await wrote(w, recordImposition, {
      norm: (value(find(w, { terms: word("MHS") })).items[0] as FindItem).record,
      body: board,
      by: { norm: law.id, path: null },
      cites: whole(one),
      reason: "It says so.",
    });
    const cases: [Partial<CountAsk>, string[]][] = [
      [{}, ["P.E.B.L. § 12", "HSO 4/21", "MHS 101"]],
      [{ types: ["norm" as never] }, ["P.E.B.L. § 12", "HSO 4/21", "MHS 101"]],
      [{ terms: word("101") }, ["MHS 101"]],
      [{ terms: word("school") }, ["MHS 101"]],
      [{ terms: { op: "and", of: [word("governs"), { op: "not", of: word("HSO") }] } }, ["P.E.B.L. § 12", "MHS 101"]],
      [{ entities: [board] }, ["P.E.B.L. § 12", "MHS 101"]],
      [{ entities: [school] }, ["MHS 101"]],
      [{ documents: [two as Id<string>] }, ["HSO 4/21", "MHS 101"]],
      [{ fields: [{ field: "kind", is: "=", value: "policy" }] }, ["HSO 4/21"]],
      [{ fields: [{ field: "held", is: "=", value: "cited" }] }, []],
      [{ fields: [{ field: "citation", is: "matching", match: word("hso") }] }, ["HSO 4/21"]],
      [{ fields: [{ field: "issuer", is: "matching", match: word("committee") }] }, ["MHS 101"]],
      [
        { fields: [{ field: "instrument", is: "=", value: "key" in law.instrument ? law.instrument.key : "" }] },
        ["P.E.B.L. § 12"],
      ],
      [{ entities: [board], fields: [{ field: "kind", is: "=", value: "standard" }] }, ["MHS 101"]],
    ];
    for (const [ask, citations] of cases) {
      const label = JSON.stringify(ask);
      const got = found(w, ask);
      const sure = got.filter((name) => !String(name).includes("?"));
      assert.deepEqual(sure, citations, label);
      assert.deepEqual(
        count(w, ask),
        { n: sure.length, undetermined: got.length - sure.length, bounded: false },
        label,
      );
    }
  },

  // canon:0sqc31 — Nothing is owed for a meeting that did not happen
  "a norm that starts at a meeting put off is found with no day it starts on": async (s) => {
    const w = await world(s);
    const doc = captured(w);
    const meeting = await event(w, "2020-03-01");
    const period = { start: { stated: true, event: meeting.id }, end: on("2030-12-31", page(doc, 1)) };
    await norm(w, { citation: "Notice 1", period }, doc);
    const starting = () => found(w, { fields: [{ field: "starts", is: "=", value: "2020-03-01" } as never] });
    assert.deepEqual(starting(), ["Notice 1"]);
    await stated(w, meeting.id, "postponed");
    assert.deepEqual(starting(), ["Notice 1 ? starts"]);
    const [item] = value(find(w)).items;
    assert.equal(item?.shown.find((one) => one.part === "starts")?.value ?? null, null);
  },

  // canon:8ghvb1 — Undetermined is a first-class answer
  // canon:zxxqde — Undetermined is never a default and never zero, and it is counted apart
  "what a norm leaves undetermined matches no value, and is answered and counted as undetermined": async (s) => {
    const w = await world(s);
    const doc = captured(w);
    const undated = await event(w, null);
    const day = (d: string | null, e: string | null) => ({ period: period(doc, d, e) });
    await norm(w, { citation: "Notice 1", ...day("2020-01-01", "2024-12-31") }, doc);
    await norm(w, { citation: "Notice 2", ...day(null, null), copy: UNDECLARED }, doc);
    await norm(
      w,
      {
        citation: "Notice 3",
        period: {
          start: { stated: true, event: undated.id },
          end: {
            stated: true,
            date: { value: "2024", precision: "edtf", zone: "America/Halifax" },
            cites: page(doc, 0),
          },
        },
      },
      doc,
    );
    const asked = (field: string, is: string, extra: object) =>
      found(w, { fields: [{ field, is, ...extra } as never] });
    const cases: [string, string, object, string[]][] = [
      ["starts", "present", {}, ["Notice 1", "Notice 3"]],
      ["starts", "=", { value: "2020-01-01" }, ["Notice 1", "Notice 2 ? starts", "Notice 3 ? starts"]],
      ["starts", ">", { value: "2020-01-01" }, ["Notice 2 ? starts", "Notice 3 ? starts"]],
      ["ends", ">=", { value: "2024-06-01" }, ["Notice 1", "Notice 2 ? ends", "Notice 3 ? ends"]],
      ["ends", "<=", { value: "2024-12-31" }, ["Notice 1", "Notice 2 ? ends", "Notice 3"]],
      ["ends", "<", { value: "2024-01-01" }, ["Notice 2 ? ends"]],
      ["ends", "between", { from: "2024-01-01", to: "2024-12-31" }, ["Notice 1", "Notice 2 ? ends", "Notice 3"]],
      ["ends", "between", { from: "2025-01-01", to: "2025-12-31" }, ["Notice 2 ? ends"]],
      [
        "starts",
        "=",
        { value: "2020-01-01T12:00:00Z" },
        ["Notice 1 ? starts", "Notice 2 ? starts", "Notice 3 ? starts"],
      ],
      ["starts", "<", { value: "2020-01-02T12:00:00Z" }, ["Notice 1", "Notice 2 ? starts", "Notice 3 ? starts"]],
      ["copy", "=", { value: "official" }, ["Notice 1", "Notice 2 ? copy", "Notice 3"]],
      ["copy", "=", { value: "undetermined" }, ["Notice 2"]],
      ["copy", "present", {}, ["Notice 1", "Notice 3"]],
      [
        "instrument",
        "=",
        { value: "/eli/none" },
        ["Notice 1 ? instrument", "Notice 2 ? instrument", "Notice 3 ? instrument"],
      ],
    ];
    for (const [field, is, extra, citations] of cases)
      assert.deepEqual(asked(field, is, extra), citations, `${field} ${is} ${JSON.stringify(extra)}`);
    assert.deepEqual(count(w, { fields: [{ field: "starts", is: "=", value: "2020-01-01" }] }), {
      n: 1,
      undetermined: 2,
      bounded: false,
    });
  },

  // canon:g518jn — A fact the profile does not supply is answered undetermined, never by a default
  "the instant declared is compared by instants, and by days only in a zone the profiles state": async (s) => {
    const w = await world(s);
    // 21 December 2026, 17:30:00.250 in UTC, is 13:30 at the port.
    await norm(w);
    const asked = (is: string, given: string) =>
      found(w, { fields: [{ field: "declared", is, value: given } as never] });
    assert.deepEqual(asked("=", "2026-12-21"), ["P.E.B.L. § 12"]);
    assert.deepEqual(asked("=", "2026-12-21T17:30:00Z"), ["P.E.B.L. § 12"]);
    assert.deepEqual(asked(">", "2026-12-21T17:30:00Z"), []);
    assert.deepEqual(asked("<", "2026-12-21T17:30:01Z"), ["P.E.B.L. § 12"]);
    w.clock.set(Date.UTC(2026, 11, 22, 2, 0, 0));
    await norm(w, { citation: "Notice 2" });
    assert.deepEqual(asked("=", "2026-12-21"), ["P.E.B.L. § 12", "Notice 2"], "still the 21st at the port");
    w.setJurisdiction({ view: { profiles: [] }, conflicts: [] } as never);
    assert.deepEqual(asked(">=", "2026-12-21"), ["P.E.B.L. § 12 ? declared", "Notice 2 ? declared"]);
    assert.deepEqual(asked("<", "2026-12-21T17:30:01Z"), ["P.E.B.L. § 12"]);
  },

  // canon:z04062 — A query's date range is in inclusive local days and carries a note of its "as of"
  "in days, a norm holds where it is in force on any of them, repeals and all; one that cannot be told is said so":
    async (s) => {
      const w = await world(s);
      const doc = captured(w);
      const repealed = await norm(w, { citation: "Notice 1", period: period(doc, "2020-01-01", "2030-12-31") }, doc);
      const repealing = await norm(w, { citation: "Notice 2", period: period(doc, "2024-01-01", "2030-12-31") }, doc);
      await norm(w, { citation: "Notice 3", period: period(doc, "2022-01-01", null) }, doc);
      const repeal = {
        kind: roleKinds(w.norms).repeals as never,
        from: { norm: repealing.id, path: null },
        to: { norm: repealed.id, path: null },
        cites: whole(doc),
        effective: { date: "2024-01-01" },
        detail: null,
        reason: "It says so.",
        proposal: null,
      };
      value(await writeRelation(w.layers.law, w.ctx.ann, repeal));
      const during = (from: string, to: string) => found(w, { on: { from, to } });
      assert.deepEqual(during("2019-01-01", "2019-12-31"), []);
      assert.deepEqual(during("2019-01-01", "2020-01-01"), ["Notice 1"]);
      assert.deepEqual(during("2023-12-31", "2023-12-31"), ["Notice 1", "Notice 3 ? on"]);
      assert.deepEqual(during("2024-01-01", "2024-01-01"), ["Notice 2", "Notice 3 ? on"]);
      assert.deepEqual(during("2021-06-01", "2022-01-01"), ["Notice 1", "Notice 3 ? on"]);
      assert.deepEqual(during("2031-01-01", "2031-12-31"), ["Notice 3 ? on"]);
      assert.deepEqual(count(w, { on: { from: "2024-01-01", to: "2024-01-01" } }), {
        n: 1,
        undetermined: 1,
        bounded: false,
      });
    },

  // canon:9zvv73 — Two versions that both cover a date are answered undetermined, naming both, and the later is not preferred
  // canon:zxxqde — Undetermined is never a default and never zero, and it is counted apart
  "in days, an instrument's versions are read together: two that both cover each day are undetermined, and one alone on a day holds":
    async (s) => {
      const w = await world(s);
      const doc = captured(w);
      const version = (reason: string, start: string, end: string | null) =>
        norm(w, { reason, period: period(doc, start, end) }, doc);
      const first = await version("First.", "2020-01-01", "2025-12-31");
      const second = await version("Second.", "2025-01-01", "2027-12-31");
      const during = (from: string, to: string) =>
        value(find(w, { on: { from, to } })).items.map((one) => [part(one, "reason"), one.undeterminedAt]);
      const both = [
        ["First.", true],
        ["Second.", true],
      ];
      assert.deepEqual(during("2025-06-01", "2025-06-01"), both);
      assert.deepEqual(during("2025-06-01", "2025-12-31"), both);
      assert.deepEqual(count(w, { on: { from: "2025-06-01", to: "2025-06-01" } }), {
        n: 0,
        undetermined: 2,
        bounded: false,
      });
      assert.deepEqual(during("2024-06-01", "2024-06-01"), [["First.", false]]);
      // The second is alone from the day after the first ends, which is no day of its own.
      assert.deepEqual(during("2025-06-01", "2026-01-01"), [
        ["First.", true],
        ["Second.", false],
      ]);
      assert.deepEqual(during("2024-12-31", "2025-06-01"), [
        ["First.", false],
        ["Second.", true],
      ]);
      for (const n of [first, second])
        assert.equal(
          value(inForce(w.norms, w.ctx.ann, { norm: n.id, path: null, date: "2025-06-01" })).answer,
          "undetermined",
        );
      // One whose own end is not known leaves no other the only one that may cover a day; one its bounds exclude is out.
      await version("Third.", "2027-01-01", null);
      assert.deepEqual(during("2026-06-01", "2026-06-01"), [["Second.", false]]);
      assert.deepEqual(during("2027-06-01", "2027-06-01"), [
        ["Second.", true],
        ["Third.", true],
      ]);
    },

  // canon:395eea — When the text is found, a norm holding it supersedes the cited or not-found entry
  "in days, a cited entry whose text was found is out where that norm holds, and undetermined where it is": async (
    s,
  ) => {
    const w = await world(s);
    const doc = captured(w);
    const cited = await wrote(
      w,
      declareNorm,
      declaration([], { reason: "Cited.", held: { state: "cited", citedBy: whole(doc) } }),
    );
    const during = (day: string) =>
      value(find(w, { on: { from: day, to: day } })).items.map((one) => [part(one, "reason"), one.undeterminedAt]);
    assert.deepEqual(during("2025-06-01"), [["Cited.", true]]);
    const over = { reason: "Found.", supersedes: cited.id, period: period(doc, "2020-01-01", null) };
    const found = await norm(w, over, doc);
    assert.deepEqual(during("2025-06-01"), [
      ["Cited.", true],
      ["Found.", true],
    ]);
    const known = { norm: found.id, through: "2026-01-01", source: page(doc, 0), reason: "It says so." };
    await wrote(w, recordKnownThrough, known);
    assert.deepEqual(during("2025-06-01"), [["Found.", false]]);
    assert.deepEqual(during("2019-06-01"), []);
  },

  // canon:v2aghh — A dimension answers a search by a typed read under its own sight, and find keeps no copy of its rows
  // canon:m3nb22 — A count is a disclosure
  // canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
  "a norm resting on anything the caller may not see is left out whole, uncounted, and changes nothing they are told":
    async (s) => {
      const w = await world(s);
      const doc = captured(w);
      const hidden = captured(w, { restrictedTo: [PROJECT_A] });
      const board = await entity(w);
      for (const n of [1, 2, 3]) await norm(w, { citation: `Notice ${n}`, issuer: { entity: board } }, doc);
      const all = (ctx: CallContext) => {
        const first = value(find(w, { limit: 2 }, ctx));
        const sorted = value(find(w, { limit: 2, order: { field: "citation", descending: true } }, ctx));
        return {
          first,
          then: value(find(w, { limit: 2, after: first.next }, ctx)),
          sorted,
          sortedThen: value(
            find(w, { limit: 2, order: { field: "citation", descending: true }, after: sorted.next }, ctx),
          ),
          count: count(w, {}, ctx),
          concerning: count(w, { entities: [board] }, ctx),
          at: value(
            recordedAtIn(w.reader, ctx, OWNER, { document: doc, extents: [whole(doc).extent as never], limit: 2 }),
          ),
        };
      };
      const before = all(w.ctx.bo);
      const secret = await hiddenEvent(w, "2026-03-01");
      await norm(w, { kind: "policy", citation: "HSO 1/21", restrictedTo: [PROJECT_A] }, hidden);
      await released(w, whole(hidden), { citation: "HSO 2/21" });
      await released(w, whole(doc), { citation: "HSO 3/21", detail: { list: [whole(hidden)] } });
      await norm(
        w,
        { citation: "Notice 4", period: { start: { stated: true, event: secret.id }, end: UNSTATED } },
        doc,
      );
      await norm(w, { citation: "Notice 5", kind: "policy", detail: { when: secret.id } }, doc);
      assert.deepEqual(all(w.ctx.bo), before);
      assert.equal(count(w).n, 8);
    },

  // canon:5cajqx — A reading-room or paywalled standard's text is kept inside the team
  "a norm whose text is kept inside the team is found by a member, and by no other caller": async (s) => {
    const w = await world(s);
    const doc = captured(w);
    await norm(w, { kind: "standard", citation: "MHS 101", detail: { access: "reading_room" } }, doc);
    assert.deepEqual(found(w, {}, w.ctx.bo), ["MHS 101"]);
    assert.deepEqual(found(w, {}, w.ctx.assistant), []);
    assert.equal(count(w, {}, w.ctx.assistant).n, 0);
    const at = { document: doc, extents: [whole(doc).extent as never], limit: 5 };
    assert.deepEqual(value(recordedAtIn(w.reader, w.ctx.assistant, OWNER, at)).items, []);
  },

  // canon:t144kd — Every sort ends in a stable tiebreak on the item's id, and every field listed as sortable can be sorted on
  "each field orders an answer either way, a norm with no value last, ties by id, and its pages meet end to end":
    async (s) => {
      const w = await world(s);
      const doc = captured(w);
      const made = [
        { citation: "Notice c", period: period(doc, "2021-01-01", null) },
        { citation: "Notice A", period: period(doc, null, null) },
        { citation: "Notice b", period: period(doc, "2020-01-01", null) },
        { citation: "HSO 4/21", kind: "policy", period: period(doc, "2021-01-01", null) },
      ];
      const idOf = new Map<unknown, string>();
      for (const over of made) {
        idOf.set(over.citation, (await norm(w, over, doc)).id);
        w.clock.advance(1000);
      }
      const paged = (order: FindAsk["order"], limit: number) => {
        const out: unknown[] = [];
        let after: FindAsk["after"] = null;
        do {
          const read: FindPage = value(find(w, { order, limit, after }));
          out.push(...read.items.map((one) => part(one, "citation")));
          after = read.next;
        } while (after !== null);
        return out;
      };
      const [c, a, b, h] = ["Notice c", "Notice A", "Notice b", "HSO 4/21"];
      const tied = (...citations: string[]) =>
        citations.sort((one, other) => ((idOf.get(one) ?? "") < (idOf.get(other) ?? "") ? -1 : 1));
      const orders: [FindAsk["order"], unknown[]][] = [
        [null, [c, a, b, h]],
        [{ field: "citation", descending: false }, [h, a, b, c]],
        [{ field: "citation", descending: true }, [c, b, a, h]],
        [{ field: "starts", descending: false }, [b, ...tied(c, h), a]],
        [{ field: "starts", descending: true }, [...tied(c, h), b, a]],
        [{ field: "declared", descending: true }, [h, b, a, c]],
        [{ field: "instrument", descending: true }, [h, ...tied(c, a, b)]],
        [{ field: "kind", descending: true }, [h, ...tied(c, a, b)]],
      ];
      for (const [order, citations] of orders)
        for (const limit of [1, 2, 3, 10])
          assert.deepEqual(paged(order, limit), citations, `${JSON.stringify(order)} by ${limit}`);
      for (const after of ["nowhere", "[1]", '["x",1]', "{}"])
        refusedWith(find(w, { after: after as FindAsk["after"] }), "position_malformed", after);
      // A position is one only under the order it was made under.
      const positions = orders.slice(0, 6).map(([order]) => [order, value(find(w, { order, limit: 1 })).next] as const);
      for (const [order] of positions)
        for (const [under, after] of positions) {
          const read = find(w, { order, limit: 1, after });
          const label = `${JSON.stringify(under)} read under ${JSON.stringify(order)}`;
          if (order === under) assert.equal(read.ok, true, label);
          else refusedWith(read, "position_malformed", label);
        }
    },

  // canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
  "a position in the order of declaring that names a norm the caller may not see is refused as one never made": async (
    s,
  ) => {
    const w = await world(s);
    const [doc, secret] = [captured(w), captured(w, { restrictedTo: [PROJECT_A] })];
    const hidden = await norm(w, { kind: "policy", citation: "HSO 1/21", restrictedTo: [PROJECT_A] }, secret);
    const open = await norm(w, { citation: "Notice 1" }, doc);
    const { next } = value(find(w, { limit: 1 }));
    assert.notEqual(next, null);
    assert.deepEqual(
      value(find(w, { after: next })).items.map((one) => one.record),
      [open.id],
    );
    refusedWith(find(w, { after: next }, w.ctx.bo), "position_malformed");
    const never = JSON.stringify(["", "STD-2026-9999"]) as unknown as FindAsk["after"];
    refusedWith(find(w, { after: never }), "position_malformed");
    // In a field's order no position is looked up: one naming the hidden norm is read as one naming none.
    const order = { field: "citation", descending: false } as const;
    const { next: under } = value(find(w, { order, limit: 1 }));
    assert.match(String(under), new RegExp(hidden.id));
    const absent = String(under).replace(hidden.id, "STD-2026-aaaaaaaaaaaaaaaa") as unknown as FindAsk["after"];
    const [atHidden, atAbsent] = [under, absent].map((after) => value(find(w, { order, after }, w.ctx.bo)));
    assert.deepEqual(
      atHidden?.items.map((one) => one.record),
      [open.id],
    );
    assert.deepEqual(atHidden, atAbsent);
  },

  // canon:13fwm1 — The tally is bounded and publishes its bound
  "one look reads no more than its bound, says so, and in the order of declaring goes on from where it stopped": async (
    s,
  ) => {
    const w = await world(s);
    const doc = captured(w);
    for (let n = 0; n < FIND_SCAN_MAX; n += 1) await norm(w, { citation: `Notice ${n}` }, doc);
    assert.deepEqual(count(w), { n: FIND_SCAN_MAX, undetermined: 0, bounded: false });
    await norm(w, { kind: "policy", citation: "HSO 4/21" }, doc);
    assert.deepEqual(count(w), { n: FIND_SCAN_MAX, undetermined: 0, bounded: true });
    const last = { fields: [{ field: "kind", is: "=", value: "policy" }] } as const;
    const cut = value(find(w, last));
    assert.deepEqual([cut.items, cut.scanned], [[], "bounded"]);
    const rest = value(find(w, { ...last, after: cut.next }));
    assert.deepEqual([rest.items.length, rest.next, rest.scanned], [1, null, "whole"]);
    const sorted = value(find(w, { order: { field: "citation", descending: false }, limit: 1 }));
    assert.deepEqual([part(sorted.items[0] as FindItem, "citation"), sorted.scanned], ["Notice 0", "bounded"]);
  },

  // canon:v2aghh — A dimension answers a search by a typed read under its own sight, and find keeps no copy of its rows
  "what is recorded at a passage: each norm citing it or a part of it, once at each, with who recorded it there first":
    async (s) => {
      const w = await world(s);
      const [doc, other, inDetail] = [captured(w), captured(w), captured(w)];
      const n = await norm(w, {}, doc);
      const policy = await norm(w, { kind: "policy", citation: "HSO 4/21", detail: { lone: page(doc, 3) } }, inDetail);
      const target = await norm(w, { citation: "Notice 2" }, other);
      await portion(w, policy, "1");
      await portion(w, target, "1");
      const bo = w.ctx.bo;
      const reason = "It says so.";
      const kept = { norm: n.id, path: "1", passage: page(doc, 1), requires: [page(doc, 2)] };
      await wrote(w, holdPortion, kept, bo);
      const force = { norm: n.id, path: "1", force: "requires", cites: page(doc, 1), detail: null, reason };
      await wrote(w, recordForce, force);
      const known = { norm: target.id, through: "2026-01-01", source: page(doc, 5), reason };
      const through = await wrote(w, recordKnownThrough, known, bo);
      await writeOverride(w.layers.policies, w.ctx.ann, {
        by: { norm: policy.id, path: "1" as never },
        target: { norm: target.id, path: "1" as never },
        until: { revision: true },
        cites: page(inDetail, 4),
        reason,
      });
      const implement = {
        kind: roleKinds(w.norms).implements as never,
        from: { norm: policy.id, path: null },
        to: { norm: target.id, path: null },
        cites: whole(inDetail),
        effective: null,
        detail: { list: [page(doc, 6)] } as never,
        reason,
        proposal: null,
      };
      value(await writeRelation(w.layers.policies, bo, implement));
      const at = (document: string, extents: readonly unknown[], limit = 50) => {
        const read = value(
          recordedAtIn(w.reader, w.ctx.ann, OWNER, {
            document: document as Id<string>,
            extents: extents as never,
            limit,
          }),
        );
        return { bounded: read.bounded, items: read.items.map((one) => [one.record, one.extent, one.recordedBy]) };
      };
      const extent = (k: number) => page(doc, k).extent;
      assert.deepEqual(at(doc, [whole(doc).extent]), {
        bounded: false,
        items: [
          [n.id, whole(doc).extent, "ann"],
          [n.id, extent(1), "bo"],
          [n.id, extent(2), "bo"],
          [policy.id, extent(3), "ann"],
          [policy.id, extent(6), "bo"],
          [target.id, extent(5), "bo"],
        ],
      });
      assert.deepEqual(at(doc, [extent(1), extent(6)]).items, [
        [n.id, extent(1), "bo"],
        [policy.id, extent(6), "bo"],
      ]);
      assert.deepEqual(at(inDetail, [page(inDetail, 4).extent]).items, [[policy.id, page(inDetail, 4).extent, "ann"]]);
      const first = at(doc, [whole(doc).extent], 2);
      assert.deepEqual([first.items.length, first.bounded], [2, true]);
      await wrote(w, withdrawFact, { fact: through.id, reason: "The wrong page." });
      assert.deepEqual(at(doc, [extent(5)]).items, []);
      const hidden = captured(w, { restrictedTo: [PROJECT_A] });
      await released(w, whole(hidden), { citation: "HSO 5/21" });
      const ask = { document: hidden, extents: [whole(hidden).extent as never], limit: 5 };
      assert.equal(value(recordedAtIn(w.reader, w.ctx.ann, OWNER, ask)).items.length, 1);
      assert.deepEqual(value(recordedAtIn(w.reader, bo, OWNER, ask)), { items: [], bounded: false });
    },

  // canon:v2aghh — A dimension answers a search by a typed read under its own sight, and find keeps no copy of its rows
  // canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
  "a fact whose detail names what the caller may not see is not told of at the passage it cites": async (s) => {
    const w = await world(s);
    const [doc, lawDoc] = [captured(w), captured(w)];
    const hidden = captured(w, { restrictedTo: [PROJECT_A] });
    const secret = await hiddenEvent(w);
    const reason = "It says so.";
    const policy = await norm(w, { kind: "policy", citation: "HSO 4/21" }, doc);
    const law = await norm(w, {}, lawDoc);
    const at = (n: number, ctx: CallContext) =>
      value(
        recordedAtIn(w.reader, ctx, OWNER, { document: doc, extents: [page(doc, n).extent as never], limit: 5 }),
      ).items.map((one) => [one.record, one.recordedBy]);
    const relate = async (n: number, detail: object) =>
      value(
        await writeRelation(w.layers.policies, w.ctx.ann, {
          kind: roleKinds(w.norms).implements as never,
          from: { norm: policy.id, path: null },
          to: { norm: law.id, path: null },
          cites: page(doc, n),
          effective: null,
          detail: detail as never,
          reason,
          proposal: null,
        }),
      );
    await relate(1, { lone: page(hidden, 0) });
    await relate(2, { when: secret.id });
    await relate(3, { lone: page(lawDoc, 0) });
    const freed = await released(w, whole(doc), { citation: "HSO 5/21" }, async (n) => {
      await portion(w, n, "1");
      const force = { norm: n.id, path: "1", force: "discretionary", cites: page(doc, 4), reason };
      await wrote(w, recordForce, { ...force, detail: { lone: page(hidden, 0) } });
    });
    for (const n of [1, 2]) {
      assert.deepEqual(at(n, w.ctx.ann), [[policy.id, "ann"]], `page ${n}`);
      assert.deepEqual(at(n, w.ctx.bo), [], `page ${n}`);
    }
    assert.deepEqual(at(3, w.ctx.bo), [[policy.id, "ann"]]);
    assert.deepEqual(at(4, w.ctx.ann), [[freed.id, "ann"]]);
    assert.deepEqual(at(4, w.ctx.bo), []);
  },

  "who recorded a passage first is told by when, whichever kinds of fact cite it": async (s) => {
    const w = await world(s);
    const doc = captured(w);
    const policy = await norm(w, { kind: "policy", citation: "HSO 4/21" }, doc);
    const law = await norm(w);
    for (const path of ["1", "2"]) await portion(w, policy, path);
    const reason = "It says so.";
    const relation = (n: number) => ({
      kind: roleKinds(w.norms).implements as never,
      from: { norm: policy.id, path: null },
      to: { norm: law.id, path: null },
      cites: page(doc, n),
      effective: null,
      detail: null,
      reason,
      proposal: null,
    });
    const force = (path: string, n: number) => ({
      norm: policy.id,
      path,
      force: "discretionary",
      cites: page(doc, n),
      detail: null,
      reason,
    });
    value(await writeRelation(w.layers.policies, w.ctx.bo, relation(2)));
    w.clock.advance(86_400_000);
    await wrote(w, recordForce, force("1", 2));
    await wrote(w, recordForce, force("2", 3), w.ctx.bo);
    value(await writeRelation(w.layers.policies, w.ctx.ann, relation(3)));
    const by = (n: number) =>
      value(
        recordedAtIn(w.reader, w.ctx.ann, OWNER, { document: doc, extents: [page(doc, n).extent as never], limit: 5 }),
      ).items.map((one) => one.recordedBy);
    assert.deepEqual([by(2), by(3)], [["bo"], ["bo"]]);
  },
});
