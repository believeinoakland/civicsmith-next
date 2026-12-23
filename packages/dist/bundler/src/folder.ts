// The files of a folder, read and written.
import { mkdir, readdir, readFile, stat, writeFile } from "node:fs/promises";
import { dirname, join } from "node:path";
import type { Files, ReadFile } from "../contract.ts";
import { isStatable } from "./names.ts";

export const filesIn =
  (folder: string): ReadFile =>
  async (place) => {
    if (!isStatable(place)) return null;
    try {
      return new Uint8Array(await readFile(join(folder, place)));
    } catch {
      return null;
    }
  };

export async function writeFiles(folder: string, files: Files): Promise<void> {
  for (const [place, bytes] of files) {
    await mkdir(dirname(join(folder, place)), { recursive: true });
    await writeFile(join(folder, place), bytes);
  }
}

/** The places of a file, or of every file in a folder, from the folder given, in one order on every machine. */
export async function placesUnder(folder: string, place: string): Promise<readonly string[]> {
  if ((await stat(join(folder, place))).isFile()) return [place];
  const found = await readdir(join(folder, place), { recursive: true, withFileTypes: true });
  return found
    .filter((each) => each.isFile())
    .map((each) => join(each.parentPath, each.name).slice(folder.length + 1))
    .sort();
}
