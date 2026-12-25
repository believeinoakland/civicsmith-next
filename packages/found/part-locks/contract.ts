// The contract of `found/part-locks`: locks that a passphrase opens. It has two halves that share one form. In a
// member's own browser it makes of a passphrase a lock, which seals and doesn't open, and again what opens it. In the
// program it seals pages under a lock and opens them, and is never given a passphrase. Its first use is the part of a
// team's copy that holds what a member may see of its sources (`intake/source-parts`). It keeps nothing, reads no
// clock and reaches no network, and all its cryptography is the runtime's own.

// Rule: the form. Every value says the version of its form, so that a later one can be told from it. This is version 1,
// and other settings are another version; a value of a version not known here is read as no such value.
//
// | Value | As it stands |
// |---|---|
// | the seed | PBKDF2-HMAC-SHA-256 over the UTF-8 of the passphrase in Unicode's form NFC, 600,000 rounds, 32 bytes; its salt is the UTF-8 of the JSON text `["civicsmith part-lock",1,<copy>,<handle>]`, with no white space |
// | an opener | `part-opener-1.` and the seed, 32 bytes in base64url without padding (43 characters): the private half of an X25519 pair (RFC 7748) |
// | a lock | `part-lock-1.` and the public half of that pair, written likewise |
// | a sealed page | one byte, 1; the 32 bytes of the public half of a pair made for this page alone; and the page under AES-256-GCM, its 16 bytes of proof last: 49 bytes longer than the page, whatever is in it |
//
// The key of a page and its nonce are the first 32 and the next 12 bytes of HKDF-SHA-256 over the secret that X25519
// agrees between the page's own pair and the lock's. Its salt is the page's public half and then the lock's, and its
// info the UTF-8 of `civicsmith part-page 1`. The additional data is the UTF-8 of the text the page is bound to.
// Base64url is read only as it is written here, so that one lock is one text and two can be compared as texts. In
// UTF-8 half of a surrogate pair, standing alone, is written as U+FFFD.

// Rule: what a lock gives away. A lock can seal and never opens. Whoever holds one can also try guesses, each at the
// cost of the 600,000 rounds: they make the lock of a guessed passphrase for a copy and a handle, and compare. Nothing
// but the passphrase's own strength stands against that, nor against the same done with a sealed page. Work spent on
// one copy and one handle serves for no other. But for a guess that is right, a lock says neither whose it is, nor
// whether anybody chose it. That a
// page opens says that it was sealed under the lock and bound to that text, and never by whom, since anybody who holds
// a lock can seal under it: who made a page is for whoever carries it to prove.

// Rule: what an opener is. It opens all that was sealed under its lock, as the passphrase does, and is to be guarded
// alike. It doesn't give the passphrase, though it too can be compared with guesses. Only the passphrase makes it again,
// so nothing opens the pages of whoever loses theirs.

// Rule: no error says more. No answer and no error names a passphrase, an opener, or what was given. A value from
// outside is never met with a throw. What throws is a defect: a runtime of the program that lacks an algorithm, or a
// lock that `lockOf` didn't read.

import { partLocks as partLocksImpl } from "./src/pages.ts";
import {
  lockFrom as lockFromImpl,
  openerFrom as openerFromImpl,
  PASSPHRASE_LEAST as PASSPHRASE_LEASTImpl,
} from "./src/passphrase.ts";

declare const partLock: unique symbol;
/** What a passphrase was made into for one copy and one member, as text: the public half of a pair of keys (rule: the
 *  form). It seals and doesn't open, and lets whoever holds it try guesses (rule: what a lock gives away). Made by
 *  `lockFrom` and `drawn`, and read from outside by `lockOf`. */
export type PartLock = string & { readonly [partLock]: true };

declare const partOpener: unique symbol;
/** What opens the pages sealed under a lock, as text: the private half of its pair (rule: the form). It is as good as
 *  the passphrase for that copy and that member (rule: what an opener is). Made by `openerFrom` alone. */
export type PartOpener = string & { readonly [partOpener]: true };

// ---- in the member's browser ----

/** The fewest characters a passphrase may have, counted as Unicode code points in the form NFC. */
export const PASSPHRASE_LEAST: 12 = PASSPHRASE_LEASTImpl;

/** The passphrase has fewer than `PASSPHRASE_LEAST` characters. No lock was ever made of such a one. */
export type PassphraseShort = "passphrase_short";

/** This browser can't make a lock or its opener: it is too old to have X25519 or the rest, or the page didn't come over
 *  a secure connection. */
export type BrowserCannotLock = "browser_cannot_lock";

/** What a passphrase was made into, or the code of why not. */
export type MadeOf<T> =
  { readonly ok: true; readonly value: T } | { readonly ok: false; readonly code: PassphraseShort | BrowserCannotLock };

/** Takes a passphrase as the member typed it, a copy's id and the member's handle, each as it is written, and returns
 *  their lock for that copy. The same three always make the same lock, however the passphrase's characters are composed;
 *  another copy or handle makes another. That it was typed twice alike is the screen's to check. It takes a browser up
 *  to some seconds. For the browser alone: the program is never given a passphrase, and its runtime refuses so many
 *  rounds. */
// canon:m99y27 — A source's records leave the team only in a complete copy, locked with the passphrases of the members who may see them
export const lockFrom: (passphrase: string, copy: string, handle: string) => Promise<MadeOf<PartLock>> = lockFromImpl;

/** Takes what `lockFrom` took, and returns what opens that lock. Whether the passphrase is the one can't be told here:
 *  another makes an opener too, which opens nothing. For the browser alone, as `lockFrom` is. */
// canon:m99y27 — A source's records leave the team only in a complete copy, locked with the passphrases of the members who may see them
export const openerFrom: (passphrase: string, copy: string, handle: string) => Promise<MadeOf<PartOpener>> =
  openerFromImpl;

// ---- in the program ----

/** What the program draws from, given to it by its caller: fills the array with bytes from a cryptographically secure
 *  source. */
// canon:kr2j97 — Code is safe for Workers: no state between requests, no lost promises, clock and randomness passed in
export type LockRandomness = { fill(bytes: Uint8Array): void };

/** The sealing and opening of pages.
 *
 *  `lockOf` takes a value from outside and returns it as a lock, or `null` for what isn't one: any other value or
 *  version, and a public half under which sealing would be open to everyone or fail.
 *
 *  `drawn` makes a lock nobody has the opener of: the private half is let go as it is made. It can't be told from one
 *  that was chosen.
 *
 *  `matches` takes an opener from outside and returns the lock that it opens, or `null` for what is no opener. The lock
 *  is the same text that `lockFrom` made.
 *
 *  `seal` takes a lock, a text to bind the page to and the page, and returns the page sealed, under a key of its own, so
 *  that the same page sealed twice gives two unlike results. The page may be empty.
 *
 *  `open` takes an opener from outside, the text and the sealed page, and returns the page; or `null` where the opener,
 *  the text or any byte of the page isn't the one, without saying which. */
// canon:m99y27 — A source's records leave the team only in a complete copy, locked with the passphrases of the members who may see them
export type PartLocks = {
  readonly lockOf: (value: unknown) => PartLock | null;
  readonly drawn: () => Promise<PartLock>;
  readonly matches: (opener: unknown) => Promise<PartLock | null>;
  readonly seal: (lock: PartLock, bound: string, page: Uint8Array) => Promise<Uint8Array>;
  readonly open: (opener: unknown, bound: string, sealed: Uint8Array) => Promise<Uint8Array | null>;
};

/** Takes the randomness that `drawn` and `seal` draw from, 32 bytes each time, and returns the sealing and opening of
 *  pages, for the composition root to give. It holds nothing else, and no opener longer than a call takes. */
// canon:kr2j97 — Code is safe for Workers: no state between requests, no lost promises, clock and randomness passed in
export const partLocks: (randomness: LockRandomness) => PartLocks = partLocksImpl;
