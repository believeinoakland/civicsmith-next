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
  does: (store: IDBObjectStore) => Promise<T>,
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
    const [came] = await Promise.all([does(work.objectStore(STORE)), whole]);
    return { came };
  } catch {
    // Whoever asked for it to be kept is told that it isn't.
    return null;
  } finally {
    base?.close();
  }
}

/** By what the browser's tabs tell each other that something kept has changed. */
const CHANGED = "civicsmith:kept";

/** What is kept on a device for one member and one screen, and for nobody and nothing else. */
// canon:7z23py — Transcripts are internal notes, never in the record
export function keptFor(window: Window & typeof globalThis, member: string, screen: string): DeviceKept {
  const at = (key: string): IDBValidKey => [member, screen, key];
  const whose = JSON.stringify([member, screen]);
  const opened = (): BroadcastChannel | null => {
    try {
      return new window.BroadcastChannel(CHANGED);
    } catch {
      // A browser without them: the other tabs find out when they next read what is kept.
      return null;
    }
  };
  /** The one this page hears by, which is never told what it told itself. */
  let hearing: BroadcastChannel | null = null;
  const tell = (): void => {
    const by = hearing ?? opened();
    by?.postMessage(whose);
    if (by !== hearing) by?.close();
  };
  return {
    // Among a browser's keys every list stands after every text, so this ends after the last text there is.
    all: async () =>
      ((
        await within(window, "readonly", (store) =>
          settled(store.getAll(window.IDBKeyRange.bound(at(""), [member, screen, []]))),
        )
      )?.came as readonly JsonValue[] | undefined) ?? null,
    keep: async (key, made) => {
      let isWritten = false;
      const done = await within(window, "readwrite", async (store) => {
        const stood = ((await settled(store.get(at(key)))) as JsonValue | undefined) ?? null;
        const stands = made(stood);
        if (stands === stood) return stood;
        await settled(store.put(stands, at(key)));
        isWritten = true;
        return stands;
      });
      if (done !== null && isWritten) tell();
      return done?.came ?? null;
    },
    drop: async (key) => {
      const isDone = (await within(window, "readwrite", (store) => settled(store.delete(at(key))))) !== null;
      if (isDone) tell();
      return isDone;
    },
    heard: (does) => {
      const by = opened();
      hearing = by;
      by?.addEventListener("message", ({ data }) => {
        if (data === whose) does();
      });
      return () => {
        by?.close();
        if (hearing === by) hearing = null;
      };
    },
  };
}
