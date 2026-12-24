import assert from "node:assert/strict";
import { execFile } from "node:child_process";
import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { test } from "node:test";
import { fileURLToPath, pathToFileURL } from "node:url";
import { mainConfiguration } from "@civicsmith/app-plane";
import { ASSETS, assetFile } from "@civicsmith/ui-assets";
import { pageHtml } from "@civicsmith/ui-shell";
import { convertV4MiniflareOptions, Miniflare } from "miniflare";
import {
  filesIn,
  type OpenRelease,
  openRelease,
  PROGRAM_NAMES,
  type ProgramName,
  type ProgramSettings,
  placesIn,
  staleFiles,
  writeFiles,
} from "../contract.ts";
import { type Around, carryOut } from "../src/commands.ts";
import { imagesToPublish } from "../src/images.ts";
import {
  assembled,
  COMMIT,
  completed,
  folderOf,
  given,
  madeUp,
  packages,
  readOf,
  signaturesBy,
  signer,
} from "./support.ts";

const textOf = (bytes: Uint8Array | undefined): string =>
  new TextDecoder().decode(bytes ?? assert.fail("no such file"));

async function opened(): Promise<OpenRelease> {
  const key = signer();
  const release = await openRelease(readOf(await completed(key)), [key.line]);
  return release.ok ? release.value : assert.fail(JSON.stringify(release));
}

const bound = ({ bindings }: ProgramSettings, name: string) => bindings.find((one) => one.name === name);

// canon:ppg605 — Every part installed comes from one release's own signed fleet statement
// canon:q4ey8r — A release names its version, the main program's hash and size, and one entry per fleet member copied from the member's own manifest
test("one signed statement names every file of the release, and nothing else is in it", async () => {
  const release = await opened();
  assert.equal(release.version, "1.2.3");
  assert.deepEqual(Object.keys(release.programs).sort(), [...PROGRAM_NAMES].sort());
  assert.deepEqual(release.making.commit, COMMIT);
  assert.deepEqual(await release.readAll(), { ok: true, value: null });
  const named = Object.values(release.programs).flatMap(({ script, files }) =>
    [script, ...files].map(({ program, path }) => `${program}/${path}`),
  );
  const beside = ["notice.json", "release.json", "statement.txt"];
  assert.deepEqual([...(await assembled()).files.keys()].sort(), [...named, ...beside].sort());
});

// canon:cwnwzn — An instance reports which build each part serves and whether its bindings are healthy
test("every member is told the version it is, and the interface's files state the same one", async () => {
  const { programs } = await opened();
  for (const [name, { settings }] of Object.entries(programs))
    if (name !== "main")
      assert.deepEqual(bound(settings, "VERSION"), { name: "VERSION", needed: true, is: "value", value: "version" });
  assert.equal(textOf((await assembled()).files.get("main/interface/release/build.txt")), "1.2.3");
});

// canon:0c8e49 — Everything the interface needs ships inside the team's own installation: no outside fonts, analytics or trackers
test("the interface is its page, the program that the page starts, and every file of the look at its own address", async () => {
  const { files } = await assembled();
  const served = [...files].flatMap(([place, bytes]) =>
    place.startsWith("main/interface/") ? [[place.slice("main/interface/".length), bytes] as const] : [],
  );
  assert.equal(textOf(files.get("main/interface/index.html")), pageHtml("/program/start.js"));
  for (const { name, address } of ASSETS)
    assert.ok(files.get(`main/interface${address}`)?.length === (await readFile(assetFile(name))).length, address);
  // What the interface asks for only once it is needed is a file beside the first, which the first finds.
  const program = served.filter(([place]) => place.startsWith("program/"));
  assert.equal(program.length, 2);
  const folder = await folderOf({ ...Object.fromEntries(program), "package.json": `{"type":"module"}` });
  const told: unknown[] = [];
  Object.assign(globalThis, { window: { told: (...all: readonly unknown[]) => told.push(...all) } });
  await import(pathToFileURL(join(folder, "program/start.js")).href);
  assert.deepEqual(told, ["number", "later"]);
});

// canon:1z454g — The installer installs the fleet
test("the main program is bound to each member it calls, and a member it does not call yet is told apart", async () => {
  const { programs } = await opened();
  const calledAs = Object.fromEntries(
    Object.entries(programs).map(([name, { settings }]) => [name, settings.calledAs]),
  );
  assert.deepEqual(calledAs, {
    main: null,
    // The assistant has no code yet, and no reader hands an archive over.
    agent: null,
    "archive-worker": null,
    "ai-tester": "AI_TESTER",
    browser: "BROWSER",
    "file-scanner": "FILE_SCANNER",
    keyholder: "KEYHOLDER",
    "ocr-worker": "OCR_WORKER",
    "pdf-worker": "PDF_WORKER",
    "sheet-worker": "SHEET_WORKER",
  });
  // The assistant's worker is bound to a desk only once the main program has one.
  assert.equal(bound(programs.agent.settings, "DESK"), undefined);
});

// canon:t2p8sy — A binding names the instance being installed, never a name fixed in a file
// canon:h0xddj — An installed copy only verifies a release's signature and carries no way to sign one
test("a program's settings hold no secret and no name of an account's resources, only what each is", async () => {
  const { programs } = await opened();
  const main = programs.main.settings;
  assert.deepEqual(bound(main, "CAPTURES"), { name: "CAPTURES", needed: true, is: "files", store: "captured" });
  assert.deepEqual(bound(main, "SEAL_KEY"), { name: "SEAL_KEY", needed: true, is: "secret", secret: "drawn" });
  assert.deepEqual(bound(main, "STORE_NAME"), { name: "STORE_NAME", needed: true, is: "value", value: "short_name" });
  assert.deepEqual(bound(main, "SERVICE_ADDRESS"), {
    name: "SERVICE_ADDRESS",
    needed: true,
    is: "text",
    text: "https://list.example.org",
  });
  assert.equal(main.subrequests, mainConfiguration.subrequests);
  assert.deepEqual(main.schedules, [mainConfiguration.watchdog]);
  assert.deepEqual(main.interface, { binding: "ASSETS", programFirst: true, unknown: "first_page" });
  for (const { settings } of Object.values(programs)) assert.equal(settings.requestLogs, false);
  const reached = Object.values(programs).filter(({ settings }) => settings.hasAddress);
  assert.deepEqual(reached.map(({ settings }) => settings.program).sort(), ["keyholder", "main"]);
});

// canon:ef9gr8 — Each member reaches a team as one bundled, hashed, signed artifact, and the installer never skips its verification
// canon:8fkk1v — The container images a release needs are published in a public registry at each release
test("each container has its images: published ones by digest, the others with all they are made from", async () => {
  const { programs } = await opened();
  for (const { settings, files } of Object.values(programs)) {
    const names = settings.images.map(({ name }) => name);
    for (const one of settings.containers) {
      assert.ok(one.images.length > 0, one.class);
      assert.ok(one.images.every((name) => names.includes(name)));
      assert.deepEqual([one.shell, one.logs], [false, false]);
    }
    for (const image of settings.images) {
      if (image.from === "published")
        assert.match(image.address, /^docker\.io\/civicsmith\/[a-z-]+@sha256:[0-9a-f]{64}$/);
      else assert.ok(files.some(({ path }) => path === `images/${image.dockerfile}`));
    }
  }
  const made = programs.keyholder.settings.images.filter((image) => image.from === "made_in_account");
  const [codex, kimi, harness, vibe, ollama, cursor] = [
    "codex",
    "kimi-code",
    "deepseek-harness",
    "vibe",
    "ollama",
    "cursor",
  ].map((name) => made.find((image) => image.name === name) ?? assert.fail(name));
  assert.deepEqual([codex?.target, codex?.arguments], ["npm", { PROGRAM: "codex" }]);
  assert.deepEqual(kimi?.arguments, { PROGRAM: "kimi-code", NODE: "node24" });
  assert.deepEqual(harness?.arguments, { PROGRAM: "deepseek-harness", NODE: "node24" });
  assert.equal(vibe?.target, "pypi");
  assert.deepEqual([ollama?.target, ollama?.arguments], ["image", {}]);
  assert.deepEqual([cursor?.target, cursor?.supplied, cursor?.version], ["supplied", true, null]);
});

/** Runs a program of the release as a person would, and answers how it ended and what it printed. */
const run = (file: string, args: readonly string[], env: Readonly<Record<string, string>> = {}) =>
  new Promise<{ readonly status: number; readonly out: string }>((resolve) => {
    execFile(process.execPath, ["--no-warnings", file, ...args], { env: { ...process.env, ...env } }, (failure, out) =>
      resolve({ status: typeof failure?.code === "number" ? failure.code : 0, out }),
    );
  });

const command = fileURLToPath(new URL("../src/command.ts", import.meta.url));

/** What only a signature or a source tells apart: a trial says that its commit is not known, and all that names that. */
const OF_THE_COMMIT = ["main/making.json", "notice.json", "release.json", "statement.txt"];

// canon:zfq92v — A committed built artifact must be exactly what its source builds; a stale artifact fails and does not ship
test("the same source makes the same release, byte for byte, in whatever folder it stands, by the commands", async () => {
  const { source: _, ...stated } = await given();
  const folder = await folderOf({ "given.json": JSON.stringify(stated) });
  const [file, out] = [join(folder, "given.json"), join(folder, "release")];
  const made = await carried([], "assemble", [file, out, "--trial"], { packages: await madeUp() });
  assert.ok(made?.ok, JSON.stringify(made));
  assert.deepEqual(await staleFiles(filesIn(out), await placesIn(out), await assembled()), OF_THE_COMMIT);

  // Into a folder that holds one, no other is made.
  const again = await run(command, ["assemble", file, out, "--trial"]);
  assert.deepEqual([again.status, JSON.parse(again.out).code], [1, "folder_not_empty"]);
  const unsigned = await run(command, ["verify", out]);
  assert.equal(unsigned.status, 1);
  assert.equal(JSON.parse(unsigned.out).file, "signatures/statement.sig");
  // The development key of the tests is on no list, so a release it signs is refused by whoever has the real one.
  await writeFiles(out, await completed(signer()));
  assert.equal(JSON.parse((await run(command, ["verify", out])).out).why, "unknown-key");
  assert.equal((await run(command, ["nothing"])).status, 2);
});

test("a file that differs from what the source makes, is lacking, or is there beside them is named", async () => {
  const release = await assembled();
  const stale = (files: ReadonlyMap<string, Uint8Array>) => staleFiles(readOf(files), [...files.keys()], release);
  assert.deepEqual(await stale(await completed(signer())), []);
  const other = new Map(release.files);
  other.set("pdf-worker/worker.js", new Uint8Array(1));
  other.delete("sheet-worker/sheet-engine.wasm");
  other.set("pdf-worker/evil.js", new Uint8Array(1));
  other.set("signatures/other.sig", new Uint8Array(1));
  assert.deepEqual(await stale(other), [
    "pdf-worker/evil.js",
    "pdf-worker/worker.js",
    "sheet-worker/sheet-engine.wasm",
    "signatures/other.sig",
  ]);
});

/** Carries out a command where the source and the registry answer as told, and the tests' key is trusted. */
const carried = (keys: readonly string[], name: string, args: readonly string[], other: Partial<Around> = {}) =>
  carryOut(
    {
      sourceOf: async () => ({ ok: true, value: { commit: COMMIT } }),
      readImages: async () => ({ ok: true, value: null }),
      keys,
      packages: packages,
      ...other,
    },
    name,
    args,
  );

test("a release is completed, checked and verified by the commands, and is refused with a file nobody named in it", async () => {
  const key = signer();
  const release = await assembled();
  const { source: _, ...stated } = await given();
  const signatures = signaturesBy(key, release);
  const folder = await folderOf({
    "given.json": JSON.stringify(stated),
    "main.sig": signatures.main,
    "statement.sig": signatures.statement,
    "notice.sig": signatures.notice,
  });
  const [file, out] = [join(folder, "given.json"), join(folder, "release")];
  await writeFiles(out, release.files);
  const signed = ["main.sig", "statement.sig", "notice.sig"].map((name) => join(folder, name));
  assert.equal((await carried([], "complete", [out, ...signed]))?.ok, false);
  assert.equal((await carried([key.line], "complete", [out, ...signed]))?.ok, true);
  assert.equal((await carried([key.line], "verify", [out]))?.ok, true);

  await writeFiles(out, new Map([["pdf-worker/evil.js", new Uint8Array(1)]]));
  const files = ["pdf-worker/evil.js"];
  assert.deepEqual(await carried([key.line], "verify", [out]), { ok: false, code: "files_unnamed", files });
  assert.deepEqual(await carried([key.line], "check", [file, out]), { ok: false, code: "release_stale", files });

  // What the source or the registry does not confirm is not made, but as a trial.
  const changed = { ok: false, code: "tree_changed" } as const;
  assert.deepEqual(await carried([], "check", [file, out], { sourceOf: async () => changed }), changed);
  const stale = { ok: false, code: "image_stale", image: "ai-tester" } as const;
  assert.deepEqual(await carried([], "check", [file, out], { readImages: async () => stale }), stale);
  assert.deepEqual(await carried([], "check", [join(folder, "main.sig"), out]), {
    ok: false,
    code: "given_malformed",
    field: "notes",
  });
});

/** A program's modules as the platform is handed them. */
function modulesOf(files: ReadonlyMap<string, Uint8Array>, name: ProgramName, { programs }: OpenRelease) {
  const { script, files: its, settings } = programs[name];
  const bytes = (path: string) => files.get(`${name}/${path}`) ?? assert.fail(path);
  return [
    { type: "ESModule", path: settings.module, contents: textOf(bytes(script.path)) },
    ...its.flatMap(({ kind, path }) =>
      kind === "module_wasm" || kind === "module_data"
        ? [{ type: kind === "module_wasm" ? "CompiledWasm" : "Data", path, contents: bytes(path) }]
        : [],
    ),
  ];
}

// canon:pwc60v — A Worker has a 128 MB memory ceiling
test("every program's script is ASCII throughout, the keyholder's own build among them", async () => {
  const { files } = await assembled();
  for (const name of PROGRAM_NAMES)
    assert.ok(
      (files.get(`${name}/worker.js`) ?? assert.fail(name)).every((byte) => byte < 128),
      name,
    );
});

test("every program of a release starts in the Workers runtime, as it is installed", async () => {
  const release = await opened();
  const { files } = await assembled();
  for (const name of PROGRAM_NAMES) {
    const { settings } = release.programs[name];
    const objects = settings.bindings.flatMap((one) =>
      one.is === "object" ? [[one.name, { className: one.class, useSQLite: true }]] : [],
    );
    const runtime = new Miniflare(
      convertV4MiniflareOptions({
        modules: modulesOf(files, name, release) as never,
        compatibilityDate: settings.compatibilityDate,
        compatibilityFlags: [...settings.compatibilityFlags],
        cf: false,
        durableObjects: Object.fromEntries(objects),
      }),
    );
    try {
      await runtime.ready;
      const answer = await runtime.dispatchFetch("https://copy.example.org/api/offered", {
        method: "POST",
        body: "{}",
      });
      // The main program is told the release's own facts; a member answers something of its own.
      if (name === "main") assert.deepEqual(await answer.json(), { build: "1.2.3" });
      else if (settings.program !== "keyholder") assert.equal(await answer.text(), name);
      else await answer.arrayBuffer();
    } finally {
      await runtime.dispose();
    }
  }
});

// canon:r1qrnb — The stranger's checker recomputes recipes and bindings, and stays one self-contained file
// canon:k08bds — There is one open checker, built from the same check code Civicsmith runs
test("the checker and the copy program run alone, as one file each, with nothing installed beside them", async () => {
  const { files } = await assembled();
  const folder = await folderOf({
    "check-case.mjs": files.get("main/interface/release/check-case.mjs") ?? assert.fail(),
    "team-copy.mjs": files.get("main/interface/release/team-copy.mjs") ?? assert.fail(),
  });
  assert.deepEqual(await run(join(folder, "check-case.mjs"), []), { status: 0, out: "check alone\n" });
  assert.deepEqual(await run(join(folder, "team-copy.mjs"), []), { status: 0, out: "copy alone\n" });
});

test("the checker and the copy program say by how they end what they could read", async () => {
  const [checkCase, teamCopy] = ["check-case", "team-copy"].map((name) =>
    fileURLToPath(new URL(`../src/entries/${name}.ts`, import.meta.url)),
  ) as [string, string];
  const folder = await folderOf({ "case.zip": "no case", "copy/manifest.json": "no manifest" });
  // 2: what was given is no case, which says nothing about one.
  assert.equal((await run(checkCase, [join(folder, "case.zip")])).status, 2);
  // 1: the copy was read, and is not verified.
  assert.equal((await run(teamCopy, ["check", join(folder, "copy")])).status, 1);
  const take = ["take", join(folder, "taken"), "--from", "https://copy.example.org", "--reason", "a test"];
  // 2: with no credential it reaches nothing.
  assert.equal((await run(teamCopy, take, { CIVICSMITH_OPERATOR_TOKEN: "" })).status, 2);
});

// canon:8fkk1v — The container images a release needs are published in a public registry at each release
test("an image that states its build is built anew for each version, and one that does not only when it changes", async () => {
  const [one, other] = [await imagesToPublish("1.2.3", packages), await imagesToPublish("1.2.4", packages)];
  const changed = one.filter(({ builtFrom }, at) => builtFrom !== other[at]?.builtFrom).map(({ name }) => name);
  assert.deepEqual(changed.sort(), ["ai-tester", "archive-worker"]);
  assert.deepEqual(one.map(({ name }) => name).sort(), [
    "ai-tester",
    "archive-worker",
    "file-scanner-renderer",
    "file-scanner-scanner",
  ]);
  for (const { repository, builtFrom, command } of one) {
    assert.ok(command.includes(`${repository}:1.2.3`));
    assert.ok(command.includes(`org.civicsmith.built-from=${builtFrom}`));
  }
});
