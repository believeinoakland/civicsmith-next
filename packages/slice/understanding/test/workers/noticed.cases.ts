import assert from "node:assert/strict";
import { expungeDocument } from "@civicsmith/intake-withholding";
import { instantAt } from "@civicsmith/kernel-grammar";
import { readQuestion } from "@civicsmith/slice-question-reading";
import { recordFact } from "@civicsmith/substrate-money";
import { defineDetector, recordDetectorGate } from "@civicsmith/substrate-money-sums";
import { declareObligation, matchOccurrence, occurrencesOf } from "@civicsmith/substrate-obligations";
import { holdEventFound } from "@civicsmith/substrate-time";
import { casesObject } from "@civicsmith/workers-test/cases";
import { type ArgsOf, aiIn, at, DAY, DUES, MINE, START, TIPS, type Who, type World } from "@civicsmith/world";
import { bring, limit } from "@civicsmith/world/intake-capture";
import { lettersOf, passageGone } from "@civicsmith/world/letters";
import { paragraph } from "@civicsmith/world/slice-content";
import { opened } from "@civicsmith/world/slice-inquiry";
import { entity } from "@civicsmith/world/substrate-entities";
import {
  adoptedInto,
  askOfNoticed,
  decideNoticed,
  decisionsBy,
  holdHypothesis,
  type NoticedFinding,
  noticedDecisions,
  noticedFindings,
  readHypothesis,
  readNoticed,
  registerNoticedSource,
  surfaceNoticed,
  UNDERSTANDING_PACKAGE,
} from "../../contract.ts";
import { type Check, idOf, instance, noticing, row, said, stated, understandingOf, world } from "./world.ts";

const PAGE = { after: null, limit: 50 };
type States = ArgsOf<typeof noticedFindings>["states"];
const listed = (w: World, who: Who, project: string | null, states: States = null) =>
  w.done(who, noticedFindings, { project, states, ...PAGE });
const only = async (w: World, who: Who, project: string | null): Promise<NoticedFinding> => {
  const { items } = await listed(w, who, project);
  assert.equal(items.length, 1);
  return items[0] as NoticedFinding;
};
const decided = (w: World, who: Who, project: string | null, finding: string | null = null) =>
  w.done(who, noticedDecisions, { project, finding, ...PAGE });
type Decide = ArgsOf<typeof decideNoticed>["decide"];
const decide = (
  w: World,
  who: Who,
  finding: string,
  project: string | null,
  as: Decide,
  reason: string | null = null,
) => w.refused(who, decideNoticed, { finding, project, decide: as, reason: reason === null ? null : said(reason) });
/** Whether something noticed is put before a member as an item. */
const isTold = async (w: World, who: Who) => (await w.items(who, UNDERSTANDING_PACKAGE)).length > 0;
const ask = (finding: string, project: string | null = null): ArgsOf<typeof askOfNoticed> => ({
  finding,
  project,
  words: said("Why do two bids share an address?"),
  about: [],
  acknowledged: [],
});

const DUE = { value: "2026-01-05", precision: "day", zone: "America/Los_Angeles" } as const;
/** A duty of an office's, due since the fifth of January. */
const owed = async (w: World, obligor: string) =>
  (
    await w.done("ann", declareObligation, {
      clause: "the audit's deadline",
      fields: {
        modality: "duty",
        obligor,
        obligee: null,
        actingFor: null,
        performance: { act: "Hand over the ledger.", moneyFacts: [], reaches: [] },
        source: { kind: "dependency", why: "The audit needs it." },
        commitsTo: null,
        trigger: { kind: "date", date: DUE },
        due: { basis: "window", date: null },
        exceptions: [],
        enforcer: null,
        observers: [],
        matter: null,
        reported: [],
        delegation: null,
        reviews: null,
        focus: null,
      },
    } as never)
  ).obligation;

export const Cases = casesObject({
  // canon:xby15b — Only a member adopts, defers or sets aside a proposed finding; a machine may open a question from it
  // canon:bwp4zd — Setting a finding aside is recorded with its reason
  // canon:cfwc8v — One project's deferral or dismissal of a question never affects another project
  "what is noticed stands for each side by its own last decision, and by what is noticed now": async (state, env) => {
    const w = world(state, env);
    const source = noticing(w);
    const bids = { check: "bids", version: 1, project: null, rate: "0.10" };
    const check: Check = { ...bids, instances: [instance([row(w, "one")], at(START))] };
    source.checks.push(check);
    const { finding, decision } = await only(w, "dee", null);
    assert.equal(decision, null);
    /** Whether bo, of TIPS, cy, of DUES, and dee, of none, are told of it. */
    const told = async () => [await isTold(w, "bo"), await isTold(w, "cy"), await isTold(w, "dee")];
    assert.deepEqual(await told(), [true, true, true]);
    // A project is shown of what belongs to none what it decided on, and nothing before.
    assert.deepEqual((await listed(w, "bo", TIPS)).items, []);

    // What needs a project, or a reason.
    assert.equal(await decide(w, "bo", finding, null, "adopted"), "project_missing");
    assert.equal(await decide(w, "bo", finding, TIPS, "deferred"), "reason_missing");
    assert.equal(await decide(w, "bo", finding, DUES, "adopted"), "not_a_participant");
    assert.equal(await decide(w, "bo", "bids", TIPS, "adopted"), "noticed_unknown");

    // One project's decision ends the item for its own members alone, and no other side is told of it.
    assert.equal(await decide(w, "bo", finding, TIPS, "adopted"), "accepted");
    assert.deepEqual(await told(), [false, true, true]);
    assert.equal((await only(w, "bo", TIPS)).decision?.did, "adopted");
    assert.equal((await only(w, "cy", null)).decision, null);
    assert.deepEqual((await decided(w, "cy", DUES)).items, []);
    assert.equal(await w.refused("cy", noticedDecisions, { project: TIPS, finding, ...PAGE }), "not_a_participant");
    // One made outside any project ends it for the rest.
    assert.equal(await decide(w, "dee", finding, null, "set_aside", "They share a post office."), "accepted");
    assert.deepEqual(await told(), [false, false, false]);
    assert.equal((await only(w, "dee", null)).decision?.why?.words, "They share a post office.");
    assert.deepEqual((await listed(w, "dee", null, ["open"])).items, []);

    // What is found since is told again, with the decision beside it.
    check.instances.push(instance([row(w, "two")], at(START + DAY)));
    assert.deepEqual(await told(), [true, true, true]);
    const again = (await listed(w, "dee", null, ["open"])).items[0];
    assert.deepEqual([again?.decision?.did, again?.decision?.foundSince], ["set_aside", true]);
    assert.deepEqual(
      again?.instances.map(({ rests }) => rests),
      [[row(w, "two")], [row(w, "one")]],
    );
    // Another decision is the last, and the earlier stays.
    assert.equal(await decide(w, "bo", finding, TIPS, "deferred", "After the audit."), "accepted");
    assert.deepEqual(
      (await decided(w, "bo", TIPS)).items.map((one) => [
        one.decision.did,
        one.last,
        one.said?.instances.length,
        one.now,
      ]),
      [
        ["deferred", true, 2, "noticed"],
        ["adopted", false, 1, "noticed"],
      ],
    );
    assert.deepEqual(await told(), [false, true, true]);
    // Nothing is found since where the source writes the very moment of the decision to the second alone.
    w.clock.advance(1000);
    check.instances[0] = instance([row(w, "one")], instantAt(START, "second"));
    assert.equal((await only(w, "bo", TIPS)).decision?.foundSince, false);
    // What its source finds anew counts as found since, over the same things, as where it answers otherwise.
    w.clock.advance(3 * DAY);
    check.instances[0] = instance([row(w, "one")], at(START + 2 * DAY));
    assert.deepEqual(await told(), [true, true, true]);
    assert.equal((await only(w, "bo", TIPS)).decision?.foundSince, true);

    // A version replaced is noticed no longer: no item, and the decisions stay.
    check.version = 2;
    check.instances = [];
    assert.deepEqual(await told(), [false, false, false]);
    assert.deepEqual(
      (await decided(w, "bo", TIPS, finding)).items.map(({ now }) => now),
      ["no_longer", "no_longer"],
    );
    assert.equal(await decide(w, "bo", finding, TIPS, "adopted"), "noticed_unknown");
    // A decision on one version's finding is none on another's.
    check.instances = [instance([row(w, "one")], at(START))];
    assert.deepEqual([(await only(w, "bo", null)).decision, await isTold(w, "bo")], [null, true]);
  },

  // canon:rmtb4v — Silence is earned, and only a member re-points a reference
  // canon:4ehffh — A detector version's results are shown only where its measured false-alarm rate is at most 20%
  "a source that is silent is said to be, and nothing is shown past its measured rate": async (state, env) => {
    const w = world(state, env);
    const source = noticing(w);
    const bids = { check: "bids", version: 1, project: null };
    const check: Check = { ...bids, rate: "0.20", instances: [instance([row(w, "one")])] };
    source.checks.push(check);
    const { finding } = await only(w, "bo", null);
    assert.equal(await decide(w, "bo", finding, TIPS, "adopted"), "accepted");
    const now = async () => {
      const [one] = (await decided(w, "bo", TIPS)).items;
      return [one?.now, one?.said !== null];
    };
    assert.deepEqual(await now(), ["noticed", true]);
    const isUnread = async () => (await listed(w, "bo", null)).unread.length === 1;

    source.silent = true;
    assert.equal(await isUnread(), true);
    assert.deepEqual(await now(), ["unread", false]);
    assert.equal(await decide(w, "bo", finding, TIPS, "adopted"), "noticed_unread");
    assert.equal(await w.refused("bo", readNoticed, { finding: "none", project: null, ...PAGE }), "noticed_unread");
    await assert.rejects(w.items("bo", UNDERSTANDING_PACKAGE), /noticed_unread/);
    source.silent = false;

    // Above the bar it is left out, and what was kept of it isn't told; its decision is.
    check.rate = "0.2000001";
    assert.deepEqual([(await listed(w, "bo", null)).items, await isUnread()], [[], false]);
    assert.deepEqual(await now(), ["no_longer", false]);
    // A rate that can't be read is no low one.
    check.rate = "low";
    assert.deepEqual([(await listed(w, "bo", null)).items, await isUnread()], [[], true]);

    // Another source that throws takes nothing from this one.
    check.rate = "0.20";
    const fails = () => Promise.reject(new Error("not here"));
    const named = (name: string) =>
      registerNoticedSource(understandingOf(w), name, { findings: fails, instances: fails });
    assert.equal(named("others").ok, true);
    assert.deepEqual([named("others").ok, named("pattern").ok], [false, false]);
    const all = await listed(w, "bo", null);
    assert.deepEqual([all.items.length, all.unread], [1, [{ registered: "others" }]]);

    // An instance that rests on nothing the record holds is left out, and isn't passed over in silence.
    const loose = { ...all.items[0], check: "loose", version: 1, project: null, falseAlarms: null };
    const findings = { ...loose, instances: [instance(["ROW-2026-none"])], more: false } as never;
    const reader = {
      findings: async (_: unknown, asked: { readonly project: string | null }) => ({
        items: asked.project === null ? [findings] : [],
        next: null,
      }),
      instances: async () => null,
    };
    assert.equal(registerNoticedSource(understandingOf(w), "loose", reader).ok, true);
    const both = await listed(w, "bo", null);
    assert.deepEqual([both.items.length, both.unread], [1, [{ registered: "others" }, { registered: "loose" }]]);
  },

  // canon:m3nb22 — A count is a disclosure
  // canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
  "a reader is told only of what they see, and never what another saw": async (state, env) => {
    const w = world(state, env);
    const source = noticing(w);
    const [open, kept] = [row(w, "one"), row(w, "two", [[TIPS]])];
    const bids = { check: "bids", version: 1, rate: null };
    source.checks.push({ ...bids, project: null, instances: [instance([open]), instance([kept])] });
    const { finding, instances } = await only(w, "dee", null);
    assert.equal(instances.length, 1);
    assert.equal((await only(w, "bo", null)).instances.length, 2);
    // What bo decided was over more than dee sees, so what it said then is not told her; that he decided is.
    assert.equal(await decide(w, "bo", finding, null, "deferred", "Later."), "accepted");
    const [dees] = (await decided(w, "dee", null)).items;
    assert.deepEqual([dees?.said, dees?.decision.did, dees?.decision.foundSince], [null, "deferred", false]);
    assert.equal((await decided(w, "bo", null)).items[0]?.said?.instances.length, 2);
    // And bo is told that more was found once dee's own decision had fewer.
    assert.equal(await decide(w, "dee", finding, null, "deferred", "Later."), "accepted");
    assert.equal((await only(w, "bo", null)).decision?.foundSince, true);
    assert.equal((await only(w, "dee", null)).decision?.foundSince, false);

    // What is noticed for a project is that project's: unknown to the rest, and decided on by no other.
    source.checks.push({ ...bids, check: "votes", project: TIPS, instances: [instance([open])] });
    const own = await only(w, "ann", TIPS);
    assert.equal(await decide(w, "cy", own.finding, DUES, "adopted"), "noticed_unknown");
    assert.equal(await decide(w, "ann", own.finding, DUES, "adopted"), "for_another_project");
    assert.equal(await w.refused("ann", askOfNoticed, ask(own.finding)), "for_another_project");
    assert.equal(
      await w.refused("cy", readNoticed, { finding: own.finding, project: null, ...PAGE }),
      "noticed_unknown",
    );
    // A hypothesis held from it says so to who takes part alone.
    const question = await opened(w, "Who bid?");
    const from = { question, project: null, fromFinding: own.finding };
    const { hypothesis } = await w.done("bo", holdHypothesis, { ...stated(), ...from });
    const fromFor = async (who: Who) =>
      (await w.done(who, readHypothesis, { hypothesis: hypothesis.hypothesis, ...PAGE })).hypothesis.fromFinding;
    assert.deepEqual([await fromFor("bo"), await fromFor("cy")], [own.finding, null]);

    // A source may rest on what a package above keeps, a hypothesis among them, and is decided on like any other.
    source.checks.push({ ...bids, check: "hunches", project: MINE, instances: [instance([hypothesis.hypothesis])] });
    const hunch = await only(w, "ann", MINE);
    assert.equal(await decide(w, "ann", hunch.finding, MINE, "adopted"), "accepted");
    assert.notEqual((await decided(w, "ann", MINE)).items[0]?.said, null);
  },

  // canon:19phqh — Discovery loop
  // canon:w4t96y — Machine-surfaced questions are aggregated, not multiplied
  "a question is made of a finding once for each side, under a name that tells of none": async (state, env) => {
    const w = world(state, env);
    const source = noticing(w);
    const instances = [instance([row(w, "one")]), instance([row(w, "two")])];
    source.checks.push({ check: "bids", version: 1, project: null, rate: null, instances });
    const { finding } = await only(w, "bo", null);
    const first = await w.done("bo", askOfNoticed, ask(finding, TIPS));
    assert.equal(first.already, false);
    const [own] = (await decided(w, "bo", TIPS)).items;
    assert.deepEqual([own?.decision.did, own?.decision.question], ["asked", first.question]);
    // Asked again in the same project it is that question, and nothing more is written; in another it is a second.
    assert.deepEqual(await w.done("ann", askOfNoticed, ask(finding, TIPS)), { ...first, already: true });
    assert.equal((await decided(w, "bo", TIPS)).items.length, 1);
    // Once more was found it is decided again, by the same question.
    instances.push(instance([row(w, "one"), row(w, "three")]));
    assert.equal((await only(w, "bo", TIPS)).decision?.foundSince, true);
    assert.deepEqual(await w.done("ann", askOfNoticed, ask(finding, TIPS)), { ...first, already: true });
    assert.equal((await only(w, "bo", TIPS)).decision?.foundSince, false);
    assert.equal((await decided(w, "bo", TIPS)).items.length, 2);
    const second = await w.done("cy", askOfNoticed, ask(finding, DUES));
    assert.deepEqual([second.already, second.question === first.question], [false, false]);

    // Its origin names the finding by a name that tells neither the finding nor a project.
    const { origin } = await w.done("dee", readQuestion, { question: first.question });
    assert.ok(origin.from === "package");
    assert.ok(![finding, TIPS].some((one) => origin.of.includes(one)));
    const named = await w.done("dee", readNoticed, { finding: origin.of, project: null, ...PAGE, limit: 1 });
    assert.equal(named.finding.finding, finding);
    const { next } = named.instances;
    assert.ok(next !== null);
    const rest = await w.done("dee", readNoticed, { finding, project: null, after: next, limit: 1 });
    assert.equal(rest.instances.items.length, 1);

    // The assistant surfaces one in its run, and decides nothing; the member who asks it then decides.
    const surface = { finding, words: "Do the bidders share an owner?", about: [] };
    w.here.seesRuns = () => true;
    const surfaced = await w.done(aiIn(MINE), surfaceNoticed, surface);
    assert.equal(surfaced.already, false);
    // Each instance is told by a thing that no other has, though they share the first.
    const { origin: from } = await w.done("ann", readQuestion, { question: surfaced.question });
    assert.deepEqual(
      from.from === "package" && [...(from.raised?.instances ?? [])].sort(),
      ["one", "three", "two"].map((one) => row(w, one)),
    );
    const [item] = await w.items("dee", UNDERSTANDING_PACKAGE);
    assert.equal(item?.instances.length, 3);
    assert.deepEqual((await decided(w, "ann", MINE)).items, []);
    assert.deepEqual(await w.done("ann", askOfNoticed, ask(finding, MINE)), { ...surfaced, already: true });
    assert.deepEqual(
      (await decided(w, "ann", MINE)).items.map((one) => one.decision.question),
      [surfaced.question],
    );
    assert.equal(await w.refused("dee", readQuestion, { question: surfaced.question }), "question_unknown");
  },

  // canon:z0917b — Pursuit record
  // canon:t2phg0 — From aspiration to finding
  "a pursuit is told what projects decided, by whoever may read their thinking, and no instant is parted": async (
    state,
    env,
  ) => {
    const w = world(state, env);
    const source = noticing(w);
    const check = (name: string): Check => {
      const instances = [instance([row(w, "one")])];
      return { check: name, version: 1, project: null, rate: null, instances };
    };
    source.checks.push(check("a"), check("b"), check("c"));
    const keys = (await listed(w, "ann", null)).items.map(({ finding }) => finding);
    const [a = "", b = "", c = ""] = keys;
    await decide(w, "ann", a, TIPS, "adopted");
    w.clock.advance(1000);
    await decide(w, "ann", b, TIPS, "deferred", "After the audit.");
    await decide(w, "ann", c, MINE, "adopted");
    await w.done("ann", askOfNoticed, ask(b, DUES));
    const by = async (who: Who, limit = 50, before: string | null = null) =>
      decisionsBy(understandingOf(w), await w.as(who), [idOf(TIPS), idOf(MINE), idOf(DUES)], before as never, limit);
    // The two of one instant come together, though one was asked for; what became a question is left out.
    const newest = await by("ann", 1);
    assert.deepEqual(
      newest.map(({ did, project }) => [did, project]).sort(),
      [
        ["adopted", MINE],
        ["deferred", TIPS],
      ].sort(),
    );
    assert.deepEqual(
      (await by("ann", 50, newest.at(-1)?.at)).map(({ finding }) => finding),
      [a],
    );
    assert.deepEqual(
      (await by("bo")).map(({ project }) => project),
      [TIPS, TIPS],
    );
    assert.deepEqual(await by("dee"), []);
    assert.ok(!JSON.stringify(await by("bo")).includes("audit"));

    // Only what stands adopted is an objective's, though its source is silent.
    source.silent = true;
    const adopted = await adoptedInto(understandingOf(w), await w.as("bo"), TIPS, null, 50);
    assert.ok(adopted.ok);
    assert.deepEqual(
      adopted.value.items.map(({ finding, now }) => [finding, now]),
      [[a, "unread"]],
    );
    const refused = await adoptedInto(understandingOf(w), await w.as("cy"), TIPS, null, 50);
    assert.equal(refused.ok ? null : refused.code, "not_a_participant");
  },

  // canon:9pp8x7 — A detector's results are held apart and reach members only as "Noticed", the machine's, as a hypothesis
  // canon:6t0dsw — An overdue occurrence of an adopted obligation reaches members once
  "a detector over money and an obligation overdue are told as findings, each with what it rests on": async (
    state,
    env,
  ) => {
    const w = world(state, env);
    const clerk = await entity(w, "office", "Office of the Port Clerk");
    const obligation = await owed(w, clerk);
    const overdue = await only(w, "dee", null);
    assert.deepEqual(
      [overdue.source, overdue.check, overdue.version, overdue.falseAlarms, overdue.instances.length],
      ["overdue_obligation", obligation, null, null, 1],
    );
    assert.deepEqual(overdue.instances[0]?.rests, [obligation]);

    const { document } = await bring(w, "The Port paid $5,000 to Kay Lane.\n");
    const { fact } = await w.done("ann", recordFact, {
      figure: "$5,000",
      kind: "expenditure",
      phase: "actual",
      stage: "paid",
      adjusts: null,
      basis: "cash",
      period: { period: DUE },
      standing: null,
      debtPart: null,
      payer: { stated: true, entity: clerk },
      payee: { stated: true, asWritten: "Kay Lane" },
      balanceClass: null,
      buys: null,
      concerns: [],
      source: { passage: { document, extent: paragraph(0) } as never },
      method: "typed",
      inquiry: null,
    });
    const made = await w.done("ann", defineDetector, {
      detector: null,
      label: "All of a payer's payments",
      population: { subject: "fact", kinds: null, phases: null },
      condition: {
        method: "bio-calc/1",
        inputs: [
          { name: "facts", kind: "table" },
          { name: "population", kind: "table" },
          { name: "bar", kind: "figure" },
        ],
        steps: [
          { as: "own", op: "count", from: "facts" },
          { as: "all", op: "count", from: "population" },
          { as: "part", op: "ratio", numerator: "own", denominator: "all" },
          { as: "over", op: "compare", a: "part", b: "bar" },
        ],
        output: "over",
      },
      parameters: [{ name: "bar", value: "0.5", cites: { memberWord: "Half of them." } }],
      denominator: "Every payment held.",
      derivation: "Payments of one payer, out of all.",
    });
    await w.done("ann", recordDetectorGate, { ...made, goldSet: "the clerk's ledger", falseAlarmRate: 0.05 });
    await w.pass(2 * DAY);
    const money = (await listed(w, "bo", TIPS)).items.find((one) => one.check === made.detector);
    assert.deepEqual([money?.source, money?.version, money?.falseAlarms], ["money_detector", 1, "0.05"]);
    assert.deepEqual(money?.instances[0]?.rests, [fact]);
    assert.equal(money?.derivation, "Payments of one payer, out of all.");
    assert.equal(money?.project, TIPS);

    // canon:2tmbhk — Expunging reaches history and its manifest, leaving a tombstone
    // What was decided of it rests on the document the figure was read from, though it names the figure alone.
    assert.equal(await decide(w, "bo", money?.finding ?? "", TIPS, "deferred", "Kay Quillwort was paid."), "accepted");
    assert.equal(await decide(w, "bo", overdue.finding, null, "deferred", "After the audit."), "accepted");
    const ground = { ground: "unlawful_to_hold" } as const;
    await w.done("ann", expungeDocument, { document, ground, reason: "It may not be held." });
    const [gone] = (await decided(w, "bo", TIPS)).items;
    assert.deepEqual([gone?.said, gone?.decision.why?.words], [null, null]);
    await w.settle();
    assert.deepEqual(w.keeps(UNDERSTANDING_PACKAGE, "Quillwort"), []);
    const [other] = (await decided(w, "bo", null)).items;
    assert.deepEqual([other?.said === null, other?.decision.why?.words], [false, "After the audit."]);
  },

  // canon:tnxf4b — The removal of cited material is never silent
  // canon:3d7khy — When bytes are removed from one home, what another home's readers are told depends on the ground
  "a duty overdue since what met it went with a letter's old file says so to whoever sees the letter, and no decision keeps it":
    async (state, env) => {
      const w = world(state, env);
      lettersOf(w);
      const clerk = await entity(w, "office", "Office of the Port Clerk");
      const obligation = await owed(w, clerk);
      const { document: letter } = await bring(w, "The ledger was handed over on January 4, 2026.\n");
      const passage = { document: letter, extent: paragraph(0) };
      const event = await w.done("ann", holdEventFound, {
        ...{ kind: "meeting", status: "scheduled", passage, directness: "direct", where: null, within: null },
        date: { passage, kind: "meeting", value: { ...DUE, value: "2026-01-04" }, method: "read" },
        concerns: [clerk],
      } as never);
      const asOf = `${new Date(w.clock.now()).toISOString().slice(0, 19)}Z`;
      const { occurrences } = await w.done("ann", occurrencesOf, { obligation, asOf, from: null, to: null });
      const met = {
        obligation,
        occurrence: occurrences[0]?.key ?? "",
        event: event.id,
        exception: null,
        payment: null,
      };
      await w.done("ann", matchOccurrence, { ...met, reason: "It is the hand-over." });
      assert.deepEqual((await listed(w, "bo", null)).items, []);

      const note = await passageGone(w, letter);
      await limit(w, letter, [DUES]);
      const told = async (who: Who) => {
        const { finding } = await only(w, who, null);
        const read = await w.done(who, readNoticed, { finding, project: null, ...PAGE });
        return [read.finding.instances[0]?.removed, read.instances.items[0]?.removed];
      };
      const all = [await told("cy"), await told("bo")];
      assert.deepEqual(all, [
        [[note], [note]],
        [[], []],
      ]);
      const { finding } = await only(w, "cy", null);
      assert.equal(await decide(w, "cy", finding, null, "deferred", "After the audit."), "accepted");
      const [kept] = (await decided(w, "cy", null)).items;
      assert.deepEqual(kept?.said?.instances.map(Object.keys), [["subject", "rests", "at"]]);
      assert.equal(kept?.decision.foundSince, false);
    },
});
