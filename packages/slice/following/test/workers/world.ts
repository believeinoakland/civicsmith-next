// The world of this package's tests: everything beneath `slice/following`, the real packages, each family by its own
// starter, and itself over them. Nothing reaches a network: `w.pages` says what each address answers. `tools/world` and
// the starter of this family rest on this package, so neither can be used here.
import assert from "node:assert/strict";
import { ATTESTATIONS_PACKAGE, startAttestations } from "@civicsmith/intake-attestations";
import { FETCH_PACKAGE, registerMandateReader, startFetch } from "@civicsmith/intake-fetch";
import {
  FILE_SAFETY_ITEMS,
  FILE_SAFETY_PACKAGE,
  startFileSafety,
  TOOL_KEY,
  useReader,
} from "@civicsmith/intake-file-safety";
import { beginUpload, captureAddress, finishUpload, putUploadPart } from "@civicsmith/intake-gathering";
import { MEMBER_SIGN_INS_PACKAGE, startMemberSignIns } from "@civicsmith/intake-member-sign-ins";
import { newerDocuments } from "@civicsmith/intake-review";
import { registerReadingListener, registerTextIndex } from "@civicsmith/intake-text";
import { registerRestingReader } from "@civicsmith/intake-withholding";
import { bindSecretsPackage, CREDENTIALS_PACKAGE, startCredentials } from "@civicsmith/kernel-credentials";
import { type Id, sha256 } from "@civicsmith/kernel-grammar";
import { bindOpsPackage, createOps } from "@civicsmith/kernel-ops";
import { registerNewerDocumentsReader, registerPassageReader } from "@civicsmith/kernel-passages";
import { PROVENANCE_PACKAGE, registerActReader, startProvenance } from "@civicsmith/kernel-provenance";
import { heldAndVisible, registerUseReader } from "@civicsmith/kernel-record";
import { fileKey, type PackageDeclaration } from "@civicsmith/kernel-store";
import {
  FOLLOW_READINGS_PACKAGE,
  type FollowSettings,
  followsResting,
  startFollowReadings,
} from "@civicsmith/slice-follow-readings";
import { LOOKS_PACKAGE, registerAuthority, startLooks } from "@civicsmith/slice-looks";
import { createEntity, ENTITIES_PACKAGE, startEntities } from "@civicsmith/substrate-entities";
import { declareNorm, openNorms } from "@civicsmith/substrate-norms";
import { POLICIES_PACKAGE, startPolicies } from "@civicsmith/substrate-policies";
import { startTime, TIME_PACKAGE, TIME_WORK_KIND } from "@civicsmith/substrate-time";
import type { CasesEnv } from "@civicsmith/workers-test/cases";
import { ACQUISITION_FAMILY_FORGETTERS, startAcquisitionFamily } from "@civicsmith/world-acquisition";
import { startCaptureFamily } from "@civicsmith/world-capture";
import { startNormsFamily } from "@civicsmith/world-norms";
import { STANDING_ACTS_FAMILY_FORGETTERS, startStandingActsFamily } from "@civicsmith/world-standing-acts";
import {
  FOLLOW_BUNDLE,
  FOLLOW_WORK,
  FOLLOWING_ITEMS,
  FOLLOWING_PACKAGE,
  type FollowingStart,
  startFollowing,
} from "../../contract.ts";
import { actor, at, bytesOf, kernel, packageName, value, type Who } from "./kernel.ts";

export * from "./kernel.ts";

export type World = ReturnType<typeof world>;

export function world(state: DurableObjectState, env: CasesEnv) {
  const k = kernel(state, env);
  const { clock, randomness, authority, holds, here } = k;
  const { contribute, activeMember, memberContributes, joined, owners, position, activeProject } = authority;
  const jurisdiction = k.jurisdiction;
  const view = () => jurisdiction().view;
  const zone = () => here.zone;
  const demandKnown = (kind: string) => here.demandKinds.includes(kind);
  const reader = holds({
    name: packageName("world-reader"),
    scope: "meaning",
    tables: [],
    idKinds: [],
    dependsOn: [],
  } as PackageDeclaration<"meaning">).record();

  const ofProvenance = holds(PROVENANCE_PACKAGE);
  const provenance = value(startProvenance(ofProvenance.store, ofProvenance.record(), ofProvenance.ops, clock));
  const ofLooks = holds(LOOKS_PACKAGE);
  const looks = value(
    startLooks({
      store: ofLooks.store,
      ops: ofLooks.ops,
      record: ofLooks.record(),
      provenance,
      joined: authority.sees,
      demandKnown,
      clock,
      randomness,
    }),
  );
  const ofEntities = holds(ENTITIES_PACKAGE);
  const entities = value(
    startEntities(
      ofEntities.store,
      ofEntities.ops,
      k.dimensionOf(ENTITIES_PACKAGE),
      jurisdiction as never,
      (ctx, document) => heldAndVisible(reader, ctx, document as never).ok,
      clock,
    ),
  );
  const ofTime = holds(TIME_PACKAGE);
  const time = value(
    startTime({
      store: ofTime.store,
      ops: ofTime.ops,
      dimension: k.dimensionOf(TIME_PACKAGE),
      record: ofTime.record(),
      scheduler: ofTime.scheduler,
      work: ofTime.work([TIME_WORK_KIND]),
      entities,
      jurisdiction: jurisdiction as never,
      clock,
    }),
  );
  const { norms } = startNormsFamily({
    storeOf: (of) => holds(of).store,
    opsOf: (of) => holds(of).ops,
    recordOf: (of, bundles) => holds(of).record(bundles),
    dimensionOf: k.dimensionOf,
    workOf: (of, kinds) => holds(of).work(kinds),
    provenance,
    entities,
    time,
    jurisdiction,
    clock,
  });
  value(startPolicies(holds(POLICIES_PACKAGE).ops, norms, jurisdiction, entities, authority.sees));
  value(openNorms(norms));

  // ---- what brings documents in ----

  /** What each address answers now; one that isn't here can't be reached. */
  const pages = new Map<string, { readonly type: string; readonly body: Uint8Array; readonly status?: number }>();
  const unreachable = async () => ({ ok: false, unanswered: "worker-unreachable" }) as never;
  const browser = {
    send: async ({ address }: { readonly address: string }) => {
      const page = pages.get(address);
      if (page === undefined) return { ok: false, code: "unreachable" };
      const headers = [{ name: "content-type", value: page.type }];
      return { ok: true, status: page.status ?? 200, headers, body: new Response(page.body).body, at: at(clock.now()) };
    },
  };
  const ownBrowser = new Proxy(browser, { get: (of, name) => Reflect.get(of, name) ?? unreachable }) as never;
  const ofFetch = holds(FETCH_PACKAGE);
  const fetching = value(
    startFetch({
      store: ofFetch.store,
      ops: ofFetch.ops,
      contribute,
      activeMember,
      memberContributes,
      ownHosts: () => ["team.example.org"],
      locale: () => null,
      ownNetwork: unreachable,
      browser: ownBrowser,
      settings: { appetitePerMinute: 60 },
      clock,
      randomness,
    }),
  );
  value(registerMandateReader(fetching, "run", () => null));
  value(registerActReader(provenance, "run", () => true));
  value(registerAuthority(looks, "run", () => true));
  const ofSignIns = holds(MEMBER_SIGN_INS_PACKAGE);
  const signIns = value(
    startMemberSignIns({
      store: ofSignIns.store,
      ops: ofSignIns.ops,
      scheduler: ofSignIns.scheduler,
      fetching,
      contribute,
      activeMember,
      lastDeparture: () => null,
      browser: ownBrowser,
      clock,
      randomness,
    }),
  );
  const ofAttestations = holds(ATTESTATIONS_PACKAGE);
  const attesting = value(
    startAttestations({
      store: ofAttestations.store,
      ops: ofAttestations.ops,
      scheduler: ofAttestations.scheduler,
      provenance,
      fetching,
      signIns,
      activeMember,
      signingKey: undefined,
      clock,
      randomness,
    }),
  );
  const forEach = {
    holds: (of: PackageDeclaration<"corpus">) => holds(of),
    recordOf: (of: PackageDeclaration<"corpus">, types: Parameters<ReturnType<typeof holds>["record"]>[0]) =>
      holds(of).record(types),
    workOf: (of: PackageDeclaration<"corpus">, kinds: readonly unknown[]) => holds(of).work(kinds),
    itemsOf: (of: PackageDeclaration<"corpus">, kinds: readonly unknown[]) => holds(of).items(kinds),
  };
  const capture = startCaptureFamily({
    ...forEach,
    derivedOf: (of) => k.files("derived", of.name),
    captured: k.files("captured"),
    provenance,
    fetching,
    attesting,
    signIns,
    looks,
    linksTo: "links_to" as never,
    contribute,
    activeMember,
    joined,
    owners,
    everyProject: authority.everyProject as never,
    systemOf: () => null,
    systemKnown: () => true,
    demandKnown,
    redactor: null,
    largeArchives: null,
    forgetters: [
      FILE_SAFETY_PACKAGE.name,
      ...ACQUISITION_FAMILY_FORGETTERS,
      ...STANDING_ACTS_FAMILY_FORGETTERS,
      FOLLOW_READINGS_PACKAGE.name,
    ],
    resting: [FOLLOW_READINGS_PACKAGE.name],
    clock,
    randomness,
  });
  // Contents are above this package: every passage is one of its document here.
  value(registerPassageReader(k.recordKernel, () => ({ ok: true, within: "inside" })));
  value(registerNewerDocumentsReader(k.recordKernel, newerDocuments(capture.reviewing)));
  const { sealed } = value(
    startCredentials(
      holds(CREDENTIALS_PACKAGE).store,
      value(bindOpsPackage(createOps<string, string>(clock), CREDENTIALS_PACKAGE)),
      clock,
      randomness,
      undefined,
      "a seal key of these cases only, long enough",
    ),
  );
  /** The digests of the files a threat is found in; every other is found clean. */
  const suspected = new Set<string>();
  const scanner = {
    scan: async (targets: readonly { readonly digest: string }[]) => ({
      ok: true,
      verdicts: targets.map(({ digest }) => ({
        ...(suspected.has(digest) ? { result: "found", findings: ["Test.Threat"] } : { result: "clean" }),
        digest,
        tool: "clamav",
        engine: "clamav",
        engineFamily: ["clamav"],
        engineVersion: "1.0",
        signatures: { main: 1, daily: 2, bytecode: 3, published: "2026-12-22T06:00:00.000Z" },
        definitionsAt: null,
        scannedAt: at(clock.now()),
        latencyMs: 5,
        reference: null,
      })),
    }),
    tools: async () => ({ ok: true, readOn: "2026-12-01", offered: [], refused: [], held: [] }),
  };
  const ofSafety = holds(FILE_SAFETY_PACKAGE);
  const safety = value(
    startFileSafety({
      store: ofSafety.store,
      keeping: capture.keeping,
      capturing: capture.capturing,
      withholding: capture.withholding,
      raw: capture.rawFiles,
      derived: k.files("derived", FILE_SAFETY_PACKAGE.name),
      keyOf: (files, digest) =>
        files === "derived"
          ? fileKey(k.filesName, files, digest, FILE_SAFETY_PACKAGE.name)
          : fileKey(k.filesName, files, digest),
      scanner: new Proxy(scanner, { get: (of, name) => Reflect.get(of, name) ?? unreachable }) as never,
      ops: ofSafety.ops,
      record: ofSafety.record(),
      scheduler: ofSafety.scheduler,
      secrets: value(bindSecretsPackage(sealed, FILE_SAFETY_PACKAGE.name, [TOOL_KEY])),
      items: ofSafety.items(FILE_SAFETY_ITEMS),
      provenance,
      contribute,
      activeMember,
      figures: null,
      clock,
      randomness,
    }),
  );
  value(registerUseReader(k.recordKernel, useReader(safety)));
  const acquisition = startAcquisitionFamily({
    ...forEach,
    capture,
    safety,
    looks,
    pdf: null,
    ocr: null,
    build: "build-1",
    view,
    contribute,
    position,
    clock,
    randomness,
  });
  // Find's index and what contents do as a reading changes stand in here as doing nothing: nothing is read without them.
  const nothing = (): void => undefined;
  value(registerTextIndex(acquisition.text, { take: nothing, drop: nothing, current: nothing }));
  value(registerReadingListener(acquisition.text, nothing));

  // ---- what fetches on its own, and this package over it ----

  const custody = () => ({ administrators: [actor("ann")], founder: null });
  const { acts, operating } = startStandingActsFamily({
    ...forEach,
    capture,
    acquisition,
    fetching,
    safety,
    provenance,
    looks,
    contribute,
    position,
    owners,
    custody,
    activeMember,
    demandKnown,
    zone,
    clock,
  });
  const ofReadings = holds(FOLLOW_READINGS_PACKAGE);
  const readings = value(
    startFollowReadings({
      store: ofReadings.store,
      ops: ofReadings.ops,
      record: ofReadings.record(),
      scheduler: ofReadings.scheduler,
      fetching,
      capturing: capture.capturing,
      gathering: capture.gathering,
      reviewing: capture.reviewing,
      withholding: capture.withholding,
      safety,
      text: acquisition.text,
      acquiring: acquisition.acquiring,
      provenance,
      looks,
      acts,
      operating,
      entities,
      time,
      view,
      zone,
      contribute,
      position,
      activeProject,
      clock,
      randomness,
    }),
  );
  value(registerRestingReader(capture.withholding, FOLLOW_READINGS_PACKAGE.name, followsResting(readings)));
  const own = holds(FOLLOWING_PACKAGE);
  const start: FollowingStart = {
    readings,
    store: own.store,
    ops: own.ops,
    record: own.record([FOLLOW_BUNDLE]),
    scheduler: own.scheduler,
    work: own.work([FOLLOW_WORK]),
    items: own.items(FOLLOWING_ITEMS),
    fetching,
    capturing: capture.capturing,
    acts,
    entities,
    time,
    norms,
    zone,
    contribute,
    position,
    owners,
    activeMember,
    demandKnown,
    clock,
    randomness,
  };
  const following = value(startFollowing(start));

  return { ...k, pages, suspected, readings, following, norms, capture };
}

/** How a follow reads where a test says nothing else of it. */
export const OPEN_DAILY: FollowSettings = {
  every: "daily",
  page: "as_served",
  access: "open",
  archiveSave: "declined",
};

/** Puts somebody or something in the registry, and answers its id. */
export const entity = async (w: World, kind: string, label: string, aliases: readonly string[] = []): Promise<string> =>
  (await w.done("ann", createEntity, { kind, label, aliases })).entity;

/** Has an address answer a text from now on. */
export const serves = (w: World, address: string, text: string): void =>
  void w.pages.set(address, { type: "text/plain", body: bytesOf(text) });

/** Has an address answer from now on that what it served is gone. */
export const isGone = (w: World, address: string): void =>
  void w.pages.set(address, { type: "text/plain", body: bytesOf("gone"), status: 410 });

/** Has a member capture an address, and answers the document. */
export async function captured(w: World, address: string, text: string, who: Who = "ann"): Promise<string> {
  serves(w, address, text);
  const ended = await w.done(who, captureAddress, {
    address,
    page: "as_served",
    weighing: { classification: "fact", criticality: "supporting" },
    purpose: { question: null, project: null },
    archiveSave: "declined",
    signIn: null,
  });
  if (ended.outcome !== "captured") assert.fail(`not captured: ${JSON.stringify(ended)}`);
  await w.settle();
  return ended.document;
}

/** Has a member give a file they were handed, limited to projects or not, and answers the document. */
export async function given(w: World, text: string, limitedTo: readonly string[] | null = null): Promise<string> {
  const bytes = bytesOf(text);
  const { upload } = await w.done("ann", beginUpload, {
    sha256: sha256(bytes),
    bytes: bytes.length,
    name: "policy.txt",
    mediaType: null,
    arrival: { came: "given", from: "a clerk at the counter", where: null },
    evidence: "document",
    letter: "B",
    weighing: { classification: "fact", criticality: "supporting" },
    purpose: { question: null, project: null },
    limitedTo: limitedTo as readonly Id<string>[] | null,
  });
  await w.done("ann", putUploadPart, { upload, index: 0, bytes });
  const { document } = await w.done("ann", finishUpload, { upload });
  await w.settle();
  return document;
}

/** Declares a policy whose text is a document, and answers its id. */
export async function policy(
  w: World,
  document: string,
  more: {
    readonly who?: Who;
    readonly citation?: string;
    readonly supersedes?: string;
    readonly in?: readonly string[];
    /** Another document its text rests on. */
    readonly also?: string;
    /** The first and the last day it is in force. */
    readonly from?: string;
    readonly until?: string;
  } = {},
): Promise<string> {
  const whole = (document: string) => ({ document, extent: { kind: "document", ref: "whole" } });
  const text = whole(document);
  const on = (day: string | undefined) =>
    day === undefined
      ? { stated: false }
      : { stated: true, date: { value: day, precision: "day", zone: "America/Los_Angeles" }, cites: text };
  const { id } = await w.done(more.who ?? "ann", declareNorm, {
    citation: more.citation ?? "Vehicle Policy 12",
    kind: "policy",
    issuer: { name: "The city" },
    held: { state: "text", text: more.also === undefined ? [text] : [text, whole(more.also)] },
    copy: { declared: "official", saysOfItself: [], currentThrough: null },
    period: { start: on(more.from), end: on(more.until) },
    basis: null,
    supersedes: more.supersedes ?? null,
    reason: "The city must follow it.",
    inquiry: null,
    restrictedTo: more.in ?? null,
    detail: null,
  });
  return id;
}
