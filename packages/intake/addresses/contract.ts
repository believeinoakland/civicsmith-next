// The contract of `intake/addresses`: what a public address is, and the words for what a source answered when one was
// asked. An address is judged here by its text alone: whether it may be fetched, what it is on Google Drive, and whether
// it was made from another by a date or a short number. Everything here is pure: it asks no one, keeps nothing and is
// started by nobody.
//
// The requests are `intake/fetch`'s, which passes every item on; so are the pace, the team's own hosts and whose act a
// fetch is.

import type { Branded, Instant, Outcome } from "@civicsmith/kernel-grammar";
import type { AddressVaried } from "@civicsmith/kernel-provenance";
import { readPublicAddress as readPublicAddressImpl } from "./src/address.ts";
import { readDriveAddress as readDriveAddressImpl } from "./src/drive.ts";
import { addressVaried as addressVariedImpl } from "./src/series.ts";

// ---- addresses ----

/** An address that may be fetched, judged by its text: https or http, whichever it was given in saying nothing of how
 *  it is asked (`fetchAddress` of `intake/fetch`), with no user name or password, and a host's name of two labels or
 *  more that is no number and does not end in a name kept for private or special use: `localhost`, `local`, `internal`,
 *  `intranet`, `private`, `lan`, `home`, `home.arpa`, `corp`, `test`, `invalid` or `onion`. Its scheme and host are
 *  lower case, a dot that ends the host is dropped, so that one host has one name everywhere, the `.` and `..` segments
 *  of its path are resolved, as every reader of an address resolves them, so that what an act is asked of is what is
 *  fetched, its fragment is dropped, and the rest is as given. What the name resolves to is not judged here: the
 *  browser judges it as it connects (`PrivateAddress`). Made by `readPublicAddress`. */
// canon:f79d4s — Fetches are of public hosts, over https wherever the site offers it
export type PublicAddress = Branded<string, "PublicAddress">;

/** The value is not text that spells an address. */
export type AddressMalformed = "address_malformed";

/** The address is neither https nor http; or it is http, or leads to http, where https alone will do: signed in, since
 *  nothing a source knows a member by crosses a connection that is not protected, and to a declared service. */
// canon:f79d4s — Fetches are of public hosts, over https wherever the site offers it
export type AddressNotHttps = "address_not_https";

/** The address names no public host, or carries a user name or a password. */
export type AddressNotPublic = "address_not_public";

/** The host's name leads to an address that is not on the public internet. It is found as the browser connects, for
 *  each connection anew, so no judgment made before says it. */
// canon:f79d4s — Fetches are of public hosts, over https wherever the site offers it
export type PrivateAddress = "private_address";

/** Why a value is no public address. */
export type AddressCode = AddressMalformed | AddressNotHttps | AddressNotPublic;

/** The host is not a public host's name. */
export type HostMalformed = "host_malformed";

/** Takes a value from outside and returns it as a public address, or refuses it. Pure: it asks no one. */
// canon:f79d4s — Fetches are of public hosts, over https wherever the site offers it
export const readPublicAddress: (value: unknown) => Outcome<PublicAddress, AddressCode> = readPublicAddressImpl;

/** What a Google Drive address is. `document`, `spreadsheet` and `presentation` are fetched as the OpenDocument export
 *  named; `file`, whose address does not say its kind, is asked for as it was uploaded; `published` is an ordinary
 *  page. `folder` is a list, and `unknown` a form not known here: neither is a document. */
// canon:s8x8sk — A Google Drive link keeps the link as the address, and the capture is the OpenDocument export with its hop recorded
export type DriveAddress =
  | {
      readonly shape: "document" | "spreadsheet" | "presentation";
      readonly export: PublicAddress;
      readonly format: "odt" | "ods" | "odp";
    }
  | { readonly shape: "file"; readonly download: PublicAddress }
  | { readonly shape: "published" | "folder" | "unknown" };

/** Takes a public address and returns what it is on Google Drive, or `null` when it is on none of Drive's hosts. The
 *  address to fetch is made here from the link alone. Pure. */
// canon:s8x8sk — A Google Drive link keeps the link as the address, and the capture is the OpenDocument export with its hop recorded
export const readDriveAddress: (address: PublicAddress) => DriveAddress | null = readDriveAddressImpl;

/** Takes an address that was found and one that is asked for, and returns how the second was made from the first, for a
 *  receipt to say; or `null` where they are the same, or differ in anything but a date or a number of at most 4 figures.
 *  The scheme, the host and the port are the same. One number is changed, or one date: in as many places as it stands
 *  in, its month and day with its year or without, by the month's English name or in figures, and always written as it
 *  was. Two years that name one budget are one date; two numbers never are, but where they are written just as a date
 *  is: nothing in an address tells number 7 of 2025 from July 2025. Pure. */
// canon:rf0e22 — The assistant may request a capture of a public address it found while working the question, or of one that differs from it only by a date or a short number
export const addressVaried: (found: PublicAddress, asked: PublicAddress) => AddressVaried | null = addressVariedImpl;

// ---- what a source answered ----

/** A header, by name (lower case) and value. */
export type Header = { readonly name: string; readonly value: string };

/** Why a source refused, read from the status and headers of its answer and never guessed from the words of a page. */
// canon:sm9h8n — A refused source is explained in plain words, with what was tried and the one next step a member can take
export type SourceReason =
  /** It asks for a login. */
  | "login"
  /** It asks for a payment. */
  | "fee"
  /** It refuses automated readers, or forbids without saying why, which is how most sources say so. */
  | "forbidden"
  /** It has had too many requests. */
  | "too_many"
  /** It is unavailable for now. */
  | "unavailable"
  /** It holds nothing at the address, or no longer does. */
  | "not_found"
  /** It may not serve the document for a legal reason. */
  | "legal"
  /** Another refusal; the status is beside it. */
  | "other";

/** What stopped an answer from being one. */
export type FailureReason =
  /** The host could not be reached, or its connection failed. */
  | "unreachable"
  /** No answer began within the time allowed. */
  | "no_answer"
  /** The source answered that it failed. */
  | "source_error"
  /** The answer held no bytes. */
  | "empty";

/** One redirect followed: from where, to where, and the status that sent it. */
export type Redirect = { readonly from: PublicAddress; readonly to: PublicAddress; readonly status: number };

/** What was observed of an answer: the address asked for, as the order or the route names it; the headers sent, but for
 *  a sign-in's and the member's browser identification and its hints, of which only whether one was presented is told;
 *  each redirect followed; the address the bytes came from and its host; whether the connection was unprotected; the
 *  status and the headers, in the order received, but for any that sets a cookie or repeats a sign-in; the media type
 *  stated, if any; the sizes the source stated, never used as a check; and the instant the request went out.
 *
 *  `unprotected` is `true` where the bytes, or any redirect that led to them, came over http: anyone between the source
 *  and the system could have changed them unseen, or led the fetch elsewhere. What was captured so is graded no higher
 *  than an archive's copy, and says so.
 *
 *  No address in it carries a login, nor does any in a refusal or an `Attempt` of `intake/fetch`: a user name and
 *  password are taken out, and, where the fetch was signed in, so is the query of every address a redirect led to,
 *  since a source may put the session's own key there. What a source writes into the bytes it serves signed in is not
 *  looked for: they may hold such a key, and are judged before anyone outside is shown them. */
// canon:drdgpk — Supply your own source login so a refused capture can succeed
// canon:f79d4s — Fetches are of public hosts, over https wherever the site offers it
export type Observed = {
  readonly requested: PublicAddress;
  readonly sent: readonly Header[];
  readonly presented: boolean;
  readonly redirects: readonly Redirect[];
  readonly servedFrom: PublicAddress;
  readonly servedBy: string;
  readonly unprotected: boolean;
  readonly status: number;
  readonly headers: readonly Header[];
  readonly mediaType: string | null;
  readonly statedBytes: number | null;
  readonly at: Instant;
};

/** What a source gave to ask later whether its answer has changed: its entity tag and its modification date, as
 *  sent. */
export type Validators = { readonly etag: string | null; readonly lastModified: string | null };

/** The body is larger than the bound given, as the source stated or as it arrived; no more of it is read. `OverLimit`
 *  goes with it. */
// canon:rvqh7x — A document over its kind's published limit is refused before it is added, with its size and the limit, never silently truncated
export type BodyTooLarge = "body_too_large";

/** What is told of a body over its bound: the size the source stated, `null` where it stated none or one the body went
 *  past; and the bound, both in bytes. */
// canon:rvqh7x — A document over its kind's published limit is refused before it is added, with its size and the limit, never silently truncated
export type OverLimit = { readonly statedBytes: number | null; readonly limitBytes: number };

/** The body ended before the source had finished it. */
export type BodyInterrupted = "body_interrupted";
