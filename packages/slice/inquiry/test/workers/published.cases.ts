// A question and the published record: a finding of a published case, a leg on one, and what becomes of either as an
// edition moves.
import assert from "node:assert/strict";
import { transact } from "@civicsmith/kernel-store";
import { casesObject } from "@civicsmith/workers-test/cases";
import * as C from "../../contract.ts";
import { place, publish, seal } from "./editions.ts";
import { ABOVE, actor, citing, inDocument, onQuestion, PARA, TIPS, text, value, type World, world } from "./support.ts";

const LEASE = "Was the harbor lease put to a vote?";
const reason = "The record changed.";
async function asked(w: World) {
  const paper = await w.read(text("The Board approved the lease.", "No vote was held."));
  const { question } = await w.open(LEASE, { about: [{ document: paper }] });
  const { leg } = await w.cite(question, inDocument(paper, PARA(0)));
  return { paper, question, leg };
}

export const Cases = casesObject({
  // canon:z7fmf4 — A published finding cannot be set down
  // canon:ddfese — A finding in a published case is reopened before it is divided or regrouped, and is never set down
  "a finding of a published case is never set down, and is reopened before it is changed": async (state, env) => {
    const w = await world(state, env);
    const { paper, question, leg } = await asked(w);
    const two = await w.cite(question, inDocument(paper, PARA(1)));
    const grounds = [{ label: "minutes", legs: [leg, two.leg], statement: null, drafted: null }];
    await w.done("ann", C.groupLegs, { question, seen: await w.seen(question), grounds, reason: null });
    const edition = await publish(w, { project: TIPS, question, papers: [paper] });
    const shown = await w.shown(question, "cy");
    assert.deepEqual([shown.published, shown.publishedIn], [true, [{ ...edition, deleted: false }]]);
    const aside = async () =>
      w.refused("ann", C.setQuestionAside, { question, seen: await w.seen(question), to: "dismissed", reason });
    const reword = async () =>
      w.refused("ann", C.rewordQuestion, {
        question,
        seen: await w.seen(question),
        words: "Who signed it?",
        reason,
        acknowledged: [],
        drafted: null,
      });
    const group = async () =>
      w.refused("ann", C.groupLegs, { question, seen: await w.seen(question), grounds: [], reason });
    const parts = [leg, two.leg].map((one) => ({
      question: `On ${one.slice(0, 4)}?`,
      drafted: null,
      about: [],
      legs: [one],
    }));
    const divide = async () =>
      w.refused("ann", C.divideQuestion, { question, seen: await w.seen(question), reason, parts, acknowledged: [] });
    assert.deepEqual(
      [await aside(), await reword(), await group(), await divide()],
      ["published_finding", "in_published_case", "in_published_case", "in_published_case"],
    );
    assert.equal(await w.refused("ann", C.withdrawLeg, { question, leg, reason }), "in_published_case");
    w.clock.advance(1000);
    await w.done("ann", C.reopenQuestion, { question, seen: await w.seen(question), reason, acknowledged: [] });
    assert.deepEqual(
      [await aside(), await reword(), await group(), await divide()],
      ["published_finding", "accepted", "accepted", "accepted"],
    );
  },
  // canon:656z9m — A finding that rests on another finding or a published case inherits that strength as one leg
  // canon:39qx6c — A superseded case leaves everything that cited it needing re-evaluation
  // canon:a7tmjt — The flag is cleared only by a recorded re-evaluation
  "a leg on a published edition takes its strength, and a new edition flags the question until it is answered": async (
    state,
    env,
  ) => {
    const w = await world(state, env);
    const { paper, question } = await asked(w);
    const first = await publish(w, { project: TIPS, question, papers: [paper] });
    const above = await w.open("Is the lease void?");
    const target = { kind: "published_case", ...first, finding: question };
    const { leg, inherits } = await w.cite(above.question, { target });
    assert.equal(inherits?.strength.capture.letter, "B");
    const wrong = {
      rests: { target: { ...target, edition: 7 } },
      question: above.question,
      role: "supports",
      stated: { capture: null, connection: null },
      hunch: false,
      note: null,
      drafted: null,
      limited: false,
    } as const;
    assert.equal(await w.refused("ann", C.citeLeg, wrong), "target_unknown");
    await w.settle();
    const ctx = await w.as("ann");
    assert.deepEqual(C.flagOf(w.inquiries, ctx, above.question), { ok: true, value: null });

    w.clock.advance(1000);
    await publish(
      w,
      { project: TIPS, question, papers: [paper, "INFO-2026-0000000000000001" as typeof paper] },
      first.case,
    );
    await w.settle();
    const flag = value(C.flagOf(w.inquiries, ctx, above.question));
    assert.ok(flag !== null);
    const event = flag.events.find((one) => one.source === first.case);
    assert.deepEqual(
      [event?.cause, event?.edition, event?.through.map((one) => one.leg)],
      ["upstream_retraction", { at: first, became: "superseded" }, [leg]],
    );
    const [shown] = (await w.shown(above.question)).basis.legs;
    assert.deepEqual(
      shown?.conditions.map((one) => one.what),
      ["superseded"],
    );

    const seen = await w.seen(above.question);
    const by = { producedBy: { component: ABOVE.name, version: "1.0.0" }, actor: actor("ann") };
    const settle = (stamp: string) =>
      transact(w.aboveStore, by, (tx) => C.settleFlag(w.inquiries, tx, ctx, above.question, stamp, "REV-0001"));
    assert.deepEqual(settle("old"), { ok: false, code: "flag_moved" });
    assert.equal(settle(flag.stamp).ok, true);
    assert.deepEqual(settle(flag.stamp), { ok: false, code: "flag_moved" });
    assert.deepEqual(
      [C.flagOf(w.inquiries, ctx, above.question), await w.seen(above.question)],
      [{ ok: true, value: null }, seen],
    );

    await seal(w, first.case, [{ part: "edition" }]);
    await w.settle();
    const again = value(C.flagOf(w.inquiries, ctx, above.question));
    assert.equal(again?.events[0]?.edition?.became, "withheld");
  },
  // canon:0ntazy — A confidential source's grade in a published case cannot equal a named source's
  "a chain names every finding and leg, with whether the caller may see it, and reads as published for the public":
    async (state, env) => {
      const w = await world(state, env);
      const { question, leg } = await asked(w);
      const secret = await w.open("What was I told?", { project: TIPS });
      await w.cite(secret.question, onQuestion(question));
      const read = async (audience: "team" | "public", version: string | null = null) =>
        C.chainOf(w.inquiries, await w.as("bo"), {
          question: secret.question,
          version,
          stands: new Map(),
          audience,
          credits: [],
        });
      const chain = value(await read("team"));
      assert.deepEqual([...chain.findings.keys()], [secret.question, question]);
      assert.deepEqual(
        [chain.whole, chain.seen, chain.findings.get(question)?.legs.map((one) => [one.leg, one.seen])],
        [true, true, [[leg, true]]],
      );
      assert.deepEqual(await read("team", "none"), { ok: false, code: "version_unknown" });
      assert.equal((await read("public")).ok, true);
    },

  // canon:q990ap — A leg on an edition since deleted is undetermined until a member cites something else
  // canon:t5w5rx — What a court order names is no longer shown in any edition or docket that carries it, and each says that an order did it
  "a leg on an edition counts as that froze it once withdrawn, and is undetermined once withheld or deleted": async (
    state,
    env,
  ) => {
    const w = await world(state, env);
    const { paper, question } = await asked(w);
    await w.attest(paper, PARA(0));
    const read = async (on: string) => {
      const [leg] = (await w.shown(on)).basis.legs;
      const { axes } = await w.done("ann", C.strengthOf, { question: on, version: null, asPublished: false });
      return [leg?.conditions.map((one) => [one.what, one.since !== null]), axes.capture.letter ?? axes.capture.state];
    };
    const cited = async (above: string) => {
      const edition = await publish(w, { project: TIPS, question, papers: [paper] });
      const { question: on } = await w.open(above);
      const target = { kind: "published_case", ...edition, finding: question };
      await w.cite(on, { target });
      assert.deepEqual(await read(on), [[], "B"]);
      return { of: edition.case, on, target };
    };
    const withdrawn = await cited("Is the lease void?");
    await place(w, withdrawn.of, { kind: "withdrawal", shelf: "listed", reason });
    assert.deepEqual(await read(withdrawn.on), [[["edition_withdrawn", true]], "B"]);
    const withheld = await cited("Must the pier be given back?");
    await seal(w, withheld.of, [{ part: "edition" }]);
    assert.deepEqual(await read(withheld.on), [[["edition_withheld", true]], "undetermined"]);
    const deleted = await cited("Who signed the lease?");
    await place(w, deleted.of, { kind: "deletion", shelf: "listed", ground: { is: "unlawful_to_hold" }, reason });
    assert.deepEqual(await read(deleted.on), [[["edition_deleted", true]], "undetermined"]);
    const { question: other } = await w.open("Who else signed?");
    const args = citing(other, { target: deleted.target });
    assert.equal(await w.refused("ann", C.citeLeg, args), "target_retired");
    // The question itself can be cited in the edition's place, and counts as it stands.
    await w.cite(other, onQuestion(question));
    assert.deepEqual(await read(other), [[], "B"]);
  },
});
