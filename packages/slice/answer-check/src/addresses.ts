// The one reader of addresses out of words.

import { type PublicAddress, readPublicAddress } from "@civicsmith/intake-addresses";

/** The last labels by which a host written without `https://` is known for one, so that "report.pdf" is none. */
const ENDS =
  "gov|org|com|net|edu|us|mil|info|io|int|co|biz|news|ca|uk|eu|law|city|vote|legal|xyz|site|online|app|dev|page|link|me|tv|ly|gl";
const STRETCH = String.raw`[^\s<>"'\x60{}|\\^\u{E000}“”‘’«»]`;
const SPELLED = new RegExp(
  String.raw`(?<![\p{L}\p{N}@._/-])(?:[a-z][a-z0-9+.-]*://${STRETCH}+|(?:www\.${STRETCH}+|(?:[\p{L}\p{N}-]+\.)+(?:${ENDS})(?![\p{L}\p{N}@-]|\.[\p{L}\p{N}])(?::\d+)?(?:[/?#]${STRETCH}*)?))`,
  "giu",
);

/** An address as it is spelled in words, and where. */
type Spelled = { readonly address: string; readonly from: number; readonly to: number };

/** Leaves off what ends the sentence and not the address: its points and marks, and a bracket it doesn't open. */
function trimmed(found: string): string {
  let kept = found;
  for (;;) {
    const last = kept.at(-1) ?? "";
    if (/[.,;:!?*_~]/u.test(last)) kept = kept.slice(0, -1);
    else if (/[)\]]/u.test(last)) {
      const open = last === ")" ? "(" : "[";
      if (kept.split(open).length >= kept.split(last).length) return kept;
      kept = kept.slice(0, -1);
    } else return kept;
  }
}

/** Takes words, and returns every address that is spelled in them, whether or not it is a public one. */
export function spelledIn(words: string): readonly Spelled[] {
  return [...words.matchAll(SPELLED)].map((m) => {
    // In the text of a link, `[words](address)`, what follows the closing bracket is no part of the address.
    const address = trimmed(m[0].split("](")[0] ?? m[0]);
    return { address, from: m.index, to: m.index + address.length };
  });
}

/** Takes an address as spelled, and returns it as a public one, or `null`. One spelled with no scheme is taken with
 *  `https`, since the scheme an address is given in says nothing of how it is asked. */
export function publicOf(spelled: string): PublicAddress | null {
  const read = readPublicAddress(/^[a-z][a-z0-9+.-]*:\/\//iu.test(spelled) ? spelled : `https://${spelled}`);
  return read.ok ? read.value : null;
}

export function addressesIn(words: string): readonly PublicAddress[] {
  const found = new Set<PublicAddress>();
  for (const { address } of spelledIn(words)) {
    const read = publicOf(address);
    if (read !== null) found.add(read);
  }
  return [...found];
}
