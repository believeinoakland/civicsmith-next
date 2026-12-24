// What a breach did, whether it was put right, and what cured it.
import assert from "node:assert/strict";
import { createCalculation } from "@civicsmith/substrate-analysis";
import { casesObject } from "@civicsmith/workers-test/cases";
import * as C from "../../contract.ts";
import { type ArgsOf, breached, by, type CasesEnv, DUES, kept, type World, world, ZONE } from "./support.ts";

type States = C.ConsequenceAsked;
const tenants = { is: "class", says: by("The tenants"), entity: null } as const;
const DOLLARS = { in: "money", currency: "USD" } as const;
const assessed = (least: string, most = least): States["extent"] => ({
  state: "assessed",
  least,
  most,
  how: by("We asked ten of them."),
  restsOn: [],
});
const unknown: States["extent"] = { state: "undetermined", why: by("Nobody counted.") };

/** A breach by an office, and an act that records a part of what it did. */
async function breach(w: World) {
  const scene = await w.scene();
  const determination = await w.determines(scene.stated);
  const part = (over: Partial<States> = {}): States => ({
    norm: scene.norm,
    portion: null,
    affected: tenants,
    measure: DOLLARS,
    extent: assessed("100"),
    period: { from: "2026-03-03", to: null },
    followsBy: null,
    ...over,
  });
  const record = async (over: Partial<States> = {}) =>
    (await w.done("bo", C.recordConsequence, { determination, states: part(over) })).consequence;
  const refused = (over: Partial<States>) =>
    w.refused("bo", C.recordConsequence, { determination, states: part(over) });
  const sums = () => w.done("bo", C.consequencesOf, { determination });
  return { ...scene, determination, part, record, refused, sums };
}
const says = (
  consequence: string,
  addressed: boolean,
  shownBy: readonly C.EvidenceAsked[] = [],
): ArgsOf<typeof C.stateAddressed> => ({
  consequence,
  addressed,
  how: addressed ? "compensated" : null,
  why: by("The office paid them back."),
  shownBy,
});

export const Cases = casesObject({
  // canon:5f7ksw — A consequence is computed from the record where it holds the figures, and otherwise assessed by a member
  // canon:34yx72 — A consequence states who or what was affected, the measure and the period
  // canon:zxxqde — Undetermined is never a default and never zero, and it is counted apart
  "each part of what a breach did is computed, assessed or undetermined, and nothing is added over two of them or two units":
    async (state, env: CasesEnv) => {
      const w = await world(state, env);
      const { office, record, refused, sums, norm, requires, shown, stated } = await breach(w);
      const ledger = await w.read("The office took 1,000 dollars from the tenants.\n");
      const tenant = await w.entity("body", "the tenants' union");
      const fact = await w.paid(ledger, "$1,000.00", tenant, office);
      const { id: calculation } = await w.done("ann", createCalculation, {
        question: "How much was taken?",
        terms: { counts: "what was taken", population: null, definition: null, measuresOn: null },
        period: { value: "2026", precision: "edtf", zone: ZONE },
        kind: "total",
        inputs: [{ name: "taken", ref: { moneyFacts: [fact] } }],
        recipe: null,
        threshold: null,
        methodNote: null,
        evidenceOf: [],
        focus: null,
      } as never);
      const taken = await record({ extent: { state: "computed", from: { fact } } });
      assert.ok(taken.extent.state === "computed" && taken.extent.value !== null && taken.extent.grade !== null);
      await record({ extent: { state: "computed", from: { calculation: String(calculation) } } });
      await record({ extent: assessed("50.5", "100") });
      await record({ extent: assessed("49.5", "100") });
      await record({ measure: { in: "money", currency: "CAD" } });
      await record({ measure: { in: "count", each: by("a lost berth") }, extent: assessed("2") });
      await record({ extent: unknown });
      const { totals, undetermined, unproven, addressed, parts } = await sums();
      assert.deepEqual(
        totals.map((one) => [one.state, one.measure.in, one.least, one.most, one.parts]),
        [
          ["computed", "money", "2000.00", "2000.00", 2],
          ["assessed", "money", "100.0", "200", 2],
          ["assessed", "money", "100", "100", 1],
          ["assessed", "count", "2", "2", 1],
        ],
      );
      assert.deepEqual([undetermined, unproven, addressed, parts.length], [1, 7, "not_addressed", 7]);

      for (const [over, code] of [
        [{ measure: { in: "money", currency: "CAD" }, extent: { state: "computed", from: { fact } } }, "unit_differs"],
        [{ measure: { in: "people" }, extent: { state: "computed", from: { fact } } }, "unit_differs"],
        [{ measure: { in: "money", currency: "dollars" } }, "amount_malformed"],
        [{ extent: assessed("2", "1") }, "amount_malformed"],
        [{ extent: assessed("about 5") }, "amount_malformed"],
        [{ extent: { state: "computed", from: { fact: "MNY-none" } } }, "fact_unknown"],
        [{ period: { from: "2026-04-01", to: "2026-03-01" } }, "day_malformed"],
        [{ period: { from: "2027-04-01", to: null } }, "day_malformed"],
        [{ norm: (await w.law(office)).norm }, "not_a_breach"],
      ] as const)
        assert.equal(await refused(over as Partial<States>), code);
      // What is added up may be longer than an amount may be typed.
      for (let i = 0; i < 3; i += 1)
        await record({ measure: { in: "money", currency: "EUR" }, extent: assessed("9".repeat(60)) });
      assert.equal((await sums()).totals.at(-1)?.least, `2${"9".repeat(59)}7`);
      const compliant = await w.determines({ ...stated, norms: [kept(norm, requires, shown)] });
      const states = { ...breachless(norm) };
      assert.equal(await w.refused("bo", C.recordConsequence, { determination: compliant, states }), "not_a_breach");
      assert.equal((await w.done("bo", C.consequencesOf, { determination: compliant })).addressed, "none_recorded");
    },

  // canon:gaggfp — That the harm follows from the act is a finding of its own, never inferred from sequence
  // canon:28jaft — A consequence part that measures zero has no cause to establish: it reads not applicable, never unproven
  // canon:esbb23 — Whether each part of a consequence is addressed is a member's reasoned statement with evidence, never a percentage
  "a harm is unproven until a question answers that it came of the act, and all is put right only once every part is, on evidence":
    async (state, env: CasesEnv) => {
      const w = await world(state, env);
      const { determination, record, sums, shown } = await breach(w);
      const nothing = await record({ measure: { in: "people" }, extent: assessed("0") });
      assert.deepEqual([nothing.follows, (await sums()).addressed], [{ is: "not_applicable" }, "addressed"]);

      const { question } = await w.claims("Did the fee come of it?", "It came of it.");
      const harm = await record({ followsBy: question });
      assert.deepEqual(harm.follows, { is: "unproven", question });
      const { consequence } = harm;
      assert.equal(await w.refused("bo", C.stateAddressed, says(consequence, true)), "addressed_unshown");
      const open = await w.open("Did they pay?");
      const onOpen = says(consequence, true, [{ question: open }]);
      assert.equal(await w.refused("bo", C.stateAddressed, onOpen), "addressed_unshown");
      const paid = says(consequence, true, [{ piece: shown }]);
      const { consequence: after } = await w.done("bo", C.stateAddressed, paid);
      assert.deepEqual(
        after.addressed.map((one) => [one.addressed, one.how, one.why.words, one.by]),
        [[true, "compensated", "The office paid them back.", "bo"]],
      );
      // Its cause is unproven, whatever was said of it.
      assert.equal((await sums()).addressed, "undetermined");
      await w.settled(question);
      const [, now] = (await sums()).parts;
      assert.deepEqual([now?.follows, (await sums()).addressed], [{ is: "established", question }, "addressed"]);
      assert.deepEqual(C.breachEnded(w.determinations, determination), { cured: false, addressed: "addressed" });
      await w.done("bo", C.stateAddressed, says(consequence, false));
      assert.deepEqual([(await sums()).addressed, now?.addressed.length], ["not_addressed", 1]);

      // A part revised keeps what was said of it with the earlier one.
      const states = { ...breachless(String(harm.norm)) };
      const revising = { consequence, states, reason: by("We counted again.") };
      const { consequence: revised } = await w.done("bo", C.reviseConsequence, revising);
      assert.deepEqual(
        [revised.replaces?.consequence, revised.replaces?.why.words, revised.addressed],
        [consequence, "We counted again.", []],
      );
      assert.equal(await w.refused("bo", C.reviseConsequence, revising), "already_revised");
      assert.equal(await w.refused("bo", C.stateAddressed, paid), "already_revised");
      const { parts, undetermined } = await sums();
      assert.deepEqual([parts.map((one) => one.replacedBy), undetermined], [[null, revised.consequence, null], 1]);
    },

  // canon:1rd2xv — A harmed party may be a person, the record names a harmed person a document names, and a source or whistleblower stays protected
  "a person is recorded as harmed only by the piece of a document that names them, and is not told to who may not see it":
    async (state, env: CasesEnv) => {
      const w = await world(state, env);
      const { determination, part, clerk, shown } = await breach(w);
      const letter = await w.read("Rosa Vale lost her berth.\n\nNobody else did.\n");
      const [named, other] = [(await w.passage(letter, 0)).passage, (await w.passage(letter, 1)).passage];
      await w.names(letter, "Rosa Vale", "clerk-1");
      await w.limit(letter, [DUES]);
      const harmed = (namedIn: typeof shown, entity = clerk) =>
        part({ affected: { is: "person", entity, namedIn }, measure: { in: "people" }, extent: assessed("1") });
      const refused = (states: States) => w.refused("ann", C.recordConsequence, { determination, states });
      assert.equal(await refused(harmed(other)), "person_not_named");
      const asClass = { is: "class", says: by("The clerk"), entity: clerk } as const;
      assert.equal(await refused(part({ affected: asClass })), "entity_unknown");
      const asBody = { is: "body", entity: await w.entity("parcel", "Berth 4") } as const;
      assert.equal(await refused(part({ affected: asBody })), "entity_unknown");
      const { consequence } = await w.done("ann", C.recordConsequence, { determination, states: harmed(named) });
      assert.deepEqual(
        [consequence.affected, consequence.withheld],
        [{ is: "person", entity: clerk, namedIn: named }, false],
      );
      const [read] = (await w.done("bo", C.consequencesOf, { determination })).parts;
      assert.deepEqual([read?.affected, read?.withheld], [null, true]);
    },

  // canon:gvzb94 — An action uses five kinds of link, from a closed list
  // canon:8ghvb1 — Undetermined is a first-class answer
  "a breach is cured by a later act of the same office that complied with the same norm, while that determination is live":
    async (state, env: CasesEnv) => {
      const w = await world(state, env);
      const { determination: breached_, stated, office, norm, requires, shown } = await breach(w);
      const judged = async (day: string, of = office, over: Partial<typeof stated> = {}) => {
        const { event } = await w.event(of, day);
        const act = { event, office: of, shownBy: [shown] };
        return w.determines({ ...stated, act, norms: [kept(norm, requires, shown)], ...over });
      };
      const link = (by_: string) => ({ breach: breached_, norm, portion: null, by: by_, why: by("It answered.") });
      const parks = await w.entity("office", "the parks office");
      const still = [breached(norm, requires, shown)];
      for (const [cure, why] of [
        [await judged("2026-05-05", office, { norms: still }), "not_compliant"],
        [await judged("2026-05-05", parks), "another_office"],
        [await judged("2026-01-05"), "not_later"],
        // Whether it came after the third of March can't be told of a year alone.
        [await judged("2026"), "not_later"],
      ] as const)
        assert.deepEqual(await w.ask("bo", C.linkCure, link(cure)), { ok: false, code: "not_a_cure", items: [why] });
      const curing = await judged("2026-05-05");
      const { cure } = await w.done("bo", C.linkCure, link(curing));
      assert.deepEqual([cure.breach, cure.by, cure.why?.words, cure.stands], [breached_, curing, "It answered.", true]);
      assert.equal(C.breachEnded(w.determinations, breached_)?.cured, true);
      assert.deepEqual(
        (await w.shownOf(curing)).cures.map((one) => one.cure),
        [cure.cure],
      );
      assert.equal(await w.refused("bo", C.linkCure, link(await judged("2026-06-05"))), "cure_stands");

      const { cure: ended } = await w.done("bo", C.endCure, { cure: cure.cure, why: by("It lapsed.") });
      assert.deepEqual([ended.stands, ended.ended?.why.words], [false, "It lapsed."]);
      assert.equal(C.breachEnded(w.determinations, breached_)?.cured, false);
      assert.equal(await w.refused("bo", C.endCure, { cure: cure.cure, why: by("Again.") }), "cure_unknown");
      const { cure: again } = await w.done("bo", C.linkCure, link(curing));
      // It stands no longer once the determination given as the cure finds otherwise.
      const { project: _project, ...rest } = stated;
      const { event } = (await w.shownOf(curing)).act;
      const otherwise = { ...rest, act: { event: String(event), office, shownBy: [shown] }, norms: still };
      await w.done("bo", C.supersede, { determination: curing, by: otherwise, reason: by("We misread it.") });
      const [, second] = (await w.shownOf(breached_)).curedBy;
      assert.deepEqual([second?.cure, second?.stands], [again.cure, false]);
    },
});

/** A part of a breach whose amount nobody knows. */
const breachless = (norm: string): States => ({
  norm,
  portion: null,
  affected: tenants,
  measure: { in: "people" },
  extent: unknown,
  period: { from: null, to: null },
  followsBy: null,
});
