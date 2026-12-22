// What an address on Google Drive's hosts is, read from the link alone, and the address its document is fetched at.
import type { DriveAddress, PublicAddress } from "../contract.ts";
import { hostOf } from "./address.ts";
import { parseAddress } from "./platform.ts";

const HOSTS: readonly string[] = ["docs.google.com", "drive.google.com", "sheets.google.com", "slides.google.com"];

/** Where Drive hands a file over from, and where it asks for a sign-in in its place. */
const SERVING = /^(?:drive\.usercontent\.google\.com|accounts\.google\.com|(?:.+\.)?googleusercontent\.com)$/;

/** Whether an address is one of Drive's own, of which the act that directs a fetch is not asked. */
// canon:dmsfv8 — A request's addresses and a sweep's source constraints are explicit allowlists of origins
export function servesDrive(address: PublicAddress): boolean {
  const host = hostOf(address);
  return HOSTS.includes(host) || SERVING.test(host);
}

// canon:s8x8sk — A Google Drive link keeps the link as the address, and the capture is the OpenDocument export with its hop recorded
const KINDS = {
  document: { shape: "document", format: "odt" },
  spreadsheets: { shape: "spreadsheet", format: "ods" },
  presentation: { shape: "presentation", format: "odp" },
} as const;

const FILE_ID = /^[A-Za-z0-9_-]{10,200}$/;
const RESOURCE_KEY = /^[A-Za-z0-9_-]{1,100}$/;

// The parts of the path, without the account a link was copied under (`u/0`) or its domain (`a/example.gov`).
function segments(pathname: string): readonly string[] {
  const raw = pathname.split("/").filter((part) => part !== "");
  const kept: string[] = [];
  for (let at = 0; at < raw.length; at++) {
    const next = raw[at + 1] ?? "";
    if ((raw[at] === "u" && /^\d+$/.test(next)) || (raw[at] === "a" && next.includes("."))) at++;
    else kept.push(String(raw[at]));
  }
  return kept;
}

const query = (search: string, name: string): string | null =>
  new RegExp(`[?&]${name}=([^&#]*)`).exec(search)?.[1] ?? null;

// canon:s8x8sk — A Google Drive link keeps the link as the address, and the capture is the OpenDocument export with its hop recorded
export function readDriveAddress(address: PublicAddress): DriveAddress | null {
  if (!HOSTS.includes(hostOf(address).replace(/^www\./, ""))) return null;
  const url = parseAddress(address);
  if (url === null) return null;
  const [first = "", second = "", third = ""] = segments(url.pathname);
  if (first === "folderview" || (first === "drive" && ["folders", "my-drive", "shared-with-me"].includes(second)))
    return { shape: "folder" };
  // Some older files are opened only with the key their link carries.
  const given = query(url.search, "resourcekey");
  const key = given !== null && RESOURCE_KEY.test(given) ? `&resourcekey=${given}` : "";
  const kind = Object.hasOwn(KINDS, first) ? KINDS[first as keyof typeof KINDS] : null;
  if (kind !== null && second === "d" && third === "e") return { shape: "published" };
  if (kind !== null && second === "d" && FILE_ID.test(third))
    return {
      ...kind,
      export: `https://docs.google.com/${first}/d/${third}/export?format=${kind.format}${key}` as PublicAddress,
    };
  const named = query(url.search, "id");
  const file = first === "file" && second === "d" ? third : named;
  if (file !== null && FILE_ID.test(file))
    return {
      shape: "file",
      download: `https://drive.google.com/uc?export=download&id=${file}${key}` as PublicAddress,
    };
  return { shape: "unknown" };
}
