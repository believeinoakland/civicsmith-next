// What the check of an edition comes to: what differs, what each finding lacks, how far a check has come, and that one
// stopped at any point is gone on with, or begun anew where what it is of has changed.
import assert from "node:assert/strict";
import type { Instant } from "@civicsmith/kernel-grammar";
import { casesObject } from "@civicsmith/workers-test/cases";
import * as C from "../../contract.ts";
import {
  ACT,
  CASE,
  type CasesEnv,
  caseOf,
  DREDGED,
  dredging,
  finding,
  gate,
  HOUR,
  LEASE,
  LEASED,
  LOCKED,
  legOnOurs,
  MINUTES,
  NEXT,
  newKey,
  pack,
  page,
  pathOf,
  publishOurs,
  TEAM,
  tampered,
  value,
  world,
} from "./world.ts";

const lease = pathOf({ is: "original", material: LEASE });
const minutes = pathOf({ is: "original", material: MINUTES });

export const Cases = casesObject({
  // canon:e7763z — Another team's work is marked wherever it appears, and a finding not recreated never looks like one that was
  // canon:q6r1jt — Each finding is "Recreated", "Recreated in part" or "Did not recreate"
  "a document that is not the one listed fails the findings that rest on it, and no other": async (
    state,
    env: CasesEnv,
  ) => {
    const w = await world(state, env);
    const key = await newKey();
    const edition = await w.kept(ACT, await tampered(await pack(caseOf(), key), { [lease]: "another lease" }), key);
    const signatures = { at: w.at(edition), list: "signatures", after: null, limit: 200 } as const;
    assert.equal(await w.refused("bo", C.importedCheck, signatures), "not_yet_checked");
    await w.settled();
    const [first, second] = [...C.findingsInHand(w.held, edition.id)];
    assert.deepEqual([first?.mark, second?.mark], ["recreated", "did_not_recreate"]);
    assert.ok(second?.check?.differs.some(({ code }) => code === "file_altered"));
    assert.deepEqual(
      (await w.materials(edition)).map(({ state: its }) => its),
      ["held_back", "differs"],
    );
    const marks = { findings: 3, recreated: 2, recreated_in_part: 0, did_not_recreate: 1 };
    const { imported, id } = edition;
    assert.deepEqual(w.told.at(-1), { imported, by: null, happened: "checked", edition: id, marks, otherwise: [] });
    const { check } = C.editionPage(w.held, id);
    assert.ok((check?.lists.signatures ?? 0) > 3);
    assert.equal((await w.done("bo", C.importedCheck, signatures)).items.length, check?.lists.signatures);
  },

  // canon:hb48e3 — A team accepts finding by finding or the whole case in one act, and never a finding that did not recreate
  "what a finding lacks takes in what lies beneath it, and one thing has one name for all": async (
    state,
    env: CasesEnv,
  ) => {
    const w = await world(state, env);
    const key = await newKey();
    // The minutes are under the first finding and the one it rests on; nothing of the second is missing.
    const edition = await w.kept(ACT, await pack(caseOf(), key), key, { without: [minutes] });
    await w.settled();
    const all = await w.gaps(edition);
    const names = async (named: string) => (await w.gaps(edition, named)).map(({ gap }) => gap);
    const [file] = all.filter(({ is }) => is.code === "file_missing");
    assert.ok(file !== undefined && file.is.code === "file_missing");
    assert.deepEqual([file.is.cause, file.is.files], [{ why: "not_sent" }, 1]);
    assert.ok((await names(LEASED)).includes(file.gap) && (await names(LOCKED)).includes(file.gap));
    assert.ok(!(await names(DREDGED)).includes(file.gap));
    assert.deepEqual([(await names(LEASED)).length, (await names(DREDGED)).length], [2, 1]);
    const at = w.at(edition);
    const refused = (given: object) =>
      w.refused("ann", C.importedGaps, { at, finding: null, after: null, limit: 1, ...given });
    assert.equal(await refused({ finding: "lease" }), "imported_finding_unknown");
    assert.equal(await refused({ after: "x" }), "position_malformed");
    const first = await w.done("ann", C.importedGaps, { at, finding: null, after: null, limit: 1 });
    const rest = await w.done("ann", C.importedGaps, { at, finding: null, after: first.next, limit: 1 });
    assert.deepEqual([...first.items, ...rest.items], all);
    assert.equal(rest.next, null);

    // The file given since, what the findings that lacked it now lack is told, and since when the rest is said stays.
    const [before] = C.gapsInHand(w.held, edition.id, DREDGED as never);
    w.clock.advance(HOUR);
    const its = { path: minutes, is: { held: MINUTES }, from: null, by: w.ctx.caller } as const;
    await w.put(NEXT, (await pack(caseOf(), key)).files.get(minutes) as Uint8Array);
    w.write((tx) =>
      value(
        C.addToEdition(w.writing, tx, {
          edition: edition.id,
          act: NEXT,
          by: w.ctx.caller,
          files: [its],
          given: false,
          document: null,
        }),
      ),
    );
    await w.settled();
    const told = w.told.at(-1);
    assert.ok(told?.happened === "checked");
    assert.deepEqual(told.otherwise, [LEASED, LOCKED]);
    assert.deepEqual(C.gapsInHand(w.held, edition.id, DREDGED as never), [before]);
  },

  // canon:a51ta6 — Each team keeps its own accepted body of work
  "a leg on what another case names as this team's own is a gap only where this team published it": async (
    state,
    env: CasesEnv,
  ) => {
    const w = await world(state, env);
    const { at: ours } = await publishOurs(w);
    const resting = async (on: { readonly case: string; readonly edition: number }, title: string) => {
      const leg = legOnOurs({ ...on, finding: LEASED });
      const chain = [finding({ legs: [...finding().legs, leg] }), dredging(), gate()];
      const key = await newKey();
      const edition = await w.kept(ACT, await pack(caseOf({ title, chain }), key), key, { into: "apart" });
      await w.settled();
      return edition;
    };
    const named = await resting({ case: CASE, edition: 1 }, "It names a case nobody published here");
    const codes = (await w.gaps(named, LEASED)).map(({ is }) => is.code);
    assert.ok(codes.includes("edition_not_checked") && !codes.includes("rests_on_ours"));
    assert.equal(C.editionPage(w.held, named.id).check?.lists.restsOn, 1);
    const circular = await resting(ours, "It names one of ours");
    const [gap] = (await w.gaps(circular, LEASED)).filter(({ is }) => is.code === "rests_on_ours");
    assert.deepEqual(gap?.is, { code: "rests_on_ours", key: "lease", leg: 2, ...ours, finding: LEASED });
  },

  // canon:p5p0rd — Every part of the system that runs unattended assumes it can be stopped at any instant
  // canon:5mwm51 — Recovery from interruption, and overlapping runs
  // canon:t6kyg6 — Outstanding conditions are re-derived from durable state at the next run
  "a check goes on where it stood, is begun anew by what changes what it is of, and answers the last asking": async (
    state,
    env: CasesEnv,
  ) => {
    const w = await world(state, env);
    const key = await newKey();
    const { id } = await w.kept(ACT, await pack(caseOf(), key), key);
    assert.deepEqual(w.outcome(id), { waits: true, ended: null });
    // While the platform gives no file, it waits and is tried later.
    w.here.bucketDown = () => true;
    await w.settled();
    assert.deepEqual(w.outcome(id), { waits: true, ended: null });
    assert.ok((w.alarm() ?? 0) > w.clock.now());
    w.here.bucketDown = () => false;
    w.clock.advance(HOUR);

    // Time passes with every look at the clock, so that no run has time for more than a step or two.
    const usual = w.clock.now.bind(w.clock);
    const slow = () => {
      w.clock.advance(4_000);
      return usual();
    };
    Object.assign(w.clock, { now: slow });
    for (let i = 0; i < 2; i += 1) await w.fired();
    const checks = () => w.told.filter(({ happened }) => happened === "checked").length;
    assert.deepEqual([w.outcome(id).waits, checks()], [true, 0]);
    const second = w.write((tx) => value(C.checkAnew(w.writing, tx, id)));
    let firings = 0;
    for (; firings < 400 && w.outcome(id).waits; firings += 1) await w.fired();
    Object.assign(w.clock, { now: usual });
    assert.ok(firings > 3 && firings < 400, `${firings} firings`);
    const { ended } = w.outcome(id);
    assert.deepEqual([ended?.turn, ended?.marks.recreated, checks()], [second, 3, 1]);

    // Asked for again, the last one is shown until the next ends; and in a copy put back, which nothing under way
    // travels in, it is made all the same.
    const third = w.write((tx) => value(C.checkAnew(w.writing, tx, id)));
    assert.ok(third > second);
    assert.deepEqual(w.outcome(id), { waits: true, ended });
    for (const name of ["checking", "progress"]) w.empty("slice_import_keeping", name);
    await w.settled();
    assert.deepEqual([w.outcome(id).waits, w.outcome(id).ended?.turn, w.inHand(id).checks], [false, third, 2]);

    w.write((tx) => value(C.checkAnew(w.writing, tx, id)));
    const ground = { ground: "unlawful_to_hold" } as const;
    const gone = await w.removes((tx, hold) => C.removeEdition(w.writing, tx, id, ground, w.ctx.caller, hold));
    assert.equal(gone, null);
    await w.settled();
    assert.equal(checks(), 2);
    const [now, anew] = [C.checkOutcome(w.held, id), w.within((tx) => C.checkAnew(w.writing, tx, id))];
    assert.ok(!now.ok && !anew.ok);
    assert.deepEqual([now.code, anew.code], ["edition_expunged", "edition_expunged"]);
  },

  // canon:bdshj6 — A package from another team proves integrity, not authorship
  // canon:tsdy52 — The team's public page lists its owners' public signing keys, without names
  "whose an edition is changes with the keys read since, for a check asked for with them": async (
    state,
    env: CasesEnv,
  ) => {
    const w = await world(state, env);
    const key = await newKey();
    // Read since the edition was published, so that a key it does not list is a fault.
    const readAt = new Date(w.clock.now()).toISOString() as Instant;
    const theirs = page(key, TEAM, { readAt });
    const edition = await w.kept(ACT, await pack(caseOf(), key), key, { keys: page(key, TEAM, { givenBy: "case" }) });
    const { id, imported } = edition;
    const shownBy = async (read: C.KeysRead | null) => {
      if (read !== null) {
        w.write((tx) => C.keepKeys(w.writing, tx, imported, read));
        w.write((tx) => value(C.checkAnew(w.writing, tx, id)));
      }
      await w.settled();
      return w.inHand(id).shown;
    };
    assert.equal(await shownBy(null), "address_of_the_case");
    assert.equal(await shownBy(theirs), "shown");
    const told = w.told.at(-1);
    assert.ok(told?.happened === "checked" && told.otherwise === null);
    // What a page the case alone names lists since takes no place of it.
    const other = await newKey();
    const elsewhere = page(other, TEAM, { givenBy: "case", address: "https://mirror.example.org/" });
    assert.equal(await shownBy(elsewhere), "shown");
    const listing = (revoked: boolean | null) => ({ ...theirs, keys: [{ key: key.key, revoked }] });
    assert.equal(await shownBy(listing(true)), "key_revoked");
    assert.ok((await w.gaps(edition)).every(({ is }) => is.code === "key_revoked"));
    await shownBy(listing(null));
    const untold = C.editionPage(w.held, id).check?.keys;
    assert.ok(untold !== undefined && "revocationUntold" in untold);
    assert.deepEqual(untold.revocationUntold, [key.key]);
    assert.equal(await shownBy({ ...theirs, keys: [] }), "key_not_listed");
    assert.equal(w.inHand(id).marks.did_not_recreate, 3);
    assert.equal(await shownBy(page(key, "somebody-else", { readAt })), "publisher_other_team");
  },
});
