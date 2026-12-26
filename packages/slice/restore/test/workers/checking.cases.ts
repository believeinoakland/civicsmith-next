// The check of a copy as it is given: it finds in one what `verifyExport` finds in the same, each fault alone and where
// it lies; and a copy at fault is refused whole.
import assert from "node:assert/strict";
import { SOURCE_PARTS_READINGS } from "@civicsmith/intake-source-parts";
import { canonicalJson, type JsonValue } from "@civicsmith/kernel-grammar";
import { hasFile, sql } from "@civicsmith/kernel-store";
import { EXPORT_READINGS, type ExportVerdict, verifyExport } from "@civicsmith/slice-export";
import { casesObject } from "@civicsmith/workers-test/cases";
import {
  beginRestoration,
  checkPage,
  givePart,
  judgeCopy,
  RESTORE_RANGE_BYTES,
  RESTORE_READINGS,
  readCopy,
  restorationProgress,
  writePage,
} from "../../contract.ts";
import {
  act,
  BULK,
  bytesOf,
  type Copy,
  copyOf,
  digestOf,
  emptied,
  fileIn,
  fill,
  fingerprintOf,
  Giver,
  LETTER,
  LISTING,
  looked,
  PROBE,
  PROBE_READINGS,
  page,
  refusedWith,
  rewritten,
  rowsOf,
  store,
  taken,
  textOf,
  version,
  type World,
  world,
  write,
} from "./support.ts";

const READINGS = [SOURCE_PARTS_READINGS, EXPORT_READINGS, RESTORE_READINGS, PROBE_READINGS];

type Loose = { [field: string]: JsonValue };
type Change = Parameters<typeof rewritten>[1];

/** What a verdict says, its findings and remarks in one order whichever way they were come by. */
const told = ({ verdict, fingerprint, ...more }: ExportVerdict) => {
  const sorted = (listed: { readonly listed: readonly object[]; readonly total: number }) => ({
    total: listed.total,
    listed: listed.listed.map((one) => canonicalJson(one as JsonValue)).sort(),
  });
  return {
    verdict,
    fingerprint,
    remarks: sorted(more.remarks),
    ...("findings" in more ? { findings: sorted(more.findings) } : { counts: more.counts }),
  };
};

const codesOf = (verdict: ExportVerdict): readonly string[] =>
  [
    ...new Set(
      [...("findings" in verdict ? verdict.findings.listed : []), ...verdict.remarks.listed].map((one) => one.code),
    ),
  ].sort();

/** Changes the rows of one table's first page. */
const rows =
  (name: string, change: (rows: Loose[]) => Loose[]): NonNullable<Change["page"]> =>
  (items, entry) =>
    entry.table === name && entry.index === 0 ? change(items) : items;

const markers =
  (...made: readonly Loose[]): NonNullable<Change["page"]> =>
  (items, entry) =>
    entry.entry === "markers" && entry.scope === "corpus" ? [...items, ...made] : items;

const marker = (table: string, key: Loose, more: Loose = {}): Loose => ({
  owner: PROBE,
  table,
  key,
  ground: { ground: "unlawful_to_hold" },
  by: "ann",
  at: "2026-12-22T09:30:00.000Z",
  exportClass: "exported",
  project: null,
  ...more,
});

const row = (item: string, n: number, more: Loose = {}): Loose => ({
  item,
  n,
  base: n === 1 ? null : String(n - 1),
  files: "[]",
  body: null,
  ...more,
});

const isFile =
  (digest: string) =>
  (one: Loose): boolean =>
    one.entry === "file" && one.sha256 === digest;
const mapped =
  (which: (one: Loose) => boolean, change: (one: Loose) => Loose): NonNullable<Change["entries"]> =>
  (entries) =>
    entries.map((one) => (which(one) ? change(one) : one));

/** Each way a copy is written wrong, or oddly, with the codes it is found by; `stops` where the manifest alone tells. */
const WAYS: Readonly<Record<string, Change & { readonly codes: readonly string[]; readonly stops?: true }>> = {
  "nothing at all": { codes: [] },
  "a row its owner cannot read": {
    page: rows("version", (all) => [...all, row("unreadable", 1)]),
    codes: ["counts_differ", "row_unreadable"],
  },
  "rows out of the order of their key, one given twice": {
    page: rows("bulk", ([first = {}, second = {}, ...rest]) => [second, first, first, ...rest]),
    codes: ["row_misplaced"],
  },
  "a row that comes before the last of the page before it": {
    page: (items, entry) =>
      entry.table === "bulk" && entry.index === 1 ? [{ id: 1000, held: "row 1000" }, ...items] : items,
    codes: ["row_misplaced"],
  },
  "a history with a gap": {
    page: rows("version", (all) => all.filter((one) => !(one.item === "DOC-2026-0001" && one.n === 1))),
    codes: ["file_stray", "history_broken"],
  },
  "an item said to stand at a version it lacks": {
    page: rows("head", (all) => all.map((one) => ({ ...one, n: 9 }))),
    codes: ["history_broken"],
  },
  "a history whose gap a marker accounts for": {
    page: (items, entry) =>
      markers(marker("version", { item: "DOC-2026-0001", n: 1 }))(
        rows("version", (all) => all.map((one) => (one.n === 2 ? { ...one, n: 3 } : one)))(items, entry),
        entry,
      ),
    codes: [],
  },
  "a text missing, and one that is not its digest's": {
    page: rows("body", ([one = {}, two = {}]) => [
      { ...one, body: "Another draft." },
      { ...two, sha256: digestOf("x") },
    ]),
    codes: ["text_altered", "text_missing"],
  },
  "a text missing that a marker accounts for": {
    page: (items, entry) =>
      markers(marker("body", { sha256: digestOf("Draft two.") }))(
        rows("body", (all) => all.filter((one) => one.body !== "Draft two."))(items, entry),
        entry,
      ),
    codes: [],
  },
  "a marker its owner cannot read, of a table whose rows never leave, and under another class": {
    page: markers(
      marker("version", { item: "a marker no owner reads" }),
      marker("secret", { id: "S-1" }),
      marker("audit", { id: "A-1" }),
    ),
    codes: ["table_misstated", "withheld_carried"],
  },
  "a file named and not listed": {
    page: rows("version", (all) => [
      ...all,
      row("DOC-2026-0009", 1, { files: JSON.stringify([["captured", digestOf("nowhere"), 7]]) }),
    ]),
    codes: ["file_unlisted"],
  },
  "a file listed and never named": {
    page: rows("version", (all) =>
      all.map((one) => (one.n === 1 && one.body !== null ? { ...one, files: "[]" } : one)),
    ),
    codes: ["file_stray"],
  },
  "a file its sender did not hold": {
    entries: mapped(isFile(digestOf(LETTER)), (one) => ({ ...one, holding: "absent", size: null })),
    codes: ["absent_at_source"],
  },
  "files whose rows state another size": {
    page: rows("version", (all) =>
      all.map((one) => ({ ...one, files: String(one.files).replace(",24]", ",25]").replace(",31]", ",30]") })),
    ),
    codes: ["size_misstated"],
  },
  "a file in parts whose parts are in another order": {
    page: rows("listing", (all) =>
      all.map((one) => ({ ...one, parts: JSON.stringify((JSON.parse(String(one.parts)) as string[]).reverse()) })),
    ),
    codes: ["file_altered"],
  },
  "a file in parts whose parts no row lists": {
    page: rows("listing", () => []),
    codes: ["file_missing", "file_stray"],
  },
  "a file in parts, one of them not held": {
    entries: mapped(isFile(digestOf("and the second.")), (one) => ({ ...one, holding: "absent", size: null })),
    codes: ["absent_at_source", "file_missing"],
  },
  "a page of a table said never to leave": {
    entries: ([one = {}, ...rest]) => [{ ...one, scope: "corpus", owner: PROBE, table: "secret" }, one, ...rest],
    codes: ["withheld_carried"],
    stops: true,
  },
  "a page under another class than its table's": {
    entries: mapped(
      (one) => one.table === "audit",
      (one) => ({ ...one, class: "exported" }),
    ),
    codes: ["page_misplaced", "table_misstated"],
    stops: true,
  },
  "a table with a page missing from its sequence": {
    entries: (all) => all.filter((one) => !(one.table === "bulk" && one.index === 0)),
    codes: ["page_missing"],
    stops: true,
  },
  "a table and a scope's markers with no page": {
    entries: (all) =>
      all.filter((one) => one.table !== "head" && !(one.entry === "markers" && one.scope === "project")),
    codes: ["page_missing"],
    stops: true,
  },
  "a page listed twice, and a file": {
    entries: (all) => [...all, ...all.filter((one) => one.table === "head" || isFile(digestOf(LETTER))(one))],
    codes: ["page_misplaced", "part_fault", "row_misplaced"],
    stops: true,
  },
  "a table that did not hold still while it was read": {
    manifest: (manifest) => ({ ...manifest, unsettled: [{ scope: "corpus", owner: PROBE, table: "bulk" }] }),
    codes: ["table_unsettled"],
  },
  "a table that was written in after it was read": {
    manifest: (manifest) => ({ ...manifest, apart: [{ scope: "corpus", owner: PROBE, table: "bulk" }] }),
    codes: ["table_apart"],
  },
  "a count that is not of what is listed": {
    manifest: (manifest) => ({ ...manifest, counts: { ...(manifest.counts as Loose), rows: 5 } }),
    codes: ["counts_differ"],
    stops: true,
  },
};

async function filled(s: DurableObjectState, env: { readonly FILES: R2Bucket }, name: string): Promise<Copy> {
  const old = await world(s, env, { name });
  await fill(old);
  const copy = await taken(old);
  await emptied(s);
  return copy;
}

const progress = (w: World) => looked(w, restorationProgress);

export const Cases = casesObject({
  // canon:hv0erp — An export carries its own manifest and is checked on both sides
  // canon:pz0s2d — A row removed as unlawful to hold is not exported; a marker travels in its place
  // canon:xvmk0h — A source's records are exempt from purge and never leak
  "a copy given page by page is judged as one checked whole, whatever is at fault in it": async (s, env) => {
    const honest = await filled(s, env, "ways");
    for (const [label, { codes, stops, ...change }] of Object.entries(WAYS)) {
      const copy = rewritten(honest, change);
      const given = { copy: copyOf(copy), readings: READINGS, expects: null, fingerprint: fingerprintOf(copy) };
      const whole = await verifyExport(given);
      assert.ok(whole.ok);
      assert.deepEqual(codesOf(whole.value), codes, label);
      await emptied(s);
      const w = await world(s, env, { name: "ways-new" });
      const giver = new Giver(copy, w);
      const verdict = await giver.checked();
      if (stops === undefined) assert.deepEqual(told(verdict), told(whole.value), label);
      else {
        // What the manifest lists is judged before any page is given, so what the pages would add is not found.
        assert.ok(verdict.verdict === "not_verified" && whole.value.verdict === "not_verified", label);
        const all = whole.value.findings.listed.map((one) => canonicalJson(one));
        for (const one of verdict.findings.listed) assert.ok(all.includes(canonicalJson(one)), label);
        const found = codesOf(verdict);
        assert.ok(found.length > 0 && found.every((code) => codes.includes(code)), `${label}: ${found.join()}`);
      }
      const { step } = await progress(w);
      assert.equal(step, verdict.verdict === "not_verified" ? "refused" : "written", label);
    }
  },

  // canon:hv0erp — An export carries its own manifest and is checked on both sides
  "every gap in a table's sequence of pages is found, as in a copy checked whole": async (s, env) => {
    const honest = await filled(s, env, "gaps");
    const at = new Map([
      [0, 1],
      [1, 4],
    ]);
    const copy = rewritten(honest, {
      entries: mapped(
        (one) => one.table === "bulk",
        (one) => ({ ...one, index: at.get(Number(one.index)) ?? null }),
      ),
    });
    const w = await world(s, env, { name: "gaps-new" });
    const verdict = await new Giver(copy, w).checked();
    const place = { scope: "corpus", owner: PROBE, table: "bulk" };
    const missing = [0, 2].map((index) => ({ code: "page_missing", at: { ...place, index } }));
    assert.ok(verdict.verdict === "not_verified");
    assert.deepEqual(verdict.findings, { listed: missing, total: 2 });
    const given = { copy: copyOf(copy), readings: READINGS, expects: null, fingerprint: fingerprintOf(copy) };
    const whole = await verifyExport(given);
    assert.ok(whole.ok && whole.value.verdict === "not_verified");
    assert.deepEqual(whole.value.findings.listed.slice(0, 2), missing);
  },

  // canon:hv0erp — An export carries its own manifest and is checked on both sides
  // canon:j69h1r — An export carries every declared table by its export class, naming what travels without rows
  "a table that travels here and that the copy says never leaves is told as withheld, and its tables as unchecked":
    async (s, env) => {
      const honest = await filled(s, env, "restated");
      const restated = rewritten(honest, {
        entries: (all) => all.filter((one) => one.table !== "bulk"),
        manifest: (manifest) => ({
          ...manifest,
          tables: (manifest.tables as Loose[]).map((one) =>
            one.table === "bulk"
              ? { scope: "corpus", owner: PROBE, table: "bulk", carried: "none", class: "never" }
              : one,
          ),
        }),
      });
      const pages = restated.pages.filter(({ entry }) => entry.entry !== "page" || entry.table !== "bulk");
      const copy = { ...restated, pages };
      const w = await world(s, env, { name: "restated-new" });
      const { empty } = await looked(w, readCopy, { manifest: textOf(copy) });
      assert.deepEqual(
        empty.filter((one) => one.owner === PROBE).map((one) => [one.table, one.why]),
        [
          ["bulk", "withheld"],
          ["secret", "never_leaves"],
        ],
      );
      assert.deepEqual((await new Giver(copy, w).checked()).unchecked, ["tables_unknown"]);
    },

  // canon:2tmbhk — Expunging reaches history and its manifest, leaving a tombstone
  // canon:7jqj2r — An expunging reaches live state and what comes after, not past editions
  "a file given for a copy given up is gone before another is put back that does not hold it": async (s, env) => {
    const old = await world(s, env, { name: "given-up" });
    await fill(old);
    const [scan, edition] = ["Unlawful scan.", "A page once published."];
    await store(old, bytesOf(scan));
    await store(old, bytesOf(edition), "published");
    await store(old, bytesOf(scan), "imported");
    write(
      old,
      version("DOC-2026-0007", 1, [
        ["captured", digestOf(scan), null],
        ["published", digestOf(edition), null],
        ["imported", digestOf(scan), null],
      ]),
    );
    const first = await taken(old);
    await emptied(s);
    const second = await filled(s, env, "given-up");
    let isDown = false;
    const files = new Proxy(env.FILES, {
      get: (bucket, name) => {
        const held = Reflect.get(bucket, name) as unknown;
        if (typeof held !== "function") return held;
        return (...args: unknown[]) =>
          isDown && name === "delete"
            ? Promise.reject(new Error("down"))
            : (held as (...given: unknown[]) => unknown).apply(bucket, args);
      },
    });
    const w = await world(s, env, { name: "given-up-new", files });
    const abandoned = new Giver(first, w);
    await abandoned.begin();
    await abandoned.parts();
    await abandoned.files();
    assert.equal(await fileIn(w, "captured", digestOf(scan)), scan);
    // Begun twice more: what the first left is still known.
    await abandoned.begin();
    const giver = new Giver(second, w);
    await giver.begin();
    await giver.parts();
    await giver.pages();
    await giver.files();
    isDown = true;
    await assert.rejects(giver.judge(), /files_unavailable/);
    assert.equal((await progress(w)).step, "judged", "nothing is written while it may still be held");
    isDown = false;
    assert.equal((await giver.judge()).verdict, "verified");
    assert.equal(await hasFile(w.files.captured, digestOf(scan)), false);
    assert.equal(await hasFile(w.files.imported, digestOf(scan)), false);
    assert.equal(await hasFile(w.files.published, digestOf(edition)), false, "an edition may have lost it since");
    assert.equal(await fileIn(w, "captured", digestOf(LETTER)), LETTER);
    await giver.pages(writePage);
    await giver.complete();
  },

  // canon:hv0erp — An export carries its own manifest and is checked on both sides
  "a copy not verified is refused whole, nothing of it is written, and one mended is begun again from the start":
    async (s, env) => {
      const honest = await filled(s, env, "mended");
      const torn = rewritten(honest, WAYS["a history with a gap"] ?? {});
      const w = await world(s, env, { name: "mended-new" });
      const giver = new Giver(torn, w);
      const verdict = await giver.checked();
      assert.equal(verdict.verdict, "not_verified");
      assert.deepEqual((await progress(w)).verdict, verdict);
      for (const op of [checkPage, writePage]) refusedWith(await act(w, op, page(torn, "bulk")), "step_other");
      assert.deepEqual(await giver.judge(), verdict, "asked again, it answers the same");
      assert.equal(rowsOf(w, BULK).length, 0);
      assert.equal((await new Giver(honest, w).all()).verdict, "verified");
      assert.equal(rowsOf(w, BULK).length, 1001);
    },

  // canon:hv0erp — An export carries its own manifest and is checked on both sides
  "a large file held in parts is read a stretch at a time, and judged by the whole": async (s, env) => {
    const old = await world(s, env, { name: "stretches" });
    const halves = [
      new Uint8Array(3 * RESTORE_RANGE_BYTES + 5).fill(1),
      new Uint8Array(2 * RESTORE_RANGE_BYTES).fill(2),
    ];
    const all = new Uint8Array(await new Blob(halves).arrayBuffer());
    const { sha256 } = await import("@civicsmith/kernel-grammar");
    const whole = sha256(all);
    const parts = [];
    for (const half of halves) parts.push(await store(old, half));
    write(
      old,
      version("DOC-2026-0001", 1, [["captured", whole, all.length]]),
      sql`INSERT INTO ${LISTING} (whole, n, parts) VALUES (${whole}, 1, ${JSON.stringify(parts)})`,
    );
    const copy = await taken(old);
    await emptied(s);
    const w = await world(s, env, { name: "stretches-new" });
    const giver = new Giver(copy, w);
    await giver.begin();
    await giver.parts();
    await giver.pages();
    await giver.files();
    let calls = 0;
    for (; ; calls += 1) {
      const answer = await act(w, judgeCopy);
      assert.ok(answer.ok);
      const { verdict } = answer.value.written;
      if (verdict === null) continue;
      assert.equal(verdict.verdict, "verified");
      break;
    }
    assert.ok(calls >= 4, "its histories, and the file in more than one call");
  },

  "a remark on every file its sender did not hold is counted, however many are listed": async (s, env) => {
    const old = await world(s, env, { name: "many" });
    const absent = Array.from({ length: 1005 }, (_, i) => ["captured", digestOf(`f${i}`), null] as const);
    write(old, version("DOC-2026-0001", 1, absent));
    const copy = await taken(old);
    await emptied(s);
    const w = await world(s, env, { name: "many-new" });
    const verdict = await new Giver(copy, w).all();
    assert.deepEqual(
      [verdict.verdict, verdict.remarks.total, verdict.remarks.listed.length],
      ["verified_with_remarks", 1005, 1000],
    );
  },

  // canon:hv0erp — An export carries its own manifest and is checked on both sides
  "a table stated that this Civicsmith does not keep, and that carries no rows, is a remark": async (s, env) => {
    const honest = await filled(s, env, "unexpected");
    const copy = rewritten(honest, {
      manifest: (manifest) => ({
        ...manifest,
        tables: [
          ...(manifest.tables as Loose[]),
          { scope: "corpus", owner: PROBE, table: "later", carried: "none", class: "never" },
        ],
        counts: { ...(manifest.counts as Loose), tables: (manifest.tables as Loose[]).length + 1 },
      }),
    });
    const w = await world(s, env, { name: "unexpected-new" });
    const { remarks } = await new Giver(copy, w).checked();
    assert.deepEqual(remarks.listed, [
      { code: "table_unexpected", at: { scope: "corpus", owner: PROBE, table: "later" } },
    ]);
  },

  "begun again, a restoration forgets the pages noted of the one before": async (s, env) => {
    const honest = await filled(s, env, "again");
    const torn = rewritten(honest, WAYS["a file named and not listed"] ?? {});
    const w = await world(s, env, { name: "again-new" });
    const first = new Giver(torn, w);
    await first.begin();
    await first.parts();
    await first.pages();
    assert.ok((await progress(w)).pages.every((one) => one.checked === one.of));
    assert.ok((await act(w, beginRestoration, { manifest: textOf(honest), fingerprint: null, reason: "Mended." })).ok);
    const now = await progress(w);
    assert.deepEqual([now.step, now.parts.had, now.files.of], ["parts", 0, 0]);
    refusedWith(await act(w, checkPage, page(honest, "bulk")), "step_other");
    assert.ok((await act(w, givePart, { part: 0, body: honest.parts[0] })).ok);
    assert.ok((await progress(w)).pages.every((one) => one.checked === 0));
    assert.equal((await new Giver(honest, w).all()).verdict, "verified");
  },
});
