// What leaves for good: words expunged, a document that goes with all said of it, what a purge clears, and what a copy
// put back works out again.
import assert from "node:assert/strict";
import { expungeDocument, limitToProjects } from "@civicsmith/intake-withholding";
import * as kernelStore from "@civicsmith/kernel-store";
import { recordObservation, withdrawObservation } from "@civicsmith/slice-content";
import { withdrawFact } from "@civicsmith/substrate-money";
import { casesObject } from "@civicsmith/workers-test/cases";
import { takeCopy } from "@civicsmith/workers-test/copies";
import * as C from "../../contract.ts";
import {
  asked,
  CONFIDENTIAL,
  DAY,
  DIFFERS,
  DUES,
  id,
  MINE,
  PAGE,
  TIPS,
  UNLAWFUL,
  type World,
  world,
} from "./support.ts";

const LEAK = "the clerk's own illness";
const expunge = (candidate: string, words: readonly C.ExpungedWords[], given: object = {}) =>
  ({ candidate, words, ground: UNLAWFUL, reason: "It is of her health.", ...given }) as never;
const heldNow = async (w: World, candidate: string) => (await w.shown(candidate)).held;

export const Cases = casesObject({
  // canon:9vk4q9 — Expunging is a named member's act on one of four grounds
  // canon:2tmbhk — Expunging reaches history and its manifest, leaving a tombstone
  "words expunged are gone from every act that wrote them, and what was done and decided stays": async (state, env) => {
    const w = await world(state, env);
    const { one, other } = await w.apart();
    const reason = `It is wrong for ${LEAK}.`;
    const args = { a: one.side, b: other.side, reason };
    const { candidate } = await w.done("ann", C.flagCandidate, args);
    await w.done("bo", C.sayOneIsWrong, { candidate, wrong: "a", reason });
    const [act] = await w.history(candidate);
    assert.equal(act?.words, reason);
    const words = [{ act: String(act?.act) }];
    const refused = (given: object, who: "ann" | "run" = "ann") =>
      w.refused(who, C.expungeFromCandidate, expunge(candidate, words, given));
    assert.equal(await refused({ words: [{ act: "none" }] }), "nothing_there");
    assert.equal(await refused({ candidate: "CTD-2026-aaaaaaaaaaaaaaaa" }), "candidate_unknown");
    assert.equal(await refused({ ground: { ground: "court_order", order: " " } }), "ground_incomplete");
    const demand = { ground: "lawful_demand", demandKind: "a whim", demand: "No. 4" };
    assert.equal(await refused({ ground: demand }), "demand_kind_unlisted");
    assert.equal(await refused({ reason: "" }), "text_malformed");
    assert.notEqual(await refused({}, "run"), "accepted");
    // canon:5qbxm3 — A litigation hold stops an expunging for confidentiality; one for the other three grounds proceeds, with the hold recorded on it
    w.here.hold = true;
    assert.equal(await refused({ ground: CONFIDENTIAL }), "hold_in_place");
    w.here.hold = null;
    assert.equal(await refused({ ground: CONFIDENTIAL }), "hold_unknown");
    w.here.hold = true;
    await w.done("cy", C.expungeFromCandidate, expunge(candidate, words));
    assert.deepEqual(w.keeps(LEAK), []);
    const { expunged } = C.contradictionsExpungedUnderHold(w.contradictions, null, 10);
    assert.deepEqual(
      expunged.map((row) => [row.candidate, row.ground, row.by, row.hold]),
      [[candidate, "unlawful_to_hold", "cy", "in_place"]],
    );
    const shown = await w.shown(candidate);
    assert.deepEqual([shown.state, shown.raised.reason], ["resolved", null]);
    assert.equal(shown.resolved?.kind === "corrected" && shown.resolved.reason, null);
    const [stale] = await w.marks(asked(shown.a));
    assert.equal(stale?.mark === "stale" && stale.reason, null);
    assert.deepEqual(
      (await w.history(candidate)).map((each) => [each.did, each.by, each.words]),
      [
        ["expunged", "cy", "It is of her health."],
        ["one_said_wrong", "bo", null],
        ["raised", "ann", null],
      ],
    );
    assert.equal(await refused({}), "nothing_there");
  },

  // canon:2tmbhk — Expunging reaches history and its manifest, leaving a tombstone
  "words expunged are gone where another act wrote them beside a side, and the rest of what that act wrote stays":
    async (state, env) => {
      const w = await world(state, env);
      const { one, other } = await w.apart();
      const candidate = await w.flag(one.side, other.side);
      await w.done("bo", C.sayHowTheyDiffer, { ...DIFFERS, candidate, words: LEAK, said: { a: LEAK, b: null } });
      const [first] = await w.history(candidate);
      await w.done("bo", C.sayHowTheyDiffer, { ...DIFFERS, candidate, said: { a: LEAK, b: "of 2025" } });
      await w.done("ann", C.expungeFromCandidate, expunge(candidate, [{ act: String(first?.act) }]));
      assert.deepEqual(w.keeps(LEAK), []);
      const { difference } = await w.shown(candidate);
      assert.deepEqual([difference?.words, difference?.said], [DIFFERS.words, { a: null, b: "of 2025" }]);
      const { proposal } = await w.done("ann", C.recommendRespects, {
        request: null,
        proposal: { candidate, respects: [{ respect: "meaning", reason: `It turns on ${LEAK}.` }] },
      });
      await w.done("ann", C.reopenCandidate, { candidate, reason: `It turns on ${LEAK}.` });
      await w.done("ann", C.expungeFromCandidate, expunge(candidate, [{ recommendation: String(proposal) }]));
      assert.deepEqual(w.keeps(LEAK), []);
    },

  // canon:etn4a5 — Expunging is under the same authority as release and redaction, and discovery is met by prompt recorded action
  // canon:9vk4q9 — Expunging is a named member's act on one of four grounds
  "a project's own exchange is its members' to expunge, who need see nothing of the other side": async (state, env) => {
    const w = await world(state, env);
    w.here.hidden.set(DUES, "2026-12-22T00:00:00.000Z");
    const office = await w.entity("office", "the harbor office");
    const open = await w.claims("What did it pay?", "It paid 40,000 dollars.", { about: [office] });
    await w.draw(TIPS, open.question);
    const mine = await w.claims("What did they tell me?", "It paid me.", { about: [office], project: MINE });
    const candidate = await w.flag(open.side, mine.side);
    await w.done("bo", C.askToResolve, { project: TIPS, candidate, words: LEAK });
    await w.done("ann", C.askToResolve, { project: MINE, candidate, words: null });
    const share = { cover: false, reach: LEAK };
    await w.done("bo", C.respondToConflict, { project: TIPS, candidate, text: LEAK, share });
    const read = async (project: string, who: "ann" | "bo") =>
      (await w.done(who, C.conflictResponses, { project, candidate, ...PAGE })).items[0] as C.ConflictResponse;
    const { at } = await read(TIPS, "bo");
    const all = [{ asked: { project: TIPS } }, { response: { project: TIPS, at } }];
    // Neither one who takes no part nor one naming what is not theirs.
    assert.equal(await w.refused("dee", C.expungeFromCandidate, expunge(candidate, all)), "candidate_unknown");
    assert.equal(
      await w.refused("bo", C.expungeFromCandidate, expunge(candidate, [{ raised: true }])),
      "candidate_unknown",
    );
    await w.done("bo", C.expungeFromCandidate, expunge(candidate, all));
    assert.deepEqual(w.keeps(LEAK), []);
    const left = await read(MINE, "ann");
    assert.deepEqual([left.project, left.text, left.reach], [TIPS, null, null]);
    // Whoever sees both sides is told nothing of that exchange by the history.
    assert.deepEqual(
      (await w.history(candidate)).map((act) => act.did),
      ["raised"],
    );
  },

  // canon:n6qh7z — A candidate labeled precision or unrelated is never shown as a tension, and is counted
  // canon:9vk4q9 — Expunging is a named member's act on one of four grounds
  "why a pair was judged no conflict, and why a respect was recommended, are expunged by name": async (state, env) => {
    const w = await world(state, env);
    const { one, other } = await w.apart();
    const { pairs } = await w.done("ann", C.pairsToCompare, { keys: ["same_subject"], about: null });
    const [pair] = pairs as readonly C.Pair[];
    if (pair === undefined) assert.fail("no pair");
    const proposal = {
      pair: { key: pair.key, a: asked(pair.a), b: asked(pair.b) },
      label: "unrelated",
      quoted: { a: String(pair.a.words), b: String(pair.b.words) },
      reason: LEAK,
    } as const;
    const judged = await w.done("ann", C.proposeJudgment, { request: null, proposal });
    await w.done("bo", C.expungeFromCandidate, expunge(judged.candidate, [{ raised: true }]));
    const candidate = await w.flag(one.side, other.side);
    const respects = [{ respect: "scope", reason: LEAK }] as const;
    const { proposal: held } = await w.done("ann", C.recommendRespects, {
      request: null,
      proposal: { candidate, respects },
    });
    await w.done("bo", C.expungeFromCandidate, expunge(candidate, [{ recommendation: String(held) }]));
    assert.deepEqual(w.keeps(LEAK), []);
    assert.deepEqual((await w.shown(candidate)).recommended, []);
    const again = await w.done("ann", C.pairsToCompare, { keys: ["same_subject"], about: null });
    assert.equal((again.pairs[0] as C.Pair).noConflict?.reason, null);
  },

  // canon:2tmbhk — Expunging reaches history and its manifest, leaving a tombstone
  // canon:d5kpaf — An expunging leaves a tombstone, never the content
  "a document expunged takes every conflict on it, and leaves only explained a difference it showed": async (
    state,
    env,
  ) => {
    const w = await world(state, env);
    const { one, other } = await w.apart();
    const duty = await w.flag(one.side, other.side);
    const report = await w.read("It paid 90,000 dollars.\n");
    const { candidate } = await w.done("ann", C.flagCandidate, {
      a: one.side,
      b: await w.passage(report),
      reason: `The report names ${LEAK}.`,
    });
    const [town, firm] = [await w.entity("body", "Port Ellery"), await w.entity("source", "Marsh & Sons")];
    const amount = await w.flag({ amount: await w.paid(report, "$90,000", town, firm) }, other.side);
    const shownBy = [{ passage: { document: report, place: null } }];
    const respects = [{ respect: "scope", accepted: null, shownBy }] as const;
    const resolved = await w.done("ann", C.sayHowTheyDiffer, { ...DIFFERS, candidate: duty, respects });
    assert.equal(resolved.state, "resolved");
    const start = C.contradictionsChangedAfter(w.contradictions, null, 100).next;
    await w.done("ann", expungeDocument, { document: report, ground: UNLAWFUL, reason: "It is of her health." });
    // Nobody is answered any of it from then on, whether or not the consumer has removed it.
    for (const gone of [candidate, amount])
      assert.equal(await w.refused("ann", C.readCandidate, { candidate: gone }), "candidate_unknown");
    const left = await w.shown(duty);
    assert.deepEqual([left.state, left.difference?.shown], ["explained", false]);
    // canon:5qbxm3 — A litigation hold stops an expunging for confidentiality; one for the other three grounds proceeds, with the hold recorded on it
    w.here.hold = true;
    await w.settle();
    assert.deepEqual([w.keeps(LEAK), w.keeps(report)], [[], []]);
    const { expunged } = C.contradictionsExpungedUnderHold(w.contradictions, null, 10);
    assert.deepEqual(expunged.map((row) => row.candidate).sort(), [amount, candidate].sort());
    const { changes } = C.contradictionsChangedAfter(w.contradictions, start, 100);
    assert.deepEqual(
      changes.map((change) => [change.candidate, change.state]),
      [[duty, "explained"]],
    );
  },

  // canon:5qbxm3 — A litigation hold stops an expunging for confidentiality; one for the other three grounds proceeds, with the hold recorded on it
  "what a confidential document leaves waits for a hold placed since, and is told to nobody meanwhile": async (
    state,
    env,
  ) => {
    const w = await world(state, env);
    const { one } = await w.apart();
    const report = await w.read("It paid 90,000 dollars.\n");
    const args = { a: one.side, b: await w.passage(report), reason: LEAK };
    const { candidate } = await w.done("ann", C.flagCandidate, args);
    await w.done("ann", expungeDocument, { document: report, ground: CONFIDENTIAL, reason: "It is of her health." });
    w.here.hold = true;
    await w.settle();
    assert.deepEqual(w.keeps(LEAK), ["words"]);
    assert.equal(await w.refused("ann", C.readCandidate, { candidate }), "candidate_unknown");
    assert.deepEqual([await w.ids(), await w.items(), await w.marks(one.side)], [[], [], []]);
    w.here.hold = false;
    await w.pass(2 * DAY);
    assert.deepEqual(w.keeps(LEAK), []);
  },

  // canon:y69pab — A candidate is append-only
  // canon:sdgnch — Each consumer's wake and due are asked afresh at every firing, every arming and every start
  "an amount or an account withdrawn is seen to be held no longer within a day, and its conflict stays": async (
    state,
    env,
  ) => {
    const w = await world(state, env);
    const { one } = await w.apart();
    const report = await w.read("It paid 90,000 dollars.\n");
    const [town, firm] = [await w.entity("body", "Port Ellery"), await w.entity("source", "Marsh & Sons")];
    const fact = await w.paid(report, "$90,000", town, firm);
    const amount = await w.flag(one.side, { amount: fact });
    const account = await w.done("ann", recordObservation, {
      words: "I counted 90,000 dollars.",
      observedAt: "2026-05-01",
      where: null,
      basis: "I stood there.",
      relays: null,
      project: null,
      draft: null,
    });
    const passage = { passage: { document: account.observation, address: account.address } };
    const said = await w.flag(one.side, passage);
    await w.done("ann", withdrawFact, { fact, reason: "I misread it." } as never);
    await w.done("ann", withdrawObservation, { observation: account.observation, reason: "I am not sure." });
    const start = C.contradictionsChangedAfter(w.contradictions, null, 100).next;
    // A reader is told at once; the packages above hear within the day.
    for (const candidate of [amount, said])
      assert.equal(Object.values(await heldNow(w, candidate)).filter((held) => held).length, 1);
    assert.deepEqual(await w.items(), []);
    await w.pass(2 * DAY);
    const { changes } = C.contradictionsChangedAfter(w.contradictions, start, 100);
    assert.deepEqual(changes.map((change) => change.candidate).sort(), [amount, said].sort());
    assert.equal((await w.shown(said)).state, "open");
    assert.equal(
      await w.refused("ann", C.flagCandidate, { a: one.side, b: passage, reason: "Again." }),
      "side_unknown",
    );
  },

  // canon:a19qth — Purge clears declared tables only, and names the store it clears
  "a conflict goes with a question one of its sides is of, and one taken up comes back when its question goes": async (
    state,
    env,
  ) => {
    const w = await world(state, env);
    const { one, other } = await w.apart();
    const third = await w.claims("And later?", "The office paid nothing at all.");
    const first = await w.flag(one.side, other.side);
    const kept = await w.flag(one.side, third.side);
    const question = await w.takeUp(kept);
    await w.cleared({ form: "bundle", bundle: other.question } as never);
    assert.equal(await w.refused("ann", C.readCandidate, { candidate: first }), "candidate_unknown");
    assert.deepEqual(w.keeps(first), []);
    assert.deepEqual(w.keeps(other.question), []);
    assert.deepEqual(await w.ids(), [kept]);
    await w.cleared({ form: "bundle", bundle: question } as never);
    assert.deepEqual([(await w.shown(kept)).state, w.keeps(question)], ["open", []]);
  },

  // canon:3b8zze — A question the assistant surfaced in a run over a hidden project is seen only there until a member's act opens it to the team
  // canon:a19qth — Purge clears declared tables only, and names the store it clears
  "what only a hidden project saw goes with the project": async (state, env) => {
    const w = await world(state, env);
    C.registerMeasured(w.contradictions, () => ({
      work: "judgment",
      falseConflicts: { count: 0, of: 9 },
      found: { count: 1, of: 9 },
    }));
    await w.apart();
    const { pairs } = await w.done("ann", C.pairsToCompare, { keys: ["same_subject"], about: null });
    const [pair] = pairs as readonly C.Pair[];
    if (pair === undefined) assert.fail("no pair");
    const proposal = {
      pair: { key: pair.key, a: asked(pair.a), b: asked(pair.b) },
      label: "record",
      quoted: { a: String(pair.a.words), b: String(pair.b.words) },
      reason: LEAK,
    } as const;
    const { candidate } = await w.done("hidden", C.proposeJudgment, { request: null, proposal });
    await w.cleared({ form: "bundle", bundle: MINE } as never);
    assert.equal(await w.refused("ann", C.readCandidate, { candidate }), "candidate_unknown");
    assert.deepEqual(w.keeps(LEAK), []);
  },

  // canon:72kdx3 — A member who receives material in confidence may limit the material itself to named projects, and may open it to the team later
  "a document that a member's conflict stands on cannot be limited to some; one that a machine alone found can": async (
    state,
    env,
  ) => {
    const w = await world(state, env);
    C.registerMeasured(w.contradictions, () => ({
      work: "judgment",
      falseConflicts: { count: 0, of: 9 },
      found: { count: 1, of: 9 },
    }));
    const { one } = await w.apart();
    const [report, other] = [await w.read("It paid 90,000 dollars.\n"), await w.read("It paid 80,000 dollars.\n")];
    const candidate = await w.flag(one.side, await w.passage(report));
    const rests = (documents: readonly string[], within: readonly string[]) =>
      C.restingReader(w.contradictions)(documents.map(id), within.map(id), [TIPS, DUES, MINE]);
    assert.deepEqual([rests([report], [TIPS]), rests([other], [TIPS]), rests([], [])], [[candidate], [], []]);
    const limiting = { projects: [TIPS], reason: "It was given in confidence." };
    assert.equal(
      await w.refused("ann", limitToProjects, { documents: [report], ...limiting } as never),
      "rests_elsewhere",
    );
    assert.equal(await w.refused("ann", limitToProjects, { documents: [other], ...limiting } as never), "accepted");
  },

  // canon:j69h1r — An export carries every declared table by its export class, naming what travels without rows
  "what pairs are formed from travels as its rule and is worked out again from the feeds": async (state, env) => {
    const w = await world(state, env);
    await w.apart();
    const pairs = async () => (await w.done("ann", C.pairsToCompare, { keys: null, about: null })).pairs;
    const before = await pairs();
    assert.equal(before.length, 1);
    const copy = takeCopy(kernelStore as never, state, w.store as never, "slice-contradiction" as never);
    const ours = copy.tables.filter((table) => table.owner === C.CONTRADICTION_PACKAGE.name);
    const derived = ours.filter((table) => table.derivedFrom.length > 0).map((table) => table.table);
    assert.deepEqual([...C.CONTRADICTION_REBUILD.tables].sort(), derived.sort());
    // As a copy put back holds them: empty, with nothing said of how far any feed was read.
    for (const table of [...derived, "reached"])
      state.storage.sql.exec(`DELETE FROM meaning__slice_contradiction__${table}`);
    assert.equal((await pairs()).length, 0);
    assert.equal(C.CONTRADICTION_REBUILD.rebuild(null), null);
    await w.pass(DAY);
    assert.deepEqual(await pairs(), before);
  },
});
