// A program's sign-in between two requests: the few files it is kept in, packed and sealed. Only here is it ever open,
// in the container, for the length of one request.

import { createCipheriv, createDecipheriv, randomBytes } from "node:crypto";
import { chown, lstat, mkdir, readdir, readFile, realpath, writeFile } from "node:fs/promises";
import { basename, dirname, join, relative, sep } from "node:path";
import { isFields, parsed, type Sealing } from "../src/wire.ts";

/** One kept file: its place under the home folder, and its bytes in base64. */
export type Packed = readonly (readonly [path: string, bytes: string])[];

/** A place a sign-in is kept in, under the home folder: a file, or a folder with all in it, ending in `/`; or the files
 *  of a folder, and of those in it, whose names match. */
export type Keep = string | { readonly folder: string; readonly names: RegExp };

/** Files a database has beside its own while it is open: they come, go, and lie empty. */
const BESIDE = /-(?:wal|shm|journal)$/;

/** Whether a file's text is there to its end, as far as it tells: JSON is, once it can be read. Some programs write lines
 *  of comment above it. */
export const isWhole = (path: string, text: string): boolean =>
  text.trim() !== "" && (!path.endsWith(".json") || parsed(text.replace(/^\s*\/\/.*$/gm, "")) !== undefined);

/** Whether packed files are a sign-in as a program leaves it: each written to its end, and none of `before` gone. */
export const areWhole = (files: Packed, before: Packed = []): boolean =>
  files.length > 0 &&
  files.every(([path, bytes]) => BESIDE.test(path) || isWhole(path, Buffer.from(bytes, "base64").toString("latin1"))) &&
  before.every(([path]) => BESIDE.test(path) || files.some(([now]) => now === path));

/** The most the kept files may come to. A sign-in is some kilobytes; what is larger is not one. */
const KEPT_MAX = 1024 * 1024;

const FORM = "v1.";
const NONCE = 12;
const TAG = 16;

type Owner = { readonly uid: number; readonly gid: number } | null;

/** Reads the files `keeps` names, in order of their paths; a link, in a path or at its end, is passed over, since it may
 *  lead out of the home folder. Null when they are too large. */
export async function pack(home: string, keeps: readonly Keep[]): Promise<Packed | null> {
  const root = await realpath(home);
  const found = new Map<string, string>();
  let size = 0;
  const take = async (path: string, names: RegExp | null): Promise<void> => {
    const stat = await lstat(path).catch(() => null);
    if (stat?.isDirectory()) {
      for (const name of (await readdir(path)).sort()) await take(join(path, name), names);
    } else if (stat?.isFile() && (names === null || names.test(basename(path)))) {
      size += stat.size;
      if (size <= KEPT_MAX) found.set(relative(root, path), (await readFile(path)).toString("base64"));
    }
  };
  for (const keep of keeps) {
    const [path, names] = typeof keep === "string" ? [keep, null] : [keep.folder, keep.names];
    const place = join(root, path);
    if ((await realpath(place).catch(() => null)) === place.replace(/\/$/, "")) await take(place, names);
  }
  return size > KEPT_MAX ? null : [...found].sort(([a], [b]) => (a < b ? -1 : 1));
}

/** Writes packed files back under a home folder, for the user the program runs as. */
export async function unpack(home: string, files: Packed, owner: Owner): Promise<void> {
  for (const [path, bytes] of files) await put(home, path, Buffer.from(bytes, "base64"), owner);
}

/** Writes one file under a home folder, with the folders above it, for the program alone to read. */
export async function put(home: string, path: string, bytes: Uint8Array | string, owner: Owner): Promise<string> {
  const file = join(home, path);
  if (!file.startsWith(home + sep)) throw new Error("a kept file lies outside the home folder");
  const made: string[] = [];
  for (let folder = dirname(file); folder.length > home.length; folder = dirname(folder)) made.unshift(folder);
  await mkdir(dirname(file), { recursive: true, mode: 0o700 });
  await writeFile(file, bytes, { mode: 0o600 });
  if (owner !== null) for (const each of [...made, file]) await chown(each, owner.uid, owner.gid);
  return file;
}

export function seal(files: Packed, { key, bound }: Sealing): string {
  const nonce = randomBytes(NONCE);
  const cipher = createCipheriv("aes-256-gcm", Buffer.from(key, "base64"), nonce).setAAD(Buffer.from(bound));
  const sealed = Buffer.concat([cipher.update(JSON.stringify(files), "utf8"), cipher.final()]);
  return FORM + Buffer.concat([nonce, sealed, cipher.getAuthTag()]).toString("base64");
}

/** The files sealed, or null when they were not sealed under this key and for this sign-in. */
export function open(sealed: string, { key, bound }: Sealing): Packed | null {
  if (!sealed.startsWith(FORM)) return null;
  const bytes = Buffer.from(sealed.slice(FORM.length), "base64");
  try {
    const decipher = createDecipheriv("aes-256-gcm", Buffer.from(key, "base64"), bytes.subarray(0, NONCE))
      .setAAD(Buffer.from(bound))
      .setAuthTag(bytes.subarray(-TAG));
    const text = Buffer.concat([decipher.update(bytes.subarray(NONCE, -TAG)), decipher.final()]).toString("utf8");
    return parsed(text) as Packed;
  } catch {
    return null;
  }
}

/** What the program's own files are read from, for an adapter. */
export const readUnder = (home: string, path: string): Promise<string | null> =>
  readFile(join(home, path), "utf8").catch(() => null);

export const isSealing = (v: unknown): v is Sealing & Readonly<Record<string, unknown>> =>
  isFields(v) && typeof v.key === "string" && Buffer.from(v.key, "base64").length === 32 && typeof v.bound === "string";
