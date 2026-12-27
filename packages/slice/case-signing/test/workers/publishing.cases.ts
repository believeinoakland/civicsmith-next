// A case signed and not yet public: what stops it, what is tried again, how its files are carried, and what follows.
import assert from "node:assert/strict";
import { arm } from "@civicsmith/kernel-scheduler";
import * as store from "@civicsmith/kernel-store";
import { fileKey } from "@civicsmith/kernel-store";
import { casePreparationRebuild, endHold } from "@civicsmith/slice-case-preparation";
import { casesObject } from "@civicsmith/workers-test/cases";
import { putBack, rebuilt, takeCopy } from "@civicsmith/workers-test/copies";
import { HOUR, TIPS } from "@civicsmith/world";
import { revoke } from "@civicsmith/world/keys";
import * as C from "../../contract.ts";
import {
  atFile,
  type Case,
  filesOf,
  handedIn,
  holds,
  isOut,
  left,
  named,
  paper,
  pause,
  prepared,
  signed,
  storeStands,
  toSign,
} from "./support.ts";
import { hooksOf, NOTHING_DETERMINED, preparationOf, signingOf, slotsOf, world } from "./world.ts";

export const Cases = casesObject({
  // canon:jp8djv — A withdrawal waiting in the inbox holds publication
  "what changes while the files are carried stops the signing once, and its files are dropped": async (state, env) => {
    const w = world(state, env);
    const owners = w.here.projects.get(TIPS)?.owners;
    const { document: theirs, withdraw } = await handedIn(w, "theirs");
    const gone = async (its: Case) => {
      for (const file of filesOf(its)) await env.FILES.delete(fileKey(w.filesName, "captured", file));
    };
    const end = (its: Case) => w.done("ann", endHold, { ...named(its), reason: "It has to wait." });
    // With each: the file at which it happens, and what was found to have changed, or to be lacking.
    type Change = readonly [string, number, (its: Case) => unknown, readonly string[], string?];
    const changes: readonly Change[] = [
      ["not_held", 2, end, ["ended"]],
      // Once every file is carried, as the edition is made ready.
      ["not_held", 5, withdraw, ["source_lapsed"], theirs],
      ["file_absent", 1, gone, [], await paper(w, "beside")],
      ["case_not_ready", 2, () => (slotsOf(w).determined = { ...NOTHING_DETERMINED, unseen: true }), ["in_your_sight"]],
      ["not_an_owner", 2, () => owners?.delete("ann"), []],
      ["key_not_accepted", 2, () => revoke(w, "ann"), []],
    ];
    for (const [nth, [why, when, change, found, beside]] of changes.entries()) {
      const its = await prepared(w, { word: `change ${"abcdef"[nth]}`, ...(beside === undefined ? {} : { beside }) });
      const signing = await toSign(w, its);
      atFile(w, when, () => change(its));
      const shown = await w.done("ann", C.signCase, signing);
      slotsOf(w).determined = NOTHING_DETERMINED;
      const toldTo = (stands: C.SigningStands) =>
        stands.is === "stopped" ? [stands.why, stands.changed, stands.failed] : stands.is;
      if (why === "not_an_owner") {
        // Whoever owns the project no more is told no more than any member: one code for every reason but two.
        assert.deepEqual(toldTo(shown.stands), ["case_not_ready", [], null]);
        owners?.add("ann");
      }
      const said = why === "not_held" ? [why, found, []] : [why, [], found];
      assert.deepEqual(toldTo((await w.done("ann", C.signCase, signing)).stands), said);
      assert.ok(!isOut(w, its));
      // The case stays stopped, whatever is sent for it later.
      assert.equal((await w.done("ann", C.goOnPublishing, { ...named(its), stamp: shown.stamp })).stands.is, "stopped");
      await w.settle();
      for (const file of filesOf(its)) assert.equal(await holds(w, file), false);
      assert.equal(left(w), 0);
    }
  },

  // canon:8ghvb1 — Undetermined is a first-class answer
  "what can't be read now is tried again, until the hours are over": async (state, env) => {
    const w = world(state, env);
    const slots = slotsOf(w);
    const its = await prepared(w);
    const signing = await toSign(w, its);
    storeStands(w, false);
    const shown = await w.done("ann", C.signCase, signing);
    assert.equal(shown.stands.is, "publishing");
    const go = () => w.done("ann", C.goOnPublishing, { ...named(its), stamp: shown.stamp });
    storeStands(w, true);
    // The check can't be told: it is settled in the same call once it can be.
    slots.moved.outward = Number.NaN;
    await w.pass(2 * HOUR);
    assert.equal((await go()).stands.is, "publishing");
    slots.moved.outward = 0;
    slots.determined = null;
    assert.equal((await go()).stands.is, "publishing");
    slots.determined = NOTHING_DETERMINED;
    assert.equal(await w.refused("ann", C.whatToSign, named(its)), "already_signed");
    assert.equal((await go()).stands.is, "published");

    const given = await prepared(w, { word: "given up" });
    const last = await toSign(w, given);
    storeStands(w, false);
    assert.equal((await w.done("ann", C.signCase, last)).stands.is, "publishing");
    await w.pass(23 * HOUR);
    storeStands(w, true);
    assert.equal((await w.done("ann", C.signCase, last)).stands.is, "publishing");
    await w.pass(HOUR);
    const over = (await w.done("ann", C.signCase, last)).stands;
    assert.equal(over.is === "stopped" && over.why, "gave_up");
    await w.settle();
    assert.equal(left(w), 0);
  },

  // canon:p5p0rd — Every part of the system that runs unattended assumes it can be stopped at any instant
  "a file in parts goes on from the part it was cut off at, and one that was lost is carried anew": async (
    state,
    env,
  ) => {
    const w = world(state, env);
    const hooks = hooksOf(w);
    // Its text is as large as itself, so each is put in two parts.
    const text = `The Board approved the lease.\n\n${"and one more line\n".repeat(480_000)}`;
    const its = await prepared(w, { text });
    const signing = await toSign(w, its);
    let parts = 0;
    hooks.parts = () => {
      parts += 1;
      if (parts === 1) hooks.isCut = true;
    };
    await assert.rejects(w.ask("ann", C.signCase, signing), /cut off/);
    const { stamp } = await w.done("ann", C.signCase, signing);
    // The public store has lost both files by the time the edition is made ready: the same call carries them again.
    hooks.judging = async () => {
      for (const lost of filesOf(its)) await env.FILES.delete(fileKey(w.filesName, "published", lost));
    };
    const { stands } = await w.done("ann", C.goOnPublishing, { ...named(its), stamp });
    assert.equal(stands.is, "published");
    for (const file of filesOf(its)) assert.ok(await holds(w, file));
    // Two files of two parts, each put twice.
    assert.equal(parts, 8);
  },

  // canon:p5p0rd — Every part of the system that runs unattended assumes it can be stopped at any instant
  "an upload begun as its signing stops is given up, and what the case signed again holds by then stays": async (
    state,
    env,
  ) => {
    const w = world(state, env);
    const hooks = hooksOf(w);
    const its = await prepared(w, {
      text: `The Board approved the lease.\n\n${"and one more line\n".repeat(480_000)}`,
    });
    const signing = await toSign(w, its);
    let parts = 0;
    let abandoned = 0;
    hooks.parts = () => void (parts += 1);
    // Its hours are over, and another press stops it, as the store is asked to begin the upload.
    hooks.files = async (asks) => {
      if (asks !== "createMultipartUpload") return;
      hooks.files = undefined;
      w.clock.advance(24 * HOUR);
      assert.equal((await w.done("ann", C.signCase, signing)).stands.is, "stopped");
    };
    const { stands } = await w.done("ann", C.signCase, signing);
    assert.deepEqual([stands.is, parts, abandoned], ["stopped", 0, 0]);

    // The case is signed again as that upload is given up, and has one file whole when the store fails.
    const next = await toSign(w, its);
    const [first = assert.fail()] = [...filesOf(its)].sort();
    hooks.abandons = async () => {
      abandoned += 1;
      hooks.abandons = undefined;
      hooks.parts = () => {
        parts += 1;
        if (parts > 2) throw new Error("the store is away");
      };
      assert.equal((await w.done("ann", C.signCase, next)).stands.is, "publishing");
      hooks.parts = undefined;
      assert.ok(await holds(w, first));
    };
    await w.settle();
    assert.equal(abandoned, 1);
    assert.ok(await holds(w, first), "the file stays for the signing that has it");
  },

  // canon:6vd4ys — The instance recovers from the loss of any signal by state, never by signal
  // canon:rhyyaf — Everything the team sends or publishes carries its public identity and its declared stake
  "a check that ends stops a signing that waits, and a stake that could not be read is shown later": async (
    state,
    env,
  ) => {
    const w = world(state, env);
    const slots = slotsOf(w);
    const waiting = await prepared(w, { word: "waiting" });
    const signing = await toSign(w, waiting);
    atFile(w, 2, () => storeStands(w, false));
    const shown = await w.done("ann", C.signCase, signing);
    storeStands(w, true);
    assert.equal(shown.stands.is, "publishing");
    const held = async () => {
      let many = 0;
      for (const file of filesOf(waiting)) if (await holds(w, file)) many += 1;
      return many;
    };
    assert.equal(await held(), 1);
    await w.settle();
    const next = await arm(w.holds(C.CASE_SIGNING_PACKAGE).scheduler);
    assert.ok(next !== null && Date.parse(next) > w.clock.now(), "it waits without the alarm firing");
    await w.done("ann", endHold, { ...named(waiting), reason: "It has to wait." });
    await w.settle();
    assert.deepEqual([left(w), await held()], [0, 0]);

    const out = await prepared(w, { word: "out" });
    slots.isStakeUnread = true;
    assert.equal((await signed(w, out)).stands.is, "published");
    await w.settle();
    assert.equal(left(w), 1);

    // One that throws each time it is looked at keeps nothing from the one behind it.
    const behind = await prepared(w, { word: "behind" });
    const its = await toSign(w, behind);
    storeStands(w, false);
    await w.done("ann", C.signCase, its);
    storeStands(w, true);
    const broken = () => {
      hooksOf(w).stake = broken;
      throw new Error("it can't be shown");
    };
    hooksOf(w).stake = broken;
    // Both are due at once, the one that throws before the other.
    w.clock.advance(HOUR);
    await w.done("ann", endHold, { ...named(behind), reason: "It has to wait." });
    await assert.rejects(w.settle(), /a consumer threw/);
    const { items } = await w.done("ann", C.signings, { project: TIPS, after: null, limit: 1 });
    assert.equal(items[0]?.stands.is, "stopped");
    hooksOf(w).stake = undefined;
    slots.isStakeUnread = false;
    await w.pass(HOUR);
    assert.equal(left(w), 0);
  },

  // canon:j69h1r — An export carries every declared table by its export class, naming what travels without rows
  // canon:8ghvb1 — Undetermined is a first-class answer
  "in a copy put back a signing under way is stopped, and one that was out is gone on with": async (state, env) => {
    const w = world(state, env);
    const out = await prepared(w, { word: "out" });
    const outs = await toSign(w, out);
    hooksOf(w).stake = () => {
      throw new Error("cut off");
    };
    await assert.rejects(w.ask("ann", C.signCase, outs), /cut off/);
    const live = await prepared(w, { word: "live" });
    const lives = await toSign(w, live);
    storeStands(w, false);
    const { stamp } = await w.done("ann", C.signCase, lives);
    // Each step ends what it stored: starting twice and putting back would else be one write, too long for a slow machine.
    await pause();
    const taken = takeCopy(store as never, state, w.store, C.CASE_SIGNING_PACKAGE.name);
    // No signature over what is not public leaves, nor how far its files were carried; and what tells of a source, or in
    // which session, only to those who administer.
    const classes = Object.fromEntries(
      taken.tables
        .filter((one) => one.owner === C.CASE_SIGNING_PACKAGE.name)
        .map((one) => [one.table, one.exportClass]),
    );
    for (const name of ["signature", "given", "carried", "owing"]) assert.equal(classes[name], "never");
    for (const name of ["session", "withheld", "judgment", "covered", "mark_key", "stopped"])
      assert.equal(classes[name], "administrators_only");

    await state.storage.deleteAll();
    await pause();
    const again = world(state, env);
    await again.ready();
    await pause();
    putBack(store as never, again.store, C.CASE_SIGNING_PACKAGE.name, taken);
    await pause();
    rebuilt(casePreparationRebuild(preparationOf(again)));
    rebuilt(C.caseSigningRebuild(signingOf(again)));
    assert.ok(left(again) > 0, "what follows the edition that is out is owed again");
    await again.settle();
    assert.equal(left(again), 0);
    const { stands } = await again.done("ann", C.goOnPublishing, { ...named(live), stamp });
    assert.ok(stands.is === "stopped" && stands.why === "not_held");
    assert.deepEqual(stands.changed, ["put_back"]);
    // The signatures sent again are known no more as the same.
    assert.equal(await again.refused("ann", C.signCase, lives), "signing_moved");
  },
});
