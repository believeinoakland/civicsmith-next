// The hold by which `slice/contradiction-acts` raises candidates and keeps acts: what each writes and refuses, which
// act gives way to which, and a side's standing as its source has it.
import assert from "node:assert/strict";
import { stateReading } from "@civicsmith/intake-interpretation";
import { dimensionsReader, neighbours } from "@civicsmith/kernel-dimension";
import type { Id } from "@civicsmith/kernel-grammar";
import type { WorkProposalId } from "@civicsmith/kernel-work";
import { withdrawLeg } from "@civicsmith/slice-citing";
import { casesObject } from "@civicsmith/workers-test/cases";
import * as C from "../../contract.ts";
import { type CallerName, DIFFERS, DUES, PARA, TIPS, value, type World, world } from "./support.ts";

const refusal = (outcome: { readonly ok: boolean }) => {
  const { code, facts = [] } = outcome as {
    code?: string;
    facts?: readonly { name: string; value?: unknown; code?: string }[];
  };
  return [code, facts.map((told) => `${told.name}: ${told.code ?? told.value}`)];
};
const toActOn = async (w: World, candidate: string, who: CallerName = "ann") =>
  C.candidateToActOn(w.acting, await w.as(who), { candidate });
const stands = async (w: World, candidate: string) => {
  const one = await toActOn(w, candidate);
  return [one?.weight, one?.state, one?.undoable];
};
const WRONG = { did: "one_said_wrong", wrong: "a", words: "It misreads the ledger." } as const;
const REOPENED = { did: "reopened", words: "It isn't settled." } as const;

export const Cases = casesObject({
  // canon:y69pab — A candidate is append-only
  // canon:vpkf33 — The judgment returns one of five labels, both sides quoted, and one sentence of reason
  "two sides are raised once, whichever is given first, and a refusal names the side as it was given": async (
    state,
    env,
  ) => {
    const w = await world(state, env);
    const { one, other } = await w.apart();
    const [a, b] = [one.side, other.side];
    const nobody = { claim: { question: one.question, version: "never" } };
    assert.deepEqual(refusal(await w.raise(nobody, b)), ["side_unknown", ["side: a"]]);
    assert.deepEqual(refusal(await w.raise(a, nobody)), ["side_unknown", ["side: b"]]);
    assert.deepEqual(refusal(await w.raise(a, a)), ["sides_one", []]);
    assert.deepEqual(refusal(await w.raise(a, b, { reason: " " })), ["text_malformed", ["field: reason"]]);
    const long = refusal(await w.raise(a, b, { reason: "x".repeat(2001) }));
    assert.deepEqual(long, ["text_malformed", ["field: reason", "size: 2001", "bound: 2000"]]);
    const quoted = { a: "The office paid 40,000 dollars.", b: "The office paid 40,000 dollars." };
    const judged = { label: "record", quoted, proposal: `proposal-${"0".repeat(32)}` } as never;
    assert.deepEqual(refusal(await w.raise(a, b, { judged }, "run")), ["quote_absent", ["side: b"]]);
    assert.equal((await w.listed()).none, "none_judged");

    const first = value(await w.raise(a, b));
    assert.deepEqual([first.already, first.proposal], [false, null]);
    assert.deepEqual(value(await w.raise(b, a, {}, "bo")), { ...first, already: true });
  },

  // canon:n6qh7z — A candidate labeled precision or unrelated is never shown as a tension, and is counted
  // canon:64jrjc — Pairing runs as a member, and never reveals that a hidden project holds a conflicting claim
  "a judgment of no conflict stands for the machine, and gives no answer to a member who says that there is one":
    async (state, env) => {
      const w = await world(state, env);
      const { one, other } = await w.apart();
      const pairs = [
        { a: other.side, b: one.side, through: null },
        { a: one.side, b: one.side, through: null },
      ];
      const standing = async () => value(C.pairsStanding(w.acting, await w.as("bo"), null))(pairs);
      const none = await w.judged(one.side, other.side, "precision");
      const [before, same] = await standing();
      assert.deepEqual(same, null);
      assert.deepEqual([before?.a, before?.b], [other.side, one.side]);
      assert.deepEqual(
        [before?.candidate, before?.noConflict?.judged, before?.noConflict?.by],
        [null, none, "machine"],
      );
      assert.equal(await w.judged(one.side, other.side, "record"), none);
      assert.equal(await toActOn(w, none), null);
      const flagged = await w.flag(one.side, other.side);
      assert.equal((await standing())[0]?.candidate, flagged);
      const about = { document: "INF-2026-none" };
      assert.equal(refusal(C.pairsStanding(w.acting, await w.as("bo"), about))[0], "about_unknown");
    },

  // canon:tkdmtt — A record candidate is a duty that cannot be muted and leaves only by resolution
  // canon:gmrm05 — A difference stated with evidence resolves in one act; without it, the candidate is explained, not yet shown
  "each act gives way as the rows say, and one that a candidate has no way for is a defect that writes nothing": async (
    state,
    env,
  ) => {
    const w = await world(state, env);
    const { one, other } = await w.apart();
    const lead = await w.judged(one.side, other.side, "undetermined");
    assert.deepEqual(await stands(w, lead), ["lead", "open", false]);
    await assert.rejects(w.act(lead, DIFFERS), /has|kept on a candidate/);
    value(await w.act(lead, { did: "dismissed", as: "not_same_matter", words: null }));
    assert.deepEqual(await stands(w, lead), ["lead", "dismissed", true]);
    await assert.rejects(w.act(lead, { did: "said_to_conflict", words: "They do." }), /dismissed, a lead/);
    value(await w.act(lead, REOPENED));
    value(await w.act(lead, { did: "said_to_conflict", words: "They do conflict." }, "bo"));
    assert.deepEqual(await stands(w, lead), ["duty", "open", true]);
    assert.equal((await w.shown(lead)).saidToConflict?.by, "bo");
    await assert.rejects(w.act(lead, { did: "dismissed", as: "same_fact", words: null }), /open, a duty/);

    value(await w.act(lead, DIFFERS));
    assert.deepEqual(await stands(w, lead), ["duty", "explained", true]);
    const said = { ...DIFFERS, said: { a: "x".repeat(201), b: null } };
    assert.deepEqual(refusal(await w.act(lead, said)), [
      "text_malformed",
      ["field: said.a", "size: 201", "bound: 200"],
    ]);
    value(await w.act(lead, WRONG));
    assert.deepEqual(await stands(w, lead), ["duty", "resolved", true]);
    const differences = (await toActOn(w, lead))?.differences;
    assert.deepEqual(
      differences?.map(({ undone, shown }) => [undone, shown]),
      [[true, false]],
    );
    // Taking the last back brings back nothing that it took the place of, and then the word that made it a duty goes.
    value(await w.act(lead, REOPENED));
    assert.deepEqual(await stands(w, lead), ["duty", "open", true]);
    value(await w.act(lead, REOPENED));
    assert.deepEqual(await stands(w, lead), ["lead", "open", false]);
    await assert.rejects(w.act(lead, REOPENED), /nothing stands/);
    const did = (await w.history(lead)).map((act) => act.did);
    assert.equal(did.length, 8);
    assert.equal(refusal(await w.act("CTD-2026-aaaaaaaaaaaaaaaa", WRONG))[0], "candidate_unknown");
  },

  // canon:m71rfn — A candidate a member takes up becomes an inquiry, with every obligation of a conclusion
  // canon:vg3drg — A contradiction inquiry is resolved by the question's own conclusion, never by one project's stance
  "a candidate taken up is decided by its question alone, and read by it": async (state, env) => {
    const w = await world(state, env);
    const { one, other } = await w.apart();
    const candidate = await w.flag(one.side, other.side);
    const question = await w.takeUp(candidate);
    assert.deepEqual(await stands(w, candidate), ["duty", "taken_up", false]);
    await assert.rejects(w.act(candidate, WRONG), /taken_up, a duty/);
    await w.conclude(question, {
      kind: "differ",
      respects: [{ respect: "scope", accepted: null, shownBy: [] }],
      said: { a: "of the pier", b: null },
    });
    assert.deepEqual(await stands(w, candidate), ["duty", "explained", false]);
    assert.equal((await w.history(candidate))[0]?.did, "said_to_differ");
    const read = C.candidateToActOn(w.acting, await w.as("bo"), { question });
    assert.deepEqual([read?.candidate, read?.takenUp?.question, read?.timesTakenUp], [candidate, question, 1]);
    assert.deepEqual(
      read?.differences.map(({ undone }) => undone),
      [false],
    );
    assert.equal(C.candidateToActOn(w.acting, await w.as("bo"), { question: one.question }), null);
  },

  // canon:3b8zze — A question the assistant surfaced in a run over a hidden project is seen only there until a member's act opens it to the team
  // canon:jzwjqt — An act that can never be undone shows the Irreversible weight, and opens the full dialog where it is not a publication
  "who sees a hidden project's finding is told that the first act on it, or a respect taken from it, opens it to all":
    async (state, env) => {
      const w = await world(state, env);
      const { one, other } = await w.apart();
      const candidate = await w.judged(one.side, other.side, "record", {}, "hidden");
      assert.equal(await toActOn(w, candidate, "bo"), null);
      const own = await w.shown(candidate);
      assert.deepEqual([own.firstActOpens, own.raised.by], [true, "machine"]);
      assert.equal((await w.history(candidate))[0]?.words, "The two cannot both be so.");
      const recommended = await w.recommend(candidate, "scope", "As her rent is.", "hidden");
      assert.equal(await w.refused("bo", C.readCandidate, { candidate }), "candidate_unknown");
      value(await w.act(candidate, { did: "one_said_wrong", wrong: "b", words: "The later ledger says so." }));
      value(await w.act(candidate, REOPENED));
      const open = async (who: CallerName) => {
        const shown = await w.shown(candidate, who);
        return [shown.firstActOpens, shown.recommended.map((each) => [each.proposal, each.takingOpens])];
      };
      assert.deepEqual(await open("ann"), [false, [[recommended, true]]]);
      assert.deepEqual(await open("bo"), [false, []]);
      const asking = { request: null, after: null, limit: 5 };
      const proposals = async (who: CallerName) =>
        C.recommendationsOpen(w.acting, await w.as(who), asking, w.work).map((each) => each.id);
      assert.deepEqual([await proposals("ann"), await proposals("bo")], [[recommended], []]);
      const respects = [{ respect: "scope", accepted: recommended, shownBy: [] }] as const;
      value(await w.act(candidate, { ...DIFFERS, respects, words: null }));
      const taken = await w.shown(candidate, "bo");
      assert.equal(taken.difference?.respects[0]?.accepted, recommended);
      assert.deepEqual((await toActOn(w, candidate, "bo"))?.differences[0]?.recommended, ["scope"]);
    },

  // canon:qgypzy — A figure's standing is what its source says of it, and undetermined where the source says nothing
  // canon:gkan9r — A resolution records its kind, in three families: dissolved, corrected, genuine
  "how settled a source says that a side is, is shown with its words, and beside the other side's as a fact": async (
    state,
    env,
  ) => {
    const w = await world(state, env);
    const [payer, payee] = [await w.entity("office", "the harbor office"), await w.entity("body", "Dredge Co")];
    const early = await w.read("The office paid $1,200, a preliminary count.\n");
    const late = await w.read("The office paid $1,204.\n");
    const place = PARA(0);
    const words = {
      standing: "preliminary",
      words: "a preliminary count",
      passage: { document: early, extent: place },
    };
    const amounts = [
      await w.paid(early, "$1,200", payer, payee, { standing: words }),
      await w.paid(late, "$1,204", payer, payee),
    ].map((amount) => ({ amount }));
    const [first, second] = amounts;
    if (first === undefined || second === undefined) return assert.fail("no amounts");
    const shown = await w.shown(await w.flag(first, second));
    const sideOf = (one: C.CandidateShown, amount: string) =>
      [one.a, one.b].find(({ side }) => "amount" in side && String(side.amount) === amount)?.standing;
    const { passage } = words;
    assert.deepEqual(sideOf(shown, first.amount), { value: "preliminary", words: words.words, passage });
    assert.deepEqual(sideOf(shown, second.amount), { undetermined: "not_read" });
    const fact = (one: C.CandidateShown) => one.facts.filter(({ respect }) => respect === "standing");
    assert.deepEqual(
      fact(shown).map(({ what, same }) => [what, same]),
      [["standing", null]],
    );

    const measures = null;
    const standing = { is: "final", place, quote: "The office paid" } as const;
    const data = [{ part: null, measures, period: null, standing }];
    await w.done("ann", stateReading, { document: late, justification: "The clerk said so.", data } as never);
    const passages = [await w.passage(early), await w.passage(late)] as const;
    const apart = await w.shown(await w.flag(passages[0], passages[1]));
    const told = [apart.a, apart.b].map(({ side, standing: has }) => ["passage" in side && side.passage.document, has]);
    assert.deepEqual(Object.fromEntries(told), {
      [early]: { undetermined: "not_read" },
      [late]: { value: "final", words: "The office paid", passage: { document: late, extent: place } },
    });
    // A claim or a conclusion has no standing, so none is set beside one that has.
    const { side } = await w.claims("What was paid?", "The office paid 2,000 dollars.");
    const mixed = await w.shown(await w.flag(side, passages[1]));
    assert.deepEqual([[mixed.a, mixed.b].filter((each) => each.standing === null).length, fact(mixed)], [1, []]);
  },

  // canon:pqp2ac — A conflict with a project the member may not see is told without anything about the other side
  // canon:7mtpmt — What is never compared
  "a side is held by the projects whose questions rest on it, in an accepted version too, and never by a hunch": async (
    state,
    env,
  ) => {
    const w = await world(state, env);
    const [paid, owed] = [await w.read("It paid 40,000 dollars.\n"), await w.read("It paid 90,000 dollars.\n")];
    const candidate = await w.flag(await w.passage(paid), await w.passage(owed));
    const held = async () => (await w.ids({ about: { project: TIPS } })).length;
    const question = await w.open("What did it pay?");
    await w.draw(TIPS, question);
    await w.cite(question, { document: paid, place: null }, { hunch: true });
    assert.equal(await held(), 0);
    const sure = await w.cite(question, { document: owed, place: null });
    assert.equal(await held(), 1);
    // The leg leaves the live basis and stays in the version that was accepted on it.
    await w.version(question, "first", "The office paid 90,000 dollars.");
    await w.move(question, "first", "accepted");
    await w.cite(question, { document: await w.read("Another ledger.\n"), place: null });
    await w.done("ann", withdrawLeg, { question, leg: sure, reason: "It is not needed." });
    assert.equal(await held(), 1);
    assert.equal((await toActOn(w, candidate, "bo"))?.told, true);
    assert.equal((await toActOn(w, candidate, "cy"))?.told, false);
  },

  // canon:8ghvb1 — Undetermined is a first-class answer
  // canon:bt5wc0 — A member sees both sides in the record's own words, never a machine verdict
  "a passage longer than one answer holds is told to be given in part, and so is a judgment on it": async (
    state,
    env,
  ) => {
    const w = await world(state, env);
    const long = await w.passage(await w.read(`${"word ".repeat(30_000)}and the end.\n`), 0);
    const other = await w.passage(await w.read("It paid 90,000 dollars.\n"));
    const ctx = await w.as("ann");
    const [side] = await C.sidesShown(w.acting, ctx, [long as never]);
    assert.deepEqual([side?.words?.length, side?.readInPart], [100_000, true]);
    await w.judged(long, other, "unrelated");
    const [pair] = value(C.pairsStanding(w.acting, ctx, null))([{ a: long, b: other, through: null }]);
    assert.equal(pair?.noConflict?.readInPart, true);
  },

  // canon:vpkf33 — The judgment returns one of five labels, both sides quoted, and one sentence of reason
  "words quoted of a rule are shown only while they stand there, and never as other words read since": async (
    state,
    env,
  ) => {
    const w = await world(state, env);
    const words = "A fee is owed for the pier.";
    const law = await w.law(await w.read(`${words}\n`));
    const candidate = await w.judged(law, await w.passage(await w.read("None is owed.\n")), "world");
    const quoted = async () => (await w.shown(candidate)).raised.quoted;
    assert.deepEqual(Object.values((await quoted()) ?? {}).sort(), [words, "None is owed."]);
    // The document's text as another reading of it would leave it, since nothing here reads one file two ways.
    const read = "A fee is owned for the pier";
    state.storage.sql.exec("UPDATE corpus__intake_text__unit SET text = ? WHERE text = ?", read, words);
    assert.equal(await quoted(), null);
  },

  // canon:5cajqx — A reading-room or paywalled standard's text is kept inside the team
  "the words of a rule and of a passage kept inside the team are given to a member alone": async (state, env) => {
    const w = await world(state, env);
    const [kept, words] = [await w.read("A fee is owed for the pier.\n"), "A fee is owed for the pier."];
    const sides = [await w.law(kept), await w.passage(kept)] as never[];
    w.here.kept.add(kept);
    const told = async (who: "ann" | "away" | "run") =>
      (await C.sidesShown(w.acting, await w.as(who), sides)).map((side) => [
        side?.words,
        side?.wordsAbsent,
        side?.readInPart,
      ]);
    const given = [words, null, false];
    assert.deepEqual(await told("ann"), [given, given]);
    assert.deepEqual(await told("away"), [given, given]);
    // More stands there than the assistant is given, so nothing is concluded from its silence.
    const withheld = [null, "held", true];
    assert.deepEqual(await told("run"), [withheld, withheld]);
  },

  // canon:5cajqx — A reading-room or paywalled standard's text is kept inside the team
  // canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
  // canon:m3nb22 — A count is a disclosure
  "over a document that holds a text kept inside the team the assistant is told by nothing whether a pair was ever judged":
    async (state, env) => {
      const w = await world(state, env);
      const office = await w.entity("office", "HARBOR-7");
      const [open, kept, third] = [
        await w.read("The harbor office paid.\n\nIn May.\n"),
        await w.read("The harbor office owes.\n\nSince May.\n"),
        await w.read("The harbor office pays in June.\n"),
      ];
      // Something open joins them, by an entity and by a question.
      for (const document of [open, kept, third]) await w.names(document, "harbor office", "HARBOR-7");
      const asking = await w.open("Did it pay?");
      await w.cite(asking, { document: open, place: null });
      await w.cite(asking, { document: kept, place: null }, { role: "cuts_against" });
      const [a, b, c] = [await w.passage(open, 0), await w.passage(kept, 0), await w.passage(third, 0)];
      // Two claims have no document, but may be judged by the passage that both rest on.
      const [paid, owed] = [
        await w.claims("What did it pay?", "It paid all.", { on: kept }),
        await w.claims("What does it owe?", "It owes all.", { on: kept }),
      ];
      // Two more rest on one that is limited too, which the assistant in bo's run may not see.
      const limited = await w.read("The harbor office lets a pier.\n");
      await w.limit(limited, [DUES]);
      const [lets, holds] = [
        await w.claims("What does it let?", "It lets a pier.", { on: limited, limited: true }),
        await w.claims("What does it hold?", "It holds no pier.", { on: limited, limited: true }),
      ];
      // And the words of a rule are kept, against an open passage that a finding rests on.
      const lawText = await w.read("No office may owe.\n");
      const rule = (await w.law(lawText)) as unknown as C.Side;
      const finding = await w.claims("Was it paid in time?", "It was paid in time.", { on: open });
      await w.settle();
      const passage = b.passage as never;
      const reader = dimensionsReader(w.dimensions);
      /** What every read here gives a caller, asked of the things and by a candidate, a question and a recommendation. */
      const told = async (who: CallerName, by: { candidate: string; question: string; recommendation: string }) => {
        const ctx = await w.as(who);
        const lists = [];
        for (const about of [
          null,
          { document: open },
          { document: kept },
          { passage: b.passage },
          { entity: office },
          { question: asking },
          { question: paid.question },
        ])
          for (const order of ["newest", "stated_date"] as const)
            lists.push(await w.listed({ about: about as never, order }, who));
        const through = [null, { entity: office }, { question: asking }] as never[];
        const pairs = through.map((one) => ({ a, b, through: one }));
        const claims = [null, { passage }].map((one) => ({ a: paid.side, b: owed.side, through: one }));
        const others = [
          { a, b: rule, through: null },
          { a: lets.side, b: holds.side, through: null },
        ];
        const sides = [a, b, paid.side, owed.side, rule, lets.side, holds.side];
        const met = [open, kept, paid.question, owed.question].map((node) => {
          const ask = { node: node as Id<string>, kinds: null, at: null, after: null, limit: 10 };
          return value(neighbours(reader, ctx, C.CONTRADICTION_PACKAGE.name, ask));
        });
        const asked = { request: null, limit: 10 } as const;
        const { candidate, question, recommendation } = by;
        return {
          lists,
          pairs: value(C.pairsStanding(w.acting, ctx, null))([...pairs, ...claims, ...others]),
          marks: await w.done(who, C.marksOn, { sides }),
          tensions: C.tensionsOn(w.contradictions, ctx, sides as never),
          contested: [open, kept].map((one) => C.contestedReader(w.contradictions)(ctx, one)),
          met,
          disclosed: await Promise.all(
            [paid, finding].map(async ({ question: of }) =>
              value(
                await C.conflictsToDisclose(
                  w.contradictions,
                  ctx,
                  { project: TIPS, question: of, version: "first" },
                  null,
                ),
              ),
            ),
          ),
          open: [null, recommendation].map((after) =>
            C.recommendationsOpen(w.acting, ctx, { ...asked, after: after as never }, w.work),
          ),
          all: C.candidatesToTell(w.acting, ctx, null, 50),
          read: [
            await w.refused(who, C.readCandidate, { candidate }),
            await w.refused(who, C.candidateHistory, { candidate, after: null, limit: 9 }),
          ],
          acted: [{ candidate }, { question }, { recommendation }].map((of) => C.candidateToActOn(w.acting, ctx, of)),
        };
      };
      const keep = () => {
        w.here.keptIn.set(kept, (place) => place.kind !== "doc-para" || place.para === 1);
        for (const one of [limited, lawText]) w.here.kept.add(one);
        w.here.lawKept = true;
      };
      keep();
      const none = { candidate: "CTD-2026-none", question: asking, recommendation: "proposal-none" };
      const never = await told("run", none);
      const neverToHelper = await told("helper", none);

      w.here.keptIn.delete(kept);
      w.here.kept.clear();
      w.here.lawKept = false;
      const joined = { key: "same_entity", through: { entity: office as never }, roles: null } as const;
      const candidate = await w.judged(a, b, "world", { joined });
      const recommendation = await w.recommend(candidate, "time_or_occasion", "It owes since May.", "run");
      await w.judged(c, b, "unrelated", { joined });
      const duty = await w.judged(paid.side, owed.side, "record", {
        joined: { key: "same_passage", through: { passage }, roles: null },
      });
      value(await w.act(candidate, { did: "dismissed", as: "same_fact", words: null }));
      value(await w.act(candidate, REOPENED));
      const ofRule = await w.judged(a, rule, "world");
      const onRule = await w.recommend(ofRule, "scope", "The rule is of later.", "run");
      await w.conclude(await w.takeUp(ofRule), { kind: "irreconcilable" });
      const ofLimited = await w.judged(lets.side, holds.side, "record");
      await w.settle();
      const toldOpen = await told("run", { candidate: ofRule, question: asking, recommendation: onRule });
      assert.deepEqual(
        toldOpen.disclosed[1]?.items.map((one) => one.candidate),
        [ofRule],
      );
      keep();
      assert.deepEqual(await told("run", { candidate: ofRule, question: asking, recommendation: onRule }), never);
      const byLimited = { candidate: ofLimited, question: asking, recommendation: onRule };
      assert.deepEqual(await told("helper", byLimited), neverToHelper);
      assert.deepEqual(await told("run", { candidate, question: asking, recommendation }), never);
      // Nor once a member took one up, whose question names its two sides by itself.
      const question = await w.takeUp(candidate);
      await w.settle();
      assert.deepEqual(await told("run", { candidate, question, recommendation }), never);
      const { lists, pairs, marks, contested } = never;
      assert.ok(lists.every(({ items, none: why }) => items.length === 0 && why === "none_judged"));
      assert.deepEqual(
        lists.map((one) => "membersOnly" in one),
        [null, open, kept, b, office, asking, paid].flatMap((one) => [
          one === kept || one === b,
          one === kept || one === b,
        ]),
      );
      const isMarked = (one: object | null) => one !== null && "membersOnly" in one;
      const unmarked = [false, false, false, false, false];
      assert.deepEqual(marks.map(isMarked), [false, true, ...unmarked]);
      // The assistant in bo's run is told of no pair over what he may not see, and by nothing why.
      const [ofKeptRule, ofSharedLeg] = pairs.slice(-2);
      assert.deepEqual(
        [pairs.slice(0, -2).every(isMarked), ofKeptRule, isMarked(ofSharedLeg ?? null)],
        [true, null, true],
      );
      assert.deepEqual(
        [neverToHelper.pairs.at(-1), neverToHelper.marks.slice(-2).map(isMarked)],
        [null, [false, false]],
      );
      const reason = "The two cannot both be so.";
      assert.deepEqual(refusal(await w.raise(lets.side, holds.side, { reason }, "helper"))[0], "side_unknown");
      // Nor is a pair with such a rule one that a member may hand to it.
      const handed = C.pairsStanding(w.acting, await w.as("ann"), null, true);
      assert.deepEqual(value(handed)([{ a, b: rule, through: null }]), [null]);
      assert.deepEqual(contested, [false, null]);
      const forAnyone = { candidate: candidate as C.CandidateId, forAnyone: true } as const;
      assert.equal(C.candidateToActOn(w.acting, await w.as("ann"), forAnyone), null);

      // What is judged there is answered alike, and none is made beside one that stands.
      const again = async (one: typeof a, other: typeof b) => {
        const quoted = { a: "harbor office", b: "harbor office" };
        const judged = { label: "world", quoted, proposal: `proposal-${"7".repeat(32)}` as WorkProposalId } as const;
        return value(await w.raise(one, other, { judged }, "run"));
      };
      const answered = { candidate: null, proposal: null, already: null, membersOnly: true };
      const whole = async () => (await w.listed({})).items.length;
      const before = await whole();
      assert.deepEqual([await again(a, b), await whole()], [answered, before]);
      const fourth = await w.passage(await w.read("The harbor office owed.\n"), 0);
      assert.deepEqual([await again(fourth, b), await whole()], [answered, before + 1]);
      const [all] = (await told("ann", { candidate, question, recommendation })).lists;
      assert.ok([candidate, duty].every((id) => all?.items.some((one) => one.candidate === id)));
      assert.deepEqual([all?.noConflict.unrelated, all !== undefined && "membersOnly" in all], [1, false]);
    },

  // canon:y0t5qf — Every amount states its precision: exact, rounded, approximate or a range
  // canon:5cajqx — A reading-room or paywalled standard's text is kept inside the team
  "an amount read from a text kept inside the team is told by its digits, and is still approximate": async (
    state,
    env,
  ) => {
    const w = await world(state, env);
    const office = await w.entity("office", "HARBOR-7");
    const paid = await w.read("The harbor office paid about $40,000.\n");
    const amount = { amount: await w.paid(paid, "about $40,000", office, office) } as never;
    w.here.kept.add(paid);
    const words = async (who: "ann" | "run") => (await C.sidesShown(w.acting, await w.as(who), [amount]))[0]?.words;
    assert.deepEqual([await words("ann"), await words("run")], ["about $40,000", "~USD 40000"]);
  },
});
