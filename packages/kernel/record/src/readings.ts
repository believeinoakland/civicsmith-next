// What the record's exported rows name, for whoever sends an export and whoever receives one. Pure: each reader takes a
// row and answers from it alone, `null` for one it cannot read.
import { parseSha256, type Sha256Hex } from "@civicsmith/kernel-grammar";
import {
  type HistoryEntry,
  type MarkerAccounts,
  type NamedBytes,
  type OwnerReadings,
  type Row,
  type RowNames,
  SAYS_NOTHING,
  type Scope,
  type TableReading,
} from "@civicsmith/kernel-store";
import {
  ADDRESSINGS,
  ANNOTATIONS,
  BUNDLES,
  CASCADES,
  DELETIONS,
  FEED,
  FEED_KEYS,
  RECORD_PACKAGE,
  RELEASES,
  REPLACED,
  RESTRICTIONS,
  TEXTS,
  VERSIONS,
} from "./tables.ts";

const names = (said: Partial<RowNames>): RowNames => ({
  names: [],
  texts: [],
  wholes: [],
  history: [],
  standsAt: [],
  ...said,
});

const digestOf = (value: unknown): Sha256Hex | null => {
  const read = parseSha256(value);
  return read.ok ? read.value : null;
};

const isKey = (value: unknown): value is string => typeof value === "string" && value !== "";

// The files a version lists: an inline one is a text the record holds, and a large one is a file, among the published
// ones for an edition and among the captured ones for all else.
function filesNamed(stored: unknown, files: "captured" | "published"): readonly NamedBytes[] | null {
  let listed: unknown;
  try {
    listed = JSON.parse(String(stored));
  } catch {
    return null;
  }
  if (!Array.isArray(listed)) return null;
  const named = (listed as readonly unknown[]).map((one): NamedBytes | null => {
    if (typeof one !== "object" || one === null) return null;
    const { held, sha256, bytes } = one as Readonly<Record<string, unknown>>;
    const digest = digestOf(sha256);
    if (digest === null || typeof bytes !== "number") return null;
    if (held === "inline") return { held: "text", sha256: digest, size: bytes };
    return held === "large" ? { held: "file", files, sha256: digest, size: bytes } : null;
  });
  return named.every((one) => one !== null) ? named : null;
}

// canon:hv0erp — An export carries its own manifest and is checked on both sides
const VERSION_READING: TableReading = Object.freeze({
  says: Object.freeze(["names", "history"] as const),
  read: ({ bundle, version, seq, base, files }: Row, scope: Scope) => {
    const named = filesNamed(files, scope === "published" ? "published" : "captured");
    if (named === null || !isKey(bundle) || !isKey(version) || (base !== null && !isKey(base))) return null;
    if (typeof seq !== "number" || !Number.isSafeInteger(seq)) return null;
    const entry: HistoryEntry = { item: bundle, entry: version, place: seq, base };
    return names({ names: named, history: [entry] });
  },
});

const TEXT_READING: TableReading = Object.freeze({
  says: Object.freeze(["texts"] as const),
  read: ({ sha256, text }: Row) => {
    const digest = digestOf(sha256);
    return digest === null || typeof text !== "string" ? null : names({ texts: [{ sha256: digest, text }] });
  },
});

const BUNDLE_READING: TableReading = Object.freeze({
  says: Object.freeze(["standsAt"] as const),
  read: ({ id, version }: Row) =>
    isKey(id) && isKey(version) ? names({ standsAt: [{ item: id, entry: version }] }) : null,
});

// An expunging of versions accounts for the gaps in its bundle's history, and one of a text by its digest for that
// text. A cut of a note took no version, and its tombstone, which names the version without its bundle, accounts for
// none. One of every text of a bundle names no digest and needs none: every version that named them went with it, or, at
// a cut, names what was added again.
// canon:pz0s2d — A row removed as unlawful to hold is not exported; a marker travels in its place
function accounts({ table, key }: Parameters<OwnerReadings["accounts"]>[0]): MarkerAccounts {
  const digest = table === TEXTS.name ? digestOf(key.sha256) : null;
  return {
    items: table === VERSIONS.name && isKey(key.bundle) ? [key.bundle] : [],
    texts: digest === null ? [] : [digest],
  };
}

// canon:j69h1r — An export carries every declared table by its export class, naming what travels without rows
export const RECORD_READINGS: OwnerReadings = Object.freeze({
  owner: RECORD_PACKAGE.name,
  tables: Object.freeze({
    [BUNDLES.name]: BUNDLE_READING,
    [VERSIONS.name]: VERSION_READING,
    [TEXTS.name]: TEXT_READING,
    [ANNOTATIONS.name]: SAYS_NOTHING,
    [ADDRESSINGS.name]: SAYS_NOTHING,
    [DELETIONS.name]: SAYS_NOTHING,
    [FEED.name]: SAYS_NOTHING,
    [CASCADES.name]: SAYS_NOTHING,
    [RESTRICTIONS.name]: SAYS_NOTHING,
    [RELEASES.name]: SAYS_NOTHING,
    [REPLACED.name]: SAYS_NOTHING,
    [FEED_KEYS.name]: SAYS_NOTHING,
  }),
  accounts,
});
