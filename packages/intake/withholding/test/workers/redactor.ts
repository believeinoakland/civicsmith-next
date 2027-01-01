// The maker of redacted copies that these tests use: it takes the characters named out of a text, and refuses, once,
// whatever it is told to refuse.
import type { Redactor, Removal } from "../../contract.ts";
import { bytesOf } from "./world.ts";

export const NAME = "J. Doe";
/** The removal of a name, where it stands in some words. */
export const nameIn = (words: string, reason = "It names a private person."): Removal => {
  const from = words.indexOf(NAME);
  return {
    place: { at: "extent", extent: { kind: "document", ref: "document" }, chars: [from, from + NAME.length] },
    class: "identity",
    reason,
  };
};
type Refused = Extract<Awaited<ReturnType<Redactor>>, { readonly ok: false }>;
export function redactorOf() {
  const next: { refuses: Omit<Refused, "ok"> | null; stays: readonly string[] } = { refuses: null, stays: [] };
  const redactor: Redactor = async (original, read, removals, stays) => {
    next.stays = stays;
    if (next.refuses !== null) return { ok: false, ...next.refuses };
    let text = new TextDecoder().decode((await read(0, original.bytes)) ?? new Uint8Array());
    for (const { place } of removals)
      if (place.at === "extent" && place.chars !== undefined)
        text = `${text.slice(0, place.chars[0])}[removed]${text.slice(place.chars[1])}`;
    const told = { leftOut: ["file_details"], unsought: [], stillShown: [], unread: [], followed: [0] } as const;
    return { ok: true, value: { bytes: bytesOf(text), mediaType: "text/plain", ...told } };
  };
  return { next, redactor };
}
