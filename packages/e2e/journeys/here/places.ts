// Where things are kept, beneath one folder that git doesn't see. `HERE` names another.
import { tmpdir } from "node:os";
import { join } from "node:path";

export const ADDRESS = "https://team.example.org";
export const KEYHOLDER = "https://keys.example.org";
/** The one-time password a founder claims the copy with, and the password of every member the seed makes. */
export const CLAIM = "harbor-lantern-pickle-orbit-47-violet";
export const PASSWORD = "a long password nobody published 7391";

export const ROOT = process.env.HERE ?? join(tmpdir(), "civicsmith-here");
/** The release that every copy runs. */
export const RELEASE = join(ROOT, "release");
/** The same with a list of AIs that names the stand-in alone (`ai-list.ts`). */
export const RELEASE_AI = join(ROOT, "release-ai");
/** The copy the seed made, which nobody opens: each walker has a copy of it. */
export const SEED = join(ROOT, "seed");
export const copyAt = (name: string): string => join(ROOT, "copies", name);
export const PAPERS = join(ROOT, "papers");
/** Papers that the seed doesn't hold: each walker brings them in themselves (`papers-to-bring.ts`). */
export const TO_BRING = join(ROOT, "to-bring-in");
export const SHOTS = process.env.SHOTS ?? join(ROOT, "shots");
