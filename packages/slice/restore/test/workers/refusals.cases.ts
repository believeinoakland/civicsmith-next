// What a restoration refuses: a caller who does not hold the root of trust, a copy that is not new, a manifest, a page
// or a file that is not the one listed, and whatever is given out of its turn.
import assert from "node:assert/strict";
import { canonicalJson } from "@civicsmith/kernel-grammar";
import { sql } from "@civicsmith/kernel-store";
import { toBase64 } from "@civicsmith/slice-export";
import { casesObject } from "@civicsmith/workers-test/cases";
import {
  beginRestoration,
  checkPage,
  checkSourcePage,
  completeRestoration,
  filesWanted,
  firstInChoices,
  giveFile,
  givePart,
  judgeCopy,
  letFirstIn,
  RESTORE_PACKAGE,
  RESTORE_RANGE_BYTES,
  readCopy,
  registerOwnerRebuild,
  registerRestoredReadings,
  restorationProgress,
  restoreUnready,
  writePage,
  writeSourcePage,
} from "../../contract.ts";
import {
  AUDIT,
  act,
  bytesOf,
  type Copy,
  digestOf,
  emptied,
  fill,
  fingerprintOf,
  Giver,
  LETTER,
  looked,
  PROBE,
  PROBE_READINGS,
  page,
  pkg,
  rebuildsCache,
  refusedWith,
  rewritten,
  store,
  taken,
  textOf,
  version,
  WHOLE,
  world,
  write,
  wrote,
} from "./support.ts";

const small = async (s: DurableObjectState, env: { readonly FILES: R2Bucket }, name: string): Promise<Copy> => {
  const old = await world(s, env, { name });
  await fill(old);
  const copy = await taken(old);
  await emptied(s);
  return copy;
};
const begin = (copy: Copy, more: object = {}) => ({
  manifest: textOf(copy),
  fingerprint: fingerprintOf(copy),
  reason: "The team has moved.",
  ...more,
});

export const Cases = casesObject({
  // canon:r1vgyv — A level 1 team's placement cannot be changed once its record is created; a team that must move makes a new copy by export and import
  // canon:xtkpkf — The operator's bearer token reaches the ops as the operator's class
  "only the holder of the root of trust puts a copy back; everyone else is refused before an argument is read": async (
    s,
    env,
  ) => {
    const w = await world(s, env);
    const ops = [
      readCopy,
      beginRestoration,
      givePart,
      checkPage,
      checkSourcePage,
      giveFile,
      filesWanted,
      judgeCopy,
      writePage,
      writeSourcePage,
      completeRestoration,
      restorationProgress,
      firstInChoices,
      letFirstIn,
    ];
    for (const op of ops)
      for (const who of ["admin", "member"] as const)
        refusedWith(await act(w, op as typeof judgeCopy, { nonsense: 1 }, who), "class_refused", who);
  },

  "arguments missing, of another type or more than asked are refused, and nothing goes on that was not begun": async (
    s,
    env,
  ) => {
    const w = await world(s, env);
    const place = { scope: "corpus", owner: null, table: null, index: 0, body: "" };
    const sealed = { part: 0, page: 0, body: "" };
    const file = { files: "captured", sha256: digestOf("x"), offset: 0, bytes: "" };
    for (const [op, args] of [
      [givePart, { part: 0, body: "" }],
      [checkPage, place],
      [writePage, place],
      [checkSourcePage, sealed],
      [writeSourcePage, sealed],
      [giveFile, file],
    ] as const) {
      const call = (given: unknown) => act(w, op as typeof givePart, given);
      refusedWith(await call(args), "restoration_unbegun");
      for (const wrong of [null, [], {}, { ...args, more: 1 }, { ...args, [Object.keys(args)[0] ?? ""]: 1.5 }])
        refusedWith(await call(wrong), "arguments_malformed", JSON.stringify(wrong));
    }
    for (const op of [judgeCopy, completeRestoration])
      refusedWith(await act(w, op as typeof judgeCopy), "restoration_unbegun");
    for (const op of [filesWanted, restorationProgress])
      refusedWith(await act(w, op as typeof filesWanted), "restoration_unbegun");
    refusedWith(await act(w, beginRestoration, { manifest: "{}", reason: "Why." }), "arguments_malformed");
    refusedWith(await act(w, readCopy, { manifest: {} }), "arguments_malformed");
  },

  // canon:hv0erp — An export carries its own manifest and is checked on both sides
  "a manifest that is none, of another form or a later kind, or not the one fingerprinted begins nothing": async (
    s,
    env,
  ) => {
    const copy = await small(s, env, "manifests");
    const w = await world(s, env, { name: "manifests-new" });
    const other = JSON.stringify({ form: 2, whatever: true });
    for (const [text, code] of [
      ["", "manifest_malformed"],
      ["{}", "manifest_malformed"],
      [` ${textOf(copy)}`, "manifest_malformed"],
      [other, "form_unknown"],
      [canonicalJson({ ...JSON.parse(textOf(copy)), kind: "sealed" }), "kind_unread"],
      [canonicalJson({ ...JSON.parse(textOf(copy)), kind: "complete" }), "manifest_malformed"],
    ] as const) {
      refusedWith(await act(w, beginRestoration, begin(copy, { manifest: text })), code);
      refusedWith(await act(w, readCopy, { manifest: text }), code);
    }
    refusedWith(await act(w, beginRestoration, begin(copy, { fingerprint: digestOf("another") })), "manifest_altered");
    for (const reason of ["", "  ", "x".repeat(1001)])
      refusedWith(await act(w, beginRestoration, begin(copy, { reason })), "reason_malformed");
    refusedWith(await act(w, restorationProgress), "restoration_unbegun");
  },

  // canon:r1vgyv — A level 1 team's placement cannot be changed once its record is created; a team that must move makes a new copy by export and import
  "a copy that holds a row, or that a restoration was written into, takes none": async (s, env) => {
    const copy = await small(s, env, "taken");
    const w = await world(s, env, { name: "taken-new" });
    write(w, sql`INSERT INTO ${AUDIT} (id, act) VALUES ('A-1', 'x')`);
    refusedWith(await act(w, beginRestoration, begin(copy)), "copy_not_empty");
    await emptied(s);
    const fresh = await world(s, env, { name: "taken-new" });
    const giver = new Giver(copy, fresh);
    await giver.checked();
    refusedWith(await act(fresh, beginRestoration, begin(copy)), "copy_not_empty", "once it is ready to be written");
    await giver.pages(writePage);
    await giver.complete();
    refusedWith(await act(fresh, beginRestoration, begin(copy)), "copy_not_empty");
  },

  // canon:j69h1r — An export carries every declared table by its export class, naming what travels without rows
  "nothing begins while a table's rows are not read, or a table rebuilt from others is not rebuilt": async (s, env) => {
    const copy = await small(s, env, "unready");
    const { bulk: _, ...tables } = PROBE_READINGS.tables;
    const w = await world(s, env, {
      name: "unready-new",
      readings: { ...PROBE_READINGS, tables },
      rebuilds: () => [{ owner: PROBE, tables: ["body"], inPart: ["secret", "head"], rebuild: () => null }],
    });
    assert.deepEqual(
      restoreUnready(w.restoring).map(({ owner, table, fault }) => [owner, table, fault]),
      [
        [PROBE, "bulk", "reading_unstated"],
        [PROBE, "cache", "rebuild_unstated"],
        [PROBE, "body", "rebuild_undeclared"],
        [PROBE, "head", "rebuild_undeclared"],
      ],
    );
    refusedWith(await act(w, beginRestoration, begin(copy)), "restore_unready");
    await emptied(s);
    const ready = await world(s, env, { name: "unready-new" });
    assert.deepEqual(restoreUnready(ready.restoring), []);
  },

  "each package registers its readings and its rebuild once, before the first call": async (s, env) => {
    const w = await world(s, env);
    refusedWith(registerRestoredReadings(w.restoring, PROBE_READINGS), "readings_registered");
    refusedWith(registerOwnerRebuild(w.restoring, rebuildsCache(w.probe)), "rebuild_registered");
    refusedWith(await act(w, restorationProgress), "restoration_unbegun");
    const other = pkg("slice-other");
    refusedWith(registerRestoredReadings(w.restoring, { ...PROBE_READINGS, owner: other }), "slot_closed");
    refusedWith(registerOwnerRebuild(w.restoring, { owner: other, tables: [], rebuild: () => null }), "slot_closed");
    assert.throws(() => restoreUnready({} as never), TypeError);
    assert.equal(RESTORE_PACKAGE.scope, "head");
  },

  // canon:p3qz7g — Exported rows travel in pages, each fingerprinted, fetched, checked and resumed alone
  "a part or a page is taken in its turn and only as the manifest has it, and one given again is answered alike":
    async (s, env) => {
      const old = await world(s, env, { name: "turns" });
      await fill(old);
      write(
        old,
        ...Array.from({ length: 1000 }, (_, i) =>
          version("DOC-2026-0004", i + 1, [["captured", digestOf(`f${i}`), null]]),
        ),
      );
      const copy = await taken(old);
      await emptied(s);
      assert.equal(copy.parts.length, 2);
      const w = await world(s, env, { name: "turns-new" });
      const giver = new Giver(copy, w);
      await giver.begin();
      const part = (n: number, body = copy.parts[n]) => act(w, givePart, { part: n, body });
      refusedWith(await part(1), "page_out_of_order");
      refusedWith(await part(0, copy.parts[1]), "part_fault");
      refusedWith(await act(w, checkPage, page(copy, "bulk")), "step_other");
      refusedWith(await act(w, judgeCopy), "step_other");
      assert.deepEqual(await wrote(w, givePart, { part: 0, body: copy.parts[0] }), { had: 1 });
      assert.deepEqual(await wrote(w, givePart, { part: 0, body: copy.parts[0] }), { had: 1 });
      assert.ok((await part(1)).ok);
      refusedWith(await part(2, ""), "step_other");
      refusedWith(await act(w, judgeCopy), "copy_incomplete");
      const bulk = page(copy, "bulk");
      for (const [change, code] of [
        [{ index: 1 }, "page_out_of_order"],
        [{ index: 9 }, "unlisted"],
        [{ table: "secret" }, "unlisted"],
        [{ scope: "nowhere" }, "unlisted"],
        [{ owner: null }, "unlisted"],
        [{ body: `${bulk.body} ` }, "page_altered"],
      ] as const)
        refusedWith(await act(w, checkPage, { ...bulk, ...change }), code, JSON.stringify(change).slice(0, 60));
      assert.deepEqual(await wrote(w, checkPage, bulk), { had: 1 });
      assert.deepEqual(await wrote(w, checkPage, { ...bulk, body: "not read" }), { had: 1 });
    },

  // canon:hv0erp — An export carries its own manifest and is checked on both sides
  "a page that is the one listed and is no page, or another's, is refused": async (s, env) => {
    const honest = await small(s, env, "bodies");
    const { sha256 } = await import("@civicsmith/kernel-grammar");
    for (const [change, code] of [
      [(body: string) => body.replace('"rows"', '"lines"'), "page_malformed"],
      [(body: string) => body.replace('"index":0', '"index":7'), "page_misplaced"],
    ] as const) {
      const body = change(page(honest, "head").body);
      const copy = rewritten(honest, {
        entries: (all) =>
          all.map((one) =>
            one.table === "head" ? { ...one, fingerprint: sha256(body), size: bytesOf(body).length } : one,
          ),
      });
      await emptied(s);
      const w = await world(s, env, { name: "bodies-new" });
      const giver = new Giver(copy, w);
      await giver.begin();
      await giver.parts();
      refusedWith(await act(w, checkPage, { ...page(honest, "head"), body }), code);
    }
  },

  "a page is written in its turn, and only as it was checked": async (s, env) => {
    const copy = await small(s, env, "written");
    const w = await world(s, env, { name: "written-new" });
    await new Giver(copy, w).checked();
    const [first, second] = [page(copy, "bulk"), page(copy, "bulk", 1)];
    refusedWith(await act(w, writePage, second), "page_out_of_order");
    refusedWith(await act(w, writePage, { ...first, body: second.body }), "page_altered");
    refusedWith(await act(w, writePage, { ...first, table: "cache" }), "unlisted");
    assert.deepEqual(await wrote(w, writePage, first), { had: 1 });
    assert.deepEqual(await wrote(w, writePage, first), { had: 1 });
    assert.deepEqual(await wrote(w, writePage, second), { had: 2 });
    assert.deepEqual(await wrote(w, checkPage, first), { had: 2 }, "all of it was checked");
  },

  // canon:hv0erp — An export carries its own manifest and is checked on both sides
  "a file is taken in ranges of one size and held only as its own bytes; altered, it is given again from its start":
    async (s, env) => {
      const old = await world(s, env, { name: "ranges" });
      const large = new Uint8Array(RESTORE_RANGE_BYTES + 5).fill(7);
      const digest = await store(old, large);
      const none = await store(old, new Uint8Array());
      write(
        old,
        version("DOC-2026-0001", 1, [
          ["captured", digest, large.length],
          ["captured", none, 0],
        ]),
      );
      const copy = await taken(old);
      await emptied(s);
      const w = await world(s, env, { name: "ranges-new" });
      const giver = new Giver(copy, w);
      await giver.begin();
      await giver.parts();
      const first = toBase64(large.subarray(0, RESTORE_RANGE_BYTES));
      const rest = toBase64(large.subarray(RESTORE_RANGE_BYTES));
      const give = (offset: number, bytes: string, sha256: string = digest, files = "captured") =>
        act(w, giveFile, { files, sha256, offset, bytes });
      refusedWith(await give(0, "", digestOf("elsewhere")), "unlisted");
      refusedWith(await give(0, first, digest, "published"), "unlisted");
      refusedWith(await give(0, rest), "range_other", "too short");
      refusedWith(await give(0, "not base64"), "range_other");
      refusedWith(await give(RESTORE_RANGE_BYTES, rest), "range_other", "ahead of its turn");
      assert.ok((await give(0, first)).ok);
      refusedWith(await give(0, first), "range_other", "behind its turn");
      const wanted = async () => (await looked(w, filesWanted)).files;
      assert.deepEqual(
        (await wanted()).find((one) => one.sha256 === digest),
        { files: "captured", sha256: digest, size: large.length, next: RESTORE_RANGE_BYTES },
      );
      refusedWith(await give(RESTORE_RANGE_BYTES, toBase64(new Uint8Array(5))), "file_altered");
      assert.equal((await wanted()).find((one) => one.sha256 === digest)?.next, 0);
      assert.ok((await give(0, first)).ok);
      const held = await give(RESTORE_RANGE_BYTES, rest);
      assert.deepEqual(held.ok ? held.value.written : held, { next: null });
      assert.ok((await give(0, "whatever")).ok, "one held is answered as held");
      assert.ok((await give(0, "", none)).ok, "a file of no bytes is one empty range");
      assert.deepEqual(await wanted(), []);
    },

  "a large file whose upload the bucket has dropped is given again from its start": async (s, env) => {
    const old = await world(s, env, { name: "lost" });
    const large = new Uint8Array(RESTORE_RANGE_BYTES + 5).fill(9);
    const digest = await store(old, large);
    write(old, version("DOC-2026-0001", 1, [["captured", digest, large.length]]));
    const copy = await taken(old);
    await emptied(s);
    const uploads: R2MultipartUpload[] = [];
    const files = new Proxy(env.FILES, {
      get: (bucket, name) => {
        const held = Reflect.get(bucket, name) as unknown;
        if (typeof held !== "function") return held;
        if (name !== "createMultipartUpload") return held.bind(bucket) as unknown;
        return async (key: string) => {
          const upload = await bucket.createMultipartUpload(key);
          uploads.push(upload);
          return upload;
        };
      },
    });
    const w = await world(s, env, { name: "lost-new", files });
    const giver = new Giver(copy, w);
    await giver.begin();
    await giver.parts();
    const give = (offset: number) => {
      const bytes = toBase64(large.subarray(offset, offset + RESTORE_RANGE_BYTES));
      return act(w, giveFile, { files: "captured", sha256: digest, offset, bytes });
    };
    assert.ok((await give(0)).ok);
    await uploads[0]?.abort();
    refusedWith(await give(RESTORE_RANGE_BYTES), "upload_lost");
    assert.deepEqual(
      (await looked(w, filesWanted)).files.map((one) => one.next),
      [0],
    );
    refusedWith(await give(RESTORE_RANGE_BYTES), "range_other", "it begins again");
    assert.ok((await give(0)).ok);
    const held = await give(RESTORE_RANGE_BYTES);
    assert.deepEqual(held.ok ? held.value.written : held, { next: null });
  },

  "a small file altered is refused, one held apart is not taken, and a bucket that fails leaves it to be given": async (
    s,
    env,
  ) => {
    const copy = await small(s, env, "small");
    let isDown = false;
    const files = new Proxy(env.FILES, {
      get: (bucket, name) => {
        const held = Reflect.get(bucket, name) as unknown;
        if (typeof held !== "function") return held;
        return (...args: unknown[]) =>
          isDown ? Promise.reject(new Error("down")) : (held as (...given: unknown[]) => unknown).apply(bucket, args);
      },
    });
    const w = await world(s, env, { name: "small-new", files });
    const giver = new Giver(copy, w);
    await giver.begin();
    await giver.parts();
    const give = (sha256: string, bytes: string) => act(w, giveFile, { files: "captured", sha256, offset: 0, bytes });
    refusedWith(await give(digestOf(LETTER), toBase64(bytesOf(LETTER.toUpperCase()))), "file_altered");
    refusedWith(await give(WHOLE, ""), "unlisted");
    isDown = true;
    refusedWith(await give(digestOf(LETTER), toBase64(bytesOf(LETTER))), "files_unavailable");
    isDown = false;
    await giver.files();
    await giver.pages();
    assert.equal((await wrote(w, judgeCopy)).verdict, null);
    assert.equal((await wrote(w, judgeCopy)).verdict, null);
    assert.equal((await wrote(w, judgeCopy)).verdict, null);
    isDown = true;
    refusedWith(await act(w, judgeCopy), "files_unavailable", "a file in parts cannot be read");
    isDown = false;
    assert.equal((await giver.judge()).verdict, "verified");
  },
});
