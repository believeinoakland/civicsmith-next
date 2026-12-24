// What changed for the better, what may be said to have brought it about, and the outcomes that wait for a case's next
// edition.
import assert from "node:assert/strict";
import { casesObject } from "@civicsmith/workers-test/cases";
import * as C from "../../contract.ts";
import { type About, publish } from "./editions.ts";
import { by, type CasesEnv, DUES, kept, TIPS, value, type World, world } from "./support.ts";

/** The first project's published case, a paper that shows a change, and an act that records one. */
async function change(w: World) {
  const scene = await w.scene();
  const paper = (await w.passage(await w.read("The office now answers within ten days.\n"))).passage;
  const success = (over: Partial<C.SuccessAsked> = {}): C.SuccessAsked => ({
    project: TIPS,
    matter: { event: scene.event },
    says: by("The office answers in time."),
    on: "2026-10-01",
    shownBy: [{ piece: paper }],
    figures: [],
    sequence: by("We wrote in May, and it changed in June."),
    cause: null,
    replaces: null,
    ...over,
  });
  const record = async (over: Partial<C.SuccessAsked> = {}) =>
    (await w.done("bo", C.recordSuccess, success(over))).success;
  const refused = (over: Partial<C.SuccessAsked>) => w.refused("bo", C.recordSuccess, success(over));
  return { ...scene, paper, record, refused };
}
const LIST = { project: null, about: null, after: null, limit: 50 } as const;

export const Cases = casesObject({
  // canon:fnwdmj — Success record
  // canon:b7ns0f — Consequences belong to breaches only, and a success record is never a consequence
  // canon:m0pr7j — A success record may carry figures computed from cited sources
  "a record of what changed rests on evidence, carries figures from the record, and is replaced and never edited":
    async (state, env: CasesEnv) => {
      const w = await world(state, env);
      const { record, refused, event, office, paper } = await change(w);
      const tenant = await w.entity("body", "the tenants' union");
      const ledger = await w.read("The office gave 1,000 dollars back.\n");
      const fact = await w.paid(ledger, "$1,000.00", office, tenant);
      const open = await w.open("Did it change?");
      for (const [over, code] of [
        [{ shownBy: [] }, "success_unshown"],
        [{ shownBy: [{ question: open }] }, "success_unshown"],
        [{ on: "2026-13-01" }, "day_malformed"],
        [{ on: "2027-02-01" }, "day_malformed"],
        [{ matter: { determination: "DETR-none" } }, "determination_unknown"],
        [{ figures: [{ label: by("Paid back"), from: { fact: "MNY-none" } }] }, "fact_unknown"],
        [{ project: DUES }, "project_absent"],
      ] as const)
        assert.equal(await refused(over as Partial<C.SuccessAsked>), code);
      const first = await record({ figures: [{ label: by("Paid back"), from: { fact } }] });
      assert.deepEqual(
        [first.matter, first.says.words, first.on, first.shownBy, first.figures[0]?.label.words, first.cause],
        [{ event }, "The office answers in time.", "2026-10-01", [{ piece: paper }], "Paid back", null],
      );
      assert.ok(first.figures[0]?.value !== null);
      const replaces = { success: first.success, why: by("The day was wrong.") };
      const second = await record({ on: "2026-10-02", replaces });
      assert.deepEqual([second.replaces?.success, second.replaces?.why.words], [first.success, "The day was wrong."]);
      assert.equal(await refused({ replaces }), "already_revised");
      const listed = async (over: object, who: "bo" | "cy" = "bo") =>
        (await w.done(who, C.successRecords, { ...LIST, ...over })).items.map((one) => one.success);
      assert.deepEqual([await listed({}), await listed({ about: event })], [[second.success], [second.success]]);
      const { success: old } = await w.done("bo", C.readSuccess, { success: first.success });
      assert.equal(old.replacedBy, second.success);
      assert.deepEqual(await listed({}, "cy"), []);
      assert.equal(await w.refused("cy", C.readSuccess, { success: first.success }), "success_unknown");
    },

  // canon:6zes3v — A success record says the team's action caused the change only on evidence other than the team's own act
  "the team's action is said to have brought a change about only on evidence other than its own act, however deep that lies":
    async (state, env: CasesEnv) => {
      const w = await world(state, env);
      const { record, refused, paper } = await change(w);
      const letter = await w.read("We asked the office to answer in time.\n");
      const ours = (await w.passage(letter)).passage;
      const because = (...shownBy: readonly C.EvidenceAsked[]) => ({
        cause: { says: by("Our letter brought it about."), shownBy },
      });
      assert.equal(await refused(because({ piece: paper })), "own_acts_unreadable");
      let isReadable = true;
      const reader: C.OwnActsReader = (of) => (isReadable ? of.map((one) => one === letter) : null);
      value(C.registerOwnActs(w.determinations, reader));
      assert.deepEqual(C.registerOwnActs(w.determinations, reader), { ok: false, code: "slot_filled" });
      assert.equal(await refused(because({ piece: ours })), "cause_own_act_only");
      assert.equal(await refused(because()), "cause_own_act_only");
      isReadable = false;
      assert.equal(await refused(because({ piece: paper })), "own_acts_unreadable");
      isReadable = true;

      // A question is judged by what its answer rests on, through the questions under it.
      const { question: beneath } = await w.claims("Did they read our letter?", "They did.", { on: letter });
      await w.settled(beneath);
      const above = await w.open("Did our letter bring it about?");
      await w.cite(above, { target: { kind: "inquiry", inquiry: beneath } });
      assert.equal(await refused(because({ question: above })), "cause_own_act_only", "no answer stands");
      await w.version(above, "first", "It did.");
      await w.move(above, "first", "accepted");
      await w.settled(above);
      assert.equal(await refused(because({ question: above })), "cause_own_act_only", "it rests on our letter alone");
      const { question: other } = await w.claims("Did they say why?", "They did.", { on: paper.document as never });
      await w.settled(other);
      const { cause } = await record(because({ question: above }, { question: other }));
      assert.equal(cause?.says.words, "Our letter brought it about.");
    },

  // canon:c4q48b — A member may carry a success record, a harm addressed or a cure into the case's next edition as an outcome
  "an outcome waits for a published case's next edition, says once it holds no longer, and waits no more once one states it":
    async (state, env: CasesEnv) => {
      const w = await world(state, env);
      const { record, at, stated, norm, requires, shown, office } = await change(w);
      const says = by("The office now answers in time.");
      const carry = (what: C.OutcomeCarriedAsked, of: string = at.case) => ({ what, case: of, says });
      const { success, shownBy } = await record();
      const carried = async (what: C.OutcomeCarriedAsked) => (await w.done("bo", C.carryOutcome, carry(what))).carried;
      const waiting = async (who: "bo" | "cy" = "bo") =>
        (await w.done(who, C.outcomesCarried, { case: at.case })).carried.map((one) => [one.carried, one.holds]);
      const first = await carried({ success });
      assert.deepEqual(
        [first.on, first.says.words, first.shownBy, first.holds],
        ["2026-10-01", says.words, shownBy, true],
      );
      assert.equal(await w.refused("bo", C.carryOutcome, carry({ success })), "already_carried");
      const unheard = `CASE-2026-${"a".repeat(16)}`;
      assert.equal(await w.refused("bo", C.carryOutcome, carry({ success }, unheard)), "case_unknown");
      const elsewhere = await w.claimed("dues");
      const about: About = { project: DUES, findings: [elsewhere] };
      const theirs = await publish(w as never, about, undefined, "cy");
      assert.equal(await w.refused("bo", C.carryOutcome, carry({ success }, theirs.case)), "case_unknown");

      const breach = await w.determines(stated);
      const states: C.ConsequenceAsked = {
        norm,
        portion: null,
        affected: { is: "class", says: by("The tenants"), entity: null },
        measure: { in: "people" },
        extent: { state: "assessed", least: "4", most: "4", how: by("We asked."), restsOn: [] },
        period: { from: null, to: null },
        followsBy: null,
      };
      const { consequence } = await w.done("bo", C.recordConsequence, { determination: breach, states });
      const addressed = consequence.consequence;
      assert.equal(await w.refused("bo", C.carryOutcome, carry({ addressed })), "nothing_to_carry");
      const putRight = { consequence: addressed, how: "remedied", why: by("They were told."), shownBy } as const;
      await w.done("bo", C.stateAddressed, { ...putRight, addressed: true });
      const second = await carried({ addressed });
      const complied = async (on: string) => {
        const { event } = await w.event(office, on);
        const act = { event, office, shownBy: [shown] };
        return w.determines({ ...stated, act, norms: [kept(norm, requires, shown)] });
      };
      const curing = await complied("2026-05-05");
      const linking = { breach, norm, portion: null, by: curing, why: null };
      const { cure } = await w.done("bo", C.linkCure, linking);
      const third = await carried({ cure: cure.cure });
      assert.deepEqual([third.on, third.onWhenSaid, third.what], ["2026-05-05", false, { cure: cure.cure }]);
      assert.deepEqual(await waiting("cy"), []);

      // One that stops holding stays, and is shown as that.
      await w.done("bo", C.stateAddressed, { ...putRight, how: null, addressed: false });
      await w.done("bo", C.endCure, { cure: cure.cure, why: by("It lapsed.") });
      // Of a later act known only to its month, no day is made up: it is the day the member linked the two.
      const { cure: vague } = await w.done("bo", C.linkCure, { ...linking, by: await complied("2026-12") });
      const { carried: dated } = await w.done("bo", C.carryOutcome, carry({ cure: vague.cure }));
      assert.deepEqual([dated.on, dated.onWhenSaid], [vague.at.slice(0, 10), true]);
      await w.done("bo", C.withdrawCarried, { carried: dated.carried });
      assert.deepEqual(await waiting(), [
        [first.carried, true],
        [second.carried, false],
        [third.carried, false],
      ]);
      await w.done("bo", C.withdrawCarried, { carried: third.carried });
      assert.equal(await w.refused("bo", C.withdrawCarried, { carried: third.carried }), "carried_unknown");

      const publishes = (carried_: readonly C.DeterminationActId[], as = at) =>
        C.outcomesPublished(w.determinations, TIPS, carried_, as);
      assert.deepEqual(publishes([first.carried], { ...at, edition: 9 }), { ok: false, code: "edition_unknown" });
      assert.deepEqual(publishes([first.carried], theirs), { ok: false, code: "carried_unknown" });
      for (let i = 0; i < 2; i += 1) assert.deepEqual(publishes([first.carried]), { ok: true, value: true });
      assert.deepEqual(await waiting(), [[second.carried, false]]);
    },
});
