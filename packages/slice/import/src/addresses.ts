// The address of an edition on its publisher's own public pages. Every copy serves them from the root of its own host.
import { readPublicAddress } from "@civicsmith/intake-fetch";
import type { Id } from "@civicsmith/kernel-grammar";
import { publicPath } from "@civicsmith/slice-public-read";

/** The runtime's reader of addresses, reached by its shape since the package compiles without the runtime's types. */
const { URL: Parts } = globalThis as unknown as {
  readonly URL: new (address: string, base: string) => { readonly href: string };
};

/** The address one edition is read at, on the copy an address is of. */
export function editionAddress(copy: string, ofCase: Id<"CASE">, edition: number): string {
  const read = readPublicAddress(copy);
  return read.ok ? new Parts(publicPath({ at: "case", case: ofCase, edition }), read.value).href : copy;
}
