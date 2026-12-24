// The one key this browser keeps for each member, as its text: a personal key's, which is sealed, or a device's, which
// holds nothing that signs.

import type { Outcome } from "@civicsmith/kernel-grammar";
import type { Actor } from "@civicsmith/kernel-store";
import type { DeviceKeepsNothing, KeptKeyUnreadable, KeyBrowser, MemberKey, OtherKeyKept } from "../contract.ts";
import { accept, refuse } from "./outcome.ts";
import { keyIn } from "./sealed.ts";

const nameOf = (member: Actor): string => `civicsmith:signing-key:${member}`;

/** Does something with the device's storage. Reaching for it at all may throw, where the browser's settings refuse it. */
function stored<T>(browser: KeyBrowser, use: (storage: Storage) => T): Outcome<T, DeviceKeepsNothing> {
  try {
    return accept(use(browser.localStorage));
  } catch {
    // Refused, or full.
    return refuse("device_keeps_nothing");
  }
}

export function keptKey(
  browser: KeyBrowser,
  member: Actor,
): Outcome<MemberKey | null, DeviceKeepsNothing | KeptKeyUnreadable> {
  const text = stored(browser, (storage) => storage.getItem(nameOf(member)));
  if (!text.ok || text.value === null) return text as Outcome<null, DeviceKeepsNothing>;
  const key = keyIn(text.value);
  return key === null ? refuse("kept_key_unreadable") : accept(key);
}

export function keepKey(
  browser: KeyBrowser,
  member: Actor,
  key: MemberKey,
): Outcome<true, DeviceKeepsNothing | KeptKeyUnreadable | OtherKeyKept> {
  const kept = keptKey(browser, member);
  if (!kept.ok) return kept;
  if (kept.value !== null) return kept.value.text === key.text ? accept(true) : refuse("other_key_kept");
  return stored(browser, (storage) => {
    storage.setItem(nameOf(member), key.text);
    return true;
  });
}

export const removeKey = (browser: KeyBrowser, member: Actor): Outcome<true, DeviceKeepsNothing> =>
  stored(browser, (storage) => {
    storage.removeItem(nameOf(member));
    return true;
  });
