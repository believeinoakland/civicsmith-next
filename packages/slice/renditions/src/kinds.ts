// What a document's file is, as far as how it travels turns on it, and where its bytes came from.
import { detectFormat, type FormatKey, type UnreadFormat } from "@civicsmith/found-formats";
import { type Arrived, arrivalsOf } from "@civicsmith/intake-capture";
import { useReader } from "@civicsmith/intake-file-safety";
import type { Id, Sha256Hex } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import { sql } from "@civicsmith/kernel-store";
import { FileSource } from "./bytes.ts";
import type { RenditionsState } from "./state.ts";
import { COPY } from "./tables.ts";
import { textOrNull } from "./values.ts";

/** A picture file, an archive whose files are documents of their own, or any other file. */
export type FileIs = "photo" | "archive" | "file";

// canon:k8jkfx — A relied-on photo travels with members' marked areas covered, a member's document cleaned, and every published picture without camera details
const PHOTOS: readonly (FormatKey | UnreadFormat)[] = [
  "jpeg",
  "png",
  "gif",
  "tiff",
  "webp",
  "heic",
  "avif",
  "bmp",
  "jp2",
  "ico",
];
const ARCHIVES: readonly (FormatKey | UnreadFormat)[] = [
  "zip",
  "gzip",
  "rar",
  "seven-zip",
  "tar",
  "bzip2",
  "xz",
  "zstd",
];

/** What a document's file is, as it was found when it came into use, or `null` where nobody looked yet. */
export const fileIs = (state: RenditionsState, document: string): FileIs | null =>
  textOrNull<FileIs>(state.row(sql`SELECT is_a FROM ${COPY} WHERE document = ${document}`)?.is_a);

/** The capture of a document that ever came into use, whoever asks. */
export const captureOf = (state: RenditionsState, document: string): Sha256Hex | null =>
  textOrNull<Sha256Hex>(state.row(sql`SELECT capture FROM ${COPY} WHERE document = ${document}`)?.capture);

/** Whether a document's own file is in use, whoever asks. */
export function isUsed(state: RenditionsState, document: Id<string>): boolean {
  const capture = captureOf(state, document);
  return capture !== null && useReader(state.given.safety)(document, [capture]).use === "released";
}

/** What a document's file is, `null` where its bytes are not to be had now, and whether they never will be, since the
 *  storage holds no such file. */
export type LookedAt = { readonly is: FileIs | null; readonly isLost: boolean };
/** Tells what a document's file is from its bytes. */
export async function lookAt(
  state: RenditionsState,
  ctx: CallContext,
  document: Id<string>,
  file: { readonly bytes: number; readonly mediaType: string | null },
): Promise<LookedAt> {
  const known = fileIs(state, document);
  if (known !== null) return { is: known, isLost: false };
  const source = new FileSource(state, ctx, document, file.bytes);
  const found = await detectFormat(source, file.mediaType);
  if (source.refused !== null) return { is: null, isLost: source.isLost };
  if (!found.ok) return { is: found.code === "source-unreadable" ? null : "file", isLost: false };
  const format = found.format ?? found.unread;
  return { is: PHOTOS.includes(format) ? "photo" : ARCHIVES.includes(format) ? "archive" : "file", isLost: false };
}

const MADE_FROM: readonly Arrived["came"][] = ["with_page", "unpacked", "redacted", "register_part"];

/** Whether a document is one a member supplied: no fetch of this copy's ever brought it, nor what it was cut or made
 *  from. One of whose origin nothing is held any more counts as supplied, since cleaning it withholds nothing but its
 *  hidden details. */
// canon:k8jkfx — A relied-on photo travels with members' marked areas covered, a member's document cleaned, and every published picture without camera details
export function isSupplied(state: RenditionsState, document: Id<string>, seen: readonly string[] = []): boolean {
  if (seen.includes(document)) return true;
  const arrivals = arrivalsOf(state.given.capturing, document);
  return !arrivals.some(
    ({ came, from }) =>
      came === "fetched" ||
      (MADE_FROM.includes(came) && from !== null && !isSupplied(state, from, [...seen, document])),
  );
}

/** The documents a document was cut or made from, and those they were, each once. */
export function originsOf(
  state: RenditionsState,
  document: Id<string>,
  seen: Set<Id<string>> = new Set(),
): readonly Id<string>[] {
  for (const { came, from } of arrivalsOf(state.given.capturing, document)) {
    if (!MADE_FROM.includes(came) || from === null || seen.has(from)) continue;
    seen.add(from);
    originsOf(state, from, seen);
  }
  return [...seen];
}

/** The archives a document was cut from. */
export const archivesOf = (state: RenditionsState, document: Id<string>): readonly Id<string>[] => [
  ...new Set(
    arrivalsOf(state.given.capturing, document).flatMap(({ came, from }) =>
      came === "unpacked" && from !== null ? [from] : [],
    ),
  ),
];

/** What an address names that lets in only whoever was given it: a key or a signature, or a link by which somebody shares
 *  a file of theirs. */
const KEYED =
  /[?&;#](?:[\w.~-]*(?:token|signature|secret|passw(?:or)?d|credential)[\w.~-]*|sig|pwd|authkey|rlkey|resourcekey|api_?key|access_?key)=/i;
const SHARED =
  /^https?:\/\/(?:(?:drive|docs|photos)\.google\.com|(?:[\w-]+\.)*(?:dropbox(?:usercontent)?\.com|(?:sharepoint|sharefile|onedrive|egnyte|hightail|mediafire|wetransfer)\.com|box(?:cloud)?\.com|icloud(?:-content)?\.com|googleusercontent\.com|drive\.usercontent\.google\.com|1drv\.com)|1drv\.ms|onedrive\.live\.com|photos\.app\.goo\.gl|we\.tl|drive\.proton\.me|mega\.nz)(?=[:/?#]|$)/i;
const isPrivateLink = (address: string): boolean => KEYED.test(address) || SHARED.test(address);
/** The site of a private link, `null` for an address that is none. */
export const privateSite = (address: string): string | null =>
  isPrivateLink(address) ? (/^https?:\/\/[^/?#]+/i.exec(address)?.[0].replace(/\/\/[^/]*@/, "//") ?? "") : null;
/** What stands in the place of an address of which a part isn't given, since it may be somebody's home or telephone. */
// canon:vkn739 — No import bulk-copies home addresses or phone numbers, and none of a person's is published but as a public document itself prints it
export function addressKept(address: string, holds: (text: string) => boolean): string {
  const site = /^https?:\/\/[^/?#]+/i.exec(address)?.[0].replace(/\/\/[^/]*@/, "//") ?? "";
  const why = "a street address, a telephone number or an email address stands in it";
  return site === "" || holds(site)
    ? `An address of the web that isn't given here, since ${why}`
    : `${site} (the rest of this address isn't given here, since ${why})`;
}
/** Whether words are the address of a page, and tell no name or password by which it opens. */
export const isWebAddress = (words: string): boolean =>
  words.length <= ADDRESS_MAX && /^https?:\/\/[^\s/?#@]+\.[^\s/?#@]+([/?#]\S*)?$/i.test(words);
const ADDRESS_MAX = 2_000;
/** Whether an arrival's address is one that anybody may come to: whole, since what was cut off one may be what let it in,
 *  and none that lets in by itself whoever was given it. */
const isOpenAddress = ({ address, addressCut, signedIn }: Arrived): boolean =>
  address !== null && !addressCut && signedIn === false && !isPrivateLink(address);
/** Whether anybody could get a document: this team's copy itself fetched it, or an archive file that it was cut from,
 *  without signing in, of its publisher or of a web archive, from such an address; or it came so as a part of a page that
 *  anybody could get. */
// canon:6mfsp9 — A document that lists private persons by race, ethnicity, sex, age or the like is published with a case where it was public, and not at all where it wasn't
export function isPublic(state: RenditionsState, document: Id<string>, seen: readonly string[] = []): boolean {
  if (seen.includes(document)) return false;
  return (
    arrivalsOf(state.given.capturing, document).some(
      (one) =>
        isOpenAddress(one) &&
        (one.came === "fetched" ||
          (one.came === "with_page" && one.from !== null && isPublic(state, one.from, [...seen, document]))),
    ) || archivesOf(state, document).some((archive) => isPublic(state, archive, [...seen, document]))
  );
}
/** Whether a name or an address by which a document is called stood where anybody could get it: with the very arrival by
 *  which it was public, or in an archive that was. Rows kept of a register's file are called as that file is, or by the
 *  address at which its publisher served it. */
// canon:vkn739 — No import bulk-copies home addresses or phone numbers, and none of a person's is published but as a public document itself prints it
export function isCalledOpenly(
  state: RenditionsState,
  document: Id<string>,
  called: string,
  seen: readonly string[] = [],
): boolean {
  if (seen.includes(document)) return false;
  return arrivalsOf(state.given.capturing, document).some((one) => {
    if (one.came === "register_part" && one.from !== null)
      return isCalledOpenly(state, one.from, called, [...seen, document]);
    if (one.name !== called && one.address !== called) return false;
    if (one.came === "fetched" || one.came === "register_part") return isOpenAddress(one);
    const isWithin = one.came === "unpacked" || (one.came === "with_page" && isOpenAddress(one));
    return isWithin && one.from !== null && isPublic(state, one.from);
  });
}
/** Whether a register's kept file is of a public register: kept from the publisher as the register was read, or from a
 *  document that anybody could get, or that whoever gave it, not signed in, says was published at such an address, unless
 *  what somebody says isn't enough. */
// canon:rjqgja — What a relied-on finding rests on travels whole in the case file, with its text and fingerprints
export function isRegisterPublic(state: RenditionsState, document: Id<string>, isSaidEnough = true): boolean {
  const { capturing } = state.given;
  const isPublished = (one: Id<string>): boolean =>
    isPublic(state, one) || (isSaidEnough && arrivalsOf(capturing, one).some(isOpenAddress));
  return (
    arrivalsOf(capturing, document).some(({ came, from }) => came === "register_part" && from === null) ||
    [document, ...originsOf(state, document)].some(isPublished)
  );
}
