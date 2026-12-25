// Members through authority's ops in workerd: the claim, invitations, enrollment, capabilities, status, expertise, the
// pairing, the hosting account's holder and what a caller reads of a member.
import assert from "node:assert/strict";
import { admitCaller } from "@civicsmith/kernel-ops";
import {
  append,
  bindPackage,
  declareTable,
  openStore,
  parsePackageName,
  parseStoreName,
  read,
  run,
  sql,
  transact,
} from "@civicsmith/kernel-store";
import { casesObject } from "@civicsmith/workers-test/cases";
import {
  AUTHORITY_PACKAGE,
  type Cover,
  checkHandle,
  claim,
  confirmExpertise,
  contributeReader,
  deactivateMember,
  declareExpertise,
  type ExpertiseLabel,
  endorseAdministrator,
  enroll,
  type InvitationId,
  installClaim,
  inviteMember,
  MEMBERS_EXPOSURE,
  type MemberSecrets,
  memberFacts,
  membersWithExpertise,
  ownFacts,
  ownSettings,
  type Remark,
  reactivateMember,
  readInvitation,
  recordHostingHolder,
  registerMemberSecrets,
  roster,
  setCapabilities,
  setOwnSettings,
  setPairingPublished,
  startAuthority,
  unconfirmedExpertiseReader,
  withdrawConfirmation,
  withdrawInvitation,
} from "../../contract.ts";
import { MEMBER_EVENTS, MEMBERS } from "../../src/tables.ts";
import { actor, DAY, ONE_TIME, PASSWORD, refusedWith, standInSecrets, UNCOUNTED, value, world } from "./support.ts";

const cover = (text: string) => text as Cover;
const label = (text: string) => text as ExpertiseLabel;

export const Cases = casesObject({
  "a head-scope dependent reads each member's handle and whether active, and nothing else": async (state) => {
    const w = world(state);
    await w.founded();
    await w.member("ann");
    await w.done("session:fay", deactivateMember, { member: actor("ann"), reason: null });
    const name = value(parsePackageName("@civicsmith/kernel-credentials"));
    const credentials = value(
      bindPackage(w.store, { name, scope: "head", tables: [], idKinds: [], dependsOn: [AUTHORITY_PACKAGE.name] }),
    );
    assert.deepEqual(value(read(credentials, sql`SELECT member, active FROM ${MEMBERS_EXPOSURE} ORDER BY member`)), [
      { member: "ann", active: 0 },
      { member: "fay", active: 1 },
    ]);
    refusedWith(read(credentials, sql`SELECT cover FROM ${MEMBERS_EXPOSURE}`), "column_unexposed");
  },

  // canon:szpcqh — A member is never deleted
  "the exposure gives when each member was last deactivated, kept through a reactivation, and nothing else": async (
    state,
  ) => {
    const w = world(state);
    const at = () => new Date(w.clock.now()).toISOString();
    await w.founded();
    await w.member("ann");
    const name = value(parsePackageName("@civicsmith/kernel-credentials"));
    const credentials = value(
      bindPackage(w.store, { name, scope: "head", tables: [], idKinds: [], dependsOn: [AUTHORITY_PACKAGE.name] }),
    );
    const since = () =>
      value(read(credentials, sql`SELECT member, active, deactivated_at FROM ${MEMBERS_EXPOSURE} ORDER BY member`));
    assert.deepEqual(since(), [
      { member: "ann", active: 1, deactivated_at: null },
      { member: "fay", active: 1, deactivated_at: null },
    ]);
    w.clock.advance(DAY);
    await w.done("session:fay", deactivateMember, { member: actor("ann"), reason: null });
    const deactivated = at();
    w.clock.advance(DAY);
    await w.member("bea");
    await w.done("session:fay", setCapabilities, { member: actor("bea"), capabilities: ["publish"] });
    assert.deepEqual(since()[0], { member: "ann", active: 0, deactivated_at: deactivated });
    w.clock.advance(DAY);
    await w.done("session:fay", reactivateMember, { member: actor("ann") });
    w.clock.advance(DAY);
    await w.done("session:fay", setCapabilities, { member: actor("ann"), capabilities: ["publish"] });
    assert.deepEqual(since()[0], { member: "ann", active: 1, deactivated_at: deactivated });
    w.clock.advance(DAY);
    await w.done("session:fay", deactivateMember, { member: actor("ann"), reason: null });
    assert.deepEqual(since()[0], { member: "ann", active: 0, deactivated_at: at() }, "the latest deactivation");
  },

  // canon:szpcqh — A member is never deleted
  "members kept before the exposure gave the instant take that of their latest deactivation": (state) => {
    const clock = { now: () => Date.UTC(2026, 11, 21, 9, 30) };
    const randomness = { fill: (bytes: Uint8Array) => crypto.getRandomValues(bytes) };
    const storeOver = () => value(openStore(state.storage, value(parseStoreName("oakland-team")), clock, randomness));
    // The members' table as its first step made it, before the instant was kept.
    const early = value(
      declareTable({
        name: "members",
        mode: "mutable",
        key: ["member"],
        purge: "exempt",
        exportClass: "exported",
        bundleColumn: null,
        migrations: [
          {
            step: 1,
            statements: (t) => [
              sql`CREATE TABLE ${t} (member TEXT PRIMARY KEY, active INTEGER NOT NULL, cover TEXT NOT NULL,
                administrator INTEGER NOT NULL, founder INTEGER NOT NULL, capabilities TEXT NOT NULL,
                pairing_member INTEGER, pairing_administrator INTEGER, invited_by TEXT, through TEXT NOT NULL,
                joined_at TEXT NOT NULL, status_by TEXT, status_at TEXT)`,
            ],
          },
        ],
      }),
    );
    const before = value(bindPackage(storeOver(), { ...AUTHORITY_PACKAGE, tables: [MEMBER_EVENTS, early] }));
    const joined = "2026-12-01T09:30:00.000Z";
    const events: readonly (readonly [string, string, string])[] = [
      ["ann", "enrolled", joined],
      ["ann", "deactivated", "2026-12-02T09:30:00.000Z"],
      ["ann", "reactivated", "2026-12-03T09:30:00.000Z"],
      ["ann", "deactivated", "2026-12-05T09:30:00.000Z"],
      ["ann", "reactivated", "2026-12-07T09:30:00.000Z"],
      ["ann", "capabilities_set", "2026-12-09T09:30:00.000Z"],
      ["bea", "enrolled", joined],
      ["bea", "deactivated", "2026-12-06T09:30:00.000Z"],
      ["cal", "enrolled", joined],
    ];
    value(
      transact(
        before,
        { producedBy: { component: AUTHORITY_PACKAGE.name, version: "test" }, actor: actor("fay") },
        (tx) => {
          for (const [member, active] of [
            ["ann", 1],
            ["bea", 0],
            ["cal", 1],
          ] as const)
            value(
              run(
                tx,
                sql`INSERT INTO ${early} (member, active, cover, administrator, founder, capabilities, through, joined_at)
                VALUES (${member}, ${active}, ${member}, 0, 0, '[]', 'invitation', ${joined})`,
              ),
            );
          events.forEach(([member, event, at], n) =>
            value(
              append(tx, MEMBER_EVENTS, { entry: `e${n}`, member, event, by: "fay", deciders: null, reason: null, at }),
            ),
          );
          return { ok: true, value: true };
        },
      ),
    );
    const after = value(bindPackage(storeOver(), AUTHORITY_PACKAGE));
    assert.deepEqual(value(read(after, sql`SELECT member, deactivated_at FROM ${MEMBERS} ORDER BY member`)), [
      { member: "ann", deactivated_at: "2026-12-05T09:30:00.000Z" },
      { member: "bea", deactivated_at: "2026-12-06T09:30:00.000Z" },
      { member: "cal", deactivated_at: null },
    ]);
  },

  "authority provides its ops once, through its own hold": async (state) => {
    const w = world(state);
    const randomness = { fill: (bytes: Uint8Array) => crypto.getRandomValues(bytes) };
    refusedWith(startAuthority(w.own, w.desk, w.clock, randomness), "op_not_owned");
    refusedWith(startAuthority(w.own, w.hold, w.clock, randomness), "op_name_taken");
  },

  // canon:ghdev7 — The founder claims it with the one-time password and chooses their own password
  // canon:mxzd2f — Claim it with the one-time password, choosing your handle and your own password
  // canon:hd52ne — One administrator is enough
  "the claim makes the founder the first member and administrator, once, keeping their password": async (state) => {
    const w = world(state);
    refusedWith(installClaim(w.root, "  "), "claim_secret_empty");
    refusedWith(installClaim(w.root, 7), "claim_secret_empty");
    value(installClaim(w.root, "lost one"));
    value(installClaim(w.root, ONE_TIME));
    const lost = await w.act(undefined, claim, { oneTime: "lost one", handle: "fay", password: PASSWORD });
    refusedWith(lost, "claim_unusable", "a replaced one-time password is no longer usable");
    refusedWith(
      await w.act(undefined, claim, { oneTime: ONE_TIME, handle: "Fay", password: PASSWORD }),
      "handle_malformed",
    );
    refusedWith(
      await w.act(undefined, claim, { oneTime: ONE_TIME, handle: "fay", password: "short" }),
      "password_weak",
    );
    assert.deepEqual(await w.done(undefined, claim, { oneTime: ONE_TIME, handle: "fay", password: PASSWORD }), {
      member: "fay",
    });
    assert.equal(w.kept.get("fay"), PASSWORD);
    const facts = await w.look("session:fay", ownFacts, {});
    assert.deepEqual(
      { administrator: facts.administrator, founder: facts.founder, capabilities: facts.capabilities },
      { administrator: true, founder: true, capabilities: ["contribute", "publish", "create_projects", "administer"] },
    );
    refusedWith(
      await w.act(undefined, claim, { oneTime: ONE_TIME, handle: "gus", password: PASSWORD }),
      "claim_unusable",
    );
    refusedWith(installClaim(w.root, "another"), "claim_spent");
  },

  // canon:f1tz9m — The cap covers every place a password, a recovery code or a reset link is given
  "a claim is counted before its one-time password is judged, and taken back unless that was wrong; paused, it writes nothing":
    async (state) => {
      const w = world(state);
      value(installClaim(w.root, ONE_TIME));
      const told = async (args: {
        readonly oneTime?: unknown;
        readonly handle?: string;
        readonly password?: string;
      }) => {
        w.claims.told.length = 0;
        const answer = await w.act(undefined, claim, { oneTime: ONE_TIME, handle: "fay", password: PASSWORD, ...args });
        return [answer.ok ? "accepted" : answer.code, ...w.claims.told];
      };
      assert.deepEqual(await told({ oneTime: "wrong" }), ["claim_unusable", "counted"]);
      assert.deepEqual(await told({ oneTime: 7 }), ["claim_unusable", "counted"]);
      assert.deepEqual(await told({ handle: "Fay" }), ["handle_malformed", "counted", "unjudged"]);
      assert.deepEqual(await told({ password: "short" }), ["password_weak", "counted", "unjudged"]);
      w.claims.paused = true;
      assert.deepEqual(await told({}), ["sign_in_paused"]);
      assert.deepEqual([w.kept.size, w.rows(sql`SELECT member FROM ${MEMBER_EVENTS}`).length], [0, 0]);
      w.claims.paused = false;
      assert.deepEqual(await told({}), ["accepted", "counted", "accepted"]);
      assert.deepEqual(await told({}), ["claim_unusable", "counted"], "the claim is spent");
    },

  // canon:f1tz9m — The cap covers every place a password, a recovery code or a reset link is given
  "a claim spent by another while its password was being kept stays counted; one whose handle was being taken is taken back":
    async (state) => {
      const w = world(state, { register: false });
      const { secrets, claims } = standInSecrets();
      value(
        registerMemberSecrets(w.root, {
          ...secrets,
          keep: async (member, presented) => {
            await new Promise((resolve) => setTimeout(resolve, 5));
            return secrets.keep(member, presented);
          },
        }),
      );
      value(installClaim(w.root, ONE_TIME));
      const claiming = (handle: string) => w.act(undefined, claim, { oneTime: ONE_TIME, handle, password: PASSWORD });
      const invited = await w.done("operator", inviteMember, { cover: cover("Early"), capabilities: ["contribute"] });
      const [enrolled, taken] = await Promise.all([
        w.act(undefined, enroll, { invitation: invited.secret, handle: "fay", password: PASSWORD }),
        claiming("fay"),
      ]);
      assert.ok(enrolled.ok);
      refusedWith(taken, "handle_taken");
      assert.deepEqual(claims.told.splice(0), ["counted", "unjudged"]);
      const [first, second] = await Promise.all([claiming("gus"), claiming("hal")]);
      assert.ok(first.ok);
      refusedWith(second, "claim_unusable");
      assert.deepEqual(
        claims.told,
        ["counted", "counted", "accepted"],
        "both were judged open before either was spent",
      );
    },

  // canon:6ztvcj — At enrollment the member chooses a handle and a password
  "until the seam of member secrets is registered, enrollment and the claim refuse and write nothing": async (
    state,
  ) => {
    const w = world(state, { register: false });
    value(installClaim(w.root, ONE_TIME));
    refusedWith(
      await w.act(undefined, claim, { oneTime: ONE_TIME, handle: "fay", password: PASSWORD }),
      "secrets_unready",
    );
    assert.deepEqual(w.rows(sql`SELECT member FROM ${MEMBER_EVENTS}`), []);
    value(registerMemberSecrets(w.root, standInSecrets().secrets));
    refusedWith(registerMemberSecrets(w.root, standInSecrets().secrets), "secrets_registered");
    await w.done(undefined, claim, { oneTime: ONE_TIME, handle: "fay", password: PASSWORD });
  },

  // canon:7xvwe8 — The id admin is reserved for the founder
  "the founder may claim the handle admin, which no member may take": async (state) => {
    const w = world(state);
    value(installClaim(w.root, ONE_TIME));
    assert.deepEqual(await w.done(undefined, claim, { oneTime: ONE_TIME, handle: "admin", password: PASSWORD }), {
      member: "admin",
    });
    const made = await w.done("session:admin", inviteMember, { cover: cover("Blue"), capabilities: ["contribute"] });
    refusedWith(
      await w.act(undefined, enroll, { invitation: made.secret, handle: "admin", password: PASSWORD }),
      "handle_reserved",
    );
  },

  // canon:6ztvcj — At enrollment the member chooses a handle and a password
  // canon:a6c3f3 — A member chooses a handle, unique across the copy
  "a handle is held while its password is kept: a concurrent enrollment or claim choosing it keeps no password": async (
    state,
  ) => {
    const w = world(state, { register: false });
    const kept = new Map<string, unknown>();
    const slow: MemberSecrets = {
      keep: async (member, presented) => {
        await new Promise((resolve) => setTimeout(resolve, 5));
        kept.set(member, presented);
        return { ok: true, value: true };
      },
      claiming: UNCOUNTED,
    };
    value(registerMemberSecrets(w.root, slow));
    value(installClaim(w.root, ONE_TIME));
    const early = await w.done("operator", inviteMember, { cover: cover("Early"), capabilities: ["contribute"] });
    const [founder, rival] = await Promise.all([
      w.act(undefined, claim, { oneTime: ONE_TIME, handle: "fay", password: "the founder's password" }),
      w.act(undefined, enroll, { invitation: early.secret, handle: "fay", password: "a rival's password" }),
    ]);
    assert.ok(founder.ok);
    refusedWith(rival, "handle_taken");
    assert.equal(kept.get("fay"), "the founder's password");
    const first = await w.done("session:fay", inviteMember, { cover: cover("One"), capabilities: ["contribute"] });
    const second = await w.done("session:fay", inviteMember, { cover: cover("Two"), capabilities: ["contribute"] });
    const [bob, attacker] = await Promise.all([
      w.act(undefined, enroll, { invitation: first.secret, handle: "bob", password: "bob's own password" }),
      w.act(undefined, enroll, { invitation: second.secret, handle: "bob", password: "an attacker's password" }),
    ]);
    assert.ok(bob.ok);
    refusedWith(attacker, "handle_taken");
    assert.equal(kept.get("bob"), "bob's own password");
    assert.equal((await w.look("session:fay", memberFacts, { member: actor("bob") })).cover, "One");
    await w.done(undefined, enroll, { invitation: second.secret, handle: "bea", password: PASSWORD });
  },

  // canon:x29w33 — A cover is required and assigned at invitation
  // canon:nymgbb — An administrator sets capabilities at invitation and may change them
  // canon:n7b2zp — Every change to a member's status records its actor
  "an invitation enrolls one member with its cover and capabilities, and is spent": async (state) => {
    const w = world(state);
    await w.founded();
    const made = await w.done("session:fay", inviteMember, { cover: cover("Blue"), capabilities: ["publish"] });
    assert.match(made.secret, /^[0-9a-f]{64}$/);
    await w.done(undefined, enroll, { invitation: made.secret, handle: "ann", password: PASSWORD });
    const facts = await w.look("session:fay", memberFacts, { member: actor("ann") });
    assert.deepEqual(facts, {
      member: "ann",
      active: true,
      administrator: false,
      founder: false,
      capabilities: ["publish"],
      expertise: [],
      cover: "Blue",
    });
    refusedWith(
      await w.act(undefined, enroll, { invitation: made.secret, handle: "bea", password: PASSWORD }),
      "invitation_unusable",
    );
    const events = w.rows(sql`SELECT member, event, by FROM ${MEMBER_EVENTS} ORDER BY write_order`);
    assert.deepEqual(events.at(-1), { member: "ann", event: "enrolled", by: "ann" });
  },

  // canon:f726xp — A used or leaked invitation link reveals nothing
  "a used, withdrawn, lapsed or unknown invitation answers alike": async (state) => {
    const w = world(state);
    await w.founded();
    const caps = ["contribute"] as const;
    const withdrawn = await w.done("session:fay", inviteMember, { cover: cover("A"), capabilities: caps });
    assert.deepEqual(await w.done("session:fay", withdrawInvitation, { invitation: withdrawn.invitation }), {
      invitation: withdrawn.invitation,
    });
    refusedWith(
      await w.act("session:fay", withdrawInvitation, { invitation: withdrawn.invitation }),
      "invitation_absent",
    );
    refusedWith(
      await w.act("session:fay", withdrawInvitation, { invitation: "0123456789abcdef" as InvitationId }),
      "invitation_absent",
    );
    const lapsing = await w.done("session:fay", inviteMember, { cover: cover("B"), capabilities: caps });
    w.clock.advance(7 * DAY);
    for (const invitation of [withdrawn.secret, lapsing.secret, "never issued", 42]) {
      refusedWith(
        await w.act(undefined, enroll, { invitation, handle: "ann", password: PASSWORD }),
        "invitation_unusable",
      );
      refusedWith(await w.act(undefined, checkHandle, { invitation, handle: "ann" }), "invitation_unusable");
      refusedWith(await w.act(undefined, readInvitation, { invitation }), "invitation_unusable");
    }
    refusedWith(
      await w.act("session:fay", withdrawInvitation, { invitation: lapsing.invitation }),
      "invitation_absent",
      "a lapsed invitation is no longer open",
    );
  },

  // canon:cvq9k8 — Your invitation
  // canon:f726xp — A used or leaked invitation link reveals nothing
  "a live invitation tells whoever holds its link what it offers and names nobody, and once used it tells nothing":
    async (state) => {
      const w = world(state);
      await w.founded();
      const made = await w.done("session:fay", inviteMember, { cover: cover("Green"), capabilities: ["publish"] });
      const invitation = made.secret;
      const expiresAt = new Date(w.clock.now() + 7 * DAY).toISOString();
      const offer = { capabilities: ["publish"], administrator: false, expiresAt };
      assert.deepEqual(await w.look(undefined, readInvitation, { invitation }), offer);
      assert.deepEqual(await w.look(undefined, readInvitation, { invitation }), offer, "reading it spends nothing");
      await w.done(undefined, enroll, { invitation, handle: "ann", password: PASSWORD });
      refusedWith(await w.act(undefined, readInvitation, { invitation }), "invitation_unusable");

      const second = await w.done("session:fay", endorseAdministrator, { candidate: { cover: cover("Blue") } });
      assert.ok(second.invitation !== null);
      assert.deepEqual(await w.look(undefined, readInvitation, { invitation: second.invitation.secret }), {
        capabilities: ["contribute", "publish", "create_projects"],
        administrator: true,
        expiresAt,
      });
    },

  // canon:5eypw9 — Your account
  // canon:4v1g1z — Sounds are each member's own choice and are off to start
  "a member's settings are their own: kept one by one, and never read or set for another": async (state) => {
    const w = world(state);
    await w.founded();
    await w.member("ann");
    const start = { language: null, pace: "promptly", theme: "device", sounds: false };
    assert.deepEqual(await w.look("session:ann", ownSettings, {}), start);
    await w.done("session:ann", setOwnSettings, { language: "ZH-hant" });
    await w.done("session:ann", setOwnSettings, { sounds: true, pace: "longer" });
    const kept = { language: "zh-Hant", pace: "longer", theme: "device", sounds: true };
    assert.deepEqual(await w.done("session:ann", setOwnSettings, { theme: "dark" }), { ...kept, theme: "dark" });
    // A member named in the request is not asked: the settings are always the caller's.
    const forged = { op: "set_own_settings", args: { member: "ann", language: "de" }, credential: "session:fay" };
    assert.equal((await w.door(forged)).ok, true);
    assert.deepEqual(await w.look("session:fay", ownSettings, {}), { ...start, language: "de" });
    for (const [args, code] of [
      [{}, "arguments_malformed"],
      [{ theme: "blue" }, "arguments_malformed"],
      [{ theme: "light", sounds: "on" }, "arguments_malformed"],
      [{ theme: "light", language: "en US" }, "language_malformed"],
      [{ language: "" }, "language_malformed"],
    ] as const)
      refusedWith(await w.door({ op: "set_own_settings", args, credential: "session:ann" }), code);
    refusedWith(await w.act("bare:ann", ownSettings, {}), "not_a_session");
    refusedWith(await w.act("ai:ann", ownSettings, {}), "class_refused");
    await w.done("session:ann", setOwnSettings, { language: null });
    assert.deepEqual(await w.look("session:ann", ownSettings, {}), { ...kept, language: null, theme: "dark" });
  },

  "an invitation is made by an administrator's session or the operator, recorded as the operator's": async (state) => {
    const w = world(state);
    await w.founded();
    await w.member("ann");
    const args = { cover: cover("C"), capabilities: ["contribute"] as const };
    refusedWith(await w.act("session:ann", inviteMember, args), "not_an_administrator");
    refusedWith(await w.act("bare:fay", inviteMember, args), "not_a_session");
    refusedWith(await w.act("ai:fay", inviteMember, args), "assistant_fenced");
    refusedWith(
      await w.act("session:fay", inviteMember, { cover: cover(""), capabilities: [] }),
      "arguments_malformed",
    );
    refusedWith(
      await w.door({
        op: "invite_member",
        args: { cover: "C", capabilities: ["administer"] },
        credential: "session:fay",
      }),
      "arguments_malformed",
    );
    const made = await w.done("operator", inviteMember, args);
    await w.done(undefined, enroll, { invitation: made.secret, handle: "cy", password: PASSWORD });
    const entry = (await w.look("session:fay", roster, {})).find((e) => e.member === "cy");
    assert.deepEqual(
      { invitedBy: entry?.invitedBy, through: entry?.through },
      { invitedBy: "operator", through: "invitation" },
    );
  },

  // canon:n94zrj — As a handle is typed, the field says whether it can be used, and never who holds one
  // canon:a6c3f3 — A member chooses a handle, unique across the copy
  // canon:7xvwe8 — The id admin is reserved for the founder
  "a handle is checked while an invitation is live: free, or taken with free ones close to it": async (state) => {
    const w = world(state);
    await w.founded();
    await w.member("ann");
    await w.member("ann-2");
    const made = await w.done("session:fay", inviteMember, { cover: cover("D"), capabilities: [] });
    const invitation = made.secret;
    assert.deepEqual(await w.look(undefined, checkHandle, { invitation, handle: "bea" }), {
      handle: "free",
      suggestions: [],
    });
    assert.deepEqual(await w.look(undefined, checkHandle, { invitation, handle: "ann" }), {
      handle: "taken",
      suggestions: ["ann-3", "ann-4", "ann-5"],
    });
    refusedWith(await w.act(undefined, checkHandle, { invitation, handle: "Ann!" }), "handle_malformed");
    refusedWith(await w.act(undefined, checkHandle, { invitation, handle: "admin" }), "handle_reserved");
    refusedWith(await w.act(undefined, enroll, { invitation, handle: "ann", password: PASSWORD }), "handle_taken");
    // A deactivated member keeps their handle taken.
    await w.done("session:fay", deactivateMember, { member: actor("ann-2"), reason: null });
    refusedWith(await w.act(undefined, enroll, { invitation, handle: "ann-2", password: PASSWORD }), "handle_taken");
    refusedWith(await w.act(undefined, enroll, { invitation, handle: "bea", password: "short" }), "password_weak");
    assert.equal(w.rows(sql`SELECT member FROM ${MEMBER_EVENTS} WHERE member = 'bea'`).length, 0);
    await w.done(undefined, enroll, { invitation, handle: "bea", password: PASSWORD });
  },

  // canon:ghzhnq — An administrator holds every working capability, and nobody edits it
  // canon:ecaq42 — No operator bearer token delivers an authored act
  "an administrator sets a member's capabilities, never an administrator's": async (state) => {
    const w = world(state);
    await w.founded();
    await w.member("ann", ["contribute", "publish"]);
    assert.deepEqual(
      await w.done("session:fay", setCapabilities, { member: actor("ann"), capabilities: ["create_projects"] }),
      { member: "ann", capabilities: ["create_projects"] },
    );
    assert.deepEqual((await w.look("session:ann", ownFacts, {})).capabilities, ["create_projects"]);
    refusedWith(
      await w.act("session:fay", setCapabilities, { member: actor("fay"), capabilities: [] }),
      "capabilities_fixed",
    );
    refusedWith(
      await w.act("session:fay", setCapabilities, { member: actor("zed"), capabilities: [] }),
      "member_absent",
    );
    refusedWith(
      await w.act("session:ann", setCapabilities, { member: actor("ann"), capabilities: [] }),
      "not_an_administrator",
    );
    refusedWith(await w.act("operator", setCapabilities, { member: actor("ann"), capabilities: [] }), "class_refused");
  },

  // canon:16bxxq — Capabilities gate a session, not a credential
  // canon:n87k5b — Four capabilities: contribute, publish, create projects, administer
  "the contribute reader answers held only for an active member's own session that holds contribute": async (state) => {
    const w = world(state);
    await w.founded();
    await w.member("ann", ["contribute"]);
    await w.member("bea", ["publish", "create_projects"]);
    const holds = contributeReader(w.root);
    const held = async (credential?: string) => holds(await w.admit(credential));
    assert.equal(await held("session:fay"), true, "an administrator holds every working capability");
    assert.equal(await held("session:ann"), true);
    assert.equal(await held("session:bea"), false);
    for (const credential of [undefined, "bare:ann", "ai:ann", "ai-team", "scheduler", "operator"])
      assert.equal(await held(credential), false, credential);
  },

  // canon:16bxxq — Capabilities gate a session, not a credential
  // canon:w62e6h — Sight is never stale: removing a participant takes effect on their next call
  "the contribute reader reads the record at every call, so a capability changed or a member deactivated counts at once":
    async (state) => {
      const w = world(state);
      await w.founded();
      await w.member("ann", ["publish"]);
      const holds = contributeReader(w.root);
      const ann = await w.admit("session:ann");
      assert.equal(holds(ann), false);
      await w.done("session:fay", setCapabilities, { member: actor("ann"), capabilities: ["contribute"] });
      assert.equal(holds(ann), true);
      await w.done("session:fay", deactivateMember, { member: actor("ann"), reason: null });
      assert.equal(holds(ann), false, "a context admitted before the deactivation");
      await w.done("session:fay", reactivateMember, { member: actor("ann") });
      assert.equal(holds(await w.admit("session:ann")), true);
      await w.done("session:fay", setCapabilities, { member: actor("ann"), capabilities: [] });
      assert.equal(holds(await w.admit("session:ann")), false);
    },

  // canon:szpcqh — A member is never deleted
  // canon:gxq6jx — Deactivating an administrator needs the removal vote
  // canon:w62e6h — Sight is never stale: removing a participant takes effect on their next call
  "deactivation ends access on the next call and keeps the member; reactivation restores them": async (state) => {
    const w = world(state);
    await w.founded();
    await w.member("ann");
    refusedWith(
      await w.act("session:fay", deactivateMember, { member: actor("fay"), reason: null }),
      "administrator_needs_vote",
    );
    refusedWith(
      await w.act("operator", deactivateMember, { member: actor("fay"), reason: null }),
      "administrator_needs_vote",
    );
    await w.done("operator", deactivateMember, { member: actor("ann"), reason: "left the team" as Remark });
    refusedWith(
      await w.act("session:fay", deactivateMember, { member: actor("ann"), reason: null }),
      "status_unchanged",
    );
    refusedWith(await w.act("session:fay", deactivateMember, { member: actor("zed"), reason: null }), "member_absent");
    refusedWith(await admitCaller(w.ops, "session:ann"), "sight_member_inactive");
    refusedWith(await admitCaller(w.ops, "session:zed"), "sight_member_absent");
    assert.equal((await w.look("session:fay", memberFacts, { member: actor("ann") })).active, false);
    const last = w.rows(sql`SELECT event, by, reason FROM ${MEMBER_EVENTS} WHERE member = 'ann' ORDER BY write_order`);
    assert.deepEqual(last.at(-1), { event: "deactivated", by: "operator", reason: "left the team" });
    await w.done("session:fay", reactivateMember, { member: actor("ann") });
    refusedWith(await w.act("session:fay", reactivateMember, { member: actor("ann") }), "status_unchanged");
    refusedWith(await w.act("session:fay", reactivateMember, { member: actor("zed") }), "member_absent");
    refusedWith(await w.act("operator", reactivateMember, { member: actor("ann") }), "class_refused");
    assert.equal((await w.look("session:ann", ownFacts, {})).member, "ann");
  },

  // canon:3praea — A member writes the label, an administrator the confirmation
  // canon:87rkyy — Expertise is declared by the member and confirmed by an administrator
  // canon:m4mjfe — Withdrawing a confirmation adds an entry; the original stays readable
  // canon:cr8wwr — Confirmation of expertise gates nothing
  "a member declares expertise, an administrator confirms it, and a withdrawal keeps the confirmation": async (
    state,
  ) => {
    const w = world(state);
    await w.founded();
    await w.member("ann");
    assert.deepEqual(await w.done("session:ann", declareExpertise, { label: label("Notary  Public") }), {
      label: "Notary  Public",
      confirmations: [],
    });
    refusedWith(await w.act("session:ann", declareExpertise, { label: label("notary public") }), "expertise_declared");
    refusedWith(
      await w.act("session:ann", confirmExpertise, { member: actor("ann"), label: label("notary public") }),
      "not_an_administrator",
    );
    refusedWith(
      await w.act("session:fay", confirmExpertise, { member: actor("zed"), label: label("x") }),
      "member_absent",
    );
    refusedWith(
      await w.act("session:fay", confirmExpertise, { member: actor("ann"), label: label("law") }),
      "expertise_absent",
    );
    const confirmed = await w.done("session:fay", confirmExpertise, {
      member: actor("ann"),
      label: label("notary public"),
    });
    assert.equal(confirmed.confirmations.length, 1);
    refusedWith(
      await w.act("session:fay", confirmExpertise, { member: actor("ann"), label: label("Notary Public") }),
      "expertise_confirmed",
    );
    w.clock.advance(1000);
    const withdrawn = await w.done("session:fay", withdrawConfirmation, {
      member: actor("ann"),
      label: label("notary public"),
    });
    assert.deepEqual(withdrawn.confirmations, [
      { by: "fay", at: "2026-12-21T09:30:00.000Z", withdrawnBy: "fay", withdrawnAt: "2026-12-21T09:30:01.000Z" },
    ]);
    refusedWith(
      await w.act("session:fay", withdrawConfirmation, { member: actor("ann"), label: label("notary public") }),
      "expertise_absent",
    );
    refusedWith(
      await w.act("session:fay", withdrawConfirmation, { member: actor("zed"), label: label("x") }),
      "member_absent",
    );
    refusedWith(
      await w.act("session:ann", withdrawConfirmation, { member: actor("ann"), label: label("x") }),
      "not_an_administrator",
    );
    // Confirmation gates nothing: the facts read the same capabilities before and after.
    assert.deepEqual((await w.look("session:ann", ownFacts, {})).capabilities, ["contribute"]);
    const again = await w.done("session:fay", confirmExpertise, {
      member: actor("ann"),
      label: label("notary public"),
    });
    assert.equal(again.confirmations.length, 2);
  },

  // canon:3praea — A member writes the label, an administrator the confirmation
  "an administrator is told of each expertise nobody ever confirmed, of the members who are active": async (state) => {
    const w = world(state);
    await w.founded();
    for (const handle of ["ann", "bea", "cy"]) await w.member(handle);
    const read = unconfirmedExpertiseReader(w.root);
    const told = async () => read(await w.admit("session:fay"));
    const at = new Date(w.clock.now()).toISOString();
    for (const [by, text] of [
      ["cy", "Surveyor"],
      ["ann", "Notary"],
      ["bea", "Nurse"],
      ["ann", "Diver"],
    ] as const)
      await w.done(`session:${by}`, declareExpertise, { label: label(text) });
    const brief = async () => (await told()).map((one) => `${one.member} ${one.label}`);
    assert.deepEqual((await told())[0], { member: "cy", label: "Surveyor", at });
    assert.deepEqual(await brief(), ["cy Surveyor", "ann Notary", "bea Nurse", "ann Diver"]);
    const notary = { member: actor("ann"), label: label("notary") };
    await w.done("session:fay", confirmExpertise, notary);
    await w.done("session:fay", withdrawConfirmation, notary);
    await w.done("session:fay", deactivateMember, { member: actor("bea"), reason: null });
    assert.deepEqual(await brief(), ["cy Surveyor", "ann Diver"], "a confirmation withdrawn is an answer too");
    for (const other of ["session:ann", "away:fay", "ai:fay", "scheduler", "operator", undefined])
      assert.deepEqual(read(await w.admit(other)), [], other);
  },

  // canon:v1cqjq — A project owner may ask for a check by naming an expertise
  "the members with an expertise are the active ones who declared it, confirmed or not": async (state) => {
    const w = world(state);
    await w.founded();
    for (const handle of ["ann", "bea", "cy"]) {
      await w.member(handle);
      await w.done(`session:${handle}`, declareExpertise, { label: label("Surveyor") });
    }
    await w.done("session:fay", confirmExpertise, { member: actor("bea"), label: label("surveyor") });
    await w.done("session:fay", deactivateMember, { member: actor("cy"), reason: null });
    assert.deepEqual(await w.look("session:ann", membersWithExpertise, { label: label("SURVEYOR") }), ["ann", "bea"]);
    refusedWith(await w.act("bare:ann", membersWithExpertise, { label: label("x") }), "not_a_session");
  },

  // canon:0mywrp — Only administrators see cover and handle together
  // canon:e02e5x — Whether a pairing is published is decided per member, the member's choice governing
  // canon:t9bwdt — The record shows handles
  "the cover is shown only to administrators, or where the pairing is published, the member's choice governing": async (
    state,
  ) => {
    const w = world(state);
    await w.founded();
    await w.member("ann");
    await w.member("bea");
    const coverAsSeen = async (by: string) =>
      (await w.look(`session:${by}`, memberFacts, { member: actor("ann") })).cover;
    assert.equal(await coverAsSeen("bea"), null);
    assert.equal(await coverAsSeen("fay"), "cover of ann");
    assert.deepEqual(await w.done("session:fay", setPairingPublished, { member: actor("ann"), published: true }), {
      member: "ann",
      published: true,
    });
    assert.equal(await coverAsSeen("bea"), "cover of ann");
    assert.deepEqual(await w.done("session:ann", setPairingPublished, { member: actor("ann"), published: false }), {
      member: "ann",
      published: false,
    });
    await w.done("session:fay", setPairingPublished, { member: actor("ann"), published: true });
    assert.equal(await coverAsSeen("bea"), null, "the member's own choice governs");
    refusedWith(
      await w.act("session:bea", setPairingPublished, { member: actor("ann"), published: true }),
      "not_yours",
    );
    refusedWith(
      await w.act("session:bea", setPairingPublished, { member: actor("zed"), published: true }),
      "member_absent",
    );
    refusedWith(await w.act("session:bea", memberFacts, { member: actor("zed") }), "member_absent");
    assert.equal((await w.look("session:bea", ownFacts, {})).cover, null);
  },

  // canon:yxpsw8 — Setup asks who holds the hosting account and records it
  "an administrator records who holds the hosting account": async (state) => {
    const w = world(state);
    await w.founded();
    await w.member("ann");
    assert.deepEqual(
      await w.done("session:fay", recordHostingHolder, { holder: "Fay, on the team's card" as Remark }),
      {
        holder: "Fay, on the team's card",
      },
    );
    refusedWith(await w.act("session:ann", recordHostingHolder, { holder: "me" as Remark }), "not_an_administrator");
    refusedWith(await w.act("session:fay", recordHostingHolder, { holder: "" as Remark }), "arguments_malformed");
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
    refusedWith(await w.act("bare:fay", ownFacts, {}), "not_a_session");
  },
});
