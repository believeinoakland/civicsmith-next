// The key a file is held under, and an upload as its owner keeps it.
import assert from "node:assert/strict";
import { test } from "node:test";
import { type Sha256Hex, sha256, startSha256 } from "@civicsmith/kernel-grammar";
import { FILE_PART_MIN, fileKey, parseFileUpload, parsePackageName, parseStoreName } from "../contract.ts";
import { refusedWith, value } from "./support.ts";

const team = value(parseStoreName("oakland-team"));
const digest = sha256("a budget");
const capture = value(parsePackageName("@civicsmith/intake-capture"));

// canon:t2p8sy — A binding names the instance being installed, never a name fixed in a file
// canon:ye16js — No instance shares another's file stores
test("a file's key is told apart by the team, by its kind, by the digest and, derived, by the package that keeps it", () => {
  const other = value(parseStoreName("another-team"));
  const keys = [
    fileKey(team, "captured", digest),
    fileKey(team, "published", digest),
    fileKey(other, "captured", digest),
    fileKey(team, "captured", sha256("another budget")),
    fileKey(team, "derived", digest, capture),
    fileKey(team, "derived", digest, value(parsePackageName("@civicsmith/slice-content"))),
  ];
  assert.equal(keys[4], `oakland-team/derived/intake-capture/${digest}`);
  assert.equal(keys[0], `oakland-team/captured/${digest}`);
  assert.equal(new Set(keys).size, keys.length);
});

test("a key is never made of a value that is no store's name, no kind, no digest or no package, nor a derived file's without one", () => {
  assert.throws(() => fileKey(team, "captured", "../published/x" as Sha256Hex), TypeError);
  assert.throws(() => fileKey(team, "drafts" as never, digest), TypeError);
  assert.throws(() => fileKey("a/b" as never, "captured", digest), TypeError);
  assert.throws(() => fileKey(team, "derived", digest, undefined as never), TypeError);
  assert.throws(() => fileKey(team, "derived", digest, "../captured" as never), TypeError);
  assert.throws(() => (fileKey as (...given: unknown[]) => string)(team, "captured", digest, capture), TypeError);
});

// The snapshot of the bytes an upload of this size would have been fed.
const hashOf = (size: number) => startSha256().update(new Uint8Array(size)).snapshot();

test("an upload is taken back as kept, and a value the store could not have made is refused", () => {
  const upload = {
    digest,
    size: FILE_PART_MIN + 3,
    parts: [
      { size: FILE_PART_MIN, tag: "one" },
      { size: 3, tag: "two" },
    ],
    hash: hashOf(FILE_PART_MIN + 3),
    upload: "upload-1",
  };
  assert.deepEqual(value(parseFileUpload(JSON.parse(JSON.stringify(upload)))), upload);
  const altered: unknown[] = [
    null,
    "upload-1",
    {},
    { ...upload, digest: "no digest" },
    { ...upload, size: 3 },
    { ...upload, hash: "no snapshot" },
    { ...upload, hash: startSha256().snapshot() },
    { ...upload, size: 0, parts: [] },
    { ...upload, upload: "" },
    { ...upload, parts: null },
    { ...upload, parts: [null] },
    { ...upload, parts: [{ size: FILE_PART_MIN, tag: 1 }] },
    { ...upload, size: 6, parts: [3, 3].map((size) => ({ size, tag: "short" })) },
  ];
  for (const value of altered) refusedWith(parseFileUpload(value), "upload_malformed", JSON.stringify(value));
});
