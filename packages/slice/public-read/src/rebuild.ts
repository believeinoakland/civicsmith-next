// What public-read does over its own tables once a team's copy is put back: the team's slug, its owners' keys and the
// published projects are copied again from the packages that keep them, so that the first page a reader opens has them.
// The openings are read again from their start, and the domain is asked again, by their consumers.
import type { OwnerRebuild } from "@civicsmith/kernel-store";
import type { PublicRead } from "../contract.ts";
import { Kernel } from "./kernel.ts";
import { copyKeys } from "./keys.ts";
import { KEPT, PACKAGE_NAME } from "./tables.ts";

// canon:j69h1r — An export carries every declared table by its export class, naming what travels without rows
export function publicReadRebuild(door: PublicRead): OwnerRebuild {
  const kernel = Kernel.of(door);
  return Object.freeze({
    owner: PACKAGE_NAME,
    tables: Object.freeze([KEPT.name]),
    rebuild: (): null => {
      copyKeys(kernel);
      return null;
    },
  });
}
