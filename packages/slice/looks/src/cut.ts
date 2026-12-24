// An address cut back in everything looks keeps: each row that holds the longer one is expunged, and one with the
// shorter takes its place under the same key, since the log's rows are only ever added.
import { fragmentOf, normalizeAddress, originOf } from "@civicsmith/found-html-capture";
import type { Outcome } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import { type CutUnauthored, isCutBack } from "@civicsmith/kernel-provenance";
import {
  expunge,
  type HoldInPlace,
  type HoldUnknown,
  joinTransaction,
  type Row,
  type Statement,
  sql,
  type TableDeclaration,
  type Transaction,
} from "@civicsmith/kernel-store";
import type { CutAddress, LookCut, Looks } from "../contract.ts";
import { DIGEST_CUT } from "./log.ts";
import { accept, must, refuse } from "./outcome.ts";
import { addressOf, apartOf, json, keyOf } from "./shapes.ts";
import { add, LooksState, runIn } from "./state.ts";
import {
  LEAD_LOOK,
  LEAD_LOOK_WORDS,
  LEAD_WORDS,
  LOOK,
  LOOK_FOUND,
  LOOK_WORDS,
  MESSAGE,
  MESSAGE_FOUND,
  SHARE_REASON,
} from "./tables.ts";

/** An archive's address of its copy of a page: the time it was taken, then the page's own address, with its scheme or
 *  not; or the Internet Archive's own, which leads to a copy with no time given. */
const COPY =
  /^https?:\/\/(?:web\.archive\.org\/web\/(?:\d{1,14}(?:[a-z]{2}_)?\/)?|[^/]+\/(?:[^?#]*?\/)?\d{1,14}(?:[a-z]{2}_)?\/)(.+)$/is;
/** How many copies of copies an address is looked for within. */
const COPIES = 3;

/** A cut address in a row it stands apart from. */
const APART = keyOf({ kind: "cut_address" });

/** How many rows of looks are read at a time. */
const BATCH = 200;

/** Matches a text that could spell a host otherwise than in its plain letters: it holds something escaped, or a
 *  character outside ASCII. */
const SPELLED = "*[^] -$&-[^-~]*";
/** A host written in numbers, which other numbers spell too. */
const NUMBERS = /^[\d.]*$|^\[/;

/** A text with a scheme: one without is read as a web address. */
function withScheme(text: string): string {
  const given = text.trim();
  return /^(?:[a-z][a-z0-9+.-]*:\/\/|https?:)/i.test(given) ? given : `https://${given}`;
}

const plain = (text: string): string => normalizeAddress(withScheme(text).replace(/^http:/i, "https:"));

function decoded(text: string): string {
  try {
    return decodeURIComponent(text);
  } catch {
    return text;
  }
}

/** The text, and the address within it where it is an archive's of a copy, as written there and unescaped. */
function* addressesIn(text: string): Generator<string> {
  yield text;
  let at = text;
  for (let copy = 0; copy < COPIES; copy += 1) {
    const original = COPY.exec(withScheme(at))?.[1];
    if (original === undefined) return;
    yield original;
    at = decoded(original);
    yield at;
  }
}

/** Whether a text is the longer address, or an archive's address of a copy of it; `null` where the address kept is no
 *  shorter. Where the two part only after `#`, what follows it tells one search from another; else nothing there
 *  does. */
function namer(address: string, kept: string): ((text: unknown) => text is string) | null {
  const withFragment = plain(address) === plain(kept);
  const form = (text: string): string =>
    withFragment ? `${plain(text)}#${decoded(fragmentOf(text) ?? "")}` : plain(text);
  const from = form(address);
  if (from === form(kept)) return null;
  return (text): text is string => {
    if (typeof text !== "string") return false;
    for (const one of addressesIn(text)) if (form(one) === from) return true;
    return false;
  };
}

/** A subject or a result as a row holds it. */
type Part = { readonly kind: string; readonly address?: string; readonly was?: string };

/** The same, whole: an address that stands apart from its row put back into it. */
const whole = (part: Part | null, apart: unknown): Part | null =>
  part !== null && !("address" in part) && (part.kind === "address" || part.kind === "cut_address") && apart !== null
    ? addressOf(part.kind, String(apart))
    : part;

// canon:pv4be6 — A paid or account-gated result is marked only by its capturer
// canon:5d3t3q — A log row is never updated, and only purging the whole store deletes from the log
// canon:5qbxm3 — A litigation hold stops an expunging for confidentiality; one for the other three grounds proceeds, with the hold recorded on it
// canon:p832q6 — No transaction spans two scopes
export function cutLookAddress(
  looks: Looks,
  tx: Transaction,
  ctx: CallContext,
  { address, kept, hold }: LookCut,
): Outcome<true, CutUnauthored | HoldInPlace | HoldUnknown> {
  if (ctx.away) throw new TypeError("looks: nothing is cut in a call made for a member who is away");
  const state = LooksState.of(looks);
  const own = joinTransaction(tx, state.store);
  if (ctx.class !== "interface") return refuse("cut_unauthored");
  if (hold.over.form !== "whole") throw new TypeError("looks: the hold is asked of the whole store");
  // Refused whether or not anything here holds the address, so that the act stands or falls alike in every place.
  if (hold.stands !== false) return refuse(hold.stands === null ? "hold_unknown" : "hold_in_place");
  if (!isCutBack(address, kept)) throw new TypeError("looks: the address kept is not the longer one cut back");
  const names = namer(address, kept);
  if (names === null) return accept(true);
  // The host alone narrows the rows read, since a statement cannot compare addresses in their one form: a row that could
  // spell it otherwise is read too.
  const host = originOf(withScheme(address), null).host ?? "";
  const spelled = NUMBERS.test(host) ? "*" : SPELLED;
  const mark = state.draw();

  const gone = (table: TableDeclaration, key: Row): void =>
    void must(expunge(own, table, key, { ground: "confidential" }, ctx.caller, hold), `the cut of a ${table.name}`);
  /** Puts a row in the place of one that holds the longer address, its key the same. */
  const replaced = (table: TableDeclaration, row: Row, changed: Row): void => {
    const { write_order: _, ...held } = row;
    gone(table, Object.fromEntries(table.key.map((column) => [column, row[column] ?? null])));
    add(own, table, { ...held, ...changed });
  };
  /** The part cut back where it is the address, cut before or not, else `null`. */
  const cut = (part: Part | null): CutAddress | null =>
    part !== null && (part.kind === "address" || part.kind === "cut_address") && names(part.address)
      ? { kind: "cut_address", address: kept, was: part.was ?? mark }
      : null;

  const reached = new Set<unknown>();
  // A row written again is read once more, at the end, and no longer names the address. What stood apart from it because
  // it was taken from a source stands apart still, so that it goes with its source.
  const looksCut = (table: TableDeclaration, after: (order: number) => Statement): void => {
    for (let order = 0; ; ) {
      const rows = runIn(own, after(order));
      for (const { id = null, subject, result, words, found, source = null } of rows) {
        const about = json<Part>(subject);
        const described = about.kind === "described" && names(words);
        const cutSubject = cut(described ? { kind: "address", address: words } : whole(about, words));
        const cutResult = cut(whole(json<Part | null>(result), found));
        if (cutSubject === null && cutResult === null) continue;
        const [row] = runIn(own, sql`SELECT * FROM ${table} WHERE id = ${id}`);
        if (row === undefined) throw new TypeError("looks: a look read in this transaction is not held");
        replaced(table, row, {
          first_order: row.first_order ?? row.write_order ?? null,
          ...(cutSubject === null
            ? {}
            : source === null
              ? { subject: keyOf(cutSubject), subject_key: keyOf(cutSubject) }
              : { subject: APART }),
          ...(cutResult === null ? {} : { result: found === null ? keyOf(cutResult) : APART }),
        });
        if (described) gone(LOOK_WORDS, { look: id });
        else if (cutSubject !== null && source !== null)
          replaced(LOOK_WORDS, { look: id, source }, { subject: APART, words: apartOf(cutSubject) });
        if (cutResult !== null && found !== null) {
          const [held] = runIn(own, sql`SELECT * FROM ${LOOK_FOUND} WHERE look = ${id}`);
          if (held !== undefined) replaced(LOOK_FOUND, held, { address: apartOf(cutResult) });
        }
        reached.add(id);
      }
      if (rows.length < BATCH) return;
      order = Number(rows.at(-1)?.write_order);
    }
  };
  looksCut(
    LOOK,
    (order) =>
      sql`SELECT * FROM (SELECT l.id, l.write_order, l.subject, l.result, w.words, w.source, f.address AS found, l.subject || coalesce(l.result, '') || coalesce(w.words, '') || coalesce(f.address, '') AS said FROM ${LOOK} AS l LEFT JOIN ${LOOK_WORDS} AS w ON w.look = l.id LEFT JOIN ${LOOK_FOUND} AS f ON f.look = l.id WHERE l.write_order > ${order}) WHERE instr(lower(said), ${host}) > 0 OR said GLOB ${spelled} ORDER BY write_order LIMIT ${BATCH}`,
  );
  looksCut(
    LEAD_LOOK,
    (order) =>
      sql`SELECT id, write_order, subject, result, NULL AS words, NULL AS found FROM ${LEAD_LOOK} WHERE write_order > ${order} AND (instr(lower(result), ${host}) > 0 OR result GLOB ${spelled}) ORDER BY write_order LIMIT ${BATCH}`,
  );
  // A message's digest was made over the address of its own look, which the row it was counted on may not say.
  for (const row of runIn(
    own,
    sql`SELECT * FROM ${MESSAGE} WHERE found_at IS NOT NULL OR look IN (SELECT value FROM json_each(${JSON.stringify([...reached])}))`,
  ))
    if (reached.has(row.look) || names(row.found_at)) replaced(MESSAGE, row, { digest: DIGEST_CUT, found_at: null });
  for (const { sender = null, message = null, address: found } of runIn(own, sql`SELECT * FROM ${MESSAGE_FOUND}`)) {
    if (!names(found)) continue;
    gone(MESSAGE_FOUND, { sender, message });
    const [row] = runIn(own, sql`SELECT * FROM ${MESSAGE} WHERE sender = ${sender} AND message = ${message}`);
    if (row !== undefined && row.digest !== DIGEST_CUT) replaced(MESSAGE, row, { digest: DIGEST_CUT });
  }

  for (const [table, columns, held] of [
    [
      LEAD_WORDS,
      ["words", "locator"],
      sql`SELECT * FROM ${LEAD_WORDS} WHERE instr(lower(words || coalesce(locator, '')), ${host}) > 0 OR words || coalesce(locator, '') GLOB ${spelled}`,
    ],
    [
      LEAD_LOOK_WORDS,
      ["words"],
      sql`SELECT * FROM ${LEAD_LOOK_WORDS} WHERE instr(lower(words), ${host}) > 0 OR words GLOB ${spelled}`,
    ],
    [
      SHARE_REASON,
      ["reason"],
      sql`SELECT * FROM ${SHARE_REASON} WHERE instr(lower(reason), ${host}) > 0 OR reason GLOB ${spelled}`,
    ],
  ] as const)
    for (const row of runIn(own, held)) {
      const texts = columns.filter((column) => names(row[column]));
      if (texts.length > 0) replaced(table, row, Object.fromEntries(texts.map((column) => [column, kept])));
    }
  return accept(true);
}
