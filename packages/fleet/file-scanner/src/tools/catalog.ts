// The catalog of outside tools, each entry as its maker's own pages stated it on the day given. A tool's adapter is in
// this folder under the same name; an entry says only what the adapter then does.

import type {
  Handling,
  OfferedToolId,
  PrivateMode,
  RecipientCode,
  RefusedToolId,
  RefusedToolReason,
  Sent,
  Setting,
  SettingName,
  SharingStatement,
  StatementCode,
  ToolCatalog,
  ToolEntry,
} from "../../contract.ts";

const READ_ON = "2026-10-07";

const setting = (name: SettingName, more: Partial<Setting> = {}): Setting => ({
  name,
  required: true,
  shape: "text",
  ...more,
});
const optional = (name: SettingName, fallback?: string): Setting =>
  setting(name, { required: false, ...(fallback === undefined ? {} : { fallback }) });
const REGION = setting("region");
const HOST = setting("host");

const own = (company: string | null, code: RecipientCode = "company"): Handling["recipient"] => ({ code, company });

/**
 * No statement of the maker's own is recorded, so the tool is held back. To offer it, read the maker's current page and
 * put its value here with the page, the day and the page's own words: never a summary, a search result or an inference.
 */
const NOT_STATED: SharingStatement = { value: "not-stated" };
/** For a tool that is sent counts alone: silence on samples holds nothing back, since it never gets one. */
const NO_SAMPLE: SharingStatement = { value: "no-sample-sent" };

// Each maker's own page, read on 22 December 2026 and quoted as it stood.

const INTELIX_PAGE = "https://www.sophos.com/en-us/legal/product-privacy-information/sophoslabs-intelix";
const INTELIX_SHARING: SharingStatement = {
  value: "maker-research",
  said: {
    page: INTELIX_PAGE,
    readOn: "2026-12-22",
    words:
      "Files which have been processed and subsequently categorized as malicious by SophosLabs Intelix are automatically routed to the SophosLabs Hub for further Threat Research analysis.",
  },
};

const HALO_PAGE = "https://docs.glasswall.com/halo/glasswall-halo-faqs";
const HALO_SHARING: SharingStatement = {
  value: "none",
  said: {
    page: HALO_PAGE,
    readOn: "2026-12-22",
    words:
      "Glasswall Halo is designed to run in a secure environment — no data is sent back to Glasswall. Glasswall may request summary logs to verify license conformance, but no customer data ever leaves the environment without explicit administrator action.",
  },
};

// It excepts the free Cloud Basic, which the private mode refuses on every call.
const JOE_PAGE = "https://joesecurity.org/security";
const JOE_SHARING: SharingStatement = {
  value: "none",
  said: {
    page: JOE_PAGE,
    readOn: "2026-12-22",
    words:
      "Apart from Cloud Basic, our community service, Joe Security does not share or use any of your data. […] No sharing of samples, IOCs or other artifacts with third parties",
  },
};

const VMRAY_PAGE = "https://www.vmray.com/privacy-first-malware-sandbox/";
const VMRAY_SHARING: SharingStatement = {
  value: "none",
  said: {
    page: VMRAY_PAGE,
    readOn: "2026-12-22",
    words:
      "Submitted files, emails and URLs, and the analysis reports VMRay produces from them, are not shared with third parties or other customers.",
  },
};

/** A statement of a tool that is sent files. */
const files = (
  recipient: Handling["recipient"],
  region: StatementCode,
  fileRetention: StatementCode,
  resultRetention: StatementCode,
  sharing: SharingStatement,
  more: { ownServers?: boolean; subProcessors?: Handling["subProcessors"] } = {},
): Handling => ({
  ownServers: false,
  sends: ["file-bytes"],
  // canon:tn6g84 — Only the bytes leave the team for an outside tool, and only to a tool the team enabled
  neverSends: ["file-name", "member-identity", "ip-address"],
  recipient,
  subProcessors: "not-stated",
  region,
  fileRetention,
  resultRetention,
  sharing,
  ...more,
});

/** A statement of a tool that is sent something other than a file. */
const noFiles = (
  sends: Exclude<Sent, "file-bytes">,
  recipient: Handling["recipient"],
  region: StatementCode,
  resultRetention: StatementCode,
  sharing: SharingStatement,
  ownServers: boolean,
  fileRetention: StatementCode = "no-file-sent",
): Handling => ({
  ...files(recipient, region, fileRetention, resultRetention, sharing, { ownServers }),
  sends: [sends],
});

type Common = "generic" | "transport" | "reach" | "hosts" | "regions" | "maxBytes" | "engines" | "credentials";
type Given = Omit<ToolEntry, Common | "settings" | "privateMode"> &
  Partial<Pick<ToolEntry, Common | "settings" | "privateMode">>;

const entry = (given: Given): ToolEntry => ({
  generic: false,
  transport: "https",
  reach: "public",
  hosts: [],
  regions: null,
  maxBytes: null,
  engines: [],
  credentials: [],
  settings: [],
  privateMode: null,
  ...given,
});

const MIB = 1_048_576;
const GIB = 1024 * MIB;

/** The engines OPSWAT names across its tiers, wider than any one of them. An engine it reports that is not here is
 *  stated as `metadefender-unlisted`, so it can never pass for a different engine twice over. */
const METADEFENDER_ENGINES = [
  "ahnlab",
  "antiy",
  "avira",
  "bitdefender",
  "bkav",
  "clamav",
  "comodo",
  "crowdstrike",
  "cyren",
  "emsisoft",
  "eset",
  "filseclab",
  "fortinet",
  "huorong",
  "ikarus",
  "jiangmin",
  "k7",
  "mcafee",
  "microsoft",
  "nanoav",
  "quickheal",
  "sophos",
  "tachyon",
  "trendmicro",
  "varist",
  "vir.it",
  "xvirus",
  "zillya",
  "metadefender-unlisted",
];

const OPSWAT = "OPSWAT, Inc.";
const MICROSOFT = "Microsoft Corporation";
const AZURE_LOGIN = "login.microsoftonline.com";
const GOOGLE_LOGIN = "oauth2.googleapis.com";

/** What a generic tool's administrator is asked, beside the tool's own settings. */
const STATED = [HOST, setting("handling", { shape: "handling" })];

const ENTRIES: Readonly<Record<OfferedToolId, Omit<Given, "tool">>> = {
  scanii: {
    company: "Uva Software, LLC",
    product: "Scanii",
    kinds: ["scan"],
    maxBytes: 2 * GIB,
    regions: {
      us1: ["api-us1.scanii.com"],
      eu1: ["api-eu1.scanii.com"],
      eu2: ["api-eu2.scanii.com"],
      ap1: ["api-ap1.scanii.com"],
      ap2: ["api-ap2.scanii.com"],
      ca1: ["api-ca1.scanii.com"],
    },
    // Its second engine is Sophos's, so it is one family with SophosLabs Intelix.
    engines: ["scanii", "sophos"],
    credentials: ["api_key", "api_secret"],
    settings: [REGION],
    test: "eicar",
    handling: files(own("Uva Software, LLC"), "scanii-region", "scanii-files", "scanii-results", NOT_STATED, {
      subProcessors: ["Amazon Web Services"],
    }),
    license: "scanii-key",
    sources: [
      "https://docs.scanii.com/article/142-privacy-policy",
      "https://docs.scanii.com/article/143-terms-of-service",
      "https://docs.scanii.com/article/144-version-2-0-resources",
    ],
  },
  "metadefender-cloud": {
    company: OPSWAT,
    product: "MetaDefender Cloud",
    kinds: ["scan"],
    maxBytes: 140 * MIB,
    hosts: ["api.metadefender.com"],
    engines: METADEFENDER_ENGINES,
    credentials: ["api_key"],
    test: "eicar",
    handling: files(own(OPSWAT), "not-stated", "metadefender-files", "metadefender-results", NOT_STATED),
    privateMode: "metadefender-private",
    license: "metadefender-paid",
    sources: [
      "https://www.opswat.com/docs/mdcloud/operation/private-scanning-with-metadefender-cloud-apis",
      "https://www.opswat.com/docs/mdcloud/metadefender-cloud-api-v4",
      "https://www.opswat.com/legal/terms-of-service",
    ],
  },
  "metadefender-core": {
    company: OPSWAT,
    product: "MetaDefender Core",
    kinds: ["scan"],
    reach: "tunnel",
    engines: METADEFENDER_ENGINES,
    credentials: ["api_key"],
    settings: [HOST],
    test: "eicar",
    handling: files(own(null, "own-server"), "own-servers", "own-configuration", "own-configuration", NOT_STATED, {
      ownServers: true,
    }),
    license: "own-license",
    sources: ["https://www.opswat.com/docs/mdcore/metadefender-core"],
  },
  icap: {
    company: null,
    product: null,
    generic: true,
    kinds: ["scan"],
    transport: "icap",
    settings: [...STATED, setting("engines", { shape: "list" }), optional("service", "avscan"), optional("tls", "no")],
    test: "eicar",
    handling: files(own(null, "own-server"), "not-stated", "not-stated", "not-stated", NOT_STATED),
    license: "own-deployment",
    sources: [],
  },
  "defender-storage": {
    company: MICROSOFT,
    product: "Microsoft Defender for Storage",
    kinds: ["scan"],
    transport: "azure-blob",
    maxBytes: 2 * GIB,
    hosts: ["*.blob.core.windows.net", AZURE_LOGIN],
    engines: ["microsoft-defender", "microsoft"],
    credentials: ["client_id", "client_secret"],
    settings: [setting("tenant_id"), setting("storage_account"), setting("container")],
    test: "eicar",
    handling: files(
      own(MICROSOFT, "company-own-account"),
      "defender-region",
      "defender-files",
      "defender-results",
      NOT_STATED,
      {
        ownServers: true,
      },
    ),
    license: "azure-by-volume",
    sources: ["https://learn.microsoft.com/en-us/azure/defender-for-cloud/on-upload-malware-scanning"],
  },
  "sophos-intelix": {
    company: "Sophos Ltd",
    product: "SophosLabs Intelix",
    kinds: ["scan", "sandbox"],
    maxBytes: 32 * MIB,
    hosts: ["api.labs.sophos.com"],
    regions: {
      us: ["us.api.labs.sophos.com"],
      de: ["de.api.labs.sophos.com"],
      au: ["au.api.labs.sophos.com"],
    },
    engines: ["sophos"],
    credentials: ["client_id", "client_secret"],
    settings: [REGION],
    test: "eicar",
    handling: files(own("Sophos Ltd"), "intelix-region", "intelix-files", "intelix-results", INTELIX_SHARING),
    license: "intelix-account",
    sources: [INTELIX_PAGE],
  },
  "opswat-deep-cdr": {
    company: OPSWAT,
    product: "Deep CDR",
    kinds: ["rebuild"],
    maxBytes: 140 * MIB,
    regions: { cloud: ["api.metadefender.com"], core: [] },
    credentials: ["api_key"],
    settings: [REGION, setting("host", { onlyInRegion: "core" })],
    test: "macro-document",
    handling: files(
      own(OPSWAT, "company-or-own-server"),
      "deep-cdr-region",
      "deep-cdr-files",
      "deep-cdr-results",
      NOT_STATED,
    ),
    privateMode: "metadefender-private",
    license: "own-license",
    sources: [
      "https://www.opswat.com/docs/mdcloud/operation/data-sanitization-on-metadefender-cloud",
      "https://www.opswat.com/docs/mdcore/metadefender-core",
    ],
  },
  "glasswall-halo": {
    company: "Glasswall Solutions Ltd",
    product: "Glasswall Halo",
    kinds: ["rebuild"],
    maxBytes: GIB,
    credentials: ["api_token"],
    settings: [HOST],
    test: "macro-document",
    handling: files(own(null, "own-deployment"), "where-it-runs", "halo-files", "halo-results", HALO_SHARING),
    license: "halo-entitlement",
    sources: ["https://docs.glasswall.com/rest-api/about-glasswall-apis", HALO_PAGE],
  },
  "joe-sandbox": {
    company: "Joe Security LLC",
    product: "Joe Sandbox Cloud",
    kinds: ["sandbox"],
    maxBytes: 100 * MIB,
    hosts: ["jbxcloud.joesecurity.org"],
    engines: ["joe-sandbox"],
    credentials: ["api_key"],
    test: "eicar",
    handling: files(own("Joe Security LLC"), "joe-region", "joe-files", "joe-results", JOE_SHARING),
    privateMode: "joe-paid-edition",
    license: "joe-subscription",
    sources: [JOE_PAGE, "https://joesecurity.org/joe-sandbox-cloud", "https://www.joesandbox.com/pdpp"],
  },
  vmray: {
    company: "VMRay GmbH",
    product: "VMRay Analyzer",
    kinds: ["sandbox"],
    maxBytes: 100 * MIB,
    regions: { us: ["cloud.vmray.com"], de: ["eu.cloud.vmray.com"] },
    engines: ["vmray"],
    credentials: ["api_key"],
    settings: [REGION],
    test: "eicar",
    handling: files(own("VMRay GmbH"), "vmray-region", "vmray-files", "vmray-results", VMRAY_SHARING),
    license: "own-subscription",
    sources: [VMRAY_PAGE, "https://www.vmray.com/?p=3550"],
  },
  "falcon-sandbox": {
    company: "CrowdStrike, Inc.",
    product: "Falcon Sandbox",
    kinds: ["sandbox"],
    maxBytes: 100 * MIB,
    regions: {
      "us-1": ["api.crowdstrike.com"],
      "us-2": ["api.us-2.crowdstrike.com"],
      "eu-1": ["api.eu-1.crowdstrike.com"],
    },
    engines: ["crowdstrike"],
    credentials: ["client_id", "client_secret"],
    // Windows 10, 64-bit.
    settings: [REGION, optional("environment_id", "160")],
    test: "eicar",
    handling: files(own("CrowdStrike, Inc."), "falcon-region", "falcon-files", "falcon-results", NOT_STATED),
    privateMode: "falcon-community-off",
    license: "own-subscription",
    sources: ["https://developer.crowdstrike.com/api-reference/collections/falconx-sandbox/"],
  },
  wildfire: {
    company: "Palo Alto Networks, Inc.",
    product: "WildFire",
    kinds: ["sandbox"],
    maxBytes: 100 * MIB,
    regions: {
      global: ["wildfire.paloaltonetworks.com"],
      eu: ["eu.wildfire.paloaltonetworks.com"],
      jp: ["jp.wildfire.paloaltonetworks.com"],
      sg: ["sg.wildfire.paloaltonetworks.com"],
      uk: ["uk.wildfire.paloaltonetworks.com"],
      ca: ["ca.wildfire.paloaltonetworks.com"],
      au: ["au.wildfire.paloaltonetworks.com"],
    },
    engines: ["wildfire"],
    credentials: ["api_key"],
    settings: [REGION],
    test: "eicar",
    handling: files(
      own("Palo Alto Networks, Inc."),
      "wildfire-region",
      "wildfire-files",
      "wildfire-results",
      NOT_STATED,
    ),
    // Its maker keeps malicious files for 10 years, but no page of its own read says whether it shares them, or why it keeps them.
    license: "wildfire-subscription",
    sources: [
      "https://docs.paloaltonetworks.com/wildfire/u-v/wildfire-whats-new/latest-wildfire-cloud-features/standalone-wildfire-api-subscription",
      "https://docs.paloaltonetworks.com/wildfire/u-v/wildfire-whats-new/latest-wildfire-cloud-features/updated-wildfire-retention-period",
      "https://www.paloaltonetworks.com/content/dam/pan/en_US/assets/pdf/datasheets/wildfire/wildfire-privacy-datasheet.pdf",
    ],
  },
  "cloudflare-intel": {
    company: "Cloudflare, Inc.",
    product: "Cloudflare URL intelligence",
    kinds: ["web-reputation"],
    hosts: ["api.cloudflare.com"],
    credentials: ["api_token"],
    settings: [setting("account_id")],
    test: "test-address",
    handling: noFiles(
      "address",
      own("Cloudflare, Inc.", "company-own-account"),
      "cloudflare-region",
      "not-stated",
      NOT_STATED,
      false,
    ),
    license: "cloudflare-token",
    sources: ["https://developers.cloudflare.com/api/resources/intel/subresources/urls/methods/get"],
  },
  "google-web-risk": {
    company: "Google LLC",
    product: "Web Risk",
    kinds: ["web-reputation"],
    hosts: ["webrisk.googleapis.com"],
    credentials: ["api_key"],
    test: "test-address",
    handling: noFiles(
      "hash-prefix",
      own("Google LLC"),
      "not-stated",
      "not-stated",
      NOT_STATED,
      false,
      "web-risk-files",
    ),
    license: "google-project",
    sources: ["https://docs.cloud.google.com/web-risk/docs/overview", "https://cloud.google.com/web-risk/pricing"],
  },
  "splunk-hec": {
    company: "Splunk LLC",
    product: "Splunk HTTP Event Collector",
    kinds: ["log"],
    credentials: ["hec_token"],
    settings: [setting("host", { fallback: "8088" })],
    test: "zero-counts",
    handling: noFiles("counts", own(null, "own-server"), "where-it-runs", "own-log-retention", NO_SAMPLE, true),
    license: "own-deployment",
    sources: [
      "https://help.splunk.com/en/splunk-enterprise/get-data-in/collect-http-event-data/use-curl-to-manage-http-event-collector-tokens-events-and-services",
    ],
  },
  sentinel: {
    company: MICROSOFT,
    product: "Microsoft Sentinel",
    kinds: ["log"],
    hosts: ["*.ingest.monitor.azure.com", AZURE_LOGIN],
    credentials: ["client_id", "client_secret"],
    settings: [setting("tenant_id"), setting("endpoint"), setting("dcr_id"), setting("stream")],
    test: "zero-counts",
    handling: noFiles(
      "counts",
      own(MICROSOFT, "company-own-account"),
      "own-workspace-region",
      "own-log-retention",
      NO_SAMPLE,
      true,
    ),
    license: "own-deployment",
    sources: ["https://learn.microsoft.com/en-us/azure/azure-monitor/logs/logs-ingestion-api-overview"],
  },
  "google-secops": {
    company: "Google LLC",
    product: "Google Security Operations",
    kinds: ["log"],
    hosts: [GOOGLE_LOGIN],
    regions: {
      us: ["us-chronicle.googleapis.com"],
      europe: ["europe-chronicle.googleapis.com"],
      "asia-southeast1": ["asia-southeast1-chronicle.googleapis.com"],
    },
    credentials: ["service_account_key"],
    settings: [REGION, setting("project"), setting("location"), setting("instance"), setting("log_type")],
    test: "zero-counts",
    handling: noFiles(
      "counts",
      own("Google LLC", "company-own-account"),
      "own-workspace-region",
      "own-log-retention",
      NO_SAMPLE,
      true,
    ),
    license: "own-deployment",
    sources: ["https://docs.cloud.google.com/chronicle/docs/reference/ingestion-methods"],
  },
  elastic: {
    company: "Elasticsearch B.V.",
    product: "Elastic",
    kinds: ["log"],
    credentials: ["api_key"],
    settings: [HOST, optional("index", "civicsmith-security-counts")],
    test: "zero-counts",
    handling: noFiles("counts", own(null, "own-server"), "where-it-runs", "own-log-retention", NO_SAMPLE, true),
    license: "own-deployment",
    sources: ["https://www.elastic.co/docs/api/doc/elasticsearch/operation/operation-bulk"],
  },
  "syslog-tls": {
    company: null,
    product: null,
    generic: true,
    kinds: ["log"],
    transport: "syslog-tls",
    settings: STATED.map((s) => (s.name === "host" ? { ...s, fallback: "6514" } : s)),
    test: "zero-counts",
    handling: noFiles("counts", own(null, "own-server"), "not-stated", "not-stated", NO_SAMPLE, false),
    license: "own-deployment",
    sources: [],
  },
  "https-webhook": {
    company: null,
    product: null,
    generic: true,
    kinds: ["log"],
    credentials: ["token"],
    settings: [...STATED, optional("path", "/")],
    test: "zero-counts",
    handling: noFiles("counts", own(null, "own-server"), "not-stated", "not-stated", NO_SAMPLE, false),
    license: "own-deployment",
    sources: [],
  },
};

const REFUSED: Readonly<Record<RefusedToolId, RefusedToolReason>> = {
  "virustotal-upload": "shares-samples",
  jotti: "shares-samples",
  "hybrid-analysis": "shares-samples",
  "joe-sandbox-basic": "shares-samples",
  "urlscan-io": "shares-samples",
  "any-run": "not-confidential",
  "virustotal-url-submit": "address-would-leave",
  "google-web-risk-lookup": "address-would-leave",
  "sophos-intelix-url": "address-would-leave",
  "metadefender-url": "address-would-leave",
  "cloudflare-url-scanner": "visits-the-address",
  "cloudflare-logpush": "names-requests",
};

/** Tools with no adapter here, whose makers' statement of sample sharing was not found either. */
const NO_ADAPTER = ["trend-vision-one", "votiro", "checkpoint-threat-extraction"] as const;

/** Every tool this scanner can call, offered or not. */
export const entries: readonly ToolEntry[] = Object.entries(ENTRIES).map(([tool, given]) =>
  entry({ tool: tool as OfferedToolId, ...given }),
);

/** A generic tool has no maker: it is offered to be stated, and `check.ts` calls it only once its administrator has. */
const isOffered = ({ generic, handling }: ToolEntry): boolean => generic || handling.sharing.value !== "not-stated";

/** The catalog of these entries. */
// canon:vzbf9v — A tool that shares samples is refused, and one whose maker does not state its sample sharing is held back
export const catalogOf = (all: readonly ToolEntry[]): ToolCatalog => ({
  ok: true,
  readOn: READ_ON,
  offered: all.filter(isOffered),
  refused: Object.entries(REFUSED).map(([tool, reason]) => ({ tool: tool as RefusedToolId, reason })),
  held: [...all.filter((t) => !isOffered(t)).map((t) => t.tool), ...NO_ADAPTER].map((tool) => ({
    tool,
    missing: "sharing-not-stated",
  })),
});

export const catalog = catalogOf(entries);

/** What each private mode adds to a call that carries a file. */
export const PRIVATE_MODES: Readonly<Record<PrivateMode, Readonly<Record<string, string>>>> = {
  "metadefender-private": { samplesharing: "0", privateprocessing: "1" },
  "joe-paid-edition": { "accept-tac": "1" },
  "falcon-community-off": { is_confidential: "true" },
};

/** The address each maker publishes for testing its reputation service, which it always lists. */
export const TEST_ADDRESSES: Readonly<Partial<Record<OfferedToolId, string>>> = {
  "cloudflare-intel": "https://malware.testcategory.com/",
  "google-web-risk": "http://testsafebrowsing.appspot.com/s/malware.html",
};
