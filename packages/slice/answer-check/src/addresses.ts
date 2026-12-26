// The one reader of addresses out of words.

import { type PublicAddress, readPublicAddress } from "@civicsmith/intake-addresses";

/** The last labels by which a host written alone, without `https://`, is known for one, so that "report.pdf" is none.
 *  Before a path any label may be the last, but the ending of a file's name. */
const ENDS =
  "gov|org|com|net|edu|us|mil|info|io|int|co|biz|news|ca|uk|eu|law|city|vote|legal|xyz|site|online|app|dev|page|link|me|tv|ly|gl|be|school|travel|museum|jobs|post|mobi|name|pro|coop|cat|asia|blog|shop|store|cloud|media|agency|community|foundation|ngo|ong|report|wiki|live|press|center|academy|education|university|group|services|works|world|global|today|social|video|fm|cc|to|ai";
const FILES =
  "pdf|docx?|xlsx?|pptx?|csv|tsv|txt|rtf|html?|xml|json|zip|jpe?g|png|gif|tiff?|mp[34]|mov|wav|eml|msg|odt|ods";
const STRETCH = String.raw`[^\s<>"'\x60{}|\\^\u{E000}“”‘’«»]`;
const SPELLED = new RegExp(
  String.raw`(?<![\p{L}\p{N}@._/-])(?:[a-z][a-z0-9+.-]*://${STRETCH}+|(?:www\.${STRETCH}+|(?:[\p{L}\p{N}-]+\.)+(?:${ENDS})(?![\p{L}\p{N}@-]|\.[\p{L}\p{N}])(?::\d+)?(?:[/?#]${STRETCH}*)?|(?:[\p{L}\p{N}-]{2,}\.)+(?!(?:${FILES})\b)\p{L}{2,}(?::\d+)?/${STRETCH}+))`,
  "giu",
);

/** An address as it is spelled in words, and where. */
type Spelled = { readonly address: string; readonly from: number; readonly to: number };

/** Leaves off what ends the sentence and not the address: its points and marks, and a bracket it doesn't open. */
function trimmed(found: string): string {
  // How many more brackets close than open, counted once, since a page may have any number of them.
  const over = { ")": 0, "]": 0 };
  for (const c of found) {
    if (c === ")" || c === "]") over[c] += 1;
    else if (c === "(") over[")"] -= 1;
    else if (c === "[") over["]"] -= 1;
  }
  let end = found.length;
  for (; end > 0; end--) {
    const last = found[end - 1] ?? "";
    if (last === ")" || last === "]") {
      if (over[last] <= 0) break;
      over[last] -= 1;
    } else if (!/[.,;:!?*_~]/u.test(last)) break;
  }
  return found.slice(0, end);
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
