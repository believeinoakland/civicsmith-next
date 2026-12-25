// What the first shelf owes, worked out at each reading: conflicts found since signing, what else a signing today would
// have to disclose, what answers each, and what could not be looked for.
import assert from "node:assert/strict";
import { readVersion } from "@civicsmith/slice-citing";
import { flagCandidate, sayHowTheyDiffer, sayOneIsWrong } from "@civicsmith/slice-contradiction-acts";
import { casesObject } from "@civicsmith/workers-test/cases";
import { publish } from "@civicsmith/world-docket/cases";
import * as C from "../../contract.ts";
import { DAY, MINE, MINUTES, OFFICE, outcome, PAGE, published, response, TIPS, type World, world } from "./support.ts";

const REASON = "They cannot both be so.";
const claimOf = (question: string) => ({ claim: { question, version: "first" } }) as const;
/** Has a member say that a case's finding conflicts with another claim of the team's. */
async function conflicting(w: World, question: string, claim = "The lease was put to a vote") {
  const other = await w.claimed("vote", claim, `The clerk's note: ${claim}.\n`);
  await w.settle();
  const args = { a: claimOf(question), b: claimOf(other.question), reason: REASON };
  return { other, candidate: (await w.done("ann", flagCandidate, args)).candidate };
}
const conflicts = async (w: World, of: string) =>
  (await w.owed(of)).items.filter((one) => one.owes === "contradiction");
const disclosing = (of: string, over: object = {}) =>
  ({
    place: "disclosure",
    case: of,
    edition: 1,
    says: "Another record of the team's says otherwise.",
    drafted: null,
    document: null,
    answers: null,
    ...over,
  }) as C.ListingAsked;

export const Cases = casesObject({
  // canon:8p0q9n — The first shelf has a required core, each item a task for the project's owner until done
  // canon:ar00xf — A tension found after publication leaves the signed edition as it is
  "a conflict found on a finding since it was signed is owed at once, until an entry discloses it or it ends": async (
    state,
    env,
  ) => {
    const w = await world(state, env);
    const { case: of, finding } = await published(w);
    w.clock.advance(DAY);
    const { candidate, other } = await conflicting(w, finding.question);
    const owed = {
      case: of,
      owes: "contradiction",
      edition: 1,
      finding: finding.question,
      candidate,
      standing: "in_tension",
      otherLimited: false,
    };
    // No consumer has heard of it yet, and it is owed all the same.
    const [first] = await conflicts(w, of);
    const { since, ...said } = first as C.Owed;
    assert.deepEqual(said, owed);
    await w.settle();
    assert.deepEqual(await conflicts(w, of), [{ ...owed, since }]);
    assert.deepEqual(await w.told(), [["docket_owes", "contradiction_found"]]);

    const answers = { finding: finding.question, candidate };
    const elsewhere = { finding: other.question, candidate };
    assert.equal(await w.refused("bo", C.prepareEntry, disclosing(of, { answers: elsewhere })), "nothing_owed");
    assert.equal(await w.refused("bo", C.prepareEntry, disclosing(of, { answers: { late: "x" } })), "nothing_owed");
    const drafted = { draft: `draft-${"b".repeat(32)}`, edited: false } as const;
    const placed = await w.place(disclosing(of, { answers, drafted }));
    assert.deepEqual(await conflicts(w, of), []);
    const [placing] = (await w.done("dee", C.placings, { case: of, ...PAGE })).items;
    assert.deepEqual([placing?.place, placing?.drafted], ["disclosure", drafted]);
    await w.place({ place: "take_back", case: of, entry: placed.entry, reason: "It was worded badly." });
    assert.deepEqual(await conflicts(w, of), [{ ...owed, since }], "what it answered is owed again");
    await w.done("ann", sayOneIsWrong, { candidate, wrong: "b", reason: "The note is of another lease." });
    assert.deepEqual(await conflicts(w, of), []);
  },

  // canon:8p0q9n — The first shelf has a required core, each item a task for the project's owner until done
  // canon:h8z6wy — A court order's hold ends only by a later order's signed docket entry, which names the order it ends and what it ends it for
  "a conflict found while an order withholds the edition is owed once a later order ends that": async (state, env) => {
    const w = await world(state, env);
    const { case: of, finding } = await published(w);
    const document = await w.fetched("order", "It is ordered.\n");
    const enter = async (order: C.OrderAsked["order"], says: string) => {
      const asked = { place: "court_order", case: of, editions: 1, document, origin: null, carries: false } as const;
      const signed = await w.signed({ ...asked, order, says, drafted: null, filing: null });
      return (await w.done("bo", C.enterCourtOrder, signed)).entry;
    };
    w.clock.advance(DAY);
    const sealed = await enter({ effect: "seal", parts: [{ part: "edition" }] }, "A judge ordered it withheld.");
    const { candidate } = await conflicting(w, finding.question);
    await w.settle();
    assert.deepEqual(await conflicts(w, of), []);
    await enter({ effect: "unseal", order: sealed, parts: null }, "The judge ended it.");
    assert.deepEqual(
      (await conflicts(w, of)).map((one) => one.owes === "contradiction" && one.candidate),
      [candidate],
    );
  },

  // canon:w6sevv — A conflict with a hidden project that remains at publication is stated and highlighted, never naming it
  "a side the owner may not see is owed as one conflict with a record not shown, and tells nothing of what it is":
    async (state, env) => {
      const w = await world(state, env);
      const { case: of, finding } = await published(w);
      w.clock.advance(DAY);
      const other = await w.claimed("vote", "The lease was put to a vote", "The clerk's note on the vote.\n");
      const { digest } = await w.done("ann", readVersion, { question: other.question, version: "first" });
      const on = { version: "first", digest, claim: "The lease was put to a vote", by: "ann" };
      await w.draw(MINE, other.question, true, on);
      await w.settle();
      const b = { conclusion: { question: other.question, project: MINE } } as const;
      const { candidate } = await w.done("ann", flagCandidate, { a: claimOf(finding.question), b, reason: REASON });
      const [owed, ...rest] = await conflicts(w, of);
      assert.ok(owed?.owes === "contradiction" && rest.length === 0);
      assert.deepEqual([owed.candidate, owed.standing, owed.otherLimited], [null, "unseen", false]);
      assert.ok(!JSON.stringify([owed, await w.items("bo")]).includes(candidate));
      assert.ok(!JSON.stringify(await w.items("bo")).includes(MINE));
      const answers = { finding: finding.question, candidate: null };
      const asked = disclosing(of, { answers });
      assert.equal((await w.done("bo", C.prepareEntry, asked)).told.otherLimited, true);
      await w.place(asked);
      assert.deepEqual(await conflicts(w, of), []);
      // To an owner who sees both sides it is named, with that not every member may.
      w.here.owners.set(TIPS, ["ann", "bo"]);
      const seen = (await w.owed(of, "ann")).items.filter((one) => one.owes === "contradiction");
      assert.deepEqual(
        seen.map((one) => one.owes === "contradiction" && [one.candidate, one.otherLimited]),
        [[candidate, true]],
      );
    },

  // canon:1a89rd — A finding with an unresolved record contradiction may be published; publication discloses and never blocks
  "what an edition disclosed as it was signed is not owed when it changes after": async (state, env) => {
    const w = await world(state, env);
    const finding = await w.claimed("lease", "The lease was approved without a vote", MINUTES);
    const { other, candidate } = await conflicting(w, finding.question);
    const at = "2026-12-22T09:30:00Z";
    const sides = [
      { at: { to: "finding", finding: "lease" }, says: finding.claim },
      { at: { to: "finding", finding: "vote" }, says: other.claim },
    ];
    const disclosed = {
      findings: ["lease"],
      acknowledged: { by: { level: "name", name: "ann-lee" }, at },
      publisherSays: null,
      standing: "in_tension",
      sides,
    };
    const edition = await publish(w, {
      project: TIPS,
      findings: [
        { ...finding, office: OFFICE },
        { ...other, key: "vote" },
      ],
      over: () => ({ contradictions: [disclosed as never] }),
    });
    w.clock.advance(DAY);
    // A second one, which nothing disclosed.
    const { candidate: second } = await conflicting(w, finding.question, "The Board voted in March");
    await w.done("ann", sayHowTheyDiffer, {
      candidate,
      respects: [{ respect: "time_or_occasion", accepted: null, shownBy: [] }],
      words: "They speak of two days.",
      said: { a: null, b: null },
    });
    await w.settle();
    assert.deepEqual(
      (await conflicts(w, edition.case))
        .filter((one) => one.owes === "contradiction" && one.finding === finding.question)
        .map((one) => one.owes === "contradiction" && one.candidate),
      [second],
    );
  },

  // canon:8ghvb1 — Undetermined is a first-class answer
  "what the package that checks a case gives is owed until an entry answers it; unfilled or failing, that is said":
    async (state, env) => {
      const w = await world(state, env);
      const { case: of } = await published(w);
      assert.deepEqual(await w.owed(of), { items: [], next: null, untold: ["other_disclosures"] });
      const since = "2026-12-22T09:30:00.000Z" as never;
      const late = { key: "tie:1", code: "undeclared_tie" as never, values: { member: "team" }, since };
      let gives: readonly C.LateDisclosure[] | null | "fails" = [late];
      const asked: unknown[] = [];
      const reader: C.LateDisclosures = async (ctx, edition) => {
        asked.push([ctx.caller, edition]);
        if (gives === "fails") throw new Error("it can't be read");
        return gives;
      };
      assert.deepEqual(C.registerLateDisclosures(w.docket, reader), { ok: true, value: true });
      assert.deepEqual(C.registerLateDisclosures(w.docket, reader), { ok: false, code: "late_disclosures_registered" });
      const owed = { case: of, since, owes: "late", edition: 1, late };
      assert.deepEqual(await w.owed(of), { items: [owed], next: null, untold: [] });
      assert.deepEqual(asked[0], ["bo", { case: of, edition: 1 }]);
      const [item] = await w.items("bo");
      assert.deepEqual([item?.summary.code, item?.summary.values.code], ["late_disclosure", "undeclared_tie"]);
      await w.place(disclosing(of, { answers: { late: "tie:1" } }));
      assert.deepEqual((await w.owed(of)).items, []);
      gives = null;
      assert.deepEqual((await w.owed(of)).untold, ["other_disclosures"]);
      gives = "fails";
      assert.deepEqual((await w.owed(of)).untold, ["other_disclosures"]);
    },

  // canon:8p0q9n — The first shelf has a required core, each item a task for the project's owner until done
  "an owner is told of every case they own and no other, a page at a time": async (state, env) => {
    const w = await world(state, env);
    const one = await published(w);
    const two = await publish(w, { project: TIPS, title: "Another", findings: [{ ...one.finding, office: OFFICE }] });
    for (const [i, edition] of [one, two, one].entries())
      await w.filed(response(edition), { document: await w.read(`Letter ${"i".repeat(i + 1)} of the Port's.\n`) });
    await w.filed(outcome(one), null);
    const { items } = await w.owed();
    assert.deepEqual(new Set(items.map((each) => each.case)), new Set([one.case, two.case]));
    assert.equal(items.length, 3, "an outcome is never owed");
    const first = await w.done("bo", C.docketOwes, { case: null, after: null, limit: 2 });
    const rest = await w.done("bo", C.docketOwes, { case: null, after: first.next, limit: 2 });
    assert.deepEqual([...first.items, ...rest.items], items);
    assert.equal(rest.next, null);
    assert.deepEqual((await w.owed(null, "cy")).items, []);
    const page = { after: null, limit: 5 };
    assert.equal(await w.refused("cy", C.docketOwes, { case: one.case, ...page }), "not_an_owner");
    assert.equal(await w.refused("bo", C.docketOwes, { case: "CASE-x", ...page }), "case_unknown");
    assert.equal(await w.refused("bo", C.docketOwes, { case: null, after: "no", limit: 5 }), "position_malformed");
    assert.equal(await w.refused("unsigned", C.docketOwes, { case: null, ...page }), "not_a_session");
    assert.equal(await w.refused("run", C.docketOwes, { case: null, ...page }), "class_refused");
  },
});
