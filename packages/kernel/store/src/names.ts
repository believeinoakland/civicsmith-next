// The names callers supply: a store's, a package's and an actor's.
import type { Outcome } from "@civicsmith/kernel-grammar";
import type {
  Actor,
  ActorUnnamed,
  PackageName,
  PackageNameMalformed,
  StoreName,
  StoreNameMalformed,
} from "../contract.ts";
import { accept, refuse } from "./outcome.ts";

const STORE_NAME = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
const PACKAGE_NAME = /^@civicsmith\/[a-z0-9]+(?:-[a-z0-9]+)*$/;

export function parseStoreName(value: unknown): Outcome<StoreName, StoreNameMalformed> {
  return typeof value === "string" && STORE_NAME.test(value)
    ? accept(value as StoreName)
    : refuse("store_name_malformed");
}

export function parsePackageName(value: unknown): Outcome<PackageName, PackageNameMalformed> {
  return typeof value === "string" && PACKAGE_NAME.test(value)
    ? accept(value as PackageName)
    : refuse("package_name_malformed");
}

/** A package's name as one part of a path: without the scope every package of the product has. */
export const packageFolder = (name: PackageName): string => name.slice(name.indexOf("/") + 1);

// A name of spaces only names no one, so it is refused as an empty one is.
// canon:6zg5ny — A lease is held by a named actor and expires by itself
export function parseActor(value: unknown): Outcome<Actor, ActorUnnamed> {
  return typeof value === "string" && value.trim() !== "" ? accept(value as Actor) : refuse("actor_unnamed");
}

/** Whether a value is a name `parseActor` accepts; a call that passes any other as an actor is a defect. */
export const isActor = (value: unknown): value is Actor => parseActor(value).ok;
