// Expunging the words members wrote here: what a follow said before and why it was stopped, a note on a second look, and
// a proposal.
import type { CapabilityMissing } from "@civicsmith/kernel-authority";
import type { Id, Instant, Outcome } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import { bundleHistory, expungeHistory, readBundle, type VersionKey } from "@civicsmith/kernel-record";
import {
  type Actor,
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
  type Transaction,
  type WholeStore,
} from "@civicsmith/kernel-store";
import type { DemandKindUnlisted } from "@civicsmith/slice-looks";
import type {
  FollowId,
  Following,
  FollowUnknown,
  FollowWordsExpunged,
  FollowWordsItem,
  FollowWordsPosition,
  MarkedItem,
  NothingToExpunge,
} from "../contract.ts";
import { note } from "./history.ts";
import { seesItem } from "./marks.ts";
import { accept, must, refuse } from "./outcome.ts";
import { seesProposal } from "./proposing.ts";
import { followedRow, seenFollowed } from "./sight.ts";
import { add, FollowingState, runIn } from "./state.ts";
import { ENTRY, FLAG, PROPOSAL, UNDER_HOLD } from "./tables.ts";
import { json, limitOf, said, textOrNull, written } from "./values.ts";

type Args = { readonly item: FollowWordsItem; readonly ground: ExpungeGround };
type Code =
  | CapabilityMissing
  | FollowUnknown
  | NothingToExpunge
  | GroundIncomplete
  | DemandKindUnlisted
  | HoldInPlace
  | HoldUnknown;

// ---- where the words are ----

/** Every version the record keeps of a follow but the live one. */
function earlierOf(state: FollowingState, ctx: CallContext, follow: string): readonly VersionKey[] {
  const { record } = state.given;
  const live = must(readBundle(record, ctx, follow as Id<string>), "the reading of a follow's bundle").version;
  const versions: VersionKey[] = [];
  for (let after = 0; ; ) {
    const page = must(bundleHistory(record, ctx, follow as Id<string>, after, 200), "the history of a follow's bundle");
    versions.push(...page.revisions.map(({ version }) => version).filter((version) => version !== live));
    if (page.revisions.length === 0 || page.next === after) return versions;
    after = page.next;
  }
}

/** The entries of a follow's history that hold a reason, each with what is left of it. */
const reasonsOf = (state: FollowingState, follow: string): readonly { readonly held: Row; readonly left: Row }[] =>
  state.rows(sql`SELECT * FROM ${ENTRY} WHERE followed = ${follow} AND did = 'stopped' ORDER BY n`).flatMap((held) => {
    const detail = json<{ readonly reason: string | null }>(held.detail);
    const { write_order: _order, ...row } = held;
    return detail.reason === null ? [] : [{ held, left: { ...row, detail: written({ ...detail, reason: null }) } }];
  });

const isProposed = (state: FollowingState, follow: string): boolean =>
  state.row(sql`SELECT id FROM ${PROPOSAL} WHERE followed = ${follow} LIMIT 1`) !== null;

const proposalRow = (state: FollowingState, id: string): Row | null =>
  state.row(sql`SELECT * FROM ${PROPOSAL} WHERE id = ${id}`);

/** Every flag on an item, open or cleared, that has a note still. */
const flagsOn = (state: FollowingState, { kind, id }: MarkedItem): readonly Row[] =>
  state.rows(sql`SELECT * FROM ${FLAG} WHERE kind = ${kind} AND item = ${id} AND note <> '' ORDER BY n`);

/** Whether an item holds words the caller may read. */
function isHeld(state: FollowingState, ctx: CallContext, item: FollowWordsItem): boolean {
  if ("follow" in item)
    return (
      reasonsOf(state, item.follow).length > 0 ||
      isProposed(state, item.follow) ||
      earlierOf(state, ctx, item.follow).length > 0
    );
  if ("flagged" in item) return seesItem(state, ctx, item.flagged) && flagsOn(state, item.flagged).length > 0;
  const row = proposalRow(state, item.proposal);
  return row !== null && seesProposal(state, ctx, row);
}

// ---- judging ----

const isNamed = (ground: ExpungeGround): boolean =>
  Object.entries(ground).every(([key, value]) => key === "ground" || said(String(value), Number.MAX_SAFE_INTEGER));

/** The first refusal of an expunging, or `null`. */
// canon:9vk4q9 — Expunging is a named member's act on one of four grounds
// canon:5qbxm3 — A litigation hold stops an expunging for confidentiality; one for the other three grounds proceeds, with the hold recorded on it
function refusalOf(state: FollowingState, ctx: CallContext, { item, ground }: Args, hold: HoldAnswer): Code | null {
  if ("follow" in item && seenFollowed(state, ctx, item.follow, "follow") === null) return "follow_unknown";
  if (!isHeld(state, ctx, item)) return "nothing_to_expunge";
  if (!isNamed(ground)) return "ground_incomplete";
  if (ground.ground === "lawful_demand" && !state.given.demandKnown(ground.demandKind)) return "demand_kind_unlisted";
  if (ground.ground !== "confidential" || hold.stands === false) return null;
  return hold.stands === null ? "hold_unknown" : "hold_in_place";
}

/** What the litigation hold is asked of: the follow, the thing flagged, or the project of a proposal. */
function covering(state: FollowingState, item: FollowWordsItem): WholeStore | OneBundle {
  const bundle =
    "follow" in item
      ? item.follow
      : "flagged" in item
        ? item.flagged.id
        : textOrNull(proposalRow(state, item.proposal)?.project);
  return bundle === null ? { form: "whole" } : { form: "bundle", bundle: bundle as Id<string> };
}

/** The project an item is of, or `null` for none, or for an item flagged. */
function projectOf(state: FollowingState, item: FollowWordsItem): string | null {
  if ("flagged" in item) return null;
  const row = "follow" in item ? followedRow(state, item.follow) : proposalRow(state, item.proposal);
  return textOrNull(row?.project);
}

// ---- doing it ----

/** Takes the reasons out of a follow's history. The store numbers rows as they are written, from past the last one held,
 *  and a place in the history is given by that number; so the entries whose numbers fell free last take them up again,
 *  and no place given before comes to name another entry. */
function takeReasons(
  state: FollowingState,
  tx: Transaction,
  ctx: CallContext,
  follow: string,
  ground: ExpungeGround,
  hold: HoldAnswer,
): void {
  const reasons = reasonsOf(state, follow);
  for (const { held } of reasons)
    must(expunge(tx, ENTRY, { followed: follow, n: held.n ?? null }, ground, ctx.caller, hold), "a reason's expunging");
  const [last] = runIn(tx, sql`SELECT COALESCE(MAX(write_order), 0) AS held FROM ${ENTRY}`);
  const order = ({ held }: (typeof reasons)[number]): number => Number(held.write_order);
  const isFree = (one: (typeof reasons)[number]): boolean => order(one) > Number(last?.held);
  const inTurn = reasons.toSorted((a, b) => Number(isFree(b)) - Number(isFree(a)) || order(a) - order(b));
  for (const { left } of inTurn) add(tx, ENTRY, left);
}

/** Removes the words through the store, and puts back what of each row stays. */
// canon:5sa174 — History is append-only; purge and expunging are its only sanctioned removals
// canon:2tmbhk — Expunging reaches history and its manifest, leaving a tombstone
function take(
  state: FollowingState,
  tx: Transaction,
  ctx: CallContext,
  { item, ground }: Args,
  hold: HoldAnswer,
): void {
  if ("proposal" in item) {
    must(expunge(tx, PROPOSAL, { id: item.proposal }, ground, ctx.caller, hold), "a proposal's expunging");
    return;
  }
  if ("flagged" in item) {
    for (const row of flagsOn(state, item.flagged)) {
      const {
        n = null,
        kind = null,
        item: on = null,
        by = null,
        at = null,
        cleared_by = null,
        cleared_at = null,
      } = row;
      must(expunge(tx, FLAG, { n }, ground, ctx.caller, hold), "a note's expunging");
      runIn(
        tx,
        sql`INSERT INTO ${FLAG} (n, kind, item, by, at, note, cleared_by, cleared_at) VALUES (${n}, ${kind}, ${on}, ${by}, ${at}, '', ${cleared_by}, ${cleared_at})`,
      );
    }
    return;
  }
  const { follow } = item;
  const versions = earlierOf(state, ctx, follow);
  if (versions.length > 0)
    must(
      expungeHistory(state.given.record, tx, ctx, { bundle: follow as Id<string>, versions, ground, hold }),
      "the expunging of a follow's earlier versions",
    );
  takeReasons(state, tx, ctx, follow, ground, hold);
  // The hold was asked of the follow. A proposal never leaves, so no tombstone of its own is owed to a copy.
  runIn(tx, sql`DELETE FROM ${PROPOSAL} WHERE followed = ${follow}`);
  note(state, tx, follow, ctx.caller, { did: "words_expunged", ground: ground.ground });
}

// canon:9vk4q9 — Expunging is a named member's act on one of four grounds
// canon:etn4a5 — Expunging is under the same authority as release and redaction, and discovery is met by prompt recorded action
export const expungeFollowWords = (
  state: FollowingState,
  ctx: CallContext,
  args: Args,
): Promise<Outcome<FollowWordsExpunged, Code>> =>
  askHold(state.given.store, covering(state, args.item), (hold) =>
    state.commit(ctx.caller, (tx): Outcome<FollowWordsExpunged, Code> => {
      const refused = refusalOf(state, ctx, args, hold);
      if (refused !== null) return refuse(refused);
      noteHold(state, tx, ctx, projectOf(state, args.item), args.ground, hold);
      const became = "proposal" in args.item ? proposalRow(state, args.item.proposal)?.followed : null;
      take(state, tx, ctx, args, hold);
      return accept({ expunged: true, remains: textOrNull<FollowId>(became) });
    }),
  );

// ---- what went on under a hold ----

/** Notes an expunging that a hold covered, or that could not be told of one. */
// canon:5qbxm3 — A litigation hold stops an expunging for confidentiality; one for the other three grounds proceeds, with the hold recorded on it
function noteHold(
  state: FollowingState,
  tx: Transaction,
  ctx: CallContext,
  project: string | null,
  ground: ExpungeGround,
  hold: HoldAnswer,
): void {
  if (hold.stands === false) return;
  runIn(
    tx,
    sql`INSERT INTO ${UNDER_HOLD} (project, ground, by, at, hold) VALUES (${project}, ${ground.ground}, ${ctx.caller}, ${state.instant()}, ${hold.stands === null ? "unknown" : "in_place"})`,
  );
}

export function followWordsExpungedUnderHold(following: Following, after: FollowWordsPosition | null, limit: number) {
  const rows = FollowingState.of(following).rows(
    sql`SELECT * FROM ${UNDER_HOLD} WHERE position > ${after ?? 0} ORDER BY position LIMIT ${limitOf(limit, 1000)}`,
  );
  const expunged = rows.map((row) => ({
    position: Number(row.position) as FollowWordsPosition,
    project: textOrNull<Id<string>>(row.project),
    ground: String(row.ground) as ExpungeGround["ground"],
    by: String(row.by) as Actor,
    at: String(row.at) as Instant,
    hold: String(row.hold) as "in_place" | "unknown",
  }));
  return { expunged, next: expunged.at(-1)?.position ?? after };
}
