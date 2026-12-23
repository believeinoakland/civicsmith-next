// What each browser is asked for.
import type { JsonValue } from "@civicsmith/kernel-grammar";
import type { ManifestWordKey, ToolBrowser, ToolVersion } from "../contract.ts";

// canon:r3y9ev — The browser tool reads one page at a press, asks for no site, holds no credential, and leaves out hidden text and what stands in fields
export const TOOL_PERMISSIONS = Object.freeze(["activeTab", "scripting", "storage"] as const);
export const PRESSED_FILE = "pressed.js";

const word = (key: ManifestWordKey): string => `__MSG_${key}__`;

/** What only one maker's browsers read. Firefox runs no service worker, warns of a key it doesn't know, and shows what
 *  leaves the browser from the versions named; Safari can't be told of private windows, and reads sites alone of what
 *  may send a tool messages. */
const ONLY_FOR: Readonly<Record<ToolBrowser, { readonly [key: string]: JsonValue }>> = {
  chrome: { incognito: "not_allowed", externally_connectable: { ids: [] } },
  edge: { incognito: "not_allowed", externally_connectable: { ids: [] } },
  firefox: {
    incognito: "not_allowed",
    browser_specific_settings: {
      gecko: {
        strict_min_version: "140.0",
        data_collection_permissions: { required: ["websiteContent", "browsingActivity"] },
      },
      gecko_android: { strict_min_version: "142.0" },
    },
  },
  safari: { externally_connectable: { matches: [] } },
};

// canon:r3y9ev — The browser tool reads one page at a press, asks for no site, holds no credential, and leaves out hidden text and what stands in fields
export const toolManifest = (browser: ToolBrowser, version: ToolVersion): { readonly [key: string]: JsonValue } => ({
  manifest_version: 3,
  name: word("tool_name"),
  description: word("tool_description"),
  default_locale: "en",
  version,
  permissions: [...TOOL_PERMISSIONS],
  action: { default_title: word("tool_name") },
  background: browser === "firefox" ? { scripts: [PRESSED_FILE] } : { service_worker: PRESSED_FILE },
  content_security_policy: {
    extension_pages:
      "default-src 'none'; script-src 'self'; style-src 'self'; img-src 'self'; connect-src 'none'; object-src 'none'; frame-ancestors 'none'; base-uri 'none'; form-action 'none'",
  },
  ...ONLY_FOR[browser],
});
