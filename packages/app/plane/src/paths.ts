// The addresses the program answers at, and the kinds of file it gives a member.
import type { FileAskedOf, Paths } from "../contract.ts";

export const PATHS: Paths = Object.freeze({
  ask: "/api/ask",
  offered: "/api/offered",
  files: "/api/files",
  signInPage: "/api/sign-in-page",
});

// The doors of the two files for a lawyer are built and stay shut: `"lawyers_file"` and `"my_lawyers_file"` at the end of
// this list open them, both at once, since whoever may see a source is told of the one that they can make the other
// (harvest map §6 item 1366).
// canon:m99y27 — A source's records leave the team only in a complete copy, locked with the passphrases of the members who may see them
export const FILE_KINDS: readonly (keyof FileAskedOf)[] = Object.freeze([
  "original",
  "safe_view",
  "safe_copy",
  "waiting_view",
  "picture",
  "copy",
  "imported_edition",
] as const);
