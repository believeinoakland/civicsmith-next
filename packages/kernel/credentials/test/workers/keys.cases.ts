// Signing keys through credentials' ops in workerd: registering, revoking and approving, the roster, and whether a
// signature under a key would be accepted now.
import assert from "node:assert/strict";
import { deviceKeyOf, type SshPublicKey } from "@civicsmith/found-signatures";
import {
  agreeOwner,
  type Cover,
  createProject,
  deactivateMember,
  inviteMember,
  type ProjectId,
  type ProjectName,
  projectReader,
  type Remark,
  reactivateMember,
} from "@civicsmith/kernel-authority";
import { casesObject } from "@civicsmith/workers-test/cases";
import {
  type KeyEntry,
  keyRoster,
  keyStanding,
  ownerKeyReader,
  pendingKeysReader,
  registerMemberKey,
  registerOwnKey,
  revokeOwnKey,
  type SigningKey,
  setKeyStatus,
} from "../../contract.ts";
import { actor, keyFor, OPERATOR_TOKEN, refusedWith, world } from "./support.ts";

const brief = (entry: KeyEntry) => [entry.member, entry.status, entry.accepted, entry.why];

export const Cases = casesObject({
  // canon:tsdy52 — The team's public page lists its owners' public signing keys, without names
  "the owners' keys are those accepted now of who owns a project asked about, once each and in no telling order":
    async (state) => {
      const w = world(state);
      const fay = await w.founded();
      const ann = await w.member("ann", fay);
      const bob = await w.member("bob", fay);
      const shared = await w.project(fay, "Shared");
      const own = await w.project(fay, "Own");
      await w.joined(shared, fay, "ann", ann);
      await w.joined(shared, fay, "bob", bob);
      await w.done(fay, agreeOwner, { project: shared, member: actor("ann"), reason: "shares the work" as Remark });
      const registered: readonly (readonly [string, string, number])[] = [
        [fay, "fay", 9],
        [ann, "ann", 5],
        [ann, "ann", 1],
        [bob, "bob", 3],
      ];
      for (const [session, member, seed] of registered) {
        await w.done(session, registerOwnKey, { key: keyFor(seed) });
        await w.done(fay, setKeyStatus, { member: actor(member), key: keyFor(seed), status: "approved" });
      }
      await w.done(ann, registerOwnKey, { key: keyFor(7) });
      const { owners, revoked } = ownerKeyReader(w.started.root, projectReader(w.authority.root));
      const of = (...seeds: readonly number[]) => seeds.map(keyFor).sort();
      const nowhere = "PROJ-2026-zzzzzzzzzzzzzzzz" as ProjectId;
      assert.deepEqual(owners([shared, own]), of(1, 5, 9), "never a participant's, nor one waiting for approval");
      assert.deepEqual(owners([own, nowhere]), of(9));
      assert.deepEqual([owners([]), owners([nowhere])], [[], []]);
      const hidden = await w.done(fay, createProject, { name: "Hidden" as ProjectName, sight: "hidden" });
      assert.deepEqual(owners([hidden.project]), of(9), "its holder, not this, leaves out what never published");

      const standing = (seed: number) => revoked(keyFor(seed) as string as SshPublicKey);
      await w.done(ann, revokeOwnKey, { key: keyFor(5) });
      assert.deepEqual(owners([shared]), of(1, 9));
      await w.done(fay, deactivateMember, { member: actor("ann"), reason: null });
      assert.deepEqual(owners([shared]), of(9));
      assert.deepEqual([standing(5), standing(1), standing(7), standing(8)], [true, false, false, null]);
    },

  // canon:t9ncqh — A signing key is registered only to an enrolled, active member
  // canon:a2zz5p — The roster of keys says whether each key's signature would be accepted now
  "a member registers their own key, pending an administrator's approval, and every administrator reads it": async (
    state,
  ) => {
    const w = world(state);
    const fay = await w.founded();
    const ann = await w.member("ann", fay);
    const entry = await w.done(ann, registerOwnKey, { key: keyFor(1) });
    assert.deepEqual(
      { ...entry },
      {
        key: keyFor(1),
        kind: "personal",
        member: "ann",
        status: "pending",
        registeredBy: "ann",
        at: new Date(w.clock.now()).toISOString(),
        accepted: false,
        why: "key_pending",
      },
    );
    assert.deepEqual((await w.look(fay, keyRoster, { member: null })).map(brief), [
      ["ann", "pending", false, "key_pending"],
    ]);
    const line = `ssh-ed25519 ${keyFor(2)} ann@laptop`;
    assert.equal((await w.done(ann, registerOwnKey, { key: line })).key, keyFor(2), "a key line reads as its key");
  },

  // canon:pgs9qk — An owner signs in their own browser, with a registered key, as a deliberate act
  "a device's key is registered, approved and accepted as a personal one is, and the roster says which it is": async (
    state,
  ) => {
    const w = world(state);
    const fay = await w.founded();
    const ann = await w.member("ann", fay);
    const spki = new Uint8Array(91);
    spki.set([0x30, 0x59, 0x30, 0x13, 0x06, 0x07, 0x2a, 0x86, 0x48, 0xce, 0x3d, 0x02, 0x01, 0x06, 0x08, 0x2a]);
    spki.set([0x86, 0x48, 0xce, 0x3d, 0x03, 0x01, 0x07, 0x03, 0x42, 0x00, 0x04], 16);
    const key = String(deviceKeyOf(spki, "oversight.example.org")) as SigningKey;
    await w.done(ann, registerOwnKey, { key });
    await w.done(ann, registerOwnKey, { key: keyFor(1) });
    for (const one of [key, keyFor(1)])
      await w.done(fay, setKeyStatus, { member: actor("ann"), key: one, status: "approved" });
    assert.deepEqual(
      (await w.look(ann, keyRoster, { member: null })).map((entry) => [entry.kind, entry.accepted]).sort(),
      [
        ["device", true],
        ["personal", true],
      ],
    );
  },

  "a key of neither kind, or one already held by anyone in any state, is refused, writing nothing": async (state) => {
    const w = world(state);
    const fay = await w.founded();
    const ann = await w.member("ann", fay);
    const bob = await w.member("bob", fay);
    await w.done(bob, registerOwnKey, { key: keyFor(1) });
    await w.done(ann, registerOwnKey, { key: keyFor(2) });
    await w.done(ann, revokeOwnKey, { key: keyFor(2) });
    const before = w.snapshot();
    for (const key of [7, "", "not a key", "AAAA", `ssh-rsa ${keyFor(3)}`, btoa("ssh-ed25519")])
      assert.equal(await w.code(ann, registerOwnKey, { key }), "key_malformed", String(key));
    assert.equal(await w.code(ann, registerOwnKey, { key: keyFor(1) }), "key_held", "another member's");
    assert.equal(await w.code(ann, registerOwnKey, { key: keyFor(2) }), "key_held", "her own, revoked");
    assert.equal(w.snapshot(), before);
  },

  // canon:hsk2aa — The operator's bearer token may still do some custodial acts, recorded as the operator's
  "the operator registers a key to an active member, recorded as the operator's; a session cannot": async (state) => {
    const w = world(state);
    const fay = await w.founded();
    await w.member("ann", fay);
    await w.member("bob", fay);
    await w.done(fay, deactivateMember, { member: actor("bob"), reason: null });
    await w.done(fay, inviteMember, { cover: "cover of cal" as Cover, capabilities: ["contribute"] });
    const before = w.snapshot();
    assert.equal(
      await w.code(OPERATOR_TOKEN, registerMemberKey, { member: actor("bob"), key: keyFor(1) }),
      "member_not_active",
    );
    assert.equal(
      await w.code(OPERATOR_TOKEN, registerMemberKey, { member: actor("cal"), key: keyFor(1) }),
      "member_not_active",
      "invited, never enrolled",
    );
    assert.equal(
      await w.code(OPERATOR_TOKEN, registerMemberKey, { member: actor("ann"), key: "no key" }),
      "key_malformed",
    );
    assert.equal(await w.code(fay, registerMemberKey, { member: actor("ann"), key: keyFor(1) }), "class_refused");
    assert.equal(w.snapshot(), before);
    const answer = await w.act(OPERATOR_TOKEN, registerMemberKey, { member: actor("ann"), key: keyFor(1) });
    assert.ok(answer.ok);
    assert.equal(answer.value.by, "class:operator");
    assert.deepEqual([answer.value.written.registeredBy, answer.value.written.status], ["class:operator", "pending"]);
    assert.equal(await w.code(OPERATOR_TOKEN, registerMemberKey, { member: actor("fay"), key: keyFor(1) }), "key_held");
  },

  // canon:2dn2ej — An administrator's powers over membership
  // canon:hsk2aa — The operator's bearer token may still do some custodial acts, recorded as the operator's
  "an administrator approves or revokes a key; the operator only revokes; nobody else sets a key's status": async (
    state,
  ) => {
    const w = world(state);
    const fay = await w.founded();
    const ann = await w.member("ann", fay);
    await w.done(ann, registerOwnKey, { key: keyFor(1) });
    const set = (who: unknown, status: "approved" | "revoked", member = "ann", key = keyFor(1)) =>
      w.code(who, setKeyStatus, { member: actor(member), key, status });
    assert.equal(await set(ann, "approved"), "not_an_administrator", "her own key");
    assert.equal(await set(OPERATOR_TOKEN, "approved"), "not_an_administrator");
    assert.equal(await set(fay, "approved", "fay"), "key_absent", "a key of another member's");
    assert.equal(await set(fay, "approved", "ann", keyFor(9)), "key_absent");
    const approved = await w.done(fay, setKeyStatus, { member: actor("ann"), key: keyFor(1), status: "approved" });
    assert.deepEqual(brief(approved), ["ann", "approved", true, null]);
    const revoked = await w.act(OPERATOR_TOKEN, setKeyStatus, {
      member: actor("ann"),
      key: keyFor(1),
      status: "revoked",
    });
    assert.ok(revoked.ok);
    assert.equal(revoked.value.by, "class:operator");
    assert.deepEqual(brief(revoked.value.written), ["ann", "revoked", false, "key_revoked"]);
    assert.equal(await set(fay, "approved"), "accepted", "an administrator re-activates a revoked key");
    await w.done(fay, deactivateMember, { member: actor("ann"), reason: null });
    assert.equal(await set(fay, "revoked"), "accepted", "revoking is never refused for a key that is held");
    assert.equal(await set(fay, "approved"), "member_not_active");
  },

  // canon:3k91tn — Members
  "a member revokes their own key in any state; another's key and no key answer alike, and only an administrator restores it":
    async (state) => {
      const w = world(state);
      const fay = await w.founded();
      const ann = await w.member("ann", fay);
      const bob = await w.member("bob", fay);
      await w.done(ann, registerOwnKey, { key: keyFor(1) });
      await w.done(bob, registerOwnKey, { key: keyFor(2) });
      assert.deepEqual(brief(await w.done(ann, revokeOwnKey, { key: keyFor(1) })), [
        "ann",
        "revoked",
        false,
        "key_revoked",
      ]);
      assert.deepEqual(brief(await w.done(ann, revokeOwnKey, { key: keyFor(1) })), [
        "ann",
        "revoked",
        false,
        "key_revoked",
      ]);
      assert.equal(await w.code(ann, revokeOwnKey, { key: keyFor(2) }), "key_absent");
      assert.equal(await w.code(ann, revokeOwnKey, { key: keyFor(3) }), "key_absent");
      assert.equal(await w.code(ann, revokeOwnKey, { key: "not a key" as never }), "arguments_malformed");
      assert.equal(await w.code(ann, registerOwnKey, { key: keyFor(1) }), "key_held");
      assert.equal(
        await w.code(fay, setKeyStatus, { member: actor("ann"), key: keyFor(1), status: "approved" }),
        "accepted",
      );
    },

  // canon:a2zz5p — The roster of keys says whether each key's signature would be accepted now
  "the roster shows every member's keys to an administrator and a member their own, each with why it would not be accepted":
    async (state) => {
      const w = world(state);
      const fay = await w.founded();
      const ann = await w.member("ann", fay);
      const bob = await w.member("bob", fay);
      await w.done(ann, registerOwnKey, { key: keyFor(1) });
      await w.done(ann, registerOwnKey, { key: keyFor(2) });
      await w.done(bob, registerOwnKey, { key: keyFor(3) });
      await w.done(fay, setKeyStatus, { member: actor("ann"), key: keyFor(1), status: "approved" });
      await w.done(fay, setKeyStatus, { member: actor("bob"), key: keyFor(3), status: "approved" });
      await w.done(ann, revokeOwnKey, { key: keyFor(2) });
      await w.done(fay, deactivateMember, { member: actor("bob"), reason: null });
      assert.deepEqual((await w.look(fay, keyRoster, { member: null })).map(brief), [
        ["ann", "approved", true, null],
        ["ann", "revoked", false, "key_revoked"],
        ["bob", "approved", false, "member_inactive"],
      ]);
      assert.deepEqual((await w.look(fay, keyRoster, { member: actor("bob") })).map(brief), [
        ["bob", "approved", false, "member_inactive"],
      ]);
      assert.deepEqual(
        (await w.look(ann, keyRoster, { member: null })).map((e) => e.key),
        [keyFor(1), keyFor(2)],
      );
      assert.deepEqual(await w.look(ann, keyRoster, { member: actor("bob") }), [], "never another member's");
      await w.done(fay, reactivateMember, { member: actor("bob") });
      assert.deepEqual((await w.look(fay, keyRoster, { member: actor("bob") })).map(brief), [
        ["bob", "approved", true, null],
      ]);
      refusedWith(await w.act(OPERATOR_TOKEN, keyRoster, { member: null }), "class_refused");
    },

  // canon:t9ncqh — A signing key is registered only to an enrolled, active member
  "the keys that wait for approval are told to administrators alone, while somebody can approve them": async (
    state,
  ) => {
    const w = world(state);
    const fay = await w.founded();
    const ann = await w.member("ann", fay);
    const bob = await w.member("bob", fay);
    const read = pendingKeysReader(w.started.root);
    const told = async () => read(await w.admit(fay));
    await w.done(bob, registerOwnKey, { key: keyFor(3) });
    w.clock.advance(1000);
    await w.done(OPERATOR_TOKEN, registerMemberKey, { member: actor("ann"), key: keyFor(1) });
    await w.done(fay, registerOwnKey, { key: keyFor(2) });
    await w.done(fay, setKeyStatus, { member: actor("fay"), key: keyFor(2), status: "approved" });
    const roster = await w.look(fay, keyRoster, { member: null });
    const [first, second] = ["bob", "ann"].map((member) => roster.find((entry) => entry.member === member));
    assert.deepEqual(await told(), [first, second]);
    for (const other of [ann, OPERATOR_TOKEN, w.started.scheduler, undefined])
      assert.deepEqual(read(await w.admit(other)), []);
    await w.done(fay, deactivateMember, { member: actor("bob"), reason: null });
    await w.done(ann, revokeOwnKey, { key: keyFor(1) });
    assert.deepEqual(await told(), []);
    await w.done(fay, reactivateMember, { member: actor("bob") });
    assert.deepEqual(await told(), [first]);
  },

  // canon:a2zz5p — The roster of keys says whether each key's signature would be accepted now
  "a key's standing answers for the key as the member's now, to every class but the stranger's": async (state) => {
    const w = world(state);
    const fay = await w.founded();
    const ann = await w.member("ann", fay);
    await w.done(ann, registerOwnKey, { key: keyFor(1) });
    const standing = (who: unknown, member = "ann", key = keyFor(1)) =>
      w.look(who, keyStanding, { member: actor(member), key });
    assert.deepEqual(await standing(ann), { accepted: false, why: "key_pending" });
    await w.done(fay, setKeyStatus, { member: actor("ann"), key: keyFor(1), status: "approved" });
    const assistant = (await w.assistant(ann)).bearer;
    for (const who of [ann, fay, assistant, OPERATOR_TOKEN, w.started.scheduler])
      assert.deepEqual(await standing(who), { accepted: true, why: null });
    assert.deepEqual(await standing(fay, "fay"), { accepted: false, why: "key_absent" }, "another member's key");
    assert.deepEqual(await standing(fay, "ann", keyFor(2)), { accepted: false, why: "key_absent" });
    await w.done(fay, deactivateMember, { member: actor("ann"), reason: null });
    assert.deepEqual(await standing(fay), { accepted: false, why: "member_inactive" });
    await w.done(fay, reactivateMember, { member: actor("ann") });
    await w.done(fay, setKeyStatus, { member: actor("ann"), key: keyFor(1), status: "revoked" });
    assert.deepEqual(await standing(fay), { accepted: false, why: "key_revoked" });
    refusedWith(await w.act(undefined, keyStanding, { member: actor("ann"), key: keyFor(1) }), "class_refused");
  },
});
