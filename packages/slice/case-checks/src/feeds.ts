// What tells that something a case rests on moved, one undone included: the feeds of the packages beneath, those of the
// two slots, and this package's own. A case keeps of each how far it stood before anything was composed (`headsOf`),
// so that nothing slips between; whoever judges a prepared case reads on from there.

import { useChangesAfter } from "@civicsmith/intake-file-safety";
import { attributionsChanged } from "@civicsmith/intake-sources";
import { documentsGone } from "@civicsmith/intake-withholding";
import type { Id, Instant } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import { type Actor, type ExpungeGround, sql } from "@civicsmith/kernel-store";
import { lensMovedAfter } from "@civicsmith/slice-bias";
import type { MoveTold, RuleOf } from "@civicsmith/slice-case-check-forms";
import type { CaseDraftId } from "@civicsmith/slice-case-drafts";
import { evidenceMovedAfter } from "@civicsmith/slice-case-evidence";
import { observationsChangedAfter } from "@civicsmith/slice-content";
import { contradictionsChangedAfter } from "@civicsmith/slice-contradiction";
import { importChangesAfter } from "@civicsmith/slice-import";
import { type QuestionId, questionsChangedAfter } from "@civicsmith/slice-inquiry";
import { projectChangedAfter } from "@civicsmith/slice-project-stances";
import { movesAfter } from "@civicsmith/slice-publication";
import { rowsMovedAfter } from "@civicsmith/slice-registers";
import { bindingsChangedAfter } from "@civicsmith/substrate-norm-binding";
import { normsChangedAfter } from "@civicsmith/substrate-norms";
import type * as C from "../contract.ts";
import type { State } from "./state.ts";
import { ACKNOWLEDGED } from "./tables.ts";

/** One page of a feed: its entries in order, and the position to read on from, `null` for none given. */
type Page<Entry> = { readonly entries: readonly Entry[]; readonly next: unknown };
/** The most entries one page asks for. */
const PAGE = 500;

/** Each feed of a list that every project shares, or of one project's, as a page read after a position of its own. */
export const FEEDS = {
  stances: ({ given }: State, project: Id<string>, after: never) => {
    const { changes, next } = projectChangedAfter(given.stances, project, after, PAGE);
    return { entries: changes, next };
  },
  questions: ({ given }: State, _: Id<string>, after: never) => {
    const { changes, next } = questionsChangedAfter(given.inquiries, after, PAGE);
    return { entries: changes, next };
  },
  conflicts: ({ given }: State, _: Id<string>, after: never) => {
    const { changes, next } = contradictionsChangedAfter(given.contradictions, after, PAGE);
    return { entries: changes, next };
  },
  imports: ({ given }: State, _: Id<string>, after: never) => {
    const { items, next } = importChangesAfter(given.importing, after, PAGE);
    return { entries: items, next };
  },
  sources: ({ given }: State, _: Id<string>, after: never) => {
    const { changed, next } = attributionsChanged(given.sources, after, PAGE);
    // The position's type is another package's own, which this one doesn't name.
    return {
      entries: changed as readonly { readonly position: Kept; readonly document: Id<string> }[],
      next: next as Kept,
    };
  },
  file_use: ({ given }: State, _: Id<string>, after: never) => {
    const { changes, next } = useChangesAfter(given.safety, after, PAGE);
    return { entries: changes, next };
  },
  documents_gone: ({ given }: State, _: Id<string>, after: never) => {
    const { gone, next } = documentsGone(given.withholding, after, PAGE);
    // The position's type is another package's own, which this one doesn't name.
    const entries: readonly {
      readonly position: Kept;
      readonly document: Id<"INFO">;
      readonly ground: ExpungeGround;
      readonly by: Actor;
      readonly at: Instant;
    }[] = gone;
    const on: Kept = next;
    return { entries, next: on };
  },
  observations: ({ given }: State, _: Id<string>, after: never) => {
    const { changes, next } = observationsChangedAfter(given.contents, after, PAGE);
    return { entries: changes, next };
  },
  rows: ({ given }: State, _: Id<string>, after: never) => {
    const { moved, next } = rowsMovedAfter(given.registers, after, PAGE);
    return { entries: moved, next };
  },
  norms: ({ given }: State, _: Id<string>, after: never) => {
    const { changes, next } = normsChangedAfter(given.norms, after, PAGE);
    return { entries: changes, next };
  },
  bindings: ({ given }: State, _: Id<string>, after: never) => {
    const { changes, next } = bindingsChangedAfter(given.bindings, after, PAGE);
    return { entries: changes, next };
  },
  lens: ({ given }: State, _: Id<string>, after: never) => {
    const { moved, next } = lensMovedAfter(given.bias, after, PAGE);
    return { entries: moved, next };
  },
  published: ({ given }: State, _: Id<string>, after: never) => {
    const { items, next } = movesAfter(given.publication, after, PAGE);
    return { entries: items, next };
  },
  evidence: ({ given }: State, project: Id<string>, after: never) => {
    const { moved, next } = evidenceMovedAfter(given.evidencing, project, after, PAGE);
    return { entries: moved, next };
  },
} as const satisfies Readonly<Record<string, (state: State, project: Id<string>, after: never) => Page<unknown>>>;
export type FeedName = keyof typeof FEEDS;
/** What `MoveTold` calls each of these feeds: of two that are told by one name, both are read. */
// canon:4v8k5m — A held check is void as soon as anything it covered changes
export const TOLD_BY: Readonly<Record<FeedName, MoveTold>> = {
  stances: "stances",
  questions: "questions",
  conflicts: "conflicts",
  imports: "imports",
  sources: "sources",
  file_use: "file_use",
  documents_gone: "removals",
  observations: "removals",
  rows: "rows",
  norms: "norms",
  bindings: "norms",
  lens: "lens",
  published: "published",
  evidence: "evidence",
};
/** What one entry of a feed is. */
export type EntryOf<F extends FeedName> = (typeof FEEDS)[F] extends (
  state: State,
  project: Id<string>,
  after: never,
) => { readonly entries: readonly (infer Entry)[] }
  ? Entry
  : never;
/** A position as it is kept: whatever its owner gave, `null` for the start. */
export type Kept = string | number | null;

const placeOf = (entry: unknown): Kept | undefined => (entry as { readonly position?: Kept } | undefined)?.position;
/** Every entry of a feed after a position, and the position reached. */
export function readOn<F extends FeedName>(
  state: State,
  feed: F,
  project: Id<string>,
  from: Kept,
  each: (entry: EntryOf<F>) => void = () => undefined,
): Kept {
  for (let after = from; ; ) {
    const { entries, next } = FEEDS[feed](state, project, after as never);
    for (const entry of entries) each(entry as EntryOf<F>);
    const reached = (next as Kept) ?? placeOf(entries.at(-1)) ?? after;
    if (next === null || reached === after) return reached;
    after = reached;
  }
}

/** Which case a slot is asked of, with the rules that its owners put into it. */
// canon:1vvs96 — A case may claim no broken rule: whether it sets an act beside a rule is its owners' choice, in every edition
export type OfCase = {
  readonly draft: CaseDraftId;
  readonly case: Id<"CASE"> | null;
  readonly findings: readonly QuestionId[];
  readonly rules: readonly RuleOf[];
};
/** How far everything stands that tells of a change, by what tells it. A slot that nothing fills, or that can't tell,
 *  has `null`: nothing is composed over it. */
export type Heads = {
  readonly feeds: Readonly<Record<FeedName, Kept>>;
  readonly outward_acts: string | null;
  readonly determinations: string | null;
  readonly acknowledged: number;
};
export function headsOf(state: State, project: Id<string>, of: OfCase, within?: CallContext): Heads {
  const feeds = Object.fromEntries(
    (Object.keys(FEEDS) as FeedName[]).map((feed) => [feed, readOn(state, feed, project, null)]),
  ) as Record<FeedName, Kept>;
  return {
    feeds,
    outward_acts: slotMoved(() => state.outwardActs?.movedAfter(project, of, null) ?? null)?.next ?? null,
    determinations:
      slotMoved(() => state.determinations?.movedAfter(project, { ...of, words: [], acts: [] }, null, within) ?? null)
        ?.next ?? null,
    acknowledged: lastAct(state, project, of.draft),
  };
}
/** What a slot answers, or `null` where it throws. */
export function slotMoved(ask: () => C.SlotMoved): C.SlotMoved {
  try {
    return ask();
  } catch {
    return null;
  }
}
/** The last act by which an owner acknowledged something for a draft, 0 for none. */
export function lastAct(state: State, project: string, draft: string): number {
  const [row] = state.rows(
    project,
    sql`SELECT max(act) AS last FROM ${ACKNOWLEDGED} WHERE project = ${project} AND draft = ${draft}`,
  );
  return Number(row?.last ?? 0);
}
