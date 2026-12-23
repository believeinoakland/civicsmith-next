// The parts of a document that hold the words of a question or a project, proposed for interpreting with no model
// asked. A proposal is worked out as it is asked for and kept nowhere.
import type { Extent } from "@civicsmith/found-passages";
import type { Outcome } from "@civicsmith/kernel-grammar";
import type { CallContext, OffendingItems } from "@civicsmith/kernel-ops";
import { type Row, sql } from "@civicsmith/kernel-store";
import type { AcquisitionPage, NoText, PartProposed } from "../contract.ts";
import type * as D from "./declare.ts";
import { wordsIn } from "./naming.ts";
import { accept, refuse } from "./outcome.ts";
import { keyOf } from "./places.ts";
import { openText, seesPurpose } from "./sight.ts";
import type { AcquisitionState } from "./state.ts";
import { PART, UNIT } from "./tables.ts";
import { json, pageOf, position, readPosition, roomFor } from "./values.ts";

/** The most words of a question looked for, and the fewest letters of one: shorter ones stand in every part. */
const WORDS_MOST = 40;
const LETTERS_LEAST = 4;

// canon:ekk9ac — What is interpreted in a document is what a member opens, cites or asks for, never everything up to a size
export function proposedParts(
  state: AcquisitionState,
  ctx: CallContext,
  { document, for: purpose, after, limit }: D.ArgsOf<typeof D.proposedParts>,
): Outcome<
  AcquisitionPage<PartProposed>,
  "document_unknown" | "document_not_in_use" | NoText | "purpose_unknown" | "words_unreadable" | "position_malformed",
  OffendingItems
> {
  const opened = openText(state, ctx, document);
  if (!opened.ok) return opened;
  if ((purpose.question === null && purpose.project === null) || !seesPurpose(state, ctx, purpose))
    return refuse("purpose_unknown");
  const said = state.slots.purposeWords?.(ctx, purpose) ?? null;
  if (said === null) return refuse("words_unreadable");
  const wanted = new Map(
    said
      .flatMap((text) => wordsIn(text).map((word) => [word, word] as const))
      .filter(([word]) => word.length >= LETTERS_LEAST),
  );
  const words = [...wanted.keys()].slice(0, WORDS_MOST);
  const from = after === null ? null : readPosition(after, "proposed", 3);
  if (after !== null && from === null) return refuse("position_malformed");
  const { reading } = opened.value.reading;
  const found: { readonly row: Row; readonly held: readonly string[] }[] = [];
  for (let at: readonly [number, number] = [-1, 0]; words.length > 0; ) {
    const rows = state.rows(
      sql`SELECT ord, sub, place, text FROM ${UNIT} WHERE reading = ${reading} AND (ord, sub) > (${at[0]}, ${at[1]}) ORDER BY ord, sub LIMIT 500`,
    );
    for (const row of rows) {
      const own = new Set(wordsIn(String(row.text)));
      const held = words.filter((word) => own.has(word));
      if (held.length > 0) found.push({ row: { ord: row.ord ?? 0, sub: row.sub ?? 0, place: row.place ?? "" }, held });
    }
    const last = rows.at(-1);
    if (last === undefined || rows.length < 500) break;
    at = [Number(last.ord), Number(last.sub)];
  }
  // Those that hold the most first, and in the document's order among as many.
  const placeOf = ({ row, held }: (typeof found)[number]): readonly [number, number, number] => [
    -held.length,
    Number(row.ord),
    Number(row.sub),
  ];
  const before = (a: readonly number[], b: readonly number[]): number =>
    (a[0] ?? 0) - (b[0] ?? 0) || (a[1] ?? 0) - (b[1] ?? 0) || (a[2] ?? 0) - (b[2] ?? 0);
  const rest = found
    .filter((one) => from === null || before(placeOf(one), from) > 0)
    .sort((a, b) => before(placeOf(a), placeOf(b)));
  return accept(
    pageOf(
      rest,
      roomFor(ctx, limit),
      ({ row, held }): PartProposed => ({
        part: json(row.place),
        words: held,
        interpreted: isInterpreted(state, document, json<Extent>(row.place)),
      }),
      (one) => position("proposed", ...placeOf(one)),
    ),
  );
}

const isInterpreted = (state: AcquisitionState, document: string, place: Extent): boolean =>
  state.row(sql`SELECT 1 AS held FROM ${PART} WHERE document = ${document} AND part = ${keyOf(place)}`) !== null;
