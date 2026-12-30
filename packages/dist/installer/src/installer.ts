// The installer whole: what a build fixes, and what the program is put together from.
import { openRelease } from "@civicsmith/dist-bundler";
import type { InstallerBuild, InstallerReach } from "../contract.ts";
import { imagesKept } from "./images/kept.ts";
import { makerOf } from "./images/maker.ts";
import { pagesOf } from "./pages.ts";
import { program } from "./program.ts";

// canon:15dxk7 — The installer carries the release embedded in it
export function installer(
  { release: read, keys, page, maker, client, address }: InstallerBuild,
  reach: InstallerReach,
) {
  return program({ client, address }, reach, {
    // Opened for each request that needs it, since nothing is kept between two. One that doesn't open is none.
    release: async () => {
      const opened = await openRelease(read, keys);
      return opened.ok ? opened.value : null;
    },
    pages: pagesOf(page),
    ...{ makeImage: makerOf(maker), images: imagesKept },
  });
}
