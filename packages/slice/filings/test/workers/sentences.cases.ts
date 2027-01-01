// The sentences of a text: what a member may say of one, what each cites and what of that is withheld, how it stands to
// the record, why it is pointed out, how that is resolved, and what is proposed.
import assert from "node:assert/strict";
import { expungeDocument } from "@civicsmith/intake-withholding";
import type { Id } from "@civicsmith/kernel-grammar";
import { expungeFromAction } from "@civicsmith/slice-action-dates";
import { entryOf } from "@civicsmith/slice-action-keeping";
import type { FindingAsked } from "@civicsmith/slice-determinations";
import { createCalculation } from "@civicsmith/substrate-analysis";
import { recordFact } from "@civicsmith/substrate-money";
import { declareObligation, occurrencesOf } from "@civicsmith/substrate-obligations";
import { addParticipant, holdEvent, readEvent } from "@civicsmith/substrate-time";
import { casesObject } from "@civicsmith/workers-test/cases";
import { aiIn, DUES, MINE, TIPS, value, type Who, type World } from "@civicsmith/world";
import { bring } from "@civicsmith/world/intake-capture";
import { paragraph } from "@civicsmith/world/slice-content";
import { entity } from "@civicsmith/world/substrate-entities";
import { aboveOf, preparedOf } from "@civicsmith/world-actions";
import { oneOfEach } from "@civicsmith/world-actions/cases";
import { countsOf } from "@civicsmith/world-stances/like-cases";
import {
  askForFilings,
  beforeApproving,
  expungeFromFilings,
  FILINGS_PACKAGE,
  openFilingsProposals,
  proposeForFilings,
  type SentenceMark,
} from "../../contract.ts";
import { Eyes } from "../../src/eyes.ts";
import { versionsHeld } from "../../src/held.ts";
import { phrasingsHeld } from "../../src/pointing.ts";
import { citesStand } from "../../src/sentences.ts";
import { occurrenceTexts } from "../../src/worked-out.ts";
import { keepSending } from "../../src/write.ts";
import { codes, findingOf, judged, letter, mark, readBy, stating } from "./cited.ts";
import { stateOf, writing } from "./kept.ts";
import { actionsOf, opened, words, world, wrote } from "./world.ts";

const resting = (determination: string) => ({ rests: [{ on: { determination }, as: "rests_on" }] }) as never;
const stands = (why: string): SentenceMark["resolved"] => ({ stands: words(why) });
const open = (w: World, who: Who = "ann", request: string | null = null) =>
  w.done(who, openFilingsProposals, { request, after: null, limit: 200 });
const proposing = (text: string, version: number, ...sentences: readonly string[]) => ({
  request: null,
  proposal: {
    ...{ text, version },
    sentences: sentences.map((sentence) => ({
      sentence,
      for: "asserts_breach" as const,
      why: "It reads as a charge.",
    })),
  },
});
const byOf = (one: { readonly by: unknown }) => (typeof one.by === "string" ? one.by : "proposal");

export const Cases = casesObject({
  // canon:ens6rx — Claims about a body rest on published, held or accepted findings, or on the team's own dated correspondence
  "a sentence is held to the finding, the determination and the letter it cites, as each stands": async (
    state,
    env,
  ) => {
    const w = world(state, env);
    const its = await oneOfEach(w);
    const { asked, publish } = await findingOf(w);
    const action = await opened(w, its.office, resting(its.determination));
    const reply = await letter(w, action, "2026-05-20", {
      ...{
        is: "received",
        saidBy: "addressee",
        came: "to_us",
        fee: { amount: "120.00", currency: "CAD", basis: null, revises: null },
      },
    });
    const { determination } = its;
    const said: readonly (readonly [string, SentenceMark["cites"], readonly string[]])[] = [
      ["The lease was approved without a vote.", [{ finding: asked }], []],
      ["The City of Port Ellery did not comply with P.E.B.L. § 21 on May 1, 2026.", [{ determination }], []],
      ["The City of Port Ellery complied with P.E.B.L. § 21.", [{ determination }], ["sentence_contradicted"]],
      ["The City of Port Ellery did not comply with it.", [{ finding: asked }], []],
      ["The City of Port Ellery asked for $120 on May 20, 2026.", [{ entry: reply }], []],
      ["The City of Port Ellery asked for $130.", [{ entry: reply }], ["sentence_fact_not_cited"]],
      ["No lease was signed.", [], ["sentence_unsupported"]],
    ];
    const text = await stating(w, action, joined(said), {
      marks: said.map(([one, cites]) => mark(one, { cites })),
    });
    const { sentences, withheld } = await readBy(w, text);
    assert.deepEqual(
      sentences.map((one) => [one.words, codes(one)]),
      said.map(([one, , found]) => [one, found]),
    );
    assert.deepEqual([sentences[0]?.cites.length, sentences[1]?.cites, withheld], [1, [{ determination }], false]);

    // What was published is everybody's; and one of the published cites is judged by the document as it was signed.
    const marks = async (finding: FindingAsked) => [mark(said[0]?.[0] ?? "", { cites: [{ finding }] })];
    const public_ = await stating(w, action, said[0]?.[0] ?? "", { marks: await marks(await publish()) });
    const shown = (await readBy(w, public_)).sentences[0];
    const cite = shown?.cites[0];
    assert.deepEqual([codes(shown), cite !== undefined && "finding" in cite && cite.finding.from], [[], "published"]);

    // What stands no more bears nothing out: a letter taken back, a finding whose check fell, and a determination on it,
    // by which nothing complied or failed to.
    const cites = value(
      await judged(w, action, joined(said), { marks: said.map(([one, on]) => mark(one, { cites: on })) }),
    );
    assert.equal(citesStand(stateOf(w), cites.judged), true);
    await wrote(w, action, { write: "take_back", entry: reply, why: words("It was another office's.") });
    preparedOf(w).held = { ...preparedOf(w).held, stands: () => ({ is: "void" }) as never };
    assert.equal(citesStand(stateOf(w), cites.judged), false);
    const after = (await readBy(w, text)).sentences.map((one) => codes(one));
    assert.deepEqual(after.slice(0, 5), [
      ["sentence_unsupported"],
      ["sentence_unsupported", "sentence_contradicted"],
      ["sentence_unsupported", "sentence_contradicted"],
      ["sentence_unsupported"],
      ["sentence_unsupported"],
    ]);
  },

  // canon:33kt9c — Every filing and communication gets the sentence-by-sentence check a case's account gets
  "a finding not yet published bears out what a calculation gives, and what fell due under a duty": async (
    state,
    env,
  ) => {
    const w = world(state, env);
    const office = await entity(w, "office", "Harbour Master");
    const paper = await bring(w, "The rent was $1,150.\n\nThe rent is $4,200.");
    const figure = (value: string, para: number) => ({
      name: `f${para}`,
      ref: {
        figure: { value, sign: "+", precision: "exact", currency: "CAD" },
        cites: { document: paper.document, extent: paragraph(para) },
      },
    });
    const day = (value: string) => ({ value, precision: "day", zone: "America/Halifax" });
    const calculation = await w.done("ann", createCalculation, {
      ...{ question: "How far did the rent go up?", period: day("2026-03-03"), kind: "difference" },
      terms: { counts: "the rent of the pier", population: null, definition: null, measuresOn: null, figures: null },
      inputs: [figure("4200", 1), figure("1150", 0)],
      ...{ recipe: null, threshold: null, methodNote: null, evidenceOf: [], focus: null },
    });
    const duty = await w.done("ann", declareObligation, {
      clause: "Before the season opens.",
      fields: {
        ...{ modality: "duty", obligor: office, obligee: null, actingFor: null, commitsTo: null, exceptions: [] },
        performance: { act: "publish the lease", moneyFacts: [], reaches: [] },
        source: { kind: "dependency", why: "The season opens after it." },
        trigger: { kind: "date", date: day("2026-04-01") },
        due: { basis: "window", date: day("2026-04-17") },
        ...{ enforcer: null, observers: [], matter: null, reported: [], delegation: null, reviews: null, focus: null },
      },
    });
    const { obligation } = duty;
    const window = { obligation, asOf: "2026-12-22T09:30:00Z", from: null, to: null };
    const [occurrence] = (await w.done("ann", occurrencesOf, window)).occurrences;
    const { asked } = await findingOf(w, {
      also: [
        { target: { kind: "calculation", calculation: calculation.id } },
        { target: { kind: "occurrence", obligation, occurrence: occurrence?.key ?? assert.fail("no occurrence") } },
      ],
    });
    const said = [
      ["The rent went up by $3,050.", []],
      ["The Harbour Master had to publish the lease by April 17, 2026.", []],
      ["The rent went up by $3,060.", ["sentence_fact_not_cited"]],
    ] as const;
    const marks = said.map(([one]) => mark(one, { cites: [{ finding: asked }] }));
    const text = await stating(w, await opened(w, office), joined(said), { marks });
    assert.deepEqual(
      (await readBy(w, text)).sentences.map((one) => [one.words, codes(one)]),
      said.map((one) => [...one]),
    );
  },

  // canon:33kt9c — Every filing and communication gets the sentence-by-sentence check a case's account gets
  // canon:75fk2q — A figure over how a duty's occurrences stand stays inside the team
  "what a calculation over a frozen table of acts says bears out no sentence, and the same said of one over another table does":
    async (state, env) => {
      const w = world(state, env);
      const office = await entity(w, "office", "Harbour Master");
      const { ofActs, ofRows } = await countsOf(w);
      const codesOn = async (calculation: string) => {
        const { asked } = await findingOf(w, { also: [{ target: { kind: "calculation", calculation } }] });
        // Both are of that year, and each is asked about 40 permits, which bears out nothing.
        const words = "There were permits in 2025.";
        const text = await stating(w, await opened(w, office), words, {
          marks: [mark(words, { cites: [{ finding: asked }] })],
        });
        return (await readBy(w, text)).sentences.map(codes);
      };
      assert.deepEqual(await codesOn(ofRows), [[]]);
      assert.deepEqual(await codesOn(ofActs), [["sentence_fact_not_cited"]]);
    },

  // canon:gswtca — An obligation may state limits for an amount, and then only an event within them sets it running
  "a duty that an amount in sight sets aside says nothing, and not that another amount is withheld": async (
    state,
    env,
  ) => {
    const w = world(state, env);
    const office = await entity(w, "office", "Harbour Master");
    const day = (value: string) => ({ value, precision: "day", zone: "America/Halifax" });
    const amount = async (figure: string, concerns: readonly string[], limitedTo: readonly Id<string>[] | null) => {
      const { document } = await bring(w, `The award was ${figure}.`, { limitedTo } as never);
      const given = {
        ...{ figure, kind: "allocation", phase: "adopted", stage: null, adjusts: null, standing: null },
        ...{ basis: "budgetary", period: { period: day("2026-02-01"), fiscal: null }, debtPart: null, concerns },
        ...{ payer: { stated: false }, payee: { stated: false }, balanceClass: null, buys: null, inquiry: null },
        ...{ source: { passage: { document, extent: paragraph(0) } }, method: "typed" },
      };
      return (await w.done("ann", recordFact, given as never)).fact;
    };
    const limit = await amount("$50,000", [], null);
    const adopted = { kind: "allocation", phase: "adopted", stage: null };
    const onlyWhere = { from: { limit, including: false }, upTo: null, of: adopted };
    const { obligation } = await w.done("ann", declareObligation, {
      clause: "Once it is awarded.",
      fields: {
        ...{ modality: "duty", obligor: office, obligee: null, actingFor: null, commitsTo: null, exceptions: [] },
        performance: { act: "publish the award", moneyFacts: [], reaches: [] },
        source: { kind: "dependency", why: "The board reads it." },
        trigger: { kind: "event", eventKind: "award", entity: office, onlyWhere },
        due: { basis: "window", date: day("2026-04-17") },
        ...{ enforcer: null, observers: [], matter: null, reported: [], delegation: null, reviews: null, focus: null },
      },
    } as never);
    const testimony = { basis: "I was there.", date: day("2026-02-01") };
    const award = await w.done("ann", holdEvent, {
      ...{ kind: "award", status: "scheduled", attestation: { testimony }, where: null },
      ...{ concerns: [office], within: null },
    } as never);
    await amount("$40,000", [award.id], null);
    await amount("$60,000", [award.id], [TIPS]);
    const window = { obligation, asOf: "2026-12-22T09:30:00Z", from: null, to: null };
    const [one = assert.fail("no occurrence")] = (await w.done("ann", occurrencesOf, window)).occurrences;
    const read = async (who: Who) => {
      const eyes = Eyes.onNone(stateOf(w), await w.as(who));
      return [
        (await occurrenceTexts(eyes.sight, { obligation, occurrence: one.key }, () => null)) !== null,
        eyes.withheld,
      ];
    };
    assert.deepEqual(
      [await read("ann"), await read("dee")],
      [
        [true, false],
        [false, false],
      ],
    );
  },

  // canon:ens6rx — Claims about a body rest on published, held or accepted findings, or on the team's own dated correspondence
  // canon:d5kpaf — An expunging leaves a tombstone, never the content
  // canon:98qhc1 — Opened to the team, a hidden project's thinking is not public, and a source the case withholds stays withheld whichever option is chosen
  "a letter bears out what is left of it, says when it isn't read whole, and isn't checked for whom part of it is kept from":
    async (state, env) => {
      const w = world(state, env);
      const action = await opened(w, await entity(w, "office", "Harbour Master"), {}, { project: MINE });
      const { document } = await bring(w, "The board asks for $4,200.");
      const { document: scan } = await bring(w, new Uint8Array([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]));
      const noted = await letter(w, action, "2026-05-03", { note: words("Jane says $95."), held: { document } });
      const scanned = await letter(w, action, "2026-05-04", { held: { document: scan } });
      const said = [
        ["They asked for $4,200.", noted],
        ["They asked for $95.", noted],
        ["We wrote on May 4, 2026.", scanned],
        ["They asked for $60.", scanned],
      ] as const;
      const marks = said.map(([one, entry]) => mark(one, { cites: [{ entry }] }));
      const text = await stating(w, action, joined(said), { marks });
      const read = async (who: Who = "ann") => (await readBy(w, text, who)).sentences.map((one) => codes(one));
      const unread = ["sentence_fact_not_cited", "document_unread"];
      assert.deepEqual(await read(), [[], [], [], unread]);

      // To whom a published case lets in, the note would tell of a source: nothing is said of what it bears out.
      const { opened: open, tells } = aboveOf(w);
      open.set(MINE, "team");
      const written = value(entryOf(actionsOf(w), await w.as("ann"), noted)).note;
      tells.add(String(written?.act));
      assert.deepEqual(await read("dee"), [null, null, [], unread]);

      const what = [{ act: String(written?.act) }];
      const ground = { ground: "unlawful_to_hold" } as const;
      await w.done("ann", expungeFromAction, { what, ground, reason: "It names a child." });
      assert.deepEqual((await read()).slice(0, 2), [[], ["sentence_fact_not_cited"]]);
      // A document that was expunged bears out nothing, and is withheld from nobody who could see it.
      await w.done("ann", expungeDocument, { document, ground, reason: "It names a child." });
      await w.settle();
      assert.deepEqual((await read())[0], ["sentence_fact_not_cited"]);
    },

  // canon:343836 — A write over a stale base is never silently applied
  "what a sentence cites and a reader may not see stands once, unchecked, and stays as it is given back": async (
    state,
    env,
  ) => {
    const w = world(state, env);
    const theirs = await oneOfEach(w, { project: DUES });
    const action = await opened(w, theirs.office, {}, { project: null });
    const { determination } = theirs;
    const entry = await letter(w, action, "2026-05-03");
    const [first, second] = ["The office broke the rule.", "We wrote on May 3, 2026."];
    const cites = [{ determination }, { entry }];
    const of = await stating(w, action, `${first} ${second}`, { marks: [mark(first), mark(second, { cites })] });
    const dee = await readBy(w, of, "dee");
    assert.deepEqual(
      [dee.sentences[1]?.cites, dee.sentences[1]?.faults, dee.withheld],
      [[{ entry }, { withheld: 1 }], null, true],
    );
    assert.ok(!JSON.stringify(dee).includes(determination));

    // A colleague who sees less moves the sentence and rewrites it, and loses nothing of it.
    const reworded = "We wrote to them on May 3, 2026.";
    const given = [mark(reworded, { cites: [{ entry }, { withheld: 1 }] })];
    await stating(w, action, `${reworded} ${first}`, { of, marks: given }, "dee");
    const ann = await readBy(w, of);
    assert.deepEqual(ann.sentences[0]?.cites, [{ entry }, { determination }]);
    const refused = async (marks: readonly SentenceMark[], who: Who = "dee") => {
      const done = await judged(w, action, first, { of, marks }, who);
      if (done.ok) return "accepted";
      return [done.code, [...(done.items ?? []), ...(done.facts ?? []).map((one) => one.value ?? one.code)]];
    };
    const twenty = Array.from({ length: 21 }, (_, at) => ({ entry: `CORR-${at}` }));
    assert.deepEqual(
      [
        // Nothing of this one is withheld, and from ann nothing is.
        await refused([mark(first, { cites: [{ withheld: 1 }] })]),
        await refused([mark(first, { cites: [{ withheld: 0 }] })], "ann"),
        await refused([mark(first), mark(first), mark("Another.")]),
        await refused([mark(first, { cites: [{ entry }, { entry }] })]),
        await refused([mark(first, { cites: twenty })]),
        await refused([mark(first, { cites: [{ determination }] })]),
      ],
      [
        ["sentence_unknown", [first]],
        ["sentence_unknown", [first]],
        ["sentence_unknown", [first, "Another."]],
        ["too_many", ["cites", first]],
        ["too_many", ["cites", first, 21, 20]],
        ["determination_unknown", [determination]],
      ],
    );
    // Dropped, they are dropped.
    await stating(w, action, first, { of, marks: [mark(first)] }, "dee");
    assert.deepEqual((await readBy(w, of)).sentences[0]?.cites, []);
  },

  // canon:fbybmj — Sentences that read as assertions are pointed out before approval, from a list of phrasings for each language
  // canon:mvz62j — A write-up names the office and the official responsible, and staff below only where the evidence turns on their own act
  // canon:n32n8k — In testimony prepared as the team's act, a sentence stating a policy position is pointed out for removal
  "a sentence is pointed out by whole words of its language's lists, the profile's too, and by the names of staff":
    async (state, env) => {
      const w = world(state, env);
      const its = await oneOfEach(w);
      const person = await entity(w, "person", "Jane Doe");
      const event = await w.done("ann", readEvent, { event: its.event });
      const attestation = event.attestations[0]?.id ?? assert.fail("an event with no attestation");
      await w.done("ann", addParticipant, {
        event: its.event,
        entity: person,
        role: "decider",
        attestation,
        vote: null,
      });
      const action = await opened(w, its.office, resting(its.determination));
      const said = [
        ["The town ought to buy it.", "states_position", "the town ought to", "list"],
        ["Please pay us.", "asks_own_benefit", "pay us", "list"],
        ["Ask jane doe about it.", "names_staff", "Jane Doe", "record"],
      ] as const;
      const none = "It was inviolated, and Jane Doerr paid users.";
      const text = await stating(w, action, [...said.map(([one]) => one), none].join("\n\n"));
      const { sentences } = await readBy(w, text);
      assert.deepEqual(
        sentences.map((one) => one.pointed),
        [...said.map(([, reads, phrase, by]) => [{ for: reads, phrase, by }]), []],
      );
      // Another language is looked through by its own lists alone, and is said to have none.
      const spanish = await stating(w, action, "Ustedes violated la ley.", { language: "es" });
      assert.deepEqual((await readBy(w, spanish)).sentences[0]?.pointed, []);
      assert.deepEqual([phrasingsHeld("es"), phrasingsHeld("EN-us")], [false, true]);
    },

  // canon:v0sc9r — The member resolves each sentence pointed out; one that says whether a rule was followed, accuses a person or an office, or gives itself out as Civicsmith's is refused until it is rewritten
  "a resolution covers the reasons that stood, and a sentence keeps it letter for letter, filled or as stated": async (
    state,
    env,
  ) => {
    const w = world(state, env);
    const action = await opened(w, await entity(w, "office", "Harbour Master"));
    const stated = "Vote for the {{account}}.";
    const fills = [
      { name: "account" as const, value: "sale of {{act}}", from: "member" as const, acts: [], through: [] },
    ];
    const filled = "Vote for the sale of {{act}}.";
    const resolved = stands("We only ask.");
    // As the template has it, or as filled; the two are one.
    const of = await stating(w, action, stated, { fills, marks: [mark(stated, { as: "question", resolved })] });
    const read = async () => (await readBy(w, of)).sentences.find((one) => one.words === filled);
    const now = await read();
    assert.deepEqual([now?.as, now?.resolved?.covers, now?.pointed.length], ["question", true, 1]);
    assert.equal(now?.resolved?.stands.words, "We only ask.");
    const twice = await judged(w, action, stated, { fills, marks: [mark(stated), mark(filled)] });
    assert.equal(twice.ok ? "accepted" : twice.code, "sentence_unknown");

    // A reason that came later waits for the member; one they resolved it for does not.
    await w.done(aiIn(TIPS), proposeForFilings, proposing(of, 1, filled));
    const later = await read();
    assert.deepEqual([later?.resolved?.covers, later?.pointed.map(byOf)], [false, ["list", "proposal"]]);
    const by = later?.pointed[1]?.by;
    assert.ok(typeof by === "object" && by.machine);
    await stating(w, action, stated, {
      of,
      fills,
      marks: [mark(filled, { resolved: stands("It is what the notice asks.") })],
    });
    assert.equal((await read())?.resolved?.covers, true);
    // Rewritten, it is another sentence, and the mark is given again or gone.
    const rewritten = await judged(w, action, "Vote for the lease.", { of, marks: [mark(filled)] });
    assert.equal(rewritten.ok ? "accepted" : rewritten.code, "sentence_unknown");
  },

  // canon:5cnh6y — A hidden project's run output keeps its bytes shared and its attribution withheld
  "what the assistant proposes in a run over a project is told to those who see that project alone": async (
    state,
    env,
  ) => {
    const w = world(state, env);
    const action = await opened(w, await entity(w, "office", "Harbour Master"), {}, { project: null });
    const stated = "You took it. You kept it.";
    const text = await stating(w, action, stated);
    const sent = proposing(text, 1, "You took it.");
    const why = "What we look into says zanzibar.";
    const said = { ...sent.proposal, sentences: sent.proposal.sentences.map((one) => ({ ...one, why })) };
    const proposal =
      (await w.done(aiIn(TIPS), proposeForFilings, { request: null, proposal: said })).proposal ?? assert.fail();
    const own = (await w.done("cy", proposeForFilings, proposing(text, 1, "You kept it."))).proposal ?? assert.fail();
    const told = async (who: Who, after: typeof proposal | null = null) =>
      (await w.done(who, openFilingsProposals, { request: null, after, limit: 9 })).map(({ id }) => id);
    assert.deepEqual([await told("bo"), await told("cy")], [[proposal, own], [own]]);
    assert.deepEqual([await told("bo", proposal), await told("cy", proposal)], [[own], []]);
    const reads = async (who: Who) => {
      const { sentences, withheld } = await readBy(w, text, who);
      const [one] = sentences;
      return [one?.pointed.map(({ phrase }) => phrase), one?.resolved?.covers ?? null, withheld];
    };
    assert.deepEqual(
      [await reads("bo"), await reads("cy")],
      [
        [[why], null, false],
        [[], null, false],
      ],
    );
    const waits = async (who: Who) =>
      (await w.done(who, beforeApproving, { text })).refusedFor
        .filter(({ code }) => code === "sentence_unresolved")
        .flatMap(({ sentences }) => sentences);
    assert.deepEqual([await waits("bo"), await waits("cy")], [["You took it.", "You kept it."], ["You kept it."]]);
    const gone = {
      what: [{ proposal }],
      ground: { ground: "unlawful_to_hold" },
      reason: "It may not be held.",
    } as const;
    assert.equal(await w.refused("cy", expungeFromFilings, gone), "nothing_there");

    // Resolved by one who is told of it, it stays so as another gives the mark back; and its words go into no version.
    const marks = [mark("You took it.", { resolved: stands("They did.") })];
    await stating(w, action, stated, { of: text, marks }, "bo");
    assert.deepEqual(
      [await reads("bo"), await reads("cy")],
      [
        [[why], true, false],
        [[], true, false],
      ],
    );
    await stating(w, action, stated, { of: text, marks }, "cy");
    assert.deepEqual([await reads("bo"), await told("bo")], [[[why], true, false], [own]]);
    await w.done("bo", expungeFromFilings, gone);
    assert.deepEqual(w.keeps(FILINGS_PACKAGE, "zanzibar"), []);
  },

  // canon:3c03sk — Proposal
  // canon:72p2gr — Work a package asks for goes to a member first; the assistant takes it only in a run a member started
  // canon:fz5105 — Nothing the assistant sends becomes record state until a member acts
  "a proposal is open while a sentence of it waits in the latest version of a text that can be revised": async (
    state,
    env,
  ) => {
    const w = world(state, env);
    const action = await opened(w, await entity(w, "office", "Harbour Master"));
    const [first, second] = ["You took zanzibar.", "You kept it."];
    const text = await stating(w, action, `${first} ${second}`);
    const { request } = await w.done("ann", askForFilings, { text, version: 1 });
    assert.deepEqual(
      w.requests.map((one) => [one.id, one.ask]),
      [[request, { text, version: 1 }]],
    );
    const sent = { ...proposing(text, 1, first, second), request };
    const { proposal } = await w.done(aiIn(TIPS), proposeForFilings, sent as never);
    const [held] = await open(w, "bo", request);
    assert.deepEqual([held?.id, held?.machine, held?.proposal], [proposal, true, sent.proposal]);
    assert.deepEqual(await open(w, "dee"), []);

    // Resolved in part it is open still, then no more; and never set aside.
    const resolved = stands("It is so.");
    await stating(w, action, `${first} ${second}`, { of: text, marks: [mark(first, { resolved })] });
    assert.equal((await open(w)).length, 1);
    await stating(w, action, `${first} It was kept.`, { of: text, marks: [mark(first, { resolved })] });
    assert.deepEqual(await open(w), []);
    await stating(w, action, `${first} ${second}`, { of: text });
    assert.equal((await open(w)).length, 1);

    // Sent it is closed, and opens again as the entry of the sending is taken back.
    const entry = await letter(w, action, "2026-05-03");
    const document = (await bring(w, "It was sent.")).document as never;
    await writing(w, "ann", (its, tx, ctx) => keepSending(its, tx, ctx, { text, version: 4, entry, document }));
    assert.deepEqual(await open(w), []);
    const refused = (who: Who, args: ReturnType<typeof proposing>) => w.refused(who, proposeForFilings, args as never);
    assert.equal(await refused("ann", proposing(text, 1, first)), "text_sent");
    assert.equal(await w.refused("ann", askForFilings, { text, version: 1 }), "text_sent");
    await wrote(w, action, { write: "take_back", entry, why: words("It was not sent.") });
    assert.equal((await open(w)).length, 1);
    assert.deepEqual(
      [
        await refused("ann", proposing(text, 9, first)),
        await refused("dee", proposing(text, 1, first)),
        await refused("ann", proposing(text, 1, "Another.")),
        await refused("ann", proposing(text, 1, first, first)),
        await refused("ann", proposing(text, 1)),
      ],
      ["text_unknown", "text_unknown", "sentence_unknown", "too_many", "arguments_malformed"],
    );

    // The words are the text's alone: with its versions they are gone from the proposal too.
    const acts = versionsHeld(stateOf(w), text).map(({ act }) => ({ act }));
    const ground = { ground: "unlawful_to_hold" as const };
    await w.done("ann", expungeFromFilings, { what: acts, ground, reason: "It may not be held." });
    assert.deepEqual([w.keeps(FILINGS_PACKAGE, "zanzibar"), await open(w)], [[], []]);
  },
});
const joined = (said: readonly (readonly [string, ...unknown[]])[]): string => said.map(([one]) => one).join("\n\n");
