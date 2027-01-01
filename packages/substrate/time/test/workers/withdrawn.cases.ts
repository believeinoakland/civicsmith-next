// An event recorded by mistake is withdrawn by what the member sees of it, and brought back: what each reads meanwhile, who
// is told, and that nobody learns of a paper they don't see.
import assert from "node:assert/strict";
import { neighbours } from "@civicsmith/kernel-dimension";
import type { Id } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import { cascadesSetOff, heldAndVisible } from "@civicsmith/kernel-record";
import { casesObject } from "@civicsmith/workers-test/cases";
import {
  addParticipant,
  aliasAct,
  askForDate,
  attest,
  bringEventBack,
  eventListed,
  eventMovesSeen,
  eventPutRight,
  eventsFor,
  eventWithdrawn,
  holdEvent,
  importSourceRows,
  readEvent,
  relateEvents,
  relationsOfEvents,
  setStatus,
  TIME_PACKAGE,
  teamTime,
  timeRebuild,
  withdrawEvent,
} from "../../contract.ts";
import { attestationSeen } from "../../src/events.ts";
import { TimeState } from "../../src/state.ts";
import {
  act,
  cascadesFed,
  document,
  entity,
  event,
  finding,
  onPage,
  otherProject,
  PROJECT_A,
  refusedWith,
  testimony,
  value,
  type World,
  world,
  wrote,
} from "./support.ts";

const reason = "I took the agenda of another year for it.";
const NEVER = "EVT-2026-zzzzzzzzzzzzzzzz";

/** What attests by a paper limited to the project, which states the day. */
async function paper(w: World, project: Id<string>, day: string) {
  const passage = onPage(document(w, [project]), 1);
  const asked = { passage, kind: "meeting", value: day, method: "a member's reading" };
  return { datedFact: (await wrote(w, askForDate, asked, w.ctx.admin)).id, passage: null };
}
const held = (w: World, attestation: unknown, more: object = {}, ctx = w.ctx.ann) =>
  wrote(
    w,
    holdEvent,
    { ...{ kind: "meeting", status: "scheduled", attestation, where: null, concerns: [], within: null }, ...more },
    ctx,
  );
const by = (w: World, ctx: CallContext, id: string) =>
  eventWithdrawn(w.time, ctx, id).map((one) => [one.attestation, one.by, one.reason]);
/** Whether each call may be told of the last withdrawal, or return, over the source. */
function told(w: World, source: string, readers: readonly CallContext[]): readonly string[] {
  const all = value(cascadesSetOff(w.findings.hold, w.ctx.scheduler, "meaning", null, 100)).cascades;
  const last = all.filter((one) => one.event.source === source && one.event.cause === "event_withdrawn").at(-1);
  const change = last === undefined ? assert.fail("none was set off") : { ...last.event, at: last.at };
  return readers.flatMap((ctx) => eventMovesSeen(w.time, ctx, [change]));
}

export const Cases = casesObject({
  // canon:c8rw4e — The member corrects a wrong match going forward, with notice
  "an event withdrawn by a colleague is there for nobody, says who did it, when, why and what it was, and comes back whole":
    async (s) => {
      const w = await world(s);
      const { ann, bo } = w.ctx;
      const [body, person] = [await entity(w, "body", "Harbor Council"), await entity(w, "person", "Sam Ortiz")];
      const outer = await event(w, "meeting", "2026-12-05");
      const vote = await held(w, testimony("I was in the room.", "2026-12-05"), {
        ...{ kind: "vote", where: { stated: "Room 2" }, concerns: [body], within: outer.id },
      });
      const attestation = vote.attestations[0]?.id ?? assert.fail("it is attested");
      await wrote(w, addParticipant, { event: vote.id, entity: person, role: "voted", attestation, vote: "aye" });
      await wrote(w, aliasAct, { act: "ACT-9", event: vote.id, reason: "Its old number." });
      await wrote(
        w,
        setStatus,
        { event: vote.id, status: "canceled", attestation: testimony("It was called off.") },
        bo,
      );
      const inner = await held(w, testimony("It was said there."), { kind: "statement", within: vote.id });
      const third = await event(w, "statement", "2026-12-06");
      const say = { from: third.id, to: vote.id, kind: "within", attestation: testimony("It says so.") };
      await wrote(w, relateEvents, say);
      const reads = async () => {
        const at = { node: vote.id, kinds: null, at: null, after: null, limit: 10 };
        const days = { kinds: null, from: null, to: null, after: null, limit: 10 };
        return {
          events: [vote, inner, third].map(({ id }) => eventListed(w.time, ann, id)),
          ofPerson: value(await act(w, eventsFor, { entity: person, ...days })).items.length,
          links: value(await act(w, relationsOfEvents, { events: [third.id] })).length,
          walked: value(neighbours(w.reader, ann, TIME_PACKAGE.name, at)).items.length,
        };
      };
      const before = await reads();
      const [was, ...around] = before.events;
      assert.deepEqual([was?.status, was?.aliases, was?.participants.length], ["canceled", ["ACT-9"], 1]);
      assert.deepEqual(
        around.map((one) => one?.within),
        [vote.id, vote.id],
      );
      assert.deepEqual([before.ofPerson, before.links], [1, 1]);
      assert.ok(before.walked > 0);

      w.clock.advance(1000);
      await wrote(w, withdrawEvent, { event: vote.id, reason }, bo);
      const never = await act(w, readEvent, { event: NEVER });
      refusedWith(never, "event_unknown");
      for (const ctx of [ann, bo]) assert.deepEqual(await act(w, readEvent, { event: vote.id }, ctx), never);
      const gone = await reads();
      assert.deepEqual(
        gone.events.map((one) => one?.within ?? null),
        [null, null, null],
      );
      assert.ok(gone.events[1] !== null && gone.events[2] !== null, "the others stand");
      assert.deepEqual([gone.ofPerson, gone.links, gone.walked], [0, 0, 0]);
      const right = value(await act(w, eventPutRight, { event: vote.id }));
      assert.deepEqual([right.participants, right.joined, right.parted, right.recorded], [[], [], [], []]);
      assert.deepEqual(
        [right.withdrawn?.by, right.withdrawn?.at, right.withdrawn?.reason],
        [bo.caller, "2026-12-21T17:30:01.250Z", reason],
      );
      assert.deepEqual(right.withdrawn?.was, was);
      assert.deepEqual(by(w, ann, vote.id), [
        [attestation, bo.caller, reason],
        [was?.statusBy, bo.caller, reason],
      ]);
      assert.equal(heldAndVisible(w.findings.hold, ann, vote.id).ok, true, "what rests on it still finds it held");
      refusedWith(await act(w, withdrawEvent, { event: vote.id, reason }), "event_unknown");
      refusedWith(await act(w, attest, { event: vote.id, attestation: testimony("So was I.") }), "event_unknown");
      assert.equal(timeRebuild(w.time).rebuild(null), null);
      assert.equal(eventListed(w.time, ann, vote.id), null, "nor does a copy put back bring it back");

      const back = await wrote(w, bringEventBack, { event: vote.id });
      assert.deepEqual(back.event, was);
      assert.deepEqual(await reads(), before);
      assert.deepEqual(by(w, ann, vote.id), []);
      refusedWith(await act(w, bringEventBack, { event: vote.id }), "event_unknown");
      const after = value(await act(w, eventPutRight, { event: vote.id }));
      assert.deepEqual([after.withdrawn, after.recorded.map((one) => one.by)], [null, [ann.caller, bo.caller]]);
    },

  // canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
  // canon:p80hn5 — A fact from a public document follows that document's visibility
  "who withdraws what they see is answered the same whether or not a hidden paper holds the event, and its readers are told nothing":
    async (s) => {
      const w = await world(s);
      const { ann, bo, admin } = w.ctx;
      const eve = { ...bo, sight: { ...bo.sight, projects: [otherProject(2)] } } as CallContext;
      const readers = [ann, admin, eve, bo];
      const answers: unknown[] = [];
      for (const isHeld of [true, false]) {
        const mine = await paper(w, PROJECT_A, "2026-12-03");
        const reversing = await held(w, mine);
        const attestation = reversing.attestations[0]?.id ?? assert.fail("it is attested");
        const person = await entity(w, "person", isHeld ? "Sam Ortiz" : "Jo Park");
        const part = await wrote(w, addParticipant, {
          ...{ event: reversing.id, entity: person, role: "mover", attestation, vote: null },
        });
        const vote = await event(w, "vote", "2026-11-03");
        const link = { from: reversing.id, to: vote.id, kind: "reverses", attestation: testimony("It took it back.") };
        await wrote(w, relateEvents, link);
        const resting = [finding(w, [reversing.id]), finding(w, [vote.id])].sort();
        if (isHeld) {
          const theirs = { event: reversing.id, attestation: await paper(w, otherProject(2), "2026-12-05") };
          await wrote(w, attest, theirs, admin);
        }
        const before = [ann, eve].map((ctx) => eventListed(w.time, ctx, reversing.id));
        assert.equal(before[1] !== null, isHeld);
        const count = cascadesFed(w).length;
        w.clock.advance(1000);
        const names = new Map<string, string>([
          [reversing.id, "it"],
          [part.id, "who"],
          [vote.id, "the other"],
        ]);
        const isNamed = (one: string) => names.get(one) ?? "unnamed";
        const { cascade } = await wrote(w, withdrawEvent, { event: reversing.id, reason });
        assert.deepEqual(cascade.flagged, resting);
        const fed = cascadesFed(w)
          .slice(count)
          .map(([cause, source]) => [cause, isNamed(String(source))]);
        assert.deepEqual(fed, [
          ["event_withdrawn", "it"],
          ["event_withdrawn", "who"],
          ["event_withdrawn", "the other"],
        ]);
        const right = value(await act(w, eventPutRight, { event: reversing.id }));
        answers.push({
          unreached: cascade.unreached.map((one) => [isNamed(one.fact), one.why]),
          told: [reversing.id, part.id, vote.id].map((one) => told(w, one, readers)),
          read: await act(w, readEvent, { event: reversing.id }),
          page: [right.recorded, right.withdrawn?.reason, right.withdrawn?.was.attestations.length],
          withdrawn: [ann, bo].map((ctx) => by(w, ctx, reversing.id).map(([, ...who]) => who)),
          again: await act(w, withdrawEvent, { event: reversing.id, reason }),
        });
        assert.deepEqual(eventListed(w.time, eve, reversing.id), before[1], "nothing changed for who sees the other");
        assert.deepEqual(eventWithdrawn(w.time, eve, reversing.id), []);
        refusedWith(await act(w, eventPutRight, { event: reversing.id }, bo), "event_unknown");
        refusedWith(await act(w, bringEventBack, { event: reversing.id }, bo), "event_unknown");
        const whole = value(await act(w, eventPutRight, { event: reversing.id }, admin));
        assert.deepEqual([whole.recorded.length, whole.withdrawn?.reason], [isHeld ? 1 : 0, reason]);
        assert.equal(eventWithdrawn(w.time, admin, reversing.id).length, isHeld ? 0 : 1, "it stands for who sees both");

        const back = await wrote(w, bringEventBack, { event: reversing.id });
        assert.deepEqual(back.event, before[0]);
        assert.deepEqual(told(w, reversing.id, readers), ["seen", "seen", "withheld", "withheld"]);
      }
      assert.deepEqual(answers[0], answers[1]);
      const [{ told: each, unreached, withdrawn }] = answers as [Record<string, unknown>];
      const mine = ["seen", "seen", "withheld", "withheld"];
      assert.deepEqual(each, [mine, mine, mine]);
      assert.deepEqual(unreached, [
        ["it", "other_scope"],
        ["who", "other_scope"],
        ["the other", "other_scope"],
      ]);
      assert.deepEqual(withdrawn, [[[ann.caller, reason]], []]);
    },

  // canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
  "withdrawn by one and then by another, each reads the last that they could see, and brings back what they would see":
    async (s) => {
      const w = await world(s);
      const { ann, bo, admin } = w.ctx;
      const eve = { ...bo, sight: { ...bo.sight, projects: [otherProject(2)] } } as CallContext;
      const one = await held(w, await paper(w, PROJECT_A, "2026-12-03"));
      await wrote(w, attest, { event: one.id, attestation: await paper(w, otherProject(2), "2026-12-05") }, admin);
      const day = (ctx: CallContext) => eventListed(w.time, ctx, one.id)?.when?.value ?? null;
      assert.deepEqual([day(ann), day(eve), day(admin)], ["2026-12-03", "2026-12-05", "2026-12-03"]);
      await wrote(w, withdrawEvent, { event: one.id, reason });
      assert.deepEqual([day(ann), day(eve), day(admin)], [null, "2026-12-05", "2026-12-05"]);
      w.clock.advance(1000);
      await wrote(w, withdrawEvent, { event: one.id, reason: "So was the other." }, admin);
      assert.deepEqual([day(ann), day(eve), day(admin)], [null, null, null]);
      const why = (ctx: CallContext) => eventWithdrawn(w.time, ctx, one.id).map((each) => each.reason);
      assert.deepEqual(
        [why(ann), why(eve), why(admin)],
        [[reason], ["So was the other."], [reason, "So was the other."]],
      );
      const page = async (ctx: CallContext) =>
        value(await act(w, eventPutRight, { event: one.id }, ctx)).withdrawn?.reason ?? null;
      assert.deepEqual([await page(ann), await page(admin)], [reason, "So was the other."]);
      const back = await wrote(w, bringEventBack, { event: one.id });
      assert.deepEqual(back.event, one);
      assert.deepEqual([day(ann), day(eve), day(admin)], ["2026-12-03", null, "2026-12-03"]);
    },

  // canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
  "who sees nothing of it, and who is no member, is refused before anything of it is told; a register's row isn't withdrawn":
    async (s) => {
      const w = await world(s);
      const { bo, sessionless } = w.ctx;
      const hidden = await held(w, await paper(w, PROJECT_A, "2026-12-03"));
      const never = await act(w, withdrawEvent, { event: NEVER, reason: "" }, bo);
      refusedWith(never, "event_unknown");
      assert.deepEqual(await act(w, withdrawEvent, { event: hidden.id, reason: "" }, bo), never);
      refusedWith(await act(w, withdrawEvent, { event: hidden.id, reason: " " }), "text_malformed");
      refusedWith(await act(w, withdrawEvent, { event: hidden.id, reason }, sessionless), "not_a_member");
      refusedWith(await act(w, bringEventBack, { event: hidden.id }, sessionless), "not_a_member");

      const council = await entity(w, "body", "Harbor Council");
      w.follows.bodies.add(council);
      const row = { system: "legistar", key: "E-1", kind: "meeting", date: "2026-12-08" };
      const given = { body: council, from: "2026-12-01", to: "2026-12-31", rows: [row] };
      const [listed = assert.fail("it is written")] = (await wrote(w, importSourceRows, given)).written;
      await wrote(w, attest, { event: listed, attestation: testimony("I was there.") });
      refusedWith(await act(w, withdrawEvent, { event: listed, reason: "" }, bo), "event_from_source");
    },

  // canon:m3nb22 — A count is a disclosure
  "the whole team's reading says that an event open to it was withdrawn, the same whoever asks and whatever is hidden":
    async (s) => {
      const w = await world(s);
      const { ann, bo, admin } = w.ctx;
      const mine = await paper(w, PROJECT_A, "2026-12-03");
      const [open, both, standing] = [await event(w), await event(w), await event(w)];
      const hidden = await held(w, mine);
      await wrote(w, attest, { event: both.id, attestation: mine });
      for (const { id } of [open, both]) await wrote(w, withdrawEvent, { event: id, reason }, bo);
      await wrote(w, withdrawEvent, { event: hidden.id, reason });
      assert.notEqual(eventListed(w.time, ann, both.id), null, "it stands by the paper");
      for (const ctx of [ann, bo, admin]) {
        const team = teamTime(w.time, ctx);
        const ids = [open.id, both.id, standing.id, hidden.id, NEVER as Id<string>];
        assert.deepEqual(ids.map(team.withdrawn), [true, true, false, false, false]);
        assert.deepEqual(
          ids.map((id) => team.event(id) === null),
          [true, true, false, true, true],
        );
      }
    },

  // canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
  "an attestation read without whether it was withdrawn is seen by nobody": async (s) => {
    const w = await world(s);
    const state = TimeState.of(w.time);
    const seen = (row: Readonly<Record<string, unknown>>) =>
      [state, state.asBefore()].map((one) => attestationSeen(one, w.ctx.admin, { form: "testimony", ...row }));
    assert.deepEqual(seen({}), [false, false]);
    assert.deepEqual(seen({ withdrawn_at: null }), [true, true]);
    assert.deepEqual(seen({ withdrawn_at: "2026-12-21T17:30:00.250Z" }), [false, true]);
  },
});
