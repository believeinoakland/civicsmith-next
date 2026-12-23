// Expunging the words members wrote on what fetches by itself: what an act said before, why it was stopped or given a
// frequency, why fetching was paused, a proposal, and why a document is not to be watched.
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
  type TableDeclaration,
  type Transaction,
  type WholeStore,
} from "@civicsmith/kernel-store";
import type { DemandKindUnlisted } from "@civicsmith/slice-looks";
import type {
  ActEntry,
  ActId,
  ActUnknown,
  FieldsRefused,
  FrequencyReason,
  FrequencySet,
  NothingToExpunge,
  Operating,
  RequestFields,
  StandingWordsExpunged,
  StandingWordsItem,
  StandingWordsPosition,
  SweepFields,
  TakenOut,
} from "../contract.ts";
import { recordStop, reviseBundle, stillMachine } from "./bundles.ts";
import { requestFaults, sweepFaults } from "./fields.ts";
import { note } from "./history.ts";
import { accept, must, refuse } from "./outcome.ts";
import { seesProposal } from "./proposing.ts";
import { actRow, seenAct, seesDocument, seesProject } from "./sight.ts";
import { add, OperationsState, runIn } from "./state.ts";
import { ACT, DECLINED, ENTRY, PAUSE, PROPOSAL, UNDER_HOLD } from "./tables.ts";
import { json, jsonOrNull, limitOf, said, textOrNull, written } from "./values.ts";

type Args = { readonly item: StandingWordsItem; readonly ground: ExpungeGround };
type Code =
  | CapabilityMissing
  | ActUnknown
  | FieldsRefused
  | NothingToExpunge
  | GroundIncomplete
  | DemandKindUnlisted
  | HoldInPlace
  | HoldUnknown;

/** Words of one row, by its key, and what puts back the row without them, `null` where it goes whole. */
type Words = { readonly table: TableDeclaration; readonly key: Row; readonly left: ((tx: Transaction) => void) | null };

const proposalRow = (state: OperationsState, id: string): Row | null =>
  state.row(sql`SELECT * FROM ${PROPOSAL} WHERE id = ${id}`);

/** A row without the order it was written in, which the store gives. */
const bare = ({ write_order: _order, ...row }: Row): Row => row;

// ---- what a row of words is, and what is left of it ----

/** The words of an item that is no act, where the caller may read them, or `null` where there are none. */
function wordsOf(
  state: OperationsState,
  ctx: CallContext,
  item: Exclude<StandingWordsItem, { act: string }>,
): Words | null {
  if ("pausedAt" in item) {
    const row = state.row(sql`SELECT * FROM ${PAUSE} WHERE at = ${item.pausedAt} AND reason IS NOT NULL`);
    if (row === null) return null;
    const { n = null, by = null, at = null, resumed_by = null, resumed_at = null } = row;
    return {
      table: PAUSE,
      key: { n },
      left: (tx) =>
        void runIn(
          tx,
          sql`INSERT INTO ${PAUSE} (n, by, at, reason, resumed_by, resumed_at) VALUES (${n}, ${by}, ${at}, NULL, ${resumed_by}, ${resumed_at})`,
        ),
    };
  }
  if ("proposal" in item) {
    const row = proposalRow(state, item.proposal);
    return row === null || !seesProposal(state, ctx, row)
      ? null
      : { table: PROPOSAL, key: { id: item.proposal }, left: null };
  }
  const { declined: document, project } = item;
  if (!seesProject(ctx, project) || !seesDocument(state, ctx, document)) return null;
  const row = state.row(
    sql`SELECT * FROM ${DECLINED} WHERE document = ${document} AND project = ${project} AND reason <> ''`,
  );
  if (row === null) return null;
  const left = { ...bare(row), reason: "" };
  return { table: DECLINED, key: { document, project }, left: (tx) => add(tx, DECLINED, left) };
}

const wordless = (why: FrequencyReason): FrequencyReason => (why.reason === "own_words" ? { ...why, words: "" } : why);
const isWorded = (why: FrequencyReason): boolean => why.reason === "own_words" && why.words !== "";

/** An entry of an act's history without the reason a member wrote, or `null` where none is written. */
function withoutReason(row: Row): Row | null {
  const detail = json<object>(row.detail);
  const entry = { did: row.did, ...detail } as unknown as ActEntry;
  if (entry.did === "stopped" && entry.reason !== null)
    return { ...bare(row), detail: written({ ...detail, reason: null }) };
  if (entry.did === "frequency_set" && isWorded(entry.set.why))
    return { ...bare(row), detail: written({ ...detail, set: { ...entry.set, why: wordless(entry.set.why) } }) };
  return null;
}

/** Every version the record keeps of an act but the live one. */
function earlierOf(state: OperationsState, ctx: CallContext, act: string): readonly VersionKey[] {
  const { record } = state.given;
  const live = must(readBundle(record, ctx, act as Id<string>), "the reading of an act's bundle").version;
  const versions: VersionKey[] = [];
  for (let after = 0; ; ) {
    const page = must(bundleHistory(record, ctx, act as Id<string>, after, 200), "the history of an act's bundle");
    versions.push(...page.revisions.map(({ version }) => version).filter((version) => version !== live));
    if (page.revisions.length === 0 || page.next === after) return versions;
    after = page.next;
  }
}

/** The entries of an act's history that hold a reason, each with what is left of it. */
const reasonsOf = (state: OperationsState, act: string): readonly { readonly held: Row; readonly left: Row }[] =>
  state.rows(sql`SELECT * FROM ${ENTRY} WHERE act = ${act} ORDER BY n`).flatMap((held) => {
    const left = withoutReason(held);
    return left === null ? [] : [{ held, left }];
  });

const isProposed = (state: OperationsState, act: string): boolean =>
  state.row(sql`SELECT id FROM ${PROPOSAL} WHERE act = ${act} LIMIT 1`) !== null;

/** What an act says from now on, `null` where a text given is none. */
function insteadOf(act: Row, instead: { readonly title: string; readonly description: string | null }): object | null {
  if (act.kind === "watch" || (act.kind === "sweep" && instead.description !== null)) return null;
  const { title, description } = instead;
  const fields =
    act.kind === "request"
      ? { ...json<RequestFields>(act.fields), title, description }
      : { ...json<SweepFields>(act.fields), title };
  const faults = act.kind === "request" ? requestFaults(fields) : sweepFaults(fields);
  return faults.some(({ field }) => field === "title" || field === "description") ? null : fields;
}

// ---- judging ----

const isNamed = (ground: ExpungeGround): boolean =>
  Object.entries(ground).every(([key, value]) => key === "ground" || said(String(value), Number.MAX_SAFE_INTEGER));

/** The first refusal of an expunging, or `null`. */
// canon:9vk4q9 — Expunging is a named member's act on one of four grounds
// canon:5qbxm3 — A litigation hold stops an expunging for confidentiality; one for the other three grounds proceeds, with the hold recorded on it
function refusalOf(state: OperationsState, ctx: CallContext, { item, ground }: Args, hold: HoldAnswer): Code | null {
  if ("act" in item) {
    const row = seenAct(state, ctx, item.act);
    if (row === null) return "act_unknown";
    if (item.instead !== null && insteadOf(row, item.instead) === null) return "fields_refused";
    const isHeld =
      item.instead !== null ||
      reasonsOf(state, item.act).length > 0 ||
      isProposed(state, item.act) ||
      earlierOf(state, ctx, item.act).length > 0;
    if (!isHeld) return "nothing_to_expunge";
  } else if (wordsOf(state, ctx, item) === null) return "nothing_to_expunge";
  if (!isNamed(ground)) return "ground_incomplete";
  if (ground.ground === "lawful_demand" && !state.given.demandKnown(ground.demandKind)) return "demand_kind_unlisted";
  if (ground.ground !== "confidential" || hold.stands === false) return null;
  return hold.stands === null ? "hold_unknown" : "hold_in_place";
}

/** What the litigation hold is asked of. */
function covering(state: OperationsState, item: StandingWordsItem): WholeStore | OneBundle {
  const of = (bundle: string | null): WholeStore | OneBundle =>
    bundle === null ? { form: "whole" } : { form: "bundle", bundle: bundle as Id<string> };
  if ("act" in item) return of(actRow(state, item.act) === null ? null : item.act);
  if ("proposal" in item) return of(textOrNull(proposalRow(state, item.proposal)?.project));
  return of("declined" in item ? item.project : null);
}

/** The project an item is of, or `null` for none. */
function projectOf(state: OperationsState, item: StandingWordsItem): string | null {
  if ("act" in item) return textOrNull(actRow(state, item.act)?.project);
  if ("proposal" in item) return textOrNull(proposalRow(state, item.proposal)?.project);
  return "declined" in item ? item.project : null;
}

// ---- doing it ----

/** Removes the row that holds the words through the store, and puts back what of it stays. */
// canon:5sa174 — History is append-only; purge and expunging are its only sanctioned removals
// canon:d5kpaf — An expunging leaves a tombstone, never the content
function take(tx: Transaction, ctx: CallContext, words: Words, ground: ExpungeGround, hold: HoldAnswer): void {
  must(expunge(tx, words.table, words.key, ground, ctx.caller, hold), "an expunging judged allowed");
  words.left?.(tx);
}

/** Takes the reasons out of an act's history. The store numbers rows as they are written, from past the last one held, and
 *  a place in the history is given by that number; so the entries whose numbers fell free last take them up again, and
 *  no place given before comes to name another entry. */
function takeReasons(
  state: OperationsState,
  tx: Transaction,
  ctx: CallContext,
  act: string,
  ground: ExpungeGround,
  hold: HoldAnswer,
): void {
  const reasons = reasonsOf(state, act);
  for (const { held } of reasons)
    must(expunge(tx, ENTRY, { act, n: held.n ?? null }, ground, ctx.caller, hold), "the expunging of a reason");
  const [last] = runIn(tx, sql`SELECT COALESCE(MAX(write_order), 0) AS held FROM ${ENTRY}`);
  const order = ({ held }: (typeof reasons)[number]): number => Number(held.write_order);
  const isFree = (one: (typeof reasons)[number]): boolean => order(one) > Number(last?.held);
  const inTurn = reasons.toSorted((a, b) => Number(isFree(b)) - Number(isFree(a)) || order(a) - order(b));
  for (const { left } of inTurn) add(tx, ENTRY, left);
}

/** Expunges all an act said before what it says now, and every reason written on it. */
// canon:2tmbhk — Expunging reaches history and its manifest, leaving a tombstone
function takeAct(
  state: OperationsState,
  tx: Transaction,
  ctx: CallContext,
  { act, instead }: Extract<StandingWordsItem, { act: string }>,
  ground: ExpungeGround,
  hold: HoldAnswer,
): void {
  const row = actRow(state, act) as Row;
  recordStop(state, tx, ctx, row);
  if (instead !== null) {
    // The new version is written first, so that every earlier one is history and can go.
    const fields = insteadOf(row, instead) as object;
    const version = reviseBundle(state, tx, ctx, act, (before) => ({
      ...before,
      fields,
      machine: stillMachine(before, fields),
    }));
    runIn(tx, sql`UPDATE ${ACT} SET version = ${version}, fields = ${written(fields)} WHERE act = ${act}`);
  }
  const versions = earlierOf(state, ctx, act);
  if (versions.length > 0)
    must(
      expungeHistory(state.given.record, tx, ctx, { bundle: act as Id<string>, versions, ground, hold }),
      "the expunging of an act's earlier versions",
    );
  takeReasons(state, tx, ctx, act, ground, hold);
  const out = jsonOrNull<TakenOut>(row.taken_out);
  const set = jsonOrNull<FrequencySet>(row.own);
  runIn(
    tx,
    sql`UPDATE ${ACT} SET taken_out = ${out === null ? null : written({ ...out, reason: null })}, own = ${set === null ? null : written({ ...set, why: wordless(set.why) })} WHERE act = ${act}`,
  );
  // The hold was asked of the act. A proposal never leaves, so no tombstone of its own is owed to a copy.
  runIn(tx, sql`DELETE FROM ${PROPOSAL} WHERE act = ${act}`);
  note(state, tx, act, ctx.caller, { did: "words_expunged", ground: ground.ground });
}

// canon:9vk4q9 — Expunging is a named member's act on one of four grounds
// canon:etn4a5 — Expunging is under the same authority as release and redaction, and discovery is met by prompt recorded action
export async function expungeStandingWords(
  state: OperationsState,
  ctx: CallContext,
  args: Args,
): Promise<Outcome<StandingWordsExpunged, Code>> {
  const { item, ground } = args;
  const done = await askHold(state.given.store, covering(state, item), (hold) =>
    state.commit(ctx.caller, (tx): Outcome<StandingWordsExpunged, Code> => {
      const refused = refusalOf(state, ctx, args, hold);
      if (refused !== null) return refuse(refused);
      noteHold(state, tx, ctx, projectOf(state, item), ground, hold);
      if ("act" in item) {
        takeAct(state, tx, ctx, item, ground, hold);
        return accept({ expunged: true, remains: null });
      }
      const became = "proposal" in item ? proposalRow(state, item.proposal)?.act : null;
      take(tx, ctx, wordsOf(state, ctx, item) as Words, ground, hold);
      return accept({ expunged: true, remains: textOrNull<ActId>(became) });
    }),
  );
  await state.arm();
  return done;
}

// ---- what went on under a hold ----

/** Notes an expunging that a hold covered, or that could not be told of one. */
// canon:5qbxm3 — A litigation hold stops an expunging for confidentiality; one for the other three grounds proceeds, with the hold recorded on it
function noteHold(
  state: OperationsState,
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

export function standingWordsExpungedUnderHold(
  operating: Operating,
  after: StandingWordsPosition | null,
  limit: number,
) {
  const rows = OperationsState.of(operating).rows(
    sql`SELECT * FROM ${UNDER_HOLD} WHERE position > ${after ?? 0} ORDER BY position LIMIT ${limitOf(limit, 1000)}`,
  );
  const expunged = rows.map((row) => ({
    position: Number(row.position) as StandingWordsPosition,
    project: textOrNull<Id<string>>(row.project),
    ground: String(row.ground) as ExpungeGround["ground"],
    by: String(row.by) as Actor,
    at: String(row.at) as Instant,
    hold: String(row.hold) as "in_place" | "unknown",
  }));
  return { expunged, next: expunged.at(-1)?.position ?? after };
}
