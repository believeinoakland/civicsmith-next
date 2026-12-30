// What the assistant proposes: held apart, seen where its run's project is, taken up in one of three ways or set aside.
import assert from "node:assert/strict";
import type { JsonValue } from "@civicsmith/kernel-grammar";
import { newProposalId, type WorkRequestId } from "@civicsmith/kernel-work";
import { casesObject } from "@civicsmith/workers-test/cases";
import {
  acceptGuideProposal,
  type GuideBody,
  type GuideProposal,
  guidesInForce,
  listGuides,
  openGuideProposals,
  type ProfileGuideRef,
  procedureGuides,
  proposeGuide,
  setAsideGuideProposal,
  writeGuide,
} from "../../contract.ts";
import {
  act,
  ask,
  type CallerName,
  COMPLAINT,
  ELLERY,
  foreseesNothing,
  given,
  item,
  look,
  procedure,
  profile,
  propose,
  purged,
  reading,
  refusedWith,
  refuses,
  route,
  START,
  TIPS,
  type World,
  world,
  write,
} from "./support.ts";

const open = (w: World, who: CallerName, after: string | null = null, limit = 200) =>
  look(w, who, openGuideProposals, { request: null, after, limit });
const openIds = async (w: World, who: CallerName) => (await open(w, who)).items.map((one) => one.id);
/** Those set aside that a caller is told of: by whom, when and why, and who took each up since. */
const apart = async (w: World, who: CallerName, about: readonly string[] | null = null) =>
  (await look(w, who, openGuideProposals, { request: null, after: null, limit: 9, aside: true, about })).items.map(
    (one) => [one.id, one.aside?.by, one.aside?.at, one.aside?.reason, one.taken?.by],
  );
const send = (w: World, who: CallerName, body: GuideBody, basedOn: GuideProposal["basedOn"] = null) =>
  ask(w, who, proposeGuide, { request: null, proposal: { body, basedOn } });
const AS_PROPOSED = { uptake: "as_proposed" } as const;

/** What names the made-up profile's one procedure guide. */
async function profilesRef(w: World): Promise<ProfileGuideRef> {
  const asked = { action: COMPLAINT, own: false, after: null, limit: 1 };
  const { profiles } = await look(w, "ann", procedureGuides, asked);
  if (profiles.state !== "held") assert.fail(profiles.state);
  return given(profiles.guide).ref;
}

export const Cases = casesObject({
  // canon:3c03sk — Proposal
  // canon:ab57jr — Machine words are labeled as the machine's until a member keeps them
  "a proposal is held apart, labeled as machine work, and is no guide": async (state) => {
    const w = await world(state);
    const id = await propose(w, "annOtherRun", reading());
    assert.deepEqual(await open(w, "bo"), {
      items: [
        {
          id,
          request: null,
          proposal: { body: reading(), basedOn: null },
          by: "ai-1",
          machine: true,
          at: new Date(START).toISOString(),
        },
      ],
      next: null,
    });
    const every = { purpose: null, document: null, action: null, state: null, after: null, limit: 9 };
    assert.deepEqual((await look(w, "ann", listGuides, every)).items, []);
    const documents = [reading().document];
    for (const who of ["ann", "annOtherRun"] as const)
      assert.equal((await look(w, who, guidesInForce, { documents, own: true }))[0]?.inForce, null);
    const own = await propose(w, "cy", reading());
    const members = (await open(w, "bo")).items.find((one) => one.id === own);
    assert.deepEqual([members?.machine, members?.by], [false, "cy"]);
  },

  // canon:b386fv — One accepting act covers every kind of proposal, and the record keeps how it was taken up
  "a proposal is taken up as proposed, edited or in the member's own words, and the guide keeps which": async (
    state,
  ) => {
    const w = await world(state);
    const mine = { body: reading("policy", item("Scope")), basedOn: null };
    for (const [taken, body] of [
      [AS_PROPOSED, reading()],
      [{ uptake: "edited", content: mine }, mine.body],
      [{ uptake: "own_words", content: mine }, mine.body],
    ] as const) {
      const proposal = await propose(w, "annRun", reading());
      await foreseesNothing(w, "ann", acceptGuideProposal, { proposal, taken });
      const guide = await act(w, "ann", acceptGuideProposal, { proposal, taken });
      assert.deepEqual(guide.origin, { from: "member", author: "ann" });
      assert.deepEqual([guide.standing, guide.body], [{ state: "own" }, body]);
      assert.deepEqual(guide.began, { proposal, uptake: taken.uptake });
      assert.deepEqual(await openIds(w, "ann"), []);
      await refuses(w, "ann", acceptGuideProposal, { proposal, taken }, "proposal_unknown");
      await refuses(w, "ann", setAsideGuideProposal, { proposal, reason: null }, "proposal_unknown");
    }
  },

  // canon:eg4sh8 — Where accepting would make a member vouch for a legal or authored statement, the member writes it in their own words
  "a procedure guide is written in the member's own words, and no edit turns one kind of guide into the other": async (
    state,
  ) => {
    const w = await world(state);
    const legal = await propose(w, "annRun", procedure());
    const plain = await propose(w, "annRun", reading());
    const edited = (body: GuideBody) => ({ uptake: "edited", content: { body, basedOn: null } }) as const;
    const refused = (proposal: typeof legal, taken: Parameters<typeof edited>[0] | typeof AS_PROPOSED) =>
      refuses(
        w,
        "ann",
        acceptGuideProposal,
        { proposal, taken: "uptake" in taken ? taken : edited(taken) },
        "own_words_required",
      );
    await refused(legal, AS_PROPOSED);
    await refused(legal, procedure(COMPLAINT, route({ route: "Write to the clerk" })));
    await refused(legal, reading());
    await refused(plain, procedure());
    // The machine's words are not the member's, whatever they say of them, order them or leave out.
    const [ask1, ask2] = [route({ expect: "A hearing" }), route({ route: "Appeal", citation: "\u00a7 10" })] as const;
    const two = await propose(w, "annRun", procedure(COMPLAINT, ask1, ask2));
    for (const body of [
      procedure(COMPLAINT, ask1, ask2),
      procedure(COMPLAINT, ask2, ask1),
      procedure(COMPLAINT, ask2),
      procedure(COMPLAINT, { ...ask1, expect: null }),
      procedure(COMPLAINT, ask1, { ...ask2, after: ["denied"] }),
      procedure(COMPLAINT, ask1, { ...ask2, route: "Appeal " }),
      procedure(COMPLAINT, ask1, { ...ask2, route: "App\u200beal" }),
      procedure("records_request", ask1, ask2),
      reading("policy", { label: "Appeal", lookFor: ask1.route, where: null }),
    ]) {
      const copied = { uptake: "own_words", content: { body, basedOn: null } } as const;
      await refuses(w, "ann", acceptGuideProposal, { proposal: two, taken: copied }, "own_words_required");
    }
    const body = procedure(COMPLAINT, route({ route: "Write to the clerk" }));
    const taken = { uptake: "own_words", content: { body, basedOn: null } } as const;
    assert.deepEqual((await act(w, "ann", acceptGuideProposal, { proposal: legal, taken })).body, body);
    assert.deepEqual((await act(w, "ann", acceptGuideProposal, { proposal: plain, taken })).body, body);
  },

  // canon:b386fv — One accepting act covers every kind of proposal, and the record keeps how it was taken up
  "a proposal set aside is open no more, stands apart with who, when and why, and may be taken up, both acts kept":
    async (state) => {
      const w = await world(state);
      const proposal = await propose(w, "annOtherRun", reading());
      const other = await propose(w, "annOtherRun", reading());
      await refuses(w, "dee", setAsideGuideProposal, { proposal, reason: null }, "capability_missing");
      await foreseesNothing(w, "bo", setAsideGuideProposal, { proposal, reason: "Too thin." });
      const at = new Date(START).toISOString();
      assert.deepEqual(await act(w, "bo", setAsideGuideProposal, { proposal, reason: "Too thin." }), {
        proposal,
        by: "bo",
        at,
        reason: "Too thin.",
      });
      assert.deepEqual(await openIds(w, "ann"), [other]);
      await refuses(w, "ann", setAsideGuideProposal, { proposal, reason: null }, "proposal_unknown");
      const hidden = await propose(w, "annRun", reading());
      await act(w, "ann", setAsideGuideProposal, { proposal: hidden, reason: "Not ours." });
      const [first, second] = [
        [proposal, "bo", at, "Too thin.", undefined],
        [hidden, "ann", at, "Not ours.", undefined],
      ];
      assert.deepEqual([await apart(w, "ann"), await apart(w, "bo")], [[first, second], [first]]);
      assert.deepEqual([await apart(w, "ann", [TIPS]), await apart(w, "bo", [TIPS])], [[second], []]);
      await act(w, "ann", acceptGuideProposal, { proposal, taken: AS_PROPOSED });
      await refuses(w, "bo", acceptGuideProposal, { proposal, taken: AS_PROPOSED }, "proposal_unknown");
      assert.deepEqual(await apart(w, "bo"), [[proposal, "bo", at, "Too thin.", "ann"]]);
      assert.deepEqual(await openIds(w, "bo"), [other]);
      const none = await act(w, "ann", setAsideGuideProposal, { proposal: other, reason: null });
      assert.equal(none.reason, null);
      const unknown = newProposalId(w.work);
      await refuses(w, "ann", setAsideGuideProposal, { proposal: unknown, reason: null }, "proposal_unknown");
    },

  // canon:vkf4bz — A project scope, one per project, holds the project's own thinking
  "a proposal from a run over a project out of sight is not listed, counted or decided": async (state) => {
    const w = await world(state);
    const hidden = await propose(w, "annRun", reading());
    const seen = await propose(w, "annOtherRun", reading("policy"));
    assert.deepEqual(await openIds(w, "ann"), [hidden, seen]);
    assert.deepEqual(await open(w, "bo", null, 1), { ...(await open(w, "bo")), next: null });
    assert.deepEqual(await openIds(w, "bo"), [seen]);
    refusedWith(
      await ask(w, "bo", openGuideProposals, { request: null, after: hidden, limit: 1 }),
      "position_malformed",
    );
    await refuses(w, "bo", acceptGuideProposal, { proposal: hidden, taken: AS_PROPOSED }, "proposal_unknown");
    await refuses(w, "bo", setAsideGuideProposal, { proposal: hidden, reason: null }, "proposal_unknown");
    await act(w, "ann", acceptGuideProposal, { proposal: hidden, taken: AS_PROPOSED });
    const every = { purpose: null, document: null, action: null, state: null, after: null, limit: 9 };
    assert.equal((await look(w, "bo", listGuides, every)).items.length, 1, "once taken up, the whole team reads it");
  },

  "the assistant is answered only the proposals of its own run": async (state) => {
    const w = await world(state);
    const own = await propose(w, "annRun", reading());
    const other = await propose(w, "annOtherRun", reading());
    await propose(w, "ann", reading());
    assert.deepEqual(await openIds(w, "annRun"), [own]);
    assert.deepEqual(await openIds(w, "annOtherRun"), [other]);
    refusedWith(
      await ask(w, "annRun", openGuideProposals, { request: null, after: other, limit: 1 }),
      "position_malformed",
    );
  },

  "open proposals are answered oldest first, by the page and by the request they answer": async (state) => {
    const w = await world(state);
    const ids: string[] = [];
    for (let n = 0; n < 30; n += 1) ids.push(await propose(w, "annOtherRun", reading()));
    const first = await open(w, "bo", null, 28);
    const rest = await open(w, "bo", first.next, 28);
    assert.deepEqual(
      [...first.items, ...rest.items].map((one) => one.id),
      ids,
    );
    assert.equal(rest.next, null);
    const request = `work-${"0".repeat(32)}` as WorkRequestId;
    const sent = await ask(w, "annOtherRun", proposeGuide, { request, proposal: { body: reading(), basedOn: null } });
    assert.equal(sent.ok, true);
    const answering = await look(w, "bo", openGuideProposals, { request, after: null, limit: 9 });
    assert.deepEqual(
      answering.items.map((one) => one.request),
      [request],
    );
    refusedWith(
      await ask(w, "bo", openGuideProposals, { request: null, after: newProposalId(w.work), limit: 1 }),
      "position_malformed",
    );
  },

  "a proposal is refused for its text as a guide is": async (state) => {
    const w = await world(state);
    refusedWith(await send(w, "annRun", { ...reading(), items: [] }), "guide_malformed");
    refusedWith(await send(w, "annRun", reading("poetry")), "document_kind_unknown");
    refusedWith(await send(w, "annRun", procedure("grand_jury")), "action_kind_unknown");
    refusedWith(await send(w, "annRun", procedure(COMPLAINT, route({ citation: "" }))), "route_unsourced");
    w.now.rules = () => [{ item: null, field: null }];
    refusedWith(await send(w, "annRun", reading()), "guide_loosens_rules");
    assert.deepEqual(await openIds(w, "ann"), []);
  },

  // canon:cg7pwa — The assistant never approves a reading guide, and no guide can loosen its rules
  "a proposal is judged again as it is taken up": async (state) => {
    const w = await world(state);
    const proposal = await propose(w, "annOtherRun", reading());
    const taken = (body: unknown, basedOn: unknown = null) =>
      ({ uptake: "edited", content: { body, basedOn } as unknown as GuideProposal }) as const;
    const refused = (code: Parameters<typeof refuses>[4], given: ReturnType<typeof taken>) =>
      refuses(w, "ann", acceptGuideProposal, { proposal, taken: given }, code as "guide_malformed");
    await refused("arguments_malformed", taken({ ...reading(), verdict: "approved" }));
    await refused("arguments_malformed", taken(reading(), 7));
    await refused("guide_malformed", taken({ ...reading(), items: [] }));
    await refused("document_kind_unknown", taken(reading("poetry")));
    await refused("guide_unknown", taken(reading(), "GUD-2026-0099"));
    await refuses(w, "dee", acceptGuideProposal, { proposal, taken: AS_PROPOSED }, "capability_missing");
    w.now.rules = () => [{ item: null, field: null }];
    await refuses(w, "ann", acceptGuideProposal, { proposal, taken: AS_PROPOSED }, "guide_loosens_rules");
  },

  "the assistant proposes from no guide it is not told of, refused as one nobody holds": async (state) => {
    const w = await world(state);
    const bos = await write(w, "bo");
    refusedWith(await send(w, "annRun", reading(), bos.id), "guide_unknown");
    refusedWith(await send(w, "teamRun", reading(), bos.id), "guide_unknown");
    const proposal = await propose(w, "boRun", reading("policy"), bos.id);
    assert.equal((await act(w, "cy", acceptGuideProposal, { proposal, taken: AS_PROPOSED })).basedOn, bos.id);
    assert.equal((await write(w, "ann", reading(), bos.id)).basedOn, bos.id);
  },

  // canon:vh1bas — Each profile carries a sourced procedure guide for each kind of action, listing replies and routes unranked
  "a profile's guide is named with the digest of its text, and a proposal keeps the name when the text changes": async (
    state,
  ) => {
    const w = await world(state);
    const ref = await profilesRef(w);
    const proposal = await propose(w, "annRun", procedure(), ref);
    assert.deepEqual((await write(w, "bo", procedure(), ref)).basedOn, ref);
    const write_ = (basedOn: ProfileGuideRef) =>
      refuses(w, "ann", writeGuide, { body: procedure(), basedOn, draft: null }, "guide_unknown");
    await write_({ ...ref, action: "records_request" });
    await write_({ ...ref, profile: "oakland-alameda" as typeof ELLERY });
    w.now.profiles = [profile(ELLERY, (copy) => copy.procedure_guides[0].items.reverse())];
    await write_(ref);
    refusedWith(await send(w, "annRun", procedure(), ref), "guide_unknown");
    const body = procedure(COMPLAINT, route({ route: "Write to the clerk" }));
    const own = (basedOn: ProfileGuideRef) => ({ uptake: "own_words", content: { body, basedOn } }) as const;
    const changed = { ...ref, digest: "0".repeat(64) as typeof ref.digest };
    await refuses(w, "ann", acceptGuideProposal, { proposal, taken: own(changed) }, "guide_unknown");
    const guide = await act(w, "ann", acceptGuideProposal, { proposal, taken: own(ref) });
    assert.deepEqual(guide.basedOn as JsonValue, ref as JsonValue);
    assert.notDeepEqual(await profilesRef(w), ref);
  },

  "a purge of a project takes the proposals of its runs, and leaves the guides taken up from them": async (state) => {
    const w = await world(state);
    const taken = await propose(w, "annRun", reading());
    const guide = await act(w, "ann", acceptGuideProposal, { proposal: taken, taken: AS_PROPOSED });
    await propose(w, "annRun", reading());
    const other = await propose(w, "annOtherRun", reading());
    await purged(w, TIPS);
    assert.deepEqual(await openIds(w, "ann"), [other]);
    const documents = [reading().document];
    const [shown] = await look(w, "bo", guidesInForce, { documents, own: false });
    assert.equal(shown?.inForce, null);
    const [own] = await look(w, "ann", guidesInForce, { documents, own: true });
    assert.deepEqual(given(own?.inForce ?? null).guide, guide);
  },
});
