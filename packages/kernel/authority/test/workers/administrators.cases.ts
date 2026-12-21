// Administrators through authority's ops in workerd: the endorsed addition, the operator's proposal, the majority
// removal and stepping down; and the website key and the join link.
import assert from "node:assert/strict";
import { sql } from "@civicsmith/kernel-store";
import { casesObject } from "@civicsmith/workers-test/cases";
import {
  type Cover,
  createWebsiteKey,
  deactivateMember,
  endorseAdministrator,
  enroll,
  inviteThroughJoinLink,
  inviteThroughWebsite,
  memberFacts,
  ownFacts,
  proposeAdministrator,
  type Remark,
  roster,
  setJoinLink,
  stepDown,
  voteAdministratorRemoval,
  withdrawInvitation,
} from "../../contract.ts";
import { MEMBER_EVENTS } from "../../src/tables.ts";
import { actor, DAY, PASSWORD, refusedWith, world } from "./support.ts";

const reason = (text: string) => text as Remark;

/** A copy with the founder and the administrators given, each made by every earlier one's endorsement. */
async function administered(state: DurableObjectState, others: readonly string[]) {
  const w = world(state);
  await w.founded();
  const admins = ["fay"];
  for (const handle of others) {
    await w.member(handle);
    for (const admin of admins)
      await w.done(`session:${admin}`, endorseAdministrator, {
        candidate: { member: actor(handle) },
        password: PASSWORD,
      });
    admins.push(handle);
  }
  return w;
}

const isAdministrator = async (w: Awaited<ReturnType<typeof administered>>, handle: string) =>
  (await w.look("session:fay", memberFacts, { member: actor(handle) })).administrator;

export const Cases = casesObject({
  // canon:xr00fe — A later administrator needs the endorsement of every existing one
  // canon:t7ttpj — An administrator's proposal is their endorsement
  // canon:y7tt9b — A ballot shows its denominator, who must still act, and what happens at the boundary
  // canon:0ww3af — Changing administrators always asks for the member's password again
  "the first administrator adds a second alone; every later addition needs every administrator": async (state) => {
    const w = await administered(state, ["ann"]);
    await w.member("bea");
    const candidate = { member: actor("bea") };
    refusedWith(
      await w.act("session:fay", endorseAdministrator, { candidate, password: "wrong" }),
      "password_unconfirmed",
    );
    const first = await w.done("session:fay", endorseAdministrator, { candidate, password: PASSWORD });
    assert.deepEqual(first, { outstanding: ["ann"], added: null, invitation: null });
    assert.equal(await isAdministrator(w, "bea"), false);
    refusedWith(
      await w.act("session:fay", endorseAdministrator, { candidate, password: PASSWORD }),
      "already_endorsed",
    );
    const last = await w.done("session:ann", endorseAdministrator, { candidate, password: PASSWORD });
    assert.deepEqual(last, { outstanding: [], added: "bea", invitation: null });
    assert.deepEqual((await w.look("session:bea", ownFacts, {})).capabilities, [
      "contribute",
      "publish",
      "create_projects",
      "administer",
    ]);
    refusedWith(
      await w.act("session:fay", endorseAdministrator, { candidate, password: PASSWORD }),
      "already_administrator",
    );
    const events = w.rows(sql`SELECT event, deciders FROM ${MEMBER_EVENTS} WHERE member = 'bea' ORDER BY write_order`);
    assert.deepEqual(events.at(-1), { event: "administrator_added", deciders: '["ann","fay"]' });
  },

  // canon:xr00fe — A later administrator needs the endorsement of every existing one
  "a new person is invited as an administrator only once every endorsement is in": async (state) => {
    const w = await administered(state, ["ann"]);
    const candidate = { cover: "Green" as Cover };
    const first = await w.done("session:ann", endorseAdministrator, { candidate, password: PASSWORD });
    assert.deepEqual(first, { outstanding: ["fay"], added: null, invitation: null });
    const last = await w.done("session:fay", endorseAdministrator, { candidate, password: PASSWORD });
    assert.equal(last.added, null);
    assert.ok(last.invitation !== null);
    await w.done(undefined, enroll, { invitation: last.invitation.secret, handle: "gus", password: PASSWORD });
    assert.equal(await isAdministrator(w, "gus"), true);
  },

  "an endorsement refuses a candidate who cannot be added, and every caller but an administrator's session": async (
    state,
  ) => {
    const w = await administered(state, []);
    await w.member("ann");
    await w.member("cy");
    await w.done("operator", deactivateMember, { member: actor("cy"), reason: null });
    const endorse = (by: string, member: string, password = PASSWORD) =>
      w.act(by, endorseAdministrator, { candidate: { member: actor(member) }, password });
    refusedWith(await endorse("session:fay", "zed"), "member_absent");
    refusedWith(await endorse("session:fay", "cy"), "member_inactive");
    refusedWith(await endorse("session:ann", "cy"), "not_an_administrator");
    refusedWith(await endorse("bare:fay", "ann"), "not_a_session");
    // canon:ecaq42 — No operator bearer token delivers an authored act
    assert.deepEqual(
      await w.door({
        op: "endorse_administrator",
        args: { candidate: { member: "ann" }, password: PASSWORD },
        credential: "operator",
      }),
      { ok: false, code: "class_refused", refusedClass: "operator" },
    );
    refusedWith(
      await w.door({
        op: "endorse_administrator",
        args: { candidate: { member: "ann", cover: "x" } },
        credential: "session:fay",
      }),
      "arguments_malformed",
    );
  },

  // canon:hsk2aa — The operator's bearer token may still do some custodial acts, recorded as the operator's
  "the operator proposes an administrator, and the addition still waits for every administrator": async (state) => {
    const w = await administered(state, []);
    await w.member("ann");
    const candidate = { member: actor("ann") };
    assert.deepEqual(await w.done("operator", proposeAdministrator, { candidate }), {
      outstanding: ["fay"],
      added: null,
      invitation: null,
    });
    assert.equal(await isAdministrator(w, "ann"), false);
    refusedWith(await w.act("session:fay", proposeAdministrator, { candidate }), "class_refused");
    refusedWith(
      await w.act("operator", proposeAdministrator, { candidate: { member: actor("zed") } }),
      "member_absent",
    );
    refusedWith(
      await w.act("operator", proposeAdministrator, { candidate: { member: actor("fay") } }),
      "already_administrator",
    );
    const last = await w.done("session:fay", endorseAdministrator, { candidate, password: PASSWORD });
    assert.equal(last.added, "ann");
  },

  // canon:hsk2aa — The operator's bearer token may still do some custodial acts, recorded as the operator's
  "an operator's proposal made before any administrator exists adds nobody": async (state) => {
    const w = world(state);
    const standing = await w.done("operator", proposeAdministrator, { candidate: { cover: "First" as Cover } });
    assert.deepEqual(standing, { outstanding: [], added: null, invitation: null });
    refusedWith(
      await w.act("operator", proposeAdministrator, { candidate: { member: actor("zed") } }),
      "member_absent",
    );
  },

  // canon:6gpj97 — Removing an administrator takes a majority of all administrators
  // canon:xnd1m9 — A removal is recorded with the deciders and a reason
  // canon:2jsg1h — The system names the voter from the session
  "removal takes a majority of all administrators, the target counted and not voting": async (state) => {
    const w = await administered(state, ["ann", "bea", "cy"]);
    const vote = (by: string, password = PASSWORD) =>
      w.act(`session:${by}`, voteAdministratorRemoval, {
        member: actor("cy"),
        reason: reason(`${by}'s reason`),
        password,
      });
    refusedWith(await vote("cy"), "target_cannot_vote");
    refusedWith(await vote("fay", "wrong"), "password_unconfirmed");
    assert.deepEqual(value(await vote("fay")), { votes: 1, needed: 3, removed: false });
    refusedWith(await vote("fay"), "already_voted");
    assert.deepEqual(value(await vote("ann")), { votes: 2, needed: 3, removed: false });
    assert.deepEqual(value(await vote("bea")), { votes: 3, needed: 3, removed: true });
    assert.equal(await isAdministrator(w, "cy"), false);
    assert.equal((await w.look("session:fay", memberFacts, { member: actor("cy") })).active, true);
    const removed = w.rows(
      sql`SELECT event, deciders, reason FROM ${MEMBER_EVENTS} WHERE member = 'cy' ORDER BY write_order`,
    );
    assert.deepEqual(removed.at(-1), {
      event: "administrator_removed",
      deciders: '["ann","bea","fay"]',
      reason: "fay's reason",
    });
    refusedWith(await vote("fay"), "not_administrator");
    refusedWith(
      await w.act("session:fay", voteAdministratorRemoval, {
        member: actor("zed"),
        reason: reason("r"),
        password: PASSWORD,
      }),
      "member_absent",
    );
    refusedWith(await vote("cy"), "not_an_administrator");
  },

  // canon:x2qz0s — With two administrators, removal is impossible
  "with two administrators, a removal never carries": async (state) => {
    const w = await administered(state, ["ann"]);
    const standing = await w.done("session:fay", voteAdministratorRemoval, {
      member: actor("ann"),
      reason: reason("r"),
      password: PASSWORD,
    });
    assert.deepEqual(standing, { votes: 1, needed: 2, removed: false });
    refusedWith(
      await w.act("session:ann", voteAdministratorRemoval, {
        member: actor("ann"),
        reason: reason("r"),
        password: PASSWORD,
      }),
      "target_cannot_vote",
    );
  },

  // canon:0ww3af — Changing administrators always asks for the member's password again
  "a password asked again is refused while the seam of member secrets is unregistered": async (state) => {
    const w = world(state, { register: false });
    w.seedAdministrator("fay");
    w.seedAdministrator("ann");
    refusedWith(
      await w.act("session:fay", endorseAdministrator, { candidate: { cover: "C" as Cover }, password: PASSWORD }),
      "secrets_unready",
    );
    refusedWith(
      await w.act("session:fay", voteAdministratorRemoval, {
        member: actor("ann"),
        reason: reason("r"),
        password: PASSWORD,
      }),
      "secrets_unready",
    );
    refusedWith(await w.act("session:fay", stepDown, { password: PASSWORD }), "secrets_unready");
  },

  // canon:2yqzb2 — Only the last administrator may not step down
  "an administrator steps down and stays a member, save the last": async (state) => {
    const w = await administered(state, ["ann"]);
    refusedWith(await w.act("session:ann", stepDown, { password: "wrong" }), "password_unconfirmed");
    assert.deepEqual(await w.done("session:ann", stepDown, { password: PASSWORD }), { member: "ann" });
    assert.equal(await isAdministrator(w, "ann"), false);
    refusedWith(await w.act("session:fay", stepDown, { password: PASSWORD }), "last_administrator");
    refusedWith(await w.act("session:ann", stepDown, { password: PASSWORD }), "not_an_administrator");
  },

  // canon:waw3dw — An administrator may create a website key
  // canon:rykj8f — The key and the link invite only ordinary members, under a daily cap
  // canon:xegkes — A website invitation expires after seven days and can be withdrawn
  // canon:bc22ad — Using the website key or the join link is a member-side act
  // canon:dbway1 — Joins by website or link are listed for the administrators
  "the website key invites ordinary members under its daily cap, for its term, as made by its administrator": async (
    state,
  ) => {
    const w = await administered(state, []);
    await w.member("ann");
    const args = { capabilities: ["publish"] as const, dailyCap: 2, invitationDays: 3 };
    refusedWith(await w.act("session:ann", createWebsiteKey, args), "not_an_administrator");
    refusedWith(await w.act("session:fay", createWebsiteKey, { ...args, dailyCap: 0 }), "cap_malformed");
    refusedWith(await w.act("session:fay", createWebsiteKey, { ...args, invitationDays: 1.5 }), "term_malformed");
    const { key } = await w.done("session:fay", createWebsiteKey, args);
    const first = await w.done(undefined, inviteThroughWebsite, { key, cover: "Visitor one" });
    await w.done(undefined, inviteThroughWebsite, { key, cover: "Visitor two" });
    refusedWith(await w.act(undefined, inviteThroughWebsite, { key, cover: "Visitor three" }), "daily_cap_reached");
    refusedWith(await w.act(undefined, inviteThroughWebsite, { key, cover: "" }), "arguments_malformed");
    await w.done(undefined, enroll, { invitation: first.secret, handle: "vic", password: PASSWORD });
    const vic = (await w.look("session:fay", roster, {})).find((e) => e.member === "vic");
    assert.deepEqual(
      [vic?.administrator, vic?.capabilities, vic?.invitedBy, vic?.through],
      [false, ["publish"], "fay", "website"],
    );
    w.clock.advance(DAY + 1);
    const later = await w.done(undefined, inviteThroughWebsite, { key, cover: "Visitor four" });
    assert.deepEqual(await w.done("session:fay", withdrawInvitation, { invitation: later.invitation }), {
      invitation: later.invitation,
    });
    const lapsing = await w.done(undefined, inviteThroughWebsite, { key, cover: "Visitor five" });
    w.clock.advance(3 * DAY);
    refusedWith(
      await w.act(undefined, enroll, { invitation: lapsing.secret, handle: "late", password: PASSWORD }),
      "invitation_unusable",
    );
    // A new key replaces the old one, which then opens nothing.
    const { key: replacement } = await w.done("session:fay", createWebsiteKey, args);
    for (const unusable of [key, "never issued", 12, undefined])
      refusedWith(await w.act(undefined, inviteThroughWebsite, { key: unusable, cover: "V" }), "issued_key_unusable");
    await w.done(undefined, inviteThroughWebsite, { key: replacement, cover: "Visitor six" });
  },

  // canon:je0x6v — An administrator may enable one reusable join link
  // canon:rykj8f — The key and the link invite only ordinary members, under a daily cap
  "the join link is off until switched on, replaced by a new one, and switched off at once": async (state) => {
    const w = await administered(state, []);
    refusedWith(await w.act(undefined, inviteThroughJoinLink, { link: "anything", cover: "P" }), "issued_key_unusable");
    const on = { on: true, capabilities: ["contribute"], dailyCap: 1 } as const;
    refusedWith(await w.act("session:fay", setJoinLink, { ...on, dailyCap: -1 }), "cap_malformed");
    const { link } = await w.done("session:fay", setJoinLink, on);
    assert.ok(link !== null);
    const made = await w.done(undefined, inviteThroughJoinLink, { link, cover: "Passer-by" });
    refusedWith(await w.act(undefined, inviteThroughJoinLink, { link, cover: "Another" }), "daily_cap_reached");
    await w.done(undefined, enroll, { invitation: made.secret, handle: "pat", password: PASSWORD });
    const pat = (await w.look("session:fay", roster, {})).find((e) => e.member === "pat");
    assert.deepEqual([pat?.invitedBy, pat?.through, pat?.administrator], ["fay", "join_link", false]);
    const { link: second } = await w.done("session:fay", setJoinLink, on);
    refusedWith(await w.act(undefined, inviteThroughJoinLink, { link, cover: "Old link" }), "issued_key_unusable");
    assert.deepEqual(await w.done("session:fay", setJoinLink, { on: false }), { link: null });
    refusedWith(await w.act(undefined, inviteThroughJoinLink, { link: second, cover: "Off" }), "issued_key_unusable");
    refusedWith(
      await w.door({ op: "set_join_link", args: { on: "yes" }, credential: "session:fay" }),
      "arguments_malformed",
    );
    refusedWith(await w.act("bare:fay", setJoinLink, { on: false }), "not_a_session");
  },
});

function value<T>(outcome: { readonly ok: boolean; readonly value?: unknown }): T {
  assert.ok(outcome.ok, "refused");
  return (outcome.value as { readonly written: T }).written;
}
