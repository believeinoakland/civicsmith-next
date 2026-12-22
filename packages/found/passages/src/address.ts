// The content address: the hash of the canonical JSON of a capture, an extent's canonical text and a chain's.
import type { ContentAddress, Extent } from "../contract.ts";
import { canonicalExtent } from "./extent.ts";
import { canonicalJson } from "./json.ts";

// canon:yvq76s — The content address is computed from the capture, the canonical extent and the chain
export function contentAddress(
  captureSha256: string,
  extent: Extent,
  chain: string | null,
  sha256: (text: string) => string,
): ContentAddress {
  // The two canonical texts are hashed as strings inside the JSON, not as values, as the imported form was.
  const form = canonicalJson({ v: 1, capture_sha: captureSha256, extent: canonicalExtent(extent), chain });
  return sha256(form) as ContentAddress;
}
