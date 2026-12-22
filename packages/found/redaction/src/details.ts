// What a picture within a document holds beside its points: its camera's details, remarks, a program's own data.

import { stripMetadata } from "@civicsmith/found-images";
import { latin1 } from "./platform.ts";
import type { Passages } from "./words.ts";

/** What a picture's bytes say beside its points: nothing removed; what may be stripped from it; or what may not. */
export function pictureTells(bytes: Uint8Array, passages: Passages): Uint8Array | "nothing" | "tells" {
  const bare = stripMetadata(bytes);
  if (!bare.ok) return passages.inBytes(bytes) ? "tells" : "nothing";
  if (!bare.changed) return "nothing";
  // A PNG may hold a text compressed, which is not read here.
  return passages.inBytes(bytes) || /[zi]TXt/.test(latin1(bytes)) ? bare.bytes : "nothing";
}
