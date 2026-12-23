// The addresses the program answers at, and the kinds of file it gives a member.
import type { FileAskedOf, Paths } from "../contract.ts";

export const PATHS: Paths = Object.freeze({
  ask: "/api/ask",
  offered: "/api/offered",
  items: "/api/items",
  files: "/api/files",
  signInPage: "/api/sign-in-page",
});

export const FILE_KINDS: readonly (keyof FileAskedOf)[] = Object.freeze([
  "original",
  "safe_view",
  "safe_copy",
  "waiting_view",
  "picture",
  "copy",
] as const);
