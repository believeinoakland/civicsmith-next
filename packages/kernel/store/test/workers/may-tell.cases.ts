// What a locked copy keeps of whether it may tell who a source is: only a member's "No" lets it go to a lawyer, and
// whatever nobody answered for is held back.
import assert from "node:assert/strict";
import type { Id } from "@civicsmith/kernel-grammar";
import { casesObject } from "@civicsmith/workers-test/cases";
import {
  askHoldOf,
  bindPackage,
  type HoldAsking,
  type LockJudged,
  lockedRemovals,
  nameLockedReader,
  type RemovalSaid,
  registerHoldCheck,
  registerLocks,
  registerRemovalSaid,
  releaseLocked,
  run,
  sql,
  transact,
} from "../../contract.ts";
import { attribution, notesTable, pkg, raw, storeOver, value } from "./support.ts";

const START = "1970-01-01T00:00:00Z" as Parameters<typeof lockedRemovals>[1];
const DONE = { ok: true, value: true } as const;
const WHOLE: HoldAsking = { over: { form: "whole" } };
const on = (bundle: string): HoldAsking => ({ over: { form: "bundle", bundle: bundle as Id<string> } });
const after = (document: string): HoldAsking => ({ ...WHOLE, follows: document as Id<string> });
/** An answer, a new one for each act. */
const no = (): RemovalSaid => ({ mayTell: false });
const yes = (): RemovalSaid => ({ mayTell: true });

/** A store whose judge has everything locked until the case says otherwise, and a call whose answer the case sets once its
 *  reader is registered. */
function setUp(state: DurableObjectState) {
  const store = storeOver(state);
  const notes = notesTable();
  const own = value(
    bindPackage(store, { name: pkg("app-a"), scope: "corpus", tables: [notes], idKinds: [], dependsOn: [] }),
  );
  const reader = value(nameLockedReader(store, pkg("app-a"), []));
  const now: { said: RemovalSaid | null; stands: boolean; judged: LockJudged } = {
    ...{ said: null, stands: true, judged: "locked" },
  };
  value(registerLocks(store, async () => now.judged));
  value(registerHoldCheck(store, async () => now.stands));
  const removals = () => lockedRemovals(reader, START, 0, 100).removals;
  let made = 0;
  /** Writes a note, and removes it in one commit of an asking's work, which is undone where `stands` says so. */
  const attempt = (asking: HoldAsking, stands: boolean) => {
    const id = `n${++made}`;
    value(
      transact(own, attribution(), (tx) => {
        value(run(tx, sql`INSERT INTO ${notes} (id, body, bundle) VALUES (${id}, 'secret', NULL)`));
        return DONE;
      }),
    );
    return askHoldOf(own, asking, () =>
      transact(own, attribution(), (tx) => {
        value(run(tx, sql`DELETE FROM ${notes} WHERE id = ${id}`));
        return stands ? DONE : ({ ok: false, code: "undone" } as const);
      }),
    );
  };
  const goes = async (asking: HoldAsking = WHOLE) => {
    value(await attempt(asking, true));
    return removals().at(-1) ?? assert.fail("nothing was locked");
  };
  return { store, own, now, removals, attempt, goes };
}

export const Cases = casesObject({
  // canon:5qbxm3 — A litigation hold stops an expunging for confidentiality; one for the other three grounds proceeds, with the hold recorded on it
  "only what a member said no of is let go; what follows it has that one's answer, and all else is held back": async (
    state,
  ) => {
    const { store, now, goes } = setUp(state);
    const early = await goes();
    assert.equal(early.told, early.removal, "no reader is registered yet");
    registerRemovalSaid(store, () => now.said);
    assert.throws(() => registerRemovalSaid(store, () => null), /already registered/);

    const cleared = await goes();
    assert.equal(cleared.told, cleared.removal, "in no member's call");
    now.said = yes();
    const [first, second] = [await goes(on("D1")), await goes()];
    assert.deepEqual([first.told, second.told], [first.removal, first.removal], "one number for one act");
    now.said = no();
    assert.equal((await goes()).told, null);

    // A passage went first, of which they said no, and what followed it; then the whole document, of which they said yes.
    assert.equal((await goes(on("D2"))).told, null);
    now.said = null;
    assert.equal((await goes(after("D2"))).told, null);
    now.said = yes();
    const whole = await goes(on("D2"));
    assert.equal(whole.told, whole.removal);
    now.said = null;
    assert.equal((await goes(after("D2"))).told, whole.removal);
    // Of D3 nothing was locked, so that nothing tells what was answered of it.
    const alone = await goes(after("D3"));
    assert.equal(alone.told, alone.removal);
  },

  "what follows is let go by a no of what it follows alone, and not where the call, or what went since, says otherwise":
    async (state) => {
      const { store, now, removals, attempt, goes } = setUp(state);
      registerRemovalSaid(store, () => now.said);
      // A call's "No" is of its own act, and of D1 nothing tells what was answered.
      now.said = no();
      const unknown = await goes(after("D1"));
      assert.equal(unknown.told, unknown.removal);

      assert.equal((await goes(on("D2"))).told, null);
      now.said = yes();
      const said = await goes(after("D2"));
      assert.equal(said.told, said.removal);

      // A passage of D3 was locked, with a "No"; then all of D3 went for good, with a "Yes", and left no copy.
      now.said = no();
      const passage = await goes(on("D3"));
      now.said = yes();
      now.judged = "free";
      value(await attempt(on("D3"), true));
      now.said = null;
      now.judged = "locked";
      assert.equal((await goes(after("D3"))).told, passage.removal);
      assert.equal(removals().find(({ removal }) => removal === passage.removal)?.told, null);
    },

  "two acts are never one: neither by the number of a commit that was undone, nor by an answer that came while one waited":
    async (state) => {
      const { store, now, attempt, goes } = setUp(state);
      registerRemovalSaid(store, () => now.said);
      const [one, other] = [yes(), yes()];
      now.said = one;
      assert.equal((await attempt(WHOLE, false)).ok, false);
      now.said = other;
      const theirs = await goes();
      now.said = one;
      const again = await goes();
      assert.deepEqual([theirs.told, again.told], [theirs.removal, again.removal]);

      now.said = no();
      const going = goes();
      now.said = yes();
      assert.equal((await going).told, null);
    },

  "a copy locked before answers were kept is held back, before and after the next one, and the mark goes with its copy":
    async (state) => {
      const { store, own, now, removals, goes } = setUp(state);
      registerRemovalSaid(store, () => now.said);
      now.said = no();
      const { removal } = await goes();
      // The table as it was made before.
      raw(state, "ALTER TABLE store__locked DROP COLUMN told");
      const told = () => removals().map((one) => one.told);
      assert.deepEqual(told(), [removal]);
      await goes();
      assert.deepEqual(told(), [removal, null]);

      now.stands = false;
      assert.equal(await releaseLocked(own, 10), false);
      assert.deepEqual(raw(state, "SELECT n FROM store__locked"), []);
    },
});
