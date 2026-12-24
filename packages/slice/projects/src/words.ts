// The words members wrote, each text under the act that wrote it. No other table, no bundle and no log holds one.
import type { Instant } from "@civicsmith/kernel-grammar";
import { type Actor, type Row, sql, type Transaction } from "@civicsmith/kernel-store";
import type { DraftMark } from "@civicsmith/kernel-work";
import type * as C from "../contract.ts";
import type { Act, Doing, Text, TextPart } from "./acts.ts";
import { runIn, type Shelf } from "./state.ts";
import { WORDS } from "./tables.ts";
import { json, keyOf, textOrNull } from "./values.ts";

/** What a text is on, as `projectWordsKept` says it. */
function topicOf(act: Act): C.WordsKept["on"] {
  const TOPICS: Readonly<Record<Doing["did"], C.WordsKept["on"]>> = {
    objective: "objective",
    condition: "condition",
    bar: "bar",
    closed: "life",
    reopened: "life",
    milestone: "milestone",
    took_off: "milestone",
    watched: "watch",
    watches_fitted: "watch",
    changed: "selection",
    drawn_on: "stance",
    set: "stance",
    stood_on: "stance",
    applied: "stance",
    concluded: "conclusion",
    looked_again: "conclusion",
    withdrawn: "conclusion",
    kept: "report",
    tied_step: "claim",
    tied_found: "claim",
    flag_looked_at: "flag",
  };
  return act.did === "kept" ? act.is : TOPICS[act.did];
}

export function keepWords(
  shelf: Shelf,
  tx: Transaction,
  bundle: string,
  act: Act,
  part: TextPart,
  { words, drafted }: Text,
): void {
  const { project } = shelf;
  const [last] = runIn(tx, sql`SELECT max(n) AS n FROM ${WORDS} WHERE project = ${project}`);
  runIn(
    tx,
    sql`INSERT INTO ${WORDS} (project, act, part, n, bundle, topic, by_actor, at, drafted, words) VALUES (${project}, ${act.act}, ${part}, ${Number(last?.n ?? 0) + 1}, ${bundle}, ${topicOf(act)}, ${act.by}, ${act.at}, ${drafted === null ? null : keyOf(drafted)}, ${words})`,
  );
}

/** The words of one or more bundles, each text read as it stands now. */
export class Said {
  readonly #held = new Map<string, string>();
  readonly #withdrawn: ReadonlySet<string>;
  readonly #tellsOfSource: (act: C.ActId) => boolean;

  /** `withdrawn` names the acts whose author took their words back, and `tellsOfSource` judges, for a reader who takes
   *  no part in the project, what a published case keeps back. */
  constructor(
    rows: readonly Row[],
    withdrawn: ReadonlySet<string> = new Set(),
    tellsOfSource: (act: C.ActId) => boolean = () => false,
  ) {
    for (const { act, part, words } of rows) this.#held.set(`${act} ${part}`, String(words));
    this.#withdrawn = withdrawn;
    this.#tellsOfSource = tellsOfSource;
  }

  /** A text as a read gives it, `null` where the act wrote none in that part. */
  // canon:98qhc1 — Opened to the team, a hidden project's thinking is not public, and a source the case withholds stays withheld whichever option is chosen
  of(act: Act, part: TextPart): C.Written | null {
    if (!Object.hasOwn(act.texts, part)) return null;
    const drafted: DraftMark | null = act.texts[part] ?? null;
    const gone = (why: C.WordsGone): C.Written => ({ act: act.act, drafted, words: null, gone: why });
    const words = this.#held.get(`${act.act} ${part}`);
    if (words === undefined) return gone("expunged");
    if (this.#withdrawn.has(act.act)) return gone("withdrawn");
    if (this.#tellsOfSource(act.act)) return gone("source");
    return { act: act.act, drafted, words, gone: null };
  }
  /** As `of`, for a part every act of its kind writes. */
  must(act: Act, part: TextPart): C.Written {
    return this.of(act, part) ?? { act: act.act, drafted: null, words: null, gone: "expunged" };
  }
}

export const wordRows = (shelf: Shelf, bundle: string | null = null): readonly Row[] =>
  shelf.rows(
    sql`SELECT act, part, words FROM ${WORDS} WHERE project = ${shelf.project} AND (${bundle} IS NULL OR bundle = ${bundle})`,
  );

export const rowText = (row: Row): { readonly by: Actor; readonly at: Instant; readonly drafted: DraftMark | null } => {
  const drafted = textOrNull(row.drafted);
  return {
    by: String(row.by_actor) as Actor,
    at: String(row.at) as Instant,
    drafted: drafted === null ? null : json(drafted),
  };
};
