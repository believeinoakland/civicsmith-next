// The commands by which a release is made, for whoever runs them and for the workflow that cuts one. None signs and
// none reads a key.
import { readFile } from "node:fs/promises";
import { join, resolve } from "node:path";
import type { ReleaseGiven, Signed } from "../contract.ts";
import { assembleRelease } from "./assemble.ts";
import { completeRelease } from "./complete.ts";
import { filesIn, placesIn, writeFiles } from "./folder.ts";
import { malformedIn } from "./form.ts";
import { IMAGE_NAMES, imagesToPublish, PACKAGES } from "./images.ts";
import { BESIDE } from "./names.ts";
import { openRelease } from "./open.ts";
import { jsonOf } from "./read.ts";
import type { readImages } from "./registry.ts";
import type { sourceOf } from "./source.ts";
import { staleFiles } from "./stale.ts";
import { placeOf } from "./statement.ts";

export const USAGE = `usage:
  images <version>                       every image to publish first, as JSON, with the command that builds it
  assemble <given.json> <folder> [--trial]  make a release in a folder that holds nothing, and in <folder>.to-sign,
                                         which holds nothing either, what is to be signed
  complete <folder> <main.sig> <statement.sig> <notice.sig>  put the signatures to a release
  check <given.json> <folder>            say which files are not what the source makes
  verify <folder>                        hold every file of a completed release to its signatures

<given.json> is a release's \`ReleaseGiven\`, but for its source, which Git tells. Each image it names is read back from
the registry. --trial makes a release from a source the main line does not have, or with an interface or images that
nothing confirms, which no signature completes.
`;

type Refusal = { readonly ok: false; readonly code: string };
type Said = { readonly ok: true; readonly value: unknown } | Refusal;

/** What the commands ask outside this package: where the source stands, what the registry holds, and the keys trusted. */
export type Around = {
  readonly sourceOf: typeof sourceOf;
  readonly readImages: (images: ReleaseGiven["images"]) => ReturnType<typeof readImages>;
  readonly keys: readonly string[];
  /** The folder of the packages a release is made of. */
  readonly packages?: string;
};

async function assemble(file: string, isTrial: boolean, { sourceOf, readImages, packages = PACKAGES }: Around) {
  const read = jsonOf(await readFile(file, "utf8").catch(() => ""));
  const stated = { ...(read as Omit<ReleaseGiven, "source"> | null), source: null } as ReleaseGiven;
  const field = malformedIn(stated, IMAGE_NAMES);
  if (field !== null) return { ok: false, code: "given_malformed", field } as const;
  if (isTrial) return assembleRelease(stated, packages);
  const source = await sourceOf(join(packages, "dist/bundler"), stated.interface.folder);
  if (!source.ok) return source;
  const images = await readImages(stated.images);
  return images.ok ? assembleRelease({ ...stated, source: source.value }, packages) : images;
}

const isEmpty = async (folder: string): Promise<boolean> => (await placesIn(folder).catch(() => [])).length === 0;

async function assembled(file: string, folder: string, isTrial: boolean, around: Around): Promise<Said> {
  // What an earlier release left there would be published with this one.
  const toSignIn = `${resolve(folder)}.to-sign`;
  if (!(await isEmpty(folder)) || !(await isEmpty(toSignIn))) return { ok: false, code: "folder_not_empty" };
  const made = await assemble(file, isTrial, around);
  if (!made.ok) return made;
  const { files, toSign } = made.value;
  await writeFiles(resolve(folder), files);
  await writeFiles(toSignIn, new Map(Object.entries(toSign)));
  return { ok: true, value: { files: files.size } };
}

async function verified(folder: string, keys: readonly string[]): Promise<Said> {
  const opened = await openRelease(filesIn(resolve(folder)), keys);
  if (!opened.ok) return opened;
  const { version, statement, key, making, programs, readAll } = opened.value;
  const read = await readAll();
  if (!read.ok) return read;
  const named = new Set([
    ...Object.values(programs).flatMap(({ script, files }) => [script, ...files].map(placeOf)),
    ...BESIDE,
  ]);
  const others = (await placesIn(folder)).filter((place) => !named.has(place));
  if (others.length > 0) return { ok: false, code: "files_unnamed", files: others } as Refusal;
  return { ok: true, value: { version, statement, key, making } };
}

/** Carries out a command, and answers what it did, its refusal, or `null` where it is none. */
export async function carryOut(
  around: Around,
  command: string | undefined,
  args: readonly string[],
): Promise<Said | null> {
  const [first = "", second = "", ...rest] = args;
  switch (command) {
    case "images":
      return args.length === 1 ? { ok: true, value: await imagesToPublish(first) } : null;
    case "assemble": {
      const isTrial = rest[0] === "--trial";
      return second === "" || rest.length > (isTrial ? 1 : 0) ? null : assembled(first, second, isTrial, around);
    }
    case "complete": {
      if (rest.length !== 2) return null;
      const [main = "", statement = "", notice = ""] = await Promise.all(
        [second, ...rest].map((file) => readFile(file, "utf8")),
      );
      const signatures: Readonly<Record<Signed, string>> = { main, statement, notice };
      const completed = await completeRelease(filesIn(resolve(first)), signatures, around.keys);
      if (!completed.ok) return completed;
      await writeFiles(resolve(first), completed.value);
      return { ok: true, value: [...completed.value.keys()] };
    }
    case "check": {
      if (args.length !== 2) return null;
      const again = await assemble(first, false, around);
      if (!again.ok) return again;
      const stale = await staleFiles(filesIn(resolve(second)), await placesIn(second), again.value);
      return stale.length === 0
        ? { ok: true, value: "the release is what its source makes" }
        : ({ ok: false, code: "release_stale", files: stale } as Refusal);
    }
    case "verify":
      return args.length === 1 ? verified(first, around.keys) : null;
    default:
      return null;
  }
}
