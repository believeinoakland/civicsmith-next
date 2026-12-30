// The files of an image: its layers laid one over another in a folder, and a folder packed as one layer.
import { spawn } from "node:child_process";
import { createHash } from "node:crypto";
import { createReadStream, createWriteStream } from "node:fs";
import { lstat, mkdir, readdir, realpath, rm } from "node:fs/promises";
import { basename, dirname, join } from "node:path";
import { Readable } from "node:stream";
import { pipeline } from "node:stream/promises";
import { createGunzip, createGzip, createZstdDecompress } from "node:zlib";
import { type Fetched, hashing } from "./registry.ts";
import { within } from "./within.ts";

/** A base that can't be laid out here as it is. */
export class Unusable extends Error {}

/** How a layer was packed, by its first bytes: its type is what others say of it. */
async function unpackerOf(file: string) {
  let head = Buffer.alloc(0);
  for await (const piece of createReadStream(file, { end: 3 })) head = Buffer.concat([head, piece as Uint8Array]);
  if (head[0] === 0x1f && head[1] === 0x8b) return [createGunzip()];
  return head.equals(Buffer.from([0x28, 0xb5, 0x2f, 0xfd])) ? [createZstdDecompress()] : [];
}

/** Runs `tar` with a layer as it is unpacked, and answers what it wrote. */
async function tarOver(file: string, args: readonly string[]): Promise<string> {
  const tar = spawn("tar", args, { stdio: ["pipe", "pipe", "ignore"] });
  const wrote: Buffer[] = [];
  tar.stdout.on("data", (piece: Buffer) => wrote.push(piece));
  const ended = new Promise<number | null>((resolve, reject) => tar.on("error", reject).on("close", resolve));
  const [code] = await Promise.all([
    ended,
    // It may be done before the last of the padding was read. A layer that ends too early is another thing: `tar` may take
    // what there is of it for the whole.
    pipeline([createReadStream(file), ...(await unpackerOf(file)), tar.stdin]).catch(
      ({ code: why }: { code?: string }) => {
        if (/^(?:Z_|ZSTD_|EIO$|ENOENT$)/.test(why ?? "")) throw new Unusable("a layer can't be read");
      },
    ),
  ]);
  if (code !== 0) throw new Unusable("a layer can't be unpacked");
  return Buffer.concat(wrote).toString();
}

/** One line of what `tar` lists, each name in quotes: the place, and where it is a hard link what it is one to. */
type Listed = { readonly name: string; readonly linked: string | null };

const ESCAPED: Readonly<Record<string, number>> = { a: 7, b: 8, t: 9, n: 10, v: 11, f: 12, r: 13 };
const byteOf = (escaped: string): number =>
  /^\d/.test(escaped) ? Number.parseInt(escaped, 8) : (ESCAPED[escaped] ?? escaped.charCodeAt(0));

function listedIn(line: string): Listed {
  const [name, linked] = [...line.matchAll(/"((?:[^"\\]|\\.)*)"/g)].map(([, quoted = ""]) =>
    Buffer.concat(
      [...quoted.matchAll(/\\([0-7]{3}|.)|[^\\]+/g)].map(([text, escaped]) =>
        escaped === undefined ? Buffer.from(text) : Buffer.from([byteOf(escaped)]),
      ),
    )
      .toString()
      .replace(/^\.?\//, ""),
  );
  if (name === undefined || (line.startsWith("h") && linked === undefined))
    throw new Unusable("a layer can't be listed");
  return { name, linked: line.startsWith("h") ? (linked ?? null) : null };
}

/** Lays the layers of an image into an empty folder. A layer says by a file of a certain name what of those below it is
 *  gone (the image format's "whiteouts"). */
export async function laidOut({ layers }: Fetched, root: string): Promise<void> {
  await mkdir(root, { recursive: true });
  for (const { file } of layers) {
    const listed = (await tarOver(file, ["-tv", "--numeric-owner", "--quoting-style=c", "-f", "-"]))
      .split("\n")
      .filter((line) => line !== "")
      .map(listedIn);
    const names = listed.map(({ name }) => name);
    // What a hard link is to is found by `tar` as a place that is written to is.
    const all = [...names, ...listed.flatMap(({ linked }) => (linked === null ? [] : [linked]))];
    if (all.some((name) => name.split("/").includes(".."))) throw new Unusable("a layer leads out of its image");
    for (const name of names.filter((one) => basename(one).startsWith(".wh."))) {
      const folder = await within(root, dirname(name));
      const gone = basename(name).slice(".wh.".length);
      if (gone === "" || gone === "." || gone === "..") throw new Unusable("a layer leads out of its image");
      if (gone !== ".wh..opq") await rm(join(folder, gone), { recursive: true, force: true });
      else for (const one of await readdir(folder).catch(() => [])) await rm(join(folder, one), { recursive: true });
    }
    // A link of a lower layer that is written through is read here by `tar`, for which `/` is this machine's.
    for (const folder of new Set(all.map((name) => dirname(name)))) await staysIn(root, folder);
    const how = ["--numeric-owner", "--same-owner", "-p", "--xattrs", "--xattrs-include=*", "--exclude=.wh.*"];
    await tarOver(file, ["-x", ...how, "-C", root, "-f", "-"]);
  }
}

/** Refuses a folder on the way to which a link stands that leads elsewhere here than it does in the image. */
async function staysIn(root: string, folder: string): Promise<void> {
  const steps = folder.split("/").filter((step) => step !== "" && step !== ".");
  for (let count = 1; count <= steps.length; count += 1) {
    const path = steps.slice(0, count).join("/");
    const there = await lstat(join(root, path)).catch(() => null);
    if (there === null) return;
    if (!there.isSymbolicLink()) continue;
    const leads = await realpath(join(root, path)).catch(() => null);
    if (leads !== (await realpath(await within(root, path)).catch(() => ""))) throw new Unusable("a link leads out");
  }
}

/** Packs all that a folder holds as one layer, but for what the machine puts into every container, and answers the
 *  digests of the layer as it is sent and as it is unpacked. */
export async function packed(
  root: string,
  file: string,
): Promise<{ readonly digest: string; readonly unpacked: string }> {
  const [inside, outside] = [createHash("sha256"), createHash("sha256")];
  const names = (await readdir(root)).sort();
  const how = ["--numeric-owner", "--sort=name", "--xattrs", "--xattrs-include=*", "--one-file-system"];
  const beside = ["proc", "sys", "dev"].map((name) => `--exclude=./${name}/*`);
  const tar = spawn(
    "tar",
    ["-c", "--format=pax", ...how, ...beside, "-C", root, "-f", "-", ...names.map((one) => `./${one}`)],
    {
      stdio: ["ignore", "pipe", "ignore"],
    },
  );
  const ended = new Promise<number | null>((resolve, reject) => tar.on("error", reject).on("close", resolve));
  const [code] = await Promise.all([
    ended,
    pipeline(
      Readable.from(tar.stdout),
      hashing(inside),
      createGzip({ level: 6 }),
      hashing(outside),
      createWriteStream(file),
    ),
  ]);
  if (code !== 0) throw new Error("the image can't be packed");
  return { digest: `sha256:${outside.digest("hex")}`, unpacked: `sha256:${inside.digest("hex")}` };
}
