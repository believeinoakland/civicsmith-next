// The files served beside the main program.
import type { OpenRelease, ProgramName, ReleasedFile } from "@civicsmith/dist-bundler";
import { sha256 } from "@civicsmith/kernel-grammar";
import { at, type Failed } from "../cloudflare/call.ts";
import { nameOf } from "../cloudflare/names.ts";
import { isFields, listIn, textIn } from "../read.ts";
import { type Stop, stop } from "../work/ends.ts";
import type { Work } from "../work/work.ts";

/** What a browser is told that a file is, by its ending. */
const KINDS: Readonly<Record<string, string>> = {
  ...{ html: "text/html", js: "text/javascript", mjs: "text/javascript", css: "text/css", json: "application/json" },
  ...{ svg: "image/svg+xml", png: "image/png", ico: "image/x-icon", webp: "image/webp", woff2: "font/woff2" },
  ...{ txt: "text/plain", wasm: "application/wasm", webmanifest: "application/manifest+json", map: "application/json" },
};
const endingOf = (path: string): string => /\.([a-z0-9]+)$/.exec(path)?.[1] ?? "";

/** The name by which Cloudflare knows a file's bytes, which it keeps with the kind they were sent as: so two files of the
 *  same bytes and another ending have two. */
const keyOf = ({ path, sha256: digest }: ReleasedFile): string => sha256(`${digest} ${endingOf(path)}`).slice(0, 32);

const FOLDER = "interface/";

/** Reads a file of the release, held to its signature. */
// canon:fk45kv — The installer refuses to half-install: what is missing is found before anything is created
export async function fileOf(release: Pick<OpenRelease, "read">, file: ReleasedFile): Promise<Uint8Array | Stop> {
  const read = await release.read(file);
  if (read.ok) return read.value;
  return "file" in read ? stop(read.code, read.file) : stop("release_refused");
}

/** Takes the program that the files are beside, sends those that Cloudflare doesn't have, and answers the token by which
 *  the program's upload takes them all. Cloudflare says itself which it lacks, so what an upload that was broken off sent
 *  isn't sent again. */
export async function sendAssets(
  { permission, reach, release, plan }: Work,
  program: ProgramName,
): Promise<{ readonly jwt: string } | Stop | Failed> {
  const files = release.programs[program].files.filter(({ kind }) => kind === "interface");
  const byKey = new Map(files.map((file) => [keyOf(file), file]));
  const manifest = Object.fromEntries(
    files.map((file) => [`/${file.path.slice(FOLDER.length)}`, { hash: keyOf(file), size: file.bytes }]),
  );
  const { account, name } = plan;
  const begun = await permission.ask(
    reach,
    at`/accounts/${account}/workers/scripts/${nameOf(name, program)}/assets-upload-session`,
    { method: "POST", body: { manifest }, again: true },
  );
  if (!begun.ok) return begun;
  const { jwt: session, buckets } = isFields(begun.value) ? begun.value : {};
  if (typeof session !== "string" || !Array.isArray(buckets)) return stop("cloudflare_refused");
  const asked = buckets.map(listIn).filter((bucket) => bucket.length > 0);
  let done = asked.length === 0 ? session : null;
  for (const bucket of asked) {
    const body = new FormData();
    for (const key of bucket) {
      const file = byKey.get(textIn(key) ?? "");
      if (file === undefined) return stop("cloudflare_refused");
      const bytes = await fileOf(release, file);
      if (!(bytes instanceof Uint8Array)) return bytes;
      const type = KINDS[endingOf(file.path)] ?? "application/octet-stream";
      body.append(keyOf(file), new Blob([base64(bytes)], { type }), keyOf(file));
    }
    const sent = await permission.ask(reach, `${at`/accounts/${account}/workers/assets/upload`}?base64=true`, {
      ...{ method: "POST", body, again: true, session },
    });
    if (!sent.ok) return sent;
    done = (isFields(sent.value) ? textIn(sent.value["jwt"]) : null) ?? done;
  }
  // Without it Cloudflare hasn't said that it has them all.
  return done === null ? stop("cloudflare_refused") : { jwt: done };
}

/** Bytes as base64, a piece at a time, each of whole threes. */
function base64(bytes: Uint8Array): string {
  const piece = 24_576;
  const texts: string[] = [];
  for (let from = 0; from < bytes.length; from += piece)
    texts.push(btoa(String.fromCharCode(...bytes.subarray(from, from + piece))));
  return texts.join("");
}
