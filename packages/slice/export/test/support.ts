// A copy written by hand, as the form states it, so that what a check finds in one is not judged by the code that
// writes one: a small record of one package, whose readings follow files, texts and history.
import assert from "node:assert/strict";
import { canonicalJson, type JsonValue, type Outcome, type Sha256Hex, sha256 } from "@civicsmith/kernel-grammar";
import {
  type OwnerReadings,
  type PackageName,
  parsePackageName,
  type RowNames,
  SAYS_NOTHING,
} from "@civicsmith/kernel-store";
import type {
  CheckGiven,
  ExportCopy,
  ExportId,
  ExportVerdict,
  MarkersEntry,
  PageEntry,
  SourcePageEntry,
} from "../contract.ts";
import { verifyExport } from "../contract.ts";

export function value<T, C extends string, D extends object>(outcome: Outcome<T, C, D>): T {
  if (!outcome.ok) assert.fail(`refused with ${outcome.code}`);
  return outcome.value;
}

export const ID = "EXPT-2026-abcdefgh12345678" as ExportId;
export const OWNER: PackageName = value(parsePackageName("@civicsmith/slice-probe"));

export const bytesOf = (text: string): Uint8Array => new TextEncoder().encode(text);
export const size = (text: string): number => bytesOf(text).length;

const NOTHING: RowNames = { names: [], texts: [], wholes: [], history: [], standsAt: [] };

/** Rows that say what they hold: `said` is a list of `RowNames` in JSON, and the marker of one by its `item`, or a
 *  text's by its `sha256`. */
export const READINGS: OwnerReadings = {
  owner: OWNER,
  tables: {
    told: {
      says: ["names", "texts", "wholes", "history", "standsAt"],
      read: ({ said }) => (said === null ? null : { ...NOTHING, ...(JSON.parse(String(said)) as Partial<RowNames>) }),
    },
    // States that its rows name files, and nothing else.
    files: {
      says: ["names"],
      read: ({ said }) => {
        if (said === "broken") throw new Error("a reader that fails");
        return { ...NOTHING, ...(JSON.parse(String(said)) as Partial<RowNames>) };
      },
    },
    audit: SAYS_NOTHING,
  },
  accounts: ({ key }) => ({
    items: typeof key.item === "string" ? [key.item] : [],
    texts: typeof key.sha256 === "string" ? [key.sha256 as Sha256Hex] : [],
  }),
};

export type Table = {
  readonly table: string;
  readonly carried: string;
  readonly class: string;
  [more: string]: JsonValue;
};
type Loose = { [field: string]: JsonValue };

/** What a copy is written from; each field may be changed by a test before it is. */
export type Draft = {
  tables: Loose[];
  /** The rows of each table's pages, by its name. */
  rows: Record<string, JsonValue[][]>;
  /** The markers of the corpus' one page. */
  markers: Loose[];
  files: Record<string, string>;
  /** The pages of a complete copy's parts, by part. */
  sources: string[][];
  entries: (entries: Loose[]) => Loose[];
  manifest: (manifest: Loose) => JsonValue;
};

const place = { scope: "corpus", owner: OWNER };
export const LETTER = "The letter, as captured.";
const FIRST = "Draft one.";
const SECOND = "Draft two.";
const HALVES = ["The first half, ", "and the second."] as const;
export const WHOLE = HALVES.join("");

export const file = (text: string, more: Loose = {}): Loose => ({
  held: "file",
  files: "captured",
  sha256: sha256(text),
  size: size(text),
  ...more,
});
export const said = (names: Loose): JsonValue => ({ id: 1, said: JSON.stringify(names) });
export const entry = (n: number, base: string | null, more: Loose = {}): Loose => ({
  item: "ITEM-1",
  entry: String(n),
  place: n,
  base,
  ...more,
});

/** Which making the parts of a complete copy written here are of. */
export const MAKING = 3;

export const draft = (): Draft => ({
  tables: [
    { ...place, table: "told", carried: "rows", class: "exported", step: 1, key: ["id"] },
    { ...place, table: "files", carried: "rows", class: "exported", step: 1, key: ["id"] },
    { ...place, table: "audit", carried: "rows", class: "administrators_only", step: 1, key: ["id"] },
    { ...place, table: "secret", carried: "none", class: "never" },
    { ...place, table: "cache", carried: "rule", class: "exported", derivedFrom: ["told"] },
  ],
  rows: {
    told: [
      [
        said({ texts: [FIRST, SECOND].map((text) => ({ sha256: sha256(text), text })) }),
        said({ history: [entry(1, null)], names: [{ held: "text", sha256: sha256(FIRST), size: null }] }),
      ],
      [
        said({ history: [entry(2, "1")], names: [{ held: "text", sha256: sha256(SECOND), size: null }] }),
        said({ standsAt: [{ item: "ITEM-1", entry: "2" }] }),
        said({ wholes: [{ sha256: sha256(WHOLE), listing: 1, parts: HALVES.map((half) => sha256(half)) }] }),
      ],
    ],
    files: [[said({ names: [file(LETTER), file(WHOLE)] })]],
    audit: [[{ id: 1, at: { bytes: "AAEC" }, big: { integer: "9007199254740993" }, far: { real: "inf" } }]],
  },
  markers: [],
  files: Object.fromEntries([LETTER, ...HALVES].map((text) => [sha256(text), text])),
  sources: [],
  entries: (entries) => entries,
  manifest: (manifest) => manifest,
});

const pageEntry = (body: string): Loose => ({ size: size(body), fingerprint: sha256(body) });
const sum = (entries: readonly Loose[], field: string): number =>
  entries.reduce((total, one) => total + Number(one[field] ?? 0), 0);

export type Written = {
  readonly copy: ExportCopy;
  readonly fingerprint: Sha256Hex;
  readonly bodies: Map<string, string>;
};

/** Writes a copy from a draft: every page, the parts of the manifest three entries each, and the manifest. */
export function written(from: Draft): Written {
  const bodies = new Map<string, string>();
  const pages: Loose[] = [];
  for (const [table, all] of Object.entries(from.rows))
    for (const [index, rows] of all.entries()) {
      const { class: marks = "exported" } = from.tables.find((one) => one.table === table) ?? {};
      const at = { ...place, table, class: marks === "administrators_only" ? marks : "exported", index };
      const body = canonicalJson({ ...at, export: ID, rows });
      bodies.set(`${table} ${index}`, body);
      const unread = rows.filter((row) => (row as Loose).said === null || (row as Loose).said === "broken").length;
      pages.push({ entry: "page", ...at, rows: rows.length, unread, ...pageEntry(body) });
    }
  for (const scope of ["head", "corpus", "meaning", "project", "published"]) {
    const markers = scope === "corpus" ? from.markers : [];
    const body = canonicalJson({ export: ID, index: 0, markers, scope });
    bodies.set(`${scope} 0`, body);
    pages.push({ entry: "markers", scope, index: 0, markers: markers.length, ...pageEntry(body) });
  }
  const files = [
    ...Object.entries(from.files).map(([digest, text]) => ({
      entry: "file",
      files: "captured",
      sha256: digest,
      holding: "whole",
      size: size(text),
    })),
    { entry: "file", files: "captured", sha256: sha256(WHOLE), holding: "in_parts", size: null },
  ];
  const sealed = from.sources.flatMap((of, part) =>
    of.map((held, page) => ({ entry: "source_page", part, page, ...pageEntry(held) })),
  );
  const entries = from.entries([...pages, ...files, ...sealed]);
  const parts: string[] = [];
  for (let at = 0; at < entries.length; at += 3) parts.push(canonicalJson(entries.slice(at, at + 3)));
  const listed = entries.filter((one) => one.entry === "page" || one.entry === "markers");
  const manifest = from.manifest({
    form: 1,
    export: ID,
    kind: "reduced",
    team: "harbor-team",
    producedBy: { component: "@civicsmith/slice-export", version: "0.1.0" },
    began: "2026-12-22T09:30:00.000Z",
    made: "2026-12-22T10:30:00.000Z",
    tables: from.tables,
    apart: [],
    leftOut: [{ owner: OWNER, what: "private_leads" }],
    ids: [{ prefix: "DOC", year: 2026, from: 101 }],
    counts: {
      tables: from.tables.length,
      pages: listed.length,
      rows: sum(listed, "rows"),
      rowsUnread: sum(listed, "unread"),
      markers: sum(listed, "markers"),
      files: entries.filter((one) => one.entry === "file").length,
      filesAbsent: entries.filter((one) => one.holding === "absent").length,
    },
    parts: parts.map((body, i) => ({ entries: entries.slice(i * 3, i * 3 + 3).length, fingerprint: sha256(body) })),
  });
  const answer = <T>(held: T | undefined) =>
    Promise.resolve(
      held === undefined ? { ok: false as const, code: "copy_lacks" as const } : { ok: true as const, value: held },
    );
  const keyOf = (one: PageEntry | MarkersEntry) =>
    one.entry === "page" ? `${one.table} ${one.index}` : `${one.scope} ${one.index}`;
  const contents = new Map(Object.entries(from.files).map(([digest, text]) => [digest, bytesOf(text)]));
  return {
    bodies,
    fingerprint: sha256(canonicalJson(manifest)),
    copy: {
      manifest: () => answer<unknown>(manifest),
      part: (index) => answer(parts[index]),
      page: (one) => answer(bodies.get(keyOf(one))),
      sourcePage: (making, { part, page }: SourcePageEntry) => {
        const held = making === MAKING ? from.sources[part]?.[page] : undefined;
        return answer(held === undefined ? undefined : bytesOf(held));
      },
      file: (_files, digest, offset) => answer(contents.get(digest)?.subarray(offset, offset + 10)),
    },
  };
}

/** Checks a copy as a receiver given everything does, unless told otherwise. */
export async function check(
  { copy, fingerprint }: Written,
  given: Partial<Omit<CheckGiven, "copy">> & { readonly copy?: Partial<ExportCopy> } = {},
): Promise<ExportVerdict> {
  return value(
    await verifyExport({
      readings: [READINGS],
      expects: draft().tables as never,
      fingerprint,
      ...given,
      copy: { ...copy, ...given.copy },
    }),
  );
}

/** The codes a check found, each with where it lies. */
export const found = (verdict: ExportVerdict) => ("findings" in verdict ? verdict.findings.listed : []);
export const codes = (verdict: ExportVerdict): readonly string[] => [...new Set(found(verdict).map((one) => one.code))];
