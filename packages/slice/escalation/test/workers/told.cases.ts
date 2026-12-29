// What members are told, what a case's record of actions and the timeline are given, and what is told of a removal.
import assert from "node:assert/strict";
import { type Id, instantAt } from "@civicsmith/kernel-grammar";
import * as store from "@civicsmith/kernel-store";
import { type FindingAsked, type HeldCases, readDetermination, reevaluate } from "@civicsmith/slice-determinations";
import { casesObject } from "@civicsmith/workers-test/cases";
import { putBack, takeCopy } from "@civicsmith/workers-test/copies";
import { DAY, MINE, project, TIPS, type Who, type World } from "@civicsmith/world";
import { limit } from "@civicsmith/world/intake-capture";
import { preparedOf } from "@civicsmith/world-actions";
import { OFFICE } from "@civicsmith/world-determinations/cases";
import {
  ESCALATION_PACKAGE,
  escalationActs,
  escalationsExpungedUnderHold,
  escalationTimeline,
  expungeFromEscalation,
  readEscalation,
  takeUpEscalation,
} from "../../contract.ts";
import { answered, attached, judged, recorded, said, started, takenBack } from "./actions.ts";
import {
  type Breach,
  breach,
  breathe,
  changed,
  ended,
  harmless,
  heldIn,
  inTheWay,
  judgedAnew,
  noOneGave,
  open,
  publishedIn,
  tellable,
  undone,
  wrote,
} from "./breaches.ts";
import { escalationsOf, world } from "./world.ts";

type Edition = { readonly case: string; readonly edition: number };
/** The case that the held finding is of is published. */
const cameOut = (w: World, places: { n: number }, as: Edition) =>
  reads(w, places, () => ({ is: "published", as }) as never);
const PREPARED = "PREP-2026-aaaaaaaaaaaaaaaa";
const OTHER = "PREP-2026-bbbbbbbbbbbbbbbb";
/** Each prepared case stands otherwise from now on, and whatever rests on one is told. */
const reads = async (w: World, places: { n: number }, stands: HeldCases["stands"]) => {
  const { held } = preparedOf(w);
  const place = ++places.n;
  const at = instantAt(w.clock.now(), "second");
  const moved = [PREPARED, OTHER].map((preparation) => ({ preparation: preparation as Id<string>, at }));
  preparedOf(w).held = {
    ...held,
    stands,
    movedAfter: (_project, after) => ({ moved: (after ?? 0) < place ? moved : [], next: place }),
  };
  await breathe();
  await w.settle();
};
/** A member looks at a breach again, and every outcome stands. */
const lookedAt = async (w: World, determination: string, findings: readonly FindingAsked[] | null = null) => {
  await breathe();
  const { seen } = (await w.done("ann", readDetermination, { determination })).determination;
  await w.done("ann", reevaluate, { determination, seen, findings, reason: wrote("It still stands.") });
};
/** A breach that rests on a held finding of a case that does come out: with that finding, and the edition that has it. */
async function heldBreach(w: World, project: Id<string>): Promise<{ readonly one: Breach; readonly as: Edition }> {
  const made = await breach(w, project);
  const out = (await publishedIn(w, project)) as Edition & { readonly finding: string };
  const as = { case: out.case, edition: out.edition };
  const one = { ...made, question: out.finding };
  const { findings } = preparedOf(w).held;
  preparedOf(w).held = {
    ...preparedOf(w).held,
    findings: (ctx, of, asked) => {
      const { held, untold } = findings(ctx, of, asked === out.finding ? made.question : asked);
      return asked === out.finding
        ? { held: held.map((each) => ({ ...each, as, finding: out.finding }) as never), untold }
        : { held, untold };
    },
  };
  await lookedAt(w, one.determination, [heldIn(one)]);
  return { one, as };
}
const isHeldAgain = (w: World) => {
  preparedOf(w).held = { ...preparedOf(w).held, stands: () => ({ is: "held" }) };
};
const toEach = (...members: readonly Who[]) => members.map((member) => ({ to: "member", member }));
const both = { publish: "noncompliant", vote: "noncompliant" } as const;

export const Cases = casesObject({
  // canon:62dj9f — Which escalation acts are public in a published record of actions, and evidence-seeking actions shown as context
  // canon:nnqd0j — A published record of actions shows "stopped pursuing" with its date, the reason staying inside
  // canon:kx7enk — An escalation can end with "no breach", which says what the evidence now shows, by what, and since when
  // canon:m6s7s4 — Holding has no time limit, is shown as a state, and nothing of it is public
  // canon:k8qf1p — A counsel matter is a project of its own, seen only by its members, never published or used as evidence
  "a case is given what the team did outwardly once the breach may be told of, and is told of each change, though it was undone":
    async (state, env) => {
      const w = world(state, env);
      const { one, as } = await heldBreach(w, TIPS);
      await tellable(w, one.determination, one.norm, one.vote);
      const { read, sees, movedAfter } = escalationActs(escalationsOf(w));
      const places = { n: 0 };
      let after = movedAfter(TIPS, null)?.next ?? assert.fail();
      const isMoved = () => {
        const now = movedAfter(TIPS, after) ?? assert.fail();
        after = now.next;
        return now.moved;
      };
      let ctx = await w.as("ann");
      const told = () => (read(ctx, TIPS) ?? assert.fail()).map(({ act }) => [act.is, act.when?.value]);
      const words = () => (read(ctx, TIPS) ?? assert.fail()).map(({ act }) => act.what);

      let at = await answered(w, await open(w, one.determination), "notification");
      assert.deepEqual([told(), isMoved()], [[], false]);
      const mayTell = async () => [
        ...[ctx, await w.as("dee"), null].flatMap((asks) => sees(asks, TIPS, [at.escalation])),
        ...[ctx, null].flatMap((asks) => sees(asks, MINE, [at.escalation])),
      ];
      assert.deepEqual(await mayTell(), [true, false, false, false, false]);
      // Looks at the breach that left it resting on what is held move nothing; one that didn't, between two, does.
      for (const _ of ["once", "again"]) await lookedAt(w, one.determination);
      assert.deepEqual([told(), isMoved()], [[], false]);
      await lookedAt(w, one.determination, [await publishedIn(w, TIPS)]);
      await lookedAt(w, one.determination, [heldIn(one)]);
      assert.deepEqual([told(), isMoved(), isMoved()], [[], true, false]);
      // It reads public as soon as its case is, before that is told of the breach, and moves once for both.
      const { held } = preparedOf(w);
      preparedOf(w).held = { ...held, stands: () => ({ is: "published", as }) as never };
      // Another call, since what one has worked out it finds again until anything is written.
      ctx = await w.as("ann");
      assert.deepEqual([told().length, isMoved()], [2, true]);
      await cameOut(w, places, as);
      assert.equal(isMoved(), false);
      const two = [
        ["escalation", "2026-12-22"],
        ["escalation", "2026-12-22"],
      ];
      assert.deepEqual([told(), isMoved()], [two, false]);
      assert.equal(movedAfter(TIPS, null)?.expunged, false);
      assert.deepEqual(await mayTell(), [true, false, true, false, false]);
      assert.ok(read(ctx, TIPS)?.every(({ action }) => action === at.escalation));
      assert.ok(words().every((what) => what.includes(OFFICE)));

      // What the team only plans is told by nothing, nor is an action of another project, nor what is kept inside.
      const notice = await started(w, one);
      at = await attached(w, at, notice);
      const hidden = await started(w, one, { project: MINE });
      await recorded(w, hidden, "sent", "2026-12-02");
      at = await attached(w, at, hidden);
      assert.deepEqual([told(), isMoved()], [two, false]);
      const letter = await recorded(w, notice, "sent", "2026-12-01");
      assert.deepEqual([told().length, isMoved()], [3, true]);
      const again = await recorded(w, notice, "sent", "2026-12-03");
      await takenBack(w, notice, again);
      await recorded(w, notice, "received", "2026-12-04");
      assert.deepEqual([told().length, isMoved()], [3, false]);
      const before = JSON.stringify(read(ctx, TIPS));
      for (const confidential of [true, false]) await said(w, notice, "confidential", { confidential });
      assert.deepEqual([JSON.stringify(read(ctx, TIPS)), isMoved()], [before, true]);
      await takenBack(w, notice, letter);
      assert.deepEqual([told(), isMoved()], [two, true]);
      await recorded(w, notice, "sent", "2026-12-01");
      assert.deepEqual([told().length, isMoved()], [3, true]);

      at = await changed(w, await changed(w, at, "suspend"), "resume");
      assert.deepEqual([told().length, isMoved()], [3, false]);
      await w.pass(DAY);
      at = await changed(w, at, "stop");
      const stopped = read(ctx, TIPS)?.at(-1)?.act;
      assert.deepEqual(
        [stopped?.is, stopped?.when?.value, stopped && "reason" in stopped && stopped.reason, isMoved()],
        ["stopped_pursuing", "2026-12-23", null, true],
      );
      at = await changed(w, at, "reopen");
      assert.equal(isMoved(), true);

      // Judged anew on what is held only, nothing of it is public until that comes out too.
      isHeldAgain(w);
      let last = await judgedAnew(w, one, both);
      assert.deepEqual([told(), isMoved()], [[], true]);
      await cameOut(w, places, as);
      const all = JSON.stringify(read(ctx, TIPS));
      assert.deepEqual([told().length, isMoved()], [5, true]);
      isHeldAgain(w);
      last = await judgedAnew(w, one, both, "ann", last);
      await cameOut(w, places, as);
      assert.deepEqual([JSON.stringify(read(ctx, TIPS)), isMoved()], [all, true]);

      isHeldAgain(w);
      last = await judgedAnew(w, one, { publish: "compliant", vote: "compliant" }, "ann", last);
      await tellable(w, last, one.norm, one.vote);
      await w.pass(DAY);
      ({ escalation: at } = await w.done("ann", readEscalation, { escalation: at.escalation }));
      await ended(w, at, "no_breach");
      assert.deepEqual([told(), isMoved()], [[], true]);
      // What it ended on is replaced since, and comes out only then.
      await tellable(w, await judgedAnew(w, one, both, "ann", last), one.norm, one.vote);
      await w.settle();
      assert.deepEqual([told(), isMoved()], [[], false]);
      await cameOut(w, places, as);
      const end = read(ctx, TIPS)?.at(-1)?.act;
      assert.deepEqual([end?.is, end?.when?.value, isMoved()], ["escalation", "2026-12-24", true]);
      assert.ok(end?.what.includes("2026-12-23"), "it says since when the evidence had shown none");
      const said_ = JSON.stringify(read(ctx, TIPS));
      for (const inside of ["So we stop it.", "We looked again.", one.norm, "complied", "broke", "a breach of"])
        assert.ok(!said_.includes(inside), inside);

      assert.equal(read(await w.as("dee"), TIPS), null);
      w.here.projects.set(TIPS, project(["ann"], ["bo"], { counsel: true }));
      assert.deepEqual([told(), sees(null, TIPS, [at.escalation])], [[], [false]]);
    },

  // canon:4v8k5m — A held check is void as soon as anything it covered changes
  // canon:m6s7s4 — Holding has no time limit, is shown as a state, and nothing of it is public
  "an escalation that was public only between two questions has moved, and one that never was has not": async (
    state,
    env,
  ) => {
    const w = world(state, env);
    const { read, movedAfter } = escalationActs(escalationsOf(w));
    const ctx = await w.as("ann");
    const places = { n: 0 };
    const told = (project: Id<string>) => (read(ctx, project) ?? assert.fail()).length;
    const asked = (project: Id<string>) => {
      let after = movedAfter(project, null)?.next ?? assert.fail();
      return () => {
        const now = movedAfter(project, after) ?? assert.fail();
        after = now.next;
        return now.moved;
      };
    };

    const { one, as } = await heldBreach(w, TIPS);
    await tellable(w, one.determination, one.norm, one.vote);
    await lookedAt(w, one.determination);
    await open(w, one.determination);
    const isMoved = asked(TIPS);
    // A check that can't be read for a while leaves the breach undetermined, and it comes back by itself.
    for (const is of ["unread", "held", "unread", "held"]) {
      await w.pass(1000);
      await reads(w, places, () => (is === "held" ? { is } : null));
    }
    assert.deepEqual([told(TIPS), isMoved()], [0, false]);
    const { findings } = preparedOf(w).held;
    preparedOf(w).held = {
      ...preparedOf(w).held,
      findings: (...of) => {
        const { held, untold } = findings(...of);
        return { held: held.flatMap((each) => [each, { ...each, preparation: OTHER as never }]), untold };
      },
    };
    // Of two held findings one comes out, and nothing is public until the other does.
    await judgedAnew(w, one, both, "ann", one.determination, [heldIn(one), heldIn(one, OTHER)]);
    await reads(w, places, (_, preparation) =>
      preparation === OTHER ? { is: "held" } : ({ is: "published", as } as never),
    );
    assert.deepEqual([told(TIPS), isMoved()], [0, false]);
    await cameOut(w, places, as);
    assert.deepEqual([told(TIPS), isMoved()], [1, true]);

    // Opened when its breach was public, and judged anew on what is held before anybody asked again.
    isHeldAgain(w);
    const other = await breach(w, MINE);
    const last = await judgedAnew(w, other, both, "ann", other.determination, [await publishedIn(w, MINE)]);
    await tellable(w, last, other.norm, other.vote);
    const isTheirsMoved = asked(MINE);
    await w.pass(1000);
    await open(w, last);
    assert.equal(told(MINE), 1);
    await judgedAnew(w, other, both, "ann", last);
    assert.deepEqual([told(MINE), isTheirsMoved(), isTheirsMoved()], [0, true, false]);
  },

  // canon:62dj9f — Which escalation acts are public in a published record of actions, and evidence-seeking actions shown as context
  // canon:7tkt9r — That a rule was broken stands in a letter, a filing, a case or a counsel packet only as Civicsmith's own statement, taken whole from a live determination, or as a proposed determination that a member agreed to
  // canon:4v8k5m — A held check is void as soon as anything it covered changes
  "nothing of an escalation is public while what the evidence shows can't be given outside, nor of its end while what settled any rule can't":
    async (state, env) => {
      const w = world(state, env);
      const { read, movedAfter } = escalationActs(escalationsOf(w));
      const ctx = await w.as("ann");
      const told = (project: Id<string>) => (read(ctx, project) ?? assert.fail()).map(({ act }) => act.what);
      const asked = (project: Id<string>) => {
        let after = movedAfter(project, null)?.next ?? assert.fail();
        return () => {
          const now = movedAfter(project, after) ?? assert.fail();
          after = now.next;
          return [told(project).length, now.moved];
        };
      };
      const one = await breach(w);
      const published = [await publishedIn(w, TIPS)];
      let last = await judgedAnew(w, one, both, "ann", one.determination, published);
      let at = await open(w, last);
      const now = asked(TIPS);
      // Nobody said who gave the papers, so they may not stand outside; one rule of which they may is enough.
      assert.deepEqual(now(), [0, false]);
      await tellable(w, last, one.norm);
      assert.deepEqual(
        [now(), now()],
        [
          [1, true],
          [1, false],
        ],
      );
      // What the evidence shows of the other goes to and fro: whether anything was public all along isn't told.
      last = await judgedAnew(w, one, { publish: "noncompliant", vote: "compliant" }, "ann", last, published);
      last = await judgedAnew(w, one, both, "ann", last, published);
      assert.deepEqual(
        [now(), now()],
        [
          [1, true],
          [1, false],
        ],
      );

      const papers = [await undone(w, one, one.norm, last), await undone(w, one, one.vote, last, "2026-08-05")];
      await harmless(w, last, one.norm);
      ({ escalation: at } = await w.done("ann", readEscalation, { escalation: at.escalation }));
      await ended(w, at, "restored");
      assert.deepEqual(now(), [0, true]);
      for (const { document } of papers) {
        assert.equal(told(TIPS).length, 0);
        await noOneGave(w, document);
      }
      assert.deepEqual(now(), [2, true]);
      assert.deepEqual(told(TIPS), [
        `We opened an escalation with ${OFFICE}`,
        `Our escalation with ${OFFICE} ended: all that there was to put right had been put right, and its consequences were addressed`,
      ]);

      // Of two rules cleared, one by a paper that is limited to the project itself.
      const other = await breach(w, MINE);
      const theirs = [await publishedIn(w, MINE)];
      let next = await judgedAnew(w, other, both, "ann", other.determination, theirs);
      let it = await open(w, next);
      next = await judgedAnew(w, other, { publish: "compliant", vote: "compliant" }, "ann", next, theirs);
      await tellable(w, next, other.norm, other.vote);
      ({ escalation: it } = await w.done("ann", readEscalation, { escalation: it.escalation }));
      await ended(w, it, "no_breach");
      assert.deepEqual(told(MINE), [
        `We opened an escalation with ${OFFICE}`,
        `Our escalation with ${OFFICE} ended: since 2026-12-22 the evidence had shown that there was no breach. What was looked at: the vote before the contract was signed (not looked at: whether the Town Clerk kept a copy of the contract)`,
      ]);
      const { norms } = (await w.done("ann", readDetermination, { determination: next })).determination;
      const vote = norms.find(({ norm }) => norm === other.vote)?.answers ?? [];
      const minutes = vote
        .find(({ question }) => question === "approved_first")
        ?.laid.find(({ is }) => is === "stands");
      await limit(w, minutes?.documents[0]?.document ?? "", [MINE]);
      assert.deepEqual([await inTheWay(w, next, other.norm), told(MINE)], [[], []]);
    },

  // canon:nrznn4 — A met trigger proposes the next stage, and a member advances or declines it with a reason; the protocol never advances itself
  // canon:0rc6yv — A To-do is addressed to somebody or honestly unassigned, and its refusal says who it is with
  // canon:149fhq — Any member who can see an item may take it up by one act, which routes its to-dos to them
  // canon:2bsz3c — No answer names material the member may not see, and the bell counts the member's open items
  "one To-do asks for each stage proposed on what no decline answers, of whoever may see what met it": async (
    state,
    env,
  ) => {
    const w = world(state, env);
    const one = await breach(w);
    const items = async (who: Who = "ann") => {
      await breathe();
      return (await w.items(who, ESCALATION_PACKAGE)).map(({ summary: { values }, basis, addressed }) => ({
        asks: [values.stage, values.other, values.since, values.days],
        rests: basis.rests.map(({ id }) => id),
        addressed,
      }));
    };
    let at = await open(w, one.determination);
    const first = { asks: ["notification", null, "2026-12-22", 0], rests: [one.determination] };
    assert.deepEqual(await items(), [{ ...first, addressed: toEach("ann") }]);
    assert.deepEqual(await items("bo"), await items());
    assert.deepEqual(await items("dee"), []);
    ({ escalation: at } = await w.done("bo", takeUpEscalation, { escalation: at.escalation }));
    assert.deepEqual((await items())[0]?.addressed, toEach("bo"));
    // Where neither takes part any more it is its owners', and where there is none, nobody's yet.
    w.here.projects.set(TIPS, project(["cy"], ["dee"]));
    assert.deepEqual((await items("dee"))[0]?.addressed, toEach("cy"));
    w.here.projects.set(TIPS, project([], ["dee"]));
    assert.equal((await items("dee"))[0]?.addressed, "nobody_yet");
    w.here.projects.set(TIPS, project(["ann"], ["bo"]));

    at = await answered(w, at, "notification", "decline");
    assert.deepEqual(await items(), []);
    at = await answered(w, at, "notification");
    const hidden = await started(w, one, { project: MINE });
    const letter = await recorded(w, hidden, "sent", "2026-12-20");
    at = await attached(w, at, hidden);
    // Whoever took it up doesn't see the action that met it, and isn't asked.
    const [asked] = await items();
    assert.deepEqual(asked, {
      asks: ["clock", null, "2026-12-22", 0],
      rests: [letter],
      addressed: toEach("ann"),
    });
    assert.deepEqual(await items("bo"), []);
    at = await changed(w, at, "suspend");
    assert.deepEqual(await items(), []);
    at = await answered(w, await changed(w, at, "resume"), "clock");

    await recorded(w, hidden, "received", "2026-12-21");
    ({ escalation: at } = await w.done("ann", readEscalation, { escalation: at.escalation }));
    at = await answered(w, at, "response_evaluation", "decline");
    assert.deepEqual(await items(), []);
    await w.pass(DAY);
    const second = await recorded(w, hidden, "received", "2026-12-23");
    assert.deepEqual(
      (await items()).map(({ asks, rests }) => [asks, rests]),
      [[["response_evaluation", null, "2026-12-23", 0], [second]]],
    );
    ({ escalation: at } = await w.done("ann", readEscalation, { escalation: at.escalation }));
    at = await judged(w, await answered(w, at, "response_evaluation"), "denied");
    assert.deepEqual((await items())[0]?.asks.slice(0, 2), ["legal_tools", "political_accountability"]);
    // The stage passed over stays on the page, and asks nobody.
    at = await answered(w, at, "legal_tools");
    assert.equal(at.edges.find(({ to }) => to === "political_accountability")?.proposed, true);
    assert.deepEqual(await items(), []);
  },

  // canon:xcmqr9 — The team's own acts and the record's own acts are not events, and are read beside world events in the "what we did" lane
  // canon:62dj9f — Which escalation acts are public in a published record of actions, and evidence-seeking actions shown as context
  "the timeline of the event or the office has what the team did to press it, as whoever asks may see it": async (
    state,
    env,
  ) => {
    const w = world(state, env);
    const one = await breach(w);
    const lane = escalationTimeline(escalationsOf(w));
    const kinds = async (over: string, who: Who = "ann", from: string | null = null, to: string | null = null) => {
      const answer = lane(await w.as(who), { over: [over as Id<string>], from, to });
      assert.ok(answer.ok);
      assert.ok(answer.value.every(({ lane, id }) => lane === "what_we_did" && id === at.escalation));
      return answer.value.map(({ kind }) => kind);
    };
    let at = await answered(w, await open(w, one.determination), "notification");
    at = await attached(w, at, await started(w, one, { project: MINE }));
    at = await changed(w, await changed(w, await changed(w, at, "suspend"), "resume"), "stop");
    await w.pass(DAY);
    at = await changed(w, at, "reopen");
    await judgedAnew(w, one, { publish: "compliant", vote: "compliant" });
    ({ escalation: at } = await w.done("ann", readEscalation, { escalation: at.escalation }));
    at = await ended(w, at, "no_breach");
    const all = ["opened", "advanced", "attached", "stop", "reopen", "no_breach"];
    assert.deepEqual([await kinds(one.event), await kinds(one.office)], [all, all]);
    const theirs = all.filter((kind) => kind !== "attached");
    assert.deepEqual(await kinds(one.event, "bo"), theirs);
    assert.deepEqual(await kinds(one.event, "bo", "2026-12-23", "2026-12-23"), ["reopen", "no_breach"]);
    assert.deepEqual([await kinds(one.event, "dee"), await kinds(one.norm)], [[], []]);
  },

  // canon:5qbxm3 — A litigation hold stops an expunging for confidentiality; one for the other three grounds proceeds, with the hold recorded on it
  // canon:j69h1r — An export carries every declared table by its export class, naming what travels without rows
  "what was removed under a hold is told once for each thing the hold was asked of, in a copy put back too": async (
    state,
    env,
  ) => {
    const w = world(state, env);
    const one = await breach(w);
    const at = await open(w, one.determination);
    const remove = (acts: readonly string[]) =>
      w.done("ann", expungeFromEscalation, {
        acts,
        ground: { ground: "unlawful_to_hold" },
        reason: "It names a child.",
      });
    w.here.hold = "nothing of ours";
    await remove([at.why.act]);
    const feed = (after: string | null, limit = 10, of = w) =>
      escalationsExpungedUnderHold(escalationsOf(of), after, limit);
    assert.deepEqual(feed(null), { removed: [], next: null });
    await changed(w, at, "stop");
    const second = await open(w, one.determination);
    w.here.hold = second.escalation;
    await remove([second.why.act]);
    const { removed, next } = feed(null, 1);
    assert.deepEqual(
      removed.map(({ over, project: of, ground, by, hold }) => [over, of, ground, by, hold]),
      [[second.escalation, TIPS, "unlawful_to_hold", "ann", "in_place"]],
    );
    assert.deepEqual(feed(next), { removed: [], next });
    const taken = takeCopy(store as never, state, w.store, ESCALATION_PACKAGE.name);
    await state.storage.sync();
    await state.storage.deleteAll();
    const again = world(state, env);
    await again.ready();
    await state.storage.sync();
    putBack(store as never, again.store, ESCALATION_PACKAGE.name, taken);
    await state.storage.sync();
    assert.deepEqual(feed(null, 10, again), { removed, next });
  },
});
