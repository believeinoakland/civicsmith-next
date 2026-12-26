// Rows brought in from a register: what a reading comes to, what its file is taken to cover, and the acts on an import.
import assert from "node:assert/strict";
import { expungeDocument } from "@civicsmith/intake-withholding";
import type { Id } from "@civicsmith/kernel-grammar";
import { looksUnder } from "@civicsmith/slice-looks";
import { correctRegister, type RegisterStated, registerOf } from "@civicsmith/slice-register-list";
import { type RegisterRead, type RowFilter, removeRow, searchRegisters, settleFile } from "@civicsmith/slice-registers";
import { casesObject } from "@civicsmith/workers-test/cases";
import { DAY, HOUR, MINE, TIPS, value, type World } from "@civicsmith/world";
import {
  expungeRegisterWords,
  type ImportPlan,
  importReadings,
  importRegister,
  imports,
  type PartSettled,
  planImport,
  REGISTER_IMPORTS_PACKAGE,
  type RegisterImport,
  readImportAgain,
  readingRows,
  registerWordsExpungedUnderHold,
  setStandingEnd,
  setWatched,
  stopReading,
  takeOverStanding,
} from "../../contract.ts";
import {
  brought,
  EVERY,
  importingOf,
  listOf,
  looks,
  named,
  PART,
  reads,
  scannerOf,
  sourcesOf,
  world,
} from "./world.ts";

const AT = "https://records.example.gov/contributions.csv";
const HEAD = "Contributor,Amount,Filing ID\n";
const csv = (...rows: readonly string[]): string => `${HEAD}${rows.map((row) => `${row}\n`).join("")}`;
const ADA = "Ada Lane,100.00,F-1";
const BEN = "Ben Stone,50.00,F-2";
const CID = "Cid Moor,75.00,F-3";
/** A register too big for one turn. */
const many = (rows: number): string =>
  `${HEAD}${Array.from({ length: rows }, (_, n) => `${"Contributor number".padEnd(22)},${n}.00,G-${String(n).padStart(9, "0")}\n`).join("")}`;
const yearOf = (year: number) =>
  ({ covers: "period", period: { unit: "year", start: `${year}-01-01`, end: `${year}-12-31` } }) as const;
const yearIs = (year: number): PartSettled => ({ part: PART, covers: yearOf(year), date: null, standing: null });

type Asked = {
  readonly filter?: Partial<RowFilter>;
  readonly year?: number;
  readonly project?: string;
  readonly document?: string;
  readonly who?: string;
  readonly reason?: string;
  readonly settled?: PartSettled;
};
const plans = (w: World, read: RegisterRead, asked: Asked): Promise<ImportPlan> =>
  w.done(asked.who ?? "ann", planImport, {
    register: read.register as string,
    parts: null,
    filter: { ...EVERY, ...asked.filter },
    from: asked.document === undefined ? { at: "source" } : { at: "document", document: asked.document },
    for: asked.project === undefined ? "team" : { project: asked.project },
    stated: [asked.settled ?? yearIs(asked.year ?? 2024)],
    by: "estimate",
  });
const begins = async (w: World, read: RegisterRead, asked: Asked = {}) => {
  const { plan } = await plans(w, read, asked);
  const confirmed = [{ part: PART, covers: yearOf(asked.year ?? 2024) }];
  return w.done(asked.who ?? "ann", importRegister, { plan, confirmed, reason: asked.reason ?? null });
};
const importOf = async (w: World, one: RegisterImport, who = "ann"): Promise<RegisterImport> => {
  const { items } = await w.done(who, imports, {
    register: null,
    project: null,
    watched: false,
    after: null,
    limit: 50,
  });
  const found = items.find((held) => held.import === one.import);
  assert.ok(found, "the import isn't listed");
  return found;
};
/** An import begun and read to its end. */
const broughtIn = async (w: World, read: RegisterRead, asked: Asked = {}): Promise<RegisterImport> => {
  const { import: begun } = await begins(w, read, asked);
  await w.settle();
  return importOf(w, begun, asked.who);
};
const again = async (w: World, one: RegisterImport, stated: readonly PartSettled[] = [], document?: string) => {
  const from = document === undefined ? ({ at: "source" } as const) : ({ at: "document", document } as const);
  await w.done("ann", readImportAgain, { import: one.import, from, stated, reason: null });
  // Where a file takes another's place, rows are moved before the next can be compared.
  await w.pass(HOUR);
  return importOf(w, one);
};
const cameTo = ({ last: { doing, rows } }: RegisterImport) => [doing, rows.added, rows.changed, rows.gone, rows.held];
const names = async (w: World, who = "ann"): Promise<readonly string[]> => {
  const found = await w.done(who, searchRegisters, {
    registers: null,
    filter: EVERY,
    standing: false,
    order: "as_filed",
    after: null,
    limit: 50,
  });
  return found.items.map(({ latest }) => latest.cells[0]?.written ?? "").sort();
};
const looked = async (w: World, one: RegisterImport, who = "ann") =>
  value(
    looksUnder(looks(w), await w.as(who), { kind: "register", act: one.import as unknown as Id<string> }, null, 50),
  ).items.map(({ state }) => state);

/** Runs what is due, but that the program is stopped right after the package's nth write, and answers how many it made. */
async function stopsAfter(w: World, nth: number): Promise<number> {
  const ours = importingOf(w) as unknown as { transact: (...given: readonly unknown[]) => unknown };
  const plain = ours.transact.bind(ours);
  let writes = 0;
  ours.transact = (...given) => {
    const made = plain(...given);
    writes += 1;
    if (writes === nth) throw new Error("stopped");
    return made;
  };
  await w.settle().catch(() => undefined);
  ours.transact = plain;
  return writes;
}

export const Cases = casesObject({
  // canon:3gq50j — Public registers brought in whole or in part, mechanically, unassisted first
  "an import brings its rows in, and read again says what the register did since": async (state, env) => {
    const w = world(state, env);
    const read = await named(w);
    const { at, asked } = sourcesOf(w);
    at.set(AT, { body: csv(ADA, BEN), etag: '"a"' });
    const { plan } = await plans(w, read, {});
    assert.equal(await w.refused("ann", importRegister, { plan, confirmed: [], reason: null }), "period_unconfirmed");
    const other = [{ part: PART, covers: yearOf(2026) }];
    assert.equal(await w.refused("ann", importRegister, { plan, confirmed: other, reason: null }), "plan_stale");
    const first = await broughtIn(w, read);
    assert.deepEqual(cameTo(first), ["done", 2, 0, 0, 0]);
    assert.deepEqual(
      [first.last.documents.length, first.last.files.length, first.last.bytesRead],
      [1, 1, csv(ADA, BEN).length],
    );
    assert.equal(first.last.files[0]?.confirmed?.by, "ann");
    // The source says it is unchanged: nothing is asked for twice, and the look before says so.
    await w.pass(HOUR);
    const still = await again(w, first);
    assert.deepEqual([...cameTo(still), still.last.bytesRead], ["done", 0, 0, 0, 0, 0]);
    assert.deepEqual(await looked(w, first), ["present"]);
    await w.pass(HOUR);
    assert.equal((await again(w, first)).last.bytesRead, 0);
    await w.pass(HOUR);
    at.set(AT, { body: csv("Ada Lane,120.00,F-1", CID), etag: '"b"' });
    const then = await again(w, first);
    assert.deepEqual(cameTo(then), ["done", 1, 1, 1, 0]);
    assert.deepEqual(await looked(w, first), ["present", "present"]);
    const rows = async (which: "added" | "changed" | "gone") =>
      (
        await w.done("bo", readingRows, {
          import: first.import,
          reading: then.last.reading,
          which,
          after: null,
          limit: 10,
        })
      ).items;
    assert.equal((await rows("changed"))[0]?.before === null, false);
    assert.equal((await rows("gone")).length, 1);
    const { items } = await w.done("ann", importReadings, { import: first.import, after: null, limit: 1 });
    assert.deepEqual(items, [then.last]);
    assert.equal(asked.length > 0, true);
  },
  // canon:kq53rp — Files of different periods of a register stand side by side, and neither replaces the other
  "a file that says another period ends the reading a member asked for, and their correction then holds": async (
    state,
    env,
  ) => {
    const w = world(state, env);
    const read = await named(w);
    sourcesOf(w).at.set(AT, { body: csv(ADA), etag: '"a"' });
    const first = await broughtIn(w, read);
    const document = await brought(w, csv(BEN, CID), null, "2025.csv");
    const other = await again(w, first, [], document);
    assert.equal(other.last.cut?.why === "period_unconfirmed" && other.last.cut.said.covers?.words, "2025");
    assert.deepEqual([cameTo(other), await names(w)], [["cut", 0, 0, 0, 0], ["Ada Lane"]]);
    // The member says what it covers all the same, and the same words don't undo that the next time.
    const said = await again(w, first, [yearIs(2024)], document);
    assert.deepEqual(cameTo(said).slice(0, 3), ["done", 2, 0]);
    const third = await again(w, first, [], document);
    assert.deepEqual([third.last.cut, ...cameTo(third).slice(0, 3)], [null, "done", 0, 0]);
    // What a member settles later of a file it read holds from then on.
    const file = said.last.files[0]?.file as string;
    await w.pass(HOUR);
    await w.done("bo", settleFile, {
      file,
      said: { covers: yearOf(2025), date: null, standing: null },
      reason: null,
    });
    await w.settle();
    assert.deepEqual((await importOf(w, first)).covers, [{ part: PART, covers: yearOf(2025) }]);
  },
  // canon:9pvqmf — A document less final than one already held is brought in with a reason, and never refused
  "a file less final than one held keeps the reason it came in with, and says where none was given": async (
    state,
    env,
  ) => {
    const w = world(state, env);
    const read = await named(w);
    await reads(w, read, csv(ADA), { standing: "final", on: "2025-02-01" });
    const lesser = {
      ...yearIs(2024),
      standing: { standing: "preliminary", words: "preliminary count", passage: { in: "line", line: 1 } },
    } as const;
    const document = await brought(w, csv(ADA, BEN));
    const asked = { document, settled: lesser };
    const { plan } = await plans(w, read, asked);
    const confirmed = [{ part: PART, covers: yearOf(2024) }];
    const paid = "https://records.example.gov/paid?q=ada";
    assert.equal(await w.refused("ann", importRegister, { plan, confirmed, reason: paid }), "reason_malformed");
    const why = "to show how the count changed";
    const told = (await broughtIn(w, read, { ...asked, reason: why })).last.files[0]?.why;
    assert.equal(typeof told === "object" && told.reason, why);
    const second = await brought(w, csv(ADA, CID));
    const without = await broughtIn(w, read, { ...asked, document: second, filter: { entryKinds: null } });
    assert.equal(without.last.files[0]?.why, "none_given");
    // Beside nothing better a reason is no reason of the file's.
    const third = await brought(w, csv(ADA, "Dot Hale,5.00,F-9"));
    const alone = await broughtIn(w, read, { year: 2026, document: third, reason: why });
    assert.equal(alone.last.files[0]?.why, "none_needed");
  },
  // canon:c7fqcp — Standing intent takes two forms, both recorded state written by a member
  "what a project brings in is watched until a member or its last day ends that, and a name never is": async (
    state,
    env,
  ) => {
    const w = world(state, env);
    const read = await named(w);
    sourcesOf(w).at.set(AT, { body: csv(ADA), etag: '"a"' });
    const tips = { project: TIPS as string };
    const held = await broughtIn(w, read, tips);
    assert.deepEqual(held.watched, { watched: true, turn: { next: null, runs: true } });
    const watches = (watched: boolean, who = "ann", one = held) =>
      w.done(who, setWatched, { import: one.import, watched });
    assert.deepEqual((await watches(false, "bo")).watched, { watched: false, why: "member_chose" });
    const { import: stands, stood } = await begins(w, read, tips);
    assert.deepEqual([stood, stands.import, stands.watched.watched], [true, held.import, false]);
    await w.settle();
    assert.equal(await w.refused("cy", setWatched, { import: held.import, watched: true }), "import_unknown");
    assert.deepEqual(
      [(await watches(true, "bo")).watched.watched, (await importOf(w, held)).behind.member],
      [true, "bo"],
    );
    const ends = (until: string | null) => w.ask("ann", setStandingEnd, { standing: held.import, until });
    assert.equal((await ends("2020-01-01")).ok, false);
    const day = new Date(w.clock.now() + DAY).toISOString().slice(0, 10);
    assert.equal((await ends(day)).ok, true);
    await w.pass(DAY);
    assert.equal((await importOf(w, held)).watched.watched, true);
    await w.pass(2 * DAY);
    assert.deepEqual((await importOf(w, held)).watched, { watched: false, why: "ended" });
    assert.equal(await w.refused("ann", setStandingEnd, { standing: held.import, until: null }), "act_standing");
    assert.equal((await watches(true)).until, null);
    const named_ = await broughtIn(w, read, { ...tips, filter: { names: ["Ada Lane"] } });
    assert.deepEqual(named_.watched, { watched: false, why: "asks_by_name" });
    const refused = await w.ask("ann", setWatched, { import: named_.import, watched: true });
    assert.deepEqual(refused.ok ? null : [refused.code, refused.facts], [
      "unwatchable",
      [{ name: "reason", code: "asks_by_name" }],
    ]);
  },
  "a file served only whole and too large ends its reading, and is watched no more": async (state, env) => {
    const w = world(state, env);
    const read = await named(w);
    const { at } = sourcesOf(w);
    at.set(AT, { body: csv(ADA), etag: '"a"' });
    const held = await broughtIn(w, read, { project: TIPS as string });
    assert.equal(held.watched.watched, true);
    at.set(AT, { body: csv(ADA, BEN), size: 40 * 1024 ** 2 });
    const large = await again(w, held);
    assert.deepEqual(
      [large.last.cut, large.watched],
      [{ why: "source_whole" }, { watched: false, why: "source_whole" }],
    );
    // Once the upkeep has seen it, only a member's act has it watched again, however the file is served then.
    await w.pass(2 * DAY);
    at.set(AT, { body: csv(ADA, BEN), etag: '"b"' });
    const small = await again(w, held);
    assert.deepEqual([small.last.doing, small.watched], ["done", { watched: false, why: "source_whole" }]);
    const { watched } = await w.done("bo", setWatched, { import: held.import, watched: true });
    assert.equal(watched.watched, true);
  },
  // canon:zk9t2b — When the member behind a watch or a sweep leaves the team, it pauses until another member takes it over
  "a reading whose member left pauses until another member takes it over, and presents as them": async (state, env) => {
    const w = world(state, env);
    const read = await named(w);
    sourcesOf(w).at.set(AT, { body: csv(ADA), etag: '"a"' });
    const { import: held } = await begins(w, read, { project: TIPS as string, who: "bo" });
    const take = (who: string) => w.refused(who, takeOverStanding, { standing: held.import });
    assert.equal(await take("ann"), "act_standing");
    (w.here.members.get("bo") as { active: boolean }).active = false;
    await w.pass(3 * HOUR);
    const paused = await importOf(w, held);
    assert.deepEqual([paused.last.ended, paused.last.as, paused.behind.active], [null, "bo", false]);
    assert.equal(await take("cy"), "standing_unknown");
    assert.equal(await take("ann"), "accepted");
    await w.settle();
    const done = await importOf(w, held);
    assert.deepEqual([done.last.doing, done.last.as, done.behind.member], ["done", "ann", "ann"]);
  },
  // canon:yw3b6b — A hidden project answers as an id that names nothing
  "an import for a hidden project is told to nobody else, though its rows are everyone's": async (state, env) => {
    const w = world(state, env);
    const read = await named(w);
    sourcesOf(w).at.set(AT, { body: csv(ADA, BEN), etag: '"a"' });
    const open = await broughtIn(w, read);
    const hidden = await broughtIn(w, read, { project: MINE as string, filter: { names: ["Ben Stone"] } });
    const page = { register: null, project: null, watched: false, after: null, limit: 1 };
    const seen = await w.done("bo", imports, page);
    assert.deepEqual([seen.items.map((one) => one.import), seen.next], [[open.import], null]);
    const mine = await w.done("ann", imports, page);
    assert.equal(mine.items[0]?.import, hidden.import);
    assert.equal((await w.done("ann", imports, { ...page, after: mine.next })).items[0]?.import, open.import);
    assert.equal(await w.refused("bo", imports, { ...page, after: mine.next }), "position_malformed");
    assert.equal(await w.refused("bo", imports, { ...page, project: MINE as string }), "project_unknown");
    const one = { import: hidden.import as string };
    assert.deepEqual(
      [
        await w.refused("bo", stopReading, one),
        await w.refused("bo", importReadings, { ...one, after: null, limit: 1 }),
        await w.refused("bo", setWatched, { ...one, watched: false }),
        await w.refused("bo", takeOverStanding, { standing: hidden.import }),
      ],
      ["import_unknown", "import_unknown", "import_unknown", "standing_unknown"],
    );
    assert.deepEqual([await looked(w, hidden, "bo"), await looked(w, hidden)], [[], ["present"]]);
    assert.deepEqual(await names(w, "bo"), ["Ada Lane", "Ben Stone"]);
  },
  // canon:sygewt — Every look is recorded, including one that found nothing
  "a reading stopped midway keeps nothing half read, and one a removal overtakes begins its file anew": async (
    state,
    env,
  ) => {
    const w = world(state, env);
    const read = await named(w);
    const { at } = sourcesOf(w);
    at.set(AT, { body: csv(ADA), etag: '"a"' });
    const held = await broughtIn(w, read);
    const kept = held.last.documents[0] as string;
    await w.pass(HOUR);
    const wanted = { names: ["Ben Stone"] };
    at.set(AT, { body: `${many(250_000)}${BEN}\n`, etag: '"big"' });
    const { import: big } = await begins(w, read, { filter: wanted });
    await w.settle(1);
    assert.equal((await importOf(w, big)).last.doing, "reading");
    assert.equal(
      await w.refused("ann", readImportAgain, { import: big.import, from: { at: "source" }, stated: [], reason: null }),
      "reading_under_way",
    );
    const { stood, import: same } = await begins(w, read, { filter: wanted });
    assert.deepEqual([stood, same.last.ended], [true, null]);
    const stopped = await w.done("bo", stopReading, { import: big.import });
    assert.deepEqual(stopped.last.cut, { why: "stopped", by: "bo" });
    await w.settle();
    assert.deepEqual([await looked(w, big), await names(w)], [["partial"], ["Ada Lane"]]);
    await w.done("ann", readImportAgain, { import: big.import, from: { at: "source" }, stated: [], reason: null });
    await w.settle(1);
    const ground = { ground: "unlawful_to_hold" } as const;
    await w.done("ann", expungeDocument, { document: kept, ground, reason: "It may not be held." });
    assert.equal((await importOf(w, big)).last.bytesRead, 0);
    await w.pass(HOUR);
    const done = await importOf(w, big);
    assert.deepEqual([...cameTo(done), done.last.rowsRead], ["done", 1, 0, 0, 0, 250_001]);
    assert.deepEqual(await looked(w, big), ["partial", "partial", "present"]);
  },
  "a row removed after the rest was compared is passed over, and nothing is counted twice": async (state, env) => {
    const w = world(state, env);
    const read = await named(w);
    const { at } = sourcesOf(w);
    at.set(AT, { body: csv(ADA, BEN), etag: '"a"' });
    const held = await broughtIn(w, read);
    await w.pass(HOUR);
    at.set(AT, { body: csv("Ada Lane,120.00,F-1", CID), etag: '"b"' });
    await w.done("ann", readImportAgain, { import: held.import, from: { at: "source" }, stated: [], reason: null });
    // Stopped once all is compared and marked, before anything is kept.
    await stopsAfter(w, 6);
    const midway = await importOf(w, held);
    assert.deepEqual([midway.last.doing, midway.last.rows.gone, midway.last.documents], ["reading", 1, []]);
    const { items } = await w.done("ann", searchRegisters, {
      registers: null,
      filter: { ...EVERY, names: ["Ada Lane"] },
      standing: false,
      order: "as_filed",
      after: null,
      limit: 5,
    });
    const ground = { ground: "unlawful_to_hold" } as const;
    await w.done("ann", removeRow, { row: items[0]?.row as string, ground, reason: "It may not be held." });
    await w.pass(DAY);
    const { last } = await importOf(w, held);
    assert.deepEqual(
      [last.doing, last.rows],
      ["done", { added: 1, changed: 0, behind: 0, gone: 1, notFound: 0, held: 0, undetermined: 0, passedOver: 1 }],
    );
  },
  // canon:81qzj2 — Nothing captured is read, searched, cited or published until it has a file safety verdict
  "a reading waits for the verdict on what it kept, and is cut where that is held from use": async (state, env) => {
    const w = world(state, env);
    const read = await named(w);
    sourcesOf(w).at.set(AT, { body: csv(ADA), etag: '"a"' });
    scannerOf(w).isAway = true;
    const { import: begun } = await begins(w, read);
    await w.settle();
    const waits = await importOf(w, begun);
    assert.deepEqual([waits.last.doing, waits.last.cut], ["awaiting_verdict", null]);
    Object.assign(scannerOf(w), { found: { has: () => true } });
    scannerOf(w).isAway = false;
    await w.pass(DAY);
    assert.deepEqual((await importOf(w, begun)).last.cut, { why: "held_from_use" });
  },
  // canon:2tmbhk — Expunging reaches history and its manifest, leaving a tombstone
  "a document expunged ends the reading of it, and its words go from those that were": async (state, env) => {
    const w = world(state, env);
    const read = await named(w);
    const document = await brought(w, csv(ADA), null, "2024.csv");
    const held = await broughtIn(w, read, { document });
    assert.equal((await again(w, held, [], document)).last.doing, "done");
    const passage = { in: "line", line: 1 } as const;
    const standing = { standing: "final", words: "certified by the clerk", passage } as const;
    await w.done("ann", readImportAgain, {
      import: held.import,
      from: { at: "document", document },
      stated: [{ ...yearIs(2024), standing }],
      reason: null,
    });
    const ground = { ground: "unlawful_to_hold" } as const;
    await w.done("ann", expungeDocument, { document, ground, reason: "It may not be held." });
    const ended = await importOf(w, held);
    assert.deepEqual([ended.last.cut?.why, ended.last.doing], ["source", "cut"]);
    assert.equal(ended.last.files.length, 0);
    await w.settle();
    assert.deepEqual(w.keeps(REGISTER_IMPORTS_PACKAGE, "2024.csv"), []);
  },
  // canon:5qbxm3 — A litigation hold stops an expunging for confidentiality; one for the other three grounds proceeds, with the hold recorded on it
  "older words said of a register go from what a reading keeps too, and a hold is told of": async (state, env) => {
    const w = world(state, env);
    const read = await named(w);
    const { register } = read;
    sourcesOf(w).at.set(AT, { body: csv(ADA), etag: '"a"' });
    const says = { of: { register: register as string }, reason: "It named a private person." };
    const confidential = { ...says, ground: { ground: "confidential" } } as const;
    assert.equal(await w.refused("ann", expungeRegisterWords, confidential), "nothing_to_expunge");
    const { import: begun } = await begins(w, read);
    const held = registerOf(listOf(w), await w.as("ann"), register);
    assert.ok(held?.stated);
    const { kind, source, address, access } = held;
    const stated = { ...held.stated, kind, source, address, access, name: "Contributions" } as RegisterStated;
    await w.done("ann", correctRegister, { register, stated });
    assert.notDeepEqual(w.keeps(REGISTER_IMPORTS_PACKAGE, "Port Ellery campaign"), []);
    w.here.hold = true;
    assert.equal(await w.refused("ann", expungeRegisterWords, confidential), "hold_in_place");
    const ordered = { ...says, ground: { ground: "court_order", order: "Order 12" } } as const;
    assert.equal(
      await w.refused("ann", expungeRegisterWords, { ...ordered, reason: "records.example.gov/x" }),
      "reason_malformed",
    );
    const { underHold } = await w.done("ann", expungeRegisterWords, ordered);
    assert.equal(underHold, true);
    assert.deepEqual(w.keeps(REGISTER_IMPORTS_PACKAGE, "Port Ellery campaign"), []);
    const { expunged, next } = registerWordsExpungedUnderHold(importingOf(w), null, 10);
    assert.deepEqual(
      expunged.map(({ ground, by, hold }) => [ground, by, hold]),
      [["court_order", "ann", "in_place"]],
    );
    assert.deepEqual(registerWordsExpungedUnderHold(importingOf(w), next, 10), { expunged: [], next });
    w.here.hold = false;
    await w.settle();
    assert.notEqual((await importOf(w, begun)).last.ended, null);
  },
  // canon:p5p0rd — Every part of the system that runs unattended assumes it can be stopped at any instant
  "a reading stopped after any of its writes ends with the same rows, counts and files": async (state, env) => {
    const w = world(state, env);
    const read = await named(w);
    sourcesOf(w).at.set(AT, { body: csv(ADA, BEN, CID), etag: '"a"' });
    const ends = async (year: number, stopAt: number) => {
      const document = await brought(w, `${csv(ADA, BEN, CID)}Year ${year},${year}.00,F-${year}\n`);
      const { import: begun } = await begins(w, read, { year, document });
      const writes = await stopsAfter(w, stopAt);
      await w.pass(DAY);
      const { last } = await importOf(w, begun);
      return { writes, came: [last.doing, last.rows, last.rowsRead, last.files.length, last.documents.length] };
    };
    const whole = await ends(2001, 0);
    assert.equal(whole.came[0], "done");
    assert.ok(whole.writes > 5);
    for (let stopAt = 1; stopAt <= whole.writes; stopAt += 1) {
      assert.deepEqual((await ends(2001 + stopAt, stopAt)).came, whole.came);
    }
  },
});
