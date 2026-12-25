// Words a member wrote here that may not be held, taken out for good: of an act's earlier versions and its history, of all
// of an act, of a pause, or of what another package holds. Who did what, and when, stays; and what was done under a
// litigation hold is told to the package that keeps the holds.
import { armCapture } from "@civicsmith/intake-capture";
import type { Id, Instant, JsonValue, Outcome } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import { bundleHistory, deleteBundle, expungeHistory, type VersionKey } from "@civicsmith/kernel-record";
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
  FieldFinding,
  FieldsRefused,
  FrequencySet,
  NothingToExpunge,
  StandingActs,
  StandingWordsExpunged,
  StandingWordsItem,
  StandingWordsPosition,
  standingWordsExpungedUnderHold as UnderHold,
  WordsHeld,
} from "../contract.ts";
import { stop } from "./acting.ts";
import { recordStop, reviseBundle, stillMachine, viewOf } from "./bundles.ts";
import { historyOf, note } from "./history.ts";
import { accept, must, refuse } from "./outcome.ts";
import { fieldsRefused } from "./refusals.ts";
import { plan } from "./schedule.ts";
import { actRow, type Held, heldAct, seenAct, stands, type TakenOut } from "./sight.ts";
import { ActsState, add, runIn, setReached } from "./state.ts";
import { ACT, ENTRY, PAUSE, UNDER_HOLD } from "./tables.ts";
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
  throw new TypeError(`standing acts: an expunging was refused (${code})`);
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

/** Keeps that words were expunged while a hold stood or could not be asked, and what it was asked of. A position is the
 *  present, or one past the last where that is later, so it is no count, and goes on rising in a copy put back, where
 *  none of these rows is. */
function tell(
  state: ActsState,
  tx: Transaction,
  ctx: CallContext,
  { project, over }: Holding,
  { ground }: ExpungeGround,
  hold: HoldAnswer,
): void {
  const asked = over.form === "bundle" ? over.bundle : null;
  const position = Math.max(state.reached(UNDER_HOLD.name) + 1, state.now());
  setReached(tx, UNDER_HOLD.name, position);
  runIn(
    tx,
    sql`INSERT INTO ${UNDER_HOLD} (position, project, over, ground, by, at, hold) VALUES (${position}, ${project}, ${asked}, ${ground}, ${ctx.caller}, ${state.instant()}, ${hold.stands === null ? "unknown" : "in_place"})`,
  );
}

/** Why what is confidential stays, where a hold stands or it can't be told. */
const kept = (stands: true | null): HoldInPlace | HoldUnknown => (stands === null ? "hold_unknown" : "hold_in_place");

/** Asks the hold and takes the words out in one transaction, judging again inside it what there is to take. `told` holds
 *  the projects this member's act was told under already, and gains the one it is told under now. */
async function take(
  state: ActsState,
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
      // canon:5qbxm3 — A litigation hold stops an expunging for confidentiality; one for the other three grounds proceeds, with the hold recorded on it
      if (ground.ground === "confidential" && hold.stands !== false) return refuse(kept(hold.stands));
      const barred = now.take(tx, hold);
      if (barred !== null) return refuse(barred);
      if (hold.stands !== false && !told.has(now.project)) {
        tell(state, tx, ctx, now, ground, hold);
        told.add(now.project);
      }
      return accept(true);
    }),
  );
}

// ---- an act ----

type Instead = { readonly title: string; readonly description: string | null };
type WordsExpunged = Outcome<StandingWordsExpunged, ActUnknown | FieldsRefused | NothingToExpunge | Barred>;

/** What an act says with its title and description replaced, or what it says now where nothing would change; or what is
 *  wrong with the two. */
// canon:tc3xdf — Every field of a request or sweep has a bounded grammar, and a field a member reads is shown only as quoted data
function saying({ act, spec }: Held, instead: Instead | null): Outcome<JsonValue, FieldsRefused> {
  if (instead === null) return accept(act.fields);
  const given = Object.entries(instead).filter(([name, text]) => name === "title" || text !== null);
  // The kind has no text of that name.
  const none = given.filter(([name]) => !spec.words.some((word) => word === name));
  if (none.length > 0)
    return fieldsRefused(none.map(([field]): FieldFinding => ({ field, at: null, fault: "malformed" })));
  const texts = Object.fromEntries(spec.words.map((name) => [name, instead[name]]));
  const fields: JsonValue = { ...(act.fields as Readonly<Record<string, JsonValue>>), ...texts };
  const wrong = spec.faults(fields).filter(({ field }) => field === "title" || field === "description");
  return wrong.length === 0 ? accept(fields) : fieldsRefused(wrong);
}

/** Every version of an act that is not its live one. */
function earlierVersions(
  state: ActsState,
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
function reasonsOf(state: ActsState, act: string): readonly Reasoned[] {
  return state
    .rows(sql`SELECT * FROM ${ENTRY} WHERE act = ${act} AND did IN ('stopped', 'frequency_set') ORDER BY n`)
    .flatMap((row): readonly Reasoned[] => {
      const said = json<{ readonly reason?: string | null; readonly set?: FrequencySet }>(row.detail);
      if (row.did === "stopped") return said.reason == null ? [] : [{ row, detail: { ...said, reason: null } }];
      const set = withoutWords(said.set ?? null);
      return set === null ? [] : [{ row, detail: { set } }];
    });
}

/** Takes the reasons out of an act's history, each entry staying in its place without its own, out of its row, and out
 *  of what its kind keeps, which is all that it does where the `whole` goes. */
function forgetReasons(
  state: ActsState,
  tx: Transaction,
  ctx: CallContext,
  { act, spec }: Held,
  what: "reasons" | "whole",
  ground: ExpungeGround,
  hold: HoldAnswer,
): Barred | null {
  for (const { row, detail } of reasonsOf(state, act.act)) {
    const { n = null, at = null, by = null, did = null } = row;
    const barred = removeRow(tx, ENTRY, { act: act.act, n }, ground, ctx.caller, hold);
    if (barred !== null) return barred;
    add(tx, ENTRY, { act: act.act, n, at, by, did, detail: written(detail) });
  }
  const out = jsonOrNull<TakenOut>(actRow(state, act.act)?.taken_out);
  const without = out === null ? null : { ...out, reason: null };
  runIn(tx, sql`UPDATE ${ACT} SET taken_out = ${writtenOrNull(without)} WHERE act = ${act.act}`);
  return spec.forget(tx, act, what, ground, ctx.caller, hold);
}

const noteExpunged = (
  state: ActsState,
  tx: Transaction,
  ctx: CallContext,
  act: string,
  what: "earlier" | "whole",
  { ground }: ExpungeGround,
): void => note(state, tx, act, ctx.caller, { did: "words_expunged", what, ground });

/** Writes an act's other title and description, whoever stands behind it staying so, as the change it is. */
function say(state: ActsState, tx: Transaction, ctx: CallContext, { act, row, spec }: Held, fields: JsonValue): void {
  recordStop(state, tx, ctx, row);
  const version = reviseBundle(state, tx, ctx, act.act, (before) => ({
    ...before,
    fields,
    machine: stillMachine(before, fields),
  }));
  runIn(tx, sql`UPDATE ${ACT} SET version = ${version}, fields = ${written(fields)} WHERE act = ${act.act}`);
  spec.moved(tx, { ...act, version, fields }, "changed");
  plan(state, tx, act.act);
}

/** An act's own words, but for what it says now; `instead` in place of its title and description. */
function wordsOfAct(
  state: ActsState,
  ctx: CallContext,
  name: string,
  instead: Instead | null,
  ground: ExpungeGround,
): Holding | null {
  const held = seenAct(state, ctx, name);
  const fields = held === null ? null : saying(held, instead);
  if (held === null || fields?.ok !== true) return null;
  const isAnother = written(fields.value) !== written(held.act.fields);
  const hasEarlier = earlierVersions(state, ctx, name, held.act.version) !== null;
  if (!isAnother && !hasEarlier && reasonsOf(state, name).length === 0) return null;
  return {
    project: held.act.project,
    over: overBundle(name),
    take: (tx, hold) => {
      if (isAnother) say(state, tx, ctx, held, fields.value);
      // canon:2tmbhk — Expunging reaches history and its manifest, leaving a tombstone
      const versions = earlierVersions(state, ctx, name, String(actRow(state, name)?.version));
      const history = { bundle: held.act.act, ground, hold };
      const barred =
        (versions === null ? null : barring(expungeHistory(state.given.record, tx, ctx, { ...history, versions }))) ??
        forgetReasons(state, tx, ctx, held, "reasons", ground, hold);
      if (barred === null) noteExpunged(state, tx, ctx, name, "earlier", ground);
      return barred;
    },
  };
}

/** The reason the record keeps for good with a deletion, which is a code. */
const EXPUNGED = "expunged";

/** All of an act: it stops, its bundle goes with every version it had, and with it all that is kept of it here and by
 *  its kind but who did what to it, when, and what tells who could see it. */
// canon:2tmbhk — Expunging reaches history and its manifest, leaving a tombstone
// canon:9vk4q9 — Expunging is a named member's act on one of four grounds
function wholeOfAct(state: ActsState, ctx: CallContext, name: string, ground: ExpungeGround): Holding | null {
  const held = seenAct(state, ctx, name);
  if (held === null) return null;
  const { record } = state.given;
  const bundle = held.act.act;
  return {
    project: held.act.project,
    over: overBundle(name),
    take: (tx, hold) => {
      if (stands(held.row)) stop(state, tx, ctx, held, { by: ctx.caller, reason: null, code: null });
      const { version } = viewOf(state, ctx, name);
      must(deleteBundle(record, tx, ctx, { bundle, base: version, reason: EXPUNGED }), "the deletion of an act");
      const barred = barring(expungeHistory(record, tx, ctx, { bundle, versions: "every", ground, hold }));
      if (barred !== null) return barred;
      const stopped = heldAct(state, name);
      if (stopped === null) throw new TypeError("standing acts: the row of an act is gone");
      const forgotten = forgetReasons(state, tx, ctx, stopped, "whole", ground, hold);
      if (forgotten !== null) return forgotten;
      runIn(
        tx,
        sql`UPDATE ${ACT} SET state = 'expunged', recorded = 1, fields = 'null', began = NULL, over = ${stopped.act.over}, due = NULL, every_ms = NULL, untold = 0, never = NULL, ended_ms = NULL, blocked = NULL, idle = NULL WHERE act = ${name}`,
      );
      noteExpunged(state, tx, ctx, name, "whole", ground);
      return null;
    },
  };
}

// ---- what other packages hold ----

const holdingOf = ({ project, take }: WordsHeld, ground: ExpungeGround, by: Actor): Holding => ({
  project,
  over: overProject(project),
  take: (tx, hold) => take(tx, ground, by, hold),
});

/** What an act was taken up from, by whoever holds it. */
const beneath = (state: ActsState, act: ActId): readonly WordsHeld[] =>
  [state.slots.proposal, state.slots.declined].flatMap((source) => source?.under(act) ?? []);

/** Expunges an act's words, or all of it, then what it was taken up from. That goes with its project and is asked of the
 *  hold by that, so each takes a transaction of its own; that nothing bars it is asked first, and one left behind by a
 *  call cut short is taken by the same act asked again. */
async function expungeAct(
  state: ActsState,
  ctx: CallContext,
  act: ActId,
  what: "earlier" | "whole",
  own: () => Holding | null,
  ground: ExpungeGround,
): Promise<WordsExpunged> {
  const isLeft = beneath(state, act).length > 0;
  const hasOwn = own() !== null;
  if (!hasOwn && !isLeft) return refuse(what === "whole" ? "act_unknown" : "nothing_to_expunge");
  if (ground.ground === "confidential")
    for (const { project } of beneath(state, act)) {
      const stands = await askHold(state.given.store, overProject(project), (hold) => hold.stands);
      if (stands !== false) return refuse(kept(stands));
    }
  let isDone = false;
  const told = new Set<string | null>();
  if (hasOwn) {
    const done = await take(state, ctx, ground, own, told);
    if (!done.ok) return done;
    isDone = true;
    if (what === "whole") await armCapture(state.given.capturing);
    await state.arm();
  }
  for (let left = beneath(state, act).length; left > 0; left -= 1) {
    const done = await take(
      state,
      ctx,
      ground,
      firstBeneath(state, ctx, act, what === "whole" || isDone, ground),
      told,
    );
    // One that another call has expunged meanwhile is gone as asked.
    if (!done.ok && done.code !== "nothing_to_expunge") return done;
    isDone ||= done.ok;
  }
  return isDone ? accept({ expunged: true, remains: null }) : refuse("nothing_to_expunge");
}

/** Finds the first that is left of what an act was taken up from, and adds it to the act's history unless that says so
 *  already. The hold is asked of its project, so another that stands first by then is none. */
function firstBeneath(
  state: ActsState,
  ctx: CallContext,
  act: ActId,
  isNoted: boolean,
  ground: ExpungeGround,
): () => Holding | null {
  let asked: string | null | undefined;
  return () => {
    const [held] = beneath(state, act);
    if (held === undefined || (asked !== undefined && held.project !== asked)) return null;
    asked = held.project;
    const from = holdingOf(held, ground, ctx.caller);
    return {
      ...from,
      take: (tx, hold) => {
        const barred = from.take(tx, hold);
        if (barred === null && !isNoted) noteExpunged(state, tx, ctx, act, "earlier", ground);
        return barred;
      },
    };
  };
}

async function expungeEarlier(
  state: ActsState,
  ctx: CallContext,
  name: string,
  instead: Instead | null,
  ground: ExpungeGround,
): Promise<WordsExpunged> {
  const held = seenAct(state, ctx, name);
  if (held === null) return refuse("act_unknown");
  const fields = saying(held, instead);
  if (!fields.ok) return fields;
  const own = () => wordsOfAct(state, ctx, name, instead, ground);
  return expungeAct(state, ctx, held.act.act, "earlier", own, ground);
}

/** Of one expunged whole before, whose history the call may read, what a call cut short left is taken still. */
async function expungeWhole(
  state: ActsState,
  ctx: CallContext,
  name: string,
  ground: ExpungeGround,
): Promise<WordsExpunged> {
  if (historyOf(state, ctx, name) === null) return refuse("act_unknown");
  return expungeAct(state, ctx, name as ActId, "whole", () => wholeOfAct(state, ctx, name, ground), ground);
}

/** Expunges words of a sort that another package holds, answering the act that may still say them, where the call may
 *  see it. */
async function expungeOther(
  state: ActsState,
  ctx: CallContext,
  find: () => WordsHeld | null | undefined,
  ground: ExpungeGround,
): Promise<WordsExpunged> {
  // Another member may take a proposal up while the hold is asked, so its act is the one it has as it goes.
  let act: ActId | null = null;
  const found = (): Holding | null => {
    const held = find() ?? null;
    act = held?.act ?? null;
    return held === null ? null : holdingOf(held, ground, ctx.caller);
  };
  const done = await take(state, ctx, ground, found);
  if (!done.ok) return done;
  // canon:yw3b6b — A hidden project answers as an id that names nothing
  return accept({ expunged: true, remains: act === null || seenAct(state, ctx, act) === null ? null : act });
}

// ---- a pause ----

/** Expunges a pause's reason; the pause stays, with the ground. Whoever paused or resumed fetching twice within one
 *  millisecond gave each the same instant, and all go. */
async function expungePause(
  state: ActsState,
  ctx: CallContext,
  at: string,
  ground: ExpungeGround,
): Promise<WordsExpunged> {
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

// ---- the act, and its feed ----

// canon:9vk4q9 — Expunging is a named member's act on one of four grounds
// canon:etn4a5 — Expunging is under the same authority as release and redaction, and discovery is met by prompt recorded action
export async function expungeStandingWords(
  state: ActsState,
  ctx: CallContext,
  { item, ground }: { readonly item: StandingWordsItem; readonly ground: ExpungeGround },
): Promise<
  Outcome<StandingWordsExpunged, ActUnknown | FieldsRefused | NothingToExpunge | DemandKindUnlisted | Barred>
> {
  if (ground.ground === "lawful_demand" && !state.given.demandKnown(ground.demandKind))
    return refuse("demand_kind_unlisted");
  if ("act" in item) return expungeEarlier(state, ctx, item.act, item.instead, ground);
  if ("whole" in item) return expungeWhole(state, ctx, item.whole, ground);
  if ("pausedAt" in item) return expungePause(state, ctx, item.pausedAt, ground);
  if ("proposal" in item) return expungeOther(state, ctx, () => state.slots.proposal?.find(ctx, item), ground);
  return expungeOther(state, ctx, () => state.slots.declined?.find(ctx, item), ground);
}

// canon:5qbxm3 — A litigation hold stops an expunging for confidentiality; one for the other three grounds proceeds, with the hold recorded on it
export function standingWordsExpungedUnderHold(
  acts: StandingActs,
  after: StandingWordsPosition | null,
  limit: number,
): ReturnType<typeof UnderHold> {
  const expunged = ActsState.of(acts)
    .rows(sql`SELECT * FROM ${UNDER_HOLD} WHERE position > ${after ?? 0} ORDER BY position LIMIT ${limitOf(limit)}`)
    .map((row) => ({
      position: Number(row.position) as StandingWordsPosition,
      project: textOrNull<Id<string>>(row.project),
      over: textOrNull<Id<string>>(row.over),
      ground: String(row.ground) as ExpungeGround["ground"],
      by: String(row.by) as Actor,
      at: String(row.at) as Instant,
      hold: String(row.hold) as "in_place" | "unknown",
    }));
  return { expunged, next: expunged.at(-1)?.position ?? after };
}
