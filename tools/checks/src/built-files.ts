// Whether each committed built file is what its source builds. Building one can take minutes and a toolchain of its own,
// so nothing is built here: `rebuild` builds a file and records one digest over it and its source together, and the check
// compares that digest. A change to either, without a rebuild, then no longer matches.

import { execFileSync } from "node:child_process";
import { createHash } from "node:crypto";
import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";

/** One built file, or several made together. Either its digest is recorded here, with what it is built from and how; or
 *  a test of its package proves it, by building it again or by holding a file made elsewhere to its stated digest. */
export type Built = { readonly name: string; readonly built: readonly string[] } & (
  | {
      readonly from: readonly string[];
      readonly rebuild: { readonly in: string; readonly run: readonly [string, ...string[]] };
      readonly digest: string;
    }
  | { readonly provedBy: string }
);

/** The list, relative to the root of the checkout. */
export const LIST = "tools/checks/built-files.json";

const git = (root: string, ...args: string[]): string[] =>
  execFileSync("git", args, { cwd: root, encoding: "utf8", maxBuffer: 1 << 28 })
    .split("\0")
    .filter((path) => path !== "" && existsSync(join(root, path)));

/** One digest over the files at `paths` and those in the folders among them, each by its path and its bytes. A file Git
 *  ignores is left out, as a build's own leavings are. */
export function digestOf(root: string, paths: readonly string[]): string {
  const whole = createHash("sha256");
  for (const path of [...new Set(git(root, "ls-files", "-z", "-co", "--exclude-standard", "--", ...paths))].sort()) {
    const bytes = createHash("sha256")
      .update(readFileSync(join(root, path)))
      .digest("hex");
    whole.update(`${bytes}  ${path}\n`);
  }
  return whole.digest("hex");
}

const command = (name: string): string => `node tools/checks/src/built-files.ts rebuild ${name}`;

/** The committed files that say or show that they are built: a compiled module, a trained model, or a source file whose
 *  first lines say what generated it. A test's fixtures are not among them. */
export const lookBuilt = (root: string): string[] =>
  git(root, "ls-files", "-z", "--", "packages", "tools").filter((path) => {
    if (path.includes("/test/")) return false;
    if (/\.(wasm|traineddata)$/.test(path)) return true;
    if (!/\.[cm]?[jt]sx?$/.test(path)) return false;
    const head = readFileSync(join(root, path), "utf8").split("\n", 3);
    return head.some((line) => /^\/[/*]+ (auto-?)?generated (by|from) /i.test(line));
  });

/** What is wrong with the built files of the checkout at `root`, each with what to do about it. */
// canon:zfq92v — A committed built artifact must be exactly what its source builds; a stale artifact fails and does not ship
export function wrong(root: string, list: readonly Built[]): string[] {
  const found: string[] = [];
  const listed = new Set(list.flatMap(({ built }) => built));
  for (const each of list) {
    const from = "from" in each ? each.from : [each.provedBy];
    const gone = [...each.built, ...from].filter((path) => !existsSync(join(root, path)));
    if (gone.length > 0) found.push(`${each.name}: ${gone.join(", ")} is not there. Correct its entry in ${LIST}.`);
    else if ("from" in each && digestOf(root, [...each.built, ...each.from]) !== each.digest)
      found.push(
        `${each.name}: it or its source changed since it was last built. Run \`${command(each.name)}\` and commit what it writes.`,
      );
  }
  for (const path of lookBuilt(root))
    if (!listed.has(path))
      found.push(
        `${path}: it looks like a built file and nothing holds it to its source. Add it to ${LIST}, with what it is built from and the command that builds it, then run \`${command("<name>")}\`.`,
      );
  return found;
}

/** Builds the files of one entry from their source and records their digest in the list. Throws, recording nothing,
 *  where the build fails. `format` lays out the files it is given as the rest of the repository is, before the digest. */
export function rebuild(root: string, name: string, format: (paths: readonly string[]) => void = () => {}): void {
  const list: Built[] = JSON.parse(readFileSync(join(root, LIST), "utf8"));
  const each = list.find((one) => one.name === name);
  if (each === undefined || !("from" in each)) throw new Error(`${LIST} has nothing to rebuild by the name ${name}`);
  const [program, ...args] = each.rebuild.run;
  execFileSync(program, args, { cwd: join(root, each.rebuild.in), stdio: "inherit" });
  format(each.built.filter((path) => !/\.(wasm|traineddata)$/.test(path)));
  const digest = digestOf(root, [...each.built, ...each.from]);
  const text = JSON.stringify(
    list.map((one) => (one === each ? { ...one, digest } : one)),
    null,
    2,
  );
  writeFileSync(join(root, LIST), `${text}\n`);
  format([LIST]);
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const root = execFileSync("git", ["rev-parse", "--show-toplevel"], { encoding: "utf8" }).trim();
  const [act, name] = process.argv.slice(2);
  if (act === "rebuild") {
    rebuild(root, name ?? "", (paths) =>
      execFileSync("pnpm", ["exec", "biome", "format", "--write", ...paths], { cwd: root, stdio: "inherit" }),
    );
  } else {
    const list: Built[] = JSON.parse(readFileSync(join(root, LIST), "utf8"));
    const found = wrong(root, list);
    console.log(found.length === 0 ? `${list.length} built files are what their source builds` : found.join("\n"));
    if (found.length > 0) process.exitCode = 1;
  }
}
