// The readers authority gives other packages, in workerd: the project fence, a project's owners, the caller's position,
// every project, for the scheduler and for no call, who keeps custody, whether the caller is the founder, whether a
// member is active, contributes or has joined a project, and whether a project is hidden, active or a member's own
// matter; and what a member away sees.
import assert from "node:assert/strict";
import type { Id } from "@civicsmith/kernel-grammar";
import { admitCaller } from "@civicsmith/kernel-ops";
import { casesObject } from "@civicsmith/workers-test/cases";
import {
  activeMemberReader,
  activeProjectReader,
  agreeOwner,
  coverReader,
  custodyReader,
  deactivateMember,
  deactivateProject,
  endorseAdministrator,
  everyProjectReader,
  founderReader,
  hiddenReader,
  inviteToProject,
  joinedReader,
  materialForAi,
  memberContributesReader,
  ownMatterReader,
  type ProjectId,
  positionReader,
  projectFence,
  projectLister,
  projectReader,
  type Remark,
  reactivateMember,
  reactivateProject,
  removeParticipant,
  roster,
  setCapabilities,
  setProjectSight,
  stepDown,
} from "../../contract.ts";
import { actor, PASSWORD, refusedWith, value, world } from "./support.ts";

const NOWHERE = "PROJ-2026-zzzzzzzzzzzzzzzz" as ProjectId;
const reason = "agreed at the meeting" as Remark;

/** A copy with the founder `fay`, and the members `ann` (who creates projects), `bea` and `cal`; `ann`'s hidden
 *  project, which `bea` has joined and `cal` is invited to; and her discoverable one, which nobody else is in. */
async function team(state: DurableObjectState) {
  const w = world(state);
  await w.founded();
  await w.member("ann", ["contribute", "create_projects"]);
  await w.member("bea");
  await w.member("cal");
  const hidden = await w.project("ann", "Hidden", null);
  await w.joined(hidden, "ann", "bea");
  await w.done("session:ann", inviteToProject, { project: hidden, member: actor("cal") });
  const open = await w.project("ann", "Open", "discoverable");
  return { w, hidden, open };
}

export const Cases = casesObject({
  // canon:6c8cbn — A project is discoverable or hidden, and nothing else
  // canon:yw3b6b — A hidden project answers as an id that names nothing
  "the fence is open for a project the caller sees in full or could find, and fenced for a hidden one as for no project":
    async (state) => {
      const { w, hidden, open } = await team(state);
      const fence = projectFence(w.root);
      const judged = async (credential?: string) => {
        const ctx = await w.admit(credential);
        return [hidden, open, NOWHERE].map((project) => fence(ctx, project));
      };
      for (const credential of ["session:ann", "session:bea", "scheduler", "operator", `ai:bea:project:${hidden}`])
        assert.deepEqual(await judged(credential), ["open", "open", "fenced"], credential);
      // The founder administers; an invited member sees only the skeleton; an assistant over a question sees no project.
      for (const credential of ["session:fay", "session:cal", "ai:bea:question:QUES-2026-abcdefgh12345678", "ai-team"])
        assert.deepEqual(await judged(credential), ["fenced", "open", "fenced"], credential);
      assert.deepEqual(await judged(), ["fenced", "fenced", "fenced"], "nobody outside the team learns of a project");
      const cal = await w.admit("session:cal");
      await w.done("session:ann", setProjectSight, { project: open, sight: "hidden", reason: null });
      assert.equal(fence(cal, open), "fenced", "the setting is read at each call of the fence");
    },

  // canon:hjk254 — The assistant never reads material under a keep-away limit
  "a project kept from AI is fenced to an assistant though anyone could find it, and all are while the limit is unread":
    async (state) => {
      const { w, hidden, open } = await team(state);
      const fence = projectFence(w.root);
      const run = await w.admit(`ai:bea:project:${hidden}`);
      const bea = await w.admit("session:bea");
      assert.equal(fence(run, open), "open");
      w.limit.away = { team: false, projects: [open] };
      assert.equal(fence(run, open), "fenced");
      assert.equal(fence(run, hidden), "open");
      assert.equal(fence(bea, open), "open", "a member is not touched");
      for (const away of [null, { team: true, projects: [] }]) {
        w.limit.away = away;
        assert.deepEqual([fence(run, open), fence(run, hidden)], ["fenced", "fenced"]);
      }
    },

  // canon:50n2r8 — Keep-away binds every account
  // canon:c93069 — A project's "no AI" covers what is its own; material it shares follows the team's setting
  "material may go to an AI unless the team, or any project it belongs to, keeps it away, or that cannot be read":
    async (state) => {
      const { w, hidden, open } = await team(state);
      const may = materialForAi(w.root);
      assert.equal(value(may([hidden, open])), true);
      w.limit.away = { team: false, projects: [open] };
      refusedWith(may([hidden, open]), "material_kept_away");
      refusedWith(may([open]), "material_kept_away");
      assert.equal(value(may([hidden])), true);
      assert.equal(value(may([])), true, "what the whole team sees follows the team's setting");
      w.limit.away = { team: true, projects: [] };
      refusedWith(may([]), "team_kept_away");
      w.limit.away = null;
      refusedWith(may([]), "keep_away_unreadable");
    },

  "until what is kept from AI has a reader, no material may go to one": (state) => {
    refusedWith(materialForAi(world(state, { keepAway: false }).root)([]), "keep_away_unready");
  },

  // canon:8xk4ea — Ownership is a set of joined participants
  // canon:vabm8t — The rescue needs every owner inactive, never just one
  "a project's owners are read with those still active, and an id that names no project has none to read": async (
    state,
  ) => {
    const { w, hidden } = await team(state);
    const owners = projectReader(w.root);
    assert.deepEqual(owners(hidden), { owners: ["ann"], active: ["ann"] });
    await w.done("session:ann", agreeOwner, { project: hidden, member: actor("bea"), reason });
    await w.done("session:fay", deactivateMember, { member: actor("ann"), reason: null });
    assert.deepEqual(owners(hidden), { owners: ["ann", "bea"], active: ["bea"] });
    for (const id of [NOWHERE, "QUES-2026-abcdefgh12345678" as Id<string>]) assert.equal(owners(id), null);
  },

  // canon:9vkpjy — Every act on a project checks the actor's own position
  // canon:tzr9r5 — A joined participant who holds contribute switches a detector, pattern or interest check off or on for a project
  "a position is what the caller takes part as, so custody of a discoverable project is no position in it": async (
    state,
  ) => {
    const { w, hidden, open } = await team(state);
    const position = positionReader(w.root);
    const judged = async (credential?: string) => {
      const ctx = await w.admit(credential);
      return [hidden, open, NOWHERE].map((project) => position(ctx, project));
    };
    assert.deepEqual(await judged("session:ann"), ["owner", "owner", null]);
    assert.deepEqual(await judged("session:bea"), ["joined", "uninvited", null]);
    assert.deepEqual(await judged("session:cal"), ["invited", "uninvited", null]);
    const fay = await w.admit("session:fay");
    assert.ok(fay.sight.projects.includes(open), "her sight holds it in full");
    assert.deepEqual(await judged("session:fay"), ["uninvited", "uninvited", null]);
    for (const credential of ["scheduler", "operator"])
      assert.deepEqual(await judged(credential), ["uninvited", "uninvited", null], credential);
    // canon:86wenk — An AI credential sees no more than the one it acts for
    assert.deepEqual(await judged(`ai:ann:project:${hidden}`), ["joined", null, null], "never its member's ownership");
    assert.deepEqual(await judged(`ai:fay:project:${open}`), [null, null, null]);
    assert.deepEqual(await judged("bare:ann"), [null, null, null]);
    assert.deepEqual(await judged(), [null, null, null]);
    const dan = await w.member("dan");
    assert.deepEqual(await judged(`session:${dan}`), [null, "uninvited", null]);
    // canon:w62e6h — Sight is never stale: removing a participant takes effect on their next call
    const bea = await w.admit("session:bea");
    await w.done("session:ann", removeParticipant, { project: hidden, member: actor("bea"), comment: null });
    assert.equal(position(bea, hidden), null);
  },

  // canon:fsz981 — The scheduler sees every project, to do the team's own housekeeping
  // canon:m3nb22 — A count is a disclosure
  "the scheduler alone pages through every project, hidden and closed ones included": async (state) => {
    const { w, hidden, open } = await team(state);
    const list = projectLister(w.root);
    const closed = await w.project("ann", "Closed", null);
    await w.done("session:ann", deactivateProject, { project: closed, reason: null });
    const clock = await w.admit("scheduler");
    const every = [hidden, open, closed].sort();
    const first = value(list(clock, null, 2));
    assert.deepEqual(first, {
      projects: every.slice(0, 2).map((project) => ({ project, active: project !== closed })),
      limit: 2,
      more: true,
      after: every[1],
    });
    const rest = value(list(clock, first.after, 2));
    assert.deepEqual([rest.projects.map((p) => p.project), rest.more], [every.slice(2), false]);
    assert.deepEqual(value(list(clock, every[2] ?? null, 10_000)), {
      projects: [],
      limit: 500,
      more: false,
      after: null,
    });
    for (const credential of ["session:fay", "operator", `ai:ann:project:${hidden}`, undefined])
      refusedWith(list(await w.admit(credential), null, 2), "not_the_scheduler", credential);
    for (const limit of [0, -1, 1.5, Number.NaN]) assert.throws(() => list(clock, null, limit), TypeError);
  },

  // canon:fsz981 — The scheduler sees every project, to do the team's own housekeeping
  "every project's id is read with no call behind it, hidden and closed ones included, as they stand": async (
    state,
  ) => {
    const w = world(state);
    const every = everyProjectReader(w.root);
    assert.deepEqual(every(), []);
    await w.founded();
    const hidden = await w.project("fay", "Hidden", null);
    const open = await w.project("fay", "Open", "discoverable");
    await w.done("session:fay", deactivateProject, { project: hidden, reason: null });
    assert.deepEqual(every(), [hidden, open].sort());
  },

  "custody is read as it stands: the active administrators, and the founder, who may administer no longer": async (
    state,
  ) => {
    const w = world(state);
    const custody = custodyReader(w.root);
    assert.deepEqual(custody(), { administrators: [], founder: null }, "before the claim");
    await w.founded();
    await w.member("gus");
    assert.deepEqual(custody(), { administrators: ["fay"], founder: "fay" });
    await w.done("session:fay", endorseAdministrator, { candidate: { member: actor("gus") }, password: PASSWORD });
    assert.deepEqual(custody(), { administrators: ["fay", "gus"], founder: "fay" });
    await w.done("session:fay", stepDown, { password: PASSWORD });
    assert.deepEqual(custody(), { administrators: ["gus"], founder: "fay" });
    await w.done("session:gus", deactivateMember, { member: actor("fay"), reason: null });
    assert.deepEqual(custody(), { administrators: ["gus"], founder: null });
  },

  // canon:6xms4q — Every signed-in member may see what the governor is holding; among signed-in people only the founder changes an appetite
  "only the founder's own active session is the founder": async (state) => {
    const w = world(state);
    await w.founded();
    await w.member("gus");
    await w.done("session:fay", endorseAdministrator, { candidate: { member: actor("gus") }, password: PASSWORD });
    const founder = founderReader(w.root);
    const fay = await w.admit("session:fay");
    assert.equal(founder(fay), true);
    for (const credential of ["session:gus", "ai:fay", "bare:fay", "operator", "scheduler", undefined])
      assert.equal(founder(await w.admit(credential)), false, credential);
    await w.done("session:fay", stepDown, { password: PASSWORD });
    assert.equal(founder(fay), true, "whether or not she administers");
    await w.done("session:gus", deactivateMember, { member: actor("fay"), reason: null });
    assert.equal(founder(fay), false);
  },

  // canon:zk9t2b — When the member behind a watch or a sweep leaves the team, it pauses until another member takes it over
  "a member is active until deactivated and again once back, and a handle nobody holds is never active": async (
    state,
  ) => {
    const { w } = await team(state);
    const active = activeMemberReader(w.root);
    assert.deepEqual([active(actor("bea")), active(actor("nobody"))], [true, false]);
    await w.done("session:fay", deactivateMember, { member: actor("bea"), reason: null });
    assert.equal(active(actor("bea")), false);
    await w.done("session:fay", reactivateMember, { member: actor("bea") });
    assert.equal(active(actor("bea")), true);
  },

  // canon:0mywrp — Only administrators see cover and handle together
  "the reader of covers answers what an administrator gave, a deactivated member's too, and nothing for no member":
    async (state) => {
      const { w } = await team(state);
      const cover = coverReader(w.root);
      const entry = (await w.look("session:fay", roster, {})).find(({ member }) => member === actor("bea"));
      assert.equal(typeof entry?.cover, "string");
      assert.deepEqual([cover(actor("bea")), cover(actor("nobody"))], [entry?.cover, null]);
      await w.done("session:fay", deactivateMember, { member: actor("bea"), reason: null });
      assert.equal(cover(actor("bea")), entry?.cover);
    },

  // canon:n87k5b — Four capabilities: contribute, publish, create projects, administer
  // canon:ghzhnq — An administrator holds every working capability, and nobody edits it
  "a member contributes while active and holding the capability, an administrator always, whoever is calling": async (
    state,
  ) => {
    const w = world(state);
    await w.founded();
    await w.member("ann", ["publish"]);
    await w.member("bea");
    const contributes = memberContributesReader(w.root);
    const who = () => ["fay", "ann", "bea", "nobody"].filter((name) => contributes(actor(name)));
    assert.deepEqual(who(), ["fay", "bea"]);
    await w.done("session:fay", setCapabilities, { member: actor("ann"), capabilities: ["contribute"] });
    await w.done("session:fay", setCapabilities, { member: actor("bea"), capabilities: [] });
    assert.deepEqual(who(), ["fay", "ann"]);
    await w.done("session:fay", deactivateMember, { member: actor("ann"), reason: null });
    assert.deepEqual(who(), ["fay"]);
  },

  // canon:xchknf — A member's position in a project
  "a member has joined a project as its owner or participant while active, never by an invitation or by custody":
    async (state) => {
      const { w, hidden, open } = await team(state);
      const joined = joinedReader(w.root);
      const who = (project: Id<string>) =>
        ["fay", "ann", "bea", "cal", "nobody"].filter((name) => joined(project, actor(name)));
      assert.deepEqual(who(hidden), ["ann", "bea"]);
      assert.deepEqual(who(open), ["ann"]);
      assert.deepEqual(who(NOWHERE), []);
      await w.done("session:fay", deactivateMember, { member: actor("bea"), reason: null });
      assert.deepEqual(who(hidden), ["ann"]);
      await w.done("session:fay", reactivateMember, { member: actor("bea") });
      await w.done("session:ann", removeParticipant, { project: hidden, member: actor("bea"), comment: null });
      assert.deepEqual(who(hidden), ["ann"]);
    },

  // canon:6c8cbn — A project is discoverable or hidden, and nothing else
  // canon:fywx56 — With no setting, a project is hidden
  "a project says when it was last made hidden, by its creation or a setting, and still does once discoverable again":
    async (state) => {
      const { w, hidden, open } = await team(state);
      const hiding = hiddenReader(w.root);
      const now = () => new Date(w.clock.now()).toISOString();
      const created = now();
      const set = async (project: ProjectId, sight: "hidden" | "discoverable") => {
        w.clock.advance(1000);
        await w.done("session:ann", setProjectSight, { project, sight, reason: null });
        return now();
      };
      assert.deepEqual(hiding(hidden), { hidden: true, lastHidden: created });
      assert.deepEqual(hiding(open), { hidden: false, lastHidden: null });
      await set(hidden, "discoverable");
      assert.deepEqual(hiding(hidden), { hidden: false, lastHidden: created });
      const once = await set(open, "hidden");
      assert.deepEqual(hiding(open), { hidden: true, lastHidden: once });
      await set(open, "discoverable");
      assert.deepEqual(hiding(open), { hidden: false, lastHidden: once });
      const again = await set(open, "hidden");
      assert.deepEqual(hiding(open), { hidden: true, lastHidden: again });
      await set(open, "hidden");
      assert.deepEqual(hiding(open), { hidden: true, lastHidden: again }, "hidden already, so not made hidden again");
      assert.equal(hiding(NOWHERE), null);
    },

  // canon:c8ww8a — Only owners deactivate and reactivate a project
  "a project is active until its owners deactivate it and again once back, and an id that names none never is": async (
    state,
  ) => {
    const { w, hidden, open } = await team(state);
    const active = activeProjectReader(w.root);
    assert.deepEqual([hidden, open, NOWHERE].map(active), [true, true, false]);
    await w.done("session:ann", deactivateProject, { project: hidden, reason });
    assert.deepEqual([hidden, open].map(active), [false, true]);
    await w.done("session:ann", reactivateProject, { project: hidden });
    assert.equal(active(hidden), true);
  },

  // canon:wg6fqw — A member's own hidden project is one nobody but its creator has ever joined, and it is never rescued
  // canon:m9mq7p — A question asked in a member's own private matter stays there until the member makes it a team question
  "a member's own matter is hidden and joined by nobody but its creator, ever; an id that names none is held to be one":
    async (state) => {
      const { w, hidden, open } = await team(state);
      const own = await w.project("ann", "Own", null);
      const matter = ownMatterReader(w.root);
      assert.deepEqual([own, hidden, open, NOWHERE].map(matter), [true, false, false, true]);
      await w.done("session:ann", inviteToProject, { project: own, member: actor("cal") });
      assert.equal(matter(own), true, "invited, and never joined");
      await w.done("session:ann", removeParticipant, { project: hidden, member: actor("bea"), comment: null });
      assert.equal(matter(hidden), false, "one who has left did join");
      await w.done("session:ann", setProjectSight, { project: own, sight: "discoverable", reason: null });
      assert.equal(matter(own), false);
      await w.done("session:ann", setProjectSight, { project: own, sight: "hidden", reason: null });
      assert.equal(matter(own), true);
    },

  // canon:xrdpye — A member's standing question that runs without a member's act only reads
  // canon:w62e6h — Sight is never stale: removing a participant takes effect on their next call
  "a member away sees what their own session would, as it stands at each call, and is refused once deactivated": async (
    state,
  ) => {
    const { w, hidden, open } = await team(state);
    const away = async (name: string) => (await w.admit(`away:${name}`)).sight;
    for (const name of ["fay", "ann", "bea", "cal"])
      assert.deepEqual(await away(name), (await w.admit(`session:${name}`)).sight, name);
    assert.deepEqual(await away("bea"), { projects: [hidden], skeleton: [], administers: false });
    const position = positionReader(w.root);
    const bea = await w.admit("away:bea");
    assert.deepEqual(
      [hidden, open, NOWHERE].map((project) => position(bea, project)),
      ["joined", "uninvited", null],
    );
    assert.equal(founderReader(w.root)(await w.admit("away:fay")), false, "an act is no reading");
    await w.done("session:ann", removeParticipant, { project: hidden, member: actor("bea"), comment: null });
    assert.deepEqual(await away("bea"), { projects: [], skeleton: [], administers: false });
    assert.equal(position(bea, hidden), null);
    await w.done("session:fay", deactivateMember, { member: actor("bea"), reason: null });
    refusedWith(await admitCaller(w.ops, "away:bea"), "sight_member_inactive");
    refusedWith(await admitCaller(w.ops, "away:nobody"), "sight_member_absent");
  },
});
