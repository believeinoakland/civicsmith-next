// A sound case with real bytes and real signatures, the parts it is packed in, and what the tests change in it.
import assert from "node:assert/strict";
import { createHash, generateKeyPairSync, sign as signBytes, webcrypto } from "node:crypto";
import { crc32, deflateSync } from "node:zlib";
import { evaluate, type Figure, type Recipe, type TableInput } from "@civicsmith/found-calc";
import { writeSpreadsheet } from "@civicsmith/found-formats";
import { contentAddress, type Extent, readExtent } from "@civicsmith/found-passages";
import type { ActNamed } from "@civicsmith/found-rule-questions";
import {
  armorDeviceAnswer,
  captureAccountStatement,
  caseRatifyStatement,
  deviceChallenge,
  deviceKeyOf,
  NS_RATIFY,
  normalizeKey,
  ratifyStatement,
  type SshPublicKey,
  stateTogether,
} from "@civicsmith/found-signatures";
import {
  canonicalJson,
  type Id,
  type Instant,
  type JsonValue,
  parseInstant,
  parseTeamSlug,
  type Sha256Hex,
  sha256,
} from "@civicsmith/kernel-grammar";
import { freezeStrength, gradeFinding, readLegTarget } from "@civicsmith/slice-basis";
import {
  CASE_FORMAT,
  type CaseDocument,
  CHECKS_VERSION,
  chainFacts,
  type LensStatement,
  lensFingerprint,
  type Sentence,
  writeCaseDocument,
  writeCompleteEdition,
  writeFinding,
} from "@civicsmith/slice-case-document";
import {
  actCalled,
  type CaseDay,
  type CaseLeg,
  type CaseLegFacts,
  type ChainFinding,
  type CitedPassage,
  calculationKey,
  calculationResults,
  type EarlierTimestamp,
  type Material,
  type NamedSource,
  pixelsDigest,
  type RecipeCalculation,
  type UnnamedSource,
  type WorkbookCalculation,
  writeCalculationInput,
} from "@civicsmith/slice-case-facts";
import {
  type CaseFileEntry,
  caseFilePath,
  MANIFEST_PATH,
  type Manifest,
  type ManifestFile,
  partDigest,
  writeExtractedText,
  writeManifest,
} from "@civicsmith/slice-case-judging";
import {
  type CaseCheck,
  type CheckOptions,
  checkCaseFile,
  type FindingCheck,
  type OpenCaseFile,
  openCaseFile,
} from "../contract.ts";

export const utf8 = (text: string): Uint8Array => new TextEncoder().encode(text);
export const digest = (bytes: Uint8Array | string): Sha256Hex => sha256(bytes);
export function instant(text = "2026-09-01T10:00:00Z"): Instant {
  const read = parseInstant(text);
  assert.ok(read.ok);
  return read.value;
}

// ---- keys and signatures ----

const u32 = (n: number): Uint8Array => Uint8Array.from([n >>> 24, (n >>> 16) & 255, (n >>> 8) & 255, n & 255]);
const wire = (value: string | Uint8Array): Uint8Array => {
  const bytes = typeof value === "string" ? utf8(value) : value;
  return Buffer.concat([u32(bytes.length), bytes]);
};

export type Signer = {
  readonly key: SshPublicKey;
  readonly sign: (statement: Uint8Array, namespace?: string) => Promise<string>;
};
/** A throwaway key, and a signer written from PROTOCOL.sshsig. */
export async function signer(): Promise<Signer> {
  const pair = (await webcrypto.subtle.generateKey({ name: "Ed25519" }, true, [
    "sign",
    "verify",
  ])) as webcrypto.CryptoKeyPair;
  const raw = new Uint8Array(await webcrypto.subtle.exportKey("raw", pair.publicKey));
  const blob = Buffer.concat([wire("ssh-ed25519"), wire(raw)]);
  const key = normalizeKey(blob.toString("base64"));
  assert.ok(key);
  return {
    key,
    sign: async (statement, namespace = NS_RATIFY) => {
      const hash = new Uint8Array(await webcrypto.subtle.digest("SHA-512", statement));
      const head = [wire(namespace), wire(""), wire("sha512")];
      const signed = Buffer.concat([utf8("SSHSIG"), ...head, wire(hash)]);
      const made = new Uint8Array(await webcrypto.subtle.sign("Ed25519", pair.privateKey, signed));
      const whole = Buffer.concat([
        utf8("SSHSIG"),
        u32(1),
        wire(blob),
        ...head,
        wire(Buffer.concat([wire("ssh-ed25519"), wire(made)])),
      ]);
      const lines = whole.toString("base64").replace(/(.{70})/g, "$1\n");
      return `-----BEGIN SSH SIGNATURE-----\n${lines}\n-----END SSH SIGNATURE-----\n`;
    },
  };
}
/** A device with a throwaway key made for a team's address, which answers as a browser gives its answer. */
export function device(address: string): Signer {
  const { publicKey, privateKey } = generateKeyPairSync("ec", { namedCurve: "P-256" });
  const key = deviceKeyOf(new Uint8Array(publicKey.export({ type: "spki", format: "der" })), address);
  assert.ok(key);
  const sha = (bytes: Uint8Array) => createHash("sha256").update(bytes).digest();
  return {
    key,
    sign: async (statement) => {
      const challenge = Buffer.from(await deviceChallenge(statement, NS_RATIFY)).toString("base64url");
      const origin = `https://${address}`;
      const clientDataJSON = utf8(JSON.stringify({ type: "webauthn.get", challenge, origin, crossOrigin: false }));
      const authenticatorData = Buffer.concat([sha(utf8(address)), Uint8Array.of(0x05), u32(1)]);
      const signature = signBytes("sha256", Buffer.concat([authenticatorData, sha(clientDataJSON)]), privateKey);
      const made = armorDeviceAnswer(key, NS_RATIFY, { clientDataJSON, authenticatorData, signature });
      assert.ok(made.ok);
      return made.armored;
    },
  };
}
export const OWNER = await signer();
export const ANA_KEY = await signer();
export const STRANGER = await signer();

// ---- archives ----

export type Member = {
  readonly name: string | Uint8Array;
  readonly bytes: Uint8Array;
  readonly crc?: number;
  /** What an archive may say of an entry that keeps it from being cut out. */
  readonly is?: "encrypted" | "symlink" | "ambiguous" | "inflated";
};
const le = (value: number, size: 2 | 4): number[] =>
  Array.from({ length: size }, (_, n) => Math.floor(value / 2 ** (8 * n)) & 255);
/** A ZIP archive with nothing compressed. A member's checksum may be given wrong, as a damaged download has it. */
export function zip(members: readonly Member[]): Uint8Array {
  const out: Uint8Array[] = [];
  const directory: Uint8Array[] = [];
  let at = 0;
  const push = (bytes: Uint8Array): void => {
    out.push(bytes);
    at += bytes.length;
  };
  for (const { name, bytes, crc, is } of members) {
    const named = typeof name === "string" ? utf8(name) : name;
    const facts = [
      ...[
        ...le(20, 2),
        ...le(is === "encrypted" ? 0x0801 : 0x0800, 2),
        ...le(is === "inflated" ? 8 : 0, 2),
        ...le(0, 2),
        ...le(0x21, 2),
      ],
      ...[...le(crc ?? crc32(bytes), 4), ...le(bytes.length, 4)],
      ...[...le(is === "inflated" ? 1 << 30 : bytes.length, 4), ...le(named.length, 2)],
      ...le(0, 2),
    ];
    directory.push(
      Uint8Array.from([
        ...[
          0x50,
          0x4b,
          1,
          2,
          ...le(is === "symlink" ? 0x0314 : 20, 2),
          ...facts,
          ...le(0, 2),
          ...le(0, 2),
          ...le(0, 2),
        ],
        ...le(is === "symlink" ? 0o120777 * 65536 : 0, 4),
        ...le(at, 4),
        ...named,
      ]),
    );
    const local = is === "ambiguous" ? [...le(20, 2), ...le(0x0801, 2), ...facts.slice(4)] : facts;
    push(Uint8Array.from([0x50, 0x4b, 3, 4, ...local, ...named]));
    push(bytes);
  }
  const start = at;
  for (const one of directory) push(one);
  const size = at - start;
  push(
    Uint8Array.from([
      ...[0x50, 0x4b, 5, 6, 0, 0, 0, 0, ...le(members.length, 2), ...le(members.length, 2)],
      ...[...le(size, 4), ...le(start, 4), 0, 0],
    ]),
  );
  return Buffer.concat(out);
}

// ---- the evidence ----

export const extent = (value: unknown): Extent => {
  const read = readExtent(value);
  assert.ok(read.ok);
  return read.extent;
};
export const PAGE_3 = extent({ kind: "pdf-page", ref: "page 4", page: 3 });
export const target = <K extends CaseLeg["target"]["kind"]>(value: { kind: K } & Record<string, unknown>) => {
  const read = readLegTarget(value);
  if (!read.ok) assert.fail(`refused with ${read.code} at ${read.field}`);
  return read.value as Extract<CaseLeg["target"], { kind: K }>;
};

/** Bytes by their digest, whichever file of the case they are. */
export type Store = Map<Sha256Hex, Uint8Array>;
export const evidence: Store = new Map();
export const keep = (bytes: Uint8Array | string): Sha256Hex => {
  const held = typeof bytes === "string" ? utf8(bytes) : bytes;
  const sha = digest(held);
  evidence.set(sha, held);
  return sha;
};

export const APPROVED = "The Board approved the lease on March 3, 2024, for $4,200.";
export const SIGNED = "Signed for the Port of Oakland.";
export const MINUTES = keep("%PDF the minutes");
export const MINUTES_TEXT = keep(writeExtractedText([{ extent: PAGE_3, text: `Item 7. ${APPROVED} Adjourned.` }]));
export const LEASE = keep("%PDF the lease");
export const LEASE_TEXT = keep(writeExtractedText([{ extent: PAGE_3, text: SIGNED }]));

/** A PNG of that size, each pixel the red, green and blue given; `note` is written beside the picture. An interlaced one says so
 *  alone: its samples are never reached. */
export function png(width: number, height: number, rgb: readonly number[], note = "", interlaced = 0): Uint8Array {
  const chunk = (type: string, body: Uint8Array): Uint8Array => {
    const named = Buffer.concat([utf8(type), body]);
    return Buffer.concat([u32(body.length), named, u32(crc32(named))]);
  };
  const row = [0, ...Array.from({ length: width }, () => rgb).flat()];
  return Buffer.concat([
    Uint8Array.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]),
    chunk("IHDR", Uint8Array.from([...u32(width), ...u32(height), 8, 2, 0, 0, interlaced])),
    ...(note === "" ? [] : [chunk("tEXt", utf8(`Comment\0${note}`))]),
    chunk("IDAT", deflateSync(Uint8Array.from(Array.from({ length: height }, () => row).flat()))),
    chunk("IEND", new Uint8Array()),
  ]);
}
export const GATE = [200, 40, 10] as const;
export const PHOTO = digest("the photo as it was taken");
export const PHOTO_COPY = keep(png(4, 3, GATE));
export const PIXELS = pixelsDigest(4, 3, Uint8Array.from(Array.from({ length: 12 }, () => GATE).flat()));

/** The token of an authority over a digest, stating a time, unsigned. */
export function tokenOver(over: string, time: string): Uint8Array {
  const tlv = (tag: number, ...parts: readonly (Uint8Array | readonly number[])[]): Uint8Array => {
    const body = Buffer.concat(parts.map((part) => Uint8Array.from(part)));
    const length = body.length < 0x80 ? [body.length] : [0x82, body.length >> 8, body.length & 255];
    return Uint8Array.from([tag, ...length, ...body]);
  };
  const info = tlv(
    0x30,
    tlv(0x02, [1]),
    tlv(0x06, [0x2a]),
    tlv(
      0x30,
      tlv(0x30, tlv(0x06, [0x60, 0x86, 0x48, 0x01, 0x65, 0x03, 0x04, 0x02, 0x01])),
      tlv(0x04, Buffer.from(over, "hex")),
    ),
    tlv(0x02, [5]),
    tlv(0x18, utf8(time)),
  );
  const content = tlv(
    0x30,
    tlv(0x06, [0x2a, 0x86, 0x48, 0x86, 0xf7, 0x0d, 0x01, 0x09, 0x10, 0x01, 0x04]),
    tlv(0xa0, tlv(0x04, info)),
  );
  return tlv(
    0x30,
    tlv(0x06, [0x2a, 0x86, 0x48, 0x86, 0xf7, 0x0d, 0x01, 0x07, 0x02]),
    tlv(0xa0, tlv(0x30, tlv(0x02, [3]), tlv(0x31), content)),
  );
}
export const TOKEN = keep(tokenOver(MINUTES, "20240304090500.414Z"));

export const passage = (capture: Sha256Hex, quoted: string, over: Partial<CitedPassage> = {}): CitedPassage => {
  const made = { capture, extent: PAGE_3, chain: null, quoted, ...over };
  return { ...made, address: over.address ?? contentAddress(made.capture, made.extent, made.chain, sha256) };
};
export const facts = (over: Partial<CaseLegFacts> = {}): CaseLegFacts => ({
  own: { capture: [{ kind: "document_capture", letter: "B" }], connection: [{ kind: "edge", letter: "B" }] },
  hunch: false,
  independentOf: [],
  applied: [],
  ...over,
});
type ContentLeg = Extract<CaseLeg, { passages: unknown }>;
export const leg = (
  capture: Sha256Hex,
  document: string,
  quoted: string,
  over: Partial<Pick<ContentLeg, "role" | "ground" | "facts" | "passages">> = {},
): ContentLeg => {
  const passages = over.passages ?? [passage(capture, quoted)];
  return {
    role: "supports",
    ground: null,
    facts: facts(),
    version: { capture },
    ...over,
    passages,
    target: target({ kind: "content", document, address: (passages[0] as CitedPassage).address }),
  };
};
export const legOn = (inquiry: Id<"INQ">, over: Partial<CaseLeg> = {}): CaseLeg =>
  ({
    role: "supports",
    ground: null,
    facts: facts({ own: { capture: [], connection: [{ kind: "edge", letter: "B" }] } }),
    target: target({ kind: "inquiry", inquiry }),
    ...over,
  }) as CaseLeg;

export const MINUTES_ID = "INFO-2026-2b8d4k6m9p3r5t7w";
export const LEASE_ID = "INFO-2026-0002-port-lease";
export const PHOTO_ID = "INFO-2026-0003-gate-photo";
export const ANA = { level: "name", name: "ana-ruiz" } as const;
const NO_ARCHIVE = "The page takes no archive";
type Document = Extract<Material, { readonly source: NamedSource }>;
export const material = (sha: Sha256Hex, id: string, over: Partial<Document> = {}): Material =>
  ({
    is: "document",
    sha256: sha,
    document: id as Id<string>,
    title: "Minutes of the Port Board",
    text: null,
    custody: [{ who: { named: "City Clerk" }, did: "published it", at: instant("2024-03-04T09:00:00Z") }],
    travels: { as: "whole", container: null },
    author: { named: "City Clerk" },
    source: { named: "Port of Oakland", basis: "published_it" },
    origin: `https://example.org/${id}`,
    ...("earlierTimestamp" in over ? {} : { cutFromServed: false }),
    archivedCopy: null,
    attestations: [{ by: "project", at: instant() }],
    selfAttested: (["timestamp", "archive"] as const).every((wanted) =>
      over.attestations?.some(({ by }) => by === wanted),
    )
      ? null
      : { by: ANA, at: instant(), reason: NO_ARCHIVE },
    captureGrade: "B",
    releases: [],
    sealed: false,
    ...over,
  }) as Material;
export const minutes = (over: Partial<Document> = {}): Material =>
  material(MINUTES, MINUTES_ID, {
    text: MINUTES_TEXT,
    attestations: [
      { by: "project", at: instant() },
      { by: "timestamp", authority: "An authority", at: instant("2024-03-04T09:05:00Z"), token: TOKEN },
    ],
    ...over,
  });
/** The kept file of a register's rows, which travels as the extract of the one row `rowLeg` cites. */
export const REGISTER = digest("the kept rows of a register");
export const REGISTER_FILE = digest("the register's file");
export const rowLeg = (quoted = "PORT PIER LLC | $2,500.00"): CaseLeg =>
  leg(REGISTER, "INFO-2026-0007-kept-rows", quoted);
export const registerRow = (): Material =>
  material(REGISTER, "INFO-2026-0007-kept-rows", {
    travels: {
      as: "register_extract",
      rows: [
        {
          address: passage(REGISTER, "").address,
          register: { name: "Contributions", source: "The election commission", address: "https://example.org/data" },
          cells: [
            { heading: "contributor", written: "PORT PIER LLC" },
            { heading: "amount", written: "$2,500.00" },
          ],
          leftOut: ["street"],
          file: {
            origin: { came: "served", address: "https://example.org/bulk.zip", at: instant(), changed: null },
            inside: "rows.txt",
            bytes: 5_000_000,
            sha256: REGISTER_FILE,
            of: "file_in_archive",
          },
          line: 88_123,
          standing: { standing: "gone", since: instant() },
          laterVersion: false,
          useLimit: { law: "11 CFR 104.15", words: "No name may be used to solicit." },
        },
      ],
    },
  });
/** A day by itself, as a case may state one. */
export const day = (written: string): CaseDay => written as CaseDay;
/** Material in the order of its digests, as a case with an unnamed source lists it. */
export const inOrder = (...materials: readonly Material[]): readonly Material[] =>
  [...materials].sort((one, other) => (one.sha256 < other.sha256 ? -1 : 1));
/** The minutes as handed over on March 5 by a source the case does not name, given what vouches for them; or on
 *  the days given, of the source's receipts and, for each hop of custody, whether the source made it and its day. They
 *  held nothing to clean. */
export const unnamedMinutes = (
  attestations: Extract<Material, { readonly source: UnnamedSource }>["attestations"],
  earlierTimestamp: EarlierTimestamp = "none",
  receipts: readonly string[] = ["2024-03-05"],
  custody: readonly (readonly [by: "source" | "clerk", day: string | null])[] = [["source", "2024-03-05"]],
): Material => {
  const withheld = { withheld: true, reason: "They fear for their job" } as const;
  return {
    is: "member_document",
    sha256: MINUTES,
    document: MINUTES_ID as Id<string>,
    title: "Minutes of the Port Board",
    text: null,
    custody: custody.map(([by, on]) => ({
      ...(by === "source"
        ? { who: withheld, did: "handed it over" }
        : { who: { named: "City Clerk" }, did: "published it" }),
      day: on === null ? null : day(on),
    })),
    travels: { as: "cleaned_copy", copy: MINUTES, nothingToClean: true },
    author: { named: "City Clerk" },
    source: {
      ...withheld,
      knows: { words: "They were in the room" },
      genuine: null,
      receipts: receipts.map((on) => ({ fingerprint: digest(`a receipt of ${on}`), day: day(on) })),
    },
    origin: null,
    archivedCopy: null,
    // Whoever knows the source vouches for them, on the day the document came in or the last anything is known of it.
    attestations: [
      ...attestations,
      {
        by: "member",
        day: day(receipts[0] ?? custody.findLast(([, on]) => on !== null)?.[1] ?? "2024-03-05"),
        knowsSource: true,
        credit: { level: "cover", name: "Heron" },
        signed: null,
      },
    ],
    selfAttested: attestations.some(({ by }) => by === "timestamp")
      ? null
      : { by: ANA, day: day("2026-09-01"), reason: "A timestamp would tell the hour" },
    captureGrade: "B",
    releases: [],
    sealed: false,
    earlierTimestamp,
  };
};
export const leaseDocument = (over: Partial<Document> = {}): Material =>
  material(LEASE, LEASE_ID, { title: "Lease 12", text: LEASE_TEXT, author: { named: "Port Counsel" }, ...over });
export const photo = (over: Partial<Document> = {}): Material =>
  material(PHOTO, PHOTO_ID, {
    is: "photo",
    title: "The gate",
    travels: { as: "photo_copy", copy: PHOTO_COPY, pixels: PIXELS, covered: false },
    sealed: true,
    ...over,
  });

// ---- the case ----

export const LEASED = "INQ-2026-0001-harbor-lease" as Id<"INQ">;
export const DREDGED = "INQ-2026-0002-dredging-cost" as Id<"INQ">;
export const LOCKED = "INQ-2026-0003-gate-locked" as Id<"INQ">;

export const finding = (over: Partial<ChainFinding> = {}): ChainFinding => ({
  key: "lease",
  inquiry: LEASED,
  question: "Was the harbor lease put to a vote?",
  version: "first",
  claim: "The lease was approved without a vote",
  againstOffice: null,
  falsifier: { stated: "Minutes that record a vote" },
  legs: [leg(MINUTES, MINUTES_ID, APPROVED), leg(LEASE, LEASE_ID, SIGNED)],
  grounds: [],
  independence: { state: "not_asked", shared: [] },
  appliedToClaim: [],
  concludedUnder: "in_force",
  dividedFrom: null,
  ...over,
});
export const said = (text: string, over: Partial<Sentence> = {}): Sentence => ({
  text,
  cites: [{ to: "finding", finding: "lease" }],
  as: "fact",
  ...over,
});
export const statement = (id: string): LensStatement => ({
  id,
  kind: "scrutiny",
  subject: "the Port",
  text: `Read the Port's summaries closely (${id}).`,
  justification: "Two were corrected last year.",
  citations: [],
  withheld: 0,
});

/** A case whose findings have the digests and strengths its own facts give. `supporting` names those not relied on;
 *  one of the chain in neither list is only rested on. */

/** The captures that these findings, and those they rest on, are taken from. */
function capturesUnder({ chain, calculations }: CaseDocument, keys: readonly string[]): ReadonlySet<string> {
  const captures = new Set<string>();
  const open = chain.filter(({ key }) => keys.includes(key));
  const seen = new Set<ChainFinding>();
  for (let one = open.pop(); one !== undefined; one = open.pop()) {
    if (seen.has(one)) continue;
    seen.add(one);
    for (const its of one.legs) {
      const { target: on } = its;
      if ("version" in its) for (const { capture } of its.passages) captures.add(capture);
      const held = "standard" in its ? its.standard : "occurrence" in its ? its.occurrence : null;
      for (const capture of held?.heldIn ?? []) captures.add(capture);
      if (on.kind === "inquiry") open.push(...chain.filter(({ inquiry }) => inquiry === on.inquiry));
      if (on.kind === "calculation")
        for (const { calculation: id, inputs } of calculations)
          if (id === on.calculation) for (const { readFrom } of inputs) for (const from of readFrom) captures.add(from);
    }
  }
  return captures;
}
/** A document as its case states it: that an owner relied on it is said only where a relied-on finding rests on it. */
const unlessRelied = (one: Material, captures: ReadonlySet<string>): Material =>
  one.is !== "observation" && one.selfAttested?.reason === NO_ARCHIVE && !captures.has(one.sha256)
    ? { ...one, selfAttested: null }
    : one;

export function caseOf(
  over: Partial<Omit<CaseDocument, "findings">> = {},
  { relied = ["lease"], supporting = [] }: { relied?: readonly string[]; supporting?: readonly string[] } = {},
): CaseDocument {
  const slug = parseTeamSlug("harbor-watch");
  assert.ok(slug.ok);
  const level = {
    outcome: "searched",
    subjects: 2,
    looked: 2,
    neverLooked: 0,
    undetermined: 0,
    unidentified: 0,
    lastLooked: instant(),
  } as const;
  const never = {
    ...level,
    outcome: "never_looked",
    subjects: 1,
    looked: 0,
    neverLooked: 1,
    lastLooked: null,
  } as const;
  const own = (text: string): Sentence => said(text, { cites: [], as: "own_reason" });
  const made: CaseDocument = {
    format: CASE_FORMAT,
    language: "en",
    method: { grading: "civicsmith-grading/1", checks: CHECKS_VERSION },
    team: { slug: slug.value, address: "https://example.org/harbor-watch" },
    case: "CASE-2026-0001-harbor-lease" as Id<"CASE">,
    edition: 1,
    project: "PROJ-2026-4k7m2p9qa3xtn6bw" as Id<string>,
    title: "The harbor lease",
    addressed: { to: "the Port Board", for: "a public vote" },
    area: "Port and harbor",
    risk: "undetermined",
    stakes: { team: null, matter: null },
    relatedWork: [],
    previous: null,
    publisher: ANA,
    preparedAt: instant(),
    statementWriter: { by: ANA, from: "draft" },
    acknowledgments: { read: [], leftOut: { writer: 1, publisher: 0, undetermined: 0 }, draft: null },
    statements: {
      says: [said("The lease was approved without a vote.")],
      why_this_subject: [own("Nobody else was looking at it.")],
      scope: [own("It covers one lease.")],
      left_out: [own("We left out what others told us and we could not check.")],
      acknowledgment: [own("We went in expecting carelessness.")],
      what_changed: [],
    },
    account: [
      said("The Board approved the lease on March 3, 2024.", { cites: [{ to: "leg", finding: "lease", leg: 0 }] }),
    ],
    machineDrafts: [],
    exclusions: [],
    bar: { capture: "B", connection: "C", declaredAt: instant(), reason: "Others must be able to check it" },
    findings: [],
    chain: [finding()],
    materials: [minutes(), leaseDocument()],
    calculations: [],
    searched: {
      at: instant(),
      levels: { meaning: never, content: level, documents: level, internet: never },
      looks: [],
    },
    timeline: { theyDid: [], weDid: [] },
    actions: [],
    determinations: [],
    outcomes: [],
    lens: { sets: [], statements: [], fingerprint: lensFingerprint([]), pinsNotAdopted: [] },
    contradictions: [],
    people: [],
    ties: [{ by: ANA, at: instant(), signs: true, ties: [] }],
    comments: [],
    thinking: [],
    ...over,
  };
  const memberOf = (key: string, role: "relied_on" | "supporting") => {
    const found = made.chain.find((one) => one.key === key);
    const read = gradeFinding(made.method.grading, chainFacts(made), key);
    assert.ok(found && read.ok);
    return {
      key,
      role,
      edition: 1,
      sha256: sha256(writeFinding(found, made.format)),
      strength: freezeStrength(read.value),
    };
  };
  return {
    ...made,
    materials: made.materials.map((one) => unlessRelied(one, capturesUnder(made, relied))),
    findings: [
      ...relied.map((key) => memberOf(key, "relied_on")),
      ...supporting.map((key) => memberOf(key, "supporting")),
    ],
  };
}
const APPROVAL_NAMED: ActNamed = {
  ...{ kind: "vote", days: null, office: { name: "The Port Board", numbers: [] }, concerned: [], parties: [] },
  ...{ within: null, rows: [], settles: false },
};
const APPROVAL = {
  ...{ what: actCalled(APPROVAL_NAMED), named: APPROVAL_NAMED, office: "The Port Board" },
  ...{ when: null, actedBy: [] },
};
/** What the team determined of the lease, by this case's own finding and by others'. */
export const determined = {
  determination: "DETR-2026-7h3k9m2x5q8d4w6r" as Id<"DETR">,
  act: APPROVAL,
  rests: [
    { from: "this_case", finding: "lease" },
    {
      from: "published",
      case: "CASE-2026-0005-pier" as Id<"CASE">,
      edition: 2,
      finding: "INQ-2026-0009-pier" as Id<"INQ">,
      claim: "The pier was let the same way",
      published: {
        manifest: digest("another manifest"),
        address: "https://example.org/pier",
        strength: caseOf().findings[0]?.strength ?? assert.fail(),
      },
    },
  ],
  norms: [
    {
      norm: "STD-2026-0001-port-rules" as Id<string>,
      title: "Port rules",
      citedAs: "Port rules, section 4",
      portion: null,
      inForce: { answer: "in_force", because: "it was adopted in 2019" },
      binding: { answer: "binds", body: "The Port Board", because: "the council adopted it" },
      outcome: "noncompliant",
      asked: { says: "Every lease is put to a vote", shownBy: [{ notCarried: true }] },
      done: { says: "The Board approved this one with none", shownBy: [{ notCarried: true }] },
      questions: [],
    },
  ],
  cause: "not_established",
  by: { level: "team" },
  at: instant(),
} as const satisfies CaseDocument["determinations"][number];

export const withLens = (...ids: readonly string[]): Pick<CaseDocument, "lens"> => {
  const statements = ids.map(statement);
  return {
    lens: {
      sets: [{ set: "port", revision: 1, scope: "team" }],
      statements,
      fingerprint: lensFingerprint(statements),
      pinsNotAdopted: [],
    },
  };
};

/** Another finding, on the lease alone, for a case with several. */
export const dredging = (over: Partial<ChainFinding> = {}): ChainFinding =>
  finding({
    key: "dredging",
    inquiry: DREDGED,
    question: "What did the dredging cost?",
    claim: "The dredging was paid by the tenant",
    legs: [leg(LEASE, LEASE_ID, SIGNED)],
    ...over,
  });
export const gate = (over: Partial<ChainFinding> = {}): ChainFinding =>
  finding({
    key: "gate",
    inquiry: LOCKED,
    question: "Was the gate locked?",
    claim: "The gate was locked",
    legs: [
      leg(PHOTO, PHOTO_ID, "", {
        passages: [passage(PHOTO, "", { extent: extent({ kind: "image", ref: "the photo", part: "photo.jpg" }) })],
      }),
    ],
    ...over,
  });

// ---- calculations ----

export const CALCULATION = "CALC-2026-0001-lease-share" as Id<"CALC">;
export const BY_SHEET = "CALC-2026-0002-by-sheet" as Id<"CALC">;
export const RENTS: TableInput = {
  fields: [
    { name: "berth", type: "string" },
    { name: "waived", type: "boolean" },
    { name: "amount", type: "number", currency: "USD", locale: "en-US" },
  ],
  rows: [
    { berth: "1", waived: true, amount: "1,050,000" },
    { berth: "2", waived: false, amount: "3,000,000" },
    { berth: "3", waived: false, amount: "150,000" },
  ],
};
export const SHARE: Recipe = {
  method: "bio-calc/1",
  inputs: [{ name: "rents", kind: "table" }],
  steps: [
    { as: "waived", op: "select", from: "rents", where: [{ field: "waived", test: "eq", value: true }] },
    { as: "share", op: "share", part: "waived", whole: "rents", field: "amount" },
  ],
  output: "share",
};
export const RENTS_FILE = keep(writeCalculationInput(RENTS));
export const RATE: Figure = { value: "93.5", sign: "+", precision: "exact", currency: "USD", asRead: "$93.50 a yard" };
export const RATE_FILE = keep(writeCalculationInput(RATE));
export function resultsOf(recipe: Recipe, bindings: Parameters<typeof evaluate>[1], options = {}) {
  const evaluation = evaluate(recipe, bindings, options);
  if (!evaluation.ok) assert.fail(`refused with ${evaluation.code}`);
  return calculationResults(evaluation);
}
const terms = { counts: "The rent of each berth", population: null, definition: null, measuresOn: null } as const;
const period = { value: "2024", precision: "edtf", zone: "America/Los_Angeles" } as const;
const rents = {
  name: "rents",
  readFrom: [LEASE],
  people: false,
  is: "table",
  figure: null,
  sha256: RENTS_FILE,
  carried: true,
} as const;
const rate = {
  name: "rate",
  readFrom: [LEASE],
  people: false,
  is: "figure",
  figure: RATE,
  sha256: RATE_FILE,
  carried: true,
} as const;
export const calculation = (over: Partial<RecipeCalculation> = {}): RecipeCalculation => {
  const made = {
    calculation: CALCULATION,
    question: "What share of the rent was waived?",
    terms,
    period,
    kind: "share",
    recipe: SHARE,
    methodNote: null,
    settings: { calendar: null, identifiers: [] },
    moneyFacts: null,
    inputs: [rents],
    results: resultsOf(SHARE, { rents: RENTS }),
    workbook: null,
    method: "bio-calc/1",
    recomputed: "agrees",
    disclosed: null,
    ...over,
  } as const;
  return { ...made, resultKey: over.resultKey ?? calculationKey(made.recipe, made.inputs, made.method) };
};

function sheetOf(rows: readonly (readonly string[])[]): Uint8Array {
  const made = writeSpreadsheet([{ name: "Paid", rows: rows.map((row) => row.map((text) => ({ text }))) }], null);
  assert.ok(made.ok);
  return made.bytes;
}
export const sheet = (amounts: readonly string[], rateText = "93.50"): Sha256Hex =>
  keep(sheetOf([["Berth", "Amount", rateText], ...amounts.map((amount, n) => [String(n + 1), amount, ""])]));
export const SHEET = sheet(["1050000", "3,000,000", "150000.00"]);
export const SUPPLIED_SHEET = digest("the workbook as supplied");
export const workbook = (
  over: Partial<Omit<WorkbookCalculation, "workbook">> = {},
  book: Partial<WorkbookCalculation["workbook"]> = {},
): WorkbookCalculation => ({
  calculation: BY_SHEET,
  question: "What was paid?",
  terms,
  period,
  kind: null,
  recipe: null,
  methodNote: null,
  inputs: [rents, rate],
  method: "bio-calc/1",
  recomputed: "agrees",
  disclosed: null,
  workbook: {
    copy: SHEET,
    original: SUPPLIED_SHEET,
    nothingToClean: false,
    bindings: [
      { sheet: "Paid", range: "B2:B4", input: "rents", inputRange: "C2:C4", agreed: true },
      { sheet: "Paid", range: "C1", input: "rate", inputRange: null, agreed: true },
    ],
    results: [{ sheet: "Paid", cell: "B3", value: "3000000" }],
    recompute: { at: instant(), outcome: "not_recomputed_here", why: "no_worker" },
    checks: [],
    ...book,
  },
  ...over,
});
/** A case whose supporting finding rests on these calculations. */
export const calculated = (...all: readonly (RecipeCalculation | WorkbookCalculation)[]): CaseDocument =>
  caseOf(
    {
      chain: [
        finding(),
        dredging({
          legs: all.map(
            (one): CaseLeg => ({
              role: "supports",
              ground: null,
              facts: facts(),
              target: target({ kind: "calculation", calculation: one.calculation }),
            }),
          ),
        }),
      ],
      calculations: all,
    },
    { supporting: ["dredging"] },
  );

// ---- the case file ----

export type Packing = {
  /** Who signs, by the thing signed; the owner where none is named. */
  readonly signedBy?: (entry: CaseFileEntry) => Signer;
  /** Who signs everything together, by one signature. */
  readonly signedOnceBy?: Signer;
  /** The manifest's keys, those that sign where not given. */
  readonly keys?: readonly SshPublicKey[];
  /** What else the case has besides what the sound case does. */
  readonly bytes?: Iterable<Uint8Array | string>;
  /** Changes the files before the manifest lists them. */
  readonly files?: (files: Map<string, Uint8Array>) => void | Promise<void>;
  /** Changes the manifest before it is written. */
  readonly manifest?: (manifest: Manifest) => Manifest;
  /** Which part a file is in, from one. */
  readonly partOf?: (path: string) => number;
};
export type Packed = {
  readonly manifest: Manifest;
  readonly files: ReadonlyMap<string, Uint8Array>;
  readonly parts: readonly Uint8Array[];
};
export const at = (entry: CaseFileEntry): string => caseFilePath(entry);

export async function pack(document: CaseDocument, packing: Packing = {}): Promise<Packed> {
  for (const bytes of packing.bytes ?? []) keep(bytes);
  const by = packing.signedBy ?? (() => OWNER);
  const text = writeCaseDocument(document);
  const files = new Map<string, Uint8Array>([[at({ is: "case_document" }), utf8(text)]]);
  const signing = new Set<SshPublicKey>();
  const once = packing.signedOnceBy;
  const calledFor: { readonly entry: CaseFileEntry; readonly over: Uint8Array }[] = [];
  const sign = async (entry: CaseFileEntry, over: Uint8Array): Promise<void> => {
    if (once !== undefined) {
      signing.add(once.key);
      calledFor.push({ entry, over });
      return;
    }
    const one = by(entry);
    signing.add(one.key);
    files.set(at(entry), utf8(await one.sign(over)));
  };
  const put = (entry: CaseFileEntry, sha: Sha256Hex): void => {
    const bytes = evidence.get(sha);
    assert.ok(bytes, `no bytes are held for ${at(entry)}`);
    files.set(at(entry), bytes);
  };
  await sign({ is: "case_signature" }, caseRatifyStatement(document.case, document.edition, digest(text) as never));
  for (const one of document.chain) {
    const written = writeFinding(one, document.format);
    files.set(at({ is: "finding", finding: one.key }), utf8(written));
    await sign({ is: "finding_signature", finding: one.key }, ratifyStatement(one.inquiry, digest(written) as never));
  }
  for (const { sha256: sha, text: extracted, document: id, travels, attestations } of document.materials) {
    if (travels.as === "whole") {
      put({ is: "original", material: sha }, sha);
      if (extracted !== null) put({ is: "extracted_text", material: sha }, extracted);
      if (travels.container !== null)
        put({ is: "container", material: sha, sha256: travels.container }, travels.container);
    } else if ("copy" in travels) put({ is: "copy", material: sha }, travels.copy);
    if (travels.as === "covered_copy" && extracted !== null) put({ is: "extracted_text", material: sha }, extracted);
    await sign({ is: "material_signature", material: sha }, ratifyStatement(id, sha as never));
    for (const one of attestations) {
      if (one.by === "timestamp") put({ is: "attestation", material: sha, sha256: one.token }, one.token);
      if (one.by === "member" && one.signed !== null) signing.add(ANA_KEY.key);
    }
  }
  if (once !== undefined) {
    const together = await stateTogether(calledFor.map(({ over }) => over));
    assert.ok(together.ok);
    const signature = await once.sign(together.statement);
    for (const [i, { entry }] of calledFor.entries()) files.set(at(entry), utf8(`${signature}${together.after[i]}`));
  }
  for (const one of document.calculations) {
    for (const input of one.inputs)
      if (input.sha256 !== null) put({ is: "calculation_input", sha256: input.sha256 }, input.sha256);
    if (one.recipe === null) put({ is: "workbook", sha256: one.workbook.copy }, one.workbook.copy);
    else
      for (const { sha256: readings } of one.settings.identifiers)
        if (readings !== null) put({ is: "calculation_input", sha256: readings }, readings);
  }
  for (const rule of document.determinations.flatMap(({ rules = [] }) => rules))
    if (!("none" in rule)) {
      put({ is: "rule_list", sha256: rule.list.sha256 }, rule.list.sha256);
      put({ is: "place_profile", sha256: rule.by.place.sha256 }, rule.by.place.sha256);
    }
  const keys = packing.keys ?? [...signing];
  files.set(at({ is: "complete_edition" }), utf8(writeCompleteEdition(document, digest(text), keys, "Harbor Watch")));
  await packing.files?.(files);
  return seal(document, files, keys, packing);
}

/** Writes the manifest of these files and packs the parts. */
function seal(
  document: CaseDocument,
  files: ReadonlyMap<string, Uint8Array>,
  keys: readonly SshPublicKey[],
  { partOf = () => 1, manifest: change = (one) => one }: Packing,
): Packed {
  const listed = [...files]
    .map(([path, bytes]): ManifestFile => ({ path, sha256: digest(bytes), bytes: bytes.length, part: partOf(path) }))
    .sort((a, b) => (a.path < b.path ? -1 : 1));
  const count = Math.max(...listed.map(({ part }) => part));
  const manifest = change({
    format: CASE_FORMAT,
    team: document.team.slug,
    displayName: "Harbor Watch",
    case: document.case,
    edition: document.edition,
    document: digest(files.get(at({ is: "case_document" })) ?? ""),
    keys,
    parts: Array.from({ length: count }, (_, n) => partDigest(listed.filter(({ part }) => part === n + 1))),
    files: listed,
  });
  return { manifest, files, parts: partsOf(manifest, files) };
}

/** The archives of these files under a manifest, each file in its part, where it is held at all. */
export function partsOf(manifest: Manifest, files: ReadonlyMap<string, Uint8Array>): readonly Uint8Array[] {
  return manifest.parts.map((_, n) =>
    zip([
      { name: MANIFEST_PATH, bytes: utf8(writeManifest(manifest)) },
      ...manifest.files.flatMap(({ path, part }) => {
        const bytes = files.get(path);
        return part === n + 1 && bytes !== undefined ? [{ name: path, bytes }] : [];
      }),
    ]),
  );
}
/** The same case file with some of its files other than they were, or gone, and the manifest as it was. */
export function tampered(
  { manifest, files }: Packed,
  changes: Readonly<Record<string, Uint8Array | string | null>>,
): readonly Uint8Array[] {
  const held = new Map(files);
  for (const [path, bytes] of Object.entries(changes)) {
    assert.ok(held.has(path), `${path} is in the case file`);
    if (bytes === null) held.delete(path);
    else held.set(path, typeof bytes === "string" ? utf8(bytes) : bytes);
  }
  return partsOf(manifest, held);
}

export async function opened(
  parts: readonly Uint8Array[],
  supplied: readonly Uint8Array[] = [],
): Promise<OpenCaseFile> {
  const read = await openCaseFile(parts, supplied);
  if (!read.ok) assert.fail(`refused with ${JSON.stringify(read)}`);
  return read.value;
}
export const OPTIONS: CheckOptions = {
  publishedKeys: { keys: [{ key: OWNER.key, revoked: false }], afterPublication: true },
  heldBytes: 1 << 24,
  resume: null,
  pause: () => false,
};
export async function checked(
  parts: readonly Uint8Array[],
  over: Partial<CheckOptions> = {},
  supplied: readonly Uint8Array[] = [],
): Promise<CaseCheck> {
  const read = await checkCaseFile(await opened(parts, supplied), { ...OPTIONS, ...over });
  assert.ok(read.ok && read.value.state === "checked");
  return read.value.check;
}
export const checkOf = async (document: CaseDocument, packing: Packing = {}): Promise<CaseCheck> =>
  checked((await pack(document, packing)).parts);

/** Each finding's result, by its key. */
export const results = (check: CaseCheck): Readonly<Record<string, FindingCheck["result"]>> =>
  Object.fromEntries(check.findings.map(({ finding: key, result }) => [key, result]));
export function of(check: CaseCheck, key: string): FindingCheck {
  const found = check.findings.find((one) => one.finding === key);
  assert.ok(found, `${key} is a finding of the check`);
  return found;
}
export const codes = (all: readonly { readonly code: string }[]): readonly string[] =>
  [...new Set(all.map(({ code }) => code))].sort();
/** A member's own signed words for a document. */
export async function accountOf(sha: Sha256Hex, words: string, by: Signer = ANA_KEY) {
  return {
    by: "member",
    at: instant(),
    credit: ANA,
    signed: { statement: words, signature: await by.sign(captureAccountStatement(sha as never, words)) },
  } as const;
}
export const plain = (value: unknown): JsonValue => JSON.parse(canonicalJson(value as JsonValue)) as JsonValue;
