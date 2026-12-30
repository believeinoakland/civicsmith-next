// Reading a page another team's copy answered. The text is hostile until read: its size and its nesting are judged
// before it is parsed, then its format, then every field.
import { NS_DOCKET, NS_RATIFY, normalizeKey, type SshPublicKey } from "@civicsmith/found-signatures";
import {
  canonicalJson,
  type Id,
  type Instant,
  type JsonValue,
  type Outcome,
  parseInstant,
  parseSha256,
  parseTeamSlug,
  type Refused,
  type Sha256Hex,
  sha256,
  type TeamSlug,
} from "@civicsmith/kernel-grammar";
import type { AgainstBar, Bar, FrozenStrength } from "@civicsmith/slice-basis";
import type { AgainstOfficePlace } from "@civicsmith/slice-case-document";
import type { CaseMoment } from "@civicsmith/slice-case-facts";
import {
  type EditionRef,
  type EditionStanding,
  type EntryRef,
  type PublishedEntry,
  readDocketEntry,
  type Stamp,
} from "@civicsmith/slice-public-docket";
import type { CaseArchives, RemovedFrom, RemovingStamp } from "@civicsmith/slice-publication";
import type {
  DocumentTaken,
  EditionShown,
  FindingOpening,
  LaterMissing,
  ListCorrected,
  MatterStake,
  PageHead,
  PublicFormatUnknown,
  PublicPage,
  PublicPageMalformed,
  PublicPageOther,
  PublicPageTooLarge,
  PulledPage,
  PulledTarget,
  SignedStatement,
  Stake,
  TeamIdentity,
  TeamKind,
  TeamPage,
} from "../contract.ts";
import { isHost } from "./domain.ts";
import { accept, refuse } from "./outcome.ts";
import { PUBLIC_CASE_LIMITS, PUBLIC_FORMAT, PUBLIC_PAGE_BYTES, PUBLIC_PAGE_DEPTH, PUBLIC_PAGE_MOST } from "./pages.ts";
import { isCase, isProject, isQuestion } from "./paths.ts";
import {
  count,
  flag,
  isRow,
  list,
  object,
  oneOf,
  ordinal,
  orNull,
  type Shape,
  some,
  tagged,
  text,
  textOr,
  when,
  word,
} from "./shape.ts";
import { utf8Length } from "./text.ts";

const instant: Shape<Instant> = when((value) => parseInstant(value).ok);
const digest: Shape<Sha256Hex> = when((value) => parseSha256(value).ok);
const slug: Shape<TeamSlug> = when((value) => parseTeamSlug(value).ok);
const caseId: Shape<Id<"CASE">> = when(isCase);
/** A project's id, opaque: a slug could say what the project is about, and none is ever made with one. */
// canon:a7ncz0 — The id grammar
const projectId: Shape<Id<string>> = when((value) => typeof value === "string" && isProject(value));
const key: Shape<SshPublicKey> = when((value) => typeof value === "string" && normalizeKey(value) === value);
const day: Shape<string> = when((value) => typeof value === "string" && parseInstant(`${value}T00:00:00Z`).ok);
/** An address a reader may be sent to by a page they did not write. */
const address: Shape<string> = when((value) => typeof value === "string" && /^https:\/\/[^\s/]/.test(value));

// ---- what every page has ----

const stake: Shape<Stake> = object<Stake>({ says: text, since: instant });
const matterStake: Shape<MatterStake> = textOr(
  oneOf<Extract<MatterStake, string>>({ stake_none: true, stake_untold: true }),
  stake,
);
const identity = object<TeamIdentity>({
  team: textOr(
    oneOf<Extract<TeamIdentity["team"], string>>({ team_unrecorded: true, team_untold: true }),
    object({ slug, displayName: orNull(text) }),
  ),
  domain: orNull(
    object({ host: when<string>((value) => typeof value === "string" && isHost(value)), verifiedAt: instant }),
  ),
  logo: orNull(object({ sha256: digest, media: oneOf({ "image/png": true, "image/jpeg": true }) })),
  stake: orNull(stake),
});
const head = { format: word(PUBLIC_FORMAT), address: orNull(address), identity } satisfies {
  readonly [K in keyof PageHead]: Shape<PageHead[K]>;
};

/** Whether a value is an object that has the field. */
const has = (value: unknown, name: string): boolean => isRow(value) && Object.hasOwn(value, name);

const entryRef = object<EntryRef>({ case: caseId, entry: ordinal });
const delivered: Shape<EditionShown["delivered"]> = oneOf({ by_signer: true, by_another_member: true });

const documentDeleted = object<RemovingStamp>({
  is: word("document_deleted"),
  at: instant,
  entry: ordinal,
  ground: word("unlawful_to_hold"),
  material: digest,
  reason: text,
});
const stamp = tagged<Stamp, "is">("is", {
  withdrawn: object({ is: word("withdrawn"), at: instant, entry: ordinal, reason: text }),
  document_deleted: documentDeleted,
});
const removed = object<RemovedFrom>({
  by: some(documentDeleted),
  conclusions: word("unchanged"),
  next: orNull(ordinal),
});
const laterMissing = orNull(
  tagged<LaterMissing, "numbers">("numbers", {
    to_compare: object({ numbers: word("to_compare"), since: instant }),
    later_lost: object({ numbers: word("later_lost"), edition: count, entry: count }),
  }),
);
const standing = object<EditionStanding>({ newest: orNull(ordinal), withdrawn: flag, stamps: list(stamp) });

// ---- the four pages ----

type Pulled<At extends PulledPage["at"]> = Extract<PulledPage, { readonly at: At }>;
type PulledCases = Pulled<"cases">;
type PulledCase = Pulled<"case">;
type PulledDocket = Pulled<"docket">;

const kind: Shape<TeamKind> = textOr(
  oneOf<Extract<TeamKind, string>>({
    professional: true,
    issue_specific: true,
    neighborhood_or_community: true,
    catch_all: true,
  }),
  object({ inItsWords: text }),
);

const team = object<TeamPage>({
  ...head,
  at: word("team"),
  account: orNull(object({ kinds: orNull(some(kind)), focus: orNull(some(text)), why: orNull(text) })),
  keys: object({
    keys: list(object({ key, revoked: orNull(flag) })),
    owners: orNull(object({ copiedAt: instant, current: flag })),
  }),
});

const cases = object<PulledCases>({
  ...head,
  at: word("cases"),
  after: orNull(text),
  cases: list(
    object<PulledCases["cases"][number]>(
      {
        case: caseId,
        project: projectId,
        newest: ordinal,
        title: text,
        firstPublishedAt: instant,
        publishedAt: instant,
        standing,
        firstReliedOn: orNull(text),
        matterStake,
        laterMissing,
      },
      "laterMissing",
    ),
    PUBLIC_PAGE_MOST,
  ),
  next: orNull(text),
});

const KINDS: Readonly<Record<PublishedEntry["kind"], true>> = {
  response: true,
  statement: true,
  reaction: true,
  receipt: true,
  response_withdrawn: true,
  new_edition: true,
  disclosure: true,
  outcome: true,
  withdrawal: true,
  document_deletion: true,
  copy_deletion: true,
  standing_granted: true,
  standing_withdrawn: true,
  take_back: true,
};

/** What an entry says: its text as its team signed it, the facts being that text's own. */
const says: Shape<PublishedEntry["says"]> = (value, at) => {
  const bad = object({ text, entry: when((given) => isRow(given)), signature: text })(value, at);
  if (bad !== null) return bad;
  const { text: signed, entry } = value as { readonly text: string; readonly entry: JsonValue };
  const read = readDocketEntry(signed);
  if (!read.ok) return `${at}.text`;
  return canonicalJson(read.value as unknown as JsonValue) === canonicalJson(entry) ? null : `${at}.entry`;
};

const entryFields = object<PublishedEntry>({
  entry: ordinal,
  date: day,
  kind: oneOf(KINDS),
  sha256: digest,
  key,
  publishedAt: instant,
  delivered,
  takenBack: orNull(object({ by: ordinal, date: day })),
  copyDeleted: orNull(object({ by: ordinal, date: day })),
  says,
});

/** An entry, what is told of it beside its text being what the text states. */
const entry: Shape<PublishedEntry> = (value, at) => {
  const bad = entryFields(value, at);
  if (bad !== null) return bad;
  const { says: said, ...told } = value as PublishedEntry;
  if (sha256(said.text) !== told.sha256) return `${at}.sha256`;
  if (said.entry.entry !== told.entry) return `${at}.entry`;
  if (said.entry.date !== told.date) return `${at}.date`;
  return said.entry.body.kind === told.kind ? null : `${at}.kind`;
};

const editionsListed = list(
  object<PulledDocket["editions"][number]>({ edition: ordinal, document: digest, publishedAt: instant, standing }),
);

const docketFields = object<PulledDocket>(
  {
    ...head,
    at: word("docket"),
    case: caseId,
    after: orNull(text),
    title: text,
    matterStake,
    laterMissing,
    namespace: word(NS_DOCKET),
    editions: editionsListed,
    entries: list(entry, PUBLIC_PAGE_MOST),
    next: orNull(text),
  },
  "laterMissing",
);

/** A docket, every entry of which is on it and after the one before. */
// canon:72gswq — A citing copy that cannot reach a publisher's docket says so, never that nothing changed
const docket: Shape<PulledDocket> = (value, at) => {
  const bad = docketFields(value, at);
  if (bad !== null) return bad;
  const page = value as PulledDocket;
  let last = 0;
  for (const [i, one] of page.entries.entries()) {
    if (one.entry <= last) return `entries[${i}].entry`;
    if (one.says.entry.case !== page.case) return `entries[${i}].says.entry.case`;
    last = one.entry;
  }
  return null;
};

// ---- a case's page ----

const question: Shape<Id<"INQ">> = when(isQuestion);
const moment: Shape<CaseMoment> = (value, at) => (instant(value, at) === null ? null : day(value, at));

const editionRef = object<EditionRef>({ case: caseId, edition: ordinal });
type Link = EditionShown["links"][number];
// canon:zmshqf — A finding signed before its evidence is linked to it once that evidence is published
const link = object<Link>({
  at: editionRef,
  finding: question,
  as: oneOf<Link["as"]>({ parent: true, sibling: true }),
  to: object({ case: caseId, edition: ordinal, finding: question }),
  linkedAt: instant,
});

const editionFields = object<PulledCase["edition"]>({
  case: caseId,
  edition: ordinal,
  project: projectId,
  sha256: digest,
  key,
  signedAt: moment,
  publishedAt: instant,
  delivered,
  displayName: orNull(text),
  document: object({ text }),
  links: list(link),
  standing,
});

const letter = oneOf<NonNullable<Bar["connection"]>>({ A: true, B: true, C: true, D: true });
const barFields = object<Bar>({
  capture: orNull(oneOf<NonNullable<Bar["capture"]>>({ A: true, B: true, C: true })),
  connection: orNull(letter),
} as Parameters<typeof object<Bar>>[0]);
/** A bar, which sets an axis at least. */
// canon:qf0mbd — A project's bar is a grade for capture and one for connection, with testimony shown beside them
const bar: Shape<Bar> = (value, at) => {
  const bad = barFields(value, at);
  if (bad !== null) return bad;
  const { capture, connection } = value as Bar;
  return capture === null && connection === null ? at : null;
};
const axis = tagged<FrozenStrength["capture"], "state">("state", {
  graded: object({ state: word("graded"), letter, sourceWithheld: flag }),
  unrated: object({ state: word("unrated"), letter: when((value) => value === null) }),
  undetermined: object({ state: word("undetermined"), letter: when((value) => value === null) }),
});
const against = tagged<AgainstBar, "stands">("stands", {
  meets: object({ stands: word("meets") }),
  short: object({ stands: word("short"), on: some(oneOf({ capture: true, connection: true })) }),
  no_bar: object({ stands: word("no_bar") }),
});
const opening = object<FindingOpening>({
  key: text,
  question,
  role: oneOf({ relied_on: true, supporting: true }),
  bar: orNull(bar),
  strength: object<FrozenStrength>({ capture: axis, connection: axis, testimony: axis }),
  against,
});

const listCorrected = object<ListCorrected>({ list: text, version: ordinal, by: ordinal, why: list(text) });
const againstOffice = object<AgainstOfficePlace>({
  finding: text,
  at: object<AgainstOfficePlace["at"]>({ determination: count, norm: count }),
  as: oneOf({ had_to_follow: true, compared_with: true }),
});

const signedStatement = object<SignedStatement>({
  over: textOr(word("case"), (value, at) =>
    (has(value, "finding") ? object({ finding: text }) : object({ material: digest }))(value, at),
  ),
  statement: text,
  namespace: word(NS_RATIFY),
  signature: text,
});

const caseFile = object<PulledCase["caseFile"]>(
  {
    manifest: digest,
    completeEdition: digest,
    files: ordinal,
    archives: tagged<CaseArchives, "state">("state", {
      being_written: object({ state: word("being_written") }),
      written: object({ state: word("written"), parts: list(object({ sha256: digest, bytes: ordinal })) }),
      stopped: object({ state: word("stopped"), lost: digest }),
    }),
    filesDeleted: list(object({ path: text, by: entryRef })),
  },
  "filesDeleted",
);

const caseFields = object<PulledCase>(
  {
    ...head,
    at: word("case"),
    asked: oneOf({ this_edition: true, newest: true }),
    edition: editionFields,
    documentsTaken: list(object<DocumentTaken>({ at: count, deleted: entryRef })),
    removed: orNull(removed),
    laterMissing,
    listsCorrected: list(listCorrected),
    findings: list(opening),
    againstOffice: list(againstOffice),
    signatures: list(signedStatement),
    matterStake,
    editions: editionsListed,
    caseFile,
    docketEntries: count,
  },
  "documentsTaken",
  "removed",
  "laterMissing",
  "listsCorrected",
  "againstOffice",
);

const same = (one: unknown, other: unknown): boolean =>
  canonicalJson(one as JsonValue) === canonicalJson(other as JsonValue);

/** The stamps by which something was taken from an edition, as `RemovedFrom` has them. */
const removing = ({ stamps }: EditionStanding): readonly Stamp[] =>
  stamps.filter(({ is }) => is === "document_deleted");

/** What was taken from a page's edition, by the stamps it gives and the editions it lists: what its `removed`, where the
 *  page has one, must say. */
// canon:9gnsh8 — Whoever would build on an edition from which a document was removed is told so, and encouraged to rely on the next edition
function removedByStamps({ edition, editions }: PulledCase) {
  const by = removing(edition.standing);
  if (by.length === 0) return null;
  const sound = editions.filter(
    ({ edition: later, standing: its }) => later > edition.edition && !its.withdrawn && removing(its).length === 0,
  );
  return { by, conclusions: "unchanged", next: sound.at(-1)?.edition ?? null };
}

/** A case's page: its text is of the digest it gives, and its edition is among those it lists, each after the one
 *  before, and the last of them where it is answered as the newest. */
// canon:t5sg25 — A citation names an edition, and is never silently redirected
const casePage: Shape<PulledCase> = (value, at) => {
  const bad = caseFields(value, at);
  if (bad !== null) return bad;
  const page = value as PulledCase;
  const { asked, edition, editions } = page;
  if (sha256(edition.document.text) !== edition.sha256) return "edition.sha256";
  const unordered = editions.findIndex((one, i) => one.edition <= (editions[i - 1]?.edition ?? 0));
  if (unordered >= 0) return `editions[${unordered}].edition`;
  if (page.removed !== undefined && !same(page.removed, removedByStamps(page))) return "removed";
  const place = editions.findIndex((one) => one.edition === edition.edition);
  if (place < 0) return "editions";
  if (editions[place]?.document !== edition.sha256) return `editions[${place}].document`;
  if (!same(editions[place]?.standing, edition.standing)) return `editions[${place}].standing`;
  return asked === "newest" && place < editions.length - 1 ? "asked" : null;
};

const SHAPES: { readonly [A in PulledPage["at"]]: Shape<Extract<PulledPage, { readonly at: A }>> } = {
  team,
  cases,
  case: casePage,
  docket,
};

const KNOWN: Readonly<Record<PublicPage["at"], true>> = {
  team: true,
  cases: true,
  case: true,
  finding: true,
  docket: true,
  entry: true,
  feed: true,
  seals: true,
  fingerprint: true,
  checker: true,
};

// ---- reading one ----

/** Whether a text nests its lists and objects deeper than so many levels, told without parsing it. */
function isDeeper(json: string, most: number): boolean {
  let depth = 0;
  let quoted = false;
  for (let i = 0; i < json.length; i++) {
    const unit = json.charCodeAt(i);
    if (quoted) {
      if (unit === 0x5c) i++;
      else if (unit === 0x22) quoted = false;
    } else if (unit === 0x22) quoted = true;
    else if (unit === 0x5b || unit === 0x7b) {
      if (++depth > most) return true;
    } else if (unit === 0x5d || unit === 0x7d) depth--;
  }
  return false;
}

const PAGE_LIMITS = { bytes: PUBLIC_PAGE_BYTES, depth: PUBLIC_PAGE_DEPTH };

type Refusal = PublicFormatUnknown | PublicPageTooLarge | PublicPageMalformed | PublicPageOther;

/** What the page says it is that differs from what was asked for, by its path, or `null`. */
function otherThan(asked: PulledTarget, page: PulledPage): string | null {
  if (asked.at === "docket" && page.at === "docket" && page.case !== asked.case) return "case";
  if (asked.at === "case" && page.at === "case") {
    if (page.edition.case !== asked.case) return "edition.case";
    if ((page.asked === "newest") !== (asked.edition === null)) return "asked";
    if (asked.edition !== null && page.edition.edition !== asked.edition) return "edition.edition";
  }
  if ("after" in asked && "after" in page && page.after !== asked.after) return "after";
  return null;
}

// canon:2xm2c4 — The docket travels by pull only; nothing is pushed and Civicsmith sends no email
export function readPulledPage<Asked extends PulledTarget>(
  asked: Asked,
  given: string,
): Outcome<Extract<PulledPage, { readonly at: Asked["at"] }>, Refusal, { readonly at: string | null }> {
  const refused = <C extends Refusal>(code: C, at: string | null): Refused<C, { readonly at: string | null }> =>
    refuse(code, { at });
  if (typeof given !== "string") return refused("public_page_malformed", null);
  const { bytes, depth } = asked.at === "case" ? PUBLIC_CASE_LIMITS : PAGE_LIMITS;
  if (given.length > bytes || utf8Length(given) > bytes || isDeeper(given, depth))
    return refused("public_page_too_large", null);
  let page: unknown;
  try {
    page = JSON.parse(given);
  } catch {
    return refused("public_page_malformed", null);
  }
  if (!isRow(page)) return refused("public_page_malformed", null);
  if (page["format"] !== PUBLIC_FORMAT)
    return refused("public_format_unknown", typeof page["format"] === "string" ? page["format"] : null);
  const { at } = page;
  if (typeof at !== "string" || !Object.hasOwn(KNOWN, at)) return refused("public_page_malformed", "at");
  if (at !== asked.at) return refused("public_page_other", "at");
  const bad = SHAPES[asked.at](page, "");
  if (bad !== null) return refused("public_page_malformed", bad === "" ? null : bad);
  const read = page as unknown as Extract<PulledPage, { readonly at: Asked["at"] }>;
  const differs = otherThan(asked, read);
  return differs === null ? accept(read) : refused("public_page_other", differs);
}
