// This package's own name and version, as every write and declaration names them, and its kinds of id.
import { declareIdKind, type IdKind } from "@civicsmith/kernel-grammar";
import { type Actor, type PackageName, parseActor, parsePackageName } from "@civicsmith/kernel-store";
import { must } from "./outcome.ts";

export const named = (name: string): PackageName => must(parsePackageName(name), `the package name ${name}`);

export const PACKAGE_NAME = named("@civicsmith/slice-standing");

/** The version every write names as its producer. */
// canon:m86wyg — A write names the version of the component that produced it
export const PRODUCED_BY = { component: PACKAGE_NAME, version: "0.1.0" } as const;

/** Every write is the package's own, a member's act among them: the store's log of commits names who wrote what, and
 *  would tell that a member has a question. */
// canon:yzad1w — The member stops it at any time
export const ITSELF: Actor = must(parseActor(PACKAGE_NAME), "the package's own name");

// canon:dcw5xt — An id carries no count and is never issued again
export const STANDING_QUESTION_ID: IdKind<"STQ"> = must(declareIdKind("STQ", "opaque", null, false), "the kind STQ");
// canon:dcw5xt — An id carries no count and is never issued again
export const STANDING_NEWS_ID: IdKind<"STN"> = must(declareIdKind("STN", "opaque", null, false), "the kind STN");
