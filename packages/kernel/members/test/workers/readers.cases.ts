// The readers the members' package gives others, in workerd: who keeps custody, whether the caller is the founder, and
// whether a member is active or contributes, and their cover.
import assert from "node:assert/strict";
import { casesObject } from "@civicsmith/workers-test/cases";
import {
  activeMemberReader,
  coverReader,
  custodyReader,
  deactivateMember,
  endorseAdministrator,
  founderReader,
  memberContributesReader,
  reactivateMember,
  setCapabilities,
  stepDown,
} from "../../contract.ts";
import { actor, world } from "./support.ts";

export const Cases = casesObject({
  "custody is read as it stands: the active administrators, and the founder, who may administer no longer": async (
    state,
  ) => {
    const w = world(state);
    const custody = custodyReader(w.root);
    assert.deepEqual(custody(), { administrators: [], founder: null }, "before the claim");
    await w.founded();
    await w.member("gus");
    assert.deepEqual(custody(), { administrators: ["fay"], founder: "fay" });
    await w.done("session:fay", endorseAdministrator, { candidate: { member: actor("gus") } });
    assert.deepEqual(custody(), { administrators: ["fay", "gus"], founder: "fay" });
    await w.done("session:fay", stepDown, {});
    assert.deepEqual(custody(), { administrators: ["gus"], founder: "fay" });
    await w.done("session:gus", deactivateMember, { member: actor("fay"), reason: null });
    assert.deepEqual(custody(), { administrators: ["gus"], founder: null });
  },

  // canon:6xms4q — Every signed-in member may see what the governor is holding; among signed-in people only the founder changes an appetite
  "only the founder's own active session is the founder": async (state) => {
    const w = world(state);
    await w.founded();
    await w.member("gus");
    await w.done("session:fay", endorseAdministrator, { candidate: { member: actor("gus") } });
    const founder = founderReader(w.root);
    const fay = await w.admit("session:fay");
    assert.equal(founder(fay), true);
    for (const credential of ["session:gus", "ai:fay", "bare:fay", "away:fay", "operator", "scheduler", undefined])
      assert.equal(founder(await w.admit(credential)), false, credential);
    await w.done("session:fay", stepDown, {});
    assert.equal(founder(fay), true, "whether or not she administers");
    await w.done("session:gus", deactivateMember, { member: actor("fay"), reason: null });
    assert.equal(founder(fay), false);
  },

  // canon:zk9t2b — When the member behind a watch or a sweep leaves the team, it pauses until another member takes it over
  "a member is active until deactivated and again once back, and a handle nobody holds is never active": async (
    state,
  ) => {
    const w = world(state);
    await w.founded();
    await w.member("bea");
    const active = activeMemberReader(w.root);
    assert.deepEqual([active(actor("bea")), active(actor("nobody"))], [true, false]);
    await w.done("session:fay", deactivateMember, { member: actor("bea"), reason: null });
    assert.equal(active(actor("bea")), false);
    await w.done("session:fay", reactivateMember, { member: actor("bea") });
    assert.equal(active(actor("bea")), true);
  },

  // canon:0mywrp — Only administrators, and the member themselves, see cover and handle together
  "the reader of covers answers what an administrator gave, a deactivated member's too, and nothing for no member":
    async (state) => {
      const w = world(state);
      await w.founded();
      await w.member("bea");
      const cover = coverReader(w.root);
      assert.deepEqual([cover(actor("bea")), cover(actor("nobody"))], ["cover of bea", null]);
      await w.done("session:fay", deactivateMember, { member: actor("bea"), reason: null });
      assert.equal(cover(actor("bea")), "cover of bea");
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
});
