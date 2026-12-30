// How much of a norm was adopted, imposed or taken in: that only that much binds, what isn't known to have been taken in
// is undetermined, and no record is read as the whole that doesn't say so.
import assert from "node:assert/strict";
import type { PortionPath } from "@civicsmith/found-passages";
import type { Id } from "@civicsmith/kernel-grammar";
import type { EntityId } from "@civicsmith/substrate-entities";
import { type Norm, roleKinds, writeRelation } from "@civicsmith/substrate-norms";
import { casesObject } from "@civicsmith/workers-test/cases";
import {
  acceptNormsProposal,
  binds,
  type PartTaken,
  proposeToNorms,
  recordAdoption,
  recordImposition,
  recordReliance,
  registerEditionsReader,
  whomItBinds,
} from "../../contract.ts";
import {
  act,
  attestedEvent,
  captured,
  entity,
  expunged,
  fireOnce,
  givesWay,
  norm,
  on,
  page,
  portion,
  refusedWith,
  value,
  type World,
  whole,
  world,
  wrote,
} from "./support.ts";

const reason = "It says so.";
const WHOLE: PartTaken = { whole: true };
const UNTOLD: PartTaken = { whole: false, path: null };
const part = (path: string): PartTaken => ({ whole: false, path: path as PortionPath });
const [BINDS, NOTHING, OPEN] = ["binds", "not_recorded", "portion_undetermined"] as const;
const DATE = "2024-06-03";

/** A board, a pier that is part of it, and what makes norms in force on the day and says how much of one is taken in. The
 *  test layer of standards reads that from a relation's detail, and local amendments from an adoption's. */
async function harbour(s: Parameters<typeof world>[0], untold = false) {
  const w = await world(s, {
    ...(untold && { untold }),
    before: (bindings) => {
      if (untold) return;
      const reader = {
        areEditions: () => false,
        takesWhole: ({ detail }: { readonly detail: unknown }) => (detail as { whole?: boolean }).whole === true,
        isAmended: (detail: unknown) => (detail as { localAmendments?: unknown } | null)?.localAmendments !== undefined,
      };
      value(registerEditionsReader(bindings, reader));
    },
  });
  const [board, pier] = [await entity(w), await entity(w, "body", "Pier office")];
  const valid = { from: "2000-01-01", to: "2030-12-31", precision: "day", zone: "America/Halifax" };
  w.parts.push({ from: pier, line: { line: "L1" as Id<string>, of: board, valid: { valid } as never, shownOn: null } });
  let count = 0;
  /** A norm with the portions named, and the document that it is read in. */
  const made = async (kind: string, paths: readonly string[] = [], over: object = {}) => {
    count += 1;
    const doc = captured(w);
    const period = { start: on("2010-01-01", page(doc, 0)), end: on("2030-12-31", page(doc, 0)) };
    const its = await norm(w, { kind, citation: `Harbour paper ${count}`, period, ...over }, doc);
    for (const path of paths) await portion(w, its, path);
    return { norm: its, doc };
  };
  const taken = async (by: Awaited<ReturnType<typeof made>>, to: Norm, takes: PartTaken, from: string | null = null) =>
    value(
      await writeRelation(w.layers.standards, w.ctx.ann, {
        kind: roleKinds(w.norms).incorporates ?? assert.fail("the standards have the role"),
        from: { norm: by.norm.id, path: from as PortionPath | null },
        to: { norm: to.id, path: takes.whole ? null : takes.path },
        ...{ cites: whole(by.doc), effective: null, detail: { whole: takes.whole }, reason, proposal: null },
      }),
    ).id;
  /** The board votes to adopt so much of a norm. */
  const adopted = async (its: Norm, takes: PartTaken, detail: object | null = null, doc = captured(w)) => {
    const vote = await attestedEvent(w, doc, "2019-12-01", "vote", [board]);
    const from = { date: "2020-01-01" };
    const adopting = { norm: its.id, body: board, act: { event: vote.id }, cites: whole(doc), from, takes };
    return wrote(w, recordAdoption, { ...adopting, detail: detail as never, reason });
  };
  const imposed = async (its: Norm, takes: PartTaken, over: object = {}) => {
    const law = await made("statute", [], over);
    const by = { norm: law.norm.id, path: null };
    return wrote(w, recordImposition, { norm: its.id, body: board, by, takes, cites: whole(law.doc), reason });
  };
  const bylaw = await made("ordinance", [], { issuer: { entity: board } });
  return { w, board, pier, made, taken, adopted, imposed, bylaw };
}

const read = (w: World, { id }: Norm, path: string | null, body: EntityId) =>
  value(binds(w.bindings, w.ctx.ann, { norm: id, path: path as PortionPath | null, body, date: DATE }));
/** The answer in a word, the reason where it is undetermined, for each portion asked about. */
const told = (w: World, its: Norm, body: EntityId, paths: readonly (string | null)[]) =>
  paths.map((path) => {
    const answer = read(w, its, path, body);
    return answer.answer === "undetermined" ? answer.why : answer.answer;
  });

const HELD = ["3", "3(a)", "(a)"];
const ASKED = ["3", "3(a)", "3.2", "5", "(a)(1)", null];

export const Cases = casesObject({
  // canon:m2h4y2 — A norm binds a body on a date when the body, or the body it is part of, issued or adopted it, the body relied on it, a binding norm incorporates it, or a held law imposes it
  // canon:ajxk3v — The binding answer is undetermined where a date or an adoption needed to decide is undetermined
  "so much of a standard binds as a law took in or imposed, or a body adopted for itself and its parts; and what isn't told is open":
    async (s) => {
      const { w, board, pier, made, taken, adopted, imposed, bylaw } = await harbour(s);
      const ways: Record<string, readonly [(its: Norm, takes: PartTaken) => Promise<unknown>, readonly EntityId[]]> = {
        "taken in": [(its, takes) => taken(bylaw, its, takes), [board, pier]],
        imposed: [(its, takes) => imposed(its, takes), [board]],
        adopted: [(its, takes) => adopted(its, takes), [board, pier]],
      };
      const table = [
        [WHOLE, [BINDS, BINDS, BINDS, BINDS, BINDS, BINDS]],
        [part("3"), [BINDS, BINDS, OPEN, NOTHING, OPEN, OPEN]],
        [part("3(a)"), [OPEN, BINDS, OPEN, NOTHING, OPEN, OPEN]],
        [part("(a)"), [OPEN, OPEN, OPEN, OPEN, OPEN, OPEN]],
        [UNTOLD, [OPEN, OPEN, OPEN, OPEN, OPEN, OPEN]],
      ] as const;
      for (const [way, [record, bodies]] of Object.entries(ways))
        for (const [takes, expected] of table) {
          const its = (await made("standard", HELD)).norm;
          await record(its, takes);
          for (const body of bodies)
            assert.deepEqual(told(w, its, body, ASKED), expected, `${way} ${JSON.stringify(takes)}`);
        }
    },

  // canon:np67qm — The binding answer is binds, benchmark or undetermined, each naming what it rests on
  "several records each say their own part, the whole by one of them is firm, and what says nothing of the portion isn't named":
    async (s) => {
      const { w, board, made, adopted, imposed } = await harbour(s);
      const both = (await made("standard", ["3", "5"])).norm;
      await adopted(both, part("3"));
      const second = await adopted(both, part("5"));
      assert.deepEqual(told(w, both, board, ["3", "5", "6", null]), [BINDS, BINDS, NOTHING, OPEN]);
      assert.deepEqual(read(w, both, "5", board).restsOn, [{ adoption: second.id }]);
      assert.deepEqual(read(w, both, "6", board).restsOn, [{ kindDefault: "undetermined" }]);
      const whom = value(await act(w, whomItBinds, { norm: both.id }));
      assert.deepEqual(
        whom.adoptions.map(({ takes }) => takes),
        [part("3"), part("5")],
      );
      const imposition = await imposed(both, WHOLE);
      assert.deepEqual(told(w, both, board, ["6", null]), [BINDS, BINDS]);
      assert.deepEqual(read(w, both, "6", board).restsOn, [{ imposition: imposition.id }]);
    },

  // canon:m2h4y2 — A norm binds a body on a date when the body, or the body it is part of, issued or adopted it, the body relied on it, a binding norm incorporates it, or a held law imposes it
  "a body that adopted one chapter of another's code is bound by what that chapter takes in, and not by what another does":
    async (s) => {
      const { w, board, made, taken, adopted } = await harbour(s);
      const code = await made("ordinance", ["8", "9"], { issuer: { entity: await entity(w, "body", "The county") } });
      const vote = await adopted(code.norm, part("8"));
      const [of8, of9, twice] = [
        (await made("standard")).norm,
        (await made("standard")).norm,
        (await made("standard")).norm,
      ];
      await taken(code, of8, WHOLE, "8");
      const other = await taken(code, of9, WHOLE, "9");
      const [first, second] = [await taken(code, twice, WHOLE, "9"), await taken(code, twice, WHOLE, "8")];
      assert.deepEqual(told(w, code.norm, board, ["8", "9", null]), [BINDS, NOTHING, OPEN]);
      assert.deepEqual(
        [of8, of9, twice].map((its) => told(w, its, board, [null])),
        [[BINDS], [NOTHING], [BINDS]],
      );
      const by = (relation: string, restsOn: readonly object[]) => ({
        incorporatedBy: { relation, norm: code.norm.id, restsOn },
      });
      assert.deepEqual(read(w, of9, null, board).restsOn, [by(other, []), { kindDefault: "undetermined" }]);
      // By each of its chapters the code rests on something else, and what makes it bind is named.
      assert.deepEqual(read(w, twice, null, board).restsOn, [by(first, []), by(second, [{ adoption: vote.id }])]);

      // That the passage cited is one of chapter 8 doesn't show that chapter 8 takes it in.
      const short = await made("ordinance", ["8"], { issuer: { entity: await entity(w, "body", "The town") } });
      await adopted(short.norm, part("8"));
      const untold = (await made("standard")).norm;
      await taken(short, untold, WHOLE);
      assert.deepEqual(told(w, untold, board, [null]), ["adoption_undetermined"]);
    },

  // canon:m1nrdd — An imposition binds from the imposing law's own in-force date
  "a law that had ended imposes nothing, also of what it can't be told to have imposed": async (s) => {
    const { w, board, made, imposed } = await harbour(s);
    const its = (await made("standard", HELD)).norm;
    const doc = captured(w);
    const period = { start: on("2010-01-01", page(doc, 0)), end: on("2020-12-31", page(doc, 0)) };
    await imposed(its, part("3"), { period });
    assert.deepEqual(told(w, its, board, ["3", "3.2", null]), [NOTHING, NOTHING, NOTHING]);
  },

  // canon:xy4gby — Local amendments are portions of the adopting act that amend the adopted edition
  "by an adoption that changes some clauses it can't be told of any whether it binds as it stands, and by another it can":
    async (s) => {
      const { w, board, pier, made, adopted, imposed } = await harbour(s);
      const its = (await made("standard", ["3"])).norm;
      await adopted(its, WHOLE, { localAmendments: ["§ 2"] });
      for (const body of [board, pier]) assert.deepEqual(told(w, its, body, ["3", null]), [OPEN, OPEN]);
      await imposed(its, part("3"));
      assert.deepEqual(told(w, its, board, ["3", "5"]), [BINDS, OPEN]);
    },

  "while nothing says how much a relation takes in, none is known to take in the whole": async (s) => {
    const { w, board, made, taken, bylaw } = await harbour(s, true);
    const [all, some] = [(await made("standard", ["3"])).norm, (await made("standard", ["3"])).norm];
    await taken(bylaw, all, WHOLE);
    await taken(bylaw, some, part("3"));
    assert.deepEqual([told(w, all, board, ["3", null]), told(w, some, board, ["3"])], [[OPEN, OPEN], [BINDS]]);
  },

  "how much is adopted or imposed is asked, a part must be one that the norm holds, and who takes up a proposal says it":
    async (s) => {
      const { w, board, made } = await harbour(s);
      const its = (await made("standard", ["3"])).norm;
      const law = await made("statute");
      const by = { norm: law.norm.id, path: null };
      const imposing = { norm: its.id, body: board, by, cites: whole(law.doc), reason };
      const vote = await attestedEvent(w, law.doc, "2019-12-01", "vote", [board]);
      const adopting = {
        ...{ norm: its.id, body: board, act: { event: vote.id }, cites: whole(law.doc) },
        ...{ from: { date: "2020-01-01" }, detail: null, reason },
      };
      for (const [takes, code] of [
        [undefined, "arguments_malformed"],
        [{ whole: false }, "arguments_malformed"],
        [part("4"), "portion_unknown"],
      ] as const) {
        refusedWith(await act(w, recordImposition, { ...imposing, takes }), code);
        refusedWith(await act(w, recordAdoption, { ...adopting, takes }), code);
      }
      const { reason: _, ...imposition } = imposing;
      const proposal = { imposition: { ...imposition, why: reason } };
      const held = value(await act(w, proposeToNorms, { request: null, proposal }, w.ctx.assistant));
      const accepting = { proposal: held.proposal, taken: { uptake: "as_proposed" }, reason };
      refusedWith(await act(w, acceptNormsProposal, { ...accepting, declaration: null }), "arguments_malformed");
      value(await act(w, acceptNormsProposal, { ...accepting, declaration: { takes: part("3") } }));
      assert.deepEqual(told(w, its, board, ["3", "5"]), [BINDS, NOTHING]);
    },

  // canon:tnxf4b — The removal of cited material is never silent
  "that an adoption of one part went is told until that part, or the whole, is adopted again": async (s) => {
    const { w, board, made, adopted } = await harbour(s);
    const its = (await made("standard", ["3", "5"])).norm;
    const [letter, unlawful] = [captured(w), captured(w)];
    await adopted(its, part("3"), null, letter);
    await expunged(w, unlawful, { ground: "unlawful_to_hold" });
    w.clock.advance(1000);
    await givesWay(w, letter, unlawful);
    w.clock.advance(1000);
    const gone = () => read(w, its, "3", board).removed.map(({ document }) => document);
    assert.deepEqual([told(w, its, board, ["3"]), gone()], [[NOTHING], [letter]]);
    await adopted(its, part("5"));
    assert.deepEqual([told(w, its, board, ["3"]), gone()], [[NOTHING], [letter]]);
    await adopted(its, WHOLE, { localAmendments: ["§ 2"] });
    assert.deepEqual([told(w, its, board, ["3"]), gone()], [[OPEN], [letter]]);
    await adopted(its, WHOLE);
    assert.deepEqual([told(w, its, board, ["3"]), gone()], [[BINDS], []]);
  },

  // canon:tnxf4b — The removal of cited material is never silent
  "that a reliance on a policy went isn't answered by an adoption of one part of it, and is by one of the whole":
    async (s) => {
      const { w, board, made, adopted } = await harbour(s);
      const its = (await made("policy", ["3", "5"])).norm;
      const [letter, unlawful] = [captured(w), captured(w)];
      const decision = await attestedEvent(w, letter, "2024-02-01", "vote", [board]);
      const relying = { norm: its.id, body: board, decision: decision.id, cites: whole(letter), reason };
      await wrote(w, recordReliance, relying);
      await expunged(w, unlawful, { ground: "unlawful_to_hold" });
      w.clock.advance(1000);
      await givesWay(w, letter, unlawful);
      w.clock.advance(1000);
      const gone = () => read(w, its, "3", board).removed.some(({ document }) => document === letter);
      assert.deepEqual([told(w, its, board, ["3"]), gone()], [[NOTHING], true]);
      await adopted(its, part("5"));
      assert.deepEqual([told(w, its, board, ["3"]), gone()], [[NOTHING], true]);
      await adopted(its, WHOLE);
      assert.deepEqual([told(w, its, board, ["3"]), gone()], [[BINDS], false]);
    },

  // canon:2tmbhk — Expunging reaches history and its manifest, leaving a tombstone
  "which part an expunged document says was imposed goes with it": async (s) => {
    const { w, made, imposed } = await harbour(s);
    const its = (await made("standard", ["3"])).norm;
    const { id, cites } = await imposed(its, part("3"));
    const kept = () =>
      [...s.storage.sql.exec("SELECT name FROM sqlite_master WHERE type = 'table'")]
        .map(({ name }) => String(name))
        .filter((name) => name.includes("substrate_norm_binding"))
        .flatMap((name) => [...s.storage.sql.exec(`SELECT * FROM "${name}"`)])
        .filter((row) => row.id === id)
        .map(({ takes }) => takes);
    assert.deepEqual(kept(), [JSON.stringify({ path: "3", whole: false })]);
    await expunged(w, cites.document as Id<string>, { ground: "unlawful_to_hold" });
    await fireOnce(w);
    assert.deepEqual(kept(), [null]);
  },
});
