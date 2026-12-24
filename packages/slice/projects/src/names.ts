// The package's name, and the version every write names as its producer.
import { type Actor, parseActor, parsePackageName } from "@civicsmith/kernel-store";
import { must } from "./outcome.ts";

export const PACKAGE_NAME = must(parsePackageName("@civicsmith/slice-projects"), "the package's name");

// canon:m86wyg — A write names the version of the component that produced it
export const PRODUCED_BY = { component: PACKAGE_NAME, version: "0.1.0" } as const;

/** Who a write is attributed to that no member's call makes. */
export const ITSELF: Actor = must(parseActor("slice-projects"), "this package's own name as an actor");
