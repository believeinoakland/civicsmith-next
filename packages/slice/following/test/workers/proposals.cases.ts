// What is proposed for following: who holds it, who sees it, and how a member decides it.
import assert from "node:assert/strict";
import { readBundle } from "@civicsmith/kernel-record";
import { newProposalId, type WorkProposalId, type WorkRequestId } from "@civicsmith/kernel-work";
import { casesObject } from "@civicsmith/workers-test/cases";
import {
  acceptFollow,
  askForFollow,
  declineFollow,
  FOLLOW_BUNDLE,
  FOLLOW_TEAM_TEXT,
  FOLLOWING_PACKAGE,
  type FollowProposal,
  followHistory,
  follows,
  openFollowProposals,
  proposeFollow,
} from "../../contract.ts";
import { DUES, entity, MINE, OPEN_DAILY, TIPS, type Who, type World, world } from "./world.ts";

const FILER = "https://filings.example.gov/filer/A-1234";
const proposal = (project: string | null = null, more: Partial<FollowProposal> = {}): FollowProposal => ({
  subject: { of: "register_query", address: FILER, identifier: "A-1234", is: "filer", entity: null },
  settings: OPEN_DAILY,
  project,
  until: null,
  why: "Its filings bear on the question.",
  ...more,
});
const held = async (w: World, who: Who, one: FollowProposal, request: WorkRequestId | null = null) =>
  (await w.done(who, proposeFollow, { request, proposal: one })).proposal ?? assert.fail("nothing was held");
const open = async (w: World, who: Who, more: Partial<{ request: string; after: string; limit: number }> = {}) =>
  w.done(who, openFollowProposals, { request: null, after: null, limit: 50, ...more });
const idsOf = async (...asked: Parameters<typeof open>) => (await open(...asked)).items.map(({ id }) => id);
const asProposed = (proposal: WorkProposalId) => ({ proposal, taken: { uptake: "as_proposed" } }) as const;

export const Cases = casesObject({
  // canon:5cnh6y — A hidden project's run output keeps its bytes shared and its attribution withheld
  "what the assistant proposes in a run over a project is for that project, though it says otherwise": async (
    state,
    env,
  ) => {
    const w = world(state, env);
    const id = await held(w, { ai: "bo", over: TIPS }, proposal(null));
    assert.deepEqual(
      (await open(w, "bo")).items.map((one) => [one.id, one.proposal]),
      [[id, proposal(TIPS)]],
    );
    assert.deepEqual((await open(w, "cy")).items, []);
  },

  // canon:crkvxx — A session never plants a standing request: the assistant proposes one and a member writes it
  // canon:fz5105 — Nothing the assistant sends becomes record state until a member acts
  // canon:0xnnfv — Machine work is labeled as machine work wherever it is shown
  "what the assistant proposes is no follow until a member takes it up, and stays marked as a machine's": async (
    state,
    env,
  ) => {
    const w = world(state, env);
    const id = await held(w, { ai: "bo", over: TIPS }, proposal(TIPS));
    const all = { which: "all", of: null, project: null, about: null, after: null, limit: 9 } as const;
    assert.deepEqual((await w.done("ann", follows, all)).items, []);
    const [one] = (await open(w, "bo")).items;
    assert.deepEqual([one?.id, one?.machine, one?.proposal], [id, true, proposal(TIPS)]);
    const { follow, stood } = await w.done("bo", acceptFollow, asProposed(id));
    assert.equal(stood, false);
    const taken = { proposal: id, uptake: "as_proposed", machine: true };
    const [made] = (await w.done("bo", follows, all)).items;
    assert.deepEqual([made?.follow, made?.from, made?.behind.member], [follow, taken, "bo"]);
    const [entry] = (await w.done("bo", followHistory, { followed: follow, after: null, limit: 9 })).items;
    assert.deepEqual([entry?.did, entry?.by, entry?.did === "made" ? entry.from : null], ["made", "bo", taken]);
    const view = readBundle(w.holds(FOLLOWING_PACKAGE).record([FOLLOW_BUNDLE]), await w.as("bo"), follow);
    assert.equal(view.ok ? FOLLOW_TEAM_TEXT.read(view.value)?.parts[0]?.machineWritten : null, true);
  },

  // canon:b386fv — One accepting act covers every kind of proposal, and the record keeps how it was taken up
  "a proposal is taken up once, one set aside too, which stands apart with both acts, and what was followed already keeps how it was taken up":
    async (state, env) => {
      const w = world(state, env);
      const edited = proposal(null, { settings: { ...OPEN_DAILY, every: "monthly" } });
      const [first, second, third] = [
        await held(w, "bo", proposal()),
        await held(w, "bo", proposal()),
        await held(w, "cy", proposal()),
      ];
      const made = await w.done("ann", acceptFollow, { proposal: first, taken: { uptake: "edited", content: edited } });
      assert.equal(await w.refused("ann", acceptFollow, asProposed(first)), "proposal_unknown");
      assert.equal(await w.refused("ann", declineFollow, { proposal: first, reason: null }), "proposal_unknown");
      const again = await w.done("bo", acceptFollow, asProposed(second));
      assert.deepEqual(again, { follow: made.follow, stood: true });
      const { items } = await w.done("ann", followHistory, { followed: made.follow, after: null, limit: 9 });
      assert.deepEqual(
        items.map((one) => [one.did, one.by, "from" in one ? (one.from as { uptake: string }).uptake : null]),
        [
          ["taken_up", "bo", "as_proposed"],
          ["made", "ann", "edited"],
        ],
      );
      const aside = await w.done("ann", declineFollow, { proposal: third, reason: " We follow it already. " });
      assert.deepEqual([aside.proposal, aside.by, aside.reason], [third, "ann", "We follow it already."]);
      assert.equal(await w.refused("bo", declineFollow, { proposal: third, reason: null }), "proposal_unknown");
      const hidden = await held(w, "ann", proposal(MINE));
      await w.done("ann", declineFollow, { proposal: hidden, reason: null });
      const apart = async (who: Who, about: readonly string[] | null = null) =>
        (
          await w.done(who, openFollowProposals, { request: null, after: null, limit: 9, aside: true, about })
        ).items.map((one) => [one.id, one.aside?.by, one.aside?.reason, one.taken?.by]);
      const [ofMine, ofThird] = [
        [hidden, "ann", null, undefined],
        [third, "ann", "We follow it already."],
      ];
      assert.deepEqual([await idsOf(w, "ann"), await apart("ann")], [[], [ofMine, [...ofThird, undefined]]]);
      assert.deepEqual([await apart("bo"), await apart("bo", [MINE])], [[[...ofThird, undefined]], []]);
      assert.deepEqual(await apart("ann", [MINE]), [ofMine]);
      await w.done("bo", acceptFollow, asProposed(third));
      assert.equal(await w.refused("ann", acceptFollow, asProposed(third)), "proposal_unknown");
      assert.deepEqual([await idsOf(w, "bo"), await apart("bo")], [[], [[...ofThird, "bo"]]]);
    },

  "what is proposed and what is taken up are judged as the follow would be, and for the project proposed alone": async (
    state,
    env,
  ) => {
    const w = world(state, env);
    await entity(w, "person", "Jane Doe");
    const byName = { of: "register", address: "https://records.example.gov/?q=jane+doe", about: null } as const;
    const propose = (one: FollowProposal, who: Who = "bo") =>
      w.refused(who, proposeFollow, { request: null, proposal: one });
    assert.equal(await propose(proposal(null, { subject: byName })), "asks_by_name");
    assert.equal(await propose(proposal(null, { until: "2026-01-01" })), "day_refused");
    assert.equal(await propose(proposal(null, { why: " " })), "reason_malformed");
    assert.equal(await propose(proposal(MINE)), "project_unknown");
    assert.equal(await propose({ ...proposal(), more: 1 } as never), "arguments_malformed");
    const id = await held(w, "bo", proposal(TIPS));
    const take = (who: Who, content: FollowProposal) =>
      w.refused(who, acceptFollow, { proposal: id, taken: { uptake: "own_words", content } });
    assert.equal(await take("ann", proposal(DUES)), "other_project");
    assert.equal(await take("ann", proposal()), "other_project");
    assert.equal(await take("bo", proposal(MINE)), "other_project");
    assert.equal(await take("bo", proposal(TIPS, { subject: byName })), "asks_by_name");
    assert.equal(await take("bo", { ...proposal(TIPS), more: 1 } as never), "arguments_malformed");
    assert.equal(await take("cy", proposal(TIPS)), "proposal_unknown");
    w.here.members.get("bo")!.contributes = false;
    assert.equal(await take("bo", proposal(TIPS)), "capability_missing");
    assert.deepEqual(await idsOf(w, "ann"), [id]);
  },

  // canon:yw3b6b — A hidden project answers as an id that names nothing
  // canon:m3nb22 — A count is a disclosure
  "a hidden project's proposal changes no answer to somebody outside it, nor does its id as a position": async (
    state,
    env,
  ) => {
    const w = world(state, env);
    const older = await held(w, "bo", proposal());
    const told = async () => JSON.stringify([await open(w, "bo"), await open(w, "bo", { limit: 1 })]);
    const before = await told();
    const hidden = await held(w, "ann", proposal(MINE));
    assert.equal(await told(), before);
    assert.deepEqual(await idsOf(w, "ann"), [hidden, older]);
    const page = { request: null, limit: 9 };
    const nobodys = newProposalId(w.holds(FOLLOWING_PACKAGE).work([]));
    const nothing = await w.ask("bo", openFollowProposals, { ...page, after: nobodys });
    assert.equal(nothing.ok ? "accepted" : nothing.code, "position_malformed");
    assert.deepEqual(await w.ask("bo", openFollowProposals, { ...page, after: hidden }), nothing);
    for (const [op, args] of [
      [acceptFollow, asProposed(hidden)],
      [declineFollow, { proposal: hidden, reason: null }],
    ] as const)
      assert.equal(await w.refused("bo", op as typeof acceptFollow, args as never), "proposal_unknown");
  },

  "open proposals are read a page at a time, by what they answer, and go on after one decided meanwhile": async (
    state,
    env,
  ) => {
    const w = world(state, env);
    const { request } = await w.done("bo", askForFollow, { want: "New filings of the mayor", project: TIPS });
    const [first, second, third] = [
      await held(w, "bo", proposal(TIPS), request),
      await held(w, "bo", proposal(TIPS)),
      await held(w, "bo", proposal(TIPS), request),
    ];
    const page = await open(w, "bo", { limit: 1 });
    assert.deepEqual([page.items.map(({ id }) => id), page.next], [[third], third]);
    await w.done("bo", declineFollow, { proposal: third, reason: null });
    assert.deepEqual(await idsOf(w, "bo", { after: third }), [second, first]);
    assert.deepEqual(await idsOf(w, "bo", { request }), [first]);
  },

  // canon:72p2gr — Work a package asks for goes to a member first; the assistant takes it only in a run a member started
  "asking for a follow asks the members' work for it, for a project the member has joined": async (state, env) => {
    const w = world(state, env);
    const want = "New filings of the mayor";
    const { request } = await w.done("bo", askForFollow, { want, project: TIPS });
    assert.deepEqual(
      w.requests.map(({ id, ask }) => [id, ask]),
      [[request, { want, project: TIPS }]],
    );
    assert.equal(await w.refused("bo", askForFollow, { want, project: DUES }), "project_unknown");
    const long = await w.ask("bo", askForFollow, { want: "a".repeat(2001), project: null });
    assert.deepEqual(long.ok ? null : [long.code, long.facts?.map(({ value }) => value)], [
      "reason_malformed",
      [2001, 2000],
    ]);
    assert.equal(await w.refused({ ai: "bo", over: TIPS }, askForFollow, { want, project: TIPS }), "assistant_fenced");
  },
});
