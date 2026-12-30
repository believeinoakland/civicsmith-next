// An image made in the team's own account. A Worker of the installer's own is put up there for each, makes it in a
// container from what the release says and what its Dockerfile holds by digest, sends it to the account's registry, and is
// taken away. Each request does what is next, and the account alone says what that is.
import type { ProgramName, ReadFile, ReleasedFile } from "@civicsmith/dist-bundler";
import { filesNeeded, makingOf } from "../../maker/dockerfile.ts";
import type { Job } from "../../maker/wire.ts";
import type { Asks, Release } from "../check/there.ts";
import { at, type Failed, type Said, UNREAD } from "../cloudflare/call.ts";
import { imageOf } from "../cloudflare/names.ts";
import { digestOf, isFields } from "../read.ts";
import type { ImageMaker, MadeImage } from "../work/work.ts";
import { helperAsked, helperCleared, helperUp, MAKER_PROGRAM } from "./helper.ts";
import { digestThere, leaveFor, REGISTRY } from "./registry.ts";

/** How long one image may take, in seconds. A large one is fetched, unpacked, packed and sent. */
const MOST = 2_700;
/** The way images are made. A change of it that makes others of the same files is another number. */
const MAKING = 1;

const WORKING = { is: "working", most: MOST } as const;
const FAILED = { is: "failed" } as const;

const FOLDER = "images/";

type Sources = { readonly tag: string; readonly files: ReadonlyMap<string, ReleasedFile> };

async function bytesOf(release: Release, file: ReleasedFile): Promise<Uint8Array | null> {
  const said = await release.read(file);
  return said.ok ? said.value : null;
}

/** What an image is made from, and the tag that says so: an image of the same tag was made from the same. `null` where
 *  its Dockerfile can't be had, or has something that the maker doesn't know. */
// canon:ef9gr8 — Each member reaches a team as one bundled, hashed, signed artifact, and the installer never skips its verification
async function sourcesOf(release: Release, program: ProgramName, image: MadeImage): Promise<Sources | null> {
  const all = new Map(
    release.programs[program].files
      .filter(({ kind, path }) => kind === "image_source" && path.startsWith(FOLDER))
      .map((file) => [file.path.slice(FOLDER.length), file] as const),
  );
  const dockerfile = all.get(image.dockerfile);
  const written = dockerfile === undefined ? null : await bytesOf(release, dockerfile);
  if (written === null) return null;
  const making = makingOf(new TextDecoder().decode(written), image.target, image.arguments, [...all.keys()]);
  if (!making.ok) return null;
  const places = [...new Set([image.dockerfile, ...filesNeeded(making.value)])].sort();
  const files = new Map(
    places.flatMap((place) => {
      const file = all.get(place);
      return file === undefined ? [] : [[place, file] as const];
    }),
  );
  const given = Object.entries(image.arguments).sort(([one], [other]) => (one < other ? -1 : 1));
  const of = [MAKING, image.dockerfile, image.target, given, [...files].map(([place, { sha256 }]) => [place, sha256])];
  // A tag may not begin with every letter that a digest may.
  return { tag: `m-${await digestOf(JSON.stringify(of))}`, files };
}

const base64 = (bytes: Uint8Array): string => {
  let text = "";
  for (let from = 0; from < bytes.length; from += 0x8000)
    text += String.fromCharCode(...bytes.subarray(from, from + 0x8000));
  return btoa(text);
};

async function jobOf(
  release: Release,
  { dockerfile, target, arguments: given }: MadeImage,
  { tag, files }: Sources,
  repository: string,
): Promise<Job | null> {
  const written: Record<string, string> = {};
  for (const [place, file] of files) {
    const bytes = await bytesOf(release, file);
    if (bytes === null) return null;
    written[place] = base64(bytes);
  }
  return { ...{ repository, tag, dockerfile, target }, arguments: given, files: written };
}

/** Whether Cloudflare has an image ready for containers to start from. It is asked until it is, and an account for which
 *  that isn't done beforehand has it done as the first container starts. */
async function readiedAt(
  { permission, reach, account }: Asks,
  address: string,
): Promise<Said<"ready" | "pending" | "error">> {
  const said = await permission.ask(reach, at`/accounts/${account}/containers/image-preparations`, {
    ...{ method: "POST", body: { image: address }, again: true },
  });
  if (!said.ok) return said.status === 403 || said.status === 404 ? { ok: true, value: "ready" } : said;
  const is = isFields(said.value) ? said.value["status"] : undefined;
  return is === "ready" || is === "pending" || is === "error" ? { ok: true, value: is } : UNREAD;
}

/** Takes how the maker's two programs are read, and answers the maker of images. */
// canon:bs3rhx — An install resumes after a lost connection, completes or rolls back a partial state, and runs one at a time
export const makerOf = (read: ReadFile): ImageMaker => {
  const makes = making(read);
  return async (asked) => {
    const made = await makes(asked);
    if (!("ok" in made) || made.why !== "refused") return made;
    // Cloudflare said no to something of the maker's: the copy does without the image, and the work goes on.
    const { permission, reach, plan } = asked;
    const gone = await helperCleared({ permission, reach, account: plan.account });
    return !gone.ok && gone.why !== "refused" ? gone : FAILED;
  };
};

const making =
  (read: ReadFile): ImageMaker =>
  async ({ permission, reach, release, plan, program, image, waited, credential }) => {
    const asks: Asks = { permission, reach, account: plan.account };
    /** Ends it, with nothing of the maker's left in the account but what Cloudflare refuses to remove, which the end of the
     *  work looks for again and names. */
    const ends = async <T>(as: T): Promise<T | Failed> => {
      const gone = await helperCleared(asks);
      return gone.ok ? as : gone;
    };
    const sources = await sourcesOf(release, program, image);
    if (sources === null || waited >= MOST) return ends(FAILED);
    const name = imageOf(plan.name, program, image.name);
    const mark = await digestOf(`${name}:${sources.tag} ${credential}`);
    const key = await digestOf(`the maker of images: ${mark} ${credential}`);

    const told = waited === 0 ? null : await helperAsked(asks, key, { do: "tell" });
    if (told?.ok === false) return told;
    const is = told?.value?.is ?? null;
    if (is === "making" || is === "sending") return WORKING;
    if (is === "failed") return ends(FAILED);

    const leave = await leaveFor(asks, is === "made" ? ["pull", "push"] : ["pull"]);
    if (!leave.ok) return leave;
    const there = await digestThere(asks, leave.value, name, sources.tag);
    if (!there.ok) return there;
    if (there.value !== null) {
      // By its digest: nobody can put another in its place.
      const address = `${REGISTRY}/${plan.account}/${name}@${there.value}`;
      const ready = await readiedAt(asks, address);
      if (!ready.ok) return ready;
      if (ready.value === "pending") return WORKING;
      return ends(ready.value === "ready" ? ({ is: "already", address } as const) : FAILED);
    }

    if (is === "made") {
      const sending = await helperAsked(asks, key, { do: "send", leave: leave.value });
      return sending.ok ? WORKING : sending;
    }
    if (is === "idle") {
      const [job, bytes] = [await jobOf(release, image, sources, `${plan.account}/${name}`), await read(MAKER_PROGRAM)];
      if (job === null || bytes === null) return ends(FAILED);
      const asked = await helperAsked(asks, key, { do: "make", program: new TextDecoder().decode(bytes), job });
      return asked.ok ? WORKING : asked;
    }
    // It isn't there, isn't reached yet, or has sent what the registry doesn't show yet.
    if (is === "sent") return WORKING;
    const up = await helperUp(asks, { mark, key, read });
    if (!up.ok) return up;
    return up.value ? WORKING : FAILED;
  };
