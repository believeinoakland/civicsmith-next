// The world of this package's tests: capture's family, file safety, acquisition's family and content started here, so that
// this package and `slice/registers` are among those that forget a document, over the shared starters of all beneath
// them; then `slice/register-list`, `slice/registers` and this package. A source is one of `sources`, which counts what
// it was asked, and `service` what an outside service answers.
import assert from "node:assert/strict";
import type { FileScanner, Verdict } from "@civicsmith/fleet-file-scanner";
import type { RegisterBytes } from "@civicsmith/found-register-files";
import { ATTESTATIONS_PACKAGE, startAttestations } from "@civicsmith/intake-attestations";
import { arrivalsOf, documentFacts, type InformationId } from "@civicsmith/intake-capture";
import { FETCH_PACKAGE, startFetch } from "@civicsmith/intake-fetch";
import {
  FILE_SAFETY_ITEMS,
  FILE_SAFETY_PACKAGE,
  startFileSafety,
  TOOL_KEY,
  useReader,
} from "@civicsmith/intake-file-safety";
import { beginUpload, finishUpload, putUploadPart } from "@civicsmith/intake-gathering";
import { MEMBER_SIGN_INS_PACKAGE, startMemberSignIns } from "@civicsmith/intake-member-sign-ins";
import { registerRegisterFiles, registerTextIndex, textReader } from "@civicsmith/intake-text";
import { registerRestingReader } from "@civicsmith/intake-withholding";
import { bindSecretsPackage } from "@civicsmith/kernel-credentials";
import { type Instant, type Sha256Hex, sha256 } from "@civicsmith/kernel-grammar";
import { registerPassageReader } from "@civicsmith/kernel-passages";
import { registerUseReader } from "@civicsmith/kernel-record";
import { type Actor, fileKey, type PackageDeclaration, type Transaction, transact } from "@civicsmith/kernel-store";
import {
  CONTENT_PACKAGE,
  OBSERVATION,
  passageReader,
  registerRowPlaces,
  startContent,
} from "@civicsmith/slice-content";
import {
  FOLLOW_READINGS_PACKAGE,
  followsResting,
  interestTurns,
  registerInterestSource,
} from "@civicsmith/slice-follow-readings";
import {
  type ListedLimit,
  type ListedRegister,
  nameRegister,
  openRegisterFile,
  REGISTER_LIST_PACKAGE,
  REGISTERS_BUNDLES,
  type RegisterRead,
  type RegisterStated,
  type RegisterWord,
  registerRead,
  startRegisterList,
} from "@civicsmith/slice-register-list";
import {
  arrivingRow,
  type FileToPlace,
  filesRead,
  filterFor,
  keepRows,
  markRows,
  partStands,
  REGISTERS_PACKAGE,
  type ReadingId,
  type Registers,
  type RowArrived,
  type RowFilter,
  type RowsKeptNow,
  type RowToKeep,
  rowPlaces,
  rowsMeeting,
  type StretchCompared,
  setAgainstHeld,
  startRegisters,
} from "@civicsmith/slice-registers";
import { linksTo, registerTextReader } from "@civicsmith/substrate-ties";
import type { CasesEnv } from "@civicsmith/workers-test/cases";
import {
  at,
  world as begin,
  bytesOf,
  keptOf,
  packageName,
  SCHEDULER,
  starter,
  value,
  type World,
} from "@civicsmith/world";
import { credentialsOf } from "@civicsmith/world/kernel-credentials";
import { provenanceOf } from "@civicsmith/world/kernel-provenance";
import { looksOf } from "@civicsmith/world/slice-looks";
import { calendarOf } from "@civicsmith/world/substrate-calendar";
import { entitiesOf } from "@civicsmith/world/substrate-entities";
import { obligationsOf } from "@civicsmith/world/substrate-obligations";
import { normsOf } from "@civicsmith/world/substrate-policies";
import { tiesOf } from "@civicsmith/world/substrate-ties";
import { timeOf } from "@civicsmith/world/substrate-time";
import { ACQUISITION_FAMILY_FORGETTERS, startAcquisitionFamily } from "@civicsmith/world-acquisition";
import { startCaptureFamily } from "@civicsmith/world-capture";
import {
  FOLLOWING_FAMILY_FORGETTERS,
  FOLLOWING_FAMILY_RESTING,
  startFollowingFamily,
} from "@civicsmith/world-following";
import { STANDING_ACTS_FAMILY_FORGETTERS, startStandingActsFamily } from "@civicsmith/world-standing-acts";

import {
  ALERT_KEY,
  interestSource,
  REGISTER_IMPORTS_BUNDLES,
  REGISTER_IMPORTS_PACKAGE,
  REGISTERS_ITEMS,
  type RegisterImports,
  registerImportsResting,
  registerInterestTurns,
  startRegisterImports,
} from "../../contract.ts";
import { workOf } from "./runs.ts";

// Fetch, sign-ins and attestations are started here too, since standing acts give fetch its gate.
const unreachable = async () => ({ ok: false, unanswered: "worker-unreachable" }) as never;
const fetches = starter("fetch", (w) => {
  const own = w.holds(FETCH_PACKAGE);
  const sources: Sources = { at: new Map(), asked: [], service: null };
  const browser = new Proxy({ send: sending(w, sources) } as Record<string, unknown>, {
    get: (target, name) => Reflect.get(target, name) ?? unreachable,
  }) as never;
  const fetching = value(
    startFetch({
      store: own.store,
      ops: own.ops,
      contribute: w.authority.contribute,
      activeMember: w.authority.activeMember,
      memberContributes: w.authority.memberContributes,
      ownHosts: () => ["team.example.org"],
      locale: () => null,
      ownNetwork: unreachable,
      browser,
      settings: { appetitePerMinute: 60 },
      clock: w.clock,
      randomness: {
        fill: (bytes: Uint8Array): void => {
          w.randomness.fill(bytes);
          // Four bytes are a chance drawn, the first the greatest part of it: the gap after a request is then never so
          // short that a case's requests spend the host's allowance, nor that a service with a slow pace of its own
          // is asked again at once where a case has it held off.
          if (bytes.length === 4) bytes[0] = 128;
        },
      },
    }),
  );
  return { fetching, browser, sources };
});
const fetchingOf = (w: World) => fetches(w).fetching;
const signInsOf = starter("sign-ins", (w) => {
  const own = w.holds(MEMBER_SIGN_INS_PACKAGE);
  return value(
    startMemberSignIns({
      store: own.store,
      ops: own.ops,
      scheduler: own.scheduler,
      fetching: fetchingOf(w),
      contribute: w.authority.contribute,
      activeMember: w.authority.activeMember,
      lastDeparture: () => null,
      browser: fetches(w).browser,
      clock: w.clock,
      randomness: w.randomness,
    }),
  );
});
const attestingOf = starter("attestations", (w) => {
  const own = w.holds(ATTESTATIONS_PACKAGE);
  return value(
    startAttestations({
      store: own.store,
      ops: own.ops,
      scheduler: own.scheduler,
      provenance: provenanceOf(w),
      fetching: fetchingOf(w),
      signIns: signInsOf(w),
      activeMember: w.authority.activeMember,
      signingKey: undefined,
      clock: w.clock,
      randomness: w.randomness,
    }),
  );
});
const capture = starter("the capture family", (w) =>
  startCaptureFamily({
    holds: (of) => w.holds(of),
    recordOf: (of, types) => w.holds(of).record(types),
    itemsOf: (of, kinds) => w.holds(of).items(kinds),
    derivedOf: (of) => w.files("derived", of.name),
    captured: w.files("captured"),
    provenance: provenanceOf(w),
    fetching: fetchingOf(w),
    attesting: attestingOf(w),
    signIns: signInsOf(w),
    looks: looksOf(w),
    linksTo: linksTo(tiesOf(w)),
    contribute: w.authority.contribute,
    activeMember: w.authority.activeMember,
    joined: w.authority.joined,
    owners: w.authority.owners,
    everyProject: w.authority.everyProject as never,
    systemOf: () => null,
    systemKnown: () => true,
    demandKnown: w.demandKnown,
    redactor: null,
    largeArchives: null,
    forgetters: [
      FILE_SAFETY_PACKAGE.name,
      ...ACQUISITION_FAMILY_FORGETTERS,
      ...STANDING_ACTS_FAMILY_FORGETTERS,
      ...FOLLOWING_FAMILY_FORGETTERS,
      CONTENT_PACKAGE.name,
      REGISTER_IMPORTS_PACKAGE.name,
      REGISTERS_PACKAGE.name,
    ],
    resting: [...FOLLOWING_FAMILY_RESTING, REGISTER_IMPORTS_PACKAGE.name],
    clock: w.clock,
    randomness: w.randomness,
  }),
);
/** File safety, whose scanner finds every file clean but those in `found`, and answers nothing while `isAway`. */
const safe = starter("file safety", (w) => {
  const own = w.holds(FILE_SAFETY_PACKAGE);
  const family = capture(w);
  const scan = { found: new Set<string>(), isAway: false };
  const scanner = {
    scan: async (targets: readonly { readonly digest: string }[]) =>
      scan.isAway
        ? { ok: false, code: "worker-unreachable", status: null }
        : {
            ok: true,
            verdicts: targets.map(
              ({ digest }) =>
                ({
                  ...(scan.found.has(digest) ? { result: "found", findings: ["Eicar"] } : { result: "clean" }),
                  digest,
                  tool: "clamav",
                  engine: "clamav",
                  engineFamily: ["clamav"],
                  engineVersion: "1.0",
                  signatures: { main: 1, daily: 2, bytecode: 3, published: "2026-12-22T06:00:00.000Z" },
                  definitionsAt: null,
                  scannedAt: at(w.clock.now()),
                  latencyMs: 5,
                  reference: null,
                }) as unknown as Verdict,
            ),
          },
    tools: async () => ({ ok: true, readOn: "2026-12-01", offered: [], refused: [], held: [] }),
  };
  const safety = value(
    startFileSafety({
      store: own.store,
      keeping: family.keeping,
      capturing: family.capturing,
      withholding: family.withholding,
      raw: family.rawFiles,
      derived: w.files("derived", FILE_SAFETY_PACKAGE.name),
      keyOf: (files, digest) =>
        files === "derived"
          ? fileKey(w.filesName, files, digest, FILE_SAFETY_PACKAGE.name)
          : fileKey(w.filesName, files, digest),
      scanner: new Proxy(scanner, {
        get: (target, name) =>
          Reflect.get(target, name) ?? (async () => ({ ok: false, code: "worker-unreachable", status: null })),
      }) as unknown as FileScanner,
      ops: own.ops,
      record: own.record(),
      scheduler: own.scheduler,
      secrets: value(bindSecretsPackage(credentialsOf(w).sealed, FILE_SAFETY_PACKAGE.name, [TOOL_KEY])),
      items: own.items(FILE_SAFETY_ITEMS),
      provenance: provenanceOf(w),
      contribute: w.authority.contribute,
      activeMember: w.authority.activeMember,
      figures: null,
      clock: w.clock,
      randomness: w.randomness,
    }),
  );
  value(registerUseReader(w.recordKernel, useReader(safety)));
  return { safety, scan };
});
const contents = starter("content", (w) => {
  const { reviewing, withholding } = capture(w);
  const { safety } = safe(w);
  const acquisition = startAcquisitionFamily({
    holds: (of) => w.holds(of),
    recordOf: (of, types) => w.holds(of).record(types),
    workOf: (of, kinds) => w.holds(of).work(kinds),
    itemsOf: (of, kinds) => w.holds(of).items(kinds),
    capture: capture(w),
    safety,
    looks: looksOf(w),
    pdf: null,
    ocr: null,
    build: "build-1",
    kept: () => keptOf(w).texts(),
    view: () => w.jurisdiction().view,
    contribute: w.authority.contribute,
    position: w.authority.position,
    clock: w.clock,
    randomness: w.randomness,
  });
  const { text, acquiring } = acquisition;
  value(registerTextReader(tiesOf(w), textReader(text)));
  const nothing = (): void => undefined;
  value(registerTextIndex(text, { take: nothing, drop: nothing, current: nothing }));
  const own = w.holds(CONTENT_PACKAGE);
  const started = value(
    startContent({
      store: own.store,
      reviewing,
      withholding,
      safety,
      text,
      acquiring,
      provenance: provenanceOf(w),
      ops: own.ops,
      work: own.work([]),
      record: own.record([OBSERVATION]),
      contribute: w.authority.contribute,
      position: w.authority.position,
      activeMember: w.authority.activeMember,
      owners: w.authority.owners,
      ties: tiesOf(w),
      jurisdiction: w.jurisdiction,
      demandKnown: w.demandKnown,
      clock: w.clock,
      randomness: w.randomness,
    }),
  );
  value(registerPassageReader(w.recordKernel, passageReader(started)));
  return { contents: started, text, acquisition };
});
const standing = starter("standing acts", (w) =>
  startStandingActsFamily({
    holds: (of) => w.holds(of),
    recordOf: (of, types) => w.holds(of).record(types),
    workOf: (of, kinds) => w.holds(of).work(kinds),
    itemsOf: (of, kinds) => w.holds(of).items(kinds),
    capture: capture(w),
    acquisition: contents(w).acquisition,
    fetching: fetchingOf(w),
    safety: safe(w).safety,
    provenance: provenanceOf(w),
    looks: looksOf(w),
    contribute: w.authority.contribute,
    position: w.authority.position,
    owners: w.authority.owners,
    custody: (() => false) as never,
    activeMember: w.authority.activeMember,
    demandKnown: w.demandKnown,
    zone: () => null,
    clock: w.clock,
  }),
);
const follows = starter("following", (w) => {
  const family = startFollowingFamily({
    holds: (of) => w.holds(of),
    recordOf: (of, types) => w.holds(of).record(types),
    workOf: (of, kinds) => w.holds(of).work(kinds),
    itemsOf: (of, kinds) => w.holds(of).items(kinds),
    capture: capture(w),
    acquisition: contents(w).acquisition,
    standingActs: standing(w),
    fetching: fetchingOf(w),
    safety: safe(w).safety,
    provenance: provenanceOf(w),
    looks: looksOf(w),
    entities: entitiesOf(w),
    time: timeOf(w),
    calendar: calendarOf(w),
    norms: normsOf(w),
    obligations: obligationsOf(w),
    view: () => w.jurisdiction().view,
    zone: () => null,
    contribute: w.authority.contribute,
    position: w.authority.position,
    joined: w.authority.joined,
    owners: w.authority.owners,
    activeProject: w.authority.activeProject,
    custody: (() => false) as never,
    activeMember: w.authority.activeMember,
    demandKnown: w.demandKnown,
    clock: w.clock,
    randomness: w.randomness,
  });
  value(registerRestingReader(capture(w).withholding, FOLLOW_READINGS_PACKAGE.name, followsResting(family.readings)));
  return family;
});
const lists = starter("the list of registers", (w) => {
  const own = w.holds(REGISTER_LIST_PACKAGE);
  const profiles = {
    registers: [] as readonly ListedRegister[],
    limits: [] as readonly ListedLimit[],
    words: [] as readonly RegisterWord[],
    isPlaceless: false,
  };
  const { capturing, reviewing } = capture(w);
  const list = value(
    startRegisterList({
      store: own.store,
      ops: own.ops,
      record: own.record(REGISTERS_BUNDLES),
      fetching: fetchingOf(w),
      capturing,
      reviewing,
      safety: safe(w).safety,
      time: timeOf(w),
      view: () => w.jurisdiction().view,
      listed: () => profiles,
      contribute: w.authority.contribute,
      clock: w.clock,
      randomness: w.randomness,
    }),
  );
  return { list, profiles };
});
/** The team's profiles as this package reads them, without what `profilesOf` hides of where addresses are. */
const viewOf = (w: World) => {
  const { view } = w.jurisdiction();
  return lists(w).profiles.isPlaceless ? { ...view, localities: undefined } : view;
};
/** What each address, or each of a host, serves, or that it fails: its bytes, and the entity tag by which it is asked for the rest; when it
 *  was last changed, which a source tells with the whole alone; that its size isn't told; and `breaks`, after how many
 *  bytes each next answer breaks off, an error of the source's own where that is none. */
type Source = {
  body: string;
  etag?: string;
  fails?: boolean;
  size?: number;
  modified?: string;
  type?: string;
  unsized?: boolean;
  breaks?: number[];
};
/** What an outside service answers a request by its address and the key it came with. */
type Service = (address: string, key: string) => { readonly status: number; readonly body: unknown } | null;
export type Sources = {
  readonly at: Map<string, Source>;
  readonly asked: { address: string; from: number }[];
  service: Service | null;
};
type Asked = {
  readonly address: string;
  readonly headers?: readonly { readonly name: string; readonly value: string }[];
};
const sending =
  (w: World, sources: Sources) =>
  async ({ address, headers = [] }: Asked) => {
    const source = sources.at.get(address) ?? sources.at.get(new URL(address).host);
    const range = headers.find(({ name }) => name.toLowerCase() === "range")?.value;
    const from = range === undefined ? 0 : Number(/bytes=(\d+)-/.exec(range)?.[1] ?? 0);
    sources.asked.push({ address, from });
    const key = headers.find(({ name }) => name.toLowerCase() === "authorization")?.value;
    if (key !== undefined) {
      const answer = sources.service?.(address, key) ?? null;
      if (answer === null) return { ok: false, code: "unreachable" };
      const body = new Response(JSON.stringify(answer.body)).body;
      return { ok: true, status: answer.status, headers: [], body, at: at(w.clock.now()) };
    }
    const breaksAt = source?.breaks?.shift();
    if (source === undefined || source.fails === true) return { ok: false, code: "unreachable" };
    if (breaksAt === 0) return { ok: true, status: 500, headers: [], body: null, at: at(w.clock.now()) };
    const unless = headers.find(({ name }) => name.toLowerCase() === "if-none-match")?.value;
    if (unless !== undefined && unless === source.etag) {
      const headers = [{ name: "etag", value: unless }];
      return { ok: true, status: 304, headers, body: null, at: at(w.clock.now()) };
    }
    const body = bytesOf(source.body);
    const told = [
      { name: "content-type", value: source.type ?? "text/csv" },
      { name: "accept-ranges", value: "bytes" },
      ...(source.unsized === true
        ? []
        : [{ name: "content-length", value: String((source.size ?? body.length) - from) }]),
      ...(source.modified === undefined || from > 0 ? [] : [{ name: "last-modified", value: source.modified }]),
      ...(source.etag === undefined ? [] : [{ name: "etag", value: source.etag }]),
      ...(from === 0 ? [] : [{ name: "content-range", value: `bytes ${from}-${body.length - 1}/${body.length}` }]),
    ];
    // In pieces, as a network gives them, each once the one before was taken.
    const end = Math.min(body.length, from + (breaksAt ?? body.length));
    let next = from;
    const pieces = new ReadableStream<Uint8Array>({
      pull(controller) {
        if (next < end) {
          controller.enqueue(body.subarray(next, Math.min(end, next + 65_536)));
          next += 65_536;
        } else if (breaksAt === undefined) controller.close();
        else controller.error(new Error("broken off"));
      },
    });
    return { ok: true, status: from === 0 ? 200 : 206, headers: told, body: pieces, at: at(w.clock.now()) };
  };
const started = starter("slice-registers", (w) => {
  const own = w.holds(REGISTERS_PACKAGE);
  const { capturing, gathering, reviewing, withholding } = capture(w);
  const registers = value(
    startRegisters({
      store: own.store,
      derived: w.files("derived", REGISTERS_PACKAGE.name),
      ops: own.ops,
      record: own.record(),
      scheduler: own.scheduler,
      list: lists(w).list,
      capturing,
      gathering,
      reviewing,
      withholding,
      text: contents(w).text,
      safety: safe(w).safety,
      contents: contents(w).contents,
      entities: entitiesOf(w),
      view: () => viewOf(w),
      zone: () => null,
      contribute: w.authority.contribute,
      demandKnown: w.demandKnown,
      clock: w.clock,
      randomness: w.randomness,
    }),
  );
  // As the composition root does: a kept file is never read into the text of the record, and its rows can be cited.
  const places = rowPlaces(registers);
  value(registerRowPlaces(contents(w).contents, places));
  value(registerRegisterFiles(contents(w).text, places.holds, filesRead(registers)));
  const mine = w.holds(REGISTER_IMPORTS_PACKAGE);
  const importing = value(
    startRegisterImports({
      store: mine.store,
      derived: w.files("derived", REGISTER_IMPORTS_PACKAGE.name),
      ops: mine.ops,
      record: mine.record(REGISTER_IMPORTS_BUNDLES),
      scheduler: mine.scheduler,
      work: workOf(w),
      items: mine.items(REGISTERS_ITEMS),
      secrets: value(bindSecretsPackage(credentialsOf(w).sealed, REGISTER_IMPORTS_PACKAGE.name, [ALERT_KEY])),
      registers,
      list: lists(w).list,
      fetching: fetchingOf(w),
      capturing,
      reviewing,
      withholding,
      text: contents(w).text,
      safety: safe(w).safety,
      provenance: provenanceOf(w),
      looks: looksOf(w),
      acts: standing(w).acts,
      following: follows(w).following,
      entities: entitiesOf(w),
      view: () => viewOf(w),
      zone: () => null,
      contribute: w.authority.contribute,
      position: w.authority.position,
      joined: w.authority.joined,
      owners: w.authority.owners,
      activeProject: w.authority.activeProject,
      hidden: w.authority.hidden,
      activeMember: w.authority.activeMember,
      demandKnown: w.demandKnown,
      clock: w.clock,
      randomness: w.randomness,
    }),
  );
  const { readings } = follows(w);
  value(registerInterestSource(readings, interestSource(importing)));
  value(registerInterestTurns(importing, interestTurns(readings)));
  value(registerRestingReader(withholding, REGISTER_IMPORTS_PACKAGE.name, registerImportsResting(importing)));
  return { registers, importing, sources: fetches(w).sources };
});

export const registersOf = (w: World): Registers => started(w).registers;
export const importingOf = (w: World): RegisterImports => started(w).importing;
export const sourcesOf = (w: World): Sources => started(w).sources;
export const looks = (w: World) => looksOf(w);
export const listOf = (w: World) => lists(w).list;
export const profilesOf = (w: World) => lists(w).profiles;
export const captureOf = (w: World) => capture(w);
export const contentsOf = (w: World) => contents(w).contents;
export const followsOf = (w: World) => follows(w);
export const entitiesIn = (w: World) => entitiesOf(w);
export const scannerOf = (w: World) => safe(w).scan;

/** The package of whoever reads imports, whose transaction a stretch is marked in. */
const READER: PackageDeclaration<"corpus"> = {
  name: packageName("registers-reader"),
  scope: "corpus",
  tables: [],
  idKinds: [],
  dependsOn: [],
};
export function world(state: DurableObjectState, env: CasesEnv) {
  const w = begin(state, env);
  started(w);
  w.holds(READER).store;
  return w;
}
const EVENT = { producedBy: { component: READER.name, version: "0.1.0" }, actor: "ann" as Actor };
/** Runs work in one transaction of the reader's own. */
export const inOne = <T>(w: World, work: (tx: Transaction) => T): T =>
  value(transact(w.holds(READER).store, EVENT, (tx) => ({ ok: true, value: work(tx) })) as never);

// ---- a register, and files of it read ----

const RECORDS = "https://records.example.gov";
export const EVERY: RowFilter = {
  names: null,
  organizations: null,
  identifiers: null,
  amount: null,
  days: null,
  places: null,
  entryKinds: null,
};
type Read = NonNullable<RegisterStated["read"]>;
export const COLUMNS: Read["columns"] = [
  { heading: "Contributor", role: { holds: "name", part: null } },
  { heading: "Amount", role: { holds: "amount", currency: "CAD" } },
  { heading: "Filing ID", role: { holds: "identifier", is: "other", space: null } },
];
/** Has a member name a register of contributions, known by their filing's number, and answers how it is read. */
export async function named(w: World, read: Partial<Read> = {}, listedAt = "campaign"): Promise<RegisterRead> {
  const { register } = await w.done("ann", nameRegister, {
    kind: "campaign_finance",
    name: "Port Ellery campaign contributions",
    source: "City Clerk",
    address: `${RECORDS}/${listedAt}`,
    access: "open",
    useLimit: null,
    read: {
      files: [{ name: "contributions", address: `${RECORDS}/contributions.csv`, inside: null }],
      form: { as: "delimited", encoding: null, delimiter: "comma", headings: { stand: "first_row" } },
      columns: COLUMNS,
      key: ["Filing ID"],
      ...read,
    },
  });
  return value(registerRead(listOf(w), register));
}
export const PART = "contributions";
/** Has the profiles list a register, known by some columns of those it keeps, and answers how it is read. */
export function listed(w: World, keyed: readonly string[], columns: Read["columns"] = COLUMNS): RegisterRead {
  const register = {
    key: "ellery",
    kind: "campaign_finance",
    name: "Contributions",
    source: "City Clerk",
    address: `${RECORDS}/campaign`,
    access: "open",
    basis: "b",
    read: "2026-01-05T00:00:00Z",
    files: [{ name: PART, address: `${RECORDS}/contributions.csv`, inside: null, bytes: null, rows: null }],
    form: { as: "delimited", encoding: null, delimiter: "comma", headings: { stand: "first_row" } },
    columns: columns.map((column) => ({ ...column, keeps: true })),
    keyed,
    limit: null,
    answers: [],
    rowsFor: [],
  };
  profilesOf(w).registers = [register as unknown as ListedRegister];
  return value(registerRead(listOf(w), "ellery"));
}
const yearOf = (year: number) =>
  ({
    covers: "period",
    period: { unit: "year", start: `${year}-01-01`, end: `${year}-12-31` },
  }) as const;
/** A day, or a month where no day is given. */
export const dayOf = (day: string) =>
  ({ value: day, precision: day.length === 10 ? "day" : "edtf", zone: "UTC" }) as const;
export type Given = {
  readonly filter?: RowFilter;
  readonly speaks?: FileToPlace["speaks"];
  readonly year?: number;
  /** The day the file states of itself; with none the source gives it here, now. */
  readonly on?: string | null;
  readonly document?: InformationId;
  readonly standing?: FileToPlace["standing"]["standing"];
  readonly reason?: string;
  /** Rows are held whose reading a test stops: nothing of them is kept. */
  readonly keeps?: boolean;
  /** Something was left out of it as it arrived. */
  readonly cut?: boolean;
};
let readings = 0;
export type Reading = {
  readonly reading: ReadingId;
  readonly file: FileToPlace;
  readonly compared: StretchCompared;
  readonly kept: RowsKeptNow | null;
  readonly keep: Parameters<typeof keepRows>[2];
};
/** Reads one file as an import's reading does: its rows arrive, are set against what is held, marked and kept. Time
 *  passes before it, so that no two readings are of one moment. */
export async function reads(w: World, read: RegisterRead, csv: string, given: Given = {}): Promise<Reading> {
  const { speaks = "whole", year = 2024, on, standing = "undetermined", keeps = true } = given;
  // What this program didn't read at its source is a document of the record.
  const document = given.document ?? (on === undefined ? null : await brought(w, csv));
  w.clock.advance(1000);
  const registers = registersOf(w);
  const filter = value(filterFor(registers, read, given.filter ?? EVERY));
  readings += 1;
  const reading = `reading-${readings}` as ReadingId;
  const body = bytesOf(csv);
  const now = at(w.clock.now()) as Instant;
  const isServed = document === null;
  const file: FileToPlace = {
    from: {
      document,
      arrival: document === null ? null : (arrivalsOf(capture(w).capturing, document)[0]?.arrival ?? null),
      address: isServed ? `${RECORDS}/contributions.csv` : null,
      came: "served",
      at: now,
      changed: on ?? null,
      cut: given.cut ?? false,
      inside: null,
      bytes: body.length,
      sha256: sha256(body) as Sha256Hex,
      of: speaks === "answer" ? "answer" : "file",
    },
    data: { part: PART, covers: yearOf(year) },
    confirmed: { by: "ann" as Actor, at: now },
    dated: isServed
      ? { dated: "served", on: now }
      : on === null
        ? { dated: "undetermined" }
        : { dated: "stated", on: dayOf(on ?? ""), words: on ?? "" },
    standing: { standing, words: standing === "undetermined" ? null : standing, passage: null, by: null },
    reason: given.reason === undefined ? null : { reason: given.reason, by: "ann" as Actor, at: now },
    speaks,
    listed: now,
  };
  assert.ok(partStands(registers, read, PART, file.from), "the part's rows can't be compared yet");
  const covered = (await rowsMeeting(registers, read, file.data, filter, null, 2000)).rows;
  const arrived = await arrive(w, read, filter, body);
  const listed = new Set(covered.map(({ known }) => known));
  const came = arrived.filter((row) => row.wanted === true || listed.has(row.known));
  // A line that was dropped tells no more than that a key stands on it too.
  const met = new Set(came.map(({ known }) => known));
  const dropped = arrived.filter((row) => !came.includes(row) && met.has(row.known)).map(({ known }) => known);
  const ctx = await w.as(SCHEDULER);
  const stretch = { read, file, after: null, upTo: null, came, dropped, covered };
  const compared = await setAgainstHeld(registers, ctx, stretch);
  inOne(w, (tx) => value(markRows(registers, tx, ctx, reading, compared)));
  // Rows of a file that lost its place by this one are moved first, by `register-rows`.
  if (partStands(registers, read, PART, file.from) === null) await w.settle();
  const keep = keepOf(read, reading, file, compared.keep);
  const kept = keeps && compared.keep.length > 0 ? value(await keepRows(registers, ctx, keep, () => undefined)) : null;
  await w.settle();
  return { reading, file, compared, kept, keep };
}
export const keepOf = (
  read: RegisterRead,
  reading: ReadingId,
  source: FileToPlace,
  keep: readonly RowToKeep[],
): Parameters<typeof keepRows>[2] => ({
  read,
  reading,
  file: 1,
  source,
  fetch:
    source.from.address === null
      ? null
      : {
          retrievedFrom: source.from.address,
          onBehalfOf: "ann" as Actor,
          directedBy: { directed: "act", kind: "register", act: "RIMP-1" as never },
          signedInAs: null,
        },
  servedBy: source.from.address === null ? null : "records.example.gov",
  by: "ann" as Actor,
  rows: async function* () {
    yield* keep;
  },
});
/** The rows of a file as they are taken, in the order they are compared in. */
export async function arrive(w: World, read: RegisterRead, filter: RowFilter, body: Uint8Array) {
  const bytes: RegisterBytes = {
    size: body.length,
    from: async function* (offset) {
      yield body.subarray(offset);
    },
  };
  const opened = value(await openRegisterFile(listOf(w), read, PART, bytes, null, null));
  const { rows } = value(await opened.stretch(null, 1_000_000));
  const taken = rows.flatMap((row) => {
    const one = arrivingRow(registersOf(w), read, filter, opened.told, row);
    return one.ok ? [one.value] : [];
  });
  return [...taken].sort((a: RowArrived, b: RowArrived) => (a.known < b.known ? -1 : a.known > b.known ? 1 : 0));
}
/** Has a member bring in a file as a document of the record, once it is released. */
export async function brought(
  w: World,
  text: string,
  limitedTo: readonly string[] | null = null,
  name = "contributions.csv",
): Promise<InformationId> {
  const bytes = bytesOf(text);
  const { upload } = await w.done("ann", beginUpload, {
    sha256: sha256(bytes),
    bytes: bytes.length,
    name,
    mediaType: null,
    arrival: { came: "given", from: "a clerk at the counter", where: null },
    evidence: "document",
    letter: "B",
    weighing: { classification: "fact", criticality: "supporting" },
    purpose: { question: null, project: null },
    limitedTo: limitedTo as never,
  });
  await w.done("ann", putUploadPart, { upload, index: 0, bytes });
  const { document } = await w.done("ann", finishUpload, { upload });
  await w.settle();
  assert.ok(documentFacts(capture(w).capturing, [document])[0]);
  return document;
}
