// What `slice/determinations` asks of the harm and the cures of breaches (`EffectsOfBreach`): for a determination's page
// and its stamp, for a look at it, for a round of its consumer, and for its act that expunges words of both.

import { canonicalJson, type Id, type JsonValue } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import { bundleHistory, expungeHistory, readBundle, type VersionKey } from "@civicsmith/kernel-record";
import {
  expunge,
  joinTransaction,
  type Row,
  sql,
  type TableDeclaration,
  type Transaction,
} from "@civicsmith/kernel-store";
import type * as D from "@civicsmith/slice-determinations";
import type { EffectsOfBreach } from "@civicsmith/slice-determinations";
import { actOn } from "./acts.ts";
import { renewBundle } from "./bundles.ts";
import { curesShown, tellCures } from "./cures.ts";
import { consequenceSeen, cureSeen, determinationSeen, type Eyes, partsTold, wholeEyes } from "./eyes.ts";
import { partReadUnder } from "./harm.ts";
import { consequenceKept, keepStood } from "./kept.ts";
import { harmReadUnder, type InLine, lineOf } from "./line.ts";
import {
  clearSpent,
  compared,
  copiesAtLook,
  figuresMoved,
  figuresSettled,
  flagsTold,
  forgetUnnamed,
  keepCompared,
  partNow,
  settleFlag,
} from "./moved.ts";
import { idOf, type State } from "./state.ts";
import { CURE, HARMED, WORDS } from "./tables.ts";
import { must } from "./values.ts";
import { takeAddresses } from "./went.ts";
import { type ActKept, actKept } from "./words.ts";

/** A determination that a call sees, since it is on that one's page or acts on it, with the parts of its harm that it may be told
 *  of. */
function harmOf(state: State, ctx: CallContext, determination: string) {
  const seen = determinationSeen(state, ctx, determination);
  if (seen === null) throw new TypeError("breach-effects: asked of a determination that the call doesn't see");
  return { ...seen, parts: partsTold(seen.eyes, harmReadUnder(state, seen.kept)) };
}
const inLine = (state: State, determination: string): InLine | undefined =>
  lineOf(state, determination).find((one) => one.determination === determination);

/** What a member who looked at a determination again settles of its harm. */
// canon:a7tmjt — The flag is cleared only by a recorded re-evaluation
function lookedAgain(
  state: State,
  tx: Transaction,
  ctx: CallContext,
  determination: D.DeterminationId,
  look: D.DeterminationActId,
): void {
  const { eyes, kept, parts } = harmOf(state, ctx, determination);
  const whole = wholeEyes(state, determination);
  const copies = copiesAtLook(eyes, kept);
  for (const { consequence } of parts) {
    const pins = [...(copies.get(consequence) ?? []), ...figuresSettled(eyes, consequence)];
    const act = actOn(state, tx, eyes, "look", consequence, determination, new Map());
    keepStood(tx, act, consequence, pins);
    settleFlag(eyes, whole, tx, consequence, act, look);
  }
}

// ---- removing what may not be held ----

type Wrote = {
  readonly eyes: Eyes;
  readonly over: Id<string>;
  readonly told: D.DeterminationId;
  /** The rows that hold it still, none where it is gone already. */
  readonly rows: readonly { readonly table: TableDeclaration; readonly key: Row }[];
};
/** What an act wrote, where the call sees that act: a text in each of its slots, and the person that the part it made
 *  names. What was linked or ended between two determinations is seen by who sees both. Why something was expunged is no
 *  such text: it can't be cut later. */
// canon:yw3b6b — A hidden project answers as an id that names nothing
function wrote(state: State, ctx: CallContext, id: string): Wrote | null {
  const kept = actKept(state, id);
  if (kept === null || kept.on === null || kept.did === "expunge" || kept.did === "look") return null;
  const { on, slots } = kept;
  const seen = seenOn(state, ctx, kept);
  const part = consequenceKept(state, on);
  const isOfPerson = part?.act === kept.act && part.affected.is === "person";
  if (seen === null || (Object.keys(slots).length === 0 && !isOfPerson)) return null;
  const words = state
    .rows(sql`SELECT slot FROM ${WORDS} WHERE act = ${id} ORDER BY slot`)
    .map(({ slot = null }) => ({ table: WORDS, key: { act: id, slot, on_bundle: on } }));
  const harmed = state.rows(sql`SELECT 1 AS one FROM ${HARMED} WHERE consequence = ${isOfPerson ? on : ""}`);
  const rows = [...words, ...harmed.map(() => ({ table: HARMED, key: { consequence: on } }))];
  const told = part === null ? (on as D.DeterminationId) : partReadUnder(state, part);
  return { eyes: seen, over: idOf(on), told, rows };
}
function seenOn(state: State, ctx: CallContext, { act, did, on }: ActKept): Eyes | null {
  if (did === "link_cure") return cureSeen(state, ctx, act)?.eyes ?? null;
  if (did !== "end_cure") return consequenceSeen(state, ctx, on)?.eyes ?? null;
  const cure = state.row(sql`SELECT cure FROM ${CURE} WHERE ended = ${act}`);
  return cure === null ? null : (cureSeen(state, ctx, cure.cure)?.eyes ?? null);
}
type Barred = ReturnType<EffectsOfBreach["remove"]>;
/** The refusal of a removal that a member can meet, or `null` for one that went on; any other is a defect here. */
function barring(done: { readonly ok: true } | { readonly ok: false; readonly code: string }): Barred {
  if (done.ok) return null;
  const { code } = done;
  if (code === "ground_incomplete" || code === "hold_in_place" || code === "hold_unknown") return code;
  throw new TypeError(`breach-effects: an expunging was refused (${code})`);
}
/** The versions of a record's document before the one that stands. */
function earlierVersions(state: State, bundle: Id<string>): readonly VersionKey[] {
  const { record, whole } = state.given;
  const { version: live } = must(readBundle(record, whole(), bundle), "a record's bundle");
  const versions = new Set<VersionKey>();
  for (let after = 0; ; ) {
    const page = must(bundleHistory(record, whole(), bundle, after, 200), "the history of a record's document");
    for (const { version } of page.revisions) if (version !== live) versions.add(version);
    if (page.next === after || page.revisions.length === 0) return [...versions];
    after = page.next;
  }
}
/** Takes the rows out, with what else is kept of the piece that named a person; and of a part writes its document anew and
 *  takes out every earlier version. The words of a cure stand in no document. */
// canon:d5kpaf — An expunging leaves a tombstone, never the content
// canon:2tmbhk — Expunging reaches history and its manifest, leaving a tombstone
const remove = (
  state: State,
  tx: Transaction,
  ctx: CallContext,
  acts: readonly string[],
  { ground, hold, reason }: Parameters<EffectsOfBreach["remove"]>[3],
): Barred => {
  const all = acts.flatMap((id) => wrote(state, ctx, id) ?? []);
  const rows = new Map(all.flatMap((one) => one.rows).map((row) => [JSON.stringify(row.key), row]));
  const [first] = all;
  if (first === undefined || rows.size === 0) return null;
  for (const { table, key } of rows.values()) {
    const barred = barring(expunge(tx, table, key, ground, ctx.caller, hold));
    if (barred !== null) return barred;
    if (table === HARMED) forgetUnnamed(state, tx, String(key.consequence));
  }
  const { eyes, over, told } = first;
  if (over === told) return null;
  actOn(state, tx, eyes, "expunge", over, told, new Map([["reason", { words: reason, drafted: null }] as const]));
  renewBundle(state, tx, ctx, over);
  const [version, ...more] = earlierVersions(state, over);
  if (version === undefined) return null;
  const versions = [version, ...more] as const;
  return barring(expungeHistory(state.given.record, tx, ctx, { bundle: over, ground, hold, versions }));
};

// ---- all of it ----

export const effectsOf = (state: State): EffectsOfBreach => {
  /** The transaction of `slice/determinations`, joined for the tables here. */
  const own = (tx: Transaction) => joinTransaction(tx, state.given.store);
  return {
    cures: (ctx, determination) => {
      const { eyes, kept } = harmOf(state.during(ctx), ctx, determination);
      return curesShown(eyes, kept);
    },
    stirred: (ctx, determination) => {
      const { eyes, parts } = harmOf(state.during(ctx), ctx, determination);
      return parts.flatMap(({ consequence }) => [
        ...(figuresMoved(eyes, consequence) ? (["figure_moved"] as const) : []),
        ...(flagsTold(eyes, consequence).length > 0 ? (["flagged"] as const) : []),
      ]);
    },
    moved: (ctx, determination) => {
      // A look asks this again after it waited: whoever sees the determination no more is refused by its transaction.
      if (determinationSeen(state.during(ctx), ctx, determination) === null) return [];
      const { eyes, parts } = harmOf(state.during(ctx), ctx, determination);
      return parts.flatMap((part) => partNow(eyes, part)).map((one) => canonicalJson(one as JsonValue));
    },
    lookedAgain: (tx, ctx, determination, look) => lookedAgain(state.during(ctx), own(tx), ctx, determination, look),
    lineMoved: (tx, determination) => tellCures(state, own(tx), determination),
    compared: async (determination, began, most) => {
      const kept = inLine(state, determination);
      if (kept === undefined) return { found: 0, isAll: true, keep: () => undefined };
      const { found, isAll } = await compared(state, kept, began, most);
      return { found: found.length, isAll, keep: (tx) => keepCompared(state, own(tx), kept, found) };
    },
    clearSpent: (tx, determination) => {
      const kept = inLine(state, determination);
      const whole = wholeEyes(state, determination);
      for (const { consequence } of kept === undefined ? [] : harmReadUnder(state, kept))
        clearSpent(whole, own(tx), consequence);
    },
    takeAddresses: (tx, determination) => takeAddresses(state, own(tx), determination),
    wrote: (ctx, act) => {
      const one = wrote(state.during(ctx), ctx, act);
      return one === null ? null : { over: one.over, told: one.told, stands: one.rows.length > 0 };
    },
    remove: (tx, ctx, acts, on) => remove(state.during(ctx), own(tx), ctx, acts, on),
  };
};
