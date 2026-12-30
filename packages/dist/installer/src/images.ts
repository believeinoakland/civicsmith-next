// The images made in an account, until their maker is there (unit 8 of the installer): none is made, and the account's
// registry isn't read. So a member that needs such an image is left out and named, and a removal is refused, since it
// couldn't say of the images what goes.
import { UNREAD } from "./cloudflare/call.ts";
import type { ImagesKept } from "./remove.ts";
import type { ImageMaker } from "./work/work.ts";

export const makeImage: ImageMaker = async () => ({ is: "failed" });
export const images: ImagesKept = { names: async () => UNREAD, takeAway: async () => UNREAD };
