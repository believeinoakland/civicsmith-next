// Opening a case file: its parts, the files supplied beside them, and every refusal.
import assert from "node:assert/strict";
import { test } from "node:test";
import { sha256 } from "@civicsmith/kernel-grammar";
import { CASE_LIMITS, writeCaseDocument } from "@civicsmith/slice-case-document";
import { MANIFEST_PATH, writeManifest } from "@civicsmith/slice-case-judging";
import { type OpenCaseFile, openCaseFile } from "../contract.ts";
import {
  APPROVED,
  at,
  caseOf,
  digest,
  LEASE,
  MINUTES,
  OWNER,
  opened,
  pack,
  partsOf,
  tampered,
  utf8,
  zip,
} from "./support.ts";

const DOCUMENT = at({ is: "case_document" });
const ORIGINAL = at({ is: "original", material: MINUTES });
const TEXT = at({ is: "extracted_text", material: MINUTES });
const sound = await pack(caseOf());
const [whole] = sound.parts as readonly [Uint8Array];
const split = await pack(caseOf(), { partOf: (path) => (path.startsWith("materials/") ? 2 : 1) });

async function read(open: OpenCaseFile, path: string) {
  const { chunks, done } = open.file(path);
  const bytes: Uint8Array[] = [];
  for await (const chunk of chunks) bytes.push(chunk.slice());
  return { bytes: Buffer.concat(bytes), done: await done };
}
const refusal = async (parts: readonly Uint8Array[]) => {
  const answer = await openCaseFile(parts, []);
  assert.ok(!answer.ok);
  return answer;
};

// canon:m6fqwb — A large case file is split into fingerprinted parts, never trimmed
test("parts given in any order open as one case, and each listed file is read from the part that holds it", async () => {
  assert.equal(split.parts.length, 2);
  const open = await opened([...split.parts].reverse());
  assert.equal(open.manifestSha256, sha256(writeManifest(split.manifest)));
  assert.equal(open.documentSha256, split.manifest.document);
  assert.equal(open.document.title, "The harbor lease");
  assert.deepEqual(
    open.parts,
    [0, 1].map((given) => ({ given, state: "read", extra: [], unreadable: [] })),
  );
  for (const [path, bytes] of split.files) {
    const got = await read(open, path);
    assert.deepEqual(got.done, {
      ok: true,
      value: { sha256: digest(bytes), bytes: bytes.length, otherCopies: [] },
    });
    assert.ok(Buffer.from(bytes).equals(got.bytes), path);
  }
});

test("a part left out does not keep the rest from opening, and its files are said to be missing", async () => {
  const [first] = split.parts as readonly [Uint8Array, Uint8Array];
  const open = await opened([first]);
  assert.deepEqual((await read(open, ORIGINAL)).done, { ok: false, code: "file_missing" });
  assert.deepEqual((await read(open, "materials/none")).done, { ok: false, code: "file_not_listed" });
});

test("an archive read by ranges opens as one held whole does, and one whose ranges fail is unreadable", async () => {
  const ranges = { size: whole.length, read: async (from: number, n: number) => whole.subarray(from, from + n) };
  const open = await openCaseFile([ranges], [ranges]);
  assert.ok(open.ok);
  assert.deepEqual(open.value.supplied, [digest(whole)]);
  const broken = { size: whole.length, read: () => Promise.reject(new Error("gone")) };
  const answer = await openCaseFile([whole, broken], [broken]);
  assert.ok(answer.ok);
  assert.deepEqual(answer.value.parts[1], { given: 1, state: "unreadable", why: "source-unreadable" });
  // canon:9wmqq4 — A refusal by the system is never shown to a reader as a negative finding about the case
  assert.deepEqual(answer.value.unused, [{ given: 0, why: "source-unreadable" }]);
});

test("a file left before its end is read on, so what it was is still told, and it is yielded once", async () => {
  const open = await opened([whole]);
  const { chunks, done } = open.file(ORIGINAL);
  for await (const _ of chunks) break;
  assert.ok((await done).ok);
  for await (const _ of chunks) assert.fail("a second reading yields nothing");
});

// canon:kr2j97 — Code is safe for Workers: no state between requests, no lost promises, clock and randomness passed in
test("a file closed before its first bytes are asked for is told all the same, from an archive or supplied", async () => {
  const [lacking] = tampered(sound, { [ORIGINAL]: null }) as readonly [Uint8Array];
  for (const open of [await opened([whole]), await opened([lacking], [utf8("%PDF the minutes")])]) {
    const { chunks, done } = open.file(ORIGINAL);
    await chunks[Symbol.asyncIterator]().return?.();
    const end = await done;
    assert.ok(end.ok);
    assert.equal(end.value.sha256, MINUTES);
    for await (const _ of chunks) assert.fail("a closed reading yields nothing");
  }
});

// ---- copies ----

test("an altered file is refused with the digest of what was yielded; a good copy mends it, and the other is named", async () => {
  const damaged = tampered(sound, { [ORIGINAL]: "%PDF other minutes" });
  const alone = await read(await opened(damaged), ORIGINAL);
  assert.deepEqual(alone.done, { ok: false, code: "file_altered", sha256: digest("%PDF other minutes") });
  assert.equal(alone.bytes.toString(), "%PDF other minutes");

  for (const parts of [
    [...damaged, whole],
    [whole, ...damaged],
  ]) {
    const both = await read(await opened(parts), ORIGINAL);
    assert.ok(both.done.ok);
    assert.equal(both.done.value.sha256, MINUTES);
    assert.deepEqual(both.done.value.otherCopies, [parts[0] === whole ? 1 : 0]);
    assert.equal(both.bytes.toString(), "%PDF the minutes");
  }
  const supplied = await opened(damaged, [utf8("%PDF the minutes")]);
  const mended = await read(supplied, ORIGINAL);
  assert.ok(mended.done.ok);
  assert.deepEqual(mended.done.value.otherCopies, [0]);
  assert.deepEqual(supplied.unused, []);
});

test("a file the archive cannot give whole is unreadable, never altered, and is named with why", async () => {
  const members = [
    { name: MANIFEST_PATH, bytes: utf8(writeManifest(sound.manifest)) },
    ...[...sound.files].map(([name, bytes]) => ({ name, bytes, ...(name === ORIGINAL ? { crc: 7 } : {}) })),
  ];
  const got = await read(await opened([zip(members)]), ORIGINAL);
  assert.deepEqual(got.done, { ok: false, code: "file_unreadable", why: "crc-mismatch", given: 0 });
});

test("a damaged copy is named by the archive it is in, and opening alone does not find it", async () => {
  const [first, second] = split.parts as readonly [Uint8Array, Uint8Array];
  const damaged = zip([{ name: ORIGINAL, bytes: utf8("%PDF the minutes"), crc: 7 }]);
  const [, lacking] = tampered(split, { [ORIGINAL]: null }) as readonly [Uint8Array, Uint8Array];
  const open = await opened([first, lacking, damaged]);
  const refused = { ok: false, code: "file_unreadable", why: "crc-mismatch", given: 2 };
  assert.deepEqual((await read(open, ORIGINAL)).done, refused);
  assert.ok(open.parts.every((part) => part.state === "read" && part.unreadable.length === 0));
  const mended = await read(await opened([first, second, damaged]), ORIGINAL);
  assert.ok(mended.done.ok);
  assert.deepEqual(mended.done.value.otherCopies, [2]);
});

// canon:9wmqq4 — A refusal by the system is never shown to a reader as a negative finding about the case
test("an entry that is encrypted, a link, stated two ways, or past the limits is unreadable as that, and a directory is no file", async () => {
  const packedAs = (is?: "encrypted" | "symlink" | "ambiguous" | "inflated") =>
    zip([
      { name: MANIFEST_PATH, bytes: utf8(writeManifest(sound.manifest)) },
      ...[...sound.files].map(([name, bytes]) => ({
        ...{ name, bytes },
        ...(name === ORIGINAL && is !== undefined ? { is } : {}),
      })),
    ]);
  const cases = [
    ["encrypted", "member-encrypted"],
    ["symlink", "symlink"],
    ["ambiguous", "member-ambiguous"],
    ["inflated", "over-limit"],
  ] as const;
  for (const [is, why] of cases) {
    const open = await opened([packedAs(is)]);
    assert.deepEqual(open.parts[0], { given: 0, state: "read", extra: [], unreadable: [{ path: ORIGINAL, why }] });
    const { done } = await read(open, ORIGINAL);
    assert.deepEqual(done, { ok: false, code: "file_unreadable", why, given: 0 });
  }
  // A directory's name is never a file's, so it is an entry beside the case.
  const beside = zip([{ name: "materials/", bytes: new Uint8Array() }]);
  const open = await opened([whole, beside]);
  assert.deepEqual(open.parts[1], {
    given: 1,
    state: "read",
    extra: [{ name: "materials/", raw: Buffer.from("materials/").toString("hex") }],
    unreadable: [],
  });
});

test("an archive of more entries than one may hold is not read, and is said to be past the limits", async () => {
  const manifest = { name: MANIFEST_PATH, bytes: utf8(writeManifest(sound.manifest)) };
  const many = (count: number) =>
    zip([manifest, ...Array.from({ length: count }, (_, n) => ({ name: `${n}`, bytes: new Uint8Array() }))]);
  const { code, parts } = await refusal([many(10_000)]);
  assert.deepEqual([code, parts], ["not_a_case_file", [{ given: 0, state: "unreadable", why: "over-limit" }]]);
  assert.equal((await opened([whole, many(9_999)])).parts[1]?.state, "read");
});

test("a supplied file is known by its bytes: a missing file, the original of what is not included, or nothing", async () => {
  const open = await opened(tampered(sound, { [ORIGINAL]: null, [TEXT]: null }), [
    utf8("nothing the case names"),
    utf8("%PDF the minutes"),
  ]);
  assert.deepEqual(open.unused, [{ given: 0, why: "matches_nothing" }]);
  assert.ok((await read(open, ORIGINAL)).done.ok);
  assert.deepEqual((await read(open, TEXT)).done, { ok: false, code: "file_missing" });
});

// ---- the archives ----

test("an entry the manifest does not list is named, by its bytes where its name is no text, and changes nothing", async () => {
  const name = Uint8Array.from([0xff, 0xfe]);
  const extra = zip([
    { name: MANIFEST_PATH, bytes: utf8(writeManifest(sound.manifest)) },
    { name: "../../etc/passwd", bytes: utf8("x") },
    { name, bytes: utf8("y") },
  ]);
  const open = await opened([whole, extra]);
  assert.deepEqual(open.parts[1], {
    given: 1,
    state: "read",
    extra: [
      { name: "../../etc/passwd", raw: Buffer.from("../../etc/passwd").toString("hex") },
      { name: null, raw: "fffe" },
    ],
    unreadable: [],
  });
});

// canon:k90vzg — Each finding is confirmed on import by recreating it from the case file
test("an archive with two entries of one name is not read, whichever of them is the case's", async () => {
  const member = { name: MANIFEST_PATH, bytes: utf8(writeManifest(sound.manifest)) };
  const twice = zip([member, { name: ORIGINAL, bytes: utf8("a") }, { name: ORIGINAL, bytes: utf8("b") }]);
  const open = await opened([twice, whole]);
  assert.deepEqual(open.parts[0], { given: 0, state: "unreadable", why: "path_repeated" });
  assert.ok((await read(open, ORIGINAL)).done.ok);
});

test("what was given is told by its digest: the same files give one, and any other file, or order, another", async () => {
  const given = async (parts: readonly Uint8Array[], supplied: readonly Uint8Array[] = []) =>
    (await opened(parts, supplied)).given;
  const first = await given([whole]);
  assert.equal(await given([whole]), first);
  const others = await Promise.all([
    given([whole, whole]),
    given([whole], [utf8("x")]),
    given([whole], [utf8("y")]),
    given(tampered(sound, { [ORIGINAL]: "%PDF other minutes" })),
    given([whole, utf8("no archive")]),
  ]);
  assert.equal(new Set([first, ...others]).size, 6);
  assert.notEqual(await given([...split.parts]), await given([...split.parts].reverse()));
});

// ---- refusals ----

test("archives with no manifest are no case file, and those of two editions are several", async () => {
  for (const parts of [[], [utf8("not an archive")], [zip([{ name: "a.txt", bytes: utf8("a") }])]])
    assert.equal((await refusal(parts)).code, "not_a_case_file");
  const second = await pack(caseOf({ title: "The other lease" }));
  assert.equal((await refusal([whole, ...second.parts])).code, "several_case_files");
  const damaged = zip([{ name: MANIFEST_PATH, bytes: utf8(writeManifest(sound.manifest)), crc: 1 }]);
  const { code, parts } = await refusal([damaged]);
  assert.equal(code, "not_a_case_file");
  assert.deepEqual(parts, [
    { given: 0, state: "read", extra: [], unreadable: [{ path: MANIFEST_PATH, why: "crc-mismatch" }] },
  ]);
});

test("a manifest is refused for its format, its size or its form, and named by the field", async () => {
  const under = (text: string | Uint8Array) =>
    refusal([zip([{ name: MANIFEST_PATH, bytes: typeof text === "string" ? utf8(text) : text }])]);
  const written = writeManifest(sound.manifest);
  const later = await under(written.replace("civicsmith-case/1", "civicsmith-case/9"));
  assert.deepEqual([later.code, "of" in later && later.of], ["case_format_unknown", "manifest"]);
  assert.equal("names" in later && later.names, "civicsmith-case/9");
  const large = await under(" ".repeat(CASE_LIMITS.documentBytes + 1));
  assert.deepEqual([large.code, "of" in large && large.of], ["case_too_large", "manifest"]);
  const malformed = await under(written.replace('"edition":1', '"edition":0'));
  assert.deepEqual([malformed.code, "at" in malformed && malformed.at], ["manifest_malformed", "edition"]);
  assert.equal((await under(Uint8Array.from([0xff]))).code, "manifest_malformed");
  const none = { ...sound.manifest, files: sound.manifest.files.filter(({ path }) => path !== DOCUMENT) };
  const without = await refusal(partsOf(none, sound.files));
  assert.deepEqual([without.code, "at" in without && without.at], ["manifest_malformed", "files"]);
});

test("a case document in no part given is asked for by its digest and its part", async () => {
  const [, evidence] = split.parts as readonly [Uint8Array, Uint8Array];
  const missing = await refusal([evidence]);
  assert.ok(missing.code === "document_missing");
  assert.deepEqual([missing.wanted, missing.part], [split.manifest.document, 1]);
});

// canon:9wmqq4 — A refusal by the system is never shown to a reader as a negative finding about the case
test("a refused case document says whether it is the one the manifest lists", async () => {
  const text = writeCaseDocument(caseOf());
  const cases: readonly (readonly [string, string, Record<string, unknown>])[] = [
    ["case_format_unknown", text.replace("civicsmith-case/1", "civicsmith-case/7"), { names: "civicsmith-case/7" }],
    [
      "version_not_held",
      text.replace(/civicsmith-checks\/1(?=[^\n]*\n$)/, "civicsmith-checks/2"),
      { names: "civicsmith-checks/2" },
    ],
    ["case_too_large", `${text}${" ".repeat(CASE_LIMITS.documentBytes)}`, {}],
    ["case_malformed", text.replace(/"edition":1,"exclusions"/, '"edition":0,"exclusions"'), { at: "edition" }],
    ["case_page_differs", text.replace(APPROVED, "The Board voted."), { at: null }],
  ];
  for (const [code, other, detail] of cases) {
    assert.notEqual(other, text, code);
    const altered = await refusal(tampered(sound, { [DOCUMENT]: other }));
    const { parts: _, ok: __, ...told } = altered;
    assert.deepEqual(told, { code, of: "document", altered: true, ...detail });
    const signed = await pack(caseOf(), { files: (files) => void files.set(DOCUMENT, utf8(other)) });
    const own = await refusal(signed.parts);
    assert.ok("altered" in own);
    assert.deepEqual([own.code, own.altered], [code, false]);
  }
  const noText = await refusal(tampered(sound, { [DOCUMENT]: Uint8Array.from([0xff, 0xff]) }));
  assert.equal(noText.code, "case_malformed");
});

test("an altered case document that still reads opens, and says by its digest that it is another", async () => {
  const other = writeCaseDocument(caseOf({ title: "Another title" }));
  const open = await opened(tampered(sound, { [DOCUMENT]: other }));
  assert.equal(open.documentSha256, digest(other));
  assert.notEqual(open.documentSha256, open.manifest.document);
  assert.deepEqual(open.manifest.keys, [OWNER.key]);
  assert.ok(open.manifest.files.some(({ sha256: listed }) => listed === LEASE));
});
