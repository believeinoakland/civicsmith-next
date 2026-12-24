// Removing for good the words an action, an entry, pressure or a proposal may not hold, wherever they show, and leaving
// what was done, by whom and when.

import type { PositionCode } from "@civicsmith/kernel-authority";
import type { Id, Instant } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import { bundleHistory, expungeHistory, readBundle, type VersionKey } from "@civicsmith/kernel-record";
import {
  type Actor,
  askHold,
  type ExpungeGround,
  expunge,
  type HoldAnswer,
  type HoldInPlace,
  type HoldUnknown,
  type Row,
  sql,
  type TableDeclaration,
  type Transaction,
} from "@civicsmith/kernel-store";
import type * as C from "../contract.ts";
import { actionHeld } from "./action.ts";
import { covers } from "./covering.ts";
import { restsHeld, writeDocumentOf } from "./document.ts";
import { entrySeen } from "./entry.ts";
import { ACTION_TEXT_MAX, FEED_MOST } from "./limits.ts";
import { type Answer, accept, type Judged, refuse, refuseOf } from "./outcome.ts";
import { outsideSeen } from "./pressure.ts";
import { proposalSeen } from "./proposing.ts";
import { Eyes } from "./sight.ts";
import { ActionState, actRefused, nextPosition, positionRefused, runIn } from "./state.ts";
import {
  ACT,
  ACTION,
  ENTRY,
  HOLD,
  MARK,
  PRESSURE,
  PROPOSAL,
  PROPOSAL_WORDS,
  QUOTED,
  UNDER_HOLD,
  WORDS,
} from "./tables.ts";
import { idOf, limitOf, textOf, textOrNull } from "./values.ts";
import { keepText, own } from "./words.ts";
import { keepAct, moveOn, newAct } from "./write.ts";

type GroundRefused = "ground_incomplete" | C.DemandKindUnlisted;
/** Why a ground is none the record knows. */
// canon:9vk4q9 — Expunging is a named member's act on one of four grounds
function groundRefused(state: ActionState, ground: ExpungeGround): GroundRefused | null {
  if (ground.ground === "court_order") return ground.order.trim() === "" ? "ground_incomplete" : null;
  if (ground.ground !== "lawful_demand") return null;
  if (ground.demand.trim() === "" || ground.demandKind.trim() === "") return "ground_incomplete";
  return state.given.demandKinds().includes(ground.demandKind) ? null : "demand_kind_unlisted";
}

/** What is to go, under one bundle, whose hold is asked once: the acts whose words go, the entries whose quoted words
 *  do, and the proposals. */
type Going = {
  readonly bundle: Id<string> | null;
  readonly project: Id<string> | null;
  /** The action it is of, `null` for what stands on none. */
  readonly action: string | null;
  readonly acts: Set<string>;
  readonly entries: Set<string>;
  readonly proposals: Set<string>;
};

/** Reads what is named against what the member may see, or says which of it holds no words for them. */
function goingOf(
  eyes: Eyes,
  what: Parameters<typeof expungeRun>[2]["what"],
): Judged<readonly Going[], C.NothingThere | PositionCode> {
  const { state, ctx } = eyes;
  const groups = new Map<string, Going>();
  const absent: string[] = [];
  const under = (bundle: string | null, action: string | null, project: string | null): Going => {
    const key = bundle ?? "";
    const held = groups.get(key) ?? {
      bundle: bundle as Id<string> | null,
      project: project as Id<string> | null,
      action,
      acts: new Set<string>(),
      entries: new Set<string>(),
      proposals: new Set<string>(),
    };
    groups.set(key, held);
    return held;
  };
  for (const one of what) {
    const [id = ""] = Object.values(one) as readonly string[];
    if ("entry" in one) {
      const seen = entrySeen(eyes, id);
      const act = seen?.entry.act ?? "";
      const holds =
        state.row(sql`SELECT 1 AS held FROM ${QUOTED} WHERE entry = ${id}`) !== null || holdsWords(state, act);
      if (seen === null || seen.entry.expunged || !holds) absent.push(id);
      else {
        const going = under(seen.action.id, seen.action.id, seen.action.project);
        going.entries.add(id);
        if (holdsWords(state, act)) going.acts.add(act);
      }
    } else if ("proposal" in one) {
      const held = proposalSeen(eyes, id);
      if (held === null) absent.push(id);
      else under(held.action.id, held.action.id, held.action.project).proposals.add(id);
    } else if ("pressure" in one) {
      const outside = outsideSeen(eyes, id);
      const acts = state
        .rows(sql`SELECT act FROM ${MARK} WHERE came = ${id} UNION SELECT act FROM ${PRESSURE} WHERE pressure = ${id}`)
        .map((row) => String(row.act))
        .filter((act) => holdsWords(state, act));
      if (outside === null || acts.length === 0) absent.push(id);
      else for (const act of acts) under(outside.project, null, outside.project).acts.add(act);
    } else {
      const row = state.row(sql`SELECT bundle FROM ${WORDS} WHERE act = ${id} LIMIT 1`);
      const bundle = textOrNull(row?.bundle);
      const action = bundle === null ? null : eyes.action(bundle);
      const isSeen =
        row !== null && (action !== null || eyes.within(bundle as Id<string> | null) || isOnSeenProject(eyes, bundle));
      if (!isSeen) absent.push(id);
      else under(bundle, action?.id ?? null, action === null ? bundle : action.project).acts.add(id);
    }
  }
  if (absent.length > 0) return refuseOf("nothing_there", absent);
  for (const { project } of groups.values()) {
    const position = positionRefused(state, ctx, project);
    if (position !== null) return refuse(position);
  }
  return accept([...groups.values()]);
}
const holdsWords = (state: ActionState, act: string): boolean =>
  state.row(sql`SELECT 1 AS held FROM ${WORDS} WHERE act = ${act} LIMIT 1`) !== null;
/** The words of a hold on a project are read by whoever may see the project. */
const isOnSeenProject = (eyes: Eyes, bundle: string | null): boolean => bundle !== null && eyes.project(bundle);

/** The acts under the same bundle that wrote the same words as those named, which go with them, and the proposals an
 *  act among them took up. */
// canon:2tmbhk — Expunging reaches history and its manifest, leaving a tombstone
function wherever(state: ActionState, { bundle, action, acts, proposals }: Going) {
  const named = JSON.stringify([...acts]);
  const alike = state
    .rows(
      sql`SELECT DISTINCT o.act FROM ${WORDS} o JOIN ${WORDS} g ON g.words = o.words WHERE g.act IN (SELECT value FROM json_each(${named})) AND o.bundle IS ${bundle}`,
    )
    .map((row) => String(row.act));
  const all = [...new Set([...acts, ...alike])];
  const taken =
    action === null
      ? []
      : state
          .rows(
            sql`SELECT p.proposal FROM ${PROPOSAL} p JOIN ${PROPOSAL_WORDS} w ON w.proposal = p.proposal WHERE p.action = ${action} AND p.act IN (SELECT value FROM json_each(${JSON.stringify(all)}))`,
          )
          .map((row) => String(row.proposal));
  return { acts: all, proposals: [...new Set([...proposals, ...taken])] };
}

type Clearing = {
  readonly tx: Transaction;
  readonly by: Actor;
  readonly ground: ExpungeGround;
  readonly hold: HoldAnswer;
};
/** Removes the rows of one key, a tombstone in their place; what is not there is gone already. */
// canon:d5kpaf — An expunging leaves a tombstone, never the content
// canon:5qbxm3 — A litigation hold stops an expunging for confidentiality; one for the other three grounds proceeds, with the hold recorded on it
function clear(
  { tx, by, ground, hold }: Clearing,
  table: TableDeclaration,
  key: Row,
): Judged<true, HoldInPlace | HoldUnknown> {
  const left = expunge(tx, table, key, ground, by, hold);
  if (left.ok || left.code === "nothing_to_expunge") return accept(true);
  if (left.code === "hold_in_place" || left.code === "hold_unknown") return refuse(left.code);
  throw new TypeError(`action: an expunging was refused (${left.code})`);
}

/** Whether a document of an action says any of the words that went, by the acts that wrote them. */
const isSaidIn = (state: ActionState, action: string, acts: readonly string[]): boolean =>
  state.row(
    sql`SELECT 1 AS held FROM ${ACT} WHERE action = ${action} AND act IN (SELECT value FROM json_each(${JSON.stringify(acts)})) AND (did = 'started' OR (did = 'changed' AND what IN ('name', 'asks')) OR (did = 'moved' AND what = 'resolved')) LIMIT 1`,
  ) !== null;

/** Writes an action's document anew without what went, and removes every version before it. */
// canon:2tmbhk — Expunging reaches history and its manifest, leaving a tombstone
function clearDocument(
  state: ActionState,
  ctx: CallContext,
  { tx, ground, hold }: Clearing,
  id: Id<string>,
): Judged<true, HoldInPlace | HoldUnknown | "ground_incomplete"> {
  const action = actionHeld(state, id);
  if (action === null) throw new TypeError("action: an action being expunged from is not held");
  const { version } = writeDocumentOf(state, tx, ctx, action, restsHeld(tx, id));
  runIn(tx, sql`UPDATE ${ACTION} SET version = ${version} WHERE action = ${id}`);
  const versions = earlierVersions(state, ctx, id);
  if (versions.length === 0) return accept(true);
  const gone = expungeHistory(state.given.record, tx, ctx, { bundle: id, versions, ground, hold });
  if (gone.ok) return accept(true);
  if (gone.code === "hold_in_place" || gone.code === "hold_unknown" || gone.code === "ground_incomplete")
    return refuse(gone.code);
  throw new TypeError(`action: the record would not expunge an action's history (${gone.code})`);
}
function earlierVersions(state: ActionState, ctx: CallContext, id: Id<string>): readonly VersionKey[] {
  const { record } = state.given;
  const live = readBundle(record, ctx, id);
  if (!live.ok) throw new TypeError("action: an action's bundle does not read");
  const found: VersionKey[] = [];
  for (let after = 0; ; ) {
    const page = bundleHistory(record, ctx, id, after, 200);
    if (!page.ok) throw new TypeError("action: an action's history does not read");
    const { revisions, next } = page.value;
    found.push(...revisions.map(({ version }) => version).filter((version) => version !== live.value.version));
    if (revisions.length === 0 || next === after) return found;
    after = next;
  }
}

type Codes = GroundRefused | HoldInPlace | HoldUnknown | C.NothingThere | PositionCode;

/** Removes what is under one bundle, within the answer its hold's check gave. */
function clearGroup(
  state: ActionState,
  ctx: CallContext,
  going: Going,
  { ground, reason }: { readonly ground: ExpungeGround; readonly reason: string },
  hold: HoldAnswer,
): Judged<true, Codes> {
  return state.transact(ctx, (tx): Judged<true, Codes> => {
    const position = positionRefused(state, ctx, going.project);
    if (position !== null) return refuse(position);
    const { project, action } = going;
    const { acts, proposals } = wherever(state, going);
    const clearing = { tx, by: ctx.caller, ground, hold };
    for (const [table, column, keys] of [
      [WORDS, "act", acts],
      [QUOTED, "entry", [...going.entries]],
      [PROPOSAL_WORDS, "proposal", proposals],
    ] as const)
      for (const key of keys) {
        const cleared = clear(clearing, table, { [column]: key });
        if (!cleared.ok) return cleared;
      }
    for (const entry of going.entries) runIn(tx, sql`UPDATE ${ENTRY} SET expunged = 1 WHERE entry = ${entry}`);
    if (action !== null) {
      if (isSaidIn(state, action, acts)) {
        const cleared = clearDocument(state, ctx, clearing, action as Id<string>);
        if (!cleared.ok) return cleared;
      }
      moveOn(tx, action as C.ActionId);
      // Why is kept with what the history says went, and may itself go like any other words.
      const kept = newAct(state);
      keepText(tx, action, kept, "reason", own(reason));
      const [entry = null] = going.entries;
      keepAct(
        state,
        tx,
        { id: action as C.ActionId, project },
        {
          did: "expunged",
          act: kept,
          by: ctx.caller,
          part: "reason",
          on: entry as C.EntryId | null,
          entry: entry as C.EntryId | null,
          was: { went: acts },
        },
      );
    }

    if (hold.stands !== false)
      runIn(
        tx,
        sql`INSERT INTO ${UNDER_HOLD} (position, project, ground, by_actor, at, hold) VALUES (${nextPosition(state, tx, "under_hold")}, ${project}, ${ground.ground}, ${ctx.caller}, ${state.instant()}, ${hold.stands === null ? "unknown" : "in_place"})`,
      );
    return accept(true);
  });
}

// canon:9vk4q9 — Expunging is a named member's act on one of four grounds
// canon:etn4a5 — Expunging is under the same authority as release and redaction, and discovery is met by prompt recorded action
export async function expungeRun(
  state: ActionState,
  ctx: CallContext,
  args: {
    readonly what: readonly (
      | { readonly act: string }
      | { readonly proposal: string }
      | { readonly entry: string }
      | { readonly pressure: string }
    )[];
    readonly ground: ExpungeGround;
    readonly reason: string;
  },
): Answer<{ readonly expunged: true }, "not_a_session" | "capability_missing" | C.TextMalformed | Codes> {
  const barred = actRefused(state, ctx);
  if (barred !== null) return refuse(barred);
  const { ground } = args;
  const refused = groundRefused(state, ground);
  if (refused !== null) return refuse(refused);
  const reason = textOf(args.reason, ACTION_TEXT_MAX.long);
  if (reason === null) return refuse("text_malformed");
  const read = goingOf(new Eyes(state, ctx), args.what);
  if (!read.ok) return read;
  // Each bundle's hold is asked by itself, so what a hold would stop is told before anything goes.
  if (ground.ground === "confidential" && read.value.some((going) => isStopped(state, going)))
    return refuse("hold_in_place");
  for (const going of read.value) {
    const over =
      going.bundle === null ? ({ form: "whole" } as const) : ({ form: "bundle", bundle: going.bundle } as const);
    const done = await askHold(state.given.store, over, (hold) =>
      clearGroup(state, ctx, going, { ground, reason }, hold),
    );
    if (!done.ok) return done;
  }
  return accept({ expunged: true });
}
const isStopped = (state: ActionState, { bundle }: Going): boolean =>
  bundle === null
    ? state.row(sql`SELECT 1 AS held FROM ${HOLD} WHERE released_at IS NULL LIMIT 1`) !== null
    : covers(state, bundle);

// canon:5qbxm3 — A litigation hold stops an expunging for confidentiality; one for the other three grounds proceeds, with the hold recorded on it
export const actionsExpungedUnderHold: typeof C.actionsExpungedUnderHold = (actions, after, limit) => {
  const from = after !== null && /^\d+$/.test(after) ? Number(after) : 0;
  const rows = ActionState.of(actions).rows(
    sql`SELECT * FROM ${UNDER_HOLD} WHERE position > ${from} ORDER BY position LIMIT ${limitOf(limit, FEED_MOST)}`,
  );
  const removed = rows.map((row) => ({
    project: row.project === null ? null : idOf(row.project),
    ground: String(row.ground) as ExpungeGround["ground"],
    by: String(row.by_actor) as Actor,
    at: String(row.at) as Instant,
    hold: String(row.hold) as "in_place" | "unknown",
  }));
  return { removed, next: rows.length === 0 ? after : String(rows.at(-1)?.position) };
};
