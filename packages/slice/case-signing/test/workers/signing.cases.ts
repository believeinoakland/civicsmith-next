// The signing of a case: what its owner is told, what refuses it, and that it comes out once.
import assert from "node:assert/strict";
import { fileKey } from "@civicsmith/kernel-store";
import { dayOf } from "@civicsmith/slice-case-facts";
import { agreeToCase, withholdAgreement } from "@civicsmith/slice-case-preparation";
import { sayWhetherAgainst } from "@civicsmith/slice-citing";
import { listCases } from "@civicsmith/slice-public-read";
import { dropCarried, publishedEdition } from "@civicsmith/slice-publication";
import { casesObject } from "@civicsmith/workers-test/cases";
import { at, DAY, HOUR, member, SECOND, TIPS, value, type Who } from "@civicsmith/world";
import { revoke } from "@civicsmith/world/keys";
import { publicationOf } from "@civicsmith/world/slice-publication";
import * as C from "../../contract.ts";
import {
  answeredOtherwise,
  atFile,
  credited,
  filesOf,
  holds,
  isOut,
  left,
  letter,
  named,
  pause,
  prepare,
  prepared,
  signed,
  storeStands,
  toSign,
} from "./support.ts";
import { hooksOf, NOTHING_DETERMINED, slotsOf, world } from "./world.ts";

export const Cases = casesObject({
  // canon:28se92 — Publishing is one signing: one confirmation signs the edition, its findings and their evidence
  // canon:rhyyaf — Everything the team sends or publishes carries its public identity and its declared stake
  "an owner signs what they were told, once, and the edition is out whole": async (state, env) => {
    const w = world(state, env);
    const stake = { stake: "We own the next berth.", since: at(w.clock.now()) };
    slotsOf(w).stake = stake as never;
    const its = await prepared(w);
    const signing = await toSign(w, its);
    const shown = await w.done("ann", C.signCase, signing);
    assert.equal(shown.stands.is, "published");
    assert.ok(isOut(w, its));
    assert.deepEqual([shown.by, shown.deliveredBy, shown.as], ["ann", "ann", its.as]);
    for (const file of filesOf(its)) assert.ok(await holds(w, file));
    // The public door shows what the team has at stake in it, in the same turn.
    const { cases } = await w.done("bo", listCases, { project: null, after: null, limit: 5 });
    assert.deepEqual(
      cases.map((one) => one.matterStake),
      [{ says: stake.stake, since: stake.since }],
    );
    // What follows was done: nothing is left to do, and no signature is kept here.
    assert.equal(left(w), 0);
    // The same call answers as it stands, though the check has ended; another one's signatures don't.
    assert.deepEqual(await w.done("ann", C.signCase, signing), shown);
    const other = { ...signing, signatures: { ...signing.signatures, findings: [] } };
    assert.equal(await w.refused("ann", C.signCase, other), "signing_moved");
    assert.equal(await w.refused("ann", C.whatToSign, named(its)), "not_held");
  },

  // canon:p5p0rd — Every part of the system that runs unattended assumes it can be stopped at any instant
  // canon:c4p7nt — Overlapping executions are normal; an operation that can create something first takes a self-expiring claim
  "a signing cut off at any step comes out once, by the same press, by going on or by the consumer": async (
    state,
    env,
  ) => {
    const w = world(state, env);
    const hooks = hooksOf(w);
    const cut = () => void (hooks.isCut = true);
    const press = async (signing: Awaited<ReturnType<typeof toSign>>) =>
      assert.rejects(w.ask("ann", C.signCase, signing), /cut off/);

    // Before the signing is recorded nothing is left, and the same press signs as if new.
    const first = await prepared(w);
    const signing = await toSign(w, first);
    hooks.judging = cut;
    await press(signing);
    assert.equal(left(w), 0);
    // While its files are carried: the press answers that it is under way, and going on takes it up from there.
    atFile(w, 1, cut);
    await press(signing);
    const shown = await w.done("ann", C.signCase, signing);
    assert.deepEqual([shown.stands.is, isOut(w, first)], ["publishing", false]);
    const put: string[] = [];
    hooks.files = (asks, key) => void (asks === "put" && put.push(key));
    const { stands } = await w.done("ann", C.goOnPublishing, { ...named(first), stamp: shown.stamp });
    assert.equal(stands.is, "published");
    assert.equal(put.length, 1, "what was held already is put no second time");

    // Once the edition is out, before what follows is done: the consumer finds it.
    const second = await prepared(w, { word: "second" });
    const last = await toSign(w, second);
    hooks.stake = () => {
      throw new Error("cut off");
    };
    await press(last);
    assert.deepEqual([isOut(w, second), left(w) > 0], [true, true]);
    assert.equal((await w.done("ann", C.signCase, last)).stands.is, "published");
    await w.pass(HOUR);
    assert.equal(left(w), 0);
  },

  // canon:k69p2v — The publication checks run in full, without writing anything, before the first step of signing
  "whatever refuses a case is told before it is signed, and leaves nothing": async (state, env) => {
    const w = world(state, env);
    const slots = slotsOf(w);
    const its = await prepared(w);
    const signing = await toSign(w, its);
    const { signatures } = signing;
    const unsigned = { ...signing, signatures: { ...signatures, evidence: [] } };
    assert.equal(await w.refused("ann", C.signCase, unsigned), "evidence_unsigned");
    const evidence = signatures.evidence.map((one) => ({ ...one, material: "no digest" }));
    const elsewhere = { ...signing, signatures: { ...signatures, evidence } };
    assert.equal(await w.refused("ann", C.signCase, elsewhere), "evidence_unsigned");

    const refusal = async (code: string, ...told: readonly object[]) => {
      await pause();
      const refused = await w.ask("ann", C.signCase, signing);
      assert.ok(!refused.ok && refused.code === code, JSON.stringify(refused));
      // Which state it is in, or what is wanted, is told as a fact.
      assert.deepEqual(refused.facts, told);
      assert.equal(left(w), 0);
      return w.ask("ann", C.whatToSign, named(its));
    };
    const owner = (words: string) => `@civicsmith/slice-${words}`;
    const stands = (code: string) => ({ name: "state", code, owner: owner("case-preparation") });
    slots.determined = { ...NOTHING_DETERMINED, unseen: true };
    const wants = (code: string) => ({ name: "want", code, owner: owner("case-checks") });
    const wanted = await refusal("case_not_ready", wants("in_your_sight"));
    assert.ok(wanted.ok && !wanted.value.ready && wanted.value.wants.length === 1);
    slots.determined = null;
    const untold = await refusal("not_held", stands("undetermined"), wants("readable"));
    assert.ok(!untold.ok && untold.code === "not_held");
    // Nothing of that voids it.
    slots.determined = NOTHING_DETERMINED;
    assert.ok((await w.done("ann", C.whatToSign, named(its))).ready);
    // A file on its way out of the public store stands in the way for now, and is named, not said to be untold.
    const [gone = assert.fail()] = filesOf(its);
    await env.FILES.put(fileKey(w.filesName, "published", gone), "carried before");
    hooksOf(w).files = (asks) => {
      if (asks === "delete") throw new Error("the store is away");
    };
    assert.equal((await dropCarried(publicationOf(w), gone)).ok, false);
    hooksOf(w).files = undefined;
    const going = { name: "why", code: "file_being_destroyed", owner: owner("publication") };
    const barred = await w.ask("ann", C.signCase, signing);
    assert.ok(!barred.ok && barred.code === "not_held");
    assert.deepEqual(barred.facts, [stands("undetermined"), going]);
    const told = await w.done("ann", C.whatToSign, named(its));
    assert.ok(!told.ready);
    assert.deepEqual(
      told.faults.map((one) => one.check === "not_publishable" && one.why),
      ["file_being_destroyed"],
    );
    await w.pass(HOUR);
    assert.ok((await w.done("ann", C.whatToSign, named(its))).ready);
    slots.moved.outward += 1;
    const voided = await refusal("not_held", stands("void"));
    assert.ok(!voided.ok && voided.code === "not_held");

    const next = await prepare(w, its);
    const again = await toSign(w, next);
    revoke(w, "ann");
    assert.deepEqual((await w.done("ann", C.whatToSign, named(next))).keys, []);
    assert.equal(await w.refused("ann", C.signCase, again), "key_not_accepted");
    assert.equal(left(w), 0);
  },

  // canon:343836 — A write over a stale base is never silently applied
  "of two presses one is recorded, and nothing sent late brings a stopped signing back": async (state, env) => {
    const w = world(state, env);
    const its = await prepared(w);
    const signing = await toSign(w, its);
    const second: string[] = [];
    // The second press lands whole inside the first one's wait.
    hooksOf(w).judging = async () => void second.push((await w.done("ann", C.signCase, signing)).stands.is);
    const first = await w.done("ann", C.signCase, signing);
    assert.deepEqual([first.stands.is, second], ["published", ["published"]]);

    // Signed again after a stop, it is another signing, and neither the old mark nor the old stamp is any of its.
    const again = await prepared(w, { word: "again" });
    const before = await toSign(w, again);
    const [{ sha256: file } = assert.fail("it rests on a paper")] = again.document.materials;
    const key = fileKey(w.filesName, "captured", file);
    const bytes = await (await env.FILES.get(key))?.arrayBuffer();
    await env.FILES.delete(key);
    const halted = await w.done("ann", C.signCase, before);
    assert.ok(halted.stands.is === "stopped" && halted.stands.why === "file_absent");
    // canon:qx9bnd — An expunging leaves no fingerprint of the content that somebody outside the team's copy could test
    assert.deepEqual(w.keeps(C.CASE_SIGNING_PACKAGE, again.sha256), []);
    await env.FILES.put(key, bytes ?? assert.fail("the team holds it"));
    const next = await toSign(w, again);
    assert.notEqual(next.signing, before.signing);
    // The same key over the same text gives the same signatures.
    assert.deepEqual(next.signatures, before.signatures);
    assert.equal((await w.done("ann", C.signCase, before)).stands.is, "stopped");
    assert.equal((await w.done("ann", C.signCase, next)).stands.is, "published");
    assert.equal(await w.refused("ann", C.goOnPublishing, { ...named(again), stamp: halted.stamp }), "signing_moved");
    assert.equal((await w.done("ann", C.signCase, before)).stands.is, "stopped");

    // Another owner's case of the same edition takes the place of one that is under way.
    w.here.projects.get(TIPS)?.owners.add("bo");
    const mine = await prepared(w, { word: "replaced" });
    await w.done("bo", agreeToCase, named(mine));
    const old = await toSign(w, mine);
    atFile(w, 1, () => {
      hooksOf(w).judging = async () => {
        await credited(w, mine.draft, "publishing", "bo");
        await prepare(w, { ...mine, by: "bo" });
      };
    });
    const { stands } = await w.done("ann", C.signCase, old);
    assert.ok(stands.is === "stopped" && stands.changed.includes("replaced"), JSON.stringify(stands));
  },

  // canon:b3sx20 — A signed case document answers anybody; an unsigned one answers only those with standing in its project and a live grant
  // canon:0ww3af — Changing administrators, giving someone access, destroying something for good, releasing a policy and publishing ask for the member's password again
  "a signing answers its signer, and tells others no more than what they are": async (state, env) => {
    const w = world(state, env);
    w.here.members.set("dee", member({ administers: true }));
    w.here.projects.get(TIPS)?.owners.add("cy");
    const its = await prepared(w);
    await w.done("cy", agreeToCase, named(its));
    const signing = await toSign(w, its);
    storeStands(w, false);
    const { stamp } = await w.done("ann", C.signCase, signing);
    const none = { ...named(its), preparation: "PREP-2026-zzzzzzzzzzzzzzzz" };
    const codes = async (who: Who, of: C.PreparationNamed) => [
      await w.refused(who, C.whatToSign, of),
      await w.refused(who, C.signCase, { ...signing, ...of }),
      await w.refused(who, C.goOnPublishing, { ...of, stamp }),
    ];
    const all = (code: string) => [code, code, code];
    assert.deepEqual(await codes("dee", named(its)), all("preparation_unknown"));
    assert.deepEqual(await codes("ann", none), all("preparation_unknown"));
    assert.deepEqual(await codes("bo", named(its)), all("not_an_owner"));
    assert.deepEqual(await codes("cy", named(its)), all("prepared_by_another"));
    assert.deepEqual(await w.refused({ unsigned: "ann" }, C.whatToSign, named(its)), "not_a_session");
    const unasked = { password: null };
    assert.equal(await w.refused("ann", C.signCase, signing, unasked), "password_required");
    assert.equal(await w.refused("ann", C.goOnPublishing, { ...named(its), stamp }, unasked), "password_required");
  },

  // canon:zsh6r9 — Every owner of the project agrees to what a case holds before one of them signs it
  // canon:rab5ae — A signed edition may be scheduled to publish at a time the owner chooses
  "a case is signed and published only while every owner agrees, asked again right before it is public": async (
    state,
    env,
  ) => {
    const w = world(state, env);
    w.here.members.set("dee", member());
    const place = w.here.projects.get(TIPS) ?? assert.fail("it has no such project");
    place.joined.add("dee");
    const its = await prepared(w);
    const on = named(its);
    const agrees = async (who = "bo") => {
      await w.pass(SECOND);
      await w.done(who, agreeToCase, on);
    };
    const objects = () => w.done("bo", withholdAgreement, { ...on, objection: "It leaves out the rent." });
    const all = async (who: Who = "ann") =>
      (await w.items(who, C.CASE_SIGNING_PACKAGE)).map(({ detail, options }) => [
        detail.code,
        options.map(({ op }) => op.name),
      ]);
    const stopped = ({ stands }: C.SigningShown) =>
      stands.is === "stopped" ? [stands.why, stands.changed, stands.failed] : stands.is;

    // Bo came to be an owner once what is to be signed had been read: it can't be, and nothing is left.
    const early = await toSign(w, its);
    place.owners.add("bo");
    const waits = await w.done("ann", C.whatToSign, on);
    assert.ok(!waits.ready);
    assert.deepEqual([waits.awaits, waits.faults, waits.wants], [["bo"], [], []]);
    assert.equal(await w.refused("ann", C.signCase, early), "owners_not_agreed");
    assert.equal(left(w), 0);
    assert.deepEqual(await w.done("bo", C.openRequests, on), { requests: null });
    assert.equal(await w.refused("dee", C.openRequests, on), "not_an_owner");
    assert.equal(await w.refused("cy", C.openRequests, on), "preparation_unknown");

    await agrees();
    assert.deepEqual([await all(), await all("bo")], [[["all_agreed", ["sign_case"]]], []]);
    const first = await toSign(w, its);
    storeStands(w, false);
    const { stamp } = await w.done("ann", C.signCase, first);
    storeStands(w, true);
    assert.deepEqual(await all(), []);
    // Taken back while it is carried and given again: it takes a new signature all the same.
    await objects();
    await agrees();
    const why = ["owners_not_agreed", [], []];
    assert.deepEqual(stopped(await w.done("ann", C.goOnPublishing, { ...on, stamp })), why);
    const { items } = await w.done("dee", C.signings, { project: TIPS, after: null, limit: 1 });
    assert.deepEqual(items.map(stopped), [["owners_not_agreed", [], null]]);
    assert.deepEqual((await all()).map(([code]) => code).sort(), ["all_agreed", "owners_not_agreed"]);
    await w.settle();
    assert.equal(left(w), 0);

    // Another owner while it waits for its signer: the consumer stops it within the hour.
    const second = await toSign(w, its);
    storeStands(w, false);
    assert.equal((await w.done("ann", C.signCase, second)).stands.is, "publishing");
    storeStands(w, true);
    place.owners.add("cy");
    await w.pass(HOUR);
    const { items: since } = await w.done("ann", C.signings, { project: TIPS, after: null, limit: 1 });
    assert.deepEqual(since.map(stopped), [why]);
    assert.deepEqual(await all(), [["owners_not_agreed", ["prepare_case"]]]);
    await agrees("cy");

    // Taken back once every file is carried, as the last thing is waited for.
    const third = await toSign(w, its);
    atFile(w, 4, objects);
    assert.deepEqual(stopped(await w.done("ann", C.signCase, third)), why);
    assert.equal(isOut(w, its), false);
    await agrees();

    // What the AI suggests in between, as that last thing is waited for, is decided on before it is public. Of why it
    // waits nothing is told, and once one owner has said that it isn't against the claim the agreements given stand.
    // canon:q0306b — Evidence that points the other way may be left out of a case only if the case says so, and no conclusion conflicts with it
    const between = await toSign(w, its);
    let proposal = "";
    atFile(w, 4, async () => {
      proposal = await answeredOtherwise(w, its);
    });
    assert.deepEqual(stopped(await w.done("ann", C.signCase, between)), why);
    assert.equal(isOut(w, its), false);
    const undecided = await w.done("ann", C.whatToSign, on);
    assert.ok(!undecided.ready);
    assert.deepEqual([undecided.awaits, undecided.faults, undecided.wants], [["bo", "cy", "ann"], [], []]);
    const version = its.document.chain[0]?.version ?? assert.fail("it has no finding");
    await w.done("bo", sayWhetherAgainst, { project: TIPS, version, proposal, against: false });
    await w.settle();

    // One that is over stands in no new one's way before its stop is written, and is stopped by its own reason.
    const fourth = await toSign(w, its);
    storeStands(w, false);
    assert.equal((await w.done("ann", C.signCase, fourth)).stands.is, "publishing");
    storeStands(w, true);
    assert.equal(await w.refused("ann", C.whatToSign, on), "already_signed");
    await objects();
    await agrees();
    assert.equal((await signed(w, its)).stands.is, "published");
    const { items: both } = await w.done("ann", C.signings, { project: TIPS, after: null, limit: 2 });
    assert.deepEqual(both.map(stopped), ["published", why]);
    const late = { ...on, objection: "It leaves out the rent." };
    assert.equal(await w.refused("bo", withholdAgreement, late), "not_held");
    assert.equal(await w.refused("bo", C.openRequests, on), "not_held");
  },

  // canon:tk2hrm — Nothing in a case with an unnamed source tells the hour their material came in
  "a case signed on the day an unnamed source's material came in tells that day and no hour": async (state, env) => {
    const w = world(state, env);
    const day = dayOf(at(w.clock.now()));
    const its = await prepared(w, { beside: await letter(w, "first") });
    const next = await prepared(w, { word: "next", beside: await letter(w, "next") });
    const told = await w.done("ann", C.whatToSign, named(its));
    assert.equal(Date.parse(told.hourToldUntil ?? ""), Date.parse(`${day}T00:00:00Z`) + DAY);
    await signed(w, its);
    assert.equal(value(publishedEdition(publicationOf(w), its.as)).signedAt, day);
    // On the day after it is told to the instant, and nothing is warned of.
    await w.pass(DAY);
    assert.equal((await w.done("ann", C.whatToSign, named(next))).hourToldUntil, null);
    const shown = await signed(w, next);
    assert.equal(value(publishedEdition(publicationOf(w), next.as)).signedAt, shown.signedAt);
  },

  // canon:98qhc1 — Opened to the team, a hidden project's thinking is not public, and a source the case withholds stays withheld whichever option is chosen
  "a case that opens its project is prepared again once an edition withholds a source it does not": async (
    state,
    env,
  ) => {
    const w = world(state, env);
    const its = await prepared(w, { opens: "public" });
    const signing = await toSign(w, its);
    await signed(w, await prepared(w, { word: "other", beside: await letter(w, "other") }));
    assert.equal(await w.refused("ann", C.whatToSign, named(its)), "thinking_judged_since");
    assert.equal(await w.refused("ann", C.signCase, signing), "thinking_judged_since");
  },
});
