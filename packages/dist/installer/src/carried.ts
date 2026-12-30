// The files that the built installer carries, the release's and its own page's: each compressed, a module of its Worker,
// and unpacked as it is asked for. So no more than one of a release's files is held unpacked at once by the way it is
// read.
import type { ReadFile } from "@civicsmith/dist-bundler";

/** Files by their places, each compressed as gzip has it. */
export type Packed = Readonly<Record<string, ArrayBuffer>>;

/** Answers how carried files are read. One that doesn't unpack can't be had. What was signed is what comes out, and
 *  whoever opens the release holds it to that. */
// canon:15dxk7 — The installer carries the release embedded in it
// canon:pwc60v — A Worker has a 128 MB memory ceiling
export const unpacked =
  (files: Packed): ReadFile =>
  async (place) => {
    const packed = Object.hasOwn(files, place) ? files[place] : undefined;
    if (packed === undefined) return null;
    try {
      const plain = new Blob([packed]).stream().pipeThrough(new DecompressionStream("gzip"));
      return new Uint8Array(await new Response(plain).arrayBuffer());
    } catch {
      return null;
    }
  };
