// What a deactivation pauses, in workerd: shown first, within what the caller may see, and answered by the act.
import assert from "node:assert/strict";
import type { Id } from "@civicsmith/kernel-grammar";
import { casesObject } from "@civicsmith/workers-test/cases";
import {
  deactivateMember,
  endorseAdministrator,
  memberFacts,
  memberPauses,
  type PausesSeen,
  registerConfidentialReader,
  registerPauseReader,
} from "../../contract.ts";
import { actor, refusedWith, value, world } from "./support.ts";

const WATCH = "WTCH-2026-aaaaaaaaaaaaaaaa" as Id<string>;
const SWEEP = "SWEP-2026-bbbbbbbbbbbbbbbb" as Id<string>;
const FENCED = "SWEP-2026-cccccccccccccccc" as Id<string>;
const OPEN = "PROJ-2026-dddddddddddddddd" as Id<string>;
const HIDDEN = "PROJ-2026-eeeeeeeeeeeeeeee" as Id<string>;
const member = actor("bea");

async function team(state: DurableObjectState, options: Parameters<typeof world>[1] = {}) {
  const w = world(state, options);
  await w.founded();
  await w.member("ann", ["contribute", "create_projects"]);
  await w.member("bea");
  const deactivate = (seen?: PausesSeen | null, credential = "session:fay") =>
    w.act(credential, deactivateMember, seen === undefined ? { member, reason: null } : { member, reason: null, seen });
  const active = async () => (await w.look("session:ann", memberFacts, { member })).active;
  return { w, deactivate, active };
}

export const Cases = casesObject({
  // canon:zk9t2b — When the member behind a watch or a sweep leaves the team, it pauses until another member takes it over
  "whoever deactivates a member is first shown what will pause, and the act answers it": async (state) => {
    const { w, deactivate, active } = await team(state);
    w.sees.set("fay", [OPEN]);
    w.behind.watch = async () => [{ ref: WATCH, project: null }];
    w.behind.sweep = async () => [{ ref: SWEEP, project: OPEN }];
    refusedWith(await deactivate(), "pauses_unseen", "nothing given back");
    refusedWith(await deactivate(null), "pauses_unseen");
    refusedWith(await deactivate("made up" as PausesSeen), "pauses_unseen");
    assert.equal(await active(), true);
    const shown = await w.look("session:fay", memberPauses, { member });
    assert.deepEqual(shown, {
      items: [
        { kind: "sweep", ref: SWEEP, project: OPEN },
        { kind: "watch", ref: WATCH, project: null },
      ],
      withheld: false,
      unread: [],
      confidential: 0,
      seen: shown.seen,
    });
    assert.ok(w.asked.every((one) => one === member));
    assert.deepEqual(await w.done("session:fay", deactivateMember, { member, reason: null, seen: shown.seen }), {
      member,
      pauses: shown,
    });
    assert.equal(await active(), false);
  },

  "what was shown no longer serves once what pauses has changed, nor for another member": async (state) => {
    const { w, deactivate } = await team(state);
    w.behind.watch = async () => [{ ref: WATCH, project: null }];
    const { seen: anns } = await w.look("session:fay", memberPauses, { member: actor("ann") });
    refusedWith(await deactivate(anns), "pauses_unseen");
    const { seen } = await w.look("session:fay", memberPauses, { member });
    w.behind.sweep = async () => [{ ref: SWEEP, project: null }];
    refusedWith(await deactivate(seen), "pauses_unseen");
    const { seen: now } = await w.look("session:fay", memberPauses, { member });
    assert.ok((await deactivate(now)).ok);
  },

  // canon:nvzqqy — Of a hidden project, an administrator sees only its existence, name and owners
  // canon:m3nb22 — A count is a disclosure
  "what pauses in a project the caller cannot see in full is withheld without its id, its project or a count": async (
    state,
  ) => {
    const { w, deactivate } = await team(state);
    w.sees.set("fay", [OPEN]);
    w.behind.sweep = async () => [{ ref: FENCED, project: HIDDEN }];
    refusedWith(await deactivate(), "pauses_unseen", "that something is withheld is shown first too");
    const one = await w.look("session:fay", memberPauses, { member });
    assert.deepEqual([one.items, one.withheld], [[], true]);
    w.behind.sweep = async () => [
      { ref: FENCED, project: HIDDEN },
      { ref: SWEEP, project: HIDDEN },
    ];
    assert.deepEqual(await w.look("session:fay", memberPauses, { member }), one, "a second changes nothing shown");
    // canon:xtkpkf — The operator's bearer token reaches the ops as the operator's class
    const all = await w.look("operator", memberPauses, { member });
    assert.deepEqual([all.items.map((item) => item.ref), all.withheld], [[SWEEP, FENCED], false]);
    refusedWith(await deactivate(one.seen, "operator"), "pauses_unseen", "each caller gives back what they were shown");
    assert.ok((await deactivate(all.seen, "operator")).ok);
  },

  "until each kind has its reader nobody is deactivated, and a kind has one reader": async (state) => {
    const { w, deactivate, active } = await team(state, { pauses: ["watch"] });
    refusedWith(await w.act("session:fay", memberPauses, { member }), "pauses_unready");
    refusedWith(await deactivate(), "pauses_unready");
    refusedWith(await deactivate(null, "operator"), "pauses_unready");
    assert.equal(await active(), true);
    refusedWith(
      registerPauseReader(w.root, "watch", async () => []),
      "pause_reader_registered",
    );
    assert.ok(registerPauseReader(w.root, "sweep", async () => []).ok);
    assert.ok((await deactivate()).ok, "nothing pauses, so nothing need be shown");
  },

  // canon:zfxwwe — A member who is leaving hands off the confidential material they hold first, since otherwise nobody can open it
  // canon:m3nb22 — A count is a disclosure
  "whoever deactivates a member is first shown how much they hold in confidence, as a count, which keeps nobody in":
    async (state) => {
      const { w, deactivate, active } = await team(state);
      w.holds.confidential = async () => 2;
      refusedWith(await deactivate(), "pauses_unseen");
      const shown = await w.look("session:fay", memberPauses, { member });
      assert.deepEqual([shown.items, shown.withheld, shown.unread, shown.confidential], [[], false, [], 2]);
      w.holds.confidential = async () => 3;
      refusedWith(await deactivate(shown.seen), "pauses_unseen", "it holds more now");
      for (const unreadable of [async () => null, async () => -1, () => Promise.reject(new Error("out of reach"))]) {
        w.holds.confidential = unreadable;
        assert.equal((await w.look("session:fay", memberPauses, { member })).confidential, null);
        refusedWith(await deactivate(), "pauses_unseen", "that it cannot be told is shown first too");
      }
      const { seen } = await w.look("session:fay", memberPauses, { member });
      assert.equal(await active(), true);
      assert.ok((await deactivate(seen)).ok);
    },

  // canon:zfxwwe — A member who is leaving hands off the confidential material they hold first, since otherwise nobody can open it
  "until what members hold in confidence has its reader nobody is deactivated, and there is one": async (state) => {
    const { w, deactivate } = await team(state, { confidential: false });
    refusedWith(await w.act("session:fay", memberPauses, { member }), "pauses_unready");
    refusedWith(await deactivate(), "pauses_unready");
    value(registerConfidentialReader(w.root, async () => 0));
    refusedWith(
      registerConfidentialReader(w.root, async () => 0),
      "confidential_reader_registered",
    );
    assert.ok((await deactivate()).ok);
  },

  "what cannot be read is said to be unread, and does not keep the member in once that is shown": async (state) => {
    const { w, deactivate } = await team(state);
    w.behind.watch = async () => null;
    w.behind.sweep = async () => {
      throw new Error("the sweeps cannot be reached");
    };
    refusedWith(await deactivate(), "pauses_unseen");
    const shown = await w.look("session:fay", memberPauses, { member });
    assert.deepEqual([shown.items, shown.withheld, shown.unread], [[], false, ["watch", "sweep"]]);
    assert.ok((await deactivate(shown.seen)).ok);
  },

  // canon:zk9t2b — When the member behind a watch or a sweep leaves the team, it pauses until another member takes it over
  "a watch that begins while the sweeps are read is shown before the member is deactivated": async (state) => {
    const { w, deactivate, active } = await team(state);
    w.behind.sweep = async () => {
      w.behind.watch = async () => [{ ref: WATCH, project: null }];
      return [];
    };
    refusedWith(await deactivate(), "pauses_unseen");
    assert.equal(await active(), true);
    const { seen } = await w.look("session:fay", memberPauses, { member });
    const answer = await w.done("session:fay", deactivateMember, { member, reason: null, seen });
    assert.deepEqual(answer.pauses.items, [{ kind: "watch", ref: WATCH, project: null }]);
  },

  "a deactivation judges its caller and the member again after what pauses is read": async (state) => {
    const { w, deactivate, active } = await team(state);
    w.behind.watch = async () => {
      w.behind.watch = async () => [];
      await w.done("session:fay", endorseAdministrator, { candidate: { member } });
      return [];
    };
    refusedWith(await deactivate(), "administrator_needs_vote");
    assert.equal(await active(), true);
  },

  "what pauses is shown to an administrator's session and the operator, of a member who exists": async (state) => {
    const { w } = await team(state);
    refusedWith(await w.act("session:ann", memberPauses, { member }), "not_an_administrator");
    refusedWith(await w.act("bare:fay", memberPauses, { member }), "not_a_session");
    refusedWith(await w.act("session:fay", memberPauses, { member: actor("nobody") }), "member_absent");
    const asked = (op: string, args: object) => w.door({ op, args, credential: "session:fay" });
    refusedWith(await asked("member_pauses", {}), "arguments_malformed");
    refusedWith(await asked("deactivate_member", { member, reason: null, seen: 5 }), "arguments_malformed");
    assert.deepEqual(w.asked, []);
  },
});
