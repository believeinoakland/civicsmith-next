// What is proposed for an action, what a member makes of it, and what a published case opens of a project's actions.
import assert from "node:assert/strict";
import { casesObject } from "@civicsmith/workers-test/cases";
import * as C from "../../contract.ts";
import { MINE, PAGE, said, TIPS, value, world } from "./support.ts";

const PAGED = { request: null, ...PAGE } as const;
type Proposal = C.ActionProposal;

export const Cases = casesObject({
  // canon:fz5105 — Nothing the assistant sends becomes record state until a member acts
  // canon:0xnnfv — Machine work is labeled as machine work wherever it is shown
  // canon:b386fv — One accepting act covers every kind of proposal, and the record keeps how it was taken up
  // canon:711200 — A published case says, from the record, which of its parts the assistant drafted
  // canon:343836 — A write over a stale base is never silently applied
  "what the assistant proposes changes nothing until a member takes it up, over what they read and with their reason":
    async (state, env) => {
      const w = await world(state, env);
      const office = await w.entity("office", "Town Clerk");
      const { action, seen } = await w.begin(office, { project: TIPS });
      const laws: Proposal = {
        action,
        propose: "laws",
        laws: [{ level: "state", citation: "Test Stat. § 1.100", norm: null }],
        why: "It governs.",
      };
      const { proposal } = await w.done("run", C.proposeForAction, { request: null, proposal: laws });
      assert.deepEqual((await w.shown(action)).laws, []);
      const [open] = await w.done("ann", C.openActionProposals, PAGED);
      assert.deepEqual([open?.id, open?.machine], [proposal, true]);
      assert.deepEqual(await w.done("dee", C.openActionProposals, PAGED), []);
      const taken = { proposal: proposal as never, taken: { uptake: "as_proposed" } } as const;
      assert.equal(await w.refused("ann", C.acceptForAction, { ...taken, seen, reason: null }), "text_malformed");
      const reason = said("It is the one they answer under.");
      const made = await w.done("ann", C.acceptForAction, { ...taken, seen, reason });
      const [law] = made.action.laws;
      assert.deepEqual([law?.citation.words, law?.citation.drafted?.edited], ["Test Stat. § 1.100", false]);
      assert.equal(await w.refused("ann", C.acceptForAction, { ...taken, seen, reason }), "proposal_unknown");

      const tier: Proposal = { action, propose: "tier", tier: "file_freely", why: "Little rides on it." };
      const second = await w.done("run", C.proposeForAction, { request: null, proposal: tier });
      const stale = { proposal: second.proposal as never, taken: { uptake: "as_proposed" }, seen, reason } as const;
      assert.equal(await w.refused("ann", C.acceptForAction, stale), "action_moved");
      await w.done("ann", C.setActionProposalAside, { proposal: second.proposal as never, reason: null });
      assert.deepEqual(await w.done("ann", C.openActionProposals, PAGED), []);

      // A date only adds, so it is taken up though the action moved.
      const basis = { basis: "window", date: { value: "2026-12-30", precision: "day", zone: "UTC" } } as const;
      const clock: Proposal = {
        action,
        propose: "clock",
        entry: null,
        says: "Ask again",
        basis,
        owedBy: "us",
        law: null,
      };
      const third = await w.done("run", C.proposeForAction, { request: null, proposal: clock });
      const edited = { uptake: "edited", content: { ...clock, says: "Ask them again" } } as const;
      await w.done("ann", C.acceptForAction, { proposal: third.proposal as never, taken: edited, seen, reason: null });
      const [date] = (await w.done("ann", C.clocks, { ...CLOCKS, action })).items;
      assert.deepEqual(
        [date?.proposed, date?.says.words, date?.says.drafted?.edited],
        ["machine", "Ask them again", true],
      );
    },

  // canon:2tmbhk — Expunging reaches history and its manifest, leaving a tombstone
  "the words of a proposal go with the act that took it up": async (state, env) => {
    const w = await world(state, env);
    const office = await w.entity("office", "Town Clerk");
    const { action, seen } = await w.begin(office);
    const basis = { basis: "window", date: { value: "2026-12-30", precision: "day", zone: "UTC" } } as const;
    const clock: Proposal = {
      action,
      propose: "clock",
      entry: null,
      says: "Ring Marigold Fenwick",
      basis,
      owedBy: "us",
      law: null,
    };
    const { proposal } = await w.done("team", C.proposeForAction, { request: null, proposal: clock });
    await w.done("ann", C.acceptForAction, {
      proposal: proposal as never,
      taken: { uptake: "as_proposed" },
      seen,
      reason: null,
    });
    const [date] = (await w.done("ann", C.clocks, { ...CLOCKS, action })).items;
    const what = [{ act: date?.says.act ?? "" }];
    await w.done("ann", C.expungeFromAction, {
      what,
      ground: { ground: "unlawful_to_hold" },
      reason: "It names a child.",
    });
    assert.deepEqual(w.keeps("Marigold Fenwick"), []);
  },

  // canon:72p2gr — Work a package asks for goes to a member first; the assistant takes it only in a run a member started
  "asking for an action to be looked at goes to the member": async (state, env) => {
    const w = await world(state, env);
    const office = await w.entity("office", "Town Clerk");
    const { action } = await w.begin(office);
    const { request } = await w.done("ann", C.askAboutAction, { action, about: "tier" });
    assert.deepEqual(
      w.requests.map(({ id, ask }) => [id, ask]),
      [[request, { action, about: "tier" }]],
    );
  },

  // canon:hcfewr — Publishing a case opens what it carries; the rest of a hidden project's thinking is the publisher's choice
  // canon:98qhc1 — Opened to the team, a hidden project's thinking is not public, and a source the case withholds stays withheld whichever option is chosen
  // canon:k8qf1p — A counsel matter is a project of its own, seen only by its members, never published or used as evidence
  "what a published case opens is read by the team, but for what tells of a source, and nobody acts by it": async (
    state,
    env,
  ) => {
    const open: { to: "closed" | "team"; tells: readonly string[] } = { to: "closed", tells: [] };
    const reader = () => ({ to: open.to, tellsOfSource: (what: string) => open.tells.includes(what) });
    const slots = (actions: C.Actions) => value(C.registerOpened(actions, reader));
    const w = await world(state, env, { slots });
    const office = await w.entity("office", "Town Clerk");
    const { action, name } = await w.begin(office, { project: MINE, asks: said("The lease.") });
    assert.equal(await w.refused("dee", C.readAction, { action }), "action_unknown");
    open.to = "team";
    const read = await w.shown(action, "dee");
    assert.deepEqual([read.name.words, read.withheld], ["The harbour lease", false]);
    assert.equal(await w.refused("helper", C.readAction, { action }), "action_unknown");
    open.tells = [name.act];
    const less = await w.shown(action, "dee");
    assert.deepEqual([less.name.words, less.withheld], [null, true]);
    assert.equal((await w.shown(action)).name.words, "The harbour lease");
    const change = { action, seen: read.seen, change: { set: "asks", asks: null } } as const;
    assert.equal(await w.refused("dee", C.changeAction, change), "project_absent");
    w.here.counsel.add(MINE);
    assert.equal(await w.refused("dee", C.readAction, { action }), "action_unknown");
  },
});
const CLOCKS = { project: null, action: null, owedBy: null, stands: null, ...PAGE } as const;
