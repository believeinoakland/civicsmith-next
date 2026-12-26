// A source that breaks off, answers short or gives another file; a reading that is stopped, waits or meets another; and
// what a file is asked for and told to cover then.
import assert from "node:assert/strict";
import type { Id, Instant } from "@civicsmith/kernel-grammar";
import { looksUnder } from "@civicsmith/slice-looks";
import { registerRead } from "@civicsmith/slice-register-list";
import { searchRegisters, settleFile } from "@civicsmith/slice-registers";
import { casesObject } from "@civicsmith/workers-test/cases";
import { DAY, HOUR, at as instant, SCHEDULER, TIPS, value, type World } from "@civicsmith/world";
import {
  interestSource,
  planImport,
  type RegisterImport,
  readImportAgain,
  readPlan,
  registerImportsRebuild,
  takeOverStanding,
} from "../../contract.ts";
import {
  ADA,
  AT,
  BEN,
  begins,
  broughtIn,
  CID,
  csv,
  HEAD,
  importOf,
  stopsAfter,
  tableNamed,
  yearIs,
  yearOf,
} from "./bringing.ts";
import {
  brought,
  EVERY,
  importingOf,
  listed,
  listOf,
  looks,
  named,
  PART,
  profilesOf,
  sourcesOf,
  world,
} from "./world.ts";

const lines = (rows: number): string =>
  Array.from(
    { length: rows },
    (_, n) => `${"Contributor number".padEnd(400)},${n}.00,G-${String(n).padStart(9, "0")}\n`,
  ).join("");
/** Some 7 MB, of which one row is wanted. */
const LARGE = `${HEAD}${lines(17_000)}`;
const LAST = { amount: { from: "16999", to: null } };
const asks = (w: World, one: RegisterImport, document?: string) =>
  w.done("ann", readImportAgain, {
    import: one.import,
    from: document === undefined ? { at: "source" } : { at: "document", document },
    stated: [],
    reason: null,
  });
const looked = async (w: World, one: RegisterImport) =>
  value(
    looksUnder(looks(w), await w.as("ann"), { kind: "register", act: one.import as unknown as Id<string> }, null, 50),
  ).items.map(({ state, subject }) => [subject.kind === "address" && subject.address, state]);
const rowsOf = async (w: World) =>
  (
    await w.done("ann", searchRegisters, {
      registers: null,
      filter: EVERY,
      standing: false,
      order: "as_filed",
      after: null,
      limit: 50,
    })
  ).items;

export const Cases = casesObject({
  // canon:p5p0rd — Every part of the system that runs unattended assumes it can be stopped at any instant
  "a file that breaks off is gone on with, though its source says little of it, and never with another's rows": async (
    state,
    env,
  ) => {
    const w = world(state, env);
    const read = await named(w);
    const { at } = sourcesOf(w);
    at.set(AT, { body: LARGE, unsized: true });
    const { import: one } = await begins(w, read, { filter: LAST });
    at.set(AT, { body: LARGE, unsized: true, breaks: [5_500_000] });
    await w.pass(HOUR);
    const { last } = await importOf(w, one);
    assert.deepEqual([last.cut, last.doing, last.rowsRead, last.bytesRead], [null, "done", 17_000, LARGE.length]);
    at.set(AT, { body: LARGE, unsized: true, breaks: [5_500_000] });
    await asks(w, one);
    await w.settle(1);
    at.set(AT, { body: LARGE.replace("number", "NUMBER"), unsized: true });
    await w.pass(HOUR);
    assert.deepEqual((await importOf(w, one)).last.cut, { why: "file_changed" });
    // What it said with the whole it leaves out with the rest, which is the same file by its strong tag.
    const tagged = { body: LARGE, etag: '"big"', modified: "Tue, 01 Dec 2026 00:00:00 GMT" };
    at.set(AT, { ...tagged, breaks: [5_500_000] });
    await asks(w, one);
    await w.pass(HOUR);
    assert.deepEqual([(await importOf(w, one)).last.cut, (await importOf(w, one)).last.doing], [null, "done"]);
  },
  // canon:sygewt — Every look is recorded, including one that found nothing
  "each asking that gave nothing is a look, the headings' at their own address, and any byte counts failures anew":
    async (state, env) => {
      const w = world(state, env);
      const headings = "https://records.example.gov/headings.csv";
      const form = {
        as: "delimited",
        encoding: null,
        delimiter: "comma",
        headings: { stand: "at_address", address: headings },
      } as const;
      const read = await named(w, { form });
      const { at } = sourcesOf(w);
      const body = LARGE.slice(HEAD.length);
      at.set(headings, { body: HEAD });
      at.set(AT, { body, etag: '"a"' });
      const { import: one } = await begins(w, read, { filter: LAST });
      at.set(headings, { body: HEAD, breaks: [0] });
      // Four askings in vain, a few bytes, and three more in vain; then the most of it, one in vain, and the rest.
      at.set(AT, { body, etag: '"a"', breaks: [0, 0, 0, 0, 1000, 0, 0, 0, 5_500_000, 0] });
      await w.pass(2 * DAY);
      assert.deepEqual((await importOf(w, one)).last.cut, null);
      const nothing = [AT, "looked_indeterminate"];
      assert.deepEqual(await looked(w, one), [
        [headings, "looked_indeterminate"],
        [headings, "present"],
        ...Array.from({ length: 8 }, () => nothing),
        [AT, "present"],
      ]);
    },
  "a copy put back ends a reading with the counts it had, a row gone before among them": async (state, env) => {
    const w = world(state, env);
    const read = await named(w);
    const { at } = sourcesOf(w);
    at.set(AT, { body: csv(ADA, BEN), etag: '"a"' });
    const one = await broughtIn(w, read);
    await w.pass(DAY);
    at.set(AT, { body: csv(ADA, CID), etag: '"b"' });
    await asks(w, one);
    // Stopped once all is compared and marked, before anything is kept.
    await stopsAfter(w, 6);
    assert.equal((await importOf(w, one)).last.rows.gone, 1);
    for (const table of ["work", "piece"]) state.storage.sql.exec(`DELETE FROM "${tableNamed(state, table)}"`);
    registerImportsRebuild(importingOf(w)).rebuild(null);
    await w.pass(DAY);
    const { rows } = (await importOf(w, one)).last;
    assert.deepEqual([rows.added, rows.gone, rows.held], [1, 1, 1]);
  },
  // canon:v5vcb4 — Only an administrator pauses or resumes unattended fetching, and while paused every look says so
  "a reading that is paused as it compares holds up no other of its part, and goes on after": async (state, env) => {
    const w = world(state, env);
    const read = await named(w);
    sourcesOf(w).at.set(AT, { body: csv(ADA, BEN), etag: '"a"' });
    const first = await broughtIn(w, read, { project: TIPS as string, who: "bo" });
    const document = await brought(w, csv(ADA, CID));
    sourcesOf(w).at.set(AT, { body: csv("Ada Lane,120.00,F-1", BEN), etag: '"b"' });
    await w.done("bo", readImportAgain, { import: first.import, from: { at: "source" }, stated: [], reason: null });
    await stopsAfter(w, 6);
    assert.equal((await importOf(w, first)).last.doing, "reading");
    (w.here.members.get("bo") as { active: boolean }).active = false;
    const other = await begins(w, read, { document });
    await w.pass(DAY);
    assert.equal((await importOf(w, other.import)).last.doing, "done");
    assert.equal((await importOf(w, first)).last.ended, null);
    await w.done("ann", takeOverStanding, { standing: first.import });
    await w.pass(DAY);
    const { last } = await importOf(w, first);
    assert.deepEqual([last.doing, last.rows.changed], ["done", 1]);
  },
  "a source that answers with its own page in the file's place is asked five times, and no more": async (
    state,
    env,
  ) => {
    const w = world(state, env);
    const address = "https://drive.google.com/file/d/1AbCdEfGhIjKlMnOpQrStUvWxYz012345/view";
    const read = await named(w, { files: [{ name: PART, address, inside: null }] });
    const { at } = sourcesOf(w);
    at.set("drive.google.com", { body: csv(ADA) });
    const { import: one } = await begins(w, read);
    const shell = "<!doctype html><html><head><title>Google Drive</title></head><body>Sign in</body></html>";
    at.set("drive.google.com", { body: shell, type: "text/html; charset=utf-8" });
    await w.pass(DAY);
    assert.deepEqual((await importOf(w, one)).last.cut, { why: "source", code: "drive_shell" });
    assert.equal((await looked(w, one)).length, 5);
  },
  // canon:hbms06 — An idle consumer contributes nothing and cannot hold the alarm open
  "a count still under way as its plan is forgotten ends with it": async (state, env) => {
    const w = world(state, env);
    const read = await named(w);
    sourcesOf(w).at.set(AT, { body: csv(ADA), etag: '"a"' });
    const { plan } = await w.done("ann", planImport, {
      register: read.register as string,
      parts: null,
      filter: EVERY,
      from: { at: "source" },
      for: "team",
      stated: [yearIs(2024)],
      by: "count",
    });
    state.storage.sql.exec(`UPDATE "${tableNamed(state, "work")}" SET due = '2099-01-01T00:00:00.000Z'`);
    await w.pass(8 * DAY);
    assert.equal(await w.refused("ann", readPlan, { plan }), "plan_unknown");
    for (const table of ["work", "count", "plan"]) {
      assert.deepEqual(state.storage.sql.exec(`SELECT * FROM "${tableNamed(state, table)}"`).toArray(), []);
    }
  },
  // canon:kq53rp — Files of different periods of a register stand side by side, and neither replaces the other
  "a part whose period nobody says is passed over by a watch, and told of": async (state, env) => {
    const w = world(state, env);
    const read = listed(w, ["Filing ID"]);
    const { at } = sourcesOf(w);
    at.set(AT, { body: csv(ADA), etag: '"a"' });
    const one = await broughtIn(w, read, { project: TIPS as string });
    const [register] = profilesOf(w).registers;
    assert.ok(register);
    const extra = "https://records.example.gov/extra.csv";
    const file = { name: "extra", address: extra, inside: null, bytes: null, rows: null };
    profilesOf(w).registers = [{ ...register, files: [file, ...register.files] }];
    at.set(extra, { body: csv(CID), etag: '"c"' });
    at.set(AT, { body: csv(ADA, BEN), etag: '"b"' });
    await w.pass(8 * DAY);
    const { last } = await importOf(w, one);
    assert.deepEqual([last.because, last.doing, last.rows.added, last.unsaid], ["watched", "done", 1, ["extra"]]);
    assert.equal(
      (await looked(w, one)).some(([asked, found]) => asked === extra && found === "partial"),
      true,
    );
  },
  "what a member confirms while a reading is under way holds for it": async (state, env) => {
    const w = world(state, env);
    const read = await named(w);
    sourcesOf(w).at.set(AT, { body: csv(ADA), etag: '"a"' });
    await begins(w, read);
    await stopsAfter(w, 3);
    const { import: one, stood } = await begins(w, read, { year: 2025 });
    assert.deepEqual([stood, one.last.ended, one.covers], [true, null, [{ part: PART, covers: yearOf(2025) }]]);
    await w.pass(HOUR);
    const { last } = await importOf(w, one);
    assert.deepEqual([last.doing, last.files.map(({ data }) => data.covers)], ["done", [yearOf(2025)]]);
  },
  // canon:fnvpg0 — Two states of the same register data are both kept, in the order of their own dates
  "a file is read whole again once a member's word on another moved its rows": async (state, env) => {
    const w = world(state, env);
    const read = await named(w);
    sourcesOf(w).at.set(AT, { body: csv(ADA), etag: '"a"' });
    const one = await broughtIn(w, read);
    const document = await brought(w, csv("Ada Lane,999.00,F-1"));
    const other = await broughtIn(w, read, { document, filter: { entryKinds: null, amount: { from: "1", to: null } } });
    const file = other.last.files[0]?.file as string;
    const date = {
      on: { value: "2027-06-01", precision: "day", zone: "UTC" },
      reason: "It says so at its foot.",
    } as const;
    await w.pass(HOUR);
    await w.done("ann", settleFile, { file, said: { covers: yearOf(2024), date, standing: null }, reason: null });
    await w.pass(HOUR);
    assert.equal((await rowsOf(w))[0]?.latest.cells[1]?.written, "999.00");
    await asks(w, one);
    await w.pass(HOUR);
    assert.equal((await importOf(w, one)).last.bytesRead, csv(ADA).length);
  },
  // canon:3gq50j — Public registers brought in whole or in part, mechanically, unassisted first
  "one turn asks for one number's answer, and two answers of the same bytes speak for both numbers": async (
    state,
    env,
  ) => {
    const w = world(state, env);
    listed(w, ["Filing ID"]);
    const [register] = profilesOf(w).registers;
    assert.ok(register);
    const answer = "https://records.example.gov/filing?id=";
    profilesOf(w).registers = [{ ...register, rowsFor: [{ is: "other", space: null, address: `${answer}{value}` }] }];
    const read = value(registerRead(listOf(w), "ellery"));
    const { at, asked } = sourcesOf(w);
    at.set(`${answer}F-1`, { body: csv(ADA), etag: '"1"' });
    at.set(`${answer}F-2`, { body: csv(BEN), etag: '"2"' });
    const identifiers = ["F-1", "F-2"].map((one) => ({ is: "other" as const, space: null, value: one }));
    const one = await broughtIn(w, read, { project: TIPS as string, filter: { identifiers } });
    assert.equal(one.last.rows.added, 2);
    await w.pass(HOUR);
    const before = asked.length;
    const came = await interestSource(importingOf(w)).read(
      await w.as(SCHEDULER),
      one.import as Id<string>,
      instant(w.clock.now()) as Instant,
    );
    const turn = asked.length - before;
    await w.settle();
    assert.deepEqual([came.came, turn, asked.length - before], ["going_on", 1, 2]);
    // Neither number stands in what comes for both, so of an older file's rows with them neither is found later.
    const others = ["F-8", "F-9"].map((one) => ({ is: "other" as const, space: null, value: one }));
    for (const number of ["F-8", "F-9"]) at.set(`${answer}${number}`, { body: csv(CID), etag: '"none"' });
    await broughtIn(w, read, { filter: { identifiers: others } });
    const document = await brought(w, csv("Ann Hill,5.00,F-8", "Al Reed,6.00,F-9"));
    const date = { on: { value: "2020-01-01", precision: "day", zone: "UTC" }, reason: "It says so." } as const;
    await broughtIn(w, read, { document, settled: { ...yearIs(2024), date } });
    await w.pass(HOUR);
    const found = (await rowsOf(w)).map(({ latest, standing }) => [latest.cells[2]?.written, standing.standing]).sort();
    assert.deepEqual(found, [
      ["F-1", "stands"],
      ["F-2", "stands"],
      ["F-8", "not_found"],
      ["F-9", "not_found"],
    ]);
  },
  // canon:wwwc20 — A "no" always says which kind it is
  "an answer for one number that has no rows is read whole, and the rows held of that number are not found": async (
    state,
    env,
  ) => {
    const w = world(state, env);
    listed(w, ["Filing ID"]);
    const [register] = profilesOf(w).registers;
    assert.ok(register);
    const answer = "https://records.example.gov/filing?id=";
    profilesOf(w).registers = [{ ...register, rowsFor: [{ is: "other", space: null, address: `${answer}{value}` }] }];
    const read = value(registerRead(listOf(w), "ellery"));
    const { at } = sourcesOf(w);
    at.set(`${answer}F-1`, { body: csv(ADA) });
    const filter = { identifiers: [{ is: "other" as const, space: null, value: "F-1" }] };
    const one = await broughtIn(w, read, { filter });
    await w.pass(HOUR);
    at.set(`${answer}F-1`, { body: csv() });
    await asks(w, one);
    await w.pass(HOUR);
    const { last } = await importOf(w, one);
    assert.deepEqual([last.cut, last.rows.notFound], [null, 1]);
    assert.deepEqual(
      (await rowsOf(w)).map(({ standing }) => standing.standing),
      ["not_found"],
    );
    // A list in JSON with none in it says so too, and names no heading.
    const lists = [{ ...register, form: { as: "json_rows" as const }, rowsFor: read.rowsFor }];
    profilesOf(w).registers = lists;
    const json = value(registerRead(listOf(w), "ellery"));
    const [name, amount, number] = ADA.split(",");
    at.set(`${answer}F-1`, { body: JSON.stringify([{ Contributor: name, Amount: amount, "Filing ID": number }]) });
    const other = await broughtIn(w, json, { filter });
    await w.pass(HOUR);
    assert.equal((await rowsOf(w))[0]?.standing.standing, "stands");
    at.set(`${answer}F-1`, { body: "[]" });
    await asks(w, other);
    await w.pass(HOUR);
    const { cut, rows } = (await importOf(w, other)).last;
    assert.deepEqual([cut, rows.notFound], [null, 1]);
  },
  // canon:wwwc20 — A "no" always says which kind it is
  "a whole file with the register's headings and no row is said to hold none, not to have other headings": async (
    state,
    env,
  ) => {
    const w = world(state, env);
    const read = await named(w);
    const { at } = sourcesOf(w);
    at.set(AT, { body: csv(ADA), etag: '"a"' });
    const one = await broughtIn(w, read);
    at.set(AT, { body: csv(), etag: '"b"' });
    await asks(w, one);
    await w.settle();
    assert.deepEqual((await importOf(w, one)).last.cut, { why: "source", code: "no_rows" });
  },
});
