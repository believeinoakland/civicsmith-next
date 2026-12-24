// Words a member wrote here that may not be held: taken out of an act's earlier versions and its history, of a pause, of
// a proposal, or of an owner's declining, for good. Who did what, and when, stays; and what was done under a litigation
// hold is told to the package that keeps the holds.
import type { Id, Instant, Outcome } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import { bundleHistory, expungeHistory, type VersionKey } from "@civicsmith/kernel-record";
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
  ActId,
  ActUnknown,
  FieldsRefused,
  FrequencySet,
  NothingToExpunge,
  Operating,
  StandingWordsExpunged,
  StandingWordsItem,
  StandingWordsPosition,
  TakenOut,
  standingWordsExpungedUnderHold as UnderHold,
} from "../contract.ts";
import { fieldsOf, stillMachine } from "./acting.ts";
import { recordStop, reviseBundle } from "./bundles.ts";
import { requestFaults, sweepFaults } from "./fields.ts";
import { note } from "./history.ts";
import { accept, must, refuse } from "./outcome.ts";
import { seesProposal } from "./proposing.ts";
import { actRow, seenAct, seesDocument, seesHeldProject } from "./sight.ts";
import { add, OperationsState, runIn, setReached } from "./state.ts";
import { ACT, DECLINED, ENTRY, PAUSE, PROPOSAL, UNDER_HOLD } from "./tables.ts";
import { idOf, json, jsonOrNull, limitOf, textOrNull, written, writtenOrNull } from "./values.ts";

type Barred = GroundIncomplete | HoldInPlace | HoldUnknown;

// ---- what removes them ----

/** Removes one row with its tombstone, or refuses. */
function removeRow(
  tx: Transaction,
  table: TableDeclaration,
  key: Row,
  ground: ExpungeGround,
  by: Actor,
  hold: HoldAnswer,
): Barred | null {
  return barring(expunge(tx, table, key, ground, by, hold));
}

/** The refusal of an expunging that a member can meet, or `null` for one that went on; any other is a defect here. */
function barring(done: { readonly ok: true } | { readonly ok: false; readonly code: string }): Barred | null {
  if (done.ok) return null;
  const { code } = done;
  if (code === "ground_incomplete" || code === "hold_in_place" || code === "hold_unknown") return code;
  throw new TypeError(`operations: an expunging was refused (${code})`);
}

/** Something that holds words, as it stands: the project it is told under, what the hold is asked of, and the work that
 *  takes the words out. */
type Holding = {
  readonly project: string | null;
  readonly over: WholeStore | OneBundle;
  readonly take: (tx: Transaction, hold: HoldAnswer) => Barred | null;
};

const overBundle = (bundle: string): OneBundle => ({ form: "bundle", bundle: idOf(bundle) });
/** What belongs to no project counts as under any hold in the team. */
// canon:5qbxm3 — A litigation hold stops an expunging for confidentiality; one for the other three grounds proceeds, with the hold recorded on it
const overProject = (project: string | null): WholeStore | OneBundle =>
  project === null ? { form: "whole" } : overBundle(project);

/** Keeps that words were expunged while a hold stood or could not be asked. A position is the present, or one past the
 *  last where that is later, so it is no count, and goes on rising in a copy put back, where none of these rows is. */
function tell(
  state: OperationsState,
  tx: Transaction,
  ctx: CallContext,
  project: string | null,
  { ground }: ExpungeGround,
  hold: HoldAnswer,
): void {
  const position = Math.max(state.reached(UNDER_HOLD.name) + 1, state.now());
  setReached(tx, UNDER_HOLD.name, position);
  runIn(
    tx,
    sql`INSERT INTO ${UNDER_HOLD} (position, project, ground, by, at, hold) VALUES (${position}, ${project}, ${ground}, ${ctx.caller}, ${state.instant()}, ${hold.stands === null ? "unknown" : "in_place"})`,
  );
}

/** Asks the hold and takes the words out in one transaction, judging again inside it what there is to take. `told` holds
 *  the projects this member's act was told under already, and gains the one it is told under now. */
async function take(
  state: OperationsState,
  ctx: CallContext,
  ground: ExpungeGround,
  find: () => Holding | null,
  told: Set<string | null> = new Set(),
): Promise<Outcome<true, NothingToExpunge | Barred>> {
  const first = find();
  if (first === null) return refuse("nothing_to_expunge");
  return askHold(state.given.store, first.over, (hold) =>
    state.commit(ctx.caller, (tx): Outcome<true, NothingToExpunge | Barred> => {
      const now = find();
      if (now === null) return refuse("nothing_to_expunge");
      const barred = now.take(tx, hold);
      if (barred !== null) return refuse(barred);
      if (hold.stands !== false && !told.has(now.project)) {
        tell(state, tx, ctx, now.project, ground, hold);
        told.add(now.project);
      }
      return accept(true);
    }),
  );
}

// ---- an act ----

type Instead = { readonly title: string; readonly description: string | null };

/** What an act says with its title and description replaced; what it says now where nothing would change; or `null`
 *  where they may not be. */
function saying(act: Row, instead: Instead | null): object | null {
  const now = fieldsOf<Partial<Instead>>(act);
  if (instead === null) return now;
  const { title, description } = instead;
  if (act.kind === "watch" || (act.kind === "sweep" && description !== null)) return null;
  const fields = act.kind === "sweep" ? { ...now, title } : { ...now, title, description };
  const faults = act.kind === "sweep" ? sweepFaults(fields) : requestFaults(fields);
  return faults.some(({ field }) => field === "title" || field === "description") ? null : fields;
}

/** Every version of an act that is not its live one. */
function earlierVersions(
  state: OperationsState,
  ctx: CallContext,
  act: string,
  live: string,
): readonly [VersionKey, ...VersionKey[]] | null {
  const versions: VersionKey[] = [];
  for (let after = 0; ; ) {
    const { revisions, next } = must(
      bundleHistory(state.given.record, ctx, act as Id<string>, after, 200),
      "the reading of an act's versions",
    );
    versions.push(...revisions.map(({ version }) => version).filter((version) => version !== live));
    if (next === after || next === 0) break;
    after = next;
  }
  const [first, ...more] = versions;
  return first === undefined ? null : [first, ...more];
}

const OWN_WORDS = "own_words";

/** A frequency set, without the member's own words for it; or `null` where it holds none. */
function withoutWords(set: FrequencySet | null): FrequencySet | null {
  if (set?.why.reason !== OWN_WORDS || set.why.words === "") return null;
  return { ...set, why: { reason: OWN_WORDS, words: "" } };
}

type Reasoned = { readonly row: Row; readonly detail: object };
/** The entries of an act's history that hold a reason in a member's words, each with what it says without it. */
function reasonsOf(state: OperationsState, act: string): readonly Reasoned[] {
  return state
    .rows(sql`SELECT * FROM ${ENTRY} WHERE act = ${act} AND did IN ('stopped', 'frequency_set') ORDER BY n`)
    .flatMap((row): readonly Reasoned[] => {
      const said = json<{ readonly reason?: string | null; readonly set?: FrequencySet }>(row.detail);
      if (row.did === "stopped") return said.reason == null ? [] : [{ row, detail: { ...said, reason: null } }];
      const set = withoutWords(said.set ?? null);
      return set === null ? [] : [{ row, detail: { set } }];
    });
}

/** An act's own words, `fields` being what it says from now on. */
function wordsOfAct(
  state: OperationsState,
  ctx: CallContext,
  name: string,
  instead: Instead | null,
  ground: ExpungeGround,
): Holding | null {
  const act = seenAct(state, ctx, name);
  const fields = act === null ? null : saying(act, instead);
  if (act === null || fields === null) return null;
  const reasons = reasonsOf(state, name);
  const isAnother = written(fields) !== String(act.fields);
  if (!isAnother && reasons.length === 0 && earlierVersions(state, ctx, name, String(act.version)) === null)
    return null;
  return {
    project: textOrNull(act.project),
    over: overBundle(name),
    take: (tx, hold) => {
      if (isAnother) say(state, tx, ctx, act, fields);
      // canon:2tmbhk — Expunging reaches history and its manifest, leaving a tombstone
      const versions = earlierVersions(state, ctx, name, String(actRow(state, name)?.version));
      const barred =
        versions === null
          ? null
          : barring(
              expungeHistory(state.given.record, tx, ctx, { bundle: name as Id<string>, versions, ground, hold }),
            );
      return barred ?? forgetReasons(state, tx, ctx, act, reasons, ground, hold);
    },
  };
}

/** Writes an act's other title and description, whoever stands behind it staying so. */
function say(state: OperationsState, tx: Transaction, ctx: CallContext, act: Row, fields: object): void {
  const name = String(act.act);
  recordStop(state, tx, ctx, act);
  const version = reviseBundle(state, tx, ctx, name, (before) => ({
    ...before,
    fields,
    machine: stillMachine(before, fields),
  }));
  runIn(tx, sql`UPDATE ${ACT} SET version = ${version}, fields = ${written(fields)} WHERE act = ${name}`);
}

/** Takes the reasons out of an act's history, each entry staying in its place without its own, and out of the act, and
 *  adds this expunging to the history. */
function forgetReasons(
  state: OperationsState,
  tx: Transaction,
  ctx: CallContext,
  act: Row,
  reasons: readonly Reasoned[],
  ground: ExpungeGround,
  hold: HoldAnswer,
): Barred | null {
  const name = String(act.act);
  for (const { row, detail } of reasons) {
    const { n = null, at = null, by = null, did = null } = row;
    const barred = removeRow(tx, ENTRY, { act: name, n }, ground, ctx.caller, hold);
    if (barred !== null) return barred;
    add(tx, ENTRY, { act: name, n, at, by, did, detail: written(detail) });
  }
  const out = jsonOrNull<TakenOut>(act.taken_out);
  const own = jsonOrNull<FrequencySet>(act.own);
  runIn(
    tx,
    sql`UPDATE ${ACT} SET taken_out = ${writtenOrNull(out === null ? null : { ...out, reason: null })}, own = ${writtenOrNull(withoutWords(own) ?? own)} WHERE act = ${name}`,
  );
  noteExpunged(state, tx, ctx, name, ground);
  return null;
}

const noteExpunged = (
  state: OperationsState,
  tx: Transaction,
  ctx: CallContext,
  act: string,
  { ground }: ExpungeGround,
): void => note(state, tx, act, ctx.caller, { did: "words_expunged", ground });

type Expunged = Promise<Outcome<StandingWordsExpunged, ActUnknown | FieldsRefused | NothingToExpunge | Barred>>;

/** Expunges an act's words, then each proposal it was taken up from. A proposal goes with its project and is asked of
 *  the hold by that, so it takes a transaction of its own; that nothing bars it is asked first, and one left behind by a
 *  call cut short is taken by the same act asked again. */
async function expungeAct(
  state: OperationsState,
  ctx: CallContext,
  name: string,
  instead: Instead | null,
  ground: ExpungeGround,
): Expunged {
  const act = seenAct(state, ctx, name);
  if (act === null) return refuse("act_unknown");
  if (saying(act, instead) === null) return refuse("fields_refused");
  const own = (): Holding | null => wordsOfAct(state, ctx, name, instead, ground);
  const proposals = state.rows(sql`SELECT * FROM ${PROPOSAL} WHERE act = ${name} ORDER BY seq`);
  const hasOwn = own() !== null;
  if (!hasOwn && proposals.length === 0) return refuse("nothing_to_expunge");
  if (ground.ground === "confidential")
    for (const { project } of proposals) {
      const stands = await askHold(state.given.store, overProject(textOrNull(project)), (hold) => hold.stands);
      if (stands !== false) return refuse(stands === null ? "hold_unknown" : "hold_in_place");
    }
  let isNoted = false;
  const told = new Set<string | null>();
  if (hasOwn) {
    const done = await take(state, ctx, ground, own, told);
    if (!done.ok) return done;
    isNoted = true;
  }
  for (const { id } of proposals) {
    const alone = !isNoted;
    const find = (): Holding | null => {
      const held = proposalHeld(state, ctx, String(id), ground);
      if (held === null) return null;
      return {
        ...held,
        take: (tx, hold) => {
          const barred = held.take(tx, hold);
          if (barred === null && alone) noteExpunged(state, tx, ctx, name, ground);
          return barred;
        },
      };
    };
    const done = await take(state, ctx, ground, find, told);
    // One that another call has expunged meanwhile is gone as asked.
    if (!done.ok && done.code !== "nothing_to_expunge") return done;
    if (done.ok) isNoted = true;
  }
  await state.arm();
  return isNoted ? accept({ expunged: true, remains: null }) : refuse("nothing_to_expunge");
}

// ---- a proposal, a pause, a declining ----

/** A proposal's words, which are all of it, whoever may see it. */
function proposalHeld(state: OperationsState, ctx: CallContext, id: string, ground: ExpungeGround): Holding | null {
  const row = state.row(sql`SELECT project FROM ${PROPOSAL} WHERE id = ${id}`);
  if (row === null) return null;
  const project = textOrNull(row.project);
  return {
    project,
    over: overProject(project),
    take: (tx, hold) => removeRow(tx, PROPOSAL, { id }, ground, ctx.caller, hold),
  };
}

async function expungeProposal(state: OperationsState, ctx: CallContext, id: string, ground: ExpungeGround): Expunged {
  // Another member may take it up while the hold is asked, so its act is the one it has as it goes.
  let act: ActId | null = null;
  const find = (): Holding | null => {
    const row = state.row(sql`SELECT * FROM ${PROPOSAL} WHERE id = ${id}`);
    if (row === null || !seesProposal(state, ctx, row)) return null;
    act = textOrNull<ActId>(row.act);
    return proposalHeld(state, ctx, id, ground);
  };
  const done = await take(state, ctx, ground, find);
  if (!done.ok) return done;
  // canon:yw3b6b — A hidden project answers as an id that names nothing
  return accept({ expunged: true, remains: act === null || seenAct(state, ctx, act) === null ? null : act });
}

/** Expunges a pause's reason; the pause stays, with the ground. Whoever paused or resumed fetching twice within one
 *  millisecond gave each the same instant, and all go. */
async function expungePause(state: OperationsState, ctx: CallContext, at: string, ground: ExpungeGround): Expunged {
  const find = (): Holding | null => {
    const rows = state.rows(sql`SELECT * FROM ${PAUSE} WHERE at = ${at} AND reason IS NOT NULL ORDER BY n`);
    if (rows.length === 0) return null;
    return {
      project: null,
      over: overProject(null),
      take: (tx, hold) => {
        for (const { n = null, by = null, resumed_by = null, resumed_at = null } of rows) {
          const barred = removeRow(tx, PAUSE, { n }, ground, ctx.caller, hold);
          if (barred !== null) return barred;
          runIn(
            tx,
            sql`INSERT INTO ${PAUSE} (n, by, at, reason, resumed_by, resumed_at, expunged) VALUES (${n}, ${by}, ${at}, NULL, ${resumed_by}, ${resumed_at}, ${ground.ground})`,
          );
        }
        return null;
      },
    };
  };
  const done = await take(state, ctx, ground, find);
  return done.ok ? accept({ expunged: true, remains: null }) : done;
}

/** Expunges why an owner declined to have a document watched. That they did stays, so it is not proposed again. */
async function expungeDeclined(
  state: OperationsState,
  ctx: CallContext,
  document: string,
  project: string,
  ground: ExpungeGround,
): Expunged {
  const find = (): Holding | null => {
    if (!seesHeldProject(state, ctx, project) || !seesDocument(state, ctx, document)) return null;
    const row = state.row(
      sql`SELECT * FROM ${DECLINED} WHERE document = ${document} AND project = ${project} AND reason <> ''`,
    );
    if (row === null) return null;
    const { by = null, at = null } = row;
    return {
      project,
      over: overProject(project),
      take: (tx, hold) => {
        const barred = removeRow(tx, DECLINED, { document, project }, ground, ctx.caller, hold);
        if (barred === null) add(tx, DECLINED, { document, project, by, at, reason: "" });
        return barred;
      },
    };
  };
  const done = await take(state, ctx, ground, find);
  return done.ok ? accept({ expunged: true, remains: null }) : done;
}

// ---- the act, and its feed ----

// canon:9vk4q9 — Expunging is a named member's act on one of four grounds
// canon:etn4a5 — Expunging is under the same authority as release and redaction, and discovery is met by prompt recorded action
export async function expungeStandingWords(
  state: OperationsState,
  ctx: CallContext,
  { item, ground }: { readonly item: StandingWordsItem; readonly ground: ExpungeGround },
): Promise<
  Outcome<StandingWordsExpunged, ActUnknown | FieldsRefused | NothingToExpunge | DemandKindUnlisted | Barred>
> {
  if (ground.ground === "lawful_demand" && !state.given.demandKnown(ground.demandKind))
    return refuse("demand_kind_unlisted");
  if ("act" in item) return expungeAct(state, ctx, item.act, item.instead, ground);
  if ("proposal" in item) return expungeProposal(state, ctx, item.proposal, ground);
  if ("pausedAt" in item) return expungePause(state, ctx, item.pausedAt, ground);
  return expungeDeclined(state, ctx, item.declined, item.project, ground);
}

// canon:5qbxm3 — A litigation hold stops an expunging for confidentiality; one for the other three grounds proceeds, with the hold recorded on it
export function standingWordsExpungedUnderHold(
  operating: Operating,
  after: StandingWordsPosition | null,
  limit: number,
): ReturnType<typeof UnderHold> {
  const expunged = OperationsState.of(operating)
    .rows(sql`SELECT * FROM ${UNDER_HOLD} WHERE position > ${after ?? 0} ORDER BY position LIMIT ${limitOf(limit)}`)
    .map((row) => ({
      position: Number(row.position) as StandingWordsPosition,
      project: textOrNull<Id<string>>(row.project),
      ground: String(row.ground) as ExpungeGround["ground"],
      by: String(row.by) as Actor,
      at: String(row.at) as Instant,
      hold: String(row.hold) as "in_place" | "unknown",
    }));
  return { expunged, next: expunged.at(-1)?.position ?? after };
}
