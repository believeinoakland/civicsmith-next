// What holds for an office by what it is part of, by what it relied on, and by nothing where the record shows it to be
// outside.
import assert from "node:assert/strict";
import type { Id } from "@civicsmith/kernel-grammar";
import type { EntityId } from "@civicsmith/substrate-entities";
import type { Norm } from "@civicsmith/substrate-norms";
import { casesObject } from "@civicsmith/workers-test/cases";
import {
  type BindingFactId,
  bindingTurnsOn,
  binds,
  bindsWithout,
  bodiesAbove,
  bodiesBound,
  declareBenchmark,
  outsideAll,
  recordAdoption,
  recordImposition,
  recordOutside,
  recordReliance,
} from "../../contract.ts";
import {
  attestedEvent,
  captured,
  entity,
  expunged,
  givesWay,
  norm,
  on,
  PROJECT_A,
  page,
  stated,
  value,
  type World,
  whole,
  world,
  wrote,
} from "./support.ts";

const DAY = "2024-06-03";
const reason = "It says so.";
type Ids = readonly string[];

/** Says that one body is part of another, from 2000 through 2030 or, with no end recorded, not known since. */
function part(w: World, name: string, from: EntityId, of: EntityId, ends = true) {
  const valid = { from: "2000-01-01", to: ends ? "2030-12-31" : null, precision: "day", zone: "America/Halifax" };
  w.parts.push({ from, line: { line: name as Id<string>, of, valid: { valid } as never, shownOn: null } });
}
const read = (w: World, { id }: Norm, body: EntityId, date = DAY, without: Ids = []) =>
  value(bindsWithout(w.bindings, w.ctx.ann, { path: null, norm: id, body, date }, new Set(without)));
/** The answer in short: the reason where it is undetermined, and what each ground named is. */
const told = (...of: Parameters<typeof read>) => {
  const answer = read(...of);
  return [
    answer.answer === "undetermined" ? answer.why : answer.answer,
    ...answer.restsOn.flatMap((one) => Object.keys(one)),
  ];
};

const after = (day: string): string => new Date(Date.parse(day) + 86_400_000).toISOString().slice(0, 10);

/** A city, its port and a division of the port; and what makes norms of each kind that stand from 2020 through 2030. */
async function city(s: Parameters<typeof world>[0]) {
  const w = await world(s);
  const [town, port, division] = [
    await entity(w, "body", "Port Ellery"),
    await entity(w, "body", "Harbour Board"),
    await entity(w, "body", "Dive unit"),
  ];
  const doc = captured(w);
  const bound = (day: string) => on(day, page(doc, 0));
  const period = { start: bound("2020-01-01"), end: bound("2030-12-31") };
  const made = (kind: string, citation: string, issuer: object = { entity: town }) =>
    norm(w, { kind, citation, issuer, period, ...(kind === "standard" ? { detail: {} } : {}) }, doc);
  const adopts = async (code: Norm, body: EntityId, date: string) => {
    const act = await made("ordinance", `Resolution on ${code.citation}`, { entity: body });
    const adopting = { norm: code.id, body: null, act: { norm: act.id }, cites: whole(doc), from: { date } };
    return wrote(w, recordAdoption, { takes: { whole: true }, ...adopting, detail: null, reason });
  };
  const outside = (body: EntityId, over: object = {}, cites = whole(doc)) =>
    wrote(w, recordOutside, {
      ...{ of: { allOf: town, kinds: null }, body, cites, from: null, to: null, reason },
      ...over,
    });
  return { w, town, port, division, doc, made, adopts, outside };
}

export const Cases = casesObject({
  // canon:nyrt0k — A policy holds for the whole of the body that issued it, its departments included
  // canon:kbbgga — A law that a body passed and a standard that it adopted hold for its departments too, on the same terms as its policies
  "a city's policy, law and adopted standard bind its parts, at any remove; what it only issued as a standard, a court's decision and what is imposed on it do not; and of one that is only perhaps a part it can't be told":
    async (s) => {
      const { w, town, port, division, doc, made, adopts } = await city(s);
      const other = { name: "The Harbour Code Council" };
      const [policy, law, code, own, decided, imposed] = [
        await made("policy", "HSO 4/21"),
        await made("ordinance", "P.E.B.L. § 12"),
        await made("standard", "MHS 100", other),
        await made("standard", "Port Ellery pier code"),
        await made("court", "A judgment"),
        await made("standard", "MHS 200", other),
      ];
      const adoption = await adopts(code, town, "2022-01-01");
      const statute = await made("statute", "Harbour Act s. 4", other);
      const by = { norm: statute.id, path: null };
      await wrote(w, recordImposition, {
        takes: { whole: true },
        norm: imposed.id,
        body: town,
        by,
        cites: whole(doc),
        reason,
      });
      part(w, "L1", port, town);
      part(w, "L2", division, port);
      const above = { body: town, lines: ["L1"] };
      assert.deepEqual(value(binds(w.bindings, w.ctx.ann, { path: null, norm: policy.id, body: port, date: DAY })), {
        answer: "binds",
        restsOn: [{ partOf: { ...above, by: { issued: true } } }],
        removed: [],
      });
      assert.deepEqual(read(w, code, division).restsOn, [
        { partOf: { body: town, lines: ["L2", "L1"], by: { adoption: adoption.id } } },
      ]);
      assert.deepEqual(told(w, law, division), ["binds", "partOf"]);
      assert.deepEqual(told(w, code, port, "2021-12-31"), ["not_recorded", "partOf", "kindDefault"]);
      for (const one of [own, decided, imposed])
        assert.deepEqual(told(w, one, port), ["not_recorded", "kindDefault"], one.citation);
      assert.deepEqual(told(w, policy, port, DAY, ["L1"]), ["not_recorded", "kindDefault"]);
      part(w, "L3", division, town, false);
      assert.deepEqual(told(w, policy, division, DAY, ["L2"]), ["part_undetermined", "partOf"]);
    },

  // canon:3va9ag — An office outside a body's policies, laws or adopted standards is recorded once, with the passage that shows it
  // canon:g6tgnw — Binds
  "an office recorded as outside is not bound by what holds for its city's parts, of the kinds and on the days recorded, nor is what is part of it, but by another way; what it took on itself binds it":
    async (s) => {
      const { w, town, port, division, doc, made, adopts, outside } = await city(s);
      const [policy, law, code] = [
        await made("policy", "HSO 4/21"),
        await made("ordinance", "P.E.B.L. § 12"),
        await made("standard", "MHS 100", { name: "The Harbour Code Council" }),
      ];
      part(w, "L1", port, town);
      part(w, "L2", division, port, false);
      const ofPolicies = { of: { allOf: town, kinds: ["policy"] }, from: "2023-01-01", to: "2024-12-31" };
      const record = await outside(port, ofPolicies);
      const by = { outside: { fact: record.id, lines: [] } };
      assert.deepEqual(read(w, policy, port), { answer: "benchmark", restsOn: [by], removed: [] });
      assert.deepEqual([told(w, policy, port, "2022-12-31")[0], told(w, law, port)[0]], ["binds", "binds"]);
      assert.deepEqual(told(w, policy, port, DAY, [record.id]), ["binds", "partOf"]);
      // Not known to be part of the port, the division isn't known to be outside with it; nor to be bound.
      assert.deepEqual(told(w, policy, division), ["part_undetermined", "outside"]);
      part(w, "L3", division, port);
      assert.deepEqual(told(w, policy, division), ["benchmark", "outside"]);
      part(w, "L4", division, town);
      assert.deepEqual(read(w, policy, division).restsOn, [
        { partOf: { body: town, lines: ["L4"], by: { issued: true } } },
      ]);
      const adopted = await adopts(code, town, "2021-01-01");
      const alone = await outside(port, { of: { norm: code.id } });
      assert.deepEqual([told(w, code, port)[0], told(w, law, port)[0]], ["benchmark", "binds"]);
      await adopts(code, port, "2021-01-01");
      assert.deepEqual([told(w, code, port), told(w, code, division)[0]], [["binds", "adoption"], "binds"]);
      const decision = await attestedEvent(w, doc, "2024-02-01", "vote", [port]);
      const relying = { norm: policy.id, body: port, decision: decision.id, cites: whole(doc), reason };
      const reliance = await wrote(w, recordReliance, relying);
      assert.deepEqual(told(w, policy, port), ["binds", "reliance"]);

      // On what that turns, whom it names, and what an answer is without each.
      const above = value(bodiesAbove(w.bindings, w.ctx.ann, { body: port, date: null })).above;
      const turns = (norm: Norm) =>
        value(bindingTurnsOn(w.bindings, w.ctx.ann, norm.id, (body) => body === port, above))[0];
      const fact = (id: BindingFactId, is: string, allOf: EntityId | null = null) => {
        return { fact: id, is, body: port, allOf, document: doc };
      };
      assert.deepEqual(turns(policy), {
        norm: policy.id,
        facts: [fact(reliance.id, "reliance"), fact(record.id, "outside", town)],
        lines: ["L1"],
        // Of the line, the policy's own force and the record; and the day before each, up to which a county's adoption,
        // begun since, would still bind it.
        days: [
          ...["1999-12-31", "2000-01-01", "2000-01-02", "2019-12-31", "2020-01-01", "2022-12-31", "2023-01-01"],
          ...["2024-12-31", "2025-01-01", "2030-12-30", "2030-12-31", "2031-01-01"],
        ],
        laws: [],
        provisions: [],
        events: [decision.id],
        reversals: [],
      });
      const ofCode = turns(code)?.facts.map(({ is, body }) => [is, body]);
      assert.deepEqual(ofCode, [
        ["adoption", town],
        ["adoption", port],
        ["outside", port],
      ]);
      assert.equal(turns(code)?.facts.at(-1)?.fact, alone.id);
      // That an office is outside all of the city bears on a code by the city's adoption alone, though no line leads there.
      const board = await entity(w, "body", "Library Board");
      const apart = await outside(board);
      const [ofBoard] = value(bindingTurnsOn(w.bindings, w.ctx.ann, code.id, (body) => body === board, []));
      assert.deepEqual(
        ofBoard?.facts.map(({ fact }) => fact),
        [adopted.id, apart.id],
      );
      assert.deepEqual(told(w, code, board), ["benchmark", "outside"]);
      assert.deepEqual(told(w, code, board, DAY, [adopted.id]), ["not_recorded", "kindDefault"]);
      // That the city adopted another's law makes it no law of the city's, so the record doesn't show it not to bind.
      const statute = await made("statute", "Harbour Act s. 9", { name: "The State" });
      await adopts(statute, town, "2021-01-01");
      assert.deepEqual([told(w, statute, board)[0], told(w, law, board)[0]], ["not_recorded", "benchmark"]);
      // Nor does it where it cuts the way to the city, and a member declared the law a benchmark: that rests on the member's word.
      part(w, "L5", board, town);
      assert.deepEqual(told(w, statute, board), ["not_recorded", "outside", "kindDefault"]);
      const declared = await wrote(w, declareBenchmark, { norm: statute.id, body: board, reason });
      assert.deepEqual(read(w, statute, board).restsOn, [{ benchmark: declared.id }]);
      assert.deepEqual(
        outsideAll(w.bindings, w.ctx.ann).map(({ fact, body, allOf, kinds }) => [fact, body, allOf, kinds]),
        [
          [record.id, port, town, ["policy"]],
          [apart.id, board, town, null],
        ],
      );
      const all = value(bodiesBound(w.bindings, w.ctx.ann, policy.id));
      assert.deepEqual(
        [town, port, division].map((body) => all.find((one) => one.body === body)?.binds),
        [true, true, undefined],
      );
    },

  // canon:ajxk3v — The binding answer is undetermined where a date or an adoption needed to decide is undetermined
  // canon:84kats — An imprecise date is held as a band, graded, and never guessed
  "of an office recorded as outside since a year or until a month it can't be told on the days between, but where another record or another way decides":
    async (s) => {
      const { w, town, port, division, made, outside } = await city(s);
      const policy = await made("policy", "HSO 4/21");
      const board = await entity(w, "body", "Library Board");
      part(w, "L1", port, town);
      const its = { from: "2023", to: "2024-06" };
      const { id } = await outside(port, its);
      await outside(board, its);
      const on = (body: EntityId, ...days: Ids) => days.map((day) => told(w, policy, body, day)[0]);
      const days = ["2022-12-31", "2023-01-01", "2023-12-31", "2024-06-01", "2024-06-02", "2024-07-01"];
      const [open, outsideThen] = ["date_undetermined", "benchmark"];
      assert.deepEqual(on(port, ...days), ["binds", open, outsideThen, outsideThen, open, "binds"]);
      assert.deepEqual(on(board, ...days), ["not_recorded", open, outsideThen, outsideThen, open, "not_recorded"]);
      const by = { outside: { fact: id, lines: [] } };
      const above = { partOf: { body: town, lines: ["L1"], by: { issued: true } } };
      assert.deepEqual(read(w, policy, port, "2023-03-01").restsOn, [above, by]);
      const [turns] = value(bindingTurnsOn(w.bindings, w.ctx.ann, policy.id, (body) => body === port, []));
      assert.deepEqual(
        turns?.days,
        ["2019-12-31", "2022-12-31", "2023-12-30", "2024-06-01", "2024-06-30", "2030-12-31"].flatMap((day) => [
          day,
          after(day),
        ]),
      );
      part(w, "L2", division, port);
      assert.deepEqual(on(division, "2023-03-01"), [open]);
      part(w, "L3", division, town);
      assert.deepEqual(on(division, "2023-03-01"), ["binds"]);
      await outside(port, { of: { norm: policy.id } });
      assert.deepEqual(on(port, "2023-03-01"), [outsideThen]);
    },

  // canon:eznhp2 — An office that relied on a policy for one decision is held to it in its others
  // canon:0sqc31 — Nothing is owed for a meeting that did not happen
  "an office that relied on a policy is held to it before that decision and after, while the version stands, and once the decision is canceled that can't be told":
    async (s) => {
      const { w, port, doc, made } = await city(s);
      const policy = await made("policy", "HSO 4/21");
      const decision = await attestedEvent(w, doc, "2024-02-01", "vote", [port]);
      const relying = { norm: policy.id, body: port, decision: decision.id, cites: whole(doc), reason };
      const { id } = await wrote(w, recordReliance, relying);
      const on = (...days: Ids) => days.map((day) => told(w, policy, port, day)[0]);
      assert.deepEqual(on("2020-02-01", DAY, "2031-01-01"), ["binds", "binds", "not_recorded"]);
      assert.deepEqual(told(w, policy, port, DAY, [id]), ["not_recorded", "kindDefault"]);
      assert.deepEqual(told(w, policy, port, DAY, [decision.id]), ["date_undetermined", "reliance"]);
      await stated(w, decision.id, "canceled");
      assert.deepEqual(told(w, policy, port), ["date_undetermined", "reliance"]);
    },

  // canon:tnxf4b — The removal of cited material is never silent
  "what went of a record of an office as outside, of a reliance and of a line is told with the answer until a later one stands in":
    async (s) => {
      const { w, town, port, made, outside } = await city(s);
      const policy = await made("policy", "HSO 4/21");
      part(w, "L1", port, town);
      const [charter, minutes] = [captured(w), captured(w)];
      await outside(port, {}, whole(charter));
      const decision = await attestedEvent(w, minutes, "2024-02-01", "vote", [port]);
      const relying = { norm: policy.id, body: port, decision: decision.id, cites: whole(minutes), reason };
      await wrote(w, recordReliance, relying);
      const removed = () => read(w, policy, port).removed.map(({ document }) => document);
      const by = captured(w);
      await expunged(w, by, { ground: "confidential" });
      await givesWay(w, charter, by);
      await givesWay(w, minutes, by);
      assert.deepEqual([told(w, policy, port), removed()], [["binds", "partOf"], [charter, minutes].sort()]);
      w.partsGone.set(town, { went: "document", document: "DOC-2026-0901" as Id<string>, on: "2026-12-20" });
      assert.deepEqual(removed(), [charter, minutes, "DOC-2026-0901"].sort());
      await outside(port);
      assert.deepEqual([told(w, policy, port), removed()], [["benchmark", "outside"], [minutes]]);
    },

  // canon:tnxf4b — The removal of cited material is never silent
  // canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
  "that a record of an office as outside all of a body went, or the adoption by which it bears on a norm, is told of that norm to nobody from whom the other is hidden":
    async (s) => {
      const { w, town, made, outside } = await city(s);
      const board = await entity(w, "body", "Library Board");
      const policy = await made("policy", "HSO 4/21");
      const code = await made("standard", "MHS 100", { name: "The Harbour Code Council" });
      const [charter, letter] = [captured(w), captured(w, { restrictedTo: [PROJECT_A] })];
      const act = await attestedEvent(w, letter, "2021-01-01", "vote", [town]);
      const adopting = { norm: code.id, body: town, act: { event: act.id }, cites: whole(letter) };
      await wrote(w, recordAdoption, {
        takes: { whole: true },
        ...adopting,
        from: { date: "2021-01-01" },
        detail: null,
        reason,
      });
      await outside(board, {}, whole(charter));
      assert.deepEqual(told(w, code, board), ["benchmark", "outside"]);
      const removed = () =>
        [w.ctx.ann, w.ctx.bo].map((ctx) =>
          [policy, code].map(({ id }) =>
            value(binds(w.bindings, ctx, { path: null, norm: id, body: board, date: DAY })).removed.map(
              ({ document }) => document,
            ),
          ),
        );
      await expunged(w, charter, { ground: "unlawful_to_hold" });
      assert.deepEqual(removed(), [
        [[charter], [charter]],
        [[charter], []],
      ]);
      await outside(board);
      await expunged(w, letter, { ground: "unlawful_to_hold" });
      assert.deepEqual(
        [told(w, code, board)[0], removed()],
        [
          "not_recorded",
          [
            [[], [letter]],
            [[], []],
          ],
        ],
      );
    },
});
