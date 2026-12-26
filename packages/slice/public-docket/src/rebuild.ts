// What the docket does over its own tables once a team's copy is put back: it writes that one was.
import type { OwnerRebuild } from "@civicsmith/kernel-store";
import type { PublicDocket } from "../contract.ts";
import { Kernel } from "./kernel.ts";
import { markPutBack } from "./numbers.ts";
import { PACKAGE_NAME } from "./tables.ts";

// canon:j69h1r — An export carries every declared table by its export class, naming what travels without rows
export function publicDocketRebuild(docket: PublicDocket): OwnerRebuild {
  const kernel = Kernel.of(docket);
  return Object.freeze({
    owner: PACKAGE_NAME,
    tables: Object.freeze([]),
    rebuild: (): null => {
      markPutBack(kernel);
      return null;
    },
  });
}
