// What a picture within a document holds beside its points: its camera's details, remarks, a program's own data.

import { stripMetadata } from "@civicsmith/found-images";
import type { Passages } from "./words.ts";

/** What a picture's bytes say beside its points: nothing; the picture without that, whatever it says, since a small copy
 *  of a picture or the place it was taken at is no word that could be looked for; or a removed passage in one of a kind
 *  that nothing can be taken out of here. */
export function pictureTells(bytes: Uint8Array, passages: Passages): Uint8Array | "nothing" | "tells" {
  const bare = stripMetadata(bytes);
  if (!bare.ok) return passages.inBytes(bytes) ? "tells" : "nothing";
  return bare.changed ? bare.bytes : "nothing";
}
