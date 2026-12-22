// A sealed week for the tests, made as a team's copy makes one but with `node:crypto` alone, so that a digest the
// package makes is judged against one it did not make. What would be random is drawn from a seed, so a pinned token
// stays a token over the same week.
import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import type { Id, Instant, Outcome, Sha256Hex, TeamSlug } from "@civicsmith/kernel-grammar";
import { type Opening, readWeek, type SealedWork, type SealPlace } from "../contract.ts";
import { TOKEN } from "./fixtures.ts";

export const hash = (text: string): Sha256Hex => createHash("sha256").update(text).digest("hex") as Sha256Hex;
export const b64 = (bytes: Uint8Array): string => Buffer.from(bytes).toString("base64");

export function value<T, C extends string>(outcome: Outcome<T, C>): T {
  if (!outcome.ok) assert.fail(`refused with ${outcome.code}`);
  return outcome.value;
}

/** Takes the digests at their places in a tree of 24 levels, and returns its root and each one's place. A branch with
 *  nothing under it is one digest of nothing in particular. */
export function treeOf(digests: ReadonlyMap<number, Sha256Hex>, seed: string) {
  const beside = new Map([...digests.keys()].map((at) => [at, [] as Sha256Hex[]]));
  let level = new Map(digests);
  for (let n = 0; n < 24; n++) {
    const above = new Map<number, Sha256Hex>();
    const at = (i: number): Sha256Hex => level.get(i) ?? hash(`${seed} empty ${n} ${i}`);
    for (const [place, path] of beside) path.push(at((place >> n) ^ 1));
    for (const i of level.keys()) {
      const left = i - (i % 2);
      above.set(i >> 1, hash(`civicsmith-seal-pair/1\n${at(left)}${at(left + 1)}`));
    }
    level = above;
  }
  const places = new Map<number, SealPlace>([...beside].map(([at, path]) => [at, { at, beside: path }]));
  return { root: level.get(0) as Sha256Hex, places };
}

export const record = (n: number): Id<string> => `DOC-2026-${String(n).padStart(4, "0")}-meeting-minutes` as Id<string>;

/** An opening of a project's week with that many lines, each opened, under a timestamp. */
export function sealed(lines: number, timestamp: Opening["timestamp"] = PINNED): Opening {
  const seed = `week of ${lines}`;
  const work = Array.from({ length: lines }, (_, n): SealedWork & { at: number } => ({
    record: record(n + 1),
    as: n % 2 === 0 ? "itself" : "cited",
    salt: hash(`${seed} salt ${n}`),
    // Each place is in its own part of the tree, so no two are one.
    at: n * 100_003 + 5,
  }));
  const tree = treeOf(
    new Map(
      work.map(({ record, as, salt, at }) => [
        at,
        hash(`civicsmith-seal-work/1\n{"as":"${as}","record":"${record}","salt":"${salt}"}`),
      ]),
    ),
    seed,
  );
  const project = "PROJ-2026-0a1b2c3d4e5f6a7b" as Id<string>;
  const salt = hash(`${seed} project salt`);
  const projectAt = 9_000_001;
  const week = treeOf(
    new Map([
      [projectAt, hash(`civicsmith-seal-project/1\n{"project":"${project}","root":"${tree.root}","salt":"${salt}"}`)],
      [77, hash(`${seed} another project`)],
    ]),
    `${seed} projects`,
  );
  return {
    format: "civicsmith-weekly-seal/1",
    case: "CASE-2027-0001-city-contracts" as Id<"CASE">,
    edition: 1,
    team: "example-team" as TeamSlug,
    week: value(readWeek("2026-W51")),
    part: 1,
    parts: 1,
    work: work.map(({ at, ...line }) => ({ ...line, place: tree.places.get(at) })) as unknown as Opening["work"],
    project: { project, root: tree.root, salt, place: week.places.get(projectAt) as SealPlace },
    root: week.root,
    timestamp,
  };
}

/** What a real authority's token says of `sealed(3)`. */
export const PINNED: Opening["timestamp"] = {
  service: "http://timestamp.example",
  states: TOKEN.states as Instant,
  token: TOKEN.base64,
};

// ---- tokens built field by field, for what a real authority would not sign ----

const tlv = (tag: number, ...parts: readonly (Uint8Array | readonly number[])[]): Uint8Array => {
  const body = Buffer.concat(parts.map((part) => Uint8Array.from(part)));
  const n = body.length;
  const length =
    n < 0x80
      ? [n]
      : n < 0x100
        ? [0x81, n]
        : n < 0x10000
          ? [0x82, n >> 8, n & 255]
          : [0x83, n >> 16, (n >> 8) & 255, n & 255];
  return Uint8Array.from([tag, ...length, ...body]);
};
const SHA256 = [0x60, 0x86, 0x48, 0x01, 0x65, 0x03, 0x04, 0x02, 0x01];
const SHA512 = [0x60, 0x86, 0x48, 0x01, 0x65, 0x03, 0x04, 0x02, 0x03];

/** A token over a digest, stating a time, unsigned, with that many further bytes where its certificates would be. */
export function tokenOver(digest: string, time: string, more = 0): Uint8Array {
  const algorithm = digest.length === 64 ? SHA256 : SHA512;
  const info = tlv(
    0x30,
    tlv(0x02, [1]),
    tlv(0x06, [0x2a]),
    tlv(0x30, tlv(0x30, tlv(0x06, algorithm)), tlv(0x04, Buffer.from(digest, "hex"))),
    tlv(0x02, [5]),
    tlv(0x18, Buffer.from(time)),
  );
  const content = tlv(
    0x30,
    tlv(0x06, [0x2a, 0x86, 0x48, 0x86, 0xf7, 0x0d, 0x01, 0x09, 0x10, 0x01, 0x04]),
    tlv(0xa0, tlv(0x04, info)),
  );
  return tlv(
    0x30,
    tlv(0x06, [0x2a, 0x86, 0x48, 0x86, 0xf7, 0x0d, 0x01, 0x07, 0x02]),
    tlv(0xa0, tlv(0x30, tlv(0x02, [3]), tlv(0x31), content, tlv(0xa0, new Uint8Array(more)))),
  );
}
