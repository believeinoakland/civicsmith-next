// The shapes read from outside, and the limit on what a member writes. Pure: nothing here reads storage, the clock or
// the profiles.
import { beginsWithAddress } from "@civicsmith/kernel-provenance";

/** The most characters a reason or an explanation holds. */
export const PROSE_MAX = 2000;

type Loose = { readonly [key: string]: unknown };
export const isObject = (value: unknown): value is Loose =>
  typeof value === "object" && value !== null && !Array.isArray(value);

/** Whether an object holds exactly the keys given, some of them optional. */
export function keysAre(value: Loose, required: readonly string[], optional: readonly string[] = []): boolean {
  const keys = Object.keys(value);
  return required.every((key) => key in value) && keys.every((key) => required.includes(key) || optional.includes(key));
}

/** What a member gives as an act's reason, trimmed, or `null` where it is blank, longer than the limit or begins with a
 *  web address: whatever keeps a reason here keeps it where nothing can cut it later. Every such reason is read by
 *  this, but that of a proposal set aside, which `parseSettingAside` of `kernel/work` judges first. */
// canon:pv4be6 — A paid or account-gated result is marked only by its capturer
export function memberReason(value: unknown): string | null {
  const reason = typeof value === "string" ? value.trim() : "";
  return reason.length === 0 || reason.length > PROSE_MAX || beginsWithAddress(reason) ? null : reason;
}

/** Whether a value is one of a closed list. */
export const oneOf = <T extends string>(list: readonly T[], value: unknown): value is T =>
  typeof value === "string" && (list as readonly string[]).includes(value);

/** Text from a row. */
export const text = (value: unknown): string => String(value);
/** Text from a row, or `null`. */
export const textOrNull = (value: unknown): string | null =>
  value === null || value === undefined ? null : String(value);

/** A key from outside as a SHA-256 digest, or `null`. */
export const shaKey = (value: unknown): string | null =>
  typeof value === "string" && /^[0-9a-f]{64}$/.test(value) ? value : null;

/** A table's headings as they are held, in their order: each cut, as `substrate/datasets` cuts them; and where that
 *  leaves two of them alike, with its place after it, so that each stays one's own. */
// canon:vkn739 — No import bulk-copies home addresses or phone numbers, and none of a person's is ever published
export function headingsHeld(names: readonly string[], cut: (text: string) => string): readonly string[] {
  const cuts = names.map(cut);
  return names.map((name, i) => {
    const left = cuts[i] as string;
    return left === name || cuts.indexOf(left) === cuts.lastIndexOf(left) ? left : `${left} (${i + 1})`;
  });
}
