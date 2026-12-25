// The archives of a case file: written by the consumer after the case is public, whatever stops it, and what an order
// withholds of them.
import assert from "node:assert/strict";
import { readContainer, readPart } from "@civicsmith/found-formats-container";
import { readBounds } from "@civicsmith/found-runtime-limits";
import { type Id, type Sha256Hex, sha256 } from "@civicsmith/kernel-grammar";
import { fire, heal } from "@civicsmith/kernel-scheduler";
import { fileKey, parseStoreName } from "@civicsmith/kernel-store";
import { MANIFEST_PATH, partDigest, readManifest, writeManifest } from "@civicsmith/slice-case-judging";
import { casesObject } from "@civicsmith/workers-test/cases";
import {
  armCaseFiles,
  CASE_PART_BYTES,
  type CaseArchives,
  caseFileOf,
  movesAfter,
  publishedEdition,
  publishedFileSize,
  readPublishedFile,
  whereIs,
} from "../../contract.ts";
import {
  at,
  caseOf,
  contentLeg,
  DAY,
  document,
  file,
  finding,
  LEASE,
  MINUTES,
  newCase,
  now,
  order,
  place,
  publish,
  refused,
  revised,
  runCaseFiles,
  unseal,
  value,
  type World,
  world,
} from "./support.ts";

const archives = (w: World, of: Id<"CASE">, edition = 1): CaseArchives =>
  value(caseFileOf(w.publication, at(of, edition))).archives;

const written = (w: World, of: Id<"CASE">) => {
  const its = archives(w, of);
  assert.ok(its.state === "written", its.state);
  return its.parts;
};

/** Every byte of a published file, a range at a time. */
async function bytesAt(w: World, digest: Sha256Hex): Promise<Uint8Array> {
  const size = value(publishedFileSize(w.publication, digest));
  const bytes = new Uint8Array(size);
  for (let offset = 0; offset < size; offset += 4_000_000)
    bytes.set(value(await readPublishedFile(w.publication, digest, { offset, length: 4_000_000 })).bytes, offset);
  assert.equal(sha256(bytes), digest);
  return bytes;
}

/** Asserts that the archives hold the manifest and every file it lists, each in its part, and nothing else. */
async function sound(w: World, of: Id<"CASE">): Promise<void> {
  const { manifest } = value(caseFileOf(w.publication, at(of)));
  const parts = written(w, of);
  assert.equal(parts.length, manifest.parts.length);
  for (const [i, { sha256: digest, bytes }] of parts.entries()) {
    const archive = await bytesAt(w, digest);
    assert.equal(archive.length, bytes);
    const container = readContainer(archive);
    assert.ok("entries" in container, JSON.stringify(container));
    const files = manifest.files.filter(({ part }) => part === i + 1);
    const names = container.entries.map((entry) => String(entry.name));
    assert.deepEqual(names, [MANIFEST_PATH, ...files.map(({ path }) => path)]);
    for (const name of names) {
      const read = await readPart(archive, container, name);
      assert.ok("bytes" in read, name);
      const listed = files.find(({ path }) => path === name);
      if (listed === undefined) assert.equal(new TextDecoder().decode(read.bytes), writeManifest(manifest));
      else assert.equal(sha256(read.bytes), listed.sha256, name);
    }
    // Stored whole and dated the first day the format has, so nothing of when it was made is in it.
    assert.deepEqual([...archive.slice(8, 14)], [0, 0, 0, 0, 0x21, 0]);
  }
}

/** A bucket that fails at the calls a case says, counted from one. */
function failing(env: { readonly FILES: R2Bucket }, fails: (call: number) => boolean): R2Bucket {
  let calls = 0;
  const wrap = <T extends object>(target: T): T =>
    new Proxy(target, {
      get(its, name) {
        const found = Reflect.get(its, name) as unknown;
        if (typeof found !== "function") return found;
        return async (...given: unknown[]) => {
          if (fails(++calls)) throw new Error("the bucket is down");
          const answer = (await Reflect.apply(found, its, given)) as unknown;
          return name === "createMultipartUpload" ? wrap(answer as object) : answer;
        };
      },
    });
  const bucket = wrap(env.FILES);
  return new Proxy(bucket, {
    get: (its, name) =>
      // Taking up an upload is no call to the bucket.
      name === "resumeMultipartUpload"
        ? (key: string, id: string) => wrap(env.FILES.resumeMultipartUpload(key, id))
        : Reflect.get(its, name),
  });
}

const big = (n: number): Sha256Hex => file(`a file of megabytes ${n} ${"harbor ".repeat(800_000)}`);

/** A case with a file larger than is read at once. */
const heavy = (of: Id<"CASE">) => {
  const memo = big(1);
  return caseOf(of, {
    chain: [finding({ legs: [...finding().legs, contentLeg(memo, "INFO-2026-0004-memo", "Skip the vote.")] })],
    materials: [...caseOf(of).materials, document(memo, "INFO-2026-0004-memo", { text: LEASE })],
  });
};

export const Cases = casesObject({
  // canon:m6fqwb — A large case file is split into fingerprinted parts, never trimmed
  // canon:9pt351 — An act that creates work for a consumer leaves the alarm armed at that consumer's wake
  "the archives are written after, the case is whole meanwhile, and then no alarm is asked for": async (state, env) => {
    const w = await world(state, env);
    assert.equal(await armCaseFiles(w.publication), null);
    const of = newCase(w);
    const { publishedAt } = await publish(w, heavy(of));
    assert.deepEqual(archives(w, of), { state: "being_written" });
    assert.ok((await readPublishedFile(w.publication, MINUTES, { offset: 0, length: 9 })).ok);
    assert.equal(await armCaseFiles(w.publication), publishedAt);
    await runCaseFiles(w);
    await sound(w, of);
    const [part] = written(w, of);
    assert.ok(part !== undefined);
    assert.deepEqual(value(whereIs(w.publication, part.sha256)), [{ at: at(of), archive: 1 }]);
    assert.deepEqual(
      movesAfter(w.publication, null, 9).items.flatMap((move) =>
        move.happened === "case_file" ? [[move.edition, move.archives]] : [],
      ),
      [[1, "written"]],
    );
    assert.equal(await armCaseFiles(w.publication), null);
    assert.equal((await fire(w.scheduler)).next, null);
  },

  // canon:8v5qqb — The watchdog, and healing the alarm on a request
  "an edition nobody armed the alarm for is found at the next request": async (state, env) => {
    const w = await world(state, env);
    const of = newCase(w);
    await publish(w, caseOf(of));
    w.clock.advance(10_000);
    assert.equal(await heal(w.scheduler), now(w));
    await runCaseFiles(w);
    await sound(w, of);
  },

  // canon:5mwm51 — Recovery from interruption, and overlapping runs
  "stopped at any call to the bucket, and run twice at once, it still ends with one sound set of archives": async (
    state,
    env,
  ) => {
    let begun = 0;
    let failed = 0;
    // Once the case is public, every seventh call fails.
    const w = await world(
      state,
      env,
      failing(env, (call) => begun > 0 && (call - begun) % 7 === 0 && ++failed > 0),
    );
    const [one, two] = [newCase(w), newCase(w)];
    await publish(w, heavy(one));
    w.clock.advance(1_000);
    await publish(w, caseOf(two, {}, [{ key: "lease", edition: 2 }]));
    begun = 1;
    for (let i = 0; i < 60; i++) {
      await Promise.all([fire(w.scheduler), fire(w.scheduler)]);
      w.clock.advance(60 * 60_000);
    }
    assert.ok(failed > 3);
    begun = 0;
    await sound(w, one);
    await sound(w, two);
    const told = movesAfter(w.publication, null, 50).items.filter((move) => move.happened === "case_file");
    assert.equal(told.length, 2);
  },

  // canon:m6fqwb — A large case file is split into fingerprinted parts, never trimmed
  // canon:5mwm51 — Recovery from interruption, and overlapping runs
  "a case file of several parts has an archive for each, in order, wherever the writing is stopped": async (
    state,
    env,
  ) => {
    let begun = 0;
    const stoppedIn = new Set<number>();
    // Every ninth call fails, and a run does so many pieces, so the work is taken up again in most parts.
    const bucket = failing(env, (call) => begun > 0 && (call - begun) % 9 === 0);
    const w = await world(state, env, bucket, { bytes: 40_000, files: 3 });
    const of = newCase(w);
    await publish(w, heavy(of));
    const { manifest } = value(caseFileOf(w.publication, at(of)));
    assert.ok(manifest.parts.length >= 5, String(manifest.parts.length));
    begun = 1;
    for (let i = 0; i < 80; i++) {
      await fire(w.scheduler);
      w.clock.advance(60 * 60_000);
      const [row] = state.storage.sql
        .exec("SELECT name FROM sqlite_master WHERE type = 'table' AND name LIKE '%archiving'")
        .toArray()
        .flatMap(({ name }) => state.storage.sql.exec(`SELECT step FROM "${String(name)}"`).toArray());
      if (typeof row?.["step"] === "string") stoppedIn.add((JSON.parse(row["step"]) as { part: number }).part);
    }
    begun = 0;
    assert.ok(
      [...stoppedIn].some((part) => part > 1),
      JSON.stringify([...stoppedIn]),
    );
    await sound(w, of);
    for (const [i, { sha256: digest }] of written(w, of).entries())
      assert.deepEqual(value(whereIs(w.publication, digest)), [{ at: at(of), archive: i + 1 }]);
  },

  "a failure is tried again after longer and longer": async (state, env) => {
    let down = false;
    const w = await world(
      state,
      env,
      failing(env, () => down),
    );
    const of = newCase(w);
    await publish(w, caseOf(of));
    down = true;
    const waits: number[] = [];
    for (let i = 0; i < 12; i++) {
      const { next } = await fire(w.scheduler);
      assert.ok(next !== null);
      const wait = Date.parse(next) - w.clock.now();
      waits.push(wait / 1_000);
      w.clock.advance(wait);
    }
    assert.deepEqual(waits, [15, 30, 60, 120, 240, 480, 960, 1920, 3600, 3600, 3600, 3600]);
    assert.deepEqual(archives(w, of), { state: "being_written" });
    down = false;
    await runCaseFiles(w);
    await sound(w, of);
  },

  // canon:9wmqq4 — A refusal by the system is never shown to a reader as a negative finding about the case
  "a file gone from the store stops the archives, says which, and leaves the case readable": async (state, env) => {
    const w = await world(state, env);
    const [of, other] = [newCase(w), newCase(w)];
    await publish(w, heavy(of));
    await publish(w, caseOf(other, {}, [{ key: "lease", edition: 2 }]));
    const lost = big(1);
    await env.FILES.delete(fileKey(value(parseStoreName(w.name)), "published", lost));
    await runCaseFiles(w);
    assert.deepEqual(archives(w, of), { state: "stopped", lost });
    await sound(w, other);
    refused(await readPublishedFile(w.publication, lost, { offset: 0, length: 1 }), "file_lost");
    assert.equal(value(publishedFileSize(w.publication, lost)), 5_600_000 + "a file of megabytes 1 ".length);
    assert.equal(value(publishedEdition(w.publication, at(of))).document.shown, "whole");
    assert.equal(await armCaseFiles(w.publication), null);
    assert.ok(
      movesAfter(w.publication, null, 9).items.some(
        (move) => move.happened === "case_file" && move.archives === "stopped",
      ),
    );
  },

  // canon:18rb1g — The marker that says a piece of work is complete is written last
  "a file gone while an archive of it is under way leaves no part of that archive in the store": async (state, env) => {
    const memo = big(1);
    let abandoned = 0;
    let key = "";
    // The first part put finds the bucket down, and the file is gone by the next run.
    const upload = (its: R2MultipartUpload): R2MultipartUpload =>
      new Proxy(its, {
        get(target, name) {
          if (name === "uploadPart")
            return async () => {
              await env.FILES.delete(key);
              throw new Error("the bucket is down");
            };
          if (name === "abort")
            return async () => {
              abandoned++;
              await target.abort();
            };
          const found = Reflect.get(target, name) as unknown;
          return typeof found === "function" ? found.bind(target) : found;
        },
      });
    const bucket = new Proxy(env.FILES, {
      get(its, name) {
        if (key !== "" && name === "createMultipartUpload")
          return async (at: string) => upload(await its.createMultipartUpload(at));
        if (key !== "" && name === "resumeMultipartUpload")
          return (at: string, id: string) => upload(its.resumeMultipartUpload(at, id));
        const found = Reflect.get(its, name) as unknown;
        return typeof found === "function" ? found.bind(its) : found;
      },
    });
    const w = await world(state, env, bucket);
    const of = newCase(w);
    await publish(w, heavy(of));
    key = fileKey(value(parseStoreName(w.name)), "published", memo);
    await fire(w.scheduler);
    assert.deepEqual([archives(w, of), abandoned], [{ state: "being_written" }, 0]);
    w.clock.advance(DAY);
    await fire(w.scheduler);
    assert.deepEqual([archives(w, of), abandoned], [{ state: "stopped", lost: memo }, 1]);
  },

  // canon:t5w5rx — What a court order names is no longer shown in any edition or docket that carries it, and each says that an order did it
  "an archive is withheld while an order withholds anything in it, and is written all the same": async (state, env) => {
    const w = await world(state, env);
    const [of, other] = [newCase(w), newCase(w)];
    await publish(w, caseOf(of));
    await publish(w, caseOf(other));
    const by = { case: of, entry: await place(w, of, order("seal", [{ part: "material", material: MINUTES }])) };
    await runCaseFiles(w);
    const all = [...written(w, of), ...written(w, other)].map((part) => part.sha256);
    assert.equal(new Set(all).size, 2);
    for (const digest of all) {
      refused(whereIs(w.publication, digest), "file_withheld", { order: by });
      refused(await readPublishedFile(w.publication, digest, { offset: 0, length: 1 }), "file_withheld", { order: by });
    }
    await place(w, of, unseal(by.entry));
    await sound(w, of);
    // A field of one case's own alone reaches that case's archive and no other.
    const own = {
      case: of,
      entry: await place(w, of, order("seal", [{ part: "field", edition: 1, at: "preparedAt" }])),
    };
    refused(whereIs(w.publication, all[0] ?? MINUTES), "file_withheld", { order: own });
    assert.ok(whereIs(w.publication, all[1] ?? MINUTES).ok);
    w.clock.advance(1_000);
    assert.ok(revised(w, of).previous !== null);
  },

  // canon:m6fqwb — A large case file is split into fingerprinted parts, never trimmed
  // canon:w55c14 — Archives are opened automatically on capture, within published limits: 500 MB uploaded, 2 GB unpacked; ZIP, TAR, GZ and 7z, not RAR
  "a case file past a part's size goes on in the next, in path order, and a larger file has a part to itself": async (
    state,
    env,
  ) => {
    // The bucket says how large each file is, so a small one stands for a large one.
    const sizes = new Map<string, number>();
    const bucket = new Proxy(env.FILES, {
      get: (its, name) =>
        name === "head"
          ? async (key: string) => {
              const head = await its.head(key);
              const size = sizes.get(key.split("/").at(-1) ?? "");
              return head === null || size === undefined ? head : { size };
            }
          : (Reflect.get(its, name) as (...given: unknown[]) => unknown).bind(its),
    });
    const w = await world(state, env, bucket);
    const of = newCase(w);
    const memos = [1, 2, 3].map((n) => file(`a memo standing for a large one ${n}`));
    const doc = caseOf(of, {
      chain: [
        finding({
          legs: [
            ...finding().legs,
            ...memos.map((memo, n) => contentLeg(memo, `INFO-2026-001${n}-large-memo`, `Page ${n}.`)),
          ],
        }),
      ],
      materials: [
        ...caseOf(of).materials,
        ...memos.map((memo, n) => document(memo, `INFO-2026-001${n}-large-memo`, { text: LEASE })),
      ],
    });
    const [first, second, third] = [...memos].sort();
    assert.ok(first !== undefined && second !== undefined && third !== undefined);
    sizes.set(first, CASE_PART_BYTES + 1);
    sizes.set(second, CASE_PART_BYTES - 10_000);
    sizes.set(third, 20_000);
    await publish(w, doc);
    const { manifest } = value(caseFileOf(w.publication, at(of)));
    assert.ok(readManifest(writeManifest(manifest)).ok);
    const parts = manifest.parts.map((_, i) => manifest.files.filter(({ part }) => part === i + 1));
    assert.equal(parts.flat().length, manifest.files.length);
    for (const [i, files] of parts.entries()) {
      const bytes = files.reduce((sum, its) => sum + its.bytes, 0);
      assert.ok(files.length === 1 || bytes <= CASE_PART_BYTES);
      assert.deepEqual(manifest.parts[i], partDigest(files));
    }
    const partOf = (digest: Sha256Hex) => manifest.files.find((its) => its.sha256 === digest)?.part ?? 0;
    assert.equal(parts[partOf(first) - 1]?.length, 1);
    assert.ok(partOf(third) > partOf(second));
    // A part, with its manifest and what an archive says of each file, stays within what a team takes in.
    const { archive } = readBounds;
    const beside = 8 * 1024 * 1024 + 10_000 * 2 * (256 + 46);
    assert.ok(CASE_PART_BYTES + beside <= archive.uploaded_bytes.standard);
  },
});
