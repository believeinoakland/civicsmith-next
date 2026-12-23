// The words of `fleet/file-scanner`'s codes.

import type * as FileScanner from "@civicsmith/fleet-file-scanner";
import { type At, type Codes, type UnmetWhy, type Unworded, vocabulary } from "../../bind.ts";

/** The codes a person meets in this package's answers, and may choose among in what they ask. */
type Met = Codes<
  | FileScanner.VerdictTool
  | FileScanner.OfferedToolId
  | FileScanner.CallCode
  | FileScanner.AddressCode
  | FileScanner.StoreCode
  | At<FileScanner.Handling, "subProcessors">
  | FileScanner.Sent
  | FileScanner.NeverSent
  | FileScanner.RecipientCode
  | FileScanner.StatementCode
  | At<FileScanner.SharingStatement, "value">
  | FileScanner.StatedSharing
  | FileScanner.RenderFailedCause
  | At<FileScanner.SafeViewRefused, "code">
  | At<FileScanner.Unanswered, "code">
  | At<FileScanner.RouteUnknown, "code">
  | FileScanner.RouteCode
  | FileScanner.NotRenderableCause
  | FileScanner.ToolKind
  | At<FileScanner.Setting, "shape">
  | FileScanner.LicenseCode
  | FileScanner.RefusedToolId
  | FileScanner.RefusedToolReason
  | FileScanner.HeldToolId
  | FileScanner.TestPassed
  | FileScanner.TestFailed
  | FileScanner.ListErrorCode
  | FileScanner.RebuildCode
  | FileScanner.MirrorErrorCode
  | FileScanner.MirrorStage
>;

/** What nobody meets, each with why (`UnmetWhy`). */
const UNMET = {
  "bad-target": "between_programs",
  "bad-route": "between_programs",
  "route-unknown": "between_programs",
  text: "shape",
  list: "shape",
  handling: "shape",
} as const satisfies Unworded<Met>;

export const fileScanner = vocabulary<Met, typeof UNMET>()({
  clamav: "ClamAV",
  scanii: "Scanii",
  "metadefender-cloud": "MetaDefender Cloud",
  "metadefender-core": "MetaDefender Core",
  icap: "A scanner reached by ICAP",
  "defender-storage": "Microsoft Defender for Storage",
  "sophos-intelix": "Sophos Intelix",
  "opswat-deep-cdr": "OPSWAT Deep CDR",
  "glasswall-halo": "Glasswall Halo",
  "joe-sandbox": "Joe Sandbox",
  vmray: "VMRay",
  "falcon-sandbox": "Falcon Sandbox",
  wildfire: "WildFire",
  "cloudflare-intel": "Cloudflare Intel",
  "google-web-risk": "Google Web Risk",
  "splunk-hec": "Splunk",
  sentinel: "Microsoft Sentinel",
  "google-secops": "Google SecOps",
  elastic: "Elastic",
  "syslog-tls": "A log server reached by syslog",
  "https-webhook": "A log server reached over the web",
  "service-refused": "The tool refused the request.",
  "service-unreachable": "The tool could not be reached.",
  "time-limit": "The tool took too long.",
  "host-not-allowed": "The tool's address is not one Civicsmith may call.",
  "private-mode-unconfirmed": "The tool did not confirm that it keeps the file private.",
  "private-mode-not-honored": "The tool did not keep the file private.",
  "bad-address": "That is not a web address.",
  "list-absent": "The list of dangerous addresses has not come yet.",
  "list-stale": "The list of dangerous addresses is out of date.",
  "store-not-bound": "The place where files are kept has not been joined to the scanner.",
  "store-unavailable": "The place where files are kept did not answer.",
  "renderer-unavailable": "The program that draws safe views is not working.",
  "first-page-over-limit": "The first page is too large to draw.",
  "view-over-limit": "The safe view would be too large.",
  "drawing-failed": "The document could not be drawn.",
  encrypted: "It is locked with a password.",
  "not-renderable": "Files of this kind can't be drawn.",
  "render-failed": "The safe view could not be made.",
  "scanner-absent": "Your team has no file scanner.",
  "worker-unreachable": "The file scanner did not answer.",
  "answer-unreadable": "The file scanner's answer could not be read.",
  "file-not-found": "The file is not where it should be.",
  "file-unreadable": "The file could not be read.",
  "digest-mismatch": "The file does not match its fingerprint.",
  "too-large": "The file is too large.",
  "not-a-pdf": "It is not a PDF.",
  "not-an-office-document": "It is not an office document.",
  "directory-over-limit": "It has too many parts.",
  "conversion-failed": "It could not be converted.",
  "no-pages": "It has no pages.",
  scan: "Looks for known threats",
  rebuild: "Rebuilds a file without its active parts",
  sandbox: "Opens a file in a closed room and watches what it does",
  "web-reputation": "Checks web addresses against lists of dangerous ones",
  log: "Receives your team's security log",
  "own-license": "Your team needs its own license.",
  "own-deployment": "Your team runs it on servers of its own.",
  "own-subscription": "Your team needs its own subscription.",
  "scanii-key": "Your team needs a Scanii key.",
  "metadefender-paid": "Your team needs a paid MetaDefender plan.",
  "azure-by-volume": "Azure bills your team by how much is checked.",
  "intelix-account": "Your team needs a Sophos Intelix account.",
  "halo-entitlement": "Your team needs the right to use Glasswall Halo.",
  "joe-subscription": "Your team needs a Joe Sandbox subscription.",
  "wildfire-subscription": "Your team needs a WildFire subscription.",
  "cloudflare-token": "Your team needs a Cloudflare key.",
  "google-project": "Your team needs a Google Cloud project.",
  "virustotal-upload": "VirusTotal (files)",
  jotti: "Jotti",
  "hybrid-analysis": "Hybrid Analysis",
  "joe-sandbox-basic": "Joe Sandbox Cloud Basic",
  "urlscan-io": "urlscan.io",
  "any-run": "ANY.RUN",
  "virustotal-url-submit": "VirusTotal (addresses)",
  "google-web-risk-lookup": "Google Web Risk (lookup)",
  "sophos-intelix-url": "Sophos Intelix (addresses)",
  "metadefender-url": "MetaDefender (addresses)",
  "cloudflare-url-scanner": "Cloudflare URL Scanner",
  "cloudflare-logpush": "Cloudflare Logpush",
  "shares-samples": "It shares the files it is sent with others.",
  "not-confidential": "What it is sent is not kept confidential.",
  "address-would-leave": "The address looked up would leave your team's Civicsmith.",
  "visits-the-address": "It visits the address, which its owner could see.",
  "names-requests": "It would tell others what your team looks up.",
  "trend-vision-one": "Trend Vision One",
  votiro: "Votiro",
  "checkpoint-threat-extraction": "Check Point Threat Extraction",
  "test-file-found": "It found the harmless test file.",
  "macro-removed": "It removed the macro from the test file.",
  "test-address-listed": "It knew the test address.",
  "counts-accepted": "It accepted a test message.",
  "test-file-missed": "It missed the harmless test file.",
  "sandbox-still-running": "It did not finish the test in time.",
  "nothing-removed": "It left the macro in the test file.",
  "no-file-returned": "It gave no file back.",
  "copy-not-deleted": "It did not delete the test file.",
  "test-address-missed": "It did not list the test address.",
  "list-unreadable": "The new list of dangerous addresses could not be read. The last good one is still used.",
  "list-checksum-mismatch": "The new list of dangerous addresses arrived damaged. The last good one is still used.",
  "rebuild-unsupported": "The tool does not take files of this kind.",
  "file-bytes": "The file itself",
  address: "A web address",
  "hash-prefix": "The beginning of an address's fingerprint",
  counts: "Numbers only",
  "file-name": "The file's name",
  "member-identity": "Who the member is",
  "ip-address": "The member's internet address",
  company: "The company named",
  "company-own-account": "The company named, in your team's own account",
  "own-server": "Your team's own server",
  "company-or-own-server": "The company named, or your team's own server",
  "not-stated": "Its maker does not say.",
  "own-configuration": "As your team sets on its own server",
  "own-servers": "On your team's own servers",
  "where-it-runs": "Where your team runs it",
  "no-file-sent": "No file is sent.",
  "own-log-retention": "As long as your team keeps its own logs",
  "scanii-region": "In the region your team chooses, and nowhere else",
  "scanii-files": "Deleted when the check is finished",
  "scanii-results": "Up to 400 days, in the region chosen",
  "metadefender-files": "In private mode, not kept and not shared",
  "metadefender-results": "Kept by its maker, for your team alone",
  "defender-region": "In the region of your team's storage account",
  "defender-files": "Not kept. The copy made for the check is deleted, and you are told if one could not be.",
  "defender-results": "With the copy, and in alerts as your team keeps them",
  "intelix-region":
    "In the region chosen, though some files may go elsewhere, and dangerous ones to its maker's laboratory in the United Kingdom",
  "intelix-files":
    "Harmless files up to 30 days; dangerous files for good, in its maker's laboratory in the United Kingdom",
  "intelix-results": "Up to 6 months, for research",
  "deep-cdr-region": "Its maker does not say for its own service; otherwise on your team's own servers",
  "deep-cdr-files": "In private mode, not kept; the rebuilt copy is deleted after 24 hours",
  "deep-cdr-results": "Kept by its maker, for your team alone",
  "halo-files": "As long as your team sets",
  "halo-results": "As long as your team sets",
  "joe-region": "In its maker's data centers in Europe",
  "joe-files": "1 to 30 days, as your team sets, or less if you ask",
  "joe-results": "1 to 30 days, as your team sets, or until you delete them",
  "vmray-region": "In the United States or Germany, by your account",
  "vmray-files": "As your team sets",
  "vmray-results": "Kept in your team's account",
  "falcon-region": "In the region your team chooses",
  "falcon-files": "Kept by its maker, who does not say how long",
  "falcon-results": "Kept by its maker",
  "wildfire-region": "In the region chosen; some details about files are shared with other regions",
  "wildfire-files": "Harmless files 14 days; dangerous files 10 years",
  "wildfire-results": "Kept for good",
  "cloudflare-region": "On Cloudflare's servers",
  "web-risk-files":
    "No file is sent. Its maker sees the beginning of an address's fingerprint, and only when it matches a list.",
  "own-workspace-region": "In the region of your team's own account there",
  "no-sample-sent": "It is sent no file it could share.",
  none: "With nobody",
  "maker-research": "Its maker keeps dangerous files for its own research.",
  "third-parties": "With other companies",
  public: "With everybody",
  "updater-unavailable": "The program that fetches new signatures could not be reached.",
  "mirror-refused": "The new signatures could not be fetched.",
  "verifier-unavailable": "The program that checks new signatures could not be reached.",
  "signature-invalid": "A file of new signatures is not genuine.",
  "build-time-missing": "The new signatures do not say how old they are.",
  "run-failed": "Fetching new signatures failed.",
  seed: "Beginning",
  download: "Fetching",
  store: "Keeping",
  verify: "Checking",
});

export const fileScannerTargetCode = vocabulary<
  Exclude<Codes<FileScanner.TargetCode>, "bad-target">,
  Record<never, never>,
  { "file-scanner": readonly ["file-not-found", "file-unreadable", "digest-mismatch"] }
>()(
  {
    "too-large": "The file is too large.",
  },
  { "file-scanner": ["file-not-found", "file-unreadable", "digest-mismatch"] },
);

export const fileScannerUnmet: Readonly<Record<string, UnmetWhy>> = UNMET;
