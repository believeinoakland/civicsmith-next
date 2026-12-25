// Members' signing keys, thrown away with the world. How a key is made and how it signs is in `tools/world-published`.
import { type Key, newKey } from "@civicsmith/world-published/publishers";
import { credentialsOf } from "./kernel-credentials.ts";
import type { World } from "./world.ts";

export { digestOf, type Key, newKey, sign } from "@civicsmith/world-published/publishers";

const held = new WeakMap<World, Map<string, Key>>();
/** A member's own key, made and registered the first time it is asked for. */
export async function keyOf(w: World, member: string): Promise<Key> {
  const its = held.get(w) ?? new Map<string, Key>();
  held.set(w, its);
  const before = its.get(member);
  if (before !== undefined) return before;
  const made = await newKey();
  its.set(member, made);
  const { keys } = credentialsOf(w);
  keys.set(member, new Set([...(keys.get(member) ?? []), made.key as string]));
  return made;
}
/** Has credentials accept a member's key no longer, as once they revoked it. */
export const revoke = (w: World, member: string): void => void credentialsOf(w).keys.delete(member);
