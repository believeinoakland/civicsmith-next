// Places within an image that is being made, whose links lead within it and never out of it.
import { lstat, mkdir, readlink } from "node:fs/promises";
import { dirname, join } from "node:path";

/** The most links that are followed for one place. */
const LINKS_MOST = 40;

/** The place on this machine of a path of an image that lies in `root`, each link on the way read as that image would.
 *  The last step is followed too, unless `isLeft`. What isn't there stays as it is written. */
export async function within(root: string, path: string, isLeft = false): Promise<string> {
  let [there, steps, links] = [[] as string[], path.split("/").filter((step) => step !== ""), 0];
  while (steps.length > 0) {
    const [step = "", ...more] = steps;
    steps = more;
    if (step === ".") continue;
    if (step === "..") {
      there.pop();
      continue;
    }
    const at = join(root, ...there, step);
    const isLink = (await lstat(at).catch(() => null))?.isSymbolicLink() === true;
    if (!isLink || (isLeft && steps.length === 0)) {
      there.push(step);
      continue;
    }
    links += 1;
    if (links > LINKS_MOST) throw new Error("links lead in a circle");
    const to = await readlink(at);
    if (to.startsWith("/")) there = [];
    steps = [...to.split("/").filter((one) => one !== ""), ...steps];
  }
  return join(root, ...there);
}

/** Makes a folder of an image, with those above it, and answers its place on this machine. */
export async function folderIn(root: string, path: string): Promise<string> {
  const at = await within(root, path);
  await mkdir(at, { recursive: true, mode: 0o755 });
  return at;
}

/** The place where a file of an image is to be written, its folder being there; one that is there as a link is written
 *  through. */
export async function fileIn(root: string, path: string): Promise<string> {
  await folderIn(root, dirname(path));
  return within(root, path);
}
