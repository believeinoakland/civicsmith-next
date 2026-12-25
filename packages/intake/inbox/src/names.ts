// The inbox's own name and version, as every write and declaration names them, and the kinds of id it mints.
import { declareIdKind, type IdKind } from "@civicsmith/kernel-grammar";
import { type Actor, type PackageName, parseActor, parsePackageName } from "@civicsmith/kernel-store";
import { must } from "./outcome.ts";

export const named = (name: string): PackageName => must(parsePackageName(name), "a package's name");

export const PACKAGE_NAME = named("@civicsmith/intake-inbox");

/** The version every write names as its producer. */
// canon:m86wyg — A write names the version of the component that produced it
export const PRODUCED_BY = { component: PACKAGE_NAME, version: "0.1.0" } as const;

/** What the inbox writes on no member's behalf is written as its own. */
export const ITSELF: Actor = must(parseActor(PACKAGE_NAME), "the inbox's own name");

// canon:dcw5xt — An id carries no count and is never issued again
export const INBOX_ID: IdKind<"INBX"> = must(
  declareIdKind("INBX", "opaque", null, false),
  "the kind of a receipt's id",
);

// canon:dcw5xt — An id carries no count and is never issued again
export const SOURCE_ID: IdKind<"SRC"> = must(declareIdKind("SRC", "opaque", null, false), "the kind of a source's id");
