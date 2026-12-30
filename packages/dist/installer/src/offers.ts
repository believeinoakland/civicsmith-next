// What an install is offered: nothing of it chosen, and nothing guessed.
import type { ReleasedImage } from "@civicsmith/dist-bundler";
import { list } from "@civicsmith/found-jurisdictions";
import type { LocationHint } from "@civicsmith/kernel-store";
import type { Offers } from "../contract.ts";
import { isFields } from "./read.ts";

/** Where Cloudflare says that a request came from, as the nearest place for a record; `null` where it doesn't say
 *  enough. The lines between two places of one continent are by longitude, which begins again
 *  at 180 degrees: Alaska's last islands and Asia's farthest east lie beyond it. */
// canon:atr5ve — A team's record is placed near the team, chosen at install from the founder's location, and a team with a legal requirement can pick a region
// canon:c9jebq — Where the founder's location cannot be read, no region is guessed
export function nearestTo(from: unknown): LocationHint | null {
  if (!isFields(from)) return null;
  const { continent, longitude } = from;
  if (continent === "SA") return "sam";
  if (continent === "AF") return "afr";
  if (continent === "OC") return "oc";
  const east = typeof longitude === "string" && longitude.trim() !== "" ? Number(longitude) : Number.NaN;
  if (!Number.isFinite(east) || Math.abs(east) > 180) return null;
  if (continent === "NA") return east < -98 || east > 0 ? "wnam" : "enam";
  if (continent === "EU") return east < 20 ? "weur" : "eeur";
  if (continent === "AS") return east > 0 && east < 60 ? "me" : "apac";
  return null;
}

/** Takes the images of the release that the installer holds and where the founder's request came from. */
// canon:zn6py3 — The install offers the jurisdiction profiles held, none preselected, and an update never changes the choice
// canon:mynezt — The install offers AI providers' programs by name, none preselected, and an update offers them again
// canon:aw62az — A team chooses its level when it installs, and a copy can start at Institution, or at Enterprise once it is built, from day one
export function offersOf(images: readonly ReleasedImage[], from: unknown): Offers {
  // Of the images made in an account, a provider's program is one that states the program's version, or is given out only
  // as a file, when no version can be stated.
  const made = images.flatMap((image) => (image.from === "made_in_account" ? [image] : []));
  return {
    levels: [
      { level: "team", available: true },
      { level: "institution", available: false },
      { level: "enterprise", available: false },
    ],
    near: nearestTo(from),
    keptIn: [],
    profiles: list()
      .filter(({ test }) => !test)
      .map(({ id, name, covers }) => ({ id, name, coverage: covers.join(", ") })),
    aiPrograms: made.filter(({ supplied, version }) => !supplied && version !== null).map(({ name }) => name),
    aiProgramsNotOffered: made.filter(({ supplied }) => supplied).map(({ name }) => name),
  };
}
