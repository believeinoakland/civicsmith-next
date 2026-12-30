// Fetching an image from Docker Hub by its digest, and sending one to the account's own registry.
import { createHash } from "node:crypto";
import { createReadStream, createWriteStream } from "node:fs";
import { stat } from "node:fs/promises";
import { join } from "node:path";
import { Readable, Transform } from "node:stream";
import { pipeline } from "node:stream/promises";
import type { Leave } from "./wire.ts";

/** What of the network the registries are reached by. */
export type Reach = (address: string, how?: RequestInit) => Promise<Response>;

const HUB = "https://registry-1.docker.io/v2";
const HUB_LEAVE = "https://auth.docker.io/token?service=registry.docker.io&scope=repository:";
const MANIFEST = "application/vnd.oci.image.manifest.v1+json";
const MANIFESTS = `${MANIFEST}, application/vnd.docker.distribution.manifest.v2+json`;

export class Failure extends Error {
  readonly code: "base_unread" | "base_altered" | "sending_refused" | "leave_ended";
  constructor(code: Failure["code"]) {
    super(code);
    this.code = code;
  }
}

export const digestOf = (bytes: Uint8Array): string => `sha256:${createHash("sha256").update(bytes).digest("hex")}`;

type Described = { readonly digest: string; readonly mediaType: string; readonly size: number };
export type Config = {
  readonly architecture?: string;
  readonly os?: string;
  readonly config?: {
    readonly Env?: readonly string[] | null;
    readonly Cmd?: readonly string[] | null;
    readonly Entrypoint?: readonly string[] | null;
    readonly WorkingDir?: string;
    readonly User?: string;
    readonly ExposedPorts?: Readonly<Record<string, object>> | null;
    readonly Labels?: Readonly<Record<string, string>> | null;
  };
};
/** An image as it was fetched: what it says of itself, and its layers, each a file here, the lowest first. */
export type Fetched = {
  readonly config: Config;
  readonly layers: readonly { readonly file: string; readonly type: string }[];
};

/** How often a question whose answer didn't come whole is asked. */
const TRIES = 4;

async function patiently<T>(does: () => Promise<T>): Promise<T> {
  for (let tried = 1; ; tried += 1)
    try {
      return await does();
    } catch (failure) {
      if (failure instanceof Failure || tried === TRIES) throw failure;
      await new Promise((resolve) => setTimeout(resolve, tried * 1_000));
    }
}

/** Fetches an image by its digest into a folder, everything of it held to a digest that this one leads to. */
// canon:ef9gr8 — Each member reaches a team as one bundled, hashed, signed artifact, and the installer never skips its verification
export async function fetched(
  reach: Reach,
  { image, digest }: { readonly image: string; readonly digest: string },
  folder: string,
): Promise<Fetched> {
  const named = image.replace(/:[\w.-]+$/, "").replace(/^docker\.io\//, "");
  // Of another registry nothing is fetched: no release names one.
  if (/^[^/]*[.:][^/]*\//.test(named)) throw new Failure("base_unread");
  const repository = named.includes("/") ? named : `library/${named}`;
  const asked = async (path: string): Promise<Response> => {
    // It lasts minutes, and a layer may take as long.
    const leave = await reach(`${HUB_LEAVE}${repository}:pull`);
    if (!leave.ok) throw new Error("away");
    const { token } = (await leave.json()) as { readonly token?: string };
    const answer = await reach(`${HUB}/${repository}/${path}`, {
      headers: { authorization: `Bearer ${token}`, accept: MANIFESTS },
    });
    if (answer.ok) return answer;
    if (answer.status === 429 || answer.status >= 500) throw new Error("away");
    throw new Failure("base_unread");
  };
  const held = (path: string, wanted: string): Promise<unknown> =>
    patiently(async () => {
      const bytes = new Uint8Array(await (await asked(path)).arrayBuffer());
      if (digestOf(bytes) !== wanted) throw new Failure("base_altered");
      return JSON.parse(new TextDecoder().decode(bytes));
    });
  try {
    const manifest = (await held(`manifests/${digest}`, digest)) as {
      readonly config?: Described;
      readonly layers?: readonly Described[];
    };
    // A list of images for several platforms has neither, and no Dockerfile of a release names one.
    if (manifest.config === undefined || manifest.layers === undefined) throw new Failure("base_unread");
    // Each names a file here too.
    if (![manifest.config, ...manifest.layers].every(({ digest: of }) => /^sha256:[0-9a-f]{64}$/.test(of)))
      throw new Failure("base_unread");
    const config = (await held(`blobs/${manifest.config.digest}`, manifest.config.digest)) as Config;
    if (config.os !== "linux" || config.architecture !== "amd64") throw new Failure("base_unread");
    const layers: { file: string; type: string }[] = [];
    for (const { digest: of, mediaType: type } of manifest.layers) {
      const file = join(folder, of.replace(":", "-"));
      await patiently(async () => {
        const { body } = await asked(`blobs/${of}`);
        if (body === null) throw new Error("away");
        const hash = createHash("sha256");
        await pipeline(Readable.fromWeb(body as never), hashing(hash), createWriteStream(file));
        if (`sha256:${hash.digest("hex")}` !== of) throw new Failure("base_altered");
      });
      layers.push({ file, type });
    }
    return { config, layers };
  } catch (failure) {
    throw failure instanceof Failure ? failure : new Failure("base_unread");
  }
}

/** Passes bytes on, and has a hash take each. */
export const hashing = (hash: ReturnType<typeof createHash>): Transform =>
  new Transform({
    transform(piece: Uint8Array, _, done) {
      hash.update(piece);
      done(null, piece);
    },
  });

/** How much of a layer is sent at once: less than a request to Cloudflare may hold. */
const PIECE = 64 * 1024 * 1024;

export type ToSend = {
  readonly config: Uint8Array;
  readonly layer: { readonly file: string; readonly digest: string };
};

/** Sends an image to a repository of the account's registry, and answers its digest there. What an earlier sending
 *  brought there whole isn't sent again. */
export async function sent(
  reach: Reach,
  { registry, user, password }: Leave,
  { repository, tag }: { readonly repository: string; readonly tag: string },
  { config, layer }: ToSend,
): Promise<string> {
  const base = `https://${registry}/v2/${repository}`;
  const authorization = `Basic ${Buffer.from(`${user}:${password}`).toString("base64")}`;
  const asked = async (address: string, how: RequestInit & { readonly headers?: Record<string, string> } = {}) => {
    // The leave goes to this registry alone, wherever an answer leads.
    if (new URL(address).host !== registry) throw new Failure("sending_refused");
    const answer = await reach(address, { ...how, redirect: "manual", headers: { ...how.headers, authorization } });
    if (answer.status === 401 || answer.status === 403) throw new Failure("leave_ended");
    return answer;
  };
  /** What isn't as it should be: another try may do where the registry was away, and nothing does where it said no. */
  const wrong = ({ status }: Response): Error =>
    status === 429 || status >= 500 ? new Error("away") : new Failure("sending_refused");

  const putBlob = (
    digest: string,
    size: number,
    pieceOf: (from: number, to: number) => Promise<Uint8Array<ArrayBuffer>>,
  ) =>
    patiently(async () => {
      if ((await asked(`${base}/blobs/${digest}`, { method: "HEAD" })).ok) return;
      let answer = await asked(`${base}/blobs/uploads/`, { method: "POST" });
      if (answer.status !== 202) throw wrong(answer);
      const most = Number(answer.headers.get("oci-chunk-max-length") ?? 0);
      const piece = most > 0 ? Math.min(most, PIECE) : PIECE;
      const next = (): string => new URL(answer.headers.get("location") ?? "", `${base}/blobs/uploads/`).href;
      for (let from = 0; from < size; from += piece) {
        const bytes = await pieceOf(from, Math.min(from + piece, size));
        answer = await asked(next(), {
          method: "PATCH",
          headers: {
            "content-type": "application/octet-stream",
            "content-range": `${from}-${from + bytes.length - 1}`,
          },
          body: bytes,
        });
        if (answer.status !== 202) throw wrong(answer);
      }
      const end = new URL(next());
      end.searchParams.set("digest", digest);
      const ended = await asked(end.href, { method: "PUT" });
      if (ended.status !== 201) throw wrong(ended);
    });

  const { size } = await stat(layer.file);
  await putBlob(layer.digest, size, async (start, to) => {
    const pieces: Uint8Array[] = [];
    for await (const piece of createReadStream(layer.file, { start, end: to - 1 })) pieces.push(piece as Uint8Array);
    return new Uint8Array(Buffer.concat(pieces));
  });
  const configDigest = digestOf(config);
  await putBlob(configDigest, config.length, async (from, to) => config.slice(from, to) as Uint8Array<ArrayBuffer>);
  const manifest = JSON.stringify({
    schemaVersion: 2,
    mediaType: MANIFEST,
    config: { mediaType: "application/vnd.oci.image.config.v1+json", digest: configDigest, size: config.length },
    layers: [{ mediaType: "application/vnd.oci.image.layer.v1.tar+gzip", digest: layer.digest, size }],
  });
  await patiently(async () => {
    const put = await asked(`${base}/manifests/${tag}`, {
      ...{ method: "PUT", headers: { "content-type": MANIFEST }, body: manifest },
    });
    if (put.status !== 201) throw wrong(put);
  });
  return digestOf(Buffer.from(manifest));
}
