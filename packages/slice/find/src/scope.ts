// Where a call looks, and what it is narrowed to: the things a focus, a list or a selection names, those marked, and
// what changed or awaits a review.
import type { InformationState } from "@civicsmith/intake-capture";
import type { ArgumentsMalformed } from "@civicsmith/kernel-authority";
import type { Outcome } from "@civicsmith/kernel-grammar";
import { type Id, type Instant, parseInstant } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import { type Row, sql } from "@civicsmith/kernel-store";
import type { Only, Within, WithinRefused, WithinTold } from "../contract.ts";
import type { Call } from "./call.ts";
import { accept, refuse } from "./outcome.ts";
import { type DocumentHeld, type ItemHeld, isDocumentId } from "./reading.ts";
import type { FindState } from "./state.ts";
import { PICKED, SELECTION } from "./tables.ts";
import { byText, idOf } from "./values.ts";

/** What is named where a call looks: documents in the order of their ids, and every other thing; and the project whose
 *  own items are looked at too. */
export type Named = {
  readonly documents: readonly Id<string>[];
  readonly others: ReadonlySet<string>;
  readonly project: Id<string> | null;
};

export class Scope {
  readonly call: Call;
  readonly told: WithinTold;
  /** `null` for the whole record. */
  readonly named: Named | null;
  /** The ids of what is watched or flagged, where that is asked. */
  readonly marked: ReadonlySet<string> | null;
  readonly since: Instant | null;
  readonly awaiting: boolean;

  constructor(
    call: Call,
    told: WithinTold,
    named: Named | null,
    only: { readonly marked: ReadonlySet<string> | null; readonly since: Instant | null; readonly awaiting: boolean },
  ) {
    this.call = call;
    this.told = told;
    this.named = named;
    this.marked = only.marked;
    this.since = only.since;
    this.awaiting = only.awaiting;
  }

  /** The documents a lane whose things rest on one looks at, in order; `null` for every document. */
  get documents(): readonly Id<string>[] | null {
    const { marked, named } = this;
    if (marked === null) return named?.documents ?? null;
    const documents = named?.documents ?? [...marked].map(idOf).filter(isDocumentId).sort(byText);
    return named === null ? documents : documents.filter((id) => marked.has(id));
  }

  /** Whether a document is one the call is narrowed to, but for being marked, which `documents` has settled. */
  // canon:r36beb — "Find in this", and browse
  admitsDocument({ changed, state, setAside }: DocumentHeld): boolean {
    return this.#isSince(changed) && (!this.awaiting || awaitsReview(state, setAside));
  }

  /** Whether an item is one the call is narrowed to. */
  admitsItem(item: ItemHeld): boolean {
    return (
      this.#isSince(item.changed) &&
      (!this.awaiting || item.awaits) &&
      (this.marked === null || this.marked.has(item.item))
    );
  }

  /** Whether an item is looked at for itself, and not for a document it rests on. */
  holdsItem({ item, project }: Pick<ItemHeld, "item" | "project">): boolean {
    const { named } = this;
    return named === null || named.others.has(item) || (project !== null && project === named.project);
  }

  #isSince(changed: Instant): boolean {
    return this.since === null || Date.parse(changed) > Date.parse(this.since);
  }
}

/** Whether a document awaits a member's review. */
export const awaitsReview = (state: InformationState, setAside: boolean): boolean => state === "collected" && !setAside;

/** How many ids are asked of a slot at once. */
const IDS_AT_ONCE = 200;

/** Every id a paged slot gives, or `null` where a page of it cannot be read. */
function every(
  page: (after: string | null) => { readonly ids: readonly Id<string>[]; readonly next: string | null } | null,
): readonly Id<string>[] | null {
  const ids: Id<string>[] = [];
  let after: string | null = null;
  do {
    const read = page(after);
    if (read === null) return null;
    ids.push(...read.ids);
    after = read.next;
  } while (after !== null);
  return ids;
}

function namedOf(call: Call, ids: readonly Id<string>[], project: Id<string> | null): Named {
  const documents = call.facts.seen([...new Set(ids.filter(isDocumentId))]);
  return {
    documents: [...documents].sort(byText),
    others: new Set(ids.filter((id) => !isDocumentId(id))),
    project,
  };
}

/** The row of a selection the caller holds now, or `null`: one that ended, was let go or is another member's is
 *  none. */
// canon:7k1ch7 — An expired selection and one that never existed answer identically
// canon:wfdzn6 — A selection is held by the system, not by the client
export const heldRow = (state: FindState, ctx: CallContext, selection: string): Row | null =>
  ctx.class !== "interface"
    ? null
    : state.row(
        sql`SELECT * FROM ${SELECTION} WHERE selection = ${selection} AND holder = ${ctx.caller} AND until > ${state.now()}`,
      );

/** What each thing of a caller's own selection is of, or `null` where they hold none of that id. */
export function selectionThings(call: Call, selection: string): readonly Id<string>[] | null {
  const { state, ctx } = call;
  if (heldRow(state, ctx, selection) === null) return null;
  return state
    .rows(sql`SELECT DISTINCT thing FROM ${PICKED} WHERE selection = ${selection}`)
    .map(({ thing }) => idOf(thing));
}

type NamedTold = { readonly named: Named | null; readonly told: WithinTold };

function within(call: Call, given: Within): Outcome<NamedTold, WithinRefused> {
  if (given.in === "whole") {
    if (given.from !== null && !call.seesProject(given.from)) return refuse("project_unknown");
    // canon:ec0aqr — When a member widens to the whole record, the answer says that they did
    return accept({ named: null, told: { in: "whole", widenedFrom: given.from === null ? null : idOf(given.from) } });
  }
  if (given.in === "focus") {
    if (!call.seesProject(given.project)) return refuse("project_unknown");
    const project = idOf(given.project);
    const reader = call.state.slots.focus;
    const ids =
      reader === null
        ? null
        : every((after) => {
            const page = reader(call.ctx, project, after, IDS_AT_ONCE);
            return page === null ? null : { ids: page.named, next: page.next };
          });
    if (ids === null) return refuse("focus_unreadable");
    const named = namedOf(call, ids, project);
    const { size: others } = named.others;
    return accept({ named, told: { in: "focus", project, documents: named.documents.length, others } });
  }
  const ids = given.in === "documents" ? given.documents.map(idOf) : selectionThings(call, given.selection);
  if (ids === null) return refuse("selection_unknown");
  const all = namedOf(call, given.in === "documents" ? ids.filter(isDocumentId) : ids, null);
  // Of a selection only what its holder still sees is counted.
  const named = { ...all, others: new Set([...all.others].filter((id) => call.sees(idOf(id)))) };
  return accept({ named, told: { in: given.in, documents: named.documents.length, others: named.others.size } });
}

// canon:ejktdf — Search, traversal and the assistant's looking start inside the project's selection, with the whole record one visible step away
// canon:sj96jq — The focus decides what is shown first, never what a member may see
export function scopeOf(
  call: Call,
  given: Within,
  only: Only | null,
): Outcome<Scope, WithinRefused | ArgumentsMalformed> {
  let since: Instant | null = null;
  if (only?.only === "changed_since") {
    const read = parseInstant(only.since);
    if (!read.ok) return refuse("arguments_malformed");
    since = read.value;
  }
  const where = within(call, given);
  if (!where.ok) return where;
  let marked: ReadonlySet<string> | null = null;
  if (only?.only === "watched" || only?.only === "flagged") {
    const ids = markedIds(call, only.only);
    if (ids === null) return refuse("marks_unreadable");
    marked = new Set(ids);
  }
  const { named, told } = where.value;
  return accept(new Scope(call, told, named, { marked, since, awaiting: only?.only === "awaiting_review" }));
}

function markedIds(call: Call, which: "watched" | "flagged"): readonly Id<string>[] | null {
  // canon:25nyjs — A watch mark is read back only to the member who set it
  // canon:86wenk — An AI credential sees no more than the one it acts for
  if (which === "watched" && call.ctx.class !== "interface") return [];
  const reader = call.state.slots.marks;
  return reader === null ? null : every((after) => reader.marked(call.ctx, which, after, IDS_AT_ONCE));
}
