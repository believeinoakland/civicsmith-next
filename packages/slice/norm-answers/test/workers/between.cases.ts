// How a rule stood for an act that is known only to a year, where it was displaced, or another law of its list stood, for
// some months between the first day and the last; for whom an override displaces a rule; and what a repeal, an order's end
// and another version come to where a paper that doesn't count in the project alone tells of them.
import assert from "node:assert/strict";
import { recordAdoption, recordOutside } from "@civicsmith/substrate-norm-binding";
import { holdPortion, roleKinds, writeRelation } from "@civicsmith/substrate-norms";
import { recordOverride } from "@civicsmith/substrate-policies";
import type { EventId } from "@civicsmith/substrate-time";
import { casesObject } from "@civicsmith/workers-test/cases";
import { DUES, value } from "@civicsmith/world";
import { bring } from "@civicsmith/world/intake-capture";
import { paragraph } from "@civicsmith/world/slice-content";
import { lawsOf, normsOf } from "@civicsmith/world/substrate-policies";
import { normNamed, normStatement, readNormAnswers, stoodFor } from "../../contract.ts";
import { adopts, BYLAW, begun, contract, declared, eventOn } from "./support.ts";
import { answersOf, world } from "./world.ts";

type W = Parameters<typeof answersOf>[0];
const LAW = "A contract between a town and another public body needs no approval by the town's board.";

/** The first portion that a norm holds: the paragraph of a document. */
async function portionOf(w: W, norm: string, path: string, document: string) {
  await w.done("ann", holdPortion, { norm, path, passage: { document, extent: paragraph(0) }, requires: [] });
  return { norm, path };
}
/** The section on contracts, asked of by its portion, and a contract that its paper dates. */
async function section(w: W, date: string) {
  const paper = contract("£72,000").replace("on 3 March 2026", date.length === 4 ? `in ${date}` : "on 3 March 2026");
  const { of: whole, text } = await begun(w, paper, date, null, { text: BYLAW, citation: "P.E.B.L. §" });
  const target = await portionOf(w, whole.norm, "21", text);
  const of = { ...whole, portion: "21" };
  return { of, target };
}
type Asked = Awaited<ReturnType<typeof section>>["of"];
/** The same, or a norm asked of by the whole. */
type Whole = Omit<Asked, "portion"> & { readonly portion: string | null };
/** An order in force over the days given, by which a portion is overridden while it is; `end`, what else states its end. */
async function order(
  w: W,
  citation: string,
  [from, to]: readonly [string, string],
  target: Target,
  other: { readonly end?: object } = {},
) {
  const { document } = await bring(w, `${citation}: it goes before the bylaw on contracts.`);
  const norm = await declared(w, document, from, { on: to, by: document }, citation, undefined, other);
  const by = await portionOf(w, norm, "1", document);
  const cites = { document, extent: paragraph(0) };
  await w.done("ann", recordOverride, { by, target, until: { revision: true }, cites, reason: "It says so." });
  return norm;
}
type Target = Awaited<ReturnType<typeof portionOf>>;
/** Has an ordinance of its own repeal a portion. */
async function repeals(w: W, to: Target, words: string, effective: Written["effective"]) {
  const { document } = await bring(w, words);
  const kind = { kind: "ordinance" };
  const from = await declared(w, document, "2019-05-01", undefined, "Harbour repeals", undefined, kind);
  const relation = {
    ...{ kind: roleKinds(normsOf(w)).repeals, from: { norm: from, path: null }, to, effective },
    ...{ cites: { document, extent: paragraph(0) }, detail: null, reason: "It says so.", proposal: null },
  };
  value(await writeRelation(lawsOf(w), await w.as("ann"), relation as Written));
}
type Written = Parameters<typeof writeRelation>[2];
/** The opening of a hall, whose day stands in a paper of another project. */
async function opened(w: W) {
  const { document } = await bring(w, "The new hall opened on 1 January 2026.", { limitedTo: [DUES] });
  return { event: (await eventOn(w, document, "2026-01-01")) as EventId };
}
const stood = (w: W, of: Whole) => stoodFor(answersOf(w), named(of), null, null) ?? assert.fail("it is held");
const named = (of: Whole) => of as Parameters<typeof stoodFor>[1];
const kinds = (of: ReturnType<typeof stood>) => [...new Set(of.by.map(({ inForce }) => inForce?.answer))].sort();
const shown = async (w: W, of: Asked) => (await w.done("ann", readNormAnswers, of)).norm.inForce;
const isNamed = async (w: W, of: Asked) => {
  const answer = normNamed(answersOf(w), await w.as("ann"), named(of));
  return answer.ok ? "taken" : answer.code;
};

export const Cases = casesObject({
  // canon:k1g17w — A determination reads each norm it names as in force at the date of the act
  // canon:84kats — An imprecise date is held as a band, graded, and never guessed
  "of an act known to a year, a rule displaced from April to June isn't known to have stood, nor one that stood then alone":
    async (state, env) => {
      const w = world(state, env);
      const { of, target } = await section(w, "2026");
      assert.deepEqual([stood(w, of).inForce, stood(w, of).overriddenBy], [{ reads: "yes" }, []]);
      await adopts(w, await order(w, "Order 4", ["2026-04-01", "2026-06-30"], target), of.office);
      const now = stood(w, of);
      assert.deepEqual([now.inForce, now.overriddenBy], [{ reads: "not_known", why: "act_undated" }, null]);
      assert.deepEqual(kinds(now), ["in_force", "overridden"]);
      const undated = { answer: "undetermined", reason: { eventUndated: of.event }, version: null };
      assert.deepEqual(await shown(w, of), undated, "and so it is shown");
      // Displaced before and after too, it is as little known, and is taken all the same.
      await adopts(w, await order(w, "Order 3", ["2020-01-01", "2026-03-31"], target), of.office);
      assert.equal(await isNamed(w, of), "taken");
      const last = await order(w, "Order 5", ["2026-07-15", "2027-12-31"], target);
      await adopts(w, last, of.office);
      const between = stood(w, of);
      assert.deepEqual([between.inForce, between.overriddenBy], [{ reads: "not_known", why: "act_undated" }, null]);
      assert.equal(await isNamed(w, of), "taken", "it stood for two weeks in July");
      // What displaced it on every day is told, and it isn't taken then.
      await adopts(w, await order(w, "Order 6", ["2020-01-01", "2027-12-31"], target), of.office);
      assert.equal(stood(w, of).inForce.reads, "yes");
      assert.equal(await isNamed(w, of), "norm_not_in_force");
    },

  // canon:k1g17w — A determination reads each norm it names as in force at the date of the act
  // canon:84kats — An imprecise date is held as a band, graded, and never guessed
  "a law of the list that stood for some months of the act's year alone isn't known to have stood, nor not to": async (
    state,
    env,
  ) => {
    const w = world(state, env);
    const { of } = await section(w, "2026");
    const holds = async (from: string, to: string) => {
      const { document } = await bring(w, LAW);
      const kind = { kind: "statute" };
      await declared(w, document, from, { on: to, by: document }, "Test Stat. § 4.9", undefined, kind);
    };
    const laws = async () => {
      const out = normStatement(answersOf(w), await w.as("ann"), named(of), null);
      return out.ok ? out.value.states.from.stands.laws.town_contracts_act : assert.fail(out.code);
    };
    await holds("2010-01-01", "2025-12-31");
    assert.deepEqual(await laws(), { reads: "no" });
    await holds("2026-04-01", "2026-06-30");
    assert.deepEqual(await laws(), { reads: "not_known", why: "act_undated" });
  },

  // canon:q8750j — A portion another norm overrides on the date is answered overridden, naming the overriding norm and portion
  // canon:m2h4y2 — A norm binds a body on a date when the body, or the body it is part of, issued or adopted it, the body relied on it, a binding norm incorporates it, or a held law imposes it
  "an override displaces a rule for an office that the overriding norm binds, and for no other": async (state, env) => {
    const w = world(state, env);
    const { of, target } = await section(w, "2026-03-03");
    const by = await order(w, "Order 4", ["2020-01-01", "2027-12-31"], target);
    assert.deepEqual([stood(w, of).inForce.reads, stood(w, of).overriddenBy], ["not_known", null], "it isn't recorded");
    const { document } = await bring(w, "Order 4 is for the harbor board, and not for the city.");
    const cites = { document, extent: paragraph(0) };
    const outside = { body: of.office, of: { norm: by }, cites, from: null, to: null, reason: "It says so." };
    await w.done("ann", recordOutside, outside);
    assert.deepEqual([stood(w, of).inForce, stood(w, of).overriddenBy], [{ reads: "yes" }, []]);
    assert.deepEqual(kinds(stood(w, of)), ["in_force"]);
    assert.ok(stood(w, of).rests.map(String).includes(document), "what tells whom the order binds is told of");
    const other = await order(w, "Order 5", ["2020-01-01", "2027-12-31"], target);
    await adopts(w, other, of.office);
    assert.deepEqual(kinds(stood(w, of)), ["overridden"]);
    assert.equal(await isNamed(w, of), "norm_not_in_force");
  },

  // canon:m2h4y2 — A norm binds a body on a date when the body, or the body it is part of, issued or adopted it, the body relied on it, a binding norm incorporates it, or a held law imposes it
  // canon:84kats — An imprecise date is held as a band, graded, and never guessed
  "an order that an office was outside of, and adopted only two months before it ended, displaced the rule for a while":
    async (state, env) => {
      const w = world(state, env);
      const { of, target } = await section(w, "2026");
      const norm = await order(w, "Order 4", ["2020-01-01", "2026-06-30"], target);
      const { document } = await bring(w, "Minutes of 1 May 2019: Order 4 is not for the city until 1 May 2026.");
      const cites = { document, extent: paragraph(0) };
      const reason = "It says so.";
      const outside = { body: of.office, of: { norm }, cites, from: null, to: null, reason };
      await w.done("ann", recordOutside, outside);
      assert.deepEqual(stood(w, of).inForce, { reads: "yes" });
      const event = await eventOn(w, document, "2019-05-01");
      await w.done("ann", recordAdoption, {
        takes: { whole: true },
        ...{ norm, body: of.office, act: { event }, from: { date: "2026-05-01" }, detail: null, cites, reason },
      });
      assert.deepEqual(stood(w, of).inForce, { reads: "not_known", why: "act_undated" });
    },

  // canon:pegwa2 — An adopted amendment, repeal, renumbering or recodification bounds the version it acts on at its effective date
  "a portion's own repeal is told beside an earlier one of which the day stands in a paper of another project": async (
    state,
    env,
  ) => {
    const w = world(state, env);
    const { of: act } = await section(w, "2026-03-03");
    const { document: text } = await bring(w, BYLAW);
    const norm = await declared(w, text, "2019-05-01", undefined, "Harbour rules", undefined, { kind: "ordinance" });
    const target = await portionOf(w, norm, "21", text);
    const of = { ...act, norm };
    assert.deepEqual(stood(w, of).inForce, { reads: "yes" });
    await repeals(w, target, "Section 21 is repealed once the new hall opens.", await opened(w));
    assert.deepEqual(stood(w, of).inForce, { reads: "not_known", why: "boundNotStated" }, "nothing here gives its day");
    await repeals(w, target, "Section 21 is repealed from 1 February 2026.", { date: "2026-02-01" });
    assert.deepEqual(stood(w, of).inForce, { reads: "no" });
    // canon:xhmky6 — Portion, of an instrument
    const reads = async (path: string) => {
      const { path: portion } = await portionOf(w, norm, path, text);
      return () => stood(w, { ...of, portion }).inForce;
    };
    assert.deepEqual((await reads("21(a)"))(), { reads: "no" }, "it lay in the section");
    const [next, part] = [await reads("22"), await portionOf(w, norm, "22(a)", text)];
    assert.deepEqual(next(), { reads: "yes" }, "the section beside it stands");
    await repeals(w, part, "Section 22(a) is repealed from 1 February 2026.", { date: "2026-02-01" });
    assert.deepEqual(next(), { reads: "not_known", why: "boundNotStated" }, "a part of it is gone");
  },

  // canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
  // canon:q8750j — A portion another norm overrides on the date is answered overridden, naming the overriding norm and portion
  "that an order was repealed by the act's day isn't known where a paper of another project alone gives the day":
    async (state, env) => {
      const w = world(state, env);
      const { of, target } = await section(w, "2026-03-03");
      const norm = await order(w, "Order 4", ["2020-01-01", "2027-12-31"], target);
      await adopts(w, norm, of.office);
      assert.deepEqual(kinds(stood(w, of)), ["overridden"]);
      await repeals(w, { norm, path: "1" }, "Order 4 is repealed once the new hall opens.", await opened(w));
      assert.deepEqual(stood(w, of).inForce, { reads: "not_known", why: "noVersionDecides" });
    },

  // canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
  // canon:q8750j — A portion another norm overrides on the date is answered overridden, naming the overriding norm and portion
  "nor is it where such a paper alone gives the day of the end that the order states itself": async (state, env) => {
    const w = world(state, env);
    const { of, target } = await section(w, "2026-03-03");
    const end = { stated: true, ...(await opened(w)) };
    await adopts(w, await order(w, "Order 4", ["2020-01-01", "2027-12-31"], target, { end }), of.office);
    assert.deepEqual(stood(w, of).inForce, { reads: "not_known", why: "noVersionDecides" });
  },

  // canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
  // canon:q8750j — A portion another norm overrides on the date is answered overridden, naming the overriding norm and portion
  "nor where such a paper alone gives the day from which a later version took the order's place": async (
    state,
    env,
  ) => {
    const w = world(state, env);
    const { of, target } = await section(w, "2026-03-03");
    const norm = await order(w, "Order 4", ["2020-01-01", "2027-12-31"], target);
    await adopts(w, norm, of.office);
    assert.deepEqual(kinds(stood(w, of)), ["overridden"]);
    const { document } = await bring(w, "Order 4, as revised, is in force once the new hall opens.");
    const start = { stated: true, ...(await opened(w)) };
    await declared(w, document, "2026-01-01", undefined, "Order 4", undefined, { start, supersedes: norm });
    assert.deepEqual(stood(w, of).inForce, { reads: "not_known", why: "noVersionDecides" });
  },

  // canon:9zvv73 — Two versions that both cover a date are answered undetermined, naming both, and the later is not preferred
  // canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
  "a version held in a paper of another project takes no other's place, nor is one ended by a day that such a paper gives":
    async (state, env) => {
      const w = world(state, env);
      const { of } = await begun(w);
      const { document: newer } = await bring(w, "No officer shall sign a contract for more than £90,000.");
      await declared(w, newer, "2026-01-01");
      assert.deepEqual(stood(w, of).inForce, { reads: "not_known", why: "versionsCover" });
      const { document: theirs } = await bring(w, "No officer shall sign any contract.", { limitedTo: [DUES] });
      await declared(w, theirs, "2026-01-01", undefined, undefined, undefined, { restrictedTo: [DUES] });
      assert.deepEqual(stood(w, of).inForce, { reads: "not_known", why: "versionsCover" }, "and nothing tells of it");

      const { document: old } = await bring(w, "The harbor is closed at night until the new hall opens.");
      const { document: next } = await bring(w, "The harbor is open at night.");
      const end = { stated: true, ...(await opened(w)) };
      const norm = await declared(w, old, "2019-05-01", undefined, "P.E.B.L. § 23", undefined, { end });
      await declared(w, next, "2025-01-01", undefined, "P.E.B.L. § 23");
      assert.deepEqual(stood(w, { ...of, norm }).inForce, { reads: "not_known", why: "not_recorded" });
    },
});
