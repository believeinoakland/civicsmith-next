// A team's copy put back: what the new copy holds is what the old one did, whatever breaks off on the way; nothing is
// written before the whole of it is checked; and what never travels comes back empty, and is said to.
import assert from "node:assert/strict";
import { sourcePartStanding } from "@civicsmith/intake-source-parts";
import type { Id } from "@civicsmith/kernel-grammar";
import {
  allocateId,
  askHold,
  expunge,
  hasFile,
  type PackageStore,
  parseStoreName,
  purge,
  sql,
  tombstones,
  transact,
} from "@civicsmith/kernel-store";
import { leftOutNotices } from "@civicsmith/slice-export";
import { casesObject } from "@civicsmith/workers-test/cases";
import {
  completeRestoration,
  readCopy,
  restorationLog,
  restorationProgress,
  restorationUnderway,
  writePage,
} from "../../contract.ts";
import {
  AUDIT,
  act,
  BODY,
  BULK,
  body,
  bytesOf,
  CACHE,
  type Copy,
  DOC,
  digestOf,
  EDITION,
  emptied,
  fileIn,
  fill,
  fingerprintOf,
  Giver,
  HEAD,
  LETTER,
  LISTING,
  looked,
  PROBE,
  page,
  refusedWith,
  rowsOf,
  SECRET,
  store,
  taken,
  testClock,
  textOf,
  VERSION,
  value,
  version,
  type World,
  WRITER,
  world,
  write,
  wrote,
} from "./support.ts";

const IMPORTED = "A finding, as the other team signed it.";
const TRAVELLING = [BODY, LISTING, VERSION, HEAD, BULK, AUDIT, CACHE];

const mint = (probe: PackageStore): string => value(transact(probe, WRITER, (tx) => allocateId(tx, DOC, 2026, null)));

/** The pages of the package of rows, and the markers: export's own log and restore's have each gone on. */
const own = (copy: Copy) =>
  copy.pages
    .filter(({ entry }) => entry.entry === "markers" || entry.owner === PROBE)
    .map(({ entry, body: text }) => [entry.entry, entry.scope, JSON.parse(text).rows ?? JSON.parse(text).markers]);

export const Cases = casesObject({
  // canon:r1vgyv — A level 1 team's placement cannot be changed once its record is created; a team that must move makes a new copy by export and import
  // canon:j69h1r — An export carries every declared table by its export class, naming what travels without rows
  // canon:bj5zn3 — An id is unique within one instance and never reissued
  "a copy put back into a new Civicsmith holds what the old one did, its files and removals with it, and issues no id a second time":
    async (s, env) => {
      const leavesOut = {
        owner: PROBE,
        what: "private_leads" as const,
        table: VERSION.name,
        of: (_member: string, at: readonly unknown[]) => at.map(() => 1),
      };
      const old = await world(s, env, { name: "moving-old", leavesOut });
      for (let i = 0; i < 5; i++) mint(old.probe);
      await fill(old);
      write(old, body("Unlawful."), version("DOC-2026-0003", 1, [], "Unlawful."), version("DOC-2026-0005", 1));
      // canon:t036mr — An imported case is read-only, and its findings are confirmed on import
      const imported = await store(old, bytesOf(IMPORTED), "imported");
      write(old, version("DOC-2026-0004", 1, [["imported", imported, IMPORTED.length]]));
      write(old, sql`INSERT INTO ${CACHE} (item, latest) VALUES ('DOC-2026-0004', 1)`);
      await askHold(old.probe, { form: "whole" }, (hold) =>
        value(
          transact(old.probe, WRITER, (tx) => {
            for (const [of, key] of [
              [BODY, { sha256: digestOf("Unlawful.") }],
              [VERSION, { item: "DOC-2026-0003" }],
            ] as const)
              value(expunge(tx, of, key, { ground: "unlawful_to_hold" }, WRITER.actor, hold));
            return { ok: true as const, value: true };
          }),
        ),
      );
      const last = { form: "bundle", bundle: "DOC-2026-0005" as Id<string> } as const;
      value(await purge(old.database, value(parseStoreName("moving-old")), last));
      const before = TRAVELLING.map((of) => rowsOf(old, of));
      const markers = tombstones(old.probe, 0, 10).tombstones;
      const copy = await taken(old);
      const told = async (at: World) => (await looked(at, leftOutNotices, {}, "member")).notices.length;
      assert.equal(await told(old), 1);
      await emptied(s);

      const w = await world(s, env, { name: "moving-new", leavesOut });
      const read = await looked(w, readCopy, { manifest: textOf(copy) });
      assert.deepEqual([read.export, read.team, read.misfits], [copy.manifest.export, "harbor-team", []]);
      assert.equal(read.fingerprint, fingerprintOf(copy));
      // canon:awqq55 — A full export takes the leads shared with a project, and leaves out private ones
      assert.deepEqual(read.leftOut, [{ owner: PROBE, what: "private_leads" }]);
      assert.ok(
        read.empty.some((one) => one.table === "secret" && one.why === "never_leaves"),
        "what comes back empty is told first",
      );
      const verdict = await new Giver(copy, w).all();
      assert.deepEqual([verdict.verdict, verdict.unchecked], ["verified", []]);
      assert.deepEqual(
        TRAVELLING.map((of) => rowsOf(w, of)),
        before,
        "the cache, which travels as its rule, was rebuilt",
      );
      assert.deepEqual(rowsOf(w, SECRET), []);
      assert.equal(await told(w), 0, "the export the copy came from is no news in it");
      assert.equal(await fileIn(w, "captured", digestOf(LETTER)), LETTER);
      assert.equal(await fileIn(w, "published", digestOf(EDITION)), EDITION);
      assert.equal(await fileIn(w, "imported", imported), IMPORTED);
      assert.equal(await hasFile(w.files.captured, imported), false, "each store's files come back to it alone");
      assert.deepEqual(
        tombstones(w.probe, 0, 10).tombstones.map(({ hold: _, ...one }) => one),
        markers.map(({ hold: _, ...one }) => one),
      );
      assert.equal(mint(w.probe), "DOC-2026-0101", "the last number issued was of a bundle since purged");
      assert.deepEqual(own(await taken(w)), own(copy), "and it can be taken out again, the same");
    },

  // canon:hv0erp — An export carries its own manifest and is checked on both sides
  "no row is written until the whole copy is checked, and only then is the copy under way": async (s, env) => {
    const old = await world(s, env, { name: "before" });
    await fill(old);
    const copy = await taken(old);
    await emptied(s);
    const w = await world(s, env, { name: "before-new" });
    const giver = new Giver(copy, w);
    const isEmpty = () => TRAVELLING.every((of) => rowsOf(w, of).length === 0);
    await giver.begin();
    await giver.parts();
    refusedWith(await act(w, writePage, page(copy, "bulk")), "step_other");
    await giver.pages();
    refusedWith(await act(w, writePage, page(copy, "bulk")), "step_other");
    await giver.files();
    refusedWith(await act(w, completeRestoration), "step_other");
    assert.ok(isEmpty());
    assert.equal(restorationUnderway(w.restoring), false);
    await giver.judge();
    assert.ok(isEmpty());
    assert.equal(restorationUnderway(w.restoring), true);
    refusedWith(await act(w, completeRestoration), "copy_incomplete");
    await giver.pages(writePage);
    assert.equal(rowsOf(w, BULK).length, 1001);
    assert.equal((await wrote(w, completeRestoration)).completed, null);
    assert.equal(restorationUnderway(w.restoring), true, "its tables are still to be rebuilt");
    const completed = await giver.complete();
    assert.equal(restorationUnderway(w.restoring), false);
    assert.equal(await giver.complete(), completed, "asked again, it answers the same");
  },

  // canon:p3qz7g — Exported rows travel in pages, each fingerprinted, fetched, checked and resumed alone
  "a copy that restarts before every call is put back the same, and says at each step what is left": async (s, env) => {
    const old = await world(s, env, { name: "restarts" });
    await fill(old);
    const before = TRAVELLING.map((of) => rowsOf(old, of));
    const copy = await taken(old);
    await emptied(s);
    const clock = testClock();
    let w: World = await world(s, env, { name: "restarts-new", clock });
    const giver = new Giver(copy, async () => {
      w = await world(s, env, { name: "restarts-new", clock });
      return w;
    });
    const progress = async () => looked(w, restorationProgress);
    refusedWith(await act(w, restorationProgress), "restoration_unbegun");
    await giver.begin();
    assert.deepEqual((await progress()).parts, { of: 1, had: 0 });
    await giver.parts();
    const listed = await progress();
    assert.deepEqual([listed.step, listed.files], ["copy", { of: 4, held: 0 }]);
    const bulk = async () => (await progress()).pages.find((one) => one.table === "bulk");
    assert.deepEqual(await bulk(), { ...(await bulk()), of: 2, checked: 0, written: 0 });
    assert.equal(
      listed.pages.filter((one) => one.owner === null && one.table === null).length,
      5,
      "every scope's markers",
    );
    await giver.pages();
    await giver.files();
    assert.deepEqual((await progress()).files, { of: 4, held: 4 });
    const verdict = await giver.judge();
    assert.deepEqual([(await progress()).step, (await progress()).verdict], ["written", verdict]);
    await giver.pages(writePage);
    assert.deepEqual(await bulk(), { ...(await bulk()), of: 2, checked: 2, written: 2 });
    clock.advance(60_000);
    await giver.complete();
    const last = await progress();
    assert.deepEqual(
      [last.step, last.completed, last.files],
      ["completed", "2026-12-22T09:31:00.000Z", { of: 4, held: 4 }],
    );
    assert.deepEqual(
      TRAVELLING.map((of) => rowsOf(w, of)),
      before,
    );
  },

  // canon:j3d8gp — A copy is put back without its source part where nobody opens it, and members are told what is missing
  // canon:p5p0rd — Every part of the system that runs unattended assumes it can be stopped at any instant
  "members are told of a reduced copy put back, once, though completing it was stopped after they were": async (
    s,
    env,
  ) => {
    // Time passes as the copy is taken, so that when it was begun is no other of its instants.
    const passing = testClock();
    const old = await world(s, env, {
      name: "told",
      clock: { ...passing, now: () => (passing.advance(1), passing.now()) },
    });
    await fill(old);
    const copy = await taken(old);
    await emptied(s);
    const clock = testClock(Date.UTC(2027, 0, 4));
    // Restore reads its clock as it writes that the copy is completed, after it told of the copy.
    const restoresBy = { now: () => assert.fail("stopped") };
    const stopping = new Giver(copy, await world(s, env, { name: "told-new", clock, restoresBy }));
    await assert.rejects(stopping.all(), /stopped/);
    clock.advance(60_000);
    const w = await world(s, env, { name: "told-new", clock });
    assert.equal(restorationUnderway(w.restoring), true);
    await new Giver(copy, w).complete();
    assert.deepEqual((await looked(w, sourcePartStanding, {}, "member")).copies, [
      {
        copy: copy.manifest.export,
        kind: "reduced",
        taken: copy.manifest.began,
        putBack: "2027-01-04T00:00:00.000Z",
        kept: false,
        opened: null,
      },
    ]);
  },

  "administrators read each restoration their record has been through, those of the copies before it among them":
    async (s, env) => {
      const old = await world(s, env, { name: "log" });
      await fill(old);
      const first = await taken(old);
      await emptied(s);
      const clock = testClock(Date.UTC(2027, 0, 4));
      const second = await world(s, env, { name: "log-2", clock });
      await new Giver(first, second).all();
      const copy = await taken(second);
      await emptied(s);
      const w = await world(s, env, { name: "log-3", clock });
      const giver = new Giver(copy, w);
      assert.equal((await giver.checked(null)).unchecked[0], "fingerprint_unknown");
      clock.advance(1000);
      await giver.pages(writePage);
      await giver.complete();
      const { entries } = await looked(w, restorationLog, {}, "admin");
      const { empty, ...entry } = entries[0] ?? assert.fail("no entry");
      assert.deepEqual(entry, {
        export: copy.manifest.export,
        kind: "reduced",
        completed: "2027-01-04T00:00:01.000Z",
        by: "operator",
        reason: "The team has moved.",
        fingerprint: fingerprintOf(copy),
        known: false,
        counts: copy.manifest.counts,
        remarks: 0,
      });
      assert.ok(empty.some((one) => one.table === "secret"));
      assert.deepEqual(
        entries.map((one) => [one.export, one.known]),
        [
          [copy.manifest.export, false],
          [first.manifest.export, true],
        ],
      );
      refusedWith(await act(w, restorationLog, {}, "member"), "not_an_administrator");
      refusedWith(await act(w, restorationLog), "class_refused");
    },

  "a copy something else wrote in while it was put back is never completed": async (s, env) => {
    const old = await world(s, env, { name: "disturbed" });
    await fill(old);
    const copy = await taken(old);
    await emptied(s);
    const w = await world(s, env, { name: "disturbed-new" });
    const giver = new Giver(copy, w);
    await giver.checked();
    await giver.pages(writePage);
    write(w, sql`INSERT INTO ${AUDIT} (id, act) VALUES ('A-2', 'from elsewhere')`);
    refusedWith(await act(w, completeRestoration), "copy_disturbed");
    assert.equal(restorationUnderway(w.restoring), true);
    await emptied(s);
    const other = await world(s, env, { name: "disturbed-other" });
    const again = new Giver(copy, other);
    await again.checked();
    await again.pages(writePage);
    write(other, sql`UPDATE ${AUDIT} SET act = 'forged'`);
    refusedWith(await act(other, completeRestoration), "copy_disturbed", "as many rows, one of them changed");
  },

  // canon:r1vgyv — A level 1 team's placement cannot be changed once its record is created; a team that must move makes a new copy by export and import
  "a copy no longer empty when its check ends is not written over": async (s, env) => {
    const old = await world(s, env, { name: "late" });
    await fill(old);
    const copy = await taken(old);
    await emptied(s);
    const w = await world(s, env, { name: "late-new" });
    const giver = new Giver(copy, w);
    await giver.begin();
    await giver.parts();
    await giver.pages();
    await giver.files();
    write(w, sql`INSERT INTO ${AUDIT} (id, act) VALUES ('A-9', 'a member signed up')`);
    await assert.rejects(giver.judge(), /copy_not_empty/);
    refusedWith(await act(w, writePage, page(copy, "bulk")), "step_other");
    assert.equal(rowsOf(w, AUDIT).length, 1);
  },
});
