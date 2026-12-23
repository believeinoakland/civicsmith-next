// The files of a folder, read and written.
import { lstat, mkdir, readdir, readFile, stat, writeFile } from "node:fs/promises";
import { dirname, join, resolve } from "node:path";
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

/** The places of a file, or of all that a folder holds but its folders, from the folder given, in one order on every
 *  machine. What is no file, as a link is none, is among them: `isFile` tells it apart. */
export async function placesUnder(folder: string, place: string): Promise<readonly string[]> {
  if (!(await stat(join(folder, place))).isDirectory()) return [place];
  const found = await readdir(join(folder, place), { recursive: true, withFileTypes: true });
  return found
    .filter((each) => !each.isDirectory())
    .map((each) => join(each.parentPath, each.name).slice(folder.length + 1))
    .sort();
}

export const isFile = async (folder: string, place: string): Promise<boolean> =>
  (await lstat(join(folder, place))).isFile();

export const placesIn = (folder: string): Promise<readonly string[]> => placesUnder(resolve(folder), ".");
