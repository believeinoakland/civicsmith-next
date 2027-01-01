// What is used of a question's reading by more than one part: the order of its codes and of its ways.
import type { NotReadCode, Shown, ValueRead } from "../contract.ts";
import { figureKey } from "./reader.ts";

/** The codes, in the contract's order, so that what is told is in one order whatever was laid first. */
const CODES: readonly NotReadCode[] = [
  "nothing_laid",
  "no_copy",
  "text_unchecked",
  "read_in_part",
  "not_that_document",
  "kind_not_shown",
  "not_from_body",
  "handing_unsaid",
  "handing_unagreed",
  "says_nothing",
  "says_several",
  "says_both",
  "words_unknown",
  "unit_differs",
  "figure_unsettled",
  "held_unread",
  "sum_unanswered",
  "evidence_removed",
  "day_missing",
  "day_unsettled",
  "other_day",
  "only_by_then",
  "same_day",
  "against_unknown",
  "act_undated",
  "calendar_unsettled",
  "better_wanted",
  "last_untold",
  "record_incomplete",
  "term_missing",
  "named_unread",
  "shown_both_ways",
  "law_untold",
  "judgment",
  "left_open",
  "rule_untold",
];
export const inOrder = (codes: Iterable<NotReadCode>): readonly NotReadCode[] =>
  [...new Set(codes)].sort((a, b) => CODES.indexOf(a) - CODES.indexOf(b));

/** Two ids or keys, by their characters and no language's order. */
export const byText = (a: string, b: string) => (a < b ? -1 : a > b ? 1 : 0);

const plain = (v: ValueRead | null) => (v && "figure" in v ? figureKey(v.figure) : v);
const sourceKey = (s: Shown) => ("laid" in s.by ? "0" : "looked" in s.by ? `1${s.by.looked}` : `2${s.by.keeper}`);
const wayKey = (s: Shown) => JSON.stringify([s.reads, plain(s.value), s.day, s.against, sourceKey(s)]);

/** The ways, one for each that is unlike the others, with every passage that shows it. */
export function merged(ways: readonly Shown[]): readonly Shown[] {
  const out = new Map<string, Shown>();
  const first = (s: Shown) => ("laid" in s.by ? (s.by.laid[0] ?? "") : "");
  for (const w of [...ways].sort((a, b) => byText(first(a), first(b)))) {
    const key = wayKey(w);
    const had = out.get(key);
    if (had && "laid" in had.by && "laid" in w.by)
      out.set(key, { ...had, by: { laid: [...new Set([...had.by.laid, ...w.by.laid])].sort(byText) } });
    else if (!had) out.set(key, w);
  }
  return [...out].sort((a, b) => byText(a[0], b[0])).map(([, w]) => w);
}
