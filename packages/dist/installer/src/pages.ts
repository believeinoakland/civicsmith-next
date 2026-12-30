// Serving the installer's page and its files, as whoever builds the installer gives them.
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

export type PageFile = { readonly type: string; readonly body: string | Uint8Array<ArrayBuffer> };
/** The page as it is written (`pageHtml` of `ui/shell`), and each file it asks for, by its address. */
export type PageFiles = { readonly page: string; readonly files: ReadonlyMap<string, PageFile> };

/** The addresses that the page draws. */
const DRAWN: readonly string[] = [INSTALLER_PATHS.install, INSTALLER_PATHS.update];

export function pagesOf({ page, files }: PageFiles): (request: Request) => Promise<Response | null> {
  return async (request) => {
    const { pathname: path } = new URL(request.url);
    const file = DRAWN.includes(path) ? { type: "text/html; charset=utf-8", body: page } : files.get(path);
    if (file === undefined) return null;
    const headers = { ...GUARDS, "content-type": file.type, "cache-control": "no-cache" };
    return new Response(request.method === "HEAD" ? null : file.body, { headers });
  };
}
