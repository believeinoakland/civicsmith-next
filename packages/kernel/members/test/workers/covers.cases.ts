// The covers, kept apart from what leaves in the open: what a copy carries of them, what an administrator's part puts
// back, the move of those held beside the handle before, and one given to a member who has none.
import assert from "node:assert/strict";
import { type Instant, parseInstant } from "@civicsmith/kernel-grammar";
import { bindItemPackage, createItemCatalog, itemReader, readItems } from "@civicsmith/kernel-notice";
import * as kernelStore from "@civicsmith/kernel-store";
import { run, sql, transact } from "@civicsmith/kernel-store";
import { casesObject } from "@civicsmith/workers-test/cases";
import { putBack, takeCopy } from "@civicsmith/workers-test/copies";
import {
  ACCESS_ITEMS,
  ADMINISTRATOR_ENDED_ITEMS,
  COVER_GIVEN_ITEMS,
  type Cover,
  coverReader,
  endorseAdministrator,
  enroll,
  giveCover,
  inviteMember,
  MEMBERS_PACKAGE,
  memberFacts,
  membersLocked,
  membersRebuild,
  ownFacts,
  type Remark,
  registerAccessItems,
  registerAdministratorEndedItems,
  registerCoverGivenItems,
  setPairingPublished,
  stepDown,
  voteAdministratorRemoval,
  withdrawInvitation,
} from "../../contract.ts";
import { ADDITIONS, CANDIDATES, COVERS, MEMBERS } from "../../src/tables.ts";
import { actor, DAY, PASSWORD, refusedWith, value, type world as World, world } from "./support.ts";

const BY = MEMBERS_PACKAGE.name;
type W = ReturnType<typeof World>;
const coverOf = (text: string) => text as Cover;
const OPENED: Instant = value(parseInstant("2026-12-21T09:30:00.000Z"));

/** Every cover of the roster, by handle. */
const covers = (w: W) => w.toAuthority.rostered().map(({ member, cover }) => [member, cover]);

/** What the member is told, as the codes of its summaries and details. */
function toldIn(w: W) {
  const catalog = createItemCatalog();
  const kinds = [...ACCESS_ITEMS, ...ADMINISTRATOR_ENDED_ITEMS, ...COVER_GIVEN_ITEMS];
  const hold = value(bindItemPackage(catalog, MEMBERS_PACKAGE.name, kinds));
  value(registerAccessItems(w.root, hold));
  value(registerAdministratorEndedItems(w.root, hold));
  value(registerCoverGivenItems(w.root, hold));
  const reader = itemReader(catalog);
  return async (by: string) => {
    const read = await readItems(reader, await w.admit(`session:${by}`), 20, new Promise<never>(() => {}));
    return value(read).producers.flatMap((one) => {
      if (one.answered !== true) return assert.fail(JSON.stringify(one));
      return one.items.map(({ summary, detail }) => [
        summary.code,
        summary.values.who ?? summary.values.cover,
        detail.code,
      ]);
    });
  };
}

export const Cases = casesObject({
  // canon:0mywrp — Only administrators, and the member themselves, see cover and handle together
  // canon:5871np — A team's copy is complete with an administrator's signature, and a reduced one without
  "a copy holds no cover in the open, and an administrator's part alone has them and puts them back": async (state) => {
    const old = world(state);
    await old.founded();
    await old.member("ann");
    const candidate = { cover: coverOf("cover of bea") };
    const standing = await old.done("session:fay", endorseAdministrator, { candidate });
    const invited = old.rows(sql`SELECT cover FROM ${ADDITIONS}`);
    assert.deepEqual(invited, [{ cover: null }], "nor is there one in the open before somebody invited has joined");
    const secret = standing.invitation?.secret;
    await old.done(undefined, enroll, { invitation: secret, handle: "bea", password: PASSWORD });
    const had = covers(old);
    assert.deepEqual(had, [
      ["ann", "cover of ann"],
      ["bea", "cover of bea"],
      ["fay", "fay"],
    ]);

    const { seen, seesAny } = membersLocked(old.root);
    const part = [...seen(await old.admit("away:bea"))];
    assert.deepEqual(part, [
      { table: "covers", key: "ann", row: { member: "ann", cover: "cover of ann", given_by: null, given_at: null } },
      { table: "covers", key: "bea", row: { member: "bea", cover: "cover of bea", given_by: null, given_at: null } },
    ]);
    assert.deepEqual(seen(await old.admit("session:fay")), part);
    for (const other of ["session:ann", "bare:fay", "ai:fay", "operator"]) {
      const call = await old.admit(other);
      assert.deepEqual([seen(call), seesAny?.(call)], [[], false], other);
    }
    const copy = takeCopy(kernelStore, state, old.store, BY);
    assert.ok(!JSON.stringify([copy.rows, copy.markers]).includes("cover of"), "no file of a copy names a cover");

    await state.storage.deleteAll();
    const w = world(state);
    putBack(kernelStore, w.store, BY, copy);
    assert.deepEqual(covers(w), [
      ["ann", null],
      ["bea", null],
      ["fay", "fay"],
    ]);
    await w.done("session:fay", giveCover, { member: actor("ann"), cover: coverOf("Given anew") });
    // Another was given meanwhile the cover that a part has of cal, who is then given none by it.
    await w.member("cal");
    value(
      transact(w.own, { producedBy: { component: BY, version: "test" }, actor: actor("fay") }, (tx) => {
        value(run(tx, sql`DELETE FROM ${COVERS} WHERE member = 'cal'`));
        return { ok: true, value: true };
      }),
    );
    const same = { member: "cal", cover: "given  ANEW", given_by: null, given_at: null };
    part.push({ table: "covers", key: "cal", row: same });
    // Two whom invitations gave one cover both had it in the copy, and do again.
    await w.member("dan");
    await w.member("eve");
    value(
      transact(w.own, { producedBy: { component: BY, version: "test" }, actor: actor("fay") }, (tx) => {
        value(run(tx, sql`DELETE FROM ${COVERS} WHERE member IN ('dan', 'eve')`));
        return { ok: true, value: true };
      }),
    );
    for (const member of ["dan", "eve"])
      part.push({ table: "covers", key: member, row: { member, cover: "alike", given_by: null, given_at: null } });
    const there = membersLocked(w.root);
    const odd = { table: "covers", key: "cal", row: { member: "cal", cover: "", given_by: null, given_at: null } };
    for (const _ of ["once", "again"]) assert.equal(there.putBack([...part, odd], OPENED), 1, "one can't be read");
    assert.deepEqual(covers(w), [
      ["ann", "Given anew"],
      ["bea", "cover of bea"],
      ["cal", null],
      ["dan", "alike"],
      ["eve", "alike"],
      ["fay", "fay"],
    ]);
  },

  // canon:h6t7f0 — Every change to a package's tables ships with its migration
  "covers held beside the handle before are read there, and moved once": async (state) => {
    const w = world(state);
    await w.founded();
    await w.member("ann");
    value(
      transact(w.own, { producedBy: { component: BY, version: "test" }, actor: actor("fay") }, (tx) => {
        value(run(tx, sql`DELETE FROM ${COVERS} WHERE member = 'ann'`));
        value(run(tx, sql`UPDATE ${MEMBERS} SET cover = 'as before' WHERE member = 'ann'`));
        value(run(tx, sql`UPDATE ${MEMBERS} SET cover = member WHERE member = 'fay'`));
        value(
          run(
            tx,
            sql`INSERT INTO ${ADDITIONS} (addition, cover, proposed_by, state, made_at, invitation) VALUES
              ('used', 'as before', 'fay', 'done', '2026-12-20', 'gone'),
              ('open', 'to come', 'fay', 'open', '2026-12-20', NULL)`,
          ),
        );
        return { ok: true, value: true };
      }),
    );
    const had = [
      ["ann", "as before"],
      ["fay", "fay"],
    ];
    assert.deepEqual(covers(w), had);
    for (const _ of ["once", "again"]) assert.equal(membersRebuild(w.root).rebuild(null), null);
    assert.deepEqual(covers(w), had);
    assert.deepEqual(w.rows(sql`SELECT member, cover FROM ${MEMBERS} ORDER BY member`), [
      { member: "ann", cover: "" },
      { member: "fay", cover: "" },
    ]);
    assert.deepEqual(w.rows(sql`SELECT member, cover FROM ${COVERS}`), [{ member: "ann", cover: "as before" }]);
    assert.deepEqual(w.rows(sql`SELECT addition, cover, state FROM ${ADDITIONS} ORDER BY addition`), [
      { addition: "open", cover: null, state: "open" },
      { addition: "used", cover: null, state: "done" },
    ]);
    assert.deepEqual(w.rows(sql`SELECT addition, cover FROM ${CANDIDATES}`), [{ addition: "open", cover: "to come" }]);
  },

  // canon:0mywrp — Only administrators, and the member themselves, see cover and handle together
  // canon:c8qt8r — A cover is a distinguishing label, never a legal name
  "an administrator gives a cover only where none is held and nobody else had it, and the member alone is told": async (
    state,
  ) => {
    const w = world(state);
    await w.founded();
    for (const handle of ["ann", "bea", "cal"]) await w.member(handle);
    const told = toldIn(w);
    const before = await told("fay");
    value(
      transact(w.own, { producedBy: { component: BY, version: "test" }, actor: actor("fay") }, (tx) => {
        value(run(tx, sql`DELETE FROM ${COVERS} WHERE member IN ('ann', 'bea')`));
        return { ok: true, value: true };
      }),
    );
    const give = (by: string, member: string, cover: string) =>
      w.act(`session:${by}`, giveCover, { member: actor(member), cover: coverOf(cover) });
    refusedWith(await give("cal", "ann", "Green"), "not_an_administrator");
    refusedWith(await give("fay", "nobody", "Green"), "member_absent");
    refusedWith(await give("fay", "ann", " "), "arguments_malformed");
    refusedWith(await give("fay", "ann", "Cover  of CAL"), "cover_taken", "one that somebody has");
    refusedWith(await give("fay", "ann", "cover of bea"), "cover_taken", "one that somebody joined by");
    refusedWith(await give("fay", "fay", "Green"), "cover_held");
    const coming = { cover: coverOf("the neighbour"), capabilities: [] };
    const { invitation } = await w.done("session:fay", inviteMember, coming);
    refusedWith(await give("fay", "ann", "The Neighbour"), "cover_taken", "one that somebody is invited under");
    await w.done("session:fay", withdrawInvitation, { invitation });
    // Her yes was of the cover she had: nobody learns from it that she was given another.
    await w.done("session:ann", setPairingPublished, { member: actor("ann"), published: true });
    const green = { member: actor("ann"), cover: coverOf("Green") };
    assert.deepEqual(await w.done("session:fay", giveCover, green), { member: "ann" });
    refusedWith(await give("fay", "ann", "Blue"), "cover_held");

    assert.equal((await w.look("session:ann", ownFacts, {})).cover, "Green");
    assert.equal((await w.look("session:cal", memberFacts, { member: actor("ann") })).cover, null);
    // What she chose by her cover before this one was given was under another, which isn't here.
    const cover = coverReader(w.root);
    const earlier = value(parseInstant("2020-01-01T00:00:00.000Z"));
    const later = value(parseInstant("2040-01-01T00:00:00.000Z"));
    assert.deepEqual([cover(actor("ann"), later), cover(actor("ann"), earlier)], ["Green", null]);
    assert.equal(cover(actor("cal"), earlier), "cover of cal", "one that came with the invitation was always theirs");
    assert.deepEqual(await told("ann"), [["cover_given", "Green", "cover_who_sees"]]);
    assert.deepEqual([await told("bea"), await told("cal")], [[], []]);
    assert.deepEqual(await told("fay"), before, "nor is an administrator told that one was given");
    w.clock.advance(30 * DAY);
    assert.deepEqual(await told("ann"), []);
  },

  // canon:0ww3af — Changing administrators, giving someone access, destroying something for good, releasing a policy and publishing ask for the member's password again
  "an invitation that was withdrawn is told no more": async (state) => {
    const w = world(state);
    await w.founded();
    const told = toldIn(w);
    const invited = await w.done("session:fay", inviteMember, { cover: coverOf("the neighbour"), capabilities: [] });
    assert.deepEqual(await told("fay"), [["member_invited", "the neighbour", "if_not_meant"]]);
    await w.done("session:fay", withdrawInvitation, { invitation: invited.invitation });
    assert.deepEqual(await told("fay"), []);
  },

  // canon:wt1d2f — Who stops being an administrator is told so, and so are the administrators who are left
  "of two who ceased to administer, only the later is told as what left one administrator": async (state) => {
    const w = world(state);
    await w.founded();
    for (const handle of ["ann", "bea"]) {
      w.seedAdministrator(handle);
      w.kept.set(handle, PASSWORD);
    }
    const told = toldIn(w);
    const against = { member: actor("bea"), reason: "Never here." as Remark };
    for (const by of ["fay", "ann"]) await w.done(`session:${by}`, voteAdministratorRemoval, against);
    w.clock.advance(DAY);
    await w.done("session:ann", stepDown, {});
    assert.deepEqual(await told("fay"), [
      ["stepped_down", "ann", "only_administrator"],
      ["voted_out", "bea", "voted_out"],
    ]);
  },
});
