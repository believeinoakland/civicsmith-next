// Projects through authority's ops in workerd: creation and forks, sight and the sight producer, the lifecycle, and
// the reads of standing, participants, history and the directory; and the roster.
import assert from "node:assert/strict";
import { admitCaller } from "@civicsmith/kernel-ops";
import { casesObject } from "@civicsmith/workers-test/cases";
import {
  agreeOwner,
  createProject,
  deactivateMember,
  deactivateProject,
  directory,
  endorseAdministrator,
  forkProject,
  inviteToProject,
  joinProject,
  joinRequests,
  ownProjects,
  type ProjectId,
  type ProjectName,
  participants,
  projectHistory,
  projectOrigin,
  projectStanding,
  type Remark,
  reactivateProject,
  registerKeepAway,
  removeParticipant,
  requestToJoin,
  roster,
  setCapabilities,
  setProjectSight,
  startAuthority,
  stepDown,
} from "../../contract.ts";
import { actor, refusedWith, unnamed, world } from "./support.ts";

const named = (text: string) => text as ProjectName;
const NOWHERE = "PROJ-2026-zzzzzzzzzzzzzzzz" as ProjectId;

/** A copy with the founder, the members `ann` (who creates projects) and `bea`, and `ann`'s projects. */
async function team(state: DurableObjectState) {
  const w = world(state);
  await w.founded();
  await w.member("ann", ["contribute", "create_projects"]);
  await w.member("bea");
  return w;
}

export const Cases = casesObject({
  // canon:fp47h3 — The creator of a project is its sole first owner
  // canon:fywx56 — With no setting, a project is hidden
  // canon:dcw5xt — An id carries no count and is never issued again
  "a project is created with its creator its sole owner, hidden when no setting is given": async (state) => {
    const w = await team(state);
    const project = await w.project("ann", "Rent survey", null);
    assert.match(project, /^PROJ-2026-[a-z0-9]{16}$/);
    assert.deepEqual(await w.look("session:ann", projectStanding, { project }), {
      project,
      name: "Rent survey",
      position: "owner",
      administrator: false,
      sight: "hidden",
      active: true,
    });
    assert.deepEqual(await w.look("session:ann", participants, { project }), [
      { member: "ann", owner: true, joined: true, leaving: null, ownership: null },
    ]);
    assert.deepEqual(await w.look("session:ann", projectHistory, { project }), [], "no setting given, no act recorded");
    const open = await w.project("ann", "Open data", "discoverable");
    const history = await w.look("session:ann", projectHistory, { project: open });
    assert.deepEqual(unnamed(history), [
      { kind: "sight_set", sight: "discoverable", by: "ann", at: "2026-12-21T09:30:00.000Z", reason: null },
    ]);
  },

  // canon:4vtfh4 — A capability not held is absent from the interface and refused by the operation
  // canon:67dsks — The system assigns a project's id
  "creation needs the capability, takes no id, and a name a member could not tell apart is taken": async (state) => {
    const w = await team(state);
    refusedWith(await w.act("session:bea", createProject, { name: named("Mine"), sight: null }), "capability_missing");
    refusedWith(await w.act("bare:ann", createProject, { name: named("Mine"), sight: null }), "not_a_session");
    await w.project("ann", "Rent  Survey", "hidden");
    // canon:srj10k — Project names are compared as a member would see them
    // canon:d1tthf — Name uniqueness is the one thing sight yields to
    // canon:vdfebq — A project's name is unique across the copy, in every state
    refusedWith(await w.act("session:fay", createProject, { name: named("rent survey"), sight: null }), "name_taken");
    for (const id of [NOWHERE, "anything"])
      refusedWith(
        await w.door({ op: "create_project", args: { name: "Other", project: id }, credential: "session:ann" }),
        "id_supplied",
      );
    refusedWith(
      await w.door({ op: "create_project", args: { name: "Other", sight: "secret" }, credential: "session:ann" }),
      "arguments_malformed",
    );
    const answer = await w.door({
      op: "create_project",
      args: { name: "Other", sight: null },
      credential: "session:fay",
    });
    assert.ok(answer.ok, "an administrator holds create-projects");
  },

  // canon:qywyxp — A joined participant with create-projects may fork a project
  // canon:8q1yq0 — A fork does not disclose the original
  "a joined participant with create-projects forks a project into a new one they alone own": async (state) => {
    const w = await team(state);
    const original = await w.project("fay", "Original", "hidden");
    await w.joined(original, "fay", "ann");
    await w.joined(original, "fay", "bea");
    const { project: clone } = await w.done("session:ann", forkProject, {
      project: original,
      name: named("Clone"),
      sight: null,
    });
    assert.deepEqual(await w.look("session:ann", participants, { project: clone }), [
      { member: "ann", owner: true, joined: true, leaving: null, ownership: null },
    ]);
    assert.equal((await w.look("session:ann", projectStanding, { project: clone })).sight, "hidden");
    refusedWith(
      await w.act("session:ann", forkProject, { project: original, name: named("clone"), sight: null }),
      "name_taken",
    );
    refusedWith(
      await w.act("session:bea", forkProject, { project: original, name: named("B"), sight: null }),
      "capability_missing",
    );
    await w.done("session:fay", setCapabilities, { member: actor("bea"), capabilities: ["create_projects"] });
    const other = await w.project("fay", "Other", "discoverable");
    refusedWith(
      await w.act("session:bea", forkProject, { project: other, name: named("B"), sight: null }),
      "not_a_participant",
    );
    await w.done("session:fay", inviteToProject, { project: other, member: actor("bea") });
    refusedWith(
      await w.act("session:bea", forkProject, { project: other, name: named("B"), sight: null }),
      "not_joined",
    );
    refusedWith(
      await w.act("session:ann", forkProject, { project: NOWHERE, name: named("B"), sight: null }),
      "project_absent",
    );
  },

  // canon:16csfn — Only an owner sets a project's sight, as a recorded act
  // canon:d75pvm — Administrators see a project's sight setting and cannot change it
  // canon:9vkpjy — Every act on a project checks the actor's own position
  "only an owner sets a project's sight, kept as a history the administrators read": async (state) => {
    const w = await team(state);
    const project = await w.project("ann", "Watch", null);
    await w.joined(project, "ann", "bea");
    refusedWith(
      await w.act("session:bea", setProjectSight, { project, sight: "discoverable", reason: null }),
      "not_an_owner",
    );
    refusedWith(
      await w.act("session:fay", setProjectSight, { project, sight: "discoverable", reason: null }),
      "not_a_participant",
    );
    const reason = "ready to share" as Remark;
    assert.deepEqual(await w.done("session:ann", setProjectSight, { project, sight: "discoverable", reason }), {
      project,
      sight: "discoverable",
    });
    const seenByAdmin = await w.look("session:fay", projectHistory, { project });
    assert.deepEqual(unnamed(seenByAdmin), [
      { kind: "sight_set", sight: "discoverable", by: "ann", at: "2026-12-21T09:30:00.000Z", reason: "ready to share" },
    ]);
  },

  // canon:c8ww8a — Only owners deactivate and reactivate a project
  "only an owner closes and reopens a project": async (state) => {
    const w = await team(state);
    const project = await w.project("ann", "Lifecycle", "discoverable");
    await w.joined(project, "ann", "bea");
    refusedWith(await w.act("session:bea", deactivateProject, { project, reason: null }), "not_an_owner");
    refusedWith(await w.act("session:ann", reactivateProject, { project }), "lifecycle_unchanged");
    await w.done("session:ann", deactivateProject, { project, reason: "abandoned" as Remark });
    assert.equal((await w.look("session:bea", projectStanding, { project })).active, false);
    refusedWith(await w.act("session:ann", deactivateProject, { project, reason: null }), "lifecycle_unchanged");
    refusedWith(
      await w.act("session:ann", createProject, { name: named("lifecycle"), sight: null }),
      "name_taken",
      "a closed project keeps its name",
    );
    await w.done("session:ann", reactivateProject, { project });
    assert.equal((await w.look("session:bea", projectStanding, { project })).active, true);
    // canon:c8ww8a — Only owners deactivate and reactivate a project
    const lifecycle = (await w.look("session:bea", projectHistory, { project })).filter(
      (e) => e.kind === "abandoned" || e.kind === "reopened",
    );
    assert.deepEqual(unnamed(lifecycle), [
      { kind: "abandoned", by: "ann", at: "2026-12-21T09:30:00.000Z", reason: "abandoned" },
      { kind: "reopened", by: "ann", at: "2026-12-21T09:30:00.000Z", reason: null },
    ]);
  },

  // canon:yw3b6b — A hidden project answers as an id that names nothing
  // canon:m8v6tg — A refusal never names a project the caller cannot see
  // canon:4f53bk — Sight is asked before position
  "every act and read on a hidden project answers an outsider as an id that names nothing": async (state) => {
    const w = await team(state);
    const hidden = await w.project("ann", "Hidden", "hidden");
    for (const project of [hidden, NOWHERE]) {
      const outsider = "session:bea";
      refusedWith(await w.act(outsider, projectStanding, { project }), "project_absent");
      refusedWith(await w.act(outsider, participants, { project }), "project_absent");
      refusedWith(await w.act(outsider, projectHistory, { project }), "project_absent");
      refusedWith(await w.act(outsider, joinRequests, { project }), "project_absent");
      refusedWith(await w.act(outsider, setProjectSight, { project, sight: "hidden", reason: null }), "project_absent");
      refusedWith(await w.act(outsider, deactivateProject, { project, reason: null }), "project_absent");
      refusedWith(await w.act(outsider, requestToJoin, { project, comment: null }), "project_absent");
    }
  },

  // canon:f0w48t — A non-participant asking about a discoverable project is told only that
  // canon:cpep47 — Administrators and the founder see every discoverable project in full
  // canon:nvzqqy — Of a hidden project, an administrator sees only its existence, name and owners
  "a discoverable project tells a member outside only that; an administrator sees it in full, a hidden one by its owners":
    async (state) => {
      const w = await team(state);
      const open = await w.project("ann", "Open", "discoverable");
      const hidden = await w.project("ann", "Hidden", "hidden");
      await w.joined(open, "ann", "bea");
      await w.joined(hidden, "ann", "bea");
      await w.member("cy");
      assert.deepEqual(await w.look("session:cy", projectStanding, { project: open }), {
        project: open,
        name: "Open",
        position: "uninvited",
        administrator: false,
        sight: null,
        active: null,
      });
      refusedWith(await w.act("session:cy", participants, { project: open }), "not_a_participant");
      refusedWith(await w.act("session:cy", projectHistory, { project: open }), "not_a_participant");
      assert.equal((await w.look("session:fay", participants, { project: open })).length, 2);
      assert.deepEqual(await w.look("session:fay", participants, { project: hidden }), [
        { member: "ann", owner: true, joined: true, leaving: null, ownership: null },
      ]);
      const standing = await w.look("session:fay", projectStanding, { project: hidden });
      assert.deepEqual(
        [standing.position, standing.administrator, standing.sight, standing.active],
        ["uninvited", true, "hidden", null],
        "an administrator not in a hidden project sees its setting, not its lifecycle",
      );
      assert.equal((await w.look("session:fay", projectStanding, { project: open })).active, true);
      // An administrator invited and not joined reads as any administrator does.
      await w.done("session:ann", inviteToProject, { project: open, member: actor("fay") });
      await w.done("session:ann", inviteToProject, { project: hidden, member: actor("fay") });
      assert.equal((await w.look("session:fay", participants, { project: open })).length, 3);
      assert.deepEqual(
        (await w.look("session:fay", participants, { project: hidden })).map((p) => p.member),
        ["ann"],
      );
    },

  // canon:a1sssq — An invited member sees the skeleton; a joined one works
  // canon:7cvd5p — The skeleton excludes the project's own content and participants
  // canon:pf47py — An invited member who tries a joined member's act is told only joined members may, and to accept the invitation to proceed
  "an invited member sees the project's standing and its sight's history, never its participants": async (state) => {
    const w = await team(state);
    const project = await w.project("ann", "Invite only", "hidden");
    await w.member("cy");
    await w.joined(project, "ann", "cy");
    await w.done("session:ann", agreeOwner, { project, member: actor("cy"), reason: "co-lead" as Remark });
    await w.member("dee");
    await w.joined(project, "ann", "dee");
    await w.done("session:ann", removeParticipant, { project, member: actor("dee"), comment: null });
    await w.done("session:ann", inviteToProject, { project, member: actor("bea") });
    assert.equal((await w.look("session:bea", projectStanding, { project })).position, "invited");
    refusedWith(await w.act("session:bea", participants, { project }), "not_joined");
    const kinds = async (by: string) => (await w.look(`session:${by}`, projectHistory, { project })).map((e) => e.kind);
    assert.deepEqual(await kinds("cy"), ["sight_set", "owner_added", "participant_removed"]);
    assert.deepEqual(await kinds("bea"), ["sight_set"]);
  },

  // canon:ckmj2n — The head computes a member's sight at the start of a call, and each scope applies it in its own SQL
  // canon:220rgy — The authority kernel produces the caller's sight as a value that travels with the call
  // canon:cpep47 — Administrators and the founder see every discoverable project in full
  "a member's sight holds what they joined, the skeleton what they are invited to, and custody every discoverable one":
    async (state) => {
      const w = await team(state);
      const mine = await w.project("ann", "Mine", null);
      const open = await w.project("ann", "Open", "discoverable");
      const invited = await w.project("ann", "Invited", null);
      await w.done("session:ann", inviteToProject, { project: invited, member: actor("bea") });
      await w.done("session:ann", inviteToProject, { project: open, member: actor("fay") });
      const sight = async (credential?: string) => (await w.admit(credential)).sight;
      assert.deepEqual(await sight("session:ann"), {
        projects: [mine, open, invited].sort(),
        skeleton: [],
        administers: false,
      });
      assert.deepEqual(await sight("session:bea"), { projects: [], skeleton: [invited], administers: false });
      // Administering and invited: only read, until joined.
      const read = { projects: [open], skeleton: [], readsOnly: [open] };
      assert.deepEqual(await sight("session:fay"), { ...read, administers: true });
      // canon:fsz981 — The scheduler sees every project, to do the team's own housekeeping
      assert.deepEqual(await sight("scheduler"), { projects: "all", skeleton: [], administers: false });
      // canon:xtkpkf — The operator's bearer token reaches the ops as the operator's class
      assert.deepEqual(await sight("operator"), { projects: "all", skeleton: [], administers: false });
      assert.deepEqual(await sight(), { projects: [], skeleton: [], administers: false });
      // The founder keeps custody of every discoverable project after stepping down.
      await w.member("gus");
      await w.done("session:fay", endorseAdministrator, { candidate: { member: actor("gus") } });
      await w.done("session:fay", stepDown, {});
      assert.deepEqual(await sight("session:fay"), { ...read, administers: false });
      refusedWith(await admitCaller(w.ops, "bare:nobody"), "sight_member_absent");
    },

  // canon:86wenk — An AI credential sees no more than the one it acts for
  // canon:4d7cme — A run names its context: a question, a project, or the team's record alone
  // canon:15nf6d — The assistant is a named non-member, and its credential holds no capabilities
  "an assistant sees only its run's own project, while its member has joined it, and nothing for a question or no run":
    async (state) => {
      const w = await team(state);
      const joined = await w.project("ann", "Joined", null);
      const second = await w.project("ann", "Second", "discoverable");
      const invited = await w.project("ann", "Invited", null);
      for (const project of [joined, second]) await w.joined(project, "ann", "bea");
      await w.done("session:ann", inviteToProject, { project: invited, member: actor("bea") });
      const sight = async (credential: string) => (await w.admit(credential)).sight;
      const nothing = { projects: [], skeleton: [], administers: false };
      assert.deepEqual(await sight(`ai:bea:project:${joined}`), { ...nothing, projects: [joined] });
      assert.deepEqual(await sight("ai:bea:question:QUES-2026-abcdefgh12345678"), nothing);
      assert.deepEqual(await sight(`ai:bea:question:${joined}`), nothing, "a question's run, whatever its id");
      assert.deepEqual(await sight("ai:bea"), nothing, "a credential with no run");
      assert.deepEqual(await sight(`ai:bea:project:${invited}`), nothing, "not even the skeleton");
      assert.deepEqual(await sight(`ai:bea:project:${NOWHERE}`), nothing);
      assert.deepEqual(await sight(`ai:fay:project:${second}`), nothing, "no administrator's custody, nor her office");
      // canon:m3rm3b — An AI credential minted for the team sees only the team-wide record, never a project's own thinking
      assert.deepEqual(await sight(`ai-team:project:${second}`), nothing);
      // canon:w62e6h — Sight is never stale: removing a participant takes effect on their next call
      await w.done("session:ann", removeParticipant, { project: joined, member: actor("bea"), comment: null });
      assert.deepEqual(await sight(`ai:bea:project:${joined}`), nothing);
    },

  // canon:hjk254 — The assistant never reads material under a keep-away limit
  // canon:c93069 — A project's "no AI" covers what is its own; material it shares follows the team's setting
  // canon:50n2r8 — Keep-away binds every account
  "what is kept from AI is out of an assistant's sight, a whole team kept away or an unreadable limit refuses it, and members are not touched":
    async (state) => {
      const w = await team(state);
      const project = await w.project("ann", "Kept", null);
      const run = `ai:ann:project:${project}`;
      const seen = async (credential: string) => (await w.admit(credential)).sight.projects;
      w.limit.away = { team: false, projects: [project] };
      assert.deepEqual(await seen(run), []);
      assert.deepEqual(await seen("session:ann"), [project]);
      for (const [away, code] of [
        [{ team: true, projects: [] }, "team_kept_away"],
        [null, "keep_away_unreadable"],
      ] as const) {
        w.limit.away = away;
        for (const credential of [run, "ai:ann", "ai-team"]) refusedWith(await admitCaller(w.ops, credential), code);
        assert.deepEqual(await seen("session:ann"), [project]);
      }
      w.limit.away = { team: false, projects: [] };
      assert.deepEqual(await seen(run), [project], "read afresh at each call");
      refusedWith(
        registerKeepAway(w.root, () => null),
        "keep_away_registered",
      );
    },

  // canon:hjk254 — The assistant never reads material under a keep-away limit
  // canon:c93069 — A project's "no AI" covers what is its own; material it shares follows the team's setting
  "a run's sight says which projects' material is kept from AI, so that what is limited to one of them beside its own is too":
    async (state) => {
      const w = await team(state);
      const [mine, away] = [await w.project("ann", "Mine", null), await w.project("ann", "Away", null)];
      const sight = async (credential: string) => (await w.admit(credential)).sight;
      const run = `ai:ann:project:${mine}`;
      assert.deepEqual(await sight(run), { projects: [mine], skeleton: [], administers: false });
      w.limit.away = { team: false, projects: [away] };
      assert.deepEqual(await sight(run), { projects: [mine], skeleton: [], administers: false, keptAway: [away] });
      assert.deepEqual(await sight(`ai:ann:project:${away}`), { projects: [], skeleton: [], administers: false });
      assert.equal((await sight("session:ann")).keptAway, undefined, "a member is not touched");
    },

  // canon:hjk254 — The assistant never reads material under a keep-away limit
  "until what is kept from AI has a reader, every assistant is refused and members are not": async (state) => {
    const w = world(state, { keepAway: false });
    await w.founded();
    for (const credential of ["ai:fay", "ai-team"])
      refusedWith(await admitCaller(w.ops, credential), "keep_away_unready");
    assert.equal((await w.admit("session:fay")).caller, "fay");
  },

  // canon:9vkpjy — Every act on a project checks the actor's own position
  "every class reads a project's standing through its sight": async (state) => {
    const w = await team(state);
    const hidden = await w.project("ann", "Hidden", null);
    await w.done("session:ann", inviteToProject, { project: hidden, member: actor("bea") });
    const position = async (credential: string | undefined) => {
      const answer = await w.act(credential, projectStanding, { project: hidden });
      return answer.ok ? (answer.value as { position: string }).position : answer.code;
    };
    assert.equal(await position("scheduler"), "uninvited");
    assert.equal(await position("operator"), "uninvited");
    assert.equal(await position(`ai:ann:project:${hidden}`), "joined");
    assert.equal(await position(`ai:bea:project:${hidden}`), "project_absent", "its member has not joined");
    // canon:86wenk — An AI credential sees no more than the one it acts for
    const open = await w.project("ann", "Open", "discoverable");
    assert.equal((await w.look("session:fay", projectStanding, { project: open })).position, "uninvited");
    refusedWith(
      await w.act(`ai:fay:project:${open}`, projectStanding, { project: open }),
      "project_absent",
      "an assistant carries no custody, so it is never told it works where its member does not",
    );
    assert.equal(await position(`ai-team:project:${hidden}`), "project_absent");
    assert.equal(await position(undefined), "project_absent");
    refusedWith(
      await w.door({ op: "project_standing", args: { project: "nope" }, credential: "scheduler" }),
      "arguments_malformed",
    );
  },

  // canon:fsnmfh — Existence reaches outsiders only through the directory and two named exceptions
  // canon:q57y69 — The directory is paged and says its limit
  // canon:m3nb22 — A count is a disclosure
  "the directory pages the discoverable projects the caller is not in, with their own request": async (state) => {
    const w = await team(state);
    const projects: ProjectId[] = [];
    for (const name of ["One", "Two", "Three"]) projects.push(await w.project("ann", name, "discoverable"));
    await w.project("ann", "Hidden", "hidden");
    const ordered = [...projects].sort();
    const [first, second, third] = ordered as [ProjectId, ProjectId, ProjectId];
    await w.done("session:bea", requestToJoin, { project: second, comment: "may I?" as Remark });
    const page = await w.look("session:bea", directory, { after: null, limit: 2 });
    assert.equal(page.limit, 2);
    assert.equal(page.more, true);
    assert.deepEqual(
      page.entries.map((e) => [e.project, e.request]),
      [
        [first, null],
        [second, "open"],
      ],
    );
    const next = await w.look("session:bea", directory, { after: page.after, limit: 500 });
    assert.deepEqual([next.entries.map((e) => e.project), next.limit, next.more], [[third], 100, false]);
    assert.deepEqual((await w.look("session:ann", directory, { after: null, limit: 10 })).entries, []);
    refusedWith(await w.act("session:bea", directory, { after: null, limit: 0 }), "arguments_malformed");
    refusedWith(await w.act("bare:bea", directory, { after: null, limit: 1 }), "not_a_session");
  },

  // canon:xchknf — A member's position in a project
  "a member reads the projects they take part in, in order of name, and none for custody or for being listed": async (
    state,
  ) => {
    const w = await team(state);
    const zoning = await w.project("ann", "Zoning", null);
    const eclairs = await w.project("ann", "Éclairage", "discoverable");
    const energy = await w.project("ann", "energy bills", null);
    const street = await w.project("ann", "Østergade", null);
    await w.project("ann", "Not hers", "discoverable");
    await w.joined(zoning, "ann", "bea");
    await w.joined(street, "ann", "bea");
    await w.joined(eclairs, "ann", "bea");
    await w.done("session:ann", agreeOwner, { project: eclairs, member: actor("bea"), reason: "co-lead" as Remark });
    await w.done("session:ann", inviteToProject, { project: energy, member: actor("bea") });
    await w.done("session:ann", deactivateProject, { project: zoning, reason: null });
    const own = await w.look("session:bea", ownProjects, {});
    assert.deepEqual(
      own.map((p) => [p.name, p.position, p.sight, p.active]),
      [
        ["Éclairage", "owner", "discoverable", true],
        ["energy bills", "invited", "hidden", true],
        ["Østergade", "joined", "hidden", true],
        ["Zoning", "joined", "hidden", false],
      ],
    );
    for (const standing of own)
      assert.deepEqual(await w.look("session:bea", projectStanding, { project: standing.project }), standing);
    assert.deepEqual(await w.look("session:fay", ownProjects, {}), [], "an administrator who takes part in none");
    refusedWith(await w.act("bare:bea", ownProjects, {}), "not_a_session");
  },

  // canon:qywyxp — A joined participant with create-projects may fork a project
  // canon:8q1yq0 — A fork does not disclose the original
  "where a clone came from is told to whoever sees both, and to anyone else it reads as no clone": async (state) => {
    const w = await team(state);
    const original = await w.project("fay", "Original", "hidden");
    await w.joined(original, "fay", "ann");
    const { project } = await w.done("session:ann", forkProject, {
      project: original,
      name: named("Clone"),
      sight: null,
    });
    const from = async (by: string, of = project) =>
      (await w.look(`session:${by}`, projectOrigin, { project: of })).from;
    assert.deepEqual(await from("ann"), { project: original, name: "Original" });
    assert.equal(await from("ann", original), null);
    refusedWith(await w.act("session:bea", projectOrigin, { project }), "project_absent");
    refusedWith(
      await w.act("session:fay", projectOrigin, { project }),
      "not_a_participant",
      "custody shows a hidden project's name and owners alone",
    );
    await w.done("session:ann", inviteToProject, { project, member: actor("bea") });
    refusedWith(await w.act("session:bea", projectOrigin, { project }), "not_joined");
    await w.done("session:bea", joinProject, { project });
    assert.equal(await from("bea"), null, "the original is hidden from her");
    await w.done("session:fay", setProjectSight, { project: original, sight: "discoverable", reason: null });
    assert.equal(await from("bea"), null, "nor is she told of one she could find");
    await w.done("session:fay", inviteToProject, { project: original, member: actor("bea") });
    assert.deepEqual(await from("bea"), { project: original, name: "Original" });
    // canon:nvzqqy — Of a hidden project, an administrator sees only its existence, name and owners
    const hers = await w.project("ann", "Hers", null);
    const { project: second } = await w.done("session:ann", forkProject, {
      project: hers,
      name: named("Second"),
      sight: "discoverable",
    });
    assert.equal(await from("fay", second), null, "an administrator sees the clone, and not the original in full");
  },

  "authority provides its ops once, through its own hold": async (state) => {
    const w = world(state);
    const randomness = { fill: (bytes: Uint8Array) => crypto.getRandomValues(bytes) };
    refusedWith(startAuthority(w.own, w.desk, w.clock, randomness, w.members.asked), "op_not_owned");
    refusedWith(startAuthority(w.own, w.hold, w.clock, randomness, w.members.asked), "op_name_taken");
  },

  // canon:szpcqh — A member is never deleted
  // canon:w62e6h — Sight is never stale: removing a participant takes effect on their next call
  "deactivation ends a member's sight on the next call, and nobody else has any": async (state) => {
    const w = await team(state);
    await w.done("operator", deactivateMember, { member: actor("ann"), reason: null });
    refusedWith(await admitCaller(w.ops, "session:ann"), "sight_member_inactive");
    refusedWith(await admitCaller(w.ops, "session:zed"), "sight_member_absent");
  },

  // canon:0p9vnr — Names and the roster
  // canon:dbway1 — Joins by website or link are listed for the administrators
  "the roster gives every member with the cover and how they came, to administrators only": async (state) => {
    const w = world(state);
    await w.founded();
    await w.member("ann");
    const entries = await w.look("session:fay", roster, {});
    assert.deepEqual(
      entries.map((e) => [e.member, e.cover, e.invitedBy, e.through]),
      [
        ["ann", "cover of ann", "fay", "invitation"],
        ["fay", "fay", null, "claim"],
      ],
    );
    refusedWith(await w.act("session:ann", roster, {}), "not_an_administrator");
    refusedWith(await w.act("bare:fay", roster, {}), "not_a_session");
  },

  // canon:7xvwe8 — The id admin is reserved for the founder
  "a founder whose handle is admin is invited to a project like any member": async (state) => {
    const w = world(state);
    await w.founded("admin");
    await w.member("ann", ["contribute", "create_projects"], "admin");
    const project = await w.project("ann", "Harbor lease", null);
    await w.joined(project, "ann", "admin");
  },
});
