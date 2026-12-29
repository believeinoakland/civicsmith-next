// What leaves for good: words expunged, a document or an observation that goes with all said of it, and what a purge
// clears; and what the packages above are told of a side held no longer.
import assert from "node:assert/strict";
import { expungeDocument, limitToProjects, registerSentLetters, removePassage } from "@civicsmith/intake-withholding";
import { dimensionsReader, relationshipsRemoved } from "@civicsmith/kernel-dimension";
import { sha256 } from "@civicsmith/kernel-grammar";
import { expungeObservation, recordObservation, withdrawObservation } from "@civicsmith/slice-content";
import { withdrawFact } from "@civicsmith/substrate-money";
import { casesObject } from "@civicsmith/workers-test/cases";
import * as C from "../../contract.ts";
import {
  asked,
  at,
  bytesOf,
  CONFIDENTIAL,
  DAY,
  DIFFERS,
  DUES,
  id,
  MINE,
  PAGE,
  PARA,
  TIPS,
  text,
  UNLAWFUL,
  value,
  type World,
  world,
} from "./support.ts";

const LEAK = "the clerk's own illness";
const expunge = (candidate: string, words: readonly C.ExpungedWords[], given: object = {}) =>
  ({ candidate, words, ground: UNLAWFUL, reason: "It is of her health.", ...given }) as never;
const refusal = (answer: { readonly ok: boolean }) => {
  const { code, facts = [] } = answer as {
    code?: string;
    facts?: readonly { name: string; value?: unknown; code?: string }[];
  };
  return [code, facts.map((told) => `${told.name}: ${told.code ?? told.value}`)];
};
/** Has a member say that two things conflict, and why. */
const flagged = async (w: World, a: C.SideAsked, b: C.SideAsked, reason: string) =>
  value(await w.raise(a, b, { reason })).candidate ?? assert.fail("not told");
/** What a member saw for themselves, and the passage it is. */
async function account(w: World, words: string) {
  const { observation, address } = await w.done("ann", recordObservation, {
    words,
    observedAt: "2026-05-01",
    where: null,
    basis: "I stood there.",
    relays: null,
    project: null,
    draft: null,
  });
  return { observation, side: { passage: { document: observation, address } } } as const;
}
/** The candidates told of since a position, with the state each is in now. */
const changedAfter = (w: World, after: C.ContradictionPosition | null) =>
  C.contradictionsChangedAfter(w.contradictions, after, 100).changes.map((one) => [one.candidate, one.state]);
const heldNow = async (w: World, candidate: string) => (await w.shown(candidate)).held;

/** A letter the team sent with some paragraphs taken from documents of their own, and what expunges the next of those and
 *  takes its paragraph out, answering the note that is told of it. */
async function sent(w: World, ...paragraphs: readonly string[]) {
  const { withholding } = w.start;
  const sources: string[] = [];
  for (const words of paragraphs) sources.push(await w.read(`${words}\n`));
  const letter = await w.read(text("Dear clerk.", ...paragraphs));
  value(registerSentLetters(withholding, (document) => document === letter));
  let taken = 0;
  const gives = async () => {
    const of = sources[taken] ?? assert.fail("nothing is left to take out");
    taken += 1;
    await w.done("ann", expungeDocument, { document: of, ground: UNLAWFUL, reason: "It is of her health." } as never);
    const words = paragraphs.flatMap((one, i) => ["\n\n", i < taken ? { of: sources[i] } : one]);
    const going = { document: letter, words: ["Dear clerk.", ...words, "\n"] } as never;
    value(await removePassage(withholding, await w.as("scheduler"), going));
    return [{ went: "passage", document: letter, on: at(w.clock.now()).slice(0, 10) }];
  };
  return { letter, gives };
}

export const Cases = casesObject({
  // canon:9vk4q9 — Expunging is a named member's act on one of four grounds
  // canon:2tmbhk — Expunging reaches history and its manifest, leaving a tombstone
  "words expunged are gone from every act that wrote them, and what was done and decided stays": async (state, env) => {
    const w = await world(state, env);
    const { one, other } = await w.apart();
    const reason = `It is wrong for ${LEAK}.`;
    const candidate = await flagged(w, one.side, other.side, reason);
    value(await w.act(candidate, { did: "one_said_wrong", wrong: "a", words: reason }, "bo"));
    const [act] = await w.history(candidate);
    assert.equal(act?.words, reason);
    const words = [{ act: String(act?.act) }];
    const refused = (given: object, who: "ann" | "run" = "ann") =>
      w.refused(who, C.expungeFromCandidate, expunge(candidate, words, given));
    const absent = [...words, { act: "none" }, { asked: { project: TIPS } }];
    assert.deepEqual(refusal(await w.ask("ann", C.expungeFromCandidate, expunge(candidate, absent))), [
      "nothing_there",
      ["words: none", `words: ${TIPS}`],
    ]);
    assert.equal(await refused({ candidate: "CTD-2026-aaaaaaaaaaaaaaaa" }), "candidate_unknown");
    assert.equal(await refused({ ground: { ground: "court_order", order: " " } }), "ground_incomplete");
    const demand = { ground: "lawful_demand", demandKind: "a whim", demand: "No. 4" };
    assert.equal(await refused({ ground: demand }), "demand_kind_unlisted");
    const long = expunge(candidate, words, { reason: "x".repeat(2001) });
    assert.deepEqual(refusal(await w.ask("ann", C.expungeFromCandidate, long)), [
      "text_malformed",
      ["field: reason", "size: 2001", "bound: 2000"],
    ]);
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
      expunged.map((row) => [row.candidate, row.over, row.ground, row.by, row.hold]),
      [[candidate, null, "unlawful_to_hold", "cy", "in_place"]],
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
      value(await w.act(candidate, { ...DIFFERS, words: LEAK, said: { a: LEAK, b: null } }, "bo"));
      const [first] = await w.history(candidate);
      value(await w.act(candidate, { ...DIFFERS, said: { a: LEAK, b: "of 2025" } }, "bo"));
      await w.done("ann", C.expungeFromCandidate, expunge(candidate, [{ act: String(first?.act) }]));
      assert.deepEqual(w.keeps(LEAK), []);
      const { difference } = await w.shown(candidate);
      assert.deepEqual([difference?.words, difference?.said], [DIFFERS.words, { a: null, b: "of 2025" }]);
      const proposal = await w.recommend(candidate, "meaning", `It turns on ${LEAK}.`);
      value(await w.act(candidate, { did: "reopened", words: `It turns on ${LEAK}.` }));
      await w.done("ann", C.expungeFromCandidate, expunge(candidate, [{ recommendation: String(proposal) }]));
      assert.deepEqual(w.keeps(LEAK), []);
    },

  // canon:etn4a5 — Expunging is under the same authority as release and redaction, and discovery is met by prompt recorded action
  // canon:9vk4q9 — Expunging is a named member's act on one of four grounds
  // canon:5qbxm3 — A litigation hold stops an expunging for confidentiality; one for the other three grounds proceeds, with the hold recorded on it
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
    // A hold on the project is what stops these, and none on another.
    w.here.hold = TIPS;
    const confidential = expunge(candidate, all, { ground: CONFIDENTIAL });
    assert.equal(await w.refused("bo", C.expungeFromCandidate, confidential), "hold_in_place");
    const [first, second] = all;
    await w.done("bo", C.expungeFromCandidate, expunge(candidate, first === undefined ? [] : [first]));
    w.here.hold = DUES;
    const rest = second === undefined ? [] : [second];
    await w.done("bo", C.expungeFromCandidate, expunge(candidate, rest, { ground: CONFIDENTIAL }));
    assert.deepEqual(w.keeps(LEAK), []);
    const { expunged } = C.contradictionsExpungedUnderHold(w.contradictions, null, 10);
    assert.deepEqual(
      expunged.map((row) => [row.over, row.ground, row.hold]),
      [[TIPS, "unlawful_to_hold", "in_place"]],
    );
    const left = await read(MINE, "ann");
    assert.deepEqual([left.project, left.text, left.reach], [TIPS, null, null]);
    // canon:d5kpaf — An expunging leaves a tombstone, never the content
    // The project's own members are told by whom and why, and the others only that it went.
    const expungedOf = async () => {
      const [conflict] = (await w.done("bo", C.unseenConflicts, { project: TIPS, ...PAGE })).items;
      const own = [conflict?.asked, await read(TIPS, "bo")];
      return own.map((each) => each?.expunged.map((one) => [one.by, one.reason]));
    };
    const health = ["bo", "It is of her health."];
    assert.deepEqual([await expungedOf(), left.expunged], [[[health], [health]], []]);
    // Why may name what it should not, and is expunged by the same name.
    w.here.hold = false;
    const again = expunge(candidate, first === undefined ? [] : [first], { reason: "That named it." });
    await w.done("ann", C.expungeFromCandidate, again);
    assert.deepEqual(await expungedOf(), [
      [
        ["ann", "That named it."],
        ["bo", null],
      ],
      [health],
    ]);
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
    const judged = await w.judged(one.side, other.side, "unrelated", { reason: LEAK }, "ann");
    await w.done("bo", C.expungeFromCandidate, expunge(judged, [{ raised: true }]));
    const candidate = await w.flag(one.side, other.side);
    const held = await w.recommend(candidate, "scope", LEAK);
    await w.done("bo", C.expungeFromCandidate, expunge(candidate, [{ recommendation: String(held) }]));
    assert.deepEqual(w.keeps(LEAK), []);
    assert.deepEqual((await w.shown(candidate)).recommended, []);
    const pairs = [{ a: one.side, b: other.side, through: null }];
    const [pair] = value(C.pairsStanding(w.acting, await w.as("ann"), null))(pairs);
    assert.deepEqual([pair?.noConflict?.judged, pair?.noConflict?.reason], [judged, null]);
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
    const candidate = await flagged(w, one.side, await w.passage(report), `The report names ${LEAK}.`);
    const [town, firm] = [await w.entity("body", "Port Ellery"), await w.entity("source", "Marsh & Sons")];
    const amount = await w.flag({ amount: await w.paid(report, "$90,000", town, firm) }, other.side);
    const shownBy = [await w.passage(report)] as unknown as readonly C.Evidence[];
    value(await w.act(duty, { ...DIFFERS, respects: [{ respect: "scope", accepted: null, shownBy }] }));
    assert.equal((await w.shown(duty)).state, "resolved");
    const start = C.contradictionsChangedAfter(w.contradictions, null, 100).next;
    await w.done("ann", expungeDocument, { document: report, ground: UNLAWFUL, reason: "It is of her health." });
    // Nobody is answered any of it from then on, whether or not the consumer has removed it.
    for (const gone of [candidate, amount])
      assert.equal(await w.refused("ann", C.readCandidate, { candidate: gone }), "candidate_unknown");
    // Both were leads, which no case has to disclose.
    const on: C.SideNamed[] = [
      { in: report as never, what: "passage" },
      { in: report as never, what: "amount" },
    ];
    assert.deepEqual(C.conflictsGone(w.contradictions, on), []);
    const left = await w.shown(duty);
    assert.deepEqual([left.state, left.difference?.shown], ["explained", false]);
    // canon:5qbxm3 — A litigation hold stops an expunging for confidentiality; one for the other three grounds proceeds, with the hold recorded on it
    w.here.hold = true;
    await w.settle();
    // Of the document its id alone is left, by which the sides that stand say that something went.
    assert.deepEqual([w.keeps(LEAK), w.keeps(report)], [[], ["stood"]]);
    const { expunged } = C.contradictionsExpungedUnderHold(w.contradictions, null, 10);
    // What showed the difference went under the hold too, though its conflict stays.
    assert.deepEqual(expunged.map((row) => row.candidate).sort(), [amount, candidate, duty].sort());
    assert.deepEqual(changedAfter(w, start), [[duty, "explained"]]);
  },

  // canon:xr88q9 — What Civicsmith filled into a letter from a document goes once that document is expunged
  // canon:tnxf4b — The removal of cited material is never silent
  // canon:d5kpaf — An expunging leaves a tombstone, never the content
  "a conflict stays as it stood where a letter's file gives way, without what was read there, and says so": async (
    state,
    env,
  ) => {
    const w = await world(state, env);
    const { withholding } = w.start;
    const { one, other } = await w.apart();
    const named = await w.entity("office", "the harbor master");
    const source = await w.read(`It paid 90,000 dollars for ${LEAK}.\n`);
    const letter = await w.read(`Dear clerk.\n\nIt paid 90,000 dollars for ${LEAK}.\n`);
    value(registerSentLetters(withholding, (document) => document === letter));
    const side = await w.passage(letter, 1);
    const joined = { key: "same_entity", through: { entity: named }, roles: null } as never;
    const lead = await w.judged(one.side, side, "world", { joined, reason: `The letter names ${LEAK}.` });
    await w.recommend(lead, "scope", `It is of ${LEAK}.`, "run");
    await w.recommend(lead, "meaning", "What is meant by paid?", "ann");
    const payer = await w.entity("body", "Port Ellery");
    const payee = await w.entity("source", "Marsh & Sons");
    const amount = await w.flag({ amount: await w.paid(letter, "$90,000", payer, payee) }, other.side);
    const ruled = await w.flag(await w.law(letter, "4.2", PARA(1)), other.side);
    const duty = await w.flag(one.side, other.side);
    const shownBy = [side] as unknown as readonly C.Evidence[];
    value(await w.act(duty, { ...DIFFERS, respects: [{ respect: "scope", accepted: null, shownBy }] }));
    assert.deepEqual([(await w.shown(duty)).state, (await w.shown(duty)).removed], ["resolved", []]);
    const start = C.contradictionsChangedAfter(w.contradictions, null, 100).next;
    /** What a walk is told went at the letter, and at the question that a passage of it was in conflict with. */
    const walked = async () => {
      const [reader, ctx] = [dimensionsReader(w.dimensions), await w.as("ann")];
      return [letter, one.question].map((node) =>
        relationshipsRemoved(reader, ctx, C.CONTRADICTION_PACKAGE.name, { node: id(node), kinds: null }),
      );
    };
    assert.deepEqual(await walked(), [[], []]);

    await w.done("ann", expungeDocument, { document: source, ground: CONFIDENTIAL, reason: "It is of her health." });
    // canon:5qbxm3 — A litigation hold stops an expunging for confidentiality; one for the other three grounds proceeds, with the hold recorded on it
    const words = ["Dear clerk.\n\n", { of: source }];
    value(await removePassage(withholding, await w.as("scheduler"), { document: letter as never, words }));
    const removed = [{ went: "passage", document: letter, on: at(w.clock.now()).slice(0, 10) }];
    const read = async () => {
      const [first, paid, law, second] = [
        await w.shown(lead),
        await w.shown(amount),
        await w.shown(ruled),
        await w.shown(duty),
      ];
      const [name] = (["a", "b"] as const).filter((each) => first[each].document !== null);
      const its = first[name ?? "a"];
      assert.notEqual((its.side as unknown as typeof side).passage.address, side.passage.address);
      const { raised, joined: by, recommended } = first;
      assert.deepEqual([raised.reason, raised.quoted, by, its.words], [null, null, null, null]);
      assert.deepEqual(
        recommended.flatMap(({ respects }) => respects.map(({ reason }) => reason)),
        ["What is meant by paid?"],
      );
      // What a member said of the two stays, and the law and the amount are in the letter still.
      for (const each of [paid, law]) {
        assert.equal(each.raised.reason, "They cannot both be so.");
        assert.deepEqual(
          [each.a, each.b].flatMap((one) => one.document?.id ?? []),
          [letter],
        );
      }
      assert.deepEqual([second.state, second.difference?.shown], ["explained", false]);
      for (const each of [first, paid, law, second]) {
        assert.deepEqual(each.removed, removed);
        assert.equal(each.held.a && each.held.b, each === second);
      }
      assert.deepEqual([first.state, paid.state, law.state], ["open", "open", "open"]);
      assert.deepEqual(await walked(), [removed, removed]);
      // Whoever cites the old passage has its mark still.
      const [marked] = C.tensionsOn(w.contradictions, await w.as("ann"), [side as never]);
      assert.deepEqual([marked?.marks.map((each) => each.candidate), marked?.removed], [[lead], removed]);
      assert.deepEqual(await w.ids({ about: { entity: named } }), []);
      return first;
    };
    // It is so from the very commit, and while a hold keeps the rows.
    w.here.hold = true;
    const at_once = await read();
    await w.settle();
    assert.notDeepEqual(w.keeps(LEAK), []);
    assert.deepEqual(
      changedAfter(w, start).sort(),
      [
        [amount, "open"],
        [duty, "explained"],
        [lead, "open"],
        [ruled, "open"],
      ].sort(),
    );
    w.here.hold = false;
    await w.pass(2 * DAY);
    assert.deepEqual((await read()).a.side, at_once.a.side);
    assert.deepEqual([w.keeps(LEAK), w.keeps(side.passage.address)], [[], []]);
  },

  // canon:tnxf4b — The removal of cited material is never silent
  // canon:3d7khy — When bytes are removed from one home, what another home's readers are told depends on the ground
  // canon:d5kpaf — An expunging leaves a tombstone, never the content
  "the side that stands says that a document which is gone took a mark from it, to whoever could see the document":
    async (state, env) => {
      const w = await world(state, env);
      const claim = (figure: string) => w.claims(`Was it ${figure}?`, `The office paid ${figure} dollars.`);
      const [wrong, ruled] = [await claim("40,000"), await claim("50,000")];
      const [dismissed, judged] = [await claim("60,000"), await claim("70,000")];
      const standing = await w.passage(await w.read("It paid 80,000 dollars.\n"));
      const report = await w.read(`It paid 90,000 dollars for ${LEAK}.\n`);
      const kept = await w.read(`It paid 95,000 dollars for ${LEAK}.\n`);
      const side = await w.passage(report);
      /** Has a question find one side wrong: the one that stands, or the other. */
      const found = async (candidate: string, project: typeof MINE | null, stands: boolean) => {
        const { a } = await w.shown(candidate);
        const isFirst = a.document?.id !== report && a.document?.id !== kept;
        const question = await w.takeUp(candidate, project);
        const name = isFirst === stands ? "a" : "b";
        await w.conclude(question, { kind: "corrected", wrong: name, reason: LEAK, error: "misread" } as never);
      };
      const first = await w.flag(wrong.side, await w.passage(kept));
      await found(await w.flag(ruled.side, await w.law(report)), null, true);
      const off = await w.flag(dismissed.side, side);
      value(await w.act(off, { did: "dismissed", as: "same_fact", words: "One is a draft." }));
      await w.judged(judged.side, side, "unrelated");
      // Found otherwise in a private matter, it is in tension still for who sees nothing of that.
      await found(await w.flag(standing, side), MINE, false);
      const sides = [wrong.side, ruled.side, dismissed.side, judged.side, standing] as const;
      const told = async (who: "ann" | "bo" | "run") => {
        const ctx = await w.as(who);
        const marked = C.tensionsOn(w.contradictions, ctx, sides as never);
        const shown = await w.done(who, C.marksOn, { sides });
        assert.deepEqual(
          marked.map((each) => each.removed),
          shown.map((each) => each.removed),
        );
        const nodes = [wrong.question, ruled.question, dismissed.question, judged.question, standing.passage.document];
        const walked = nodes.map((node) =>
          relationshipsRemoved(dimensionsReader(w.dimensions), ctx, C.CONTRADICTION_PACKAGE.name, {
            node: id(node),
            kinds: null,
          }),
        );
        return [marked.map((each) => [each.marks.length, each.removed ?? []]), walked];
      };
      await w.limit(kept, [MINE]);
      const none = [0, []];
      const marked = [1, []];
      const still = [[], [], [], [], []];
      assert.deepEqual(await told("ann"), [[marked, marked, none, none, none], still]);
      assert.deepEqual(await told("bo"), [[none, marked, none, none, marked], still]);
      for (const document of [kept, report])
        await w.done("ann", expungeDocument, { document, ground: CONFIDENTIAL, reason: "It is of her health." });
      const on = at(w.clock.now()).slice(0, 10);
      const byKept = [{ went: "document", document: kept, on }];
      const byReport = [{ went: "document", document: report, on }];
      const nothing = [sides.map(() => none), still];
      const all = async () => {
        assert.deepEqual(await told("ann"), [
          [[0, byKept], [0, byReport], none, none, none],
          [byKept, byReport, [], [], byReport],
        ]);
        // Who could not see the one reads what they would had it never been here, and loses a mark that nobody has who
        // sees how the matter ended.
        assert.deepEqual(await told("bo"), [
          [none, [0, byReport], none, none, [0, byReport]],
          [[], byReport, [], [], byReport],
        ]);
        // A caller that a text may be kept from isn't told, since nothing says any more whether one was.
        assert.deepEqual(await told("run"), nothing);
      };
      await all();
      w.here.hold = true;
      await w.settle();
      assert.ok(w.keeps(LEAK).length > 0);
      await all();
      w.here.hold = false;
      await w.pass(2 * DAY);
      assert.deepEqual([w.keeps(LEAK), w.keeps(side.passage.address), w.keeps(first)], [[], [], []]);
      await all();
      for (const bundle of [kept, report]) await w.cleared({ form: "bundle", bundle } as never);
      assert.deepEqual(await told("ann"), nothing);
    },

  // canon:tnxf4b — The removal of cited material is never silent
  // canon:xr88q9 — What Civicsmith filled into a letter from a document goes once that document is expunged
  "what a gone document took is told where an amount stands by another, and where a letter's file gives way since":
    async (state, env) => {
      const w = await world(state, env);
      const { one, other } = await w.apart();
      const [town, firm] = [await w.entity("body", "Port Ellery"), await w.entity("source", "Marsh & Sons")];
      const walked = async (node: string) =>
        relationshipsRemoved(dimensionsReader(w.dimensions), await w.as("ann"), C.CONTRADICTION_PACKAGE.name, {
          node: id(node),
          kinds: null,
        });
      const beside = async (side: C.SideAsked) =>
        C.tensionsOn(w.contradictions, await w.as("ann"), [side as never])[0]?.removed ?? [];
      const expunged = async (document: string) => {
        await w.done("ann", expungeDocument, { document, ground: CONFIDENTIAL, reason: "It is of her health." });
        return [{ went: "document", document, on: at(w.clock.now()).slice(0, 10) }];
      };
      /** Asks at once, while a hold keeps the rows, and once they are gone. */
      const always = async (read: () => Promise<unknown>, is: unknown) => {
        assert.deepEqual(await read(), is);
        w.here.hold = true;
        await w.settle();
        assert.deepEqual(await read(), is);
        w.here.hold = false;
        await w.pass(2 * DAY);
        assert.deepEqual(await read(), is);
      };

      const [table, binding] = [sha256("the table"), sha256("its binding")];
      const [report, copy] = [await w.read("Marsh & Sons,90000\n"), await w.read("Marsh & Sons,90000, again\n")];
      const declared = { extent: PARA(0), at: at(w.clock.now()) };
      w.here.tables.set(
        table,
        [report, copy].map((document) => ({ document, ...declared })),
      );
      const source = { tableRow: { table, row: "1", binding } };
      const amount = await w.paid(report, "$90,000", town, firm, { source });
      await w.flag(one.side, { amount });
      const byReport = await expunged(report);
      const both = async () => [await beside(one.side), await walked(one.question), await walked(amount)];
      await always(both, [byReport, byReport, byReport]);
      // Raised again, it stands, so nothing of it went.
      await w.flag(one.side, { amount });
      assert.deepEqual(await both(), [[], [], []]);

      const { letter, gives } = await sent(w, "It paid 80,000 dollars.");
      const cited = await w.passage(letter, 1);
      const place = { source: { passage: { document: letter, extent: PARA(1) } } };
      const paid = await w.paid(letter, "$80,000", town, firm, place);
      const draft = await w.read("It paid 70,000 dollars.\n");
      const note = await w.read("It paid 60,000 dollars.\n");
      await w.flag(cited, await w.passage(draft));
      await w.flag({ amount: paid }, await w.passage(note));
      const [byDraft, byNote] = [await expunged(draft), await expunged(note)];
      const went = [...byDraft, ...byNote].sort((a, b) => (a.document < b.document ? -1 : 1));
      const its = async () => [await beside(cited), await walked(paid)];
      await always(its, [went, byNote]);
      await gives();
      await always(its, [went, byNote]);
      assert.deepEqual(w.keeps(cited.passage.address), []);
      assert.deepEqual(await beside(other.side), []);
    },

  // canon:1a89rd — A finding with an unresolved record contradiction may be published; publication discloses and never blocks
  // canon:jg1cyx — An irreconcilable conclusion is disclosed, stated as held irreconcilable
  // canon:tnxf4b — The removal of cited material is never silent
  "a conflict on a letter's old passage is found by the old address, in a copy put back and once the letter is gone too":
    async (state, env) => {
      const w = await world(state, env);
      const { one } = await w.apart();
      const { letter, gives } = await sent(w, "It paid 90,000 dollars.");
      const side = await w.passage(letter, 1);
      const [town, firm] = [await w.entity("body", "Port Ellery"), await w.entity("source", "Marsh & Sons")];
      const amount = {
        amount: await w.paid(letter, "$90,000", town, firm, {
          source: { passage: { document: letter, extent: PARA(1) } },
        }),
      };
      const held = await w.flag(one.side, side);
      const paid = await w.flag(one.side, amount);
      for (const candidate of [held, paid]) await w.conclude(await w.takeUp(candidate), { kind: "irreconcilable" });
      const top = await w.open("Did it overspend?");
      await w.cite(top, { document: letter, place: PARA(1) } as never);
      await w.version(top, "final", "It overspent.");
      await w.move(top, "final", "accepted");
      const read = async () => {
        const finding = { project: TIPS, question: id(top), version: "final" };
        const { items, removed } = value(
          await C.conflictsToDisclose(w.contradictions, await w.as("bo"), finding, null),
        );
        const [marked] = C.tensionsOn(w.contradictions, await w.as("bo"), [side as never]);
        return [
          items.map((item) => item.candidate),
          removed,
          marked?.marks.map((mark) => mark.candidate),
          marked?.removed,
        ];
      };
      const both = [paid, held];
      const [items, none, marks, unsaid] = await read();
      assert.deepEqual([items, none, new Set(marks as string[]), unsaid], [both, undefined, new Set(both), undefined]);
      const removed = await gives();
      await w.settle();
      // Which amount stood where the leg cites is told by nothing any more, so of that conflict the note alone is said.
      const now = [[held], removed, [held], removed];
      assert.deepEqual(await read(), now);
      // What travels in no copy is drawn anew in one put back.
      const { sql } = state.storage;
      const secret = "SELECT name FROM sqlite_master WHERE type = 'table' AND name LIKE '%slice_contradiction%_secret'";
      for (const { name } of sql.exec(secret).toArray()) sql.exec(`UPDATE "${name}" SET secret = 'another'`);
      assert.deepEqual(await read(), now);
      const names = C.passagesNow(w.contradictions, side.passage as never);
      const shown = await w.shown(held);
      const [its] = [shown.a, shown.b].filter((each) => each.document !== null);
      assert.deepEqual([names.length, names[1]], [2, (its?.side as unknown as typeof side).passage]);
      await w.done("ann", expungeDocument, { document: letter, ground: UNLAWFUL, reason: "It is of her health." });
      const gone = () => C.conflictsGone(w.contradictions, [side as never]).length;
      assert.equal(gone(), 1);
      await w.settle();
      assert.equal(gone(), 1);
    },

  // canon:xr88q9 — What Civicsmith filled into a letter from a document goes once that document is expunged
  // canon:0fk9vy — A coordinate offered to dissolve a conflict is itself a claim that needs evidence
  // canon:d5kpaf — An expunging leaves a tombstone, never the content
  "what was read before a file or a document went shows no difference after, and a fact goes with what states it":
    async (state, env) => {
      const w = await world(state, env);
      const { one, other } = await w.apart();
      const { letter, gives } = await sent(w, "It paid 90,000 dollars.");
      const side = await w.passage(letter, 1);
      const report = await w.read("It is a draft.\n");
      const [first, second] = [await w.flag(one.side, other.side), await w.flag(one.side, side)];
      const fact = (from: string) => {
        const of = { a: { value: LEAK, from }, b: { value: "final", from: one.question }, same: false };
        return { fact: { respect: "standing", what: "standing", ...of } };
      };
      const says = (shownBy: unknown, asOf?: string) => {
        const respects = [{ respect: "standing", accepted: null, shownBy: [shownBy] }];
        return w.act(first, { ...DIFFERS, respects, ...(asOf !== undefined && { asOf }) } as never);
      };
      const asOf = at(w.clock.now());
      w.clock.advance(1000);
      await gives();
      for (const old of [side, fact(letter)]) assert.deepEqual(refusal(await says(old, asOf))[0], "evidence_gone");
      assert.deepEqual([(await w.shown(first)).state, w.keeps(LEAK)], ["open", []]);
      value(await says(fact(report), at(w.clock.now())));
      assert.equal((await w.shown(first)).state, "resolved");
      // It is told to who may see the document that states it.
      await w.limit(report, [MINE]);
      const kept = (await w.shown(first, "dee")).difference?.respects[0];
      assert.deepEqual([kept?.shownBy, kept?.withheld], [[], true]);
      await w.done("ann", expungeDocument, { document: report, ground: CONFIDENTIAL, reason: "It is of her health." });
      assert.deepEqual([(await w.shown(first)).state, (await w.shown(second)).state], ["explained", "open"]);
      w.here.hold = true;
      await w.settle();
      assert.deepEqual(w.keeps(LEAK), ["evidence"]);
      w.here.hold = false;
      await w.pass(2 * DAY);
      assert.deepEqual(w.keeps(LEAK), []);
    },

  // canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
  // canon:3b8zze — A question the assistant surfaced in a run over a hidden project is seen only there until a member's act opens it to the team
  // canon:3d7khy — When bytes are removed from one home, what another home's readers are told depends on the ground
  "the note's day tells nothing of a hidden project's recommendation, and claims keep their quotations": async (
    state,
    env,
  ) => {
    const w = await world(state, env);
    const { one, other } = await w.apart();
    const { letter, gives } = await sent(w, "First.", "Second.");
    const through = await w.passage(letter, 1);
    const read = await w.flag(one.side, through);
    const joined = { key: "same_passage", through, roles: null } as never;
    const both = await w.judged(one.side, other.side, "undetermined", { joined });
    const { quoted } = (await w.shown(both)).raised;
    const removed = await gives();
    await w.settle();
    assert.deepEqual((await w.shown(both)).raised, { ...(await w.shown(both)).raised, reason: null, quoted });
    await w.pass(3 * DAY);
    await w.recommend(read, "scope", "Of another year.", "hidden");
    await w.pass(3 * DAY);
    const later = await gives();
    await w.settle();
    assert.notDeepEqual(later, removed);
    assert.deepEqual([(await w.shown(read, "bo")).removed, (await w.shown(read)).removed], [removed, later]);
  },

  // canon:xr88q9 — What Civicsmith filled into a letter from a document goes once that document is expunged
  // canon:5cajqx — A reading-room or paywalled standard's text is kept inside the team
  "the machine's words go with a letter that said how settled an amount is, and a table's members-only text is kept":
    async (state, env) => {
      const w = await world(state, env);
      const { one } = await w.apart();
      const { letter, gives } = await sent(w, "Final.");
      const [town, firm] = [await w.entity("body", "Port Ellery"), await w.entity("source", "Marsh & Sons")];
      const standing = { standing: "final", words: "Final", passage: { document: letter, extent: PARA(1) } };
      const settled = await w.paid(await w.read("It paid 80,000 dollars.\n"), "$80,000", town, firm, { standing });
      const lead = await w.judged(one.side, { amount: settled }, "world", { reason: LEAK });
      const kept = await w.read("It paid 70,000 dollars.\n");
      const table = sha256("the table");
      const declared = at(w.clock.now());
      w.here.tables.set(
        table,
        [letter, kept].map((document) => ({ document, extent: PARA(1), at: declared })),
      );
      const row = { source: { tableRow: { table, row: "1", binding: sha256("its binding") } } };
      const inTable = await w.flag(one.side, { amount: await w.paid(letter, "$70,000", town, firm, row) });
      w.here.kept.add(kept);
      const forRun = () => w.refused("run", C.readCandidate, { candidate: inTable });
      assert.equal(await forRun(), "candidate_unknown");
      const removed = await gives();
      assert.deepEqual([(await w.shown(lead)).raised.reason, (await w.shown(lead)).removed], [null, removed]);
      assert.equal(await forRun(), "candidate_unknown");
      await w.settle();
      assert.deepEqual(w.keeps(LEAK), []);
    },

  // canon:2tmbhk — Expunging reaches history and its manifest, leaving a tombstone
  // canon:72kdx3 — A member who receives material in confidence may limit the material itself to named projects, and may share it with more projects or open it to the team later
  "an amount in a table's row goes with the document the table was read from, and is in it": async (state, env) => {
    const w = await world(state, env);
    const { one } = await w.apart();
    const report = await w.read(text("What the office paid.", "Marsh & Sons,90000"));
    const [town, firm] = [await w.entity("body", "Port Ellery"), await w.entity("source", "Marsh & Sons")];
    const [table, binding] = [sha256("the table"), sha256("its binding")];
    const source = { tableRow: { table, row: "1", binding } };
    const read = (document: typeof report) => ({ document, extent: PARA(1), at: at(w.clock.now()) });
    w.here.tables.set(table, [read(report)]);
    const amount = { amount: await w.paid(report, "$90,000", town, firm, { source }) };
    const candidate = await flagged(w, one.side, amount, LEAK);
    const { a, b } = await w.shown(candidate);
    assert.deepEqual(
      [a, b].flatMap((side) => side.document?.id ?? []),
      [report],
    );
    const rests = C.restingReader(w.contradictions)([id(report)], [TIPS], [TIPS, DUES, MINE]);
    assert.deepEqual(rests, [candidate]);
    await w.done("ann", expungeDocument, { document: report, ground: UNLAWFUL, reason: "It is of her health." });
    assert.equal(await w.refused("ann", C.readCandidate, { candidate }), "candidate_unknown");
    await w.settle();
    assert.deepEqual(w.keeps(LEAK), []);
  },

  // canon:2tmbhk — Expunging reaches history and its manifest, leaving a tombstone
  // canon:a19qth — Purge clears declared tables only, and names the store it clears
  "what was said of an amount in a table goes with any document the table was declared from": async (state, env) => {
    const w = await world(state, env);
    const { one } = await w.apart();
    const [town, firm] = [await w.entity("body", "Port Ellery"), await w.entity("source", "Marsh & Sons")];
    const [table, binding] = [sha256("the table"), sha256("its binding")];
    const declare = async (words: string) => {
      const document = await w.read(text(words, "Marsh & Sons,90000"));
      const declared = { document, extent: PARA(1), at: at(w.clock.now()) };
      w.here.tables.set(table, [...(w.here.tables.get(table) ?? []), declared]);
      return document;
    };
    const report = await declare("What the office paid.");
    const copy = await declare("What the office paid, as the auditor has it.");
    const source = { tableRow: { table, row: "1", binding } };
    const amount = { amount: await w.paid(report, "$90,000", town, firm, { source }) };
    const raised = async () => {
      w.clock.advance(1000);
      const candidate = await flagged(w, one.side, amount, LEAK);
      const { a, b } = await w.shown(candidate);
      assert.ok([a, b].some(({ document }) => document?.id === report));
      return candidate;
    };
    const isGone = async (candidate: string) => {
      assert.equal(await w.refused("ann", C.readCandidate, { candidate }), "candidate_unknown");
      assert.notDeepEqual(w.keeps(LEAK), []);
    };
    const expunged = (document: string) =>
      w.done("ann", expungeDocument, { document, ground: UNLAWFUL, reason: "It is of her health." });

    const first = await raised();
    await expunged(copy);
    await isGone(first);
    await w.settle();
    assert.deepEqual(w.keeps(LEAK), []);
    // What the table had lost before takes nothing of what is said of it now; what it is declared from later does.
    const second = await raised();
    const later = await declare("What the office paid, as the paper has it.");
    await w.shown(second);
    await expunged(later);
    await isGone(second);
    await w.settle();
    assert.deepEqual(w.keeps(LEAK), []);

    const third = await raised();
    const last = await declare("What the office paid, as the minutes have it.");
    await w.cleared({ form: "bundle", bundle: last } as never);
    await isGone(third);
    await w.pass(DAY + 1);
    assert.deepEqual(w.keeps(LEAK), []);
  },

  // canon:2tmbhk — Expunging reaches history and its manifest, leaving a tombstone
  // canon:d5kpaf — An expunging leaves a tombstone, never the content
  "an observation expunged takes all that a document does, and nobody is answered any of it meanwhile": async (
    state,
    env,
  ) => {
    const w = await world(state, env);
    const { one, other } = await w.apart();
    const duty = await w.flag(one.side, other.side);
    const { observation, side } = await account(w, "I counted 90,000 dollars.");
    const candidate = await flagged(w, one.side, side, `The count names ${LEAK}.`);
    const question = await w.takeUp(candidate);
    const shownBy = [side] as unknown as readonly C.Evidence[];
    value(await w.act(duty, { ...DIFFERS, respects: [{ respect: "scope", accepted: null, shownBy }] }));
    await w.settle();
    const start = C.contradictionsChangedAfter(w.contradictions, null, 100).next;
    const before = C.contradictionsChangedAfter(w.contradictions, null, 100).changes;
    assert.ok(before.some((change) => change.candidate === candidate));
    await w.done("ann", expungeObservation, { observation, ground: UNLAWFUL, reason: "It is of her health." });

    assert.equal(await w.refused("ann", C.readCandidate, { candidate }), "candidate_unknown");
    assert.equal(C.candidateToActOn(w.acting, await w.as("ann"), { question }), null);
    assert.deepEqual([await w.ids(), (await w.marks(one.side)).map((mark) => mark.candidate)], [[duty], [duty]]);
    const { changes } = C.contradictionsChangedAfter(w.contradictions, null, 100);
    assert.ok(!changes.some((change) => change.candidate === candidate));
    const rests = C.restingReader(w.contradictions)([id(observation)], [TIPS], [TIPS, DUES, MINE]);
    assert.deepEqual(rests, [duty]);
    assert.deepEqual([(await w.shown(duty)).state, C.questionsToHandBack(w.acting, 10)], ["explained", []]);

    await w.settle();
    assert.deepEqual([w.keeps(LEAK), w.keeps(observation)], [[], ["stood"]]);
    assert.deepEqual(changedAfter(w, start), [[duty, "explained"]]);
    assert.deepEqual(C.questionsToHandBack(w.acting, 10), [question]);
  },

  // canon:5qbxm3 — A litigation hold stops an expunging for confidentiality; one for the other three grounds proceeds, with the hold recorded on it
  // canon:6vd4ys — The instance recovers from the loss of any signal by state, never by signal
  "what a confidential document leaves waits for a hold placed since, told to nobody, and its question does not":
    async (state, env) => {
      const w = await world(state, env);
      const { one } = await w.apart();
      const report = await w.read("It paid 90,000 dollars.\n");
      const candidate = await flagged(w, one.side, await w.passage(report), LEAK);
      const question = await w.takeUp(candidate);
      await w.conclude(question, { kind: "irreconcilable" });
      const gone = () => C.conflictsGone(w.contradictions, [{ in: report as never, what: "passage" }]);
      await w.done("ann", expungeDocument, { document: report, ground: CONFIDENTIAL, reason: "It is of her health." });
      const [unheard] = gone();
      assert.deepEqual([unheard?.wasOwed, unheard?.went], [true, null]);
      w.here.hold = true;
      await w.settle();
      const noted = gone();
      assert.deepEqual([noted.length, noted[0]?.went === null], [1, false]);
      assert.deepEqual(w.keeps(LEAK), ["words"]);
      assert.equal(await w.refused("ann", C.readCandidate, { candidate }), "candidate_unknown");
      assert.deepEqual([await w.ids(), await w.items(), await w.marks(one.side)], [[], [], []]);
      // Listed until it is noted, and never again, though what is left is removed only later.
      assert.deepEqual(C.questionsToHandBack(w.acting, 10), [question]);
      await w.together("ann", (tx) => {
        C.noteHandedBack(w.acting, tx, question);
        return { ok: true, value: true };
      });
      w.here.hold = false;
      await w.pass(2 * DAY);
      assert.deepEqual([w.keeps(LEAK), C.questionsToHandBack(w.acting, 10)], [[], []]);
      assert.deepEqual([gone(), w.keeps(candidate)], [noted, []], "it went as that was heard, and nothing names it");
    },

  // canon:y69pab — A candidate is append-only
  // canon:sdgnch — Each consumer's wake and due are asked afresh at every firing, every arming and every start
  "a side withdrawn or out of use is told to be held no longer at the next turn, and its conflict stays": async (
    state,
    env,
  ) => {
    const w = await world(state, env);
    const { one } = await w.apart();
    const words = "It paid 90,000 dollars.\n";
    const report = await w.read(words);
    const [town, firm] = [await w.entity("body", "Port Ellery"), await w.entity("source", "Marsh & Sons")];
    const fact = await w.paid(await w.read("It paid 80,000 dollars.\n"), "$80,000", town, firm);
    const amount = await w.flag(one.side, { amount: fact });
    const { observation, side } = await account(w, "I counted 90,000 dollars.");
    const said = await w.flag(one.side, side);
    const read = await w.flag(one.side, await w.passage(report));
    await w.settle();
    const start = C.contradictionsChangedAfter(w.contradictions, null, 100).next;
    await w.done("ann", withdrawFact, { fact, reason: "I misread it." } as never);
    await w.done("ann", withdrawObservation, { observation, reason: "I am not sure." });
    // A reader is told at once.
    for (const candidate of [amount, said])
      assert.equal(Object.values(await heldNow(w, candidate)).filter((held) => held).length, 1);
    await w.settle();
    assert.deepEqual(
      new Map(changedAfter(w, start) as [string, string][]),
      new Map([amount, said].map((of) => [of, "open"])),
    );
    assert.deepEqual(refusal(await w.raise(one.side, side)), ["side_unknown", ["side: b"]]);

    // The weekly scan finds a threat in a document, which is out of use from then on.
    const next = C.contradictionsChangedAfter(w.contradictions, start, 100).next;
    w.verdicts.set(sha256(bytesOf(words)), ["Win.Test"]);
    await w.pass(8 * DAY);
    assert.deepEqual(changedAfter(w, next), [[read, "open"]]);
    assert.equal(Object.values(await heldNow(w, read)).filter((held) => held).length, 1);
  },

  // canon:a19qth — Purge clears declared tables only, and names the store it clears
  // canon:sdgnch — Each consumer's wake and due are asked afresh at every firing, every arming and every start
  "a conflict goes with a question one of its sides is of, and one taken up comes back when its question goes": async (
    state,
    env,
  ) => {
    const w = await world(state, env);
    const { one, other } = await w.apart();
    const third = await w.claims("And later?", "The office paid nothing at all.");
    const first = await w.flag(one.side, other.side);
    const kept = await w.flag(one.side, third.side);
    const [lost, question] = [await w.takeUp(first), await w.takeUp(kept)];
    const { changes } = C.contradictionsChangedAfter(w.contradictions, null, 100);
    const told = changes.filter((one) => one.candidate === first).map(({ position, at }) => ({ position, at }));
    const goneOf = (...named: readonly { readonly side: C.SideAsked }[]) =>
      C.conflictsGone(w.contradictions, named.map(({ side }) => side) as unknown as readonly C.SideNamed[]);
    assert.deepEqual(goneOf(one, other, third), []);
    await w.cleared({ form: "bundle", bundle: other.question } as never);
    assert.equal(await w.refused("ann", C.readCandidate, { candidate: first }), "candidate_unknown");
    assert.deepEqual(w.keeps(first), []);
    assert.deepEqual(w.keeps(other.question), []);
    assert.deepEqual([await w.ids(), C.questionsToHandBack(w.acting, 10)], [[kept], [lost]]);
    const [gone, ...more] = goneOf(one, third);
    assert.deepEqual([gone?.changes, gone?.wasOwed, more, goneOf(third)], [told, true, [], []]);
    assert.deepEqual([gone?.a, gone?.b].flat(), [one.side], "of the side that wasn't named nothing is told");
    assert.ok(gone !== undefined && gone.went !== null && gone.raised === told[0]?.at);
    assert.equal(goneOf(other).length, 1, "it is found by the side that is gone too");
    const { next } = C.contradictionsChangedAfter(w.contradictions, null, 100);
    await w.cleared({ form: "bundle", bundle: question } as never);
    assert.deepEqual([(await w.shown(kept)).state, w.keeps(question)], ["open", []]);
    // Nobody tells of a purge, so the packages above hear of it within the day.
    await w.pass(DAY);
    assert.deepEqual(changedAfter(w, next), [[kept, "open"]]);
  },

  // canon:3b8zze — A question the assistant surfaced in a run over a hidden project is seen only there until a member's act opens it to the team
  // canon:a19qth — Purge clears declared tables only, and names the store it clears
  "what only a hidden project saw goes with the project": async (state, env) => {
    const w = await world(state, env);
    const { one, other } = await w.apart();
    const candidate = await w.judged(one.side, other.side, "record", { reason: LEAK }, "hidden");
    await w.cleared({ form: "bundle", bundle: MINE } as never);
    assert.equal(await w.refused("ann", C.readCandidate, { candidate }), "candidate_unknown");
    assert.deepEqual(w.keeps(LEAK), []);
  },

  // canon:72kdx3 — A member who receives material in confidence may limit the material itself to named projects, and may share it with more projects or open it to the team later
  "a document that a member's conflict stands on cannot be limited to some; one that a machine alone found can": async (
    state,
    env,
  ) => {
    const w = await world(state, env);
    const { one } = await w.apart();
    const [report, other] = [await w.read("It paid 90,000 dollars.\n"), await w.read("It paid 80,000 dollars.\n")];
    const candidate = await w.flag(one.side, await w.passage(report));
    await w.judged(one.side, await w.passage(other), "world");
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
});
