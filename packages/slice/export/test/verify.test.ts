// Checking a copy whole: an honest one is verified, each fault alone is found by its code and where it lies, and what
// could not be checked is said.
import assert from "node:assert/strict";
import { test } from "node:test";
import { sha256 } from "@civicsmith/kernel-grammar";
import { type ExportCopy, FINDINGS_MAX, readManifest, verifyExport } from "../contract.ts";
import {
  check,
  codes,
  type Draft,
  draft,
  entry,
  file,
  found,
  LETTER,
  OWNER,
  READINGS,
  said,
  WHOLE,
  written,
} from "./support.ts";

const changed = (change: (from: Draft) => void) => {
  const from = draft();
  change(from);
  return written(from);
};
const lacks = async () => ({ ok: false as const, code: "copy_lacks" as const });
const at = (table: string, more: object = {}) => ({ scope: "corpus", owner: OWNER, table, ...more });
const captured = (text: string) => ({ files: "captured", sha256: sha256(text) });

// canon:hv0erp — An export carries its own manifest and is checked on both sides
test("an honest copy given everything is verified, and counts what it holds", async () => {
  const copy = written(draft());
  const verdict = await check(copy);
  assert.deepEqual(verdict, {
    fingerprint: copy.fingerprint,
    unchecked: [],
    remarks: { listed: [], total: 0 },
    verdict: "verified",
    counts: { tables: 5, pages: 9, rows: 7, rowsUnread: 0, markers: 0, files: 4, filesAbsent: 0 },
  });
});

// canon:hv0erp — An export carries its own manifest and is checked on both sides
test("a check says what it could not check: which copy this is, and whether every table is stated", async () => {
  const verdict = await check(written(draft()), { fingerprint: null, expects: null });
  assert.equal(verdict.verdict, "verified");
  assert.deepEqual(verdict.unchecked, ["fingerprint_unknown", "tables_unknown"]);
});

test("a manifest missing, not one, of another form, or not the one fingerprinted is told apart", async () => {
  const copy = written(draft());
  const missing = await check(copy, { copy: { manifest: lacks } });
  assert.deepEqual([codes(missing), missing.fingerprint], [["manifest_malformed"], null]);
  const cyclic: { self?: unknown } = {};
  cyclic.self = cyclic;
  const hostile = {
    get form() {
      throw new Error("read");
    },
  };
  for (const given of [null, 7, "text", [], {}, cyclic, hostile]) {
    const verdict = await check(copy, { copy: { manifest: async () => ({ ok: true, value: given }) } });
    assert.deepEqual(codes(verdict), ["manifest_malformed"]);
  }
  const extra = changed((from) => {
    from.manifest = (manifest) => ({ ...manifest, note: "trust me" });
  });
  assert.deepEqual(codes(await check(extra)), ["manifest_malformed"]);
  // canon:bj5zn3 — An id is unique within one instance and never reissued
  for (const ids of [undefined, [{ prefix: "DOC", year: 2026, from: 0 }], [{ prefix: "DOC", year: 2026 }]]) {
    const unnumbered = changed((from) => {
      from.manifest = ({ ids: _, ...manifest }) => (ids === undefined ? manifest : { ...manifest, ids });
    });
    assert.deepEqual(codes(await check(unnumbered)), ["manifest_malformed"]);
  }
  // canon:awqq55 — A full export takes the leads shared with a project, and leaves out private ones
  const leaving = (leftOut: unknown) =>
    changed((from) => {
      from.manifest = ({ leftOut: _, ...manifest }) =>
        leftOut === undefined ? manifest : { ...manifest, leftOut: leftOut as never };
    });
  const owner = "@civicsmith/slice-probe";
  for (const leftOut of [null, ["private_leads"], [{ owner }], [{ owner, what: "Two words" }]])
    assert.deepEqual(codes(await check(leaving(leftOut))), ["manifest_malformed"]);
  // canon:k0cnxx — A team can leave
  for (const leftOut of [undefined, [{ owner, what: "nothing_much" }]]) {
    const other = leaving(leftOut);
    assert.equal((await check(other)).verdict, "verified", "a copy of an earlier release, and of a later one, is read");
    const given = await other.copy.manifest();
    const read = readManifest(given.ok ? given.value : null);
    assert.deepEqual(read.ok && read.value.manifest.leftOut, leftOut);
  }
  const later = changed((from) => {
    from.manifest = () => ({ form: 2, whatever: true });
  });
  const unknown = await check(later);
  assert.deepEqual([codes(unknown), unknown.fingerprint], [["form_unknown"], later.fingerprint]);
  assert.deepEqual(codes(await check(copy, { fingerprint: sha256("another") })), ["manifest_altered"]);
});

// canon:5871np — A team's copy is complete with an administrator's signature, and a reduced one without
test("a copy that calls itself complete is found so, whatever else its manifest says", async () => {
  const complete = changed((from) => {
    from.manifest = (manifest) => ({ ...manifest, kind: "complete", signed: "by whom" });
  });
  const verdict = await check(complete);
  assert.deepEqual([codes(verdict), verdict.fingerprint], [["kind_unread"], complete.fingerprint]);
});

test("a part of the manifest missing, altered or holding what is no entry is found by its number", async () => {
  const copy = written(draft());
  const missing = await check(copy, { copy: { part: (i) => (i === 1 ? lacks() : copy.copy.part(i)) } });
  assert.deepEqual(found(missing)[0], { code: "part_fault", at: { index: 1 } });
  const altered = await check(copy, { copy: { part: async () => ({ ok: true, value: "[]" }) } });
  assert.ok(codes(altered).includes("part_fault"));
  const odd = changed((from) => {
    from.entries = (entries) => [...entries.slice(0, -1), { entry: "file", files: "elsewhere" }];
  });
  assert.ok(codes(await check(odd)).includes("part_fault"));
  const twice = changed((from) => {
    from.entries = (entries) => [...entries, entries.at(-1) as never];
  });
  assert.deepEqual(codes(await check(twice)), ["part_fault"], "a file listed twice");
  const first = changed((from) => {
    from.entries = (entries) => [...entries.slice(-1), ...entries.slice(-1), ...entries.slice(0, -1)];
  });
  const place = { index: 0, ...captured(WHOLE) };
  assert.deepEqual(found(await check(first)), [{ code: "part_fault", at: place }], "in the part that lists it again");
});

// canon:p3qz7g — Exported rows travel in pages, each fingerprinted, fetched, checked and resumed alone
test("a page missing from the copy, from its table's sequence or altogether, altered or moved is found where it lies", async () => {
  const copy = written(draft());
  const told0 = { page: async (one: { fingerprint: string }) => ({ ok: true as const, value: String(one) }) };
  assert.deepEqual(codes(await check(copy, { copy: told0 as never })).slice(0, 1), ["page_altered"]);
  const page = (answer: ExportCopy["page"]) => check(copy, { copy: { page: answer } });
  const absent = await page((one) => (one.entry === "page" && one.table === "audit" ? lacks() : copy.copy.page(one)));
  assert.deepEqual(found(absent), [{ code: "page_missing", at: at("audit", { index: 0 }) }]);
  const without = (keep: (one: Record<string, unknown>) => boolean) =>
    changed((from) => {
      from.entries = (entries) => entries.filter(keep);
    });
  const gap = await check(without((one) => !(one.table === "told" && one.index === 0)));
  assert.deepEqual(found(gap)[0], { code: "page_missing", at: at("told", { index: 0 }) });
  const none = await check(without((one) => one.table !== "audit"));
  assert.deepEqual(found(none), [{ code: "page_missing", at: at("audit", { index: 0 }) }]);
  const unmarked = await check(without((one) => !(one.entry === "markers" && one.scope === "meaning")));
  assert.deepEqual(found(unmarked), [{ code: "page_missing", at: { scope: "meaning", index: 0 } }]);
  const twice = changed((from) => {
    from.entries = (entries) => [entries[0] as never, ...entries];
  });
  assert.ok(codes(await check(twice)).includes("page_misplaced"));
  const swapped = changed((from) => {
    from.entries = (entries) =>
      entries.map((one) => (one.table === "told" ? { ...one, index: one.index === 0 ? 1 : 0 } : one));
  });
  const moved = await check(swapped, {
    copy: {
      page: (one) =>
        swapped.copy.page(
          (one.entry === "page" && one.table === "told" ? { ...one, index: 1 - one.index } : one) as never,
        ),
    },
  });
  assert.equal(codes(moved)[0], "page_misplaced");
  const spaced = "{ }";
  const malformed = changed((from) => {
    from.entries = (entries) =>
      entries.map((one) => (one.table === "audit" ? { ...one, size: 3, fingerprint: sha256(spaced) } : one));
  });
  const read = await check(malformed, {
    copy: {
      page: (one) =>
        one.entry === "page" && one.table === "audit"
          ? Promise.resolve({ ok: true, value: spaced })
          : malformed.copy.page(one),
    },
  });
  assert.deepEqual(codes(read), ["page_malformed"]);
});

// canon:j69h1r — An export carries every declared table by its export class, naming what travels without rows
test("a table left out, stated otherwise than expected, or carrying rows it says it does not is found", async () => {
  const unstated = changed((from) => {
    from.tables = from.tables.filter((one) => one.table !== "secret");
  });
  assert.deepEqual(found(await check(unstated)), [{ code: "table_unstated", at: at("secret") }]);
  const hidden = changed((from) => {
    from.tables = from.tables.map((one) =>
      one.table === "audit" ? { scope: "corpus", owner: OWNER, table: "audit", carried: "none", class: "never" } : one,
    );
    delete from.rows.audit;
  });
  assert.deepEqual(found(await check(hidden)), [{ code: "table_misstated", at: at("audit") }]);
  assert.equal((await check(hidden, { expects: null })).verdict, "verified", "no one could tell without the tables");
  const leaked = changed((from) => {
    from.rows.secret = [[{ id: 1 }]];
  });
  assert.deepEqual(found(await check(leaked)), [{ code: "withheld_carried", at: at("secret", { index: 0 }) }]);
  const reclassed = changed((from) => {
    from.entries = (entries) => entries.map((one) => (one.table === "audit" ? { ...one, class: "exported" } : one));
  });
  assert.deepEqual(codes(await check(reclassed)), ["table_misstated", "page_misplaced"]);
  const later = changed((from) => {
    from.tables.push({ scope: "head", owner: OWNER, table: "novel", carried: "none", class: "never" });
  });
  const verdict = await check(later);
  assert.equal(verdict.verdict, "verified_with_remarks");
  assert.deepEqual(verdict.remarks.listed, [
    { code: "table_unexpected", at: { scope: "head", owner: OWNER, table: "novel" } },
  ]);
});

// canon:j69h1r — An export carries every declared table by its export class, naming what travels without rows
// canon:m99y27 — A source's records leave the team only in a complete copy, locked with the passphrases of the members who may see them
test("a copy may say that a table leaves only locked, and a row of it is found, whatever the copy says", async () => {
  const table = { scope: "corpus", owner: OWNER, table: "links", carried: "none", class: "leaves_locked" };
  const given = { expects: [...draft().tables, table] as never };
  const without = changed((from) => {
    from.tables.push(table);
  });
  assert.equal((await check(without, given)).verdict, "verified");
  const leaked = changed((from) => {
    from.tables.push(table);
    from.rows.links = [[{ id: 1 }]];
  });
  assert.deepEqual(found(await check(leaked, given)), [{ code: "withheld_carried", at: at("links", { index: 0 }) }]);
  const opened = changed((from) => {
    from.tables.push({ ...table, carried: "rows", class: "exported", step: 1, key: ["id"] });
    from.rows.links = [[{ id: 1 }]];
  });
  assert.deepEqual(found(await check(opened, given)), [
    { code: "table_misstated", at: at("links") },
    { code: "withheld_carried", at: at("links", { index: 0 }) },
  ]);
});

test("a table the checker cannot read, a row its owner cannot, and one that says more than its owner states are found", async () => {
  const unread = await check(written(draft()), { readings: [] });
  assert.deepEqual(codes(unread), ["table_unread"]);
  assert.equal(found(unread).length, 3, "once for each table");
  const rows = changed((from) => {
    from.rows.files = [
      [{ id: 1, said: "broken" }, said({ history: [entry(1, null)] }), said({ names: [file(LETTER)] })],
    ];
    from.entries = (entries) => entries.map((one) => (one.table === "files" ? { ...one, unread: 2 } : one));
  });
  const row = { code: "row_unreadable", at: at("files", { index: 0 }) };
  assert.deepEqual(found(await check(rows)), [row, row]);
});

// canon:hv0erp — An export carries its own manifest and is checked on both sides
test("how many rows a page's entry says were not read is held against what the checker could not read", async () => {
  const claimed = changed((from) => {
    from.entries = (entries) => entries.map((one) => (one.table === "audit" ? { ...one, unread: 5 } : one));
  });
  const wrong = { code: "counts_differ", at: at("audit", { index: 0, item: "unread" }) };
  assert.deepEqual(found(await check(claimed)), [wrong]);
  const hidden = changed((from) => {
    from.rows.files = [[said({ names: [file(LETTER), file(WHOLE)] }), { id: 2, said: "broken" }]];
    from.entries = (entries) => entries.map((one) => (one.table === "files" ? { ...one, unread: 0 } : one));
  });
  assert.deepEqual(found(await check(hidden)), [
    { code: "row_unreadable", at: at("files", { index: 0 }) },
    { code: "counts_differ", at: at("files", { index: 0, item: "unread" }) },
  ]);
});

// canon:p3qz7g — Exported rows travel in pages, each fingerprinted, fetched, checked and resumed alone
test("a table's rows run in the order of its key: one repeated, on its page or a later one, out of order, or without its key is found", async () => {
  const rows = (...pages: Record<string, unknown>[][]) =>
    changed((from) => {
      from.rows.audit = pages as never;
    });
  const misplaced = (index: number) => [{ code: "row_misplaced", at: at("audit", { index }) }];
  assert.deepEqual(found(await check(rows([{ id: 1 }, { id: 2 }], [{ id: 2 }, { id: 3 }]))), misplaced(1));
  assert.deepEqual(found(await check(rows([{ id: 1 }, { id: 1 }]))), misplaced(0));
  assert.deepEqual(found(await check(rows([{ id: 2 }, { id: 1 }]))), misplaced(0));
  assert.deepEqual(found(await check(rows([{ id: 1 }, { other: 2 }]))), misplaced(0));
  const reversed = changed((from) => {
    from.rows.audit = [[{ id: 1 }], [{ id: 2 }]];
    from.entries = (entries) => [...entries].reverse();
  });
  assert.equal((await check(reversed)).verdict, "verified", "the manifest may list a table's pages in any order");
});

// canon:p3qz7g — Exported rows travel in pages, each fingerprinted, fetched, checked and resumed alone
test("rows are held to the order the engine keeps: null, numbers, texts by their bytes in UTF-8, then bytes", async () => {
  const ids = [
    null,
    null,
    { real: "-inf" },
    -1,
    0.5,
    2,
    9007199254740992,
    9007199254740992,
    { integer: "9007199254740993" },
    "",
    "a",
    "ab",
    "\u{fffd}",
    "\u{1f30a}",
    { bytes: "" },
    { bytes: "AA==" },
    { bytes: "AAE=" },
    { bytes: "/w==" },
  ];
  const copy = changed((from) => {
    from.rows.audit = [ids.map((id) => ({ id })) as never];
  });
  assert.deepEqual(found(await check(copy)), []);
  const backwards = changed((from) => {
    from.rows.audit = [[...ids].reverse().map((id) => ({ id })) as never];
  });
  // Each but the first comes too early, save the two given twice that no key tells apart.
  assert.equal(found(await check(backwards)).length, ids.length - 3);
  const paired = changed((from) => {
    from.tables = from.tables.map((one) => (one.table === "audit" ? { ...one, key: ["a", "b"] } : one));
    from.rows.audit = [
      [
        { a: 1, b: 9 },
        { a: 2, b: 1 },
        { a: 2, b: 2 },
        { a: 2, b: 1 },
      ],
    ];
  });
  assert.equal(found(await check(paired)).length, 1);
});

test("each count the manifest states is held against what it lists", async () => {
  for (const item of ["tables", "pages", "rows", "rowsUnread", "markers", "files", "filesAbsent"]) {
    const wrong = changed((from) => {
      from.manifest = (manifest) => ({
        ...manifest,
        counts: { ...(manifest.counts as object), [item]: 99 },
      });
    });
    assert.deepEqual(found(await check(wrong)), [{ code: "counts_differ", at: { item } }]);
  }
});

// canon:hv0erp — An export carries its own manifest and is checked on both sides
test("a file's bytes are taken from the copy and held against its digest and size, a whole's from its parts in order", async () => {
  const copy = written(draft());
  const [first = "", second = ""] = ["The first half, ", "and the second."];
  const serving = (over: Record<string, string | null>) => ({
    file: (files: never, digest: never, offset: number) => {
      const text = over[digest];
      if (text === undefined) return copy.copy.file(files, digest, offset);
      return text === null
        ? lacks()
        : Promise.resolve({ ok: true as const, value: new TextEncoder().encode(text).subarray(offset, offset + 10) });
    },
  });
  const tampered = await check(copy, { copy: serving({ [sha256(LETTER)]: "The letter, as forged!!!" }) });
  assert.deepEqual(found(tampered), [{ code: "file_altered", at: captured(LETTER) }]);
  const missing = await check(copy, { copy: serving({ [sha256(LETTER)]: null }) });
  assert.deepEqual(found(missing), [{ code: "file_missing", at: captured(LETTER) }]);
  const half = await check(copy, { copy: serving({ [sha256(second)]: null }) });
  assert.deepEqual(found(half), [
    { code: "file_missing", at: captured(second) },
    { code: "file_missing", at: captured(WHOLE) },
  ]);
  const swapped = await check(copy, { copy: serving({ [sha256(first)]: second, [sha256(second)]: first }) });
  assert.equal(found(swapped).length, 3);
  const sized = changed((from) => {
    from.entries = (entries) =>
      entries.map((one) => (one.sha256 === sha256(LETTER) ? { ...one, size: Number(one.size) + 1 } : one));
  });
  assert.deepEqual(found(await check(sized)), [{ code: "file_altered", at: captured(LETTER) }]);
  let served = 0;
  const endless = await check(copy, {
    copy: {
      file: async () => {
        served += 1;
        return { ok: true, value: new Uint8Array(10) };
      },
    },
  });
  assert.deepEqual([codes(endless), served < 100], [["file_altered"], true], "a copy that never ends is not read on");
});

test("a file a row names must be listed; one the sender did not hold, or of another size than a row states, is a remark", async () => {
  const unlisted = changed((from) => {
    from.entries = (entries) => entries.filter((one) => one.sha256 !== sha256(LETTER));
  });
  assert.deepEqual(found(await check(unlisted)), [
    { code: "file_unlisted", at: at("files", { index: 0, ...captured(LETTER) }) },
  ]);
  const honest = changed((from) => {
    from.rows.files?.[0]?.push(said({ names: [file("lost"), file(LETTER, { size: 3 })] }));
    from.entries = (entries) => [...entries, { entry: "file", ...captured("lost"), holding: "absent", size: null }];
  });
  const verdict = await check(honest);
  assert.equal(verdict.verdict, "verified_with_remarks");
  assert.deepEqual(verdict.remarks.listed, [
    { code: "size_misstated", at: captured(LETTER) },
    { code: "absent_at_source", at: captured("lost") },
  ]);
  const claimed = changed((from) => {
    from.entries = (entries) =>
      entries.map((one) => (one.sha256 === sha256(WHOLE) ? { ...one, holding: "absent" } : one));
  });
  assert.equal((await check(claimed)).verdict, "verified_with_remarks", "said not to be held, though its parts are");
});

// canon:xvmk0h — A source's records are exempt from purge and never leak
test("a file no row names is found, but not where some row was not read, which may be the one that names it", async () => {
  const stray = (more: (from: Draft) => void = () => {}) =>
    changed((from) => {
      from.files[sha256("the giver")] = "the giver";
      more(from);
    });
  assert.deepEqual(found(await check(stray())), [{ code: "file_stray", at: captured("the giver") }]);
  const unread = stray((from) => {
    from.rows.files?.[0]?.push({ id: 2, said: "broken" });
  });
  assert.deepEqual(codes(await check(unread)), ["row_unreadable"]);
  const copy = stray();
  const page = await check(copy, {
    copy: { page: (one) => (one.entry === "page" && one.table === "audit" ? lacks() : copy.copy.page(one)) },
  });
  assert.deepEqual(codes(page), ["page_missing"]);
});

test("a text a row names is held by a row, under its own digest", async () => {
  const from = draft();
  const rows = from.rows.told?.[0] ?? [];
  const missing = changed((one) => {
    one.rows.told = [rows.slice(1), ...(from.rows.told ?? []).slice(1)];
  });
  assert.deepEqual(codes(await check(missing)), ["text_missing"]);
  const altered = changed((one) => {
    one.rows.told?.[0]?.push(said({ texts: [{ sha256: sha256("said"), text: "never said" }] }));
  });
  assert.deepEqual(found(await check(altered)), [
    { code: "text_altered", at: at("told", { index: 0, sha256: sha256("said") }) },
  ]);
});

// canon:hv0erp — An export carries its own manifest and is checked on both sides
test("an item's history is re-derived: a gap, a place held twice, a base not held or later, and a stand elsewhere each break it", async () => {
  const broken = {
    "a gap": [entry(1, null), entry(3, "1")],
    "its first entry missing": [entry(2, "1"), entry(3, "2")],
    "two entries in one place": [entry(1, null), entry(2, "1"), entry(2, "1", { entry: "2b" })],
    "an entry held twice": [entry(1, null), entry(1, null)],
    "a base not held": [entry(1, null), entry(2, "0")],
    "a base that is later": [entry(1, null), entry(2, "3"), entry(3, "2")],
    "a later entry over nothing": [entry(1, null), entry(2, null)],
    "a first entry over another": [entry(1, "2"), entry(2, "1")],
  };
  for (const [what, history] of Object.entries(broken)) {
    const copy = changed((from) => {
      from.rows.told?.[0]?.push(said({ history: history.map((one) => ({ ...one, item: "ITEM-2" })) }));
    });
    assert.deepEqual(found(await check(copy)), [{ code: "history_broken", at: at("told", { item: "ITEM-2" }) }], what);
  }
  const stands = changed((from) => {
    from.rows.told?.[0]?.push(said({ standsAt: [{ item: "ITEM-1", entry: "9" }] }));
  });
  assert.deepEqual(codes(await check(stands)), ["history_broken"]);
});

// canon:pz0s2d — A row removed as unlawful to hold is not exported; a marker travels in its place
test("a marker accounts for the history and the text of the row it stands for, and for nothing else", async () => {
  const marker = (table: string, key: object, more: object = {}) => ({
    owner: OWNER,
    table,
    key,
    ground: { ground: "unlawful_to_hold" },
    by: "ann",
    at: "2026-12-22T09:30:00.000Z",
    exportClass: "exported",
    project: null,
    ...more,
  });
  const torn = (markers: object[]) =>
    changed((from) => {
      const [first = [], ...rest] = from.rows.told ?? [];
      from.rows.told = [
        [
          said({ history: [entry(2, "1", { item: "ITEM-2" })] }),
          said({ names: [{ held: "text", sha256: sha256("removed"), size: null }] }),
          ...first,
        ],
        ...rest,
      ];
      from.markers = markers as never;
    });
  assert.deepEqual(codes(await check(torn([]))), ["text_missing", "history_broken"]);
  const item = marker("told", { item: "ITEM-2" });
  assert.deepEqual(codes(await check(torn([item]))), ["text_missing"]);
  const text = marker("told", { sha256: sha256("removed") });
  assert.equal((await check(torn([item, text]))).verdict, "verified");
  const told = changed((from) => {
    from.markers = [marker("secret", { id: 1 }), marker("audit", { id: 1 })] as never;
  });
  assert.deepEqual(found(await check(told)), [
    { code: "withheld_carried", at: at("secret") },
    { code: "table_misstated", at: at("audit") },
  ]);
});

test("while the copy cannot be read, by its own word or by failing, no verdict is given", async () => {
  const { copy, fingerprint } = written(draft());
  const unreadable = async () => ({ ok: false as const, code: "copy_unreadable" as const });
  const failing = () => Promise.reject(new Error("the disk"));
  for (const read of ["manifest", "part", "page", "file"] as const)
    for (const answer of [unreadable, failing]) {
      const given = { copy: { ...copy, [read]: answer }, readings: [READINGS], expects: null, fingerprint };
      assert.deepEqual(await verifyExport(given), { ok: false, code: "copy_unreadable" }, read);
    }
});

test("only so many findings are listed, and all are counted, with every remark beside them", async () => {
  const many = changed((from) => {
    from.rows.files?.[0]?.push(...Array.from({ length: FINDINGS_MAX + 5 }, (_, i) => ({ id: i + 2, said: "broken" })));
    from.tables.push({ scope: "head", owner: OWNER, table: "novel", carried: "none", class: "never" });
  });
  const verdict = await check(many);
  assert.ok("findings" in verdict);
  assert.deepEqual([verdict.findings.listed.length, verdict.findings.total], [FINDINGS_MAX, FINDINGS_MAX + 5]);
  assert.equal(verdict.remarks.total, 1);
});
