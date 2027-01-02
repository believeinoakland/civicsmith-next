// What an administrator's or the founder's sight says of the projects that they see and haven't joined: only read, until
// they join and once they are out again; and where such a caller stands in one by its sight alone.
import assert from "node:assert/strict";
import { joinedOf } from "@civicsmith/kernel-ops";
import { casesObject } from "@civicsmith/workers-test/cases";
import { projectStanding, removeParticipant } from "../../contract.ts";
import { actor, world } from "./support.ts";

export const Cases = casesObject({
  // canon:cpep47 — Administrators and the founder see every discoverable project in full
  // canon:72kdx3 — A member who receives material in confidence may limit the material itself to named projects, and may share it with more projects or open it to the team later
  // canon:w62e6h — Sight is never stale: removing a participant takes effect on their next call
  "a project that an administrator hasn't joined is only read, until they join and once they are out again": async (
    state,
  ) => {
    const w = world(state);
    await w.founded();
    await w.member("ann", ["contribute", "create_projects"]);
    const open = await w.project("ann", "Open", "discoverable");
    const hidden = await w.project("ann", "Hidden", null);
    const own = await w.project("fay", "Own", null);
    const sight = async (credential: string) => (await w.admit(credential)).sight;
    const both = { projects: [open, own].sort(), skeleton: [], administers: true };
    for (const credential of ["session:fay", "away:fay"])
      assert.deepEqual(await sight(credential), { ...both, readsOnly: [open] }, credential);
    assert.deepEqual(joinedOf(await sight("session:fay")), [own]);
    const anns = { projects: [open, hidden].sort(), skeleton: [], administers: false };
    assert.deepEqual(await sight("session:ann"), anns, "a member who has joined all that they see only reads none");

    await w.joined(open, "ann", "fay");
    assert.deepEqual(await sight("session:fay"), both);
    await w.done("session:ann", removeParticipant, { project: open, member: actor("fay"), comment: null });
    assert.deepEqual(await sight("session:fay"), { ...both, readsOnly: [open] });
  },

  // canon:9vkpjy — Every act on a project checks the actor's own position
  // canon:4f53bk — Sight is asked before position
  "by its sight alone a caller is uninvited in a project that it only reads, and joined in one that it has joined":
    async (state) => {
      const w = world(state);
      await w.founded();
      await w.member("ann", ["contribute", "create_projects"]);
      const open = await w.project("ann", "Open", "discoverable");
      const own = await w.project("fay", "Own", null);
      const standing = async (project: typeof open) => {
        const { position, sight, active } = await w.look("bare:fay", projectStanding, { project });
        return [position, sight, active];
      };
      assert.deepEqual(await standing(open), ["uninvited", "discoverable", true]);
      assert.deepEqual(await standing(own), ["joined", "hidden", true]);
    },
});
