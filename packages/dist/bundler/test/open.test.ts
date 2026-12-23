import assert from "node:assert/strict";
import { test } from "node:test";
import { fileURLToPath } from "node:url";
import { build } from "esbuild";
import { type Assembled, assembleRelease, completeRelease, openRelease, type Signed } from "../contract.ts";
import { assembled, completed, folderOf, given, NAMESPACES, readOf, signaturesBy, signer } from "./support.ts";

const key = signer();
const utf8 = (text: string) => new TextEncoder().encode(text);
const textOf = (bytes: Uint8Array | undefined) => new TextDecoder().decode(bytes ?? assert.fail("no such file"));

/** Opens the release with some of its files changed, or taken out. */
async function changed(changes: Readonly<Record<string, Uint8Array | null>>, keys: readonly string[] = [key.line]) {
  const files = await completed(key);
  for (const [place, bytes] of Object.entries(changes))
    if (bytes === null) files.delete(place);
    else files.set(place, bytes);
  return openRelease(readOf(files), keys);
}

test("a release without one of the files that say what it is does not open", async () => {
  for (const file of [
    "release.json",
    "signatures/statement.sig",
    "statement.txt",
    "agent/settings.json",
    "main/making.json",
  ])
    assert.deepEqual(await changed({ [file]: null }), { ok: false, code: "file_absent", file });
});

test("a list that is none, or does not name every program once, does not open, and nor does one in another form", async () => {
  const list = JSON.parse(textOf((await assembled()).files.get("release.json")));
  const [first, ...rest] = list.members;
  const others = [
    "not a list",
    { ...list, format: "civicsmith-release/2" },
    { ...list, members: rest },
    { ...list, members: [...list.members, first] },
    { ...list, members: [{ ...first, asset: "elsewhere/worker.js" }, ...rest] },
    { ...list, members: [{ ...first, parts: [{ ...first.parts[0], path: "../settings.json" }] }, ...rest] },
    { ...list, members: [{ ...first, parts: [{ ...first.parts[0], sha256: "0" }] }, ...rest] },
  ];
  for (const other of others)
    assert.deepEqual(await changed({ "release.json": utf8(JSON.stringify(other)) }), {
      ok: false,
      code: "release_malformed",
      file: "release.json",
    });
  assert.deepEqual(await changed({ "statement.txt": utf8("another statement\n") }), {
    ok: false,
    code: "release_malformed",
    file: "statement.txt",
  });
});

// canon:ga2tfk — The installer refuses a release that no key on its list signed
// canon:6va04r — Namespaces keep the meanings of signatures apart: a member's signature ratifying a case can never install software
// canon:9ezbd8 — The fleet statement is signed separately, in its own namespace
test("a statement is taken only as signed for a release's statement, over these bytes, by a key that is trusted", async () => {
  const { toSign } = await assembled();
  const refused = (why: string) => ({ ok: false, code: "signature_refused", of: "statement", why });
  const signature = "signatures/statement.sig";
  assert.deepEqual(await changed({ [signature]: utf8("no signature") }), refused("malformed"));
  assert.deepEqual(await changed({}, [signer().line]), refused("unknown-key"));
  assert.deepEqual(await changed({}, []), refused("unknown-key"));
  const over = (bytes: Uint8Array, namespace: string) => ({ [signature]: utf8(key.sign(bytes, namespace)) });
  assert.deepEqual(await changed(over(utf8("other"), NAMESPACES.statement)), refused("bad-signature"));
  assert.deepEqual(await changed(over(toSign.statement, "bio-ratify")), refused("wrong-namespace"));
  assert.deepEqual(await changed(over(toSign.statement, NAMESPACES.main)), refused("wrong-namespace"));

  // A list that says another thing than was signed is a statement nobody signed.
  const list = textOf((await assembled()).files.get("release.json"));
  assert.deepEqual(
    await changed({ "release.json": utf8(list.replaceAll('"1.2.3"', '"9.9.9"')) }),
    refused("bad-signature"),
  );
});

// canon:kak2av — A release is a signed statement about bytes, decided only by what was read back
test("a file is given only as the statement names it, and the main program's script only as it was signed itself", async () => {
  const release = await changed({
    "pdf-worker/worker.js": utf8("another program"),
    "ocr-worker/eng.traineddata": null,
    "signatures/main.sig": utf8(key.sign(utf8("another script"), NAMESPACES.main)),
  });
  assert.ok(release.ok);
  const { programs, read, readAll } = release.value;
  assert.deepEqual(await read(programs["pdf-worker"].script), {
    ok: false,
    code: "file_altered",
    file: "pdf-worker/worker.js",
  });
  const data = programs["ocr-worker"].files.find(({ kind }) => kind === "module_data") ?? assert.fail();
  assert.deepEqual(await read(data), { ok: false, code: "file_absent", file: "ocr-worker/eng.traineddata" });
  assert.deepEqual(await read(programs.main.script), {
    ok: false,
    code: "signature_refused",
    of: "main",
    why: "bad-signature",
  });
  assert.equal((await readAll()).ok, false);
  const sheet = await read(programs["sheet-worker"].script);
  assert.ok(sheet.ok && sheet.value.length === programs["sheet-worker"].script.bytes);

  assert.deepEqual(await changed({ "agent/settings.json": utf8("{}") }), {
    ok: false,
    code: "file_altered",
    file: "agent/settings.json",
  });
});

test("what reads a release carries nothing that makes one, so a Worker can hold it", async () => {
  const made = await build({
    stdin: {
      contents: `export { openRelease } from "@civicsmith/dist-bundler";`,
      resolveDir: fileURLToPath(new URL("..", import.meta.url)),
    },
    bundle: true,
    format: "esm",
    platform: "neutral",
    external: ["node:*", "esbuild"],
    metafile: true,
    write: false,
    logLevel: "silent",
  });
  assert.deepEqual(Object.values(made.metafile.outputs)[0]?.imports, []);
  assert.ok((made.outputFiles[0]?.contents.length ?? 0) < 100_000);
});

// ---- completing one ----

const complete = async (
  signatures: Partial<Record<Signed, string>> = {},
  release?: Assembled,
  keys: readonly string[] = [key.line],
) => {
  const its = release ?? (await assembled());
  return completeRelease(readOf(its.files), { ...signaturesBy(key, its), ...signatures }, keys);
};

// canon:gxvtft — The release key is usable only with Bob's approval, one approval per release, and sessions never sign
// canon:6p2xrn — A release is cut only from a fully passing main line
test("three signatures by one trusted key complete a release", async () => {
  const added = await complete();
  assert.ok(added.ok);
  assert.deepEqual(
    [...added.value.keys()].sort(),
    ["main", "notice", "statement"].map((of) => `signatures/${of}.sig`),
  );
});

test("signatures by two keys, of another thing, or by a key nobody trusts complete none", async () => {
  const other = signer();
  const { toSign } = await assembled();
  const notice = other.sign(toSign.notice, NAMESPACES.notice);
  assert.deepEqual(await complete({ notice }, undefined, [key.line, other.line]), {
    ok: false,
    code: "signers_differ",
  });
  assert.deepEqual(await complete({ notice }), {
    ok: false,
    code: "signature_refused",
    of: "notice",
    why: "unknown-key",
  });
  assert.deepEqual(await complete({ main: key.sign(toSign.main, NAMESPACES.statement) }), {
    ok: false,
    code: "signature_refused",
    of: "main",
    why: "wrong-namespace",
  });
  // By default the keys are the release's own, which signed none of this.
  assert.deepEqual(await completeRelease(readOf((await assembled()).files), signaturesBy(key, await assembled())), {
    ok: false,
    code: "signature_refused",
    of: "statement",
    why: "unknown-key",
  });
});

test("a notice that names another release, or a file changed since, completes none", async () => {
  const release = await assembled();
  const files = new Map(release.files);
  const notice = JSON.parse(textOf(files.get("notice.json")));
  files.set("notice.json", utf8(JSON.stringify({ ...notice, manifest: "0".repeat(64) })));
  assert.deepEqual(await complete({}, { ...release, files }), {
    ok: false,
    code: "release_malformed",
    file: "notice.json",
  });
  const altered = new Map(release.files).set("browser/worker.js", utf8("other"));
  assert.deepEqual(await complete({}, { ...release, files: altered }), {
    ok: false,
    code: "file_altered",
    file: "browser/worker.js",
  });
});

// canon:cye777 — There is one release key; a development build reaches a test copy by a direct deploy, never by a signature
test("no signature completes a release whose source the main line was not shown to have", async () => {
  const trial = await assembleRelease(await given({ source: null }));
  assert.ok(trial.ok);
  assert.deepEqual(await complete({}, trial.value), { ok: false, code: "source_unconfirmed" });
});

// ---- what stops one from being made ----

const refusal = async (other: Parameters<typeof given>[0]) => {
  const made = await assembleRelease(await given(other));
  return made.ok ? assert.fail("it was made") : made;
};

// canon:r15hwp — There is one version and one authority for it, for the main program and every fleet member
test("what is given in another form than its own is named", async () => {
  const { notes } = await given();
  const service = { address: "https://list.example.org", resultsKey: "A".repeat(43) };
  const cases: readonly (readonly [string, Parameters<typeof given>[0]])[] = [
    ["version", { notes: { ...notes, version: "1.2" } }],
    ["date", { notes: { ...notes, date: "2026-02-30" } }],
    ["notes.members", { notes: { ...notes, notes: { ...notes.notes, members: "" } } }],
    ["publishedAt", { publishedAt: "http://releases.example.org" }],
    ["publishedAt", { publishedAt: "https://releases.example.org/" }],
    ["service.address", { service: { ...service, address: "https://list.example.org/path" } }],
    ["service.resultsKey", { service: { ...service, resultsKey: "short" } }],
    ["images", { images: [{ name: "ai-tester", digest: "latest", builtFrom: "0" as never }] }],
  ];
  for (const [field, other] of cases)
    assert.deepEqual(await refusal(other), { ok: false, code: "given_malformed", field });
});

test("a list of AIs that no key of the list signed is not shipped", async () => {
  const list = { text: "{}", signature: key.sign(utf8("{}"), "civicsmith-ai-list") };
  assert.deepEqual(await refusal({ list }), { ok: false, code: "list_refused" });
});

test("an interface with no first page, or with a file the release or the program has a place of its own for, is refused", async () => {
  const its = async (files: Readonly<Record<string, string | Uint8Array>>) =>
    refusal({ interface: { folder: await folderOf(files), unknown: "absent" } });
  assert.deepEqual(await its({ "other.html": "" }), { ok: false, code: "interface_absent" });
  const page = { "index.html": "" };
  for (const file of ["api/ask", "release/build.txt", "a b.html", "a,b.html"])
    assert.deepEqual(await its({ ...page, [file]: "" }), { ok: false, code: "interface_file_unfit", file });
  assert.deepEqual(await its({ ...page, "large.bin": new Uint8Array(25 * 1024 * 1024 + 1) }), {
    ok: false,
    code: "interface_file_unfit",
    file: "large.bin",
  });
});

// canon:8fkk1v — The container images a release needs are published in a public registry at each release
test("an image that was not published, or was changed since, stops the release", async () => {
  const { images } = await given();
  assert.deepEqual(await refusal({ images: images.filter(({ name }) => name !== "archive-worker") }), {
    ok: false,
    code: "image_unpublished",
    image: "archive-worker",
  });
  const stale = images.map((image) =>
    image.name === "file-scanner-scanner" ? { ...image, builtFrom: "0".repeat(64) as typeof image.builtFrom } : image,
  );
  assert.deepEqual(await refusal({ images: stale }), { ok: false, code: "image_stale", image: "file-scanner-scanner" });
});
