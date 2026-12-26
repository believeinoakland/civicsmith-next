import assert from "node:assert/strict";
import { arm } from "@civicsmith/kernel-scheduler";
import * as store from "@civicsmith/kernel-store";
import { fileKey } from "@civicsmith/kernel-store";
import { dayOf } from "@civicsmith/slice-case-facts";
import { publishedEdition } from "@civicsmith/slice-publication";
import { casesObject } from "@civicsmith/workers-test/cases";
import { putBack, rebuilt, takeCopy } from "@civicsmith/workers-test/copies";
import { at, DAY, HOUR, id, member, TIPS, value, type Who } from "@civicsmith/world";
import { revoke } from "@civicsmith/world/keys";
import { publicationOf } from "@civicsmith/world/slice-publication";
import { paperOf } from "@civicsmith/world-published/publishers";
import * as C from "../../contract.ts";
import type { Case } from "./stand-in/case-preparation.ts";
import { filesOf, holds, isOut, left, named, papersOf, prepared, signed, toSign, unnamedOn, WAITS } from "./support.ts";
import { preparingOf, projectsOf, signingOf, world } from "./world.ts";

export const Cases = casesObject({
  // canon:28se92 — Publishing is one signing: one confirmation signs the edition, its findings and their evidence
  "an owner signs what they were told, once, and the edition is out whole": async (state, env) => {
    const w = world(state, env);
    const its = await prepared(w);
    const signing = await toSign(w, its);
    const shown = await w.done("ann", C.signCase, signing);
    assert.equal(shown.stands.is, "published");
    assert.ok(isOut(w, its));
    assert.deepEqual([shown.by, shown.deliveredBy, shown.as], ["ann", "ann", its.as]);
    for (const file of filesOf(its)) assert.ok(await holds(w, file));
    // What follows was done: nothing is left to do, and no signature is kept here.
    assert.equal(left(w), 0);
    assert.ok(preparingOf(w).cases.get(its.preparation)?.closed);
    assert.deepEqual(projectsOf(w).shown.length > 0, true);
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
    const cut = () => {
      throw new Error("cut off");
    };
    const { during } = preparingOf(w);
    const press = async (signing: Awaited<ReturnType<typeof toSign>>) =>
      assert.rejects(w.ask("ann", C.signCase, signing), /cut off/);

    // Before the signing is recorded nothing is left, and the same press signs as if new.
    const first = await prepared(w);
    const signing = await toSign(w, first);
    during.recheck = async () => cut();
    await press(signing);
    assert.equal(left(w), 0);
    assert.equal((await w.done("ann", C.signCase, signing)).stands.is, "published");

    // While its files are carried: the press answers that it is under way, and going on takes it up from there.
    const second = await prepared(w, { papers: papersOf(3) });
    const its = await toSign(w, second);
    let reads = 0;
    during.file = async () => {
      reads += 1;
      if (reads === 3) cut();
    };
    await press(its);
    const shown = await w.done("ann", C.signCase, its);
    assert.deepEqual([shown.stands.is, isOut(w, second)], ["publishing", false]);
    assert.equal(
      (await w.done("ann", C.goOnPublishing, { ...named(second), stamp: shown.stamp })).stands.is,
      "published",
    );
    // The file it was cut off at is read again, and none that was held already.
    assert.equal(reads, filesOf(second).length + 1);
    delete during.file;

    // Once the edition is out, before what follows is done: the consumer finds it.
    const third = await prepared(w);
    const last = await toSign(w, third);
    during.closing = cut;
    await press(last);
    delete during.closing;
    assert.deepEqual([isOut(w, third), third.closed], [true, false]);
    assert.equal((await w.done("ann", C.signCase, last)).stands.is, "published");
    await w.settle();
    assert.deepEqual([third.closed, left(w)], [true, 0]);
  },

  // canon:k69p2v — The publication checks run in full, without writing anything, before the first step of signing
  "whatever refuses a case is told before it is signed, and leaves nothing": async (state, env) => {
    const w = world(state, env);
    const untold = { is: "undetermined" } as const;
    const faults: readonly (readonly [string, (its: Case) => void])[] = [
      ["not_held", (its) => void (its.state = { is: "void", why: ["finding_moved"], findings: [] })],
      ["not_held", (its) => void (its.state = untold)],
      ["case_not_ready", (its) => void (its.fails = WAITS)],
      ["case_not_ready", (its) => void (its.failsLast = WAITS)],
      // What the case withholds can't be read, so what it must keep back couldn't be known.
      ["not_held", (its) => void (its.withheld = null)],
    ];
    for (const [code, change] of faults) {
      const its = await prepared(w);
      const signing = await toSign(w, its);
      change(its);
      const told = await w.ask("ann", C.whatToSign, named(its));
      if (code === "case_not_ready") assert.ok(told.ok && !told.value.ready && told.value.faults.length === 1);
      else assert.ok(!told.ok && told.code === code);
      const refused = await w.ask("ann", C.signCase, signing);
      assert.ok(!refused.ok && refused.code === code);
      // Which state it is in, or which check, is told as a fact.
      assert.equal(refused.facts?.length, 1, JSON.stringify(refused));
      assert.equal(left(w), 0);
    }
    const its = await prepared(w);
    const signing = await toSign(w, its);
    const { evidence } = signing.signatures;
    assert.equal(
      await w.refused("ann", C.signCase, { ...signing, signatures: { ...signing.signatures, evidence: [] } }),
      "evidence_unsigned",
    );
    const elsewhere = { ...signing.signatures, evidence: evidence.map((one) => ({ ...one, material: "no digest" })) };
    assert.equal(await w.refused("ann", C.signCase, { ...signing, signatures: elsewhere }), "evidence_unsigned");
    revoke(w, "ann");
    assert.deepEqual((await w.done("ann", C.whatToSign, named(its))).keys, []);
    assert.equal(await w.refused("ann", C.signCase, signing), "key_not_accepted");
    assert.equal(left(w), 0);
  },

  // canon:jp8djv — A withdrawal waiting in the inbox holds publication
  "what changes while the files are carried stops the signing once, and its files are dropped": async (state, env) => {
    const w = world(state, env);
    const { during } = preparingOf(w);
    const changes: readonly (readonly [string, (its: Case) => void])[] = [
      ["not_held", (its) => void (its.state = { is: "void", why: ["ended"], findings: [] })],
      ["case_not_ready", (its) => void (its.failsLast = WAITS)],
      ["file_absent", (its) => void its.files.set(filesOf(its).at(-1) ?? "", "file_absent")],
      ["not_an_owner", () => void w.here.projects.get(TIPS)?.owners.delete("ann")],
      ["key_not_accepted", () => revoke(w, "ann")],
    ];
    for (const [nth, [why, change]] of changes.entries()) {
      const its = await prepared(w, { papers: papersOf(2, `change ${nth}`) });
      const signing = await toSign(w, its);
      during.file = async (_reads) => {
        // Once a file is held already, so that there is one to drop.
        if ((await holds(w, filesOf(its)[0] as never)) || (await holds(w, filesOf(its)[1] as never))) change(its);
      };
      const shown = await w.done("ann", C.signCase, signing);
      delete during.file;
      const toldTo = (stands: C.SigningStands) => (stands.is === "stopped" ? [stands.why, stands.failed] : stands.is);
      if (why === "not_an_owner") {
        // Whoever owns the project no more is told no more than any member: one code for every reason but two.
        assert.deepEqual(toldTo(shown.stands), ["case_not_ready", null]);
        w.here.projects.get(TIPS)?.owners.add("ann");
      }
      const failed = why === "case_not_ready" ? ["withdrawal_waiting"] : [];
      assert.deepEqual(toldTo((await w.done("ann", C.signCase, signing)).stands), [why, failed]);
      assert.ok(!isOut(w, its));
      // The case stays stopped, whatever is sent for it later.
      assert.equal((await w.done("ann", C.signCase, signing)).stands.is, "stopped");
      assert.equal((await w.done("ann", C.goOnPublishing, { ...named(its), stamp: shown.stamp })).stands.is, "stopped");
      await w.settle();
      for (const file of filesOf(its)) assert.equal(await holds(w, file), false);
      assert.equal(left(w), 0);
    }
  },

  // canon:8ghvb1 — Undetermined is a first-class answer
  "what can't be read now is tried again, until the hours are over": async (state, env) => {
    const w = world(state, env);
    const its = await prepared(w);
    const signing = await toSign(w, its);
    for (const file of filesOf(its)) its.files.set(file, "files_unavailable");
    const shown = await w.done("ann", C.signCase, signing);
    assert.equal(shown.stands.is, "publishing");
    const go = () => w.done("ann", C.goOnPublishing, { ...named(its), stamp: shown.stamp });
    // The check can't be told: it is settled in the same call once it can be.
    its.state = { is: "undetermined" };
    its.files.clear();
    await w.pass(2 * HOUR);
    assert.equal((await go()).stands.is, "publishing");
    its.fails = { state: { is: "undetermined" } };
    its.settles = true;
    assert.equal((await go()).stands.is, "publishing");
    assert.equal(await w.refused("ann", C.whatToSign, named(its)), "already_signed");
    const given = await prepared(w, { papers: papersOf(1, "given up") });
    const last = await toSign(w, given);
    its.fails = null;
    assert.equal((await go()).stands.is, "published");

    given.files.set(filesOf(given)[0] ?? "", "files_unavailable");
    given.files.set(filesOf(given)[1] ?? "", "files_unavailable");
    assert.equal((await w.done("ann", C.signCase, last)).stands.is, "publishing");
    await w.pass(23 * HOUR);
    given.files.clear();
    assert.equal((await w.done("ann", C.signCase, last)).stands.is, "publishing");
    await w.pass(HOUR);
    const over = (await w.done("ann", C.signCase, last)).stands;
    assert.equal(over.is === "stopped" && over.why, "gave_up");
    await w.settle();
    assert.equal(left(w), 0);
  },

  // canon:343836 — A write over a stale base is never silently applied
  "of two presses one is recorded, and nothing sent late brings a stopped signing back": async (state, env) => {
    const w = world(state, env);
    const { during } = preparingOf(w);
    const its = await prepared(w);
    const signing = await toSign(w, its);
    const second: string[] = [];
    // The second press lands whole inside the first one's wait.
    during.recheck = async () => {
      second.push((await w.done("ann", C.signCase, signing)).stands.is);
    };
    const first = await w.done("ann", C.signCase, signing);
    assert.deepEqual([first.stands.is, second], ["published", ["published"]]);

    // Another owner's case of the same edition takes the place of one that is under way.
    w.here.projects.get(TIPS)?.owners.add("bo");
    const mine = await prepared(w, { papers: papersOf(2, "replaced") });
    const old = await toSign(w, mine);
    during.file = async () => {
      if (mine.state.is === "held") await prepared(w, { by: "bo", of: mine.as.case, papers: papersOf(1, "theirs") });
    };
    const stopped = await w.done("ann", C.signCase, old);
    delete during.file;
    assert.ok(stopped.stands.is === "stopped" && stopped.stands.changed.includes("replaced"));

    // Signed again after a stop, it is another signing, and neither the old mark nor the old stamp is any of its.
    const again = await prepared(w, { papers: papersOf(1, "again") });
    const before = await toSign(w, again);
    again.failsLast = WAITS;
    during.file = async () => undefined;
    again.failsLast = null;
    again.files.set(filesOf(again)[0] ?? "", "file_absent");
    const halted = await w.done("ann", C.signCase, before);
    assert.equal(halted.stands.is, "stopped");
    again.files.clear();
    const next = await toSign(w, again);
    assert.notEqual(next.signing, before.signing);
    // The same key over the same text gives the same signatures.
    assert.deepEqual(next.signatures, before.signatures);
    assert.equal((await w.done("ann", C.signCase, before)).stands.is, "stopped");
    assert.equal((await w.done("ann", C.signCase, next)).stands.is, "published");
    assert.equal(await w.refused("ann", C.goOnPublishing, { ...named(again), stamp: halted.stamp }), "signing_moved");
    assert.equal((await w.done("ann", C.signCase, before)).stands.is, "stopped");
  },

  // canon:b3sx20 — A signed case document answers anybody; an unsigned one answers only those with standing in its project and a live grant
  // canon:0ww3af — Changing administrators, giving someone access, destroying something for good, releasing a policy and publishing ask for the member's password again
  "a signing answers its signer, and tells others no more than what they are": async (state, env) => {
    const w = world(state, env);
    w.here.members.set("dee", member({ administers: true }));
    w.here.projects.get(TIPS)?.owners.add("cy");
    const its = await prepared(w);
    const signing = await toSign(w, its);
    for (const file of filesOf(its)) its.files.set(file, "files_unavailable");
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

  // canon:tk2hrm — Nothing in a case with an unnamed source tells the hour their material came in
  "a case signed on the day an unnamed source's material came in tells that day and no hour": async (state, env) => {
    const w = world(state, env);
    const day = dayOf(at(w.clock.now()));
    const its = await prepared(w, { text: unnamedOn(day), papers: papersOf(2, "a letter") });
    const told = await w.done("ann", C.whatToSign, named(its));
    assert.equal(Date.parse(told.hourToldUntil ?? ""), Date.parse(`${day}T00:00:00Z`) + DAY);
    await signed(w, its);
    assert.equal(value(publishedEdition(publicationOf(w), its.as)).signedAt, day);
    // On the day after it is told to the instant, and nothing is warned of.
    const next = await prepared(w, { text: unnamedOn(day), papers: papersOf(2, "one more") });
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
    const its = await prepared(w, { over: { opens: "public" }, papers: papersOf(1, "open") });
    const signing = await toSign(w, its);
    const other = await prepared(w, { over: { withheld: [filesOf(its)[0] as never] }, papers: papersOf(1, "other") });
    await signed(w, other);
    assert.equal(await w.refused("ann", C.whatToSign, named(its)), "thinking_judged_since");
    assert.equal(await w.refused("ann", C.signCase, signing), "thinking_judged_since");
  },

  // canon:p5p0rd — Every part of the system that runs unattended assumes it can be stopped at any instant
  "a file in parts goes on from the part it was cut off at, and one that was lost is carried anew": async (
    state,
    env,
  ) => {
    const w = world(state, env);
    const { during } = preparingOf(w);
    const large = { ...paperOf(id("INFO-2026-llllllllllllllll")), file: new Uint8Array(20 * 1024 ** 2).fill(7) };
    const its = await prepared(w, { papers: [large] });
    const signing = await toSign(w, its);
    let reads = 0;
    during.file = async () => {
      reads += 1;
      if (reads === 3) throw new Error("cut off");
    };
    await assert.rejects(w.ask("ann", C.signCase, signing), /cut off/);
    const { stamp } = await w.done("ann", C.signCase, signing);
    during.file = async () => {
      reads += 1;
    };
    const go = () => w.done("ann", C.goOnPublishing, { ...named(its), stamp });
    // The public store has lost a file by the time the edition is made ready.
    const [, text = assert.fail("the paper has a text")] = filesOf(its);
    during.recheck = () => env.FILES.delete(fileKey(w.filesName, "published", text));
    assert.equal((await go()).stands.is, "publishing");
    assert.equal((await go()).stands.is, "published");
    for (const file of filesOf(its)) assert.ok(await holds(w, file));
    // Three parts, the one it was cut off at again, the text, and the text once more.
    assert.equal(reads, 6);
  },

  // canon:6vd4ys — The instance recovers from the loss of any signal by state, never by signal
  // canon:rhyyaf — Everything the team sends or publishes carries its public identity and its declared stake
  "a check that ends stops a signing that waits, and a stake that could not be read is shown later": async (
    state,
    env,
  ) => {
    const w = world(state, env);
    const waiting = await prepared(w, { papers: papersOf(2, "waiting") });
    const [first, ...rest] = filesOf(waiting);
    for (const file of rest) waiting.files.set(file, "files_unavailable");
    const shown = await w.done("ann", C.signCase, await toSign(w, waiting));
    assert.equal(shown.stands.is, "publishing");
    await w.settle();
    const next = await arm(w.holds(C.CASE_SIGNING_PACKAGE).scheduler);
    assert.ok(next !== null && Date.parse(next) > w.clock.now(), "it waits without the alarm firing");
    waiting.state = { is: "void", why: ["ended"], findings: [] };
    await w.settle();
    assert.equal(left(w), 0);
    assert.equal(await holds(w, first as never), false);

    const out = await prepared(w, { papers: papersOf(1, "out") });
    projectsOf(w).isRead = false;
    assert.equal((await signed(w, out)).stands.is, "published");
    await w.settle();
    assert.deepEqual([out.closed, left(w)], [true, 1]);
    projectsOf(w).isRead = true;
    await w.pass(HOUR);
    assert.deepEqual([projectsOf(w).shown, left(w)], [[TIPS], 0]);
  },

  // canon:j69h1r — An export carries every declared table by its export class, naming what travels without rows
  // canon:8ghvb1 — Undetermined is a first-class answer
  "in a copy put back a signing under way is stopped, and one that was out is gone on with": async (state, env) => {
    const w = world(state, env);
    const { during, cases } = preparingOf(w);
    const out = await prepared(w, { papers: papersOf(1, "out") });
    const outs = await toSign(w, out);
    during.closing = () => {
      throw new Error("cut off");
    };
    await assert.rejects(w.ask("ann", C.signCase, outs), /cut off/);
    const live = await prepared(w, { papers: papersOf(1, "live") });
    const lives = await toSign(w, live);
    for (const file of filesOf(live)) live.files.set(file, "files_unavailable");
    const { stamp } = await w.done("ann", C.signCase, lives);
    const taken = takeCopy(store as never, state, w.store, C.CASE_SIGNING_PACKAGE.name);
    // No signature over what is not public leaves, nor how far its files were carried; and what tells of a source, or in
    // which session, only to those who administer.
    const classes = Object.fromEntries(
      taken.tables
        .filter((one) => one.owner === C.CASE_SIGNING_PACKAGE.name)
        .map((one) => [one.table, one.exportClass]),
    );
    for (const name of ["signature", "given", "carried", "owing"]) assert.equal(classes[name], "never");
    for (const name of ["session", "withheld", "judgment", "covered", "stopped"])
      assert.equal(classes[name], "administrators_only");

    await state.storage.deleteAll();
    const again = world(state, env);
    await again.ready();
    putBack(store as never, again.store, C.CASE_SIGNING_PACKAGE.name, taken);
    for (const [id, one] of cases) preparingOf(again).cases.set(id, one);
    live.state = { is: "void", why: ["put_back"], findings: [] };
    rebuilt(C.caseSigningRebuild(signingOf(again)));
    await again.settle();
    assert.ok(out.closed);
    assert.equal(left(again), 0);
    const { stands } = await again.done("ann", C.goOnPublishing, { ...named(live), stamp });
    assert.ok(stands.is === "stopped" && stands.why === "not_held");
    assert.deepEqual(stands.changed, ["put_back"]);
    // The signatures sent again are known no more as the same.
    assert.equal(await again.refused("ann", C.signCase, lives), "signing_moved");
  },
});
