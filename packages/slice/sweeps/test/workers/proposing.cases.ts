// What is proposed: by the assistant or a member, taken up as a member's own act or set aside; and what a search is told.
import assert from "node:assert/strict";
import { readBundle } from "@civicsmith/kernel-record";
import type { Acceptance } from "@civicsmith/kernel-work";
import { changeRequest, looksFor, namedRequests, watches } from "@civicsmith/slice-operations";
import { actHistory, OPERATIONS_TEAM_TEXTS, stopAct } from "@civicsmith/slice-standing-acts";
import { casesObject } from "@civicsmith/workers-test/cases";
import {
  acceptStanding,
  askForStanding,
  declineStanding,
  openStandingProposals,
  proposeStanding,
  type StandingProposal,
  sweeps,
} from "../../contract.ts";
import {
  type CallerName,
  DUES,
  from,
  HUSH,
  id,
  page,
  request,
  SITE,
  sweep,
  TIPS,
  type World,
  world,
} from "./support.ts";

const MINUTES = `${SITE}/minutes.txt`;
const TEXT = "The council met on 4 May.\n";
const why = "The budget changes each week.";
const asking = (given: Partial<Extract<StandingProposal, { of: "request" }>> = {}): StandingProposal => ({
  of: "request",
  fields: request({ description: "The adopted budget." }),
  project: TIPS,
  why,
  ...given,
});
const propose = async (w: World, who: CallerName, proposal: StandingProposal, asked: string | null = null) => {
  const held = await w.done(who, proposeStanding, { request: asked as never, proposal });
  return held.proposal ?? assert.fail("it was not held");
};
const open = async (w: World, who: CallerName, asked: string | null = null) =>
  (await w.done(who, openStandingProposals, { request: asked, after: null, limit: 50 })).items;
/** Takes a proposal up as a member who may see whatever act it becomes. */
const takeUp = async (w: World, who: CallerName, taken: Acceptance<StandingProposal>) => {
  const { act } = await w.done(who, acceptStanding, taken);
  return { act: act ?? assert.fail("the act is not seen") };
};
const textOf = async (w: World, act: string) => {
  const held = readBundle(w.aboveRecord, await w.as("ann"), id(act));
  assert.ok(held.ok);
  return OPERATIONS_TEAM_TEXTS.find(({ type }) => type === held.value.type)?.read(held.value);
};

export const Cases = casesObject({
  // canon:5cnh6y — A hidden project's run output keeps its bytes shared and its attribution withheld
  "what the assistant proposes in a run over a project is for that project, though it says otherwise": async (
    state,
    env,
  ) => {
    const w = await world(state, env);
    const id = await propose(w, "run", asking({ project: null }));
    assert.deepEqual(
      (await open(w, "bo")).map((one) => [one.id, one.proposal.project]),
      [[id, TIPS]],
    );
    assert.deepEqual(await open(w, "cy"), []);
  },

  // canon:crkvxx — A session never plants a standing request: the assistant proposes one and a member writes it
  // canon:fz5105 — Nothing the assistant sends becomes record state until a member acts
  // canon:0xnnfv — Machine work is labeled as machine work wherever it is shown
  "what the assistant proposes fetches nothing until a member takes it up as their own, and the record keeps how":
    async (state, env) => {
      const w = await world(state, env);
      w.pages.set(`${SITE}/budget.txt`, { type: "text/plain", body: TEXT });
      const proposal = await propose(w, "run", asking());
      await w.settle();
      assert.equal(w.asked.length, 0);
      const [held] = await open(w, "bo");
      assert.deepEqual([held?.id, held?.machine, held?.by, held?.proposal], [proposal, true, "ai-1", asking()]);
      assert.deepEqual(await open(w, "cy"), []);
      // canon:yw3b6b — A hidden project answers as an id that names nothing
      const after = { request: null, after: proposal, limit: 5 };
      assert.equal(await w.refused("cy", openStandingProposals, after), "position_malformed");
      assert.equal(
        await w.refused("run", acceptStanding, { proposal, taken: { uptake: "as_proposed" } }),
        "assistant_fenced",
      );
      assert.equal(
        await w.refused("ada", acceptStanding, { proposal, taken: { uptake: "as_proposed" } }),
        "not_joined",
      );
      assert.equal(
        await w.refused("cy", acceptStanding, { proposal, taken: { uptake: "as_proposed" } }),
        "proposal_unknown",
      );
      const { act } = await takeUp(w, "bo", { proposal, taken: { uptake: "as_proposed" } });
      const [planted] = (await w.done("ann", namedRequests, page())).items;
      assert.deepEqual(
        [planted?.request, planted?.behind.member, planted?.from],
        [act, "bo", { proposal, uptake: "as_proposed", machine: true }],
      );
      const [made] = (await w.done("ann", actHistory, { act, after: null, limit: 5 })).items;
      assert.ok(made?.did === "made" && made.from?.proposal === proposal);
      assert.deepEqual(await open(w, "bo"), []);
      assert.equal(
        await w.refused("bo", acceptStanding, { proposal, taken: { uptake: "as_proposed" } }),
        "proposal_unknown",
      );
      await w.settle();
      assert.equal((await w.done("ann", looksFor, { act, after: null, limit: 5 })).items[0]?.found.found, "first");

      // canon:r8sy7g — The team's notes and what the documents say are searched by two arms, labeled apart
      assert.deepEqual(await textOf(w, act), {
        title: "The budget",
        parts: [
          { part: "title", text: "The budget", machineWritten: true },
          { part: "description", text: "The adopted budget.", machineWritten: true },
        ],
        about: [],
        values: {},
      });
      const fields = request({ title: "The city's budget", description: "The adopted budget." });
      const { version } = planted ?? assert.fail("it is not listed");
      await w.done("bo", changeRequest, { request: act, version, fields });
      assert.deepEqual(
        (await textOf(w, act))?.parts.map((one) => one.machineWritten),
        [false, true],
      );
      // canon:72kdx3 — A member who receives material in confidence may limit the material itself to named projects, and may share it with more projects or open it to the team later
      await w.done("bo", stopAct, { act, reason: null });
      assert.equal(await textOf(w, act), null);
    },
  // canon:b386fv — One accepting act covers every kind of proposal, and the record keeps how it was taken up
  "a proposal is taken up edited, never as another kind of act, and a sweep taken up is still unratified": async (
    state,
    env,
  ) => {
    const w = await world(state, env);
    const proposed: StandingProposal = { of: "sweep", fields: sweep(), project: TIPS, why };
    const proposal = await propose(w, "bo", proposed);
    assert.equal((await open(w, "ann"))[0]?.machine, false);
    const taken = (content: unknown) => ({ proposal, taken: { uptake: "edited", content: content as never } }) as const;
    assert.equal(await w.refused("ann", acceptStanding, taken(asking())), "arguments_malformed");
    assert.equal(await w.refused("ann", acceptStanding, taken({ of: "sweep" })), "arguments_malformed");
    for (const project of [DUES, HUSH])
      assert.equal(await w.refused("ann", acceptStanding, taken({ ...proposed, project })), "other_project");
    assert.equal(
      await w.refused("ann", acceptStanding, taken({ ...proposed, fields: sweep({ scope: [] }) })),
      "fields_refused",
    );
    const { act } = await takeUp(w, "ann", taken({ ...proposed, fields: sweep({ title: "Agendas" }) }));
    const [drafted] = (await w.done("ann", sweeps, page())).items;
    assert.deepEqual(
      [drafted?.sweep, drafted?.state, drafted?.fields.title, drafted?.from?.uptake],
      [act, "unratified", "Agendas", "edited"],
    );
    assert.deepEqual((await textOf(w, act))?.parts, [{ part: "title", text: "Agendas", machineWritten: false }]);
  },
  "a watch taken up is as proposed; one the project has already is answered, and how it came to be stays": async (
    state,
    env,
  ) => {
    const w = await world(state, env);
    const document = await w.fetched("ann", MINUTES, TEXT);
    const watching = {
      of: "watch",
      document,
      project: TIPS,
      page: "as_seen",
      archiveSave: "ask",
      until: null,
      why,
    } as const;
    const first = await propose(w, "run", watching);
    const second = await propose(w, "run", watching);
    const { act } = await takeUp(w, "ann", { proposal: first, taken: { uptake: "as_proposed" } });
    const list = async () => (await w.done("ann", watches, { ...page(), address: null, document: null })).items;
    const [watch] = await list();
    assert.deepEqual([watch?.watch, watch?.page, watch?.from?.proposal], [act, "as_seen", first]);
    const again = await takeUp(w, "ann", { proposal: second, taken: { uptake: "as_proposed" } });
    assert.equal(again.act, act);
    assert.equal((await list())[0]?.from?.proposal, first);
    // The second is kept in the history of the watch that stood.
    const [entry] = (await w.done("bo", actHistory, { act, after: null, limit: 1 })).items;
    assert.ok(entry?.did === "changed" && entry.from?.proposal === second);
  },
  // canon:jkjtqp — A row of the log is shown only when the viewer may see every document it names, and rows about things mentioned are fenced alike
  // canon:72kdx3 — A member who receives material in confidence may limit the material itself to named projects, and may share it with more projects or open it to the team later
  "taken up where the project's watch is judged against a document the member may not see, no act is told, and the watch keeps the uptake":
    async (state, env) => {
      const w = await world(state, env);
      const hidden = await w.read("The minutes as they came in confidence.\n", from(MINUTES));
      await w.limit("ann", hidden, [TIPS, DUES]);
      const open = await w.fetched("ann", MINUTES, TEXT);
      const as = { of: "watch", project: TIPS, page: "as_served", archiveSave: "declined", until: null, why } as const;
      const first = await propose(w, "ann", { ...as, document: hidden });
      const { act } = await takeUp(w, "ann", { proposal: first, taken: { uptake: "as_proposed" } });
      const proposal = await propose(w, "kit", { ...as, document: open });
      const taken = { proposal, taken: { uptake: "as_proposed" } } as const;
      assert.deepEqual(await w.done("kit", acceptStanding, taken), { act: null });
      const [entry] = (await w.done("ann", actHistory, { act, after: null, limit: 1 })).items;
      assert.ok(entry?.did === "changed" && entry.from?.proposal === proposal && entry.by === "kit");
    },
  "a proposal made to the whole team is taken up for the whole team alone": async (state, env) => {
    const w = await world(state, env);
    const team = asking({ project: null });
    const proposal = await propose(w, "bo", team);
    for (const project of [TIPS, HUSH]) {
      const taken = { uptake: "edited", content: { ...team, project } } as const;
      assert.equal(await w.refused("ann", acceptStanding, { proposal, taken }), "other_project");
    }
    assert.equal((await open(w, "sam")).length, 1);
    const { act } = await takeUp(w, "ann", { proposal, taken: { uptake: "as_proposed" } });
    const [made] = (await w.done("sam", actHistory, { act, after: null, limit: 5 })).items;
    assert.ok(made?.did === "made" && made.from?.proposal === proposal);
  },
  "a proposal is judged as its act would be, and held only from a call that sees its project": async (state, env) => {
    const w = await world(state, env);
    const document = await w.fetched("ann", MINUTES, TEXT);
    const given = await w.read("A letter.\n");
    const refused = (who: CallerName, proposal: StandingProposal) =>
      w.refused(who, proposeStanding, { request: null, proposal });
    const watch = {
      of: "watch",
      document,
      project: null,
      page: "as_served",
      archiveSave: "ask",
      until: null,
      why,
    } as const;
    assert.equal(await refused("run", asking({ fields: request({ title: "" }) })), "fields_refused");
    assert.equal(await refused("bo", asking({ project: HUSH })), "project_unknown");
    assert.equal(await refused("run", asking({ why: "  " })), "reason_malformed");
    assert.equal(await refused("run", { ...watch, document: given }), "no_public_address");
    assert.equal(await refused("run", { ...watch, document: "INFO-2026-aaaaaaaaaaaaaaaa" }), "document_unknown");
    assert.equal(await refused("run", { ...watch, until: "2020-01-01" }), "day_refused");
    assert.equal(await refused("ada", asking()), "accepted", "whoever sees the project may propose to it");
    assert.equal(
      await w.atDoor("run", "propose_standing", { request: null, proposal: { of: "other" } }),
      "arguments_malformed",
    );
    assert.equal(
      await w.refused("ann", openStandingProposals, { request: null, after: "proposal-0", limit: 5 } as never),
      "position_malformed",
    );
  },
  // canon:3c03sk — Proposal
  "a proposal is set aside by who has joined its project, stands apart, and may be taken up, both acts kept": async (
    state,
    env,
  ) => {
    const w = await world(state, env);
    const proposal = await propose(w, "run", asking());
    assert.equal(await w.refused("ada", declineStanding, { proposal, reason: null }), "not_joined");
    assert.equal(await w.refused("cy", declineStanding, { proposal, reason: null }), "proposal_unknown");
    const aside = await w.done("bo", declineStanding, { proposal, reason: "We have it." });
    assert.deepEqual([aside.by, aside.reason], ["bo", "We have it."]);
    assert.deepEqual(await open(w, "ann"), []);
    const apart = async (who: CallerName, about: readonly string[] | null = null) =>
      (
        await w.done(who, openStandingProposals, { request: null, after: null, limit: 9, aside: true, about })
      ).items.map((one) => [one.id, one.aside?.by, one.aside?.at, one.aside?.reason, one.taken?.by]);
    const kept = [proposal, "bo", aside.at, "We have it."];
    assert.deepEqual([await apart("ann", [TIPS]), await apart("ann", [HUSH])], [[[...kept, undefined]], []]);
    assert.deepEqual([await apart("cy"), await apart("cy", [TIPS])], [[], []], "nor whoever doesn't see its project");
    assert.equal(await w.refused("ann", declineStanding, { proposal, reason: null }), "proposal_unknown");
    const taken = { proposal, taken: { uptake: "as_proposed" } } as const;
    await takeUp(w, "ann", taken);
    assert.equal(await w.refused("bo", acceptStanding, taken), "proposal_unknown");
    assert.deepEqual([await open(w, "bo"), await apart("bo")], [[], [[...kept, "ann"]]]);
    // One whose document is gone is in neither, isn't taken up, and its reason is kept no more.
    const document = await w.fetched("ann", MINUTES, TEXT);
    const gone = {
      of: "watch",
      document,
      project: TIPS,
      page: "as_seen",
      archiveSave: "ask",
      until: null,
      why,
    } as const;
    const second = await propose(w, "run", gone);
    await w.done("bo", declineStanding, { proposal: second, reason: "It names Whistlejack." });
    assert.equal((await apart("bo")).length, 2);
    await w.expunge(document);
    assert.deepEqual([await open(w, "bo"), await apart("bo")], [[], [[...kept, "ann"]]]);
    assert.equal(await w.refused("ann", acceptStanding, { ...taken, proposal: second }), "proposal_unknown");
    assert.deepEqual(w.holding("Whistlejack"), []);
  },
  // canon:72p2gr — Work a package asks for goes to a member first; the assistant takes it only in a run a member started
  "asking for a draft asks the members' work for it, and what answers it is found by it": async (state, env) => {
    const w = await world(state, env);
    const ask = { of: "request", gather: "Next year's budget.", project: TIPS } as const;
    assert.equal(await w.refused("ada", askForStanding, ask), "not_joined");
    assert.equal(await w.refused("ann", askForStanding, { ...ask, project: HUSH }), "project_unknown");
    assert.equal(await w.refused("ann", askForStanding, { ...ask, gather: "" }), "reason_malformed");
    assert.equal(
      await w.atDoor("ann", "ask_for_standing", { ...ask, of: "sweep", project: null }),
      "arguments_malformed",
    );
    const { request: work } = await w.done("ann", askForStanding, ask);
    assert.deepEqual(w.subjects, [TIPS], "it concerns its project, which the run that takes it on then reads");
    await propose(w, "run", asking());
    const proposal = await propose(w, "run", asking(), work);
    assert.deepEqual(
      (await open(w, "ann", work)).map((one) => [one.id, one.request]),
      [[proposal, work]],
    );
    const first = await w.done("ann", openStandingProposals, { request: null, after: null, limit: 1 });
    assert.equal(first.items[0]?.id, proposal);
    assert.equal(
      (await w.done("ann", openStandingProposals, { request: null, after: first.next, limit: 5 })).items.length,
      1,
    );
  },
  "no proposal is asked for where no route takes the work": async (state, env) => {
    const w = await world(state, env, { routeless: true });
    assert.equal(
      await w.refused("ann", askForStanding, { of: "request", gather: "The council's minutes.", project: TIPS }),
      "route_absent",
    );
  },
});
