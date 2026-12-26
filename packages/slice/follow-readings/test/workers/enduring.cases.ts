// What becomes of a reading under way as something befalls it: each move of what is followed, and a team's copy put back.
import assert from "node:assert/strict";
import { captureRebuild } from "@civicsmith/intake-capture";
import { capturedFilesRebuild } from "@civicsmith/intake-captured-files";
import { keepBrowser } from "@civicsmith/intake-fetch";
import type { Id } from "@civicsmith/kernel-grammar";
import * as kernelStore from "@civicsmith/kernel-store";
import { addIdentifier, createEntity } from "@civicsmith/substrate-entities";
import { eventsFor } from "@civicsmith/substrate-time";
import { casesObject } from "@civicsmith/workers-test/cases";
import { holding, putBack, rebuilt, takeCopy } from "@civicsmith/workers-test/copies";
import {
  FOLLOW_READINGS_PACKAGE,
  type Followed,
  type FollowedId,
  type FollowMove,
  followLooks,
  followReadings,
  followReadingsRebuild,
  readFollowNow,
  readingsSettledAfter,
  runningOf,
} from "../../contract.ts";
import { at, DAY, follow, HOUR, registerOf, settings, type World, world } from "./world.ts";

const addressOf = (id: FollowedId) => `https://records.example.org/${id}`;
const API = "https://webapi.legistar.com/v1/ellery/";

async function begun(state: DurableObjectState, env: Parameters<typeof world>[1]): Promise<World> {
  const w = world(state, env);
  w.fill();
  await browsers(w);
  return w;
}
const browsers = async (w: World) => {
  for (const who of ["ann", "bo"]) keepBrowser(w.fetching, await w.as(who));
};
const readings = async (w: World, followed: string) =>
  (await w.done("bo", followReadings, { followed, after: null, limit: 9 })).items;
const looks = async (w: World, followed: string) =>
  (await w.done("bo", followLooks, { followed, reading: null, after: null, limit: 99 })).items;

/** A body that has a number in the system, and what is read of it. */
async function bodyOf(w: World): Promise<Followed["reads"]> {
  const made = await w.done("ann", createEntity, { kind: "body", label: "The Selectboard", aliases: [] } as never);
  const { entity } = made as { readonly entity: Id<string> };
  await w.done("ann", addIdentifier, { entity, space: "body", value: "B-01", valid: null, basis: null } as never);
  return { of: "body", body: entity, period: { from: "2026-01-01", until: null } };
}
/** Has the system answer with one meeting and nothing else, or not at all. */
function serveBody(w: World, isThere: boolean): void {
  const meeting = { EventId: 5, EventBodyId: 1, EventBodyName: "Selectboard", EventDate: "2026-12-01T00:00:00" };
  w.here.asking = (address) => {
    if (!address.startsWith(API)) return;
    const body = JSON.stringify(address.startsWith(`${API}events?`) ? [meeting] : []);
    if (isThere) w.here.pages.set(address, { type: "application/json", body });
    else w.here.pages.delete(address);
  };
}

export const Cases = casesObject({
  // canon:e7asd4 — How a follow's reads are taken and handed on
  "each move cuts a reading under way, or lets it go on, as its table says": async (state, env) => {
    const w = await begun(state, env);
    const body = await bodyOf(w);
    serveBody(w, false);
    const [stopped, ended, over] = [
      { stands: "stopped" },
      { stands: "ended", until: "2026-12-20" },
      { stands: "over" },
    ];
    const table: Record<Exclude<FollowMove, "made">, readonly [over: object, register: boolean, body: boolean]> = {
      set_going: [{}, true, false],
      changed: [{ settings: settings({ every: "weekly" }) }, true, false],
      end_set: [{ until: "2027-02-01" }, true, true],
      taken_over: [{ behind: { ...registerOf(follow(1)).behind, member: "bo" } }, true, true],
      stopped: [stopped, false, false],
      ended: [ended, false, false],
      over: [over, false, false],
    };
    const moves = Object.entries(table).flatMap(([move, [now, ...goesOn]]) =>
      goesOn.map((isOn, i) => ({ move: move as FollowMove, now, isOn, reads: i === 0 ? null : body })),
    );
    const rows = moves.map(({ reads }, i) => registerOf(follow(i + 1), reads === null ? {} : { reads }));
    w.moves("made", ...rows);
    await w.settle();
    for (const [i, { move, now, isOn, reads }] of moves.entries()) {
      const row = rows[i] ?? assert.fail();
      const what = `${reads === null ? "a register" : "a body"}, ${move}`;
      const [before] = await readings(w, row.followed);
      assert.deepEqual([before?.settled, before?.whole], [null, false], what);
      w.moves(move, { ...row, ...now });
      const [after] = await readings(w, row.followed);
      assert.deepEqual([after?.reading, after?.settled !== null, after?.whole], [before?.reading, !isOn, false], what);
      if (!isOn) assert.deepEqual(await looks(w, row.followed), [], what);
    }
  },

  // canon:j69h1r — An export carries every declared table by its export class, naming what travels without rows
  // canon:t6kyg6 — Outstanding conditions are re-derived from durable state at the next run
  "in a copy put back nothing is told or handed on twice, and nothing is left waiting": async (state, env) => {
    const old = await begun(state, env);
    const reads = await bodyOf(old);
    serveBody(old, true);
    const [read, checked, lost, body, bodyLost, idle, stopped] = [1, 2, 3, 4, 5, 6, 7].map(follow) as FollowedId[];
    const monthly = { settings: settings({ every: "monthly" }) };
    const rows = [
      registerOf(read as FollowedId),
      registerOf(checked as FollowedId, monthly),
      registerOf(lost as FollowedId, monthly),
      registerOf(body as FollowedId, { reads }),
      registerOf(bodyLost as FollowedId, { reads, ...monthly }),
      registerOf(idle as FollowedId),
      registerOf(stopped as FollowedId, { stands: "stopped" }),
    ];
    const byId = (id: FollowedId | undefined) => rows.find(({ followed }) => followed === id) ?? assert.fail();
    const settle = async (w: World) => {
      for (let i = 0; i < 6; i += 1) {
        await w.settle();
        w.clock.advance(60_000);
      }
      await w.settle();
    };
    old.here.pages.set(addressOf(read as FollowedId), { body: "Opened." });
    old.moves("made", byId(read), byId(body));
    await settle(old);
    old.here.pages.set(addressOf(read as FollowedId), { body: "Closed." });
    old.clock.advance(DAY);
    await settle(old);
    // As the copy is taken one waits for its safety check, and two for a capture of what doesn't answer.
    serveBody(old, false);
    old.moves("made", byId(lost), byId(bodyLost));
    await old.settle();
    old.here.pages.set(addressOf(checked as FollowedId), { body: "The register." });
    old.moves("made", byId(checked));
    await old.done("bo", readFollowNow, { followed: checked as string });
    old.moves("made", byId(idle));
    old.moves("stopped", byId(stopped));
    const found = async (w: World, id: FollowedId | undefined) =>
      (await looks(w, id as string)).map(({ found: each }) => (each.found === "not_sent" ? each.why : each.found));
    assert.deepEqual([await found(old, checked), await found(old, lost)], [["waiting"], ["unreachable"]]);
    const feed = async (w: World) => readingsSettledAfter(w.readings, await w.as("bo"), null, null, 99);
    const told = await feed(old);
    assert.equal(told.settled.length, 1);
    const [underWay] = await readings(old, bodyLost as string);
    const turns = (w: World) =>
      runningOf(
        w.readings,
        rows.map(({ followed }) => followed),
      ).map((one) => one?.next);
    const stood = turns(old);
    const now = old.clock.now();

    const name = FOLLOW_READINGS_PACKAGE.name;
    const copy = takeCopy(kernelStore, state, old.store, name);
    await state.storage.deleteAll();
    const w = world(state, env);
    w.clock.advance(now - w.clock.now());
    putBack(kernelStore, w.store, name, copy);
    for (const row of rows) w.kept.set(row.followed, row);
    w.fill();
    rebuilt(capturedFilesRebuild(w.keeping));
    rebuilt(captureRebuild(w.capturing));
    const own = () =>
      Object.entries(holding(state)).filter(([table]) => /follow_readings__(turn|look|reading)$/.test(table));
    rebuilt(followReadingsRebuild(w.readings));
    const once = own();
    rebuilt(followReadingsRebuild(w.readings));
    assert.deepEqual(own(), once, "done again, it comes to the same");
    // Each turn is where it was, but that what was lost is asked for at once.
    const isLost = (i: number) => i === 2 || i === 4;
    assert.deepEqual(
      turns(w),
      stood.map((next, i) => (isLost(i) ? at(now) : next)),
    );
    assert.deepEqual([await found(w, checked), await found(w, lost)], [["waiting"], ["act_not_in_force"]]);

    await browsers(w);
    serveBody(w, true);
    for (const id of [read, checked, lost, idle]) w.here.pages.set(addressOf(id as FollowedId), { body: "Closed." });
    await settle(w);
    w.clock.advance(HOUR);
    await settle(w);
    assert.deepEqual([await found(w, checked), await found(w, lost)], [["first"], ["first", "act_not_in_force"]]);
    // The body's reading goes on where it was, and is whole though it asked for its lists twice.
    const [goneOn] = await readings(w, bodyLost as string);
    assert.deepEqual([goneOn?.reading, goneOn?.whole, goneOn?.settled !== null], [underWay?.reading, true, true]);
    for (const { followed } of rows)
      for (const reading of await readings(w, followed)) assert.notEqual(reading.settled, null, followed);
    assert.deepEqual(await feed(w), told);
    const events = await w.done("ann", eventsFor, {
      entity: reads.of === "body" ? reads.body : "",
      kinds: null,
      from: null,
      to: null,
      after: null,
      limit: 9,
    });
    assert.equal(events.items.length, 1);
    // The feed goes on past the last position given.
    w.here.pages.set(addressOf(read as FollowedId), { body: "Opened again." });
    w.clock.advance(DAY);
    await settle(w);
    const more = (await feed(w)).settled.slice(1);
    assert.deepEqual([more.length, (more[0]?.position ?? 0) > (told.next ?? 0)], [1, true]);
  },
});
