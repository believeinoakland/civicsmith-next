// What other packages are answered: a case's record of actions and its open requests; steps, the calendar, watches and
// withholding; and the acts of packages above that join their own transaction.
import assert from "node:assert/strict";
import type { Id } from "@civicsmith/kernel-grammar";
import { type PackageDeclaration, type Transaction, transact } from "@civicsmith/kernel-store";
import { changeAction, layOutReply, type StatesAsked, sayNotQuotable } from "@civicsmith/slice-action";
import type { OutwardAct } from "@civicsmith/slice-case-facts";
import { casesObject } from "@civicsmith/workers-test/cases";
import { actor, DUES, id, MINE, packageName, project, TIPS, type World } from "@civicsmith/world";
import { bring } from "@civicsmith/world/intake-capture";
import { paragraph } from "@civicsmith/world/slice-content";
import { entity } from "@civicsmith/world/substrate-entities";
import { preparedOf } from "@civicsmith/world-actions";
import { oneOfEach } from "@civicsmith/world-actions/cases";
import {
  actionDeadlines,
  actionReader,
  datesResting,
  markableActions,
  openRequestsFor,
  outwardActs,
  recordReceived,
  recordSentFor,
  registerOutwardActSource,
  remindMe,
  settleClock,
  takeReminder,
} from "../../contract.ts";
import {
  changed,
  clock,
  datesOf,
  day,
  ended,
  letter,
  moved,
  opened,
  replyTo,
  rested,
  sent,
  shown,
  stated,
  statementOn,
  takenBack,
  words,
  world,
} from "./world.ts";

const OF = { draft: id("DRFT-2026-aaaaaaaaaaaaaaaa") as never, case: null };
const window = (on: string) => ({ basis: { basis: "window", date: day(on) } });

const ABOVE: PackageDeclaration<"meaning"> = {
  ...{ name: packageName("slice-plans"), scope: "meaning", tables: [], idKinds: [], dependsOn: [] },
};
/** Runs an act as a package above does, in a transaction of its own, which it goes on with or undoes. */
async function above<T>(w: World, work: (tx: Transaction, ctx: Awaited<ReturnType<World["as"]>>) => T, keeps = true) {
  const ctx = await w.as("ann");
  const by = { producedBy: { component: ABOVE.name, version: "0.1.0" }, actor: ctx.caller };
  let made: T | undefined;
  transact(w.holds(ABOVE).store, by, ((tx: Transaction) => {
    made = work(tx, ctx);
    return keeps ? { ok: true, value: true } : { ok: false, code: "undone" };
  }) as never);
  return made as T;
}

export const Cases = casesObject({
  // canon:mdzrps — A published case's record of actions holds the team's outward acts only
  // canon:62dj9f — Which escalation acts are public in a published record of actions, and evidence-seeking actions shown as context
  // canon:htx6k7 — A confidential act is seen inside the team and never in anything published
  // canon:k8qf1p — A counsel matter is a project of its own, seen only by its members, never published or used as evidence
  // canon:nnqd0j — A published record of actions shows "stopped pursuing" with its date, the reason staying inside
  // canon:bdt86h — A kind's tier comes from the profile, an action's is set by a member, the stricter governs, and undetermined is never tier 1
  "a case's record of actions holds what the team did outwardly, and the risk of what tells of a breach": async (
    state,
    env,
  ) => {
    const w = world(state, env);
    const one = await oneOfEach(w);
    const { office } = one;
    const { read, sees } = outwardActs(datesOf(w));
    const told = async () => {
      await rested(state);
      const all = read(await w.as("ann"), TIPS, OF);
      return { is: all?.acts.map(({ act }) => act.is), what: all?.acts.map(({ act }) => act.what), risk: all?.risk };
    };
    const secret = "Between ourselves";
    const asks = await opened(w, office, { name: words(secret) });
    assert.deepEqual(await told(), { is: [], what: [], risk: "undetermined" });
    await sent(w, asks, "2026-12-14");
    const claims = await opened(w, office, { kind: "bylaw_complaint", states: [await statementOn(w, one)] });
    await sent(w, claims, "2026-12-15");
    const gone = await sent(w, claims, "2026-12-16");
    await takenBack(w, gone.entry);
    const inside = await opened(w, office, { kind: "other", name: words(secret) });
    await sent(w, inside, "2026-12-13");
    await changed(w, inside, { set: "confidential", confidential: true });
    const two = {
      is: ["evidence_seeking", "act"],
      what: [
        "We sent a records request to City of Port Ellery",
        "We sent a complaint under the bylaws to City of Port Ellery",
      ],
    };
    assert.deepEqual(await told(), { ...two, risk: "undetermined" });
    await changed(w, claims, { set: "tier", tier: "file_with_caution" });
    assert.equal((await told()).risk, "file_with_caution");
    await ended(w, claims);
    await moved(w, asks, { to: "resolved", as: "complied", outcome: words(secret) });
    assert.deepEqual(await told(), {
      is: [...two.is, "stopped_pursuing", "evidence_seeking"],
      what: [
        ...two.what,
        "Our complaint under the bylaws to City of Port Ellery",
        "Our records request to City of Port Ellery ended: we closed it as answered",
      ],
      risk: "file_with_caution",
    });
    // What only asked for evidence stays context when it is let go; and nobody is named whom no record names.
    const audience = { is: "audience", described: words(secret) } as const;
    const open = await opened(w, office, { kind: "other", to: audience });
    await sent(w, open, "2026-12-16", { by: "phone" });
    const dropped = await opened(w, office);
    await sent(w, dropped, "2026-12-17");
    await ended(w, dropped);
    const now = await told();
    assert.ok(now.what?.includes("We sent a message to an audience"));
    const end = now.what?.indexOf("Our records request to City of Port Ellery ended: we didn't go on with it") ?? -1;
    assert.equal(now.is?.[end], "evidence_seeking");
    // An act may be cited by whoever sees its action, and told outside only where the record holds one of it.
    const ids = [asks, claims, inside, office].map(id);
    const seen = async (who: string) => sees(await w.as(who), TIPS, ids);
    assert.deepEqual(await seen("ann"), [true, true, true, false]);
    assert.deepEqual(await seen("cy"), [false, false, false, false]);
    assert.deepEqual(sees(null, TIPS, ids), [true, true, false, false]);
    assert.deepEqual(
      new Set(read(await w.as("ann"), TIPS, OF)?.acts.map((one) => one.action)),
      new Set([asks, claims, open, dropped]),
    );
    assert.ok(!JSON.stringify(read(await w.as("ann"), TIPS, OF)).includes(secret));
    assert.equal(read(await w.as("dee"), MINE, OF), null);
    const held = w.here.projects.get(TIPS) ?? assert.fail();
    w.here.projects.set(TIPS, { ...held, counsel: true });
    assert.deepEqual(await told(), { is: undefined, what: undefined, risk: undefined });
    assert.deepEqual(sees(null, TIPS, ids), [false, false, false, false]);
  },

  // canon:4v8k5m — A held check is void as soon as anything it covered changes
  "that the record of actions moved is told, though it was changed back": async (state, env) => {
    const w = world(state, env);
    const office = await entity(w, "office", "Harbour Master", "ann");
    const theirs = { acts: [] as { action: Id<string>; act: OutwardAct }[], at: 1, expunged: false };
    const source = {
      read: () => theirs.acts,
      sees: (_ctx: unknown, _project: unknown, asked: readonly Id<string>[]) =>
        asked.map((one) => theirs.acts.some(({ action }) => action === one)),
      movedAfter: (_project: unknown, after: string | null) => ({
        moved: Number(after ?? 0) < theirs.at,
        expunged: theirs.expunged,
        next: String(theirs.at),
      }),
    };
    assert.equal(registerOutwardActSource(datesOf(w), "escalation", source).ok, true);
    const twice = registerOutwardActSource(datesOf(w), "escalation", source);
    assert.ok(!twice.ok && twice.code === "source_taken");
    await w.ready();
    const { read, sees, movedAfter } = outwardActs(datesOf(w));
    let after = movedAfter(TIPS, OF, null)?.next ?? assert.fail();
    const isMoved = () => {
      const now = movedAfter(TIPS, OF, after) ?? assert.fail();
      after = now.next;
      return now.moved;
    };
    const action = await opened(w, office, { kind: "other" });
    assert.equal(isMoved(), false);
    await sent(w, action, "2026-12-21");
    assert.deepEqual([isMoved(), isMoved()], [true, false]);
    // What tells nothing outside moves nothing.
    await w.done("ann", recordReceived, replyTo(action, "2026-12-22"));
    await stated(w, action);
    for (const tier of ["file_with_caution", "file_freely"] as const) await changed(w, action, { set: "tier", tier });
    await moved(w, action, { to: "awaiting" });
    assert.equal(isMoved(), false);
    const { entry } = await sent(w, action, "2026-12-22");
    await takenBack(w, entry);
    assert.deepEqual([isMoved(), isMoved()], [true, false]);
    for (const confidential of [true, false]) await changed(w, action, { set: "confidential", confidential });
    assert.equal(isMoved(), true);
    await ended(w, action);
    await moved(w, action, { to: "active" });
    assert.equal(isMoved(), true);

    const escalation = id("ESC-2026-aaaaaaaaaaaaaaaa");
    const act = { is: "escalation", what: "We opened it.", when: { ...day("2026-12-01") } } as const;
    theirs.acts.push({ action: escalation, act });
    theirs.at += 1;
    assert.deepEqual([isMoved(), isMoved()], [true, false]);
    assert.equal(read(await w.as("ann"), TIPS, OF)?.acts[0]?.act.what, "We opened it.");
    assert.deepEqual(sees(null, TIPS, [escalation]), [true]);
    theirs.expunged = true;
    assert.equal(movedAfter(TIPS, OF, after)?.expunged, true);
    assert.equal(movedAfter(TIPS, OF, "nowhere"), null);
  },
  // canon:pqeqn9 — A determination may rest on findings of a held case, and says so
  "a prepared case that an action rests on may ask whether the acts moved": async (state, env) => {
    const w = world(state, env);
    const one = await oneOfEach(w);
    const action = await opened(w, one.office, { kind: "bylaw_complaint", states: [await statementOn(w, one)] });
    await sent(w, action, "2026-12-15");
    const { movedAfter } = outwardActs(datesOf(w));
    const { next } = movedAfter(TIPS, OF, null) ?? assert.fail();
    const within: unknown[] = [];
    const { held } = preparedOf(w);
    const stands = () => {
      const moved = movedAfter(TIPS, OF, next);
      within.push(moved);
      return moved === null ? { is: "undetermined" as const } : { is: "held" as const };
    };
    preparedOf(w).held = { ...(held ?? assert.fail()), stands };
    await rested(state);
    assert.deepEqual(movedAfter(TIPS, OF, next), { moved: false, expunged: false, next });
    assert.ok(within.length > 0 && within.every((one) => one === null));
    // Nothing held says whether two changes of the risk changed it and changed it back.
    for (const tier of ["file_with_caution", "undetermined"] as const) {
      await rested(state);
      await changed(w, action, { set: "tier", tier });
    }
    await rested(state);
    assert.equal(movedAfter(TIPS, OF, next), null);
  },
  // canon:62dj9f — Which escalation acts are public in a published record of actions, and evidence-seeking actions shown as context
  // canon:7tkt9r — That a rule was broken stands in a letter, a filing, a case or a counsel packet only as Civicsmith's own statement, taken whole from a live determination, or as a proposed determination that a member agreed to
  "what only asked for evidence is an act once it carries that a rule was not followed, and by nothing a member claims":
    async (state, env) => {
      const w = world(state, env);
      const one = await oneOfEach(w);
      const of = await statementOn(w, one);
      const { read, movedAfter } = outwardActs(datesOf(w));
      const rests = [{ on: { determination: one.determination }, as: "rests_on" }] as const;
      const action = await opened(w, one.office, { rests, claimsBreach: true });
      await sent(w, action, "2026-12-15");
      await changed(w, action, { set: "tier", tier: "file_with_caution" });
      const told = async () => {
        const all = read(await w.as("ann"), TIPS, OF);
        return [all?.acts.map(({ act }) => act.is), all?.risk];
      };
      const carries = async (states: readonly StatesAsked[]) =>
        w.done("ann", changeAction, { action, seen: (await shown(w, action)).seen, change: { set: "states", states } });
      assert.deepEqual(await told(), [["evidence_seeking"], "undetermined"]);
      const { next } = movedAfter(TIPS, OF, null) ?? assert.fail();
      await carries([of]);
      assert.deepEqual(await told(), [["act"], "file_with_caution"]);
      const moved = movedAfter(TIPS, OF, next) ?? assert.fail();
      assert.equal(moved.moved, true);
      // Taken off and put back: that it was another between is not held, so nobody can say that nothing moved.
      for (const states of [[], [of]]) await carries(states);
      assert.equal(movedAfter(TIPS, OF, moved.next), null);
      // What a purge took is told to nobody, and the action was sent with what it said all the same.
      await w.purge(String(one.norm));
      await rested(state);
      assert.deepEqual(await told(), [["act"], "file_with_caution"]);
    },
  // canon:4v8k5m — A held check is void as soon as anything it covered changes
  "that a release changed what the profile says, and another changed it back, can't be taken as nothing": async (
    state,
    env,
  ) => {
    const w = world(state, env);
    const action = await opened(w, await entity(w, "office", "Harbour Master", "ann"), { kind: "bylaw_complaint" });
    await sent(w, action, "2026-12-15");
    await w.settle();
    const { next } = outwardActs(datesOf(w)).movedAfter(TIPS, OF, null) ?? assert.fail();
    const released = async (jurisdiction: string) => {
      const again = world(state, env, { jurisdiction });
      await again.settle();
      return outwardActs(datesOf(again)).movedAfter(TIPS, OF, next);
    };
    assert.deepEqual(await released("test-port-ellery"), { moved: false, expunged: false, next });
    assert.equal((await released("oakland-alameda"))?.moved, true);
    assert.equal(await released("test-port-ellery"), null);
  },

  // canon:havbwy — At signing, each open request for comment on the case is shown once as one line of fact, never a gate
  // canon:37bgcp — A reply to a request for comment is laid out claim by claim by a member, and nothing rates it
  "a signer is told each request for comment still open on a finding, once": async (state, env) => {
    const w = world(state, env);
    const { office, question } = await oneOfEach(w);
    const rests = [{ on: { question }, as: "advances" }] as const;
    const action = await opened(w, office, { kind: "request_for_comment", rests });
    const open = async (who = "ann") => openRequestsFor(datesOf(w), await w.as(who), [id(question), id(question)]);
    assert.deepEqual(await open(), []);
    await sent(w, action, "2026-12-21", { next: clock() });
    const { entry } = (await w.done("ann", recordReceived, replyTo(action, "2026-12-22"))).entry;
    const [one, ...more] = (await open()) ?? assert.fail();
    assert.deepEqual([one?.action, one?.asked, more], [action, day("2026-12-21"), []]);
    assert.deepEqual((one?.closes as never as { due: unknown })?.due, day("2026-12-29"));
    assert.deepEqual(one?.replies, [{ entry, came: day("2026-12-22"), answers: null, quotable: true }]);
    const claims = [{ claim: question, bearing: "new_evidence", note: null }] as const;
    await w.done("ann", layOutReply, { entry, seen: (await shown(w, action)).seen, claims });
    await w.done("ann", sayNotQuotable, { entry, says: "Not for quotation." } as never);
    const [reply] = (await open())?.[0]?.replies ?? [];
    assert.deepEqual(reply?.answers, [{ claim: question, bearing: "new_evidence" }]);
    assert.equal(reply?.quotable, false);
    assert.deepEqual(await open("cy"), []);
    await ended(w, action);
    assert.deepEqual(await open(), []);
  },

  // canon:tbh9sh — A records request a step needs is started as an action, and what comes back is the step's product
  // canon:c6qy4p — A confirmation lapses at its horizon, and the facts a live deadline reads that are due for confirmation are listed
  // canon:yjtmcf — Watch mark
  // canon:72kdx3 — A member who receives material in confidence may limit the material itself to named projects, and may share it with more projects or open it to the team later
  "the packages beneath are told of an action and its dates what they ask": async (state, env) => {
    const w = world(state, env);
    const office = await entity(w, "office", "Harbour Master", "ann");
    const { document } = await bring(w, "The office will answer by 4 January 2027.");
    const action = await opened(w, office);
    await sent(w, action, "2026-12-21");
    const [ann, cy] = [await w.as("ann"), await w.as("cy")];
    const reader = actionReader(datesOf(w));
    assert.deepEqual([reader.seen(ann, action), reader.seen(cy, action)], [true, false]);
    assert.equal(reader.answered(action), false);
    const undetermined = { undetermined: words("It is unsigned.") };
    await w.done("ann", recordReceived, replyTo(action, "2026-12-22", { saidBy: undetermined }));
    assert.equal(reader.answered(action), null);
    const { entry } = (await w.done("ann", recordReceived, replyTo(action, "2026-12-22"))).entry;
    assert.equal(reader.answered(action), true);

    const basis = { basis: "commitment", date: day("2027-01-04"), cites: { document, extent: paragraph(0) } };
    const cited = await stated(w, action, { basis });
    await stated(w, action, { basis: { basis: "other_side", date: day("2027-01-05"), said: entry } });
    const met = await stated(w, action);
    await w.done("ann", settleClock, { clock: met.clock, as: { met: "2026-12-21" }, why: null });
    const live = actionDeadlines(datesOf(w));
    assert.deepEqual(live(ann), { ok: true, value: [{ deadline: cited.clock, ask: basis }] });
    assert.deepEqual(live(cy), { ok: true, value: [] });

    const { titled, changes } = markableActions(datesOf(w));
    assert.deepEqual(titled(ann, action), { ok: true, value: "The lease of the pier" });
    assert.deepEqual([titled(cy, action).ok, changes(cy, action, "2026-01-01T00:00:00.000Z" as never)], [false, []]);
    const since = cited.at;
    await w.pass(1000);
    await w.done("bo", remindMe, { clock: cited.clock, on: "2027-01-02" });
    assert.deepEqual(changes(ann, action, since), []);
    await stated(w, action, window("2027-01-20"));
    await w.pass(1000);
    await ended(w, action);
    assert.deepEqual(
      changes(ann, action, since).map((one) => one.what),
      ["parts_changed", "state_moved"],
    );

    const resting = datesResting(datesOf(w));
    const all = [TIPS, DUES, MINE];
    assert.deepEqual(resting([document], [DUES], all), [cited.clock]);
    assert.deepEqual(resting([document], [TIPS], all), []);
  },

  // canon:xenz0n — One date gives one reminder
  // canon:wg6f63 — A records request's next-stage due date lives on its correspondence entry
  "a package above records a sending, or hands on a reminder, in its own commit": async (state, env) => {
    const w = world(state, env);
    const action = await opened(w, await entity(w, "office", "Harbour Master", "ann"));
    const later = letter(action, "2026-12-21", { next: clock(window("2027-01-20")) });
    const undone = await above(w, (tx, ctx) => recordSentFor(datesOf(w), tx, ctx, later), false);
    assert.equal(undone.ok, true);
    const wrong = letter(action, "2026-12-21", { next: clock({ law: "none" }) });
    const refused = await above(w, (tx, ctx) => recordSentFor(datesOf(w), tx, ctx, wrong), false);
    assert.ok(!refused.ok && refused.code === "law_missing");
    assert.equal((await shown(w, action)).state, "planned");
    const made = await above(w, (tx, ctx) => recordSentFor(datesOf(w), tx, ctx, later));
    assert.equal(made.ok, true);

    const reminds = (who: string, on: string, due = "2027-01-20") =>
      above(w, (tx) => takeReminder(datesOf(w), tx, { action, due, member: actor(who), on }));
    const which = (await reminds("bo", "2027-01-10")) ?? assert.fail();
    const asked = async (on: string | null) => (await w.done("bo", remindMe, { clock: which, on })).clock.reminder;
    const { reminder } = await stated(w, action, window("2027-01-21"), "bo");
    assert.equal(reminder, null);
    // What a member has there stands, one answered with none among them.
    assert.equal(await asked(null), null);
    assert.equal(await reminds("bo", "2027-01-11"), which);
    const read = await w.done("bo", settleClock, { clock: which, as: { met: "2026-12-22" }, why: null });
    assert.equal(read.clock.reminder, null);
    assert.equal(await reminds("bo", "2027-01-11"), null);
    assert.equal(await reminds("cy", "2027-01-11", "2027-01-21"), null);
    assert.equal(await reminds("ann", "2027-01-11", "2027-01-22"), null);
    w.here.projects.set(TIPS, project(["ann"], ["bo"]));
  },
});
