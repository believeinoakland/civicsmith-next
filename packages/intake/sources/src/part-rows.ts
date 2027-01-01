// The rows of a member's part of a copy, read as anything from outside is: each has every column it is to have, of its
// form, and no other.
import { INFORMATION_ID } from "@civicsmith/intake-capture";
import { SOURCE_ID } from "@civicsmith/intake-inbox";
import { type IdKind, parseId, parseInstant, parseSha256 } from "@civicsmith/kernel-grammar";
import { parseActor, type Row, type SqlValue } from "@civicsmith/kernel-store";
import type { ConsentEntry, PublicAt } from "../contract.ts";
import { entryIn, spelled } from "./consent.ts";
import type { EvidenceKept } from "./evidence.ts";

type Check = (value: SqlValue | undefined) => boolean;

const text: Check = (value) => typeof value === "string";
const flag: Check = (value) => value === 0 || value === 1;
const instant: Check = (value) => parseInstant(value).ok;
const actor: Check = (value) => typeof value === "string" && parseActor(value).ok;
const day: Check = (value) => typeof value === "string" && /^\d{4}-\d{2}-\d{2}$/.test(value);
/** An id that this package drew (`drawn` of `state.ts`): of an entry, a consent, a question, a statement and so on. */
const drawn: Check = (value) => typeof value === "string" && /^[0-9a-f]{32}$/.test(value);
const word =
  (...words: readonly string[]): Check =>
  (value) =>
    typeof value === "string" && words.includes(value);
const none =
  (check: Check): Check =>
  (value) =>
    value === null || check(value);
const idIn =
  (kind: IdKind<string>): Check =>
  (value) =>
    parseId(kind, value).ok;
/** Whether text is JSON that holds to a check. */
const jsonOf =
  <T>(holds: (read: T) => boolean): Check =>
  (value) => {
    if (typeof value !== "string") return false;
    try {
      return holds(JSON.parse(value) as T);
    } catch {
      return false;
    }
  };
const source = idIn(SOURCE_ID);
const document = idIn(INFORMATION_ID);
const ground = jsonOf<{ readonly ground?: string }>(({ ground: one }) =>
  ["unlawful_to_hold", "confidential", "court_order", "lawful_demand"].includes(one ?? ""),
);
const evidence = jsonOf<EvidenceKept>(({ words, cites }) => {
  if (typeof words !== "string") return false;
  if (cites === null || cites === "not_seen" || cites === "gone") return true;
  const [cited, ...more] = Object.entries(cites);
  if (cited === undefined || more.length > 0) return false;
  return ["document", "address", "item"].includes(cited[0]) && typeof cited[1] === "string";
});
const publicAt = jsonOf<PublicAt>((at) => ("document" in at ? document(at.document) : text(at.address)));
/** What was consented to or taken back, in the one spelling. */
const of: Check = (value) => jsonOf<ConsentEntry["of"]>((given) => spelled(given) === value)(value);
/** What a consent or a citation opened where the part was made. */
const stood = jsonOf<readonly string[]>(
  (opens) => Array.isArray(opens) && opens.every((one) => ["team", "public", "confirm"].includes(one)),
);

const holds = (row: Row, checks: Readonly<Record<string, Check>>, beside: Readonly<Record<string, Check>> = {}) =>
  Object.entries(checks).every(([column, check]) => check(row[column])) &&
  Object.entries(row).every(([column, value]) => column in checks || beside[column]?.(value) === true);

export const isEntry = (row: Row): boolean =>
  holds(row, {
    entry: drawn,
    source,
    at: instant,
    by_member: actor,
    kind: word("name", "attribute", "link", "mistaken"),
    attribute: none(word("occupation", "employer", "role", "other")),
    how: word("source", "filing", "third_party", "hostile"),
    known_to: word("member", "team", "public"),
    stored: flag,
    supersedes: none(drawn),
    confirms: none(drawn),
    confirmed: flag,
    judged: instant,
  }) &&
  (row.attribute !== null) === (row.kind === "attribute") &&
  (row.kind !== "mistaken" || row.supersedes !== null);

/** A detail as a reader is told it, or, without what only readers are told, as whoever sees that it is public. */
export const isDetail = (row: Row): boolean =>
  holds(
    row,
    { entry: drawn, value: none(text), public_at: none(publicAt), stood, judged: instant },
    { link_to: none(source), evidence: none(evidence), claimed_by: none(text), claimed_on: none(day) },
  );

export const isReader = (row: Row): boolean => holds(row, { entry: drawn, member: actor });

export const isLearnedFrom = (row: Row): boolean => holds(row, { entry: drawn, given: text });

export const isGiver = (row: Row): boolean =>
  holds(
    row,
    {
      statement: drawn,
      document,
      arrival: text,
      arrived: instant,
      brought_by: none(actor),
      pulled: flag,
      source: none(source),
      by_member: none(actor),
      at: instant,
      reason: none(text),
    },
    // A part made before an office could be said to have given something has no such column.
    { office: none(text) },
  ) &&
  (row.by_member === null) === (row.reason === null) &&
  (row.office == null || row.source === null);

/** The words of a statement: `who` and `how` both, or neither where nothing shows the document genuine. */
export const isGenuineWords = (row: Row): boolean =>
  holds(row, { statement: drawn, document, who: none(text), how: none(text), reason: text }) &&
  (row.who === null) === (row.how === null);

export const isKnowing = (row: Row): boolean =>
  holds(row, { statement: drawn, source, by_member: actor, knows: flag, at: instant });

const isAbout = (row: Row, what: string): boolean =>
  row.entry === entryIn(JSON.parse(String(row[what])) as ConsentEntry["of"]);

export const isAsked = (row: Row): boolean =>
  holds(row, { ask: drawn, source, asked_to: of, entry: none(drawn), by_member: none(actor), at: instant }) &&
  isAbout(row, "asked_to");

const CONSENT_CHECKS = {
  consent: drawn,
  source,
  given_of: of,
  entry: none(drawn),
  given: instant,
  first: instant,
  recorded: instant,
  by_member: actor,
  by_secret: flag,
  judged: instant,
} satisfies Readonly<Record<string, Check>>;

export const isConsent = (row: Row): boolean =>
  holds(
    row,
    row.gives === "consent"
      ? { ...CONSENT_CHECKS, gives: text, stood }
      : { ...CONSENT_CHECKS, gives: word("withdrawal") },
  ) && isAbout(row, "given_of");

export const isConsentEvidence = (row: Row): boolean => holds(row, { consent: drawn, evidence });

export const isDoubt = (row: Row): boolean =>
  holds(row, {
    consent: drawn,
    withdrawal: drawn,
    given: day,
    since: instant,
    holds: none(word("consent", "withdrawal")),
    by_member: none(actor),
    at: none(instant),
    reason: none(text),
  }) && ["by_member", "at", "reason"].every((column) => (row[column] === null) === (row.holds === null));

export const isReading = (row: Row): boolean =>
  holds(row, {
    reading: drawn,
    source,
    entry: none(drawn),
    consent: none(drawn),
    by_member: actor,
    at: instant,
  }) && (row.entry === null) !== (row.consent === null);

/** The digest of an expunged detail's entry (`GONE`). */
export const isGone = (row: Row): boolean => holds(row, { mark: (value) => parseSha256(value).ok });

export const isRemoval = (row: Row): boolean =>
  holds(
    row,
    { removal: drawn, entry: drawn, ground, by_member: actor, at: instant },
    { hold: none(word("none", "in_place", "unknown")), reason: none(text) },
  );
