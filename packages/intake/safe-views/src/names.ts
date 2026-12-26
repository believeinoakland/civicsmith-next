// This package's own name and version, as every write and declaration names them.
import { type Actor, type PackageName, parseActor, parsePackageName } from "@civicsmith/kernel-store";
import { must } from "./outcome.ts";

export const named = (name: string): PackageName => must(parsePackageName(name), `the package name ${name}`);

export const PACKAGE_NAME = named("@civicsmith/intake-safe-views");

/** The version every write names as its producer. */
// canon:m86wyg — A write names the version of the component that produced it
export const PRODUCED_BY = { component: PACKAGE_NAME, version: "0.1.0" } as const;

/** What this package writes on no one's behalf is written as its own. */
export const ITSELF: Actor = must(parseActor(PACKAGE_NAME), "this package's own name");
