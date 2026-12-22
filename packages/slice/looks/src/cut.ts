// An address cut back in everything looks keeps: each row that holds the longer one is expunged, and one with the
// shorter takes its place under the same key, since the log's rows are only ever added.
import { normalizeAddress, originOf } from "@civicsmith/found-html-capture";
import type { Outcome } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import type { CutUnauthored } from "@civicsmith/kernel-provenance";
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
import { json, keyOf } from "./shapes.ts";
import { add, LooksState, runIn } from "./state.ts";
import { LEAD_LOOK, LEAD_LOOK_WORDS, LEAD_WORDS, LOOK, LOOK_WORDS, MESSAGE, SHARE_REASON } from "./tables.ts";

/** An archive's address of its copy of a page: the time it was taken, then the page's own address. */
const COPY = /^https?:\/\/[^/]+\/(?:[^?#]*\/)?\d{4,14}(?:[a-z]{2}_)?\/(https?:\/\/.+)$/is;

const plain = (text: string): string => normalizeAddress(text.trim().replace(/^http:\/\//i, "https://"));

/** Whether a text is the address, or an archive's address of a copy of it. */
function namer(address: string): (text: unknown) => text is string {
  const from = plain(address);
  return (text): text is string =>
    typeof text === "string" && (plain(text) === from || plain(COPY.exec(text.trim())?.[1] ?? "") === from);
}

/** A subject or a result as a row holds it. */
type Part = { readonly kind: string; readonly address?: string; readonly was?: string };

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
  const state = LooksState.of(looks);
  const own = joinTransaction(tx, state.store);
  if (ctx.class !== "interface") return refuse("cut_unauthored");
  if (hold.over.form !== "whole") throw new TypeError("looks: the hold is asked of the whole store");
  // Refused whether or not anything here holds the address, so that the act stands or falls alike in every place.
  if (hold.stands !== false) return refuse(hold.stands === null ? "hold_unknown" : "hold_in_place");
  if (plain(address) === plain(kept)) return accept(true);
  const names = namer(address);
  // The host alone narrows the rows read, since a statement cannot compare addresses in their one form.
  const host = originOf(address.trim(), null).host ?? "";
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

  const reached: string[] = [];
  const looksCut = (table: TableDeclaration, held: Statement): void => {
    for (const { id = null, subject, result, words } of runIn(own, held)) {
      const about = json<Part>(subject);
      const described = about.kind === "described" && names(words);
      const cutSubject = described ? cut({ kind: "address", address: words }) : cut(about);
      const cutResult = cut(json<Part | null>(result));
      if (cutSubject === null && cutResult === null) continue;
      const [row] = runIn(own, sql`SELECT * FROM ${table} WHERE id = ${id}`);
      replaced(table, row as Row, {
        ...(cutSubject === null ? {} : { subject: keyOf(cutSubject), subject_key: keyOf(cutSubject) }),
        ...(cutResult === null ? {} : { result: keyOf(cutResult) }),
      });
      if (described) gone(LOOK_WORDS, { look: id });
      reached.push(String(id));
    }
  };
  looksCut(
    LOOK,
    sql`SELECT l.id, l.subject, l.result, w.words FROM ${LOOK} AS l LEFT JOIN ${LOOK_WORDS} AS w ON w.look = l.id WHERE instr(lower(l.subject || coalesce(l.result, '') || coalesce(w.words, '')), ${host}) > 0 ORDER BY l.write_order`,
  );
  looksCut(
    LEAD_LOOK,
    sql`SELECT l.id, l.subject, l.result, NULL AS words FROM ${LEAD_LOOK} AS l WHERE instr(lower(l.result), ${host}) > 0 ORDER BY l.write_order`,
  );
  for (const row of runIn(
    own,
    sql`SELECT * FROM ${MESSAGE} WHERE look IN (SELECT value FROM json_each(${JSON.stringify(reached)}))`,
  ))
    replaced(MESSAGE, row, { digest: DIGEST_CUT });

  for (const [table, columns, held] of [
    [
      LEAD_WORDS,
      ["words", "locator"],
      sql`SELECT * FROM ${LEAD_WORDS} WHERE instr(lower(words || coalesce(locator, '')), ${host}) > 0`,
    ],
    [LEAD_LOOK_WORDS, ["words"], sql`SELECT * FROM ${LEAD_LOOK_WORDS} WHERE instr(lower(words), ${host}) > 0`],
    [SHARE_REASON, ["reason"], sql`SELECT * FROM ${SHARE_REASON} WHERE instr(lower(reason), ${host}) > 0`],
  ] as const)
    for (const row of runIn(own, held)) {
      const texts = columns.filter((column) => names(row[column]));
      if (texts.length > 0) replaced(table, row, Object.fromEntries(texts.map((column) => [column, kept])));
    }
  return accept(true);
}
