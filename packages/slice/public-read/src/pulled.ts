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
import type { AgainstBar, FrozenStrength } from "@civicsmith/slice-basis";
import type { CaseMoment } from "@civicsmith/slice-case-document";
import {
  type CaseArchives,
  type DeletionGround,
  type EditionStanding,
  type EntryRef,
  type LinkAs,
  type OrderedPart,
  type OrderRef,
  type PublishedEntry,
  readDocketEntry,
  type Stamp,
  type Withholding,
} from "@civicsmith/slice-publication";
import type {
  BarShown,
  CasePage,
  CasesPage,
  Deleted,
  DocketPage,
  EditionListed,
  EditionShown,
  FindingOpening,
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
  StrengthShown,
  TeamIdentity,
  TeamKind,
  TeamPage,
  Withheld,
} from "../contract.ts";
import { isHost } from "./domain.ts";
import { accept, refuse } from "./outcome.ts";
import { PUBLIC_CASE_LIMITS, PUBLIC_FORMAT, PUBLIC_PAGE_BYTES, PUBLIC_PAGE_DEPTH, PUBLIC_PAGE_MOST } from "./pages.ts";
import { isCase, isProject, isQuestion } from "./paths.ts";
import {
  flag,
  isRow,
  list,
  nothing,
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

const orderRef = object<OrderRef>({ case: caseId, entry: ordinal });
const withheld = object<Withheld>({ withheld: orderRef });
const effect = oneOf<Withholding["effect"]>({ remove: true, redact: true, seal: true, delete: true });

const part = tagged<OrderedPart, "part">("part", {
  edition: object({ part: word("edition") }),
  material: object({ part: word("material"), material: digest }),
  file: object({ part: word("file"), edition: ordinal, path: text }),
  field: object({ part: word("field"), edition: ordinal, at: text }),
  entry: object({ part: word("entry"), entry: ordinal }),
});
const stamp = tagged<Stamp, "is">("is", {
  withdrawn: object({ is: word("withdrawn"), at: instant, entry: ordinal, reason: textOr(text, withheld) }),
  deleted: object({
    is: word("deleted"),
    at: instant,
    entry: ordinal,
    ground: oneOf<DeletionGround["is"]>({ court_order: true, unlawful_to_hold: true }),
    reason: textOr(text, withheld),
  }),
  ordered: object({
    is: word("ordered"),
    at: instant,
    by: orderRef,
    effect,
    parts: some(part),
    endedBy: list(ordinal),
  }),
});
const standing = object<EditionStanding>({
  newest: orNull(ordinal),
  withdrawn: flag,
  deletedBy: orNull(orderRef),
  stamps: list(stamp),
  withheld: list(object<Withholding>({ part, at: orNull(text), effect, by: orderRef })),
});

/** Something, or that an order withholds it. */
const orWithheld =
  <T>(shape: Shape<T>): Shape<T | Withheld> =>
  (value, at) =>
    (isRow(value) && Object.hasOwn(value, "withheld") ? withheld : shape)(value, at);

const entryRef = object<EntryRef>({ case: caseId, entry: ordinal });
const deleted = object<Deleted>({ deleted: entryRef });

/** Something, or that its edition was deleted. */
const orDeleted =
  <T>(shape: Shape<T>): Shape<T | Deleted> =>
  (value, at) =>
    (isRow(value) && Object.hasOwn(value, "deleted") ? deleted : shape)(value, at);

// ---- the four pages ----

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

const cases = object<CasesPage>({
  ...head,
  at: word("cases"),
  after: orNull(text),
  cases: list(
    object<CasesPage["cases"][number]>({
      case: caseId,
      project: projectId,
      newest: ordinal,
      title: orNull(text),
      firstPublishedAt: instant,
      publishedAt: instant,
      standing,
      matterStake,
    }),
    PUBLIC_PAGE_MOST,
  ),
  next: orNull(text),
});

const KINDS: Readonly<Record<PublishedEntry["kind"], true>> = {
  response: true,
  statement: true,
  reaction: true,
  receipt: true,
  new_edition: true,
  disclosure: true,
  outcome: true,
  withdrawal: true,
  deletion: true,
  copy_deletion: true,
  standing_granted: true,
  standing_withdrawn: true,
  take_back: true,
  court_order: true,
};

/** What an entry says: its text as its team signed it, the facts being that text's own. */
const says: Shape<PublishedEntry["says"]> = (value, at) => {
  if (isRow(value) && Object.hasOwn(value, "withheld")) return withheld(value, at);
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
  delivered: oneOf({ by_signer: true, by_another_member: true }),
  takenBack: orNull(object({ by: ordinal, date: day })),
  copyDeleted: orNull(object({ by: ordinal, date: day })),
  says,
});

/** An entry, what is told of it beside its text being what the text states. */
const entry: Shape<PublishedEntry> = (value, at) => {
  const bad = entryFields(value, at);
  if (bad !== null) return bad;
  const { says: said, ...told } = value as PublishedEntry;
  if (!("text" in said)) return null;
  if (sha256(said.text) !== told.sha256) return `${at}.sha256`;
  if (said.entry.entry !== told.entry) return `${at}.entry`;
  if (said.entry.date !== told.date) return `${at}.date`;
  return said.entry.body.kind === told.kind ? null : `${at}.kind`;
};

const listed = object<EditionListed>({ edition: ordinal, document: digest, publishedAt: instant, standing });

const docketFields = object<DocketPage>({
  ...head,
  at: word("docket"),
  case: caseId,
  after: orNull(text),
  title: orDeleted(orWithheld(text)),
  matterStake,
  namespace: word(NS_DOCKET),
  editions: list(listed),
  entries: list(entry, PUBLIC_PAGE_MOST),
  next: orNull(text),
});

/** A docket, every entry of which is on it and after the one before. */
// canon:72gswq — A citing copy that cannot reach a publisher's docket says so, never that nothing changed
const docket: Shape<DocketPage> = (value, at) => {
  const bad = docketFields(value, at);
  if (bad !== null) return bad;
  const page = value as DocketPage;
  let last = 0;
  for (const [i, one] of page.entries.entries()) {
    if (one.entry <= last) return `entries[${i}].entry`;
    if ("entry" in one.says && one.says.entry.case !== page.case) return `entries[${i}].says.entry.case`;
    last = one.entry;
  }
  return null;
};

// ---- a case's page ----

const questionId: Shape<Id<"INQ">> = when(isQuestion);
const moment: Shape<CaseMoment> = (value, at) => (instant(value, at) === null ? null : day(value, at));
const letter = oneOf<NonNullable<FrozenStrength["capture"]["letter"]>>({ A: true, B: true, C: true, D: true });
const axis = tagged<FrozenStrength[keyof FrozenStrength], "state">("state", {
  graded: object({ state: word("graded"), letter, sourceWithheld: flag }),
  unrated: object({ state: word("unrated"), letter: nothing }),
  undetermined: object({ state: word("undetermined"), letter: nothing }),
});
const opening = object<FindingOpening>({
  key: orWithheld(text),
  question: orWithheld(questionId),
  role: orWithheld(oneOf({ relied_on: true, supporting: true })),
  bar: orNull(
    orWithheld(
      object<BarShown>({
        capture: orNull(orWithheld(oneOf({ A: true, B: true, C: true }))),
        connection: orNull(orWithheld(letter)),
      }),
    ),
  ),
  strength: orWithheld(
    object<StrengthShown>({
      capture: orWithheld(axis),
      connection: orWithheld(axis),
      testimony: orWithheld(axis),
    }),
  ),
  against: orNull(
    tagged<AgainstBar, "stands">("stands", {
      meets: object({ stands: word("meets") }),
      short: object({ stands: word("short"), on: list(oneOf({ capture: true, connection: true })) }),
      no_bar: object({ stands: word("no_bar") }),
    }),
  ),
});
const signed = object<SignedStatement>({
  over: textOr(word("case"), (value, at) =>
    (isRow(value) && Object.hasOwn(value, "finding") ? object({ finding: text }) : object({ material: digest }))(
      value,
      at,
    ),
  ),
  statement: text,
  namespace: word(NS_RATIFY),
  signature: orNull(text),
});

const linkAs = oneOf<LinkAs>({ parent: true, sibling: true });
const editionRef = { case: caseId, edition: ordinal };
const link: Shape<EditionShown["links"][number]> = (value, at) => {
  const common = { at: object(editionRef), as: linkAs };
  if (isRow(value) && Object.hasOwn(value, "withheld"))
    return object({ ...common, finding: orNull(questionId), withheld: orderRef })(value, at);
  if (isRow(value) && Object.hasOwn(value, "deletedBy"))
    return object({ ...common, finding: questionId, deletedBy: entryRef })(value, at);
  const to = object({ ...editionRef, finding: questionId });
  return object({ ...common, finding: questionId, to, linkedAt: instant })(value, at);
};
const archives = tagged<CaseArchives, "state">("state", {
  being_written: object({ state: word("being_written") }),
  written: object({ state: word("written"), parts: list(object({ sha256: digest, bytes: ordinal })) }),
  stopped: object({ state: word("stopped"), lost: digest }),
});
const counted: Shape<number> = when((value) => Number.isSafeInteger(value) && (value as number) >= 0);

const caseFields = object<CasePage>({
  ...head,
  at: word("case"),
  asked: oneOf({ this_edition: true, newest: true }),
  edition: object<EditionShown>({
    ...editionRef,
    project: projectId,
    sha256: digest,
    key,
    signedAt: moment,
    publishedAt: instant,
    delivered: oneOf({ by_signer: true, by_another_member: true }),
    displayName: orNull(text),
    document: tagged<EditionShown["document"], "shown">("shown", {
      whole: object({ shown: word("whole"), text }),
      in_part: object({ shown: word("in_part"), facts: when<JsonValue>(isRow) }),
      withheld: object({ shown: word("withheld") }),
      deleted: object({ shown: word("deleted"), by: entryRef }),
    }),
    links: list(link),
    standing,
  }),
  findings: orDeleted(orWithheld(list(orWithheld(opening)))),
  signatures: orDeleted(orWithheld(list(orWithheld(signed)))),
  matterStake,
  editions: list(listed),
  caseFile: orDeleted(object({ manifest: digest, completeEdition: digest, files: ordinal, archives })),
  docketEntries: counted,
});

/** A case's page whose edition is among those it lists, by the digest it gives, and whose text is of that digest. */
// canon:t5sg25 — A citation names an edition, and is never silently redirected
const casePage: Shape<CasePage> = (value, at) => {
  const bad = caseFields(value, at);
  if (bad !== null) return bad;
  const { edition, editions } = value as CasePage;
  if (edition.document.shown === "whole" && sha256(edition.document.text) !== edition.sha256)
    return "edition.document.text";
  const its = editions.filter((one) => one.edition === edition.edition);
  return its.length === 1 && its[0]?.document === edition.sha256 ? null : "editions";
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

/** Whether a text nests its lists and objects deeper than a page may, told without parsing it. */
function tooDeep(json: string, most: number): boolean {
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

type Refusal = PublicFormatUnknown | PublicPageTooLarge | PublicPageMalformed | PublicPageOther;

/** What the page says it is that differs from what was asked for, by its path, or `null`. */
function otherThan(asked: PulledTarget, page: PulledPage): string | null {
  if (asked.at === "docket" && page.at === "docket" && page.case !== asked.case) return "case";
  if (asked.at === "case" && page.at === "case") {
    const { edition } = page;
    if (edition.case !== asked.case) return "edition.case";
    if ((page.asked === "newest") !== (asked.edition === null)) return "asked";
    if (asked.edition !== null && edition.edition !== asked.edition) return "edition.edition";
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
  const { bytes, depth } =
    asked.at === "case" ? PUBLIC_CASE_LIMITS : { bytes: PUBLIC_PAGE_BYTES, depth: PUBLIC_PAGE_DEPTH };
  if (given.length > bytes || utf8Length(given) > bytes || tooDeep(given, depth))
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
