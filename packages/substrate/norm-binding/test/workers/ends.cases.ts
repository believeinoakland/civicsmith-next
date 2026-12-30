// By which section a law imposes a norm, a norm takes another in, and an act adopts one, and until when: that none is read
// as binding once that section was repealed, nor firmly, or as surely over, after a sign that it may have ended.
import assert from "node:assert/strict";
import type { Id } from "@civicsmith/kernel-grammar";
import type { CitedPassage, EntityId } from "@civicsmith/substrate-entities";
import { holdPortion, type Norm, roleKinds, type TemporalRole, writeRelation } from "@civicsmith/substrate-norms";
import { relateEvents } from "@civicsmith/substrate-time";
import { casesObject } from "@civicsmith/workers-test/cases";
import {
  adoptionsFor,
  bindingsChangedAfter,
  bindingTurnsOn,
  binds,
  bindsWithout,
  daysToAsk,
  recordAdoption,
  recordImposition,
  recordOutside,
  registerEditionsReader,
  withdrawBinding,
} from "../../contract.ts";
import {
  attestedEvent,
  captured,
  entity,
  event,
  expunged,
  givesWay,
  hiddenEvent,
  norm,
  on,
  PROJECT_A,
  page,
  stated,
  UNSTATED,
  value,
  type World,
  whole,
  world,
  wrote,
} from "./support.ts";

const reason = "It says so.";
type Ids = readonly string[];
type Effective = { readonly date: string } | { readonly event: string };

/** The day on which something was done in every case here, and the one before it. */
const [EVE, DAY, LATE] = ["2024-02-29", "2024-03-01", "2029-01-01"] as const;
const THEN = { date: DAY };
const [BINDS, NOTHING] = ["binds", "not_recorded"] as const;
const [FORCE, ADOPTION] = ["in_force_undetermined", "adoption_undetermined"] as const;

/** A norm made here, with the document that it is read in. */
type Made = { readonly norm: Norm; readonly doc: string };

/** A board, a pier that is part of it, and what makes norms, their sections, what is done to them, and adoptions. Two
 *  standards of one designation are editions of the same. */
async function harbour(s: Parameters<typeof world>[0]) {
  const w = await world(s, {
    before: (bindings) =>
      value(
        registerEditionsReader(bindings, {
          areEditions: (one, other) => {
            const [own, its] = [one, other].map(
              ({ detail }) => (detail as { designation?: string } | null)?.designation,
            );
            return own !== undefined && own === its;
          },
          takesWhole: () => true,
          isAmended: () => false,
        }),
      ),
  });
  const [board, pier] = [await entity(w), await entity(w, "body", "Pier office")];
  const valid = { from: "2000-01-01", to: "2030-12-31", precision: "day", zone: "America/Halifax" };
  w.parts.push({ from: pier, line: { line: "L1" as Id<string>, of: board, valid: { valid } as never, shownOn: null } });
  let count = 0;
  const made = async (kind: string, start: string, end: string | null, over: object = {}): Promise<Made> => {
    count += 1;
    const doc = captured(w);
    const period = { start: on(start, page(doc, 0)), end: end === null ? UNSTATED : on(end, page(doc, 0)) };
    return { norm: await norm(w, { kind, citation: `Harbour paper ${count}`, period, ...over }, doc), doc };
  };
  const code = async (designation: string) =>
    (await made("standard", "2010-01-01", "2030-12-31", { detail: { designation } })).norm;
  const acting = await made("ordinance", "2000-01-01", "2030-12-31");
  const done = async (
    role: TemporalRole,
    to: Norm,
    at: string | null = null,
    effective: Effective = THEN,
    by = acting,
  ) =>
    value(
      await writeRelation(w.layers.law, w.ctx.ann, {
        kind: roleKinds(w.norms)[role] ?? assert.fail("the laws have the role"),
        from: { norm: by.norm.id, path: null },
        to: { norm: to.id, path: at as never },
        cites: whole(by.doc),
        ...{ effective: effective as never, detail: null, reason, proposal: null },
      }),
    );
  const takesIn = async (by: Norm, to: Norm, cites: CitedPassage, path: string | null) =>
    value(
      await writeRelation(w.layers.standards, w.ctx.ann, {
        kind: roleKinds(w.norms).incorporates ?? assert.fail("the standards have the role"),
        from: { norm: by.id, path: path as never },
        to: { norm: to.id, path: null },
        ...{ cites, effective: null, detail: { edition: "2018" }, reason, proposal: null },
      }),
    ).id;
  const holds = async (its: Made, sections: readonly (readonly [string, number | null])[]) => {
    for (const [path, at] of sections) {
      const passage = at === null ? whole(its.doc) : page(its.doc, at);
      await wrote(w, holdPortion, { norm: its.norm.id, path, passage, requires: [] });
    }
  };
  const adopted = (
    its: Norm,
    act: object,
    cites: CitedPassage,
    body: string | null = null,
    from: Effective = { date: "2020-01-01" },
  ) => wrote(w, recordAdoption, { takes: { whole: true }, norm: its.id, body, act, cites, from, detail: null, reason });
  /** The board adopts by an act of its own, in force from 2019 to the day given. */
  const byAct = async (its: Norm, end: string | null = null, over: object = {}) => {
    const act = await made("ordinance", "2019-01-01", end, { issuer: { entity: board }, ...over });
    return { act, adoption: await adopted(its, { norm: act.norm.id }, whole(act.doc)) };
  };
  /** A body adopts by a vote, from the day given. */
  const byVote = async (its: Norm, from: Effective = { date: "2020-01-01" }, body: string = board) => {
    const doc = captured(w);
    const vote = await attestedEvent(w, doc, "2019-12-01", "vote", [body]);
    return { doc, vote, adoption: await adopted(its, { event: vote.id }, whole(doc), body, from) };
  };
  const reversed = async (vote: { readonly id: string }, by: { readonly id: string }, kind = "reverses") =>
    wrote(w, relateEvents, {
      ...{ from: by.id, to: vote.id, kind },
      attestation: { testimony: { basis: "The minutes say so.", date: null } },
    });
  return { w, board, pier, made, code, done, takesIn, holds, adopted, byAct, byVote, reversed };
}

const read = (w: World, { id }: Norm, body: EntityId, date: string, without: Ids = [], ctx = w.ctx.ann) =>
  value(bindsWithout(w.bindings, ctx, { path: null, norm: id, body, date }, new Set(without)));
/** The answer in a word: the reason where it is undetermined. */
const told = (...of: Parameters<typeof read>) => {
  const answer = read(...of);
  return answer.answer === "undetermined" ? answer.why : answer.answer;
};
const over = (w: World, its: Norm, body: EntityId, dates: Ids = [EVE, DAY, LATE]) =>
  dates.map((date) => told(w, its, body, date));

/** What it turns on whether the norm binds the body, of the norm itself. */
const turnsOf = (w: World, { id }: Norm, body: EntityId) => {
  const all = value(bindingTurnsOn(w.bindings, w.ctx.ann, id, (one) => one === body, []));
  return { all, own: all[0] ?? assert.fail("the norm itself is told first") };
};
/** That no answer of a stretch around the day is missed by the days on which one is asked. */
function isAsked(w: World, its: Norm, body: EntityId, of: string) {
  const span = { first: "2024-02-20", last: "2024-04-05" };
  const every: string[] = [];
  for (let at = Date.parse(span.first); at <= Date.parse(span.last); at += 86_400_000)
    every.push(new Date(at).toISOString().slice(0, 10));
  const answers = (days: Ids) => [...new Set(days.map((day) => told(w, its, body, day)))].sort();
  assert.deepEqual(answers(daysToAsk(span, turnsOf(w, its, body).all)), answers(every), of);
}

export const Cases = casesObject({
  // canon:m1nrdd — An imposition binds from the imposing law's own in-force date
  // canon:ajxk3v — The binding answer is undetermined where a date or an adoption needed to decide is undetermined
  "a law imposes by the section named until that was repealed; where it was amended, or the passage alone tells which section it is, that can't be told after a change until the whole law ends":
    async (s) => {
      const { w, board, made, code, done, holds } = await harbour(s);
      const imposing = async (sections: Parameters<typeof holds>[1], at: number | null, path: string | null = null) => {
        const law = await made("statute", "2000-01-01", "2030-12-31");
        await holds(law, sections);
        const its = await code(`imposed by ${law.norm.citation}`);
        const cites = at === null ? whole(law.doc) : page(law.doc, at);
        await wrote(w, recordImposition, {
          takes: { whole: true },
          norm: its.id,
          body: board,
          by: { norm: law.norm.id, path },
          cites,
          reason,
        });
        return { law: law.norm, its };
      };
      const [five, nested] = [
        [["5", 4]],
        [
          ["5", null],
          ["5(a)", 4],
          ["5(b)", 5],
        ],
      ] as const;
      const alike = [
        ["5", 4],
        ["5(a)", 4],
      ] as const;
      const twice = [
        ["5", 4],
        ["6", 4],
      ] as const;
      const apart = [
        ["5", 4],
        ["6", 5],
      ] as const;
      for (const [of, sections, at, path, acts, after] of [
        ["the one section entered with the page", five, 4, null, [["repeals", "5"]], FORCE],
        ["the whole law, by a page cited", five, 4, null, [["repeals", null]], NOTHING],
        ["its section, named", five, 4, "5", [["repeals", "5"]], NOTHING],
        ["its section, amended", five, 4, null, [["amends", "5"]], FORCE],
        ["another section", apart, 4, null, [["repeals", "6"]], BINDS],
        ["a page that no section holds", five, 5, null, [["repeals", "5"]], FORCE],
        ["the same, of which nothing changed", five, 5, null, [], BINDS],
        ["a passage over two sections", apart, null, null, [["repeals", "6"]], FORCE],
        ["beside the item cited", nested, 4, null, [["repeals", "5(b)"]], BINDS],
        ["the item cited", nested, 4, null, [["repeals", "5(a)"]], FORCE],
        ["the item named", nested, 4, "5(a)", [["repeals", "5(a)"]], NOTHING],
        ["what holds the item cited", nested, 4, null, [["repeals", "5"]], FORCE],
        ["what holds the item named", nested, 4, "5(a)", [["repeals", "5"]], NOTHING],
        ["the item, entered with the passage of what holds it", alike, 4, null, [["repeals", "5(a)"]], FORCE],
        ["what holds it, entered with its passage", alike, 4, null, [["repeals", "5"]], FORCE],
        ["two entered with one passage, of which nothing changed", alike, 4, null, [], BINDS],
        ["one of two that hold the page", twice, 4, null, [["repeals", "6"]], FORCE],
        [
          "both that hold the page",
          twice,
          4,
          null,
          [
            ["repeals", "5"],
            ["repeals", "6"],
          ],
          FORCE,
        ],
      ] as const) {
        const { law, its } = await imposing(sections, at, path);
        for (const [role, to] of acts) await done(role, law, to);
        assert.deepEqual(over(w, its, board), [BINDS, after, after], of);
        isAsked(w, its, board, of);
      }

      // Of an office outside the norm, that a law binds it no more shows it not to be bound, and a doubt doesn't.
      const outside = async (role: TemporalRole) => {
        const { law, its } = await imposing(five, 4, "5");
        const from = { from: null, to: null, reason };
        const doc = captured(w);
        await wrote(w, recordOutside, { of: { norm: its.id }, body: board, cites: whole(doc), ...from });
        await done(role, law, "5");
        return over(w, its, board, [EVE, DAY]);
      };
      assert.deepEqual(await outside("repeals"), [BINDS, "benchmark"]);
      assert.deepEqual(await outside("amends"), [BINDS, FORCE]);

      const [{ its: held }, { its: unheld }] = [await imposing(nested, 4), await imposing(five, 5)];
      const paths = (its: Norm) => turnsOf(w, its, board).own.provisions.map(({ path }) => path);
      assert.deepEqual([paths(held), paths(unheld)], [["5(a)"], [null]]);
    },

  // canon:m2h4y2 — A norm binds a body on a date when the body, or the body it is part of, issued or adopted it, the body relied on it, a binding norm incorporates it, or a held law imposes it
  // canon:np67qm — The binding answer is binds, benchmark or undetermined, each naming what it rests on
  "a norm takes another in by the section named until that was repealed, one amended, or not named, leaves it open, and another norm that does so still is what the answer ends with":
    async (s) => {
      const { w, board, made, code, done, takesIn, holds } = await harbour(s);
      const taking = async (its: Norm, by: string | null = "1") => {
        const bylaw = await made("ordinance", "2019-01-01", "2030-12-31", { issuer: { entity: board } });
        await holds(bylaw, [
          ["1", 0],
          ["2", 1],
        ]);
        return { bylaw: bylaw.norm, relation: await takesIn(bylaw.norm, its, page(bylaw.doc, 0), by) };
      };
      for (const [by, role, path, after] of [
        ["1", "repeals", "1", NOTHING],
        ["1", "amends", "1", ADOPTION],
        ["1", "repeals", "2", BINDS],
        [null, "repeals", "1", ADOPTION],
        [null, "repeals", "2", BINDS],
      ] as const) {
        const of = `${by === null ? "by a page" : "by 1"}, ${role} ${path}`;
        const its = await code(of);
        const { bylaw } = await taking(its, by);
        await done(role, bylaw, path);
        assert.deepEqual(over(w, its, board), [BINDS, after, after], of);
        isAsked(w, its, board, of);
        assert.equal(told(w, bylaw, board, DAY), BINDS, "the bylaw itself binds on");
      }

      const its = await code("taken in twice");
      const [gone, stands] = [await taking(its), await taking(its)];
      await done("repeals", gone.bylaw, "1");
      const by = ({ relation, bylaw }: typeof gone) => ({
        incorporatedBy: { relation, norm: bylaw.id, restsOn: [{ issued: true }] },
      });
      assert.deepEqual(read(w, its, board, EVE).restsOn, [by(gone)]);
      assert.deepEqual(read(w, its, board, DAY), { answer: "binds", restsOn: [by(gone), by(stands)], removed: [] });
      assert.deepEqual(turnsOf(w, its, board).own.provisions, [
        { norm: gone.bylaw.id, path: "1" },
        { norm: stands.bylaw.id, path: "1" },
      ]);
    },

  // canon:m2h4y2 — A norm binds a body on a date when the body, or the body it is part of, issued or adopted it, the body relied on it, a binding norm incorporates it, or a held law imposes it
  // canon:ajxk3v — The binding answer is undetermined where a date or an adoption needed to decide is undetermined
  "an adoption ends with its act, for the body and for its parts; from each sign that it may have ended it can't be told; and that nothing states an end is none":
    async (s) => {
      const { w, board, pier, made, code, done, adopted, byAct, byVote, reversed } = await harbour(s);
      const month = await event(w, { value: "2024-03", precision: "edtf", zone: "America/Halifax" } as never);
      const isOf = { issuer: { entity: board } };
      const cases: readonly (readonly [string, Ids, (its: Norm) => Promise<unknown>])[] = [
        ["nothing states an end", [BINDS, BINDS, BINDS], (its) => byAct(its)],
        [
          "its act was repealed",
          [BINDS, NOTHING, NOTHING],
          async (its) => done("repeals", (await byAct(its)).act.norm),
        ],
        ["its act stated a last day", [BINDS, NOTHING, NOTHING], (its) => byAct(its, EVE)],
        [
          "its act was amended",
          [BINDS, ADOPTION, ADOPTION],
          async (its) => done("amends", (await byAct(its)).act.norm),
        ],
        [
          "its act was moved",
          [BINDS, ADOPTION, ADOPTION],
          async (its) => done("recodifies", (await byAct(its)).act.norm),
        ],
        [
          "its act was repealed in a month",
          [BINDS, ADOPTION, NOTHING],
          async (its) => done("repeals", (await byAct(its)).act.norm, null, { event: month.id }),
        ],
        [
          "a later version of its act",
          [BINDS, ADOPTION, ADOPTION],
          async (its) => {
            await byAct(its, EVE, { citation: "P.E.B.L. § 40" });
            await made("ordinance", DAY, null, { citation: "P.E.B.L. § 40", ...isOf });
          },
        ],
        [
          "a correction that states an end",
          [BINDS, ADOPTION, ADOPTION],
          async (its) => {
            const { act } = await byAct(its);
            await made("ordinance", "2019-01-01", EVE, { supersedes: act.norm.id, ...isOf });
          },
        ],
        ["a vote stands", [BINDS, BINDS, BINDS], (its) => byVote(its)],
        [
          "a vote, and another edition adopted",
          [BINDS, ADOPTION, ADOPTION],
          async (its) => {
            await byVote(its);
            await byVote(await code((its.detail as { designation: string }).designation), THEN);
          },
        ],
        [
          "a vote that a later one reversed",
          [BINDS, ADOPTION, ADOPTION],
          async (its) => reversed((await byVote(its)).vote, await event(w, DAY, "vote")),
        ],
        [
          "a vote that a later one amended",
          [BINDS, ADOPTION, ADOPTION],
          async (its) => reversed((await byVote(its)).vote, await event(w, DAY, "vote"), "amends"),
        ],
        [
          "a later vote reversed the one that enacted its act",
          [BINDS, ADOPTION, ADOPTION],
          async (its) => {
            const vote = await event(w, "2019-01-01", "vote");
            await byAct(its, null, { basis: { enactment: { event: vote.id } } });
            await reversed(vote, await event(w, DAY, "vote"));
          },
        ],
        [
          "a later vote reversed the one at which it starts",
          [BINDS, ADOPTION, ADOPTION],
          async (its) => {
            const act = await made("ordinance", "2019-01-01", null, isOf);
            const vote = await event(w, "2020-01-01", "vote");
            await adopted(its, { norm: act.norm.id }, whole(act.doc), null, { event: vote.id });
            await reversed(vote, await event(w, DAY, "vote"));
          },
        ],
        [
          "a vote that only followed from it",
          [BINDS, BINDS, BINDS],
          async (its) => reversed((await byVote(its)).vote, await event(w, DAY, "vote"), "answers"),
        ],
      ];
      for (const [of, answers, happens] of cases) {
        const its = await code(of);
        await happens(its);
        for (const body of [board, pier]) assert.deepEqual(over(w, its, body), answers, of);
        isAsked(w, its, board, of);
      }
    },

  // canon:cjj2j1 — Relations between events are a closed, cited list, with no generic "related"
  // canon:0sqc31 — Nothing is owed for a meeting that did not happen
  "a vote that takes the adoption back leaves it open from any day while it has none, does nothing once canceled, and is told with what the answer turns on":
    async (s) => {
      const { w, board, code, byVote, reversed } = await harbour(s);
      const its = await code("MHS 100");
      const { vote, adoption } = await byVote(its);
      const later = await event(w, DAY, "vote");
      const { id: relation } = await reversed(vote, later);
      const { own } = turnsOf(w, its, board);
      assert.deepEqual(own.reversals, [{ relation, event: later.id, documents: [], next: null }]);
      assert.deepEqual([...own.events].sort(), [vote.id, later.id].sort());
      for (const day of [EVE, DAY]) assert.ok(own.days.includes(day), day);
      assert.equal(told(w, its, board, DAY, [relation]), BINDS, "what says so counts for nothing");
      assert.deepEqual(
        [EVE, DAY].map((date) => told(w, its, board, date, [later.id])),
        [ADOPTION, ADOPTION],
        "it is told by a letter that counts, and only its day by one that doesn't",
      );
      const ask = { norm: its.id, body: board };
      const ended = (date: string) =>
        value(adoptionsFor(w.bindings, w.ctx.ann, { ...ask, date })).map((one) => [one.adoption.id, one.ended]);
      assert.deepEqual([ended(EVE), ended(DAY)], [[[adoption.id, "no"]], [[adoption.id, "not_known"]]]);
      await stated(w, later.id, "postponed");
      assert.deepEqual(over(w, its, board), [ADOPTION, ADOPTION, ADOPTION]);
      await stated(w, later.id, "canceled");
      assert.deepEqual(over(w, its, board), [BINDS, BINDS, BINDS]);
    },

  // canon:qseccr — Which edition was in force for a body on a date is answered from its adoptions, with the lag
  // canon:ajxk3v — The binding answer is undetermined where a date or an adoption needed to decide is undetermined
  "another edition is a sign only where the same body adopted it, later, and counts: named among what the answer turns on, and in the feed as recorded and withdrawn":
    async (s) => {
      const { w, board, pier, made, code, adopted, byAct, byVote } = await harbour(s);
      const edition = () => code("MHS 200");
      const [first, second] = [await edition(), await edition()];
      const own = await byVote(first);
      const { next } = bindingsChangedAfter(w.bindings, null, 500);
      const { act, adoption } = await byAct(second, "2023-12-31");
      assert.equal(told(w, first, board, DAY), BINDS, "one that started on the same day");
      await wrote(w, withdrawBinding, { fact: adoption.id, reason });

      const later = await byVote(second, THEN);
      assert.deepEqual([told(w, first, board, DAY), told(w, second, board, DAY)], [ADOPTION, BINDS]);
      for (const left of [later.adoption.id, second.id])
        assert.equal(told(w, first, board, DAY, [left]), BINDS, "it counts for nothing");
      assert.deepEqual(
        [EVE, DAY].map((date) => told(w, first, board, date, [later.vote.id])),
        [BINDS, ADOPTION],
        "its letter tells that it was adopted, and from when",
      );
      const { own: turns } = turnsOf(w, first, board);
      assert.deepEqual(
        turns.facts.map(({ fact }) => fact),
        [own.adoption.id, later.adoption.id],
      );
      assert.ok(turns.events.includes(later.vote.id) && turns.days.includes(DAY));
      await wrote(w, withdrawBinding, { fact: later.adoption.id, reason });
      assert.equal(told(w, first, board, DAY), BINDS);
      const { changes } = bindingsChangedAfter(w.bindings, next, 500);
      assert.deepEqual(
        changes.map(({ fact, norms, did }) => [fact, norms, did]),
        [
          [adoption.id, [second.id, act.norm.id, first.id], "recorded"],
          [adoption.id, [second.id, act.norm.id, first.id], "withdrawn"],
          [later.adoption.id, [second.id, first.id], "recorded"],
          [later.adoption.id, [second.id, first.id], "withdrawn"],
        ],
      );

      // The letter of an adoption by an act tells of it too, where that act counts for nothing.
      const [earlier, revised] = [await code("MHS 210"), await code("MHS 210")];
      await byVote(earlier);
      const by = await made("ordinance", "2019-01-01", null, { issuer: { entity: board } });
      await adopted(revised, { norm: by.norm.id }, whole(by.doc), null, THEN);
      assert.deepEqual(
        [EVE, DAY].map((date) => told(w, earlier, board, date, [by.norm.id])),
        [BINDS, ADOPTION],
      );

      // One that a body above adopted is none.
      await byVote(first, THEN, pier);
      await byVote(second, { date: "2024-06-01" });
      assert.equal(told(w, first, pier, "2024-07-01"), BINDS);
      // At one event, each holds.
      const [here, there] = [await code("MHS 300"), await code("MHS 300")];
      const start = await event(w, DAY, "vote");
      for (const one of [here, there]) await byVote(one, { event: start.id });
      assert.deepEqual([told(w, here, board, DAY), told(w, there, board, DAY)], [BINDS, BINDS]);
    },

  // canon:tnxf4b — The removal of cited material is never silent
  "once the letter by which another edition was adopted gave way, the one before binds again, and the answer says that something went":
    async (s) => {
      const { w, board, pier, code, byVote } = await harbour(s);
      const [first, second] = [await code("MHS 250"), await code("MHS 250")];
      await byVote(first);
      const { doc } = await byVote(second, THEN);
      const answers = () =>
        [board, pier].map((body) => {
          const { answer, removed } = read(w, first, body, DAY);
          return [answer, removed.map(({ document }) => document)];
        });
      assert.deepEqual(answers(), Array(2).fill(["undetermined", []]));
      const by = captured(w);
      await expunged(w, by, { ground: "confidential" });
      await givesWay(w, doc as Id<string>, by);
      assert.deepEqual(answers(), Array(2).fill([BINDS, [doc]]));
    },

  // canon:gak90s — The adopting act is a held norm or a dated event the record holds, and the adoption starts at a date or an event
  "an adopting act is among the laws and by its section among the provisions; one that counts for nothing leaves the adoption open, for the body and its parts; and one that ended is left out of those that hold":
    async (s) => {
      const { w, board, pier, code, done, holds, byAct } = await harbour(s);
      const its = await code("MHS 400");
      const { act, adoption } = await byAct(its);
      const { own } = turnsOf(w, its, board);
      assert.deepEqual([own.laws, own.provisions], [[act.norm.id], [{ norm: act.norm.id, path: null }]]);
      for (const body of [board, pier]) assert.equal(told(w, its, body, DAY, [act.norm.id]), ADOPTION);
      await holds(act, [["3", 2]]);
      await done("repeals", act.norm, "3");
      assert.equal(told(w, its, board, DAY), ADOPTION, "the act as a whole adopts it, and a part of it went");
      await done("repeals", act.norm, null, { date: "2024-06-01" });
      const held = (date: string) =>
        value(adoptionsFor(w.bindings, w.ctx.ann, { norm: its.id, body: pier, date })).map((one) => [
          ...[one.adoption.id, one.ended, one.through?.body],
        ]);
      assert.deepEqual(held(EVE), [[adoption.id, "no", board]]);
      assert.deepEqual(held(DAY), [[adoption.id, "not_known", board]]);
      assert.deepEqual(held("2024-06-01"), []);
    },

  // canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
  // canon:p80hn5 — A fact from a public document follows that document's visibility
  "whoever may not see the repeal, the later edition's adoption or the vote that took it back reads what they read before, whole":
    async (s) => {
      const { w, board, made, code, done, byAct, byVote, reversed } = await harbour(s);
      const [repealed, replaced, taken] = [await code("MHS 1"), await code("MHS 2"), await code("MHS 3")];
      const { act } = await byAct(repealed);
      await byVote(replaced);
      const { vote } = await byVote(taken);
      const all = [repealed, replaced, taken];
      const answers = (ctx = w.ctx.bo) => all.map((one) => read(w, one, board, LATE, [], ctx));
      const before = answers();
      assert.deepEqual(
        before.map(({ answer }) => answer),
        [BINDS, BINDS, BINDS],
      );
      const hidden = captured(w, { restrictedTo: [PROJECT_A] });
      const order = await norm(w, { kind: "policy", citation: "HSO 4/21", restrictedTo: [PROJECT_A] }, hidden);
      await done("repeals", act.norm, null, THEN, { norm: order, doc: hidden });
      const other = await made("standard", "2010-01-01", "2030-12-31", { detail: { designation: "MHS 2" } });
      await byVote(other.norm, { event: (await hiddenEvent(w, DAY)).id });
      await reversed(vote, await hiddenEvent(w, DAY));
      assert.deepEqual(answers(), before);
      const seen = answers(w.ctx.ann).map((one) => (one.answer === "undetermined" ? one.why : one.answer));
      assert.deepEqual(seen, [NOTHING, ADOPTION, ADOPTION]);
      const at = { path: null, norm: replaced.id, body: board, date: LATE };
      assert.equal(value(binds(w.bindings, w.ctx.bo, at)).answer, BINDS);
    },
});
