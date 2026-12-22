// The bounds a page is read within and the most a capture spends.

import { readBounds } from "@civicsmith/found-runtime-limits";
import type { CaptureLimits, PageBounds } from "../contract.ts";

// canon:63h1kb — Before a file is added, each kind's largest file read whole is stated, and a file over it is refused, never half-read
// The markup bound is the one every HTML scan reads within; a page names its parts as a container names its members,
// so the members' count bounds both its references and its links.
export const pageBounds: PageBounds = Object.freeze({
  bytes: Object.freeze({ bound: readBounds.scan.html_normalize.standard, key: readBounds.scan.html_normalize.key }),
  references: Object.freeze({ bound: readBounds.archive.members.standard, key: readBounds.archive.members.key }),
  links: Object.freeze({ bound: readBounds.archive.members.standard, key: readBounds.archive.members.key }),
  sitemapEntries: Object.freeze({
    bound: readBounds.following.sitemap_entries.standard,
    key: readBounds.following.sitemap_entries.key,
  }),
});

// The fetch count and the byte budget are appetite, chosen so an adversary's page naming thousands of addresses cannot
// make an instance fetch them all; they are never the platform's own limit, which is observed (`platformCeiling`). One
// part is read inline like any fetch, so its bound is the inline fetch's.
export const captureLimits: CaptureLimits = Object.freeze({
  count: readBounds.capture.part_count.standard,
  partBytes: readBounds.acquisition.large_fetch_bytes.standard,
  budgetBytes: readBounds.capture.part_budget_bytes.standard,
  cssDepth: readBounds.capture.stylesheet_depth.standard,
});
