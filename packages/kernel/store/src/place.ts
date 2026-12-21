// Where the team's storage object is, and obtaining it. The platform creates the object where it is first obtained and
// never moves it, so the hint is passed at every obtaining, and a generation names a development copy's new object
// without touching the old one.
import type { Outcome } from "@civicsmith/kernel-grammar";
import type { BindingUnusable, LocationHint, StorageObjectStub, StoragePlace, StoreName } from "../contract.ts";
import { accept, refuse } from "./outcome.ts";

// canon:0gq1va — The region picker offers two honestly worded choices: near me, and keep my data in this region
export const LOCATION_HINTS: readonly LocationHint[] = Object.freeze([
  "wnam",
  "enam",
  "sam",
  "weur",
  "eeur",
  "apac",
  "apac-ne",
  "apac-se",
  "oc",
  "afr",
  "me",
]);

// The bindings the place is read from: the hint and the generation as plain text, and the storage objects' namespace.
const HINT_BINDING = "STORE_LOCATION";
const GENERATION_BINDING = "STORE_GENERATION";
const NAMESPACE_BINDING = "STORE";

const GENERATION = /^[1-9][0-9]*$/;

const bindingOf = (bindings: unknown, name: string): unknown =>
  typeof bindings === "object" && bindings !== null ? (bindings as Record<string, unknown>)[name] : undefined;

function hintOf(bindings: unknown): LocationHint | null {
  const value = bindingOf(bindings, HINT_BINDING);
  return typeof value === "string" && (LOCATION_HINTS as readonly string[]).includes(value)
    ? (value as LocationHint)
    : null;
}

// A number past the safe integers is no generation, as no written whole number names it exactly.
function generationOf(bindings: unknown): number {
  const value = bindingOf(bindings, GENERATION_BINDING);
  if (typeof value !== "string" || !GENERATION.test(value)) return 1;
  const generation = Number(value);
  return Number.isSafeInteger(generation) && generation >= 2 ? generation : 1;
}

// canon:r1vgyv — A level 1 team's placement cannot be changed once its record is created; a team that must move makes a new copy by export and import
export function storagePlace(bindings: unknown, name: StoreName): StoragePlace {
  const generation = generationOf(bindings);
  return {
    hint: hintOf(bindings),
    generation,
    objectName: generation === 1 ? name : `${name}~g${generation}`,
  };
}

type Namespace = {
  idFromName(name: string): unknown;
  get(id: unknown, options?: { locationHint: LocationHint }): unknown;
};

function namespaceOf(bindings: unknown): Namespace | null {
  const value = bindingOf(bindings, NAMESPACE_BINDING);
  if (typeof value !== "object" || value === null) return null;
  const candidate = value as Partial<Namespace>;
  return typeof candidate.idFromName === "function" && typeof candidate.get === "function"
    ? (value as Namespace)
    : null;
}

// canon:r1vgyv — A level 1 team's placement cannot be changed once its record is created; a team that must move makes a new copy by export and import
export function obtainStorageObject(bindings: unknown, name: StoreName): Outcome<StorageObjectStub, BindingUnusable> {
  const namespace = namespaceOf(bindings);
  if (namespace === null) return refuse("binding_unusable");
  const place = storagePlace(bindings, name);
  const id = namespace.idFromName(place.objectName);
  const stub = place.hint === null ? namespace.get(id) : namespace.get(id, { locationHint: place.hint });
  return accept(stub as StorageObjectStub);
}
