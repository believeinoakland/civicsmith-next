// Which hosts serve a document that is on Google Drive.
import { readDriveAddress } from "@civicsmith/intake-addresses";
import type { PublicAddress } from "../contract.ts";
import { hostOf } from "./address.ts";

/** Where Drive hands a file over from, and where it asks for a sign-in in its place. */
const SERVING = /^(?:drive\.usercontent\.google\.com|accounts\.google\.com|(?:.+\.)?googleusercontent\.com)$/;

/** Whether an address is one of Drive's own, of which the act that directs a fetch is not asked. */
// canon:dmsfv8 — A request's addresses and a sweep's source constraints are explicit allowlists of origins
export function servesDrive(address: PublicAddress): boolean {
  const host = hostOf(address);
  // `readDriveAddress` also takes one of Drive's hosts written with `www.` before it, of which the act is still asked.
  return SERVING.test(host) || (!host.startsWith("www.") && readDriveAddress(address) !== null);
}
