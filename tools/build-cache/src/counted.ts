// A package's suite, file by file: which of its test files have passed already on all that each rests on (rests.ts),
// whether by `pnpm once` or in a run of the suite before another file was changed. Only the others run, and once all have
// passed the suite has too: its pass is written here as Turborepo writes one, so that `ci` finds it as any other. All of
// it stands outside what any hash counts.

import { existsSync, globSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { zstdCompressSync } from "node:zlib";
import { failingIn } from "./failures.ts";
import { partsOf } from "./parts.ts";
import { type Known, packageOf, type Rests, restsOf } from "./rests.ts";

export type Planned = {
  readonly taskId: string;
  readonly task: string;
  readonly directory: string;
  readonly hash: string;
  readonly logFile: string;
};
export type TestFile = Rests & { readonly file: string; readonly name: string };

/** The test files that the task runs, as suite.ts finds them, or none where the package's script isn't that one. */
export function filesOf(root: string, { task, directory }: Planned): string[] {
  const folder = join(root, directory);
  const manifest = join(folder, "package.json");
  const script = existsSync(manifest) ? JSON.parse(readFileSync(manifest, "utf8")).scripts?.[task] : undefined;
  const [, part] = task.match(/^test(?::([a-z0-9-]+))?$/) ?? [];
  if (!new RegExp(`(^|[ /])src/suite\\.ts${part === undefined ? "" : ` ${part}`}$`).test(script ?? "")) return [];
  const parts = partsOf(folder);
  if (part !== undefined) return existsSync(join(folder, `test/${part}.test.ts`)) ? [`test/${part}.test.ts`] : [];
  return globSync("test/**/*.test.ts", { cwd: folder })
    .sort()
    .filter((file) => !parts.some((each) => file === `test/${each}.test.ts`));
}

/** Those files with what each rests on. None for a folder that isn't counted as a package, as this one: of its files
 *  only what they name counts, and one that names something by a path made of values would pass for what it no longer is. */
export const restsOfFiles = (root: string, suite: Planned, known: Known): TestFile[] => {
  const places = filesOf(root, suite).map((file) => ({
    file: join(root, suite.directory, file),
    name: `${suite.directory}/${file}`,
  }));
  return places.every(({ file }) => packageOf(root, file, known.packages) !== undefined)
    ? places.map((each) => ({ ...restsOf(root, each.file, [], undefined, known), ...each }))
    : [];
};

/** Of a suite's files those that passed though the suite failed: none where its log leaves any doubt which failed. */
export function passedIn(log: string, { directory }: Planned, files: readonly TestFile[]): TestFile[] {
  const failing = failingIn(log)?.map((file) => `${directory}/${file}`);
  if (failing === undefined || !failing.every((each) => files.some(({ name }) => name === each))) return [];
  // A test that one file takes from another is named by the place where it is written.
  return files.filter((each) => !each.files.some((file) => failing.includes(file)));
}

/** A pass as Turborepo keeps one: an archive with the task's log. */
export function passOf({ logFile }: Planned, said: string): Uint8Array<ArrayBuffer> {
  const text = Buffer.from(said);
  const head = Buffer.alloc(512);
  const octal = (value: number, length: number) => `${value.toString(8).padStart(length - 1, "0")}\0`;
  if (Buffer.byteLength(logFile) > 100) throw new Error(`${logFile} is too long a name for an archive`);
  head.write(logFile, 0);
  head.write(octal(0o644, 8), 100);
  head.write(octal(0, 8), 108);
  head.write(octal(0, 8), 116);
  head.write(octal(text.byteLength, 12), 124);
  head.write(octal(0, 12), 136);
  head.write(" ".repeat(8), 148);
  head.write("0", 156);
  head.write("ustar\x0000", 257);
  head.write(
    `${octal(
      head.reduce((sum: number, byte: number) => sum + byte, 0),
      7,
    )} `,
    148,
  );
  const rest = Buffer.alloc(((512 - (text.byteLength % 512)) % 512) + 1024);
  return new Uint8Array(zstdCompressSync(Buffer.concat([head, text, rest])));
}
