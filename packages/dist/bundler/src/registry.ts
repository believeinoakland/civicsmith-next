// The images of a release, read back from the public registry before anything names them.
import type { Outcome } from "@civicsmith/kernel-grammar";
import type { ImageStale, ImageUnpublished, ImageUnread, PublishedImage } from "../contract.ts";
import { BUILT_FROM } from "./images.ts";
import { jsonOf, sha256Of, textOf } from "./read.ts";

const REGISTRY = "https://registry-1.docker.io/v2/civicsmith";
/** Where anybody is given leave to read a public image. */
const LEAVE = "https://auth.docker.io/token?service=registry.docker.io&scope=repository:civicsmith";
/** The forms of a manifest of one image for one platform, which is what the command that builds one publishes. */
const MANIFESTS = "application/vnd.oci.image.manifest.v1+json, application/vnd.docker.distribution.manifest.v2+json";
const MOST_MS = 30_000;

type Fetch = (address: string, how: RequestInit) => Promise<Response>;
type Fields = { readonly [name: string]: Fields | undefined };

/** What an address holds; `absent` where it holds nothing for anybody; or `null` where that can't be told. */
async function had(fetch: Fetch, address: string, headers: Readonly<Record<string, string>>) {
  try {
    const answer = await fetch(address, {
      headers: { "user-agent": "civicsmith-bundler", ...headers },
      signal: AbortSignal.timeout(MOST_MS),
    });
    if (answer.status === 401 || answer.status === 404) return "absent";
    return answer.ok ? new Uint8Array(await answer.arrayBuffer()) : null;
  } catch {
    return null;
  }
}

/** The same, held to the digest it was asked for by. */
async function hadBy(fetch: Fetch, address: string, digest: string, headers: Readonly<Record<string, string>>) {
  const bytes = await had(fetch, `${address}/${digest}`, headers);
  if (bytes === null || bytes === "absent") return bytes;
  return `sha256:${await sha256Of(bytes)}` === digest ? (jsonOf(textOf(bytes)) as Fields | null) : "absent";
}

async function readImage({ name, digest, builtFrom }: PublishedImage, fetch: Fetch) {
  const leave = await had(fetch, `${LEAVE}/${name}:pull`, {});
  const token = leave === null || leave === "absent" ? null : (jsonOf(textOf(leave)) as { token?: unknown } | null);
  if (typeof token?.token !== "string") return "image_unread";
  const authorization = `Bearer ${token.token}`;
  const manifest = await hadBy(fetch, `${REGISTRY}/${name}/manifests`, digest, { authorization, accept: MANIFESTS });
  if (manifest === null) return "image_unread";
  const its = manifest === "absent" ? undefined : (manifest.config?.digest as unknown);
  if (typeof its !== "string") return "image_unpublished";
  const config = await hadBy(fetch, `${REGISTRY}/${name}/blobs`, its, { authorization });
  if (config === null) return "image_unread";
  const { os, architecture, config: made } = (config === "absent" ? {} : config) as Readonly<Record<string, unknown>>;
  if (os !== "linux" || architecture !== "amd64") return "image_unpublished";
  return (made as Fields | undefined)?.Labels?.[BUILT_FROM] === (builtFrom as unknown) ? null : "image_stale";
}

// canon:kak2av — A release is a signed statement about bytes, decided only by what was read back
// canon:8fkk1v — The container images a release needs are published in a public registry at each release
export async function readImages(
  images: readonly PublishedImage[],
  fetch: Fetch,
): Promise<Outcome<null, ImageUnpublished | ImageStale | ImageUnread, { readonly image: string }>> {
  for (const image of images) {
    const code = await readImage(image, fetch);
    if (code !== null) return { ok: false, code, image: image.name };
  }
  return { ok: true, value: null };
}
