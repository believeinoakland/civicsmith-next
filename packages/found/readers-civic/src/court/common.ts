// What the three register readers share: the address tested against the jurisdiction's systems, the kind of page
// that is not a register, the proceeding number through the proceeding space, the sealing statement, rows and their
// keys, and the comparison of two readings. Each publishing system's page structure stays in its reader, since it is
// the same wherever the system publishes; the addresses and number forms are the jurisdiction's. Every value is the
// page's own text with its markup removed; a value the page does not state is null.
import { type Jurisdiction, recognize, systemOf } from "@civicsmith/found-id-spaces";
import type { JsonValue } from "@civicsmith/found-jurisdictions";
import type {
  Change,
  Comparison,
  IncompleteCode,
  KeyBasis,
  NumberUnrecognizedCode,
  Recognized,
  RegisterAddressCode,
  RegisterDetection,
  RegisterFailureCode,
  RegisterKind,
  RegisterNoMatchCode,
  RegisterPage,
  RegisterParty,
  RegisterProceeding,
  RegisterReading,
  RegisterRow,
  Sealing,
} from "../../contract.ts";
import {
  canonical,
  change,
  compile,
  diff,
  givesUses,
  hasLanguage,
  type Keyed,
  ordered,
  useEntries,
  usePiece,
  useRegex,
} from "../shared.ts";
import { textOf, upToLast, written } from "./markup.ts";

/** The words of a register page: the jurisdiction's `register_words`, those naming the system or none. */
export const REGISTER_WORDS = "register_words";

// The uses of `register_words` every system's reader reads: a page's title as a sign-in, error or search page, and a
// row's sealing statement.
const PAGE_USES = ["sign_in", "error", "search"] as const;
/** The uses a row's sealing statement is read by. */
export const SEALING_USES = ["unsealed", "sealed", "under_seal", "seal_request", "granted"] as const;

/** What each system's reader reads by: the uses of `register_words` it asks for, and whether it reads words of the
 *  language (a price's currency sign). */
// canon:kgbb6h — Stack recognizers name no place; a content type takes a jurisdiction's vocabulary from its profile, never from code
const READS: Readonly<Record<RegisterKind, { readonly uses: readonly string[]; readonly language: boolean }>> = {
  ecourt_roa: {
    uses: [
      ...PAGE_USES,
      ...SEALING_USES,
      "purchase",
      "register_heading",
      "parties_heading",
      "column_date",
      "column_text",
      "column_filer",
      "column_kind",
      "column_document",
      "party_name_column",
      "party_role_column",
      "field_number",
      "field_caption",
      "field_forum",
      "field_kind",
      "field_status",
      "field_filed",
      "page",
      "page_of",
    ],
    language: true,
  },
  cpuc_proceeding: {
    uses: [
      ...PAGE_USES,
      ...SEALING_USES,
      "assigned",
      "field_caption",
      "field_filed",
      "field_filed_by",
      "field_kind",
      "field_staff",
      "field_status",
      "page_of",
    ],
    language: false,
  },
  courtlistener_docket: {
    uses: [
      ...PAGE_USES,
      ...SEALING_USES,
      "purchase",
      "field_assigned",
      "field_filed",
      "field_kind",
      "field_referred",
      "field_status",
      "page",
      "page_of",
    ],
    language: true,
  },
};

/** Why a system's reader cannot read the jurisdiction's pages, or null when it has every word it reads by. A reader
 *  lacking one use reads nothing: a register read by fewer words would be read wrongly, and the reading would not say
 *  so. */
export function registerLacking(j: Jurisdiction, kind: RegisterKind): "no_register_words" | "no_language" | null {
  const reads = READS[kind];
  if (!givesUses(j, REGISTER_WORDS, reads.uses, kind)) return "no_register_words";
  return reads.language && !hasLanguage(j) ? "no_language" : null;
}

/** A page's field by the jurisdiction's labels for one use, in the profile's order: the first label the page prints,
 *  with the label as printed; null when the page prints none of them or the jurisdiction gives none. */
export function fieldBy<T>(
  j: Jurisdiction,
  system: RegisterKind,
  fields: ReadonlyMap<string, T>,
  use: string,
): { label: string; field: T } | null {
  for (const e of useEntries(j, REGISTER_WORDS, use, system)) {
    const re = compile(e.pattern);
    if (!re) continue;
    for (const [label, field] of fields) if (re.test(label)) return { label, field };
  }
  return null;
}

/** One use of a register's words as a piece to compose into a reader's pattern. */
export const wordPiece = (j: Jurisdiction, system: RegisterKind, use: string): string =>
  usePiece(j, REGISTER_WORDS, use, system);

/** The page's address tested against the jurisdiction: a `systems` entry whose origin is the kind. */
export function addressOf(
  page: RegisterPage,
  kind: RegisterKind,
  j: Jurisdiction,
): { ok: true; system: string } | { ok: false; why: RegisterAddressCode } {
  const locator = typeof page?.locator === "string" ? page.locator : "";
  if (!locator) return { ok: false, why: "no_address" };
  const r = systemOf(j, [locator]);
  if (r.origin === kind) return { ok: true, system: r.origin };
  if (r.origin !== null) return { ok: false, why: "address_other_system" };
  return { ok: false, why: r.why };
}

/** Which kind of page one of the right address is when it is not a register, read from its own words (the
 *  jurisdiction's `register_words` for a sign-in, an error and a search) and forms. */
export function notRegister(html: string, j: Jurisdiction, system: RegisterKind): RegisterNoMatchCode {
  const title = written(/<title\b[^<>]*>([\s\S]*?)<\/title>/i.exec(upToLast(html, /<\/title>/gi)[0])?.[1] ?? "") ?? "";
  const signIn = useRegex(j, REGISTER_WORDS, "sign_in", "", system);
  if (/<input\b[^<>]*type\s*=\s*["']?password/i.test(html) || signIn?.test(title)) return "sign_in_page";
  if (useRegex(j, REGISTER_WORDS, "error", "", system)?.test(title)) return "error_page";
  const headings = [...upToLast(html, /<\/h[1-3]\s*>/gi)[0].matchAll(/<h[1-3]\b[^<>]*>([\s\S]*?)<\/h[1-3]\s*>/gi)]
    .map((m) => textOf(m[1]))
    .join(" ");
  const search = wordPiece(j, system, "search");
  const searchButton =
    new RegExp(`<(?:input|button)\\b[^<>]*\\bvalue\\s*=\\s*["']\\s*${search}\\s*["']`, "i").test(html) ||
    new RegExp(`<button\\b[^<>]*>\\s*${search}\\s*<\\/button>`, "i").test(html);
  if (
    useRegex(j, REGISTER_WORDS, "search", "", system)?.test(`${title} ${headings}`) ||
    (/<form\b/i.test(html) && searchButton)
  )
    return "search_page";
  return "not_register";
}

/** The detection for a page: certain with the address and the structure, likely on the structure alone, never a
 *  match without it. */
export function detection(
  page: RegisterPage,
  kind: RegisterKind,
  j: Jurisdiction,
  structure: boolean,
): RegisterDetection {
  const lacking = registerLacking(j, kind);
  if (lacking) return { match: false, code: lacking };
  if (!structure) return { match: false, code: notRegister(String(page?.text ?? ""), j, kind) };
  const a = addressOf(page, kind, j);
  return a.ok
    ? { match: true, confidence: "certain", system: a.system }
    : { match: true, confidence: "likely", why: a.why };
}

/** The proceeding's number recognized in the jurisdiction's proceeding space, or null with why. */
// canon:p3dmzw — A proceeding is registered with its forum, number, kind and parties by role, and labeled neutrally
export function proceedingNumber(
  j: Jurisdiction,
  asWritten: string | null,
): { number: Recognized | null; why: NumberUnrecognizedCode | null } {
  if (!asWritten) return { number: null, why: "not_stated" };
  const r = recognize(j, "proceeding", asWritten);
  return r ? { number: r, why: null } : { number: null, why: "form_unknown" };
}

// The words a register uses to state a document sealed or unsealed are the jurisdiction's `register_words`. A request to
// seal states nothing about a document being sealed; "sealed" written of a document, or leave to file under seal
// granted, does. It is the row's statement, never this package's finding.
export interface SealingWords {
  readonly unsealed: RegExp | null;
  readonly sealed: RegExp | null;
  readonly underSeal: RegExp | null;
  readonly request: RegExp | null;
  readonly granted: RegExp | null;
}
export function sealingWords(j: Jurisdiction, system?: RegisterKind): SealingWords {
  const w = (use: string) => useRegex(j, REGISTER_WORDS, use, "", system);
  return {
    unsealed: w("unsealed"),
    sealed: w("sealed"),
    underSeal: w("under_seal"),
    request: w("seal_request"),
    granted: w("granted"),
  };
}

// canon:0tsxa5 — A register is a reading, not a store, and its rows are never findings
export function sealingOf(text: string | null, words: SealingWords): Sealing {
  const t = String(text ?? "");
  if (words.unsealed?.test(t)) return "unsealed";
  if (words.sealed?.test(t)) return "sealed";
  if (words.underSeal?.test(t)) return words.request?.test(t) && !words.granted?.test(t) ? null : "sealed";
  return null;
}

/** A register row, every field as written, its sealing read from its text and its documents' descriptions. */
export function row(
  r: Omit<RegisterRow, "sealing" | "documents"> & Partial<Pick<RegisterRow, "documents">>,
  words: SealingWords,
): RegisterRow {
  const documents = r.documents ?? [];
  return {
    ...r,
    documents,
    sealing: sealingOf([r.text, ...documents.map((d) => d.description)].filter(Boolean).join(" "), words),
  };
}

/** Rows whose keys collide on one reading told apart by their order among their twins; the first keeps its key. */
function distinctKeys(rows: readonly RegisterRow[]): RegisterRow[] {
  const seen = new Map<string, number>();
  return rows.map((r) => {
    const n = (seen.get(r.key) ?? 0) + 1;
    seen.set(r.key, n);
    return n > 1 ? { ...r, key: `${r.key}#${n}` } : r;
  });
}

export interface Pagination {
  readonly page: RegisterReading["page"];
  readonly complete: boolean;
  readonly incomplete: IncompleteCode | null;
}

/** The pagination as the register states it; complete only on its one and only page. */
export function pageOf(n: number | null, of: number | null): Pagination {
  if (n === null || of === null)
    return { page: { n: null, of: null, mayContinue: false }, complete: false, incomplete: "no_pagination" };
  const complete = n === 1 && of === 1;
  return { page: { n, of, mayContinue: n < of }, complete, incomplete: complete ? null : "page_of_several" };
}

/** A reading assembled; a page that should carry a register and holds no row has failed. */
export function reading(r: {
  kind: RegisterKind;
  proceeding: RegisterProceeding;
  parties: RegisterParty[];
  rows: RegisterRow[];
  keyBasis: KeyBasis;
  pagination: Pagination;
  provisional: boolean;
  register?: boolean;
  page: RegisterPage;
  failed?: RegisterFailureCode | null;
  unkeyed?: number[];
}): RegisterReading {
  const register = r.register !== false;
  const failed = r.failed ?? (register && !r.rows.length ? "no_rows" : null);
  return {
    kind: r.kind,
    proceeding: r.proceeding,
    parties: r.parties,
    rows: distinctKeys(r.rows),
    keyBasis: r.keyBasis,
    complete: r.pagination.complete,
    incomplete: r.pagination.incomplete,
    page: r.pagination.page,
    provisional: r.provisional,
    register,
    at: typeof r.page?.at === "string" ? r.page.at : null,
    failed,
    unkeyed: r.unkeyed ?? [],
  };
}

// ---- comparing two readings ----

const PROCEEDING_FIELDS = ["numberAsWritten", "forumAsWritten", "kindAsWritten", "filed"] as const;

const rowFacts = (r: RegisterRow): Keyed => ({
  key: r.key,
  facts: {
    date: r.date,
    text: r.text,
    filer: r.filer,
    kindAsWritten: r.kindAsWritten,
    links: r.links.map((l) => ({
      document: l.document,
      description: l.description,
      label: l.label,
      href: l.href,
      fee: l.fee,
    })),
    documents: r.documents.map((d) => ({ document: d.document, description: d.description })),
    sealing: r.sealing,
  },
});

// Under a composite key, the row gone and the row added most likely one row with a key field edited: they share at
// least three of four key fields, or the same document link.
function counterparts(gone: readonly RegisterRow[], appeared: readonly RegisterRow[]): Map<string, string> {
  const pairs = new Map<string, string>();
  const parts = (r: RegisterRow) => [r.date, r.kindAsWritten, r.filer, r.text];
  const used = new Set<string>();
  for (const g of gone) {
    let best: RegisterRow | null = null;
    let bestScore = 0;
    const gp = parts(g);
    for (const a of appeared) {
      if (used.has(a.key)) continue;
      const ap = parts(a);
      const sameLink = g.links.some((l) => a.links.some((m) => m.href === l.href));
      let score = 0;
      for (let i = 0; i < 4; i++) if (gp[i] != null && gp[i] === ap[i]) score++;
      if (sameLink) score += 4;
      if (score > bestScore && (score >= 3 || sameLink)) {
        best = a;
        bestScore = score;
      }
    }
    if (best) {
      pairs.set(g.key, best.key);
      pairs.set(best.key, g.key);
      used.add(best.key);
    }
  }
  return pairs;
}

const partyKey = (p: RegisterParty): string => `${p.roleAsWritten ?? ""}\u0000${p.name}`;

// canon:0tsxa5 — A register is a reading, not a store, and its rows are never findings
export function compareRegisters(before: RegisterReading, after: RegisterReading): Comparison {
  const a = before;
  const b = after;
  if (!a || !b || a.failed || b.failed) return { ok: false, code: "reading_failed" };
  if (a.kind !== b.kind) return { ok: false, code: "readings_differ" };
  const na = a.proceeding.numberAsWritten;
  const nb = b.proceeding.numberAsWritten;
  if (na && nb && na !== nb) return { ok: false, code: "readings_differ" };
  const registers = a.register || b.register;
  if (registers && (!a.rows.length || !b.rows.length)) return { ok: false, code: "reading_empty" };

  const changes: Change[] = [];
  const pa = a.proceeding;
  const pb = b.proceeding;
  if (pa.statusAsWritten !== pb.statusAsWritten)
    changes.push(change("status_changed", null, "statusAsWritten", pa.statusAsWritten, pb.statusAsWritten));
  if (pa.caption !== pb.caption) changes.push(change("item_changed", null, "caption", pa.caption, pb.caption));
  for (const f of PROCEEDING_FIELDS) if (pa[f] !== pb[f]) changes.push(change("item_changed", null, f, pa[f], pb[f]));
  const ptA = new Map(a.parties.map((p) => [partyKey(p), p]));
  const ptB = new Map(b.parties.map((p) => [partyKey(p), p]));
  const party = (p: RegisterParty): JsonValue => ({ name: p.name, roleAsWritten: p.roleAsWritten });
  for (const [k, p] of ptA) if (!ptB.has(k)) changes.push(change("item_changed", null, "parties", party(p), null));
  for (const [k, p] of ptB) if (!ptA.has(k)) changes.push(change("item_changed", null, "parties", null, party(p)));

  const d = diff(a.rows.map(rowFacts), b.rows.map(rowFacts));
  const byKeyA = new Map(a.rows.map((r) => [r.key, r]));
  const byKeyB = new Map(b.rows.map((r) => [r.key, r]));
  const composite = (b.keyBasis ?? a.keyBasis) === "composite";
  const pairs = composite
    ? counterparts(
        d.gone.flatMap((e) => byKeyA.get(e.key) ?? []),
        d.appeared.flatMap((e) => byKeyB.get(e.key) ?? []),
      )
    : new Map<string, string>();
  const bothComplete = a.complete && b.complete;
  for (const e of d.gone) {
    const r = byKeyA.get(e.key);
    changes.push(
      change(
        bothComplete ? "delisted" : "possibly_delisted",
        e.key,
        null,
        r ? { entryId: r.entryId, date: r.date, text: r.text } : null,
        null,
        pairs.get(e.key),
      ),
    );
  }
  for (const e of d.appeared) {
    const r = byKeyB.get(e.key);
    changes.push(
      change(
        "item_added",
        e.key,
        null,
        null,
        r ? { entryId: r.entryId, date: r.date, text: r.text } : null,
        pairs.get(e.key),
      ),
    );
  }
  for (const alt of d.altered)
    for (const m of alt.moved)
      if (canonical(m.was) !== canonical(m.now))
        changes.push(change("outcome_changed", alt.now.key, m.fact, m.was, m.now));
  return {
    ok: true,
    changes: ordered(changes),
    unchanged: b.rows.length - d.appeared.length - d.altered.length,
    rows: b.rows.length,
  };
}
