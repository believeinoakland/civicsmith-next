// How the client and the Worker speak, which are two builds: JSON both ways, except a file, whose bytes are the
// answer's body and whose particulars are one header.

export const PATHS = {
  version: "/version",
  tools: "/tools",
  scan: "/scan",
  mirror: "/mirror",
  safeView: "/safe-view",
  toolScan: "/tool/scan",
  sandbox: "/tool/sandbox",
  sandboxResult: "/tool/sandbox/result",
  rebuild: "/tool/rebuild",
  address: "/tool/address",
  list: "/tool/list",
  counts: "/tool/counts",
  test: "/tool/test",
} as const;

export type Path = (typeof PATHS)[keyof typeof PATHS];

/** The header holding a file's particulars, as percent-encoded JSON, since a header carries no text beyond Latin-1. */
export const PARTICULARS = "x-file-scanner-answer";

export const encodeParticulars = (value: object): string => encodeURIComponent(JSON.stringify(value));

/** The particulars, or null when the header is absent or unreadable. */
export function decodeParticulars(header: string | null): unknown {
  if (header === null) return null;
  try {
    return JSON.parse(decodeURIComponent(header));
  } catch {
    return null;
  }
}

/** Whether a value read from outside is an object whose fields may be looked at. */
export const isFields = (v: unknown): v is Readonly<Record<string, unknown>> =>
  typeof v === "object" && v !== null && !Array.isArray(v);

export const isTexts = (v: unknown): v is readonly string[] =>
  Array.isArray(v) && v.every((x) => typeof x === "string");
