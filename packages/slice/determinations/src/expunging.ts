// Removing for good what may not be held: the words an act wrote, whom a part of a harm names with the piece that names
// them, or what a comparison held apart says. That it was done stays, by whom and when, and so does every outcome.
//
// Everything of one record goes in one commit: the rows that hold it, the document written anew without it, and every
// earlier version of that document. The litigation hold is asked of the bundle whose rows go, or, for a comparison, of
// its project.
import type { Id, Outcome } from "@civicsmith/kernel-grammar";
import type { CallContext, OffendingItems } from "@civicsmith/kernel-ops";
import { bundleHistory, expungeHistory, readBundle, type VersionKey } from "@civicsmith/kernel-record";
import {
  askHold,
  type ExpungeGround,
  expunge,
  type GroundIncomplete,
  type HoldAnswer,
  type HoldInPlace,
  type HoldUnknown,
  type OneBundle,
  type Row,
  sql,
  type TableDeclaration,
  type Transaction,
} from "@civicsmith/kernel-store";
import type * as C from "../contract.ts";
import { actOn, actOnProject } from "./acts.ts";
import { renewBundle } from "./bundles.ts";
import { contentKept } from "./comparisons.ts";
import { forgetUnnamed } from "./copies.ts";
import { type ArgsOf, act, type RunOf } from "./declare.ts";
import { CAUSE_GONE } from "./effects.ts";
import {
  type ActorRefused,
  actorRefused,
  consequenceSeen,
  cureSeen,
  determinationSeen,
  type Eyes,
  mayAct,
} from "./eyes.ts";
import { tellUnderHold } from "./feed.ts";
import { partReadUnder } from "./harm.ts";
import { consequenceKept } from "./kept.ts";
import { idOf, runIn, type State } from "./state.ts";
import { COMPARISON, CURE, HARMED, WORDS } from "./tables.ts";
import { accept, either, ground, listOf, must, parser, refuse, shape, text } from "./values.ts";
import { type ActKept, actKept, lastingReason, type Text } from "./words.ts";

type Refusing<T, K extends string> = Outcome<T, K, OffendingItems>;
type Asked = ArgsOf<typeof C.expungeFromDeterminations>;
type What = Asked["what"][number];

export const PARSE_EXPUNGING = parser<Asked>({
  what: listOf(either(shape({ act: text }), shape({ comparison: text }))),
  ground,
  reason: text,
});
// canon:0ww3af — Changing administrators, giving someone access, destroying something for good, releasing a policy and publishing ask for the member's password again
export const expungeFromDeterminations: typeof C.expungeFromDeterminations = act(
  "expunge_from_determinations",
  PARSE_EXPUNGING,
  "terminal",
  { asksPassword: true },
);

// ---- what is to go ----

/** What one thing named is of: the record, or the project of a comparison, that the hold is asked of; and the rows that
 *  hold it still, none where it is gone already. */
type Target = {
  readonly eyes: Eyes;
  readonly over: Id<string>;
  readonly rows: readonly { readonly table: TableDeclaration; readonly key: Row }[];
};

/** The eyes on the record that an act is on, where the call sees that act. What was linked or ended between two
 *  determinations is seen by who sees both. */
// canon:yw3b6b — A hidden project answers as an id that names nothing
function eyesOnAct(state: State, ctx: CallContext, { act: id, did, on }: ActKept): Eyes | null {
  if (did === "link_cure") return cureSeen(state, ctx, id)?.eyes ?? null;
  if (did === "end_cure") {
    const cure = state.row(sql`SELECT cure FROM ${CURE} WHERE ended = ${id}`);
    return cure === null ? null : (cureSeen(state, ctx, cure.cure)?.eyes ?? null);
  }
  return (determinationSeen(state, ctx, on) ?? consequenceSeen(state, ctx, on))?.eyes ?? null;
}
/** The rows of what an act wrote: a text in each of its slots, and the person that the part it made names. Why something
 *  was expunged is no such text: it can't be cut later. */
function ofAct(state: State, ctx: CallContext, id: string): Target | null {
  const kept = actKept(state, id);
  if (kept === null || kept.on === null || kept.did === "expunge") return null;
  const { on, slots } = kept;
  const eyes = eyesOnAct(state, ctx, kept);
  const part = consequenceKept(state, on);
  const isOfPerson = part?.act === kept.act && part.affected.is === "person";
  if (eyes === null || (Object.keys(slots).length === 0 && !isOfPerson)) return null;
  const words = state
    .rows(sql`SELECT slot FROM ${WORDS} WHERE act = ${id} ORDER BY slot`)
    .map(({ slot = null }) => ({ table: WORDS, key: { act: id, slot, on_bundle: on } }));
  const harmed = state.rows(sql`SELECT 1 AS one FROM ${HARMED} WHERE consequence = ${isOfPerson ? on : ""}`);
  const rows = [...words, ...harmed.map(() => ({ table: HARMED, key: { consequence: on } }))];
  return { eyes, over: idOf(on), rows };
}
function ofComparison(state: State, ctx: CallContext, proposal: string): Target | null {
  const kept = contentKept(state, ctx, proposal);
  if (kept === null) return null;
  const { eyes, table } = kept;
  const rows = table === null ? [] : [{ table, key: { proposal, project: eyes.project } }];
  return { eyes, over: eyes.project, rows };
}
type Found = { readonly over: Id<string>; readonly asked: readonly What[] };
/** Everything named, by the record it is of; or why it can't go: each that never held words here or that the caller may
 *  not see, and then the caller's place in the project of any. */
function found(state: State, ctx: CallContext, asked: readonly What[]) {
  const nothing: Id<string>[] = [];
  const targets = new Map<Id<string>, { readonly asked: What[]; readonly found: Target[] }>();
  for (const one of asked) {
    const target = "act" in one ? ofAct(state, ctx, one.act) : ofComparison(state, ctx, one.comparison);
    if (target === null) {
      nothing.push(idOf("act" in one ? one.act : one.comparison));
      continue;
    }
    const of = targets.get(target.over) ?? { asked: [], found: [] };
    of.asked.push(one);
    of.found.push(target);
    targets.set(target.over, of);
  }
  if (nothing.length > 0 || asked.length === 0) return refuse("nothing_there", { items: nothing });
  for (const target of [...targets.values()].flatMap((one) => one.found)) {
    const may = mayAct(target.eyes);
    if (!may.ok) return may;
  }
  return accept([...targets].map(([over, one]) => ({ over, ...one })));
}

// ---- the ground, and the hold ----

type Barred = GroundIncomplete | HoldInPlace | HoldUnknown;
// canon:9vk4q9 — Expunging is a named member's act on one of four grounds
function groundRefused(state: State, given: ExpungeGround): GroundIncomplete | C.DemandKindUnlisted | null {
  if (Object.values(given).some((value) => value.trim() === "")) return "ground_incomplete";
  const isUnlisted = given.ground === "lawful_demand" && !state.given.demandKinds().includes(given.demandKind);
  return isUnlisted ? "demand_kind_unlisted" : null;
}
/** Why what is confidential waits, where a hold stands or it can't be told. */
// canon:5qbxm3 — A litigation hold stops an expunging for confidentiality; one for the other three grounds proceeds, with the hold recorded on it
const heldBack = (given: ExpungeGround, stands: boolean | null): HoldInPlace | HoldUnknown | null => {
  if (given.ground !== "confidential" || stands === false) return null;
  return stands === null ? "hold_unknown" : "hold_in_place";
};
/** The refusal of a removal that a member can meet, or `null` for one that went on; any other is a defect here. */
function barring(done: { readonly ok: true } | { readonly ok: false; readonly code: string }): Barred | null {
  if (done.ok) return null;
  const { code } = done;
  if (code === "ground_incomplete" || code === "hold_in_place" || code === "hold_unknown") return code;
  throw new TypeError(`determinations: an expunging was refused (${code})`);
}

// ---- taking it out ----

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
type Removing = {
  readonly tx: Transaction;
  readonly ctx: CallContext;
  readonly ground: ExpungeGround;
  readonly hold: HoldAnswer;
  readonly why: Text;
};
/** Takes the rows out, with what else is kept of the piece that named a person. */
// canon:d5kpaf — An expunging leaves a tombstone, never the content
function takeRows(state: State, { tx, ctx, ground: on, hold }: Removing, rows: Target["rows"]): Barred | null {
  for (const { table, key } of rows) {
    const barred = barring(expunge(tx, table, key, on, ctx.caller, hold));
    if (barred !== null) return barred;
    if (table === HARMED) forgetUnnamed(state, tx, String(key.consequence));
  }
  return null;
}
/** Takes out what is named of one record, or of one project's comparisons, if any of it is there still. */
// canon:2tmbhk — Expunging reaches history and its manifest, leaving a tombstone
function take(state: State, removing: Removing, over: Id<string>, targets: readonly Target[]): Barred | null {
  const { tx, ctx, ground: on, hold, why } = removing;
  const rows = new Map(targets.flatMap((one) => one.rows).map((row) => [JSON.stringify(row.key), row]));
  const [first] = targets;
  if (first === undefined || rows.size === 0) return null;
  const { eyes } = first;
  const barred = takeRows(state, removing, [...rows.values()]);
  if (barred !== null) return barred;
  const texts = new Map([["reason", why] as const]);
  if (over === eyes.project) {
    for (const { proposal = null } of [...rows.values()].map(({ key }) => key))
      runIn(tx, sql`UPDATE ${COMPARISON} SET state = 'expunged' WHERE proposal = ${proposal}`);
    actOnProject(state, tx, eyes, texts);
  } else {
    const part = consequenceKept(state, over);
    const isCause = [...rows.values()].some(({ table, key }) => table === WORDS && key.slot === "cause");
    const told = part === null ? over : partReadUnder(state, part);
    actOn(state, tx, eyes, "expunge", over, told, texts, { tells: isCause ? CAUSE_GONE : undefined });
    renewBundle(state, tx, ctx, over);
    const [version, ...more] = earlierVersions(state, over);
    const history = { bundle: over, ground: on, hold };
    const left =
      version === undefined
        ? null
        : barring(expungeHistory(state.given.record, tx, ctx, { ...history, versions: [version, ...more] }));
    if (left !== null) return left;
  }
  tellUnderHold(state, tx, ctx, { project: eyes.project, over, ground: on, hold });
  return null;
}

// canon:9vk4q9 — Expunging is a named member's act on one of four grounds
// canon:etn4a5 — Expunging is under the same authority as release and redaction, and discovery is met by prompt recorded action
export const runExpunge: RunOf<typeof C.expungeFromDeterminations> = async (state, ctx, asked) => {
  const refused = actorRefused(state, ctx);
  if (refused !== null) return refuse(refused);
  const why = lastingReason(asked.reason, "reason");
  if (!why.ok) return why;
  const given = asked.ground as ExpungeGround;
  const wrong = groundRefused(state, given);
  if (wrong !== null) return refuse(wrong);
  const all = found(state, ctx, asked.what);
  if (!all.ok) return all;
  const due: readonly Found[] = all.value.filter((one) => one.found.some(({ rows }) => rows.length > 0));
  const { store } = state.given;
  const onlyOf = (bundle: Id<string>): OneBundle => ({ form: "bundle", bundle });
  for (const { over } of due) {
    const waits = heldBack(given, await askHold(store, onlyOf(over), ({ stands }) => stands));
    if (waits !== null) return refuse(waits, { items: [over] });
  }
  for (const { over, asked: named } of due) {
    const done = await askHold(store, onlyOf(over), (hold) =>
      state.transact(ctx, (tx): Refusing<true, Barred | C.NothingThere | ActorRefused> => {
        const now = found(state, ctx, named);
        if (!now.ok) return now;
        const targets = now.value.flatMap((one) => one.found);
        const barred =
          heldBack(given, hold.stands) ?? take(state, { tx, ctx, ground: given, hold, why: why.value }, over, targets);
        return barred === null ? accept(true) : refuse(barred, { items: [over] });
      }),
    );
    if (!done.ok) return done;
  }
  return accept({ expunged: true });
};
