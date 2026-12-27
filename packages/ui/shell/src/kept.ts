// What a member's own device keeps for them on a screen's behalf: working talk that is no part of the record, such as
// what they and the assistant said. It is kept in the browser's own store, by the member it is for.

import type { JsonValue } from "@civicsmith/kernel-grammar";
import type { DeviceKept } from "../contract.ts";

const BASE = "civicsmith";
const STORE = "kept";

const settled = <T>(request: IDBRequest<T>): Promise<T> =>
  new Promise((resolve, reject) => {
    request.addEventListener("success", () => resolve(request.result));
    request.addEventListener("error", () => reject(request.error));
  });

/** Opens the store and does one thing in it; answers `null` where the browser keeps nothing (a private window, storage
 *  refused, a full disk). What is written is answered only once it is on the device. */
async function within<T>(
  window: Window & typeof globalThis,
  mode: IDBTransactionMode,
  does: (store: IDBObjectStore) => IDBRequest<T>,
): Promise<{ readonly came: T } | null> {
  let base: IDBDatabase | null = null;
  try {
    const opening = window.indexedDB.open(BASE, 1);
    opening.addEventListener("upgradeneeded", () => opening.result.createObjectStore(STORE));
    base = await settled(opening);
    const work = base.transaction(STORE, mode, { durability: "strict" });
    const whole = new Promise<void>((resolve, reject) => {
      work.addEventListener("complete", () => resolve());
      work.addEventListener("abort", () => reject(work.error));
    });
    const [came] = await Promise.all([settled(does(work.objectStore(STORE))), whole]);
    return { came };
  } catch {
    // Whoever asked for it to be kept is told that it isn't.
    return null;
  } finally {
    base?.close();
  }
}

/** What is kept on a device for one member and one screen, and for nobody and nothing else. */
// canon:7z23py — Transcripts are internal notes, never in the record
export function keptFor(window: Window & typeof globalThis, member: string, screen: string): DeviceKept {
  const at = (key: string): IDBValidKey => [member, screen, key];
  return {
    // Among a browser's keys every list stands after every text, so this ends after the last text there is.
    all: async () =>
      ((
        await within(window, "readonly", (store) =>
          store.getAll(window.IDBKeyRange.bound(at(""), [member, screen, []])),
        )
      )?.came as readonly JsonValue[] | undefined) ?? null,
    keep: async (key, value) => (await within(window, "readwrite", (store) => store.put(value, at(key)))) !== null,
    drop: async (key) => (await within(window, "readwrite", (store) => store.delete(at(key)))) !== null,
  };
}
