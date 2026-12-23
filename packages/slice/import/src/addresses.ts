// The addresses of another team's public pages: which case one names, whose copy it is of, and what a fetch made for
// that copy may ask. Every copy serves its pages from the root of its own host, so a host names a copy.
import { type AddressCode, type PublicAddress, readPublicAddress } from "@civicsmith/intake-fetch";
import type { Id } from "@civicsmith/kernel-grammar";
import { type PageTarget, publicDataPath, publicPath, readPublicPath } from "@civicsmith/slice-public-read";
import { accept, type Judged, must } from "./outcome.ts";
import { partsOf } from "./platform.ts";

/** The address of the copy that serves an address: the root of its host. */
export function copyOf(address: unknown): Judged<PublicAddress, AddressCode> {
  const read = readPublicAddress(address);
  if (!read.ok) return read;
  return accept(must(readPublicAddress(partsOf("/", read.value).href), "the root of a public address"));
}
const under = (copy: string, path: string): PublicAddress =>
  must(readPublicAddress(partsOf(path, copy).href), "an address of a public page");

export const pageAddress = (copy: string, target: PageTarget): PublicAddress => under(copy, publicDataPath(target));
export const fileAddress = (copy: string, sha: string): PublicAddress =>
  under(copy, publicPath({ at: "file", sha256: sha as never }));

/** The case a page's address names, and the edition where it names one; `null` for an address no copy has, or of a page
 *  that is of no case. */
export function caseNamed(address: string): { readonly case: Id<"CASE">; readonly edition: number | null } | null {
  const { pathname, search } = partsOf(address);
  const read = readPublicPath(`${pathname}${search}`);
  if (!read.ok || !("case" in read.value.target)) return null;
  const { target } = read.value;
  return { case: target.case, edition: "edition" in target ? target.edition : null };
}

/** Whether a copy's own public pages have that address, by which a fetch made for it may ask it or be led there. */
// canon:rsmtt6 — The instance fetches only what the record's own state authorizes
export function isPageOf(copy: string, address: string): boolean {
  const [ours, asked] = [partsOf(copy), partsOf(address)];
  return ours.host === asked.host && readPublicPath(`${asked.pathname}${asked.search}`).ok;
}

/** The address one edition is read at, on the copy an address is of. */
export function editionAddress(copy: string, ofCase: Id<"CASE">, edition: number): string {
  const root = copyOf(copy);
  return root.ok ? under(root.value, publicPath({ at: "case", case: ofCase, edition })) : copy;
}
