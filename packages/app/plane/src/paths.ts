// The addresses the program answers at, and the kinds of file it gives a member.
import type { FileAskedOf, Paths } from "../contract.ts";

export const PATHS: Paths = Object.freeze({
  ask: "/api/ask",
  offered: "/api/offered",
  files: "/api/files",
  signInPage: "/api/sign-in-page",
});

// The door of a file for a lawyer is built and stays shut: `"lawyers_file"` as a last line of this list opens it. That
// waits until `slice/held-copies` tells the members who may see a source that a file was made, which Bob's ruling asks of
// the same file (harvest map §6 item 1366).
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
