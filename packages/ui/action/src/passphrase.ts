// The passphrase of a lawyer's file, drawn in the browser of the administrator who agrees. It is no field's, no act's and
// no reading's: only the lock that is made of it is ever sent.

/** What it is written with: the digits and the small letters without i, l, o and u, which are read for others. They are
 *  32, so that each character is worth five bits. */
const LETTERS = "0123456789abcdefghjkmnpqrstvwxyz";
const GROUPS = 5;
const IN_A_GROUP = 5;

/** Draws one: five groups of five characters, 125 bits, with a hyphen between two groups. */
// canon:m99y27 — A source's records leave the team only in a complete copy, locked with the passphrases of the members who may see them
export function drawPassphrase(): string {
  const drawn = [...crypto.getRandomValues(new Uint8Array(GROUPS * IN_A_GROUP))].map((one) => LETTERS[one % 32]);
  return Array.from({ length: GROUPS }, (_, nth) =>
    drawn.slice(nth * IN_A_GROUP, (nth + 1) * IN_A_GROUP).join(""),
  ).join("-");
}
/** Whether what somebody typed is its last group, as they wrote it down. */
export const isItsEnd = (passphrase: string, typed: string): boolean =>
  typed.trim().toLowerCase() === passphrase.split("-").at(-1);
