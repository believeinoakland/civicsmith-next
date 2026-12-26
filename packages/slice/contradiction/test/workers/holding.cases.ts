// The hold by which `slice/contradiction-acts` raises candidates and keeps acts: what each writes and refuses, which
// act gives way to which, and a side's standing as its source has it.
import assert from "node:assert/strict";
import { stateReading } from "@civicsmith/intake-interpretation";
import { withdrawLeg } from "@civicsmith/slice-citing";
import { reportWrongResolution } from "@civicsmith/substrate-entities";
import { casesObject } from "@civicsmith/workers-test/cases";
import * as C from "../../contract.ts";
import { type CallerName, DIFFERS, PARA, TIPS, value, type World, world } from "./support.ts";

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
        C.recommendationsOpen(w.acting, await w.as(who), asking).map((each) => each.id);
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
  "a text kept inside the team holds back from the assistant what it alone joined, made before it was kept too": async (
    state,
    env,
  ) => {
    const w = await world(state, env);
    const office = await w.entity("office", "HARBOR-7");
    const [open, kept, third] = [
      await w.read("The harbor office paid.\n"),
      await w.read("The harbor office owes.\n"),
      await w.read("The harbor office pays in May.\n"),
    ];
    for (const document of [open, kept, third]) await w.names(document, "harbor office", "HARBOR-7");
    const joined = { key: "same_entity", through: { entity: office as never }, roles: null } as const;
    const sides = { a: await w.passage(open), b: await w.passage(kept) };
    const reason = "The harbor office paid and it owes.";
    const candidate = await w.judged(sides.a, sides.b, "world", { joined, reason });
    const none = await w.judged(await w.passage(third), sides.b, "unrelated", { joined, reason });
    await w.recommend(candidate, "time_or_occasion", "It owes since May.", "run");
    /** What a caller is told of the two, by every read that lists or counts them. */
    const told = async (who: "ann" | "run") => {
      const ctx = await w.as(who);
      const lists = [];
      for (const about of [null, { document: open }, { document: kept }, { entity: office }]) {
        const { items, noConflict, none: why } = await w.listed({ about }, who);
        lists.push([items.length, noConflict.unrelated, why]);
      }
      const standings = value(C.pairsStanding(w.acting, ctx, null));
      const [byEntity, byNothing] = standings([
        { ...sides, through: joined.through },
        { ...sides, through: null },
      ]);
      const asked = { request: null, after: null, limit: 10 } as const;
      return {
        lists,
        pair: byEntity?.candidate ?? null,
        found: byNothing?.candidate ?? null,
        acted: C.candidateToActOn(w.acting, ctx, { candidate })?.candidate ?? null,
        open: C.recommendationsOpen(w.acting, ctx, asked).map(({ proposal }) => proposal.respects[0]?.reason),
      };
    };
    const whole = await told("ann");
    assert.deepEqual(whole.lists[0], [1, 1, null]);
    assert.deepEqual([whole.pair, whole.found, whole.acted], [candidate, candidate, candidate]);
    assert.deepEqual(await told("run"), whole);

    w.here.kept.add(kept);
    assert.deepEqual(await told("ann"), whole);
    const nothing = [0, 0, "none_judged"];
    const lists = [nothing, nothing, nothing, nothing];
    assert.deepEqual(await told("run"), { lists, pair: null, found: null, acted: null, open: [] });
    assert.equal(await w.refused("run", C.readCandidate, { candidate }), "candidate_unknown");
    const forAnyone = { candidate, forAnyone: true } as const;
    assert.equal(C.candidateToActOn(w.acting, await w.as("ann"), forAnyone), null);

    // A question that rests on both joins them openly: each is told by that, without what the machine wrote.
    const question = await w.open("Did it pay?");
    await w.cite(question, { document: open, place: null });
    for (const document of [kept, third])
      await w.cite(question, { document, place: null }, { role: document === kept ? "cuts_against" : "supports" });
    await w.settle();
    const read = async (who: "ann" | "run") => {
      const one = await w.shown(candidate, who);
      const { raised, recommended } = one;
      const raising = (await w.history(candidate, who)).at(-1);
      const through = { question } as never;
      const pair = { a: await w.passage(third), b: sides.b, through };
      const [other] = value(C.pairsStanding(w.acting, await w.as(who), null))([pair]);
      const reasons = [raised.reason, raising?.words, recommended[0]?.respects[0]?.reason, other?.noConflict?.reason];
      const marked = [raised, raising, recommended[0], other?.noConflict].map(
        (each) => each !== undefined && each !== null && "membersOnly" in each && each.membersOnly,
      );
      const raisings = [raised, raising, other?.noConflict].map((each) => [each?.by, each?.at]);
      assert.equal(other?.noConflict?.judged, none);
      return { one, reasons, marked, raisings, fact: one.facts.find(({ what }) => what === "entities") };
    };
    const [member, assistant] = [await read("ann"), await read("run")];
    assert.deepEqual([member.one.joined?.key, member.fact?.same], ["same_entity", true]);
    assert.deepEqual(member.reasons, [reason, reason, "It owes since May.", reason]);
    assert.deepEqual([member.marked.some(Boolean), member.fact?.membersOnly], [false, undefined]);
    assert.deepEqual([assistant.one.joined?.key, assistant.one.joined?.through], ["opposite_roles", { question }]);
    assert.deepEqual(assistant.reasons, [null, null, null, null]);
    assert.deepEqual(assistant.marked, [true, true, true, true]);
    assert.deepEqual(assistant.raisings, [
      [null, null],
      [null, null],
      [null, null],
    ]);
    assert.ok(member.raisings.flat().every((told) => told !== null && told !== undefined));
    assert.deepEqual([assistant.fact?.same, assistant.fact?.membersOnly], [null, true]);
    assert.deepEqual((await told("run")).lists[0], [1, 1, null]);
  },

  // canon:5cajqx — A reading-room or paywalled standard's text is kept inside the team
  // canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
  "a candidate over a text kept inside the team isn't opened to the assistant by being taken up, nor joined by a naming in dispute":
    async (state, env) => {
      const w = await world(state, env);
      const office = await w.entity("office", "HARBOR-7");
      /** Two documents that name the office, each in its first paragraph. */
      const two = async (month: string) => {
        const [open, kept] = [
          await w.read(`The office paid.\n\nIn ${month}.\n`),
          await w.read(`The office owes.\n\nSince ${month}.\n`),
        ];
        for (const document of [open, kept]) await w.names(document, "office", "HARBOR-7");
        const joined = { key: "same_entity", through: { entity: office as never }, roles: null } as const;
        const sides = [await w.passage(open), await w.passage(kept)] as const;
        return { kept, sides, candidate: (await w.judged(...sides, "world", { joined })) as C.CandidateId };
      };
      const sees = async (candidate: C.CandidateId, who: "ann" | "run") => (await w.ids({}, who)).includes(candidate);

      const first = await two("May");
      w.here.kept.add(first.kept);
      const question = await w.takeUp(first.candidate);
      assert.equal(await sees(first.candidate, "ann"), true);
      assert.equal(await sees(first.candidate, "run"), false);
      assert.equal(await w.refused("run", C.readCandidate, { candidate: first.candidate }), "candidate_unknown");
      const [a, b] = first.sides;
      const pair = async (who: "ann" | "run") =>
        value(C.pairsStanding(w.acting, await w.as(who), null))([{ a, b, through: { question } as never }])[0];
      assert.equal((await pair("ann"))?.candidate, first.candidate);
      assert.equal(await pair("run"), null);

      const second = await two("June");
      w.here.keptIn.set(second.kept, (place) => place.kind !== "doc-para" || place.para === 1);
      assert.equal((await w.shown(second.candidate, "run")).joined?.key, "same_entity");
      const reference = {
        passage: { document: second.kept, extent: PARA(0) },
        text: "office",
        key: "HARBOR-7",
        name: "office",
      };
      const report = { document: second.kept, reference, entity: office, reason: "It is another office." };
      await w.done("ann", reportWrongResolution, report as never);
      assert.equal(await sees(second.candidate, "ann"), true);
      assert.equal(await sees(second.candidate, "run"), false);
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
