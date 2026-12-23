// The container images: which there are, what each is built from, and how each comes to a team's account.
import { createHash } from "node:crypto";
import { readFile } from "node:fs/promises";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { programCatalog } from "@civicsmith/fleet-provider-programs";
import type { Outcome, Sha256Hex } from "@civicsmith/kernel-grammar";
import type {
  ImageStale,
  ImageToPublish,
  ImageUnpublished,
  MemberName,
  PublishedImage,
  ReleasedImage,
} from "../contract.ts";
import { isFile, placesUnder } from "./folder.ts";

/** The folder of every package, by which a release finds what it is made of. Two images are built from it, since they
 *  run other packages' code as it is. */
export const PACKAGES = join(dirname(fileURLToPath(import.meta.resolve("@civicsmith/dist-bundler"))), "../..");

/** The images that are published: each with its folder among the packages, its Dockerfile there, and its member. */
const PUBLISHED: readonly {
  readonly name: string;
  readonly program: MemberName;
  readonly folder: string;
  readonly dockerfile: string;
}[] = [
  { name: "ai-tester", program: "ai-tester", folder: "", dockerfile: "fleet/ai-tester/container/Dockerfile" },
  {
    name: "archive-worker",
    program: "archive-worker",
    folder: "",
    dockerfile: "fleet/archive-worker/container/Dockerfile",
  },
  ...["renderer", "scanner"].map((which) => ({
    name: `file-scanner-${which}`,
    program: "file-scanner" as const,
    folder: "fleet/file-scanner/container",
    dockerfile: `Dockerfile.${which}`,
  })),
];

export const IMAGE_NAMES: readonly string[] = PUBLISHED.map(({ name }) => name);

const REGISTRY = "docker.io/civicsmith";

/** The label by which an image in the registry says what it was built from. */
export const BUILT_FROM = "org.civicsmith.built-from";

/** Every file of its folder that a Dockerfile copies, itself among them: a folder with all in it, and each file a
 *  pattern names. */
async function builtFrom(folder: string, dockerfile: string): Promise<readonly string[]> {
  const steps = (await readFile(join(folder, dockerfile), "utf8")).replaceAll("\\\n", " ").split("\n");
  const places = new Set([dockerfile]);
  for (const step of steps) {
    const words = step.trim().split(/\s+/);
    if (words[0] !== "COPY" || words.some((word) => word.startsWith("--from="))) continue;
    for (const source of words.slice(1, -1).filter((word) => !word.startsWith("--"))) {
      const pattern = new RegExp(
        `^${source
          .split("*")
          .map((text) => text.replace(/[.+$]/g, "\\$&"))
          .join("[^/]*")}$`,
      );
      const found = source.includes("*")
        ? (await placesUnder(folder, dirname(source))).filter((place) => pattern.test(place))
        : await placesUnder(folder, source);
      if (found.length === 0) throw new Error(`${dockerfile} copies ${source}, which is not there`);
      for (const place of found) {
        // A link left out in silence would be a change that no digest shows.
        if (!(await isFile(folder, place))) throw new Error(`${dockerfile} copies ${place}, which is no file`);
        places.add(place);
      }
    }
  }
  return [...places].sort();
}

/** The digest of what an image is built from: each file's place and digest, the Dockerfile's place and the arguments. */
export async function digestOf(
  folder: string,
  dockerfile: string,
  given: Readonly<Record<string, string>>,
): Promise<Sha256Hex> {
  const of = createHash("sha256").update(`${JSON.stringify([dockerfile, given])}\n`);
  for (const place of await builtFrom(folder, dockerfile)) {
    const file = createHash("sha256").update(await readFile(join(folder, place)));
    of.update(`${file.digest("hex")} ${place}\n`);
  }
  return of.digest("hex") as Sha256Hex;
}

export async function imagesToPublish(version: string, packages = PACKAGES): Promise<readonly ImageToPublish[]> {
  return Promise.all(
    PUBLISHED.map(async ({ name, program, folder: within, dockerfile }) => {
      const folder = join(packages, within);
      const statesBuild = /^ARG BUILD\b/m.test(await readFile(join(folder, dockerfile), "utf8"));
      const given: Readonly<Record<string, string>> = statesBuild ? { BUILD: version } : {};
      const repository = `${REGISTRY}/${name}`;
      const args = Object.entries(given).flatMap(([key, text]) => ["--build-arg", `${key}=${text}`]);
      const source = await digestOf(folder, dockerfile, given);
      return {
        name,
        program,
        repository,
        folder,
        dockerfile,
        arguments: given,
        builtFrom: source,
        command: ["docker", "buildx", "build", "--platform", "linux/amd64", "--provenance=false", ...args].concat([
          "--file",
          join(folder, dockerfile),
          "--tag",
          `${repository}:${version}`,
          "--label",
          `${BUILT_FROM}=${source}`,
          "--push",
          folder,
        ]),
      };
    }),
  );
}

/** The images of each member that are published, by the records of their publishing, each held to what it is built from
 *  now. */
export async function publishedImages(
  version: string,
  records: readonly PublishedImage[],
  packages: string,
): Promise<
  Outcome<ReadonlyMap<MemberName, readonly ReleasedImage[]>, ImageUnpublished | ImageStale, { readonly image: string }>
> {
  const images = new Map<MemberName, readonly ReleasedImage[]>();
  for (const { name, program, repository, builtFrom: now } of await imagesToPublish(version, packages)) {
    const record = records.find((one) => one.name === name);
    if (record === undefined) return { ok: false, code: "image_unpublished", image: name };
    if (record.builtFrom !== now) return { ok: false, code: "image_stale", image: name };
    const image = { name, from: "published" as const, address: `${repository}@${record.digest}` };
    images.set(program, [...(images.get(program) ?? []), image]);
  }
  return { ok: true, value: images };
}

// ---- the images made in the team's account ----

export type Made = { readonly images: readonly ReleasedImage[]; readonly sources: ReadonlyMap<string, Uint8Array> };

const DOCKERFILE = "container/Dockerfile";

/** The browser's one image, and the files it is made from. */
export async function browserImages(packages: string): Promise<Made> {
  const folder = join(packages, "fleet/browser");
  const sources = new Map<string, Uint8Array>();
  for (const place of await builtFrom(folder, DOCKERFILE))
    sources.set(place, new Uint8Array(await readFile(join(folder, place))));
  const image = { name: "browser", from: "made_in_account", dockerfile: DOCKERFILE, target: null } as const;
  return { images: [{ ...image, arguments: {}, supplied: false, version: null }], sources };
}

/** The first whole number of a range of Node's versions that a package asks for, or 0 where it asks for none. */
const nodeAsked = (range: unknown): number => Number(/\d+/.exec(typeof range === "string" ? range : "")?.[0] ?? 0);

/** The image of each AI provider's program, by the locks its files hold: a package of npm's or of PyPI's is held to its
 *  lock; a program that states no version is given out only as a file; and one with a version and no lock is copied from
 *  its provider's own image, which the Dockerfile names by digest. */
// canon:3z91de — `fleet/provider-programs`: AI providers' own programs, run for the members who sign in to them
export function programImages(sources: ReadonlyMap<string, Uint8Array>): readonly ReleasedImage[] {
  return programCatalog.map(({ program, version }) => {
    const lock = sources.get(`container/locks/${program}/package-lock.json`);
    const target =
      version === null
        ? "supplied"
        : lock !== undefined
          ? "npm"
          : sources.has(`container/locks/${program}/requirements.txt`)
            ? "pypi"
            : "image";
    return {
      name: program,
      from: "made_in_account" as const,
      dockerfile: DOCKERFILE,
      target,
      arguments: {
        ...(target === "image" ? {} : { PROGRAM: program }),
        ...(lock !== undefined && asksForNode24(lock) ? { NODE: "node24" } : {}),
      },
      supplied: version === null,
      version,
    };
  });
}

/** Whether what a lock installs asks for a later Node than the image's usual one. */
function asksForNode24(lock: Uint8Array): boolean {
  const { packages } = JSON.parse(new TextDecoder().decode(lock)) as {
    readonly packages: Readonly<
      Record<string, { readonly dependencies?: object; readonly engines?: { readonly node?: string } }>
    >;
  };
  const installed = Object.keys(packages[""]?.dependencies ?? {});
  return installed.some((name) => nodeAsked(packages[`node_modules/${name}`]?.engines?.node) > 22);
}
