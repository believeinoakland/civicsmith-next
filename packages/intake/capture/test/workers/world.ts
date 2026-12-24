// The world of this package's tests: what it rests on, started by the shared starters, and itself over it. The starter
// of capture in `tools/world` is for the packages above, and can't be used here.
import type { Browser } from "@civicsmith/fleet-browser";
import {
  FETCH_PACKAGE,
  type MandateReader,
  registerMandateReader,
  registerUnattendedGate,
  startFetch,
} from "@civicsmith/intake-fetch";
import { sha256 } from "@civicsmith/kernel-grammar";
import type { ForeignCode } from "@civicsmith/kernel-ops";
import { registerActReader } from "@civicsmith/kernel-provenance";
import {
  registerEdgeKind,
  registerNewerDocumentsReader,
  registerUseReader,
  type UseReader,
} from "@civicsmith/kernel-record";
import type { CasesEnv } from "@civicsmith/workers-test/cases";
import {
  world as begin,
  bytesOf,
  type Given,
  packageName,
  starter,
  value,
  type Who,
  type World,
} from "@civicsmith/world";
import { provenanceOf } from "@civicsmith/world/kernel-provenance";
import { looksOf } from "@civicsmith/world/slice-looks";
import {
  beginUpload,
  CAPTURE_ITEMS,
  CAPTURE_PACKAGE,
  type FileStated,
  finishUpload,
  INFORMATION,
  newerDocuments,
  putUploadPart,
  registerDocumentForgetter,
  registerFileUse,
  startCapture,
} from "../../contract.ts";
import { insert, update } from "../../src/rows.ts";
import { State } from "../../src/state.ts";
import {
  PART_AT,
  type PartAtRow,
  type PartAtTable,
  REQUEST,
  type RequestRow,
  type RequestTable,
} from "../../src/tables.ts";

type Request = Parameters<Browser["send"]>[0];
type Answer = Awaited<ReturnType<Browser["send"]>>;
const unreachable = async () => ({ ok: false, code: "browser-unreachable", status: null }) as const;
/** What the browser refuses a visit with before any request of it leaves. */
const ASKED_NOBODY: ReadonlySet<string> = new Set(["browser-full", "browser-not-started", "not-remembered"]);
const FORGETS = packageName("intake-file-safety");

const fetchOf = starter("capture's own fetch", (w) => {
  const own = w.holds(FETCH_PACKAGE);
  const provenance = provenanceOf(w);
  const sources = new Map<string, (request: Request) => Answer | Promise<Answer>>();
  /** The visits, and whatever else of the browser a test has answer. */
  const visits: Partial<Browser> & { visit: Browser["visit"] } = { visit: unreachable };
  const asked: Request[] = [];
  const browser = {
    send: async (request: Request): Promise<Answer> => {
      asked.push(request);
      return (await sources.get(request.address)?.(request)) ?? { ok: false, code: "unreachable" };
    },
    // Every request is ruled on before it leaves, so a visit that may have asked a source had its first let go: any but
    // one said to have ended before that (`unruled`).
    visit: async (visit: Parameters<Browser["visit"]>[0], oversight: Parameters<Browser["visit"]>[1]) => {
      const got = await visits.visit(visit, oversight);
      if ("unruled" in got || (!got.ok && ASKED_NOBODY.has(got.code))) return got;
      const first = { address: visit.address, given: "whole", by: "asked", kind: "document" } as const;
      const ruling = await oversight.rule({ ...first, for: visit.what === "part" ? "part" : "document" });
      return ruling.go ? got : ({ ok: false, code: "stopped" } as const);
    },
  };
  const fetching = value(
    startFetch({
      store: own.store,
      ops: own.ops,
      scheduler: own.scheduler,
      provenance,
      contribute: w.authority.contribute,
      activeMember: w.authority.activeMember,
      memberContributes: w.authority.memberContributes,
      ownHosts: () => ["team.example.org"],
      locale: () => null,
      browser: new Proxy(browser, {
        get: (on, name) => Reflect.get(on, name) ?? Reflect.get(visits, name) ?? unreachable,
      }) as unknown as Browser,
      ownNetwork: async () => ({ ok: false, unanswered: "worker-unreachable" }) as never,
      signingKey: undefined,
      settings: { appetitePerMinute: 60 },
      clock: w.clock,
      randomness: w.randomness,
    }),
  );
  const mandates = new Map<string, MandateReader>();
  for (const kind of ["sweep", "follow", "run"] as const) {
    value(registerMandateReader(fetching, kind, (ctx, act) => mandates.get(kind)?.(ctx, act) ?? null));
    value(registerActReader(provenance, kind, () => true));
  }
  value(registerUnattendedGate(fetching, () => true));
  return { fetching, sources, visits, asked, mandates };
});

const captureOf = starter("intake-capture", (w) => {
  const own = w.holds(CAPTURE_PACKAGE);
  const heldFor = new Map<string, string>();
  const forgotten: string[] = [];
  const capturing = value(
    startCapture({
      store: own.store,
      files: w.files("captured"),
      derived: w.files("derived", CAPTURE_PACKAGE.name),
      ops: own.ops,
      record: own.record([INFORMATION]),
      scheduler: own.scheduler,
      items: own.items(CAPTURE_ITEMS),
      provenance: provenanceOf(w),
      fetching: fetchOf(w).fetching,
      looks: looksOf(w),
      linksTo: value(registerEdgeKind(w.reader, "links_to", "The source of the first links to the second.")),
      contribute: w.authority.contribute,
      activeMember: w.authority.activeMember,
      joined: w.authority.joined,
      owners: w.authority.owners,
      everyProject: w.authority.everyProject as never,
      // Two hosts of one origin each, and any other of several.
      systemOf: (address) => /^https?:\/\/(records|council)\.example\.gov\//.exec(address)?.[1] ?? null,
      systemKnown: (system) => ["records", "council"].includes(system),
      demandKnown: w.demandKnown,
      redactor: null,
      largeArchives: null,
      forgetters: [FORGETS],
      resting: w.resting,
      clock: w.clock,
      randomness: w.randomness,
    }),
  );
  const use: UseReader = (_document, files) => {
    const code = files.map((file) => heldFor.get(file)).find((held) => held !== undefined);
    return code === undefined ? { use: "released" } : { use: "held", code: code as ForeignCode };
  };
  value(registerNewerDocumentsReader(w.recordKernel, newerDocuments(capturing)));
  value(registerUseReader(w.recordKernel, use));
  value(registerFileUse(capturing, use));
  value(registerDocumentForgetter(capturing, FORGETS, (_tx, document) => void forgotten.push(document)));
  return { capturing, heldFor, forgotten };
});
export const capturingOf = (w: World) => captureOf(w).capturing;
/** What the package's own functions take, for a test of what no op reaches by itself. */
export const stateOf = (w: World): State => State.of(capturingOf(w));
const ROWS: RequestTable = REQUEST;
/** Writes a request's row as a case wants it to stand, which only `settle.ts` does in the package. */
export const writesRequest = (w: World, request: string, to: Partial<RequestRow>) =>
  stateOf(w).transact(null, (tx) => ({ ok: true as const, value: update(tx, ROWS, { request } as never, to) }));
const NEXT: PartAtTable = PART_AT;
/** Writes what is known of a page's next part as a case wants it to stand, which only `plan.ts` does in the package. */
export const writesPartAt = (w: World, row: PartAtRow) =>
  stateOf(w).transact(null, (tx) => ({ ok: true as const, value: insert(tx, NEXT, row, "replace") }));
/** The codes files are held out of use for, by digest; a file not here is in use. */
export const heldForOf = (w: World) => captureOf(w).heldFor;
export const forgottenOf = (w: World) => captureOf(w).forgotten;
/** What each address answers a plain request, archives and timestamps included; the visits; what was asked; and what an
 *  act of another package's directs, by its kind: nothing unless a test says so. */
export const outsideOf = (w: World) => fetchOf(w);

/** Has a member bring in a text, given by a clerk at letter B unless stated otherwise, and settles. */
export async function bring(w: World, text: string, given: Partial<FileStated> = {}, who: Who = "ann") {
  const bytes = bytesOf(text);
  const stated: FileStated = {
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
  };
  const { upload } = await w.done(who, beginUpload, stated);
  await w.done(who, putUploadPart, { upload, index: 0, bytes });
  const { document } = await w.done(who, finishUpload, { upload });
  await w.settle();
  return { document, bytes };
}

export function world(state: DurableObjectState, env: CasesEnv, given: Given = {}): World {
  const w = begin(state, env, given);
  captureOf(w);
  return w;
}
