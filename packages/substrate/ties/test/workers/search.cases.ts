// What ties answers to a search, through the dimensions' registry: the connections it holds, its themes and what is
// placed or proposed in one, matched by words, entities, documents and fields under the call's sight, in pages and in
// an order asked for, counted alike; and which of its records cite a passage.
import assert from "node:assert/strict";
import {
  type CountAsk,
  countIn,
  dimensions,
  type FindAsk,
  type FindCursor,
  type FindItem,
  type FindPage,
  findIn,
  recordedAtIn,
} from "@civicsmith/kernel-dimension";
import type { Id, ObjectTypeName } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import { declareRelation, resolve } from "@civicsmith/substrate-entities";
import { casesObject } from "@civicsmith/workers-test/cases";
import {
  assertConnection,
  attachStepSource,
  declareTheme,
  deriveThrough,
  judgeFileMembership,
  placeInTheme,
  proposeForTheme,
  recordFileMemberships,
  TIES_PACKAGE,
  withdrawConnection,
  withdrawFromTheme,
} from "../../contract.ts";
import { act, actor, capture, entity, onPage, ref, refusedWith, value, type World, world } from "./support.ts";

const TIES = TIES_PACKAGE.name;
const NOTHING: CountAsk = { types: null, terms: null, entities: null, documents: null, fields: [], on: null };
const word = (text: string) => ({ op: "term", text, prefix: false }) as const;
const types = (...names: string[]) => names as string[] as ObjectTypeName[];
const ids = (...given: string[]) => given as Id<string>[];

const page = (w: World, ask: Partial<FindAsk>, ctx: CallContext = w.ctx.ann) =>
  findIn(w.reader, ctx, TIES, { ...NOTHING, order: null, after: null, limit: 50, ...ask });
const found = (w: World, ask: Partial<FindAsk>, ctx: CallContext = w.ctx.ann): readonly FindItem[] =>
  value(page(w, ask, ctx)).items;
const records = (w: World, ask: Partial<FindAsk>, ctx: CallContext = w.ctx.ann) =>
  found(w, ask, ctx).map((item) => item.record as string);
const counted = (w: World, ask: Partial<CountAsk>, ctx: CallContext = w.ctx.ann) =>
  value(countIn(w.reader, ctx, TIES, { ...NOTHING, ...ask }));
const shown = (item: FindItem | undefined, part: string) =>
  item?.shown.filter((one) => one.part === part).map((one) => one.value);

const connect = async (w: World, from: string, to: string, basis: string, ctx: CallContext = w.ctx.ann) =>
  value(await act(w, assertConnection, { from, to, nature: "referential", basis }, ctx)).written.id as string;
const themed = async (w: World, name: string, test = "It is about that.") =>
  value(await act(w, declareTheme, { name, test })).written.id as string;
const place = (w: World, theme: string, target: unknown, note: string | null = null, ctx: CallContext = w.ctx.ann) =>
  act(w, placeInTheme, { theme, target, note }, ctx);
const propose = async (w: World, theme: string, target: unknown, note: string) =>
  value(await act(w, proposeForTheme, { request: null, proposal: { theme, target, note } }, w.ctx.assistant))
    .proposal as string;

/** One of every kind of record: each kind of connection ties holds but a shared identifier, a theme, a membership and
 *  a proposal. */
async function everything(w: World) {
  const [doc, other] = [capture(w), capture(w)];
  const person = await entity(w, "Pat Lee", "person", ["Pat Lee"]);
  const body = await entity(w, "Harbor Council", "body");
  for (const document of [doc, other])
    value(await act(w, resolve, { document, references: [ref(document, "Pat Lee")] }));
  value(await act(w, deriveThrough, { entity: person, bound: null }));
  const relation = value(
    await act(w, declareRelation, { from: person, to: body, kind: "member_of", justification: "sits", cites: null }),
  ).written.relation;
  const source = value(await act(w, attachStepSource, { relation, entity: person, passage: onPage(doc, 4) }, w.ctx.ada))
    .written.id as string;
  const [member] = value(
    await act(w, recordFileMemberships, { memberships: [{ item: other, file: doc, basis: onPage(doc, 5) }] }),
  ).written;
  const told = await connect(w, person, doc, "They walked in together.");
  const theme = await themed(w, "Water", "It is about the harbor's water.");
  value(await place(w, theme, onPage(doc, 6), "The third paragraph."));
  const proposal = await propose(w, theme, onPage(doc, 7), "It names a sewer.");
  return { doc, other, person, body, source, member: member?.id as string, told, theme, proposal };
}

export const Cases = casesObject({
  // canon:v2aghh — A dimension answers a search by a typed read under its own sight, and find keeps no copy of its rows
  "ties declares its record types and the fields a search may ask, none of them a link the source made": async (
    state,
  ) => {
    const w = await world(state);
    const entry = dimensions(w.reader).find((one) => one.owner === TIES);
    assert.deepEqual(entry?.recordTypes, ["connection", "theme", "theme_placement", "theme_proposal"]);
    assert.deepEqual(
      entry?.find?.fields.map((field) => [field.name, field.holds, field.sortable]),
      [
        ["kind", "closed", true],
        ["nature", "closed", true],
        ["grade", "grade", true],
        ["asserted_by", "closed", true],
        ["end", "id", false],
        ["through", "id", true],
        ["theme", "id", true],
        ["by", "id", true],
        ["recorded", "date", true],
      ],
    );
    assert.equal(entry?.find?.fields[0]?.values?.includes("source_link"), false);
    const linked = capture(w);
    capture(w, { links: [linked] });
    assert.deepEqual(found(w, {}), []);
  },

  // canon:3h8fv8 — Every fact carries its basis and a grade that says how it was established, never truth
  // canon:zkyqpz — A machine's proposed placement is a hunch until a member confirms it, never membership
  "every type is answered with what it shows, concerns and rests on, a proposal ungraded and apart": async (state) => {
    const w = await world(state);
    const { doc, other, person, body, source, member, told, theme, proposal } = await everything(w);
    const items = found(w, {});
    const of = (record: string | undefined) => items.find((item) => item.record === record);
    const derived = items.find((item) => shown(item, "kind")?.[0] === "mentioned_together");
    assert.deepEqual(
      items.map((item) => item.type),
      ["connection", "connection", "connection", "connection", "theme", "theme_placement", "theme_proposal"],
    );
    assert.deepEqual(of(told)?.shown, [
      { part: "kind", value: "asserted_referential" },
      { part: "nature", value: "referential" },
      { part: "grade", value: "D" },
      { part: "asserted_by", value: "member" },
      { part: "by", value: "ann" },
      { part: "recorded", value: "2026-12-21T09:30:00.250Z" },
      { part: "from", value: person },
      { part: "to", value: doc },
      { part: "label", value: "Pat Lee" },
      { part: "basis", value: "They walked in together." },
      { part: "inferred", value: false },
    ]);
    assert.deepEqual([of(told)?.concerns, of(told)?.cites], [[person], []]);
    assert.deepEqual([of(source)?.concerns, of(source)?.cites], [[person, body], [onPage(doc, 4)]]);
    assert.deepEqual([shown(of(member), "inferred"), shown(of(member), "by")], [[true], []]);
    const c = { scale: "connection", letter: "C" };
    assert.deepEqual(derived?.grounds, {
      basis: { cites: [doc, other].sort() },
      grade: c,
      ends: { from: c, to: c, weaker: c },
    });
    assert.deepEqual([derived?.concerns, shown(derived, "through")], [[person], [person]]);
    assert.deepEqual([shown(of(theme), "name"), of(theme)?.grounds.grade], [["Water"], null]);
    const placed = items.find((item) => item.type === "theme_placement");
    assert.deepEqual(
      [shown(placed, "note"), placed?.cites, placed?.grounds.grade],
      [["The third paragraph."], [onPage(doc, 6)], { scale: "testimony", letter: "D", author: actor("ann") }],
    );
    assert.deepEqual([shown(of(proposal), "by"), of(proposal)?.grounds.grade], [["ai-1"], null]);
    assert.deepEqual(counted(w, {}), { n: 7, undetermined: 0, bounded: false });
    value(await act(w, withdrawConnection, { connection: told, reason: "misremembered" }));
    value(await act(w, withdrawFromTheme, { theme, target: onPage(doc, 6), reason: "not so" }));
    value(await act(w, withdrawFromTheme, { theme, target: onPage(doc, 7), reason: "not so" }));
    assert.equal(counted(w, {}).n, 4);
  },

  // canon:ypddrk — An agenda item's membership in a file derived from positional text is labeled machine work and graded as inferred
  "an inferred membership shows a member's latest verdict on it, and none before one is given": async (state) => {
    const w = await world(state);
    const { member } = await everything(w);
    const verdict = () =>
      shown(
        found(w, {}).find((item) => item.record === member),
        "verdict",
      );
    assert.deepEqual(verdict(), []);
    for (const given of ["confirmed", "rejected"]) {
      value(await act(w, judgeFileMembership, { connection: member, verdict: given, reason: "I read the agenda." }));
      assert.deepEqual(verdict(), [given]);
    }
  },

  "words are matched against the words a record shows, never its codes; the rest against what it bears": async (
    state,
  ) => {
    const w = await world(state);
    const { doc, other, person, body, source, member, told, theme, proposal } = await everything(w);
    assert.deepEqual(records(w, { terms: word("walked") }), [told]);
    assert.deepEqual(records(w, { terms: word("COUNCIL") }), [source]);
    assert.deepEqual(records(w, { terms: word("harbor") }), [source, theme]);
    assert.deepEqual(records(w, { terms: word("sewer") }), [proposal]);
    assert.deepEqual(records(w, { terms: word("referential") }), []);
    assert.deepEqual(records(w, { entities: ids(body) }), [source]);
    assert.equal(records(w, { entities: ids(person) }).length, 3);
    assert.deepEqual(records(w, { documents: ids(other) }).length, 1);
    assert.deepEqual(
      found(w, { documents: ids(doc) }).map((item) => item.type),
      ["connection", "connection", "connection", "theme_placement", "theme_proposal"],
    );
    const by = (condition: object) => records(w, { fields: [condition as never] });
    assert.deepEqual(by({ field: "kind", is: "=", value: "file_member" }), [member]);
    assert.deepEqual(by({ field: "end", is: "=", value: other }).includes(member), true);
    assert.deepEqual(by({ field: "end", is: "=", value: person }).sort(), [source, told].sort());
    assert.deepEqual(by({ field: "asserted_by", is: "=", value: "system" }).length, 2);
    assert.deepEqual(by({ field: "by", is: "=", value: "ada" }), [source]);
    assert.deepEqual(by({ field: "theme", is: "=", value: theme }).length, 2);
    assert.deepEqual(by({ field: "through", is: "present" }).length, 1);
    assert.deepEqual(by({ field: "grade", is: "<=", value: "C" }).includes(told), false);
    assert.deepEqual(by({ field: "grade", is: "=", value: "D" }).length, 2);
    assert.deepEqual(by({ field: "recorded", is: "=", value: "2026-12-21" }).length, 7);
    assert.deepEqual(by({ field: "recorded", is: ">", value: "2026-12-21" }), []);
  },

  // canon:zxxqde — Undetermined is never a default and never zero, and it is counted apart
  "over days every record that otherwise matches is undetermined, and counted apart": async (state) => {
    const w = await world(state);
    const { told } = await everything(w);
    const on = { from: "2026-01-01", to: "2026-12-31" };
    const items = found(w, { on, terms: word("walked") });
    assert.deepEqual(
      items.map((item) => [item.record, item.undeterminedAt, item.valid]),
      [[told, true, null]],
    );
    assert.deepEqual(counted(w, { on }), { n: 0, undetermined: 7, bounded: false });
  },

  // canon:dszjns — A search hit is an address, never content, and a candidate list withholds the whole row across the fence
  // canon:m3nb22 — A count is a disclosure
  "a record with an end or a passage the call may not see is left out whole, never counted, and turns no page": async (
    state,
  ) => {
    const w = await world(state);
    const [open, hidden] = [capture(w), capture(w, { hidden: true })];
    const person = await entity(w, "Pat Lee");
    const theme = await themed(w, "Water");
    const secret = await connect(w, person, hidden, "The sealed report.");
    const seen = await connect(w, person, open, "The open report.");
    value(
      await act(w, recordFileMemberships, { memberships: [{ item: open, file: capture(w), basis: onPage(hidden) }] }),
    );
    value(await place(w, theme, onPage(hidden)));
    await propose(w, theme, onPage(hidden, 1), "It is sealed.");
    const bo = w.ctx.bo;
    assert.equal(counted(w, {}).n, 6);
    assert.deepEqual(records(w, {}, bo), [seen, theme]);
    assert.deepEqual(counted(w, {}, bo), { n: 2, undetermined: 0, bounded: false });
    const one = value(page(w, { limit: 1, types: types("connection") }, bo));
    assert.deepEqual([one.items[0]?.record, one.next], [seen, null]);
    assert.deepEqual(records(w, { terms: word("sealed") }, bo), []);
    assert.deepEqual(records(w, { documents: ids(hidden) }, bo), []);
    assert.ok(records(w, {}).includes(secret));
  },

  // canon:t144kd — Every sort ends in a stable tiebreak on the item's id, and every field listed as sortable can be sorted on
  "pages take up where the last stopped, in ties' own order and in one asked for": async (state) => {
    const w = await world(state);
    const [doc, other] = [capture(w), capture(w)];
    const first = await connect(w, doc, other, "One.");
    w.clock.advance(1000);
    const theme = await themed(w, "Water");
    w.clock.advance(1000);
    value(await place(w, theme, onPage(doc)));
    const placed = records(w, { types: types("theme_placement") })[0] as string;
    const proposal = await propose(w, theme, onPage(doc, 1), "It says so.");
    const walked = (order: FindAsk["order"]) => {
      const out: string[] = [];
      let after: FindCursor | null = null;
      for (let turn = 0; turn < 10; turn += 1) {
        const read: FindPage = value(page(w, { order, after, limit: 1 }));
        out.push(...read.items.map((item) => item.record));
        after = read.next;
        if (after === null) return out;
      }
      return assert.fail("the pages never ended");
    };
    assert.deepEqual(walked(null), [first, theme, placed, proposal]);
    assert.deepEqual(walked({ field: "recorded", descending: true }), [placed, proposal, theme, first]);
    assert.deepEqual(walked({ field: "grade", descending: false }), [first, placed, theme, proposal]);
    refusedWith(page(w, { after: "9:tie-1" as FindCursor }), "position_malformed");
  },

  // canon:13fwm1 — The tally is bounded and publishes its bound
  // canon:m3nb22 — A count is a disclosure
  "one look stops at its bound of records the call may see, and the next page takes up there": async (state) => {
    const w = await world(state);
    const [open, hidden] = [capture(w), capture(w, { hidden: true })];
    for (let n = 0; n < 2000; n += 1) await themed(w, `Theme ${n}`);
    await connect(w, open, hidden, "Unseen by Bo.");
    const bo = w.ctx.bo;
    assert.deepEqual(counted(w, {}, bo), { n: 2000, undetermined: 0, bounded: false });
    const last = await themed(w, "The last");
    assert.deepEqual(counted(w, {}, bo), { n: 2000, undetermined: 0, bounded: true });
    const cut = value(page(w, { terms: word("last") }, bo));
    assert.deepEqual([cut.items, cut.scanned], [[], "bounded"]);
    const rest = value(page(w, { terms: word("last"), after: cut.next }, bo));
    assert.deepEqual([rest.items.map((item) => item.record), rest.scanned, rest.next], [[last], "whole", null]);
  },

  "find in this names each record that cites a passage or a part of it, with who recorded it, and none derived": async (
    state,
  ) => {
    const w = await world(state);
    const { doc, source, member, proposal } = await everything(w);
    const hidden = capture(w, { hidden: true });
    const theme = await themed(w, "Sealed");
    value(await place(w, theme, onPage(hidden, 4)));
    const at = (document: string, extents: readonly unknown[], limit = 10, ctx = w.ctx.ann) =>
      value(recordedAtIn(w.reader, ctx, TIES, { document: document as Id<string>, extents: extents as never, limit }));
    const four = onPage(doc, 4).extent;
    assert.deepEqual(at(doc, [four]), {
      items: [{ record: source, type: "connection", extent: four, recordedBy: actor("ada") }],
      bounded: false,
    });
    const all = [{ kind: "document", ref: "the whole document" }];
    const items = at(doc, all).items;
    assert.deepEqual(
      items.map((item) => [item.type, item.recordedBy]),
      [
        ["connection", "ada"],
        ["connection", "ann"],
        ["theme_placement", "ann"],
        ["theme_proposal", "ai-1"],
      ],
    );
    assert.deepEqual([items[1]?.record, items[3]?.record], [member, proposal]);
    const cut = at(doc, all, 1);
    assert.deepEqual([cut.items.length, cut.bounded], [1, true]);
    assert.equal(at(hidden, all).items.length, 1);
    assert.deepEqual(at(hidden, all, 10, w.ctx.bo), { items: [], bounded: false });
  },
});
