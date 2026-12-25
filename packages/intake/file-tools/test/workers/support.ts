// The world of these cases: the real `intake/file-safety` over the real capture, a scanner that answers as a case has it,
// and this package over those.
import assert from "node:assert/strict";
import type { OfferedToolId } from "@civicsmith/fleet-file-scanner";
import {
  askDeeperCheck,
  type DeeperCheck,
  FILE_SAFETY_ITEMS,
  FILE_SAFETY_PACKAGE,
  type FileSafetyShown,
  fileSafetyOf,
  startFileSafety,
  useReader,
} from "@civicsmith/intake-file-safety";
import {
  beginUpload,
  captureAddress,
  type FileStated,
  finishUpload,
  putUploadPart,
} from "@civicsmith/intake-gathering";
import { limitToProjects } from "@civicsmith/intake-withholding";
import { bindSecretsPackage, CREDENTIALS_PACKAGE, startCredentials } from "@civicsmith/kernel-credentials";
import { type Id, sha256 } from "@civicsmith/kernel-grammar";
import { bindOpsPackage, createOps } from "@civicsmith/kernel-ops";
import { registerEdgeKind, registerUseReader } from "@civicsmith/kernel-record";
import { fileKey, type PackageDeclaration } from "@civicsmith/kernel-store";
import type { CasesEnv } from "@civicsmith/workers-test/cases";
import { type ArgsOf, world as begin, bytesOf, member, packageName, TIPS, value, type Who } from "@civicsmith/world";
import { attestingOf } from "@civicsmith/world/intake-attestations";
import { fetchingOf, pagesOf } from "@civicsmith/world/intake-fetch";
import { signInsOf } from "@civicsmith/world/intake-member-sign-ins";
import { provenanceOf } from "@civicsmith/world/kernel-provenance";
import { looksOf } from "@civicsmith/world/slice-looks";
import { startCaptureFamily } from "@civicsmith/world-capture";
import {
  addSecurityTool,
  FILE_TOOLS_ITEMS,
  FILE_TOOLS_PACKAGE,
  type FileToolsStart,
  type SecurityTool,
  startFileTools,
  TOOL_KEY,
  testSecurityTool,
  toolCatalog,
} from "../../contract.ts";
import { fakeScanner } from "./scanner.ts";

export * from "@civicsmith/world";
export * from "./scanner.ts";

/** Holds an outcome to a refusal, with what goes with its code. */
export function refusedWith(outcome: object, code: string, detail: object = {}): void {
  const shown = outcome as Readonly<Record<string, unknown>>;
  assert.equal(shown.ok === true ? "accepted" : shown.code, code);
  for (const [name, expected] of Object.entries(detail)) assert.deepEqual(shown[name], expected, name);
}

const TIES: PackageDeclaration<"corpus"> = {
  name: packageName("substrate-ties"),
  scope: "corpus",
  tables: [],
  idKinds: [],
  dependsOn: [],
};

export type Options = {
  readonly figures?: FileToolsStart["figures"];
  /** Whether no key to seal secrets under is set. */
  readonly unsealed?: true;
};
export type World = ReturnType<typeof world>;
type Adding = ArgsOf<typeof addSecurityTool>;

/** Ann owns the projects and is no administrator here; `adm` administers, and joined none. */
export function world(state: DurableObjectState, env: CasesEnv, options: Options = {}) {
  const w = begin(state, env, {
    members: { ann: member(), bo: member(), cy: member(), dee: member(), adm: member({ administers: true }) },
  });
  const { contribute, activeMember, joined, owners, everyProject } = w.authority;
  const common = { contribute, activeMember, clock: w.clock, randomness: w.randomness };
  const scanner = fakeScanner(w.clock);
  const provenance = provenanceOf(w);
  const { keeping, capturing, withholding, rawFiles } = startCaptureFamily({
    ...common,
    holds: (of) => w.holds(of),
    recordOf: (of, types) => w.holds(of).record(types),
    itemsOf: (of, kinds) => w.holds(of).items(kinds),
    derivedOf: (of) => w.files("derived", of.name),
    captured: w.files("captured"),
    provenance,
    fetching: fetchingOf(w),
    attesting: attestingOf(w),
    signIns: signInsOf(w),
    looks: looksOf(w),
    linksTo: value(registerEdgeKind(w.holds(TIES).record(), "links_to", "the source of one links to the other")),
    joined,
    owners,
    everyProject,
    systemOf: () => null,
    systemKnown: () => true,
    demandKnown: w.demandKnown,
    redactor: null,
    largeArchives: null,
    forgetters: [FILE_SAFETY_PACKAGE.name, FILE_TOOLS_PACKAGE.name],
    resting: [],
  });
  const beneath = w.holds(FILE_SAFETY_PACKAGE);
  const safety = value(
    startFileSafety({
      ...common,
      store: beneath.store,
      keeping,
      capturing,
      withholding,
      raw: rawFiles,
      derived: w.files("derived", FILE_SAFETY_PACKAGE.name),
      keyOf: (files, digest) =>
        files === "derived"
          ? fileKey(w.filesName, files, digest, FILE_SAFETY_PACKAGE.name)
          : fileKey(w.filesName, files, digest),
      scanner: scanner.scanner,
      ops: beneath.ops,
      record: beneath.record(),
      scheduler: beneath.scheduler,
      items: beneath.items(FILE_SAFETY_ITEMS),
      provenance,
    }),
  );
  value(registerUseReader(w.recordKernel, useReader(safety)));
  const { sealed } = value(
    startCredentials(
      w.holds(CREDENTIALS_PACKAGE).store,
      // Over ops of its own, since its own acts are not what these cases call.
      value(bindOpsPackage(createOps<string, string>(w.clock), CREDENTIALS_PACKAGE)),
      w.clock,
      w.randomness,
      undefined,
      options.unsealed ? undefined : "a seal key of these cases only, long enough",
    ),
  );
  const own = w.holds(FILE_TOOLS_PACKAGE);
  const start: FileToolsStart = {
    store: own.store,
    safety,
    withholding,
    scanner: scanner.scanner,
    ops: own.ops,
    record: own.record(),
    scheduler: own.scheduler,
    secrets: value(bindSecretsPackage(sealed, FILE_TOOLS_PACKAGE.name, [TOOL_KEY])),
    items: own.items(FILE_TOOLS_ITEMS),
    activeMember,
    figures: options.figures ?? null,
    clock: w.clock,
    randomness: w.randomness,
  };
  value(startFileTools(start));

  /** Brings a file in as a member and has it scanned, answering its document. */
  async function scanned(who: Who, body: string, given: Partial<FileStated> = {}): Promise<Id<string>> {
    const bytes = bytesOf(body);
    const { upload } = await w.done(who, beginUpload, stated(bytes, given));
    await w.done(who, putUploadPart, { upload, index: 0, bytes });
    const { document } = await w.done(who, finishUpload, { upload });
    await w.settle();
    return document;
  }

  /** What an administrator gives to add a tool of the catalog. */
  async function adding(offered: string, given: Partial<Adding> = {}): Promise<Adding> {
    const entry = (await w.done("adm", toolCatalog, {})).offered.find((one) => one.offered === offered);
    return {
      offered,
      region: null,
      host: null,
      settings: {},
      credentials: Object.fromEntries((entry?.credentials ?? []).map((name) => [name, `the ${name}`])),
      seen: entry?.seen ?? "",
      keepingConfirmed: false,
      everyFile: false,
      monthlyBudget: 900,
      ...given,
    };
  }

  const shown = (who: Who, document: Id<string>): Promise<FileSafetyShown> =>
    w.done(who, fileSafetyOf, { document, file: null });

  return {
    ...w,
    scanner,
    start,
    scanned,
    adding,
    shown,
    /** Has an address captured as a member and scanned, answering its document. */
    fetched: async (who: Who, address: string, body: string) => {
      pagesOf(w).set(address, { type: "text/plain", body: bytesOf(body) });
      const ended = await w.done(who, captureAddress, {
        address,
        page: "as_served",
        weighing: FACT,
        purpose: NOTHING,
        archiveSave: "declined",
        signIn: null,
      });
      if (ended.outcome !== "captured") assert.fail(`not captured: ${JSON.stringify(ended)}`);
      await w.settle();
      return ended.document;
    },
    limit,
    /** Adds a tool of the catalog as its administrator, tested and on, answering it. */
    tool: async (offered: OfferedToolId, given: Partial<Adding> = {}): Promise<SecurityTool> => {
      const { tool } = await w.done("adm", addSecurityTool, await adding(offered, given));
      return w.done("adm", testSecurityTool, { tool });
    },
    /** Asks for a deeper check by the tools given; what is due is not run yet. */
    check: (who: Who, document: Id<string>, ...tools: readonly { readonly tool: string }[]): Promise<DeeperCheck> =>
      w.done(who, askDeeperCheck, { document, file: null, tools: tools.map(({ tool }) => tool) }),
  };

  async function limit(document: Id<string>, project: Id<string> = TIPS): Promise<void> {
    await w.done("ann", limitToProjects, { documents: [document], projects: [project], reason: "I was asked to" });
  }
}

const FACT = { classification: "fact", criticality: "supporting" } as const;
const NOTHING = { question: null, project: null } as const;

const stated = (bytes: Uint8Array, given: Partial<FileStated>): FileStated => ({
  sha256: sha256(bytes),
  bytes: bytes.length,
  name: "minutes.txt",
  mediaType: null,
  arrival: { came: "given", from: "a clerk at the counter", where: null },
  evidence: "document",
  letter: "B",
  weighing: FACT,
  purpose: NOTHING,
  limitedTo: null,
  ...given,
});
