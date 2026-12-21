// Participation through authority's ops in workerd: invitation and joining, leaving and removal, ownership and its
// votes, the rescue, requests to join, and what `needs` publishes for a project.
import assert from "node:assert/strict";
import { casesObject } from "@civicsmith/workers-test/cases";
import {
  agreeOwner,
  answerRequest,
  askToLeave,
  createProject,
  deactivateMember,
  inviteToProject,
  joinProject,
  joinRequests,
  leaveAsOwner,
  type ProjectId,
  type ProjectName,
  participants,
  projectHistory,
  projectStanding,
  type Remark,
  reactivateMember,
  removeParticipant,
  requestToJoin,
  rescueProject,
  setProjectSight,
  voteOwnerRemoval,
  withdrawRequest,
} from "../../contract.ts";
import { actor, refusedWith, value, world } from "./support.ts";

const remark = (text: string) => text as Remark;
const NOWHERE = "PROJ-2026-zzzzzzzzzzzzzzzz" as ProjectId;

/** A copy with the founder and the members given, and a project `ann` owns with the setting given. */
async function team(
  state: DurableObjectState,
  handles: readonly string[],
  sight: "hidden" | "discoverable" = "hidden",
) {
  const w = world(state);
  await w.founded();
  await w.member("ann", ["contribute", "create_projects"]);
  for (const handle of handles) await w.member(handle);
  const project = await w.project("ann", "Work", sight);
  return { w, project };
}

const membersOf = async (w: Awaited<ReturnType<typeof team>>["w"], by: string, project: ProjectId) =>
  (await w.look(`session:${by}`, participants, { project })).map((p) => `${p.member}${p.owner ? "*" : ""}`);

export const Cases = casesObject({
  // canon:mf30tq — Only owners invite to a project, by handle
  // canon:s2acrc — An invited member joins by their own act
  "an owner invites by handle, and the member joins by their own act": async (state) => {
    const { w, project } = await team(state, ["bea", "cy"]);
    refusedWith(await w.act("session:ann", inviteToProject, { project, member: actor("zed") }), "member_absent");
    await w.done("session:fay", deactivateMember, { member: actor("cy"), reason: null });
    refusedWith(await w.act("session:ann", inviteToProject, { project, member: actor("cy") }), "member_inactive");
    await w.done("session:ann", inviteToProject, { project, member: actor("bea") });
    refusedWith(await w.act("session:ann", inviteToProject, { project, member: actor("bea") }), "already_participant");
    refusedWith(await w.act("session:ann", joinProject, { project }), "not_invited");
    await w.done("session:bea", joinProject, { project });
    assert.deepEqual(await membersOf(w, "bea", project), ["ann*", "bea"]);
    refusedWith(await w.act("session:bea", joinProject, { project }), "not_invited");
    refusedWith(await w.act("session:bea", inviteToProject, { project, member: actor("cy") }), "not_an_owner");
  },

  // canon:zjxah4 — Administrators do not touch project participation
  "administrators touch no participation: their sight is never a position": async (state) => {
    const { w, project } = await team(state, ["bea"], "discoverable");
    await w.joined(project, "ann", "bea");
    refusedWith(await w.act("session:fay", inviteToProject, { project, member: actor("bea") }), "not_a_participant");
    refusedWith(
      await w.act("session:fay", removeParticipant, { project, member: actor("bea"), comment: null }),
      "not_a_participant",
    );
    refusedWith(
      await w.act("session:fay", agreeOwner, { project, member: actor("bea"), reason: remark("ok") }),
      "not_a_participant",
    );
    refusedWith(
      await w.act("session:fay", answerRequest, { project, member: actor("bea"), answer: "grant", comment: null }),
      "not_a_participant",
    );
    refusedWith(await w.act("session:fay", joinProject, { project }), "not_a_participant");
  },

  // canon:kt2a2j — A joined member may ask to leave
  // canon:r8gy5z — Only an owner removes a participant
  "asking to leave removes nobody and reaches the owners; an owner removes a participant, readable by every joined one":
    async (state) => {
      const { w, project } = await team(state, ["bea", "cy", "dee"]);
      await w.joined(project, "ann", "bea");
      await w.joined(project, "ann", "dee");
      await w.done("session:ann", inviteToProject, { project, member: actor("cy") });
      refusedWith(await w.act("session:cy", askToLeave, { project, comment: remark("bye") }), "not_joined");
      await w.done("session:bea", askToLeave, { project, comment: remark("moving on") });
      assert.deepEqual(await membersOf(w, "ann", project), ["ann*", "bea", "cy", "dee"]);
      const leaving = async (by: string) =>
        (await w.look(`session:${by}`, participants, { project })).map((p) => [p.member, p.leaving?.comment ?? null]);
      const asked = [
        ["ann", null],
        ["bea", "moving on"],
        ["cy", null],
        ["dee", null],
      ];
      assert.deepEqual(await leaving("ann"), asked, "the owners see the request to leave");
      assert.deepEqual(await leaving("bea"), asked, "the participant sees their own");
      assert.deepEqual(
        (await leaving("dee")).map(([, comment]) => comment),
        [null, null, null, null],
        "another participant does not",
      );
      refusedWith(
        await w.act("session:bea", removeParticipant, { project, member: actor("cy"), comment: null }),
        "not_an_owner",
      );
      refusedWith(
        await w.act("session:ann", removeParticipant, { project, member: actor("ann"), comment: null }),
        "is_owner",
      );
      refusedWith(
        await w.act("session:ann", removeParticipant, { project, member: actor("fay"), comment: null }),
        "not_in_project",
      );
      await w.done("session:ann", removeParticipant, { project, member: actor("bea"), comment: remark("as asked") });
      refusedWith(
        await w.act("session:bea", projectStanding, { project }),
        "project_absent",
        "removal ends sight at once",
      );
      const entry = (await w.look("session:dee", projectHistory, { project })).at(-1);
      assert.deepEqual(entry, {
        kind: "participant_removed",
        member: "bea",
        by: "ann",
        at: "2026-12-21T09:30:00.000Z",
        comment: "as asked",
      });
      // canon:7cvd5p — The skeleton excludes the project's own content and participants
      assert.deepEqual(
        (await w.look("session:cy", projectHistory, { project })).map((e) => e.kind),
        ["sight_set"],
        "an invited member reads no removal",
      );
    },

  // canon:pe4434 — A later owner needs the agreement of every existing owner
  // canon:8xk4ea — Ownership is a set of joined participants
  // canon:nf5aww — Ownership changes are recorded with the deciders and a reason
  "the sole owner adds a second alone; every later owner needs every owner's agreement": async (state) => {
    const { w, project } = await team(state, ["bea", "cy", "dee"]);
    await w.joined(project, "ann", "bea");
    await w.joined(project, "ann", "cy");
    await w.done("session:ann", inviteToProject, { project, member: actor("dee") });
    refusedWith(
      await w.act("session:ann", agreeOwner, { project, member: actor("dee"), reason: remark("ok") }),
      "candidate_not_joined",
    );
    refusedWith(
      await w.act("session:ann", agreeOwner, { project, member: actor("fay"), reason: remark("ok") }),
      "candidate_not_joined",
    );
    assert.deepEqual(await w.done("session:ann", agreeOwner, { project, member: actor("bea"), reason: remark("ok") }), {
      outstanding: [],
      needed: 1,
      done: true,
    });
    assert.deepEqual(await w.done("session:bea", agreeOwner, { project, member: actor("cy"), reason: remark("ok") }), {
      outstanding: ["ann"],
      needed: 2,
      done: false,
    });
    refusedWith(
      await w.act("session:bea", agreeOwner, { project, member: actor("cy"), reason: remark("ok") }),
      "already_endorsed",
    );
    assert.deepEqual(await w.done("session:ann", agreeOwner, { project, member: actor("cy"), reason: remark("ok") }), {
      outstanding: [],
      needed: 2,
      done: true,
    });
    assert.deepEqual(await membersOf(w, "cy", project), ["ann*", "bea*", "cy*", "dee"]);
    const history = await w.look("session:cy", projectHistory, { project });
    assert.deepEqual(
      history.flatMap((e) => (e.kind === "owner_added" ? [[e.member, e.deciders, e.reason]] : [])),
      [
        ["bea", ["ann"], "ok"],
        ["cy", ["ann", "bea"], "ok"],
      ],
    );
  },

  // canon:bwh1tx — Removing an owner takes a majority of all owners
  // canon:1yhsmv — Removing ownership leaves the person a participant
  "removing an owner takes a majority of all owners, the target counted and not voting": async (state) => {
    const { w, project } = await team(state, ["bea", "cy", "dee"]);
    for (const handle of ["bea", "cy", "dee"]) await w.joined(project, "ann", handle);
    await w.done("session:ann", agreeOwner, { project, member: actor("bea"), reason: remark("ok") });
    await w.done("session:ann", agreeOwner, { project, member: actor("cy"), reason: remark("ok") });
    await w.done("session:bea", agreeOwner, { project, member: actor("cy"), reason: remark("ok") });
    const vote = (by: string) =>
      w.act(`session:${by}`, voteOwnerRemoval, { project, member: actor("cy"), reason: remark(`${by}`) });
    refusedWith(await vote("cy"), "target_cannot_vote");
    refusedWith(await vote("dee"), "not_an_owner");
    refusedWith(
      await w.act("session:ann", voteOwnerRemoval, { project, member: actor("dee"), reason: remark("r") }),
      "not_in_project",
    );
    assert.ok((await vote("ann")).ok);
    refusedWith(await vote("ann"), "already_voted");
    const carried = await vote("bea");
    assert.deepEqual(carried.ok && carried.value.written, { outstanding: [], needed: 2, done: true });
    assert.deepEqual(await membersOf(w, "cy", project), ["ann*", "bea*", "cy", "dee"]);
    const removed = (await w.look("session:cy", projectHistory, { project })).at(-1);
    assert.deepEqual(removed, {
      kind: "owner_removed",
      member: "cy",
      deciders: ["ann", "bea"],
      at: "2026-12-21T09:30:00.000Z",
      reason: "ann",
    });
  },

  // canon:bwh1tx — Removing an owner takes a majority of all owners
  "with exactly two owners, both must agree, the target too": async (state) => {
    const { w, project } = await team(state, ["bea"]);
    await w.joined(project, "ann", "bea");
    await w.done("session:ann", agreeOwner, { project, member: actor("bea"), reason: remark("ok") });
    const first = await w.done("session:ann", voteOwnerRemoval, { project, member: actor("bea"), reason: remark("r") });
    assert.deepEqual(first, { outstanding: ["bea"], needed: 2, done: false });
    const second = await w.done("session:bea", voteOwnerRemoval, {
      project,
      member: actor("bea"),
      reason: remark("ok"),
    });
    assert.deepEqual(second, { outstanding: [], needed: 2, done: true });
    assert.deepEqual(await membersOf(w, "ann", project), ["ann*", "bea"]);
    refusedWith(
      await w.act("session:ann", voteOwnerRemoval, { project, member: actor("ann"), reason: remark("r") }),
      "target_cannot_vote",
      "a sole owner is the target and does not vote",
    );
  },

  // canon:vykhy2 — The last owner may not leave
  "an owner who is not the last may leave the project": async (state) => {
    const { w, project } = await team(state, ["bea"]);
    refusedWith(await w.act("session:ann", leaveAsOwner, { project }), "last_owner");
    await w.joined(project, "ann", "bea");
    refusedWith(await w.act("session:bea", leaveAsOwner, { project }), "not_an_owner");
    await w.done("session:ann", agreeOwner, { project, member: actor("bea"), reason: remark("ok") });
    await w.done("session:ann", leaveAsOwner, { project });
    assert.deepEqual(await membersOf(w, "bea", project), ["bea*"]);
    const left = (await w.look("session:bea", projectHistory, { project })).at(-1);
    assert.deepEqual(left, {
      kind: "owner_left",
      member: "ann",
      deciders: ["ann"],
      at: "2026-12-21T09:30:00.000Z",
      reason: null,
    });
  },

  // canon:wpe044 — An administrator may add one owner when every owner is inactive
  // canon:vabm8t — The rescue needs every owner inactive, never just one
  "an administrator adds one owner only when every owner is inactive, replacing nobody": async (state) => {
    const { w, project } = await team(state, ["bea", "cy"]);
    await w.joined(project, "ann", "bea");
    await w.done("session:ann", agreeOwner, { project, member: actor("bea"), reason: remark("ok") });
    const rescue = (member: string) =>
      w.act("session:fay", rescueProject, { project, member: actor(member), reason: remark("stranded") });
    refusedWith(await rescue("cy"), "owners_active");
    await w.done("session:fay", deactivateMember, { member: actor("ann"), reason: null });
    refusedWith(await rescue("cy"), "owners_active", "one owner inactive is not every owner");
    await w.done("session:fay", deactivateMember, { member: actor("bea"), reason: null });
    refusedWith(await rescue("zed"), "member_absent");
    refusedWith(
      await w.act("session:cy", rescueProject, { project, member: actor("cy"), reason: remark("r") }),
      "not_an_administrator",
    );
    refusedWith(
      await w.act("session:fay", rescueProject, { project: NOWHERE, member: actor("cy"), reason: remark("r") }),
      "project_absent",
    );
    await w.done("session:fay", deactivateMember, { member: actor("cy"), reason: null });
    refusedWith(await rescue("cy"), "member_inactive");
    await w.done("session:fay", reactivateMember, { member: actor("cy") });
    assert.deepEqual(
      await w.done("session:fay", rescueProject, { project, member: actor("cy"), reason: remark("stranded") }),
      {
        project,
        member: "cy",
      },
    );
    assert.deepEqual(await membersOf(w, "cy", project), ["ann*", "bea*", "cy*"]);
    assert.equal((await w.look("session:cy", projectStanding, { project })).sight, "hidden");
    const rescued = (await w.look("session:cy", projectHistory, { project })).at(-1);
    assert.deepEqual(rescued, {
      kind: "rescued",
      member: "cy",
      by: "fay",
      at: "2026-12-21T09:30:00.000Z",
      reason: "stranded",
    });
  },

  // canon:bwh1tx — Removing an owner takes a majority of all owners
  // canon:nf5aww — Ownership changes are recorded with the deciders and a reason
  "an ownership vote counts only the owners as they stand": async (state) => {
    const { w, project } = await team(state, ["o2", "o3", "o4"]);
    for (const handle of ["o2", "o3", "o4"]) await w.joined(project, "ann", handle);
    for (const handle of ["o2", "o3", "o4"]) {
      const owners = (await w.look("session:ann", participants, { project })).filter((p) => p.owner);
      for (const owner of owners)
        await w.done(`session:${owner.member}`, agreeOwner, { project, member: actor(handle), reason: remark("ok") });
    }
    const vote = (by: string, target: string) =>
      w.done(`session:${by}`, voteOwnerRemoval, { project, member: actor(target), reason: remark(by) });
    await vote("ann", "o4");
    for (const by of ["o2", "o3", "o4"]) await vote(by, "ann");
    assert.deepEqual(await membersOf(w, "o2", project), ["ann", "o2*", "o3*", "o4*"]);
    assert.deepEqual(await vote("o2", "o4"), { outstanding: ["o3"], needed: 2, done: false }, "ann's vote is gone");
    assert.deepEqual(await membersOf(w, "o2", project), ["ann", "o2*", "o3*", "o4*"]);
    assert.deepEqual(await vote("o3", "o4"), { outstanding: [], needed: 2, done: true });
    const removed = (await w.look("session:o2", projectHistory, { project })).at(-1);
    assert.ok(removed?.kind === "owner_removed");
    assert.deepEqual(removed.deciders, ["o2", "o3"]);
  },

  // canon:4f53bk — Sight is asked before position
  "a participant asking to join a hidden project is told they already take part": async (state) => {
    const { w, project } = await team(state, ["bea"]);
    await w.done("session:ann", inviteToProject, { project, member: actor("bea") });
    refusedWith(await w.act("session:bea", requestToJoin, { project, comment: null }), "already_participant");
    refusedWith(await w.act("session:ann", requestToJoin, { project, comment: null }), "already_participant");
    refusedWith(await w.act("session:fay", requestToJoin, { project, comment: null }), "project_absent");
  },

  // canon:wg6fqw — A member's own hidden project is made as their own at creation, admits no one else, and is never rescued
  "a member's own project admits no invitation, is never made discoverable, and is never rescued": async (state) => {
    const { w } = await team(state, ["cy"]);
    const create = (name: string, sight: "hidden" | "discoverable" | null, own: unknown) =>
      w.act("session:ann", createProject, { name: name as ProjectName, sight, own: own as boolean });
    refusedWith(await create("Mine", "discoverable", true), "own_project");
    refusedWith(await create("Mine", null, "yes"), "arguments_malformed");
    const own = (value(await create("Mine", null, true)) as { readonly written: { readonly project: ProjectId } })
      .written.project;
    refusedWith(await w.act("session:ann", inviteToProject, { project: own, member: actor("cy") }), "own_project");
    refusedWith(
      await w.act("session:ann", setProjectSight, { project: own, sight: "discoverable", reason: null }),
      "own_project",
    );
    await w.done("session:ann", setProjectSight, { project: own, sight: "hidden", reason: null });
    await w.done("session:fay", deactivateMember, { member: actor("ann"), reason: null });
    refusedWith(
      await w.act("session:fay", rescueProject, { project: own, member: actor("cy"), reason: remark("r") }),
      "rescue_barred",
    );
    assert.deepEqual(await w.look("session:fay", participants, { project: own }), [
      { member: "ann", owner: true, joined: true, leaving: null },
    ]);
  },

  // canon:wg6fqw — A member's own hidden project is made as their own at creation, admits no one else, and is never rescued
  // canon:wpe044 — An administrator may add one owner when every owner is inactive
  "a hidden project with one owner that was not made as its member's own is rescued": async (state) => {
    const { w, project } = await team(state, ["cy"]);
    await w.done("session:fay", deactivateMember, { member: actor("ann"), reason: null });
    await w.done("session:fay", rescueProject, { project, member: actor("cy"), reason: remark("stranded") });
    assert.deepEqual(await membersOf(w, "cy", project), ["ann*", "cy*"]);
  },

  // canon:cecz6q — A member may ask to join a discoverable project
  // canon:ekw4sp — An owner grants or declines a request; administrators answer none
  // canon:q00jv7 — Requests and their answers are recorded and never edited
  // canon:v1bks5 — A requester may withdraw, and ask again
  // canon:s2acrc — An invited member joins by their own act
  "a member asks to join a discoverable project, one request at a time; a grant invites, never joins": async (
    state,
  ) => {
    const { w, project } = await team(state, ["bea", "cy"], "discoverable");
    const ask = (by: string) => w.act(`session:${by}`, requestToJoin, { project, comment: remark("please") });
    refusedWith(await ask("ann"), "already_participant");
    await w.done("session:bea", requestToJoin, { project, comment: remark("please") });
    refusedWith(await ask("bea"), "request_open");
    await w.done("session:bea", withdrawRequest, { project });
    refusedWith(await w.act("session:bea", withdrawRequest, { project }), "request_absent");
    await w.done("session:bea", requestToJoin, { project, comment: null });
    refusedWith(
      await w.act("session:ann", answerRequest, { project, member: actor("cy"), answer: "grant", comment: null }),
      "request_absent",
    );
    await w.done("session:ann", answerRequest, {
      project,
      member: actor("bea"),
      answer: "decline",
      comment: remark("not now"),
    });
    await w.done("session:bea", requestToJoin, { project, comment: remark("again") });
    assert.deepEqual(
      await w.done("session:ann", answerRequest, { project, member: actor("bea"), answer: "grant", comment: null }),
      { project, member: "bea", answer: "grant" },
    );
    assert.equal((await w.look("session:bea", projectStanding, { project })).position, "invited");
    const requests = await w.look("session:ann", joinRequests, { project });
    assert.deepEqual(
      requests.map((r) => [r.member, r.comment, r.state, r.answeredBy, r.answerComment]),
      [
        ["bea", "please", "withdrawn", null, null],
        ["bea", null, "declined", "ann", "not now"],
        ["bea", "again", "granted", "ann", null],
      ],
    );
  },

  // canon:qq5bb0 — A grant is refused when the requester is inactive or already a participant
  // canon:nsxcqf — A project whose owners are all inactive still records requests
  "a grant is refused, the request left open, when the requester is inactive or already a participant": async (
    state,
  ) => {
    const { w, project } = await team(state, ["bea", "cy"], "discoverable");
    await w.done("session:bea", requestToJoin, { project, comment: null });
    await w.done("session:cy", requestToJoin, { project, comment: null });
    await w.done("session:ann", inviteToProject, { project, member: actor("bea") });
    refusedWith(
      await w.act("session:ann", answerRequest, { project, member: actor("bea"), answer: "grant", comment: null }),
      "already_participant",
    );
    await w.done("session:fay", deactivateMember, { member: actor("cy"), reason: null });
    refusedWith(
      await w.act("session:ann", answerRequest, { project, member: actor("cy"), answer: "grant", comment: null }),
      "member_inactive",
    );
    const states = (await w.look("session:ann", joinRequests, { project })).map((r) => r.state);
    assert.deepEqual(states, ["open", "open"]);
    await w.member("dee");
    await w.done("session:fay", deactivateMember, { member: actor("ann"), reason: null });
    await w.done("session:dee", requestToJoin, { project, comment: null });
    assert.deepEqual(
      (await w.look("session:dee", joinRequests, { project })).map((r) => r.state),
      ["open"],
    );
  },

  // canon:2b29eh — A request is seen by the requester, the owners and administrators
  // canon:tzf9fq — Setting a project hidden lapses every open request
  "requests are seen by the requester, the owners and administrators; hiding lapses them, the requester keeping theirs":
    async (state) => {
      const { w, project } = await team(state, ["bea", "cy", "dee"], "discoverable");
      await w.joined(project, "ann", "dee");
      await w.done("session:bea", requestToJoin, { project, comment: null });
      await w.done("session:cy", requestToJoin, { project, comment: null });
      const who = async (by: string) => (await w.look(`session:${by}`, joinRequests, { project })).map((r) => r.member);
      assert.deepEqual(await who("ann"), ["bea", "cy"]);
      assert.deepEqual(await who("fay"), ["bea", "cy"]);
      assert.deepEqual(await who("bea"), ["bea"]);
      assert.deepEqual(await who("dee"), []);
      await w.member("eve");
      refusedWith(await w.act("session:eve", joinRequests, { project }), "not_a_participant");
      await w.done("session:ann", setProjectSight, { project, sight: "hidden", reason: null });
      assert.deepEqual(
        (await w.look("session:bea", joinRequests, { project })).map((r) => r.state),
        ["lapsed"],
      );
      refusedWith(await w.act("session:bea", requestToJoin, { project, comment: null }), "project_absent");
      refusedWith(await w.act("session:bea", withdrawRequest, { project }), "request_absent");
      refusedWith(await w.act("session:eve", withdrawRequest, { project }), "project_absent");
    },

  // canon:d4my3b — What an act needs is published as the refusals its own checks find on the object as it stands
  "what each act on a project needs is published for the caller, as its own check finds it": async (state) => {
    const { w, project } = await team(state, ["bea"], "discoverable");
    const needs = async (credential: string) => {
      const answer = await w.door({ target: { kind: "project", id: project }, credential });
      assert.ok(answer.ok);
      const acts = answer.value as readonly { op: { name: string }; refusals: readonly { code: string }[] }[];
      return Object.fromEntries(acts.map((act) => [act.op.name, act.refusals.map((r) => r.code).join(",")]));
    };
    const bea = await needs("session:bea");
    assert.equal(bea.set_project_sight, "not_a_participant");
    assert.equal(bea.request_to_join, "");
    assert.equal(bea.join_project, "not_a_participant");
    const ann = await needs("session:ann");
    assert.equal(ann.set_project_sight, "");
    assert.equal(ann.request_to_join, "already_participant");
    assert.equal(ann.fork_project, "");
    assert.equal(ann.rescue_project, "not_an_administrator");
    assert.equal((await needs("session:fay")).rescue_project, "owners_active");
  },
});
