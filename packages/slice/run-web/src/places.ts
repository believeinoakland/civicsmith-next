// The places runs proposed to look, for the frontier of the log of looks: an address that a run tried and a document
// showed it. Each is seen, and is known, by whoever sees the document, asked at every reading.
import { documentFacts } from "@civicsmith/intake-capture";
import type { Id } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import { type Row, sql } from "@civicsmith/kernel-store";
import type * as C from "../contract.ts";
import { alikeOf } from "./shown.ts";
import { documentsSeen, State } from "./state.ts";
import { PLACE } from "./tables.ts";
import { accept, limitOf } from "./values.ts";

const PAGE_MOST = 200;
/** The levels at which a run proposes to look somewhere: an address leads to a document, on the open web. */
const LEVELS: readonly string[] = ["internet", "documents"];

/** Of rows in the order of their marks, those whose document the call sees. */
const seenOf = (state: State, ctx: CallContext, rows: readonly Row[]): readonly Row[] => {
  const seen = documentsSeen(
    state,
    ctx,
    rows.map((row) => String(row.document)),
  );
  return rows.filter((row) => seen.has(String(row.document)));
};
/** The place at an address that the call is told of: the first it may see, and so the same in every page. */
const placeAt = (state: State, ctx: CallContext, alike: string): Row | undefined =>
  seenOf(state, ctx, state.rows(sql`SELECT * FROM ${PLACE} WHERE alike = ${alike} ORDER BY mark`))[0];
const howOf = (row: Row) => ({ foundIn: String(row.document) as Id<string>, throughHunch: false });

export const placesProposed: typeof C.placesProposed = (web, level) => {
  const state = State.of(web);
  if (!LEVELS.includes(level))
    return {
      page: () => accept({ items: [], next: null }),
      known: (_ctx, subjects) => accept(subjects.map(() => null)),
    };
  return {
    page: (ctx, after, limit) => {
      const most = limitOf(limit, PAGE_MOST);
      const items: { readonly mark: string; readonly row: Row }[] = [];
      // One more than the page holds is looked for, which tells whether another page follows.
      for (let from = after ?? ""; items.length <= most; ) {
        const rows = state.rows(sql`SELECT * FROM ${PLACE} WHERE mark > ${from} ORDER BY mark LIMIT ${PAGE_MOST}`);
        for (const row of seenOf(state, ctx, rows))
          if (items.length <= most && placeAt(state, ctx, String(row.alike))?.mark === row.mark)
            items.push({ mark: String(row.mark), row });
        const last = rows.at(-1);
        if (last === undefined || rows.length < PAGE_MOST) break;
        from = String(last.mark);
      }
      const page = items.slice(0, most);
      return accept({
        items: page.map(({ row }) => ({
          subject: { kind: "address" as const, address: String(row.address) },
          // The record named the address as it took the document in; and a look at one leaves a trace beside the log only
          // where it brought a document in.
          entered: documentFacts(state.given.capturing, [String(row.document) as Id<string>])[0]?.entered ?? null,
          trace: "positive_only" as const,
          ...howOf(row),
        })),
        next: items.length > most ? (page.at(-1)?.mark ?? null) : null,
      });
    },
    known: (ctx, subjects) =>
      accept(
        subjects.map((subject) => {
          if (subject.kind !== "address") return null;
          const row = placeAt(state, ctx, alikeOf(subject.address));
          return row === undefined ? null : howOf(row);
        }),
      ),
  };
};
