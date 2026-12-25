// Files as sources serve them: in stretches, within archives, broken off, changed midway, or only whole; and a reading
// stopped anywhere, which ends with the same rows.
import assert from "node:assert/strict";
import { deflateRawSync } from "node:zlib";
import { looksUnder } from "@civicsmith/slice-looks";
import { casesObject } from "@civicsmith/workers-test/cases";
import { type ImportReading, importRegister, readPlan, stopCounting, stopReading } from "../../contract.ts";
import {
  brought,
  cellsOf,
  FILE_AT,
  filed,
  type Giving,
  HOUR,
  importOf,
  listing,
  MINUTE,
  notPlanned,
  plan,
  refusedCode,
  search,
  serve_,
  THREE,
  TIPS,
  value,
  type World,
  world,
} from "./support.ts";

/** So many rows, each its own. */
const many = (count: number, from = 1): readonly Giving[] =>
  Array.from({ length: count }, (_, i) => ({
    id: from + i,
    last: ["Roe", "Poe", "Loe", "Doe"][i % 4] ?? "",
    first: `N${i}`,
    amount: `${(i * 7) % 5000}.50`,
    date: `0${(i % 9) + 1}/1${i % 9}/2024`,
    memo: `row ${"of the long record ".repeat(3)}${i}`,
  }));

/** An archive of one file, whose sizes stand in its directory. */
function zipped(name: string, text: string): Uint8Array {
  const packed = deflateRawSync(text);
  const u16 = (n: number) => [n & 255, n >> 8];
  const u32 = (n: number) => [...u16(n & 65535), ...u16(n >>> 16)];
  const named = [...new TextEncoder().encode(name)];
  const size = new TextEncoder().encode(text).length;
  const facts = [
    ...u16(20),
    ...u16(0),
    ...u16(8),
    ...u32(0),
    ...u32(0),
    ...u32(packed.length),
    ...u32(size),
    ...u16(named.length),
    ...u16(0),
  ];
  const local = [...u32(0x04034b50), ...facts, ...named];
  const entry = [
    ...u32(0x02014b50),
    ...u16(20),
    ...facts,
    ...u16(0),
    ...u16(0),
    ...u16(0),
    ...u32(0),
    ...u32(0),
    ...named,
  ];
  const end = [
    ...u32(0x06054b50),
    ...u16(0),
    ...u16(0),
    ...u16(1),
    ...u16(1),
    ...u32(entry.length),
    ...u32(local.length + packed.length),
    ...u16(0),
  ];
  return new Uint8Array([...local, ...packed, ...entry, ...end]);
}

const rowsOf = async (w: World): Promise<readonly string[]> => {
  const found: string[] = [];
  for (let after: string | null = null; ; ) {
    const page: Awaited<ReturnType<typeof search>> = await search(w, {}, { after, limit: 200 });
    found.push(...cellsOf(page, "id").map(String));
    if (page.next === null) return found;
    after = page.next;
  }
};
const cutOf = (last: ImportReading) => last.cut?.why ?? null;

export const Cases = casesObject({
  // canon:p5p0rd — Every part of the system that runs unattended assumes it can be stopped at any instant
  "a file within an archive is read in stretches, and one that breaks off is gone on with where it was": async (
    state,
    env,
  ) => {
    const w = await world(state, env);
    const inside = "DATA/itcont.txt";
    w.here.listed.push(
      listing({ files: [{ name: "contributions", address: FILE_AT, inside, bytes: null, rows: null }] }),
    );
    const rows = many(3_000);
    const bytes = zipped(inside, filed(...rows));
    let left = 40_000;
    // The body breaks off a little further each time it is asked for.
    w.pages.set(FILE_AT, {
      type: "application/zip",
      body: bytes,
      etag: '"z"',
      get breaks() {
        left += 9_000;
        return left > 90_000 ? undefined : left;
      },
    } as never);
    const made = await brought(w);
    await w.pass(2 * HOUR);
    const { last } = await importOf(w, made.import);
    assert.deepEqual([last.doing, cutOf(last), last.rows.added], ["done", null, 3_000]);
    assert.deepEqual((await rowsOf(w)).length, 3_000);
    const [file] = last.files;
    assert.deepEqual([file?.of, file?.inside, file?.bytes], ["file_in_archive", inside, filed(...rows).length]);
    assert.equal(file?.sha256, w.sha256(filed(...rows)));
    assert.ok(w.requests.some(({ headers }) => headers.some(({ name }) => name === "range")));
  },

  // canon:c4p7nt — Overlapping executions are normal; an operation that can create something first takes a self-expiring claim
  // canon:18rb1g — The marker that says a piece of work is complete is written last
  "a reading whose files fail at any use of the bucket ends with the same rows, none twice": async (state, env) => {
    const w = await world(state, env);
    w.here.listed.push(listing());
    serve_(w, filed(...many(40)));
    let failing = 0;
    let uses = 0;
    w.failing(() => {
      uses += 1;
      return uses === failing;
    });
    const made = await brought(w);
    const whole = uses;
    assert.equal(made.last.rows.added, 40);
    const before = (await rowsOf(w)).length;
    for (failing = 1; failing <= whole; failing += 1) {
      uses = 0;
      const next = many(40 + failing, 1);
      serve_(w, filed(...next), `"${failing}x"`);
      await w.again(made.import);
      await w.pass(3 * HOUR);
      const { last } = await importOf(w, made.import);
      assert.equal(last.doing, "done", `use ${failing}: ${JSON.stringify(last.cut)}`);
      const held = await rowsOf(w);
      assert.equal(new Set(held).size, held.length, `use ${failing}`);
      assert.equal(held.length, 40 + failing, `use ${failing}`);
    }
    assert.equal(before, 40);
  },

  "a file that changes while it is read, or is served only whole and too large, brings in nothing of it": async (
    state,
    env,
  ) => {
    const w = await world(state, env);
    w.here.listed.push(listing());
    const text = filed(...many(600));
    const { plan: asked } = await (serve_(w, text), plan(w, { project: TIPS }));
    w.pages.set(FILE_AT, { type: "text/csv", body: text, etag: '"1"', breaks: 50_000 });
    const { import: made } = await w.done("ann", importRegister, { plan: asked });
    await w.settle();
    assert.equal((await importOf(w, made.import)).last.doing, "reading");
    serve_(w, `${text}\r\n`, '"2"');
    await w.pass(HOUR);
    const changed = (await importOf(w, made.import)).last;
    assert.deepEqual([cutOf(changed), changed.rows.added, changed.files], ["file_changed", 0, []]);
    assert.deepEqual((await search(w)).items, []);

    // Served with no tag, a broken body can only be asked for whole again, and is.
    w.pages.set(FILE_AT, { type: "text/csv", body: text });
    const again = await brought(w, { project: TIPS });
    assert.deepEqual([cutOf(again.last), again.last.rows.added], [null, 600]);

    w.pages.set(FILE_AT, { type: "text/csv", body: text, states: 51_000_000 });
    const planned = await plan(w, { filter: { places: ["x"] }, project: TIPS });
    assert.equal(planned.inStretches, false);
    assert.deepEqual(planned.watched, { watched: false, why: "source_whole" });
  },

  "headings that are others end a reading, and rows that do not fit are counted and not guessed": async (
    state,
    env,
  ) => {
    const w = await world(state, env);
    w.here.listed.push(listing());
    const bad = `${filed(...THREE)}\r\n4,too,few\r\n,,Noe,,,5,,,,`;
    serve_(w, bad);
    const made = await brought(w);
    assert.deepEqual([made.last.rows.added, made.last.rows.undetermined], [3, 2]);
    serve_(w, "id,name\n1,Roe\n", '"2"');
    assert.equal(refusedCode(await notPlanned(w)), "not_that_register");
    w.pages.set(FILE_AT, { status: 404 });
    assert.equal(refusedCode(await notPlanned(w)), "source_unread");
  },

  // canon:8ghvb1 — Undetermined is a first-class answer
  "a count reads the whole and keeps nothing; it is stopped, or ends where its maker left": async (state, env) => {
    const w = await world(state, env);
    w.here.listed.push(listing());
    serve_(w, filed(...THREE));
    await brought(w);
    serve_(w, filed(...THREE.slice(0, 2), { id: 9, last: "Noe", amount: "3" }), '"2"');
    const begun = await plan(w, { by: "count" });
    assert.equal(begun.counted.count, "going_on");
    await w.settle();
    const done = await w.done("ann", readPlan, { plan: begun.plan });
    assert.deepEqual([done.counted.count, done.adds.figure, done.changes.figure, done.holds.figure], ["done", 1, 0, 2]);
    assert.equal((await rowsOf(w)).length, 3);
    assert.equal(await w.refused("bo", readPlan, { plan: begun.plan }), "plan_unknown");
    assert.equal(await w.refused("ann", stopCounting, { plan: begun.plan }), "nothing_under_way");

    const stopped = await plan(w, { by: "count" });
    const now = await w.done("ann", stopCounting, { plan: stopped.plan });
    assert.deepEqual(now.counted.count === "ended" && now.counted.cut, { why: "stopped", by: "ann" });
    const left = await plan(w, { by: "count" }, "bo");
    w.here.left.add("bo");
    await w.settle();
    w.here.left.delete("bo");
    const ended = await w.done("bo", readPlan, { plan: left.plan });
    assert.deepEqual(ended.counted.count === "ended" && ended.counted.cut, { why: "member_gone" });
    await w.pass(8 * 24 * HOUR);
    assert.equal(await w.refused("ann", readPlan, { plan: begun.plan }), "plan_unknown");
  },

  "a member stops a reading under way, and a source that will not answer ends it with its code": async (state, env) => {
    const w = await world(state, env);
    w.here.listed.push(listing());
    serve_(w, filed(...THREE));
    const made = await brought(w);
    assert.equal(await w.refused("ann", stopReading, { import: made.import }), "nothing_under_way");
    await plan(w);
    w.pages.set(FILE_AT, "down");
    const begun = await w.again(made.import);
    assert.equal(begun.last.doing, "waiting");
    const stopped = await w.done("cy", stopReading, { import: made.import });
    assert.deepEqual([cutOf(stopped.last), stopped.last.doing], ["stopped", "cut"]);
    await w.again(made.import);
    await w.pass(6 * HOUR + MINUTE);
    const { last } = await importOf(w, made.import);
    assert.deepEqual(last.cut, { why: "source", code: "source_failed" });
    assert.equal((await rowsOf(w)).length, 3);
  },

  // canon:sygewt — Every look is recorded, including one that found nothing
  "the log of looks says what came of each file asked for, however its count or its reading ended": async (
    state,
    env,
  ) => {
    const w = await world(state, env);
    w.here.listed.push(listing());
    const text = filed(...many(600));
    serve_(w, text);
    const logged = async (act: string) =>
      value(looksUnder(w.looks, await w.as("ann"), { kind: "register", act: act as never }, null, 50)).items.map(
        (look) => {
          assert.deepEqual(look.subject, { kind: "address", address: FILE_AT });
          return [look.state, look.condition, look.result?.kind ?? null];
        },
      );
    const whole = await plan(w, { by: "count" });
    await w.settle();
    assert.deepEqual(await logged(whole.plan), [["present", null, "address"]]);

    // One stopped with a part of its file read, after its source broke off.
    w.pages.set(FILE_AT, { type: "text/csv", body: text, etag: '"1"', breaks: 50_000 });
    const parted = await plan(w, { by: "count" });
    await w.settle();
    await w.done("ann", stopCounting, { plan: parted.plan });
    const [failed, stopped, ...more] = await logged(parted.plan);
    assert.deepEqual([failed?.[0], stopped, more], ["looked_indeterminate", ["partial", "stopped", null], []]);

    serve_(w, text);
    const made = await brought(w, { project: TIPS });
    assert.deepEqual(await logged(made.import), [["present", null, "capture"]]);
    serve_(w, "id,other\n1,2", '"2"');
    await w.again(made.import);
    await w.settle();
    assert.deepEqual((await logged(made.import))[1], ["looked_indeterminate", "headings_changed", null]);
  },

  // canon:c4p7nt — Overlapping executions are normal; an operation that can create something first takes a self-expiring claim
  "readings of one register at once keep each row once, whatever each asked for": async (state, env) => {
    const w = await world(state, env);
    w.here.listed.push(listing());
    serve_(w, filed(...many(50)));
    const begin = async (filter: object, who: "ann" | "bo") => {
      const { plan: id } = await plan(w, { filter, project: TIPS }, who);
      return (await w.done(who, importRegister, { plan: id })).import.import;
    };
    const both = [await begin({ names: ["roe"] }, "ann"), await begin({ amount: { from: "0", to: null } }, "bo")];
    await begin({}, "ann");
    // Nothing is judged yet, so what the first kept can't be told from what the next would keep.
    w.here.scanning = false;
    await w.settle();
    w.here.scanning = true;
    await w.pass(3 * HOUR);
    for (const id of both) assert.equal((await importOf(w, id)).last.doing, "done");
    const held = await rowsOf(w);
    assert.deepEqual([held.length, new Set(held).size], [50, 50]);
  },

  // canon:zk9t2b — When the member behind a watch or a sweep leaves the team, it pauses until another member takes it over
  "a reading that stopped as its member left holds no other back, and keeps nothing twice once it goes on": async (
    state,
    env,
  ) => {
    const w = await world(state, env);
    w.here.listed.push(listing());
    let uses = 0;
    let failing = 0;
    w.failing(() => {
      uses += 1;
      return failing > 0 && uses >= failing;
    });
    for (let turn = 1; turn <= 5; turn += 1) {
      const rows = many(20, turn * 100);
      serve_(w, filed(...many(20 * turn, 1), ...rows), `"${turn}"`);
      const { plan: id } = await plan(w, { filter: { days: { from: "2024-01-01", to: null } }, project: TIPS }, "bo");
      uses = 0;
      failing = turn + 2;
      const { import: theirs } = await w.done("bo", importRegister, { plan: id });
      await w.settle();
      w.here.left.add("bo");
      failing = 0;
      const mine = await brought(w, {});
      await w.pass(HOUR);
      assert.equal((await importOf(w, mine.import)).last.doing, "done", `turn ${turn}`);
      w.here.left.delete("bo");
      await w.wake();
      await w.pass(HOUR);
      assert.equal((await importOf(w, theirs.import)).last.doing, "done", `turn ${turn}`);
      const held = await rowsOf(w);
      assert.equal(new Set(held).size, held.length, `turn ${turn}`);
    }
  },

  // canon:81qzj2 — Nothing captured is read, searched, cited or published until it has a file safety verdict
  "rows held from use are told of nowhere, are kept again when read again, and once let go are no second rows": async (
    state,
    env,
  ) => {
    const w = await world(state, env);
    w.here.listed.push(listing());
    serve_(w, filed(...THREE));
    w.flagAll(true);
    const begun = await brought(w);
    await w.pass(HOUR);
    const made = await importOf(w, begun.import);
    assert.deepEqual([cutOf(made.last), made.last.documents.length], ["held_from_use", 1]);
    assert.deepEqual((await search(w)).items, []);
    w.flagAll(false);
    serve_(w, filed(...THREE, { id: 8, last: "Moe", amount: "4" }), '"2"');
    await w.again(made.import);
    await w.settle();
    assert.equal((await rowsOf(w)).length, 4);
    await w.release();
    await w.pass(9 * 24 * HOUR);
    assert.deepEqual([...(await rowsOf(w))].sort(), ["1", "2", "3", "8"]);
  },

  // canon:2nan1z — A CSV is read up to the spreadsheets' limit, and always through the CSV reader's own decode
  "more rows than one kept file holds are kept in several, and are searched and compared as one register": async (
    state,
    env,
  ) => {
    const w = await world(state, env);
    const columns = [
      { heading: "id", keeps: true, role: { holds: "identifier", is: "other", space: null } },
      { heading: "amount", keeps: true, role: { holds: "amount", currency: "USD" } },
    ] as const;
    w.here.listed.push(listing({ columns }));
    const rows = Array.from({ length: 100_040 }, (_, n) => `${n},${(n * 7919) % 100_003}`);
    serve_(w, ["id,amount", ...rows].join("\n"));
    const made = await brought(w);
    assert.deepEqual([made.last.rows.added, made.last.documents.length], [100_040, 2]);
    const largest = await search(w, {}, { order: "largest", limit: 3 });
    assert.deepEqual(cellsOf(largest, "amount"), ["100002", "100001", "100000"]);
    const one = { identifiers: [{ is: "other", space: null, value: "100039" } as const] };
    const [last] = (await search(w, one, { registers: ["filings"] })).items;
    assert.equal(last?.latest.line, 100_041);
    serve_(w, ["id,amount", ...rows.slice(0, 50_000), ...rows.slice(50_001)].join("\n"), '"2"');
    await w.again(made.import);
    await w.settle();
    const { last: next } = await importOf(w, made.import);
    assert.deepEqual([next.rows.held, next.rows.gone, next.rows.added], [100_039, 1, 0]);
  },
});
