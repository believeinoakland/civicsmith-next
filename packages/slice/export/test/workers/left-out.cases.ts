// What an export leaves out of what members wrote: said of every export in its manifest, and told to each member whose
// own it left out, and to nobody else.
import assert from "node:assert/strict";
import { compareInstants } from "@civicsmith/kernel-grammar";
import { casesObject } from "@civicsmith/workers-test/cases";
import {
  beginExport,
  completeExport,
  type ExportManifest,
  leftOutNotices,
  NOTICES_MAX,
  type OwnerLeavesOut,
  readingsUnready,
  registerLeftOut,
} from "../../contract.ts";
import {
  act,
  BULK,
  DAY,
  Holder,
  looked,
  PROBE,
  pkg,
  refusedWith,
  type TestClock,
  testClock,
  type Who,
  type World,
  world,
  wrote,
} from "./support.ts";

type Lead = { readonly by: Who; readonly written: number; shared: number | null };

/** Leads as their owner would hold them, whose shared rows are those of `bulk`. */
const leavingOut = (leads: readonly Lead[], table: string = BULK.name): OwnerLeavesOut => ({
  owner: PROBE,
  what: "private_leads",
  table,
  of: (member, at) =>
    at.map((then) => {
      const ms = compareInstants(then, "1970-01-01T00:00:00Z" as typeof then);
      return leads.filter((one) => one.by === member && one.written <= ms && (one.shared === null || one.shared >= ms))
        .length;
    }),
});

const told = (w: World, who: Who) => looked(w, leftOutNotices, {}, who);
const counts = async (w: World, who: Who) =>
  (await told(w, who)).notices.flatMap((one) => one.leftOut.map(({ count, settled }) => [count, settled]));

/** A world with two leads of the member's and one of the administrator's, all private. */
async function leading(s: DurableObjectState, env: { readonly FILES: R2Bucket }, name: string) {
  const clock: TestClock = testClock();
  const written = clock.now();
  const mine: Lead = { by: "member", written, shared: null };
  const leads: Lead[] = [mine, { by: "member", written, shared: null }];
  const w = await world(s, env, { name, clock, leavesOut: [leavingOut(leads)] });
  clock.advance(1000);
  return { w, clock, leads, mine };
}

export const Cases = casesObject({
  // canon:awqq55 — A full export takes the leads shared with a project, and leaves out private ones
  "the manifest says what is left out whether or not anything was, and nothing where no package leaves any": async (
    s,
    env,
  ) => {
    const none = await world(s, env, { name: "left-none", leavesOut: [leavingOut([])] });
    const holder = await (await Holder.begin(none)).everything();
    await holder.make();
    assert.deepEqual((holder.manifest as ExportManifest).leftOut, [{ owner: PROBE, what: "private_leads" }]);
    await s.storage.deleteAll();
    const bare = await (await Holder.begin(await world(s, env, { name: "left-bare" }))).everything();
    await bare.make();
    assert.deepEqual((bare.manifest as ExportManifest).leftOut, []);
  },

  // canon:awqq55 — A full export takes the leads shared with a project, and leaves out private ones
  "each member whose own is left out is told from the beginning, how much and when it was settled, and nobody else is":
    async (s, env) => {
      const { w, clock, leads, mine } = await leading(s, env, "left-told");
      assert.deepEqual(await told(w, "member"), { notices: [], bound: NOTICES_MAX, more: false });
      const holder = await Holder.begin(w, "A reason for administrators.");
      assert.deepEqual((await told(w, "member")).notices, [
        {
          export: holder.export,
          began: "2026-12-22T09:30:01.000Z",
          ends: "2027-01-05T09:30:01.000Z",
          leftOut: [{ owner: PROBE, what: "private_leads", count: 2, settled: null }],
        },
      ]);
      assert.deepEqual((await told(w, "admin")).notices, [], "one who administers is told only of their own");
      refusedWith(await act(w, leftOutNotices, {}), "class_refused");

      clock.advance(1000);
      mine.shared = clock.now();
      clock.advance(1000);
      assert.deepEqual(await counts(w, "member"), [[1, null]], "what is shared before it is taken leaves");
      await holder.everything();
      assert.deepEqual(await counts(w, "member"), [[1, "2026-12-22T09:30:03.000Z"]]);
      clock.advance(1000);
      for (const lead of leads) lead.shared ??= clock.now();
      assert.deepEqual(
        await counts(w, "member"),
        [[1, "2026-12-22T09:30:03.000Z"]],
        "and what is shared after does not",
      );
      clock.advance(1000);
      await holder.table(BULK);
      assert.deepEqual(await counts(w, "member"), [], "but once it is taken again");
    },

  // canon:awqq55 — A full export takes the leads shared with a project, and leaves out private ones
  "what was left out stays told once the export is completed or ended, whatever is shared since": async (s, env) => {
    const { w, clock, leads } = await leading(s, env, "left-after");
    const holder = await (await Holder.begin(w)).everything();
    const fingerprint = await holder.make();
    await wrote(w, completeExport, { export: holder.export, fingerprint });
    clock.advance(1000);
    await holder.page(BULK, 0);
    const untaken = await Holder.begin(w);
    clock.advance(14 * DAY + 1000);
    for (const lead of leads) lead.shared = clock.now();
    leads.push({ by: "member", written: clock.now(), shared: null });
    const { notices } = await told(w, "member");
    assert.deepEqual(
      notices.map((one) => [one.export, one.leftOut[0]?.count, one.leftOut[0]?.settled]),
      [
        [untaken.export, 2, null],
        [holder.export, 2, "2026-12-22T09:30:01.000Z"],
      ],
    );
  },

  // canon:ztvy8h — The export notice is bounded to the newest entries
  "a member is told of the newest to the bound, and that there are more only where those left out theirs": async (
    s,
    env,
  ) => {
    const { w, clock, leads } = await leading(s, env, "left-many");
    const begun: string[] = [];
    const begin = async () => {
      begun.unshift((await wrote(w, beginExport, { reason: "Again." })).export);
      clock.advance(1);
    };
    for (let n = 0; n < NOTICES_MAX; n += 1) await begin();
    clock.advance(14 * DAY);
    for (const lead of leads) lead.shared = clock.now();
    clock.advance(1);
    await begin();
    const full = await told(w, "member");
    assert.deepEqual([full.notices.map((one) => one.export), full.more], [begun.slice(1), false]);
    leads.push({ by: "member", written: clock.now(), shared: null });
    const more = await told(w, "member");
    assert.deepEqual([more.notices.map((one) => one.export), more.more], [begun.slice(0, NOTICES_MAX), true]);
  },

  "what is left out is registered once for an owner, before any call, and settled by a table that travels": async (
    s,
    env,
  ) => {
    const w = await world(s, env, { name: "left-registered", leavesOut: [leavingOut([])] });
    refusedWith(registerLeftOut(w.exporting, leavingOut([])), "left_out_registered");
    await told(w, "member");
    refusedWith(registerLeftOut(w.exporting, { ...leavingOut([]), owner: pkg("slice-other") }), "slot_closed");
    await s.storage.deleteAll();
    const never = await world(s, env, { name: "left-never", leavesOut: [leavingOut([], "secret")] });
    assert.deepEqual(readingsUnready(never.exporting), [{ owner: PROBE, table: "secret", fault: "undeclared" }]);
    refusedWith(await act(never, beginExport, { reason: "It cannot." }), "readings_unready");
  },
});
