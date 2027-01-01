// A sound case over questions and documents a test holds, signed by an owner's throwaway key and taken through the
// published record's own steps; and one ready made.
import assert from "node:assert/strict";
import { contentAddress, type Extent, readExtent } from "@civicsmith/found-passages";
import type { InformationId } from "@civicsmith/intake-capture";
import { beginUpload, captureAddress, putUploadPart } from "@civicsmith/intake-gathering";
import { approveRedaction, redactDocument, redactionsOf } from "@civicsmith/intake-withholding";
import { type Id, instantAt, type Sha256Hex, sha256, type TeamSlug } from "@civicsmith/kernel-grammar";
import { freezeStrength, gradeFinding, readLegTarget } from "@civicsmith/slice-basis";
import {
  CASE_FORMAT,
  type CaseDetermination,
  type CaseDocument,
  CHECKS_VERSION,
  chainFacts,
  lensFingerprint,
  type Sentence,
  writeFinding,
} from "@civicsmith/slice-case-document";
import type { CaseLeg, ChainFinding, Material } from "@civicsmith/slice-case-facts";
import type { EditionRef } from "@civicsmith/slice-public-docket";
import {
  carryFile,
  clearEdition,
  drawCaseId,
  filesOwed,
  findingEdition,
  nextEdition,
  publishEdition,
  readyEdition,
  verifyEdition,
} from "@civicsmith/slice-publication";
import { bytesOf as bytesHeld, held, signedEdition } from "@civicsmith/world-published/publishers";
import { actor, bytesOf, TIPS, value } from "./callers.ts";
import type { World } from "./start.ts";

/** A document a finding rests on, with the passage cited: its id, its file's own words, and the passage's place, address,
 *  reading and words. */
export type Paper = {
  readonly document: Id<string>;
  readonly body: string;
  readonly address: string;
  readonly place: Extent;
  readonly chain: string | null;
  readonly quoted: string;
};
/** One finding of a case: its key, its question, the version its case pins, its claim and its papers. */
export type Finding = {
  readonly key: string;
  readonly question: string;
  readonly version?: string;
  readonly claim: string;
  readonly papers: readonly Paper[];
  readonly office?: string;
  /** The keys of findings this one rests on. */
  readonly on?: readonly string[];
};
/** What a case says of itself, beside its findings. */
export type About = {
  readonly project: Id<string>;
  readonly findings: readonly [Finding, ...Finding[]];
  /** The keys of those that are members of the case; every one unless given. */
  readonly members?: readonly string[];
  readonly title?: string;
  readonly people?: readonly string[];
  /** The offices of the determinations it states, one of an act each. */
  readonly determined?: readonly string[];
  readonly whatChanged?: readonly string[];
  readonly over?: (made: CaseDocument) => Partial<CaseDocument>;
};

/** The digest a text is carried under. */
export const fileOf = (text: string): Sha256Hex => sha256(bytesOf(text));

const ANN = { level: "name", name: "ann-lee" } as const;
const own = (text: string): Sentence => ({ text, cites: [], as: "own_reason" });

function leg({ body, document, address, place, chain, quoted }: Paper): CaseLeg {
  const capture = held(body);
  const target = readLegTarget({ kind: "content", document, address });
  const extent = readExtent(place);
  assert.ok(target.ok && extent.ok);
  return {
    target: target.value,
    version: { capture },
    passages: [{ capture, extent: extent.extent, chain, quoted, address }],
    role: "supports",
    ground: null,
    facts: FACTS,
  } as unknown as CaseLeg;
}
const FACTS = {
  own: { capture: [{ kind: "document_capture", letter: "B" }], connection: [{ kind: "edge", letter: "B" }] },
  hunch: false,
  independentOf: [],
  applied: [],
};
const onFinding = (inquiry: string): CaseLeg => {
  const target = readLegTarget({ kind: "inquiry", inquiry });
  assert.ok(target.ok);
  const own = { capture: [], connection: [{ kind: "edge", letter: "B" }] };
  return { target: target.value, role: "supports", ground: null, facts: { ...FACTS, own } } as unknown as CaseLeg;
};

const material = ({ document, body }: Paper, at: string): Material =>
  ({
    is: "document",
    sha256: held(body),
    document,
    title: `Title of ${document}`,
    text: held(`the extracted text of ${document}: ${body}`),
    custody: [{ who: { named: "City Clerk" }, did: "published it", at }],
    travels: { as: "whole", container: null },
    author: { named: "City Clerk" },
    source: { named: "Port of Oakland", basis: "published_it" },
    origin: `https://example.org/${document}`,
    cutFromServed: false,
    archivedCopy: null,
    attestations: [{ by: "project", at }],
    selfAttested: { by: { level: "team" }, at, reason: "The page takes no archive" },
    captureGrade: "B",
    releases: [],
    sealed: false,
  }) as unknown as Material;

/** The case with its one document carried as a covered copy, so that it names it, and each passage of it, by a sealed
 *  fingerprint. */
export function asCoveredCopy({ chain, materials }: CaseDocument): Partial<CaseDocument> {
  const sealed = sha256("the fingerprint sealed with the team's secret");
  const copy = held("The page, its address covered.\n");
  const travels = { as: "covered_copy", copy, covered: ["home_address"], leftOut: [] };
  const named = (leg: CaseLeg): CaseLeg => {
    if (!("passages" in leg)) return leg;
    const passages = leg.passages.map((one) => {
      const address = contentAddress(sealed, one.extent, one.chain, sha256);
      return { ...one, capture: sealed, address };
    });
    const target = { ...leg.target, address: passages[0]?.address };
    return { ...leg, target, version: { capture: sealed }, passages } as unknown as CaseLeg;
  };
  return {
    chain: chain.map((one) => ({ ...one, legs: one.legs.map(named) })),
    materials: materials.map((one) => ({ ...one, sha256: sealed, travels, sealed: true }) as unknown as Material),
  };
}

const instantOf = (w: World) => instantAt(w.clock.now(), "second");
const officeOf = (office: string) => ({
  office,
  criteria: { says: "It was to put the lease to a vote.", legs: [0] },
  condition: { says: "It signed the lease without one.", legs: [0] },
  cause: "not_established" as const,
  effect: null,
  recommendation: null,
});

/** That an act of an office fell short of a rule, on the case's first finding. */
const determination = (
  office: string,
  place: number,
  finding: string,
  at: CaseDetermination["at"],
): CaseDetermination => ({
  determination: `DETR-2026-${place + 2}k7m2p9qa3xtn6bw` as Id<"DETR">,
  act: {
    what: "It signed the lease",
    named: {
      ...{ kind: "signing", days: null, office: { name: office, numbers: [] }, concerned: [], parties: [] },
      ...{ within: null, rows: [], settles: false },
    },
    ...{ office, when: null, actedBy: [] },
  },
  rests: [{ from: "this_case", finding }],
  norms: [
    {
      norm: "STD-2026-2k7m2p9qa3xtn6bw" as Id<string>,
      title: "Port rules",
      citedAs: "Port rules, section 4",
      portion: "section 4",
      inForce: { answer: "in_force", because: "It was adopted in 2019 and never repealed." },
      binding: { answer: "binds", body: office, because: "The rules name it." },
      outcome: "noncompliant",
      asked: { says: "Every lease is put to a vote.", shownBy: [{ notCarried: true }] },
      done: { says: "No vote was held.", shownBy: [{ to: "leg", finding, leg: 0 }] },
      questions: [],
    },
  ],
  cause: "not_established",
  by: ANN,
  at,
});

function documentOf(w: World, of: Id<"CASE">, about: About): CaseDocument {
  const at = instantOf(w);
  const { edition, previous } = nextEdition(w.publication, of);
  const [first] = about.findings;
  const said = (text: string): Sentence => ({ text, cites: [{ to: "finding", finding: first.key }], as: "fact" });
  const searched = {
    outcome: "searched",
    subjects: 1,
    looked: 1,
    neverLooked: 0,
    undetermined: 0,
    unidentified: 0,
    lastLooked: at,
  } as const;
  const inquiryOf = (key: string) => about.findings.find((one) => one.key === key)?.question ?? "";
  const chain = about.findings.map(
    ({ key, question, version = "first", claim, papers, office, on = [] }): ChainFinding => ({
      key,
      inquiry: question as Id<"INQ">,
      question: `What is so of ${key}?`,
      version,
      claim,
      againstOffice: office === undefined ? null : officeOf(office),
      falsifier: { stated: "Minutes that record a vote" },
      legs: [...papers.map(leg), ...on.map((one) => onFinding(inquiryOf(one)))],
      grounds: [],
      independence: { state: "not_asked", shared: [] },
      appliedToClaim: [],
      concludedUnder: "in_force",
      dividedFrom: null,
    }),
  );
  const papers = new Map(about.findings.flatMap((one) => one.papers).map((one) => [one.document, one]));
  const base: CaseDocument = {
    format: CASE_FORMAT,
    language: "en",
    method: { grading: "civicsmith-grading/1", checks: CHECKS_VERSION },
    team: { slug: "oakland-team" as TeamSlug, address: "https://example.org/oakland-team" },
    case: of,
    edition,
    project: about.project,
    title: about.title ?? "The harbor lease",
    addressed: { to: "the Port Board", for: "a public vote" },
    area: "Port and harbor",
    risk: "undetermined",
    stakes: { team: null, matter: null },
    relatedWork: [],
    previous,
    publisher: ANN,
    preparedAt: at,
    statementWriter: { by: ANN, from: "draft" },
    acknowledgments: { read: [], leftOut: { writer: 1, publisher: 0, undetermined: 0 }, draft: null },
    statements: {
      says: [said("The lease was approved without a vote.")],
      why_this_subject: [own("Nobody else was looking at it.")],
      scope: [own("It covers one lease.")],
      left_out: [own("We left out what we could not check.")],
      acknowledgment: [own("We went in expecting carelessness.")],
      what_changed: previous === null ? [] : (about.whatChanged ?? ["We added a paper."]).map(own),
    },
    account: [
      { text: "The Board approved the lease.", cites: [{ to: "leg", finding: first.key, leg: 0 }], as: "fact" },
    ],
    machineDrafts: [],
    exclusions: [],
    bar: { capture: "B", connection: "C", declaredAt: at, reason: "Others must be able to check it" },
    findings: [],
    chain,
    materials: [...papers.values()].map((paper) => material(paper, at)),
    calculations: [],
    searched: {
      at,
      levels: { meaning: searched, content: searched, documents: searched, internet: searched },
      looks: [],
    },
    timeline: { theyDid: [], weDid: [] },
    actions: [],
    determinations: (about.determined ?? []).map((office, place) => determination(office, place, first.key, at)),
    outcomes: [],
    lens: { sets: [], statements: [], fingerprint: lensFingerprint([]), pinsNotAdopted: [] },
    contradictions: [],
    people: (about.people ?? []).map((name) => ({
      name,
      basis: "act",
      cites: [{ to: "leg", finding: first.key, leg: 0 }],
    })),
    ties: [{ by: ANN, at, signs: true, ties: [] }],
    comments: [],
    thinking: [],
  };
  const made: CaseDocument = { ...base, ...about.over?.(base) };
  const members = about.members ?? about.findings.map(({ key }) => key);
  const findings = members.map((key) => {
    const its = made.chain.find((one) => one.key === key);
    const read = gradeFinding(made.method.grading, chainFacts(made), key);
    assert.ok(its !== undefined && read.ok);
    const digest = sha256(writeFinding(its, made.format));
    const strength = freezeStrength(read.value);
    const numbered = findingEdition(w.publication, its.inquiry, digest);
    return { key, role: "relied_on" as const, edition: numbered, sha256: digest, strength };
  });
  return { ...made, findings };
}

/** Publishes a case, or the next edition of the one given, by the member who signs. */
export async function publish(
  w: World,
  about: About,
  of: Id<"CASE"> = value(drawCaseId(w.publication)),
  by: "ann" | "bo" | "cy" = "bo",
): Promise<EditionRef> {
  const doc = documentOf(w, of, about);
  const signed = await signedEdition(w.keyOf(by), doc);
  const ctx = await w.as(by);
  const verified = value(await verifyEdition(w.publication, ctx, signed, actor(by)));
  const cleared = value(clearEdition(w.publication, verified, { signedAt: instantOf(w), delivered: "by_signer" }));
  for (const { sha256: digest } of filesOwed(cleared)) {
    value(await carryFile(w.publication, cleared, digest, bytesHeld(digest)));
  }
  value(publishEdition(w.publication, value(await readyEdition(w.publication, ctx, cleared))));
  return { case: of, edition: doc.edition };
}

// ---- a case ready made ----

export const MINUTES = "The Board approved the lease of pier one.\n\nNo vote was held.\n";
export const OFFICE = "The Port of Oakland";

/** A published case of bo's project, whose one finding is against an office and rests on minutes that name a person. */
export async function published(
  w: World,
  given: Partial<About> = {},
): Promise<EditionRef & { readonly finding: Finding }> {
  const finding = await w.claimed("lease", "The lease was approved without a vote", MINUTES);
  const about: About = {
    project: TIPS,
    findings: [{ ...finding, office: "The Port of Oakland" }],
    people: ["Dana Whitfield"],
    ...given,
  };
  const edition = await publish(w, about);
  await w.settle();
  return { ...edition, finding };
}

// ---- what is brought in otherwise ----

const unpacked = (base64: string): Uint8Array => Uint8Array.from(atob(base64), (one) => one.charCodeAt(0));
/** An archive of two letters; the same with a street covered in the first; and the words of the second, which both
 *  hold alike. */
export const ARCHIVE = unpacked(
  "UEsDBBQAAAAAAAAAIlzSlZf9OwAAADsAAAAKAAAAbGV0dGVyLnR4dERlYXIgdGVhbSwgSSBsaXZlIGF0IDEyIEVsbSBTdHJlZXQgYW5kIHRoZSBsZWFzZSBpcyB3cm9uZy4KUEsDBBQAAAAAAAAAIlyYm2Z8PgAAAD4AAAAJAAAAb3RoZXIudHh0VGhlIHNlY29uZCBsZXR0ZXIgaW4gdGhlIGFyY2hpdmUgc2F5cyB0aGF0IHRoZSBsZWFzZSBpcyBmaW5lLgpQSwECFAMUAAAAAAAAACJc0pWX/TsAAAA7AAAACgAAAAAAAAAAAAAAgAEAAAAAbGV0dGVyLnR4dFBLAQIUAxQAAAAAAAAAIlyYm2Z8PgAAAD4AAAAJAAAAAAAAAAAAAACAAWMAAABvdGhlci50eHRQSwUGAAAAAAIAAgBvAAAAyAAAAAAA",
);
export const COVERED_ARCHIVE = unpacked(
  "UEsDBBQAAAAAAAAAIlwsjiJYNwAAADcAAAAKAAAAbGV0dGVyLnR4dERlYXIgdGVhbSwgSSBsaXZlIGF0IFtjb3ZlcmVkXSBhbmQgdGhlIGxlYXNlIGlzIHdyb25nLgpQSwMEFAAAAAAAAAAiXJibZnw+AAAAPgAAAAkAAABvdGhlci50eHRUaGUgc2Vjb25kIGxldHRlciBpbiB0aGUgYXJjaGl2ZSBzYXlzIHRoYXQgdGhlIGxlYXNlIGlzIGZpbmUuClBLAQIUAxQAAAAAAAAAIlwsjiJYNwAAADcAAAAKAAAAAAAAAAAAAACAAQAAAABsZXR0ZXIudHh0UEsBAhQDFAAAAAAAAAAiXJibZnw+AAAAPgAAAAkAAAAAAAAAAAAAAIABXwAAAG90aGVyLnR4dFBLBQYAAAAAAgACAG8AAADEAAAAAAA=",
);
export const UNCOVERED = "The second letter in the archive says that the lease is fine.\n";

/** A page fetched from an address that serves one already. */
export async function fetchedAt(w: World, address: string): Promise<InformationId> {
  const outcome = await w.done("ann", captureAddress, {
    address,
    page: "as_served",
    weighing: { classification: "fact", criticality: "supporting" },
    purpose: { question: null, project: null },
    archiveSave: "declined",
    signIn: null,
  });
  assert.ok(outcome.outcome === "captured");
  await w.settle();
  return outcome.document as InformationId;
}
/** Has the team make a redacted copy of a document and open it, and answers the copy. */
export async function redacted(
  w: World,
  document: string,
  removes: "security" | "identity",
  copy: string | Uint8Array,
): Promise<InformationId> {
  const bytes = typeof copy === "string" ? bytesOf(copy) : copy;
  const { upload } = await w.done("ann", beginUpload, {
    sha256: sha256(bytes),
    bytes: bytes.length,
    name: typeof copy === "string" ? "copy.txt" : "copy.zip",
    mediaType: null,
    arrival: { came: "given", from: "made by hand", where: null },
    evidence: "document",
    letter: "B",
    weighing: { classification: "fact", criticality: "supporting" },
    purpose: { question: null, project: null },
    limitedTo: null,
  } as never);
  await w.done("ann", putUploadPart, { upload, index: 0, bytes });
  const place = { at: "metadata", field: "Author" } as const;
  const removals = [{ place, class: removes, reason: "it is not for everybody" }];
  await w.done("ann", redactDocument, { document, removals, copy: { made: "by_member", upload } });
  await w.settle();
  const { redactions } = await w.done("ann", redactionsOf, { document });
  const [made] = redactions;
  assert.ok(made !== undefined);
  const approve = { redaction: made.redaction, copyTo: "team", reason: "the rest can be read" } as const;
  const approved = await w.done("ann", approveRedaction, approve);
  assert.ok(approved.approved !== null);
  return approved.approved.document;
}
