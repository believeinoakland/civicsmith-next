import assert from "node:assert/strict";
import { expungeDocument } from "@civicsmith/intake-withholding";
import { followQuestion } from "@civicsmith/slice-steps";
import { casesObject } from "@civicsmith/workers-test/cases";
import { type ArgsOf, aiIn, at, DAY, DUES, START, TIPS, type Who, type World } from "@civicsmith/world";
import { bring, limit } from "@civicsmith/world/intake-capture";
import { opened } from "@civicsmith/world/slice-inquiry";
import {
  decideNoticed,
  expungeFromHypotheses,
  FALSE_ALARMS_MAX,
  hypothesisWords,
  noticedDecisions,
  noticedFindings,
  proposeHypothesis,
  readHypothesis,
  readHypothesisProposal,
  registerFalseAlarms,
  restingReader,
  reviseHypothesis,
  sayBearing,
  setHypothesisAside,
  takeUpHypothesis,
  UNDERSTANDING_PACKAGE,
  understandingChangedAfter,
  understandingExpungedUnderHold,
  withdrawHypothesis,
} from "../../contract.ts";
import { held, idOf, instance, noticing, row, rowsOf, said, stated, understandingOf, world } from "./world.ts";

const PAGE = { after: null, limit: 50 };
const UNLAWFUL = { ground: "unlawful_to_hold" } as const;
const CONFIDENTIAL = { ground: "confidential" } as const;
/** A word that no code and no table's name holds. */
const WORD = "quillwort";
const kept = (w: World) => w.keeps(UNDERSTANDING_PACKAGE, WORD);
const wordsOn = async (w: World, hypothesis: string, who: Who = "ann") =>
  (await w.done(who, hypothesisWords, { hypothesis, ...PAGE })).items;
type Expunging = ArgsOf<typeof expungeFromHypotheses>;
const expunging = (what: Expunging["what"], given: Partial<Expunging> = {}): Expunging => ({
  what,
  ground: UNLAWFUL,
  reason: "It names a child.",
  ...given,
});
const proposed = async (w: World, who: Who, given: ArgsOf<typeof proposeHypothesis>) =>
  (await w.done(who, proposeHypothesis, given)).proposal ?? assert.fail("a proposal was not held");
const decidedBy = async (w: World, who: Who, project: string | null) =>
  (await w.done(who, noticedDecisions, { project, finding: null, ...PAGE })).items;
const proposal = (
  question: string,
  from: string,
  given: Partial<ArgsOf<typeof proposeHypothesis>["proposal"]> = {},
) => ({
  request: null,
  proposal: {
    question,
    project: null,
    kind: "other" as const,
    statement: `It went to the ${WORD}.`,
    joins: null,
    about: [],
    how: `By the ${WORD}'s book.`,
    from: [{ matter: { record: from }, contributes: `It names the ${WORD}.` }],
    ...given,
  },
});

export const Cases = casesObject({
  // canon:2tmbhk — Expunging reaches history and its manifest, leaving a tombstone
  // canon:9vk4q9 — Expunging is a named member's act on one of four grounds
  "every text a member wrote is found by its act and goes by it, wherever it shows": async (state, env) => {
    const w = world(state, env);
    const source = noticing(w);
    const question = await opened(w, "Who was paid for the lease?");
    const paid = row(w, "paid");
    const id = await held(w, question, { statement: said(`The ${WORD} was paid.`) });
    const first = (await wordsOn(w, id))[0]?.written.act ?? "";
    const again = { ...stated({ statement: said(`A ${WORD} was.`) }), hypothesis: id, reason: said(`By ${WORD}.`) };
    await w.done("ann", reviseHypothesis, { ...again, was: first });
    const weigh = (bears: "for" | null, why: string | null) =>
      w.done("bo", sayBearing, {
        hypothesis: id,
        weighed: { record: paid },
        bears,
        why: why === null ? null : said(why),
      });
    await weigh("for", `The ${WORD} signed.`);
    await weigh(null, `Another ${WORD} did.`);
    await w.done("ann", withdrawHypothesis, { hypothesis: id, reason: said(`No ${WORD} was.`) });
    const words = await wordsOn(w, id, "dee");
    assert.deepEqual(
      words.map((one) => [one.on, one.text, one.stands]),
      [
        ["hypothesis", "why", true],
        ["bearing", "why", false],
        ["bearing", "why", false],
        ["hypothesis", "statement", true],
        ["hypothesis", "why", true],
        ["hypothesis", "statement", false],
      ],
    );
    const page = await w.done("ann", hypothesisWords, { hypothesis: id, after: null, limit: 4 });
    const rest = await w.done("ann", hypothesisWords, { hypothesis: id, after: page.next, limit: 4 });
    assert.deepEqual([...page.items, ...rest.items], words);

    source.checks.push({ check: "bids", version: 1, project: null, rate: null, instances: [instance([paid])] });
    const [finding] = (await w.done("bo", noticedFindings, { project: null, states: null, ...PAGE })).items;
    const deferring = { finding: finding?.finding ?? "", project: TIPS, decide: "deferred" as const };
    await w.done("bo", decideNoticed, { ...deferring, reason: said(`Ask the ${WORD}.`) });
    const decision = (await decidedBy(w, "bo", TIPS))[0]?.decision.why?.act ?? "";
    const aside = await proposed(w, "bo", proposal(question, paid));
    await w.done("ann", setHypothesisAside, { proposal: aside, reason: `The ${WORD} left.` });
    const open = await proposed(w, "bo", proposal(question, paid));
    const taken = await proposed(w, "bo", proposal(question, paid));
    const asProposed = { taken: { uptake: "as_proposed" }, project: null, acknowledged: [] } as const;
    const { hypothesis } = await w.done("ann", takeUpHypothesis, { ...asProposed, proposal: taken });

    const acts = [...new Set(words.map((one) => one.written.act as string)), decision];
    const what = { acts, proposals: [aside, open] };
    const ask = (who: Who, given: Partial<Expunging> = {}) => w.ask(who, expungeFromHypotheses, expunging(what, given));
    // cy doesn't take part in the project that decided, so of all these that act alone is nothing to them.
    const cys = await ask("cy");
    assert.ok(!cys.ok);
    assert.deepEqual([cys.code, cys.facts], ["nothing_there", [{ name: "act", value: decision }]]);
    assert.equal(
      await w.refused("ann", expungeFromHypotheses, expunging(what), { password: null }),
      "password_required",
    );
    const code = async (given: Partial<Expunging>) => {
      const answer = await ask("bo", given);
      return answer.ok ? "accepted" : answer.code;
    };
    assert.equal(await code({ reason: "https://a.example/b" }), "text_malformed");
    assert.equal(await code({ ground: { ground: "court_order", order: " " } }), "ground_incomplete");
    const demand = { ground: "lawful_demand", demandKind: "whim", demand: "a letter" } as const;
    assert.equal(await code({ ground: demand }), "demand_kind_unlisted");
    assert.equal(await code({}), "accepted");
    // What was taken up as it was proposed shows in two places, and goes from both by either.
    assert.notDeepEqual(kept(w), []);
    const { act } = hypothesis.statement;
    assert.equal(await w.refused("ann", expungeFromHypotheses, expunging({ acts: [act], proposals: [] })), "accepted");
    assert.deepEqual(kept(w), []);

    // That each act was done is still told, by whom and when; an open proposal is closed; and nothing is there twice.
    assert.deepEqual(
      (await wordsOn(w, id)).map(({ by, written }) => [by, written.words]),
      words.map(({ by }) => [by, null]),
    );
    assert.equal((await decidedBy(w, "bo", TIPS))[0]?.decision.why?.words, null);
    assert.equal((await w.done("bo", readHypothesisProposal, { proposal: open })).proposed, null);
    const late = { proposal: open, reason: null };
    assert.equal(await w.refused("ann", setHypothesisAside, late), "proposal_unknown");
    assert.equal(await w.refused("bo", expungeFromHypotheses, expunging(what)), "nothing_there");
  },

  // canon:5qbxm3 — A litigation hold stops an expunging for confidentiality; one for the other three grounds proceeds, with the hold recorded on it
  "a hold keeps what is confidential, and is told of what goes on": async (state, env) => {
    const w = world(state, env);
    const question = await opened(w, "Who was paid for the lease?");
    const own = await held(w, question, { project: TIPS, statement: said(`The ${WORD} was paid.`) });
    const other = await held(w, question, { project: DUES, statement: said("Somebody was paid.") }, "ann");
    const actOf = async (id: string) => (await wordsOn(w, id))[0]?.written.act ?? "";
    const [first, second] = [await actOf(own), await actOf(other)];
    const code = (acts: readonly string[], ground: Expunging["ground"]) =>
      w.refused("ann", expungeFromHypotheses, expunging({ acts, proposals: [] }, { ground }));
    const underHold = () => understandingExpungedUnderHold(understandingOf(w), null, 50).expunged;
    // A hold on one project covers what was made for it, and all that is made for more than one.
    w.here.hold = TIPS;
    assert.equal(await code([first], CONFIDENTIAL), "hold_in_place");
    assert.equal(await code([first, second], CONFIDENTIAL), "hold_in_place");
    w.here.hold = null;
    assert.equal(await code([first], CONFIDENTIAL), "hold_unknown");
    assert.notDeepEqual(kept(w), []);
    w.here.hold = TIPS;
    assert.equal(await code([second], CONFIDENTIAL), "accepted");
    assert.deepEqual(underHold(), []);
    assert.equal(await code([first], UNLAWFUL), "accepted");
    assert.deepEqual(kept(w), []);
    assert.deepEqual(
      underHold().map(({ by, ground, hold, over }) => [by, ground, hold, over]),
      [["ann", "unlawful_to_hold", "in_place", TIPS]],
    );
  },

  // canon:2tmbhk — Expunging reaches history and its manifest, leaving a tombstone
  // canon:p5p0rd — Every part of the system that runs unattended assumes it can be stopped at any instant
  "what a document expunged left is told to nobody at once, and is removed, waiting only for a hold": async (
    state,
    env,
  ) => {
    const w = world(state, env);
    const source = noticing(w);
    const question = await opened(w, "Who was paid for the lease?");
    /** Writes words on a document in every place, and answers the hypothesis that names it. */
    const written = async (document: string) => {
      const about = [{ record: document }];
      const id = await held(w, question, { statement: said(`The ${WORD} was paid.`), about });
      const plain = await held(w, question);
      const weighed = { hypothesis: plain, weighed: { record: document } };
      await w.done("bo", sayBearing, { ...weighed, bears: "for", why: said(`The ${WORD} signed.`) });
      await w.done("bo", proposeHypothesis, proposal(question, document));
      source.checks.push({
        ...{ check: document, version: 1, project: null, rate: null },
        instances: [instance([document])],
      });
      const all = (await w.done("bo", noticedFindings, { project: null, states: null, ...PAGE })).items;
      const finding = all.find((one) => one.check === document)?.finding ?? "";
      await w.done("bo", decideNoticed, { finding, project: null, decide: "deferred", reason: said(`Ask ${WORD}.`) });
      return id;
    };
    const expunge = (document: string, ground: Expunging["ground"]) =>
      w.done("ann", expungeDocument, { document, ground, reason: "It may not be held." });

    const { document } = await bring(w, "The Board approved the lease.\n");
    const id = await written(document);
    await expunge(document, UNLAWFUL);
    assert.deepEqual(
      (await wordsOn(w, id)).map((one) => one.written.words),
      [null],
    );
    const [decided] = await decidedBy(w, "bo", null);
    assert.deepEqual([decided?.said, decided?.decision.why?.words], [null, null]);
    // A revision written after stays.
    w.clock.advance(1000);
    const was = (await wordsOn(w, id))[0]?.written.act ?? "";
    const next = { ...stated({ statement: said("Somebody was.") }), hypothesis: id, reason: said("Anew.") };
    assert.equal(await w.refused("ann", reviseHypothesis, { ...next, was }), "moved");
    await w.done("ann", reviseHypothesis, { ...next, was: null });
    await w.settle();
    assert.deepEqual(kept(w), []);
    const now = await w.done("ann", readHypothesis, { hypothesis: id, ...PAGE });
    assert.equal(now.hypothesis.statement.words, "Somebody was.");

    // A hold placed since keeps what was confidential, still told to nobody, until it is released.
    const { document: letter } = await bring(w, "A letter to the Board.\n");
    const second = await written(letter);
    await expunge(letter, CONFIDENTIAL);
    w.here.hold = true;
    await w.pass(2 * DAY);
    assert.notDeepEqual(kept(w), []);
    assert.deepEqual(
      (await wordsOn(w, second)).map((one) => one.written.words),
      [null],
    );
    w.here.hold = false;
    await w.pass(2 * DAY);
    assert.deepEqual(kept(w), []);
  },

  // canon:343836 — A write over a stale base is never silently applied
  "words expunged meanwhile are written back by no revision": async (state, env) => {
    const w = world(state, env);
    const question = await opened(w, "Who was paid for the lease?");
    const statement = said(`The ${WORD} was paid.`);
    const id = await held(w, question, { statement });
    const was = (await wordsOn(w, id))[0]?.written.act ?? "";
    await w.done("bo", expungeFromHypotheses, expunging({ acts: [was], proposals: [] }));
    const again = { ...stated({ statement }), hypothesis: id, reason: said("Clearer.") };
    assert.equal(await w.refused("ann", reviseHypothesis, { ...again, was }), "moved");
    assert.deepEqual(kept(w), []);
    // Whoever read that they are gone says something else.
    const anew = { ...again, ...stated({ statement: said("Somebody was paid.") }) };
    assert.equal(await w.refused("ann", reviseHypothesis, { ...anew, was: null }), "accepted");
    assert.equal(await w.refused("ann", reviseHypothesis, { ...anew, was: null }), "moved");
  },

  // canon:etn4a5 — Expunging is under the same authority as release and redaction, and discovery is met by prompt recorded action
  // canon:2tmbhk — Expunging reaches history and its manifest, leaving a tombstone
  "the same words go from what a hidden project took up, and from what was taken up from an expunged document": async (
    state,
    env,
  ) => {
    const w = world(state, env);
    const question = await opened(w, "Who was paid for the lease?");
    const tips = w.here.projects.get(TIPS);
    assert.ok(tips);
    tips.hidden = true;
    const taking = { taken: { uptake: "as_proposed" }, acknowledged: [] } as const;
    const shown = async (who: Who, hypothesis: string) =>
      (await w.done(who, readHypothesis, { hypothesis, ...PAGE })).hypothesis.statement.words;
    /** Has bo take up in the hidden project what cy, who isn't in it, proposed from another, and cy expunge that. */
    const expunged = async (ground: Expunging["ground"]) => {
      const id = await proposed(w, "cy", proposal(question, row(w, "paid"), { project: DUES }));
      const { hypothesis } = await w.done("bo", takeUpHypothesis, { ...taking, proposal: id, project: TIPS });
      assert.notEqual(await shown("bo", hypothesis.hypothesis), null);
      await w.done("cy", expungeFromHypotheses, expunging({ acts: [], proposals: [id] }, { ground }));
      return hypothesis.hypothesis;
    };
    assert.equal(await shown("bo", await expunged(UNLAWFUL)), null);
    assert.deepEqual(kept(w), []);
    // A hold on the hidden project keeps them there, told to nobody, and cy is told of neither.
    w.here.hold = TIPS;
    assert.equal(await shown("bo", await expunged(CONFIDENTIAL)), null);
    assert.notDeepEqual(kept(w), []);
    w.here.hold = false;
    await w.pass(2 * DAY);
    assert.deepEqual(kept(w), []);

    // What was proposed out of a document is taken up without naming it, and goes with it all the same.
    const { document } = await bring(w, "The Board approved the lease.\n");
    const id = await proposed(w, "bo", proposal(question, document));
    const { hypothesis } = await w.done("ann", takeUpHypothesis, { ...taking, proposal: id, project: null });
    await w.done("ann", expungeDocument, { document, ground: UNLAWFUL, reason: "It may not be held." });
    assert.equal(await shown("dee", hypothesis.hypothesis), null);
    await w.settle();
    assert.deepEqual(kept(w), []);
  },

  // canon:rz2ym0 — The system's hunches are kept apart from members', and one taken up is the member's own
  // canon:j69h1r — An export carries every declared table by its export class, naming what travels without rows
  "a project purged takes what was proposed in it, and leaves whose a hypothesis taken up from it was": async (
    state,
    env,
  ) => {
    const w = world(state, env);
    assert.equal(registerFalseAlarms(understandingOf(w), () => FALSE_ALARMS_MAX).ok, true);
    const question = await opened(w, "Who was paid for the lease?");
    const taking = { taken: { uptake: "as_proposed" }, acknowledged: [] } as const;
    const id = await proposed(w, aiIn(DUES), proposal(question, row(w, "paid")));
    const { hypothesis } = await w.done("dee", takeUpHypothesis, { ...taking, proposal: id, project: null });
    // A member's own, which a member of the project alone took up, for it.
    const teams = await proposed(w, "bo", proposal(question, row(w, "paid")));
    await w.done("cy", takeUpHypothesis, { ...taking, proposal: teams, project: DUES });
    w.here.projects.delete(DUES);
    await w.pass(2 * DAY);
    const now = await w.done("ann", readHypothesis, { hypothesis: hypothesis.hypothesis, ...PAGE });
    assert.deepEqual(now.hypothesis.fromSystem, { proposal: id, taken: "as_proposed" });
    const read = await w.done("ann", readHypothesisProposal, { proposal: id });
    assert.deepEqual([read.proposed, read.decided.map(({ did }) => did)], [null, ["taken_up"]]);
    // Nobody has taken the other up any more, so it is open again, and stands in no table that travels.
    const other = await w.done("ann", readHypothesisProposal, { proposal: teams });
    assert.deepEqual([other.proposed?.id, other.decided], [teams, []]);
    assert.deepEqual(
      w.keeps(UNDERSTANDING_PACKAGE, teams).filter((table) => !table.includes("offered")),
      [],
    );
  },

  // canon:arfayn — Purging one record item leaves its observations, withheld from every member
  "what names something purged is seen by nobody, and its words go by naming that thing": async (state, env) => {
    const w = world(state, env);
    const question = await opened(w, "Who was paid for the lease?");
    const { document } = await bring(w, "The Board approved the lease.\n");
    const statement = said(`The ${WORD} was paid.`);
    const id = await held(w, question, { statement, about: [{ record: document }] });
    await w.done("bo", sayBearing, {
      ...{ hypothesis: id, weighed: { record: row(w, "paid") }, bears: "for" as const },
      why: said(`The ${WORD} signed.`),
    });
    const plain = await held(w, question);
    const purging = (purged: string, given: Partial<Expunging> = {}) =>
      w.ask("bo", expungeFromHypotheses, expunging({ purged }, given));
    const NOT_SAID = { ok: true, value: { expunged: "not_said" } };
    // Of what is held it does nothing, and says the same.
    assert.deepEqual(await purging(document), NOT_SAID);
    assert.notDeepEqual(kept(w), []);
    await w.purge(document);
    assert.equal(await w.refused("ann", readHypothesis, { hypothesis: id, ...PAGE }), "hypothesis_unknown");
    await w.pass(2 * DAY);
    assert.ok(w.keeps(UNDERSTANDING_PACKAGE, "purged").length > 0);
    const malformed = await purging("DOC-none", { reason: "https://a.example/b" });
    assert.equal(malformed.ok ? null : malformed.code, "text_malformed");
    // A hold keeps the words, unsaid.
    w.here.hold = true;
    assert.deepEqual(await purging(document, { ground: CONFIDENTIAL }), NOT_SAID);
    assert.notDeepEqual(kept(w), []);
    w.here.hold = false;
    assert.deepEqual(await purging(document, { ground: CONFIDENTIAL }), NOT_SAID);
    assert.deepEqual(kept(w), []);
    assert.deepEqual(await purging("DOC-none"), NOT_SAID);
    assert.equal(await w.refused("ann", readHypothesis, { hypothesis: plain, ...PAGE }), "accepted");

    // What was held in a project since purged is removed, and nothing else on its question.
    const own = await held(w, question, { project: DUES, statement });
    w.here.projects.delete(DUES);
    assert.equal(await w.refused("ann", readHypothesis, { hypothesis: own, ...PAGE }), "hypothesis_unknown");
    await w.pass(2 * DAY);
    assert.deepEqual([w.keeps(UNDERSTANDING_PACKAGE, own), kept(w)], [[], []]);
    assert.equal(await w.refused("ann", readHypothesis, { hypothesis: plain, ...PAGE }), "accepted");
  },

  // canon:72kdx3 — A member who receives material in confidence may limit the material itself to named projects, and may share it with more projects or open it to the team later
  "a document that others' hypotheses rest on is told of before it is limited": async (state, env) => {
    const w = world(state, env);
    const question = await opened(w, "Who was paid for the lease?");
    const { document } = await bring(w, "The Board approved the lease.\n");
    const { document: other } = await bring(w, "The Board met.\n");
    await limit(w, other, [idOf(TIPS)]);
    const about = [{ record: document }];
    const projects = w.authority.everyProject();
    const resting = () => restingReader(understandingOf(w))([idOf(document)], [idOf(TIPS)], projects);
    // One that names what is limited to the same project already is seen by nobody outside it.
    await held(w, question, { about: [...about, { record: other }] });
    const tips = w.here.projects.get(TIPS);
    assert.ok(tips);
    tips.hidden = true;
    await held(w, question, { about, project: TIPS });
    await w.done("bo", proposeHypothesis, proposal(question, document));
    assert.deepEqual(resting(), []);
    const named = await held(w, question, { about });
    const plain = await held(w, question);
    const weigh = { hypothesis: plain, weighed: { record: document }, why: null };
    await w.done("bo", sayBearing, { ...weigh, bears: "for" });
    assert.deepEqual(resting(), [named, plain]);
    // One that names what nobody outside sees is no matter to them, whatever can't be told of the rest it names.
    const untold = row(w, "untold");
    await held(w, question, { about: [{ record: untold }, ...about, { record: other }] });
    rowsOf(w).set(untold, { limited: null, isUntold: true });
    assert.deepEqual(resting(), [named, plain]);
    // One withdrawn, and a judgment taken back, rest on nothing.
    await w.done("bo", sayBearing, { ...weigh, bears: null });
    await w.done("ann", withdrawHypothesis, { hypothesis: named, reason: said("It wasn't so.") });
    assert.deepEqual(resting(), []);
  },

  // canon:rz2ym0 — The system's hunches are kept apart from members', and one taken up is the member's own
  "the system's hypothesis is told to who follows its question, and what a member does goes into the feed": async (
    state,
    env,
  ) => {
    const w = world(state, env);
    assert.equal(registerFalseAlarms(understandingOf(w), () => FALSE_ALARMS_MAX).ok, true);
    const question = await opened(w, "Who was paid for the lease?");
    const AI: Who = { ai: "ann", over: { kind: "record" } };
    const id = await proposed(w, AI, proposal(question, row(w, "paid")));
    await w.done("bo", proposeHypothesis, proposal(question, row(w, "paid")));
    const told = async (who: Who) => (await w.items(who, UNDERSTANDING_PACKAGE)).map((one) => one.subject.id);
    assert.deepEqual(await told("dee"), []);
    await w.done("dee", followQuestion, { question, follow: true });
    assert.deepEqual(await told("dee"), [id]);
    assert.deepEqual(await told("bo"), []);
    const { hypothesis } = await w.done("ann", takeUpHypothesis, {
      ...{ taken: { uptake: "as_proposed" } as const, project: TIPS, acknowledged: [] },
      proposal: id,
    });
    assert.deepEqual(await told("dee"), []);
    const { changes, next } = understandingChangedAfter(understandingOf(w), null, 50);
    assert.deepEqual(
      changes.map(({ position: _, ...one }) => one),
      [
        {
          ...{ did: "hypothesis_changed", by: "ann", at: at(START), project: TIPS, question },
          of: hypothesis.hypothesis,
        },
      ],
    );
    assert.deepEqual(understandingChangedAfter(understandingOf(w), next, 50), { changes: [], next });
  },
});
