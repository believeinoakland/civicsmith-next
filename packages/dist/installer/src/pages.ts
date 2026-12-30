// Serving the installer's page and its files, as its build carries them (`InstallerBuild.page`).
import type { ReadFile } from "@civicsmith/dist-bundler";
import { kindOf } from "./kinds.ts";
import { INSTALLER_PATHS } from "./paths.ts";

/** What every one of them carries: the page runs and is styled by this address's own files alone, stands in no other
 *  site's page, speaks to nobody but the installer, and sends no form anywhere. */
// canon:0c8e49 — Everything the interface needs ships inside the team's own installation: no outside fonts, analytics or trackers
// canon:r39y0h — The final panel shows the address, the one-time password and the probe credential, once, and no credential appears anywhere else
const GUARDS = {
  "content-security-policy": [
    "default-src 'none'",
    "script-src 'self'",
    "style-src 'self'",
    "font-src 'self'",
    "img-src 'self'",
    "connect-src 'self'",
    "base-uri 'none'",
    "form-action 'none'",
    "frame-ancestors 'none'",
  ].join("; "),
  "x-frame-options": "DENY",
  "strict-transport-security": "max-age=31536000",
  "x-content-type-options": "nosniff",
  "referrer-policy": "no-referrer",
  "cross-origin-opener-policy": "same-origin",
} as const;

/** The addresses that the page draws, and its place among the files. */
const DRAWN: readonly string[] = [INSTALLER_PATHS.install, INSTALLER_PATHS.update];
export const PAGE = "index.html";

/** Takes how the page's files are read, and answers a request for one, or `null` where there is none at its address. */
export function pagesOf(read: ReadFile): (request: Request) => Promise<Response | null> {
  return async (request) => {
    const { pathname } = new URL(request.url);
    const place = DRAWN.includes(pathname) ? PAGE : pathname.slice(1);
    // The page stands at its two addresses alone.
    const body = place === PAGE && !DRAWN.includes(pathname) ? null : await read(place);
    if (body === null) return null;
    const kind = kindOf(place);
    const type = kind.startsWith("text/") ? `${kind}; charset=utf-8` : kind;
    const headers = { ...GUARDS, "content-type": type, "cache-control": "no-cache" };
    return new Response(request.method === "HEAD" ? null : (body as Uint8Array<ArrayBuffer>), { headers });
  };
}
