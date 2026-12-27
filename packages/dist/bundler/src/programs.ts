// What each program of a release is installed with. A member's settings are copied from the
// configuration in its own contract, and none is defaulted here; what stands here is what each of its bindings leads to,
// which only a whole copy knows.
import { type Installed, mainConfiguration } from "@civicsmith/app-plane";
import { agentConfiguration } from "@civicsmith/fleet-agent";
import { workerConfiguration as testerConfiguration } from "@civicsmith/fleet-ai-tester";
import { workerConfiguration as archiveConfiguration } from "@civicsmith/fleet-archive-worker";
import { browserConfiguration } from "@civicsmith/fleet-browser";
import { type ContainersRun, workerConfiguration as scannerConfiguration } from "@civicsmith/fleet-file-scanner";
import { keyDoors, workerConfiguration as keyholderConfiguration } from "@civicsmith/fleet-keyholder";
import { workerConfiguration as ocrConfiguration } from "@civicsmith/fleet-ocr-worker";
import { workerConfiguration as pdfConfiguration } from "@civicsmith/fleet-pdf-worker";
import { workerConfiguration as sheetConfiguration } from "@civicsmith/fleet-sheet-worker";
import { SEARCH_GATEWAY } from "@civicsmith/slice-web-search";
import type {
  ContainerSettings,
  GatewaySettings,
  InstalledSecret,
  InstalledValue,
  MemberName,
  ProgramBinding,
  ProgramName,
  ReleaseGiven,
} from "../contract.ts";

// ---- bindings, by what they are ----

type Unnamed = ProgramBinding extends infer B ? (B extends ProgramBinding ? Omit<B, "name" | "needed"> : never) : never;
type Kind = Unnamed & { readonly needed: boolean };

const needed = (what: Unnamed): Kind => ({ ...what, needed: true });
const optional = (what: Unnamed): Kind => ({ ...what, needed: false });

const object = (name: string): Unnamed => ({ is: "object", class: name });
const files = (store: "captured" | "published"): Unnamed => ({ is: "files", store });
const program = (name: ProgramName, entrypoint: string | null = null): Unnamed => ({
  is: "program",
  program: name,
  entrypoint,
});
const value = (what: InstalledValue): Unnamed => ({ is: "value", value: what });
const secret = (what: InstalledSecret): Unnamed => ({ is: "secret", secret: what });
const ai: Unnamed = { is: "ai" };
const version = needed(value("version"));

/** The bindings of a program by their names, one left out where it is `null`. */
const named = (bindings: Readonly<Record<string, Kind | null>>): readonly ProgramBinding[] =>
  Object.entries(bindings).flatMap(([name, kind]) => (kind === null ? [] : [{ ...kind, name } as ProgramBinding]));

// ---- what a program states, but for what the release works out ----

/** `ProgramSettings` before a release adds what it works out: the images, what calls the program, and the interface. */
export type Stated = {
  /** The Worker's entry, from its package's folder; `null` for the main program, whose entry a release writes. */
  readonly entry: string | null;
  readonly compatibilityDate: string;
  readonly compatibilityFlags: readonly string[];
  readonly cpuMilliseconds: number | null;
  readonly subrequests: number | null;
  readonly schedules: readonly string[];
  readonly hasAddress: boolean;
  readonly bindings: readonly ProgramBinding[];
  readonly containers: readonly ContainerSettings[];
  readonly gateways: readonly GatewaySettings[];
};

/** What a member's own contract states of how it runs. */
type OwnSettings = {
  readonly compatibilityDate: string;
  readonly compatibilityFlags: readonly string[];
  readonly cpuMs: number | null;
  readonly schedules: readonly string[];
};

/** A member as its contract states it: reached by the main program alone, with no gateway of its own. */
// canon:q4ey8r — A release names its version, the main program's hash and size, and one entry per fleet member copied from the member's own manifest
// canon:e5y0g4 — A fleet member does one heavy, dependency-laden thing, reached only through the main program's binding to it
const member = (own: OwnSettings): Omit<Stated, "bindings"> => ({
  entry: "src/worker.ts",
  compatibilityDate: own.compatibilityDate,
  compatibilityFlags: own.compatibilityFlags,
  cpuMilliseconds: own.cpuMs,
  subrequests: null,
  schedules: own.schedules,
  hasAddress: false,
  containers: [],
  gateways: [],
});

/** Containers of one image, run as their program's contract states. */
const container = (
  className: string,
  image: string,
  { schedulingPolicy, ssh, logs, machine, most }: ContainersRun,
): ContainerSettings => ({
  class: className,
  images: [image],
  shell: ssh,
  logs,
  policy: schedulingPolicy,
  machine,
  most,
});
/** Containers whose program chooses the image, among those that the images of its program are. */
const chosenContainers = (className: string): ContainerSettings => ({
  class: className,
  images: [],
  shell: false,
  logs: false,
  policy: "durable-object",
});

type Service = ReleaseGiven["service"];
const text = (what: string | undefined): Kind | null =>
  what === undefined ? null : needed({ is: "text", text: what });

/** The main program. The type holds this to every name its contract lets an installation bind. */
// canon:q4ey8r — A release names its version, the main program's hash and size, and one entry per fleet member copied from the member's own manifest
const main = (service: Service): Stated => ({
  entry: null,
  compatibilityDate: mainConfiguration.compatibilityDate,
  compatibilityFlags: mainConfiguration.compatibilityFlags,
  cpuMilliseconds: mainConfiguration.cpuMilliseconds,
  subrequests: mainConfiguration.subrequests,
  schedules: [mainConfiguration.watchdog],
  hasAddress: true,
  containers: [],
  gateways: [{ gateway: "search_gateway", settings: SEARCH_GATEWAY, providers: [] }],
  bindings: named({
    STORE: needed(object(mainConfiguration.storeClass)),
    STORE_NAME: needed(value("short_name")),
    STORE_LOCATION: optional(value("store_location")),
    STORE_GENERATION: optional(value("store_generation")),
    CAPTURES: needed(files("captured")),
    PUBLISHED: needed(files("published")),
    // The interface's files, which `ProgramSettings.interface` binds.
    ASSETS: null,
    SEAL_KEY: needed(secret("drawn")),
    SOURCE_KEY: needed(secret("drawn")),
    KNOCK_KEY: needed(secret("drawn")),
    LINK_KEY: needed(secret("drawn")),
    OPERATOR_TOKEN: optional(secret("operator")),
    CLAIM: optional(secret("one_time_password")),
    SIGNING_KEY: optional(secret("signing_key")),
    PROFILES: optional(value("profiles")),
    ADDRESS: optional(value("address")),
    OWN_HOSTS: optional(value("own_hosts")),
    FETCH_APPETITE: optional(value("fetch_appetite")),
    BROWSER: optional(program("browser")),
    FILE_SCANNER: optional(program("file-scanner")),
    ARCHIVE_WORKER: optional(program("archive-worker")),
    PDF_WORKER: optional(program("pdf-worker")),
    OCR_WORKER: optional(program("ocr-worker")),
    SHEET_WORKER: optional(program("sheet-worker")),
    KEYHOLDER: optional(program("keyholder", keyholderConfiguration.entrypoint)),
    KEYHOLDER_ADDRESS: optional(value("keyholder_address")),
    AI_TESTER: optional(program("ai-tester")),
    AI: optional(ai),
    SEARCH_GATEWAY: optional(value("search_gateway")),
    FEDERATED_ACCOUNTS: optional(value("federated_accounts")),
    SERVICE_ADDRESS: text(service?.address),
  } satisfies Record<keyof Installed, Kind | null>),
});

const members = (service: Service): Readonly<Record<MemberName, Stated>> => ({
  agent: {
    ...member(agentConfiguration),
    entry: "src/worker/worker.ts",
    bindings: named({
      [agentConfiguration.stretches]: needed(object(agentConfiguration.stretchClass)),
      [agentConfiguration.desk]: needed(program("main", agentConfiguration.deskEntrypoint)),
      [agentConfiguration.ai]: optional(ai),
      [agentConfiguration.gatewayId]: optional(value("ai_gateway")),
      [agentConfiguration.keyholder]: optional(program("keyholder", keyholderConfiguration.entrypoint)),
      [agentConfiguration.accounts]: optional(value("accounts")),
      [agentConfiguration.version]: version,
    }),
  },
  "ai-tester": {
    ...member(testerConfiguration),
    bindings: named({
      [testerConfiguration.tests]: needed(object(testerConfiguration.testClass)),
      [testerConfiguration.keyholder]: optional(program("keyholder", keyholderConfiguration.testerEntrypoint)),
      [testerConfiguration.serviceAddress]: text(service?.address),
      [testerConfiguration.resultsKey]: text(service?.resultsKey),
      [testerConfiguration.version]: version,
    }),
    containers: [container(testerConfiguration.testClass, "ai-tester", testerConfiguration.containers)],
  },
  "archive-worker": {
    ...member(archiveConfiguration),
    bindings: named({
      [archiveConfiguration.captures]: needed(files("captured")),
      [archiveConfiguration.reader]: needed(object(archiveConfiguration.readerClass)),
      [archiveConfiguration.version]: version,
    }),
    containers: [container(archiveConfiguration.readerClass, "archive-worker", archiveConfiguration.containers)],
  },
  browser: {
    ...member(browserConfiguration),
    bindings: named({
      [browserConfiguration.outlets]: needed(object(browserConfiguration.outletClass)),
      [browserConfiguration.pages]: needed(object(browserConfiguration.pageClass)),
      [browserConfiguration.members]: needed(object(browserConfiguration.memberClass)),
      [browserConfiguration.sealingKey]: needed(secret("drawn")),
      [browserConfiguration.version]: version,
    }),
    containers: [
      browserConfiguration.outletClass,
      browserConfiguration.pageClass,
      browserConfiguration.memberClass,
    ].map(chosenContainers),
  },
  "file-scanner": {
    ...member(scannerConfiguration),
    bindings: named({
      [scannerConfiguration.captures]: needed(files("captured")),
      [scannerConfiguration.scanner]: needed(object(scannerConfiguration.scannerClass)),
      [scannerConfiguration.renderer]: needed(object(scannerConfiguration.rendererClass)),
      [scannerConfiguration.privateNetwork]: optional({ is: "private_network" }),
      [scannerConfiguration.version]: version,
    }),
    containers: [
      container(scannerConfiguration.scannerClass, "file-scanner-scanner", scannerConfiguration.scannerContainers),
      container(scannerConfiguration.rendererClass, "file-scanner-renderer", scannerConfiguration.rendererContainers),
    ],
  },
  keyholder: {
    ...member(keyholderConfiguration),
    hasAddress: true,
    bindings: named({
      [keyholderConfiguration.connections]: needed(object(keyholderConfiguration.connectionClass)),
      [keyholderConfiguration.testKeys]: needed(object(keyholderConfiguration.testKeyClass)),
      [keyholderConfiguration.places]: needed(object(keyholderConfiguration.placeClass)),
      [keyholderConfiguration.programSignIns]: needed(object(keyholderConfiguration.programSignInClass)),
      [keyholderConfiguration.programContainers]: optional(object(keyholderConfiguration.programContainerClass)),
      [keyholderConfiguration.programs]: optional(value("installed_programs")),
      [keyholderConfiguration.sealingKey]: needed(secret("drawn")),
      [keyholderConfiguration.clientSecrets]: optional(secret("given")),
      [keyholderConfiguration.address]: needed(value("keyholder_address")),
      [keyholderConfiguration.returnTo]: needed(value("address")),
      [keyholderConfiguration.registrations]: optional(value("registrations")),
      [keyholderConfiguration.keyStore]: optional(value("key_store")),
      [keyholderConfiguration.keyStoreToken]: optional(secret("given")),
      [keyholderConfiguration.version]: version,
    }),
    containers: [
      { ...chosenContainers(keyholderConfiguration.programContainerClass), ...keyholderPolicy(keyholderConfiguration) },
    ],
    gateways: [
      {
        gateway: "ai_gateway",
        // A call says for itself that nothing of it is written down; so does the gateway, for one that forgot.
        settings: SEARCH_GATEWAY,
        providers: keyDoors.flatMap(({ custom }) => (custom === null ? [] : [custom])),
      },
    ],
  },
  "ocr-worker": {
    ...member(ocrConfiguration),
    bindings: named({
      [ocrConfiguration.captures]: needed(files("captured")),
      [ocrConfiguration.version]: version,
    }),
  },
  "pdf-worker": {
    ...member(pdfConfiguration),
    bindings: named({
      [pdfConfiguration.captures]: needed(files("captured")),
      [pdfConfiguration.version]: version,
    }),
  },
  "sheet-worker": {
    ...member(sheetConfiguration),
    bindings: named({
      [sheetConfiguration.captures]: needed(files("captured")),
      [sheetConfiguration.version]: version,
      [sheetConfiguration.enabled.setting]: optional(value("sheet_recompute")),
    }),
  },
});

function keyholderPolicy({ containers }: typeof keyholderConfiguration) {
  return { policy: containers.schedulingPolicy, shell: containers.ssh };
}

/** What every program is installed with, for a release that is given the service of the list of AIs or none. */
export const statedFor = (service: Service): Readonly<Record<ProgramName, Stated>> => ({
  main: main(service),
  ...members(service),
});

/** Bindings to an entrypoint whose program does not export it yet, since the package it calls has no code. Each is left
 *  out of a release until it is there, and is then bound with no change here. */
export const AWAITED: readonly { readonly program: ProgramName; readonly binding: string }[] = [
  // `slice/assistant` answers the desk.
  { program: "agent", binding: agentConfiguration.desk },
];
