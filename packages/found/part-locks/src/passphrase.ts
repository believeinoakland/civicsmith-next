// The browser's half: a lock, and its opener, made of a passphrase.
import type { MadeOf, PartLock, PartOpener } from "../contract.ts";
import { HALF, lockText, openerText, publicHalf } from "./form.ts";
import { subtle, utf8 } from "./runtime.ts";

export const PASSPHRASE_LEAST = 12;

const ROUNDS = 600_000;

/** Makes the private half, and of it what is asked for. No text given can make a step fail, so a failure is the
 *  browser's; what it said is dropped with it. */
async function made<T>(
  passphrase: string,
  copy: string,
  handle: string,
  into: (half: Uint8Array) => T | Promise<T>,
): Promise<MadeOf<T>> {
  const typed = passphrase.normalize("NFC");
  if ([...typed].length < PASSPHRASE_LEAST) return { ok: false, code: "passphrase_short" };
  const salt = utf8(JSON.stringify(["civicsmith part-lock", 1, copy, handle]));
  try {
    const key = await subtle().importKey("raw", utf8(typed), "PBKDF2", false, ["deriveBits"]);
    const how = { name: "PBKDF2", hash: "SHA-256", salt, iterations: ROUNDS } as const;
    const half = new Uint8Array(await subtle().deriveBits(how, key, HALF * 8));
    return { ok: true, value: await into(half) };
  } catch {
    return { ok: false, code: "browser_cannot_lock" };
  }
}

export const lockFrom = (passphrase: string, copy: string, handle: string): Promise<MadeOf<PartLock>> =>
  made(passphrase, copy, handle, async (half) => lockText(await publicHalf(half)));

export const openerFrom = (passphrase: string, copy: string, handle: string): Promise<MadeOf<PartOpener>> =>
  made(passphrase, copy, handle, openerText);
