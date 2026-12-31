import assert from "node:assert/strict";
import { limitToProjects } from "@civicsmith/intake-withholding";
import { canonicalJson } from "@civicsmith/kernel-grammar";
import { type ActionAsked, type MoveAsked, moveAction } from "@civicsmith/slice-action";
import { readAction, recordReceived, recordSent, stateClock } from "@civicsmith/slice-action-dates";
import { recordConsequence } from "@civicsmith/slice-breach-effects";
import { changePursuit, openEscalation } from "@civicsmith/slice-escalation";
import {
  changePlan,
  closePlan,
  decideOptions,
  expungeFromPlan,
  judgeCheckpoint,
  layOutScenario,
  type OptionProposal,
  openPlan,
  readActionPlan,
  startOption,
} from "@civicsmith/slice-plans";
import { declareNorm } from "@civicsmith/substrate-norms";
import { declareObligation, occurrencesOf } from "@civicsmith/substrate-obligations";
import { casesObject } from "@civicsmith/workers-test/cases";
import { aiIn, at, DAY, MINE, TIPS, type Who, type World } from "@civicsmith/world";
import { bring, limit } from "@civicsmith/world/intake-capture";
import { paragraph } from "@civicsmith/world/slice-content";
import { cited, opened } from "@civicsmith/world/slice-inquiry";
import { aboveOf } from "@civicsmith/world-actions";
import { type OneOfEach, oneOfEach } from "@civicsmith/world-actions/cases";
import {
  adoptOption,
  askForOptions,
  beforeReply,
  expungeOptionProposal,
  legalBeside,
  optionProposals,
  optionWordsExpungedUnderHold,
  PLAN_REPLIES_PACKAGE,
  planTimeline,
  proposeOption,
  type ReasonsLeft,
  setOptionProposalAside,
  startedByReply,
} from "../../contract.ts";
import { world } from "./world.ts";

const wrote = (words: string) => ({ words, drafted: null });
/** Of a proposal that hangs on no date and says whom it would address. */
const NO_REASONS = { nobodyYet: null, dates: [] } as const;
const day = (value: string) => ({ value, precision: "day", zone: "America/Halifax" }) as const;
const AI = aiIn(TIPS);
const run = (name: string): Who => ({ ai: "ann", over: { kind: "project", item: TIPS }, run: name });

/** A plan about the question of `oneOfEach`, or about something else. */
async function planOn(w: World, question: string, title = "Have the leases published", project: string | null = TIPS) {
  const matters = [{ about: { question, infraction: true }, arose: null }];
  const { plan } = await w.done("ann", openPlan, { project, title: wrote(title), matters });
  const [matter] = plan.about;
  assert.ok(matter);
  return { plan: plan.plan, matter: matter.matter };
}
type Planned = Awaited<ReturnType<typeof planOn>>;
const proposal = (
  { plan, matter }: Planned,
  from: readonly string[],
  over: Partial<OptionProposal["states"]> = {},
  why = "Nothing was published in May.",
): OptionProposal => ({
  plan,
  states: {
    ...{ summary: "Ask the office for the lease", detail: null, category: "legal", serves: [matter], to: null },
    ...{ dates: [], tier: "file_freely", lobbies: null, takesUp: null },
    ...over,
  } as OptionProposal["states"],
  why,
  from,
});
const propose = async (w: World, who: Who, states: OptionProposal) => {
  const { proposal: held } = await w.done(who, proposeOption, { request: null, proposal: states });
  return held ?? assert.fail("nothing was held");
};
const seenOf = async (w: World, plan: string, who: Who = "ann") =>
  (await w.done(who, readActionPlan, { plan })).plan.seen;
const close = async (w: World, plan: string) =>
  w.done("ann", closePlan, { plan, seen: await seenOf(w, plan), reason: wrote("It is settled."), differently: null });

/** An action started from an option of the plan, with something sent under it; and a scenario whose second phase starts
 *  once something was sent for the matter. */
async function actionOn(w: World, one: OneOfEach, on: Planned) {
  const to = { is: "office", office: one.office } as const;
  const states = proposal(on, [one.question], { summary: "Write to the office", category: "other", tier: null, to });
  const held = await propose(w, "ann", states);
  const { option } = (
    await w.done("ann", adoptOption, { proposal: held, taken: { uptake: "as_proposed" }, reasons: NO_REASONS })
  ).option;
  const chosen = { plan: on.plan, options: [option], as: "chosen", why: null, remind: [] } as const;
  await w.done("ann", decideOptions, { ...chosen, seen: await seenOf(w, on.plan) });
  const asked: Omit<ActionAsked, "project"> = {
    ...{ kind: "other", name: wrote("A letter to the office"), asks: wrote("Publish the lease.") },
    ...{ to: { is: "office", office: one.office }, rests: [], replyOwed: true },
    ...{ follows: null, forStep: null },
  };
  const { action } = await w.done("ann", startOption, {
    ...{ plan: on.plan, seen: await seenOf(w, on.plan), option, states: asked },
    whyFirst: wrote("The office answers letters."),
  });
  const phase = { options: [], checkpoint: null, answersHostile: false };
  const { scenario } = await w.done("ann", layOutScenario, {
    ...{ plan: on.plan, seen: await seenOf(w, on.plan), scenario: null, name: wrote("One letter, then the press") },
    phases: [
      { ...phase, key: "letter", name: wrote("The letter"), options: [option], starts: { on: "start" } },
      {
        ...{ ...phase, key: "press", name: wrote("The press") },
        starts: { on: "matter", matter: on.matter, reaches: "acting" },
        checkpoint: { afterDays: 10, condition: wrote("The lease is published.") },
      },
    ],
  });
  await w.done("ann", recordSent, {
    ...{ action, at: day("2026-06-02"), by: "post", held: { account: wrote("We sent it.") }, stage: null },
    ...{ spokenBy: null, answers: null, receipt: null, next: null },
  });
  return { action, option, scenario: scenario.scenario };
}
const reply = async (w: World, action: string, who: Who = "ann") =>
  (
    await w.done(who, recordReceived, {
      ...{ action, at: day("2026-06-03"), saidBy: "addressee", came: "to_us", answers: null, stage: null },
      ...{
        held: { account: wrote("They said they would look.") },
        decided: null,
        fee: null,
        pressure: null,
        next: null,
      },
    })
  ).entry.entry;

export const Cases = casesObject({
  // canon:peqeqq — A suggestion is kept apart and labeled as the machine's, and becomes an option only when a member adopts it
  // canon:b386fv — One accepting act covers every kind of proposal, and the record keeps how it was taken up
  "a proposal is held apart, and is adopted once, set aside before or not, both acts kept": async (state, env) => {
    const { w } = world(state, env);
    const one = await oneOfEach(w);
    const on = await planOn(w, one.question);
    const [first, second, third] = [
      await propose(w, AI, proposal(on, [one.question])),
      await propose(w, AI, proposal(on, [one.determination], { summary: "Tell the neighbours" })),
      await propose(w, "bo", proposal(on, [one.norm], { summary: "Ask the clerk first" })),
    ];
    assert.deepEqual((await w.done("ann", readActionPlan, { plan: on.plan })).plan.options, []);
    const read = await w.done("bo", optionProposals, { plan: on.plan, run: null });
    assert.deepEqual(
      read.proposals.map(({ proposal: held, machine, run: from, instructions, became }) => [
        held,
        machine,
        from,
        instructions,
        became,
      ]),
      [
        [first, true, "RUN-1", ["options-1"], null],
        [second, true, "RUN-1", ["options-1"], null],
        [third, false, null, null, null],
      ],
    );
    assert.equal(read.withheld, false);

    // The machine decides nothing, and neither does a member who takes no part.
    assert.notEqual(
      await w.refused(AI, adoptOption, { proposal: first, taken: { uptake: "as_proposed" }, reasons: NO_REASONS }),
      "accepted",
    );
    assert.equal(
      await w.refused("cy", adoptOption, { proposal: first, taken: { uptake: "as_proposed" }, reasons: NO_REASONS }),
      "proposal_unknown",
    );
    const other = { ...proposal(on, []), plan: (await planOn(w, await opened(w, "Who signed it?"), "Another")).plan };
    assert.equal(
      await w.refused("bo", adoptOption, {
        proposal: first,
        taken: { uptake: "edited", content: other },
        reasons: NO_REASONS,
      }),
      "arguments_malformed",
    );
    const content = proposal(on, [], { summary: "Ask the office for every lease" });
    const { option } = await w.done("bo", adoptOption, {
      proposal: first,
      taken: { uptake: "edited", content },
      reasons: NO_REASONS,
    });
    assert.equal(option.summary.words, "Ask the office for every lease");
    assert.equal(option.disposition, "open");
    assert.ok(option.origin.from === "assistant");
    assert.deepEqual(
      [option.origin.proposal, option.origin.run, option.origin.instructions, option.origin.uptake],
      [first, "RUN-1", ["options-1"], "edited"],
    );
    // From then on its words are held with the option alone.
    assert.deepEqual(w.keeps(PLAN_REPLIES_PACKAGE, "Ask the office for the lease"), []);

    const aside = await w.done("bo", setOptionProposalAside, { proposal: second, reason: "They know." });
    assert.deepEqual([aside.proposal, aside.by, aside.reason], [second, "bo", "They know."]);
    const after = await w.done("ann", optionProposals, { plan: on.plan, run: "RUN-1" });
    assert.deepEqual(
      after.proposals.map(({ states, became }) => [states?.states.summary, became]),
      [
        ["Ask the office for the lease", { option: option.option }],
        ["Tell the neighbours", "set_aside"],
      ],
    );
    const kept = { by: "bo", at: aside.at, reason: "They know." };
    assert.deepEqual([after.proposals[0]?.aside, after.proposals[1]?.aside], [undefined, kept]);
    assert.equal(
      await w.refused("ann", setOptionProposalAside, { proposal: second, reason: null }),
      "proposal_unknown",
    );
    const taken = { uptake: "as_proposed" } as const;
    const { option: late } = await w.done("ann", adoptOption, { proposal: second, taken, reasons: NO_REASONS });
    const [, now] = (await w.done("bo", optionProposals, { plan: on.plan, run: "RUN-1" })).proposals;
    assert.deepEqual(
      [now?.became, now?.aside, now?.taken?.by, now?.states?.states.summary],
      [{ option: late.option }, kept, "ann", "Tell the neighbours"],
    );
    for (const decided of [first, second]) {
      assert.equal(
        await w.refused("ann", adoptOption, { proposal: decided, taken, reasons: NO_REASONS }),
        "proposal_unknown",
      );
      assert.equal(
        await w.refused("ann", setOptionProposalAside, { proposal: decided, reason: null }),
        "proposal_unknown",
      );
    }

    // On a closed plan nothing is proposed or adopted, and what was proposed can still be set aside.
    await close(w, on.plan);
    assert.equal(
      await w.refused(AI, proposeOption, { request: null, proposal: proposal(on, [one.question]) }),
      "plan_closed",
    );
    assert.equal(await w.refused("ann", askForOptions, { plan: on.plan }), "plan_closed");
    assert.equal(
      await w.refused("ann", adoptOption, { proposal: third, taken: { uptake: "as_proposed" }, reasons: NO_REASONS }),
      "plan_closed",
    );
    await w.done("ann", setOptionProposalAside, { proposal: third, reason: null });
  },

  // canon:yw3b6b — A hidden project answers as an id that names nothing
  // canon:m3nb22 — A count is a disclosure
  "a proposal that names what a member may not see is withheld from them, and nothing tells which": async (
    state,
    env,
  ) => {
    const { w } = world(state, env);
    const one = await oneOfEach(w);
    const on = await planOn(w, one.question);
    // A question of a hidden project that bo takes no part in, which is limited to it.
    const kept = await opened(w, "What did the clerk say?", { project: MINE });
    const seen = await propose(w, run("RUN-1"), proposal(on, [one.question]));
    const hidden = await propose(w, "ann", proposal(on, [kept], { summary: "Ask the clerk" }));
    assert.equal((await w.done("ann", optionProposals, { plan: on.plan, run: null })).proposals.length, 2);
    const forBo = await w.done("bo", optionProposals, { plan: on.plan, run: null });
    assert.deepEqual([forBo.proposals.map(({ proposal: held }) => held), forBo.withheld], [[seen], true]);
    assert.equal(await w.refused("bo", setOptionProposalAside, { proposal: hidden, reason: null }), "proposal_unknown");
    assert.equal(
      await w.refused("bo", adoptOption, { proposal: hidden, taken: { uptake: "as_proposed" }, reasons: NO_REASONS }),
      "proposal_unknown",
    );
    // Once its words are gone it is withheld from him all the same, and from who saw it nothing more is.
    const { document } = await bring(w, "The office will publish it on 1 March 2027.");
    const dates = [
      {
        says: "They publish it",
        basis: { basis: "commitment", date: day("2027-03-01"), cites: { document, extent: paragraph(0) } },
      },
      { says: "Before they meet", basis: { basis: "dependency", precedes: one.event, lead: 3 } },
    ];
    const dated = await propose(w, "ann", proposal(on, [one.question], { dates: dates as never }));
    await w.done("ann", expungeOptionProposal, {
      ...{ proposals: [hidden, dated], ground: { ground: "unlawful_to_hold" }, reason: "It names\na person." },
    });
    const gone = await w.done("bo", optionProposals, { plan: on.plan, run: null });
    assert.deepEqual(
      [gone.proposals.map(({ proposal: held, states }) => [held, states === null]), gone.withheld],
      [
        [
          [seen, false],
          [dated, true],
        ],
        true,
      ],
    );
    assert.equal(await w.refused("bo", setOptionProposalAside, { proposal: hidden, reason: null }), "proposal_unknown");
    // Who sees no plan is told of none.
    for (const plan of [on.plan, "PLAN-2026-aaaaaaaaaaaaaaaa"])
      assert.equal(await w.refused("dee", optionProposals, { plan, run: null }), "plan_unknown");
    // One whom a published case let in is told of none that would tell of a source, and proposes nothing.
    aboveOf(w).opened.set(TIPS, "team");
    assert.equal((await w.done("dee", optionProposals, { plan: on.plan, run: null })).proposals.length, 2);
    for (const each of [seen, dated]) aboveOf(w).tells.add(each);
    const forDee = await w.done("dee", optionProposals, { plan: on.plan, run: null });
    assert.deepEqual([forDee.proposals, forDee.runs, forDee.withheld], [[], [], true]);
    assert.equal(
      await w.refused("dee", proposeOption, { request: null, proposal: proposal(on, [one.question]) }),
      "not_a_participant",
    );
  },

  // canon:4kb8pd — No draft is ever placed in a field that states a member's reason for an act
  "the reasons a proposal leaves out are written by whoever takes it up": async (state, env) => {
    const { w } = world(state, env);
    const one = await oneOfEach(w);
    const on = await planOn(w, one.question);
    const lead = {
      says: "Before they meet",
      basis: { basis: "dependency", precedes: one.event as never, lead: 3 },
    } as const;
    const leaves = proposal(on, [one.question], { to: { is: "undetermined" }, dates: [lead] });
    const [held, other] = [await propose(w, AI, leaves), await propose(w, AI, proposal(on, [one.question]))];
    // The machine writes no reason of a member's.
    const why = { ...lead, basis: { ...lead.basis, why: "They decide." } };
    const words = { ...leaves, states: { ...leaves.states, dates: [why] } };
    assert.equal(
      await w.refused(AI, proposeOption, { request: null, proposal: words as never }),
      "arguments_malformed",
    );
    const taken = { uptake: "as_proposed" } as const;
    const nobodyYet = wrote("Nobody could tell us which office holds it.");
    const dates = [wrote("They decide that day.")];
    const drafted = { ...nobodyYet, drafted: { by: AI } } as never;
    const refused = async (its: typeof held, reasons: ReasonsLeft) =>
      w.refused("ann", adoptOption, { proposal: its, taken, reasons });
    assert.deepEqual(
      [
        await refused(held, { nobodyYet: null, dates }),
        await refused(held, { nobodyYet, dates: [null] }),
        await refused(held, { nobodyYet, dates: [] }),
        await refused(held, { nobodyYet: drafted, dates }),
        await refused(other, { nobodyYet, dates: [] }),
      ],
      ["reason_missing", "reason_missing", ...Array(3).fill("arguments_malformed")],
    );
    const { option } = await w.done("ann", adoptOption, { proposal: held, taken, reasons: { nobodyYet, dates } });
    assert.ok(option.to?.is === "undetermined" && option.origin.from === "assistant");
    const [date] = option.dates;
    assert.ok(date?.basis?.basis === "dependency");
    assert.deepEqual(
      [option.to.why.words, date.basis.why, option.origin.uptake],
      [nobodyYet.words, "They decide that day.", "as_proposed"],
    );
  },

  // canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
  "a proposal may rest on what a breach did, and is withheld whole from who may not see that": async (state, env) => {
    const { w } = world(state, env);
    const one = await oneOfEach(w);
    const on = await planOn(w, await opened(w, "Was the pier leased twice?"), "The team's own", null);
    const states = {
      ...{ norm: one.norm, portion: null, measure: { in: "people" } },
      affected: { is: "class", says: wrote("The harbour's tenants"), entity: null },
      extent: { state: "assessed", least: "1", most: "9", how: wrote("The clerk counted them."), restsOn: [] },
      ...{ period: { from: null, to: null }, followsBy: null },
    };
    const { consequence } = await w.done("ann", recordConsequence, {
      determination: one.determination,
      states,
    } as never);
    const asked = proposal(on, [consequence.consequence]);
    const held = await propose(w, "ann", asked);
    const read = async (who: Who) => {
      const { proposals, withheld } = await w.done(who, optionProposals, { plan: on.plan, run: null });
      return [proposals.map((its) => its.proposal), withheld];
    };
    assert.deepEqual(
      [await read("ann"), await read("cy")],
      [
        [[held], false],
        [[], true],
      ],
    );
    assert.equal(await w.refused("cy", proposeOption, { request: null, proposal: asked }), "support_unknown");
  },

  // canon:yk45f5 — The planning run lists every option it proposes, with no cut-off
  "every run is found again, the latest first, each with all it proposed": async (state, env) => {
    const { w } = world(state, env);
    const one = await oneOfEach(w);
    const on = await planOn(w, one.question);
    const early = await propose(w, run("RUN-1"), proposal(on, [one.question]));
    w.clock.advance(1000);
    const late = await propose(w, run("RUN-2"), proposal(on, [one.question]));
    const own = await propose(w, "ann", proposal(on, [one.question]));
    const latest = await w.done("ann", optionProposals, { plan: on.plan, run: null });
    assert.deepEqual(
      latest.runs.map(({ run: name }) => name),
      ["RUN-2", "RUN-1"],
    );
    assert.deepEqual(
      latest.proposals.map(({ proposal: held }) => held),
      [late, own],
    );
    const earlier = await w.done("ann", optionProposals, { plan: on.plan, run: "RUN-1" });
    assert.deepEqual(
      earlier.proposals.map(({ proposal: held }) => held),
      [early],
    );
  },

  // canon:tz8j21 — Bias is factored out of the action options, and a hunch is never shown as an option's support
  // canon:0yfne9 — A premise not yet established is not bias: an option resting on a suspected matter is listed, shown as suspected
  "a hunch or a lens supports no option, and a suspected matter does": async (state, env) => {
    const { w } = world(state, env);
    const one = await oneOfEach(w);
    const { document } = await bring(w, "The clerk left in April.");
    const [matter, hunch, above] = [
      await opened(w, "Is the lease lost?"),
      await opened(w, "Did the clerk take it?"),
      await opened(w, "Was it the clerk?"),
    ];
    for (const question of [matter, hunch])
      await cited(w, question, { document, place: null }, { hunch: true, note: "It looks so." });
    const on = await planOn(w, matter);
    const asked = (from: readonly string[]) => ({ request: null, proposal: proposal(on, from) });
    assert.equal(await w.refused(AI, proposeOption, asked([matter])), "accepted");
    assert.equal(await w.refused(AI, proposeOption, asked([hunch])), "support_is_hunch");
    assert.equal(await w.refused(AI, proposeOption, asked(["BIAS-2026-aaaaaaaaaaaaaaaa"])), "support_is_hunch");
    // A question nobody has cited anything to is open, and no hunch.
    assert.equal(await w.refused(AI, proposeOption, asked([above])), "accepted");
    await cited(w, above, { document, place: null });
    await cited(w, above, { document: one.document, place: null }, { hunch: true, note: "It looks so." });
    assert.equal(await w.refused(AI, proposeOption, asked([above])), "accepted");
    // What a member may not see of a question neither saves it for them nor is told.
    const { document: kept } = await bring(w, "The clerk's letter.");
    await limit(w, kept, [MINE]);
    await cited(w, hunch, { document: kept, place: null }, { limited: true });
    assert.equal(await w.refused("bo", proposeOption, asked([hunch])), "support_is_hunch");
    assert.equal(await w.refused("ann", proposeOption, asked([hunch])), "accepted");
    // Of the plans, one of the same project opened earlier.
    w.clock.advance(1000);
    const later = await planOn(w, above, "Another");
    const own = await planOn(w, hunch, "Of nobody", null);
    w.clock.advance(1000);
    const ownLater = await planOn(w, matter, "Of nobody either", null);
    const lines = proposal(later, [on.plan], {}, "It was asked once.\n\nNobody answered.");
    const read = await propose(w, "ann", lines);
    const [first] = (await w.done("ann", optionProposals, { plan: later.plan, run: null })).proposals;
    assert.deepEqual([first?.proposal, first?.states?.why], [read, lines.why]);
    for (const [at, from] of [
      [on, later],
      [ownLater, own],
    ] as const)
      assert.equal(
        await w.refused("ann", proposeOption, { request: null, proposal: proposal(at, [from.plan]) }),
        "support_unknown",
      );
    for (const from of [[], ["INQ-2026-aaaaaaaaaaaaaaaa"], [on.plan], [one.question, one.document]])
      assert.equal(await w.refused(AI, proposeOption, asked(from)), "support_unknown");
  },

  // canon:gnxwr1 — Only a joined member starts a planning run, for one plan at a time, and it never starts on its own
  // canon:g9q390 — When a response arrives: a deterministic re-examination, with the assistant's proposals labeled
  // canon:33xz5s — Every act has four beats: choose, see what it will refuse, author the reason, get a receipt
  "a reply starts a run for each open plan it reaches, and tells the member what came of each": async (state, env) => {
    const { w, desk } = world(state, env);
    const one = await oneOfEach(w);
    const [first, going, refusing, paused, thrown] = [
      await planOn(w, one.question),
      await planOn(w, await opened(w, "Who signed it?"), "Going"),
      await planOn(w, await opened(w, "Who read it?"), "Refusing"),
      await planOn(w, await opened(w, "Who keeps it?"), "Paused"),
      await planOn(w, await opened(w, "Who lost it?"), "Stopped"),
    ];
    const change = { change: { set: "paused", lookAgain: null }, reason: wrote("We wait.") } as const;
    await w.done("ann", changePlan, { plan: paused.plan, seen: await seenOf(w, paused.plan), ...change });
    const { action } = await actionOn(w, one, first);

    desk.on = false;
    assert.deepEqual(await w.done("ann", beforeReply, { action }), { plans: [], none: "reply_runs_off" });
    const quiet = await reply(w, action);
    assert.deepEqual(await w.done("ann", startedByReply, { entry: quiet }), { plans: [] });
    assert.deepEqual([w.requests.length, desk.asked], [0, ["on", "on"]]);

    desk.on = true;
    desk.stands.set(going.plan, "run_going");
    desk.start = (plan) => {
      if (plan === thrown.plan) throw new Error("the run began, and the answer was lost");
      return plan === refusing.plan ? { refused: "limit_reached" } : { run: `RUN-${plan}` };
    };
    // The one the action came from is first, then the newest; a paused one is passed over.
    const said = await w.done("ann", beforeReply, { action });
    assert.deepEqual(said.plans, [first.plan, thrown.plan, refusing.plan]);
    // Where what they would take can't be told, the runs start all the same, so they are named all the same.
    desk.untold = "provider_down";
    assert.deepEqual(await w.done("ann", beforeReply, { action }), { plans: said.plans, untold: "provider_down" });
    desk.untold = null;
    const entry = await reply(w, action);
    const came = (await w.done("ann", startedByReply, { entry })).plans;
    const requestOf = (plan: string) =>
      w.requests.find(({ ask }) => (ask as { plan: string }).plan === plan)?.id ?? assert.fail("no request");
    assert.deepEqual(came, [
      { plan: first.plan, run: `RUN-${first.plan}` },
      { plan: thrown.plan, request: requestOf(thrown.plan), cutShort: true },
      { plan: refusing.plan, request: requestOf(refusing.plan), refused: "limit_reached" },
      { plan: going.plan, notAsked: "run_going" },
    ]);
    assert.deepEqual(w.requests[0]?.ask, { plan: first.plan, reply: { action, entry } });
    assert.equal(w.requests.length, 3);
    // It is the account of the project replied to that pays.
    assert.ok(desk.projects.every((project) => project === TIPS));
    // The receipt is the recorder's alone.
    assert.deepEqual(await w.done("bo", startedByReply, { entry }), { plans: [] });
    assert.equal(await w.refused("cy", startedByReply, { entry }), "entry_unknown");
    // A second reply finds the first plan's run going; and one of which nothing was answered is told as cut short.
    desk.stands.set(refusing.plan, new Error("nothing was answered"));
    const again = await reply(w, action);
    const second = (await w.done("ann", startedByReply, { entry: again })).plans;
    assert.deepEqual(second[0], { plan: first.plan, notAsked: "run_going" });
    const lost = second.find(({ plan }) => plan === refusing.plan) ?? assert.fail("it is told of");
    assert.ok("cutShort" in lost && !w.requests.some(({ id: asked }) => asked === lost.request));
  },

  "until something starts such runs a reply starts none, and nothing is asked": async (state, env) => {
    const { w } = world(state, env, { runs: false });
    const one = await oneOfEach(w);
    const on = await planOn(w, one.question);
    const { action } = await actionOn(w, one, on);
    assert.deepEqual(await w.done("ann", beforeReply, { action }), { plans: [], none: null });
    const entry = await reply(w, action);
    assert.deepEqual(await w.done("ann", startedByReply, { entry }), { plans: [] });
    assert.deepEqual(w.requests, []);
    const { request } = await w.done("ann", askForOptions, { plan: on.plan });
    assert.deepEqual(
      w.requests.map(({ id: asked, ask }) => [asked, ask]),
      [[request, { plan: on.plan, reply: null }]],
    );
  },

  // canon:13278s — A Status item is recorded, shown in place, or actionable, and only an actionable one reaches the queue
  "a plan marked after a reply is told to whoever sees both, with the asking where no run was started": async (
    state,
    env,
  ) => {
    const { w, desk } = world(state, env);
    const one = await oneOfEach(w);
    const on = await planOn(w, one.question);
    const { action } = await actionOn(w, one, on);
    desk.stands.set(on.plan, "run_going");
    const entry = await reply(w, action);
    assert.deepEqual(await w.items("bo", PLAN_REPLIES_PACKAGE), []);
    await w.settle();
    const [item, ...more] = await w.items("bo", PLAN_REPLIES_PACKAGE);
    assert.ok(item);
    assert.deepEqual(more, []);
    assert.deepEqual(
      [item.subject, item.summary.code, item.basis.rests.map(({ id: rests }) => rests), item.addressed],
      [{ kind: "plan", id: on.plan, title: "Have the leases published" }, "marked_after_reply", [entry], "all_who_see"],
    );
    assert.deepEqual(
      item.options.map(({ op, on: what }) => [op.name, what?.id]),
      [["ask_for_options", on.plan]],
    );
    assert.deepEqual(await w.items("cy", PLAN_REPLIES_PACKAGE), []);
  },

  // canon:9vk4q9 — Expunging is a named member's act on one of four grounds
  // canon:5qbxm3 — A litigation hold stops an expunging for confidentiality; one for the other three grounds proceeds, with the hold recorded on it
  "what a proposal states goes for good, and a hold keeps what is only confidential": async (state, env) => {
    const { w, replies } = world(state, env);
    const one = await oneOfEach(w);
    const [on, other] = [await planOn(w, one.question), await planOn(w, await opened(w, "Who signed it?"), "Another")];
    const [open, aside, adopted, elsewhere] = [
      await propose(w, AI, proposal(on, [one.question], { summary: "Name the caretaker" })),
      await propose(w, AI, proposal(on, [one.question], { summary: "Ask the caretaker" })),
      await propose(w, AI, proposal(on, [one.question], { summary: "Thank the caretaker" }, "The caretaker helped.")),
      await propose(w, AI, proposal(other, [one.question], { summary: "Phone the caretaker" })),
    ];
    await w.done("ann", setOptionProposalAside, { proposal: aside, reason: "The caretaker asked us not to." });
    const { option } = await w.done("ann", adoptOption, {
      proposal: adopted,
      taken: { uptake: "as_proposed" },
      reasons: NO_REASONS,
    });
    const asked = { proposals: [open, aside, elsewhere], reason: "It names a person." };
    const confidential = { ...asked, ground: { ground: "confidential" } } as const;
    assert.equal(await w.refused("ann", expungeOptionProposal, confidential, { password: null }), "password_required");
    assert.equal(await w.refused("cy", expungeOptionProposal, confidential), "nothing_there");
    assert.equal(
      await w.refused("ann", expungeOptionProposal, { ...confidential, proposals: [adopted] }),
      "nothing_there",
    );
    for (const reason of ["https://news.example/a said so", "It names\u0000a person."])
      assert.equal(await w.refused("ann", expungeOptionProposal, { ...confidential, reason }), "text_malformed");
    const demand = { ground: "lawful_demand", demandKind: "nobody_lists_it", demand: "No. 4" } as const;
    assert.equal(await w.refused("ann", expungeOptionProposal, { ...asked, ground: demand }), "demand_kind_unlisted");
    // A hold over one of the two plans keeps what is of both.
    w.here.hold = other.plan;
    assert.equal(await w.refused("ann", expungeOptionProposal, confidential), "hold_in_place");
    assert.notDeepEqual(w.keeps(PLAN_REPLIES_PACKAGE, "Name the caretaker"), []);
    await w.done("ann", expungeOptionProposal, { ...asked, ground: { ground: "unlawful_to_hold" } });
    assert.deepEqual(w.keeps(PLAN_REPLIES_PACKAGE, "caretaker"), []);
    // An AI's words may rest on anything, so each is told of over no one plan.
    const { expunged, next } = optionWordsExpungedUnderHold(replies, null, 10);
    const line = [null, "unlawful_to_hold", "ann", "in_place"];
    assert.deepEqual(
      expunged.map(({ over, ground, by, hold }) => [over, ground, by, hold]),
      [line, line, line],
    );
    assert.deepEqual(optionWordsExpungedUnderHold(replies, next, 10), { expunged: [], next });
    // Done again after a stop, it passes over what is gone.
    await w.done("ann", expungeOptionProposal, { ...asked, ground: { ground: "unlawful_to_hold" } });
    assert.equal(optionWordsExpungedUnderHold(replies, null, 10).expunged.length, 3);

    const statesNow = async () =>
      (await w.done("ann", optionProposals, { plan: on.plan, run: null })).proposals.map(({ states, became }) => [
        states?.states.summary ?? null,
        became === "set_aside" ? became : became !== null,
      ]);
    assert.deepEqual(await statesNow(), [
      [null, false],
      [null, "set_aside"],
      ["Thank the caretaker", true],
    ]);
    assert.equal(
      await w.refused("ann", adoptOption, { proposal: open, taken: { uptake: "as_proposed" }, reasons: NO_REASONS }),
      "proposal_unknown",
    );
    // An adopted proposal's words go with its option.
    await w.done("ann", expungeFromPlan, {
      ...{ what: [{ act: option.summary.act }], ground: { ground: "unlawful_to_hold" }, reason: "It names a person." },
    });
    assert.deepEqual((await statesNow())[2], [null, true]);
  },

  // canon:e49y3a — Managing the work as it goes: one timeline, a decision log, reviews, preparation items and "where it stands"
  "a plan's line of time holds what was done and what is still to come, page after page": async (state, env) => {
    const { w } = world(state, env);
    const one = await oneOfEach(w);
    const on = await planOn(w, one.question);
    const about = { determination: one.determination, norm: one.norm, portion: null };
    await w.done("ann", changePlan, {
      ...{ plan: on.plan, seen: await seenOf(w, on.plan), reason: null },
      change: { set: "matter_determined", matter: on.matter, ...about },
    });
    const { action, scenario } = await actionOn(w, one, on);
    const basis = { basis: "window", date: day("2027-02-01") };
    const due = { says: wrote("Write again"), basis, owedBy: "us", law: null, proposed: null } as const;
    const { clock } = (await w.done("ann", stateClock, { action, entry: null, states: due })).clock;
    const pursued = await w.done("ann", openEscalation, {
      ...{ determination: one.determination, reason: wrote("It goes on.") },
    });
    const { escalation, seen } = pursued.escalation;
    const line = async (ahead: boolean, limit = 100, after: string | null = null, who: Who = "ann") =>
      w.done(who, planTimeline, { plan: on.plan, ahead, after, limit });
    const all = await line(false);
    const [sent] = all.items.flatMap(({ is }) => ("entry" in is ? [is.entry] : []));
    assert.deepEqual([all.unread, all.withheld, all.next], [false, false, null]);
    const today = all.items.find(({ is }) => "did" in is && is.did === "started")?.when;
    assert.match(today ?? "", /^\d{4}-\d{2}-\d{2}$/);
    const said = (items: typeof all.items) => items.map(({ when, ahead, is }) => [when, ahead, is]);
    const escalated = { escalation, ending: null };
    const letter = ["2026-06-02", false, { entry: sent, action }];
    const ahead = [
      [today, true, { ...escalated, stage: "notification", did: "proposed" }],
      ["2027-01-01", true, { scenario, phase: "press", at: "checkpoint" }],
      ["2027-02-01", true, { clock, action }],
    ];
    assert.deepEqual(said(all.items)[0], letter);
    const inAnyOrder = (items: readonly unknown[]) =>
      items.map((each) => canonicalJson(each as Parameters<typeof canonicalJson>[0])).sort();
    assert.deepEqual(
      inAnyOrder(said(all.items)),
      inAnyOrder([
        letter,
        [today, false, { action, did: "started" }],
        [today, false, { scenario, phase: "letter", at: "start" }],
        [today, false, { scenario, phase: "press", at: "start" }],
        [today, false, { ...escalated, stage: "documentation", did: "opened" }],
        ...ahead,
      ]),
    );
    assert.deepEqual(said((await line(true)).items), ahead);

    // Page after page it is the same line, though something came in between.
    const first = await line(false, 3);
    assert.deepEqual(first.items, all.items.slice(0, 3));
    assert.equal(
      await w.refused("ann", planTimeline, { plan: on.plan, ahead: true, after: first.next, limit: 3 }),
      "position_malformed",
    );
    const each = [];
    for (let after: string | null = null; ; ) {
      const page = await line(false, 1, after);
      each.push(...page.items);
      after = page.next;
      if (after === null) break;
    }
    assert.deepEqual(each, all.items);
    w.clock.advance(DAY);
    const rest = await line(false, 100, first.next);
    assert.deepEqual([...first.items, ...rest.items], all.items);

    // An action that ended and goes on again, and an escalation that is stopped, are told as such.
    const move = async (to: MoveAsked) =>
      w.done("ann", moveAction, {
        ...{ action, seen: (await w.done("ann", readAction, { action })).action.seen, move: to, reason: wrote("So.") },
      });
    await move({ to: "abandoned" } as MoveAsked);
    await move({ to: "active" } as MoveAsked);
    await w.done("ann", changePursuit, { escalation, seen, change: "stop", reason: wrote("We stop.") });
    const later = await line(false);
    const added = later.items.filter(({ when, ahead: coming }) => !coming && when !== null && when > (today ?? ""));
    assert.deepEqual(
      added.map(({ is }) => ("did" in is ? is.did : is)),
      ["ended", "reopened", "stop"],
    );
    // Once it is closed none of its own days is still to come, and what its actions wait for is.
    await close(w, on.plan);
    assert.deepEqual(said((await line(true)).items), [["2027-02-01", true, { clock, action }]]);
  },

  // canon:e49y3a — Managing the work as it goes: one timeline, a decision log, reviews, preparation items and "where it stands"
  "a branch that a judgment ruled out is no longer to come, until it is judged otherwise": async (state, env) => {
    const { w } = world(state, env);
    const on = await planOn(w, await opened(w, "Was the lease published?"));
    const phase = { options: [], checkpoint: null, answersHostile: false };
    const checkpoint = { afterDays: 1, condition: wrote("The lease is published.") };
    const { scenario } = (
      await w.done("ann", layOutScenario, {
        ...{ plan: on.plan, seen: await seenOf(w, on.plan), scenario: null, name: wrote("Wait, then choose") },
        phases: [
          { ...phase, key: "wait", name: wrote("Wait"), starts: { on: "start" }, checkpoint },
          { ...phase, key: "thank", name: wrote("Thank"), starts: { on: "judged", phase: "wait", met: true } },
          {
            ...phase,
            key: "press",
            name: wrote("Press"),
            starts: { on: "judged", phase: "wait", met: false },
            checkpoint,
          },
          { ...phase, key: "court", name: wrote("Court"), starts: { on: "after", phase: "press" } },
        ],
      })
    ).scenario;
    const coming = async () =>
      (await w.done("ann", planTimeline, { plan: on.plan, ahead: true, after: null, limit: 100 })).items
        .map(({ is }) => ("phase" in is ? `${is.phase} ${is.at}` : assert.fail("another day")))
        .sort();
    const judge = async (met: boolean, note: string | null) =>
      w.done("ann", judgeCheckpoint, {
        ...{ plan: on.plan, seen: await seenOf(w, on.plan), scenario, phase: "wait", met },
        note: note === null ? null : wrote(note),
      });
    assert.deepEqual(await coming(), [
      "court start",
      "press checkpoint",
      "press start",
      "thank start",
      "wait checkpoint",
    ]);
    w.clock.advance(2 * DAY);
    await judge(true, null);
    assert.deepEqual(await coming(), []);
    await judge(false, "It was the wrong lease.");
    assert.deepEqual(await coming(), ["court start", "press checkpoint"]);
  },

  // canon:1b41t1 — When a law that an action rests on ends, the action's dates are worked out anew and whoever answers for it is told
  "a phase that waits for what a duty owes no more, its law having ended, is not to come, nor what follows it": async (
    state,
    env,
  ) => {
    const { w } = world(state, env);
    const { office, question } = await oneOfEach(w);
    const on = await planOn(w, question);
    const phase = { options: [], checkpoint: null, answersHostile: false };
    const coming = async (until: string) => {
      const { document } = await bring(w, `Harbour Ordinance 9 binds from 2020 until ${until}.`);
      const cites = { document, extent: paragraph(0) };
      const bound = (date: string) => ({ stated: true, date: day(date), cites });
      const { id: norm } = await w.done("ann", declareNorm, {
        ...{ citation: "Harbour Ordinance 9", kind: "ordinance", issuer: { entity: office } },
        ...{ basis: { enactment: cites }, held: { state: "text", text: [cites] }, supersedes: null, inquiry: null },
        copy: { declared: "official", saysOfItself: [], currentThrough: null },
        period: { start: bound("2020-01-01"), end: bound(until) },
        ...{ reason: "It binds the office.", restrictedTo: null, detail: null },
      } as never);
      const { obligation } = await w.done("ann", declareObligation, {
        clause: "By the tenth.",
        fields: {
          ...{ obligee: null, actingFor: null, commitsTo: null, enforcer: null, matter: null, delegation: null },
          ...{ reviews: null, focus: null, exceptions: [], observers: [], reported: [], modality: "duty" },
          ...{ obligor: office, performance: { act: "answer us", moneyFacts: [], reaches: [] } },
          ...{ source: { kind: "norm", norm, path: null }, trigger: { kind: "date", date: day("2026-05-20") } },
          due: { basis: "window", date: day("2026-07-01") },
        },
      } as never);
      const window = { obligation, asOf: at(w.clock.now()).replace(/\.\d+Z$/u, "Z"), from: null, to: null };
      const [first] = (await w.done("ann", occurrencesOf, window)).occurrences;
      assert.ok(first);
      const starts = { on: "occurrence", obligation, occurrence: first.key, state: "undetermined" } as const;
      const { scenario } = (
        await w.done("ann", layOutScenario, {
          ...{ plan: on.plan, seen: await seenOf(w, on.plan), scenario: null, name: wrote(`Until ${until}`) },
          phases: [
            { ...phase, key: "wait", name: wrote("Wait"), starts },
            { ...phase, key: "then", name: wrote("Then"), starts: { on: "after", phase: "wait" } },
          ],
        })
      ).scenario;
      const line = await w.done("ann", planTimeline, { plan: on.plan, ahead: true, after: null, limit: 100 });
      return line.items.flatMap(({ is }) => ("phase" in is && is.scenario === scenario ? [is.phase] : [])).sort();
    };
    assert.deepEqual([await coming("2026-07-01"), await coming("2026-06-30")], [["then", "wait"], []]);
  },

  // canon:mfsxfm — Action plan
  // canon:3c0nw4 — An action's kinds, venues, templates, offices, deadlines, holidays and legal stages come from a jurisdiction profile
  "beside a legal option stand the profile's venues and organizations, and beside none nothing": async (state, env) => {
    const { w } = world(state, env, { jurisdiction: "oakland-alameda" });
    const one = await oneOfEach(w);
    const on = await planOn(w, one.question);
    assert.deepEqual(await w.done("bo", legalBeside, { plan: on.plan }), { legal: null });
    const held = await propose(w, "ann", proposal(on, [one.question]));
    await w.done("ann", adoptOption, { proposal: held, taken: { uptake: "as_proposed" }, reasons: NO_REASONS });
    const { legal } = await w.done("bo", legalBeside, { plan: on.plan });
    assert.ok(legal);
    const venue = (kind: string) => legal.venues.find((each) => each.kind === kind) ?? assert.fail(kind);
    const [ours, federal] = [venue("records_request"), venue("federal_records_request")];
    assert.ok("how" in ours && !("undetermined" in ours));
    assert.deepEqual([ours.how, ours.bodies], ["portal", ["city"]]);
    // A venue that a profile can't know has its reason, and no name.
    assert.ok("undetermined" in federal && !("name" in federal));
    assert.deepEqual([federal.bodies, federal.citation], [["federal"], "5 U.S.C. § 552(a)(3)(A)"]);
    assert.deepEqual(
      legal.organizations.map(({ evaluates, defends }) => [evaluates, defends]),
      [
        [["assessment_challenge", "taxpayer_action"], null],
        [["constitutional_claim"], true],
      ],
    );
  },

  // canon:yw3b6b — A hidden project answers as an id that names nothing
  "a document that a proposed date cites isn't limited away from those who see the plan": async (state, env) => {
    const { w } = world(state, env);
    const one = await oneOfEach(w);
    const on = await planOn(w, one.question, "The team's own", null);
    const { document } = await bring(w, "The office will publish it on 1 March 2027.");
    const basis = { basis: "commitment", date: day("2027-03-01"), cites: { document, extent: paragraph(0) } };
    const dated = proposal(on, [one.question], { dates: [{ says: "They publish it", basis }] as never });
    const held = await propose(w, "ann", dated);
    const limiting = { documents: [document], projects: [TIPS], reason: "It was given in confidence." };
    const refused = await w.ask("ann", limitToProjects, limiting);
    assert.ok(!refused.ok);
    assert.deepEqual([refused.code, refused.items], ["rests_elsewhere", [on.plan]]);
    // Taken up, its date is the option's, and `slice/plans` tells of it.
    await w.done("ann", adoptOption, {
      proposal: held,
      taken: { uptake: "as_proposed" },
      reasons: { nobodyYet: null, dates: [null] },
    });
    await w.done("ann", limitToProjects, limiting);
  },
});
