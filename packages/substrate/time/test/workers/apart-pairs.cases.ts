// Two events joined, of each of which Bo sees something, never saw any, had what he saw withdrawn, or had it removed: what
// he reads by each one's id, in a list and of what was kept by it, as they are joined, parted and joined once more.
import assert from "node:assert/strict";
import type { Id, Instant } from "@civicsmith/kernel-grammar";
import { casesObject } from "@civicsmith/workers-test/cases";
import {
  askForDate,
  attest,
  eventKnownAs,
  eventListed,
  eventMovesSeen,
  eventPutRight,
  eventsConcerning,
  eventWithdrawn,
  holdEvent,
  knownBy,
  mergeEvents,
  partEvents,
  withdrawEvent,
} from "../../contract.ts";
import { act, document, entity, expungeDocument, onPage, type World, world, wrote } from "./support.ts";

const STATES = ["sees", "never", "withdrawn", "removed"] as const;
type One = { readonly id: Id<string>; readonly day: string; readonly is: (typeof STATES)[number] };

const nowOf = (w: World) => new Date(w.clock.now()).toISOString() as Instant;

/** An event that Ann reads by a limited paper, and everybody by another until that is withdrawn or removed, but for one
 *  that Bo never saw. */
async function held(w: World, is: One["is"], day: string, body: string) {
  const open = is === "never" ? null : document(w);
  const stating = async (doc: string) => {
    const asked = { passage: onPage(doc, 1), kind: "meeting", value: day, method: "a member's reading" };
    return { datedFact: (await wrote(w, askForDate, asked)).id, passage: null };
  };
  const limited = await stating(document(w, true));
  const given = { kind: "meeting", status: "scheduled", where: null, concerns: [body], within: null };
  const first = open === null ? limited : await stating(open);
  const id = (await wrote(w, holdEvent, { ...given, attestation: first })).id as Id<string>;
  if (open !== null) await wrote(w, attest, { event: id, attestation: limited });
  const went = async () => {
    if (is === "withdrawn") await wrote(w, withdrawEvent, { event: id, reason: "It was another's." }, w.ctx.bo);
    if (is === "removed" && open !== null) await expungeDocument(w, open, { ground: "unlawful_to_hold" });
  };
  return { one: { id, day, is }, went };
}

/** What Bo reads by an event's id, each event named as he is told it; and whether he is told what was kept by it then. */
async function read(w: World, id: Id<string>, then: Instant) {
  const { bo } = w.ctx;
  const event = eventListed(w.time, bo, id);
  const right = await act(w, eventPutRight, { event: id }, bo);
  return {
    listed: event && [eventKnownAs(w.time, bo, event.id), event.when?.value],
    withdrawn: eventWithdrawn(w.time, bo, id).map((one) => one.event),
    known: knownBy(w.time, bo, id, then).length > 0,
    as: eventKnownAs(w.time, bo, id),
    joined: right.ok ? right.value.joined.map((one) => one.event) : null,
    parted: right.ok ? right.value.parted.map((one) => one.event) : null,
  };
}

function listed(w: World, body: Id<string>): readonly string[] {
  const all = eventsConcerning(w.time, w.ctx.bo, body, ["meeting"], 10);
  return all.ok ? all.value.events.map(({ id }) => eventKnownAs(w.time, w.ctx.bo, id)).sort() : assert.fail(all.code);
}

export const Cases = casesObject({
  // canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
  "a joining, its parting and another change what is read by either id for who reads both alone, whichever is kept":
    async (s) => {
      const w = await world(s);
      const { ann, bo } = w.ctx;
      for (const keeps of STATES)
        for (const absorbs of STATES) {
          const body = (await entity(w, "body", `Board of ${keeps} and ${absorbs}`)) as Id<string>;
          const [kept, taken] = [await held(w, keeps, "2026-12-01", body), await held(w, absorbs, "2026-12-08", body)];
          const both = [kept.one, taken.one];
          const pair = `${keeps}, ${absorbs}`;
          const then = nowOf(w);
          w.clock.advance(1000);
          await kept.went();
          await taken.went();
          w.clock.advance(1000);
          const all = () => Promise.all(both.map(({ id }) => read(w, id, then)));
          const before = { read: await all(), listed: listed(w, body) };
          const isOne = keeps === "sees" && absorbs === "sees";
          const join = { keep: kept.one.id, absorb: taken.one.id, reason: "They are one." };

          const asJoined = async () => {
            const now = await all();
            for (const [place, one] of both.entries()) {
              const [other, was, is] = [both[1 - place] as One, before.read[place], now[place]];
              const told = `${pair}: by the id of the one ${place === 0 ? "kept" : "taken in"}`;
              if (one.is === "never") {
                // Whoever has the id from somebody else may open by it what they see, and is told of nothing kept by it.
                assert.deepEqual([is?.known, is?.withdrawn], [false, []], told);
                if (other.is !== "sees") assert.equal(is?.listed, null, told);
              } else if (isOne) {
                const joined = { joined: [taken.one.id], parted: before.read[0]?.parted };
                const expected = { ...was, listed: [kept.one.id, kept.one.day], ...joined };
                assert.deepEqual(is, expected, told);
              } else if (place === 0 && one.is !== "sees" && other.is === "sees") {
                const theirs = { listed: [other.id, other.day], as: other.id };
                assert.deepEqual(is, { ...theirs, withdrawn: [], known: false, joined: [], parted: [] }, told);
              } else assert.deepEqual(is, was, told);
              // Told of the other, what was kept by this id counts since the joining alone, unless he reads both.
              if (other.is === "sees")
                assert.deepEqual(
                  [then, nowOf(w)].map((at) => knownBy(w.time, bo, one.id, at, other.id).length > 0),
                  [isOne, true],
                  told,
                );
            }
            assert.deepEqual(listed(w, body), isOne ? [kept.one.id] : before.listed, pair);
          };
          await wrote(w, mergeEvents, join);
          w.clock.advance(1000);
          await asJoined();

          const at = nowOf(w);
          await wrote(w, partEvents, { event: taken.one.id, theirs: [], reason: "They are two." });
          const asParted = before.read.map((was, place) => (isOne ? { ...was, parted: [both[1 - place]?.id] } : was));
          assert.deepEqual([await all(), listed(w, body)], [asParted, before.listed], pair);
          const change = { source: kept.one.id, at, cause: "participant_corrected" as const };
          const seenBy = [ann, bo].map((ctx) => eventMovesSeen(w.time, ctx, [change])[0]);
          assert.deepEqual(seenBy, ["seen", isOne ? "seen" : "withheld"], pair);

          w.clock.advance(1000);
          before.read = await all();
          await wrote(w, mergeEvents, join);
          w.clock.advance(1000);
          await asJoined();
        }
    },
});
