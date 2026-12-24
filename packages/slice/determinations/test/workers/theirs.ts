// Another team's case as that team's copy publishes it: a sound case of one finding with real bytes and real signatures
// by a throwaway key, and the pages that copy serves, each put where the team's browser is answered from.
import assert from "node:assert/strict";
import { contentAddress, readExtent } from "@civicsmith/found-passages";
import { caseRatifyStatement, NS_DOCKET, NS_RATIFY, ratifyStatement } from "@civicsmith/found-signatures";
import {
  canonicalJson,
  type Id,
  type Instant,
  type JsonValue,
  type Sha256Hex,
  sha256,
  type TeamSlug,
} from "@civicsmith/kernel-grammar";
import { freezeStrength, gradeFinding, readLegTarget } from "@civicsmith/slice-basis";
import {
  CASE_FORMAT,
  type CaseDocument,
  type CaseFileEntry,
  type CaseLeg,
  CHECKS_VERSION,
  type ChainFinding,
  caseFilePath,
  chainFacts,
  lensFingerprint,
  type Manifest,
  type ManifestFile,
  type Material,
  partDigest,
  type Sentence,
  writeCaseDocument,
  writeCompleteEdition,
  writeExtractedText,
  writeFinding,
  writeManifest,
} from "@civicsmith/slice-case-document";
import { type PageTarget, PUBLIC_FORMAT, publicDataPath, publicPath } from "@civicsmith/slice-public-read";
import { type Key, newKey, overDigest, sign } from "./keys.ts";
import type { World } from "./world.ts";

const bytes = (text: string): Uint8Array => new TextEncoder().encode(text);

// ---- the evidence ----

const EVIDENCE = new Map<Sha256Hex, Uint8Array>();
function keep(text: string): Sha256Hex {
  const its = bytes(text);
  const digest = sha256(its);
  EVIDENCE.set(digest, its);
  return digest;
}
const bytesOf = (digest: Sha256Hex): Uint8Array => EVIDENCE.get(digest) ?? assert.fail("bytes of no fixture");
const read = readExtent({ kind: "pdf-page", ref: "page 4", page: 3 });
const PAGE = read.ok ? read.extent : assert.fail("no extent");
const APPROVED = "The Board approved the lease on March 3, 2024, for $4,200.";
const MINUTES = keep("the minutes of the Port Board, as they were published");
const MINUTES_TEXT = keep(writeExtractedText([{ extent: PAGE, text: `Item 7. ${APPROVED} Adjourned.` }]));
const MINUTES_ID = "INFO-2026-2b8d4k6m9p3r5t7w";
const AT = "2026-09-01T10:00:00Z" as Instant;
const ANA = { level: "name", name: "ana-ruiz" } as const;

const target = readLegTarget({
  kind: "content",
  document: MINUTES_ID,
  address: contentAddress(MINUTES, PAGE, null, sha256),
});
const LEG = {
  target: target.ok ? target.value : assert.fail("no target"),
  version: { capture: MINUTES },
  passages: [
    {
      capture: MINUTES,
      extent: PAGE,
      chain: null,
      quoted: APPROVED,
      address: contentAddress(MINUTES, PAGE, null, sha256),
    },
  ],
  role: "supports",
  ground: null,
  facts: {
    own: { capture: [{ kind: "document_capture", letter: "B" }], connection: [{ kind: "edge", letter: "B" }] },
    hunch: false,
    independentOf: [],
    applied: [],
  },
} as unknown as CaseLeg;
const MATERIAL = {
  is: "document",
  sha256: MINUTES,
  document: MINUTES_ID,
  title: "Minutes of the Port Board",
  text: MINUTES_TEXT,
  custody: [{ who: { named: "City Clerk" }, did: "published it", at: "2024-03-04T09:00:00Z" }],
  travels: { as: "whole", container: null },
  author: { named: "City Clerk" },
  source: { named: "Port of Oakland", basis: "published_it" },
  origin: "https://example.org/minutes",
  archivedCopy: null,
  attestations: [{ by: "project", at: AT }],
  selfAttested: { by: ANA, at: AT, reason: "The page takes no archive" },
  captureGrade: "B",
  releases: [],
  sealed: false,
  leftVisible: [],
} as unknown as Material;

// ---- the case ----

const LEASED = "INQ-2026-0001-harbor-lease" as Id<"INQ">;
const CASE = "CASE-2026-4k7m2p9qa3xtn6bw" as Id<"CASE">;
const PROJECT = "PROJ-2026-4k7m2p9qa3xtn6bw" as Id<string>;
const TEAM = "harbor-watch" as TeamSlug;
const FINDING: ChainFinding = {
  key: "lease",
  inquiry: LEASED,
  question: "Was the harbor lease put to a vote?",
  version: "first",
  claim: "The lease was approved without a vote",
  againstOffice: null,
  falsifier: { stated: "Minutes that record a vote" },
  legs: [LEG],
  grounds: [],
  independence: { state: "not_asked", shared: [] },
  appliedToClaim: [],
  concludedUnder: "in_force",
  dividedFrom: null,
};
const said = (text: string): Sentence => ({ text, cites: [{ to: "finding", finding: "lease" }], as: "fact" });
const own = (text: string): Sentence => ({ text, cites: [], as: "own_reason" });

/** The case, or its next edition where there was one before it. */
function caseOf(previous: CaseDocument | null): CaseDocument {
  const searched = {
    outcome: "searched",
    subjects: 1,
    looked: 1,
    neverLooked: 0,
    undetermined: 0,
    unidentified: 0,
    lastLooked: AT,
  } as const;
  const made: CaseDocument = {
    format: CASE_FORMAT,
    language: "en",
    method: { grading: "civicsmith-grading/1", checks: CHECKS_VERSION },
    team: { slug: TEAM, address: "https://harbor.example.org/" },
    case: CASE,
    edition: previous === null ? 1 : previous.edition + 1,
    project: PROJECT,
    title: "The harbor lease",
    addressed: { to: "the Port Board", for: "a public vote" },
    area: "Port and harbor",
    risk: "undetermined",
    stakes: { team: null, matter: null },
    relatedWork: [],
    previous:
      previous === null
        ? null
        : {
            edition: previous.edition,
            document: sha256(writeCaseDocument(previous)),
            preparedAt: previous.preparedAt,
            title: previous.title,
            findings: previous.findings.map(({ key, role, strength }) => {
              const { inquiry, claim } = previous.chain.find((one) => one.key === key) ?? assert.fail();
              return { inquiry, claim, role, strength };
            }),
          },
    publisher: ANA,
    preparedAt: AT,
    statementWriter: { by: ANA, from: "draft" },
    acknowledgments: { read: [], leftOut: { writer: 1, publisher: 0, undetermined: 0 }, draft: null },
    statements: {
      says: [said("The lease was approved without a vote.")],
      why_this_subject: [own("Nobody else was looking at it.")],
      scope: [own("It covers one lease.")],
      left_out: [own("We left out what we could not check.")],
      acknowledgment: [own("We went in expecting carelessness.")],
      what_changed: previous === null ? [] : [own("We corrected the date of the vote.")],
    },
    account: [
      {
        text: "The Board approved the lease on March 3, 2024.",
        cites: [{ to: "leg", finding: "lease", leg: 0 }],
        as: "fact",
      },
    ],
    machineDrafts: [],
    exclusions: [],
    bar: { capture: "B", connection: "C", declaredAt: AT, reason: "Others must be able to check it" },
    findings: [],
    chain: [FINDING],
    materials: [MATERIAL],
    calculations: [],
    searched: {
      at: AT,
      levels: { meaning: searched, content: searched, documents: searched, internet: searched },
      looks: [],
    },
    timeline: { theyDid: [], weDid: [] },
    actions: [],
    determinations: [],
    outcomes: [],
    lens: { sets: [], statements: [], fingerprint: lensFingerprint([]), pinsNotAdopted: [] },
    contradictions: [],
    people: [],
    ties: [{ by: ANA, at: AT, signs: true, ties: [] }],
    comments: [],
    thinking: [],
  };
  const graded = gradeFinding(made.method.grading, chainFacts(made), FINDING.key);
  assert.ok(graded.ok);
  const strength = freezeStrength(graded.value);
  const digest = sha256(writeFinding(FINDING, made.format));
  return { ...made, findings: [{ key: FINDING.key, role: "relied_on", edition: 1, sha256: digest, strength }] };
}

// ---- the case file ----

type Packed = {
  readonly document: CaseDocument;
  readonly text: string;
  readonly manifestText: string;
  readonly files: ReadonlyMap<string, Uint8Array>;
};
const pathOf = (entry: CaseFileEntry): string => caseFilePath(entry);

async function pack(document: CaseDocument, by: Key): Promise<Packed> {
  const keys = [by.key];
  const text = writeCaseDocument(document);
  const files = new Map<string, Uint8Array>([[pathOf({ is: "case_document" }), bytes(text)]]);
  const put = async (entry: CaseFileEntry, statement: Uint8Array) =>
    files.set(pathOf(entry), bytes(await sign(by, NS_RATIFY, statement)));
  await put({ is: "case_signature" }, caseRatifyStatement(document.case, document.edition, overDigest(sha256(text))));
  for (const one of document.chain) {
    const written = writeFinding(one, document.format);
    files.set(pathOf({ is: "finding", finding: one.key }), bytes(written));
    await put({ is: "finding_signature", finding: one.key }, ratifyStatement(one.inquiry, overDigest(sha256(written))));
  }
  for (const { sha256: sha, text: extracted, document: id, travels } of document.materials) {
    if (travels.as === "whole") {
      files.set(pathOf({ is: "original", material: sha }), bytesOf(sha));
      if (extracted !== null) files.set(pathOf({ is: "extracted_text", material: sha }), bytesOf(extracted));
    }
    await put({ is: "material_signature", material: sha }, ratifyStatement(id, overDigest(sha)));
  }
  files.set(
    pathOf({ is: "complete_edition" }),
    bytes(writeCompleteEdition(document, sha256(text), keys, "Harbor Watch")),
  );
  const listed = [...files]
    .map(([path, its]): ManifestFile => ({ path, sha256: sha256(its), bytes: its.length, part: 1 }))
    .sort((a, b) => (a.path < b.path ? -1 : 1));
  const manifest: Manifest = {
    format: CASE_FORMAT,
    team: document.team.slug,
    displayName: "Harbor Watch",
    case: document.case,
    edition: document.edition,
    document: sha256(text),
    keys,
    parts: [partDigest(listed)],
    files: listed,
  };
  return { document, text, manifestText: writeManifest(manifest), files };
}
// ---- its pages ----

const PUBLISHED = "2026-09-03T10:00:00Z";

/** The other team's copy, and what it has published of its case. */
export class Publisher {
  readonly w: World;
  readonly key: Key;
  readonly #editions: Packed[] = [];

  constructor(w: World, key: Key) {
    this.w = w;
    this.key = key;
    w.hosts.add("harbor.example.org");
  }
  static async at(w: World): Promise<Publisher> {
    return new Publisher(w, await newKey());
  }
  #address(path: string): string {
    return `https://harbor.example.org${path}`;
  }
  /** The address of the case's page as a member copies it. */
  get casePage(): string {
    return this.#address(publicPath({ at: "case", case: CASE, edition: null }));
  }
  #data(target: PageTarget, page: object): void {
    const identity = {
      team: { slug: TEAM, displayName: "Harbor Watch" },
      domain: null,
      logo: null,
      stake: { says: "Two of us rent a berth", since: PUBLISHED },
    };
    const whole = { format: PUBLIC_FORMAT, address: this.#address("/"), identity, ...page };
    const body = bytes(canonicalJson(whole as unknown as JsonValue));
    this.w.pages.set(this.#address(publicDataPath(target)), { type: "application/json", body });
  }

  /** Publishes the case, or its next edition, and serves it with all it has. */
  async publish(): Promise<void> {
    this.#editions.push(await pack(caseOf(this.#editions.at(-1)?.document ?? null), this.key));
    const keys = { keys: [{ key: this.key.key, revoked: false }], owners: { copiedAt: PUBLISHED, current: true } };
    this.#data({ at: "team" }, { at: "team", account: null, keys });
    const standing = {
      newest: this.#editions.length,
      withdrawn: false,
      deletedBy: null,
      stamps: [],
      withheld: [],
    };
    const listed = this.#editions.map(({ text }, at) => ({
      edition: at + 1,
      document: sha256(text),
      publishedAt: PUBLISHED,
      standing,
    }));
    for (const [at, one] of this.#editions.entries()) {
      const signature = one.files.get(pathOf({ is: "case_signature" })) ?? assert.fail("no signature");
      const page = {
        at: "case",
        edition: {
          case: CASE,
          edition: at + 1,
          project: PROJECT,
          sha256: sha256(one.text),
          key: this.key.key,
          signedAt: PUBLISHED,
          publishedAt: PUBLISHED,
          delivered: "by_signer",
          displayName: "Harbor Watch",
          document: { shown: "whole", text: one.text },
          links: [],
          standing,
        },
        findings: [],
        signatures: [
          {
            over: "case",
            statement: "the statement signed",
            namespace: NS_RATIFY,
            signature: new TextDecoder().decode(signature),
          },
        ],
        matterStake: "stake_none",
        editions: listed,
        caseFile: {
          manifest: sha256(one.manifestText),
          completeEdition: sha256("the complete edition"),
          files: one.files.size,
          archives: { state: "being_written" },
        },
        docketEntries: 0,
      };
      this.#data({ at: "case", case: CASE, edition: at + 1 } as PageTarget, { ...page, asked: "this_edition" });
      if (at === this.#editions.length - 1)
        this.#data({ at: "case", case: CASE, edition: null } as PageTarget, { ...page, asked: "newest" });
      for (const body of [bytes(one.manifestText), ...one.files.values()])
        this.w.pages.set(this.#address(publicPath({ at: "file", sha256: sha256(body) })), { body });
    }
    const docket = { title: "The harbor lease", matterStake: "stake_none", namespace: NS_DOCKET, editions: listed };
    const target = { at: "docket", case: CASE, after: null } as PageTarget;
    this.#data(target, { ...target, ...docket, entries: [], next: null });
  }
}
