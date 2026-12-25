// What obligations answer to a search, through the registry that judges each answer.
import assert from "node:assert/strict";
import { createVocabulary, parseQuery, type Words } from "@civicsmith/found-query";
import { countIn, dimensions, type FindAsk, findIn, recordedAtIn } from "@civicsmith/kernel-dimension";
import { casesObject } from "@civicsmith/workers-test/cases";
import { OBLIGATIONS_PACKAGE, reviseObligation, withdrawObligation } from "../../contract.ts";
import {
  at,
  captured,
  contractClause,
  day,
  declared,
  entity,
  fields,
  norm,
  PROJECT_A,
  page,
  portion,
  refusedWith,
  value,
  type World,
  world,
  wrote,
} from "./support.ts";

const OWNER = OBLIGATIONS_PACKAGE.name;

const ask = (over: Partial<FindAsk> = {}): FindAsk => ({
  types: null,
  terms: null,
  entities: null,
  documents: null,
  fields: [],
  on: null,
  order: null,
  after: null,
  limit: 50,
  ...over,
});

/** The words of what a member typed, as the query language reads them. */
function words(typed: string): Words {
  const none = createVocabulary({ fields: [], arms: [] });
  if (!none.ok) assert.fail("no vocabulary was made");
  const { tree } = parseQuery(typed, none.vocabulary);
  const strip = (node: unknown): unknown => {
    const one = node as { readonly op: string; readonly match?: unknown; readonly of?: unknown };
    if (one.op === "words") return one.match;
    return { op: one.op, of: Array.isArray(one.of) ? one.of.map(strip) : strip(one.of) };
  };
  return strip(tree) as Words;
}

const found = (w: World, over: Partial<FindAsk> = {}, ctx = w.ctx.ann) =>
  value(findIn(w.reader, ctx, OWNER, ask(over)));
const ids = (w: World, over: Partial<FindAsk> = {}, ctx = w.ctx.ann) =>
  found(w, over, ctx).items.map((one) => one.record as string);
const count = (w: World, over: Partial<FindAsk> = {}, ctx = w.ctx.ann) => {
  const { order: _o, after: _a, limit: _l, ...asked } = ask(over);
  return value(countIn(w.reader, ctx, OWNER, asked));
};

export const Cases = casesObject({
  // canon:v2aghh — A dimension answers a search by a typed read under its own sight, and find keeps no copy of its rows
  // canon:3h8fv8 — Every fact carries its basis and a grade that says how it was established, never truth
  "an obligation is found by its words, and answered with what it shows, whom it concerns, what it cites and its grounds":
    async (s) => {
      const w = await world(s);
      const clerk = await entity(w);
      const examiner = await entity(w, "office", "Examiner");
      const n = await norm(w);
      const doc = captured(w);
      const id = await declared(
        w,
        fields(clerk, n, {
          enforcer: examiner,
          exceptions: [{ words: "except in a storm surge", cites: page(doc, 4) }],
        }),
      );
      const other = await declared(
        w,
        fields(examiner, n, { performance: { act: "publish the roll", moneyFacts: [], reaches: [] } }),
      );
      assert.deepEqual(ids(w, { terms: words("examiner report") }), [id]);
      assert.deepEqual(ids(w, { terms: words('"storm surge"') }), [id]);
      assert.deepEqual(ids(w, { terms: words("publish -storm") }), [other]);
      assert.deepEqual(ids(w, { terms: words("harbour") }), []);
      const [one] = found(w, { terms: words("storm") }).items;
      assert.equal(one?.type, "obligation");
      const shown = Object.fromEntries((one?.shown ?? []).map(({ part, value }) => [part, value]));
      assert.deepEqual(shown, {
        act: "answer the examiner's report",
        clause: "§ 12(1): answer within the rule's days",
        exception: "except in a storm surge",
        modality: "duty",
        source: "norm",
        trigger: "date",
        basis: "rule",
        obligor: clerk,
        enforcer: examiner,
        adopted: "2026-03-09T16:00:00Z",
      });
      assert.deepEqual([...(one?.concerns ?? [])].sort(), [clerk, examiner].sort());
      const text = n.held.state === "text" ? n.held.text : [];
      assert.deepEqual(one?.cites, [page(doc, 4), ...text]);
      assert.deepEqual(one?.grounds.grade, { scale: "testimony", letter: "D", author: "ann" });
      const listed = dimensions(w.reader).find((entry) => entry.owner === OWNER);
      assert.deepEqual([listed?.recordTypes, listed?.find?.recordedAt], [["obligation"], true]);
    },

  // canon:p80hn5 — A fact from a public document follows that document's visibility
  // canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
  // canon:m3nb22 — A count is a disclosure
  "an obligation resting on what a caller may not see is left out whole, uncounted, and moves no page or bound": async (
    s,
  ) => {
    const w = await world(s);
    const clerk = await entity(w);
    const open = await norm(w);
    const before = [
      await declared(w, fields(clerk, open, { focus: PROJECT_A })),
      await declared(w, fields(clerk, open)),
    ].sort();
    const bo = () => [
      found(w, { limit: 1 }, w.ctx.bo),
      count(w, {}, w.ctx.bo),
      found(w, { limit: 1, order: { field: "act", descending: true } }, w.ctx.bo),
    ];
    const seen = bo();
    const hidden = captured(w, true);
    const secret = await declared(
      w,
      fields(clerk, open, { exceptions: [{ words: "the informant said so", cites: page(hidden) }] }),
    );
    assert.deepEqual(bo(), seen);
    assert.deepEqual(ids(w, { documents: [hidden as never] }, w.ctx.bo), []);
    assert.deepEqual(ids(w, { documents: [hidden as never] }), [secret]);
    assert.deepEqual(ids(w), [...before, secret].sort());
    assert.deepEqual([count(w).n, count(w, {}, w.ctx.bo).n], [3, 2]);
    // The project one names as its focus is told by no part of it.
    assert.equal(JSON.stringify(found(w, {}, w.ctx.bo)).includes("PRJ-"), false);
  },

  // canon:v2aghh — A dimension answers a search by a typed read under its own sight, and find keeps no copy of its rows
  "obligations are found by the entities they name and by the documents they rest on, their source's among them":
    async (s) => {
      const w = await world(s);
      const clerk = await entity(w);
      const group = await entity(w, "institution", "Harbour Watch");
      const n = await norm(w);
      const text = n.held.state === "text" ? (n.held.text[0]?.document as string) : "";
      const owed = await declared(w, fields(clerk, n, { obligee: group }));
      const report = captured(w);
      const matter = await declared(
        w,
        fields(clerk, n, { source: { kind: "dependency", why: "it comes first" }, matter: { document: report } }),
      );
      assert.deepEqual(ids(w, { entities: [group as never] }), [owed]);
      assert.deepEqual(ids(w, { entities: [group as never, clerk as never] }), [owed, matter].sort());
      assert.deepEqual(ids(w, { documents: [text as never] }), [owed]);
      assert.deepEqual(ids(w, { documents: [report as never] }), [matter]);
      assert.deepEqual(ids(w, { terms: words("comes first") }), [matter]);
      await portion(w, n, "12.1");
      const part = await declared(w, fields(clerk, n, { source: { kind: "norm", norm: n.id, path: "12.1" } }));
      assert.deepEqual(ids(w, { documents: [text as never] }), [owed, part].sort());
      const { contract, clause } = await contractClause(w);
      const under = await declared(w, fields(clerk, n, { source: { kind: "clause", clause, contract } }));
      assert.deepEqual(ids(w, { entities: [contract as never] }), [under]);
    },

  // canon:t144kd — Every sort ends in a stable tiebreak on the item's id, and every field listed as sortable can be sorted on
  // canon:z04062 — A query's date range is in inclusive local days and carries a note of its "as of"
  "obligations are found by their fields, dates by whole local days, and ordered by any of them": async (s) => {
    const w = await world(s);
    const clerk = await entity(w);
    const group = await entity(w, "institution", "Harbour Watch");
    const n = await norm(w);
    // 03:30 UTC on the 2nd is still the 1st in Port Ellery.
    at(w, "2026-03-02T03:30:00Z");
    const first = await declared(w, fields(clerk, n, { obligee: group }));
    at(w, "2026-03-05T12:00:00Z");
    const act = (words: string) => ({ performance: { act: words, moneyFacts: [], reaches: [] } });
    const second = await declared(w, fields(clerk, n, { modality: "power", ...act("waive a fee") }));
    const third = await declared(w, fields(clerk, n, act("waive a fee")));
    const by = (field: string, is: string, value: string) => ids(w, { fields: [{ field, is, value } as never] });
    assert.deepEqual(by("modality", "=", "power"), [second]);
    assert.deepEqual(by("adopted", "=", "2026-03-01"), [first]);
    assert.deepEqual(by("adopted", ">", "2026-03-01"), [second, third].sort());
    assert.deepEqual(by("adopted", "<=", "2026-03-02T03:30:00Z"), [first]);
    assert.deepEqual(by("obligee", "=", group), [first]);
    assert.deepEqual(ids(w, { fields: [{ field: "withdrawn", is: "present" }] }), []);
    assert.deepEqual(ids(w, { fields: [{ field: "adopted", is: "between", from: "2026-03-01", to: "2026-03-04" }] }), [
      first,
    ]);
    assert.deepEqual(
      ids(w, { fields: [{ field: "act", is: "matching", match: { op: "term", text: "waive", prefix: false } }] }),
      [second, third].sort(),
    );
    const order = (field: string, descending: boolean) => ids(w, { order: { field, descending } });
    assert.deepEqual(order("adopted", false), [first, ...[second, third].sort()]);
    assert.deepEqual(order("adopted", true), [...[second, third].sort(), first]);
    // One with nothing to be ordered by comes last either way.
    assert.deepEqual([order("obligee", false)[0], order("obligee", true)[0]], [first, first]);
    const pages: string[] = [];
    for (let after: FindAsk["after"] = null, page = 0; page < 5; page++) {
      const read = found(w, { order: { field: "act", descending: true }, limit: 1, after });
      pages.push(...read.items.map((one) => one.record as string));
      after = read.next;
      if (after === null) break;
    }
    assert.deepEqual(pages, order("act", true));
    refusedWith(findIn(w.reader, w.ctx.ann, OWNER, ask({ after: "%" as never })), "position_malformed");
    refusedWith(findIn(w.reader, w.ctx.ann, OWNER, ask({ after: "DUT-2026-x" as never })), "position_malformed");
  },

  // canon:8ghvb1 — Undetermined is a first-class answer
  // canon:zxxqde — Undetermined is never a default and never zero, and it is counted apart
  "an obligation is found on the days it stood, undetermined on days still to come, and counted apart there": async (
    s,
  ) => {
    const w = await world(s);
    const clerk = await entity(w);
    const n = await norm(w);
    const standing = await declared(w, fields(clerk, n));
    const withdrawn = await declared(w, fields(clerk, n));
    at(w, "2026-03-12T16:00:00Z");
    await wrote(w, withdrawObligation, { obligation: withdrawn, reason: "the code was repealed" });
    at(w, "2026-03-20T16:00:00Z");
    const on = (from: string, to: string) => ({ on: { from, to } });
    assert.deepEqual(ids(w, on("2026-03-01", "2026-03-08")), []);
    assert.deepEqual(ids(w, on("2026-03-12", "2026-03-12")), [standing, withdrawn].sort());
    assert.deepEqual(ids(w, on("2026-03-13", "2026-03-20")), [standing]);
    const [later] = found(w, on("2026-04-01", "2026-04-30")).items;
    assert.deepEqual([later?.record, later?.undeterminedAt], [standing, true]);
    assert.deepEqual(count(w, on("2026-04-01", "2026-04-30")), { n: 0, undetermined: 1, bounded: false });
    assert.deepEqual(count(w, on("2026-03-12", "2026-04-30")), { n: 2, undetermined: 0, bounded: false });
    const [gone] = found(w, { fields: [{ field: "withdrawn", is: "=", value: "2026-03-12" }] }).items;
    assert.equal(gone?.record, withdrawn);
  },

  // canon:v2aghh — A dimension answers a search by a typed read under its own sight, and find keeps no copy of its rows
  // canon:f1g411 — Every due date carries its basis kind from the start
  "a search tells a day that a report recommends from the body's own, and one that an order states from one counted":
    async (s) => {
      const w = await world(s);
      const clerk = await entity(w);
      const n = await norm(w);
      const cites = page(captured(w));
      const source = { kind: "recommendation", cites, by: null };
      const due = (over: object) => ({ due: { date: day("2026-04-01"), cites, ...over } });
      const counted = await declared(w, fields(clerk, n));
      const law = await declared(w, fields(clerk, n, due({ basis: "rule", statedBy: "law", norm: null })));
      const report = await declared(
        w,
        fields(clerk, n, { source, ...due({ basis: "commitment", statedBy: "report" }) }),
      );
      const own = await declared(w, fields(clerk, n, due({ basis: "commitment" })));
      const by = (field: string, value: string) => ids(w, { fields: [{ field, is: "=", value }] });
      assert.deepEqual(by("basis", "rule"), [counted, law].sort());
      assert.deepEqual(by("basis", "commitment"), [report, own].sort());
      assert.deepEqual(
        [by("stated_by", "law"), by("stated_by", "report"), by("stated_by", "body")],
        [[law], [report], [own]],
      );
    },

  // canon:v2aghh — A dimension answers a search by a typed read under its own sight, and find keeps no copy of its rows
  "the obligations citing a passage or a part of it are answered, each with who first cited it, to who may see them":
    async (s) => {
      const w = await world(s);
      const clerk = await entity(w);
      const n = await norm(w);
      const doc = captured(w);
      const cite = (at: number) => ({ exceptions: [{ words: "in a storm", cites: page(doc, at) }] });
      const mine = await declared(w, fields(clerk, n));
      await wrote(w, reviseObligation, { obligation: mine, changes: cite(2), reason: "it is held" }, w.ctx.bo);
      await wrote(w, reviseObligation, { obligation: mine, changes: { obligee: clerk }, reason: "it is owed" });
      const dropped = await declared(w, fields(clerk, n, cite(2)));
      await wrote(w, reviseObligation, { obligation: dropped, changes: cite(3), reason: "the next page" });
      const at = (extents: readonly unknown[], limit = 10, ctx = w.ctx.ann) =>
        value(recordedAtIn(w.reader, ctx, OWNER, { document: doc as never, extents: extents as never, limit }));
      assert.deepEqual(at([page(doc, 2).extent]), {
        items: [{ record: mine, type: "obligation", extent: page(doc, 2).extent, recordedBy: "bo" }],
        bounded: false,
      });
      const whole = { kind: "document", ref: "the whole document" };
      assert.deepEqual(
        at([whole]).items.map((one) => one.record),
        [mine, dropped].sort(),
      );
      assert.deepEqual([at([whole], 1).items.length, at([whole], 1).bounded], [1, true]);
      const hidden = captured(w, true);
      await declared(
        w,
        fields(clerk, n, { due: { basis: "commitment", date: day("2026-04-01"), cites: page(hidden) } }),
      );
      const asked = { document: hidden as never, extents: [whole] as never, limit: 10 };
      assert.equal(value(recordedAtIn(w.reader, w.ctx.ann, OWNER, asked)).items.length, 1);
      // The passage by which an order states a day is one of them.
      const law = { basis: "rule", statedBy: "law", norm: null, date: day("2026-04-01"), cites: page(hidden, 1) };
      await declared(w, fields(clerk, n, { due: law }));
      assert.equal(value(recordedAtIn(w.reader, w.ctx.ann, OWNER, asked)).items.length, 2);
      assert.deepEqual(value(recordedAtIn(w.reader, w.ctx.bo, OWNER, asked)), { items: [], bounded: false });
    },

  // canon:13fwm1 — The tally is bounded and publishes its bound
  // canon:m3nb22 — A count is a disclosure
  "one look goes through 1,000 obligations the caller may see, says where it was cut, and is taken up from there":
    async (s) => {
      const w = await world(s);
      const clerk = await entity(w);
      const n = await norm(w);
      const all: string[] = [];
      for (let i = 0; i < 1000; i++) all.push(await declared(w, fields(clerk, n)));
      const hidden = { exceptions: [{ words: "said in confidence", cites: page(captured(w, true)) }] };
      all.push(await declared(w, fields(clerk, n, hidden)));
      // Bo may see 1,000, so nothing he may see was left; what he may not see is no reason to say otherwise.
      assert.deepEqual(count(w, {}, w.ctx.bo), { n: 1000, undetermined: 0, bounded: false });
      assert.deepEqual(count(w), { n: 1000, undetermined: 0, bounded: true });
      const last = [...all].sort().at(-1) as string;
      const latest = {
        fields: [{ field: "act", is: "matching", match: { op: "term", text: "harbour", prefix: false } }],
      };
      const first = found(w, latest as never);
      assert.deepEqual([first.items, first.scanned, first.next === null], [[], "bounded", false]);
      const rest = found(w, { after: first.next });
      assert.deepEqual([rest.items.map((one) => one.record), rest.next], [[last], null]);
      assert.equal(found(w, { order: { field: "adopted", descending: false } }).scanned, "bounded");
    },
});
