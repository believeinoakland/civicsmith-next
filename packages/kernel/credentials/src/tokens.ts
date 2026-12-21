// The published-token list and the live-token test that every credential read from the environment passes.
import { type Sha256Hex, sha256 } from "@civicsmith/kernel-grammar";

// Each value a deployment once shipped in the open, kept only as its digest so the list does not publish it again.
// A value that lands in the open again has its digest added here in the same change that removes it.
export const PUBLISHED_TOKENS: ReadonlySet<Sha256Hex> = new Set([
  "34451e5e855bf8d45e93d89fca560e6bd392cf1d0cc6832e3121614d1c68d9db",
  "7ecc5d014e25ce4c2e8457424afa0420288742c69182db1be5f4caccd63d4c91",
  "5910ebbfe7816d9d5e2451012f9db8ac92aaa3f65a8f50da3f7255ab8bdb26ad",
] as Sha256Hex[]);

export function liveToken(value: unknown): boolean {
  return typeof value === "string" && value.length > 0 && !PUBLISHED_TOKENS.has(sha256(value));
}
