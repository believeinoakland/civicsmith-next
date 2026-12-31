// An AI's own words in the options it proposes: told to whoever may see all that its run had read, and gone for good once
// something of that is. Bo sees the plan and not all that the run had read; Ann does.
import assert from "node:assert/strict";
import {
  expungeFromPlan,
  type OptionProposal,
  openPlan,
  PLANS_PACKAGE,
  proposedWordsExpungedUnderHold,
  readActionPlan,
} from "@civicsmith/slice-plans";
import { casesObject } from "@civicsmith/workers-test/cases";
import { aiIn, at, MINE, TIPS, type Who, type World } from "@civicsmith/world";
import { bring, limit } from "@civicsmith/world/intake-capture";
import { paragraph } from "@civicsmith/world/slice-content";
import { opened } from "@civicsmith/world/slice-inquiry";
import { oneOfEach } from "@civicsmith/world-actions/cases";
import {
  adoptOption,
  expungeOptionProposal,
  optionProposals,
  optionWordsExpungedUnderHold,
  PLAN_REPLIES_PACKAGE,
  proposalsExpungedUnderHold,
  proposeOption,
  setOptionProposalAside,
} from "../../contract.ts";
import { forgets, runsOf } from "./runs.ts";
import { plansOf, world } from "./world.ts";

const AI = aiIn(TIPS);
const run = (name: string): Who => ({ ai: "ann", over: { kind: "project", item: TIPS }, run: name });
const wrote = (words: string) => ({ words, drafted: null });
const REASONS = { nobodyYet: null, dates: [] } as const;
const UNLAWFUL = { ground: { ground: "unlawful_to_hold" }, reason: "It may not be held." } as const;
const CONFIDENTIAL = { ground: { ground: "confidential" }, reason: "It was told in confidence." } as const;

/** A plan about a question, and what makes an option for it, reasoned from that question. */
async function planOn(w: World, question: string, title: string) {
  const matters = [{ about: { question, infraction: true }, arose: null }];
  const { plan } = await w.done("ann", openPlan, { project: TIPS, title: wrote(title), matters });
  const [matter] = plan.about;
  assert.ok(matter);
  const says = (
    summary: string,
    why = "Nothing was published in May.",
    over: Partial<OptionProposal["states"]> = {},
  ): OptionProposal => ({
    plan: plan.plan,
    states: {
      ...{ summary, detail: null, category: "legal", serves: [matter.matter], to: null, dates: [] },
      ...{ tier: "file_freely", lobbies: null, takesUp: null, ...over },
    },
    ...{ why, from: [question] },
  });
  return { plan: plan.plan, says };
}
const sent = async (w: World, who: Who, proposal: OptionProposal) =>
  (await w.done(who, proposeOption, { request: null, proposal })).proposal ?? assert.fail("it is held");
type Sent = Awaited<ReturnType<typeof sent>>;
/** What is told of each proposal: its id, what it says, why, and why it had been set aside. */
const told = async (w: World, who: Who, plan: string, of: string | null = null) => {
  const { proposals, runs, withheld } = await w.done(who, optionProposals, { plan, run: of });
  const each = proposals.map(({ proposal, states, aside }) => [
    ...[proposal, states?.states.summary ?? null, states?.why ?? null],
    ...(aside === undefined ? [] : [aside.reason]),
  ]);
  return { each, runs: runs.map(({ run: name }) => name), withheld };
};
const aside = (w: World, proposal: Sent, reason: string) => w.done("ann", setOptionProposalAside, { proposal, reason });
/** Ann takes one up, edited where she gives what she makes of it. */
const takes = async (w: World, proposal: Sent, content: OptionProposal | null = null) => {
  const taken = content === null ? ({ uptake: "as_proposed" } as const) : ({ uptake: "edited", content } as const);
  const dates = content === null ? [] : content.states.dates.map(() => null);
  return (await w.done("ann", adoptOption, { proposal, taken, reasons: { ...REASONS, dates } })).option;
};

export const Cases = casesObject({
  // canon:gkb9v6 — A check's or detector's result is answered only to a viewer who may see every input it cites
  // canon:m3nb22 — A count is a disclosure
  "an AI's option is told to whoever may see all that its run had read, and to nobody else that there is one": async (
    state,
    env,
  ) => {
    const { w } = world(state, env);
    const { question } = await oneOfEach(w);
    const { plan, says } = await planOn(w, question, "Have the leases published");
    const early = await sent(w, run("RUN-1"), says("Ask who signed"));
    const own = await sent(w, "ann", says("Ask the clerk"));
    w.clock.advance(1000);
    const from = at(w.clock.now());
    const late = await sent(w, run("RUN-2"), says("Ask the council", ""));
    const refusal = (who: Who, proposal: unknown) =>
      w.refused(who, proposeOption, { request: null, proposal: proposal as never });
    assert.equal(await refusal("ann", says("Ask the council", "")), "text_malformed");
    // The mark of a draft is held to its form, or an AI could say anything there.
    const drafted = { is: "audience", described: { words: "The neighbours", drafted: { note: "They all know." } } };
    assert.equal(await refusal(AI, says("Tell them", "They ask.", { to: drafted } as never)), "arguments_malformed");
    const all = {
      each: [
        [own, "Ask the clerk", "Nothing was published in May."],
        [late, "Ask the council", ""],
      ],
      ...{ runs: ["RUN-2", "RUN-1"], withheld: false },
    };
    assert.deepEqual(await told(w, "bo", plan), all);

    // Bo may see what the first run had read, and not what the second had.
    runsOf(w).seesAll = (caller, made) => caller !== "bo" || made.at < from;
    assert.deepEqual(await told(w, "ann", plan), all);
    const forBo = {
      each: [
        [early, "Ask who signed", "Nothing was published in May."],
        [own, "Ask the clerk", "Nothing was published in May."],
      ],
      ...{ runs: ["RUN-1"], withheld: false },
    };
    assert.deepEqual(await told(w, "bo", plan), forBo);
    assert.deepEqual(await told(w, "bo", plan, "RUN-2"), { ...forBo, each: [] });
    // To him it is as one never held, open, set aside and with its words gone.
    const refused = async () => [
      await w.refused("bo", adoptOption, { proposal: late, taken: { uptake: "as_proposed" }, reasons: REASONS }),
      await w.refused("bo", setOptionProposalAside, { proposal: late, reason: null }),
      await w.refused("bo", expungeOptionProposal, { proposals: [late], ...UNLAWFUL }),
    ];
    const never = ["proposal_unknown", "proposal_unknown", "nothing_there"];
    assert.deepEqual(await refused(), never);
    await aside(w, late, "The council knows.");
    assert.deepEqual([await refused(), await told(w, "bo", plan)], [never, forBo]);
    await w.done("ann", expungeOptionProposal, { proposals: [late], ...UNLAWFUL });
    assert.deepEqual([await refused(), await told(w, "bo", plan)], [never, forBo]);
    assert.deepEqual((await told(w, "ann", plan)).each[1], [late, null, null, null]);
  },

  // canon:b386fv — One accepting act covers every kind of proposal, and the record keeps how it was taken up
  // canon:5qbxm3 — A litigation hold stops an expunging for confidentiality; one for the other three grounds proceeds, with the hold recorded on it
  "what a member took up as it was is theirs, but never why another had set it aside; what they changed stays the AI's":
    async (state, env) => {
      const { w } = world(state, env);
      const one = await oneOfEach(w);
      const { plan, says } = await planOn(w, one.question, "Have the leases published");
      const { document } = await bring(w, "The office will publish it on 1 March 2027.");
      await limit(w, document, [MINE]);
      const why = "The minutes name him.";
      const [whole, reworded, kept, dated, moved] = [
        await sent(w, AI, says("Ask who signed", why)),
        await sent(w, AI, says("Ask the clerk", why)),
        await sent(w, AI, says("Ask the council", why)),
        await sent(w, AI, says("Ask the mayor", why)),
        await sent(w, AI, says("Ask the press", why)),
      ];
      for (const proposal of [whole, reworded, kept]) await aside(w, proposal, "Not before May.");
      const first = await takes(w, whole);
      await takes(w, reworded, says("Ask the harbour master", why));
      const edited = await takes(w, kept, says("Ask the council", "We asked before."));
      // What these two leave as it was goes beside something that Bo may not see, or that nothing here keeps.
      const promised = {
        says: "They publish it",
        basis: {
          ...{ basis: "commitment", date: { value: "2027-03-01", precision: "day", zone: "America/Halifax" } },
          cites: { document, extent: paragraph(0) },
        },
      } as unknown as OptionProposal["states"]["dates"][number];
      await takes(w, dated, says("Ask the mayor", why, { dates: [promised] }));
      await takes(w, moved, { ...says("Ask the press", why), from: [one.question, one.determination] });
      assert.deepEqual((await told(w, "ann", plan)).each, [
        [whole, "Ask who signed", why, "Not before May."],
        [reworded, "Ask the clerk", why, "Not before May."],
        [kept, "Ask the council", why, "Not before May."],
        [dated, "Ask the mayor", why],
        [moved, "Ask the press", why],
      ]);
      runsOf(w).seesAll = (caller) => caller !== "bo";
      const forBo = {
        each: [
          [whole, "Ask who signed", why, null],
          [kept, "Ask the council", "", null],
        ],
        ...{ runs: ["RUN-1"], withheld: false },
      };
      assert.deepEqual(await told(w, "bo", plan), forBo);
      // Only the reason could still be removed by these, and he isn't told it.
      for (const proposal of [whole, kept])
        assert.equal(
          await w.refused("bo", expungeOptionProposal, { proposals: [proposal], ...UNLAWFUL }),
          "nothing_there",
        );

      // What is only confidential waits, of an AI's, for any hold in the team; a member's own for one on its plan.
      const other = await planOn(w, await opened(w, "Who signed it?"), "Another");
      const elsewhere = await sent(w, "ann", other.says("Phone the clerk"));
      const own = await sent(w, "ann", says("Write to the clerk"));
      w.here.hold = other.plan;
      const removing = (proposals: readonly Sent[]) =>
        w.refused("ann", expungeOptionProposal, { proposals, ...CONFIDENTIAL });
      assert.deepEqual([await removing([kept]), await removing([own])], ["hold_in_place", "accepted"]);
      const cutting = (act: string) => w.refused("ann", expungeFromPlan, { what: [{ act }], ...CONFIDENTIAL });
      const councils = () => w.keeps(PLANS_PACKAGE, "Ask the council").length > 0;
      // Beside what a member wrote, the AI's text alone stays, told to nobody; asked again, nothing is said. The plans' own
      // consumer removes it once no hold stands.
      assert.deepEqual(
        [await cutting(edited.summary.act), await cutting(edited.summary.act), await cutting(first.summary.act)],
        ["accepted", "accepted", "accepted"],
      );
      const { options } = (await w.done("ann", readActionPlan, { plan })).plan;
      const cut = options.find(({ option }) => option === edited.option)?.summary;
      const keptNow = (await told(w, "ann", plan)).each.find(([proposal]) => proposal === kept);
      assert.deepEqual([cut?.gone, keptNow, councils()], ["expunged", [kept, null, null, null], true]);
      w.here.hold = false;
      // The reason of one taken up goes though its turn is followed by another plan's.
      await w.done("ann", expungeOptionProposal, { proposals: [kept, elsewhere], ...UNLAWFUL });
      assert.deepEqual(
        (await told(w, "ann", plan)).each.filter(([proposal]) => proposal === kept || proposal === whole),
        [
          [whole, null, null, null],
          [kept, null, null, null],
        ],
      );
      // That it was taken as proposed is told to him, its words gone or not.
      assert.deepEqual((await told(w, "bo", plan)).each, [
        [whole, null, null, null],
        [own, null, null],
      ]);
    },

  // canon:5qbxm3 — A litigation hold stops an expunging for confidentiality; one for the other three grounds proceeds, with the hold recorded on it
  "an AI's proposal removed by name as unlawful goes under a hold anywhere in the team, which is told of; a member's by its plan's":
    async (state, env) => {
      const { w, replies } = world(state, env);
      const { question } = await oneOfEach(w);
      const { plan, says } = await planOn(w, question, "Have the leases published");
      const other = await planOn(w, await opened(w, "Who signed it?"), "Another");
      const first = [await sent(w, AI, says("Ask zanzibar")), await sent(w, "ann", says("Ask the quagga"))];
      const second = [await sent(w, AI, says("Phone zanzibar")), await sent(w, "ann", says("Phone the quagga"))];
      const stand = async () => (await told(w, "ann", plan)).each.map(([, summary]) => summary);
      const lines = () => [
        proposalsExpungedUnderHold(replies, null, 10).removed.map(({ over, by, hold }) => [over, by, hold]),
        optionWordsExpungedUnderHold(replies, null, 10).expunged.map(({ over, by, hold }) => [over, by, hold]),
      ];
      w.here.hold = other.plan;
      assert.equal(
        await w.refused("ann", expungeOptionProposal, { proposals: [...first].reverse(), ...CONFIDENTIAL }),
        "hold_in_place",
      );
      assert.deepEqual(await stand(), ["Ask zanzibar", "Ask the quagga", "Phone zanzibar", "Phone the quagga"]);
      await w.done("ann", expungeOptionProposal, { proposals: first, ...UNLAWFUL });
      const anywhere = [null, "ann", "in_place"];
      assert.deepEqual(await stand(), [null, null, "Phone zanzibar", "Phone the quagga"]);
      assert.deepEqual(lines(), [[], [anywhere]]);
      w.here.hold = plan;
      await w.done("ann", expungeOptionProposal, { proposals: second, ...UNLAWFUL });
      assert.deepEqual(await stand(), [null, null, null, null]);
      assert.deepEqual(lines(), [[[plan, "ann", "in_place"]], [anywhere, anywhere]]);
    },

  // canon:2fvj3r — Expunging
  // canon:5qbxm3 — A litigation hold stops an expunging for confidentiality; one for the other three grounds proceeds, with the hold recorded on it
  "what a run wrote from an instant on goes for good once something it had read is expunged, and what a member took stays":
    async (state, env) => {
      const { w, replies } = world(state, env);
      const { question } = await oneOfEach(w);
      const { plan, says } = await planOn(w, question, "Have the leases published");
      const before = await sent(w, AI, says("Ask about the aardvark"));
      w.clock.advance(1000);
      const from = at(w.clock.now());
      const open = await sent(w, AI, says("Ask about zanzibar"));
      const put = await sent(w, AI, says("Phone zanzibar"));
      await aside(w, put, "It says zanzibar.");
      const whole = await sent(w, AI, says("Write to the quagga"));
      await takes(w, whole);
      const kept = await sent(w, AI, says("Write to the clerk", "The letter says zanzibar."));
      await takes(w, kept, says("Write to the clerk", "We know the clerk."));
      const reworded = await sent(w, AI, says("Write to zanzibar"));
      const { option } = await takes(w, reworded, says("Write to the mayor"));
      const own = await sent(w, "ann", says("Thank the okapi"));

      const { plans } = plansOf(w);
      const holding = [PLAN_REPLIES_PACKAGE, PLANS_PACKAGE] as const;
      const zanzibar = () => holding.map((of) => w.keeps(of, "zanzibar").length > 0);
      w.here.hold = true;
      assert.equal(await forgets(w, from, "confidential"), "hold_in_place");
      assert.deepEqual(zanzibar(), [true, true]);
      assert.equal(await forgets(w, from, "unlawful_to_hold"), true);
      assert.deepEqual(zanzibar(), [false, false]);
      const nothing = "Nothing was published in May.";
      assert.deepEqual((await told(w, "ann", plan)).each, [
        [before, "Ask about the aardvark", nothing],
        [open, null, null],
        [put, null, null, null],
        [whole, "Write to the quagga", nothing],
        [kept, "Write to the clerk", ""],
        [reworded, null, null],
        [own, "Thank the okapi", nothing],
      ]);
      const { options } = (await w.done("ann", readActionPlan, { plan })).plan;
      assert.equal(options.find((each) => each.option === option)?.summary.words, "Write to the mayor");

      // Each package tells of its own two, once; asked again, neither finds anything.
      assert.equal(await forgets(w, from, "unlawful_to_hold"), false);
      const lines = [
        optionWordsExpungedUnderHold(replies, null, 10).expunged,
        proposedWordsExpungedUnderHold(plans, null, 10).expunged,
      ].map((each) => each.map(({ over, ground, by, hold }) => [over, ground, by, hold]));
      const line = [null, "unlawful_to_hold", "ann", "in_place"];
      assert.deepEqual(lines, [
        [line, line],
        [line, line],
      ]);
    },
});
