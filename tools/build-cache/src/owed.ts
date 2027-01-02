// The passes of this machine that the shared cache still lacked when a run ended, by their hashes alone, so that a later
// run offers them (relay.ts). Whatever is offered is read from this machine's own passes, under that very hash, and never
// from a note. Several commands may write and take away the same note at once: it says the same whoever wrote it, and the
// shared cache looks for a pass before it takes one, so the most that costs is a request too many.

import { mkdirSync, readdirSync, rmSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { HASH } from "./artifacts.ts";
import { passesFolder } from "./once.ts";

export type Owed = {
  readonly all: () => readonly string[];
  /** Notes a hash, and answers whether that could be done. */
  readonly add: (hash: string) => boolean;
  readonly drop: (hash: string) => void;
};

export function owedIn(folder: string): Owed {
  return {
    all: () => {
      try {
        return readdirSync(folder).filter((name) => HASH.test(name));
      } catch {
        return [];
      }
    },
    add: (hash) => {
      try {
        mkdirSync(folder, { recursive: true });
        writeFileSync(join(folder, hash), "");
        return true;
      } catch {
        return false;
      }
    },
    drop: (hash) => rmSync(join(folder, hash), { force: true }),
  };
}

/** Beside the passes, for every worktree of the repository. */
export const owedOn = (root: string): Owed => owedIn(join(dirname(passesFolder(root)), "owed"));
