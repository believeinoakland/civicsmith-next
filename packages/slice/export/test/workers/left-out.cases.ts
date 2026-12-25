// What an export leaves out of what members wrote: said of every export in its manifest, and told to each member whose
// own it left out, and to nobody else.
import assert from "node:assert/strict";
import { compareInstants } from "@civicsmith/kernel-grammar";
import { bindPackage, parseStoreName, purge, SAYS_NOTHING } from "@civicsmith/kernel-store";
import { casesObject } from "@civicsmith/workers-test/cases";
import {
  beginExport,
  completeExport,
  type ExportManifest,
  leftOutNotices,
  makeManifest,
  NOTICES_MAX,
  type OwnerLeavesOut,
  PAGE_ROWS,
  readingsUnready,
  registerLeftOut,
  registerOwnerReadings,
  withdrawCompleteCopy,
} from "../../contract.ts";
import { OWNER, signedFor } from "./signing.ts";
import {
  act,
  BULK,
  bulk,
  DAY,
  Holder,
  looked,
  type Options,
  PROBE,
  pkg,
  queued,
  refusedWith,
  remove,
  TABLES,
  type TestClock,
  table,
  testClock,
  value,
  type Who,
  type World,
  world,
  write,
  wrote,
} from "./support.ts";

type Lead = { readonly by: Who; readonly written: number; shared: number | null };

/** Leads as their owner would hold them, whose shared rows are those of `bulk`. */
const leavingOut = (leads: readonly Lead[], settledBy: string = BULK.name): OwnerLeavesOut => ({
  owner: PROBE,
  what: "private_leads",
  table: settledBy,
  of: (member, at) =>
    at.map((then) => {
      const ms = compareInstants(then, "1970-01-01T00:00:00Z" as typeof then);
      return leads.filter((one) => one.by === member && one.written <= ms && (one.shared === null || one.shared >= ms))
        .length;
    }),
});

const HELD = table("held", "leaves_locked", ["key"], "key TEXT PRIMARY KEY, words TEXT");
/** What a complete copy can be signed for with. */
const LOCKED: Options = { tables: [...TABLES, HELD], locked: [OWNER] };

const told = (w: World, who: Who) => looked(w, leftOutNotices, {}, who);
const counts = async (w: World, who: Who) =>
  (await told(w, who)).notices.flatMap((one) => one.leftOut.map(({ count, settled }) => [count, settled]));

/** A world with two leads of the member's and one of the administrator's, all private. */
async function leading(s: DurableObjectState, env: { readonly FILES: R2Bucket }, name: string, more: Options = {}) {
  const clock: TestClock = testClock();
  const written = clock.now();
  const mine: Lead = { by: "member", written, shared: null };
  const leads: Lead[] = [mine, { by: "member", written, shared: null }];
  const w = await world(s, env, { ...more, name, clock, leavesOut: [leavingOut(leads)] });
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
  // canon:pg8wrt — Every full export is recorded and every administrator is told
  "the author's queue shows how many of theirs an export leaves out, never the reason, and nobody else's does": async (
    s,
    env,
  ) => {
    const { w, clock, leads, mine } = await leading(s, env, "left-queued");
    leads.push({ by: "scheduler", written: clock.now(), shared: null });
    clock.advance(1000);
    const holder = await Holder.begin(w, "A reason for administrators.");
    const values = { began: "2026-12-22T09:30:02.000Z", count: 2, bound: NOTICES_MAX, more: false };
    const shown = async () => (await queued(w, "member")).map((one) => [one.subject.id, one.summary, one.addressed]);
    const toThem = [{ to: "member", member: "member" }];
    assert.deepEqual(await shown(), [[holder.export, { code: "being_left_out", values }, toThem]]);
    mine.shared = clock.now();
    clock.advance(1000);
    await holder.table(BULK);
    assert.deepEqual(await shown(), [[holder.export, { code: "left_out", values: { ...values, count: 1 } }, toThem]]);
    assert.deepEqual(
      (await queued(w, "admin")).map(({ kind }) => kind.name),
      ["export_begun"],
      "one who wrote none is told of the export alone",
    );
  },

  // canon:awqq55 — A full export takes the leads shared with a project, and leaves out private ones
  // canon:p3qz7g — Exported rows travel in pages, each fingerprinted, fetched, checked and resumed alone
  "a table of more than one page settles what is left out when its last page is read, whichever page is taken again":
    async (s, env) => {
      const { w, clock, mine } = await leading(s, env, "left-pages");
      write(w, ...Array.from({ length: PAGE_ROWS + 5 }, (_, n) => bulk(n + 1, "shared")));
      const holder = await Holder.begin(w);
      const copied = () => [...holder.pages.values()].some((page) => page.includes('"shared since"'));
      await holder.page(BULK, 0);
      assert.deepEqual(await counts(w, "member"), [[2, null]], "not before it is taken to its end");
      clock.advance(1000);
      await holder.page(BULK, 1);
      assert.deepEqual(await counts(w, "member"), [[2, "2026-12-22T09:30:02.000Z"]]);
      clock.advance(1000);
      mine.shared = clock.now();
      write(w, bulk(PAGE_ROWS + 6, "shared since"));
      clock.advance(1000);
      await holder.page(BULK, 0);
      assert.deepEqual([await counts(w, "member"), copied()], [[[2, "2026-12-22T09:30:02.000Z"]], false]);
      await holder.page(BULK, 1);
      assert.deepEqual([await counts(w, "member"), copied()], [[[1, "2026-12-22T09:30:04.000Z"]], true]);
      await remove(w, BULK, { id: 1 });
      assert.equal((await holder.page(BULK, 0)).dropped, 1);
      assert.deepEqual(await counts(w, "member"), [[1, null]], "nor while its last page is to be taken again");
      await holder.page(BULK, 1);
      assert.deepEqual(await counts(w, "member"), [[1, "2026-12-22T09:30:04.000Z"]]);
    },

  // canon:hv0erp — An export carries its own manifest and is checked on both sides
  "a manifest is not sealed once what is registered as left out is another, and is made again saying so": async (
    s,
    env,
  ) => {
    const w = await world(s, env, { name: "left-changed" });
    const holder = await (await Holder.begin(w)).everything();
    const fingerprint = await holder.make();
    const later = await world(s, env, { name: "left-changed", clock: w.clock, leavesOut: [leavingOut([])] });
    refusedWith(await act(later, completeExport, { export: holder.export, fingerprint }), "manifest_unmade");
    const { manifest } = await wrote(later, makeManifest, { export: holder.export });
    assert.deepEqual(manifest.leftOut, [{ owner: PROBE, what: "private_leads" }]);
  },

  // canon:awqq55 — A full export takes the leads shared with a project, and leaves out private ones
  // canon:j69h1r — An export carries every declared table by its export class, naming what travels without rows
  "no export begins where leads are held and that they are left out is not registered": async (s, env) => {
    const w = await world(s, env, { name: "left-unregistered" });
    assert.deepEqual(readingsUnready(w.exporting), []);
    const owner = pkg("slice-looks");
    const shared = table("shared_lead", "exported", ["id"], "id TEXT PRIMARY KEY");
    const secret = table("lead", "never", ["id"], "id TEXT PRIMARY KEY");
    const declared = { name: owner, scope: "corpus" as const, idKinds: [], dependsOn: [] };
    value(bindPackage(w.database, { ...declared, tables: [shared, secret] }));
    const tables = { shared_lead: SAYS_NOTHING };
    value(registerOwnerReadings(w.exporting, { owner, tables, accounts: () => ({ items: [], texts: [] }) }));
    assert.deepEqual(readingsUnready(w.exporting), [{ owner, table: "shared_lead", fault: "left_out_unregistered" }]);
    refusedWith(await act(w, beginExport, { reason: "It cannot." }), "readings_unready");
    await s.storage.deleteAll();
    const ready = await world(s, env, { name: "left-registered-too" });
    value(bindPackage(ready.database, { ...declared, tables: [shared, secret] }));
    value(registerOwnerReadings(ready.exporting, { owner, tables, accounts: () => ({ items: [], texts: [] }) }));
    value(registerLeftOut(ready.exporting, { ...leavingOut([], "shared_lead"), owner }));
    assert.deepEqual(readingsUnready(ready.exporting), []);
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

  // canon:awqq55 — A full export takes the leads shared with a project, and leaves out private ones
  "an export withdrawn, or ended by a purge of the whole store, is told as ended then, by what it left out then":
    async (s, env) => {
      const ending: Readonly<Record<string, (w: World) => Promise<unknown>>> = {
        complete: async (w) =>
          value(await act(w, withdrawCompleteCopy, { asking: 1, reason: "Not this week." }, "admin")),
        reduced: async (w) => value(await purge(w.database, value(parseStoreName("left-early")), { form: "whole" })),
      };
      for (const [kind, end] of Object.entries(ending)) {
        await s.storage.deleteAll();
        const { w, clock, leads } = await leading(s, env, "left-early", LOCKED);
        if (kind === "complete") await signedFor(w);
        await wrote(w, beginExport, { reason: "Leaving.", kind });
        clock.advance(1000);
        await end(w);
        clock.advance(1000);
        for (const lead of leads) lead.shared = clock.now();
        clock.advance(1000);
        const { notices } = await told(w, "member");
        assert.deepEqual(
          notices.map((one) => [one.ends, one.leftOut[0]?.count]),
          [["2026-12-22T09:30:02.000Z", 2]],
          kind,
        );
        const codes = (await queued(w, "member")).map((one) => one.summary.code);
        assert.deepEqual(codes, ["left_out"], kind);
      }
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
