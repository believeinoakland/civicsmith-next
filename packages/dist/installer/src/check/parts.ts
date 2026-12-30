// Whether every part of the release can be had: its files, each as it was signed, and the images that stand in the
// public registry.
import type { ReleasedImage } from "@civicsmith/dist-bundler";
import type { CheckLine, InstallerReach } from "../../contract.ts";
import { askOutside } from "../outside.ts";
import { isFields, jsonIn } from "../read.ts";
import { putUp, type Release } from "./there.ts";

const REGISTRY = "https://registry-1.docker.io/v2";
/** Where anybody is given leave to read a public image, which is no credential of anybody's. */
const LEAVE = "https://auth.docker.io/token?service=registry.docker.io&scope=repository:";
const MANIFESTS = [
  "application/vnd.oci.image.manifest.v1+json",
  "application/vnd.oci.image.index.v1+json",
  "application/vnd.docker.distribution.manifest.v2+json",
  "application/vnd.docker.distribution.manifest.list.v2+json",
].join(", ");

/** Whether an image can be fetched from the registry it stands in, by its digest. */
// canon:8fkk1v — The container images a release needs are published in a public registry at each release
async function canBeHad(reach: InstallerReach, address: string): Promise<CheckLine["is"]> {
  const [, repository, digest] = /^docker\.io\/([a-z0-9._/-]+)@(sha256:[0-9a-f]{64})$/.exec(address) ?? [];
  if (repository === undefined || digest === undefined) return "not_ready";
  const leave = await askOutside(reach, `${LEAVE}${repository}:pull`);
  const given = leave?.status === 200 ? jsonIn(leave.text) : null;
  const token = isFields(given) ? given["token"] : null;
  if (typeof token !== "string") return "undetermined";
  const said = await askOutside(reach, `${REGISTRY}/${repository}/manifests/${digest}`, {
    method: "HEAD",
    headers: { accept: MANIFESTS, authorization: `Bearer ${token}` },
  });
  if (said?.status === 200) return "ready";
  // The registry answers for one that isn't there, or isn't public, by one of these.
  return said?.status === 404 || said?.status === 401 ? "not_ready" : "undetermined";
}

const isPublished = (image: ReleasedImage): image is ReleasedImage & { readonly from: "published" } =>
  image.from === "published";

// canon:fk45kv — The installer refuses to half-install: what is missing is found before anything is created
export async function partsOf(reach: InstallerReach, release: Release): Promise<readonly CheckLine[]> {
  const line = (is: CheckLine["is"], what: string | null): CheckLine => ({ check: "parts", is, what, at: null });
  const images = putUp(release).flatMap((program) => program.images.filter(isPublished));
  const [files, ...had] = await Promise.all([
    release.readAll(),
    ...images.map(async ({ name, address }) => line(await canBeHad(reach, address), name)),
  ]);
  const lines = [
    ...(files.ok ? [] : [line("not_ready", "file" in files ? files.file : null)]),
    ...had.filter(({ is }) => is !== "ready"),
  ];
  return lines.length > 0 ? lines : [line("ready", null)];
}
