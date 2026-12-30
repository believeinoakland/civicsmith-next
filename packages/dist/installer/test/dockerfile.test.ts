// Reading a release's Dockerfile: the two there are, and what is refused before anything is made.
import assert from "node:assert/strict";
import { readdirSync, readFileSync } from "node:fs";
import { test } from "node:test";
import { fileURLToPath } from "node:url";
import { filesNeeded, makingOf } from "../maker/dockerfile.ts";
import { there } from "./world.ts";

const DOCKERFILE = "container/Dockerfile";

/** The files of a package of the fleet that an image could be made from. */
function filesOf(member: string): { readonly text: string; readonly places: readonly string[] } {
  const folder = fileURLToPath(new URL(`../../../fleet/${member}/`, import.meta.url));
  const places = ["src", "container"].flatMap((name) =>
    readdirSync(`${folder}${name}`, { recursive: true, withFileTypes: true })
      .filter((each) => each.isFile())
      .map((each) => `${each.parentPath}/${each.name}`.slice(folder.length)),
  );
  return { text: readFileSync(`${folder}${DOCKERFILE}`, "utf8"), places };
}

// canon:ef9gr8 — Each member reaches a team as one bundled, hashed, signed artifact, and the installer never skips its verification
test("the Dockerfiles of a release are read whole, each stage from an image held to its digest", () => {
  const browser = filesOf("browser");
  const programs = filesOf("provider-programs");
  const all = [
    [browser, null, {}, 1],
    [programs, "npm", { PROGRAM: "codex", NODE: "node24" }, 5],
    [programs, "pypi", { PROGRAM: "vibe" }, 5],
    [programs, "image", {}, 5],
  ] as const;
  for (const [{ text, places }, target, given, count] of all) {
    const read = makingOf(text, target, given, places);
    assert.ok(read.ok, JSON.stringify(read));
    const { stages, last } = read.value;
    assert.equal(stages.size, count, `${target} is made from the stages it needs and no other`);
    assert.deepEqual([...stages.keys()].at(-1), last, "what a stage needs is made before it");
    assert.deepEqual(there(stages.get(last)).says.command, ["node", "/app/container/main.mts"]);
    assert.ok(filesNeeded(read.value).includes("container/main.mts"));
  }
  const npm = makingOf(programs.text, "npm", { PROGRAM: "codex" }, programs.places);
  assert.ok(npm.ok);
  const locks = filesNeeded(npm.value).filter((place) => place.startsWith("container/locks/"));
  assert.ok(locks.length > 0 && locks.every((place) => place.startsWith("container/locks/codex/")));
  // A provider's own file is none of the release's.
  assert.equal(makingOf(programs.text, "supplied", { PROGRAM: "muse" }, programs.places).ok, false);
});

test("a line that the maker doesn't know is refused, and named", () => {
  const base = `FROM node:22@sha256:${"a".repeat(64)} AS host`;
  const refused = (line: string) => ({ ok: false, code: "dockerfile_refused", line });
  const made = (...lines: readonly string[]) =>
    makingOf([base, ...lines].join("\n"), null, {}, ["src/a.ts", "src/b.ts"]);
  for (const line of [
    'ENTRYPOINT ["node"]',
    "ADD https://example.org/a /a",
    "USER node",
    "COPY src/c.ts /app/",
    "COPY ../a.ts /app/",
    "COPY src/a.ts app/",
    "COPY --chown=1 src/a.ts /app/",
    "COPY --from=later /a /a",
    "RUN --network=none true",
    "RUN <<EOF",
    'RUN ["true"]',
    "ENV A=$B",
    "ARG A",
    "CMD node",
    "WORKDIR /app/../etc",
    "COPY src/* /app",
    "COPY s*c /app/",
    "RUN true \\",
  ])
    assert.deepEqual(made(line), refused(line));
  for (const line of ["FROM node:22", "FROM $BASE", "FROM later", `${base}\n${base}`, `# escape=x\n${base}`])
    assert.equal(makingOf(line, null, {}, []).ok, false, line);

  const read = made(
    "ARG A=one",
    "ENV B=$A",
    "WORKDIR /app",
    "# a comment",
    "COPY src/*.ts \\",
    " # within",
    " b/",
    "RUN x $A",
  );
  assert.ok(read.ok, JSON.stringify(read));
  assert.deepEqual(there(read.value.stages.get(0)).acts, [
    { do: "folder", path: "/app" },
    {
      ...{ do: "put", mode: null },
      files: [
        { from: "src/a.ts", to: "/app/b/a.ts" },
        { from: "src/b.ts", to: "/app/b/b.ts" },
      ],
    },
    // What a command names is its shell's to read.
    { do: "run", command: "x $A", mounts: [], args: { A: "one" }, env: { B: "one" }, dir: "/app" },
  ]);
});
