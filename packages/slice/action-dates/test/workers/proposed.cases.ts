// What is proposed for an action and what a member makes of it, and what is told before an action is started.
import assert from "node:assert/strict";
import { layOutReply } from "@civicsmith/slice-action";
import { declareProgression } from "@civicsmith/substrate-calendar";
import { casesObject } from "@civicsmith/workers-test/cases";
import { aiIn, DUES, TIPS, type Who } from "@civicsmith/world";
import { PART } from "@civicsmith/world/stated-cases";
import { entity } from "@civicsmith/world/substrate-entities";
import { oneOfEach } from "@civicsmith/world-actions/cases";
import {
  type ActionProposal,
  acceptForAction,
  actionHistory,
  askAboutAction,
  beforeStarting,
  clocks,
  expungeFromAction,
  openActionProposals,
  proposeForAction,
  recordReceived,
  setActionProposalAside,
  stateClock,
} from "../../contract.ts";
import {
  changed,
  clock,
  day,
  opened,
  replyTo,
  sent,
  shown,
  statementOn,
  states,
  takenBack,
  words,
  world,
} from "./world.ts";

const AI = aiIn(TIPS);
const OPEN = { request: null, after: null, limit: 50 };
const AS_PROPOSED = { uptake: "as_proposed" } as const;

export const Cases = casesObject({
  // canon:fz5105 — Nothing the assistant sends becomes record state until a member acts
  // canon:0xnnfv — Machine work is labeled as machine work wherever it is shown
  // canon:b386fv — One accepting act covers every kind of proposal, and the record keeps how it was taken up
  // canon:72p2gr — Work a package asks for goes to a member first; the assistant takes it only in a run a member started
  "each thing proposed is held apart, and is a member's once they take it up": async (state, env) => {
    const w = world(state, env);
    const { office, norm, question } = await oneOfEach(w);
    const rests = [{ on: { question }, as: "advances" }] as const;
    const action = await opened(w, office, { rests });
    const { request } = await w.done("ann", askAboutAction, { action, about: "laws" });
    assert.deepEqual(
      w.requests.map((one) => [one.id, one.ask, one.subject]),
      [[request, { action, about: "laws" }, action]],
    );

    const propose = async (proposal: ActionProposal, asked: string | null = null) =>
      String((await w.done(AI, proposeForAction, { request: asked as never, proposal })).proposal);
    const accept = async (proposal: string, taken: object, reason: string | null = null, seen?: string) =>
      (
        await w.done("ann", acceptForAction, {
          ...{ proposal: proposal as never, taken: taken as never, reason: reason === null ? null : words(reason) },
          seen: seen ?? (await shown(w, action)).seen,
        })
      ).action;
    const why = "The harbour is the city's.";
    const laws = [{ level: "city", citation: "P.E.B.L. § 21", norm }] as const;
    const before = await shown(w, action);
    const first = await propose({ action, propose: "laws", laws: laws as never, why }, request);
    const [open] = await w.done("ann", openActionProposals, { ...OPEN, request });
    assert.deepEqual([open?.id, open?.machine, open?.by], [first, true, "ai-1"]);
    assert.deepEqual(await shown(w, action), before);
    // What an outsider may not see is not among what is open, nor theirs to decide on.
    assert.deepEqual(await w.done("cy", openActionProposals, OPEN), []);
    const aside = { proposal: first as never, reason: null };
    assert.equal(await w.refused("cy", setActionProposalAside, aside), "proposal_unknown");

    const edited = { action, propose: "laws", laws: [{ ...laws[0], citation: "P.E.B.L. § 21, s. 2" }], why };
    const listed = await accept(first, { uptake: "edited", content: edited }, "It is the one on leases.");
    const [law] = listed.laws;
    assert.deepEqual(
      [law?.citation.words, law?.citation.drafted?.edited, law?.norm],
      [edited.laws[0]?.citation, true, norm],
    );
    // One on the list already stays by its key, as a date that goes by it needs.
    const { law: kept } = law ?? assert.fail();
    const both = [{ law: kept }, { level: "city", citation: "Lease Bylaw 9", norm: null }] as const;
    const more = await propose({ action, propose: "laws", laws: both as never, why });
    const longer = (await accept(more, AS_PROPOSED, "Both do.")).laws;
    assert.deepEqual([longer[0], longer[1]?.citation.words, longer.length], [law, "Lease Bylaw 9", 2]);

    const body = await entity(w, "body", "The Port Board", "ann");
    const agenda = { key: "agenda", name: "agenda", after: [], holds: "any", timing: null } as const;
    await w.done("ann", declareProgression, {
      ...{ key: "port-meeting", name: "A meeting of the port", follows: ["body"], basis: null, revises: null },
      stages: [{ ...agenda, required: "sometimes", nature: "temporal" }],
    });
    const seeks = [{ progression: "port-meeting", of: body, stage: "agenda" }];
    const sought = await propose({ action, propose: "seeks", seeks, why } as never);
    assert.deepEqual((await accept(sought, AS_PROPOSED)).seeks, seeks);

    const tier = await propose({ action, propose: "tier", tier: "file_with_caution", why });
    assert.equal((await accept(tier, AS_PROPOSED, "A fine may follow.")).tier.stated, "file_with_caution");

    // A date only adds, so it is taken up though the action moved since.
    const basis = { basis: "window", date: day("2027-01-20") } as const;
    const date = { action, propose: "clock", entry: null, says: "Ask again", basis, owedBy: "us", law: null } as const;
    const dated = await propose(date);
    await changed(w, action, { set: "confidential", confidential: true });
    const { next } = await accept(dated, AS_PROPOSED, null, before.seen);
    assert.deepEqual(
      [next?.says.words, next?.proposed, next?.says.drafted?.edited, next?.statedBy],
      ["Ask again", "machine", false, "ann"],
    );
    assert.deepEqual(await w.done("ann", openActionProposals, OPEN), []);
  },

  // canon:5cnh6y — A hidden project's run output keeps its bytes shared and its attribution withheld
  "what the assistant proposes in a run over a project is told to those who see that project alone": async (
    state,
    env,
  ) => {
    const w = world(state, env);
    const { office } = await oneOfEach(w);
    const action = await opened(w, office, { project: null });
    const why = "What we look into names a fine.";
    const sent = { request: null, proposal: { action, propose: "tier", tier: "file_with_caution", why } } as const;
    const proposal = (await w.done(AI, proposeForAction, sent)).proposal ?? assert.fail();
    const own = (await w.done("cy", proposeForAction, sent)).proposal ?? assert.fail();
    const told = async (who: Who, after: typeof proposal | null = null) =>
      (await w.done(who, openActionProposals, { ...OPEN, after })).map(({ id }) => id);
    assert.deepEqual([await told("bo"), await told("cy")], [[proposal, own], [own]]);
    // Named by whoever isn't told of it, it is as one never held.
    assert.deepEqual([await told("cy", proposal), await told("bo", proposal)], [[own], [own]]);
    const { seen } = await shown(w, action);
    const taken = { proposal, taken: AS_PROPOSED, seen, reason: words("A fine may follow.") };
    assert.equal(await w.refused("cy", acceptForAction, taken), "proposal_unknown");
    assert.equal(await w.refused("cy", setActionProposalAside, { proposal, reason: null }), "proposal_unknown");
    const gone = {
      what: [{ proposal }],
      ground: { ground: "unlawful_to_hold" },
      reason: "It may not be held.",
    } as const;
    assert.equal(await w.refused("cy", expungeFromAction, gone), "nothing_there");
    assert.equal((await w.done("bo", acceptForAction, taken)).action.tier.stated, "file_with_caution");

    // That one was removed is told to the same alone, and no place skipped in the next act's id tells of it.
    const next = (await w.done(AI, proposeForAction, sent)).proposal ?? assert.fail();
    await w.done("bo", expungeFromAction, { ...gone, what: [{ proposal: next }] });
    await w.done("bo", expungeFromAction, { ...gone, what: [{ proposal: own }] });
    const removed = async (who: Who) =>
      (await w.done(who, actionHistory, { action, after: null, limit: 50 })).items
        .filter(({ did }) => did === "expunged")
        .map(({ act }) => act.split(".")[1]);
    assert.deepEqual([await removed("bo"), await removed("cy")], [["00000001", "00000001"], ["00000001"]]);
  },

  // canon:b386fv — One accepting act covers every kind of proposal, and the record keeps how it was taken up
  // canon:yw3b6b — A hidden project answers as an id that names nothing
  "a proposal is held until it is taken up or set aside, each for good": async (state, env) => {
    const w = world(state, env);
    const { office } = await oneOfEach(w);
    const action = await opened(w, office);
    const { entry } = await sent(w, action, "2026-12-21");
    const basis = { basis: "window", date: day("2027-01-20") } as const;
    const date = { action, propose: "clock", entry, says: "Their answer", basis, owedBy: "them", law: null } as const;
    const propose = async () =>
      (await w.done("bo", proposeForAction, { request: null, proposal: date })).proposal as never;
    const { seen } = await shown(w, action);
    const take = (proposal: never) => ({ proposal, taken: AS_PROPOSED, seen, reason: null });
    const over = async (proposal: never) => {
      assert.equal(await w.refused("ann", acceptForAction, take(proposal)), "proposal_unknown");
      const aside = { proposal, reason: null };
      assert.equal(await w.refused("ann", setActionProposalAside, aside), "proposal_unknown");
    };
    const taken = await propose();
    await w.done("ann", acceptForAction, take(taken));
    await over(taken);
    const aside = await propose();
    const answer = await w.done("ann", setActionProposalAside, { proposal: aside, reason: "Too soon." });
    assert.deepEqual([answer.by, answer.reason], ["ann", "Too soon."]);
    // It stands apart, and is taken up by the same act, once: both acts are told from then on.
    // canon:b386fv — One accepting act covers every kind of proposal, and the record keeps how it was taken up
    assert.equal(await w.refused("bo", setActionProposalAside, { proposal: aside, reason: null }), "proposal_unknown");
    const apart = async (who: Who, about: string[] | null = null) =>
      (await w.done(who, openActionProposals, { ...OPEN, aside: true, about })).map((one) => [
        ...[one.id, one.aside?.by, one.aside?.reason, one.taken?.by],
      ]);
    assert.deepEqual(await w.done("ann", openActionProposals, OPEN), []);
    assert.deepEqual(await apart("ann"), [[aside, "ann", "Too soon.", undefined]]);
    assert.deepEqual([await apart("cy"), await apart("ann", [DUES])], [[], []]);
    await w.done("bo", acceptForAction, take(aside));
    assert.deepEqual(await apart("ann", [TIPS]), [[aside, "ann", "Too soon.", "bo"]]);
    await over(aside);
    // What it names is gone, and is back for nobody: it is unknown, as one that never was.
    const stale = await propose();
    await takenBack(w, entry);
    await over(stale);
    await over("proposal-00000000000000000000000000000000" as never);
    const by = { project: null, action, owedBy: null, stands: null, after: null, limit: 9 };
    assert.equal((await w.done("ann", clocks, by)).items.length, 2);
    // What can't be done is refused as it is sent, with what is wrong.
    const send = async (proposal: object) =>
      w.refused(AI, proposeForAction, { request: null, proposal: { action, why: "It is so.", ...proposal } as never });
    assert.equal(
      await send({ propose: "laws", laws: [{ level: "moon", citation: "One", norm: null }] }),
      "level_unknown",
    );
    const seeks = [{ progression: "none", of: office, stage: "one" }];
    assert.equal(await send({ propose: "seeks", seeks }), "progression_unknown");
    assert.equal(await send({ propose: "laws", laws: [{ law: "none" }] }), "law_missing");
    assert.equal(await send({ propose: "laws", laws: [], action: "none" }), "action_unknown");
  },

  // canon:37bgcp — A reply to a request for comment is laid out claim by claim by a member, and nothing rates it
  "a reply's layout is proposed claim by claim, and is the member's once taken up": async (state, env) => {
    const w = world(state, env);
    const { office, question } = await oneOfEach(w);
    const rests = [{ on: { question }, as: "advances" }] as const;
    const action = await opened(w, office, { kind: "request_for_comment", rests });
    await sent(w, action, "2026-12-21");
    const { entry } = (await w.done("ann", recordReceived, replyTo(action, "2026-12-22"))).entry;
    const claims = [{ claim: question, bearing: "disputed_without_evidence", note: "They say it was." }] as const;
    const proposal = { action, propose: "layout", entry, claims } as const;
    const unknown = { ...proposal, claims: [{ ...claims[0], claim: office }] };
    assert.equal(await w.refused(AI, proposeForAction, { request: null, proposal: unknown }), "claim_unknown");
    const held = await w.done(AI, proposeForAction, { request: null, proposal });
    const { seen } = await shown(w, action);
    const take = { proposal: held.proposal as never, taken: AS_PROPOSED, reason: null };
    // Another laid it out meanwhile, so what the member read has moved.
    await w.done("bo", layOutReply, { entry, seen, claims: [{ ...claims[0], bearing: "not_addressed", note: null }] });
    assert.equal(await w.refused("ann", acceptForAction, { ...take, seen }), "action_moved");
    await w.done("ann", acceptForAction, { ...take, seen: (await shown(w, action)).seen });
  },

  // canon:x7ct7b — A clock entry computed from a profile is a proposal kept apart, and a member states every entry
  "before an action is started it is told what that would do": async (state, env) => {
    const w = world(state, env);
    const one = await oneOfEach(w);
    const { office, determination } = one;
    const first = await opened(w, office);
    const asked = states(office, { claimsBreach: true });
    const countedFrom = { starts: "received", at: day("2026-12-21") };
    const told = await w.done("ann", beforeStarting, { states: asked, countedFrom });
    assert.deepEqual(
      told.refusedFor.map(({ code }) => code),
      ["breach_ungrounded"],
    );
    assert.deepEqual(told.openWithOffice, [first]);
    const [date] = told.dates;
    assert.ok(date !== undefined && "due" in date.due);
    const unsaid = await w.done("ann", beforeStarting, { states: asked, countedFrom: null });
    const [wanting] = unsaid.dates;
    assert.ok(wanting !== undefined && "undetermined" in wanting.due);
    // No day stands where nobody recorded what the time is counted from, and what is so can't be stated.
    assert.equal((wanting.states.basis as { anchor: unknown }).anchor, null);
    const blank = { action: first, entry: null, states: clock({ basis: wanting.states.basis }) };
    assert.equal(await w.refused("ann", stateClock, blank), "basis_malformed");
    const rests = [{ on: { determination }, as: "rests_on" }] as const;
    const carried = await w.done("ann", beforeStarting, { states: { ...asked, rests }, countedFrom });
    assert.deepEqual([carried.refusedFor, carried.rests.length], [[], 1]);
    assert.deepEqual(
      carried.discloses.map((one) => one.discloses),
      ["checked_not_published"],
    );
    // What Civicsmith states is told with what it gives, and rests on its determination though nobody named that.
    const of = await statementOn(w, one);
    const stating = await w.done("ann", beforeStarting, { states: states(office, { states: [of] }), countedFrom });
    assert.deepEqual([told.states, stating.refusedFor], [[], []]);
    assert.deepEqual(stating.states, [{ ...of, gave: "not_followed", part: PART, stands: "stands" }]);
    assert.deepEqual([stating.rests, stating.discloses], [carried.rests, carried.discloses]);
    // Of two that it can't carry each is told by what it is of, and why: an action of no project carries none.
    const wrong = { ...of, norm: "NORM-2026-none" };
    const none = states(office, { project: null, states: [wrong, of] });
    const { refusedFor } = await w.done("ann", beforeStarting, { states: none, countedFrom });
    assert.deepEqual(
      refusedFor.map(({ code, items, facts }) => [code, items, facts?.find((one) => one.name === "reason")?.code]),
      [
        ["statement_unknown", [determination, wrong.norm], undefined],
        ["no_statement", [determination, of.norm], "another_project"],
      ],
    );
    const from = { starts: "received", event: "EVT-2026-none" };
    assert.equal(await w.refused("ann", beforeStarting, { states: asked, countedFrom: from }), "event_unknown");
    // A day is the start of what the member says it is, and of no other rule's time.
    const claim = states(office, { kind: "commitment_claim" });
    const ruled = { starts: "entered", at: day("2026-12-21") };
    const { dates } = await w.done("ann", beforeStarting, { states: claim, countedFrom: ruled });
    assert.deepEqual(
      dates.flatMap(({ states: { basis } }) => ("anchor" in basis && basis.anchor !== null ? [basis] : [])),
      [{ basis: "rule", rule: "appeal_window", anchor: { at: ruled.at }, office }],
    );
    assert.equal(dates.length, 4);
  },
});
