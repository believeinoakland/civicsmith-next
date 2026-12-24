// Reading a page another team's copy answered. The text is hostile until read: its size and its nesting are judged
// before it is parsed, then its format, then every field.
import { NS_DOCKET, normalizeKey, type SshPublicKey } from "@civicsmith/found-signatures";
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
import {
  type DeletionGround,
  type EditionStanding,
  type OrderedPart,
  type OrderRef,
  type PublishedEntry,
  readDocketEntry,
  type Stamp,
  type Withholding,
} from "@civicsmith/slice-publication";
import type {
  CasesPage,
  Deleted,
  DocketPage,
  EditionListed,
  MatterStake,
  PageHead,
  PublicFormatUnknown,
  PublicPage,
  PublicPageMalformed,
  PublicPageOther,
  PublicPageTooLarge,
  PulledPage,
  PulledTarget,
  Stake,
  TeamIdentity,
  TeamKind,
  TeamPage,
  Withheld,
} from "../contract.ts";
import { isHost } from "./domain.ts";
import { accept, refuse } from "./outcome.ts";
import { PUBLIC_FORMAT, PUBLIC_PAGE_BYTES, PUBLIC_PAGE_DEPTH, PUBLIC_PAGE_MOST } from "./pages.ts";
import { isCase, isProject } from "./paths.ts";
import {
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

// ---- the three pages ----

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

/** Why a title is not given: an order withholds it, or its edition was deleted. */
const chosenTitle: Shape<Withheld | Deleted> = (value, at) =>
  (isRow(value) && Object.hasOwn(value, "deleted") ? object<Deleted>({ deleted: orderRef }) : withheld)(value, at);

const docketFields = object<DocketPage>({
  ...head,
  at: word("docket"),
  case: caseId,
  after: orNull(text),
  title: textOr(text, chosenTitle),
  matterStake,
  namespace: word(NS_DOCKET),
  editions: list(object<EditionListed>({ edition: ordinal, document: digest, publishedAt: instant, standing })),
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

const SHAPES: { readonly [A in PulledPage["at"]]: Shape<Extract<PulledPage, { readonly at: A }>> } = {
  team,
  cases,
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
function tooDeep(json: string): boolean {
  let depth = 0;
  let quoted = false;
  for (let i = 0; i < json.length; i++) {
    const unit = json.charCodeAt(i);
    if (quoted) {
      if (unit === 0x5c) i++;
      else if (unit === 0x22) quoted = false;
    } else if (unit === 0x22) quoted = true;
    else if (unit === 0x5b || unit === 0x7b) {
      if (++depth > PUBLIC_PAGE_DEPTH) return true;
    } else if (unit === 0x5d || unit === 0x7d) depth--;
  }
  return false;
}

type Refusal = PublicFormatUnknown | PublicPageTooLarge | PublicPageMalformed | PublicPageOther;

/** What the page says it is that differs from what was asked for, by its path, or `null`. */
function otherThan(asked: PulledTarget, page: PulledPage): string | null {
  if (asked.at === "docket" && page.at === "docket" && page.case !== asked.case) return "case";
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
  if (given.length > PUBLIC_PAGE_BYTES || utf8Length(given) > PUBLIC_PAGE_BYTES || tooDeep(given))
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
