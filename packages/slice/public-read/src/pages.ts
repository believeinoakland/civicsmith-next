// Every public page, each made in one place for the ops and the door alike. A page is the same for whoever asks: it is
// made from the published record and the public face, and takes no caller.
import { caseRatifyStatement, NS_DOCKET, NS_RATIFY, sha256Hex } from "@civicsmith/found-signatures";
import {
  canonicalJson,
  compareInstants,
  type Id,
  type Instant,
  type JsonValue,
  type Outcome,
  type Sha256Hex,
  sha256,
} from "@civicsmith/kernel-grammar";
import { againstOfficePlaces, type CaseDocument } from "@civicsmith/slice-case-document";
import {
  type CaseUnknown,
  DOCKET_FORMAT,
  docketEntryAt,
  docketOf,
  type EditionUnknown,
  type EntryUnknown,
  nextDocketEntry,
  numbersOf,
  type PositionUnknown,
  type PublishedEntry,
  type PublishedPage,
  type PublishedPosition,
  putBackAt,
  readDocketPosition,
} from "@civicsmith/slice-public-docket";
import {
  caseFileOf,
  editionsOf,
  editionsOfFinding,
  type PublishedEdition,
  type PublishedList,
  publishedCases,
  publishedEdition,
  type RemovedFrom,
  readPosition,
  removedFrom,
  signaturesOf,
  whereIs,
} from "@civicsmith/slice-publication";
import { SEAL_FORMAT } from "@civicsmith/slice-seal-format";
import { CHECKER_VERSIONS } from "@civicsmith/tool-case-checker";
import type {
  CasePage,
  CasesPage,
  CaseWordsPage,
  CheckerPage,
  DocketPage,
  EditionListed,
  EntryPage,
  FeedPage,
  FindingPage,
  FingerprintPage,
  PageHead,
  PageTarget,
  PublicFormat,
  PublicPage,
  SealShown,
  SealsPage,
  SignedStatement,
  TeamPage,
} from "../contract.ts";
import { accountOf, identityOf, matterStakeOf } from "./face.ts";
import type { Kernel } from "./kernel.ts";
import { teamKeys } from "./keys.ts";
import { casesLacking, laterMissing } from "./later.ts";
import { accept, must, refuse } from "./outcome.ts";
import { addressOf } from "./paths.ts";
import { openingOf, openingsOf } from "./seals.ts";
import {
  documentsTaken,
  editionShown,
  findingOf,
  firstReliedOn,
  listsCorrected,
  openings,
  partStatement,
} from "./shown.ts";
import { fromUtf8, utf8Length } from "./text.ts";
import { partsFrom, partsOf } from "./told.ts";

export const PUBLIC_FORMAT: PublicFormat = "civicsmith-public/1";
export const PUBLIC_PAGE_MOST = 100;
export const PUBLIC_PAGE_BYTES = 8_388_608;
export const PUBLIC_PAGE_DEPTH = 32;
export const PUBLIC_CASE_LIMITS = Object.freeze({ bytes: 33_554_432, depth: PUBLIC_PAGE_DEPTH } as const);

// canon:ezdzd5 — Everything public is the team's; its name heads every public page
const headOf = (kernel: Kernel, target: PageTarget): PageHead => ({
  format: PUBLIC_FORMAT,
  address: addressOf(kernel, target),
  identity: identityOf(kernel),
});

const bytesOf = (value: unknown): number => utf8Length(canonicalJson(value as JsonValue));

// ---- lists ----

/** The items of a list's page, as many as stay within the bytes a page may take beside what else it says, and at least
 *  one; and the position the next page begins after. `ask` gives the next items after the position, at most so many.
 *  Where a page is cut, the list itself is asked for the position of its last item, since only a list makes one. */
// canon:2xm2c4 — The docket travels by pull only; nothing is pushed and Civicsmith sends no email
function fill<T>(
  beside: object,
  limit: number,
  ask: (limit: number) => PublishedPage<T>,
): { readonly items: readonly T[]; readonly next: PublishedPosition | null } {
  const page = ask(limit);
  const fits = fitting(beside, page.items);
  return fits < page.items.length ? ask(fits) : page;
}

/** The bytes a page has for its items beside what else it says, a position of a few dozen bytes included. */
const roomBeside = (beside: object): number => PUBLIC_PAGE_BYTES - bytesOf(beside) - 1024;

/** How many items, from the first, a page has room for: one at least. Each takes a comma beside its own bytes. */
function fitting(beside: object, items: readonly unknown[]): number {
  let left = roomBeside(beside);
  for (const [i, item] of items.entries()) {
    left -= bytesOf(item) + 1;
    if (left < 0) return Math.max(1, i);
  }
  return items.length;
}

const positionIn = (list: PublishedList, after: string | null): Outcome<PublishedPosition | null, PositionUnknown> =>
  after === null ? accept(null) : readPosition(list, after);

// ---- the team ----

// canon:cagrsg — Your team's page
export const teamPage = (kernel: Kernel): TeamPage => ({
  ...headOf(kernel, { at: "team" }),
  at: "team",
  account: accountOf(kernel),
  keys: teamKeys(kernel),
});

// ---- cases ----

// canon:7xc2hd — The public never reaches the working record
export function casesPage(
  kernel: Kernel,
  project: Id<string> | null,
  after: string | null,
  limit: number,
): Outcome<CasesPage, PositionUnknown> {
  const { publication } = kernel.start;
  const position = positionIn({ of: "publishedCases", project }, after);
  if (!position.ok) return position;
  const head = headOf(kernel, { at: "cases", after });
  // No public address asks for one project's cases.
  const page = { ...head, address: project === null ? head.address : null, at: "cases" as const, after };
  const { items, next } = fill(page, limit, (most) => {
    const cases = publishedCases(publication, project, position.value, most);
    const items = cases.items.map((one) => ({
      ...one,
      firstReliedOn: firstReliedOn(documentAt(kernel, one.case, one.newest)),
      matterStake: matterStakeOf(kernel, one.project),
      laterMissing: laterMissing(kernel, one.case),
    }));
    return { ...cases, items };
  });
  return accept({ ...page, cases: items, next });
}

const newestOf = (kernel: Kernel, of: Id<"CASE">): number | null =>
  editionsOf(kernel.start.publication, of).at(-1)?.edition ?? null;

const editionAt = (kernel: Kernel, of: Id<"CASE">, edition: number): PublishedEdition =>
  must(publishedEdition(kernel.start.publication, { case: of, edition }), "an edition of a published case");

const documentAt = (kernel: Kernel, of: Id<"CASE">, edition: number): CaseDocument =>
  editionAt(kernel, of, edition).document.document;

const editionsListed = (kernel: Kernel, of: Id<"CASE">): readonly EditionListed[] =>
  editionsOf(kernel.start.publication, of).map(({ edition, sha256: document, publishedAt, standing }) => ({
    edition,
    document,
    publishedAt,
    standing,
  }));

const statement = (bytes: Uint8Array): string => {
  const text = fromUtf8(bytes);
  if (text === null) throw new Error("public-read: a signed statement is not text");
  return text;
};

/** Every signature of an edition with the statement it is over, the case's own first. */
// canon:28se92 — Publishing is one signing: one confirmation signs the edition, its findings and their evidence
// canon:16eptb — The signature is in a standard form a stranger verifies with ordinary tools
function signaturesShown(kernel: Kernel, published: PublishedEdition): readonly SignedStatement[] {
  const { case: of, edition, sha256: digest, document } = published;
  const signed = sha256Hex(digest);
  if (signed === null) throw new Error("public-read: a published digest is not one");
  const parts = must(signaturesOf(kernel.start.publication, published), "a published edition's signatures");
  return [
    {
      over: "case",
      statement: statement(caseRatifyStatement(of, edition, signed)),
      namespace: NS_RATIFY,
      signature: document.signature,
    },
    ...parts.map((part) => ({
      over: part.of,
      statement: statement(partStatement(part)),
      namespace: NS_RATIFY,
      signature: part.signature,
    })),
  ];
}

function caseFileShown(kernel: Kernel, edition: PublishedEdition): CasePage["caseFile"] {
  const its = must(caseFileOf(kernel.start.publication, edition), "a published edition's case file");
  return {
    manifest: its.sha256,
    completeEdition: its.completeEdition,
    files: its.manifest.files.length,
    archives: its.archives,
    filesDeleted: its.deleted,
  };
}

const removedOf = (kernel: Kernel, { case: of, edition }: PublishedEdition): RemovedFrom | null =>
  must(removedFrom(kernel.start.publication, { case: of, edition }), "a published edition");

// canon:zxpz05 — Public page
// canon:t5sg25 — A citation names an edition, and is never silently redirected
// canon:5ph26k — A case has no strength of its own
export function casePage(
  kernel: Kernel,
  of: Id<"CASE">,
  asked: number | null,
): Outcome<CasePage, CaseUnknown | EditionUnknown> {
  const newest = newestOf(kernel, of);
  if (newest === null) return refuse("case_unknown");
  const found = publishedEdition(kernel.start.publication, { case: of, edition: asked ?? newest });
  if (!found.ok) return found;
  const edition = found.value;
  const { document } = edition.document;
  return accept({
    ...headOf(kernel, { at: "case", case: of, edition: edition.edition }),
    at: "case",
    asked: asked === null ? "newest" : "this_edition",
    edition: editionShown(edition),
    documentsTaken: documentsTaken(edition),
    // canon:9gnsh8 — Whoever would build on an edition from which a document was removed is told so, and encouraged to rely on the next edition
    removed: removedOf(kernel, edition),
    laterMissing: laterMissing(kernel, of),
    listsCorrected: listsCorrected(document),
    findings: openings(document),
    againstOffice: againstOfficePlaces(document),
    signatures: signaturesShown(kernel, edition),
    matterStake: matterStakeOf(kernel, edition.project),
    editions: editionsListed(kernel, of),
    caseFile: caseFileShown(kernel, edition),
    docketEntries: entryNumbers(kernel, of).length,
  });
}

/** The same edition by its words, from a position on. A position names the edition it is of beside the part, so that what
 *  is read on is never of another one. */
// canon:t5sg25 — A citation names an edition, and is never silently redirected
export function caseWords(
  kernel: Kernel,
  of: Id<"CASE">,
  asked: number | null,
  from: string | null,
): Outcome<CaseWordsPage, CaseUnknown | EditionUnknown | PositionUnknown> {
  const newest = newestOf(kernel, of);
  if (newest === null) return refuse("case_unknown");
  const found = publishedEdition(kernel.start.publication, { case: of, edition: asked ?? newest });
  if (!found.ok) return found;
  const { edition, document, publishedAt, standing } = found.value;
  const all = partsOf(document.text);
  const at = from === null ? 0 : all.findIndex((_, part) => part > 0 && from === `${edition}.${part}`);
  if (at === -1) return refuse("position_unknown");
  const { parts, next } = partsFrom(all, at);
  return accept({
    id: `${of}/editions/${edition}`,
    edition,
    title: document.document.title,
    address: addressOf(kernel, { at: "case", case: of, edition }),
    publishedAt,
    standing,
    removed: removedOf(kernel, found.value),
    laterMissing: laterMissing(kernel, of),
    listsCorrected: listsCorrected(document.document),
    parts,
    next: next === null ? null : `${edition}.${next}`,
  });
}

// ---- a finding ----

/** What each edition that has the question as a finding says of it. */
// canon:5ph26k — A case has no strength of its own
export function findingPage(
  kernel: Kernel,
  question: Id<"INQ">,
  after: string | null,
  limit: number,
): Outcome<FindingPage, PositionUnknown> {
  const { publication } = kernel.start;
  const position = positionIn({ of: "editionsOfFinding", finding: question, sha256: null }, after);
  if (!position.ok) return position;
  const page = { ...headOf(kernel, { at: "finding", question, after }), at: "finding" as const, question };
  const { items, next } = fill(page, limit, (most) => {
    const editions = editionsOfFinding(publication, question, null, position.value, most);
    return {
      ...editions,
      items: editions.items.map(({ at }) => publishedFinding(kernel, at.case, at.edition, question)),
    };
  });
  return accept({ ...page, published: items, next });
}

function publishedFinding(
  kernel: Kernel,
  of: Id<"CASE">,
  edition: number,
  question: Id<"INQ">,
): FindingPage["published"][number] {
  const published = editionAt(kernel, of, edition);
  const { document } = published.document;
  return {
    in: { case: of, edition },
    title: document.title,
    matterStake: matterStakeOf(kernel, published.project),
    laterMissing: laterMissing(kernel, of),
    ...findingOf(document, question),
    standing: published.standing,
    removed: removedOf(kernel, published),
  };
}

// ---- the docket ----

/** The numbers of a case's entries held here, oldest first. In a copy put back they may leave some out, and which come
 *  next may not be known. */
function entryNumbers(kernel: Kernel, of: Id<"CASE">): readonly number[] {
  const { docket } = kernel.start;
  if (numbersOf(docket, of).numbers === "sure") {
    const { entry: next } = must(nextDocketEntry(docket, of), "a published case's docket");
    return Array.from({ length: next - 1 }, (_, i) => i + 1);
  }
  const numbers: number[] = [];
  for (let after: PublishedPosition | null = null; ; ) {
    const page: PublishedPage<PublishedEntry> = must(
      docketOf(docket, of, after, PUBLIC_PAGE_MOST),
      "a published case's docket",
    );
    numbers.push(...page.items.map(({ entry }) => entry));
    after = page.next;
    if (after === null) return numbers;
  }
}

/** What every page of a case's docket says of the case: its newest edition's title, the stake in its matter, and whether
 *  something later of it may be missing. */
function caseNamed(kernel: Kernel, of: Id<"CASE">, edition: number) {
  const { document, project } = editionAt(kernel, of, edition);
  return {
    title: document.document.title,
    matterStake: matterStakeOf(kernel, project),
    laterMissing: laterMissing(kernel, of),
  };
}

// canon:13rwhh — After publication the world responds without changing the case, on a docket that grows beside it
export function docketPage(
  kernel: Kernel,
  of: Id<"CASE">,
  after: string | null,
  limit: number,
): Outcome<DocketPage, CaseUnknown | PositionUnknown> {
  const newest = newestOf(kernel, of);
  if (newest === null) return refuse("case_unknown");
  const position = after === null ? accept(null) : readDocketPosition(of, after);
  if (!position.ok) return position;
  const page = {
    ...headOf(kernel, { at: "docket", case: of, after }),
    at: "docket" as const,
    case: of,
    after,
    ...caseNamed(kernel, of, newest),
    namespace: NS_DOCKET,
    editions: editionsListed(kernel, of),
  };
  const { items, next } = fill(page, limit, (most) =>
    must(docketOf(kernel.start.docket, of, position.value, most), "a published case's docket"),
  );
  return accept({ ...page, entries: items, next });
}

const entryAt = (kernel: Kernel, of: Id<"CASE">, entry: number): PublishedEntry =>
  must(docketEntryAt(kernel.start.docket, of, entry), "an entry its docket counts");

export function entryPage(
  kernel: Kernel,
  of: Id<"CASE">,
  entry: number,
): Outcome<EntryPage, CaseUnknown | EntryUnknown> {
  const found = docketEntryAt(kernel.start.docket, of, entry);
  if (!found.ok) return found;
  const { project } = editionAt(kernel, of, 1);
  return accept({
    ...headOf(kernel, { at: "entry", case: of, entry }),
    at: "entry",
    case: of,
    matterStake: matterStakeOf(kernel, project),
    laterMissing: laterMissing(kernel, of),
    namespace: NS_DOCKET,
    entry: found.value,
  });
}

const latest = (first: Instant, ...rest: readonly Instant[]): Instant =>
  rest.reduce((last, one) => (compareInstants(one, last) > 0 ? one : last), first);

// canon:2xm2c4 — The docket travels by pull only; nothing is pushed and Civicsmith sends no email
export function feedPage(kernel: Kernel, of: Id<"CASE">): Outcome<FeedPage, CaseUnknown> {
  const editions = editionsOf(kernel.start.publication, of);
  const [first] = editions;
  const newest = editions.at(-1);
  if (first === undefined || newest === undefined) return refuse("case_unknown");
  const latestFirst = entryNumbers(kernel, of).slice(-PUBLIC_PAGE_MOST).reverse();
  const entries = latestFirst.map((number) => {
    const entry = entryAt(kernel, of, number);
    const { takenBack, copyDeleted } = entry;
    return {
      address: addressOf(kernel, { at: "entry", case: of, entry: entry.entry }),
      updated: latest(
        entry.publishedAt,
        ...[takenBack, copyDeleted].flatMap((later) =>
          later === null ? [] : [entryAt(kernel, of, later.by).publishedAt],
        ),
      ),
      entry,
    };
  });
  return accept({
    ...headOf(kernel, { at: "feed", case: of }),
    at: "feed",
    case: of,
    firstEdition: first.sha256,
    ...caseNamed(kernel, of, newest.edition),
    updated: latest(first.publishedAt, ...entries.map(({ updated }) => updated)),
    entries,
  });
}

// ---- the weekly seals ----

// A position in an edition's openings: which edition's, told by a digest, then how many were passed.
const openingsTag = (of: Id<"CASE">, edition: number): string =>
  sha256(canonicalJson({ of: "openings", case: of, edition })).slice(0, 16);

function passed(of: Id<"CASE">, edition: number, after: string | null): number | null {
  if (after === null) return 0;
  const [tag, count, ...more] = after.split(".");
  const place = /^[1-9][0-9]{0,14}$/.test(count ?? "") ? Number(count) : null;
  return tag === openingsTag(of, edition) && more.length === 0 ? place : null;
}

// canon:t3ek38 — Each counted week is sealed with an independent timestamp, opened when the project publishes
export function sealsPage(
  kernel: Kernel,
  of: Id<"CASE">,
  edition: number,
  after: string | null,
  limit: number,
): Outcome<SealsPage, CaseUnknown | EditionUnknown | PositionUnknown> {
  if (newestOf(kernel, of) === null) return refuse("case_unknown");
  const found = publishedEdition(kernel.start.publication, { case: of, edition });
  if (!found.ok) return found;
  const over = passed(of, edition, after);
  if (over === null) return refuse("position_unknown");
  const page = {
    ...headOf(kernel, { at: "seals", case: of, edition, after }),
    at: "seals" as const,
    case: of,
    edition,
    after,
    ...caseNamed(kernel, of, edition),
  };
  // Texts may be long, so one is read at a time and no more than the page takes.
  const opened: SealShown[] = [];
  let next: string | null = null;
  let left = roomBeside(page);
  while (next === null) {
    const [one] = openingsOf(kernel, { case: of, edition }, over + opened.length, 1);
    if (one === undefined) break;
    left -= bytesOf(one.shown) + 1;
    if (opened.length === limit || (left < 0 && opened.length > 0))
      next = `${openingsTag(of, edition)}.${over + opened.length}`;
    else opened.push(one.shown);
  }
  return accept({ ...page, openings: opened, next });
}

// ---- a fingerprint, and how to check ----

// canon:aws2cd — A published fingerprint claims these bytes, this address, this date, this chain of custody, and no more
// canon:wft8ra — Verification is mechanical
export function fingerprintPage(kernel: Kernel, digest: Sha256Hex): FingerprintPage {
  const head = {
    ...headOf(kernel, { at: "fingerprint", sha256: digest }),
    at: "fingerprint" as const,
    sha256: digest,
  };
  const places = whereIs(kernel.start.publication, digest);
  if (places.ok)
    return { ...head, found: "published", places: places.value, laterMissing: casesLacking(kernel, places.value) };
  const opened = openingOf(kernel, digest);
  if (opened === null) return { ...head, found: "not_published", putBackAt: putBackAt(kernel.start.docket) };
  const { at, shown } = opened;
  return {
    ...head,
    found: "published",
    places: [{ at, sealOf: shown.week }],
    laterMissing: casesLacking(kernel, [opened]),
  };
}

// canon:qmqx5v — Anybody can review, and even recreate, a published case without a Civicsmith copy
export function checkerPage(kernel: Kernel): CheckerPage {
  const { read: _, ...program } = kernel.start.checker;
  return {
    ...headOf(kernel, { at: "checker" }),
    at: "checker",
    program,
    formats: CHECKER_VERSIONS.formats,
    docketFormats: [DOCKET_FORMAT],
    sealFormats: [SEAL_FORMAT],
  };
}

// ---- by target ----

type PageRefusal = CaseUnknown | EditionUnknown | EntryUnknown | PositionUnknown;

/** The page a target asks for, a list's as long as a page may be. */
export function pageOf(kernel: Kernel, target: PageTarget): Outcome<PublicPage, PageRefusal> {
  switch (target.at) {
    case "team":
      return accept(teamPage(kernel));
    case "cases":
      return casesPage(kernel, null, target.after, PUBLIC_PAGE_MOST);
    case "case":
      return casePage(kernel, target.case, target.edition);
    case "finding":
      return findingPage(kernel, target.question, target.after, PUBLIC_PAGE_MOST);
    case "docket":
      return docketPage(kernel, target.case, target.after, PUBLIC_PAGE_MOST);
    case "entry":
      return entryPage(kernel, target.case, target.entry);
    case "feed":
      return feedPage(kernel, target.case);
    case "seals":
      return sealsPage(kernel, target.case, target.edition, target.after, PUBLIC_PAGE_MOST);
    case "fingerprint":
      return accept(fingerprintPage(kernel, target.sha256));
    case "checker":
      return accept(checkerPage(kernel));
  }
}
