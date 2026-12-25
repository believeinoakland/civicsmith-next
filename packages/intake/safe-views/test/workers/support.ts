// The world of these cases: the real `intake/file-safety` over the real capture, a storage and a scanner that answer as a
// case has them, and this package over those.
import assert from "node:assert/strict";
import {
  addSecurityTool,
  captureReader,
  FILE_SAFETY_ITEMS,
  FILE_SAFETY_PACKAGE,
  type FileSafetyStart,
  startFileSafety,
  TOOL_KEY,
  testSecurityTool,
  toolCatalog,
  useOf,
  useReader,
  viewedFiles,
} from "@civicsmith/intake-file-safety";
import {
  beginUpload,
  type FileStated,
  finishUpload,
  putUploadPart,
  UPLOAD_PART_BYTES,
} from "@civicsmith/intake-gathering";
import { bindSecretsPackage } from "@civicsmith/kernel-credentials";
import { type Id, type Sha256Hex, sha256 } from "@civicsmith/kernel-grammar";
import { cascadesSetOff, registerEdgeKind, registerUseReader } from "@civicsmith/kernel-record";
import { fileKey, hasFile, type PackageDeclaration, type Transaction, transact } from "@civicsmith/kernel-store";
import type { CasesEnv } from "@civicsmith/workers-test/cases";
import { actor, world as begin, bytesOf, packageName, SCHEDULER, TIPS, value, type Who } from "@civicsmith/world";
import { attestingOf } from "@civicsmith/world/intake-attestations";
import { fetchingOf } from "@civicsmith/world/intake-fetch";
import { signInsOf } from "@civicsmith/world/intake-member-sign-ins";
import { credentialsOf } from "@civicsmith/world/kernel-credentials";
import { provenanceOf } from "@civicsmith/world/kernel-provenance";
import { looksOf } from "@civicsmith/world/slice-looks";
import { startCaptureFamily } from "@civicsmith/world-capture";
import { SAFE_VIEWS_PACKAGE, startSafeViews } from "../../contract.ts";
import { fakeScanner } from "./scanner.ts";

export * from "@civicsmith/world";
export * from "./scanner.ts";

/** Holds an outcome to a refusal. */
export function refusedWith(outcome: object, code: string): void {
  const shown = outcome as { readonly ok?: unknown; readonly code?: unknown };
  assert.equal(shown.ok === true ? "accepted" : shown.code, code);
}

const other = (words: string): PackageDeclaration<"corpus"> => ({
  name: packageName(words),
  scope: "corpus",
  tables: [],
  idKinds: [],
  dependsOn: [],
});
const TIES = other("substrate-ties");
/** The package that keeps the inbox, whose transactions this one joins. */
const INBOX = other("intake-inbox");

export type World = ReturnType<typeof world>;

export function world(state: DurableObjectState, env: CasesEnv) {
  const w = begin(state, env);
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
    forgetters: [FILE_SAFETY_PACKAGE.name, SAFE_VIEWS_PACKAGE.name],
    resting: [],
  });
  const own = w.holds(FILE_SAFETY_PACKAGE);
  /** What file safety is given; a case puts another storage in the place of `raw`. */
  const start: FileSafetyStart = {
    ...common,
    store: own.store,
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
    ops: own.ops,
    record: own.record(),
    scheduler: own.scheduler,
    secrets: value(bindSecretsPackage(credentialsOf(w).sealed, FILE_SAFETY_PACKAGE.name, [TOOL_KEY])),
    items: own.items(FILE_SAFETY_ITEMS),
    provenance,
    figures: null,
  };
  const safety = value(startFileSafety(start));
  value(registerUseReader(w.recordKernel, useReader(safety)));
  const { store, ops, scheduler } = w.holds(SAFE_VIEWS_PACKAGE);
  const derived = w.files("derived", SAFE_VIEWS_PACKAGE.name);
  const views = value(
    startSafeViews({
      ...common,
      store,
      safety,
      files: viewedFiles(safety),
      withholding,
      derived,
      scanner: scanner.scanner,
      ops,
      scheduler,
    }),
  );

  /** Has the storage hold what a case says in the place of a file, or answer nothing. Every file is held as it was
   *  captured again once it is given none. It answers from memory, so that no reading of a large file takes time that
   *  the cases' clock doesn't know of. */
  function stored(as: Uint8Array | string | "file_absent" | "files_unavailable" | null): void {
    if (as === null) return void Object.assign(start, { raw: rawFiles });
    if (as === "file_absent" || as === "files_unavailable") {
      const none = async () => ({ ok: false, code: as }) as const;
      return void Object.assign(start, { raw: { size: none, read: none } });
    }
    const held = typeof as === "string" ? bytesOf(as) : as;
    const raw: FileSafetyStart["raw"] = {
      size: async () => ({ ok: true, value: held.length }),
      read: async (_, from, length) => ({ ok: true, value: held.slice(from, from + length) }),
    };
    Object.assign(start, { raw });
  }

  /** Brings a file in as a member and has it scanned, answering its document. */
  async function scanned(who: Who, bytes: Uint8Array | string, given: Partial<FileStated> = {}): Promise<Id<string>> {
    const body = typeof bytes === "string" ? bytesOf(bytes) : bytes;
    const { upload } = await w.done(who, beginUpload, stated(body, given));
    for (let index = 0; index * UPLOAD_PART_BYTES < body.length; index += 1)
      await w.done(who, putUploadPart, {
        upload,
        index,
        bytes: body.slice(index * UPLOAD_PART_BYTES, (index + 1) * UPLOAD_PART_BYTES),
      });
    const { document } = await w.done(who, finishUpload, { upload });
    await w.settle();
    return document;
  }

  return {
    ...w,
    scanner,
    safety,
    views,
    stored,
    scanned,
    read: captureReader(safety),
    /** Why a file is held, or `null` where it is in use. */
    why: async (document: Id<string>): Promise<string | null> => {
      const use = value(useOf(safety, await w.as("ann"), document, null));
      return use.use === "held" ? use.why : null;
    },
    /** The documents what cites which was flagged to be looked at again, in order. */
    flagged: async (): Promise<readonly string[]> => {
      const { cascades } = value(cascadesSetOff(start.record, await w.as(SCHEDULER), "corpus", null, 100));
      return cascades.map(({ event }) => `${event.cause} ${event.source}`);
    },
    /** Adds an outside tool of the catalog, tested and on. */
    tool: async (offered: string, given: { readonly host?: string; readonly everyFile?: boolean } = {}) => {
      const entry = (await w.done("ann", toolCatalog, {})).offered.find((one) => one.offered === offered);
      const added = await w.done("ann", addSecurityTool, {
        offered,
        region: null,
        host: null,
        settings: {},
        credentials: { api_key: "a key" },
        seen: entry?.seen ?? "",
        keepingConfirmed: false,
        everyFile: false,
        monthlyBudget: 900,
        ...given,
      });
      assert.equal((await w.done("ann", testSecurityTool, { tool: added.tool })).state, "on");
    },
    /** Runs the work in a transaction of the package that keeps the inbox. */
    inTx: (work: (tx: Transaction) => void): void =>
      void value(
        transact(
          w.holds(INBOX).store,
          { producedBy: { component: INBOX.name, version: "1.0.0" }, actor: actor("ann") },
          (tx) => ({ ok: true as const, value: work(tx) }),
        ),
      ),
    holdsDerived: (digest: Sha256Hex) => hasFile(derived, digest),
  };
}

/** All the bytes a member was handed. */
export async function collected(bytes: AsyncIterable<Uint8Array>): Promise<Uint8Array> {
  const pieces: Uint8Array[] = [];
  for await (const piece of bytes) pieces.push(piece);
  return new Uint8Array(await new Blob(pieces as unknown as ArrayBuffer[]).arrayBuffer());
}

/** What limits a file to the first project. */
export const LIMITED = { limitedTo: [TIPS] };

const stated = (bytes: Uint8Array, given: Partial<FileStated>): FileStated => ({
  sha256: sha256(bytes),
  bytes: bytes.length,
  name: "minutes.txt",
  mediaType: null,
  arrival: { came: "given", from: "a clerk at the counter", where: null },
  evidence: "document",
  letter: "B",
  weighing: { classification: "fact", criticality: "supporting" },
  purpose: { question: null, project: null },
  limitedTo: null,
  ...given,
});
