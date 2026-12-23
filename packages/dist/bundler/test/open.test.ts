import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { symlink } from "node:fs/promises";
import { join } from "node:path";
import { test } from "node:test";
import { fileURLToPath } from "node:url";
import { build } from "esbuild";
import { convertV4MiniflareOptions, Miniflare } from "miniflare";
import { type Assembled, assembleRelease, completeRelease, openRelease, type Signed } from "../contract.ts";
import { completeRelease as completeWith } from "../src/complete.ts";
import { assembled, completed, folderOf, given, NAMESPACES, readOf, signaturesBy, signer } from "./support.ts";

const key = signer();
const utf8 = (text: string) => new TextEncoder().encode(text);
const textOf = (bytes: Uint8Array | undefined) => new TextDecoder().decode(bytes ?? assert.fail("no such file"));

type Changes = Readonly<Record<string, Uint8Array | null>>;

/** The completed release's files, with some changed or taken out. */
async function filesWith(changes: Changes) {
  const files = await completed(key);
  for (const [place, bytes] of Object.entries(changes))
    if (bytes === null) files.delete(place);
    else files.set(place, bytes);
  return files;
}

/** Opens the release with some of its files changed, or taken out. */
const changed = async (changes: Changes, keys: readonly string[] = [key.line]) =>
  openRelease(readOf(await filesWith(changes)), keys);

/** What reading all of the release answers, with some of its files changed or taken out. */
async function readWith(changes: Changes, keys: readonly string[] = [key.line]) {
  const release = await changed(changes, keys);
  return release.ok ? release.value.readAll() : assert.fail(JSON.stringify(release));
}

/** Opens the release with one of the main program's or a member's files put in another's place, and all of it stated and
 *  signed again: what a trusted key signed, and the release still does not make sense. */
async function restated(program: string, path: string, value: unknown) {
  const { files } = await assembled();
  const bytes = utf8(JSON.stringify(value));
  const sha256 = createHash("sha256").update(bytes).digest("hex");
  const was = textOf(files.get("release.json"));
  const parts = JSON.parse(was).members.find(({ member }: { member: string }) => member === program).parts;
  const its = parts.find((part: { path: string }) => part.path === path) ?? assert.fail(path);
  const now = JSON.parse(was, (_, part) =>
    part?.sha256 === its.sha256 ? { ...part, sha256, bytes: bytes.length } : part,
  );
  const statement = utf8(
    textOf(files.get("statement.txt")).replace(
      `${path}:${its.type}:${its.sha256}:${its.bytes}`,
      `${path}:${its.type}:${sha256}:${bytes.length}`,
    ),
  );
  return changed({
    [`${program}/${path}`]: bytes,
    "release.json": utf8(JSON.stringify(now)),
    "statement.txt": statement,
    "signatures/statement.sig": utf8(key.sign(statement, NAMESPACES.statement)),
  });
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
  // The second is the statement but for a mark that a reader of text drops, and no signature is over it.
  const { toSign } = await assembled();
  for (const shown of [utf8("another statement\n"), Buffer.concat([Buffer.from([0xef, 0xbb, 0xbf]), toSign.statement])])
    assert.deepEqual(await changed({ "statement.txt": shown }), {
      ok: false,
      code: "release_malformed",
      file: "statement.txt",
    });
});

test("settings that have another form, or say another thing than the statement, do not open, whoever signed them", async () => {
  const its = JSON.parse(textOf((await assembled()).files.get("file-scanner/settings.json")));
  const { images: _, ...fewer } = its;
  const [container, ...containers] = its.containers;
  const others = [
    null,
    fewer,
    { ...its, format: "civicsmith-settings/2" },
    { ...its, more: true },
    { ...its, program: "pdf-worker" },
    { ...its, compatibilityDate: "2020-01-01" },
    { ...its, requestLogs: true },
    { ...its, bindings: [null] },
    { ...its, bindings: [{ name: "KEYHOLDER", needed: true, is: "program", program: "keyholder", entrypoint: null }] },
    { ...its, containers: [{ ...container, shell: true }, ...containers] },
    { ...its, containers: [{ ...container, policy: "other" }, ...containers] },
  ];
  const refused = { ok: false, code: "release_malformed", file: "file-scanner/settings.json" };
  assert.ok((await restated("file-scanner", "settings.json", its)).ok);
  for (const other of others)
    assert.deepEqual(await restated("file-scanner", "settings.json", other), refused, JSON.stringify(other));
  const making = JSON.parse(textOf((await assembled()).files.get("main/making.json")));
  for (const other of [null, { ...making, commit: "main" }, { ...making, bundler: "civicsmith-bundler/2" }])
    assert.deepEqual(await restated("main", "making.json", other), {
      ok: false,
      code: "release_malformed",
      file: "main/making.json",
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

// canon:kak2av — A release is a signed statement about bytes, decided only by what was read back
test("a release is whole only with its notice, as it was signed for this release, and nothing unsigned in it", async () => {
  const { files } = await assembled();
  const notice = JSON.parse(textOf(files.get("notice.json")));
  const malformed = { ok: false, code: "release_malformed", file: "notice.json" };
  const as = (value: unknown) => ({ "notice.json": utf8(`${JSON.stringify(value, null, 2)}\n`) });
  assert.deepEqual(await readWith(as(notice)), { ok: true, value: null });
  for (const other of [null, { version: "9.9.9" }, { ...notice, version: "9.9.9" }, { ...notice, extra: "unsigned" }])
    assert.deepEqual(await readWith(as(other)), malformed);
  assert.deepEqual(await readWith({ "notice.json": null }), { ok: false, code: "file_absent", file: "notice.json" });
  assert.deepEqual(await readWith({ "signatures/notice.sig": null }), {
    ok: false,
    code: "file_absent",
    file: "signatures/notice.sig",
  });
  assert.deepEqual(await readWith(as({ ...notice, security: !notice.security })), {
    ok: false,
    code: "signature_refused",
    of: "notice",
    why: "bad-signature",
  });
});

// canon:t1np75 — There are four kinds of key: the release key, the recovery key, the ratify key and the list key
test("one key signs all of a release, though several are trusted", async () => {
  const other = signer();
  const { toSign } = await assembled();
  for (const what of ["main", "notice"] as const)
    assert.deepEqual(
      await readWith({ [`signatures/${what}.sig`]: utf8(other.sign(toSign[what], NAMESPACES[what])) }, [
        key.line,
        other.line,
      ]),
      { ok: false, code: "signers_differ" },
    );
});

test("a Worker opens a release and reads all of it, and carries nothing that makes one", async () => {
  const made = await build({
    stdin: {
      contents: `import { openRelease } from "@civicsmith/dist-bundler";
        export default { async fetch(request, { FILES, KEY }) {
          const read = async (place) => {
            const file = await FILES.fetch("https://files.example.org/" + place);
            return file.ok ? new Uint8Array(await file.arrayBuffer()) : null;
          };
          const release = await openRelease(read, [KEY]);
          return Response.json(release.ok ? [release.value.version, await release.value.readAll()] : release);
        } };`,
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
  const script = made.outputFiles[0]?.text ?? assert.fail();
  assert.ok(script.length < 100_000);
  const files = await filesWith({});
  const runtime = new Miniflare(
    convertV4MiniflareOptions({
      modules: true,
      script,
      compatibilityDate: "2026-12-01",
      cf: false,
      bindings: { KEY: key.line },
      serviceBindings: {
        FILES: (request: { readonly url: string }) => {
          const bytes = files.get(decodeURIComponent(new URL(request.url).pathname.slice(1)));
          return new Response(bytes as Uint8Array<ArrayBuffer> | undefined, { status: bytes ? 200 : 404 }) as never;
        },
      },
    }),
  );
  try {
    const answer = await runtime.dispatchFetch("https://installer.example.org/");
    assert.deepEqual(await answer.json(), ["1.2.3", { ok: true, value: null }]);
  } finally {
    await runtime.dispose();
  }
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
  const without = new Map(release.files);
  without.delete("notice.json");
  assert.deepEqual(await complete({}, { ...release, files: without }), {
    ok: false,
    code: "file_absent",
    file: "notice.json",
  });
  const altered = new Map(release.files).set("browser/worker.js", utf8("other"));
  assert.deepEqual(await complete({}, { ...release, files: altered }), {
    ok: false,
    code: "file_altered",
    file: "browser/worker.js",
  });
});

test("a verifier that refuses nothing completes none, since then nothing it accepted was checked", async () => {
  const release = await assembled();
  const accepts = async () => ({ ok: true, key: "any" }) as never;
  assert.deepEqual(await completeWith(readOf(release.files), signaturesBy(key, release), [key.line], accepts), {
    ok: false,
    code: "control_failed",
    of: "main",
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
  const { images, interface: page } = await given();
  const [first = assert.fail()] = images;
  const cases: readonly (readonly [string, Readonly<Record<string, unknown>>])[] = [
    ["notes", { notes: undefined }],
    ["version", { notes: { ...notes, version: "1.2" } }],
    ["date", { notes: { ...notes, date: "2026-02-30" } }],
    ["notes.members", { notes: { ...notes, notes: { ...notes.notes, members: "" } } }],
    ["interface.folder", { interface: undefined }],
    ["interface.unknown", { interface: { ...page, unknown: "anything" } }],
    ["list", { list: undefined }],
    ["publishedAt", { publishedAt: "http://releases.example.org" }],
    ["publishedAt", { publishedAt: "https://releases.example.org/" }],
    ["publishedAt", { publishedAt: "https:releases.example.org" }],
    ["publishedAt", { publishedAt: " https://releases.example.org" }],
    ["publishedAt", { publishedAt: "https://releases.example.org/a b" }],
    ["publishedAt", { publishedAt: "https://someone:secret@releases.example.org" }],
    ["publishedAt", { publishedAt: "https://releases.example.org/1?" }],
    ["service.address", { service: undefined }],
    ["service.address", { service: { ...service, address: "https://list.example.org/path" } }],
    ["service.resultsKey", { service: { ...service, resultsKey: "short" } }],
    ["images", { images: undefined }],
    ["images", { images: images.with(0, { ...first, digest: "latest" }) }],
    ["images", { images: images.with(0, { ...first, builtFrom: "0" as never }) }],
    ["images", { images: [...images, first] }],
    ["images", { images: [...images, { ...first, name: "nobody" }] }],
    ["source", { source: { commit: "main" } }],
  ];
  for (const [field, other] of cases)
    assert.deepEqual(
      await refusal(other as never),
      { ok: false, code: "given_malformed", field },
      JSON.stringify(other),
    );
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
  const closed = ["api/ask", "release/build.txt", "public/logo", "public/checker/program"];
  for (const file of [...closed, ".env", ".well-known/a", "assets/a.js.map", "a b.html", "a,b.html"])
    assert.deepEqual(await its({ ...page, [file]: "" }), { ok: false, code: "interface_file_unfit", file });
  assert.deepEqual(await its({ ...page, "large.bin": new Uint8Array(25 * 1024 * 1024 + 1) }), {
    ok: false,
    code: "interface_file_unfit",
    file: "large.bin",
  });
  // A page whose program is a link would ship without it.
  const folder = await folderOf({ ...page, "elsewhere.js": "" });
  await symlink(join(folder, "elsewhere.js"), join(folder, "app.js"));
  assert.deepEqual(await refusal({ interface: { folder, unknown: "absent" } }), {
    ok: false,
    code: "interface_file_unfit",
    file: "app.js",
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
